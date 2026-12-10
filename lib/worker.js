import {
  SITES, DEFAULT_SITE_ID, getSite, findSiteByUrl,
  STORAGE_KEY, CREDENTIALS_KEY, ALARMS, dayKey, normalizeSettings, normalizeState, syncTopLevelAliases,
  isSiteEnabled, nextScheduledAt, nextSiteScheduledAt, canRunAutomatically,
  hasCompleted, retryPlan, pruneCompleted
} from "./core.js";
import { checkinInPage } from "./page-client.js";
import { latestQuotaRecord, quotaEvidence, upsertQuotaRecord, shouldReviewBalance } from "./quota-ledger.js";

const BALANCE_REVIEW_MINUTES = [5, 30, 120];

export function createWorker(api, dependencies = {}) {
  const now = dependencies.now ?? (() => Date.now());
  const sleep = dependencies.sleep ?? (milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds)));
  let writeQueue = Promise.resolve();
  let initialization;
  let activeTasks = new Map();
  let taskChain = Promise.resolve();

  async function readState() {
    await writeQueue.catch(() => {});
    const stored = await api.storage.local.get(STORAGE_KEY);
    return normalizeState(stored[STORAGE_KEY]);
  }

  async function readCredentialsMap() {
    await writeQueue.catch(() => {});
    const stored = await api.storage.local.get(CREDENTIALS_KEY);
    const raw = stored?.[CREDENTIALS_KEY];
    return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  }

  async function saveSiteCredentials(siteId, payload) {
    await initialize();
    const site = getSite(siteId);
    if (!site.requiresCredentials) throw new Error("该站点无需保存登录凭据。");
    const username = typeof payload?.username === "string" ? payload.username.trim().slice(0, 120) : "";
    const password = typeof payload?.password === "string" ? payload.password.slice(0, 200) : "";
    if (!username || !password) throw new Error("请输入完整的用户名/邮箱和密码。");
    const write = writeQueue.then(async () => {
      const stored = await api.storage.local.get(CREDENTIALS_KEY);
      const map = stored?.[CREDENTIALS_KEY] && typeof stored[CREDENTIALS_KEY] === "object"
        ? { ...stored[CREDENTIALS_KEY] } : {};
      map[site.id] = { username, password, updatedAt: now() };
      await api.storage.local.set({ [CREDENTIALS_KEY]: map });
    });
    writeQueue = write.catch(() => {});
    await write;
    await updateState(current => {
      current.sites[site.id].retry = null;
      if (current.sites[site.id].lastResult?.status === "login_required") {
        current.sites[site.id].lastResult = null;
      }
    });
    const updated = await readState();
    await renderBadge(updated);
    return snapshot();
  }

  async function clearSiteCredentials(siteId) {
    await initialize();
    const site = getSite(siteId);
    const write = writeQueue.then(async () => {
      const stored = await api.storage.local.get(CREDENTIALS_KEY);
      const map = stored?.[CREDENTIALS_KEY] && typeof stored[CREDENTIALS_KEY] === "object"
        ? { ...stored[CREDENTIALS_KEY] } : {};
      delete map[site.id];
      await api.storage.local.set({ [CREDENTIALS_KEY]: map });
    });
    writeQueue = write.catch(() => {});
    await write;
    return snapshot();
  }

  function updateState(mutator) {
    const write = writeQueue.then(async () => {
      const stored = await api.storage.local.get(STORAGE_KEY);
      const state = normalizeState(stored[STORAGE_KEY]);
      mutator(state);
      syncTopLevelAliases(state);
      await api.storage.local.set({ [STORAGE_KEY]: state });
      return state;
    });
    writeQueue = write.catch(() => {});
    return write;
  }

  async function closeOwnedTab(tabId) {
    if (!Number.isInteger(tabId)) return;
    try {
      const tab = await api.tabs.get(tabId);
      // A temporary tab the user has opened or navigated to an unrelated site now belongs to the user.
      if (!tab.active && findSiteByUrl(tab.url)) await api.tabs.remove(tabId);
    } catch { /* The tab or browser window may already have been closed. */ }
  }

  function summarizeSitesForBadge(state) {
    const timestamp = now();
    const enabledSites = SITES.filter(site => isSiteEnabled(state.settings, site.id));
    if (!enabledSites.length) {
      return { text: "", color: "#1769e0", title: "自动签到已暂停" };
    }
    let confirmedCount = 0;
    let pendingCount = 0;
    let activeCompletedCount = 0;
    const issues = [];

    for (const site of enabledSites) {
      const siteState = state.sites[site.id];
      const period = dayKey(timestamp, site.id);
      const completed = hasCompleted(state, siteState.account?.id, timestamp, site.id);
      const evidenceKind = completed ? quotaEvidence(latestQuotaRecord(siteState, siteState.account?.id, period)).kind : "unknown";
      const bad = siteState.lastResult?.day === period
        && !["success", "already", "ready", "disabled"].includes(siteState.lastResult.status);

      if (bad) {
        issues.push(`${site.name}：${siteState.lastResult.message}`);
      } else if (completed) {
        activeCompletedCount++;
        if (evidenceKind === "increased" || evidenceKind === "confirmed") confirmedCount++;
        else pendingCount++;
      }
    }

    if (state.running) {
      const runningSite = state.running.siteId ? getSite(state.running.siteId).name : "多站点";
      return { text: "…", color: "#1769e0", title: `${runningSite}：正在核对签到状态` };
    }
    if (issues.length > 0) {
      return { text: "!", color: "#b45309", title: issues.slice(0, 2).join(" · ") };
    }
    if (activeCompletedCount === enabledSites.length) {
      if (pendingCount > 0) {
        return { text: "?", color: "#b45309", title: `签到已提交（${confirmedCount}/${enabledSites.length} 已确认，${pendingCount} 待核对）` };
      }
      return {
        text: "✓",
        color: "#15803d",
        title: enabledSites.length === 1
          ? `${enabledSites[0].name}：今日已完成签到`
          : `已完成全部 ${enabledSites.length} 个站点本轮签到`
      };
    }
    if (confirmedCount > 0 || pendingCount > 0) {
      return {
        text: "",
        color: "#1769e0",
        title: `本轮已签到 ${activeCompletedCount}/${enabledSites.length} 个站点`
      };
    }
    return { text: "", color: "#1769e0", title: `自动签到（已启用 ${enabledSites.length} 个站点）` };
  }

  async function renderBadge(state) {
    const summary = summarizeSitesForBadge(state);
    await Promise.allSettled([
      api.action.setBadgeText({ text: summary.text }),
      api.action.setBadgeBackgroundColor({ color: summary.color }),
      api.action.setTitle({ title: summary.title })
    ]);
  }

  function earliestAlarmTime(state, field) {
    const timestamp = now();
    let earliest = null;
    for (const site of SITES) {
      if (!isSiteEnabled(state.settings, site.id)) continue;
      const item = state.sites[site.id]?.[field];
      const period = dayKey(timestamp, site.id);
      if (!item || item.day !== period) continue;
      if (field === "retry" && !(item.at > timestamp)) continue;
      const target = field === "balanceReview" ? Math.max(timestamp + 1000, item.at) : item.at;
      if (earliest === null || target < earliest) earliest = target;
    }
    return earliest;
  }

  async function schedule(state) {
    const nextDaily = state.settings.enabled ? nextScheduledAt(state.settings, now()) : null;
    if (!state.settings.enabled || nextDaily === null) {
      await Promise.all([ALARMS.daily, ALARMS.heartbeat, ALARMS.retry, ALARMS.balance].map(name => api.alarms.clear(name)));
      return;
    }
    await api.alarms.create(ALARMS.daily, { when: nextDaily });
    if (!(await api.alarms.get(ALARMS.heartbeat))) {
      await api.alarms.create(ALARMS.heartbeat, { delayInMinutes: 30, periodInMinutes: 30 });
    }
    const nextRetry = earliestAlarmTime(state, "retry");
    if (nextRetry !== null) await api.alarms.create(ALARMS.retry, { when: nextRetry });
    else await api.alarms.clear(ALARMS.retry);

    const nextBalance = earliestAlarmTime(state, "balanceReview");
    if (nextBalance !== null) await api.alarms.create(ALARMS.balance, { when: nextBalance });
    else await api.alarms.clear(ALARMS.balance);
  }

  async function initialize() {
    if (!initialization) {
      initialization = (async () => {
        const previous = await readState();
        if (previous.running) {
          await closeOwnedTab(previous.running.ownedTabId);
          await updateState(state => { state.running = null; });
        }
        await api.alarms.clear(ALARMS.recovery);
        const state = await updateState(() => {});
        await schedule(state);
        await renderBadge(state);
      })().catch(error => { initialization = undefined; throw error; });
    }
    return initialization;
  }

  async function createTemporaryTab(site) {
    const tab = await api.tabs.create({ url: `${site.origin}${site.backgroundPath}`, active: false });
    if (!Number.isInteger(tab.id)) throw new Error(`无法创建 ${site.name} 后台标签页。`);
    await updateState(state => { if (state.running) state.running.ownedTabId = tab.id; });
    return { id: tab.id, owned: true };
  }

  async function acquireTab(site, preferredId) {
    const appRoute = new RegExp(site.appRoutePattern);
    const authRoute = new RegExp(site.authRoutePattern);
    const allTabs = await api.tabs.query({ url: `${site.origin}/*` });
    const tabs = allTabs.filter(tab => {
      try { return new URL(tab.url).origin === site.origin; } catch { return false; }
    });
    const pathOf = tab => { try { return new URL(tab.url).pathname; } catch { return ""; } };
    const usable = tab => Boolean(tab?.url && !authRoute.test(pathOf(tab)));
    const selected = tabs.find(tab => tab.id === preferredId && usable(tab))
      ?? tabs.find(tab => tab.active && appRoute.test(pathOf(tab)))
      ?? tabs.find(tab => appRoute.test(pathOf(tab)))
      ?? tabs.find(usable)
      ?? tabs.find(tab => tab.id === preferredId)
      ?? tabs[0];
    return Number.isInteger(selected?.id) ? { id: selected.id, owned: false } : createTemporaryTab(site);
  }

  async function executeInTab(site, tab, completed, options = {}) {
    // Normal page navigation lets the site run its own browser checks. Never solve a CAPTCHA.
    const deadline = now() + 30_000;
    let lastStatus;
    for (let attempt = 0; attempt < 30 && now() <= deadline; attempt++) {
      let info;
      try { info = await api.tabs.get(tab.id); } catch {
        return { status: "network_error", message: `${site.name} 标签页已关闭，稍后重试。`, retryable: true, day: dayKey(now(), site.id) };
      }
      const atSite = info.url?.startsWith(`${site.origin}/`) || info.url === site.origin;
      const navigatingToSite = info.pendingUrl?.startsWith(`${site.origin}/`) || info.pendingUrl === site.origin;
      if (info.status === "complete" && info.url && !atSite && !navigatingToSite) {
        return { status: "login_required", message: `请打开 ${site.name} 完成登录后补签。`, retryable: true, day: dayKey(now(), site.id) };
      }
      if (info.status === "complete" && atSite && !navigatingToSite) {
        try {
          const results = await api.scripting.executeScript({
            target: { tabId: tab.id },
            world: "MAIN",
            func: checkinInPage,
            args: [{ site, operation: "checkin", completed, ...options }]
          });
          const result = results?.find(entry => entry.frameId === 0)?.result ?? results?.[0]?.result;
          if (result?.status && result.status !== "page_loading") return result;
          lastStatus = result;
        } catch {
          // A normal redirect/reload can temporarily destroy the script's context.
          lastStatus = null;
        }
      }
      await sleep(1000);
    }
    return {
      status: "verification_required",
      message: lastStatus?.message?.includes("正在等待")
        ? `页面加载或网页验证未完成，请打开 ${site.name} 后重试。`
        : `无法连接 ${site.name} 页面，请打开网站后重试。`,
      retryable: true,
      day: dayKey(now(), site.id)
    };
  }

  function sanitizeResult(site, value, reason) {
    const statuses = ["success", "already", "ready", "login_required", "verification_required", "network_error", "server_error", "disabled", "interface_changed", "failure", "account_changed"];
    const status = statuses.includes(value?.status) ? value.status : "interface_changed";
    const account = value?.account && /^\d+$/.test(String(value.account.id)) ? {
      id: String(value.account.id),
      username: String(value.account.username || `${site.name} 用户`).slice(0, 80)
    } : null;
    return {
      siteId: site.id,
      status,
      message: typeof value?.message === "string" ? value.message.slice(0, 240) : "网站未返回可确认的签到结果。",
      retryable: Boolean(value?.retryable),
      day: /^\d{4}-\d{2}-\d{2}$/.test(value?.day) ? value.day : dayKey(now(), site.id),
      attemptedUserId: /^\d+$/.test(String(value?.attemptedUserId)) ? String(value.attemptedUserId) : null,
      hadSessionCookie: Boolean(value?.hadSessionCookie),
      account,
      balanceQuota: typeof value?.balanceQuota === "number" && Number.isFinite(value.balanceQuota) ? value.balanceQuota : null,
      balanceBeforeQuota: typeof value?.balanceBeforeQuota === "number" && Number.isFinite(value.balanceBeforeQuota) ? value.balanceBeforeQuota : null,
      usedBeforeQuota: typeof value?.usedBeforeQuota === "number" && Number.isFinite(value.usedBeforeQuota) ? value.usedBeforeQuota : null,
      usedQuota: typeof value?.usedQuota === "number" && Number.isFinite(value.usedQuota) ? value.usedQuota : null,
      balanceBeforeAt: Number.isFinite(value?.balanceBeforeAt) ? value.balanceBeforeAt : null,
      balanceCheckedAt: Number.isFinite(value?.balanceCheckedAt) ? value.balanceCheckedAt : now(),
      posted: Boolean(value?.posted),
      serverCheckedIn: Boolean(value?.serverCheckedIn),
      rewardQuota: typeof value?.rewardQuota === "number" && Number.isFinite(value.rewardQuota) ? value.rewardQuota : null,
      balanceFresh: Boolean(value?.balanceFresh),
      cached: Boolean(value?.cached),
      httpStatus: Number.isInteger(value?.httpStatus) ? value.httpStatus : null,
      timestamp: now(),
      reason
    };
  }

  function planSiteBalanceReview(site, siteState, result, operation, reason) {
    const period = dayKey(now(), site.id);
    const record = latestQuotaRecord(siteState, result.account?.id ?? siteState.balanceReview?.accountId, period);
    if (!shouldReviewBalance(record)) return null;
    const previous = siteState.balanceReview?.day === record.day && siteState.balanceReview.accountId === record.account.id
      ? siteState.balanceReview : null;
    const attempt = reason === "balance" ? (previous?.attempt ?? 0) + 1 : previous?.attempt ?? 0;
    if (attempt >= BALANCE_REVIEW_MINUTES.length) return null;
    if (operation === "probe" && reason !== "balance" && previous) return previous;
    return {
      accountId: record.account.id,
      day: record.day,
      attempt,
      at: now() + BALANCE_REVIEW_MINUTES[attempt] * 60_000
    };
  }

  async function performSingleSiteCheckin(site, { reason = "manual", tabId, observedUserId, hasSession = false, authEvent = false, operation = "checkin", force = false } = {}) {
    const initial = await readState();
    const initialSite = initial.sites[site.id];
    const currentPeriod = dayKey(now(), site.id);
    if (operation !== "probe" && reason !== "manual"
      && !canRunAutomatically(initial, now(), observedUserId, { siteId: site.id, hasSession, authEvent })) {
      return;
    }
    if (reason === "balance" && (!isSiteEnabled(initial.settings, site.id) || initialSite.balanceReview?.day !== currentPeriod)) {
      return;
    }

    const state = await updateState(current => {
      current.running = { siteId: site.id, startedAt: now(), expiresAt: now() + 180_000, ownedTabId: null, operation };
    });
    await api.alarms.create(ALARMS.recovery, { when: now() + 180_000 });
    await renderBadge(state);

    let tab;
    let rawResult;
    const siteCredentials = site.requiresCredentials ? (await readCredentialsMap())[site.id] ?? null : null;
    const execOptions = {
      operation,
      force,
      ...(siteCredentials?.username && siteCredentials?.password
        ? { credentials: { username: siteCredentials.username, password: siteCredentials.password } }
        : {})
    };
    try {
      tab = await acquireTab(site, tabId);
      rawResult = await executeInTab(site, tab, state.sites[site.id].completed, execOptions);
      if (rawResult.status === "verification_required" && !tab.owned) {
        tab = await createTemporaryTab(site);
        rawResult = await executeInTab(site, tab, state.sites[site.id].completed, execOptions);
      }
    } catch {
      rawResult = { status: "network_error", message: `${site.name} 签到未完成，请检查网络或打开网站后重试。`, retryable: true };
    } finally {
      if (tab?.owned) await closeOwnedTab(tab.id);
    }

    const result = sanitizeResult(site, rawResult, reason);
    const updated = await updateState(current => {
      current.running = null;
      const targetSite = current.sites[site.id];
      targetSite.lastResult = result;
      targetSite.completed = pruneCompleted(targetSite.completed, now(), site.id);
      if (result.account) targetSite.account = result.account;
      else if (result.status === "login_required") targetSite.account = null;
      targetSite.quotaRecords = upsertQuotaRecord(targetSite.quotaRecords, result, site.id);
      if (["success", "already"].includes(result.status) && result.account) {
        targetSite.completed[result.account.id] = result.day;
        targetSite.retry = null;
      } else if (operation !== "probe") {
        targetSite.retry = retryPlan(targetSite.retry, result, now(), site.id);
      }
      targetSite.balanceReview = planSiteBalanceReview(site, targetSite, result, operation, reason);
      targetSite.history = [result, ...targetSite.history].slice(0, 100);
    });
    await api.alarms.clear(ALARMS.recovery);
    await schedule(updated);
    await renderBadge(updated);
  }

  async function performCheckin(options = {}) {
    await initialize();
    if (options.siteId) {
      const site = getSite(options.siteId);
      await performSingleSiteCheckin(site, options);
      return snapshot();
    }
    const current = await readState();
    const targets = SITES.filter(site => {
      if (options.reason === "manual") return current.settings.siteEnabled[site.id] !== false;
      if (options.reason === "balance") {
        const review = current.sites[site.id]?.balanceReview;
        return isSiteEnabled(current.settings, site.id) && review?.day === dayKey(now(), site.id) && review.at <= now();
      }
      return isSiteEnabled(current.settings, site.id);
    });
    for (const site of targets) {
      const siteState = (await readState()).sites[site.id];
      const period = dayKey(now(), site.id);
      const record = latestQuotaRecord(siteState, siteState.account?.id, period);
      const siteForce = options.force === true
        || (options.reason === "manual" && Boolean(record && !["increased", "confirmed"].includes(quotaEvidence(record).kind)));
      await performSingleSiteCheckin(site, { ...options, force: siteForce });
    }
    return snapshot();
  }

  function runCheckin(options = {}) {
    const key = options.siteId ? `site:${getSite(options.siteId).id}` : "all";
    if (activeTasks.has("all")) return activeTasks.get("all");
    if (activeTasks.has(key)) return activeTasks.get(key);
    const task = taskChain.then(() => performCheckin(options)).finally(() => {
      if (activeTasks.get(key) === task) activeTasks.delete(key);
    });
    taskChain = task.catch(() => {});
    activeTasks.set(key, task);
    return task;
  }

  async function snapshot() {
    await initialize();
    const state = await readState();
    const credsMap = await readCredentialsMap();
    const timestamp = now();
    const siteMeta = {};
    const enrichedSites = {};
    for (const site of SITES) {
      const siteState = state.sites[site.id];
      const period = dayKey(timestamp, site.id);
      const siteEnabled = state.settings.siteEnabled[site.id] !== false;
      const autoActive = state.settings.enabled && siteEnabled;
      const savedCred = credsMap[site.id];
      siteMeta[site.id] = site;
      enrichedSites[site.id] = {
        ...siteState,
        site,
        enabled: siteEnabled,
        today: period,
        nextAt: autoActive ? nextSiteScheduledAt(state.settings, timestamp, site.id) : null,
        retryAt: autoActive && siteState.retry?.day === period && siteState.retry.at > timestamp ? siteState.retry.at : null,
        credentials: site.requiresCredentials ? {
          configured: Boolean(savedCred?.username && savedCred?.password),
          username: typeof savedCred?.username === "string" ? savedCred.username : ""
        } : null
      };
    }
    const primary = enrichedSites[DEFAULT_SITE_ID];
    return {
      ...state,
      siteMeta,
      sites: enrichedSites,
      nextAt: state.settings.enabled ? nextScheduledAt(state.settings, timestamp) : null,
      retryAt: primary.retryAt,
      today: primary.today
    };
  }

  async function selectSite(siteId) {
    await initialize();
    const valid = getSite(siteId).id;
    await updateState(current => { current.selectedSiteId = valid; });
    return snapshot();
  }

  async function changeSettings(patch) {
    await initialize();
    if (patch?.time !== undefined && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(patch.time)) throw new Error("请选择有效的签到时间。");
    const state = await updateState(current => {
      const mergedSiteEnabled = {
        ...current.settings.siteEnabled,
        ...(patch?.siteEnabled && typeof patch.siteEnabled === "object" ? patch.siteEnabled : {})
      };
      current.settings = normalizeSettings({ ...current.settings, ...patch, siteEnabled: mergedSiteEnabled });
      for (const site of SITES) current.sites[site.id].retry = null;
    });
    await schedule(state);
    await renderBadge(state);
    if (SITES.some(site => canRunAutomatically(state, now(), undefined, { siteId: site.id }))) {
      void runCheckin({ reason: "settings" }).catch(() => {});
    }
    return snapshot();
  }

  async function openConsole(siteId) {
    const state = await readState();
    const site = getSite(siteId ?? state.selectedSiteId);
    const appRoute = new RegExp(site.appRoutePattern);
    const allTabs = await api.tabs.query({ url: `${site.origin}/*` });
    const tabs = allTabs.filter(tab => {
      try { return new URL(tab.url).origin === site.origin; } catch { return false; }
    });
    const pathOf = tab => { try { return new URL(tab.url).pathname; } catch { return ""; } };
    const existing = tabs.find(tab => pathOf(tab).startsWith(site.checkinPath))
      ?? tabs.find(tab => appRoute.test(pathOf(tab)))
      ?? tabs[0];
    if (Number.isInteger(existing?.id)) {
      await api.tabs.update(existing.id, { active: true });
      if (Number.isInteger(existing.windowId)) await api.windows.update(existing.windowId, { focused: true });
    } else {
      await api.tabs.create({ url: `${site.origin}${site.checkinPath}`, active: true });
    }
    return { ok: true };
  }

  async function handleMessage(message, sender = {}) {
    const matchedSite = findSiteByUrl(sender.url);
    if (message?.type === "PAGE_READY") {
      if (!matchedSite || sender.frameId !== 0 || !Number.isInteger(sender.tab?.id)) return { ok: false };
      await initialize();
      const state = await readState();
      const userId = /^\d+$/.test(String(message.userId)) ? String(message.userId) : undefined;
      const hasSession = message.hasSession === true;
      const authEvent = message.authEvent === true;
      if (canRunAutomatically(state, now(), userId, { siteId: matchedSite.id, hasSession, authEvent })) {
        void runCheckin({
          reason: "page",
          siteId: matchedSite.id,
          tabId: sender.tab.id,
          observedUserId: userId,
          hasSession,
          authEvent
        }).catch(() => {});
      }
      return { ok: true };
    }
    if (!sender.url?.startsWith(api.runtime.getURL(""))) throw new Error("不支持的消息来源。");
    switch (message?.type) {
      case "GET_STATE": return snapshot();
      case "SELECT_SITE": return selectSite(message.siteId);
      case "CHECK_NOW": return runCheckin({
        reason: "manual",
        siteId: message.all === true ? undefined : message.siteId,
        force: message.force === true
      });
      case "REFRESH_BALANCE": return runCheckin({
        reason: "manual",
        siteId: message.siteId ?? (await readState()).selectedSiteId,
        operation: "probe"
      });
      case "SET_SETTINGS": return changeSettings(message.settings);
      case "SAVE_CREDENTIALS": return saveSiteCredentials(message.siteId, message.credentials);
      case "CLEAR_CREDENTIALS": return clearSiteCredentials(message.siteId);
      case "OPEN_CONSOLE": return openConsole(message.siteId);
      default: throw new Error("不支持的操作。");
    }
  }

  async function onAlarm(alarm) {
    await initialize();
    if ([ALARMS.daily, ALARMS.heartbeat, ALARMS.retry].includes(alarm.name)) {
      const state = await readState();
      await schedule(state);
      await runCheckin({ reason: alarm.name === ALARMS.retry ? "retry" : "timer" });
      const refreshed = await readState();
      const hasDueBalance = SITES.some(site => {
        const review = refreshed.sites[site.id]?.balanceReview;
        return isSiteEnabled(refreshed.settings, site.id) && review?.day === dayKey(now(), site.id) && review.at <= now();
      });
      if (hasDueBalance) {
        await runCheckin({ reason: "balance", operation: "probe" });
      }
    } else if (alarm.name === ALARMS.balance) {
      await runCheckin({ reason: "balance", operation: "probe" });
    } else if (alarm.name === ALARMS.recovery) {
      const state = await readState();
      if (state.running && state.running.expiresAt <= now()) {
        await closeOwnedTab(state.running.ownedTabId);
        await updateState(current => { current.running = null; });
      }
    }
  }

  return { initialize, snapshot, selectSite, runCheckin, changeSettings, handleMessage, onAlarm };
}
