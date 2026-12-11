import { createWorker } from "./lib/worker.js";
import { t, resolveLocale, detectBrowserLanguage } from "./lib/i18n.js";

const worker = createWorker(chrome);

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  worker.handleMessage(message, sender)
    .then(value => sendResponse({ ok: true, value }))
    .catch(error => {
      const fallbackLocale = resolveLocale("auto", detectBrowserLanguage(chrome));
      sendResponse({ ok: false, error: error.message || t("err.operationFailed", {}, fallbackLocale) });
    });
  return true;
});

chrome.alarms.onAlarm.addListener(alarm => {
  void worker.onAlarm(alarm).catch(() => {});
});

chrome.runtime.onInstalled.addListener(() => {
  void worker.runCheckin({ reason: "install" }).catch(() => {});
});

chrome.runtime.onStartup.addListener(() => {
  void worker.runCheckin({ reason: "startup" }).catch(() => {});
});
