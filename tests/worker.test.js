import test from "node:test";
import assert from "node:assert/strict";
import { createWorker } from "../lib/worker.js";
import { ALARMS, SITES, STORAGE_KEY, normalizeState } from "../lib/core.js";

const timestamp = Date.parse("2026-11-09T04:00:00Z"); // 12:00 CST
const onlyAnyRouter = {
  anyrouter: true, omniai: false, xingchi: false, chatflows: false, agentrouter: false, qingxiang: false, keyruo: false, penguin: false
};
const success = {
  status: "success", message: "签到成功", account: { id: "101", username: "local_test" },
  day: "2026-11-09", balanceQuota: 13_000_000, balanceBeforeQuota: 500_000,
  usedBeforeQuota: 0, usedQuota: 0, balanceFresh: true, posted: true
};

function fakeBrowser({ initial = {}, tabs = [], results = [success], hold, activateTemporary = false } = {}) {
  const mergedInitial = {
    ...initial,
    settings: {
      siteEnabled: onlyAnyRouter,
      ...(initial.settings || {})
    }
  };
  const store = { [STORAGE_KEY]: normalizeState(mergedInitial) };
  const alarmMap = new Map();
  const tabMap = new Map(tabs.map(tab => [tab.id, { status: "complete", active: false, windowId: 1, ...tab }]));
  const calls = { execute: [], created: [], removed: [], badge: [] };
  let nextTabId = 100;
  const api = {
    storage: { local: {
      get: async key => ({ [key]: structuredClone(store[key]) }),
      set: async value => { Object.assign(store, structuredClone(value)); }
    } },
    alarms: {
      create: async (name, options) => { alarmMap.set(name, options); },
      get: async name => alarmMap.get(name),
      clear: async name => alarmMap.delete(name)
    },
    tabs: {
      query: async ({ url } = {}) => {
        const prefix = url ? url.replace(/\*$/, "") : "";
        return [...tabMap.values()].filter(tab => prefix ? tab.url?.startsWith(prefix) : SITES.some(s => tab.url?.startsWith(s.origin)));
      },
      get: async id => { if (!tabMap.has(id)) throw new Error("Missing tab"); return tabMap.get(id); },
      create: async options => {
        const tab = { ...options, id: nextTabId++, status: "complete", windowId: 1 };
        tabMap.set(tab.id, tab);
        calls.created.push(tab.id);
        return tab;
      },
      remove: async id => { calls.removed.push(id); tabMap.delete(id); },
      update: async (id, options) => { Object.assign(tabMap.get(id), options); }
    },
    windows: { update: async () => {} },
    scripting: { executeScript: async options => {
      calls.execute.push(options);
      if (hold) await hold;
      if (activateTemporary) tabMap.get(options.target.tabId).active = true;
      return [{ frameId: 0, result: typeof results === "function" ? results(options) : (results.shift() ?? success) }];
    } },
    action: {
      setBadgeText: async value => { calls.badge.push(value.text); },
      setBadgeBackgroundColor: async () => {}, setTitle: async () => {}
    },
    runtime: { getURL: path => `chrome-extension://test-extension/${path}` }
  };
  return { api, store, alarmMap, tabMap, calls };
}

test("首次自动签到建立定时器、保存结果并关闭自己创建的后台标签页", async () => {
  const mock = fakeBrowser();
  const worker = createWorker(mock.api, { now: () => timestamp, sleep: async () => {} });
  const state = await worker.runCheckin({ reason: "install" });
  assert.equal(state.completed["101"], "2026-11-09");
  assert.equal(state.running, null);
  assert.equal(state.history.length, 1);
  assert.equal(state.quotaRecords.length, 1);
  assert.equal(state.quotaRecords[0].beforeQuota, 500_000);
  assert.equal(state.quotaRecords[0].afterQuota, 13_000_000);
  assert.deepEqual(mock.calls.removed, mock.calls.created);
  assert.equal(mock.alarmMap.get(ALARMS.heartbeat).periodInMinutes, 30);
  assert.equal(mock.calls.badge.at(-1), "✓");
  assert.equal(mock.alarmMap.has(ALARMS.recovery), false);
});

test("八站点全部启用时顺序完成八站自动签到并清理临时后台页，全部成功后显示绿勾", async () => {
  const mock = fakeBrowser({
    initial: {
      settings: {
        enabled: true,
        time: "00:10",
        siteEnabled: { anyrouter: true, omniai: true, xingchi: true, chatflows: true, agentrouter: true, qingxiang: true, keyruo: true, penguin: true }
      }
    },
    results: options => {
      const site = options.args[0].site;
      return {
        status: "success",
        message: "签到成功",
        account: { id: site.id === "penguin" ? "usr_penguin-uuid" : `9${site.resetHour}`, username: `${site.id}_user` },
        day: "2026-11-09",
        balanceBeforeQuota: 500_000,
        balanceQuota: 10_500_000,
        posted: true,
        balanceFresh: true
      };
    }
  });
  // 12:05 CST (04:05Z) so ChatflowsAI (12:01 target) is also due
  const afternoon = Date.parse("2026-11-09T04:05:00Z");
  const worker = createWorker(mock.api, { now: () => afternoon, sleep: async () => {} });
  const state = await worker.runCheckin({ reason: "timer" });
  assert.equal(mock.calls.execute.length, 8);
  assert.equal(mock.calls.created.length, 8);
  assert.equal(mock.calls.removed.length, 8);
  for (const site of SITES) {
    assert.equal(state.sites[site.id].lastResult.status, "success");
  }
  assert.equal(state.sites.penguin.account.id, "usr_penguin-uuid");
  assert.equal(state.sites.penguin.completed["usr_penguin-uuid"], "2026-11-09");
  assert.equal(mock.calls.badge.at(-1), "✓");
});

test("Telegram 机器人站点不劫持用户其他聊天标签页，而是创建并回收专用后台标签页", async () => {
  const mock = fakeBrowser({
    initial: {
      settings: {
        enabled: true,
        time: "00:10",
        siteEnabled: { ...onlyAnyRouter, anyrouter: false, keyruo: true }
      }
    },
    tabs: [
      { id: 33, url: "https://web.telegram.org/k/#-1001234567890", active: true }
    ],
    results: () => ({
      status: "success",
      message: "签到成功！+100 积分（连续 1 天）",
      account: { id: "778899", username: "tg_778899" },
      day: "2026-11-09",
      balanceQuota: null,
      rewardQuota: 100 * 500_000,
      serverCheckedIn: true,
      noBalanceFeed: true
    })
  });
  const worker = createWorker(mock.api, { now: () => timestamp, sleep: async () => {} });
  const state = await worker.runCheckin({ reason: "manual", siteId: "keyruo" });
  assert.equal(mock.calls.execute[0].target.tabId !== 33, true);
  assert.equal(mock.calls.created.length, 1);
  assert.deepEqual(mock.calls.removed, mock.calls.created);
  assert.equal(mock.tabMap.has(33), true);
  assert.equal(state.sites.keyruo.completed["778899"], "2026-11-09");
  assert.equal(mock.calls.badge.at(-1), "✓");
});

test("AgentRouter 凭据仅存独立本地键，snapshot 不泄露密码，且 content script 无法读写凭据", async () => {
  const mock = fakeBrowser({
    initial: { settings: { enabled: false, siteEnabled: { ...onlyAnyRouter, agentrouter: true } } }
  });
  const worker = createWorker(mock.api, { now: () => timestamp, sleep: async () => {} });
  const popupSender = { url: "chrome-extension://test-extension/popup/popup.html" };
  await assert.rejects(worker.handleMessage({
    type: "SAVE_CREDENTIALS", siteId: "agentrouter", credentials: { username: "a@b.com", password: "SECRET_PASSWORD" }
  }, { url: "https://agentrouter.org/console", tab: { id: 1 }, frameId: 0 }), /不支持的消息来源/);

  const saved = await worker.handleMessage({
    type: "SAVE_CREDENTIALS", siteId: "agentrouter", credentials: { username: "a@b.com", password: "SECRET_PASSWORD" }
  }, popupSender);
  assert.equal(saved.sites.agentrouter.credentials.configured, true);
  assert.equal(saved.sites.agentrouter.credentials.username, "a@b.com");
  assert.equal(JSON.stringify(saved).includes("SECRET_PASSWORD"), false);

  await worker.handleMessage({ type: "CHECK_NOW", siteId: "agentrouter" }, popupSender);
  assert.equal(mock.calls.execute[0].args[0].credentials.username, "a@b.com");
  assert.equal(mock.calls.execute[0].args[0].credentials.password, "SECRET_PASSWORD");

  const cleared = await worker.handleMessage({ type: "CLEAR_CREDENTIALS", siteId: "agentrouter" }, popupSender);
  assert.equal(cleared.sites.agentrouter.credentials.configured, false);
});

test("不同站点的 PAGE_READY 信号并发到达时按队列依次执行，不互相丢弃", async () => {
  const mock = fakeBrowser({
    initial: {
      settings: {
        enabled: true,
        time: "00:10",
        siteEnabled: { anyrouter: true, omniai: true, xingchi: true, chatflows: true }
      }
    },
    tabs: [
      { id: 10, url: "https://sub.omniai.cc/dashboard", active: true },
      { id: 20, url: "https://xingchiapi.com/dashboard", active: false }
    ],
    results: options => ({
      status: "already",
      message: "今日已签到。",
      account: { id: "88", username: options.args[0].site.id },
      day: "2026-11-09",
      balanceQuota: 5_000_000,
      rewardQuota: 1_000_000,
      serverCheckedIn: true
    })
  });
  const worker = createWorker(mock.api, { now: () => timestamp, sleep: async () => {} });
  await Promise.all([
    worker.handleMessage({ type: "PAGE_READY", userId: "88", hasSession: true }, { url: "https://sub.omniai.cc/dashboard", tab: { id: 10 }, frameId: 0 }),
    worker.handleMessage({ type: "PAGE_READY", userId: "88", hasSession: true }, { url: "https://xingchiapi.com/dashboard", tab: { id: 20 }, frameId: 0 })
  ]);
  // Wait for queued background promises to settle
  await worker.snapshot();
  await new Promise(resolve => setTimeout(resolve, 20));
  const state = await worker.snapshot();
  assert.equal(state.sites.omniai.completed["88"], "2026-11-09");
  assert.equal(state.sites.xingchi.completed["88"], "2026-11-09");
});

test("复用已有控制台标签页，签到后保留用户标签页", async () => {
  const mock = fakeBrowser({ tabs: [{ id: 1, url: "https://anyrouter.top/profile", active: true }] });
  const worker = createWorker(mock.api, { now: () => timestamp, sleep: async () => {} });
  await worker.runCheckin({ reason: "manual" });
  assert.equal(mock.calls.execute[0].target.tabId, 1);
  assert.equal(mock.calls.created.length, 0);
  assert.equal(mock.calls.removed.length, 0);
});

test("用户主动打开临时标签页时不关闭该标签页", async () => {
  const mock = fakeBrowser({ activateTemporary: true });
  const worker = createWorker(mock.api, { now: () => timestamp, sleep: async () => {} });
  await worker.runCheckin({ reason: "manual" });
  assert.equal(mock.calls.created.length, 1);
  assert.equal(mock.calls.removed.length, 0);
});

test("同时收到全站签到和单站信号时复用进行中的全站任务不重复执行", async () => {
  let release;
  const hold = new Promise(resolve => { release = resolve; });
  const mock = fakeBrowser({ hold });
  const worker = createWorker(mock.api, { now: () => timestamp, sleep: async () => {} });
  const first = worker.runCheckin({ reason: "manual" });
  const second = worker.runCheckin({ reason: "page", siteId: "anyrouter" });
  release();
  const [one, two] = await Promise.all([first, second]);
  assert.equal(mock.calls.execute.length, 1);
  assert.deepEqual(one.completed, two.completed);
});

test("自动关闭时移除所有自动闹钟，仍支持手动签到", async () => {
  const mock = fakeBrowser();
  const worker = createWorker(mock.api, { now: () => timestamp, sleep: async () => {} });
  await worker.changeSettings({ enabled: false });
  await worker.runCheckin({ reason: "timer" });
  assert.equal(mock.calls.execute.length, 0);
  const state = await worker.runCheckin({ reason: "manual" });
  assert.equal(state.completed["101"], "2026-11-09");
  assert.equal(mock.alarmMap.has(ALARMS.daily), false);
  assert.equal(mock.alarmMap.has(ALARMS.heartbeat), false);
  assert.equal(mock.alarmMap.has(ALARMS.retry), false);
});

test("失败不会保存成功日期，重试结束前收到闹钟不会重复请求", async () => {
  const mock = fakeBrowser({ results: [{ status: "network_error", message: "offline", retryable: true }] });
  let now = timestamp;
  const worker = createWorker(mock.api, { now: () => now, sleep: async () => {} });
  const state = await worker.runCheckin({ reason: "timer" });
  assert.deepEqual(state.completed, {});
  assert.equal(state.retry.at, timestamp + 10 * 60_000);
  await worker.onAlarm({ name: ALARMS.heartbeat });
  assert.equal(mock.calls.execute.length, 1);
  now = state.retry.at;
  await worker.onAlarm({ name: ALARMS.retry });
  assert.equal(mock.calls.execute.length, 2);
  assert.equal((await worker.snapshot()).retry, null);
});

test("服务 worker 重启时回收遗留的后台页并清除运行锁", async () => {
  const mock = fakeBrowser({
    initial: { running: { ownedTabId: 3, startedAt: timestamp - 1000 }, settings: { enabled: false } },
    tabs: [{ id: 3, url: "https://sub.omniai.cc/dashboard", active: false }]
  });
  const worker = createWorker(mock.api, { now: () => timestamp, sleep: async () => {} });
  const state = await worker.snapshot();
  assert.equal(state.running, null);
  assert.deepEqual(mock.calls.removed, [3]);
});

test("网站 content script 只能发送页面就绪信号，不能更改插件设置", async () => {
  const mock = fakeBrowser({ initial: { settings: { enabled: false } } });
  const worker = createWorker(mock.api, { now: () => timestamp, sleep: async () => {} });
  await assert.rejects(worker.handleMessage({ type: "SET_SETTINGS", settings: { enabled: true } }, {
    url: "https://anyrouter.top/profile", tab: { id: 1 }, frameId: 0
  }), /不支持的消息来源/);
  const result = await worker.handleMessage({ type: "PAGE_READY", userId: "101" }, {
    url: "https://evil.test/", tab: { id: 1 }, frameId: 0
  });
  assert.equal(result.ok, false);
  assert.equal(mock.calls.execute.length, 0);
});

test("扩展弹窗在独立标签页预览时同样可读取状态与切换选中站点", async () => {
  const mock = fakeBrowser({ initial: { settings: { enabled: false } } });
  const worker = createWorker(mock.api, { now: () => timestamp, sleep: async () => {} });
  const sender = { url: "chrome-extension://test-extension/popup/popup.html", tab: { id: 2 }, frameId: 0 };
  const result = await worker.handleMessage({ type: "SELECT_SITE", siteId: "chatflows" }, sender);
  assert.equal(result.selectedSiteId, "chatflows");
});

test("新标签页暂时 about:blank 时等导航结束再签到", async () => {
  const mock = fakeBrowser();
  const originalGet = mock.api.tabs.get;
  let reads = 0;
  mock.api.tabs.get = async id => {
    reads++;
    return reads === 1 ? { id, url: "about:blank", pendingUrl: "https://anyrouter.top/profile", status: "loading" } : originalGet(id);
  };
  const worker = createWorker(mock.api, { now: () => timestamp, sleep: async () => {} });
  const state = await worker.runCheckin({ reason: "manual" });
  assert.equal(state.lastResult.status, "success");
  assert.equal(mock.calls.execute.length, 1);
});

test("接口成功但额度没有增加时显示问号并安排只读额度复核", async () => {
  const mock = fakeBrowser({ results: [{ ...success, balanceQuota: 500_000 }] });
  const worker = createWorker(mock.api, { now: () => timestamp, sleep: async () => {} });
  const state = await worker.runCheckin({ reason: "manual" });
  assert.equal(mock.calls.badge.at(-1), "?");
  assert.equal(state.balanceReview.at, timestamp + 5 * 60_000);
  assert.equal(mock.alarmMap.has(ALARMS.balance), true);
});

test("延迟复核只刷新余额，保留最初签到前基准且不重复 POST", async () => {
  const mock = fakeBrowser({ results: [
    { ...success, balanceQuota: 500_000 },
    { status: "ready", account: success.account, day: success.day, balanceQuota: 13_000_000, usedQuota: 0 }
  ] });
  let now = timestamp;
  const worker = createWorker(mock.api, { now: () => now, sleep: async () => {} });
  const first = await worker.runCheckin({ reason: "manual" });
  now = first.balanceReview.at;
  await worker.onAlarm({ name: ALARMS.balance });
  const state = await worker.snapshot();
  assert.equal(mock.calls.execute[1].args[0].operation, "probe");
  assert.equal(state.quotaRecords[0].beforeQuota, 500_000);
  assert.equal(state.quotaRecords[0].afterQuota, 13_000_000);
  assert.equal(state.balanceReview, null);
  assert.equal(mock.calls.badge.at(-1), "✓");
  assert.equal(state.completed["101"], "2026-11-09");
});

test("手动重新签到可绕过本机完成记录", async () => {
  const mock = fakeBrowser({ initial: { account: success.account, completed: { "101": success.day } } });
  const worker = createWorker(mock.api, { now: () => timestamp, sleep: async () => {} });
  await worker.handleMessage({ type: "CHECK_NOW", siteId: "anyrouter", force: true }, { url: "chrome-extension://test-extension/popup/popup.html" });
  assert.equal(mock.calls.execute[0].args[0].force, true);
});

test("额度复核最多三次，未到账时持续保留待确认标记", async () => {
  const unchanged = { ...success, balanceQuota: 500_000 };
  const probe = { status: "ready", account: success.account, day: success.day, balanceQuota: 500_000, usedQuota: 0 };
  const mock = fakeBrowser({ results: [unchanged, probe, probe, probe] });
  let now = timestamp;
  const worker = createWorker(mock.api, { now: () => now, sleep: async () => {} });
  let state = await worker.runCheckin({ reason: "manual" });
  for (let index = 0; index < 3; index++) {
    assert.ok(state.balanceReview?.at > now);
    now = state.balanceReview.at;
    await worker.onAlarm({ name: ALARMS.balance });
    state = await worker.snapshot();
  }
  assert.equal(state.balanceReview, null);
  assert.equal(mock.calls.execute.length, 4);
  assert.equal(mock.calls.badge.at(-1), "?");
  assert.equal(state.quotaRecords[0].beforeQuota, 500_000);
  assert.equal(mock.alarmMap.has(ALARMS.balance), false);
});

test("网页端已签到确认时显示绿勾且不安排额度复核，同时优先复用应用标签页", async () => {
  const mock = fakeBrowser({
    tabs: [
      { id: 1, url: "https://anyrouter.top/sign-in", active: false },
      { id: 2, url: "https://anyrouter.top/profile", active: false }
    ],
    results: [{
      status: "already", message: "今日已签到。", account: { id: "101", username: "local_test" },
      day: "2026-11-09", balanceQuota: 50_000_000, balanceBeforeQuota: 50_000_000,
      rewardQuota: 12_500_000, posted: false, serverCheckedIn: true
    }]
  });
  const worker = createWorker(mock.api, { now: () => timestamp, sleep: async () => {} });
  const state = await worker.runCheckin({ reason: "manual" });
  assert.equal(mock.calls.execute[0].target.tabId, 2);
  assert.equal(mock.calls.badge.at(-1), "✓");
  assert.equal(state.balanceReview, null);
  assert.equal(mock.alarmMap.has(ALARMS.balance), false);
});
