// Business Central text can arrive with punctuation mis-decoded (e.g. "1ËÇô3" for "1–3").
const MOJIBAKE = [
  [/ËÇô/g, "–"], [/ËÇö/g, "—"],
  [/â€“/g, "–"], [/â€”/g, "—"], [/â€™/g, "’"], [/â€˜/g, "‘"], [/â€œ/g, "“"], [/â€[\u009d]/g, "”"], [/Â\u00a0/g, " "]
];

export function fixText(value) {
  return MOJIBAKE.reduce((text, [pattern, replacement]) => text.replace(pattern, replacement), String(value ?? ""));
}

export function advertLines(rows = []) {
  return rows.flatMap((row) => fixText(row.description ?? row.Description ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim()
      .replace(/^(?:[•●]\s*|[-*]\s+|\d+\s*:\s*|\d+[.)]\s+|:\s*)/, "").trim())
    .filter(Boolean));
}

export function advertRows(rows) {
  if (typeof rows === "string") return JSON.parse(rows || "[]");
  return Array.isArray(rows) ? rows : [];
}

const blank = (value) => value == null || String(value).trim() === "";

/** yyyy-mm-dd → "6 Dec 2026" ("" when missing or not a date). */
export function displayDate(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ""));
  if (!match) return "";
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/** Whole days until the end of the closing date: 0 = closes today, negative = closed, null = no date. */
export function daysLeft(endDate, now = new Date()) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(endDate || ""));
  if (!match) return null;
  const close = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((close - today) / 86400000);
}

export function closingLabel(days) {
  if (days == null) return "";
  if (days < 0) return "Closed";
  if (days === 0) return "Closes today";
  if (days === 1) return "1 day left";
  return `${days} days left`;
}

/** "Internal" / "External" / "Both" (BC "Requisition Type") as text for applicants. */
export function openToLabel(value) {
  return { Internal: "Internal candidates only", External: "External candidates", Both: "Internal and external candidates" }[String(value || "").trim()] || "";
}

/** Label/value pairs for the job overview; blank values are dropped. */
export function jobOverview(job) {
  const vacancies = Number(job.vacancy) || 0;
  return [
    ["Reference", job.jobRefNo || job.documentNo],
    ...(job.dimensions || []).map((d) => [fixText(d.label), fixText(d.value)]),
    ["Reports to", fixText(job.reportsTo)],
    ["Job grade", job.jobGrade],
    ["Contract", job.contractType],
    ["Duration", job.durationOfService],
    ["Vacancies", vacancies ? String(vacancies) : ""],
    ["Open to", openToLabel(job.openTo)],
    ["Minimum education", fixText(job.educationLevel)],
    ["Posted", displayDate(job.startDate)],
    ["Closing date", displayDate(job.endDate)],
  ].filter(([, value]) => !blank(value)).map(([label, value]) => [label, String(value).trim()]);
}
