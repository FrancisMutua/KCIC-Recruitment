import { apiFetch, readJson } from "./http.js";

const PENDING_KEY = "pendingApplication";
const PENDING_TTL_MS = 2 * 24 * 60 * 60 * 1000; // long enough to create an account and activate it

/** Opens (or reopens) the applicant's application for an advert and returns its number. */
export async function openApplication(accessToken, { jobId, documentNo }) {
  const response = await apiFetch("/api/job/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ jobId, requisitionNo: documentNo }),
  });
  const result = await readJson(response);
  if (!result.success) throw new Error(result.message || "Could not open your application.");
  return result.data;
}

/** Remembers the advert a signed-out visitor chose, so signing in can continue to its application. */
export function rememberPendingApplication({ jobId, documentNo }, storage = localStorage, now = Date.now()) {
  storage.setItem(PENDING_KEY, JSON.stringify({ jobId, documentNo, savedAt: now }));
}

/** Returns and forgets the remembered advert; null when there is none or it is too old. */
export function takePendingApplication(storage = localStorage, now = Date.now()) {
  const raw = storage.getItem(PENDING_KEY);
  storage.removeItem(PENDING_KEY);
  try {
    const pending = JSON.parse(raw || "null");
    if (!pending?.documentNo || !(now - pending.savedAt < PENDING_TTL_MS)) return null;
    return { jobId: pending.jobId, documentNo: pending.documentNo };
  } catch {
    return null;
  }
}
