/**
 * Thin client for the site's own form-submission API routes, served by the
 * Cloudflare Worker at the same origin (`worker/index.ts`). The worker writes
 * to Neon and fires Resend notifications.
 *
 * Three routes:
 * - `/api/leads`              — Contact page (`leads` table)
 * - `/api/inquiries`          — Product-detail enquiries (`inquiries` table)
 * - `/api/download-requests`  — Gated PDF downloads (`download_requests` table)
 *
 * Same-origin, so no auth header, no API key, no CORS. If a submission fails
 * the caller just needs to show a generic retry message — there is no
 * "backend not configured" edge case any more.
 */

async function postJson(path: string, payload: object): Promise<void> {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error(`Submission to ${path} failed: ${res.status}`);
  }
}

export interface LeadPayload {
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  city?: string;
  country?: string;
  subject?: string;
  message: string;
  /** Identifies which form/page the lead originated from. */
  source: string;
}

/** Contact page — writes to the dedicated `leads` table. */
export async function submitLead(payload: LeadPayload): Promise<void> {
  return postJson("/api/leads", payload);
}

export interface EnquiryPayload {
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  message: string;
  /** Identifies which form/page the enquiry originated from. */
  source: string;
}

/** Product-detail enquiries — writes to the older `inquiries` table. */
export async function submitEnquiry(payload: EnquiryPayload): Promise<void> {
  return postJson("/api/inquiries", payload);
}

/** Folds extra context (product, profession, location...) into a labelled message body. */
export function buildContextualMessage(lines: (string | false | undefined)[], userMessage: string): string {
  const context = lines.filter((l): l is string => Boolean(l));
  return [...context, "", userMessage.trim()].join("\n");
}

export interface DownloadRequestPayload {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  /** Slug of the file being downloaded, e.g. "ce-certificate". */
  file_slug: string;
  /** Human-readable label of the file, for easier reading in admin tooling. */
  file_label: string;
  /** Identifies which trigger/surface the download request originated from. */
  source: string;
}

/** Gated download request — writes to `download_requests` for frequency tracking. */
export async function submitDownloadRequest(payload: DownloadRequestPayload): Promise<void> {
  return postJson("/api/download-requests", payload);
}
