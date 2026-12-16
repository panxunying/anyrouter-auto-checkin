import test from "node:test";
import assert from "node:assert/strict";
import {
  dayKey, normalizeState, nextScheduledAt, canRunAutomatically, retryPlan, isSiteUrl,
  formatQuota, formatQuotaChange
} from "../lib/core.js";

const time = value => Date.parse(value);

test("签到日期在北京时间午夜切换，和运行电脑时区无关", () => {
  assert.equal(dayKey(time("2026-11-09T15:59:59Z")), "2026-11-09");
  assert.equal(dayKey(time("2026-11-09T16:00:00Z")), "2026-11-10");
});

test("ChatflowsAI 12:00 重置站点的周期在北京时间正午 12:00 切换", () => {
  // 2026-12-06 11:59:59 CST (03:59:59Z) 仍属于 2026-12-05 周期
  assert.equal(dayKey(time("2026-12-06T03:59:59Z"), "chatflows"), "2026-12-05");
  // 2026-12-06 12:00:00 CST (04:00:00Z) 进入 2026-12-06 周期
  assert.equal(dayKey(time("2026-12-06T04:00:00Z"), "chatflows"), "2026-12-06");
});

test("设定时间早于 12:00 时，上午先安排设定时间，随后在 12:01 安排 ChatflowsAI", () => {
  const settings = { enabled: true, time: "10:01" };
  // 09:55 CST (01:55Z) -> 最近下次为 10:01 CST (02:01Z)
  assert.equal(nextScheduledAt(settings, time("2026-12-06T01:55:00Z")), time("2026-12-06T02:01:00Z"));
  // 10:02 CST (02:02Z) -> 前三站已过 10:01，最近下次为 ChatflowsAI 的 12:01 CST (04:01Z)
  assert.equal(nextScheduledAt(settings, time("2026-12-06T02:02:00Z")), time("2026-12-06T04:01:00Z"));
  // 12:02 CST (04:02Z) -> 最近下次为次日 10:01 CST
  assert.equal(nextScheduledAt(settings, time("2026-12-06T04:02:00Z")), time("2026-12-07T02:01:00Z"));
});

test("凌晨的定时任务在 UTC 前一天，单站点过点后安排下一天", () => {
  const settings = { enabled: true, time: "00:10" };
  assert.equal(nextScheduledAt(settings, time("2026-11-09T15:59:00Z"), "anyrouter"), time("2026-11-09T16:10:00Z"));
  assert.equal(nextScheduledAt(settings, time("2026-11-09T16:10:00Z"), "anyrouter"), time("2026-11-10T16:10:00Z"));
});

test("休眠跨过签到时间后当天可以补签，午夜后不会延用昨天的完成记录", () => {
  const state = normalizeState({ settings: { enabled: true, time: "00:10" }, account: { id: "101" }, completed: { "101": "2026-11-09" } });
  assert.equal(canRunAutomatically(state, time("2026-11-09T16:09:00Z")), false);
  assert.equal(canRunAutomatically(state, time("2026-11-10T03:00:00Z")), true);
});

test("账号 A 完成后账号 B 仍可签到，关闭自动或关闭单站后不会自动补签", () => {
  const state = normalizeState({ account: { id: "101" }, completed: { "101": "2026-11-09" } });
  const now = time("2026-11-09T04:00:00Z");
  assert.equal(canRunAutomatically(state, now, "101"), false);
  assert.equal(canRunAutomatically(state, now, "102"), true);
  state.settings.siteEnabled.anyrouter = false;
  assert.equal(canRunAutomatically(state, now, "102"), false);
  state.settings.siteEnabled.anyrouter = true;
  state.settings.enabled = false;
  assert.equal(canRunAutomatically(state, now, "102"), false);
});

test("重试会退避并尊重等待窗口，不会在页面信号中频繁重复失败请求", () => {
  let now = time("2026-11-09T04:00:00Z");
  const failure = { retryable: true };
  let retry = retryPlan(null, failure, now);
  assert.equal(retry.at - now, 10 * 60_000);
  const state = normalizeState({ retry });
  assert.equal(canRunAutomatically(state, retry.at - 1), false);
  assert.equal(canRunAutomatically(state, retry.at), true);
  now = retry.at;
  retry = retryPlan(retry, failure, now);
  assert.equal(retry.at - now, 30 * 60_000);
  now = retry.at;
  retry = retryPlan(retry, failure, now);
  assert.equal(retry.at - now, 120 * 60_000);
  assert.equal(retryPlan(retry, { retryable: false }, now), null);
});

test("精确匹配九个已授权的 HTTPS 站点域名", () => {
  assert.equal(isSiteUrl("https://anyrouter.top/profile"), true);
  assert.equal(isSiteUrl("https://sub.omniai.cc/custom/daily-checkin"), true);
  assert.equal(isSiteUrl("https://xingchiapi.com/dashboard"), true);
  assert.equal(isSiteUrl("https://ai.chatflowsai.com/custom/daily-checkin"), true);
  assert.equal(isSiteUrl("https://agentrouter.org/console"), true);
  assert.equal(isSiteUrl("https://gogo.aiqingxiang.xyz/check-in"), true);
  assert.equal(isSiteUrl("https://web.telegram.org/k/#@keyruobot"), true);
  assert.equal(isSiteUrl("https://apifuli.com/checkin"), true);
  assert.equal(isSiteUrl("https://jarvisai.to/custom/perks"), true);
  assert.equal(isSiteUrl("https://anyrouter.top.evil.test/console"), false);
  assert.equal(isSiteUrl("http://xingchiapi.com/dashboard"), false);
  assert.equal(isSiteUrl("http://gogo.aiqingxiang.xyz/check-in"), false);
  assert.equal(isSiteUrl("http://apifuli.com/checkin"), false);
  assert.equal(isSiteUrl("http://jarvisai.to/custom/perks"), false);
});

test("额度格式化支持美元 ($) 与人民币 (¥)", () => {
  assert.equal(formatQuota(50_000_000, "USD"), "$100.00");
  assert.equal(formatQuota(50_000_000, "CNY"), "¥100.00");
  assert.equal(formatQuotaChange(50_000_000, "CNY"), "+¥100.00");
  assert.equal(formatQuotaChange(-25_000_000, "CNY"), "−¥50.00");
});

test("密码错误或未配置凭据（retryable=false）时当日不再自动重试", () => {
  const now = time("2026-12-09T04:00:00Z");
  const state = normalizeState({
    sites: {
      agentrouter: {
        lastResult: { status: "login_required", retryable: false, day: "2026-12-09" },
        retry: null
      }
    }
  });
  assert.equal(canRunAutomatically(state, now, undefined, { siteId: "agentrouter" }), false);
});

test("旧版单站存储升级时无损迁移到 sites.anyrouter 并初始化其余三站", () => {
  const state = normalizeState({
    settings: { enabled: true, time: "10:01" },
    account: { id: "101", username: "demo_user" },
    completed: { "101": "2026-12-05" }
  });
  assert.equal(state.sites.anyrouter.account.id, "101");
  assert.equal(state.sites.anyrouter.completed["101"], "2026-12-05");
  assert.equal(state.sites.omniai.account, null);
  assert.equal(state.sites.xingchi.account, null);
  assert.equal(state.sites.chatflows.account, null);
  assert.equal(state.sites.qingxiang.account, null);
  assert.equal(state.sites.keyruo.account, null);
  assert.equal(state.sites.apifuli.account, null);
  assert.equal(state.sites.jarvis.account, null);
  assert.equal(state.settings.time, "10:01");
});

test("失效登录保留尝试账号以遵守退避，真正切换新账号或新会话才立即检查", () => {
  const now = time("2026-12-02T04:00:00Z");
  const state = normalizeState({
    account: null,
    lastResult: { status: "login_required", attemptedUserId: "101", hadSessionCookie: false, day: "2026-12-02" },
    retry: { day: "2026-12-02", at: now + 120 * 60_000 }
  });
  assert.equal(canRunAutomatically(state, now, "101"), false);
  assert.equal(canRunAutomatically(state, now, "102"), true);
  assert.equal(canRunAutomatically(state, now, undefined, { hasSession: true }), true);
});
