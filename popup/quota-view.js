import { formatQuota, formatQuotaChange, formatTime } from "../lib/core.js";
import { quotaEvidence } from "../lib/quota-ledger.js";

export function describeCredit(record) {
  const evidence = quotaEvidence(record);
  const accepted = ["success", "already"].includes(record?.apiStatus);
  const amount = evidence.creditChangeQuota ?? evidence.balanceChangeQuota;
  const title = evidence.kind === "increased" ? "今日额度已增加"
    : evidence.kind === "confirmed" ? "今日已完成签到"
    : accepted ? "额度到账待确认" : "等待今日签到";
  const detail = evidence.kind === "increased" ? `已观察到额度增加 ${formatQuotaChange(amount)}。`
    : evidence.kind === "confirmed" ? (record?.reportedRewardQuota != null
      ? `网站已确认今日签到，记录奖励 ${formatQuotaChange(record.reportedRewardQuota)}（签到前余额未采集）。`
      : "网站已确认今日签到（签到前余额未采集）。")
    : record?.legacy ? "旧记录未采集签到前额度，无法核对到账差额。"
    : evidence.kind === "pending" ? "网站返回签到成功，尚未观察到额度增加。"
    : accepted ? "网站返回已签到，额度变化暂时无法核对。" : "签到后会记录前后余额，方便核对。";
  return { ...evidence, amount, title, detail, accepted };
}

export function renderQuotaSummary(record, elements, reviewAt) {
  const evidence = describeCredit(record);
  elements.before.textContent = formatQuota(record?.beforeQuota);
  elements.after.textContent = formatQuota(record?.afterQuota);
  elements.change.textContent = formatQuotaChange(evidence.balanceChangeQuota);
  elements.change.dataset.positive = String(evidence.balanceChangeQuota > 0);
  let note = "";
  if (evidence.creditChangeQuota !== null && evidence.creditChangeQuota !== evidence.balanceChangeQuota) {
    note = `期间消耗 ${formatQuota(record.usedAfterQuota - record.usedBeforeQuota)}，合计额度变动 ${formatQuotaChange(evidence.creditChangeQuota)}。`;
  } else if (record?.reportedRewardQuota != null) {
    note = `网站报告奖励 ${formatQuota(record.reportedRewardQuota)}；实际变动见上方记录。`;
  }
  if (reviewAt) note += `${note ? " " : ""}下次核对 ${formatTime(reviewAt, true)}。`;
  elements.note.textContent = note;
  elements.note.hidden = !note;
  elements.checked.textContent = record?.checkedAt ? `核对于 ${formatTime(record.checkedAt, true)}` : "尚无额度记录";
}

export function renderQuotaRecords(records, accountId, body, empty) {
  body.replaceChildren();
  const selected = records.filter(record => !accountId || record.account.id === accountId).slice(0, 30);
  empty.hidden = selected.length > 0;
  for (const record of selected) {
    const evidence = describeCredit(record);
    const row = document.createElement("tr");
    const date = document.createElement("th");
    date.scope = "row";
    date.textContent = record.day.slice(5).replace("-", "/");
    date.title = `${record.day} · ${record.account.username}`;
    const status = document.createElement("span");
    status.className = "ledger-status";
    status.textContent = evidence.kind === "increased" ? "额度增加"
      : evidence.kind === "confirmed" ? "已签到"
      : record.legacy ? "缺少前值"
      : evidence.accepted ? "待确认" : "未确认";
    status.dataset.positive = String(evidence.kind === "increased" || evidence.kind === "confirmed");
    date.append(status);
    const before = document.createElement("td");
    before.textContent = formatQuota(record.beforeQuota);
    const after = document.createElement("td");
    after.textContent = formatQuota(record.afterQuota);
    const change = document.createElement("td");
    change.textContent = formatQuotaChange(evidence.balanceChangeQuota);
    change.dataset.positive = String(evidence.balanceChangeQuota > 0);
    if (evidence.creditChangeQuota !== null && evidence.creditChangeQuota !== evidence.balanceChangeQuota) {
      change.title = `期间消耗 ${formatQuota(record.usedAfterQuota - record.usedBeforeQuota)}；合计额度变动 ${formatQuotaChange(evidence.creditChangeQuota)}`;
    } else if (evidence.kind === "confirmed" && record.reportedRewardQuota != null) {
      change.title = `网站签到记录奖励 ${formatQuotaChange(record.reportedRewardQuota)}；签到前余额未采集`;
    }
    row.append(date, before, after, change);
    body.append(row);
  }
}
