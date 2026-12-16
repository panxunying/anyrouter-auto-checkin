import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describeCredit } from "../popup/quota-view.js";
import { upsertQuotaRecord } from "../lib/quota-ledger.js";

const contentScript = readFileSync(resolve(import.meta.dirname, "..", "content.js"), "utf8");

test("网页端提前签到记录在弹窗摘要中展示为今日已完成签到及奖励额度", () => {
  const [record] = upsertQuotaRecord([], {
    account: { id: "101", username: "demo_user" },
    day: "2026-12-02",
    timestamp: Date.parse("2026-12-02T15:30:00Z"),
    status: "already",
    posted: false,
    serverCheckedIn: true,
    balanceQuota: 50_000_000,
    rewardQuota: 12_500_000,
    message: "今日已签到。"
  });
  const credit = describeCredit(record);
  assert.equal(credit.kind, "confirmed");
  assert.equal(credit.title, "今日已完成签到");
  assert.match(credit.detail, /\+\$25\.00/);

  const cnyCredit = describeCredit({ ...record, reportedRewardQuota: 50_000_000 }, "zh-CN", "CNY");
  assert.equal(cnyCredit.kind, "confirmed");
  assert.match(cnyCredit.detail, /\+¥100\.00/);
});

test("content.js 同时支持 AnyRouter Cookie/BroadcastChannel 与 Sub2API auth_token 登录信号", () => {
  const sent = [];
  let broadcastHandler = null;
  class FakeBroadcastChannel {
    constructor(name) { this.name = name; }
    addEventListener(type, handler) { if (type === "message") broadcastHandler = handler; }
  }
  const createEnv = ({ hostname, pathname, cookie = "", storage = {}, querySelector = () => null }) => ({
    Date,
    location: { hostname, pathname },
    document: { cookie, hidden: false, addEventListener: () => {}, querySelector },
    window: { addEventListener: () => {} },
    localStorage: { getItem: key => storage[key] ?? null },
    BroadcastChannel: FakeBroadcastChannel,
    setInterval: () => 1,
    chrome: { runtime: { sendMessage: async msg => { sent.push({ hostname, ...msg }); } } }
  });

  // AnyRouter /sign-in without auth event: should not signal
  vm.runInNewContext(contentScript, createEnv({ hostname: "anyrouter.top", pathname: "/sign-in", cookie: "new_api_has_session=1" }));
  assert.equal(sent.length, 0);

  // AnyRouter /profile with new_api_has_session=1: signals PAGE_READY
  vm.runInNewContext(contentScript, createEnv({ hostname: "anyrouter.top", pathname: "/profile", cookie: "new_api_has_session=1" }));
  assert.equal(sent.length, 1);
  assert.equal(sent[0].hasSession, true);

  // AnyRouter BroadcastChannel authenticated event signals authEvent: true
  broadcastHandler({ data: { kind: "authenticated", sid: "sid_1" } });
  assert.equal(sent.length, 2);
  assert.equal(sent[1].authEvent, true);

  // Sub2API site (/login ignored)
  vm.runInNewContext(contentScript, createEnv({
    hostname: "ai.chatflowsai.com",
    pathname: "/login",
    storage: { auth_token: "tok", auth_user: JSON.stringify({ id: 107 }) }
  }));
  assert.equal(sent.length, 2);

  // Sub2API site (/custom/daily-checkin sends userId + hasSession)
  vm.runInNewContext(contentScript, createEnv({
    hostname: "ai.chatflowsai.com",
    pathname: "/custom/daily-checkin",
    storage: { auth_token: "tok", auth_user: JSON.stringify({ id: 107 }) }
  }));
  assert.equal(sent.length, 3);
  assert.equal(sent[2].userId, "107");
  assert.equal(sent[2].hasSession, true);

  // AgentRouter site (/console reads localStorage.user.id)
  vm.runInNewContext(contentScript, createEnv({
    hostname: "agentrouter.org",
    pathname: "/console",
    storage: { user: JSON.stringify({ id: 108 }) }
  }));
  assert.equal(sent.length, 4);
  assert.equal(sent[3].userId, "108");
  assert.equal(sent[3].hasSession, true);

  // 轻享AI site (/check-in uses Sub2API auth_token)
  vm.runInNewContext(contentScript, createEnv({
    hostname: "gogo.aiqingxiang.xyz",
    pathname: "/check-in",
    storage: { auth_token: "qx_tok", auth_user: JSON.stringify({ id: 209 }) }
  }));
  assert.equal(sent.length, 5);
  assert.equal(sent[4].userId, "209");
  assert.equal(sent[4].hasSession, true);

  // Telegram Web site (/k/#@keyruobot reads user_auth.id)
  vm.runInNewContext(contentScript, createEnv({
    hostname: "web.telegram.org",
    pathname: "/k/",
    storage: { user_auth: JSON.stringify({ dcID: 5, id: 778899 }) }
  }));
  assert.equal(sent.length, 6);
  assert.equal(sent[5].userId, "778899");
  assert.equal(sent[5].hasSession, true);

  // AI福利站 site (/checkin uses Sub2API auth_token)
  vm.runInNewContext(contentScript, createEnv({
    hostname: "apifuli.com",
    pathname: "/checkin",
    storage: { auth_token: "fuli_tok", auth_user: JSON.stringify({ id: 312 }) }
  }));
  assert.equal(sent.length, 7);
  assert.equal(sent[6].userId, "312");
  assert.equal(sent[6].hasSession, true);

  // 贾维斯 site (/custom/perks uses Sub2API auth_token)
  vm.runInNewContext(contentScript, createEnv({
    hostname: "jarvisai.to",
    pathname: "/custom/perks",
    storage: { auth_token: "jarvis_tok", auth_user: JSON.stringify({ id: 418 }) }
  }));
  assert.equal(sent.length, 8);
  assert.equal(sent[7].userId, "418");
  assert.equal(sent[7].hasSession, true);
});
