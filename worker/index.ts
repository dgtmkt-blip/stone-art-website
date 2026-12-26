/**
 * Cloudflare Worker that replaces the Supabase edge function pipeline.
 *
 * Routes:
 *   POST /api/leads              → insert into leads, email admin + prospect
 *   POST /api/inquiries          → insert into inquiries, email admin + prospect
 *   POST /api/download-requests  → insert into download_requests, email admin only
 *
 * Everything else falls through to the static assets binding.
 *
 * Secrets (set via `wrangler secret put`):
 *   DATABASE_URL     — Neon pooled connection string
 *   RESEND_API_KEY   — Resend API key
 */

import { neon } from "@neondatabase/serverless";

interface Env {
  DATABASE_URL: string;
  RESEND_API_KEY: string;
  ASSETS: Fetcher;
}

const ADMIN_EMAIL = "dgtmkt@crownlam.com";
const FROM_ADDRESS = "Stoneart <hello@panelart.in>";
const SITE_URL = "https://panelart.in";

const MAX_FIELD_LEN = 2000;
const MAX_MESSAGE_LEN = 10000;

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/leads" && request.method === "POST") {
      return handleLead(request, env);
    }
    if (url.pathname === "/api/inquiries" && request.method === "POST") {
      return handleInquiry(request, env);
    }
    if (url.pathname === "/api/download-requests" && request.method === "POST") {
      return handleDownloadRequest(request, env);
    }

    // Dynamic SEO files served from DB
    if (url.pathname === "/robots.txt")  return serveRobotsTxt(env);
    if (url.pathname === "/sitemap.xml") return serveSitemapXml(env);

    // Media served from Neon bytea — admin uploads land in the media table.
    // Path shape: /media/<uuid>, with an optional trailing /filename segment
    // or an extension that we ignore (browsers and the admin may add either
    // for nicer URLs). The uuid alone is the key.
    {
      const m = url.pathname.match(/^\/media\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?:[./].*)?$/i);
      if (m && (request.method === "GET" || request.method === "HEAD")) {
        return serveMedia(env, m[1], request.method === "HEAD");
      }
    }

    // 301/302 redirect map — check for any GET before hitting static assets
    if (request.method === "GET" || request.method === "HEAD") {
      const redirect = await lookupRedirect(env, url.pathname);
      if (redirect) {
        return Response.redirect(redirect.target.startsWith("http") ? redirect.target : url.origin + redirect.target, redirect.status);
      }
    }

    // Static site + script injection on HTML responses
    const assetResponse = await env.ASSETS.fetch(request);
    const contentType = assetResponse.headers.get("content-type") || "";
    if (request.method === "GET" && contentType.includes("text/html")) {
      return injectGlobalScripts(assetResponse, env);
    }
    return assetResponse;
  },
};

// ────────────────────────────────────────────────────────────────
// Route handlers
// ────────────────────────────────────────────────────────────────

async function handleLead(request: Request, env: Env): Promise<Response> {
  const body = await readJson(request);
  if (!body) return jsonErr(400, "invalid_json");

  const name = str(body.name, { required: true, max: 200 });
  const message = str(body.message, { required: true, max: MAX_MESSAGE_LEN });
  const source = str(body.source, { required: true, max: 200 });
  if (!name || !message || !source) return jsonErr(400, "missing_required_fields");

  const email = str(body.email);
  if (email && !isEmail(email)) return jsonErr(400, "invalid_email");

  // Leads originating from the contact page must carry an email and a
  // country — product-page inquiries hit /api/inquiries so are not affected.
  const country = str(body.country);
  const isContactLead = source.startsWith("contact");
  if (isContactLead && !email) return jsonErr(400, "email_required");
  if (isContactLead && !country) return jsonErr(400, "country_required");

  const record = {
    name,
    email,
    phone: str(body.phone),
    company: str(body.company),
    city: str(body.city),
    country,
    subject: str(body.subject),
    message,
    source,
  };

  const sql = neon(env.DATABASE_URL);
  const [row] = await sql`
    INSERT INTO leads (name, email, phone, company, city, country, subject, message, source)
    VALUES (${record.name}, ${record.email}, ${record.phone}, ${record.company},
            ${record.city}, ${record.country}, ${record.subject}, ${record.message}, ${record.source})
    RETURNING id, created_at
  `;

  // Fire emails, don't fail the request if Resend hiccups
  await sendNotifications(env, "leads", { ...record, id: row.id, created_at: row.created_at });

  return jsonOk();
}

async function handleInquiry(request: Request, env: Env): Promise<Response> {
  const body = await readJson(request);
  if (!body) return jsonErr(400, "invalid_json");

  const name = str(body.name, { required: true, max: 200 });
  const message = str(body.message, { required: true, max: MAX_MESSAGE_LEN });
  const source = str(body.source, { required: true, max: 200 });
  if (!name || !message || !source) return jsonErr(400, "missing_required_fields");

  const email = str(body.email);
  if (email && !isEmail(email)) return jsonErr(400, "invalid_email");

  const record = {
    name,
    email,
    phone: str(body.phone),
    company: str(body.company),
    message,
    source,
  };

  const sql = neon(env.DATABASE_URL);
  const [row] = await sql`
    INSERT INTO inquiries (name, email, phone, company, message, source)
    VALUES (${record.name}, ${record.email}, ${record.phone}, ${record.company},
            ${record.message}, ${record.source})
    RETURNING id, created_at
  `;

  await sendNotifications(env, "inquiries", { ...record, id: row.id, created_at: row.created_at });

  return jsonOk();
}

async function handleDownloadRequest(request: Request, env: Env): Promise<Response> {
  const body = await readJson(request);
  if (!body) return jsonErr(400, "invalid_json");

  const name = str(body.name, { required: true, max: 200 });
  const email = str(body.email, { required: true, max: 200 });
  const file_slug = str(body.file_slug, { required: true, max: 200 });
  const file_label = str(body.file_label, { required: true, max: 200 });
  const source = str(body.source, { required: true, max: 200 });
  if (!name || !email || !file_slug || !file_label || !source) {
    return jsonErr(400, "missing_required_fields");
  }
  if (!isEmail(email)) return jsonErr(400, "invalid_email");

  const record = {
    name,
    email,
    phone: str(body.phone),
    company: str(body.company),
    file_slug,
    file_label,
    source,
  };

  const sql = neon(env.DATABASE_URL);
  const [row] = await sql`
    INSERT INTO download_requests (name, email, phone, company, file_slug, file_label, source)
    VALUES (${record.name}, ${record.email}, ${record.phone}, ${record.company},
            ${record.file_slug}, ${record.file_label}, ${record.source})
    RETURNING id, created_at
  `;

  // Admin only — the download itself is the user's confirmation
  await sendOne(env, {
    to: [ADMIN_EMAIL],
    subject: `Download request: ${record.file_label} — ${record.name}`,
    html: adminDownloadHtml({ ...record, id: row.id, created_at: row.created_at }),
  });

  return jsonOk();
}

// ────────────────────────────────────────────────────────────────
// Email
// ────────────────────────────────────────────────────────────────

interface LeadRecord {
  id?: string;
  created_at?: string | Date;
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  city?: string;
  country?: string;
  subject?: string;
  message: string;
  source: string;
}

async function sendNotifications(
  env: Env,
  table: "leads" | "inquiries",
  record: LeadRecord
): Promise<void> {
  const tasks: Promise<unknown>[] = [
    sendOne(env, {
      to: [ADMIN_EMAIL],
      subject: `New ${table === "inquiries" ? "Enquiry" : "Lead"}: ${record.name}`,
      html: adminEmailHtml(record, table),
    }),
  ];

  if (record.email) {
    const firstName = record.name.trim().split(/\s+/)[0] || "there";
    tasks.push(
      sendOne(env, {
        to: [record.email],
        subject: `Thank you for contacting Stoneart, ${firstName}`,
        html: prospectEmailHtml(record, table),
      })
    );
  }

  const results = await Promise.allSettled(tasks);
  for (const r of results) {
    if (r.status === "rejected") {
      console.error("Resend send failed:", r.reason);
    }
  }
}

async function sendOne(
  env: Env,
  { to, subject, html }: { to: string[]; subject: string; html: string }
): Promise<void> {
  if (!env.RESEND_API_KEY) {
    console.error("RESEND_API_KEY not configured");
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from: FROM_ADDRESS, to, subject, html }),
  });
  if (!res.ok) {
    const errText = await res.text();
    console.error("Resend API error:", res.status, errText);
  }
}

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function adminEmailHtml(record: LeadRecord, table: "leads" | "inquiries"): string {
  const fields: [string, unknown][] = [
    ["Name", record.name],
    ["Email", record.email],
    ["Phone", record.phone],
    ["Company", record.company],
    ["City", record.city],
    ["Country", record.country],
    ["Subject", record.subject],
    ["Source", record.source],
  ];
  const rows = fields
    .filter(([, v]) => v)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:4px 12px 4px 0;color:#6b6b6b;font-weight:600;white-space:nowrap;">${k}</td><td style="padding:4px 0;">${escapeHtml(v)}</td></tr>`
    )
    .join("");

  const when = new Date(record.created_at ?? Date.now()).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
  });

  return `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;">
    <h2 style="color:#1c1c1c;margin-bottom:4px;">New ${table === "inquiries" ? "Enquiry" : "Lead"} - Stoneart Website</h2>
    <p style="color:#6b6b6b;font-size:13px;margin-top:0;">Submitted ${when} IST</p>
    <table style="border-collapse:collapse;margin:16px 0;">${rows}</table>
    <div style="margin-top:16px;">
      <p style="color:#6b6b6b;font-weight:600;margin:0 0 4px;">Message</p>
      <p style="white-space:pre-wrap;">${escapeHtml(record.message)}</p>
    </div>
  </div>`;
}

function prospectEmailHtml(record: LeadRecord, table: "leads" | "inquiries"): string {
  const firstName = record.name.trim().split(/\s+/)[0] || "there";
  const summaryFields: [string, unknown][] = [
    ["Subject", record.subject],
    ["Message", record.message],
  ];
  const summaryRows = summaryFields
    .filter(([, v]) => v)
    .map(
      ([k, v]) =>
        `<p style="margin:0 0 10px;font-size:13px;line-height:1.6;"><strong style="color:#191510;">${k}:</strong> <span style="color:#5f5142;white-space:pre-wrap;">${escapeHtml(v)}</span></p>`
    )
    .join("");
  const enquiryNoun = table === "inquiries" ? "product enquiry" : "enquiry";

  return `<div style="background:#efe6d8;padding:40px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" style="max-width:560px;margin:0 auto;border-collapse:collapse;background:#f7f3ec;">
    <tr>
      <td style="background:#191510;padding:28px 32px;text-align:center;">
        <img src="${SITE_URL}/images/brand/stoneart-logo-white.png" alt="Stoneart" height="30" style="height:30px;width:auto;display:inline-block;border:0;" />
      </td>
    </tr>
    <tr>
      <td style="padding:40px 40px 8px;">
        <p style="margin:0 0 6px;font-size:12px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:#a3562e;">Thank You</p>
        <h1 style="margin:0 0 18px;font-family:Georgia,'Iowan Old Style',serif;font-weight:400;font-size:26px;line-height:1.3;color:#191510;">We&rsquo;ve received your message, ${escapeHtml(firstName)}.</h1>
        <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#453a30;">Thank you for reaching out to Stoneart. Our team has received your ${enquiryNoun} and will get back to you within 1-2 business days.</p>
        ${summaryRows ? `<p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#453a30;">In the meantime, here&rsquo;s a copy of what you sent us:</p>` : ""}
      </td>
    </tr>
    ${summaryRows ? `<tr>
      <td style="padding:0 40px 32px;">
        <table role="presentation" width="100%" style="border-collapse:collapse;background:#efe6d8;border-radius:4px;">
          <tr><td style="padding:20px 24px;">${summaryRows}</td></tr>
        </table>
      </td>
    </tr>` : `<tr><td style="padding:0 40px 32px;"></td></tr>`}
    <tr>
      <td style="padding:0 40px 40px;text-align:center;">
        <a href="${SITE_URL}/products" style="display:inline-block;background:#a3562e;color:#f7f3ec;text-decoration:none;font-size:13px;font-weight:600;letter-spacing:0.05em;text-transform:uppercase;padding:14px 32px;border-radius:2px;">Explore Our Collection</a>
      </td>
    </tr>
    <tr>
      <td style="padding:28px 40px;border-top:1px solid #e1d3bd;text-align:center;">
        <p style="margin:0 0 4px;font-size:13px;font-weight:600;color:#191510;">Panelart Decor Pvt Ltd</p>
        <p style="margin:0 0 4px;font-size:12px;line-height:1.6;color:#83705a;">The Regency, Unit 3, 2nd Floor, 6 Hungerford Street, Kolkata-700017, India</p>
        <p style="margin:0;font-size:12px;color:#83705a;">+91 33 4066 0166 &nbsp;|&nbsp; global@panelart.in</p>
      </td>
    </tr>
  </table>
</div>`;
}

function adminDownloadHtml(record: {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  file_slug: string;
  file_label: string;
  source: string;
  created_at?: string | Date;
}): string {
  const fields: [string, unknown][] = [
    ["Name", record.name],
    ["Email", record.email],
    ["Phone", record.phone],
    ["Company", record.company],
    ["File", record.file_label],
    ["File slug", record.file_slug],
    ["Source", record.source],
  ];
  const rows = fields
    .filter(([, v]) => v)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:4px 12px 4px 0;color:#6b6b6b;font-weight:600;white-space:nowrap;">${k}</td><td style="padding:4px 0;">${escapeHtml(v)}</td></tr>`
    )
    .join("");
  const when = new Date(record.created_at ?? Date.now()).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
  });
  return `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;">
    <h2 style="color:#1c1c1c;margin-bottom:4px;">Download Request - Stoneart Website</h2>
    <p style="color:#6b6b6b;font-size:13px;margin-top:0;">${when} IST</p>
    <table style="border-collapse:collapse;margin:16px 0;">${rows}</table>
  </div>`;
}

// ────────────────────────────────────────────────────────────────
// Helpers
// ────────────────────────────────────────────────────────────────

async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const data = (await request.json()) as unknown;
    if (data && typeof data === "object" && !Array.isArray(data)) {
      return data as Record<string, unknown>;
    }
  } catch {
    // fall through
  }
  return null;
}

function str(
  v: unknown,
  opts: { required?: boolean; max?: number } = {}
): string | undefined {
  if (typeof v !== "string") return opts.required ? "" : undefined;
  const trimmed = v.trim();
  if (!trimmed) return opts.required ? "" : undefined;
  const max = opts.max ?? MAX_FIELD_LEN;
  return trimmed.length > max ? trimmed.slice(0, max) : trimmed;
}

function isEmail(v: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

function jsonOk(): Response {
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}

function jsonErr(status: number, code: string): Response {
  return new Response(JSON.stringify({ ok: false, error: code }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

// ────────────────────────────────────────────────────────────────
// Global SEO & tracking — settings-driven robots.txt, sitemap.xml,
// 301/302 redirects, and per-page script injection.
// ────────────────────────────────────────────────────────────────

interface GlobalSeoSettings {
  gtm_id?: string;
  ga4_id?: string;
  meta_pixel_id?: string;
  default_og_image?: string;
  head_scripts?: string;
  body_scripts?: string;
  footer_scripts?: string;
  robots_txt?: string;
  noindex_site?: boolean;
  search_console_verification?: string;
  bing_verification?: string;
}

// Per-isolate cache so a burst of requests doesn't hammer Neon. TTL 15s.
const GSEO_CACHE = { at: 0, value: null as GlobalSeoSettings | null };

async function loadGlobalSeo(env: Env): Promise<GlobalSeoSettings> {
  const now = Date.now();
  if (GSEO_CACHE.value && now - GSEO_CACHE.at < 15_000) return GSEO_CACHE.value;
  try {
    const sql = neon(env.DATABASE_URL);
    const rows = await sql`SELECT value FROM settings WHERE key = 'global_seo'`;
    const value = (rows[0]?.value as GlobalSeoSettings) || {};
    GSEO_CACHE.value = value;
    GSEO_CACHE.at = now;
    return value;
  } catch (err) {
    console.error("loadGlobalSeo failed:", (err as Error).message);
    return GSEO_CACHE.value || {};
  }
}

async function serveMedia(env: Env, id: string, headOnly: boolean): Promise<Response> {
  try {
    const sql = neon(env.DATABASE_URL);
    const rows = await sql`SELECT data, content_type, mime_type, byte_size FROM media WHERE id = ${id} LIMIT 1` as Array<{
      data: Uint8Array | null;
      content_type: string | null;
      mime_type: string | null;
      byte_size: number | null;
    }>;
    if (!rows.length || !rows[0].data) return new Response("Not Found", { status: 404 });
    const row = rows[0];
    const type = row.content_type || row.mime_type || "application/octet-stream";
    const body = headOnly ? null : row.data;
    return new Response(body, {
      status: 200,
      headers: {
        "Content-Type": type,
        "Content-Length": String(row.byte_size ?? row.data.byteLength),
        // id is immutable (uuid), so bytes never change behind the same URL.
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (err) {
    console.error("serveMedia error", err);
    return new Response("Internal Error", { status: 500 });
  }
}

async function serveRobotsTxt(env: Env): Promise<Response> {
  const seo = await loadGlobalSeo(env);
  const body = seo.robots_txt?.trim() || `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml`;
  return new Response(body + "\n", {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}

async function serveSitemapXml(env: Env): Promise<Response> {
  try {
    const sql = neon(env.DATABASE_URL);
    const [products, pages] = await Promise.all([
      sql`SELECT category, slug, updated_at FROM products WHERE archived_at IS NULL ORDER BY category, sort_order`,
      sql`SELECT slug, updated_at FROM pages ORDER BY slug`,
    ]);
    const now = new Date().toISOString();
    const urls: Array<{ loc: string; lastmod: string; priority?: string; changefreq?: string }> = [];
    urls.push({ loc: SITE_URL + "/", lastmod: now, priority: "1.0", changefreq: "weekly" });
    for (const p of pages as Array<{ slug: string; updated_at: string }>) {
      if (p.slug === "home") continue;
      urls.push({ loc: `${SITE_URL}/${p.slug}`, lastmod: new Date(p.updated_at).toISOString(), priority: "0.8", changefreq: "monthly" });
    }
    urls.push({ loc: SITE_URL + "/products/natural-stone", lastmod: now, priority: "0.9", changefreq: "weekly" });
    urls.push({ loc: SITE_URL + "/products/poly-stone",    lastmod: now, priority: "0.9", changefreq: "weekly" });
    for (const r of products as Array<{ category: string; slug: string; updated_at: string }>) {
      urls.push({
        loc: `${SITE_URL}/products/${r.category}/${r.slug}`,
        lastmod: new Date(r.updated_at).toISOString(),
        priority: "0.7",
        changefreq: "monthly",
      });
    }
    const xml =
      `<?xml version="1.0" encoding="UTF-8"?>\n` +
      `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
      urls.map(u =>
        `  <url>\n` +
        `    <loc>${escXml(u.loc)}</loc>\n` +
        `    <lastmod>${u.lastmod}</lastmod>\n` +
        (u.changefreq ? `    <changefreq>${u.changefreq}</changefreq>\n` : "") +
        (u.priority ? `    <priority>${u.priority}</priority>\n` : "") +
        `  </url>`
      ).join("\n") +
      `\n</urlset>\n`;
    return new Response(xml, {
      status: 200,
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, max-age=300",
      },
    });
  } catch (err) {
    console.error("serveSitemapXml failed:", (err as Error).message);
    return new Response("<?xml version=\"1.0\"?><urlset/>", {
      status: 200,
      headers: { "Content-Type": "application/xml; charset=utf-8" },
    });
  }
}

function escXml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

async function lookupRedirect(env: Env, pathname: string): Promise<{ target: string; status: 301 | 302 | 307 | 308 } | null> {
  try {
    const sql = neon(env.DATABASE_URL);
    const rows = await sql`
      SELECT target_path, status_code FROM redirects WHERE source_path = ${pathname} LIMIT 1
    `;
    if (!rows.length) return null;
    // Fire-and-forget hit counter so the admin can see what's getting traffic.
    void sql`UPDATE redirects SET hit_count = hit_count + 1 WHERE source_path = ${pathname}`.catch(() => {});
    return { target: rows[0].target_path as string, status: rows[0].status_code as 301 | 302 | 307 | 308 };
  } catch {
    return null;
  }
}

async function injectGlobalScripts(response: Response, env: Env): Promise<Response> {
  const seo = await loadGlobalSeo(env);
  const head = buildHeadInjection(seo);
  const bodyOpen = buildBodyOpenInjection(seo);
  const bodyClose = buildBodyCloseInjection(seo);
  if (!head && !bodyOpen && !bodyClose) return response;

  const rewriter = new HTMLRewriter();
  if (head) rewriter.on("head", { element(el) { el.append(head, { html: true }); } });
  if (bodyOpen) rewriter.on("body", { element(el) { el.prepend(bodyOpen, { html: true }); } });
  if (bodyClose) rewriter.on("body", { element(el) { el.append(bodyClose, { html: true }); } });

  return rewriter.transform(response);
}

function buildHeadInjection(seo: GlobalSeoSettings): string {
  const parts: string[] = [];
  if (seo.noindex_site) parts.push(`<meta name="robots" content="noindex,nofollow">`);
  if (seo.search_console_verification) {
    const content = seo.search_console_verification.replace(/^google-site-verification[=:]\s*/i, "");
    parts.push(`<meta name="google-site-verification" content="${attr(content)}">`);
  }
  if (seo.bing_verification) {
    const content = seo.bing_verification.replace(/^msvalidate\.01[=:]\s*/i, "");
    parts.push(`<meta name="msvalidate.01" content="${attr(content)}">`);
  }
  if (seo.gtm_id) {
    parts.push(
      `<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${attr(seo.gtm_id)}');</script>`
    );
  }
  if (seo.ga4_id) {
    parts.push(
      `<script async src="https://www.googletagmanager.com/gtag/js?id=${attr(seo.ga4_id)}"></script>` +
      `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${attr(seo.ga4_id)}');</script>`
    );
  }
  if (seo.meta_pixel_id) {
    parts.push(
      `<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${attr(seo.meta_pixel_id)}');fbq('track','PageView');</script>`
    );
  }
  if (seo.head_scripts && seo.head_scripts.trim()) parts.push(seo.head_scripts);
  return parts.join("\n");
}

function buildBodyOpenInjection(seo: GlobalSeoSettings): string {
  const parts: string[] = [];
  if (seo.gtm_id) {
    parts.push(`<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${attr(seo.gtm_id)}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`);
  }
  if (seo.body_scripts && seo.body_scripts.trim()) parts.push(seo.body_scripts);
  return parts.join("\n");
}

function buildBodyCloseInjection(seo: GlobalSeoSettings): string {
  return (seo.footer_scripts && seo.footer_scripts.trim()) ? seo.footer_scripts : "";
}

function attr(v: string): string {
  return v.replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
