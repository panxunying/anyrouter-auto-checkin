import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { checkinInPage } from "../lib/page-client.js";

const timestamp = Date.parse("2026-12-02T04:00:00Z");
class TestDate extends Date {
  constructor(...arguments_) { super(...(arguments_.length ? arguments_ : [timestamp])); }
  static now() { return timestamp; }
}

const authBundle = (id = 101) => ({
  success: true,
  data: {
    access_token: "BEARER_SECRET_TOKEN_DO_NOT_LEAK",
    token_type: "Bearer",
    access_expires_at: Math.floor(timestamp / 1000) + 900,
    user: { id, username: `test_${id}`, role: 1 },
    session: { sid: "sid_secret_1", current: true }
  }
});

const self = (id = 101, quota = 500_000, used = 0) => ({
  success: true,
  data: { id, username: `test_${id}`, quota, used_quota: used, access_token: "TEST_SECRET_MUST_NOT_ESCAPE" }
});

const checkinStatus = ({ checkedInToday = false, records = [], enabled = true } = {}) => ({
  success: true,
  data: {
    enabled,
    stats: {
      checked_in_today: checkedInToday,
      total_checkins: records.length,
      records
    }
  }
});

async function simulate(responses, options = {}, overrides = {}) {
  const requests = [];
  const context = {
    Date: TestDate, setTimeout, clearTimeout, AbortController,
    navigator: { locks: { request: (_name, _opts, fn) => fn() } },
    location: { origin: "https://anyrouter.top" },
    document: {
      cookie: "new_api_has_session=1",
      body: { innerText: "Any Router" },
      querySelector: () => ({}),
      documentElement: { innerHTML: "<div id='root'>Any Router</div>" }
    },
    localStorage: { getItem: key => key === "user" ? JSON.stringify({ id: 999, access_token: "STALE_LEGACY_SECRET" }) : null },
    fetch: async (url, init) => {
      requests.push({ url, init });
      const next = responses.shift();
      if (next instanceof Error) throw next;
      if (!next) throw new Error(`Unexpected request: ${init?.method || "GET"} ${url}`);
      const status = next.status ?? 200;
      return {
        status, ok: status >= 200 && status < 300,
        headers: { get: key => key === "Date" ? new Date(timestamp).toUTCString() : null },
        text: async () => typeof next.body === "string" ? next.body : JSON.stringify(next.body)
      };
    },
    ...overrides
  };
  const result = await vm.runInNewContext(`(${checkinInPage.toString()})(${JSON.stringify(options)})`, context);
  return { result: JSON.parse(JSON.stringify(result)), requests };
}

test("新版 Bearer 认证后查询签到状态并调用 /api/user/checkin，不把令牌带回插件", async () => {
  const { result, requests } = await simulate([
    { body: authBundle(101) },
    { body: self(101, 500_000) },
    { body: checkinStatus({ checkedInToday: false }) },
    { body: { success: true, message: "签到成功", data: { checkin_date: "2026-12-02", quota_awarded: 12_500_000 } } },
    { body: self(101, 13_000_000) }
  ]);
  assert.equal(result.status, "success");
  assert.equal(result.account.id, "101");
  assert.equal(result.balanceBeforeQuota, 500_000);
  assert.equal(result.balanceQuota, 13_000_000);
  assert.equal(result.rewardQuota, 12_500_000);
  assert.equal(result.balanceFresh, true);
  assert.equal(result.posted, true);
  assert.equal(result.serverCheckedIn, true);
  assert.equal(requests[0].url, "https://anyrouter.top/api/user/auth/refresh");
  assert.equal(requests[0].init.method, "POST");
  assert.equal(requests[1].init.headers.Authorization, "Bearer BEARER_SECRET_TOKEN_DO_NOT_LEAK");
  assert.equal(requests[2].url, "https://anyrouter.top/api/user/checkin?month=2026-12");
  assert.equal(requests[3].url, "https://anyrouter.top/api/user/checkin");
  assert.equal(requests[3].init.method, "POST");
  assert.equal(JSON.stringify(result).includes("SECRET"), false);
});

test("网页端当天已签到时通过 GET /api/user/checkin 直接确认并读取奖励，不重复发 POST", async () => {
  const { result, requests } = await simulate([
    { body: authBundle(101) },
    { body: self(101, 50_000_000) },
    { body: checkinStatus({
      checkedInToday: true,
      records: [{ checkin_date: "2026-12-02", quota_awarded: 12_500_000 }]
    }) }
  ]);
  assert.equal(result.status, "already");
  assert.equal(result.serverCheckedIn, true);
  assert.equal(result.posted, undefined);
  assert.equal(result.rewardQuota, 12_500_000);
  assert.equal(requests.length, 3);
});

test("认证刷新遇到 409 AUTH_REFRESH_RACE 时短暂等待后自动重试成功", async () => {
  const { result, requests } = await simulate([
    { status: 409, body: { success: false, code: "AUTH_REFRESH_RACE", message: "Refresh race" } },
    { body: authBundle(101) },
    { body: self(101, 500_000) },
    { body: checkinStatus({ checkedInToday: true, records: [{ checkin_date: "2026-12-02", quota_awarded: 12_500_000 }] }) }
  ], {}, { setTimeout: callback => { queueMicrotask(callback); return 1; }, clearTimeout: () => {} });
  assert.equal(result.status, "already");
  assert.equal(requests[0].url, "https://anyrouter.top/api/user/auth/refresh");
  assert.equal(requests[1].url, "https://anyrouter.top/api/user/auth/refresh");
});

test("新版认证 401 时忽略残留的旧版 localStorage.user，不误判账号或继续请求签到", async () => {
  const { result, requests } = await simulate([
    { status: 401, body: { success: false, message: "Unauthorized" } }
  ]);
  assert.equal(result.status, "login_required");
  assert.equal(result.attemptedUserId, null);
  assert.equal(requests.length, 1);
});

test("旧版站点返回 404 时兼容回退 New-Api-User 与 /api/user/sign_in", async () => {
  const { result, requests } = await simulate([
    { status: 404, body: { success: false, message: "Not Found" } },
    { body: self(101, 500_000) },
    { status: 404, body: { success: false, message: "Not Found" } },
    { status: 404, body: { success: false, message: "Not Found" } },
    { body: { success: true, message: "签到成功" } },
    { body: self(101, 13_000_000) }
  ], {}, {
    localStorage: { getItem: key => key === "user" ? JSON.stringify({ id: 101 }) : null }
  });
  assert.equal(result.status, "success");
  assert.equal(requests[1].init.headers["New-Api-User"], "101");
  assert.equal(requests[4].url, "https://anyrouter.top/api/user/sign_in");
});

test("当天已确认的账号仍核对真实会话但不请求签到接口", async () => {
  const { result, requests } = await simulate([
    { body: authBundle(101) },
    { body: self(101) }
  ], { completed: { "101": "2026-12-02" } });
  assert.equal(result.status, "already");
  assert.equal(result.cached, true);
  assert.equal(requests.length, 2);
});

test("网站 false 加今日已签到是已完成，Turnstile 验证提示返回 verification_required", async () => {
  const already = await simulate([
    { body: authBundle(101) },
    { body: self(101) },
    { body: checkinStatus({ checkedInToday: false }) },
    { body: { success: false, message: "今日已签到" } },
    { body: self(101) }
  ]);
  assert.equal(already.result.status, "already");

  const turnstile = await simulate([
    { body: authBundle(101) },
    { body: self(101) },
    { body: checkinStatus({ checkedInToday: false }) },
    { body: { success: false, message: "Turnstile verification failed" } }
  ]);
  assert.equal(turnstile.result.status, "verification_required");
  assert.equal(turnstile.result.retryable, true);

  const failure = await simulate([
    { body: authBundle(101) },
    { body: self(101) },
    { body: checkinStatus({ checkedInToday: false }) },
    { body: { success: false, message: "签到失败，请稍后重试" } }
  ]);
  assert.equal(failure.result.status, "failure");
});

test("返回空对象或字符串 success 的网页不会伪造签到成功", async () => {
  const ambiguous = await simulate([
    { body: authBundle(101) }, { body: self(101) }, { body: checkinStatus({ checkedInToday: false }) }, { body: {} }
  ]);
  assert.equal(ambiguous.result.status, "failure");
  const html = await simulate([
    { body: authBundle(101) }, { body: self(101) }, { body: checkinStatus({ checkedInToday: false }) }, { body: "<html>success</html>" }
  ]);
  assert.equal(html.result.status, "interface_changed");
});

test("防护 HTML 被识别为需要网页验证，不执行页面返回的脚本", async () => {
  const { result } = await simulate([
    { body: "<html><script>var arg1='123';document.cookie='acw_sc__v2=123'</script></html>" }
  ]);
  assert.equal(result.status, "verification_required");
  assert.equal(result.retryable, true);
});

test("限流和服务端错误等待重试", async () => {
  for (const status of [429, 503]) {
    const { result } = await simulate([{ status, body: { success: false, message: "Temporarily unavailable" } }]);
    assert.equal(result.status, "server_error");
    assert.equal(result.retryable, true);
  }
});

test("网站用 HTML 返回限流或网关错误时仍可重试", async () => {
  for (const status of [429, 502]) {
    const { result } = await simulate([{ status, body: "<html>Temporarily unavailable</html>" }]);
    assert.equal(result.status, "server_error");
    assert.equal(result.retryable, true);
  }
});

test("认证令牌与 /api/user/self 账号不一致则中止签到，避免串账号", async () => {
  const { result, requests } = await simulate([
    { body: authBundle(101) },
    { body: self(102) }
  ]);
  assert.equal(result.status, "account_changed");
  assert.equal(requests.length, 2);
});

test("已成功的 POST 不受随后余额接口断网影响", async () => {
  const { result } = await simulate([
    { body: authBundle(101) },
    { body: self(101) },
    { body: checkinStatus({ checkedInToday: false }) },
    { body: { success: true, message: "签到成功", data: { quota_awarded: 12_500_000 } } },
    new Error("offline")
  ]);
  assert.equal(result.status, "success");
  assert.equal(result.balanceFresh, false);
});

test("网站关闭签到不计入已完成记录", async () => {
  const { result } = await simulate([
    { body: authBundle(101) },
    { body: self(101) },
    { body: checkinStatus({ enabled: false }) }
  ]);
  assert.equal(result.status, "disabled");
});

test("序列化函数运行在错误域名时拒绝发请求", async () => {
  const { result, requests } = await simulate([], {}, { location: { origin: "https://unrelated.test" } });
  assert.equal(result.status, "interface_changed");
  assert.equal(requests.length, 0);
});

test("只读刷新不调用签到接口，即使本机已经记录完成", async () => {
  const { result, requests } = await simulate([
    { body: authBundle(101) },
    { body: self(101) }
  ], { operation: "probe", completed: { "101": "2026-12-02" } });
  assert.equal(result.status, "ready");
  assert.equal(requests.length, 2);
  assert.equal(result.posted, undefined);
});

test("额度延迟显示时有限复查直到观察到增加", async () => {
  const { result, requests } = await simulate([
    { body: authBundle(101) },
    { body: self(101, 500_000) },
    { body: checkinStatus({ checkedInToday: false }) },
    { body: { success: true, data: { quota_awarded: 12_500_000 } } },
    { body: self(101, 500_000) },
    { body: self(101, 13_000_000) }
  ], {}, { setTimeout: callback => { queueMicrotask(callback); return 1; }, clearTimeout: () => {} });
  assert.equal(result.balanceQuota, 13_000_000);
  assert.equal(result.balanceBeforeQuota, 500_000);
  assert.equal(requests.length, 6);
});

test("OmniAi (sub2api-custom-checkin) 读取余额并完成每日签到，美元金额统一换算且不泄露令牌", async () => {
  const store = new Map([
    ["auth_token", "OMNI_ACCESS_SECRET"],
    ["refresh_token", "OMNI_REFRESH_SECRET"],
    ["auth_user", JSON.stringify({ id: 105, email: "demo_user@example.com" })]
  ]);
  const { result, requests } = await simulate([
    { body: { code: 0, message: "success", data: { id: 105, email: "demo_user@example.com", username: "", balance: 1000.5 } } },
    { body: { code: 0, message: "success", data: { enabled: true, checked_in: false, can_checkin: true, amount: 288, period_key: "2026-12-02" } } },
    { body: { code: 0, message: "success", data: { amount: 288 } } },
    { body: { code: 0, message: "success", data: { id: 105, email: "demo_user@example.com", username: "", balance: 1288.5 } } }
  ], {
    site: { id: "omniai", name: "OmniAi", origin: "https://sub.omniai.cc", protocol: "sub2api-custom-checkin", resetHour: 0 }
  }, {
    location: { origin: "https://sub.omniai.cc" },
    localStorage: { getItem: key => store.get(key) ?? null, setItem: (key, val) => store.set(key, val) }
  });
  assert.equal(result.status, "success");
  assert.equal(result.account.id, "105");
  assert.equal(result.account.username, "demo_user");
  assert.equal(result.balanceBeforeQuota, Math.round(1000.5 * 500_000));
  assert.equal(result.balanceQuota, Math.round(1288.5 * 500_000));
  assert.equal(result.rewardQuota, 288 * 500_000);
  assert.equal(requests[1].url, "https://sub.omniai.cc/api/checkin/status");
  assert.equal(requests[2].url, "https://sub.omniai.cc/api/checkin");
  assert.equal(JSON.stringify(result).includes("SECRET"), false);
});

test("星驰API (sub2api-user-checkin) 支持 access_token 过期自动 refresh 并调用 /api/v1/user/checkin", async () => {
  const store = new Map([
    ["auth_token", "EXPIRED_XINGCHI_SECRET"],
    ["refresh_token", "VALID_XINGCHI_REFRESH_SECRET"],
    ["token_expires_at", String(timestamp - 5_000)],
    ["auth_user", JSON.stringify({ id: 106, username: "demo_xingchi" })]
  ]);
  const { result, requests } = await simulate([
    { body: { code: 0, message: "success", data: { access_token: "NEW_XINGCHI_SECRET", refresh_token: "ROTATED_REFRESH_SECRET", expires_in: 7200 } } },
    { body: { code: 0, message: "success", data: { id: 106, username: "demo_xingchi", balance: 2000.25 } } },
    { body: { code: 0, message: "success", data: { enabled: true, claimed_today: false, amount: 300, today: "2026-12-02" } } },
    { body: { code: 0, message: "success", data: { amount: 300 } } },
    { body: { code: 0, message: "success", data: { id: 106, username: "demo_xingchi", balance: 2300.25 } } }
  ], {
    site: { id: "xingchi", name: "星驰API", origin: "https://xingchiapi.com", protocol: "sub2api-user-checkin", resetHour: 0 }
  }, {
    location: { origin: "https://xingchiapi.com" },
    localStorage: { getItem: key => store.get(key) ?? null, setItem: (key, val) => store.set(key, val) }
  });
  assert.equal(result.status, "success");
  assert.equal(store.get("auth_token"), "NEW_XINGCHI_SECRET");
  assert.equal(store.get("refresh_token"), "ROTATED_REFRESH_SECRET");
  assert.equal(requests[0].url, "https://xingchiapi.com/api/v1/auth/refresh");
  assert.equal(requests[2].url, "https://xingchiapi.com/api/v1/user/checkin?timezone=Asia%2FShanghai");
  assert.equal(requests[3].url, "https://xingchiapi.com/api/v1/user/checkin");
  assert.equal(result.rewardQuota, 300 * 500_000);
});

test("ChatflowsAI (resetHour=12) 在正午前使用上一日 period_key 并正确处理 409 已领取响应", async () => {
  // 2026-12-02T03:00:00Z = 2026-12-02 11:00 CST (正午 12:00 前，仍属 2026-12-01 周期)
  const beforeNoon = Date.parse("2026-12-02T03:00:00Z");
  class MorningDate extends Date {
    constructor(...args) { super(...(args.length ? args : [beforeNoon])); }
    static now() { return beforeNoon; }
  }
  const store = new Map([
    ["auth_token", "CHATFLOWS_SECRET"],
    ["auth_user", JSON.stringify({ id: 107, email: "demo_user@example.com" })]
  ]);
  const { result } = await simulate([
    { body: { code: 0, message: "success", data: { id: 107, email: "demo_user@example.com", username: "", balance: 500.25 } } },
    { body: { code: 0, message: "success", data: { user_id: 107, balance: 500.25, period_key: "2026-12-01", amount: 50, can_checkin: true, checked_in: false, reset_hour: 12 } } },
    { status: 409, body: { code: 409, message: "本轮已签到" } },
    { body: { code: 0, message: "success", data: { id: 107, email: "demo_user@example.com", username: "", balance: 500.25 } } }
  ], {
    site: { id: "chatflows", name: "ChatflowsAI", origin: "https://ai.chatflowsai.com", protocol: "sub2api-custom-checkin", resetHour: 12 }
  }, {
    Date: MorningDate,
    location: { origin: "https://ai.chatflowsai.com" },
    localStorage: { getItem: key => store.get(key) ?? null, setItem: (key, val) => store.set(key, val) }
  });
  assert.equal(result.status, "already");
  assert.equal(result.day, "2026-12-01");
  assert.equal(result.rewardQuota, 50 * 500_000);
});

test("AgentRouter (newapi-relogin) 今日 type=4 日志已有签到记录时直接确认且不登出", async () => {
  const store = new Map([["user", JSON.stringify({ id: 108, username: "demo_agent" })]]);
  const { result, requests } = await simulate([
    { body: { success: true, data: { id: 108, username: "demo_agent", quota: 62_500_000, used_quota: 10_000_000 } } },
    { body: { success: true, data: { total: 1, items: [{ id: 12, type: 4, content: "每日签到成功，增加额度 ＄25.000000 额度" }] } } }
  ], {
    site: { id: "agentrouter", name: "AgentRouter", origin: "https://agentrouter.org", protocol: "newapi-relogin", resetHour: 0 },
    credentials: { username: "user@example.com", password: "MY_RELOGIN_SECRET_PASS" }
  }, {
    location: { origin: "https://agentrouter.org" },
    localStorage: { getItem: key => store.get(key) ?? null, setItem: (key, val) => store.set(key, val) }
  });
  assert.equal(result.status, "already");
  assert.equal(result.serverCheckedIn, true);
  assert.equal(result.rewardQuota, 12_500_000);
  assert.equal(requests.length, 2);
  assert.equal(requests.some(r => r.url.includes("/logout") || r.url.includes("/login")), false);
  assert.equal(JSON.stringify(result).includes("SECRET"), false);
});

test("AgentRouter 今日未签到时自动登出并重新登录领取 $25，且不泄露密码", async () => {
  const store = new Map([["user", JSON.stringify({ id: 108, username: "demo_agent" })]]);
  const { result, requests } = await simulate([
    { body: { success: true, data: { id: 108, username: "demo_agent", quota: 50_000_000, used_quota: 10_000_000 } } },
    { body: { success: true, data: { total: 0, items: [] } } },
    { body: { success: true, data: { turnstile_check: false } } },
    { body: { success: true, message: "" } },
    { body: { success: true, data: { id: 108, username: "demo_agent", quota: 62_500_000, used_quota: 10_000_000, checked_in: true } } },
    { body: { success: true, data: { id: 108, username: "demo_agent", quota: 62_500_000, used_quota: 10_000_000 } } },
    { body: { success: true, data: { total: 1, items: [{ id: 13, type: 4, content: "每日签到成功，增加额度 ＄25.000000 额度" }] } } }
  ], {
    site: { id: "agentrouter", name: "AgentRouter", origin: "https://agentrouter.org", protocol: "newapi-relogin", resetHour: 0 },
    credentials: { username: "user@example.com", password: "MY_RELOGIN_SECRET_PASS" }
  }, {
    setTimeout: callback => { queueMicrotask(callback); return 1; },
    clearTimeout: () => {},
    location: { origin: "https://agentrouter.org" },
    localStorage: { getItem: key => store.get(key) ?? null, setItem: (key, val) => store.set(key, val) }
  });
  assert.equal(result.status, "success");
  assert.equal(result.posted, true);
  assert.equal(result.serverCheckedIn, true);
  assert.equal(result.balanceBeforeQuota, 50_000_000);
  assert.equal(result.balanceQuota, 62_500_000);
  assert.equal(result.rewardQuota, 12_500_000);
  assert.equal(requests[3].url, "https://agentrouter.org/api/user/logout");
  assert.equal(requests[4].url, "https://agentrouter.org/api/user/login?turnstile=");
  assert.equal(requests[4].init.method, "POST");
  assert.equal(JSON.parse(store.get("user")).checked_in, true);
  assert.equal(JSON.stringify(result).includes("SECRET"), false);
});

test("AgentRouter 开启 Turnstile 时在登出前中止，不把用户踢下线", async () => {
  const store = new Map([["user", JSON.stringify({ id: 108, username: "demo_agent" })]]);
  const { result, requests } = await simulate([
    { body: { success: true, data: { id: 108, username: "demo_agent", quota: 50_000_000, used_quota: 0 } } },
    { body: { success: true, data: { total: 0, items: [] } } },
    { body: { success: true, data: { turnstile_check: true } } }
  ], {
    site: { id: "agentrouter", name: "AgentRouter", origin: "https://agentrouter.org", protocol: "newapi-relogin", resetHour: 0 },
    credentials: { username: "user@example.com", password: "MY_RELOGIN_SECRET_PASS" }
  }, {
    location: { origin: "https://agentrouter.org" },
    localStorage: { getItem: key => store.get(key) ?? null, setItem: (key, val) => store.set(key, val) }
  });
  assert.equal(result.status, "verification_required");
  assert.equal(requests.some(r => r.url.includes("/logout")), false);
});

test("AgentRouter 密码错误返回不可自动重试的 login_required，避免反复触发锁定", async () => {
  const store = new Map();
  const { result } = await simulate([
    { body: { success: true, data: { turnstile_check: false } } },
    { body: { success: false, message: "用户名或密码错误" } }
  ], {
    site: { id: "agentrouter", name: "AgentRouter", origin: "https://agentrouter.org", protocol: "newapi-relogin", resetHour: 0 },
    credentials: { username: "user@example.com", password: "WRONG_SECRET_PASSWORD" }
  }, {
    location: { origin: "https://agentrouter.org" },
    localStorage: { getItem: key => store.get(key) ?? null, setItem: (key, val) => store.set(key, val) }
  });
  assert.equal(result.status, "login_required");
  assert.equal(result.retryable, false);
  assert.equal(JSON.stringify(result).includes("SECRET"), false);
});

test("轻享AI (sub2api-check-in) 调用 /api/v1/check-in/status 与 /api/v1/check-in 并核对连签与锦鲤奖励", async () => {
  const store = new Map([
    ["auth_token", "QINGXIANG_ACCESS_SECRET"],
    ["refresh_token", "QINGXIANG_REFRESH_SECRET"],
    ["auth_user", JSON.stringify({ id: 209, email: "641770806@qq.com" })]
  ]);
  const { result, requests } = await simulate([
    { body: { code: 0, message: "success", data: { id: 209, email: "641770806@qq.com", username: "", balance: 35 } } },
    { body: { code: 0, message: "success", data: { enabled: true, checked_in_today: false, check_in_date: "2026-12-02", today_reward: 5.25, current_streak: 1, balance: 35 } } },
    { body: { code: 0, message: "success", data: { already_checked_in: false, reward_amount: 5.25, koi_win: { won: true, amount: 2 } } } },
    { body: { code: 0, message: "success", data: { id: 209, email: "641770806@qq.com", username: "", balance: 42.25 } } }
  ], {
    site: { id: "qingxiang", name: "轻享AI", origin: "https://gogo.aiqingxiang.xyz", protocol: "sub2api-check-in", resetHour: 0 }
  }, {
    location: { origin: "https://gogo.aiqingxiang.xyz" },
    localStorage: { getItem: key => store.get(key) ?? null, setItem: (key, val) => store.set(key, val) }
  });
  assert.equal(result.status, "success");
  assert.equal(result.account.id, "209");
  assert.equal(result.account.username, "641770806");
  assert.equal(result.balanceBeforeQuota, 35 * 500_000);
  assert.equal(result.balanceQuota, Math.round(42.25 * 500_000));
  assert.equal(result.rewardQuota, Math.round(7.25 * 500_000));
  assert.equal(requests[1].url, "https://gogo.aiqingxiang.xyz/api/v1/check-in/status?timezone=Asia%2FShanghai");
  assert.equal(requests[2].url, "https://gogo.aiqingxiang.xyz/api/v1/check-in");
  assert.equal(JSON.stringify(result).includes("SECRET"), false);
});

test("轻享AI 当日已签到时直接返回 already 且不发 POST", async () => {
  const store = new Map([
    ["auth_token", "QINGXIANG_ACCESS_SECRET"],
    ["auth_user", JSON.stringify({ id: 209, email: "641770806@qq.com" })]
  ]);
  const { result, requests } = await simulate([
    { body: { code: 0, message: "success", data: { id: 209, email: "641770806@qq.com", balance: 40.25 } } },
    { body: { code: 0, message: "success", data: { enabled: true, checked_in_today: true, check_in_date: "2026-12-02", today_reward: 5.25 } } }
  ], {
    site: { id: "qingxiang", name: "轻享AI", origin: "https://gogo.aiqingxiang.xyz", protocol: "sub2api-check-in", resetHour: 0 }
  }, {
    location: { origin: "https://gogo.aiqingxiang.xyz" },
    localStorage: { getItem: key => store.get(key) ?? null, setItem: (key, val) => store.set(key, val) }
  });
  assert.equal(result.status, "already");
  assert.equal(result.serverCheckedIn, true);
  assert.equal(result.rewardQuota, Math.round(5.25 * 500_000));
  assert.equal(requests.length, 2);
});

test("KEY RUO (telegram-bot-checkin) 忽略规则菜单中的 +100 积分，点击每日签到按钮并识别机器人回复", async () => {
  const todayTs = String(Math.floor(timestamp / 1000));
  let clicked = 0;
  const bubbles = [];
  const makeBubble = (mid, text, { ts = todayTs, buttons = [] } = {}) => ({
    innerText: text,
    textContent: text,
    getAttribute: attr => (attr === "data-mid" ? mid : attr === "data-timestamp" ? ts : null),
    querySelectorAll: sel => (sel.includes("button") ? buttons : [])
  });
  const checkinButton = {
    textContent: "✅ 每日签到",
    disabled: false,
    click: () => {
      clicked++;
      bubbles.push(makeBubble("102", "签到成功！+100 积分（连续 1 天）"));
    }
  };
  bubbles.push(makeBubble("101", "KEY RUO 活动玩法 每日签到 每天签到 +100 积分 怎么用", { buttons: [checkinButton] }));
  const chatRoot = {
    querySelectorAll: sel => {
      if (sel.includes(".bubble")) return [...bubbles];
      if (sel.includes("button")) return [checkinButton];
      return [];
    }
  };
  const store = new Map([["user_auth", JSON.stringify({ dcID: 5, id: 778899 })]]);
  const { result } = await simulate([], {
    site: {
      id: "keyruo", name: "KEY RUO", origin: "https://web.telegram.org",
      protocol: "telegram-bot-checkin", botUsername: "keyruobot", botTitlePattern: "key\\s*ruo", buttonText: "每日签到", resetHour: 0
    }
  }, {
    setTimeout: callback => { queueMicrotask(callback); return 1; },
    clearTimeout: () => {},
    location: { origin: "https://web.telegram.org", hash: "#@keyruobot" },
    localStorage: { getItem: key => store.get(key) ?? null },
    document: {
      body: { innerText: "KEY RUO", classList: { contains: () => false } },
      documentElement: { innerHTML: "<div id='page-chats'></div>" },
      querySelector: sel => {
        if (sel.includes("#column-center .chat")) return chatRoot;
        if (sel.includes(".peer-title")) return { textContent: "keyruo" };
        if (sel.includes("#page-chats")) return { style: { display: "" } };
        return null;
      },
      querySelectorAll: () => []
    }
  });
  assert.equal(clicked, 1);
  assert.equal(result.status, "success");
  assert.equal(result.account.id, "778899");
  assert.equal(result.serverCheckedIn, true);
  assert.equal(result.noBalanceFeed, true);
  assert.equal(result.rewardQuota, 100 * 500_000);
});

test("KEY RUO 当日已有机器人签到成功消息时直接确认 already 且不重复点击", async () => {
  const todayTs = String(Math.floor(timestamp / 1000));
  let clicked = 0;
  const checkinButton = { textContent: "✅ 每日签到", disabled: false, click: () => { clicked++; } };
  const bubbles = [
    {
      innerText: "KEY RUO 活动玩法 每天签到 +100 积分 怎么用",
      textContent: "KEY RUO 活动玩法 每天签到 +100 积分 怎么用",
      getAttribute: attr => (attr === "data-mid" ? "101" : attr === "data-timestamp" ? todayTs : null),
      querySelectorAll: sel => (sel.includes("button") ? [checkinButton] : [])
    },
    {
      innerText: "签到成功！+300 积分（连续 3 天）",
      textContent: "签到成功！+300 积分（连续 3 天）",
      getAttribute: attr => (attr === "data-mid" ? "102" : attr === "data-timestamp" ? todayTs : null),
      querySelectorAll: () => []
    }
  ];
  const chatRoot = {
    querySelectorAll: sel => (sel.includes(".bubble") ? [...bubbles] : sel.includes("button") ? [checkinButton] : [])
  };
  const store = new Map([["user_auth", JSON.stringify({ dcID: 5, id: 778899 })]]);
  const { result } = await simulate([], {
    site: {
      id: "keyruo", name: "KEY RUO", origin: "https://web.telegram.org",
      protocol: "telegram-bot-checkin", botUsername: "keyruobot", botTitlePattern: "key\\s*ruo", buttonText: "每日签到", resetHour: 0
    }
  }, {
    location: { origin: "https://web.telegram.org", hash: "#@keyruobot" },
    localStorage: { getItem: key => store.get(key) ?? null },
    document: {
      body: { innerText: "KEY RUO", classList: { contains: () => false } },
      documentElement: { innerHTML: "<div id='page-chats'></div>" },
      querySelector: sel => {
        if (sel.includes("#column-center .chat")) return chatRoot;
        if (sel.includes(".peer-title")) return { textContent: "keyruo" };
        if (sel.includes("#page-chats")) return { style: { display: "" } };
        return null;
      },
      querySelectorAll: () => []
    }
  });
  assert.equal(clicked, 0);
  assert.equal(result.status, "already");
  assert.equal(result.serverCheckedIn, true);
  assert.equal(result.rewardQuota, 300 * 500_000);
});

test("AI福利站 (sub2api-redeem-checkin) 携带 X-User-UI-Request 调用 /api/v1/redeem/checkin 并核对余额到账", async () => {
  const apifuliSite = { id: "apifuli", name: "AI福利站", origin: "https://apifuli.com", protocol: "sub2api-redeem-checkin", resetHour: 0 };
  const store = new Map([
    ["auth_token", "APIFULI_ACCESS_SECRET"],
    ["refresh_token", "APIFULI_REFRESH_SECRET"],
    ["auth_user", JSON.stringify({ id: 312, email: "641770806@qq.com" })]
  ]);
  const { result, requests } = await simulate([
    { body: { code: 0, message: "success", data: { id: 312, email: "641770806@qq.com", username: "", balance: 50 } } },
    {
      body: {
        code: 0,
        message: "success",
        data: {
          enabled: true,
          checked_in: false,
          date: "2026-12-02",
          reward: 50,
          rewards: [50, 50, 50, 60, 60],
          consecutive_days: 0,
          streak_day: 1,
          progress_count: 0,
          calendar: [],
          history: { items: [], total: 0 }
        }
      }
    },
    { body: { code: 0, message: "success", data: { date: "2026-12-02", checked_in: true, reward: 50, consecutive_days: 1, streak_day: 1, progress_count: 1 } } },
    { body: { code: 0, message: "success", data: { id: 312, email: "641770806@qq.com", username: "", balance: 100 } } }
  ], { site: apifuliSite }, {
    location: { origin: "https://apifuli.com" },
    localStorage: { getItem: key => store.get(key) ?? null, setItem: (key, val) => store.set(key, val) }
  });
  assert.equal(result.status, "success");
  assert.equal(result.account.id, "312");
  assert.equal(result.account.username, "641770806");
  assert.equal(result.balanceBeforeQuota, 50 * 500_000);
  assert.equal(result.balanceQuota, 100 * 500_000);
  assert.equal(result.rewardQuota, 50 * 500_000);
  assert.equal(result.balanceFresh, true);
  assert.equal(requests[0].init.headers["X-User-UI-Request"], "1");
  assert.equal(requests[1].url, "https://apifuli.com/api/v1/redeem/checkin?month=2026-12&page=1&page_size=20&timezone=Asia%2FShanghai");
  assert.equal(requests[1].init.headers["X-User-UI-Request"], "1");
  assert.equal(requests[2].url, "https://apifuli.com/api/v1/redeem/checkin");
  assert.equal(requests[2].init.method, "POST");
  assert.equal(requests[2].init.headers["X-User-UI-Request"], "1");
  assert.equal(JSON.stringify(result).includes("SECRET"), false);
});

test("AI福利站 当日已签到时优先从 history 读取当日奖励且不发 POST，关闭签到返回 disabled", async () => {
  const apifuliSite = { id: "apifuli", name: "AI福利站", origin: "https://apifuli.com", protocol: "sub2api-redeem-checkin", resetHour: 0 };
  const store = new Map([
    ["auth_token", "APIFULI_ACCESS_SECRET"],
    ["auth_user", JSON.stringify({ id: 312, email: "641770806@qq.com" })]
  ]);
  const alreadyRun = await simulate([
    { body: { code: 0, message: "success", data: { id: 312, email: "641770806@qq.com", balance: 100 } } },
    {
      body: {
        code: 0,
        message: "success",
        data: {
          enabled: true,
          checked_in: true,
          date: "2026-12-02",
          reward: 60,
          history: { items: [{ date: "2026-12-02", streak_day: 1, reward: 50 }], total: 1 }
        }
      }
    }
  ], { site: apifuliSite }, {
    location: { origin: "https://apifuli.com" },
    localStorage: { getItem: key => store.get(key) ?? null, setItem: (key, val) => store.set(key, val) }
  });
  assert.equal(alreadyRun.result.status, "already");
  assert.equal(alreadyRun.result.serverCheckedIn, true);
  assert.equal(alreadyRun.result.rewardQuota, 50 * 500_000);
  assert.equal(alreadyRun.requests.length, 2);

  const disabledRun = await simulate([
    { body: { code: 0, message: "success", data: { id: 312, email: "641770806@qq.com", balance: 100 } } },
    { body: { code: 0, message: "success", data: { enabled: false, checked_in: false, date: "2026-12-02", reward: 0 } } }
  ], { site: apifuliSite }, {
    location: { origin: "https://apifuli.com" },
    localStorage: { getItem: key => store.get(key) ?? null, setItem: (key, val) => store.set(key, val) }
  });
  assert.equal(disabledRun.result.status, "disabled");
  assert.equal(disabledRun.requests.length, 2);
});

test("贾维斯 (sub2api-perks-checkin) 调用 /perks/api/status 与 /perks/api/checkin 并核对余额到账", async () => {
  const jarvisSite = { id: "jarvis", name: "贾维斯", origin: "https://jarvisai.to", protocol: "sub2api-perks-checkin", resetHour: 0 };
  const store = new Map([
    ["auth_token", "JARVIS_ACCESS_SECRET"],
    ["refresh_token", "JARVIS_REFRESH_SECRET"],
    ["auth_user", JSON.stringify({ id: 418, email: "demo@example.com" })]
  ]);
  const { result, requests } = await simulate([
    { body: { code: 0, message: "success", data: { id: 418, email: "demo@example.com", username: "", balance: 620 } } },
    {
      body: {
        user: { id: 418, name: "demo", banned: false },
        checkin: {
          done: false,
          amount: 340,
          streak: 2,
          tomorrow: 360,
          ladder: [300, 320, 340, 360, 380, 400, 420],
          month: ["20261214", "20261215"],
          today: "20261216"
        }
      }
    },
    { body: { amount: 340, streak: 3 } },
    { body: { code: 0, message: "success", data: { id: 418, email: "demo@example.com", username: "", balance: 960 } } }
  ], { site: jarvisSite }, {
    location: { origin: "https://jarvisai.to" },
    localStorage: { getItem: key => store.get(key) ?? null, setItem: (key, val) => store.set(key, val) }
  });
  assert.equal(result.status, "success");
  assert.equal(result.account.id, "418");
  assert.equal(result.account.username, "demo");
  assert.equal(result.day, "2026-12-16");
  assert.equal(result.balanceBeforeQuota, 620 * 500_000);
  assert.equal(result.balanceQuota, 960 * 500_000);
  assert.equal(result.rewardQuota, 340 * 500_000);
  assert.equal(result.balanceFresh, true);
  assert.equal(result.posted, true);
  assert.equal(requests[0].init.headers["X-User-UI-Request"], "1");
  assert.equal(requests[1].url, "https://jarvisai.to/perks/api/status");
  assert.equal(requests[1].init.headers["X-User-UI-Request"], undefined);
  assert.equal(requests[1].init.headers.Authorization, "Bearer JARVIS_ACCESS_SECRET");
  assert.equal(requests[2].url, "https://jarvisai.to/perks/api/checkin");
  assert.equal(requests[2].init.method, "POST");
  assert.equal(requests[3].init.headers["X-User-UI-Request"], "1");
  assert.equal(JSON.stringify(result).includes("SECRET"), false);
});

test("贾维斯 当日已签到不发 POST，停用账号返回 disabled，封顶零加额仍确认签到", async () => {
  const jarvisSite = { id: "jarvis", name: "贾维斯", origin: "https://jarvisai.to", protocol: "sub2api-perks-checkin", resetHour: 0 };
  const store = new Map([
    ["auth_token", "JARVIS_ACCESS_SECRET"],
    ["auth_user", JSON.stringify({ id: 418, email: "demo@example.com" })]
  ]);
  const alreadyRun = await simulate([
    { body: { code: 0, message: "success", data: { id: 418, email: "demo@example.com", balance: 960 } } },
    {
      body: {
        user: { id: 418, name: "demo", banned: false },
        checkin: { done: true, amount: 340, streak: 3, today: "20261216" }
      }
    }
  ], { site: jarvisSite }, {
    location: { origin: "https://jarvisai.to" },
    localStorage: { getItem: key => store.get(key) ?? null, setItem: (key, val) => store.set(key, val) }
  });
  assert.equal(alreadyRun.result.status, "already");
  assert.equal(alreadyRun.result.day, "2026-12-16");
  assert.equal(alreadyRun.result.serverCheckedIn, true);
  assert.equal(alreadyRun.result.rewardQuota, 340 * 500_000);
  assert.equal(alreadyRun.requests.length, 2);

  const bannedRun = await simulate([
    { body: { code: 0, message: "success", data: { id: 418, email: "demo@example.com", balance: 960 } } },
    {
      body: {
        user: { id: 418, name: "demo", banned: true },
        checkin: { done: false, amount: 340, streak: 2, today: "20261216" }
      }
    }
  ], { site: jarvisSite }, {
    location: { origin: "https://jarvisai.to" },
    localStorage: { getItem: key => store.get(key) ?? null, setItem: (key, val) => store.set(key, val) }
  });
  assert.equal(bannedRun.result.status, "disabled");
  assert.equal(bannedRun.requests.length, 2);

  const cappedRun = await simulate([
    { body: { code: 0, message: "success", data: { id: 418, email: "demo@example.com", balance: 5000 } } },
    {
      body: {
        user: { id: 418, name: "demo", banned: false },
        checkin: { done: false, amount: 420, streak: 7, today: "20261216" }
      }
    },
    { body: { amount: 0, streak: 8, capped: true, cap: 5000 } },
    { body: { code: 0, message: "success", data: { id: 418, email: "demo@example.com", balance: 5000 } } }
  ], { site: jarvisSite }, {
    location: { origin: "https://jarvisai.to" },
    localStorage: { getItem: key => store.get(key) ?? null, setItem: (key, val) => store.set(key, val) }
  });
  assert.equal(cappedRun.result.status, "success");
  assert.equal(cappedRun.result.serverCheckedIn, true);
  assert.equal(cappedRun.result.posted, false);
  assert.equal(cappedRun.result.balanceBeforeQuota, undefined);
  assert.equal(cappedRun.result.balanceQuota, 5000 * 500_000);
  assert.equal(cappedRun.result.rewardQuota, 0);
  assert.equal(cappedRun.requests.length, 4);
});

test("贾维斯 支持独立 /perks/ 页面 (#cib + sessionStorage jv_tok) 与已签过 400 冲突", async () => {
  const jarvisSite = { id: "jarvis", name: "贾维斯", origin: "https://jarvisai.to", protocol: "sub2api-perks-checkin", resetHour: 0 };
  const sessionStore = new Map([["jv_tok", "JARVIS_SESSION_SECRET"]]);
  const { result, requests } = await simulate([
    { body: { code: 0, message: "success", data: { id: 418, email: "demo@example.com", balance: 960 } } },
    {
      body: {
        user: { id: 418, name: "demo", banned: false },
        checkin: { done: false, amount: 340, streak: 2, today: "20261216" }
      }
    },
    { status: 400, body: { error: "今天已经签过到了" } },
    { body: { code: 0, message: "success", data: { id: 418, email: "demo@example.com", balance: 960 } } }
  ], { site: jarvisSite }, {
    location: { origin: "https://jarvisai.to" },
    localStorage: { getItem: () => null, setItem: () => {} },
    sessionStorage: { getItem: key => sessionStore.get(key) ?? null },
    document: {
      body: { innerText: "签到 · 战甲补给" },
      documentElement: { innerHTML: "<main><button id='cib'>签到领取</button></main>" },
      querySelector: sel => (sel.includes("#cib") ? {} : null)
    }
  });
  assert.equal(result.status, "already");
  assert.equal(result.serverCheckedIn, true);
  assert.equal(result.day, "2026-12-16");
  assert.equal(requests[1].init.headers.Authorization, "Bearer JARVIS_SESSION_SECRET");
  assert.equal(JSON.stringify(result).includes("SECRET"), false);
});
