import test from "node:test";
import assert from "node:assert/strict";
import {
  LANGUAGES, CATALOGS, AUTO_LOCALE,
  validateAllCatalogs, matchBrowserLanguage, resolveLocale,
  t, localizeSiteName, localizeSiteScheduleNote, formatResultMessage, getMainSiteUrls
} from "../lib/i18n.js";
import { formatTime, normalizeSettings, STORAGE_KEY, normalizeState, SITES } from "../lib/core.js";
import { createWorker } from "../lib/worker.js";
import { describeCredit } from "../popup/quota-view.js";

test("6 语种运行时字典结构完整，所有键名与占位符完全一致", () => {
  assert.deepEqual(LANGUAGES.map(l => l.id), ["zh-CN", "en", "hi", "pt-BR", "ja", "de"]);
  assert.doesNotThrow(() => validateAllCatalogs());
  for (const lang of LANGUAGES) {
    for (const site of SITES) {
      assert.ok(localizeSiteName(site, lang.id).length > 0);
      assert.ok(localizeSiteScheduleNote(site, lang.id).length > 0);
    }
  }
});

test("浏览器语言自动匹配与手动覆盖符合主站 6 语种规则", () => {
  assert.equal(matchBrowserLanguage("zh-CN"), "zh-CN");
  assert.equal(matchBrowserLanguage("zh-TW"), "zh-CN");
  assert.equal(matchBrowserLanguage("zh_HK"), "zh-CN");
  assert.equal(matchBrowserLanguage("en-US"), "en");
  assert.equal(matchBrowserLanguage("en-GB"), "en");
  assert.equal(matchBrowserLanguage("hi-IN"), "hi");
  assert.equal(matchBrowserLanguage("pt-BR"), "pt-BR");
  assert.equal(matchBrowserLanguage("pt-PT"), "pt-BR");
  assert.equal(matchBrowserLanguage("ja-JP"), "ja");
  assert.equal(matchBrowserLanguage("de-DE"), "de");
  assert.equal(matchBrowserLanguage("fr-FR"), "en");
  assert.equal(matchBrowserLanguage("ko-KR"), "en");
  assert.equal(matchBrowserLanguage(""), null);

  assert.equal(resolveLocale(AUTO_LOCALE, "ja-JP"), "ja");
  assert.equal(resolveLocale(AUTO_LOCALE, "es-ES"), "en");
  assert.equal(resolveLocale("de", "zh-CN"), "de");
  assert.equal(resolveLocale("invalid", "hi-IN"), "hi");

  assert.equal(normalizeSettings().locale, AUTO_LOCALE);
  assert.equal(normalizeSettings({ locale: "pt-BR" }).locale, "pt-BR");
  assert.equal(normalizeSettings({ locale: "xx-YY" }).locale, AUTO_LOCALE);
});

test("执行结果与额度摘要支持按目标语种动态切换，且兼容无 messageKey 的旧记录", () => {
  const result = {
    siteId: "xingchi",
    status: "login_required",
    messageKey: "res.sessionExpired",
    messageParams: { siteId: "xingchi" },
    message: "星驰API 登录已失效，请重新登录后补签。"
  };
  assert.equal(formatResultMessage(result, "zh-CN"), "星驰API 登录已失效，请重新登录后补签。");
  assert.equal(formatResultMessage(result, "en"), "Xingchi API session expired. Sign in again to catch up.");
  assert.match(formatResultMessage(result, "ja"), /Xingchi API/);
  assert.match(formatResultMessage(result, "de"), /Xingchi API/);
  assert.match(formatResultMessage(result, "pt-BR"), /Xingchi API/);
  assert.match(formatResultMessage(result, "hi"), /Xingchi API/);

  const wrongCred = {
    siteId: "agentrouter",
    status: "login_required",
    messageKey: "res.wrongCredentialsWithReason",
    messageParams: { siteId: "agentrouter" },
    serverMessage: "Wrong password"
  };
  assert.match(formatResultMessage(wrongCred, "en"), /^Wrong password\./);
  assert.match(formatResultMessage(wrongCred, "de"), /^Wrong password\./);

  const legacy = { status: "failure", message: "Custom legacy message" };
  assert.equal(formatResultMessage(legacy, "ja"), "Custom legacy message");

  const record = {
    apiStatus: "success",
    beforeQuota: 500_000,
    afterQuota: 13_000_000,
    usedBeforeQuota: 0,
    usedAfterQuota: 0
  };
  for (const lang of LANGUAGES) {
    const credit = describeCredit(record, lang.id);
    assert.equal(credit.kind, "increased");
    assert.equal(credit.title, CATALOGS[lang.id].credit.increasedTitle);
    assert.match(credit.detail, /\+\$25\.00/);
  }
});

test("主站互链与时间格式化随语种切换", () => {
  const ts = Date.parse("2026-12-06T04:05:00Z");
  for (const lang of LANGUAGES) {
    const urls = getMainSiteUrls(lang.id);
    assert.equal(urls.mirrorHome, `https://ai.6659993.xyz/${lang.mainSitePath}`);
    assert.equal(urls.pagesHome, `https://panxunying.github.io/ai-coding-welfare/${lang.mainSitePath}`);
    if (lang.id === "zh-CN") {
      assert.equal(urls.welfareRepo, "https://github.com/panxunying/ai-coding-welfare");
      assert.equal(urls.extensionRepo, "https://github.com/panxunying/anyrouter-auto-checkin");
    } else {
      assert.equal(urls.welfareRepo, `https://github.com/panxunying/ai-coding-welfare/blob/main/${lang.readme}`);
      assert.equal(urls.extensionRepo, `https://github.com/panxunying/anyrouter-auto-checkin/blob/main/${lang.readme}`);
    }
    const formatted = formatTime(ts, true, lang.id);
    assert.ok(formatted.includes("12") && formatted.includes("05"), `${lang.id}: unexpected formatted time ${formatted}`);
  }
});

test("Worker 根据浏览器语言与设置切换徽章标题和报错语种，且仅切换语言不触发重签或清重试", async () => {
  const timestamp = Date.parse("2026-11-09T04:00:00Z");
  const retry = { day: "2026-11-09", attempt: 1, at: timestamp + 10 * 60_000 };
  const store = {
    [STORAGE_KEY]: normalizeState({
      settings: { enabled: true, time: "00:10", locale: "auto" },
      retry
    })
  };
  const titles = [];
  let executed = 0;
  const api = {
    i18n: { getUILanguage: () => "ja-JP" },
    storage: { local: {
      get: async key => ({ [key]: structuredClone(store[key]) }),
      set: async value => { Object.assign(store, structuredClone(value)); }
    } },
    alarms: { create: async () => {}, get: async () => undefined, clear: async () => {} },
    tabs: { query: async () => [], get: async () => ({}), create: async () => ({ id: 1 }), remove: async () => {}, update: async () => {} },
    windows: { update: async () => {} },
    scripting: { executeScript: async () => { executed++; return []; } },
    action: {
      setBadgeText: async () => {},
      setBadgeBackgroundColor: async () => {},
      setTitle: async ({ title }) => { titles.push(title); }
    },
    runtime: { getURL: path => `chrome-extension://test-extension/${path}` }
  };

  const worker = createWorker(api, { now: () => timestamp, sleep: async () => {} });
  const initial = await worker.snapshot();
  assert.equal(initial.locale, "ja");
  assert.equal(initial.browserLocale, "ja");
  assert.equal(titles.at(-1), t("badge.ready", { total: 8 }, "ja"));

  const popupSender = { url: "chrome-extension://test-extension/popup/popup.html" };
  const switched = await worker.handleMessage({ type: "SET_SETTINGS", settings: { locale: "de" } }, popupSender);
  assert.equal(switched.locale, "de");
  assert.equal(switched.settings.locale, "de");
  assert.equal(titles.at(-1), t("badge.ready", { total: 8 }, "de"));
  assert.deepEqual(switched.retry, retry);
  assert.equal(executed, 0);

  await assert.rejects(
    worker.handleMessage({ type: "SET_SETTINGS", settings: { time: "99:99" } }, popupSender),
    new RegExp(t("err.invalidTime", {}, "de").replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
  );
});
