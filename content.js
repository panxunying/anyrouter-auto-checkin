(() => {
  const AUTH_CHANNEL = "new-api:auth-session";
  const AUTH_STORAGE_EVENT = "new-api:auth-session:event";
  const AUTH_PATH = /^\/(?:sign-in|sign-up|login|register|reset|oauth|setup)(?:[/?#]|$)/;
  let lastIdentity = "";
  let lastSignal = 0;
  let lastAuthEvent = 0;

  function hasNewApiSessionCookie() {
    try {
      for (const part of String(document.cookie || "").split(";")) {
        const index = part.indexOf("=");
        if (index < 0) continue;
        if (part.slice(0, index).trim() !== "new_api_has_session") continue;
        const value = part.slice(index + 1).trim();
        return Boolean(value && value !== "0" && value !== "false");
      }
    } catch { /* Ignore cookie read errors. */ }
    return false;
  }

  function readNumericId(storageKey) {
    try {
      const id = JSON.parse(localStorage.getItem(storageKey) || "null")?.id;
      return /^\d+$/.test(String(id)) && Number(id) > 0 ? String(id) : undefined;
    } catch { return undefined; }
  }

  function detectLoginState() {
    if (location.hostname === "anyrouter.top") {
      const hasSession = hasNewApiSessionCookie();
      const legacyUserId = hasSession ? undefined : readNumericId("user");
      return { hasSession, userId: legacyUserId };
    }
    if (location.hostname === "agentrouter.org") {
      const userId = readNumericId("user");
      return { hasSession: Boolean(userId), userId };
    }
    if (location.hostname === "web.telegram.org") {
      let userId;
      try {
        const auth = JSON.parse(localStorage.getItem("user_auth") || "null");
        if (auth?.id && /^\d+$/.test(String(auth.id)) && Number(auth.id) > 0) userId = String(auth.id);
        if (!userId) {
          const acc = JSON.parse(localStorage.getItem("account1") || "null");
          if (acc?.userId && /^\d+$/.test(String(acc.userId)) && Number(acc.userId) > 0) userId = String(acc.userId);
        }
        if (!userId) {
          const globalState = JSON.parse(localStorage.getItem("tt-global-state") || "null");
          if (globalState?.currentUserId && /^\d+$/.test(String(globalState.currentUserId)) && Number(globalState.currentUserId) > 0) {
            userId = String(globalState.currentUserId);
          }
        }
      } catch { /* Ignore Telegram storage read errors. */ }
      return { hasSession: Boolean(userId), userId };
    }
    if (location.hostname === "go.penguin.ooo") {
      const isAuthPage = Boolean(document.querySelector("main.auth-page, .auth-page"));
      const hasDashboard = !isAuthPage && Boolean(document.querySelector("#root"));
      return { hasSession: hasDashboard, userId: undefined };
    }
    // Sub2API sites (sub.omniai.cc, xingchiapi.com, ai.chatflowsai.com, gogo.aiqingxiang.xyz)
    let hasSub2Token = false;
    try {
      hasSub2Token = Boolean(localStorage.getItem("auth_token") || localStorage.getItem("refresh_token"));
    } catch { hasSub2Token = false; }
    const userId = hasSub2Token ? readNumericId("auth_user") : undefined;
    return { hasSession: hasSub2Token, userId };
  }

  function signalLogin({ authEvent = false } = {}) {
    if (!authEvent && AUTH_PATH.test(location.pathname)) return;
    const { hasSession, userId } = detectLoginState();
    if (!authEvent && !hasSession && !userId) return;
    const timestamp = Date.now();
    if (authEvent) {
      if (timestamp - lastAuthEvent < 3_000) return;
      lastAuthEvent = timestamp;
    } else {
      const identity = userId ? `user:${userId}` : hasSession ? "session" : "";
      if (identity === lastIdentity && timestamp - lastSignal < 5 * 60_000) return;
      lastIdentity = identity;
    }
    lastSignal = timestamp;
    chrome.runtime.sendMessage({
      type: "PAGE_READY",
      userId,
      hasSession: hasSession || authEvent,
      authEvent
    }).catch(() => {});
  }

  function handleAuthBroadcast(payload) {
    if (payload && typeof payload === "object" && payload.kind === "authenticated") {
      signalLogin({ authEvent: true });
    }
  }

  if (typeof BroadcastChannel === "function" && location.hostname === "anyrouter.top") {
    try {
      const channel = new BroadcastChannel(AUTH_CHANNEL);
      channel.addEventListener("message", event => handleAuthBroadcast(event.data));
    } catch { /* Ignore BroadcastChannel restrictions. */ }
  }

  signalLogin();
  window.addEventListener("focus", () => signalLogin());
  window.addEventListener("storage", event => {
    if (event.key === "user" || event.key === "auth_user") signalLogin();
    if (event.key === "auth_token" && event.newValue) signalLogin({ authEvent: true });
    if (event.key === AUTH_STORAGE_EVENT && event.newValue) {
      try { handleAuthBroadcast(JSON.parse(event.newValue)); } catch { /* Ignore malformed storage event. */ }
    }
  });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) signalLogin(); });
  setInterval(() => { if (!document.hidden) signalLogin(); }, 60_000);
})();
