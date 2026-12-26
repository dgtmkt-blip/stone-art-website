/**
 * Single-page admin UI served to every non-/api path.
 * Vanilla JS + Tailwind via CDN — easy to extend in later phases without a build step.
 */

export const SPA_HTML = /* html */ `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex, nofollow" />
<title>Stoneart Admin</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ctext y='.9em' font-size='90'%3E%E2%9A%AB%EF%B8%8F%3C/text%3E%3C/svg%3E" />
<script src="https://cdn.tailwindcss.com"></script>
<style>
  :root {
    --stone-50:#f7f3ec; --stone-100:#efe6d8; --stone-200:#e1d3bd; --stone-300:#c9b79a;
    --stone-500:#83705a; --stone-700:#5f5142; --stone-900:#191510;
    --ember:#a3562e;
  }
  body { font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif; background:var(--stone-50); color:var(--stone-900); }
  .font-display { font-family:Georgia,'Iowan Old Style',serif; }
  .btn { display:inline-flex; align-items:center; gap:.5rem; padding:.55rem 1rem; font-size:13px; font-weight:600; letter-spacing:.04em; border-radius:2px; transition:background .15s,color .15s; }
  .btn-primary { background:var(--stone-900); color:var(--stone-50); } .btn-primary:hover { background:var(--ember); }
  .btn-ghost { background:transparent; color:var(--stone-700); } .btn-ghost:hover { color:var(--stone-900); }
  .btn-chip { background:var(--stone-100); color:var(--stone-700); padding:.35rem .75rem; font-size:12px; border-radius:999px; }
  .btn-chip.active { background:var(--stone-900); color:var(--stone-50); }
  /* Sidebar nav */
  .nav-group > summary { list-style:none; cursor:pointer; padding:.5rem .75rem; font-weight:600; color:var(--stone-700); border-radius:4px; display:flex; align-items:center; gap:.5rem; }
  .nav-group > summary::-webkit-details-marker { display:none; }
  .nav-group > summary:hover { background:var(--stone-50); color:var(--stone-900); }
  .nav-group > summary .caret { margin-left:auto; transition:transform .15s; color:var(--stone-500); font-size:10px; }
  .nav-group[open] > summary .caret { transform:rotate(90deg); }
  .nav-group .nav-children { padding:.25rem 0 .5rem 1.75rem; }
  .nav-item { display:flex; align-items:center; padding:.4rem .75rem; color:var(--stone-700); border-radius:4px; cursor:pointer; font-size:13px; }
  .nav-item:hover { background:var(--stone-50); color:var(--stone-900); }
  .nav-item.active { background:#fdf2e9; color:var(--ember); font-weight:600; }
  .nav-item .badge-new { margin-left:auto; font-size:9px; font-weight:700; letter-spacing:.06em; padding:1px 6px; border-radius:3px; background:#fdf2e9; color:var(--ember); }
  .nav-item.active .badge-new { background:#fff; }
  .nav-icon { width:16px; display:inline-block; text-align:center; color:var(--stone-500); font-size:14px; }
  .nav-group[open] > summary .nav-icon, .nav-group > summary:hover .nav-icon { color:var(--stone-900); }
  .placeholder-card { background:#fff; border:1px dashed var(--stone-300); padding:3rem; text-align:center; max-width:640px; margin:3rem auto; }
  .placeholder-card .icon { font-size:40px; opacity:.3; margin-bottom:1rem; }
  .card { background:#fff; border:1px solid var(--stone-200); }
  .pill { display:inline-block; font-size:11px; font-weight:600; letter-spacing:.06em; text-transform:uppercase; padding:.2rem .55rem; border-radius:999px; }
  .pill-new       { background:#fdf2e9; color:#a3562e; }
  .pill-read      { background:#eef2f7; color:#4b5e70; }
  .pill-responded { background:#eaf5ea; color:#2a6b2d; }
  .pill-archived  { background:#f1ece4; color:#83705a; }
  .pill-featured  { background:#fff4d6; color:#8c6c0b; }
  .row-click:hover { background:var(--stone-50); cursor:pointer; }
  .scroll-area { max-height:72vh; overflow-y:auto; }
  .input, .textarea, .select {
    width:100%; padding:.55rem .75rem; border:1px solid var(--stone-200);
    font:inherit; font-size:14px; background:#fff; border-radius:2px;
  }
  .input:focus, .textarea:focus, .select:focus { outline:none; border-color:var(--stone-900); }
  .textarea { min-height:5rem; resize:vertical; }
  .label { display:block; font-size:11px; font-weight:600; text-transform:uppercase; letter-spacing:.08em; color:var(--stone-500); margin-bottom:.35rem; }
  .tag { display:inline-flex; align-items:center; gap:.35rem; background:var(--stone-100); color:var(--stone-700); padding:.2rem .5rem; font-size:12px; border-radius:2px; }
  .tag button { color:var(--stone-500); font-weight:700; line-height:1; }
  .media-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(140px,1fr)); gap:14px; }
  .media-tile { position:relative; aspect-ratio:1/1; background:var(--stone-100); overflow:hidden; cursor:pointer; border:1px solid var(--stone-200); }
  .media-tile img { width:100%; height:100%; object-fit:cover; display:block; }
  .media-tile .alt { position:absolute; left:0; right:0; bottom:0; background:rgba(0,0,0,.65); color:#fff; font-size:11px; padding:4px 6px; }
  .media-tile.selected { outline:3px solid var(--ember); }
  .fade-in { animation:fade .2s ease; }
  @keyframes fade { from { opacity:0 } to { opacity:1 } }
</style>
</head>
<body>

<!-- Login view -->
<section id="login" class="hidden min-h-screen flex items-center justify-center p-4">
  <form id="loginForm" class="card w-full max-w-sm p-8">
    <p class="text-[11px] font-semibold uppercase tracking-[0.18em]" style="color:var(--ember)">Panelart Decor</p>
    <h1 class="font-display text-[26px] mt-1 mb-6">Stoneart Admin</h1>
    <label class="label">Password</label>
    <input id="passwordInput" type="password" autocomplete="current-password" required class="input" />
    <p id="loginError" class="mt-3 text-[13px] hidden" style="color:#b53d2b"></p>
    <button type="submit" class="btn btn-primary w-full justify-center mt-6">Sign in</button>
    <p class="mt-5 text-[11px]" style="color:var(--stone-500)">Internal use only. All actions are logged.</p>
  </form>
</section>

<!-- App view -->
<section id="app" class="hidden min-h-screen flex">
  <!-- Sidebar -->
  <aside id="sidebar" class="w-64 shrink-0 border-r border-stone-200 bg-white min-h-screen flex flex-col">
    <div class="px-5 h-16 flex items-center border-b border-stone-200">
      <div>
        <p class="text-[10px] font-semibold uppercase tracking-[0.18em]" style="color:var(--ember)">Panelart Decor</p>
        <h1 class="font-display text-[18px] leading-none">Stoneart Admin</h1>
      </div>
    </div>
    <nav id="navTree" class="flex-1 overflow-y-auto px-3 py-4 text-[13px]"></nav>
    <div class="p-4 border-t border-stone-200">
      <button id="logoutBtn" class="btn btn-ghost w-full justify-center text-stone-600 hover:text-stone-900">Log out</button>
    </div>
  </aside>

  <!-- Content area -->
  <div class="flex-1 min-w-0 flex flex-col">
    <header class="h-16 border-b border-stone-200 bg-white flex items-center justify-between px-6">
      <div class="flex items-center gap-3 text-[13px]" id="breadcrumb"></div>
      <div class="flex items-center gap-3">
        <button id="publishBtn" class="btn btn-primary" title="Push database changes to the live site">Publish to site</button>
      </div>
    </header>
    <main id="main" class="flex-1 px-8 py-6 overflow-auto"></main>
  </div>
</section>

<!-- Drawer -->
<aside id="drawer" class="hidden fixed inset-0 z-40">
  <div id="drawerBackdrop" class="absolute inset-0 bg-stone-900/50"></div>
  <div class="absolute right-0 top-0 bottom-0 w-full max-w-2xl bg-stone-50 shadow-2xl flex flex-col">
    <header class="flex items-start justify-between gap-6 border-b border-stone-200 px-7 py-5">
      <div class="flex-1">
        <p class="text-[11px] font-semibold uppercase tracking-[0.18em]" style="color:var(--ember)" id="drawerKicker"></p>
        <h2 id="drawerTitle" class="font-display text-[22px] mt-1"></h2>
        <p id="drawerSubtitle" class="text-[12px] mt-1" style="color:var(--stone-500)"></p>
      </div>
      <button id="drawerClose" class="p-2 text-stone-500 hover:text-stone-900" aria-label="Close">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
      </button>
    </header>
    <div id="drawerBody" class="flex-1 overflow-y-auto px-7 py-6 space-y-6"></div>
  </div>
</aside>

<!-- Media picker modal -->
<div id="mediaPicker" class="hidden fixed inset-0 z-50">
  <div class="absolute inset-0 bg-stone-900/60" id="mediaPickerBackdrop"></div>
  <div class="absolute inset-0 flex items-center justify-center p-4">
    <div class="bg-stone-50 w-full max-w-5xl max-h-[85vh] flex flex-col shadow-2xl rounded">
      <header class="flex items-center justify-between gap-6 border-b border-stone-200 px-6 py-4">
        <h3 class="font-display text-[20px]">Pick an image</h3>
        <div class="flex gap-3 items-center">
          <input id="mediaPickerSearch" type="search" placeholder="Search media…" class="input w-72" />
          <label class="btn btn-ghost border border-stone-200 cursor-pointer">
            Upload new
            <input id="mediaPickerUpload" type="file" accept="image/*" class="hidden" />
          </label>
          <button id="mediaPickerClose" class="btn btn-ghost">Close</button>
        </div>
      </header>
      <div id="mediaPickerGrid" class="flex-1 overflow-y-auto p-6"></div>
    </div>
  </div>
</div>

<div id="toast" class="hidden fixed bottom-6 right-6 z-50 bg-stone-900 text-stone-50 px-4 py-3 text-[13px] rounded"></div>

<script>
(() => {
'use strict';
const $ = (id) => document.getElementById(id);
const el = (tag, attrs = {}, children = []) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') n.className = v;
    else if (k === 'html') n.innerHTML = v;
    else if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2), v);
    else if (v !== null && v !== undefined) n.setAttribute(k, v);
  }
  for (const c of [].concat(children)) {
    if (c == null) continue;
    n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  }
  return n;
};
const api = (path, init) => fetch(path, Object.assign({ headers: { 'Content-Type': 'application/json' } }, init || {}));
const esc = (v) => String(v == null ? '' : v).replace(/[&<>"]/g, (c) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
const toast = (msg, kind) => {
  const t = $('toast');
  t.textContent = msg;
  t.style.background = kind === 'error' ? '#b53d2b' : 'var(--stone-900)';
  t.classList.remove('hidden');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.add('hidden'), 2800);
};
const resolveMediaUrl = (u) => {
  if (!u) return '';
  // Legacy /images/* paths live on the public site, not this admin subdomain.
  if (u.startsWith('/images/')) return 'https://panelart.in' + u;
  // /media/* goes through this admin's own origin once R2 is live and the
  // main worker exposes it; for now, same-origin.
  return u;
};

// Only items wired end-to-end (admin ↔ DB ↔ public site) appear here.
// Placeholder sections without a backing table or a consumer on the live
// site have been removed — add them back here once both ends exist.
// Attribute labels match what the live product page shows (singular, in the
// order the specs block renders them) so admins can trace an on-page row
// straight to its editor.
const NAV_TREE = [
  { id:'dashboard',                 label:'Dashboard',  icon:'\u25A6' },
  { id:'setting', label:'Setting', icon:'\u2699', children: [
    { id:'setting/site',            label:'Site content' },
    { id:'setting/seo',             label:'Global SEO & Tracking' },
    { id:'setting/publish',         label:'Publish setup' },
  ]},
  { id:'media',                     label:'Media',      icon:'\u25B0' },
  // One entry per singleton page in app/. Dynamic routes (/products/[slug],
  // /projects/[slug], /blog/[slug]) are handled by Products / Projects / Blog
  // sections elsewhere, not here.
  // Order and grouping mirrors the public nav bar exactly, so an admin
  // scanning this list reads it like they're clicking through the site:
  // Home → Products → About Us → About Product → Projects → Blog → Download → Contact.
  { id:'pages', label:'Pages', icon:'\u25A4', children: [
    { id:'pages/home',                  label:'Home' },
    { id:'pages/products-list',         label:'Products \u2014 Listing intro' },
    { id:'pages/category-natural-stone', label:'Products \u2014 Natural Stone page' },
    { id:'pages/category-poly-stone',    label:'Products \u2014 Poly Stone page' },
    { id:'pages/about',                 label:'About Us \u2014 Overview' },
    { id:'pages/about-the-product',     label:'About Us \u2014 The Product' },
    { id:'pages/about-why-stoneart',    label:'About Us \u2014 Why Stoneart' },
    { id:'pages/about-technical-data',  label:'About Us \u2014 Technical Data' },
    { id:'pages/manufacturing',         label:'About Product \u2014 Manufacturing' },
    { id:'pages/backing',               label:'About Product \u2014 Backing' },
    { id:'pages/packing',               label:'About Product \u2014 Packing' },
    { id:'pages/installation',          label:'About Product \u2014 Installation' },
    { id:'pages/certification',         label:'About Product \u2014 Certification' },
    { id:'pages/projects',              label:'Projects \u2014 Listing' },
    { id:'pages/blog',                  label:'Blog \u2014 Listing' },
    { id:'pages/catalogue',             label:'Download \u2014 Catalogue' },
    { id:'pages/contact',               label:'Contact' },
    { id:'pages/exporter',              label:'(SEO) Exporter' },
    { id:'pages/manufacturer',          label:'(SEO) Manufacturer' },
    { id:'pages/price',                 label:'(SEO) Price' },
    { id:'pages/privacy',               label:'Privacy Policy' },
    { id:'pages/terms',                 label:'Terms of Use' },
  ]},
  { id:'inquiries', label:'Inquiries', icon:'\u2709', children: [
    { id:'inquiries/leads',         label:'Leads' },
    { id:'inquiries/enquiries',     label:'Enquiries' },
    { id:'inquiries/downloads',     label:'Downloads' },
  ]},
  { id:'products', label:'Products', icon:'\u25B1', children: [
    { id:'products/products',       label:'Products' },
    { id:'products/categories',     label:'Categories' },
  ]},
  { id:'attributes', label:'Attributes', icon:'\u25A4', children: [
    { id:'attributes/colour',       label:'Colour Family' },
    { id:'attributes/finish',       label:'Finish' },
    { id:'attributes/size',         label:'Sheet Size' },
    { id:'attributes/backing',      label:'Backing' },
    { id:'attributes/feature',      label:'Features' },
  ]},
  { id:'downloads', label:'Downloads', icon:'\u2913', children: [
    { id:'downloads/catalogue',     label:'Catalogue files' },
    { id:'downloads/certification', label:'Certification files' },
  ]},
  { id:'projects_group', label:'Projects', icon:'\u25A3', children: [
    { id:'projects/list',           label:'Project cards' },
  ]},
  { id:'blog_group', label:'Blog', icon:'\u25A4', children: [
    { id:'blog/posts',              label:'Blog posts' },
  ]},
];

const STATE = {
  tab: 'dashboard',
  // leads sub-state
  leadTable: 'leads',
  leadStatus: '',
  leadQ: '',
  leadRows: [],
  currentLead: null,
  stats: null,
  // products sub-state
  productCategory: '',
  productQ: '',
  productRows: [],
  currentProduct: null,
  currentProductImages: [],
  // media sub-state
  mediaQ: '',
  mediaRows: [],
  // picker state
  pickerCallback: null,
  pickerRows: [],
};

const LEAD_STATUSES = ['new','read','responded','archived'];
const IMAGE_ROLES = [
  { role:'primary',       label:'Primary (sheet view)',   help:'Main product photo on listing + detail.' },
  { role:'thumb',         label:'Thumbnail',              help:'Small version — usually same photo cropped.' },
  { role:'detail',        label:'Detail (close-up)',      help:'Macro / texture shot on detail page.' },
  { role:'detail-thumb',  label:'Detail thumbnail',       help:'Thumbnail for the close-up.' },
];

// ───────────────── auth + boot ─────────────────
async function checkSession() { try { const r = await api('/api/me'); return r.ok; } catch { return false; } }

$('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  $('loginError').classList.add('hidden');
  const password = $('passwordInput').value;
  const r = await api('/api/login', { method:'POST', body: JSON.stringify({ password }) });
  if (!r.ok) {
    const err = $('loginError');
    err.textContent = r.status === 401 ? 'Wrong password.' : 'Sign-in failed. Try again.';
    err.classList.remove('hidden');
    return;
  }
  show('app');
  buildSidebar();
  await loadStats();
  navigate('dashboard');
});

$('logoutBtn').addEventListener('click', async () => { await api('/api/logout', { method:'POST' }); location.reload(); });

$('publishBtn').addEventListener('click', async () => {
  if (!confirm('Publish your current database contents to the live site? This triggers a rebuild + deploy. Takes about 1 to 2 minutes.')) return;
  const btn = $('publishBtn');
  btn.textContent = 'Publishing…'; btn.disabled = true;
  const r = await api('/api/publish', { method:'POST' });
  btn.textContent = 'Publish to site'; btn.disabled = false;
  if (r.ok) { toast('Publish started — live in ~1-2 min.'); return; }
  const err = await r.json().catch(() => ({ error:'publish_failed' }));
  if (err.error === 'deploy_hook_not_configured') {
    alert('Self-serve publish needs a Cloudflare deploy hook URL.\\n\\nOpen Setting \u2192 Publish setup, paste your Cloudflare Workers Builds deploy hook URL, and click Save. Then try Publish again.\\n\\nYour DB edits are safely saved either way.');
    STATE.activeTab = 'setting/publish';
    renderActiveTab();
  } else {
    toast('Publish failed — try again, or ask Claude.', 'error');
  }
});

function buildSidebar() {
  const nav = $('navTree'); if (!nav) return;
  nav.innerHTML = '';
  for (const section of NAV_TREE) {
    if (!section.children) {
      const item = el('div', { class:'nav-item', 'data-tab': section.id });
      item.appendChild(el('span', { class:'nav-icon' }, section.icon || ''));
      item.appendChild(el('span', { class:'ml-2' }, section.label));
      item.addEventListener('click', () => navigate(section.id));
      nav.appendChild(item);
    } else {
      const group = el('details', { class:'nav-group', 'data-group': section.id });
      const summary = el('summary', {}, [
        el('span', { class:'nav-icon' }, section.icon || ''),
        el('span', {}, section.label),
        el('span', { class:'caret' }, '\u25B6'),
      ]);
      group.appendChild(summary);
      const children = el('div', { class:'nav-children' });
      for (const child of section.children) {
        const item = el('div', { class:'nav-item', 'data-tab': child.id });
        item.appendChild(el('span', {}, child.label));
        if (child.badge) item.appendChild(el('span', { class:'badge-new' }, child.badge));
        if (child.id.endsWith('/leads'))       item.appendChild(el('span', { class:'ml-2 text-[11px] text-stone-500', 'data-count':'leads' }));
        if (child.id.endsWith('/enquiries'))   item.appendChild(el('span', { class:'ml-2 text-[11px] text-stone-500', 'data-count':'inquiries' }));
        if (child.id.endsWith('/downloads'))   item.appendChild(el('span', { class:'ml-2 text-[11px] text-stone-500', 'data-count':'download_requests' }));
        if (child.id === 'products/products')  item.appendChild(el('span', { class:'ml-2 text-[11px] text-stone-500', 'data-count':'products' }));
        if (child.id === 'media')              item.appendChild(el('span', { class:'ml-2 text-[11px] text-stone-500', 'data-count':'media' }));
        item.addEventListener('click', () => navigate(child.id));
        children.appendChild(item);
      }
      group.appendChild(children);
      nav.appendChild(group);
    }
  }
}

function navigate(tabId) {
  STATE.tab = tabId;
  updateSidebarStyles();
  updateBreadcrumb();
  renderTab();
}

function updateSidebarStyles() {
  document.querySelectorAll('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.tab === STATE.tab));
  // Auto-open the group that contains the active tab, leave the rest closed.
  const parentId = STATE.tab.includes('/') ? STATE.tab.split('/')[0] : null;
  document.querySelectorAll('.nav-group').forEach(g => {
    if (g.dataset.group === parentId) g.setAttribute('open', 'open');
  });
}

function updateBreadcrumb() {
  const bc = $('breadcrumb'); if (!bc) return;
  const parts = STATE.tab.split('/');
  let found = null, parent = null;
  for (const s of NAV_TREE) {
    if (s.id === parts[0]) { parent = s; break; }
  }
  if (parent && parent.children && parts[1]) {
    found = parent.children.find(c => c.id === STATE.tab);
    bc.innerHTML = '<span class="text-stone-500">' + esc(parent.label) + '</span><span class="text-stone-300 mx-2">\u203A</span><span class="font-semibold">' + esc(found ? found.label : parts[1]) + '</span>';
  } else if (parent) {
    bc.innerHTML = '<span class="font-semibold">' + esc(parent.label) + '</span>';
  } else {
    bc.innerHTML = '<span class="font-semibold">' + esc(parts[parts.length - 1]) + '</span>';
  }
}

function show(which) {
  $('login').classList.toggle('hidden', which !== 'login');
  $('app').classList.toggle('hidden', which !== 'app');
}

async function loadStats() {
  try {
    const r = await api('/api/stats'); if (!r.ok) return;
    const data = await r.json();
    STATE.stats = data;
    (data.tables || []).forEach(t => {
      const n = document.querySelector('[data-count="' + t.tbl + '"]');
      if (n) n.textContent = '(' + (t.new_count || 0) + ')';
    });
    const p = document.querySelector('[data-count="products"]'); if (p) p.textContent = '(' + (data.products || 0) + ')';
    const m = document.querySelector('[data-count="media"]');    if (m) m.textContent = '(' + (data.media || 0) + ')';
  } catch {}
}

async function renderTab() {
  const main = $('main');
  main.innerHTML = '';
  const t = STATE.tab;

  // Alias the lead tables through STATE.tab so legacy renderLeadsTab keeps working.
  const leadMap = { 'inquiries/leads':'leads', 'inquiries/enquiries':'inquiries', 'inquiries/downloads':'download-requests' };
  if (leadMap[t]) { STATE.leadTable = leadMap[t]; return renderLeadsTab(main); }

  if (t === 'dashboard')              return renderDashboard(main);
  if (t === 'media')                  return renderMediaTab(main);
  if (t === 'products/products')      return renderProductsTab(main);
  if (t.startsWith('pages/'))         return renderPageEditor(main, t.slice('pages/'.length));
  if (t === 'setting/site')           return renderSiteContent(main);
  if (t === 'setting/seo')            return renderGlobalSeoPlaceholder(main);
  if (t === 'setting/publish')        return renderPublishSetup(main);

  // Attribute managers — one page per attribute kind, matching the
  // Colour Family / Finish / Sheet Size / Backing / Features rows shown
  // on every product page.
  const attrMap = {
    'attributes/colour':    { kind:'colour_family', title:'Colour Family', intro:'Shown as "Colour Family" on every product page. Also used for the /products filter chips.' },
    'attributes/finish':    { kind:'finish',        title:'Finish',        intro:'Shown as "Finish" on every product page (natural, honed, polished, etc.).' },
    'attributes/size':      { kind:'size',          title:'Sheet Size',    intro:'Shown as "Sheet Size" on every product page. Products pick one or more from this list.' },
    'attributes/backing':   { kind:'backing',       title:'Backing',       intro:'Shown as "Backing" on every product page (polyester, fibreglass, etc.).' },
    'attributes/feature':   { kind:'feature',       title:'Features',      intro:'Feature chips rendered on the product card and the gallery filter rail (flexible, lightweight, UV stable, etc.).' },
    // Categories live under the Products group in the nav, but they are stored as
    // another kind on the same product_attributes table.
    'products/categories':  { kind:'category',      title:'Categories',    intro:'The top chips on /products (currently "Natural Stone" and "Poly Stone"). Each category becomes a URL path: /products/{slug}. Add a new category here and it becomes selectable on every product.' },
  };
  if (attrMap[t]) return renderAttributeManager(main, attrMap[t]);

  const downloadMap = {
    'downloads/catalogue':     { group: 'catalogue',     title: 'Catalogue files',     publicPath: '/catalogue',     intro: 'The PDFs shown on panelart.in/catalogue. Edit label, description, size, link to the file and reorder. Upload new PDFs by sending the file to Claude or dropping it in public/downloads/ in the repo, then paste the served path here (e.g. /downloads/my-file.pdf).' },
    'downloads/certification': { group: 'certification', title: 'Certification files', publicPath: '/certification', intro: 'The PDFs shown on panelart.in/certification. Same flow as above \u2014 drop a file in public/certifications/ and paste /certifications/my-file.pdf below.' },
  };
  if (downloadMap[t]) return renderDownloadsManager(main, downloadMap[t]);

  if (t === 'projects/list') return renderProjectsManager(main);
  if (t === 'blog/posts')    return renderBlogManager(main);

  // Everything else → coming-next placeholder with a clear "tell Claude" nudge.
  return renderComingSoon(main, t);
}

// ═════════════════════════════════════════════════
// DASHBOARD
// ═════════════════════════════════════════════════
function renderDashboard(main) {
  main.innerHTML = '';
  const s = STATE.stats || { tables: [], products: 0, media: 0 };
  const byName = (name) => (s.tables || []).find(t => t.tbl === name) || { new_count: 0, active: 0 };
  const hero = el('div', { class:'mb-8' }, [
    el('h2', { class:'font-display text-[26px]' }, 'Welcome back.'),
    el('p', { class:'text-stone-500 text-[14px] mt-1' }, 'Everything the public site shows is editable from the sections on the left.'),
  ]);
  const grid = el('div', { class:'grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8' });
  const stat = (label, value, hint, go) => {
    const card = el('button', { class:'card p-5 text-left hover:border-stone-900 transition' });
    card.appendChild(el('p', { class:'text-[11px] font-semibold uppercase tracking-[0.08em]', style:'color:var(--stone-500)' }, label));
    card.appendChild(el('p', { class:'font-display text-[32px] mt-2' }, String(value)));
    card.appendChild(el('p', { class:'text-[12px] text-stone-500 mt-1' }, hint));
    if (go) card.addEventListener('click', () => navigate(go));
    return card;
  };
  grid.appendChild(stat('New leads',     byName('leads').new_count,              'Awaiting first response',            'inquiries/leads'));
  grid.appendChild(stat('New enquiries', byName('inquiries').new_count,          'Contact / product enquiries',        'inquiries/enquiries'));
  grid.appendChild(stat('Downloads',     byName('download_requests').new_count,  'Catalogue downloads this week',      'inquiries/downloads'));
  grid.appendChild(stat('Products live', s.products || 0,                        'In the public catalogue',            'products/products'));
  main.appendChild(hero); main.appendChild(grid);

  const row = el('div', { class:'grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8' });
  const shortcut = (label, hint, go, kicker) => {
    const c = el('button', { class:'card p-5 text-left hover:border-stone-900 transition flex flex-col' });
    if (kicker) c.appendChild(el('p', { class:'text-[10px] font-semibold uppercase tracking-[0.18em]', style:'color:var(--ember)' }, kicker));
    c.appendChild(el('h3', { class:'font-display text-[18px] mt-1' }, label));
    c.appendChild(el('p', { class:'text-[12px] text-stone-500 mt-2 flex-1' }, hint));
    c.appendChild(el('span', { class:'mt-3 text-[12px] font-semibold', style:'color:var(--ember)' }, 'Open \u2192'));
    c.addEventListener('click', () => navigate(go));
    return c;
  };
  row.appendChild(shortcut('Edit the homepage',        'Hero copy, taglines, CTAs',                  'pages/home',          'Pages'));
  row.appendChild(shortcut('Upload or manage images',  (s.media || 0) + ' images in the library',     'media',               'Media'));
  row.appendChild(shortcut('Add a new product',        'With AI-drafted SEO fields',                  'products/products',   'Products'));
  main.appendChild(row);

  main.appendChild(el('div', { class:'card p-5' }, [
    el('p', { class:'text-[11px] font-semibold uppercase tracking-[0.08em]', style:'color:var(--stone-500)' }, 'Shipping updates'),
    el('p', { class:'text-[14px] mt-2' }, 'Every change you save stays in the database immediately. To push it to the public panelart.in, click Publish to site at the top right.'),
  ]));
}

// ═════════════════════════════════════════════════
// PAGES
// ═════════════════════════════════════════════════
const PAGE_FIELD_PRESETS = {
  home: [
    { group:'HERO (first thing visitors see)' },
    { k:'hero_eyebrow',       label:'Eyebrow (small kicker above the hero heading)',  type:'text' },
    { k:'hero_heading',       label:'Hero heading (biggest text on the page)',         type:'text' },
    { k:'hero_tagline',       label:'Hero tagline (small line under heading)',         type:'text' },
    { k:'hero_subheading',    label:'Hero sub-heading (longer paragraph)',             type:'textarea', rows:4 },
    { k:'hero_image',         label:'Hero background image',                           type:'image' },
    { k:'hero_image_alt',     label:'Hero image alt text (for SEO & accessibility)',   type:'text' },
    { k:'cta_primary_label',  label:'Primary button text',                             type:'text' },
    { k:'cta_primary_href',   label:'Primary button link',                             type:'text' },
    { k:'cta_secondary_label',label:'Secondary button text',                           type:'text' },
    { k:'cta_secondary_href', label:'Secondary button link',                           type:'text' },

    { group:'INTRO section (About Stoneart)' },
    { k:'intro_eyebrow',          label:'Eyebrow',                                     type:'text' },
    { k:'intro_heading_line_1',   label:'Heading line 1',                              type:'text' },
    { k:'intro_heading_line_2',   label:'Heading line 2',                              type:'text' },
    { k:'intro_body',             label:'Body paragraph',                              type:'textarea', rows:4 },
    { k:'intro_image',            label:'Image',                                       type:'image' },
    { k:'intro_image_alt',        label:'Image alt text',                              type:'text' },
    { k:'intro_link_label',       label:'Link text',                                   type:'text' },
    { k:'intro_link_href',        label:'Link URL',                                    type:'text' },

    { group:'TWO MATERIAL WORLDS' },
    { k:'worlds_eyebrow',         label:'Eyebrow',                                     type:'text' },
    { k:'worlds_heading',         label:'Section heading',                             type:'text' },
    { k:'world_1_title',          label:'Card 1 title',                                type:'text' },
    { k:'world_1_description',    label:'Card 1 description',                          type:'textarea', rows:3 },
    { k:'world_1_image',          label:'Card 1 image',                                type:'image' },
    { k:'world_1_href',           label:'Card 1 link',                                 type:'text' },
    { k:'world_2_title',          label:'Card 2 title',                                type:'text' },
    { k:'world_2_description',    label:'Card 2 description',                          type:'textarea', rows:3 },
    { k:'world_2_image',          label:'Card 2 image',                                type:'image' },
    { k:'world_2_href',           label:'Card 2 link',                                 type:'text' },

    { group:'WHY STONEART (6 feature cards)' },
    { k:'why_eyebrow',            label:'Eyebrow',                                     type:'text' },
    { k:'why_heading',            label:'Section heading',                             type:'text' },
    { k:'why_features',           label:'Feature cards (JSON array of { title, description })', type:'textarea', rows:12, json:true },

    { group:'WHERE IT WORKS (applications)' },
    { k:'applications_eyebrow',   label:'Eyebrow',                                     type:'text' },
    { k:'applications_heading',   label:'Section heading',                             type:'text' },
    { k:'applications_description', label:'Short description under heading',           type:'textarea', rows:2 },

    { group:'MANUFACTURING section' },
    { k:'manufacturing_eyebrow',   label:'Eyebrow',                                    type:'text' },
    { k:'manufacturing_heading',   label:'Section heading',                            type:'text' },
    { k:'manufacturing_body',      label:'Body paragraph',                             type:'textarea', rows:4 },
    { k:'manufacturing_cta_label', label:'Button text',                                type:'text' },
    { k:'manufacturing_cta_href',  label:'Button link',                                type:'text' },

    { group:'FINAL CTA (bottom of page)' },
    { k:'final_cta_heading',          label:'Heading',                                 type:'text' },
    { k:'final_cta_body',             label:'Body',                                    type:'textarea', rows:2 },
    { k:'final_cta_primary_label',    label:'Primary button text',                     type:'text' },
    { k:'final_cta_primary_href',     label:'Primary button link',                     type:'text' },
    { k:'final_cta_secondary_label',  label:'Secondary button text (phone)',           type:'text' },
  ],
  about: [
    { group:'HERO BANNER' },
    { k:'hero_image',       label:'Hero banner image',                               type:'image' },
    { k:'hero_image_alt',   label:'Hero image alt text',                             type:'text' },
    { k:'hero_eyebrow',     label:'Eyebrow',                                         type:'text' },
    { k:'hero_heading',     label:'Hero heading (H1)',                               type:'text' },
    { k:'hero_subheading',  label:'Hero sub-heading',                                type:'textarea', rows:3 },
    { group:'MATERIAL PHILOSOPHY section' },
    { k:'intro_image',      label:'Section image',                                   type:'image' },
    { k:'intro_eyebrow',    label:'Eyebrow',                                         type:'text' },
    { k:'intro_heading',    label:'Section heading',                                 type:'text' },
    { k:'intro_body',       label:'Section body',                                    type:'textarea', rows:8 },
    { group:'EXPLORE FURTHER section (3 link cards)' },
    { k:'explore_eyebrow',  label:'Eyebrow',                                         type:'text' },
    { k:'explore_heading',  label:'Section heading',                                 type:'text' },
    { k:'explore_card_1_title',       label:'Card 1 title',                          type:'text' },
    { k:'explore_card_1_description', label:'Card 1 description',                    type:'text' },
    { k:'explore_card_1_href',        label:'Card 1 link',                           type:'text' },
    { k:'explore_card_2_title',       label:'Card 2 title',                          type:'text' },
    { k:'explore_card_2_description', label:'Card 2 description',                    type:'text' },
    { k:'explore_card_2_href',        label:'Card 2 link',                           type:'text' },
    { k:'explore_card_3_title',       label:'Card 3 title',                          type:'text' },
    { k:'explore_card_3_description', label:'Card 3 description',                    type:'text' },
    { k:'explore_card_3_href',        label:'Card 3 link',                           type:'text' },
    { group:'FINAL CTA' },
    { k:'cta_eyebrow',      label:'CTA eyebrow',                                     type:'text' },
    { k:'cta_heading',      label:'CTA heading',                                     type:'text' },
    { k:'cta_body',         label:'CTA body',                                        type:'textarea', rows:2 },
    { k:'cta_label',        label:'CTA button text',                                 type:'text' },
    { k:'cta_href',         label:'CTA button link',                                 type:'text' },
  ],
  contact: [
    { group:'HERO BANNER' },
    { k:'hero_image',       label:'Hero banner image',                                                type:'image' },
    { k:'hero_image_alt',   label:'Hero image alt text',                                              type:'text' },
    { k:'hero_eyebrow',     label:'Eyebrow (small kicker above heading)',                             type:'text' },
    { k:'hero_heading',     label:'Hero heading (H1)',                                                type:'text' },
    { k:'hero_subheading',  label:'Hero sub-heading',                                                 type:'textarea', rows:3 },

    { group:'LEFT COLUMN \u2014 Company block' },
    { k:'intro_heading',    label:'Company heading (shows above the address)',                        type:'text' },
    { k:'intro_body',       label:'Short company description',                                        type:'textarea', rows:3 },
    { k:'address_lines',    label:'Address lines (one per line)',                                     type:'textarea', rows:4 },
    { k:'phones',           label:'Phone numbers (one per line)',                                     type:'textarea', rows:2 },
    { k:'email',            label:'Public email address',                                             type:'text' },
    { k:'hours',            label:'Opening hours (shown as one line)',                                type:'text' },
    { k:'map_embed_src',    label:'Google Maps embed URL (iframe src)',                               type:'text' },

    { group:'RIGHT COLUMN \u2014 Enquiry form heading' },
    { k:'form_heading',     label:'Form heading (above the form)',                                    type:'text' },
    { k:'form_body',        label:'Form sub-text',                                                    type:'textarea', rows:2 },
  ],
  exporter: [
    { group:'HERO BANNER' },
    { k:'hero_image',       label:'Hero banner image',                                              type:'image' },
    { k:'hero_image_alt',   label:'Hero image alt text',                                            type:'text' },
    { k:'hero_eyebrow',     label:'Eyebrow',                                                        type:'text' },
    { k:'hero_heading',     label:'Hero heading (H1)',                                              type:'text' },
    { k:'hero_subheading',  label:'Hero sub-heading',                                               type:'textarea', rows:3 },
    { group:'INTRO \u2014 Why buy from Stoneart' },
    { k:'intro_eyebrow',    label:'Eyebrow',                                                        type:'text' },
    { k:'intro_heading',    label:'Intro heading',                                                  type:'text' },
    { k:'intro_body',       label:'Intro body (paragraphs \u2014 separate with blank lines)',       type:'textarea', rows:10 },
    { group:'FINAL CTA' },
    { k:'cta_eyebrow',      label:'CTA eyebrow',                                                    type:'text' },
    { k:'cta_heading',      label:'CTA heading',                                                    type:'text' },
    { k:'cta_body',         label:'CTA body',                                                       type:'textarea', rows:2 },
  ],
  manufacturer: [
    { group:'HERO BANNER' },
    { k:'hero_image',       label:'Hero banner image',                                              type:'image' },
    { k:'hero_image_alt',   label:'Hero image alt text',                                            type:'text' },
    { k:'hero_eyebrow',     label:'Eyebrow',                                                        type:'text' },
    { k:'hero_heading',     label:'Hero heading (H1)',                                              type:'text' },
    { k:'hero_subheading',  label:'Hero sub-heading',                                               type:'textarea', rows:3 },
    { group:'INTRO \u2014 The factory' },
    { k:'intro_eyebrow',    label:'Eyebrow',                                                        type:'text' },
    { k:'intro_heading',    label:'Intro heading',                                                  type:'text' },
    { k:'intro_body',       label:'Intro body',                                                     type:'textarea', rows:10 },
    { k:'intro_image',      label:'Intro image',                                                    type:'image' },
    { group:'FINAL CTA' },
    { k:'cta_eyebrow',      label:'CTA eyebrow',                                                    type:'text' },
    { k:'cta_heading',      label:'CTA heading',                                                    type:'text' },
    { k:'cta_body',         label:'CTA body',                                                       type:'textarea', rows:2 },
  ],
  price: [
    { group:'HERO BANNER' },
    { k:'hero_image',       label:'Hero banner image',                                              type:'image' },
    { k:'hero_image_alt',   label:'Hero image alt text',                                            type:'text' },
    { k:'hero_eyebrow',     label:'Eyebrow',                                                        type:'text' },
    { k:'hero_heading',     label:'Hero heading (H1)',                                              type:'text' },
    { k:'hero_subheading',  label:'Hero sub-heading',                                               type:'textarea', rows:3 },
    { group:'INTRO \u2014 The honest version' },
    { k:'intro_eyebrow',    label:'Eyebrow',                                                        type:'text' },
    { k:'intro_heading',    label:'Intro heading',                                                  type:'text' },
    { k:'intro_body',       label:'Intro body',                                                     type:'textarea', rows:8 },
    { group:'FINAL CTA' },
    { k:'cta_eyebrow',      label:'CTA eyebrow',                                                    type:'text' },
    { k:'cta_heading',      label:'CTA heading',                                                    type:'text' },
    { k:'cta_body',         label:'CTA body',                                                       type:'textarea', rows:2 },
  ],

  // About Us group \u2014 overview page
  'about-the-product': [
    { group:'HERO BANNER' },
    { k:'hero_image',       label:'Hero banner image',                                              type:'image' },
    { k:'hero_image_alt',   label:'Hero image alt text',                                            type:'text' },
    { k:'hero_eyebrow',     label:'Eyebrow',                                                        type:'text' },
    { k:'hero_heading',     label:'Hero heading (H1)',                                              type:'text' },
    { k:'hero_subheading',  label:'Hero sub-heading',                                               type:'textarea', rows:3 },
    { group:'INTRO \u2014 What is Stoneart?' },
    { k:'intro_eyebrow',    label:'Eyebrow',                                                        type:'text' },
    { k:'intro_heading',    label:'Intro heading',                                                  type:'text' },
    { k:'intro_body',       label:'Intro body (two paragraphs \u2014 separate with blank line)',    type:'textarea', rows:8 },
    { k:'intro_image',      label:'Intro image',                                                    type:'image' },
    { group:'MATERIAL ANATOMY (the dark three-card "How a sheet is built" section)' },
    { k:'anatomy_eyebrow',  label:'Section eyebrow',                                                type:'text' },
    { k:'anatomy_heading',  label:'Section heading',                                                type:'text' },
    { k:'anatomy_1_title',  label:'Card 1 \u2014 Title',                                            type:'text' },
    { k:'anatomy_1_desc',   label:'Card 1 \u2014 Description',                                      type:'textarea', rows:3 },
    { k:'anatomy_2_title',  label:'Card 2 \u2014 Title',                                            type:'text' },
    { k:'anatomy_2_desc',   label:'Card 2 \u2014 Description',                                      type:'textarea', rows:3 },
    { k:'anatomy_3_title',  label:'Card 3 \u2014 Title',                                            type:'text' },
    { k:'anatomy_3_desc',   label:'Card 3 \u2014 Description',                                      type:'textarea', rows:3 },
    { k:'anatomy_note',     label:'Small note below cards',                                         type:'textarea', rows:2 },
    { group:'SURFACE CHARACTER (left tile, below anatomy)' },
    { k:'sc_image',         label:'Image',                                                          type:'image' },
    { k:'sc_image_alt',     label:'Image alt text',                                                 type:'text' },
    { k:'sc_title',         label:'Title',                                                          type:'text' },
    { k:'sc_description',   label:'Description',                                                    type:'textarea', rows:3 },
    { group:'FLEXIBILITY (right tile, below anatomy)' },
    { k:'fl_image',         label:'Image',                                                          type:'image' },
    { k:'fl_image_alt',     label:'Image alt text',                                                 type:'text' },
    { k:'fl_title',         label:'Title',                                                          type:'text' },
    { k:'fl_description',   label:'Description',                                                    type:'textarea', rows:3 },
    { group:'FINAL CTA' },
    { k:'cta_eyebrow',      label:'CTA eyebrow',                                                    type:'text' },
    { k:'cta_heading',      label:'CTA heading',                                                    type:'text' },
    { k:'cta_label',        label:'CTA button text',                                                type:'text' },
    { k:'cta_href',         label:'CTA button link',                                                type:'text' },
  ],
  'about-why-stoneart': [
    { group:'HERO BANNER' },
    { k:'hero_image',       label:'Hero banner image',                                              type:'image' },
    { k:'hero_image_alt',   label:'Hero image alt text',                                            type:'text' },
    { k:'hero_eyebrow',     label:'Eyebrow',                                                        type:'text' },
    { k:'hero_heading',     label:'Hero heading (H1)',                                              type:'text' },
    { k:'hero_subheading',  label:'Hero sub-heading',                                               type:'textarea', rows:3 },
    { group:'BENEFIT CARD 1' },
    { k:'ben_1_image',      label:'Image',                                                          type:'image' },
    { k:'ben_1_image_alt',  label:'Image alt text',                                                 type:'text' },
    { k:'ben_1_title',      label:'Title',                                                          type:'text' },
    { k:'ben_1_description', label:'Description',                                                   type:'textarea', rows:3 },
    { group:'BENEFIT CARD 2' },
    { k:'ben_2_image',      label:'Image',                                                          type:'image' },
    { k:'ben_2_image_alt',  label:'Image alt text',                                                 type:'text' },
    { k:'ben_2_title',      label:'Title',                                                          type:'text' },
    { k:'ben_2_description', label:'Description',                                                   type:'textarea', rows:3 },
    { group:'BENEFIT CARD 3' },
    { k:'ben_3_image',      label:'Image',                                                          type:'image' },
    { k:'ben_3_image_alt',  label:'Image alt text',                                                 type:'text' },
    { k:'ben_3_title',      label:'Title',                                                          type:'text' },
    { k:'ben_3_description', label:'Description',                                                   type:'textarea', rows:3 },
    { group:'BENEFIT CARD 4' },
    { k:'ben_4_image',      label:'Image',                                                          type:'image' },
    { k:'ben_4_image_alt',  label:'Image alt text',                                                 type:'text' },
    { k:'ben_4_title',      label:'Title',                                                          type:'text' },
    { k:'ben_4_description', label:'Description',                                                   type:'textarea', rows:3 },
    { group:'BENEFIT CARD 5' },
    { k:'ben_5_image',      label:'Image',                                                          type:'image' },
    { k:'ben_5_image_alt',  label:'Image alt text',                                                 type:'text' },
    { k:'ben_5_title',      label:'Title',                                                          type:'text' },
    { k:'ben_5_description', label:'Description',                                                   type:'textarea', rows:3 },
    { group:'BENEFIT CARD 6' },
    { k:'ben_6_image',      label:'Image',                                                          type:'image' },
    { k:'ben_6_image_alt',  label:'Image alt text',                                                 type:'text' },
    { k:'ben_6_title',      label:'Title',                                                          type:'text' },
    { k:'ben_6_description', label:'Description',                                                   type:'textarea', rows:3 },
    { group:'FINAL CTA' },
    { k:'cta_eyebrow',      label:'CTA eyebrow',                                                    type:'text' },
    { k:'cta_heading',      label:'CTA heading',                                                    type:'text' },
    { k:'cta_1_label',      label:'Primary button \u2014 Label',                                    type:'text' },
    { k:'cta_1_href',       label:'Primary button \u2014 Link',                                     type:'text' },
    { k:'cta_2_label',      label:'Secondary button \u2014 Label',                                  type:'text' },
    { k:'cta_2_href',       label:'Secondary button \u2014 Link',                                   type:'text' },
  ],
  'about-technical-data': [
    { group:'HERO BANNER' },
    { k:'hero_image',       label:'Hero banner image',                                              type:'image' },
    { k:'hero_image_alt',   label:'Hero image alt text',                                            type:'text' },
    { k:'hero_eyebrow',     label:'Eyebrow',                                                        type:'text' },
    { k:'hero_heading',     label:'Hero heading (H1)',                                              type:'text' },
    { k:'hero_subheading',  label:'Hero sub-heading',                                               type:'textarea', rows:3 },
    { group:'OVERVIEW section (intro)' },
    { k:'overview_heading', label:'Overview heading',                                               type:'text' },
    { k:'overview_body',    label:'Overview body',                                                  type:'textarea', rows:3 },
    { group:'OVERVIEW TABLE (6 rows of specs)' },
    { k:'ov_1_label',       label:'Row 1 \u2014 Label',                                             type:'text' },
    { k:'ov_1_value',       label:'Row 1 \u2014 Value',                                             type:'text' },
    { k:'ov_2_label',       label:'Row 2 \u2014 Label',                                             type:'text' },
    { k:'ov_2_value',       label:'Row 2 \u2014 Value',                                             type:'text' },
    { k:'ov_3_label',       label:'Row 3 \u2014 Label',                                             type:'text' },
    { k:'ov_3_value',       label:'Row 3 \u2014 Value',                                             type:'text' },
    { k:'ov_4_label',       label:'Row 4 \u2014 Label',                                             type:'text' },
    { k:'ov_4_value',       label:'Row 4 \u2014 Value',                                             type:'text' },
    { k:'ov_5_label',       label:'Row 5 \u2014 Label',                                             type:'text' },
    { k:'ov_5_value',       label:'Row 5 \u2014 Value',                                             type:'text' },
    { k:'ov_6_label',       label:'Row 6 \u2014 Label',                                             type:'text' },
    { k:'ov_6_value',       label:'Row 6 \u2014 Value',                                             type:'text' },
    { group:'SHEET SIZES section (two tiles)' },
    { k:'sizes_heading',    label:'Sheet Sizes heading',                                            type:'text' },
    { k:'sizes_ns_title',   label:'Natural Stone tile \u2014 Title',                                type:'text' },
    { k:'sizes_ns_lines',   label:'Natural Stone tile \u2014 Sizes (one per line)',                 type:'textarea', rows:3 },
    { k:'sizes_ps_title',   label:'Poly Stone tile \u2014 Title',                                   type:'text' },
    { k:'sizes_ps_lines',   label:'Poly Stone tile \u2014 Sizes (one per line)',                    type:'textarea', rows:3 },
    { group:'DOWNLOADS section (three rows)' },
    { k:'downloads_heading',label:'Downloads heading',                                              type:'text' },
    { k:'downloads_body',   label:'Downloads body',                                                 type:'textarea', rows:2 },
    { k:'dl_1_label',       label:'Row 1 \u2014 Label',                                             type:'text' },
    { k:'dl_1_href',        label:'Row 1 \u2014 File path (leave blank to show "Coming Soon")',    type:'text' },
    { k:'dl_2_label',       label:'Row 2 \u2014 Label',                                             type:'text' },
    { k:'dl_2_href',        label:'Row 2 \u2014 File path (leave blank to show "Coming Soon")',    type:'text' },
    { k:'dl_3_label',       label:'Row 3 \u2014 Label',                                             type:'text' },
    { k:'dl_3_href',        label:'Row 3 \u2014 File path (leave blank to show "Coming Soon")',    type:'text' },
  ],

  catalogue: [
    { group:'HERO BANNER' },
    { k:'hero_image',       label:'Hero banner image',                                              type:'image' },
    { k:'hero_image_alt',   label:'Hero image alt text',                                            type:'text' },
    { k:'hero_eyebrow',     label:'Eyebrow',                                                        type:'text' },
    { k:'hero_heading',     label:'Hero heading (H1)',                                              type:'text' },
    { k:'hero_subheading',  label:'Hero sub-heading',                                               type:'textarea', rows:3 },
    { group:'WHAT\u2019S INSIDE section' },
    { k:'intro_heading',    label:'Section heading',                                                type:'text' },
    { k:'intro_body',       label:'Body paragraph (supports <strong> tags)',                        type:'textarea', rows:5 },
    { group:'FINAL CTA' },
    { k:'cta_eyebrow',      label:'CTA eyebrow',                                                    type:'text' },
    { k:'cta_heading',      label:'CTA heading',                                                    type:'text' },
    { k:'cta_body',         label:'CTA body',                                                       type:'textarea', rows:2 },
  ],

  projects: [
    { group:'HERO BANNER' },
    { k:'hero_image',       label:'Hero banner image',                                              type:'image' },
    { k:'hero_image_alt',   label:'Hero image alt text',                                            type:'text' },
    { k:'hero_eyebrow',     label:'Eyebrow',                                                        type:'text' },
    { k:'hero_heading',     label:'Hero heading (H1)',                                              type:'text' },
    { k:'hero_subheading',  label:'Hero sub-heading',                                               type:'textarea', rows:3 },
  ],

  blog: [
    { group:'HERO BANNER' },
    { k:'hero_image',       label:'Hero banner image',                                              type:'image' },
    { k:'hero_image_alt',   label:'Hero image alt text',                                            type:'text' },
    { k:'hero_eyebrow',     label:'Eyebrow',                                                        type:'text' },
    { k:'hero_heading',     label:'Hero heading (H1)',                                              type:'text' },
    { k:'hero_subheading',  label:'Hero sub-heading',                                               type:'textarea', rows:3 },
    { group:'FINAL CTA' },
    { k:'cta_eyebrow',      label:'CTA eyebrow',                                                    type:'text' },
    { k:'cta_heading',      label:'CTA heading',                                                    type:'text' },
    { k:'cta_body',         label:'CTA body',                                                       type:'textarea', rows:2 },
  ],

  // /backing \u2014 hero + "Why backing matters" intro + three type cards + CTA
  backing: [
    { group:'HERO BANNER' },
    { k:'hero_image',       label:'Hero banner image',                                              type:'image' },
    { k:'hero_image_alt',   label:'Hero image alt text',                                            type:'text' },
    { k:'hero_eyebrow',     label:'Eyebrow',                                                        type:'text' },
    { k:'hero_heading',     label:'Hero heading (H1)',                                              type:'text' },
    { k:'hero_subheading',  label:'Hero sub-heading',                                               type:'textarea', rows:3 },
    { group:'INTRO \u2014 Why backing matters' },
    { k:'intro_heading',    label:'Section heading',                                                type:'text' },
    { k:'intro_body',       label:'Body paragraph',                                                 type:'textarea', rows:5 },
    { group:'TYPES OF BACKING \u2014 Section heading' },
    { k:'types_heading',    label:'Section heading',                                                type:'text' },
    { group:'TYPE CARD 1' },
    { k:'type_1_title',     label:'Title',                                                          type:'text' },
    { k:'type_1_description', label:'Description',                                                  type:'textarea', rows:3 },
    { group:'TYPE CARD 2' },
    { k:'type_2_title',     label:'Title',                                                          type:'text' },
    { k:'type_2_description', label:'Description',                                                  type:'textarea', rows:3 },
    { group:'TYPE CARD 3' },
    { k:'type_3_title',     label:'Title',                                                          type:'text' },
    { k:'type_3_description', label:'Description',                                                  type:'textarea', rows:3 },
    { group:'FINAL CTA' },
    { k:'cta_eyebrow',      label:'CTA eyebrow',                                                    type:'text' },
    { k:'cta_heading',      label:'CTA heading',                                                    type:'text' },
    { k:'cta_body',         label:'CTA body',                                                       type:'textarea', rows:2 },
    { k:'cta_label',        label:'Button text',                                                    type:'text' },
    { k:'cta_href',         label:'Button link',                                                    type:'text' },
  ],

  // /packing \u2014 hero + two photos + four spec rows + closing tagline + CTA
  packing: [
    { group:'HERO BANNER' },
    { k:'hero_image',       label:'Hero banner image',                                              type:'image' },
    { k:'hero_image_alt',   label:'Hero image alt text',                                            type:'text' },
    { k:'hero_eyebrow',     label:'Eyebrow',                                                        type:'text' },
    { k:'hero_heading',     label:'Hero heading (H1)',                                              type:'text' },
    { k:'hero_subheading',  label:'Hero sub-heading',                                               type:'textarea', rows:3 },
    { group:'PACKING PHOTOS (two images side by side, under the hero)' },
    { k:'photo_1_image',    label:'Photo 1 \u2014 Image',                                           type:'image' },
    { k:'photo_1_image_alt',label:'Photo 1 \u2014 Alt text',                                        type:'text' },
    { k:'photo_2_image',    label:'Photo 2 \u2014 Image',                                           type:'image' },
    { k:'photo_2_image_alt',label:'Photo 2 \u2014 Alt text',                                        type:'text' },
    { group:'SPEC ROW 1 \u2014 Sheet Sizes' },
    { k:'spec_1_title',     label:'Row title',                                                      type:'text' },
    { k:'spec_1_rows',      label:'Rows (one bullet per line)',                                     type:'textarea', rows:4 },
    { group:'SPEC ROW 2 \u2014 Crating' },
    { k:'spec_2_title',     label:'Row title',                                                      type:'text' },
    { k:'spec_2_rows',      label:'Rows (one bullet per line)',                                     type:'textarea', rows:4 },
    { group:'SPEC ROW 3 \u2014 Weight' },
    { k:'spec_3_title',     label:'Row title',                                                      type:'text' },
    { k:'spec_3_rows',      label:'Rows (one bullet per line)',                                     type:'textarea', rows:4 },
    { group:'SPEC ROW 4 \u2014 Shipping' },
    { k:'spec_4_title',     label:'Row title',                                                      type:'text' },
    { k:'spec_4_rows',      label:'Rows (one bullet per line)',                                     type:'textarea', rows:4 },
    { group:'CLOSING TAGLINE (italic copper line above the CTA)' },
    { k:'tagline',          label:'Tagline',                                                        type:'textarea', rows:2 },
    { group:'FINAL CTA' },
    { k:'cta_eyebrow',      label:'CTA eyebrow',                                                    type:'text' },
    { k:'cta_heading',      label:'CTA heading',                                                    type:'text' },
    { k:'cta_label',        label:'Button text',                                                    type:'text' },
    { k:'cta_href',         label:'Button link',                                                    type:'text' },
  ],

  // /installation \u2014 hero + intro note + seven steps + resource chips + CTA
  installation: [
    { group:'HERO BANNER' },
    { k:'hero_image',       label:'Hero banner image',                                              type:'image' },
    { k:'hero_image_alt',   label:'Hero image alt text',                                            type:'text' },
    { k:'hero_eyebrow',     label:'Eyebrow',                                                        type:'text' },
    { k:'hero_heading',     label:'Hero heading (H1)',                                              type:'text' },
    { k:'hero_subheading',  label:'Hero sub-heading',                                               type:'textarea', rows:3 },
    { group:'INTRO NOTE (small paragraph just under the hero)' },
    { k:'intro_note',       label:'Intro note',                                                     type:'textarea', rows:3 },
    { group:'STEP 01' },
    { k:'step_1_title',     label:'Title',                                                          type:'text' },
    { k:'step_1_description', label:'Description',                                                  type:'textarea', rows:3 },
    { group:'STEP 02' },
    { k:'step_2_title',     label:'Title',                                                          type:'text' },
    { k:'step_2_description', label:'Description',                                                  type:'textarea', rows:3 },
    { group:'STEP 03' },
    { k:'step_3_title',     label:'Title',                                                          type:'text' },
    { k:'step_3_description', label:'Description',                                                  type:'textarea', rows:3 },
    { group:'STEP 04' },
    { k:'step_4_title',     label:'Title',                                                          type:'text' },
    { k:'step_4_description', label:'Description',                                                  type:'textarea', rows:3 },
    { group:'STEP 05' },
    { k:'step_5_title',     label:'Title',                                                          type:'text' },
    { k:'step_5_description', label:'Description',                                                  type:'textarea', rows:3 },
    { group:'STEP 06' },
    { k:'step_6_title',     label:'Title',                                                          type:'text' },
    { k:'step_6_description', label:'Description',                                                  type:'textarea', rows:3 },
    { group:'STEP 07' },
    { k:'step_7_title',     label:'Title',                                                          type:'text' },
    { k:'step_7_description', label:'Description',                                                  type:'textarea', rows:3 },
    { group:'RESOURCE CHIPS (two label + file rows; leave file blank for "Coming Soon")' },
    { k:'res_1_label',      label:'Chip 1 \u2014 Label',                                            type:'text' },
    { k:'res_1_href',       label:'Chip 1 \u2014 File path (blank = Coming Soon)',                  type:'text' },
    { k:'res_2_label',      label:'Chip 2 \u2014 Label',                                            type:'text' },
    { k:'res_2_href',       label:'Chip 2 \u2014 File path (blank = Coming Soon)',                  type:'text' },
    { group:'FINAL CTA' },
    { k:'cta_eyebrow',      label:'CTA eyebrow',                                                    type:'text' },
    { k:'cta_heading',      label:'CTA heading',                                                    type:'text' },
    { k:'cta_label',        label:'Button text',                                                    type:'text' },
    { k:'cta_href',         label:'Button link',                                                    type:'text' },
  ],

  // /certification \u2014 hero + intro + per-card eyebrow overrides + CTA.
  // The cards themselves (title, description, PDF, thumb, size, order) live
  // under Downloads \u2192 Certification files.
  certification: [
    { group:'HERO BANNER' },
    { k:'hero_image',       label:'Hero banner image',                                              type:'image' },
    { k:'hero_image_alt',   label:'Hero image alt text',                                            type:'text' },
    { k:'hero_eyebrow',     label:'Eyebrow',                                                        type:'text' },
    { k:'hero_heading',     label:'Hero heading (H1)',                                              type:'text' },
    { k:'hero_subheading',  label:'Hero sub-heading',                                               type:'textarea', rows:3 },
    { group:'INTRO \u2014 What these documents show' },
    { k:'intro_heading',    label:'Section heading',                                                type:'text' },
    { k:'intro_body',       label:'Body paragraph (supports <strong> tags)',                        type:'textarea', rows:5 },
    { group:'CARD EYEBROW LABELS (the small copper line above each card title). The 4 cards themselves \u2014 title, description, PDF, thumb, size, order \u2014 live under Downloads \u2192 Certification files.' },
    { k:'eyebrow_ce',               label:'CE Certificate \u2014 eyebrow',          type:'text' },
    { k:'eyebrow_fire',             label:'Fire Test Report \u2014 eyebrow',        type:'text' },
    { k:'eyebrow_veneer_material',  label:'Material Test Report \u2014 eyebrow',    type:'text' },
    { k:'eyebrow_voc',              label:'VOC Report \u2014 eyebrow',              type:'text' },
    { group:'FINAL CTA' },
    { k:'cta_eyebrow',      label:'CTA eyebrow',                                                    type:'text' },
    { k:'cta_heading',      label:'CTA heading',                                                    type:'text' },
    { k:'cta_body',         label:'CTA body',                                                       type:'textarea', rows:2 },
    { k:'cta_label',        label:'Button text',                                                    type:'text' },
    { k:'cta_href',         label:'Button link',                                                    type:'text' },
  ],

  // /manufacturing \u2014 hero + small intro note + six stage cards + CTA
  manufacturing: [
    { group:'HERO BANNER' },
    { k:'hero_image',       label:'Hero banner image',                                              type:'image' },
    { k:'hero_image_alt',   label:'Hero image alt text',                                            type:'text' },
    { k:'hero_eyebrow',     label:'Eyebrow',                                                        type:'text' },
    { k:'hero_heading',     label:'Hero heading (H1)',                                              type:'text' },
    { k:'hero_subheading',  label:'Hero sub-heading',                                               type:'textarea', rows:3 },
    { group:'INTRO NOTE (small paragraph just under the hero)' },
    { k:'intro_note',       label:'Intro note',                                                     type:'textarea', rows:3 },
    { group:'STAGE 01' },
    { k:'stage_1_image',    label:'Image',                                                          type:'image' },
    { k:'stage_1_image_alt',label:'Image alt text',                                                 type:'text' },
    { k:'stage_1_title',    label:'Title',                                                          type:'text' },
    { k:'stage_1_description', label:'Description',                                                 type:'textarea', rows:3 },
    { group:'STAGE 02' },
    { k:'stage_2_image',    label:'Image',                                                          type:'image' },
    { k:'stage_2_image_alt',label:'Image alt text',                                                 type:'text' },
    { k:'stage_2_title',    label:'Title',                                                          type:'text' },
    { k:'stage_2_description', label:'Description',                                                 type:'textarea', rows:3 },
    { group:'STAGE 03' },
    { k:'stage_3_image',    label:'Image',                                                          type:'image' },
    { k:'stage_3_image_alt',label:'Image alt text',                                                 type:'text' },
    { k:'stage_3_title',    label:'Title',                                                          type:'text' },
    { k:'stage_3_description', label:'Description',                                                 type:'textarea', rows:3 },
    { group:'STAGE 04' },
    { k:'stage_4_image',    label:'Image',                                                          type:'image' },
    { k:'stage_4_image_alt',label:'Image alt text',                                                 type:'text' },
    { k:'stage_4_title',    label:'Title',                                                          type:'text' },
    { k:'stage_4_description', label:'Description',                                                 type:'textarea', rows:3 },
    { group:'STAGE 05' },
    { k:'stage_5_image',    label:'Image',                                                          type:'image' },
    { k:'stage_5_image_alt',label:'Image alt text',                                                 type:'text' },
    { k:'stage_5_title',    label:'Title',                                                          type:'text' },
    { k:'stage_5_description', label:'Description',                                                 type:'textarea', rows:3 },
    { group:'STAGE 06' },
    { k:'stage_6_image',    label:'Image',                                                          type:'image' },
    { k:'stage_6_image_alt',label:'Image alt text',                                                 type:'text' },
    { k:'stage_6_title',    label:'Title',                                                          type:'text' },
    { k:'stage_6_description', label:'Description',                                                 type:'textarea', rows:3 },
    { group:'FINAL CTA' },
    { k:'cta_eyebrow',      label:'CTA eyebrow',                                                    type:'text' },
    { k:'cta_heading',      label:'CTA heading',                                                    type:'text' },
    { k:'cta_1_label',      label:'Primary button \u2014 Label',                                    type:'text' },
    { k:'cta_1_href',       label:'Primary button \u2014 Link',                                     type:'text' },
    { k:'cta_2_label',      label:'Secondary button \u2014 Label',                                  type:'text' },
    { k:'cta_2_href',       label:'Secondary button \u2014 Link',                                   type:'text' },
  ],

  'products-list': [
    { group:'HERO BANNER' },
    { k:'hero_eyebrow',     label:'Eyebrow',                                                        type:'text' },
    { k:'hero_heading',     label:'Hero heading (H1)',                                              type:'text' },
    { k:'hero_subheading',  label:'Hero sub-heading',                                               type:'textarea', rows:3 },
    { group:'NATURAL STONE CARD (left tile)' },
    { k:'natural_card_label',       label:'Card title',                                             type:'text' },
    { k:'natural_card_description', label:'Card description',                                       type:'textarea', rows:3 },
    { k:'natural_card_cta',         label:'CTA label',                                              type:'text' },
    { group:'POLY STONE CARD (right tile)' },
    { k:'poly_card_label',          label:'Card title',                                             type:'text' },
    { k:'poly_card_description',    label:'Card description',                                       type:'textarea', rows:3 },
    { k:'poly_card_cta',            label:'CTA label',                                              type:'text' },
  ],

  // The /products/natural-stone and /products/poly-stone category landing
  // pages. Hero banner (image + heading + description), three intro
  // paragraphs below the hero, and four FAQ entries above the footer.
  'category-natural-stone': [
    { group:'HERO BANNER' },
    { k:'hero_image',       label:'Hero banner image',                 type:'image' },
    { k:'hero_image_alt',   label:'Hero image alt text',               type:'text' },
    { k:'hero_eyebrow',     label:'Eyebrow',                           type:'text' },
    { k:'hero_heading',     label:'Hero heading (H1)',                 type:'text' },
    { k:'hero_subheading',  label:'Hero sub-heading',                  type:'textarea', rows:3 },
    { group:'INTRO BODY (3 paragraphs shown above the product grid)' },
    { k:'intro_para_1',     label:'Paragraph 1',                       type:'textarea', rows:4 },
    { k:'intro_para_2',     label:'Paragraph 2',                       type:'textarea', rows:4 },
    { k:'intro_para_3',     label:'Paragraph 3',                       type:'textarea', rows:4 },
    { group:'FAQ (shown below the product grid)' },
    { k:'faq_1_q',          label:'FAQ 1 \u2014 Question',             type:'text' },
    { k:'faq_1_a',          label:'FAQ 1 \u2014 Answer',               type:'textarea', rows:3 },
    { k:'faq_2_q',          label:'FAQ 2 \u2014 Question',             type:'text' },
    { k:'faq_2_a',          label:'FAQ 2 \u2014 Answer',               type:'textarea', rows:3 },
    { k:'faq_3_q',          label:'FAQ 3 \u2014 Question',             type:'text' },
    { k:'faq_3_a',          label:'FAQ 3 \u2014 Answer',               type:'textarea', rows:3 },
    { k:'faq_4_q',          label:'FAQ 4 \u2014 Question',             type:'text' },
    { k:'faq_4_a',          label:'FAQ 4 \u2014 Answer',               type:'textarea', rows:3 },
  ],

  // Same shape as the natural-stone page above \u2014 duplicated so each
  // slug's defaults can differ.
  'category-poly-stone': [
    { group:'HERO BANNER' },
    { k:'hero_image',       label:'Hero banner image',                 type:'image' },
    { k:'hero_image_alt',   label:'Hero image alt text',               type:'text' },
    { k:'hero_eyebrow',     label:'Eyebrow',                           type:'text' },
    { k:'hero_heading',     label:'Hero heading (H1)',                 type:'text' },
    { k:'hero_subheading',  label:'Hero sub-heading',                  type:'textarea', rows:3 },
    { group:'INTRO BODY (3 paragraphs shown above the product grid)' },
    { k:'intro_para_1',     label:'Paragraph 1',                       type:'textarea', rows:4 },
    { k:'intro_para_2',     label:'Paragraph 2',                       type:'textarea', rows:4 },
    { k:'intro_para_3',     label:'Paragraph 3',                       type:'textarea', rows:4 },
    { group:'FAQ (shown below the product grid)' },
    { k:'faq_1_q',          label:'FAQ 1 \u2014 Question',             type:'text' },
    { k:'faq_1_a',          label:'FAQ 1 \u2014 Answer',               type:'textarea', rows:3 },
    { k:'faq_2_q',          label:'FAQ 2 \u2014 Question',             type:'text' },
    { k:'faq_2_a',          label:'FAQ 2 \u2014 Answer',               type:'textarea', rows:3 },
    { k:'faq_3_q',          label:'FAQ 3 \u2014 Question',             type:'text' },
    { k:'faq_3_a',          label:'FAQ 3 \u2014 Answer',               type:'textarea', rows:3 },
    { k:'faq_4_q',          label:'FAQ 4 \u2014 Question',             type:'text' },
    { k:'faq_4_a',          label:'FAQ 4 \u2014 Answer',               type:'textarea', rows:3 },
  ],

  privacy: [
    { group:'HERO BANNER' },
    { k:'hero_heading',     label:'Hero heading (H1)',                                              type:'text' },
    { group:'POLICY BODY' },
    { k:'body',             label:'Policy body (separate paragraphs with blank lines; supports <a> tags)', type:'textarea', rows:15 },
  ],

  terms: [
    { group:'HERO BANNER' },
    { k:'hero_heading',     label:'Hero heading (H1)',                                              type:'text' },
    { group:'TERMS BODY' },
    { k:'body',             label:'Terms body (separate paragraphs with blank lines; supports <a> tags)', type:'textarea', rows:15 },
  ],
};

async function renderPageEditor(main, slug) {
  main.innerHTML = '<p class="text-stone-500 text-[13px]">Loading…</p>';
  const r = await api('/api/pages/' + encodeURIComponent(slug));
  if (!r.ok) { main.innerHTML = '<p style="color:#b53d2b">Could not load page.</p>'; return; }
  const data = await r.json();
  const page = data.row;
  const sections = Object.assign({}, page.sections || {});
  const draft = {
    title: page.title || '',
    meta_title: page.meta_title || '',
    meta_description: page.meta_description || '',
  };
  // Every page without a bespoke preset still gets a standard hero + body
  // editor, so nothing is left as "one lonely body textarea".
  const STANDARD_PRESET = [
    { group:'HERO BANNER' },
    { k:'hero_image',     label:'Hero banner image',                               type:'image' },
    { k:'hero_image_alt', label:'Hero image alt text',                             type:'text' },
    { k:'hero_eyebrow',   label:'Eyebrow (small kicker above the heading)',        type:'text' },
    { k:'hero_heading',   label:'Hero heading (H1)',                               type:'text' },
    { k:'hero_subheading',label:'Hero sub-heading',                                type:'textarea', rows:3 },
    { group:'MAIN CONTENT' },
    { k:'intro_eyebrow',  label:'Section eyebrow',                                 type:'text' },
    { k:'intro_heading',  label:'Section heading',                                 type:'text' },
    { k:'intro_body',     label:'Body (paragraphs)',                               type:'textarea', rows:10 },
    { group:'CALL TO ACTION (bottom of page)' },
    { k:'cta_heading',    label:'CTA heading',                                     type:'text' },
    { k:'cta_body',       label:'CTA body',                                        type:'textarea', rows:2 },
    { k:'cta_label',      label:'Button text',                                     type:'text' },
    { k:'cta_href',       label:'Button link',                                     type:'text' },
  ];
  const presets = PAGE_FIELD_PRESETS[slug] || STANDARD_PRESET;

  main.innerHTML = '';
  const header = el('div', { class:'mb-8 flex items-end justify-between gap-6' }, [
    el('div', {}, [
      el('p', { class:'text-[11px] font-semibold uppercase tracking-[0.08em]', style:'color:var(--ember)' }, 'Page content'),
      el('h2', { class:'font-display text-[28px]' }, page.title || slug),
      el('p', { class:'text-stone-500 text-[13px] mt-1' }, 'Edits save to the database immediately. Click Publish at the top to push them to panelart.in.'),
    ]),
  ]);
  main.appendChild(header);

  // Pages whose TSX reads from the DB via getPage(slug). Everything else
  // still saves fine but the public site keeps shipping hardcoded copy
  // until the TSX is rewired.
  const WIRED_PAGES = new Set([
    'home',
    'contact',
    'manufacturing', 'backing', 'packing', 'installation', 'certification',
    'about', 'about-the-product', 'about-why-stoneart', 'about-technical-data',
    'catalogue', 'projects', 'blog', 'products-list',
    'category-natural-stone', 'category-poly-stone',
    'privacy', 'terms',
    'exporter', 'manufacturer', 'price',
  ]);
  if (WIRED_PAGES.has(slug)) {
    main.appendChild(el('div', { class:'mb-5 p-3 rounded', style:'background:#eaf5ea;border:1px solid #9fcc9f;color:#2a6b2d;font-size:12px;max-width:64rem' }, [
      el('strong', {}, 'Live on panelart.in. '),
      el('span', {}, 'This page reads every field below from the database. Save your edits, then click Publish at the top \u2014 panelart.in/' + (slug === 'home' ? '' : slug) + ' updates on the next build.'),
    ]));
  } else {
    main.appendChild(el('div', { class:'mb-5 p-3 rounded', style:'background:#fef3e4;border:1px solid #f5c88a;color:#8a4a0e;font-size:12px;max-width:64rem' }, [
      el('strong', {}, 'Saves to DB, not yet on live site. '),
      el('span', {}, 'Your edits are kept, but the ' + slug + ' page on panelart.in still ships hardcoded copy until it is rewired (same pattern as the homepage, scheduled for the next pass).'),
    ]));
  }

  const form = el('div', { class:'grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6 max-w-5xl' });

  // Left: content fields
  const left = el('div', { class:'space-y-5' });
  left.appendChild(el('div', { class:'card p-5' }, [
    el('h3', { class:'text-[13px] font-semibold uppercase tracking-[0.08em] mb-4', style:'color:var(--ember)' }, 'On-page content'),
    ...presets.map(f => {
      if (f.group) {
        return el('div', { class:'mt-5 mb-3 pb-2 border-b border-stone-200' }, [
          el('p', { class:'text-[11px] font-semibold uppercase tracking-[0.1em]', style:'color:var(--stone-500)' }, f.group),
        ]);
      }
      const wrap = el('div', { class:'mb-4' });
      wrap.appendChild(el('label', { class:'label' }, f.label));
      const currentRaw = sections[f.k];
      const current = (f.json && typeof currentRaw !== 'string')
        ? JSON.stringify(currentRaw || [], null, 2)
        : (currentRaw || '');
      if (f.type === 'image') {
        // Thumbnail + Change button + a read-only path for reference.
        const row = el('div', { class:'flex gap-3 items-start' });
        const preview = el('div', { class:'flex-shrink-0 border border-stone-200 rounded overflow-hidden bg-stone-50', style:'width:120px;height:90px;display:flex;align-items:center;justify-content:center' });
        const img = el('img', { src: current || '', style:'max-width:100%;max-height:100%;object-fit:cover;' + (current ? '' : 'display:none') });
        const placeholder = el('span', { class:'text-[11px] text-stone-400', style: current ? 'display:none' : '' }, 'No image');
        preview.appendChild(img); preview.appendChild(placeholder);
        const right = el('div', { class:'flex-1' });
        const pathInput = el('input', { type:'text', class:'input', value: current, placeholder:'/images/... (or pick from Media)' });
        pathInput.addEventListener('input', () => {
          sections[f.k] = pathInput.value;
          img.src = pathInput.value;
          img.style.display = pathInput.value ? '' : 'none';
          placeholder.style.display = pathInput.value ? 'none' : '';
        });
        const btnRow = el('div', { class:'flex gap-2 mt-2' });
        const pickBtn = el('button', { type:'button', class:'btn btn-secondary text-[12px]' }, current ? 'Change image' : 'Pick from Media');
        pickBtn.addEventListener('click', () => openMediaPicker((m) => {
          const path = m.public_url || m.url || m.path || ('/media/' + m.id);
          pathInput.value = path;
          sections[f.k] = path;
          img.src = path; img.style.display = ''; placeholder.style.display = 'none';
          pickBtn.textContent = 'Change image';
        }));
        btnRow.appendChild(pickBtn);
        if (current) {
          const clearBtn = el('button', { type:'button', class:'btn btn-ghost text-[12px]', style:'color:#b53d2b' }, 'Remove');
          clearBtn.addEventListener('click', () => {
            pathInput.value = '';
            sections[f.k] = '';
            img.src = ''; img.style.display = 'none'; placeholder.style.display = '';
            pickBtn.textContent = 'Pick from Media';
            clearBtn.remove();
          });
          btnRow.appendChild(clearBtn);
        }
        right.appendChild(pathInput);
        right.appendChild(btnRow);
        row.appendChild(preview); row.appendChild(right);
        wrap.appendChild(row);
        return wrap;
      }
      if (f.type === 'textarea') {
        const t = el('textarea', { class:'textarea', rows:String(f.rows || 3) }, current);
        if (f.json) t.style.fontFamily = 'ui-monospace, Menlo, monospace';
        t.addEventListener('input', () => {
          if (f.json) {
            try { sections[f.k] = JSON.parse(t.value); t.style.borderColor = ''; }
            catch (e) { t.style.borderColor = '#b53d2b'; }
          } else {
            sections[f.k] = t.value;
          }
        });
        wrap.appendChild(t);
      } else {
        const i = el('input', { type:'text', class:'input', value: current });
        i.addEventListener('input', () => sections[f.k] = i.value);
        wrap.appendChild(i);
      }
      return wrap;
    }),
  ]));

  // Right: SEO + save
  const right = el('div', { class:'space-y-5' });
  right.appendChild(el('div', { class:'card p-5' }, [
    el('h3', { class:'text-[13px] font-semibold uppercase tracking-[0.08em] mb-4', style:'color:var(--ember)' }, 'SEO'),
    (() => { const w = el('div', {}); w.appendChild(el('label', { class:'label' }, 'Page title (browser tab + sitelinks)'));
      const i = el('input', { type:'text', class:'input', value: draft.title }); i.addEventListener('input', () => draft.title = i.value); w.appendChild(i); return w; })(),
    (() => { const w = el('div', { class:'mt-4' }); w.appendChild(el('label', { class:'label' }, 'Meta title (Google blue link)'));
      const i = el('input', { type:'text', class:'input', maxlength:'90', value: draft.meta_title }); i.addEventListener('input', () => draft.meta_title = i.value); w.appendChild(i); return w; })(),
    (() => { const w = el('div', { class:'mt-4' }); w.appendChild(el('label', { class:'label' }, 'Meta description'));
      const t = el('textarea', { class:'textarea', rows:'4', maxlength:'320' }, draft.meta_description); t.addEventListener('input', () => draft.meta_description = t.value); w.appendChild(t); return w; })(),
  ]));
  const saveBtn = el('button', { class:'btn btn-primary w-full justify-center' }, 'Save changes');
  saveBtn.addEventListener('click', async () => {
    saveBtn.textContent = 'Saving…'; saveBtn.disabled = true;
    const r2 = await api('/api/pages/' + encodeURIComponent(slug), { method:'PATCH', body: JSON.stringify({ ...draft, sections }) });
    saveBtn.textContent = 'Save changes'; saveBtn.disabled = false;
    if (r2.ok) toast('Saved. Click Publish to push live.'); else toast('Save failed.', 'error');
  });
  right.appendChild(saveBtn);

  form.appendChild(left); form.appendChild(right);
  main.appendChild(form);
}

// ═════════════════════════════════════════════════
// Coming-soon placeholder
// ═════════════════════════════════════════════════
// Reserved for future sections. Every id here appears in NAV_TREE and has a
// backing table / consumer on the live site; a bare "coming soon" entry is
// no longer allowed in the admin.
const COMING_SOON = {};

// ═════════════════════════════════════════════════
// ATTRIBUTE MANAGER (Shapes, Sizes, Features, Edges, Colours, Finishes, Backings)
// One renderer, one kind — every product's dropdowns read this list.
// ═════════════════════════════════════════════════
async function renderAttributeManager(main, spec) {
  main.innerHTML = '<p class="text-stone-500 text-[13px]">Loading\u2026</p>';
  const r = await api('/api/attributes?kind=' + encodeURIComponent(spec.kind));
  if (!r.ok) { main.innerHTML = '<p style="color:#b53d2b">Could not load.</p>'; return; }
  const { rows } = await r.json();

  main.innerHTML = '';
  main.appendChild(el('div', { class:'mb-6' }, [
    el('h2', { class:'font-display text-[26px]' }, spec.title),
    el('p', { class:'text-stone-500 text-[13px] mt-1 max-w-2xl' }, spec.intro),
    el('p', { class:'text-stone-500 text-[12px] mt-2' }, 'Every product\u2019s dropdown for this attribute reads from this list. Changes take effect on the next product save.'),
  ]));

  // Add form
  const addCard = el('div', { class:'card p-5 mb-5 max-w-2xl' });
  addCard.appendChild(el('h3', { class:'text-[13px] font-semibold uppercase tracking-[0.08em] mb-3', style:'color:var(--ember)' }, 'Add new ' + spec.title.toLowerCase().replace(/s$/, '')));
  const row = el('div', { class:'flex flex-wrap gap-3 items-end' });
  const labelInput = el('input', { type:'text', class:'input flex-1', placeholder:'Display label, e.g. "Charcoal grey"', style:'min-width:240px' });
  const slugInput  = el('input', { type:'text', class:'input', placeholder:'URL slug (auto)', style:'min-width:180px' });
  const addBtn = el('button', { class:'btn btn-primary' }, 'Add');
  addBtn.addEventListener('click', async () => {
    const label = labelInput.value.trim(); if (!label) return;
    addBtn.textContent = 'Adding\u2026'; addBtn.disabled = true;
    const r2 = await api('/api/attributes', { method:'POST', body: JSON.stringify({ kind: spec.kind, label, slug: slugInput.value.trim() || undefined }) });
    addBtn.textContent = 'Add'; addBtn.disabled = false;
    if (r2.ok) { labelInput.value = ''; slugInput.value = ''; renderAttributeManager(main, spec); }
    else { const err = await r2.json().catch(() => ({})); toast('Could not add' + (err?.error ? ': ' + err.error : ''), 'error'); }
  });
  row.appendChild(labelInput); row.appendChild(slugInput); row.appendChild(addBtn);
  addCard.appendChild(row);
  main.appendChild(addCard);

  // List
  const listCard = el('div', { class:'card max-w-3xl overflow-hidden' });
  if (rows.length === 0) {
    listCard.appendChild(el('p', { class:'p-6 text-stone-500 text-[13px]' }, 'Nothing yet. Add your first value above.'));
  } else {
    const table = el('table', { class:'w-full text-[13px]' });
    const thead = el('thead', { style:'background:var(--stone-50);border-bottom:1px solid var(--stone-200)' });
    thead.appendChild(el('tr', {}, [
      el('th', { class:'text-left px-4 py-2 font-semibold uppercase text-[11px] tracking-[0.08em]', style:'color:var(--stone-500)' }, 'Label'),
      el('th', { class:'text-left px-4 py-2 font-semibold uppercase text-[11px] tracking-[0.08em]', style:'color:var(--stone-500)' }, 'Slug'),
      el('th', { class:'text-left px-4 py-2 font-semibold uppercase text-[11px] tracking-[0.08em]', style:'color:var(--stone-500);width:80px' }, 'Order'),
      el('th', { class:'text-left px-4 py-2 font-semibold uppercase text-[11px] tracking-[0.08em]', style:'color:var(--stone-500);width:120px' }, ''),
    ]));
    table.appendChild(thead);
    const tbody = el('tbody');
    for (const a of rows) {
      const labelIn = el('input', { type:'text', class:'input', value: a.label, style:'padding:4px 8px;font-size:13px' });
      const slugIn  = el('input', { type:'text', class:'input', value: a.slug,  style:'padding:4px 8px;font-size:13px' });
      const orderIn = el('input', { type:'number', class:'input', value: String(a.sort_order), style:'padding:4px 8px;font-size:13px;width:70px' });
      const saveBtn = el('button', { class:'btn btn-secondary', style:'padding:4px 10px;font-size:12px' }, 'Save');
      const delBtn  = el('button', { class:'btn', style:'padding:4px 10px;font-size:12px;color:#b53d2b' }, 'Delete');
      saveBtn.addEventListener('click', async () => {
        saveBtn.textContent = '\u2026'; saveBtn.disabled = true;
        const r2 = await api('/api/attributes/' + a.id, { method:'PATCH', body: JSON.stringify({ label: labelIn.value.trim(), slug: slugIn.value.trim(), sort_order: Number(orderIn.value) || 0 }) });
        saveBtn.textContent = 'Save'; saveBtn.disabled = false;
        if (!r2.ok) toast('Save failed', 'error'); else toast('Saved.');
      });
      delBtn.addEventListener('click', async () => {
        if (!confirm('Delete "' + a.label + '"? Products using it keep their current value but won\u2019t show it in the dropdown.')) return;
        const r2 = await api('/api/attributes/' + a.id, { method:'DELETE' });
        if (r2.ok) renderAttributeManager(main, spec); else toast('Delete failed', 'error');
      });
      const tr = el('tr', { style:'border-bottom:1px solid var(--stone-100)' }, [
        el('td', { class:'px-4 py-2' }, [labelIn]),
        el('td', { class:'px-4 py-2' }, [slugIn]),
        el('td', { class:'px-4 py-2' }, [orderIn]),
        el('td', { class:'px-4 py-2 flex gap-2' }, [saveBtn, delBtn]),
      ]);
      tbody.appendChild(tr);
    }
    table.appendChild(tbody);
    listCard.appendChild(table);
  }
  main.appendChild(listCard);
}

async function renderDownloadsManager(main, spec) {
  main.innerHTML = '<p class="text-stone-500 text-[13px]">Loading\u2026</p>';
  const r = await api('/api/downloads?group=' + encodeURIComponent(spec.group));
  if (!r.ok) { main.innerHTML = '<p style="color:#b53d2b">Could not load.</p>'; return; }
  const { rows } = await r.json();

  main.innerHTML = '';
  main.appendChild(el('div', { class:'mb-6' }, [
    el('h2', { class:'font-display text-[26px]' }, spec.title),
    el('p', { class:'text-stone-500 text-[13px] mt-1 max-w-3xl' }, spec.intro),
    el('p', { class:'text-stone-500 text-[12px] mt-2' }, 'Shown on panelart.in' + spec.publicPath + ' \u2014 in the order listed below. Changes go live on the next Publish.'),
  ]));

  // Add row
  const addCard = el('div', { class:'card p-5 mb-5' });
  addCard.appendChild(el('h3', { class:'text-[13px] font-semibold uppercase tracking-[0.08em] mb-3', style:'color:var(--ember)' }, 'Add new file'));
  const grid = el('div', { class:'grid grid-cols-1 md:grid-cols-2 gap-3' });
  const nLabel = el('input', { type:'text',  class:'input', placeholder:'Title, e.g. "Natural Stone Veneer Catalogue"' });
  const nSize  = el('input', { type:'text',  class:'input', placeholder:'Size label, e.g. "7.7 MB"' });
  const nFile  = el('input', { type:'text',  class:'input md:col-span-2', placeholder:'PDF path, e.g. /downloads/my-catalogue.pdf' });
  const nThumb = el('input', { type:'text',  class:'input md:col-span-2', placeholder:'Thumbnail path (optional), e.g. /downloads/my-catalogue-thumb.webp' });
  const nDesc  = el('textarea', { class:'input md:col-span-2', rows:'2', placeholder:'Short description shown under the title on the card' });
  grid.appendChild(nLabel); grid.appendChild(nSize); grid.appendChild(nFile); grid.appendChild(nThumb); grid.appendChild(nDesc);
  addCard.appendChild(grid);
  const addBtn = el('button', { class:'btn btn-primary mt-3' }, 'Add file');
  addBtn.addEventListener('click', async () => {
    const label = nLabel.value.trim(); const file_url = nFile.value.trim();
    if (!label) { toast('Title is required.', 'error'); return; }
    if (!file_url) { toast('PDF path is required.', 'error'); return; }
    addBtn.textContent = 'Adding\u2026'; addBtn.disabled = true;
    const r2 = await api('/api/downloads', { method:'POST', body: JSON.stringify({
      group_key: spec.group, label, file_url,
      thumb_url: nThumb.value.trim(), size_label: nSize.value.trim(), description: nDesc.value,
    }) });
    addBtn.textContent = 'Add file'; addBtn.disabled = false;
    if (r2.ok) { renderDownloadsManager(main, spec); }
    else { const err = await r2.json().catch(() => ({})); toast('Could not add' + (err?.error ? ': ' + err.error : ''), 'error'); }
  });
  addCard.appendChild(addBtn);
  main.appendChild(addCard);

  if (rows.length === 0) {
    main.appendChild(el('p', { class:'text-stone-500 text-[13px] mt-4' }, 'No files yet. Add one above.'));
    return;
  }

  // List — one card per row with inline edit fields + up/down + delete
  const listWrap = el('div', { class:'space-y-4' });
  for (let i = 0; i < rows.length; i++) {
    const d = rows[i];
    const card = el('div', { class:'card p-5' });
    card.appendChild(el('p', { class:'text-[11px] font-semibold uppercase tracking-[0.08em] mb-3', style:'color:var(--stone-500)' }, (i + 1) + ' of ' + rows.length + ' \u2014 slug: ' + d.slug));
    const g = el('div', { class:'grid grid-cols-1 md:grid-cols-2 gap-3' });
    const eLabel = el('input', { type:'text', class:'input', value: d.label });
    const eSize  = el('input', { type:'text', class:'input', value: d.size_label, placeholder:'Size, e.g. "7.7 MB"' });
    const eFile  = el('input', { type:'text', class:'input md:col-span-2', value: d.file_url, placeholder:'/downloads/file.pdf' });
    const eThumb = el('input', { type:'text', class:'input md:col-span-2', value: d.thumb_url, placeholder:'/downloads/file-thumb.webp (optional)' });
    const eDesc  = el('textarea', { class:'input md:col-span-2', rows:'3' }, d.description);
    g.appendChild(withLabel('Title',       eLabel));
    g.appendChild(withLabel('Size label',  eSize));
    g.appendChild(withLabel('PDF path',    eFile));
    g.appendChild(withLabel('Thumb path',  eThumb));
    g.appendChild(withLabel('Description', eDesc));
    card.appendChild(g);

    const saveBtn = el('button', { class:'btn btn-primary' }, 'Save');
    const delBtn  = el('button', { class:'btn', style:'color:#b53d2b' }, 'Delete');
    const upBtn   = el('button', { class:'btn btn-secondary', style: i === 0 ? 'opacity:.4;pointer-events:none' : '' }, '\u2191 Up');
    const downBtn = el('button', { class:'btn btn-secondary', style: i === rows.length - 1 ? 'opacity:.4;pointer-events:none' : '' }, '\u2193 Down');

    saveBtn.addEventListener('click', async () => {
      saveBtn.textContent = 'Saving\u2026'; saveBtn.disabled = true;
      const r2 = await api('/api/downloads/' + d.id, { method:'PATCH', body: JSON.stringify({
        label: eLabel.value.trim(), size_label: eSize.value.trim(), file_url: eFile.value.trim(),
        thumb_url: eThumb.value.trim(), description: eDesc.value,
      }) });
      saveBtn.textContent = 'Save'; saveBtn.disabled = false;
      if (r2.ok) toast('Saved.'); else toast('Save failed', 'error');
    });
    delBtn.addEventListener('click', async () => {
      if (!confirm('Delete "' + d.label + '"? It will stop showing on the live site after the next Publish.')) return;
      const r2 = await api('/api/downloads/' + d.id, { method:'DELETE' });
      if (r2.ok) renderDownloadsManager(main, spec); else toast('Delete failed', 'error');
    });
    const reorder = async (newRows) => {
      const r2 = await api('/api/downloads/reorder', { method:'POST', body: JSON.stringify({ ids: newRows.map(x => x.id) }) });
      if (r2.ok) renderDownloadsManager(main, spec); else toast('Reorder failed', 'error');
    };
    upBtn.addEventListener('click',   () => { const n = [...rows]; [n[i-1], n[i]] = [n[i], n[i-1]]; reorder(n); });
    downBtn.addEventListener('click', () => { const n = [...rows]; [n[i+1], n[i]] = [n[i], n[i+1]]; reorder(n); });

    card.appendChild(el('div', { class:'flex flex-wrap gap-2 mt-4' }, [saveBtn, upBtn, downBtn, el('div', { style:'flex:1' }), delBtn]));
    listWrap.appendChild(card);
  }
  main.appendChild(listWrap);
}

// ═════════════════════════════════════════════════
// PROJECTS MANAGER
// Shown on panelart.in/projects (and the /projects/{slug} detail page).
// Each card has an inline Edit button that expands into the full form with
// a gallery sub-editor (text URL + alt text + fallback tone per image).
// ═════════════════════════════════════════════════
const PROJECT_CATEGORIES = ['Residential','Hospitality','Commercial','Retail','Furniture'];
const PROJECT_TONES = ['slate','silver','graphite','charcoal','limestone','sand','clay','copper'];

async function renderProjectsManager(main) {
  main.innerHTML = '<p class="text-stone-500 text-[13px]">Loading\u2026</p>';
  const r = await api('/api/projects');
  if (!r.ok) { main.innerHTML = '<p style="color:#b53d2b">Could not load.</p>'; return; }
  const { rows } = await r.json();

  main.innerHTML = '';
  main.appendChild(el('div', { class:'mb-6' }, [
    el('h2', { class:'font-display text-[26px]' }, 'Project cards'),
    el('p', { class:'text-stone-500 text-[13px] mt-1 max-w-3xl' }, 'The project tiles shown on panelart.in/projects (and the detail page under /projects/{slug}). Each card has a cover image, category, title, location and optional gallery. Changes go live on the next Publish.'),
  ]));

  // Add new project card
  const addCard = el('div', { class:'card p-5 mb-5' });
  addCard.appendChild(el('h3', { class:'text-[13px] font-semibold uppercase tracking-[0.08em] mb-3', style:'color:var(--ember)' }, 'Add new project'));
  const addGrid = el('div', { class:'grid grid-cols-1 md:grid-cols-2 gap-3' });
  const aTitle = el('input', { type:'text', class:'input', placeholder:'Project title, e.g. "The Atrium Residence"' });
  const aSlug  = el('input', { type:'text', class:'input', placeholder:'URL slug, e.g. "the-atrium-residence"' });
  const aCat   = el('select', { class:'input' });
  PROJECT_CATEGORIES.forEach(c => aCat.appendChild(el('option', { value: c }, c)));
  const aLoc   = el('input', { type:'text', class:'input', placeholder:'Location, e.g. "Mumbai, India"' });
  addGrid.appendChild(withLabel('Title', aTitle));
  addGrid.appendChild(withLabel('Slug',  aSlug));
  addGrid.appendChild(withLabel('Category', aCat));
  addGrid.appendChild(withLabel('Location', aLoc));
  addCard.appendChild(addGrid);
  const addBtn = el('button', { class:'btn btn-primary mt-3' }, 'Add project');
  addBtn.addEventListener('click', async () => {
    const title = aTitle.value.trim();
    let slug = aSlug.value.trim();
    if (!title) { toast('Title is required.', 'error'); return; }
    if (!slug) slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    addBtn.textContent = 'Adding\u2026'; addBtn.disabled = true;
    const r2 = await api('/api/projects', { method:'POST', body: JSON.stringify({
      title, slug, category: aCat.value, location: aLoc.value.trim(), cover_tone: 'slate', sort_order: (rows.length + 1) * 10,
    }) });
    addBtn.textContent = 'Add project'; addBtn.disabled = false;
    if (r2.ok) { renderProjectsManager(main); }
    else { const err = await r2.json().catch(() => ({})); toast('Could not add' + (err?.error ? ': ' + err.error : ''), 'error'); }
  });
  addCard.appendChild(addBtn);
  main.appendChild(addCard);

  if (rows.length === 0) {
    main.appendChild(el('p', { class:'text-stone-500 text-[13px] mt-4' }, 'No projects yet. Add one above.'));
    return;
  }

  const listWrap = el('div', { class:'space-y-4' });
  for (let i = 0; i < rows.length; i++) {
    const p = rows[i];
    const card = el('div', { class:'card p-5' });
    const header = el('div', { class:'flex items-center justify-between gap-4 mb-3' }, [
      el('div', {}, [
        el('p', { class:'text-[11px] font-semibold uppercase tracking-[0.08em]', style:'color:var(--ember)' }, p.category + (p.year ? ' \u00B7 ' + p.year : '')),
        el('h3', { class:'font-display text-[18px] mt-1' }, p.title),
        el('p', { class:'text-[12px] text-stone-500 mt-1' }, 'slug: /projects/' + p.slug + (p.location ? ' \u2022 ' + p.location : '')),
      ]),
      el('div', { class:'flex items-center gap-2' }),
    ]);
    const editBtn = el('button', { class:'btn btn-primary' }, 'Edit');
    const delBtn  = el('button', { class:'btn', style:'color:#b53d2b' }, 'Delete');
    header.lastChild.appendChild(editBtn);
    header.lastChild.appendChild(delBtn);
    card.appendChild(header);

    if (p.cover_image_url) {
      const thumb = el('img', { src: resolveMediaUrl(p.cover_image_url), class:'w-32 h-24 object-cover border border-stone-200 rounded-sm' });
      card.appendChild(thumb);
    } else {
      card.appendChild(el('p', { class:'text-[12px] text-stone-400' }, 'No cover image yet \u2014 falls back to a ' + (p.cover_tone || 'slate') + ' placeholder tone.'));
    }

    const editSlot = el('div', { class:'hidden mt-4 border-t border-stone-200 pt-4' });
    card.appendChild(editSlot);

    editBtn.addEventListener('click', async () => {
      if (!editSlot.classList.contains('hidden')) {
        editSlot.classList.add('hidden'); editSlot.innerHTML = '';
        editBtn.textContent = 'Edit';
        return;
      }
      editBtn.textContent = 'Loading\u2026'; editBtn.disabled = true;
      const r2 = await api('/api/projects/' + p.id);
      editBtn.textContent = 'Close'; editBtn.disabled = false;
      if (!r2.ok) { toast('Could not load project', 'error'); return; }
      const detail = await r2.json();
      editSlot.innerHTML = '';
      editSlot.appendChild(buildProjectEditForm(detail.row, detail.images || [], () => renderProjectsManager(main)));
      editSlot.classList.remove('hidden');
    });

    delBtn.addEventListener('click', async () => {
      if (!confirm('Delete project "' + p.title + '"? It will stop showing on the live site after the next Publish.')) return;
      const r2 = await api('/api/projects/' + p.id, { method:'DELETE' });
      if (r2.ok) renderProjectsManager(main); else toast('Delete failed', 'error');
    });

    listWrap.appendChild(card);
  }
  main.appendChild(listWrap);
}

function buildProjectEditForm(p, images, onSaved) {
  const wrap = el('div', { class:'space-y-5' });
  const grid = el('div', { class:'grid grid-cols-1 md:grid-cols-2 gap-3' });
  const eTitle = el('input', { type:'text', class:'input', value: p.title || '' });
  const eSlug  = el('input', { type:'text', class:'input', value: p.slug || '' });
  const eLoc   = el('input', { type:'text', class:'input', value: p.location || '' });
  const eCat   = el('select', { class:'input' });
  PROJECT_CATEGORIES.forEach(c => { const o = el('option', { value: c }, c); if (p.category === c) o.setAttribute('selected','selected'); eCat.appendChild(o); });
  const eYear  = el('input', { type:'text', class:'input', value: p.year || '', placeholder:'e.g. 2025' });
  const eArch  = el('input', { type:'text', class:'input', value: p.architect || '', placeholder:'Architect / designer (optional)' });
  const eTone  = el('select', { class:'input' });
  PROJECT_TONES.forEach(t => { const o = el('option', { value: t }, t); if ((p.cover_tone || 'slate') === t) o.setAttribute('selected','selected'); eTone.appendChild(o); });
  const eCover = el('input', { type:'text', class:'input md:col-span-2', value: p.cover_image_url || '', placeholder:'Cover image URL, e.g. /images/projects/atrium.webp' });
  const eProd  = el('input', { type:'text', class:'input md:col-span-2', value: (p.products_used || []).join(', '), placeholder:'Products used (comma-separated), e.g. Alpine Slate, Silver Strata' });
  const eDesc  = el('textarea', { class:'input md:col-span-2', rows:'4' }, p.description || '');
  const eSort  = el('input', { type:'number', class:'input', value: p.sort_order || 100, placeholder:'Sort order (lower = first)' });
  const eFeat  = el('label', { class:'flex items-center gap-2 text-[13px]' });
  const cb     = el('input', { type:'checkbox' }); if (p.featured) cb.setAttribute('checked','checked');
  eFeat.appendChild(cb); eFeat.appendChild(document.createTextNode(' Featured on the homepage'));

  grid.appendChild(withLabel('Title',    eTitle));
  grid.appendChild(withLabel('URL slug', eSlug));
  grid.appendChild(withLabel('Category', eCat));
  grid.appendChild(withLabel('Location (city, country)', eLoc));
  grid.appendChild(withLabel('Year',     eYear));
  grid.appendChild(withLabel('Architect',eArch));
  grid.appendChild(withLabel('Cover image URL', eCover));
  grid.appendChild(withLabel('Cover fallback tone', eTone));
  grid.appendChild(withLabel('Products used', eProd));
  grid.appendChild(withLabel('Description', eDesc));
  grid.appendChild(withLabel('Sort order', eSort));
  grid.appendChild(el('div', { class:'flex items-end' }, [eFeat]));
  wrap.appendChild(grid);

  // SEO
  const seoGrid = el('div', { class:'grid grid-cols-1 md:grid-cols-2 gap-3' });
  const eMetaTitle = el('input', { type:'text', class:'input md:col-span-2', value: p.meta_title || '', maxlength:'70', placeholder:'SEO title (optional, defaults to project title)' });
  const eMetaDesc  = el('textarea', { class:'input md:col-span-2', rows:'2' }, p.meta_description || '');
  seoGrid.appendChild(withLabel('Meta title (SEO)', eMetaTitle));
  seoGrid.appendChild(withLabel('Meta description (SEO)', eMetaDesc));
  wrap.appendChild(el('details', { class:'card p-4' }, [
    el('summary', { class:'cursor-pointer text-[13px] font-semibold uppercase tracking-[0.08em]', style:'color:var(--stone-500)' }, 'SEO (meta title + description)'),
    el('div', { class:'mt-3' }, [seoGrid]),
  ]));

  // Gallery sub-editor
  const galleryBox = el('div', { class:'card p-4' });
  galleryBox.appendChild(el('h4', { class:'text-[13px] font-semibold uppercase tracking-[0.08em] mb-2', style:'color:var(--ember)' }, 'Gallery'));
  galleryBox.appendChild(el('p', { class:'text-[12px] text-stone-500 mb-3' }, 'One row per image. Image URL is a text path (e.g. /images/projects/atrium-1.webp). Leave the URL blank to render a placeholder tone instead.'));
  const galleryList = el('div', { class:'space-y-2' });
  galleryBox.appendChild(galleryList);
  const galleryState = images.map(g => ({ image_url: g.image_url || '', alt: g.alt || '', tone: g.tone || 'slate' }));

  function redrawGallery() {
    galleryList.innerHTML = '';
    galleryState.forEach((g, idx) => {
      const row = el('div', { class:'grid grid-cols-1 md:grid-cols-[1fr_1fr_120px_auto] gap-2 items-center' });
      const uIn = el('input', { type:'text', class:'input', value: g.image_url, placeholder:'Image URL' });
      const aIn = el('input', { type:'text', class:'input', value: g.alt, placeholder:'Alt text' });
      const tSel = el('select', { class:'input' });
      PROJECT_TONES.forEach(t => { const o = el('option', { value: t }, t); if (g.tone === t) o.setAttribute('selected','selected'); tSel.appendChild(o); });
      const rm = el('button', { class:'btn', style:'color:#b53d2b' }, 'Remove');
      uIn.addEventListener('input', () => g.image_url = uIn.value);
      aIn.addEventListener('input', () => g.alt = aIn.value);
      tSel.addEventListener('change', () => g.tone = tSel.value);
      rm.addEventListener('click', () => { galleryState.splice(idx, 1); redrawGallery(); });
      row.appendChild(uIn); row.appendChild(aIn); row.appendChild(tSel); row.appendChild(rm);
      galleryList.appendChild(row);
    });
  }
  redrawGallery();
  const addImg = el('button', { class:'btn btn-secondary mt-3' }, '+ Add image');
  addImg.addEventListener('click', () => { galleryState.push({ image_url:'', alt:'', tone:'slate' }); redrawGallery(); });
  galleryBox.appendChild(addImg);
  wrap.appendChild(galleryBox);

  // Save row
  const saveBtn = el('button', { class:'btn btn-primary' }, 'Save project');
  saveBtn.addEventListener('click', async () => {
    const title = eTitle.value.trim();
    const slug = eSlug.value.trim();
    if (!title || !slug) { toast('Title and slug are required.', 'error'); return; }
    saveBtn.textContent = 'Saving\u2026'; saveBtn.disabled = true;
    const payload = {
      title, slug, category: eCat.value, location: eLoc.value.trim(),
      year: eYear.value.trim(), architect: eArch.value.trim(),
      cover_tone: eTone.value, cover_image_url: eCover.value.trim(),
      products_used: eProd.value.split(',').map(x => x.trim()).filter(Boolean),
      description: eDesc.value,
      sort_order: Number(eSort.value) || 100,
      featured: cb.checked,
      meta_title: eMetaTitle.value.trim(),
      meta_description: eMetaDesc.value.trim(),
    };
    const r = await api('/api/projects/' + p.id, { method:'PATCH', body: JSON.stringify(payload) });
    if (!r.ok) { saveBtn.textContent = 'Save project'; saveBtn.disabled = false; const err = await r.json().catch(() => ({})); toast('Save failed' + (err?.error ? ': ' + err.error : ''), 'error'); return; }
    const g = await api('/api/projects/' + p.id + '/gallery', { method:'PUT', body: JSON.stringify({ images: galleryState }) });
    saveBtn.textContent = 'Save project'; saveBtn.disabled = false;
    if (!g.ok) { toast('Gallery save failed', 'error'); return; }
    toast('Saved.');
    if (onSaved) onSaved();
  });
  wrap.appendChild(el('div', { class:'flex justify-end' }, [saveBtn]));

  return wrap;
}

// ═════════════════════════════════════════════════
// BLOG MANAGER
// Shown on panelart.in/blog (listing + each /blog/{slug} detail page).
// Add / edit / archive posts; body is markdown.
// ═════════════════════════════════════════════════
const BLOG_CATEGORIES = ['Applications','Care','Installation','Specification','Materials','Design','Sustainability'];

async function renderBlogManager(main) {
  main.innerHTML = '<p class="text-stone-500 text-[13px]">Loading\u2026</p>';
  const r = await api('/api/posts');
  if (!r.ok) { main.innerHTML = '<p style="color:#b53d2b">Could not load.</p>'; return; }
  const { rows } = await r.json();

  main.innerHTML = '';
  main.appendChild(el('div', { class:'mb-6' }, [
    el('h2', { class:'font-display text-[26px]' }, 'Blog posts'),
    el('p', { class:'text-stone-500 text-[13px] mt-1 max-w-3xl' }, 'The articles shown on panelart.in/blog (and each /blog/{slug} detail page). Each post has a title, slug, category, image, markdown body and SEO. Changes go live on the next Publish.'),
  ]));

  // Add
  const addCard = el('div', { class:'card p-5 mb-5' });
  addCard.appendChild(el('h3', { class:'text-[13px] font-semibold uppercase tracking-[0.08em] mb-3', style:'color:var(--ember)' }, 'Add new post'));
  const addGrid = el('div', { class:'grid grid-cols-1 md:grid-cols-2 gap-3' });
  const aTitle = el('input', { type:'text', class:'input', placeholder:'Title, e.g. "How to Care for Stone Veneer"' });
  const aSlug  = el('input', { type:'text', class:'input', placeholder:'URL slug, e.g. "how-to-care-for-stone-veneer"' });
  const aCat   = el('select', { class:'input' });
  BLOG_CATEGORIES.forEach(c => aCat.appendChild(el('option', { value: c }, c)));
  const aDate  = el('input', { type:'date', class:'input', value: new Date().toISOString().slice(0,10) });
  addGrid.appendChild(withLabel('Title', aTitle));
  addGrid.appendChild(withLabel('Slug',  aSlug));
  addGrid.appendChild(withLabel('Category', aCat));
  addGrid.appendChild(withLabel('Publish date', aDate));
  addCard.appendChild(addGrid);
  const addBtn = el('button', { class:'btn btn-primary mt-3' }, 'Add post');
  addBtn.addEventListener('click', async () => {
    const title = aTitle.value.trim();
    let slug = aSlug.value.trim();
    if (!title) { toast('Title is required.', 'error'); return; }
    if (!slug) slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    addBtn.textContent = 'Adding\u2026'; addBtn.disabled = true;
    const r2 = await api('/api/posts', { method:'POST', body: JSON.stringify({
      title, slug, category: aCat.value, date: aDate.value,
      description: '', body: '# ' + title + '\\n\\nStart writing here.',
    }) });
    addBtn.textContent = 'Add post'; addBtn.disabled = false;
    if (r2.ok) { renderBlogManager(main); }
    else { const err = await r2.json().catch(() => ({})); toast('Could not add' + (err?.error ? ': ' + err.error : ''), 'error'); }
  });
  addCard.appendChild(addBtn);
  main.appendChild(addCard);

  if (rows.length === 0) {
    main.appendChild(el('p', { class:'text-stone-500 text-[13px] mt-4' }, 'No posts yet. Add one above.'));
    return;
  }

  // Table of posts
  const listCard = el('div', { class:'card' });
  const table = el('table', { class:'w-full text-[14px]' });
  table.innerHTML = '<thead class="bg-stone-50 text-[11px] font-semibold uppercase tracking-[0.08em]" style="color:var(--stone-500)">' +
    '<tr><th class="text-left px-4 py-3">Post</th><th class="text-left px-4 py-3">Category</th><th class="text-left px-4 py-3">Date</th><th class="text-left px-4 py-3"></th></tr></thead>';
  const tbody = el('tbody');
  for (const p of rows) {
    const tr = el('tr', { class:'row-click', 'data-id': p.id });
    const dateStr = typeof p.date === 'string' ? p.date.slice(0, 10) : '';
    tr.innerHTML = '<td class="px-4 py-3 border-t border-stone-100"><div class="font-semibold">' + esc(p.title) + '</div><div class="text-[12px] text-stone-500">slug: /blog/' + esc(p.slug) + (p.published === false ? ' \u00B7 <span style="color:#b53d2b">unpublished</span>' : '') + '</div></td>' +
      '<td class="px-4 py-3 border-t border-stone-100">' + esc(p.category) + '</td>' +
      '<td class="px-4 py-3 border-t border-stone-100 text-[13px]">' + esc(dateStr) + '</td>' +
      '<td class="px-4 py-3 border-t border-stone-100 text-right"><span class="text-[12px]" style="color:var(--ember)">Edit \u2192</span></td>';
    tr.addEventListener('click', () => openPostInline(p.id, main));
    tbody.appendChild(tr);
  }
  table.appendChild(tbody);
  listCard.appendChild(table);
  main.appendChild(listCard);
}

async function openPostInline(postId, main) {
  main.innerHTML = '<p class="text-stone-500 text-[13px]">Loading\u2026</p>';
  const r = await api('/api/posts/' + postId);
  if (!r.ok) { main.innerHTML = '<p style="color:#b53d2b">Could not load post.</p>'; return; }
  const { row } = await r.json();

  main.innerHTML = '';
  const back = el('button', { class:'btn btn-ghost mb-4' }, '\u2190 Back to all posts');
  back.addEventListener('click', () => renderBlogManager(main));
  main.appendChild(back);

  main.appendChild(el('h2', { class:'font-display text-[24px] mb-1' }, row.title));
  main.appendChild(el('p', { class:'text-[12px] text-stone-500 mb-5' }, 'Will show on panelart.in/blog/' + row.slug));

  const p = {
    slug: row.slug, title: row.title,
    description: row.description || '', body: row.body || '',
    date: typeof row.date === 'string' ? row.date.slice(0,10) : '',
    updated: row.updated ? (typeof row.updated === 'string' ? row.updated.slice(0,10) : '') : '',
    category: row.category, image: row.image || '', image_alt: row.image_alt || '',
    meta_title: row.meta_title || '', meta_description: row.meta_description || '',
    sort_order: row.sort_order || 100, published: row.published !== false,
  };

  const grid = el('div', { class:'grid grid-cols-1 md:grid-cols-2 gap-3 mb-5' });
  const eTitle = el('input', { type:'text', class:'input', value: p.title });
  const eSlug  = el('input', { type:'text', class:'input', value: p.slug });
  const eDate  = el('input', { type:'date', class:'input', value: p.date });
  const eUpd   = el('input', { type:'date', class:'input', value: p.updated, placeholder:'Optional — last updated' });
  const eCat   = el('select', { class:'input' });
  BLOG_CATEGORIES.concat([p.category]).filter((v,i,a) => a.indexOf(v) === i).forEach(c => {
    const o = el('option', { value: c }, c); if (p.category === c) o.setAttribute('selected','selected'); eCat.appendChild(o);
  });
  const eImg   = el('input', { type:'text', class:'input md:col-span-2', value: p.image, placeholder:'Hero image URL, e.g. /images/blog/hero-care.webp' });
  const eAlt   = el('input', { type:'text', class:'input md:col-span-2', value: p.image_alt, placeholder:'Hero image alt text' });
  const eDesc  = el('textarea', { class:'input md:col-span-2', rows:'2' }, p.description);
  const ePub   = el('label', { class:'flex items-center gap-2 text-[13px]' });
  const cb     = el('input', { type:'checkbox' }); if (p.published) cb.setAttribute('checked','checked');
  ePub.appendChild(cb); ePub.appendChild(document.createTextNode(' Published (visible on live site)'));

  grid.appendChild(withLabel('Title', eTitle));
  grid.appendChild(withLabel('URL slug', eSlug));
  grid.appendChild(withLabel('Publish date', eDate));
  grid.appendChild(withLabel('Last updated (optional)', eUpd));
  grid.appendChild(withLabel('Category', eCat));
  grid.appendChild(el('div', { class:'flex items-end' }, [ePub]));
  grid.appendChild(withLabel('Hero image URL', eImg));
  grid.appendChild(withLabel('Hero image alt text', eAlt));
  grid.appendChild(withLabel('Short description (shown on blog cards)', eDesc));
  main.appendChild(grid);

  // Markdown body
  main.appendChild(el('p', { class:'text-[12px] font-semibold uppercase tracking-[0.08em] mb-1', style:'color:var(--stone-500)' }, 'POST BODY (MARKDOWN)'));
  main.appendChild(el('p', { class:'text-[12px] text-stone-500 mb-2' }, 'Use Markdown headings (## Heading), **bold**, [link text](https://…) and - bullets. An H2 named "Common questions" (or similar) gets picked up as FAQ schema.'));
  const eBody = el('textarea', { class:'input w-full', rows:'24', style:'font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace; font-size:13px;' }, p.body);
  main.appendChild(eBody);

  // SEO
  const seoGrid = el('div', { class:'grid grid-cols-1 md:grid-cols-2 gap-3' });
  const eMT = el('input', { type:'text', class:'input md:col-span-2', value: p.meta_title, maxlength:'70', placeholder:'SEO title (optional, defaults to post title)' });
  const eMD = el('textarea', { class:'input md:col-span-2', rows:'2' }, p.meta_description);
  seoGrid.appendChild(withLabel('Meta title (SEO)', eMT));
  seoGrid.appendChild(withLabel('Meta description (SEO)', eMD));
  main.appendChild(el('details', { class:'card p-4 mt-5' }, [
    el('summary', { class:'cursor-pointer text-[13px] font-semibold uppercase tracking-[0.08em]', style:'color:var(--stone-500)' }, 'SEO (meta title + description)'),
    el('div', { class:'mt-3' }, [seoGrid]),
  ]));

  // Save / archive
  const saveBtn = el('button', { class:'btn btn-primary' }, 'Save');
  const archiveBtn = el('button', { class:'btn', style:'color:#b53d2b' }, 'Archive post');
  saveBtn.addEventListener('click', async () => {
    const title = eTitle.value.trim(); const slug = eSlug.value.trim(); const date = eDate.value.trim();
    if (!title || !slug || !date) { toast('Title, slug and date are required.', 'error'); return; }
    saveBtn.textContent = 'Saving\u2026'; saveBtn.disabled = true;
    const payload = {
      title, slug, date, category: eCat.value,
      updated: eUpd.value.trim() || null,
      image: eImg.value.trim(), image_alt: eAlt.value.trim(),
      description: eDesc.value, body: eBody.value,
      meta_title: eMT.value.trim(), meta_description: eMD.value.trim(),
      published: cb.checked,
      sort_order: p.sort_order,
    };
    const r2 = await api('/api/posts/' + postId, { method:'PATCH', body: JSON.stringify(payload) });
    saveBtn.textContent = 'Save'; saveBtn.disabled = false;
    if (r2.ok) toast('Saved.'); else { const err = await r2.json().catch(() => ({})); toast('Save failed' + (err?.error ? ': ' + err.error : ''), 'error'); }
  });
  archiveBtn.addEventListener('click', async () => {
    if (!confirm('Archive post "' + p.title + '"? It will stop showing on the live site after the next Publish.')) return;
    const r2 = await api('/api/posts/' + postId, { method:'DELETE' });
    if (r2.ok) renderBlogManager(main); else toast('Archive failed', 'error');
  });
  main.appendChild(el('div', { class:'flex gap-2 mt-5' }, [saveBtn, el('div', { style:'flex:1' }), archiveBtn]));
}

function withLabel(label, input) {
  const wrap = el('label', { class:'block' });
  wrap.appendChild(el('span', { class:'label' }, label.toUpperCase()));
  wrap.appendChild(input);
  return wrap;
}

function renderComingSoon(main, tabId) {
  main.innerHTML = '';
  const meta = COMING_SOON[tabId] || { title:'Coming soon', copy:'Tell Claude to prioritise this section and it will be wired up on the next build.' };
  const card = el('div', { class:'placeholder-card' }, [
    el('div', { class:'icon' }, '\u26A1'),
    el('p', { class:'text-[11px] font-semibold uppercase tracking-[0.18em]', style:'color:var(--ember)' }, 'Queued for the next build'),
    el('h2', { class:'font-display text-[24px] mt-2' }, meta.title),
    el('p', { class:'text-stone-600 text-[14px] mt-3 leading-relaxed' }, meta.copy),
    el('p', { class:'text-[12px] text-stone-500 mt-5' }, 'Ask Claude in chat to build this section and it will be live next time you log in.'),
  ]);
  main.appendChild(card);
}

// ═════════════════════════════════════════════════
// GLOBAL SEO & TRACKING
// ═════════════════════════════════════════════════

const CUSTOM_EVENT_SPECS = [
  { key:'view_item',      fires:'Product detail page loads',             status:'live' },
  { key:'select_item',    fires:'Product card clicked from a listing',   status:'live' },
  { key:'view_item_list', fires:'Category page loads',                   status:'live' },
  { key:'generate_lead',  fires:'Inquiry form submitted successfully',   status:'live' },
  { key:'form_start',     fires:'First field of an inquiry form touched',status:'pending' },
  { key:'form_submit',    fires:'Submit clicked (success or failure)',   status:'live' },
  { key:'file_download',  fires:'Resource catalog PDF downloaded',       status:'pending' },
];

async function renderSiteContent(main) {
  main.innerHTML = '<p class="text-stone-500 text-[13px]">Loading\u2026</p>';
  const r = await api('/api/pages/_site');
  if (!r.ok) { main.innerHTML = '<p style="color:#b53d2b">Could not load site content.</p>'; return; }
  const page = await r.json();
  const s = Object.assign({
    brand:'', company:'', domain:'', tagline:'',
    address_lines:[], phones:[], email:'', hours:'', map_embed_src:'',
    material_disclaimer:'',
    social_links:[],
    default_meta_title:'', default_meta_description:'',
  }, page.sections || {});

  main.innerHTML = '';
  main.appendChild(el('div', { class:'mb-6' }, [
    el('h2', { class:'font-display text-[26px]' }, 'Site content'),
    el('p', { class:'text-stone-500 text-[14px] mt-1' }, 'Brand, contact block, footer and social links shown on every page of panelart.in. Save \u2192 Publish to push changes live.'),
  ]));

  function labeledInput(labelText, value, placeholder) {
    const i = el('input', { class:'w-full border rounded px-3 py-2 text-[14px]', value: value || '', placeholder: placeholder || '' });
    const wrap = el('label', { class:'block' }, [
      el('div', { class:'text-[12px] font-semibold uppercase tracking-wider text-stone-600 mb-1' }, labelText),
      i,
    ]);
    return { wrap, input: i };
  }
  function labeledTextarea(labelText, value, rows) {
    const ta = el('textarea', { class:'w-full border rounded px-3 py-2 text-[14px] font-mono', rows: String(rows || 3) }, value || '');
    const wrap = el('label', { class:'block' }, [
      el('div', { class:'text-[12px] font-semibold uppercase tracking-wider text-stone-600 mb-1' }, labelText),
      ta,
    ]);
    return { wrap, input: ta };
  }
  function listEditor(labelText, items, placeholder) {
    const container = el('div', { class:'space-y-2' });
    const state = (items || []).map(String);
    function redraw() {
      container.innerHTML = '';
      state.forEach((val, idx) => {
        const row = el('div', { class:'flex gap-2' });
        const inp = el('input', { class:'flex-1 border rounded px-3 py-2 text-[14px]', value: val, placeholder: placeholder || '' });
        inp.addEventListener('input', () => { state[idx] = inp.value; });
        const rm = el('button', { type:'button', class:'px-3 py-2 border rounded text-[12px] text-stone-600 hover:bg-stone-100' }, 'Remove');
        rm.addEventListener('click', () => { state.splice(idx, 1); redraw(); });
        row.appendChild(inp); row.appendChild(rm);
        container.appendChild(row);
      });
      const add = el('button', { type:'button', class:'px-3 py-2 border border-dashed rounded text-[12px] text-stone-600 hover:bg-stone-100' }, '+ Add');
      add.addEventListener('click', () => { state.push(''); redraw(); });
      container.appendChild(add);
    }
    redraw();
    const wrap = el('label', { class:'block' }, [
      el('div', { class:'text-[12px] font-semibold uppercase tracking-wider text-stone-600 mb-1' }, labelText),
      container,
    ]);
    return { wrap, get: () => state.filter((v) => v.trim() !== '') };
  }
  function socialEditor(items) {
    const container = el('div', { class:'space-y-2' });
    const state = (items || []).map((x) => ({ label: String(x && x.label || ''), href: String(x && x.href || '') }));
    function redraw() {
      container.innerHTML = '';
      state.forEach((val, idx) => {
        const row = el('div', { class:'flex gap-2' });
        const lab = el('input', { class:'w-40 border rounded px-3 py-2 text-[14px]', value: val.label, placeholder: 'Instagram' });
        const href = el('input', { class:'flex-1 border rounded px-3 py-2 text-[14px]', value: val.href, placeholder: 'https://instagram.com/stoneart' });
        lab.addEventListener('input', () => { state[idx].label = lab.value; });
        href.addEventListener('input', () => { state[idx].href = href.value; });
        const rm = el('button', { type:'button', class:'px-3 py-2 border rounded text-[12px] text-stone-600 hover:bg-stone-100' }, 'Remove');
        rm.addEventListener('click', () => { state.splice(idx, 1); redraw(); });
        row.appendChild(lab); row.appendChild(href); row.appendChild(rm);
        container.appendChild(row);
      });
      const add = el('button', { type:'button', class:'px-3 py-2 border border-dashed rounded text-[12px] text-stone-600 hover:bg-stone-100' }, '+ Add social link');
      add.addEventListener('click', () => { state.push({ label:'', href:'' }); redraw(); });
      container.appendChild(add);
    }
    redraw();
    const wrap = el('label', { class:'block' }, [
      el('div', { class:'text-[12px] font-semibold uppercase tracking-wider text-stone-600 mb-1' }, 'Social links'),
      container,
    ]);
    return { wrap, get: () => state.filter((v) => v.label.trim() !== '' && v.href.trim() !== '') };
  }

  // Brand block
  main.appendChild(sectionHeader('BRAND'));
  const brandCard = el('div', { class:'card p-6 mb-8 grid grid-cols-1 md:grid-cols-2 gap-5' });
  const fBrand   = labeledInput('Brand name', s.brand, 'STONEART');
  const fCompany = labeledInput('Legal company name', s.company, 'Panelart Decor Pvt Ltd');
  const fDomain  = labeledInput('Domain (no https://)', s.domain, 'panelart.in');
  const fTagline = labeledInput('Tagline', s.tagline, 'Natural stone, reimagined for architecture.');
  brandCard.appendChild(fBrand.wrap); brandCard.appendChild(fCompany.wrap);
  brandCard.appendChild(fDomain.wrap); brandCard.appendChild(fTagline.wrap);
  main.appendChild(brandCard);

  // Contact block
  main.appendChild(sectionHeader('CONTACT'));
  const contactCard = el('div', { class:'card p-6 mb-8 space-y-5' });
  const fAddr  = listEditor('Address lines (one per row)', s.address_lines, 'Street or suite line');
  const fPhone = listEditor('Phone numbers (one per row)', s.phones, '+91 33 4066 0166');
  const row1 = el('div', { class:'grid grid-cols-1 md:grid-cols-2 gap-5' });
  const fEmail = labeledInput('Contact email', s.email, 'global@panelart.in');
  const fHours = labeledInput('Business hours', s.hours, 'Monday \u2013 Saturday \u00b7 10:00 AM \u2013 6:30 PM');
  row1.appendChild(fEmail.wrap); row1.appendChild(fHours.wrap);
  const fMap = labeledTextarea('Google Maps embed URL', s.map_embed_src, 2);
  contactCard.appendChild(fAddr.wrap);
  contactCard.appendChild(fPhone.wrap);
  contactCard.appendChild(row1);
  contactCard.appendChild(fMap.wrap);
  main.appendChild(contactCard);

  // Social
  main.appendChild(sectionHeader('SOCIAL'));
  const socialCard = el('div', { class:'card p-6 mb-8' });
  const fSocial = socialEditor(s.social_links);
  socialCard.appendChild(fSocial.wrap);
  main.appendChild(socialCard);

  // Footer disclaimer
  main.appendChild(sectionHeader('LEGAL / DISCLAIMER'));
  const dCard = el('div', { class:'card p-6 mb-8' });
  const fDisc = labeledTextarea('Material disclaimer (shown on product + contact pages)', s.material_disclaimer, 3);
  dCard.appendChild(fDisc.wrap);
  main.appendChild(dCard);

  // Site-wide SEO defaults
  main.appendChild(sectionHeader('SEO DEFAULTS'));
  const seoCard = el('div', { class:'card p-6 mb-8 space-y-5' });
  const fMetaT = labeledInput('Homepage meta title', s.default_meta_title, '');
  const fMetaD = labeledTextarea('Homepage meta description', s.default_meta_description, 2);
  seoCard.appendChild(fMetaT.wrap); seoCard.appendChild(fMetaD.wrap);
  main.appendChild(seoCard);

  // Save bar
  const saveBar = el('div', { class:'flex items-center gap-3' });
  const saveBtn = el('button', { type:'button', class:'px-5 py-2.5 bg-ember text-white rounded text-[13px] font-semibold uppercase tracking-wider hover:bg-ember-dark' }, 'Save site content');
  const savedNote = el('span', { class:'text-[12px] text-stone-500' }, '');
  saveBar.appendChild(saveBtn); saveBar.appendChild(savedNote);
  main.appendChild(saveBar);

  saveBtn.addEventListener('click', async () => {
    saveBtn.disabled = true; saveBtn.textContent = 'Saving\u2026';
    const sections = {
      brand: fBrand.input.value.trim(),
      company: fCompany.input.value.trim(),
      domain: fDomain.input.value.trim(),
      tagline: fTagline.input.value.trim(),
      address_lines: fAddr.get(),
      phones: fPhone.get(),
      email: fEmail.input.value.trim(),
      hours: fHours.input.value.trim(),
      map_embed_src: fMap.input.value.trim(),
      material_disclaimer: fDisc.input.value.trim(),
      social_links: fSocial.get(),
      default_meta_title: fMetaT.input.value.trim(),
      default_meta_description: fMetaD.input.value.trim(),
    };
    const resp = await api('/api/pages/_site', { method:'PATCH', body: JSON.stringify({ sections }) });
    saveBtn.disabled = false; saveBtn.textContent = 'Save site content';
    if (resp.ok) { savedNote.textContent = 'Saved. Click Publish to deploy.'; toast('Site content saved.'); }
    else { savedNote.textContent = 'Save failed.'; toast('Save failed.', 'error'); }
  });
}

async function renderPublishSetup(main) {
  main.innerHTML = '<p class="text-stone-500 text-[13px]">Loading\u2026</p>';
  const r = await api('/api/settings/deploy_hook_url');
  const current = r.ok ? ((await r.json()).value?.url || '') : '';

  main.innerHTML = '';
  const header = el('div', { class:'mb-6' }, [
    el('p', { class:'text-[11px] font-semibold uppercase tracking-[0.08em]', style:'color:var(--stone-500)' }, 'PUBLISH SETUP'),
    el('h2', { class:'font-display text-[26px] mt-1' }, 'How the Publish button reaches the live site'),
    el('p', { class:'text-stone-500 text-[13px] mt-1' }, 'One-time setup. After this is saved, clicking Publish rebuilds and deploys panelart.in in ~1\u20132 minutes.'),
  ]);
  main.appendChild(header);

  const steps = el('div', { class:'card p-6 mb-6 text-[14px] leading-relaxed', style:'max-width:64rem' }, [
    el('p', { class:'font-semibold text-stone-900 mb-3' }, 'Get the deploy hook URL from Cloudflare (once):'),
    el('ol', { class:'list-decimal pl-6 space-y-2 text-stone-700' }, [
      el('li', {}, 'Open the Cloudflare dashboard \u2192 Workers & Pages \u2192 stone-art-website.'),
      el('li', {}, 'Settings tab \u2192 Build \u2192 Connect \u2192 authorize GitHub \u2192 pick dgtmkt-blip/stone-art-website \u2192 branch redesign-v2.'),
      el('li', {}, 'Build command: npm install && npm run build'),
      el('li', {}, 'Deploy command: npx wrangler deploy'),
      el('li', {}, 'Add build variable DATABASE_URL (copy from the Worker\u2019s own Variables tab).'),
      el('li', {}, 'Save \u2192 scroll down to Deploy hooks \u2192 Create hook \u201cadmin-publish\u201d \u2192 copy the URL.'),
      el('li', {}, 'Paste the URL below and click Save.'),
    ]),
  ]);
  main.appendChild(steps);

  const card = el('div', { class:'card p-6', style:'max-width:48rem' });
  card.appendChild(el('label', { class:'label' }, 'CLOUDFLARE DEPLOY HOOK URL'));
  const input = el('input', { class:'input', type:'url', placeholder:'https://api.cloudflare.com/client/v4/pages/webhooks/deploy_hooks/\u2026' });
  input.value = current;
  card.appendChild(input);
  card.appendChild(el('p', { class:'text-[12px] text-stone-500 mt-2' }, 'Stored in the database. The Publish button POSTs here when you click it.'));

  const row = el('div', { class:'flex gap-3 mt-5' });
  const saveBtn = el('button', { class:'btn btn-primary' }, 'Save');
  const testBtn = el('button', { class:'btn btn-ghost' }, 'Save & fire a test deploy');
  row.appendChild(saveBtn);
  row.appendChild(testBtn);
  card.appendChild(row);
  main.appendChild(card);

  const save = async () => {
    const v = input.value.trim();
    const r2 = await api('/api/settings/deploy_hook_url', { method:'PUT', body: JSON.stringify({ value: { url: v } }) });
    if (!r2.ok) { toast('Could not save \u2014 try again.', 'error'); return false; }
    toast(v ? 'Saved.' : 'Cleared.');
    return true;
  };

  saveBtn.addEventListener('click', async () => { saveBtn.disabled = true; await save(); saveBtn.disabled = false; });
  testBtn.addEventListener('click', async () => {
    testBtn.disabled = true; testBtn.textContent = 'Saving\u2026';
    if (!(await save())) { testBtn.disabled = false; testBtn.textContent = 'Save & fire a test deploy'; return; }
    testBtn.textContent = 'Firing\u2026';
    const r3 = await api('/api/publish', { method:'POST' });
    testBtn.disabled = false; testBtn.textContent = 'Save & fire a test deploy';
    if (r3.ok) toast('Test deploy fired. Live in ~1\u20132 min.');
    else {
      const err = await r3.json().catch(() => ({}));
      toast('Test failed: ' + (err.error || 'unknown'), 'error');
    }
  });
}

async function renderGlobalSeoPlaceholder(main) {
  main.innerHTML = '<p class="text-stone-500 text-[13px]">Loading…</p>';
  const [sRes, stRes, rRes] = await Promise.all([
    api('/api/settings/global_seo'),
    api('/api/sitemap/stats'),
    api('/api/redirects'),
  ]);
  if (!sRes.ok) { main.innerHTML = '<p style="color:#b53d2b">Could not load settings.</p>'; return; }
  const settings = (await sRes.json()).value || {};
  const stats = stRes.ok ? await stRes.json() : { products:0, pages:0, categories:0, total:0 };
  const redirects = rRes.ok ? (await rRes.json()).rows : [];

  const draft = Object.assign({
    gtm_id:'', ga4_id:'', meta_pixel_id:'', default_og_image:'',
    head_scripts:'', body_scripts:'', footer_scripts:'',
    robots_txt:'User-agent: *\\nAllow: /\\nSitemap: https://panelart.in/sitemap.xml',
    noindex_site:false,
    search_console_verification:'', bing_verification:'',
  }, settings);

  main.innerHTML = '';

  // Header + intro callout
  main.appendChild(el('div', { class:'mb-6' }, [
    el('div', { class:'flex items-center gap-3' }, [
      el('h2', { class:'font-display text-[26px]' }, 'Global SEO & Tracking'),
      el('span', { class:'pill pill-new' }, 'NEW'),
    ]),
    el('p', { class:'text-stone-500 text-[14px] mt-1' }, 'One sitewide record \u2014 tracking IDs, injected scripts, crawl files and redirects.'),
  ]));
  main.appendChild(el('div', { class:'mb-8 p-4 border border-blue-100 bg-blue-50 rounded', style:'border-color:#dbeafe;background:#eff6ff' }, [
    el('p', { class:'text-[12px] font-semibold', style:'color:#1e40af' }, '\u25C6  Why this screen exists'),
    el('p', { class:'text-[13px] mt-1 leading-relaxed', style:'color:#1e3a8a' },
      'Until today admin.panelart.in had no sitewide settings beyond product copy. This screen adds GTM / GA4 / Meta Pixel IDs, header / body / footer script injection, editable robots.txt, live sitemap stats, and a 301 / 302 redirect map. All of it is read by the main Cloudflare Worker on every request, so changes go live the moment you save.'),
  ]));

  // ── Tracking IDs
  main.appendChild(sectionHeader('TRACKING IDS'));
  const tCard = el('div', { class:'card p-6 mb-8' });
  const tGrid = el('div', { class:'grid grid-cols-1 md:grid-cols-2 gap-5' });
  tGrid.appendChild(fieldInput('Google Tag Manager container ID', draft.gtm_id, 'GTM-XXXXXXX', v => draft.gtm_id = v));
  tGrid.appendChild(fieldInput('GA4 Measurement ID',              draft.ga4_id,  'G-XXXXXXXXXX', v => draft.ga4_id = v));
  tGrid.appendChild(fieldInput('Meta Pixel ID',                   draft.meta_pixel_id, 'e.g. 1234567890123456', v => draft.meta_pixel_id = v));
  tGrid.appendChild(fieldInput('Default OG image URL (1200\u00D7630)', draft.default_og_image, 'https://panelart.in/og-default.jpg', v => draft.default_og_image = v));
  tCard.appendChild(tGrid);
  main.appendChild(tCard);

  // ── Code injection
  main.appendChild(sectionHeader('CODE INJECTION'));
  const cCard = el('div', { class:'card p-6 mb-8' });
  cCard.appendChild(fieldTextarea('Header scripts \u2014 injected just before &lt;/head&gt;', draft.head_scripts, '<!-- GTM head snippet, verification meta tags -->', 5, v => draft.head_scripts = v));
  cCard.appendChild(el('div', { class:'mt-4' }, [
    fieldTextarea('Body scripts \u2014 injected right after &lt;body&gt;', draft.body_scripts, '<!-- GTM noscript iframe -->', 3, v => draft.body_scripts = v),
  ]));
  cCard.appendChild(el('div', { class:'mt-4' }, [
    fieldTextarea('Footer scripts \u2014 injected just before &lt;/body&gt;', draft.footer_scripts, '<!-- chat widgets, late-loading pixels -->', 3, v => draft.footer_scripts = v),
  ]));
  cCard.appendChild(el('p', { class:'text-[11px] mt-3', style:'color:var(--stone-500)' }, '\uD83D\uDD12  Admin-only field, same blast radius as GTM\u2019s own Custom HTML tag \u2014 treat it as powerful, and gated.'));
  main.appendChild(cCard);

  // ── Crawling & indexing
  main.appendChild(sectionHeader('CRAWLING & INDEXING'));
  const crCard = el('div', { class:'card p-6 mb-8 grid grid-cols-1 lg:grid-cols-2 gap-6' });
  // robots.txt
  const robotsCol = el('div', {});
  robotsCol.appendChild(el('div', { class:'flex items-center gap-2 mb-2' }, [
    el('span', { class:'text-[13px] font-semibold' }, 'robots.txt'),
    el('span', { class:'pill pill-new' }, 'LIVE'),
  ]));
  const robotsTa = el('textarea', { class:'textarea font-mono text-[12px]', rows:'6', style:'font-family:ui-monospace,monospace' }, draft.robots_txt);
  robotsTa.addEventListener('input', () => draft.robots_txt = robotsTa.value);
  robotsCol.appendChild(robotsTa);
  robotsCol.appendChild(el('p', { class:'text-[11px] mt-2', style:'color:var(--stone-500)' }, 'Served at https://panelart.in/robots.txt by the main worker, no rebuild needed.'));
  // Sitemap stats
  const sitemapCol = el('div', {});
  sitemapCol.appendChild(el('div', { class:'flex items-center gap-2 mb-2' }, [
    el('span', { class:'text-[13px] font-semibold' }, 'sitemap.xml'),
    el('span', { class:'pill pill-new' }, 'LIVE'),
  ]));
  const sitemapInfo = el('div', { class:'card p-4 border border-stone-200' });
  const statRow = (k, v, right) => el('div', { class:'flex items-center justify-between py-1 text-[13px] border-b border-dashed border-stone-100' }, [
    el('span', { class:'text-stone-500' }, k),
    el('span', right ? { class:'font-semibold', style:'color:#2a6b2d' } : {}, v),
  ]);
  sitemapInfo.appendChild(statRow('Status', 'Auto-generated', true));
  sitemapInfo.appendChild(statRow('URLs included', stats.products + ' products \u00B7 ' + stats.categories + ' categories \u00B7 ' + stats.pages + ' pages'));
  sitemapInfo.appendChild(statRow('Last generated', 'on every request'));
  const regenWrap = el('div', { class:'mt-3' });
  const regenBtn = el('button', { class:'btn btn-ghost border border-stone-300 text-[12px]' }, '\u21BB  Refresh counts');
  regenBtn.addEventListener('click', async () => {
    regenBtn.textContent = 'Refreshing\u2026';
    const r = await api('/api/sitemap/stats'); if (!r.ok) { toast('Refresh failed.', 'error'); regenBtn.textContent = '\u21BB  Refresh counts'; return; }
    const d = await r.json();
    toast('Sitemap now lists ' + d.total + ' URLs.');
    regenBtn.textContent = '\u21BB  Refresh counts';
    renderGlobalSeoPlaceholder(main); // simplest re-render
  });
  regenWrap.appendChild(regenBtn);
  sitemapCol.appendChild(sitemapInfo); sitemapCol.appendChild(regenWrap);

  crCard.appendChild(robotsCol); crCard.appendChild(sitemapCol);
  main.appendChild(crCard);

  // Verifications
  main.appendChild(sectionHeader('SEARCH ENGINE VERIFICATION'));
  const vCard = el('div', { class:'card p-6 mb-8 grid grid-cols-1 md:grid-cols-2 gap-5' });
  vCard.appendChild(fieldInput('Google Search Console verification', draft.search_console_verification, 'google-site-verification=\u2026', v => draft.search_console_verification = v));
  vCard.appendChild(fieldInput('Bing Webmaster verification',        draft.bing_verification,           'msvalidate.01=\u2026',          v => draft.bing_verification = v));
  main.appendChild(vCard);

  // Noindex toggle
  const noidxCard = el('div', { class:'card p-5 mb-8 flex items-center gap-4' });
  const noidxBox = el('input', { type:'checkbox', class:'w-5 h-5' }); noidxBox.checked = !!draft.noindex_site;
  noidxBox.addEventListener('change', () => draft.noindex_site = noidxBox.checked);
  const noidxLabel = el('label', { class:'flex-1' }, [
    el('p', { class:'text-[13px] font-semibold' }, 'Noindex the entire site'),
    el('p', { class:'text-[12px] text-stone-500 mt-1' }, 'Injects <meta name="robots" content="noindex,nofollow"> on every page. Use while staging a redesign; uncheck before launch.'),
  ]);
  noidxLabel.insertBefore(noidxBox, noidxLabel.firstChild);
  noidxCard.appendChild(noidxLabel);
  main.appendChild(noidxCard);

  // ── Redirects
  main.appendChild(sectionHeader('REDIRECTS', 'NEW'));
  const rCard = el('div', { class:'card p-6 mb-8' });
  const rHeader = el('div', { class:'flex items-center justify-between mb-4' }, [
    el('h4', { class:'text-[13px] font-semibold' }, '301 / 302 redirect map'),
    (() => { const b = el('button', { class:'btn btn-primary text-[12px]' }, '+ Add redirect'); b.addEventListener('click', () => openRedirectDialog(main)); return b; })(),
  ]);
  rCard.appendChild(rHeader);
  if (!redirects.length) {
    rCard.appendChild(el('p', { class:'text-center text-stone-500 text-[13px] py-8' }, 'No redirects yet. Add one when you change a product or page slug.'));
  } else {
    const table = el('table', { class:'w-full text-[13px]' });
    table.innerHTML = '<thead class="text-[11px] font-semibold uppercase tracking-[0.08em]" style="color:var(--stone-500)"><tr><th class="text-left py-2 border-b border-stone-200">From</th><th class="text-left py-2 border-b border-stone-200">To</th><th class="text-left py-2 border-b border-stone-200">Status</th><th class="text-left py-2 border-b border-stone-200">Hits</th><th class="border-b border-stone-200"></th></tr></thead>';
    const tbody = el('tbody');
    redirects.forEach(rd => {
      const tr = el('tr');
      tr.innerHTML =
        '<td class="py-2 border-b border-stone-100"><code class="text-[12px]">' + esc(rd.source_path) + '</code></td>' +
        '<td class="py-2 border-b border-stone-100"><code class="text-[12px]">' + esc(rd.target_path) + '</code></td>' +
        '<td class="py-2 border-b border-stone-100">' + esc(String(rd.status_code)) + '</td>' +
        '<td class="py-2 border-b border-stone-100">' + esc(String(rd.hit_count)) + '</td>' +
        '<td class="py-2 border-b border-stone-100 text-right"></td>';
      const removeBtn = el('button', { class:'text-[12px] text-stone-500 hover:text-red-600 underline' }, 'Remove');
      removeBtn.addEventListener('click', async () => {
        if (!confirm('Remove this redirect? From ' + rd.source_path + ' \u2192 ' + rd.target_path)) return;
        const r = await api('/api/redirects/' + rd.id, { method:'DELETE' });
        if (r.ok) { toast('Removed.'); renderGlobalSeoPlaceholder(main); }
        else toast('Remove failed.', 'error');
      });
      tr.lastChild.appendChild(removeBtn);
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    rCard.appendChild(table);
  }
  rCard.appendChild(el('p', { class:'text-[11px] mt-3', style:'color:var(--stone-500)' }, 'Protects already-indexed / shared URLs whenever a slug is edited for SEO.'));
  main.appendChild(rCard);

  // ── GA4 custom events (read-only display)
  main.appendChild(sectionHeader('GA4 DATA LAYER STATUS'));
  const eCard = el('div', { class:'card p-6 mb-8' });
  eCard.appendChild(el('div', { class:'flex items-center justify-between mb-4' }, [
    el('h4', { class:'text-[13px] font-semibold' }, 'Custom events'),
    el('p', { class:'text-[11px]', style:'color:var(--stone-500)' }, 'read-only \u2014 implemented by the frontend, shown here for visibility'),
  ]));
  const etable = el('table', { class:'w-full text-[13px]' });
  etable.innerHTML = '<thead class="text-[11px] font-semibold uppercase tracking-[0.08em]" style="color:var(--stone-500)"><tr><th class="text-left py-2 border-b border-stone-200">Event</th><th class="text-left py-2 border-b border-stone-200">Fires when</th><th class="text-left py-2 border-b border-stone-200">Status</th></tr></thead>';
  const etbody = el('tbody');
  CUSTOM_EVENT_SPECS.forEach(evt => {
    const statusPill = evt.status === 'live'
      ? '<span class="pill" style="background:#eaf5ea;color:#2a6b2d">Live</span>'
      : '<span class="pill" style="background:#fff4d6;color:#8c6c0b">Pending</span>';
    etbody.innerHTML +=
      '<tr><td class="py-2 border-b border-stone-100"><code class="text-[12px]">' + esc(evt.key) + '</code></td>' +
      '<td class="py-2 border-b border-stone-100">' + esc(evt.fires) + '</td>' +
      '<td class="py-2 border-b border-stone-100">' + statusPill + '</td></tr>';
  });
  etable.appendChild(etbody);
  eCard.appendChild(etable);
  main.appendChild(eCard);

  // ── Footer: Save / Cancel
  const footer = el('div', { class:'flex items-center justify-end gap-3 pt-6 border-t border-stone-200 mb-10' });
  const cancelBtn = el('button', { class:'btn btn-ghost border border-stone-300' }, 'Cancel');
  cancelBtn.addEventListener('click', () => renderGlobalSeoPlaceholder(main));
  const saveBtn = el('button', { class:'btn btn-primary' }, 'Save settings');
  saveBtn.addEventListener('click', async () => {
    saveBtn.textContent = 'Saving\u2026'; saveBtn.disabled = true;
    const r = await api('/api/settings/global_seo', { method:'PUT', body: JSON.stringify({ value: draft }) });
    saveBtn.textContent = 'Save settings'; saveBtn.disabled = false;
    if (r.ok) toast('Settings saved. Live immediately on panelart.in.'); else toast('Save failed.', 'error');
  });
  footer.appendChild(cancelBtn); footer.appendChild(saveBtn);
  main.appendChild(footer);
}

function sectionHeader(label, badge) {
  const w = el('div', { class:'flex items-center gap-2 mb-3 mt-4 text-[11px] font-semibold uppercase tracking-[0.1em]', style:'color:var(--stone-500)' });
  w.appendChild(el('span', {}, label));
  if (badge) w.appendChild(el('span', { class:'pill pill-new' }, badge));
  return w;
}

function fieldInput(label, value, placeholder, onChange) {
  const w = el('div', {});
  w.appendChild(el('label', { class:'label' }, label));
  const i = el('input', { type:'text', class:'input', value: value || '', placeholder: placeholder || '' });
  i.addEventListener('input', () => onChange(i.value));
  w.appendChild(i); return w;
}
function fieldTextarea(labelHtml, value, placeholder, rows, onChange) {
  const w = el('div', {});
  const lab = el('label', { class:'label', html: labelHtml });
  w.appendChild(lab);
  const t = el('textarea', { class:'textarea font-mono text-[12px]', rows:String(rows), style:'font-family:ui-monospace,monospace', placeholder: placeholder || '' }, value || '');
  t.addEventListener('input', () => onChange(t.value));
  w.appendChild(t); return w;
}

function openRedirectDialog(main) {
  const draft = { source_path:'', target_path:'', status_code:301, note:'' };
  const backdrop = el('div', { class:'fixed inset-0 z-50 bg-stone-900/60 flex items-center justify-center p-4' });
  const dialog = el('div', { class:'bg-white w-full max-w-lg p-6 shadow-2xl rounded' });
  dialog.appendChild(el('h3', { class:'font-display text-[20px] mb-4' }, 'Add redirect'));
  const f1 = fieldInput('From (old path)',        '', '/products/natural-stone/old-slug', v => draft.source_path = v);
  const f2 = fieldInput('To (new path or URL)',   '', '/products/natural-stone/new-slug', v => draft.target_path = v);
  const f3 = (() => {
    const w = el('div', {}); w.appendChild(el('label', { class:'label' }, 'HTTP status'));
    const s = el('select', { class:'select' });
    [[301,'301 Moved Permanently (recommended for SEO)'], [302,'302 Found (temporary)'], [307,'307 Temporary (preserves method)'], [308,'308 Permanent (preserves method)']].forEach(([v, l]) => {
      const o = el('option', { value:String(v) }, l); if (v === 301) o.setAttribute('selected',''); s.appendChild(o);
    });
    s.addEventListener('change', () => draft.status_code = parseInt(s.value, 10));
    w.appendChild(s); return w;
  })();
  const f4 = fieldInput('Internal note (optional)', '', 'e.g. renamed for SEO on 2026-12-24', v => draft.note = v);
  dialog.appendChild(f1); dialog.appendChild(el('div', { class:'mt-4' }, f2)); dialog.appendChild(el('div', { class:'mt-4' }, f3)); dialog.appendChild(el('div', { class:'mt-4' }, f4));
  const actions = el('div', { class:'flex justify-end gap-3 mt-6' });
  const cancel = el('button', { class:'btn btn-ghost' }, 'Cancel'); cancel.addEventListener('click', () => backdrop.remove());
  const save = el('button', { class:'btn btn-primary' }, 'Add redirect');
  save.addEventListener('click', async () => {
    save.textContent = 'Adding\u2026'; save.disabled = true;
    const r = await api('/api/redirects', { method:'POST', body: JSON.stringify(draft) });
    if (r.ok) { toast('Redirect added.'); backdrop.remove(); renderGlobalSeoPlaceholder(main); return; }
    const err = await r.json().catch(() => ({ error:'failed' }));
    toast(({ source_and_target_required:'Both From and To are required.', source_and_target_identical:'From and To cannot be the same.', source_already_redirected:'That From path already has a redirect.', invalid_status_code:'Invalid status code.' })[err.error] || 'Save failed.', 'error');
    save.textContent = 'Add redirect'; save.disabled = false;
  });
  actions.appendChild(cancel); actions.appendChild(save); dialog.appendChild(actions);
  backdrop.appendChild(dialog); backdrop.addEventListener('click', e => { if (e.target === backdrop) backdrop.remove(); });
  document.body.appendChild(backdrop);
}

// ═════════════════════════════════════════════════
// LEAD CENTER
// ═════════════════════════════════════════════════
async function renderLeadsTab(main) {
  main.innerHTML = '';
  const toolbar = el('div', { class:'flex items-end justify-between gap-6 mb-5 fade-in' });
  const filters = el('div', { class:'flex items-center gap-2 flex-wrap' });
  for (const s of ['', ...LEAD_STATUSES]) {
    const b = el('button', { class:'btn-chip' + (STATE.leadStatus === s ? ' active' : '') }, s || 'All');
    b.addEventListener('click', () => { STATE.leadStatus = s; renderLeadsTab(main); });
    filters.appendChild(b);
  }
  const right = el('div', { class:'flex items-center gap-3' });
  const search = el('input', { type:'search', placeholder:'Search name, email, message…', class:'input w-72', value: STATE.leadQ });
  search.addEventListener('input', debounce((e) => { STATE.leadQ = e.target.value.trim(); loadLeadRows(main); }, 250));
  const exportBtn = el('button', { class:'btn btn-ghost border border-stone-200' }, 'Export CSV');
  exportBtn.addEventListener('click', () => { window.location.href = '/api/export.csv?table=' + encodeURIComponent(STATE.leadTable); });
  right.appendChild(search); right.appendChild(exportBtn);
  toolbar.appendChild(filters); toolbar.appendChild(right);
  main.appendChild(toolbar);

  const card = el('div', { class:'card scroll-area' });
  const table = el('table', { class:'w-full text-[14px]' });
  const thead = el('thead', { class:'sticky top-0 bg-stone-50 text-[11px] font-semibold uppercase tracking-[0.08em]', style:'color:var(--stone-500)' });
  const tbody = el('tbody'); tbody.id = 'leadBody';
  table.appendChild(thead); table.appendChild(tbody);
  const empty = el('p', { class:'hidden p-12 text-center text-stone-500 text-[14px]', id:'leadEmpty' }, 'No matching records.');
  card.appendChild(table); card.appendChild(empty);
  main.appendChild(card);
  await loadLeadRows(main);
}

async function loadLeadRows(main) {
  const tbody = $('leadBody'); if (!tbody) return;
  tbody.innerHTML = '<tr><td class="p-10 text-center text-stone-500 text-[13px]" colspan="7">Loading…</td></tr>';
  const qs = new URLSearchParams();
  if (STATE.leadStatus) qs.set('status', STATE.leadStatus);
  if (STATE.leadQ)      qs.set('q', STATE.leadQ);
  qs.set('includeArchived', STATE.leadStatus === 'archived' ? '1' : '0');
  qs.set('limit', '100');
  const r = await api('/api/' + STATE.leadTable + '?' + qs); if (!r.ok) { tbody.innerHTML = '<tr><td class="p-10 text-center text-[13px]" style="color:#b53d2b" colspan="7">Could not load.</td></tr>'; return; }
  const data = await r.json();
  STATE.leadRows = data.rows || [];
  renderLeadsTable();
  loadStats();
}

function renderLeadsTable() {
  const cols = STATE.leadTable === 'leads'             ? ['when','name','contact','source','subject','preview','status']
            : STATE.leadTable === 'inquiries'         ? ['when','name','contact','source','preview','status']
            :                                     ['when','name','contact','file_label','source','status'];
  const headings = { when:'When', name:'Name', contact:'Email / phone', source:'Source', subject:'Subject', preview:'Message', status:'Status', file_label:'File' };
  const thead = document.querySelector('#main table thead');
  thead.innerHTML = '<tr>' + cols.map(c => '<th class="text-left px-4 py-3">' + esc(headings[c] || c) + '</th>').join('') + '</tr>';
  const tbody = $('leadBody');
  if (!STATE.leadRows.length) { tbody.innerHTML = ''; $('leadEmpty').classList.remove('hidden'); return; }
  $('leadEmpty').classList.add('hidden');
  tbody.innerHTML = STATE.leadRows.map((r, i) => '<tr class="row-click" data-index="' + i + '">' + cols.map(c => '<td class="px-4 py-3 border-t border-stone-100 align-top">' + leadCell(c, r) + '</td>').join('') + '</tr>').join('');
  tbody.querySelectorAll('tr').forEach(tr => tr.addEventListener('click', () => openLeadDrawer(STATE.leadRows[+tr.dataset.index])));
}

function leadCell(col, r) {
  if (col === 'when')       { const d = new Date(r.created_at); return '<div class="whitespace-nowrap">' + esc(d.toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' })) + '</div><div class="text-[12px] text-stone-500">' + esc(d.toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' })) + '</div>'; }
  if (col === 'name')       return '<div class="font-semibold">' + esc(r.name || '—') + '</div>' + (r.company ? '<div class="text-[12px] text-stone-500">' + esc(r.company) + '</div>' : '');
  if (col === 'contact')    return (r.email ? '<div>' + esc(r.email) + '</div>' : '') + (r.phone ? '<div class="text-[12px] text-stone-500">' + esc(r.phone) + '</div>' : (r.email ? '' : '—'));
  if (col === 'source')     return '<span class="text-[12px]">' + esc(r.source || '—') + '</span>';
  if (col === 'subject')    return esc(r.subject || '—');
  if (col === 'preview')    return '<span class="text-stone-700">' + esc((r.message || '').slice(0,90)) + ((r.message || '').length > 90 ? '…' : '') + '</span>';
  if (col === 'file_label') return esc(r.file_label || '—');
  if (col === 'status')     { const s = r.status || 'new'; return '<span class="pill pill-' + esc(s) + '">' + esc(s) + '</span>'; }
  return esc(r[col] || '—');
}

function openLeadDrawer(row) {
  STATE.currentLead = row;
  const kicker = ({ leads:'Lead', inquiries:'Enquiry', 'download-requests':'Download request' })[STATE.leadTable] || '';
  $('drawerKicker').textContent = kicker;
  $('drawerTitle').textContent = row.name || 'Submission';
  $('drawerSubtitle').textContent = new Date(row.created_at).toLocaleString('en-IN', { timeZone:'Asia/Kolkata' }) + ' IST · ' + (row.source || 'unknown source');

  const body = $('drawerBody'); body.innerHTML = '';

  const fields = [];
  ['email','phone','company','city','country','subject','file_label'].forEach(k => {
    if (row[k]) fields.push([k === 'file_label' ? 'File' : k[0].toUpperCase() + k.slice(1), row[k]]);
  });
  const detailsSec = el('section', {}, [
    el('h3', { class:'label mb-3' }, 'Details'),
    el('dl', { class:'grid grid-cols-[120px_1fr] gap-x-4 gap-y-2 text-[14px]', html: fields.length ? fields.map(([k,v]) => '<dt class="text-[12px] font-semibold uppercase tracking-[0.06em]" style="color:var(--stone-500)">' + esc(k) + '</dt><dd>' + esc(v) + '</dd>').join('') : '<dt class="text-stone-500 col-span-2">No extra fields.</dt>' }),
  ]);
  const messageSec = el('section', {}, [
    el('h3', { class:'label mb-3' }, 'Message'),
    el('p', { class:'whitespace-pre-wrap text-[14px] leading-relaxed' }, row.message || '(no message)'),
  ]);
  const statusSec = el('section', {}, [ el('h3', { class:'label mb-3' }, 'Status'), el('div', { class:'flex flex-wrap gap-2', id:'leadStatusChips' }) ]);
  const notesSec = el('section', {}, [
    el('h3', { class:'label mb-3' }, 'Admin notes'),
    el('textarea', { class:'textarea w-full', id:'leadNotes', placeholder:'Internal notes — only visible here' }, row.admin_notes || ''),
    el('p', { class:'text-[11px] mt-2', style:'color:var(--stone-500)', id:'leadSaveState' }, 'Saved automatically.'),
  ]);
  body.appendChild(detailsSec); body.appendChild(messageSec); body.appendChild(statusSec); body.appendChild(notesSec);

  const chips = $('leadStatusChips');
  LEAD_STATUSES.forEach(s => {
    const b = el('button', { class:'btn-chip' + (s === (row.status || 'new') ? ' active' : '') }, s);
    b.addEventListener('click', () => saveLeadStatus(s));
    chips.appendChild(b);
  });
  $('leadNotes').addEventListener('input', debounce(() => saveLeadNotes(), 500));
  openDrawer();
}

async function saveLeadStatus(next) {
  if (!STATE.currentLead) return;
  const r = await api('/api/' + STATE.leadTable + '/' + STATE.currentLead.id, { method:'PATCH', body: JSON.stringify({ status: next }) });
  if (!r.ok) { toast('Could not update status.', 'error'); return; }
  const data = await r.json();
  STATE.currentLead.status = data.row.status;
  STATE.currentLead.archived_at = data.row.archived_at;
  toast('Marked ' + next + '.');
  openLeadDrawer(STATE.currentLead);
  loadLeadRows($('main'));
}

async function saveLeadNotes() {
  if (!STATE.currentLead) return;
  const notes = $('leadNotes').value;
  $('leadSaveState').textContent = 'Saving…';
  const r = await api('/api/' + STATE.leadTable + '/' + STATE.currentLead.id, { method:'PATCH', body: JSON.stringify({ admin_notes: notes }) });
  if (!r.ok) { $('leadSaveState').textContent = 'Save failed.'; return; }
  STATE.currentLead.admin_notes = notes;
  $('leadSaveState').textContent = 'Saved.';
}

// ═════════════════════════════════════════════════
// PRODUCTS
// ═════════════════════════════════════════════════
async function renderProductsTab(main) {
  main.innerHTML = '';
  const toolbar = el('div', { class:'flex items-end justify-between gap-6 mb-5 fade-in' });
  const filters = el('div', { class:'flex items-center gap-2 flex-wrap' });
  // Filter chips pull from the live attributes cache; falls back to the two shipping
  // categories if the cache hasn't loaded yet, so the chips always show at least
  // "All / Natural Stone / Poly Stone".
  const dynCats = (ATTR_CACHE['category'] || [{slug:'natural-stone',label:'Natural Stone'},{slug:'poly-stone',label:'Poly Stone'}]).map(a => [a.slug, a.label]);
  const catOptions = [['','All'], ...dynCats];
  catOptions.forEach(([val, label]) => {
    const b = el('button', { class:'btn-chip' + (STATE.productCategory === val ? ' active' : '') }, label);
    b.addEventListener('click', () => { STATE.productCategory = val; renderProductsTab(main); });
    filters.appendChild(b);
  });
  const right = el('div', { class:'flex items-center gap-3' });
  const search = el('input', { type:'search', placeholder:'Search name, code, collection…', class:'input w-72', value: STATE.productQ });
  search.addEventListener('input', debounce((e) => { STATE.productQ = e.target.value.trim(); loadProducts(); }, 250));
  const newBtn = el('button', { class:'btn btn-primary' }, '+ New product');
  newBtn.addEventListener('click', () => openProductDrawer(null));
  right.appendChild(search); right.appendChild(newBtn);
  toolbar.appendChild(filters); toolbar.appendChild(right);
  main.appendChild(toolbar);

  const card = el('div', { class:'card scroll-area' });
  const table = el('table', { class:'w-full text-[14px]' });
  table.innerHTML = '<thead class="sticky top-0 bg-stone-50 text-[11px] font-semibold uppercase tracking-[0.08em]" style="color:var(--stone-500)">' +
    '<tr><th class="text-left px-4 py-3 w-16"></th><th class="text-left px-4 py-3">Product</th><th class="text-left px-4 py-3">Collection</th><th class="text-left px-4 py-3">Colour</th><th class="text-left px-4 py-3">Code</th><th class="text-left px-4 py-3"></th></tr></thead><tbody id="productBody"></tbody>';
  const empty = el('p', { class:'hidden p-12 text-center text-stone-500 text-[14px]', id:'productEmpty' }, 'No products match.');
  card.appendChild(table); card.appendChild(empty);
  main.appendChild(card);
  await loadProducts();
}

async function loadProducts() {
  const tbody = $('productBody'); if (!tbody) return;
  tbody.innerHTML = '<tr><td class="p-10 text-center text-stone-500 text-[13px]" colspan="6">Loading…</td></tr>';
  const qs = new URLSearchParams();
  if (STATE.productCategory) qs.set('category', STATE.productCategory);
  if (STATE.productQ)        qs.set('q', STATE.productQ);
  const r = await api('/api/products?' + qs);
  if (!r.ok) { tbody.innerHTML = '<tr><td class="p-10 text-center text-[13px]" style="color:#b53d2b" colspan="6">Could not load.</td></tr>'; return; }
  const data = await r.json();
  STATE.productRows = data.rows || [];
  renderProductTable();
}

function renderProductTable() {
  const tbody = $('productBody');
  if (!STATE.productRows.length) { tbody.innerHTML = ''; $('productEmpty').classList.remove('hidden'); return; }
  $('productEmpty').classList.add('hidden');
  tbody.innerHTML = STATE.productRows.map((p, i) => {
    const img = p.thumb_url || p.primary_url;
    const imgCell = img ? '<img src="' + esc(resolveMediaUrl(img)) + '" class="w-12 h-12 object-cover border border-stone-200" alt="">' : '<div class="w-12 h-12 bg-stone-100 border border-stone-200"></div>';
    return '<tr class="row-click" data-index="' + i + '">' +
      '<td class="px-4 py-3 border-t border-stone-100">' + imgCell + '</td>' +
      '<td class="px-4 py-3 border-t border-stone-100"><div class="font-semibold">' + esc(p.name) + '</div><div class="text-[12px] text-stone-500">' + esc(p.type_label || '') + (p.featured ? ' · <span class="pill pill-featured">featured</span>' : '') + '</div></td>' +
      '<td class="px-4 py-3 border-t border-stone-100">' + esc(p.collection || '—') + '</td>' +
      '<td class="px-4 py-3 border-t border-stone-100">' + esc(p.colour_family || '—') + '</td>' +
      '<td class="px-4 py-3 border-t border-stone-100"><code class="text-[12px]">' + esc(p.code || '—') + '</code></td>' +
      '<td class="px-4 py-3 border-t border-stone-100 text-right"><span class="text-[11px] text-stone-500">' + esc(p.category) + '</span></td>' +
    '</tr>';
  }).join('');
  tbody.querySelectorAll('tr').forEach(tr => tr.addEventListener('click', () => openProductDrawer(STATE.productRows[+tr.dataset.index].id)));
}

async function openProductDrawer(productId) {
  $('drawerKicker').textContent = productId ? 'Product' : 'New product';
  $('drawerTitle').textContent = productId ? 'Loading…' : 'New product';
  $('drawerSubtitle').textContent = '';
  const body = $('drawerBody'); body.innerHTML = '<p class="text-stone-500 text-[13px]">Loading…</p>';
  openDrawer();

  // Fetch dropdown options in parallel with the product itself.
  await preloadAttributes();

  let product = null, images = [];
  if (productId) {
    const r = await api('/api/products/' + productId);
    if (!r.ok) { body.innerHTML = '<p style="color:#b53d2b">Could not load product.</p>'; return; }
    const data = await r.json();
    product = data.row; images = data.images || [];
    $('drawerTitle').textContent = product.name;
    $('drawerSubtitle').textContent = (product.category === 'natural-stone' ? 'Natural Stone' : 'Poly Stone') + ' · ' + (product.code || '');
  } else {
    product = { slug:'', code:'', category:'natural-stone', name:'', collection:'', colour_family:'', finish:'Natural', type_label:'',
                short_description:'', description:'', sheet_sizes:[], thickness:'', weight:'', backing:'',
                features:[], applications:[], featured:false, sort_order:0,
                meta_title:'', meta_description:'', focus_keyword:'', meta_keywords:[], og_title:'', og_description:'' };
  }
  // normalise nulls → '' / [] so inputs behave
  ['meta_title','meta_description','focus_keyword','og_title','og_description'].forEach(k => { if (product[k] == null) product[k] = ''; });
  if (!Array.isArray(product.meta_keywords)) product.meta_keywords = [];
  STATE.currentProduct = Object.assign({}, product);
  STATE.currentProductImages = images.slice();

  body.innerHTML = '';
  body.appendChild(buildProductForm(productId));
}

function buildProductForm(productId) {
  const wrap = el('div', { class:'space-y-6' });
  const p = STATE.currentProduct;

  // ─── 1. IDENTITY ─── corresponds to the product-page breadcrumb + H1 + code
  wrap.appendChild(formSection('1. Identity', 'How the product is named and categorised. First thing visitors see on the page.', (() => {
    const grid = el('div', { class:'grid grid-cols-2 gap-5' });
    grid.appendChild(labelled('Name (H1 on the product page)', textInput(p.name,        v => p.name = v)));
    grid.appendChild(labelled('Code (e.g. NS-058)',            textInput(p.code,        v => p.code = v)));
    grid.appendChild(labelled('URL slug',                      textInput(p.slug,        v => p.slug = v)));
    // Category options come from product_attributes where kind='category' —
    // managed at Products → Categories. Falls back to the two shipping categories
    // if the attribute cache has not loaded yet.
    const catOpts = ((ATTR_CACHE['category'] || []).map(a => [a.slug, a.label])
                      .concat([['natural-stone','Natural Stone'], ['poly-stone','Poly Stone']])
                      .filter((v,i,a) => a.findIndex(x => x[0] === v[0]) === i));
    grid.appendChild(labelled('Category',                      selectInput(p.category,  catOpts, v => p.category = v)));
    grid.appendChild(labelled('Collection (e.g. Marble, Slate & Quartzite)', textInput(p.collection || '', v => p.collection = v)));
    grid.appendChild(labelled('Type label (shown below collection)',          textInput(p.type_label || '', v => p.type_label = v)));
    return grid;
  })()));

  // ─── 2. COPY ─── the two prose blocks a visitor reads next
  wrap.appendChild(formSection('2. Product copy', 'The text block right under the product name. Short description doubles as the Google snippet.', (() => {
    const inner = el('div', { class:'space-y-4' });
    inner.appendChild(labelled('Short description (used as meta description if the SEO field below is blank)', textarea(p.short_description || '', v => p.short_description = v, '', 3)));
    inner.appendChild(labelled('Long description', textarea(p.description || '', v => p.description = v, 'Paragraphs below the short description. Line breaks become new paragraphs.', 8)));
    return inner;
  })()));

  // ─── 3. SPEC BLOCK ─── matches the 4-row spec table on the product page
  wrap.appendChild(formSection('3. Spec block', 'These four rows are the "Colour Family / Finish / Sheet Size / Backing" table shown on the product page, in that exact order. Edit the dropdown options in the Attributes section.', (() => {
    const inner = el('div', { class:'space-y-4' });
    const row1 = el('div', { class:'grid grid-cols-2 gap-5' });
    row1.appendChild(labelled('Colour Family', optionsInput(p.colour_family || '', attrOptions('colour_family'), v => p.colour_family = v, 'Add new values in Attributes \u203A Colour Family')));
    row1.appendChild(labelled('Finish',        optionsInput(p.finish || '',        attrOptions('finish'),        v => p.finish = v,        'Add new values in Attributes \u203A Finish')));
    inner.appendChild(row1);
    const row2 = el('div', { class:'grid grid-cols-2 gap-5' });
    row2.appendChild(labelled('Sheet Size (one or more)', chipInput(p.sheet_sizes, (next) => p.sheet_sizes = next, 'Pick or type \u2014 e.g. 610 \u00d7 1220 mm', attrOptions('size'))));
    row2.appendChild(labelled('Backing',                  optionsInput(p.backing || '', attrOptions('backing'), v => p.backing = v, 'Add new values in Attributes \u203A Backing')));
    inner.appendChild(row2);
    const row3 = el('div', { class:'grid grid-cols-2 gap-5' });
    row3.appendChild(labelled('Thickness (secondary spec)', textInput(p.thickness || '', v => p.thickness = v)));
    row3.appendChild(labelled('Weight (secondary spec)',    textInput(p.weight || '',    v => p.weight = v)));
    inner.appendChild(row3);
    return inner;
  })()));

  // ─── 4. FEATURES & APPLICATIONS ─── chip strips rendered below the spec block
  wrap.appendChild(formSection('4. Features & applications', 'Chip badges rendered under the spec block and used as filter facets on /products.', (() => {
    const inner = el('div', { class:'space-y-4' });
    inner.appendChild(labelled('Features (managed list \u2014 pick from Attributes \u203A Features, or type)', chipInput(p.features, (next) => p.features = next, 'Pick or type', attrOptions('feature'))));
    inner.appendChild(labelled('Applications (free-text tags, no managed list)',                              chipInput(p.applications, (next) => p.applications = next, 'Add and press Enter')));
    return inner;
  })()));

  // ─── 5. IMAGES ─── the gallery visitors see on the left of the page
  wrap.appendChild(formSection('5. Images', 'The gallery shown on the product page. Primary + thumbnail appear on the catalogue grid; detail + detail-thumbnail appear on the product page close-up.', buildImageSlots()));

  // ─── 6. SEO ─── meta that ends up in <head>
  wrap.appendChild(buildSeoSection(p));

  // ─── 7. ADMIN SETTINGS ─── not visible on the frontend, but control where the product appears
  wrap.appendChild(formSection('7. Admin settings', 'These do not show on the product page itself but control where it appears across the catalogue.', (() => {
    const grid = el('div', { class:'grid grid-cols-2 gap-5 items-end' });
    const featuredLabel = el('label', { class:'flex items-center gap-3' }, [
      (() => { const i = el('input', { type:'checkbox' }); i.checked = !!p.featured; i.addEventListener('change', () => p.featured = i.checked); return i; })(),
      el('span', { class:'text-[14px]' }, 'Featured on homepage'),
    ]);
    grid.appendChild(featuredLabel);
    grid.appendChild(labelled('Sort order (lower = earlier in listings)', (() => { const i = el('input', { type:'number', class:'input', value:String(p.sort_order||0) }); i.addEventListener('change', () => p.sort_order = parseInt(i.value, 10) || 0); return i; })()));
    return grid;
  })()));

  // ─── Actions ───
  const actions = el('div', { class:'flex items-center justify-between pt-6 mt-2 border-t border-stone-200' });
  const saveBtn = el('button', { class:'btn btn-primary' }, productId ? 'Save changes' : 'Create product');
  saveBtn.addEventListener('click', () => saveProduct(productId));
  const archiveBtn = productId ? el('button', { class:'btn btn-ghost', style:'color:#b53d2b' }, 'Archive') : null;
  if (archiveBtn) archiveBtn.addEventListener('click', () => archiveProduct(productId));
  actions.appendChild(saveBtn);
  if (archiveBtn) actions.appendChild(archiveBtn);
  wrap.appendChild(actions);
  return wrap;
}

// Section card with a title + description header, so the admin form reads
// top-to-bottom in the same order a visitor reads the product page.
function formSection(title, subtitle, body) {
  return el('section', { class:'card p-5' }, [
    el('div', { class:'mb-4 pb-3 border-b border-stone-200' }, [
      el('h3', { class:'text-[13px] font-semibold uppercase tracking-[0.1em]', style:'color:var(--ember)' }, title),
      subtitle ? el('p', { class:'text-[12px] mt-1', style:'color:var(--stone-500)' }, subtitle) : null,
    ].filter(Boolean)),
    body,
  ]);
}

function buildSeoSection(p) {
  const section = el('section', { class:'card p-5 bg-stone-50 border border-stone-200', id:'seoSection' });

  const header = el('div', { class:'flex items-start justify-between gap-4 mb-5 pb-4 border-b border-stone-200' });
  header.appendChild(el('div', {}, [
    el('h3', { class:'text-[13px] font-semibold uppercase tracking-[0.1em]', style:'color:var(--ember)' }, 'Search engine optimisation'),
    el('p', { class:'text-[12px] mt-1', style:'color:var(--stone-500)' }, 'Shows up in Google results, link previews on WhatsApp / LinkedIn, and social shares.'),
  ]));
  const researchBtn = el('button', { class:'btn btn-primary text-[12px]', type:'button', id:'seoResearchBtn', title:'Draft SEO fields with Claude using the product name + description' }, [
    el('span', { html:'&#9928;' }), '  Research with Claude',
  ]);
  researchBtn.addEventListener('click', () => researchSeo(p));
  header.appendChild(researchBtn);
  section.appendChild(header);

  // Meta title
  const titleLabel = el('label', { class:'label flex items-center justify-between' }, [
    el('span', {}, 'Meta title (what Google shows as the blue link)'),
    el('span', { class:'text-[10px] font-normal', id:'seoTitleCount', style:'color:var(--stone-500)' }, (p.meta_title || '').length + ' / 60'),
  ]);
  const titleInput = el('input', { type:'text', class:'input', maxlength:'90', value: p.meta_title || '', placeholder:'e.g. K Black Natural Slate Stone Veneer | Stoneart India' });
  titleInput.addEventListener('input', () => { p.meta_title = titleInput.value; updateSeoCounters(p); });
  section.appendChild(titleLabel); section.appendChild(titleInput);

  // Meta description
  const descLabel = el('label', { class:'label flex items-center justify-between mt-5' }, [
    el('span', {}, 'Meta description (shown under the blue link)'),
    el('span', { class:'text-[10px] font-normal', id:'seoDescCount', style:'color:var(--stone-500)' }, (p.meta_description || '').length + ' / 160'),
  ]);
  const descInput = el('textarea', { class:'textarea', maxlength:'320', rows:'3', placeholder:'150-160 characters. Include the focus keyword + one spec + a soft CTA.' }, p.meta_description || '');
  descInput.addEventListener('input', () => { p.meta_description = descInput.value; updateSeoCounters(p); });
  section.appendChild(descLabel); section.appendChild(descInput);

  // Focus keyword
  const fkLabel = el('label', { class:'label mt-5' }, 'Focus keyword');
  const fkInput = el('input', { type:'text', class:'input', value: p.focus_keyword || '', placeholder:'e.g. k black stone veneer' });
  fkInput.addEventListener('input', () => p.focus_keyword = fkInput.value);
  section.appendChild(fkLabel); section.appendChild(fkInput);
  section.appendChild(el('p', { class:'text-[11px] mt-1', style:'color:var(--stone-500)' }, 'The single commercial keyword this page targets. Everything else supports it.'));

  // Meta keywords
  const mkLabel = el('label', { class:'label mt-5' }, 'Keyword list (secondary keywords, 8-12 is ideal)');
  section.appendChild(mkLabel);
  section.appendChild(chipInput(p.meta_keywords, (next) => p.meta_keywords = next, 'Add and press Enter'));

  // OG (collapsible-ish — always visible but subdued)
  const ogWrap = el('details', { class:'mt-5 pt-4 border-t border-stone-200' });
  const ogSummary = el('summary', { class:'cursor-pointer text-[12px] font-semibold uppercase tracking-[0.06em]', style:'color:var(--stone-700)' }, 'Social share preview (optional — defaults to the meta fields above)');
  ogWrap.appendChild(ogSummary);
  const ogBody = el('div', { class:'pt-4 space-y-3' });
  ogBody.appendChild(labelled('OG title', (() => {
    const i = el('input', { type:'text', class:'input', value: p.og_title || '', placeholder:'Falls back to the meta title' });
    i.addEventListener('input', () => p.og_title = i.value); return i;
  })()));
  ogBody.appendChild(labelled('OG description', (() => {
    const t = el('textarea', { class:'textarea', rows:'2', placeholder:'Falls back to the meta description' }, p.og_description || '');
    t.addEventListener('input', () => p.og_description = t.value); return t;
  })()));
  ogWrap.appendChild(ogBody);
  section.appendChild(ogWrap);

  // Live SERP preview
  const preview = el('div', { class:'mt-5 pt-5 border-t border-stone-200' }, [
    el('p', { class:'text-[11px] font-semibold uppercase tracking-[0.08em] mb-2', style:'color:var(--stone-500)' }, 'How Google will likely show it'),
    el('div', { class:'bg-white p-4 border border-stone-200', id:'seoSerpPreview' }),
  ]);
  section.appendChild(preview);
  renderSerpPreview(p);

  return section;
}

function updateSeoCounters(p) {
  const tc = document.getElementById('seoTitleCount');
  const dc = document.getElementById('seoDescCount');
  if (tc) { const n = (p.meta_title || '').length; tc.textContent = n + ' / 60'; tc.style.color = n > 60 ? '#b53d2b' : 'var(--stone-500)'; }
  if (dc) { const n = (p.meta_description || '').length; dc.textContent = n + ' / 160'; dc.style.color = n > 160 ? '#b53d2b' : 'var(--stone-500)'; }
  renderSerpPreview(p);
}

function renderSerpPreview(p) {
  const el2 = document.getElementById('seoSerpPreview'); if (!el2) return;
  const title = esc((p.meta_title || p.name || 'Product title').slice(0, 60));
  const desc  = esc((p.meta_description || p.short_description || '').slice(0, 160));
  const url = 'https://panelart.in/products/' + esc(p.category || 'natural-stone') + '/' + esc(p.slug || 'product-slug');
  el2.innerHTML =
    '<div style="font-size:12px;color:#5f6368">' + esc(url) + '</div>' +
    '<div style="font-size:18px;color:#1a0dab;margin:3px 0;font-family:arial,sans-serif;line-height:1.3">' + title + '</div>' +
    '<div style="font-size:13px;color:#4d5156;line-height:1.5;font-family:arial,sans-serif">' + desc + '</div>';
}

async function researchSeo(p) {
  const btn = document.getElementById('seoResearchBtn');
  if (!btn) return;
  if (!p.name) { toast('Fill in the product name first.', 'error'); return; }
  btn.textContent = 'Researching…'; btn.disabled = true;
  const r = await api('/api/research/seo', { method:'POST', body: JSON.stringify(p) });
  btn.textContent = '⚡  Research with Claude'; btn.disabled = false;
  if (!r.ok) {
    const err = await r.json().catch(() => ({ error:'research_failed' }));
    if (err.error === 'anthropic_key_not_configured') {
      alert('Research needs an Anthropic API key.\\n\\nGet one at https://console.anthropic.com → API Keys, then ask Claude to set it on this worker.\\n\\nOne-time setup, under a minute.');
    } else if (err.error === 'anthropic_key_invalid') {
      toast('Anthropic key rejected — check the key you set.', 'error');
    } else {
      toast('Research failed — try again, or edit the fields by hand.', 'error');
    }
    return;
  }
  const data = await r.json();
  p.meta_title       = data.meta_title       || p.meta_title;
  p.meta_description = data.meta_description || p.meta_description;
  p.focus_keyword    = data.focus_keyword    || p.focus_keyword;
  p.meta_keywords    = Array.isArray(data.meta_keywords) && data.meta_keywords.length ? data.meta_keywords : p.meta_keywords;
  p.og_title         = data.og_title         || p.og_title;
  p.og_description   = data.og_description   || p.og_description;
  // re-render the SEO section only
  const section = document.getElementById('seoSection');
  if (section) section.replaceWith(buildSeoSection(p));
  toast('SEO fields drafted. Review and save.');
}

function buildImageSlots() {
  const grid = el('div', { class:'grid grid-cols-2 gap-4' });
  IMAGE_ROLES.forEach(({ role, label, help }) => {
    const existing = STATE.currentProductImages.find(i => i.role === role);
    const tile = el('div', { class:'card p-3 flex gap-3' });
    const thumb = el('div', { class:'w-20 h-20 bg-stone-100 border border-stone-200 flex items-center justify-center overflow-hidden flex-shrink-0' });
    if (existing) {
      const img = el('img', { src: resolveMediaUrl(existing.url), class:'w-full h-full object-cover' });
      thumb.appendChild(img);
    } else {
      thumb.innerHTML = '<span class="text-[10px] text-stone-400 uppercase tracking-wide">None</span>';
    }
    const info = el('div', { class:'flex-1 min-w-0' }, [
      el('div', { class:'text-[12px] font-semibold uppercase tracking-[0.06em]' }, label),
      el('div', { class:'text-[11px] text-stone-500 mb-2 leading-tight' }, help),
      el('div', { class:'flex gap-2 text-[12px]' }, [
        (() => { const b = el('button', { class:'text-[12px] font-semibold text-stone-700 hover:text-stone-900 underline' }, existing ? 'Change' : 'Pick'); b.addEventListener('click', () => openMediaPicker((m) => assignImageToRole(role, m))); return b; })(),
        existing ? (() => { const b = el('button', { class:'text-[12px] text-stone-500 hover:text-stone-900' }, 'Remove'); b.addEventListener('click', () => removeImageRole(role)); return b; })() : null,
      ]),
    ]);
    tile.appendChild(thumb); tile.appendChild(info); grid.appendChild(tile);
  });
  return grid;
}

function assignImageToRole(role, media) {
  STATE.currentProductImages = STATE.currentProductImages.filter(i => i.role !== role);
  STATE.currentProductImages.push({ role, media_id: media.id, url: media.url, alt: media.alt, sort_order: 0 });
  rerenderImageSlots();
}
function removeImageRole(role) {
  STATE.currentProductImages = STATE.currentProductImages.filter(i => i.role !== role);
  rerenderImageSlots();
}
function rerenderImageSlots() {
  const section = $('drawerBody').querySelector('section');
  if (!section) return;
  const old = section.querySelector('.grid'); if (old) old.remove();
  section.appendChild(buildImageSlots());
}

async function saveProduct(productId) {
  const p = STATE.currentProduct;
  if (!p.name || !p.slug || !p.code || !p.category) { toast('Name, slug, code, category are required.', 'error'); return; }
  const method = productId ? 'PATCH' : 'POST';
  const path   = productId ? ('/api/products/' + productId) : '/api/products';
  const r = await api(path, { method, body: JSON.stringify(p) });
  if (!r.ok) {
    const err = await r.json().catch(() => ({ error:'save_failed' }));
    toast(({ slug_in_use:'Slug already used in this category.', invalid_slug:'Slug must be lowercase letters/numbers/dashes only.', invalid_category:'Category is invalid.' }[err.error]) || 'Could not save.', 'error');
    return;
  }
  const data = await r.json();
  const id = productId || data.id;
  // Save image links
  const imagesPayload = STATE.currentProductImages.map(i => ({ media_id: i.media_id, role: i.role, sort_order: i.sort_order || 0 }));
  await api('/api/products/' + id + '/images', { method:'PUT', body: JSON.stringify({ images: imagesPayload }) });
  toast(productId ? 'Saved.' : 'Product created.');
  closeDrawer();
  loadProducts(); loadStats();
}

async function archiveProduct(productId) {
  if (!confirm('Archive this product? It will be hidden from the public site. You can un-archive from the DB if needed.')) return;
  const r = await api('/api/products/' + productId, { method:'DELETE' });
  if (!r.ok) { toast('Could not archive.', 'error'); return; }
  toast('Archived.');
  closeDrawer(); loadProducts(); loadStats();
}

// ═════════════════════════════════════════════════
// MEDIA LIBRARY
// ═════════════════════════════════════════════════
async function renderMediaTab(main) {
  main.innerHTML = '';
  const toolbar = el('div', { class:'flex items-end justify-between gap-6 mb-5 fade-in' });
  const left = el('div', { class:'flex items-center gap-3' });
  const search = el('input', { type:'search', placeholder:'Search file name, alt text…', class:'input w-80', value: STATE.mediaQ });
  search.addEventListener('input', debounce((e) => { STATE.mediaQ = e.target.value.trim(); loadMedia(); }, 250));
  left.appendChild(search);
  const right = el('div', {}, [
    (() => {
      const lbl = el('label', { class:'btn btn-primary cursor-pointer' }, 'Upload image');
      const inp = el('input', { type:'file', accept:'image/*', class:'hidden' });
      inp.addEventListener('change', (e) => uploadFiles(e.target.files));
      lbl.appendChild(inp);
      return lbl;
    })(),
  ]);
  toolbar.appendChild(left); toolbar.appendChild(right);
  main.appendChild(toolbar);

  const info = el('p', { class:'text-[12px] text-stone-500 mb-4' }, 'Drag and drop images here to upload. Supported: JPG, PNG, WEBP, up to 10MB each.');
  main.appendChild(info);

  const grid = el('div', { class:'media-grid', id:'mediaGrid' });
  main.appendChild(grid);

  // drag-drop
  main.addEventListener('dragover', (e) => { e.preventDefault(); main.classList.add('bg-stone-100'); });
  main.addEventListener('dragleave', () => main.classList.remove('bg-stone-100'));
  main.addEventListener('drop', (e) => { e.preventDefault(); main.classList.remove('bg-stone-100'); if (e.dataTransfer.files) uploadFiles(e.dataTransfer.files); });

  await loadMedia();
}

async function loadMedia() {
  const grid = $('mediaGrid'); if (!grid) return;
  grid.innerHTML = '<div class="col-span-full text-[13px] text-stone-500">Loading…</div>';
  const qs = new URLSearchParams(); if (STATE.mediaQ) qs.set('q', STATE.mediaQ);
  const r = await api('/api/media?' + qs);
  if (!r.ok) { grid.innerHTML = '<div style="color:#b53d2b">Could not load media.</div>'; return; }
  const data = await r.json();
  STATE.mediaRows = data.rows || [];
  renderMedia();
  loadStats();
}

function renderMedia() {
  const grid = $('mediaGrid');
  if (!STATE.mediaRows.length) { grid.innerHTML = '<div class="col-span-full text-center text-stone-500 py-16 text-[13px]">No media yet. Upload your first image.</div>'; return; }
  grid.innerHTML = STATE.mediaRows.map(m => {
    return '<div class="media-tile" data-id="' + esc(m.id) + '" title="' + esc(m.original_name || m.url) + '">' +
      '<img src="' + esc(resolveMediaUrl(m.url)) + '" alt="' + esc(m.alt || '') + '">' +
      (m.alt ? '<div class="alt">' + esc(m.alt) + '</div>' : '') +
    '</div>';
  }).join('');
  grid.querySelectorAll('.media-tile').forEach(t => t.addEventListener('click', () => openMediaDrawer(STATE.mediaRows.find(m => m.id === t.dataset.id))));
}

function openMediaDrawer(media) {
  $('drawerKicker').textContent = 'Image';
  $('drawerTitle').textContent = media.original_name || 'Image';
  $('drawerSubtitle').textContent = (media.mime_type || '') + (media.byte_size ? ' · ' + formatBytes(media.byte_size) : '');
  const body = $('drawerBody'); body.innerHTML = '';
  body.appendChild(el('img', { src: resolveMediaUrl(media.url), class:'w-full max-h-80 object-contain bg-stone-100 border border-stone-200' }));
  body.appendChild(labelled('Alt text (for accessibility + SEO)', (() => {
    const t = el('textarea', { class:'textarea' }, media.alt || '');
    t.addEventListener('change', async () => {
      const r = await api('/api/media/' + media.id, { method:'PATCH', body: JSON.stringify({ alt: t.value }) });
      if (r.ok) { media.alt = t.value; toast('Alt text saved.'); renderMedia(); }
    });
    return t;
  })()));
  body.appendChild(labelled('Public URL (copy and paste into any product field)', (() => {
    const i = el('input', { type:'text', readonly:true, class:'input', value: media.url });
    i.addEventListener('focus', () => i.select());
    return i;
  })()));

  // Delete button — only if R2 upload (r2_key present) and not in use
  if (media.r2_key) {
    const actions = el('div', { class:'pt-4 border-t border-stone-200' });
    const del = el('button', { class:'btn btn-ghost', style:'color:#b53d2b' }, 'Delete image');
    del.addEventListener('click', async () => {
      if (!confirm('Delete this image from storage? If it\\'s used by any product, the delete will be refused.')) return;
      const r = await api('/api/media/' + media.id, { method:'DELETE' });
      if (!r.ok) {
        const err = await r.json().catch(() => ({ error:'delete_failed' }));
        toast(err.error === 'media_in_use' ? 'In use by a product — detach it first.' : 'Delete failed.', 'error');
        return;
      }
      toast('Deleted.'); closeDrawer(); loadMedia();
    });
    actions.appendChild(del); body.appendChild(actions);
  }
  openDrawer();
}

async function uploadFiles(fileList) {
  const files = Array.from(fileList).filter(f => f.type.startsWith('image/'));
  if (!files.length) return;
  for (const file of files) {
    toast('Uploading ' + file.name + '…');
    const fd = new FormData(); fd.append('file', file);
    const r = await fetch('/api/media', { method:'POST', body: fd });
    if (!r.ok) {
      const err = await r.json().catch(() => ({ error:'upload_failed' }));
      toast(err.error === 'r2_not_enabled' ? 'R2 not enabled — enable in Cloudflare dashboard first.' : 'Upload failed for ' + file.name, 'error');
      continue;
    }
  }
  toast('Uploaded.');
  await loadMedia();
}

// ═════════════════════════════════════════════════
// MEDIA PICKER (used from product form)
// ═════════════════════════════════════════════════
function openMediaPicker(cb) {
  STATE.pickerCallback = cb;
  $('mediaPicker').classList.remove('hidden');
  loadPickerMedia('');
}
$('mediaPickerClose').addEventListener('click', closeMediaPicker);
$('mediaPickerBackdrop').addEventListener('click', closeMediaPicker);
$('mediaPickerSearch').addEventListener('input', debounce((e) => loadPickerMedia(e.target.value.trim()), 250));
$('mediaPickerUpload').addEventListener('change', async (e) => {
  const file = e.target.files && e.target.files[0]; if (!file) return;
  const fd = new FormData(); fd.append('file', file);
  const r = await fetch('/api/media', { method:'POST', body: fd });
  if (!r.ok) {
    const err = await r.json().catch(() => ({ error:'upload_failed' }));
    toast(err.error === 'r2_not_enabled' ? 'R2 not enabled.' : 'Upload failed.', 'error'); return;
  }
  const data = await r.json();
  if (STATE.pickerCallback) STATE.pickerCallback(data.row);
  closeMediaPicker();
  loadMedia();
});

async function loadPickerMedia(q) {
  const grid = $('mediaPickerGrid');
  grid.innerHTML = '<div class="text-[13px] text-stone-500">Loading…</div>';
  const qs = new URLSearchParams(); if (q) qs.set('q', q);
  const r = await api('/api/media?' + qs);
  if (!r.ok) { grid.innerHTML = '<div style="color:#b53d2b">Could not load.</div>'; return; }
  const data = await r.json();
  const rows = data.rows || [];
  if (!rows.length) { grid.innerHTML = '<div class="text-center text-stone-500 py-16 text-[13px]">No matches.</div>'; return; }
  grid.innerHTML = '<div class="media-grid">' + rows.map(m => '<div class="media-tile" data-id="' + esc(m.id) + '"><img src="' + esc(resolveMediaUrl(m.url)) + '" alt="">' + (m.alt ? '<div class="alt">' + esc(m.alt) + '</div>' : '') + '</div>').join('') + '</div>';
  grid.querySelectorAll('.media-tile').forEach(t => t.addEventListener('click', () => {
    const m = rows.find(x => x.id === t.dataset.id);
    if (STATE.pickerCallback) STATE.pickerCallback(m);
    closeMediaPicker();
  }));
}

function closeMediaPicker() { $('mediaPicker').classList.add('hidden'); STATE.pickerCallback = null; }

// ═════════════════════════════════════════════════
// DRAWER common
// ═════════════════════════════════════════════════
const drawer = $('drawer');
$('drawerClose').addEventListener('click', closeDrawer);
$('drawerBackdrop').addEventListener('click', closeDrawer);
window.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!$('mediaPicker').classList.contains('hidden')) closeMediaPicker(); else closeDrawer(); } });
function openDrawer() { drawer.classList.remove('hidden'); }
function closeDrawer() { drawer.classList.add('hidden'); STATE.currentLead = null; STATE.currentProduct = null; STATE.currentProductImages = []; }

// ═════════════════════════════════════════════════
// Form helpers
// ═════════════════════════════════════════════════
function labelled(text, control) {
  const wrap = el('div', {}, [ el('label', { class:'label' }, text), control ]);
  return wrap;
}
function textInput(value, onChange) { const i = el('input', { type:'text', class:'input', value }); i.addEventListener('input', () => onChange(i.value)); return i; }
// Text input backed by a &lt;datalist&gt; of admin-managed options. Users still
// get free-text entry (so legacy values keep working) but see autocomplete
// suggestions pulled live from the product_attributes table.
function optionsInput(value, options, onChange, hint) {
  const listId = 'dl_' + Math.random().toString(36).slice(2, 9);
  const dl = el('datalist', { id: listId });
  (options || []).forEach(o => dl.appendChild(el('option', { value: o })));
  const i = el('input', { type:'text', class:'input', value, list: listId });
  i.addEventListener('input', () => onChange(i.value));
  const wrap = el('div', {}, [i, dl]);
  if (hint) wrap.appendChild(el('p', { class:'text-[11px] text-stone-500 mt-1' }, hint));
  return wrap;
}
// Cache of attributes by kind, populated once per product-drawer open.
let ATTR_CACHE = {};
async function preloadAttributes() {
  try {
    const r = await api('/api/attributes');
    if (!r.ok) return;
    const { rows } = await r.json();
    const next = {};
    for (const a of rows) {
      if (!next[a.kind]) next[a.kind] = [];
      if (a.active !== false) next[a.kind].push(a.label);
    }
    ATTR_CACHE = next;
  } catch (e) { /* non-fatal */ }
}
function attrOptions(kind) { return ATTR_CACHE[kind] || []; }
function textarea(value, onChange, hint, rows) {
  const t = el('textarea', { class:'textarea', rows: String(rows || 3) }, value);
  t.addEventListener('input', () => onChange(t.value));
  if (hint) { const w = el('div', {}, [t, el('p', { class:'text-[11px] text-stone-500 mt-1' }, hint)]); return w; }
  return t;
}
function selectInput(value, options, onChange) {
  const s = el('select', { class:'select' });
  options.forEach(([val, label]) => { const o = el('option', { value: val }, label); if (val === value) o.setAttribute('selected', ''); s.appendChild(o); });
  s.addEventListener('change', () => onChange(s.value));
  return s;
}
function chipInput(initialValues, onChange, placeholder, suggestions) {
  const values = (initialValues || []).slice();
  const wrap = el('div', { class:'card p-3' });
  const chipRow = el('div', { class:'flex flex-wrap gap-2 mb-2' });
  const listId = suggestions && suggestions.length ? 'dl_' + Math.random().toString(36).slice(2, 9) : '';
  const inp = el('input', { type:'text', class:'input', placeholder: placeholder || 'Type and press Enter', ...(listId ? { list: listId } : {}) });
  if (listId) {
    const dl = el('datalist', { id: listId });
    suggestions.forEach(o => dl.appendChild(el('option', { value: o })));
    wrap.appendChild(dl);
  }
  function render() {
    chipRow.innerHTML = '';
    values.forEach((v, i) => {
      const tag = el('span', { class:'tag' }, [
        v,
        (() => { const b = el('button', { type:'button' }, '×'); b.addEventListener('click', () => { values.splice(i, 1); render(); onChange(values); }); return b; })(),
      ]);
      chipRow.appendChild(tag);
    });
  }
  render();
  inp.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const v = inp.value.trim(); if (!v) return;
      values.push(v); inp.value = ''; render(); onChange(values);
    }
  });
  wrap.appendChild(chipRow); wrap.appendChild(inp);
  return wrap;
}

function debounce(fn, ms) { let t; return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); }; }
function formatBytes(b) { if (b < 1024) return b + ' B'; if (b < 1024*1024) return (b/1024).toFixed(1) + ' KB'; return (b/1024/1024).toFixed(1) + ' MB'; }

// ───────────────── boot ─────────────────
(async function boot() {
  const authed = await checkSession();
  if (authed) {
    show('app');
    buildSidebar();
    await loadStats();
    navigate('dashboard');
  } else {
    show('login'); $('passwordInput').focus();
  }
})();
})();
</script>
</body>
</html>`;
