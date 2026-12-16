export const SITES = Object.freeze([
  Object.freeze({
    id: "anyrouter",
    name: "AnyRouter",
    host: "anyrouter.top",
    origin: "https://anyrouter.top",
    protocol: "newapi",
    checkinPath: "/profile",
    backgroundPath: "/profile",
    appRoutePattern: "^/(?:profile|dashboard|console)(?:[/?#]|$)",
    authRoutePattern: "^/(?:sign-in|sign-up|login|reset|oauth|401|403)(?:[/?#]|$)",
    resetHour: 0,
    scheduleNote: "每日 00:00 重置"
  }),
  Object.freeze({
    id: "omniai",
    name: "OmniAi",
    host: "sub.omniai.cc",
    origin: "https://sub.omniai.cc",
    protocol: "sub2api-custom-checkin",
    checkinPath: "/custom/daily-checkin",
    backgroundPath: "/dashboard",
    appRoutePattern: "^/(?:custom/daily-checkin|checkin|dashboard|keys|usage|profile)(?:[/?#]|$)",
    authRoutePattern: "^/(?:login|register|reset|oauth|setup)(?:[/?#]|$)",
    resetHour: 0,
    scheduleNote: "每日 00:00 重置"
  }),
  Object.freeze({
    id: "xingchi",
    name: "星驰API",
    host: "xingchiapi.com",
    origin: "https://xingchiapi.com",
    protocol: "sub2api-user-checkin",
    checkinPath: "/dashboard",
    backgroundPath: "/dashboard",
    appRoutePattern: "^/(?:dashboard|keys|usage|redeem|lottery|profile)(?:[/?#]|$)",
    authRoutePattern: "^/(?:login|register|reset|oauth|setup)(?:[/?#]|$)",
    resetHour: 0,
    scheduleNote: "每日 00:00 重置"
  }),
  Object.freeze({
    id: "chatflows",
    name: "ChatflowsAI",
    host: "ai.chatflowsai.com",
    origin: "https://ai.chatflowsai.com",
    protocol: "sub2api-custom-checkin",
    checkinPath: "/custom/daily-checkin",
    backgroundPath: "/dashboard",
    appRoutePattern: "^/(?:custom/daily-checkin|checkin|dashboard|keys|usage|profile)(?:[/?#]|$)",
    authRoutePattern: "^/(?:login|register|reset|oauth|setup)(?:[/?#]|$)",
    resetHour: 12,
    scheduleNote: "每日 12:00 重置"
  }),
  Object.freeze({
    id: "agentrouter",
    name: "AgentRouter",
    host: "agentrouter.org",
    origin: "https://agentrouter.org",
    protocol: "newapi-relogin",
    requiresCredentials: true,
    checkinPath: "/console",
    backgroundPath: "/console",
    appRoutePattern: "^/(?:console|panel)(?:[/?#]|$)",
    authRoutePattern: "^/(?:login|register|reset|oauth|401|403)(?:[/?#]|$)",
    resetHour: 0,
    scheduleNote: "每日 00:00 重置 · 需重登"
  }),
  Object.freeze({
    id: "qingxiang",
    name: "轻享AI",
    host: "gogo.aiqingxiang.xyz",
    origin: "https://gogo.aiqingxiang.xyz",
    protocol: "sub2api-check-in",
    checkinPath: "/check-in",
    backgroundPath: "/dashboard",
    appRoutePattern: "^/(?:check-in|dashboard|keys|usage|redeem|subscriptions|available-channels|affiliate|profile)(?:[/?#]|$)",
    authRoutePattern: "^/(?:login|register|reset|oauth|setup)(?:[/?#]|$)",
    resetHour: 0,
    scheduleNote: "每日 00:00 重置"
  }),
  Object.freeze({
    id: "keyruo",
    name: "KEY RUO",
    host: "web.telegram.org",
    origin: "https://web.telegram.org",
    protocol: "telegram-bot-checkin",
    botUsername: "keyruobot",
    botTitlePattern: "key\\s*ruo",
    buttonText: "每日签到",
    triggerCommand: "/start",
    checkinPath: "/k/#@keyruobot",
    backgroundPath: "/k/#@keyruobot",
    appRoutePattern: "^/[ka]/(?:$|#)",
    authRoutePattern: "^/[ka]/#(?:auth|login)",
    resetHour: 0,
    scheduleNote: "每日 00:00 重置 · TG 机器人"
  }),
  Object.freeze({
    id: "apifuli",
    name: "AI福利站",
    host: "apifuli.com",
    origin: "https://apifuli.com",
    protocol: "sub2api-redeem-checkin",
    checkinPath: "/checkin",
    backgroundPath: "/dashboard",
    appRoutePattern: "^/(?:checkin|dashboard|keys|usage|redeem|subscriptions|available-channels|affiliate|guestbook|donate|profile)(?:[/?#]|$)",
    authRoutePattern: "^/(?:login|register|reset-password|forgot-password|email-verify|auth|oauth|setup)(?:[/?#]|$)",
    resetHour: 0,
    scheduleNote: "每日 00:00 重置"
  }),
  Object.freeze({
    id: "jarvis",
    name: "贾维斯",
    host: "jarvisai.to",
    origin: "https://jarvisai.to",
    protocol: "sub2api-perks-checkin",
    checkinPath: "/custom/perks",
    backgroundPath: "/dashboard",
    appRoutePattern: "^/(?:custom/perks|perks|dashboard|keys|usage|redeem|subscriptions|available-channels|affiliate|profile|model-plaza)(?:[/?#]|$)",
    authRoutePattern: "^/(?:login|register|reset-password|forgot-password|email-verify|auth|oauth|setup)(?:[/?#]|$)",
    resetHour: 0,
    scheduleNote: "每日 00:00 重置"
  })
]);

export const DEFAULT_SITE_ID = "anyrouter";
export const SITE_MAP = Object.freeze(Object.fromEntries(SITES.map(site => [site.id, site])));
export const HOST_PERMISSIONS = Object.freeze(SITES.map(site => `${site.origin}/*`));

export function getSite(siteId = DEFAULT_SITE_ID) {
  return SITE_MAP[siteId] ?? SITE_MAP[DEFAULT_SITE_ID];
}

export function findSiteByUrl(value) {
  try {
    const origin = new URL(value).origin;
    return SITES.find(site => site.origin === origin) ?? null;
  } catch {
    return null;
  }
}
