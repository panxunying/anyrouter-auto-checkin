import { SITES, DEFAULT_SITE_ID, STORAGE_KEY, formatTime, formatQuota } from "../lib/core.js";
import { latestQuotaRecord } from "../lib/quota-ledger.js";
import { describeCredit, renderQuotaSummary, renderQuotaRecords } from "./quota-view.js";

const $ = id => document.getElementById(id);
const labels = {
  success: "网站返回签到成功",
  already: "网站返回已签到",
  ready: "额度已刷新",
  login_required: "需要登录",
  verification_required: "需要网页验证",
  network_error: "网络未连接",
  server_error: "网站暂时不可用",
  disabled: "网站未开启签到",
  interface_changed: "未确认签到",
  failure: "签到未完成",
  account_changed: "账号发生变化"
};

let currentState;
let requesting = false;
let requestingAll = false;
let saving = false;
let refreshingBalance = false;
let editingCredSiteId = null;

async function send(type, extra = {}) {
  const response = await chrome.runtime.sendMessage({ type, ...extra });
  if (!response?.ok) throw new Error(response?.error || "插件连接失败，请重新打开。");
  return response.value;
}

function feedback(message, error = false) {
  $("feedback").textContent = message;
  $("feedback").dataset.error = String(error);
  $("feedback").hidden = !message;
}

function evaluateSiteStatus(siteState, globalRunning, globalEnabled) {
  const result = siteState.lastResult;
  const complete = Boolean(siteState.account?.id && siteState.completed?.[siteState.account.id] === siteState.today);
  const record = latestQuotaRecord(siteState, siteState.account?.id, siteState.today);
  const credit = describeCredit(record);
  const verified = credit.kind === "increased" || credit.kind === "confirmed";
  const isSiteRunning = Boolean(globalRunning && (!globalRunning.siteId || globalRunning.siteId === siteState.site.id));
  const resultToday = result?.day === siteState.today;
  const warning = resultToday && result && !["success", "already", "ready"].includes(result.status);
  const autoEnabled = globalEnabled && siteState.enabled !== false;

  const mark = isSiteRunning ? "↻" : warning ? "!" : verified ? "✓" : complete ? "?" : !autoEnabled ? "—" : "·";
  const tone = isSiteRunning ? "running" : warning ? "warning" : verified ? "success" : complete ? "warning" : "neutral";
  const shortLabel = isSiteRunning ? "核对中"
    : warning ? (result.status === "login_required" ? "需登录" : result.status === "verification_required" ? "需验证" : "异常")
    : verified ? "已签到"
    : complete ? "待核对"
    : !autoEnabled ? "已暂停" : "待签到";
  const balanceText = result?.account?.id && result.account.id === siteState.account?.id && result.balanceQuota != null
    ? formatQuota(result.balanceQuota)
    : record?.afterQuota != null ? formatQuota(record.afterQuota) : "未连接";

  return { result, complete, record, credit, verified, isSiteRunning, warning, autoEnabled, mark, tone, shortLabel, balanceText };
}

function renderSiteGrid(state) {
  const grid = $("site-grid");
  grid.replaceChildren();
  const selectedId = state.selectedSiteId || DEFAULT_SITE_ID;
  let doneCount = 0;
  let enabledCount = 0;

  for (const site of SITES) {
    const siteState = state.sites[site.id];
    const info = evaluateSiteStatus(siteState, state.running, state.settings.enabled);
    if (siteState.enabled !== false) {
      enabledCount++;
      if (info.complete) doneCount++;
    }

    const button = document.createElement("button");
    button.type = "button";
    button.className = "site-card";
    button.role = "tab";
    button.dataset.siteId = site.id;
    button.dataset.selected = String(site.id === selectedId);
    button.dataset.paused = String(!info.autoEnabled);
    button.setAttribute("aria-selected", String(site.id === selectedId));

    const head = document.createElement("div");
    head.className = "site-card-head";
    const dot = document.createElement("span");
    dot.className = "site-dot";
    dot.dataset.tone = info.tone;
    dot.textContent = info.mark;
    dot.setAttribute("aria-hidden", "true");
    const name = document.createElement("span");
    name.className = "site-name";
    name.textContent = site.name;
    head.append(dot, name);
    if (site.resetHour === 12) {
      const tag = document.createElement("span");
      tag.className = "site-tag";
      tag.textContent = "12:00";
      tag.title = "每日北京时间 12:00 重置周期";
      head.append(tag);
    } else if (site.requiresCredentials) {
      const tag = document.createElement("span");
      tag.className = "site-tag";
      tag.textContent = "重登";
      tag.title = "每日需退出后重新登录领取 $25 额度";
      head.append(tag);
    }

    const meta = document.createElement("div");
    meta.className = "site-card-meta";
    const balance = document.createElement("span");
    balance.className = "site-card-balance";
    balance.textContent = info.balanceText;
    const stateSpan = document.createElement("span");
    stateSpan.className = "site-card-state";
    stateSpan.dataset.tone = info.tone;
    stateSpan.textContent = info.shortLabel;
    meta.append(balance, stateSpan);

    button.append(head, meta);
    button.addEventListener("click", async () => {
      if (currentState?.selectedSiteId === site.id) return;
      try {
        currentState = await send("SELECT_SITE", { siteId: site.id });
        render(currentState);
      } catch (error) {
        feedback(error.message, true);
      }
    });
    grid.append(button);
  }

  $("summary-subtitle").textContent = enabledCount > 0
    ? `本轮已完成 ${doneCount}/${enabledCount} 站 · 点击卡片切换详情`
    : "自动签到已暂停 · 点击卡片查看各站记录";
}

function renderHistory(history) {
  const list = $("history");
  list.replaceChildren();
  $("empty-history").hidden = history.length > 0;
  for (const result of history.slice(0, 4)) {
    const item = document.createElement("li");
    const ok = ["success", "already"].includes(result.status);
    const mark = document.createElement("span");
    mark.className = "history-mark";
    mark.dataset.ok = String(ok);
    mark.textContent = ok ? "✓" : "!";
    mark.setAttribute("aria-hidden", "true");
    const main = document.createElement("div");
    main.className = "history-main";
    const title = document.createElement("p");
    title.className = "history-title";
    title.textContent = labels[result.status] || "签到记录";
    const detail = document.createElement("p");
    detail.className = "history-detail";
    detail.textContent = result.account?.username ? `${result.account.username} · ${result.message}` : result.message;
    main.append(title, detail);
    const time = document.createElement("time");
    if (Number.isFinite(result.timestamp)) time.dateTime = new Date(result.timestamp).toISOString();
    time.textContent = formatTime(result.timestamp, true);
    item.append(mark, main, time);
    list.append(item);
  }
}

function renderCredentials(siteState, busy) {
  const panel = $("credentials-panel");
  const site = siteState.site;
  if (!site.requiresCredentials) {
    panel.hidden = true;
    return;
  }
  panel.hidden = false;
  const configured = Boolean(siteState.credentials?.configured);
  const showForm = !configured || editingCredSiteId === site.id;
  $("credentials-title").textContent = `${site.name} 重登凭据`;
  $("cred-badge").textContent = configured ? "已保存" : "未配置";
  $("cred-badge").dataset.configured = String(configured);
  $("credentials-saved").hidden = !configured || showForm;
  $("cred-username-display").textContent = configured ? `账号：${siteState.credentials.username}` : "—";
  $("credentials-form").hidden = !showForm;
  $("cred-cancel").hidden = !configured;
  if (showForm && document.activeElement !== $("cred-username") && !$("cred-username").value && siteState.credentials?.username) {
    $("cred-username").value = siteState.credentials.username;
  }
  $("cred-save").disabled = busy;
  $("cred-edit").disabled = busy;
  $("cred-clear").disabled = busy;
}

function render(state) {
  currentState = state;
  renderSiteGrid(state);

  const selectedId = state.selectedSiteId || DEFAULT_SITE_ID;
  const siteState = state.sites[selectedId] ?? state.sites[DEFAULT_SITE_ID];
  const site = siteState.site;
  const info = evaluateSiteStatus(siteState, state.running, state.settings.enabled);
  const { result, complete, record, credit, verified, warning, autoEnabled } = info;
  const anyRunning = requesting || requestingAll || refreshingBalance || Boolean(state.running);
  const currentRunning = requesting || requestingAll || refreshingBalance || info.isSiteRunning;

  const panel = $("status-panel");
  panel.dataset.status = currentRunning ? "running" : warning ? "warning" : verified ? "success" : complete ? "warning" : "pending";
  panel.setAttribute("aria-busy", String(currentRunning));
  $("status-mark").textContent = currentRunning ? "↻" : warning ? "!" : verified ? "✓" : complete ? "?" : "·";
  $("status-title").textContent = currentRunning
    ? (refreshingBalance || state.running?.operation === "probe" ? `正在刷新 ${site.name} 额度` : `正在核对 ${site.name}`)
    : warning ? labels[result.status] || "签到未完成"
    : complete ? credit.title
    : !autoEnabled ? `${site.name} 自动签到已暂停` : `等待本轮签到`;

  $("status-message").textContent = currentRunning
    ? `正在连接 ${site.name} 并核对额度变化。`
    : warning ? result.message
    : complete ? credit.detail
    : !autoEnabled ? "仍可点击下方立即签到，或开启右上角开关恢复本站自动签到。"
    : siteState.account?.username && siteState.nextAt
      ? `计划于 ${formatTime(siteState.nextAt, true)} 自动签到（${site.scheduleNote}），也可点击立即签到。`
      : `首次使用请在此浏览器登录 ${site.host}（${site.scheduleNote}）。`;

  $("site-host").textContent = `${site.name} (${site.host})`;
  $("account").textContent = siteState.account?.username || "等待连接网站账号";
  $("balance").textContent = result?.account?.id && result.account.id === siteState.account?.id
    ? formatQuota(result.balanceQuota)
    : record?.afterQuota != null ? formatQuota(record.afterQuota) : "—";

  renderQuotaSummary(record, {
    before: $("quota-before"),
    after: $("quota-after"),
    change: $("quota-change"),
    checked: $("quota-checked"),
    note: $("balance-note")
  }, autoEnabled ? siteState.balanceReview?.at : null);

  $("site-enabled").disabled = saving || anyRunning;
  $("site-enabled").checked = siteState.enabled !== false;
  renderCredentials(siteState, saving || anyRunning);
  $("check-all").disabled = anyRunning;
  $("check-all").textContent = requestingAll || (state.running && !state.running.siteId) ? "执行中…" : "全部签到";
  $("refresh-balance").disabled = anyRunning;
  $("check-now").disabled = anyRunning;
  $("check-label").textContent = currentRunning ? "核对中…"
    : complete && !verified ? `重签并核对 ${site.name}`
    : complete ? `检查 ${site.name} 状态` : `立即签到 ${site.name}`;

  $("ledger-site-label").textContent = `${site.name} · 最近 30 条`;
  $("enabled").disabled = saving;
  $("enabled").checked = state.settings.enabled;
  $("time").disabled = saving || !state.settings.enabled;
  if (document.activeElement !== $("time")) $("time").value = state.settings.time;
  $("next-run").textContent = !state.settings.enabled ? "全局自动签到已暂停"
    : siteState.retryAt ? `${site.name} 下次重试 ${formatTime(siteState.retryAt, true)} · 浏览器需保持运行`
    : state.nextAt ? `每日 ${state.settings.time}（ChatflowsAI 12:01）· 最近下次 ${formatTime(state.nextAt, true)}`
    : "所有站点自动签到均已暂停";

  renderHistory(siteState.history);
  renderQuotaRecords(siteState.quotaRecords, siteState.account?.id, $("quota-records"), $("empty-ledger"));
  $("empty-ledger").nextElementSibling.hidden = !$("empty-ledger").hidden;
}

async function refresh() {
  try { render(await send("GET_STATE")); } catch (error) { feedback(error.message, true); }
}

$("check-now").addEventListener("click", async () => {
  if (!currentState) return;
  const siteId = currentState.selectedSiteId || DEFAULT_SITE_ID;
  const siteState = currentState.sites[siteId];
  const record = latestQuotaRecord(siteState, siteState.account?.id, siteState.today);
  requesting = true;
  feedback("");
  render(currentState);
  try {
    currentState = await send("CHECK_NOW", {
      siteId,
      force: Boolean(record && !["increased", "confirmed"].includes(describeCredit(record).kind))
    });
  } catch (error) { feedback(error.message, true); }
  finally {
    requesting = false;
    if (currentState) render(currentState);
  }
});

$("check-all").addEventListener("click", async () => {
  requestingAll = true;
  feedback("");
  if (currentState) render(currentState);
  try {
    currentState = await send("CHECK_NOW", { all: true });
  } catch (error) { feedback(error.message, true); }
  finally {
    requestingAll = false;
    if (currentState) render(currentState);
  }
});

$("refresh-balance").addEventListener("click", async () => {
  if (!currentState) return;
  refreshingBalance = true;
  feedback("");
  render(currentState);
  try {
    currentState = await send("REFRESH_BALANCE", { siteId: currentState.selectedSiteId || DEFAULT_SITE_ID });
  } catch (error) { feedback(error.message, true); }
  finally {
    refreshingBalance = false;
    if (currentState) render(currentState);
  }
});

async function saveSettings(extraPatch = {}) {
  if (!$("time").validity.valid) {
    $("time").reportValidity();
    return;
  }
  saving = true;
  $("enabled").disabled = true;
  $("time").disabled = true;
  $("site-enabled").disabled = true;
  try {
    currentState = await send("SET_SETTINGS", {
      settings: { enabled: $("enabled").checked, time: $("time").value, ...extraPatch }
    });
    feedback("已保存");
  } catch (error) { feedback(error.message, true); }
  finally {
    saving = false;
    if (currentState) render(currentState);
  }
}

$("enabled").addEventListener("change", () => saveSettings());
$("time").addEventListener("change", () => saveSettings());
$("site-enabled").addEventListener("change", () => {
  const siteId = currentState?.selectedSiteId || DEFAULT_SITE_ID;
  void saveSettings({ siteEnabled: { [siteId]: $("site-enabled").checked } });
});
$("open-console").addEventListener("click", async () => {
  try {
    await send("OPEN_CONSOLE", { siteId: currentState?.selectedSiteId || DEFAULT_SITE_ID });
    window.close();
  } catch (error) { feedback(error.message, true); }
});

$("cred-edit").addEventListener("click", () => {
  if (!currentState) return;
  const siteId = currentState.selectedSiteId || DEFAULT_SITE_ID;
  editingCredSiteId = siteId;
  $("cred-username").value = currentState.sites[siteId]?.credentials?.username || "";
  $("cred-password").value = "";
  render(currentState);
  $("cred-password").focus();
});

$("cred-cancel").addEventListener("click", () => {
  editingCredSiteId = null;
  $("cred-password").value = "";
  if (currentState) render(currentState);
});

$("cred-clear").addEventListener("click", async () => {
  if (!currentState) return;
  const siteId = currentState.selectedSiteId || DEFAULT_SITE_ID;
  saving = true;
  render(currentState);
  try {
    currentState = await send("CLEAR_CREDENTIALS", { siteId });
    editingCredSiteId = null;
    $("cred-username").value = "";
    $("cred-password").value = "";
    feedback("已清除本机保存的重登凭据");
  } catch (error) { feedback(error.message, true); }
  finally {
    saving = false;
    if (currentState) render(currentState);
  }
});

$("credentials-form").addEventListener("submit", async event => {
  event.preventDefault();
  if (!currentState) return;
  const siteId = currentState.selectedSiteId || DEFAULT_SITE_ID;
  const username = $("cred-username").value.trim();
  const password = $("cred-password").value;
  if (!username || !password) {
    feedback("请输入用户名/邮箱和密码。", true);
    return;
  }
  saving = true;
  feedback("");
  render(currentState);
  try {
    currentState = await send("SAVE_CREDENTIALS", { siteId, credentials: { username, password } });
    editingCredSiteId = null;
    $("cred-password").value = "";
    feedback("凭据已保存在本机，可点击「立即签到」测试重登。");
  } catch (error) { feedback(error.message, true); }
  finally {
    saving = false;
    if (currentState) render(currentState);
  }
});
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes[STORAGE_KEY]) void refresh();
});

void refresh();
