import { SITES, DEFAULT_SITE_ID, getSite, findSiteByUrl } from "./sites.js";
import { normalizeQuotaRecords } from "./quota-ledger.js";
import { AUTO_LOCALE, DEFAULT_LOCALE, isSupportedLocaleOption, getLanguageMeta } from "./i18n.js";

export { SITES, DEFAULT_SITE_ID, getSite, findSiteByUrl };
export const SITE = getSite(DEFAULT_SITE_ID).origin;
export const TIME_ZONE = "Asia/Shanghai";
export const STORAGE_KEY = "anyrouterCheckinState";
export const CREDENTIALS_KEY = "anyrouterSiteCredentials";
export const DEFAULT_SITE_ENABLED = Object.freeze(Object.fromEntries(SITES.map(site => [site.id, true])));
export const DEFAULT_SETTINGS = Object.freeze({
  enabled: true,
  time: "00:10",
  locale: AUTO_LOCALE,
  siteEnabled: DEFAULT_SITE_ENABLED
});
export const RETRY_DELAYS = Object.freeze([10, 30, 120]);
export const ALARMS = Object.freeze({
  daily: "anyrouter-daily",
  heartbeat: "anyrouter-heartbeat",
  retry: "anyrouter-retry",
  balance: "anyrouter-balance-review",
  recovery: "anyrouter-recovery"
});

const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;
const UTC_OFFSET_HOURS = 8;
const UTC_OFFSET_MS = UTC_OFFSET_HOURS * HOUR_MS;

export function periodKey(timestamp = Date.now(), resetHour = 0) {
  const safeReset = Number.isInteger(resetHour) && resetHour >= 0 && resetHour < 24 ? resetHour : 0;
  return new Date(timestamp + (UTC_OFFSET_HOURS - safeReset) * HOUR_MS).toISOString().slice(0, 10);
}

export function dayKey(timestamp = Date.now(), siteId) {
  const resetHour = siteId ? getSite(siteId).resetHour : 0;
  return periodKey(timestamp, resetHour);
}

export function periodStartAt(timestamp = Date.now(), resetHour = 0) {
  const safeReset = Number.isInteger(resetHour) && resetHour >= 0 && resetHour < 24 ? resetHour : 0;
  const shiftMs = (UTC_OFFSET_HOURS - safeReset) * HOUR_MS;
  const shifted = new Date(timestamp + shiftMs);
  return Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate()) - shiftMs;
}

export function normalizeSettings(value = {}) {
  const rawSites = value?.siteEnabled && typeof value.siteEnabled === "object" ? value.siteEnabled : {};
  const siteEnabled = {};
  for (const site of SITES) {
    siteEnabled[site.id] = typeof rawSites[site.id] === "boolean" ? rawSites[site.id] : true;
  }
  return {
    enabled: typeof value?.enabled === "boolean" ? value.enabled : DEFAULT_SETTINGS.enabled,
    time: /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value?.time) ? value.time : DEFAULT_SETTINGS.time,
    locale: isSupportedLocaleOption(value?.locale) ? value.locale : DEFAULT_SETTINGS.locale,
    siteEnabled
  };
}

export function isSiteEnabled(settings, siteId = DEFAULT_SITE_ID) {
  const normalized = normalizeSettings(settings);
  return normalized.enabled && normalized.siteEnabled[getSite(siteId).id] !== false;
}

export function scheduledToday(settings, timestamp = Date.now(), siteId = DEFAULT_SITE_ID) {
  const site = getSite(siteId);
  const [hour, minute] = normalizeSettings(settings).time.split(":").map(Number);
  if (site.resetHour === 0) {
    const date = new Date(timestamp + UTC_OFFSET_MS);
    return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), hour - UTC_OFFSET_HOURS, minute);
  }
  // For non-midnight reset sites (e.g. 12:00 CST), run at settings.time if >= resetHour, otherwise 1 min after resetHour.
  const start = periodStartAt(timestamp, site.resetHour);
  const offsetMinutes = hour >= site.resetHour ? (hour - site.resetHour) * 60 + minute : 1;
  return start + offsetMinutes * 60_000;
}

export function nextSiteScheduledAt(settings, timestamp = Date.now(), siteId = DEFAULT_SITE_ID) {
  const current = scheduledToday(settings, timestamp, siteId);
  return current > timestamp ? current : current + DAY_MS;
}

export function nextScheduledAt(settings, timestamp = Date.now(), siteId) {
  if (siteId) return nextSiteScheduledAt(settings, timestamp, siteId);
  const normalized = normalizeSettings(settings);
  if (!normalized.enabled) return nextSiteScheduledAt(normalized, timestamp, DEFAULT_SITE_ID);
  const enabledSites = SITES.filter(site => normalized.siteEnabled[site.id] !== false);
  if (!enabledSites.length) return null;
  return Math.min(...enabledSites.map(site => nextSiteScheduledAt(normalized, timestamp, site.id)));
}

export function emptySiteState() {
  return {
    account: null,
    lastResult: null,
    completed: {},
    retry: null,
    balanceReview: null,
    history: [],
    quotaRecords: []
  };
}

export function normalizeSiteState(value, siteId = DEFAULT_SITE_ID) {
  const source = value && typeof value === "object" ? value : {};
  const history = Array.isArray(source.history)
    ? source.history.slice(0, 100).map(item => item && typeof item === "object" ? { siteId, ...item } : item).filter(Boolean)
    : [];
  return {
    account: source.account ?? null,
    lastResult: source.lastResult ? { siteId, ...source.lastResult } : null,
    completed: source.completed && typeof source.completed === "object" ? { ...source.completed } : {},
    retry: source.retry ?? null,
    balanceReview: source.balanceReview ?? null,
    history,
    quotaRecords: normalizeQuotaRecords(source.quotaRecords, history, siteId)
  };
}

export function syncTopLevelAliases(state) {
  const selected = getSite(state.selectedSiteId).id;
  state.selectedSiteId = selected;
  const primary = state.sites[DEFAULT_SITE_ID];
  // Keep top-level aliases mirrored to AnyRouter for seamless v1.x test & state compatibility.
  state.account = primary.account;
  state.lastResult = primary.lastResult;
  state.completed = primary.completed;
  state.retry = primary.retry;
  state.balanceReview = primary.balanceReview;
  state.history = primary.history;
  state.quotaRecords = primary.quotaRecords;
  return state;
}

export function normalizeState(value) {
  const source = value && typeof value === "object" ? value : {};
  const rawSites = source.sites && typeof source.sites === "object" ? source.sites : {};
  const hasLegacyPrimary = !rawSites[DEFAULT_SITE_ID] && Boolean(
    source.account || source.lastResult || source.retry || source.balanceReview
    || (source.completed && Object.keys(source.completed).length)
    || (Array.isArray(source.history) && source.history.length)
    || (Array.isArray(source.quotaRecords) && source.quotaRecords.length)
  );
  const sites = {};
  for (const site of SITES) {
    const raw = site.id === DEFAULT_SITE_ID && hasLegacyPrimary ? source : rawSites[site.id];
    sites[site.id] = normalizeSiteState(raw, site.id);
  }
  // If top-level fields were mutated directly on a state object (e.g. in unit tests), honor them when sites wasn't provided.
  const state = {
    version: 3,
    selectedSiteId: SITES.some(site => site.id === source.selectedSiteId) ? source.selectedSiteId : DEFAULT_SITE_ID,
    settings: normalizeSettings(source.settings),
    sites,
    running: source.running ?? null
  };
  return syncTopLevelAliases(state);
}

export function getSiteState(state, siteId = DEFAULT_SITE_ID) {
  const id = getSite(siteId).id;
  if (state?.sites?.[id]) return state.sites[id];
  if (id === DEFAULT_SITE_ID && state) return state;
  return emptySiteState();
}

export function hasCompleted(state, userId, timestamp = Date.now(), siteId = DEFAULT_SITE_ID) {
  const siteState = getSiteState(state, siteId);
  return Boolean(userId && siteState.completed?.[String(userId)] === dayKey(timestamp, siteId));
}

export function canRunAutomatically(state, timestamp = Date.now(), observedUserId, options = {}) {
  const siteId = getSite(options.siteId ?? DEFAULT_SITE_ID).id;
  if (!isSiteEnabled(state.settings, siteId) || timestamp < scheduledToday(state.settings, timestamp, siteId)) return false;
  const siteState = getSiteState(state, siteId);
  const currentPeriod = dayKey(timestamp, siteId);
  if (options.authEvent) return true;
  const userId = observedUserId || siteState.account?.id;
  if (hasCompleted(state, userId, timestamp, siteId)) return false;
  const previousUserId = siteState.account?.id ?? siteState.lastResult?.attemptedUserId;
  if (observedUserId && String(observedUserId) !== String(previousUserId ?? "")) return true;
  if (options.hasSession && siteState.lastResult?.day === currentPeriod
    && siteState.lastResult.status === "login_required" && siteState.lastResult.hadSessionCookie === false) return true;
  if (siteState.lastResult?.day === currentPeriod && !siteState.lastResult.retryable
    && ["disabled", "interface_changed", "login_required"].includes(siteState.lastResult.status)) return false;
  return !siteState.retry || siteState.retry.day !== currentPeriod || siteState.retry.at <= timestamp;
}

export function retryPlan(previous, result, timestamp = Date.now(), siteId = DEFAULT_SITE_ID) {
  if (!result.retryable) return null;
  const day = dayKey(timestamp, siteId);
  const attempt = previous?.day === day ? previous.attempt + 1 : 1;
  const minutes = RETRY_DELAYS[Math.min(attempt - 1, RETRY_DELAYS.length - 1)];
  return { day, attempt, at: timestamp + minutes * 60_000 };
}

export function pruneCompleted(completed, timestamp = Date.now(), siteId = DEFAULT_SITE_ID) {
  const cutoff = dayKey(timestamp - 7 * DAY_MS, siteId);
  return Object.fromEntries(Object.entries(completed ?? {}).filter(([, day]) => typeof day === "string" && day >= cutoff));
}

export function formatTime(timestamp, includeDate = false, locale = DEFAULT_LOCALE) {
  if (!Number.isFinite(timestamp)) return "—";
  return new Intl.DateTimeFormat(getLanguageMeta(locale).intl, {
    timeZone: TIME_ZONE,
    ...(includeDate ? { month: "2-digit", day: "2-digit" } : {}),
    hour: "2-digit", minute: "2-digit", hour12: false
  }).format(timestamp);
}

export function formatQuota(quota, currency = "USD") {
  if (typeof quota !== "number" || !Number.isFinite(quota)) return "—";
  const amount = quota / 500_000;
  if (currency === "CNY") {
    return "¥" + new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);
  }
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
}

export function formatQuotaChange(quota, currency = "USD") {
  if (typeof quota !== "number" || !Number.isFinite(quota)) return "—";
  const sign = quota > 0 ? "+" : quota < 0 ? "−" : "";
  return sign + formatQuota(Math.abs(quota), currency);
}

export function isSiteUrl(value, siteId) {
  const matched = findSiteByUrl(value);
  if (!matched) return false;
  return siteId ? matched.id === getSite(siteId).id : true;
}
