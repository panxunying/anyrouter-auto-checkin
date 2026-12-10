import { createWorker } from "./lib/worker.js";

const worker = createWorker(chrome);

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  worker.handleMessage(message, sender)
    .then(value => sendResponse({ ok: true, value }))
    .catch(error => sendResponse({ ok: false, error: error.message || "操作失败，请重新打开插件。" }));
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
