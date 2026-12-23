import zhCN from "./locales/zh-CN.js";
import zhTW from "./locales/zh-TW.js";
import en from "./locales/en.js";
import es from "./locales/es.js";
import ptBR from "./locales/pt-BR.js";
import de from "./locales/de.js";
import fr from "./locales/fr.js";
import ja from "./locales/ja.js";
import ko from "./locales/ko.js";
import hi from "./locales/hi.js";
import ar from "./locales/ar.js";
import ru from "./locales/ru.js";
import uk from "./locales/uk.js";
import tr from "./locales/tr.js";
import th from "./locales/th.js";
import id from "./locales/id.js";

export const LANGUAGES = Object.freeze([
  Object.freeze({ id: "zh-CN", label: "简体中文", chromeDir: "zh_CN", intl: "zh-CN", readme: "README.md", mainSitePath: "", dir: "ltr" }),
  Object.freeze({ id: "zh-TW", label: "繁體中文", chromeDir: "zh_TW", intl: "zh-TW", readme: "README.zh-TW.md", mainSitePath: "zh-TW/", dir: "ltr" }),
  Object.freeze({ id: "en", label: "English", chromeDir: "en", intl: "en-US", readme: "README.en.md", mainSitePath: "en/", dir: "ltr" }),
  Object.freeze({ id: "es", label: "Español", chromeDir: "es", intl: "es-ES", readme: "README.es.md", mainSitePath: "es/", dir: "ltr" }),
  Object.freeze({ id: "pt-BR", label: "Português (Brasil)", chromeDir: "pt_BR", intl: "pt-BR", readme: "README.pt-BR.md", mainSitePath: "pt-BR/", dir: "ltr" }),
  Object.freeze({ id: "de", label: "Deutsch", chromeDir: "de", intl: "de-DE", readme: "README.de.md", mainSitePath: "de/", dir: "ltr" }),
  Object.freeze({ id: "fr", label: "Français", chromeDir: "fr", intl: "fr-FR", readme: "README.fr.md", mainSitePath: "fr/", dir: "ltr" }),
  Object.freeze({ id: "ja", label: "日本語", chromeDir: "ja", intl: "ja-JP", readme: "README.ja.md", mainSitePath: "ja/", dir: "ltr" }),
  Object.freeze({ id: "ko", label: "한국어", chromeDir: "ko", intl: "ko-KR", readme: "README.ko.md", mainSitePath: "ko/", dir: "ltr" }),
  Object.freeze({ id: "hi", label: "हिन्दी", chromeDir: "hi", intl: "hi-IN", readme: "README.hi.md", mainSitePath: "hi/", dir: "ltr" }),
  Object.freeze({ id: "ar", label: "العربية", chromeDir: "ar", intl: "ar-u-nu-latn", readme: "README.ar.md", mainSitePath: "ar/", dir: "rtl" }),
  Object.freeze({ id: "ru", label: "Русский", chromeDir: "ru", intl: "ru-RU", readme: "README.ru.md", mainSitePath: "ru/", dir: "ltr" }),
  Object.freeze({ id: "uk", label: "Українська", chromeDir: "uk", intl: "uk-UA", readme: "README.uk.md", mainSitePath: "uk/", dir: "ltr" }),
  Object.freeze({ id: "tr", label: "Türkçe", chromeDir: "tr", intl: "tr-TR", readme: "README.tr.md", mainSitePath: "tr/", dir: "ltr" }),
  Object.freeze({ id: "th", label: "ภาษาไทย", chromeDir: "th", intl: "th-TH", readme: "README.th.md", mainSitePath: "th/", dir: "ltr" }),
  Object.freeze({ id: "id", label: "Bahasa Indonesia", chromeDir: "id", intl: "id-ID", readme: "README.id.md", mainSitePath: "id/", dir: "ltr" })
]);

export const DEFAULT_LOCALE = "zh-CN";
export const INTERNATIONAL_FALLBACK_LOCALE = "en";
export const AUTO_LOCALE = "auto";

export const CATALOGS = Object.freeze({
  "zh-CN": zhCN,
  "zh-TW": zhTW,
  en,
  es,
  "pt-BR": ptBR,
  de,
  fr,
  ja,
  ko,
  hi,
  ar,
  ru,
  uk,
  tr,
  th,
  id
});

const LANGUAGE_MAP = Object.freeze(Object.fromEntries(LANGUAGES.map(item => [item.id, item])));

export function isSupportedLocale(value) {
  return typeof value === "string" && Object.hasOwn(CATALOGS, value);
}

export function isSupportedLocaleOption(value) {
  return value === AUTO_LOCALE || isSupportedLocale(value);
}

export function getLanguageMeta(locale = DEFAULT_LOCALE) {
  return LANGUAGE_MAP[locale] ?? LANGUAGE_MAP[DEFAULT_LOCALE];
}

export function matchBrowserLanguage(rawLanguage) {
  if (typeof rawLanguage !== "string" || !rawLanguage.trim()) return null;
  const normalized = rawLanguage.trim().replace(/_/g, "-").toLowerCase();
  if (/^zh(?:-(?:tw|hk|mo|hant))(?:-|$)/.test(normalized)) return "zh-TW";
  if (normalized.startsWith("zh")) return "zh-CN";
  if (normalized.startsWith("en")) return "en";
  if (normalized.startsWith("es")) return "es";
  if (normalized.startsWith("pt")) return "pt-BR";
  if (normalized.startsWith("de")) return "de";
  if (normalized.startsWith("fr")) return "fr";
  if (normalized.startsWith("ja")) return "ja";
  if (normalized.startsWith("ko")) return "ko";
  if (normalized.startsWith("hi")) return "hi";
  if (normalized.startsWith("ar")) return "ar";
  if (normalized.startsWith("ru")) return "ru";
  if (normalized.startsWith("uk")) return "uk";
  if (normalized.startsWith("tr")) return "tr";
  if (normalized.startsWith("th")) return "th";
  if (normalized.startsWith("id") || normalized.startsWith("in")) return "id";
  return INTERNATIONAL_FALLBACK_LOCALE;
}

export function detectBrowserLanguage(api) {
  try {
    const uiLang = api?.i18n?.getUILanguage?.();
    if (typeof uiLang === "string" && uiLang.trim()) return uiLang;
  } catch { /* Ignore i18n access errors in restricted environments. */ }
  if (typeof document !== "undefined") {
    try {
      const uiLang = globalThis.chrome?.i18n?.getUILanguage?.();
      if (typeof uiLang === "string" && uiLang.trim()) return uiLang;
    } catch { /* Ignore chrome.i18n errors. */ }
    if (typeof globalThis.navigator?.language === "string" && globalThis.navigator.language.trim()) {
      return globalThis.navigator.language;
    }
  }
  return null;
}

export function resolveLocale(preferredLocale = AUTO_LOCALE, browserLanguage = null) {
  if (isSupportedLocale(preferredLocale)) return preferredLocale;
  const matched = matchBrowserLanguage(browserLanguage);
  return matched ?? DEFAULT_LOCALE;
}

export function getCatalog(locale = DEFAULT_LOCALE) {
  return CATALOGS[locale] ?? CATALOGS[DEFAULT_LOCALE];
}

function lookupPath(catalog, key) {
  const parts = String(key).split(".");
  let current = catalog;
  for (const part of parts) {
    if (!current || typeof current !== "object" || !Object.hasOwn(current, part)) return undefined;
    current = current[part];
  }
  return typeof current === "string" ? current : undefined;
}

export function interpolate(template, values = {}) {
  return String(template).replace(/\{(\w+)\}/g, (_, key) => (
    Object.hasOwn(values, key) ? String(values[key]) : `{${key}}`
  ));
}

export function t(key, values = {}, locale = DEFAULT_LOCALE) {
  const template = lookupPath(getCatalog(locale), key) ?? lookupPath(CATALOGS[DEFAULT_LOCALE], key);
  if (template === undefined) return String(key);
  return interpolate(template, values);
}

export function localizeSiteName(siteOrId, locale = DEFAULT_LOCALE) {
  const id = typeof siteOrId === "string" ? siteOrId : siteOrId?.id;
  const fallback = typeof siteOrId === "object" && siteOrId?.name ? siteOrId.name : String(id || "");
  return lookupPath(getCatalog(locale), `sites.${id}.name`) ?? fallback;
}

export function localizeSiteScheduleNote(siteOrId, locale = DEFAULT_LOCALE) {
  const id = typeof siteOrId === "string" ? siteOrId : siteOrId?.id;
  const fallback = typeof siteOrId === "object" && siteOrId?.scheduleNote ? siteOrId.scheduleNote : "";
  return lookupPath(getCatalog(locale), `sites.${id}.scheduleNote`) ?? fallback;
}

export function formatResultMessage(result, locale = DEFAULT_LOCALE) {
  if (!result || typeof result !== "object") return t("res.unconfirmedResult", {}, locale);
  const key = typeof result.messageKey === "string" ? result.messageKey : "";
  const rawParams = result.messageParams && typeof result.messageParams === "object" ? result.messageParams : {};
  const serverMessage = typeof result.serverMessage === "string" ? result.serverMessage.trim() : "";

  if (key) {
    const vars = { ...rawParams };
    const siteId = vars.siteId ?? result.siteId;
    if (siteId && !vars.site) vars.site = localizeSiteName(siteId, locale);
    if (key === "res.wrongCredentialsWithReason") {
      if (serverMessage) return t(key, { ...vars, reason: serverMessage }, locale);
      return t("res.wrongCredentialsDefault", vars, locale);
    }
    if (serverMessage && ["res.reloginFailed", "res.statusReadFailed", "res.checkinNotConfirmed"].includes(key)) {
      return serverMessage;
    }
    const translated = lookupPath(getCatalog(locale), key);
    if (translated !== undefined) return interpolate(translated, vars);
  }
  return result.message || t("res.unconfirmedResult", {}, locale);
}

export function getMainSiteUrls(locale = DEFAULT_LOCALE) {
  const meta = getLanguageMeta(locale);
  // "/" on this domain is the forum. The Chinese directory lives at /guide/, the others at /<language>/.
  const forumHome = "https://ai.6659993.xyz/";
  const mirrorHome = `${forumHome}${meta.mainSitePath || "guide/"}`;
  const pagesHome = `https://panxunying.github.io/ai-coding-welfare/${meta.mainSitePath}`;
  const welfareRepo = locale === "zh-CN"
    ? "https://github.com/panxunying/ai-coding-welfare"
    : `https://github.com/panxunying/ai-coding-welfare/blob/main/${meta.readme}`;
  const extensionRepo = locale === "zh-CN"
    ? "https://github.com/panxunying/anyrouter-auto-checkin"
    : `https://github.com/panxunying/anyrouter-auto-checkin/blob/main/${meta.readme}`;
  return { forumHome, mirrorHome, pagesHome, welfareRepo, extensionRepo };
}

const placeholderSignature = text => [...String(text).matchAll(/\{(\w+)\}/g)].map(match => match[1]).sort().join(",");

export function validateAllCatalogs() {
  const reference = CATALOGS[DEFAULT_LOCALE];
  for (const lang of LANGUAGES) {
    const catalog = CATALOGS[lang.id];
    if (!catalog) throw new Error(`Missing catalog for locale: ${lang.id}`);
    if (catalog.locale !== lang.id) throw new Error(`Catalog locale mismatch: expected ${lang.id}, got ${catalog.locale}`);
    const checkNode = (actual, expected, path) => {
      if (typeof expected === "string") {
        if (typeof actual !== "string" || !actual.trim()) {
          throw new Error(`${lang.id}: empty or non-string translation at ${path}`);
        }
        if (placeholderSignature(actual) !== placeholderSignature(expected)) {
          throw new Error(`${lang.id}: placeholder mismatch at ${path} (expected "${placeholderSignature(expected)}", got "${placeholderSignature(actual)}")`);
        }
        return;
      }
      if (!actual || typeof actual !== "object" || Array.isArray(actual)) {
        throw new Error(`${lang.id}: expected object at ${path}`);
      }
      const expectedKeys = Object.keys(expected).sort();
      const actualKeys = Object.keys(actual).sort();
      if (actualKeys.join(",") !== expectedKeys.join(",")) {
        throw new Error(`${lang.id}: keys mismatch at ${path} (expected [${expectedKeys.join(", ")}], got [${actualKeys.join(", ")}])`);
      }
      for (const key of expectedKeys) {
        checkNode(actual[key], expected[key], `${path}.${key}`);
      }
    };
    for (const section of ["sites", "ui", "status", "credit", "badge", "err", "res"]) {
      checkNode(catalog[section], reference[section], section);
    }
  }
}
