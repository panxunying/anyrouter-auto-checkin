import { formatQuota, formatQuotaChange, formatTime } from "../lib/core.js";
import { quotaEvidence } from "../lib/quota-ledger.js";
import { DEFAULT_LOCALE, t } from "../lib/i18n.js";

export function describeCredit(record, locale = DEFAULT_LOCALE, currency = "USD") {
  const evidence = quotaEvidence(record);
  const accepted = ["success", "already"].includes(record?.apiStatus);
  const amount = evidence.creditChangeQuota ?? evidence.balanceChangeQuota;
  const title = evidence.kind === "increased" ? t("credit.increasedTitle", {}, locale)
    : evidence.kind === "confirmed" ? t("credit.confirmedTitle", {}, locale)
    : accepted ? t("credit.pendingTitle", {}, locale) : t("credit.waitingTitle", {}, locale);
  const detail = evidence.kind === "increased"
    ? t("credit.increasedDetail", { amount: formatQuotaChange(amount, currency) }, locale)
    : evidence.kind === "confirmed" ? (record?.reportedRewardQuota != null
      ? t("credit.confirmedWithRewardDetail", { reward: formatQuotaChange(record.reportedRewardQuota, currency) }, locale)
      : t("credit.confirmedNoRewardDetail", {}, locale))
    : record?.legacy ? t("credit.legacyDetail", {}, locale)
    : evidence.kind === "pending" ? t("credit.pendingDetail", {}, locale)
    : accepted ? t("credit.acceptedUnknownDetail", {}, locale) : t("credit.waitingDetail", {}, locale);
  return { ...evidence, amount, title, detail, accepted };
}

export function renderQuotaSummary(record, elements, reviewAt, locale = DEFAULT_LOCALE, currency = "USD") {
  const evidence = describeCredit(record, locale, currency);
  elements.before.textContent = formatQuota(record?.beforeQuota, currency);
  elements.after.textContent = formatQuota(record?.afterQuota, currency);
  elements.change.textContent = formatQuotaChange(evidence.balanceChangeQuota, currency);
  elements.change.dataset.positive = String(evidence.balanceChangeQuota > 0);
  let note = "";
  if (evidence.creditChangeQuota !== null && evidence.creditChangeQuota !== evidence.balanceChangeQuota) {
    note = t("ui.ledgerConsumedNote", {
      used: formatQuota(record.usedAfterQuota - record.usedBeforeQuota, currency),
      total: formatQuotaChange(evidence.creditChangeQuota, currency)
    }, locale);
  } else if (record?.reportedRewardQuota != null) {
    note = t("ui.ledgerReportedNote", { reward: formatQuota(record.reportedRewardQuota, currency) }, locale);
  }
  if (reviewAt) {
    note += `${note ? " " : ""}${t("ui.ledgerNextReview", { time: formatTime(reviewAt, true, locale) }, locale)}`;
  }
  elements.note.textContent = note;
  elements.note.hidden = !note;
  elements.checked.textContent = record?.checkedAt
    ? t("ui.checkedAt", { time: formatTime(record.checkedAt, true, locale) }, locale)
    : t("ui.noQuotaRecords", {}, locale);
}

export function renderQuotaRecords(records, accountId, body, empty, locale = DEFAULT_LOCALE, currency = "USD") {
  body.replaceChildren();
  const selected = records.filter(record => !accountId || record.account.id === accountId).slice(0, 30);
  empty.hidden = selected.length > 0;
  for (const record of selected) {
    const evidence = describeCredit(record, locale, currency);
    const row = document.createElement("tr");
    const date = document.createElement("th");
    date.scope = "row";
    date.textContent = record.day.slice(5).replace("-", "/");
    date.title = `${record.day} · ${record.account.username}`;
    const status = document.createElement("span");
    status.className = "ledger-status";
    status.textContent = evidence.kind === "increased" ? t("ui.ledgerIncreased", {}, locale)
      : evidence.kind === "confirmed" ? t("ui.ledgerConfirmed", {}, locale)
      : record.legacy ? t("ui.ledgerNoBaseline", {}, locale)
      : evidence.accepted ? t("ui.ledgerPending", {}, locale) : t("ui.ledgerUnconfirmed", {}, locale);
    status.dataset.positive = String(evidence.kind === "increased" || evidence.kind === "confirmed");
    date.append(status);
    const before = document.createElement("td");
    before.textContent = formatQuota(record.beforeQuota, currency);
    const after = document.createElement("td");
    after.textContent = formatQuota(record.afterQuota, currency);
    const change = document.createElement("td");
    change.textContent = formatQuotaChange(evidence.balanceChangeQuota, currency);
    change.dataset.positive = String(evidence.balanceChangeQuota > 0);
    if (evidence.creditChangeQuota !== null && evidence.creditChangeQuota !== evidence.balanceChangeQuota) {
      change.title = t("ui.ledgerConsumedTitle", {
        used: formatQuota(record.usedAfterQuota - record.usedBeforeQuota, currency),
        total: formatQuotaChange(evidence.creditChangeQuota, currency)
      }, locale);
    } else if (evidence.kind === "confirmed" && record.reportedRewardQuota != null) {
      change.title = t("ui.ledgerReportedTitle", {
        reward: formatQuotaChange(record.reportedRewardQuota, currency)
      }, locale);
    }
    row.append(date, before, after, change);
    body.append(row);
  }
}
