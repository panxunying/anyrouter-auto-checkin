import { SITES, DEFAULT_SITE_ID, STORAGE_KEY, formatTime, formatQuota, formatQuotaChange } from "../lib/core.js";
import { latestQuotaRecord } from "../lib/quota-ledger.js";
import {
  AUTO_LOCALE, detectBrowserLanguage, resolveLocale, getLanguageMeta,
  t, localizeSiteName, localizeSiteScheduleNote, formatResultMessage, getMainSiteUrls
} from "../lib/i18n.js";
import { describeCredit, renderQuotaSummary, renderQuotaRecords } from "./quota-view.js";

const $ = id => document.getElementById(id);

let currentState;
let currentLocale = resolveLocale(AUTO_LOCALE, detectBrowserLanguage());
let currentBrowserLocale = currentLocale;
let appliedStaticKey = "";
let requesting = false;
let requestingAll = false;
let saving = false;
let refreshingBalance = false;
let editingCredSiteId = null;

function statusLabel(status, locale) {
  return t(`status.${status}`, {}, locale);
}

function applyStaticLocale(locale, browserLocale) {
  const staticKey = `${locale}|${browserLocale}`;
  if (appliedStaticKey === staticKey) return;
  appliedStaticKey = staticKey;
  document.documentElement.lang = locale;
  document.documentElement.dir = getLanguageMeta(locale).dir || "ltr";
  document.title = t("ui.pageTitle", {}, locale);

  for (const el of document.querySelectorAll("[data-i18n]")) {
    el.textContent = t(el.dataset.i18n, {}, locale);
  }
  for (const el of document.querySelectorAll("[data-i18n-aria-label]")) {
    el.setAttribute("aria-label", t(el.dataset.i18nAriaLabel, {}, locale));
  }
  for (const el of document.querySelectorAll("[data-i18n-title]")) {
    el.title = t(el.dataset.i18nTitle, {}, locale);
  }
  for (const el of document.querySelectorAll("[data-i18n-placeholder]")) {
    el.placeholder = t(el.dataset.i18nPlaceholder, {}, locale);
  }

  const autoOption = $("locale-select")?.querySelector('option[value="auto"]');
  if (autoOption) {
    autoOption.textContent = t("ui.languageAuto", { label: getLanguageMeta(browserLocale).label }, locale);
  }

  const urls = getMainSiteUrls(locale);
  if ($("link-forum")) $("link-forum").href = urls.forumHome;
  if ($("link-mirror")) $("link-mirror").href = urls.mirrorHome;
  if ($("link-repo")) $("link-repo").href = urls.welfareRepo;
  if ($("link-source")) $("link-source").href = urls.extensionRepo;
}

async function send(type, extra = {}) {
  const response = await chrome.runtime.sendMessage({ type, ...extra });
  if (!response?.ok) throw new Error(response?.error || t("ui.connectFailed", {}, currentLocale));
  return response.value;
}

function feedback(message, error = false) {
  $("feedback").textContent = message;
  $("feedback").dataset.error = String(error);
  $("feedback").hidden = !message;
}

function evaluateSiteStatus(siteState, globalRunning, globalEnabled, locale) {
  const result = siteState.lastResult;
  const complete = Boolean(siteState.account?.id && siteState.completed?.[siteState.account.id] === siteState.today);
  const record = latestQuotaRecord(siteState, siteState.account?.id, siteState.today);
  const currency = siteState.site?.currency || "USD";
  const credit = describeCredit(record, locale, currency);
  const verified = credit.kind === "increased" || credit.kind === "confirmed";
  const isSiteRunning = Boolean(globalRunning && (!globalRunning.siteId || globalRunning.siteId === siteState.site.id));
  const resultToday = result?.day === siteState.today;
  const warning = resultToday && result && !["success", "already", "ready"].includes(result.status);
  const autoEnabled = globalEnabled && siteState.enabled !== false;

  const mark = isSiteRunning ? "↻" : warning ? "!" : verified ? "✓" : complete ? "?" : !autoEnabled ? "—" : "·";
  const tone = isSiteRunning ? "running" : warning ? "warning" : verified ? "success" : complete ? "warning" : "neutral";
  const shortLabel = isSiteRunning ? t("ui.shortChecking", {}, locale)
    : warning ? (result.status === "login_required"
      ? t("ui.shortLoginNeeded", {}, locale)
      : result.status === "verification_required"
        ? t("ui.shortVerifyNeeded", {}, locale)
        : t("ui.shortIssue", {}, locale))
    : verified ? t("ui.shortDone", {}, locale)
    : complete ? t("ui.shortPendingVerify", {}, locale)
    : !autoEnabled ? t("ui.shortPaused", {}, locale) : t("ui.shortWaiting", {}, locale);
  const balanceText = result?.account?.id && result.account.id === siteState.account?.id && result.balanceQuota != null
    ? formatQuota(result.balanceQuota, currency)
    : record?.afterQuota != null ? formatQuota(record.afterQuota, currency)
    : record?.reportedRewardQuota != null ? formatQuotaChange(record.reportedRewardQuota, currency)
    : siteState.account?.username ? siteState.account.username
    : t("ui.notConnected", {}, locale);

  return { result, complete, record, credit, verified, isSiteRunning, warning, autoEnabled, mark, tone, shortLabel, balanceText };
}

function renderSiteGrid(state, locale) {
  const grid = $("site-grid");
  grid.replaceChildren();
  const selectedId = state.selectedSiteId || DEFAULT_SITE_ID;
  let doneCount = 0;
  let enabledCount = 0;

  for (const site of SITES) {
    const siteState = state.sites[site.id];
    const info = evaluateSiteStatus(siteState, state.running, state.settings.enabled, locale);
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
    name.textContent = localizeSiteName(site, locale);
    head.append(dot, name);
    if (site.resetHour === 12) {
      const tag = document.createElement("span");
      tag.className = "site-tag";
      tag.textContent = "12:00";
      tag.title = t("ui.tagResetNoonTitle", {}, locale);
      head.append(tag);
    } else if (site.requiresCredentials) {
      const tag = document.createElement("span");
      tag.className = "site-tag";
      tag.textContent = t("ui.tagRelogin", {}, locale);
      tag.title = t("ui.tagReloginTitle", {}, locale);
      head.append(tag);
    } else if (site.protocol === "telegram-bot-checkin") {
      const tag = document.createElement("span");
      tag.className = "site-tag";
      tag.textContent = t("ui.tagTelegram", {}, locale);
      tag.title = t("ui.tagTelegramTitle", {}, locale);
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
    ? t("ui.summaryProgress", { done: doneCount, enabled: enabledCount }, locale)
    : t("ui.summaryPaused", {}, locale);
}

function renderHistory(history, locale) {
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
    const label = statusLabel(result.status, locale);
    title.textContent = label !== `status.${result.status}` ? label : t("ui.historyFallbackTitle", {}, locale);
    const detail = document.createElement("p");
    detail.className = "history-detail";
    const text = formatResultMessage(result, locale);
    detail.textContent = result.account?.username ? `${result.account.username} · ${text}` : text;
    main.append(title, detail);
    const time = document.createElement("time");
    if (Number.isFinite(result.timestamp)) time.dateTime = new Date(result.timestamp).toISOString();
    time.textContent = formatTime(result.timestamp, true, locale);
    item.append(mark, main, time);
    list.append(item);
  }
}

function renderCredentials(siteState, busy, locale) {
  const panel = $("credentials-panel");
  const site = siteState.site;
  if (!site.requiresCredentials) {
    panel.hidden = true;
    return;
  }
  panel.hidden = false;
  const configured = Boolean(siteState.credentials?.configured);
  const showForm = !configured || editingCredSiteId === site.id;
  const siteName = localizeSiteName(site, locale);
  $("credentials-title").textContent = t("ui.credentialsTitle", { site: siteName }, locale);
  $("cred-badge").textContent = configured ? t("ui.credSaved", {}, locale) : t("ui.credNotSet", {}, locale);
  $("cred-badge").dataset.configured = String(configured);
  $("credentials-saved").hidden = !configured || showForm;
  $("cred-username-display").textContent = configured
    ? t("ui.credAccountDisplay", { username: siteState.credentials.username }, locale)
    : "—";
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
  currentBrowserLocale = state.browserLocale || resolveLocale(AUTO_LOCALE, detectBrowserLanguage());
  currentLocale = state.locale || resolveLocale(state.settings?.locale, detectBrowserLanguage());
  const locale = currentLocale;

  applyStaticLocale(locale, currentBrowserLocale);
  if (document.activeElement !== $("locale-select")) {
    $("locale-select").value = state.settings?.locale || AUTO_LOCALE;
  }
  $("locale-select").disabled = saving;

  renderSiteGrid(state, locale);

  const selectedId = state.selectedSiteId || DEFAULT_SITE_ID;
  const siteState = state.sites[selectedId] ?? state.sites[DEFAULT_SITE_ID];
  const site = siteState.site;
  const siteName = localizeSiteName(site, locale);
  const scheduleNote = localizeSiteScheduleNote(site, locale);
  const info = evaluateSiteStatus(siteState, state.running, state.settings.enabled, locale);
  const { result, complete, record, credit, verified, warning, autoEnabled } = info;
  const anyRunning = requesting || requestingAll || refreshingBalance || Boolean(state.running);
  const currentRunning = requesting || requestingAll || refreshingBalance || info.isSiteRunning;

  const panel = $("status-panel");
  panel.dataset.status = currentRunning ? "running" : warning ? "warning" : verified ? "success" : complete ? "warning" : "pending";
  panel.setAttribute("aria-busy", String(currentRunning));
  $("status-mark").textContent = currentRunning ? "↻" : warning ? "!" : verified ? "✓" : complete ? "?" : "·";
  $("status-title").textContent = currentRunning
    ? (refreshingBalance || state.running?.operation === "probe"
      ? t("ui.probingTitle", { site: siteName }, locale)
      : t("ui.checkingSiteTitle", { site: siteName }, locale))
    : warning ? (statusLabel(result.status, locale) !== `status.${result.status}` ? statusLabel(result.status, locale) : statusLabel("failure", locale))
    : complete ? credit.title
    : !autoEnabled ? t("ui.sitePausedTitle", { site: siteName }, locale)
    : t("ui.waitingCycleTitle", {}, locale);

  $("status-message").textContent = currentRunning
    ? t("ui.connectingSiteMessage", { site: siteName }, locale)
    : warning ? formatResultMessage(result, locale)
    : complete ? credit.detail
    : !autoEnabled ? t("ui.sitePausedMessage", {}, locale)
    : siteState.account?.username && siteState.nextAt
      ? t("ui.scheduledNextMessage", { time: formatTime(siteState.nextAt, true, locale), note: scheduleNote }, locale)
      : t("ui.firstUseMessage", { host: site.host, note: scheduleNote }, locale);

  const currency = site.currency || "USD";
  $("site-host").textContent = `${siteName} (${site.host})`;
  $("account").textContent = siteState.account?.username || t("ui.waitingAccount", {}, locale);
  $("balance").textContent = result?.account?.id && result.account.id === siteState.account?.id
    ? formatQuota(result.balanceQuota, currency)
    : record?.afterQuota != null ? formatQuota(record.afterQuota, currency) : "—";

  renderQuotaSummary(record, {
    before: $("quota-before"),
    after: $("quota-after"),
    change: $("quota-change"),
    checked: $("quota-checked"),
    note: $("balance-note")
  }, autoEnabled ? siteState.balanceReview?.at : null, locale, currency);

  $("site-enabled").disabled = saving || anyRunning;
  $("site-enabled").checked = siteState.enabled !== false;
  renderCredentials(siteState, saving || anyRunning, locale);
  $("check-all").disabled = anyRunning;
  $("check-all").textContent = requestingAll || (state.running && !state.running.siteId)
    ? t("ui.runningAll", {}, locale)
    : t("ui.checkAll", {}, locale);
  $("refresh-balance").disabled = anyRunning;
  $("check-now").disabled = anyRunning;
  $("check-label").textContent = currentRunning ? t("ui.checkingEllipsis", {}, locale)
    : complete && !verified ? t("ui.recheckSite", { site: siteName }, locale)
    : complete ? t("ui.inspectSite", { site: siteName }, locale)
    : t("ui.checkSiteNow", { site: siteName }, locale);

  $("ledger-site-label").textContent = t("ui.ledgerSiteCount", { site: siteName }, locale);
  $("enabled").disabled = saving;
  $("enabled").checked = state.settings.enabled;
  $("time").disabled = saving || !state.settings.enabled;
  if (document.activeElement !== $("time")) $("time").value = state.settings.time;
  $("next-run").textContent = !state.settings.enabled ? t("ui.nextRunPaused", {}, locale)
    : siteState.retryAt ? t("ui.nextRunRetry", { site: siteName, time: formatTime(siteState.retryAt, true, locale) }, locale)
    : state.nextAt ? t("ui.nextRunScheduled", { time: state.settings.time, next: formatTime(state.nextAt, true, locale) }, locale)
    : t("ui.nextRunAllSitesPaused", {}, locale);

  renderHistory(siteState.history, locale);
  renderQuotaRecords(siteState.quotaRecords, siteState.account?.id, $("quota-records"), $("empty-ledger"), locale, currency);
  $("empty-ledger").nextElementSibling.hidden = !$("empty-ledger").hidden;
}

async function refresh() {
  applyStaticLocale(currentLocale, currentBrowserLocale);
  try { render(await send("GET_STATE")); } catch (error) { feedback(error.message, true); }
}

$("locale-select").addEventListener("change", async () => {
  const nextLocale = $("locale-select").value;
  saving = true;
  $("locale-select").disabled = true;
  try {
    currentState = await send("SET_SETTINGS", { settings: { locale: nextLocale } });
    render(currentState);
    feedback(t("ui.saved", {}, currentLocale));
  } catch (error) {
    feedback(error.message, true);
  } finally {
    saving = false;
    if (currentState) render(currentState);
    else $("locale-select").disabled = false;
  }
});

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
      force: Boolean(record && !["increased", "confirmed"].includes(describeCredit(record, currentLocale).kind))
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
  $("locale-select").disabled = true;
  try {
    currentState = await send("SET_SETTINGS", {
      settings: { enabled: $("enabled").checked, time: $("time").value, ...extraPatch }
    });
    feedback(t("ui.saved", {}, currentState.locale || currentLocale));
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
    feedback(t("ui.credCleared", {}, currentLocale));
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
    feedback(t("ui.credMissingInput", {}, currentLocale), true);
    return;
  }
  saving = true;
  feedback("");
  render(currentState);
  try {
    currentState = await send("SAVE_CREDENTIALS", { siteId, credentials: { username, password } });
    editingCredSiteId = null;
    $("cred-password").value = "";
    feedback(t("ui.credSavedHint", {}, currentLocale));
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
