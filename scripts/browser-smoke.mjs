import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { createRequire } from "node:module";
import { dayKey, STORAGE_KEY } from "../lib/core.js";

const require = createRequire(import.meta.url);
let playwright;
try { playwright = require("playwright"); } catch {
  playwright = require("/opt/homebrew/lib/node_modules/playwright");
}
const root = resolve(import.meta.dirname, "..");
const artifacts = resolve(root, "artifacts");
mkdirSync(artifacts, { recursive: true });
const profile = mkdtempSync(resolve(tmpdir(), "anyrouter-extension-test-"));
const errors = [];
const context = await playwright.chromium.launchPersistentContext(profile, {
  channel: "chromium", headless: true,
  args: [`--disable-extensions-except=${root}`, `--load-extension=${root}`],
  viewport: { width: 380, height: 760 }
});

try {
  let signInRequests = 0;
  let checkedInServer = false;
  let quota = 500_000;
  let mode = "success";
  const user = { id: 101, username: "local_test_account", role: 1 };
  const json = value => ({ status: 200, contentType: "application/json", body: JSON.stringify(value) });
  await context.route("https://anyrouter.top/**", async route => {
    const url = new URL(route.request().url());
    const path = url.pathname;
    if (path === "/api/user/auth/refresh") {
      assert.equal(route.request().method(), "POST");
      if (mode === "challenge") {
        return route.fulfill({ status: 403, contentType: "text/html", body: "<html><body>请完成浏览器验证 captcha</body></html>" });
      }
      if (mode === "expired") {
        return route.fulfill({ status: 401, contentType: "application/json", body: JSON.stringify({ success: false, message: "Session expired!" }) });
      }
      return route.fulfill(json({
        success: true,
        data: {
          access_token: "MOCK_BEARER_ACCESS_TOKEN",
          token_type: "Bearer",
          access_expires_at: Math.floor(Date.now() / 1000) + 900,
          user,
          session: { sid: "sid_mock_1", current: true }
        }
      }));
    }
    if (path === "/api/user/self") {
      assert.equal(route.request().headers()["authorization"], "Bearer MOCK_BEARER_ACCESS_TOKEN");
      return route.fulfill(json({ success: true, data: { ...user, quota, used_quota: 0 } }));
    }
    if (path === "/api/user/checkin" && route.request().method() === "GET") {
      assert.equal(route.request().headers()["authorization"], "Bearer MOCK_BEARER_ACCESS_TOKEN");
      return route.fulfill(json({
        success: true,
        data: {
          enabled: true,
          stats: {
            checked_in_today: checkedInServer,
            total_checkins: checkedInServer ? 1 : 0,
            records: checkedInServer ? [{ checkin_date: dayKey(), quota_awarded: 12_500_000 }] : []
          }
        }
      }));
    }
    if (path === "/api/user/checkin" && route.request().method() === "POST") {
      assert.equal(route.request().headers()["authorization"], "Bearer MOCK_BEARER_ACCESS_TOKEN");
      signInRequests++;
      checkedInServer = true;
      if (mode !== "pending") quota += 12_500_000;
      return route.fulfill(json({
        success: true,
        message: "签到成功",
        data: { checkin_date: dayKey(), quota_awarded: 12_500_000 }
      }));
    }
    if (mode === "challenge") {
      return route.fulfill({ status: 200, contentType: "text/html", body: "<html><body>请完成浏览器验证 captcha</body></html>" });
    }
    return route.fulfill({
      status: 200,
      contentType: "text/html",
      headers: { "Set-Cookie": "new_api_has_session=1; Path=/" },
      body: `<!doctype html><html lang="zh-CN"><head><title>AnyRouter Local Fixture</title></head><body><div id="root">Any Router 个人资料</div></body></html>`
    });
  });

  let worker = context.serviceWorkers()[0];
  if (!worker) worker = await context.waitForEvent("serviceworker");
  const extensionId = worker.url().split("/")[2];
  const popup = await context.newPage();
  popup.on("pageerror", error => errors.push(error.message));
  const waitUntil = async callback => {
    for (let attempt = 0; attempt < 120; attempt++) {
      if (await callback()) return;
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    console.log(JSON.stringify({ popup: await popup.locator("body").innerText(), state: await state() }, null, 2));
    throw new Error("Browser check timed out");
  };
  const state = () => worker.evaluate(async key => (await chrome.storage.local.get(key))[key], STORAGE_KEY);
  await popup.goto(`chrome-extension://${extensionId}/popup/popup.html`);
  await waitUntil(async () => (await state())?.settings);
  await waitUntil(async () => !(await state())?.running);
  await worker.evaluate(async key => {
    const value = (await chrome.storage.local.get(key))[key];
    value.settings.enabled = false;
    value.settings.locale = "zh-CN";
    value.completed = {};
    value.account = null;
    value.lastResult = null;
    value.retry = null;
    value.history = [];
    value.quotaRecords = [];
    value.balanceReview = null;
    await chrome.storage.local.set({ [key]: value });
  }, STORAGE_KEY);
  await popup.reload();
  await waitUntil(() => popup.locator("#check-now").isEnabled());
  assert.equal(await popup.locator("#status-title").textContent(), "AnyRouter 自动签到已暂停");
  quota = 500_000;
  checkedInServer = false;
  signInRequests = 0;
  await popup.screenshot({ path: resolve(artifacts, "popup-empty.png"), fullPage: true });

  const profilePage = await context.newPage();
  profilePage.on("pageerror", error => errors.push(error.message));
  await profilePage.goto("https://anyrouter.top/profile");
  const beforeManual = signInRequests;
  await popup.bringToFront();
  await popup.locator("#check-now").click();
  await waitUntil(async () => (await popup.locator("#status-title").textContent()) === "今日额度已增加");
  assert.equal(signInRequests, beforeManual + 1);
  assert.equal((await state()).completed["101"], dayKey());
  assert.equal(await popup.locator("#balance").textContent(), "$26.00");
  assert.equal(await popup.locator("#quota-before").textContent(), "$1.00");
  assert.equal(await popup.locator("#quota-after").textContent(), "$26.00");
  assert.equal(await popup.locator("#quota-change").textContent(), "+$25.00");
  assert.equal(await popup.locator("#quota-records tr").count(), 1);
  assert.equal(profilePage.isClosed(), false);
  await popup.screenshot({ path: resolve(artifacts, "popup-success.png"), fullPage: true });

  await popup.locator("#check-now").click();
  await waitUntil(async () => (await state()).lastResult.cached === true && !(await state()).running);
  assert.equal(signInRequests, beforeManual + 1);

  await profilePage.close();
  checkedInServer = false;
  await worker.evaluate(async key => {
    const value = (await chrome.storage.local.get(key))[key];
    value.completed = {};
    await chrome.storage.local.set({ [key]: value });
  }, STORAGE_KEY);
  const beforeTemporary = signInRequests;
  await waitUntil(() => popup.locator("#check-now").isEnabled());
  await popup.locator("#check-now").click();
  await waitUntil(async () => signInRequests === beforeTemporary + 1 && !(await state()).running);
  const leftovers = await worker.evaluate(() => chrome.tabs.query({ url: "https://anyrouter.top/*" }));
  assert.equal(leftovers.length, 0);

  mode = "expired";
  await worker.evaluate(async key => {
    const value = (await chrome.storage.local.get(key))[key];
    value.completed = {};
    await chrome.storage.local.set({ [key]: value });
  }, STORAGE_KEY);
  await popup.locator("#check-now").click();
  await waitUntil(async () => (await popup.locator("#status-title").textContent()) === "需要登录");
  assert.equal((await state()).lastResult.status, "login_required");
  assert.equal(signInRequests, beforeTemporary + 1);
  await popup.screenshot({ path: resolve(artifacts, "popup-login.png"), fullPage: true });

  mode = "success";
  await popup.locator("#enabled").check();
  await waitUntil(async () => (await state()).settings.enabled && !(await state()).running);
  await popup.locator("#time").fill("23:55");
  await popup.locator("#time").dispatchEvent("change");
  await waitUntil(async () => (await state()).settings.time === "23:55");
  const alarm = await worker.evaluate(() => chrome.alarms.get("anyrouter-daily"));
  assert.ok(alarm?.scheduledTime > Date.now());
  await popup.locator("#enabled").uncheck();
  await waitUntil(async () => !(await state()).settings.enabled);
  const stopped = await worker.evaluate(() => chrome.alarms.get("anyrouter-daily"));
  assert.equal(stopped, undefined);

  mode = "challenge";
  await worker.evaluate(async key => {
    const value = (await chrome.storage.local.get(key))[key];
    value.completed = {};
    await chrome.storage.local.set({ [key]: value });
  }, STORAGE_KEY);
  const beforeChallenge = signInRequests;
  await popup.locator("#check-now").click();
  await waitUntil(async () => (await popup.locator("#status-title").textContent()) === "需要网页验证");
  assert.equal(signInRequests, beforeChallenge);
  assert.deepEqual((await state()).completed, {});
  await popup.screenshot({ path: resolve(artifacts, "popup-verification.png"), fullPage: true });

  const tabStops = [];
  await popup.locator("#check-now").focus();
  for (let index = 0; index < 3; index++) {
    tabStops.push(await popup.evaluate(() => document.activeElement.id));
    await popup.keyboard.press("Tab");
  }
  assert.deepEqual(tabStops, ["check-now", "open-console", ""]);

  mode = "pending";
  checkedInServer = false;
  await worker.evaluate(async key => {
    const value = (await chrome.storage.local.get(key))[key];
    value.completed = {};
    value.quotaRecords = [];
    value.history = [];
    await chrome.storage.local.set({ [key]: value });
  }, STORAGE_KEY);
  await popup.locator("#check-now").click();
  await waitUntil(async () => (await popup.locator("#status-title").textContent()) === "额度到账待确认");
  assert.equal(await popup.locator("#quota-change").textContent(), "$0.00");
  await popup.screenshot({ path: resolve(artifacts, "popup-pending.png"), fullPage: true });
  quota += 12_500_000;
  const beforeProbe = signInRequests;
  await popup.locator("#refresh-balance").click();
  await waitUntil(async () => (await popup.locator("#status-title").textContent()) === "今日额度已增加");
  assert.equal(signInRequests, beforeProbe);
  assert.equal(await popup.locator("#quota-change").textContent(), "+$25.00");

  // Also verify pre-existing website check-in (e.g. user checked in on /profile before plugin ran today)
  mode = "success";
  checkedInServer = true;
  await worker.evaluate(async key => {
    const value = (await chrome.storage.local.get(key))[key];
    value.completed = {};
    value.quotaRecords = [];
    value.history = [];
    await chrome.storage.local.set({ [key]: value });
  }, STORAGE_KEY);
  const beforeAlreadyOnWeb = signInRequests;
  await popup.locator("#check-now").click();
  await waitUntil(async () => (await popup.locator("#status-title").textContent()) === "今日已完成签到");
  assert.equal(signInRequests, beforeAlreadyOnWeb);

  const widths = [320, 380, 768, 1024, 1440];
  const allLocales = ["zh-CN", "zh-TW", "en", "es", "pt-BR", "de", "fr", "ja", "ko", "hi", "ar", "ru", "uk", "tr", "th", "id"];
  for (const locale of allLocales) {
    await popup.locator("#locale-select").selectOption(locale);
    await waitUntil(async () => (await popup.evaluate(() => document.documentElement.lang)) === locale);
    const expectedDir = locale === "ar" ? "rtl" : "ltr";
    assert.equal(await popup.evaluate(() => document.documentElement.dir), expectedDir, `Unexpected dir for ${locale}`);
    for (const width of widths) {
      await popup.setViewportSize({ width, height: 900 });
      const layout = await popup.evaluate(() => ({ scroll: document.documentElement.scrollWidth, viewport: window.innerWidth }));
      assert.ok(layout.scroll <= layout.viewport, `Horizontal overflow at ${width}px (${locale})`);
    }
  }
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ extensionLoaded: true, manualCheckin: true, duplicatePrevented: true,
    temporaryTabClosed: true, userTabRetained: true, expiredLoginHandled: true,
    settingsPersisted: true, timerCreatedAndCleared: true, verificationHandled: true,
    dailyQuotaLedger: true, pendingCreditHandled: true, readonlyBalanceRefresh: true,
    preExistingWebsiteCheckinHandled: true, keyboardTabStops: tabStops,
    widths, pageErrors: errors,
    screenshots: ["popup-empty.png", "popup-success.png", "popup-login.png", "popup-verification.png"] }, null, 2));
} finally {
  await context.close();
  rmSync(profile, { recursive: true, force: true });
}
