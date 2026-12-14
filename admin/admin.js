/*
  Brand Infinity site editor.
  - Reads the live content (../projects.js → SITE_DATA), keeps a draft in this browser, shows it in a live preview
    (../?preview=draft), and publishes by committing to the GitHub repo that hosts the site.
  - Uploaded pictures are resized in the browser, kept in IndexedDB until publish, then committed to assets/uploads/.
*/
(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
  const slugify = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "file";
  const projSlug = (p) => (p.brand + "-" + p.ip).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

  /* Tiny element builder: h("div", { class: "x", onclick }, child, "text") */
  const h = (tag, attrs, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "style") el.style.cssText = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (k === "html") el.innerHTML = v;
      else if (k in el && k !== "list") { try { el[k] = v; } catch (e) { el.setAttribute(k, v); } }
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(c));
    return el;
  };
  const ICON = {
    grip: '<svg viewBox="0 0 24 24" width="14" height="14"><g fill="currentColor"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></g></svg>',
    eye: '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>',
    eyeOff: '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.6 9.6 0 0 0 4.4-1.1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    up: '<svg viewBox="0 0 24 24" width="14" height="14"><path d="m6 15 6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    down: '<svg viewBox="0 0 24 24" width="14" height="14"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    trash: '<svg viewBox="0 0 24 24" width="15" height="15"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    copy: '<svg viewBox="0 0 24 24" width="15" height="15"><rect x="8" y="8" width="12" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    lock: '<svg viewBox="0 0 24 24" width="13" height="13"><rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg>'
  };
  const put = (el, ...kids) => el.append(...kids.flat().filter((x) => x != null && x !== false));
  const svg = (name) => { const s = document.createElement("span"); s.innerHTML = ICON[name]; s.style.display = "grid"; return s; };

  /* ---------- What each block is ---------- */
  const SECTIONS = {
    hero: { name: "Hero", desc: "Headline, background clips, studio logos", dark: true, locked: true },
    "ip-strip": { name: "IP strip", desc: "Scrolling list of IP names", dark: true },
    work: { name: "Our work", desc: "Carousel + all projects" },
    products: { name: "Products & activations", desc: "Merchandise gallery" },
    about: { name: "Why us", desc: "Banner with stats", dark: true },
    services: { name: "Services", desc: "4 panels + how it works" },
    partners: { name: "Partners", desc: "Logos grouped by sector" },
    quotes: { name: "Client quotes", desc: "Shows once a quote is added" },
    launch: { name: "Launch band", desc: "Pitch + upcoming releases", dark: true },
    contact: { name: "Contact", desc: "Form, email, address" },
    finder: { name: "Find your IP", desc: "60-second brief builder", addon: "finder" }
  };
  // Optional extras for the public site. All off by default, so the site looks as it always has until someone switches one on.
  const ADDONS = [
    ["finder", "Find your IP", "A 60-second quiz section before the launch band. Suggests types of IP and matching case studies, then fills in the contact form."],
    ["planner", "Release planner", "A timeline in the launch band: pick a launch month, see when partner talks should start."],
    ["share", "Copy link on case studies", "A “Copy link” button on each open case study. The shareable /work/ pages exist either way."],
    ["booking", "Book a call button", "Next to the contact form and in the launch band. Needs a booking link in Settings."],
    ["whatsapp", "WhatsApp button", "Next to the contact form, plus a small floating button. Needs a WhatsApp number in Settings."]
  ];
  const addonOn = (k) => !!((S.draft.settings || {}).addons || {})[k];
  const GLOBALS = {
    addons: { name: "Add-ons", desc: "Optional extras, off until switched on" },
    pitches: { name: "Pitch pages", desc: "Personal pages for prospects" },
    header: { name: "Header & menu", desc: "Logo bar, menu, buttons" },
    footer: { name: "Footer", desc: "Bottom of every page" },
    insights: { name: "Insights", desc: "Visits, clicks, what people read" },
    history: { name: "History & restore", desc: "Go back to an earlier version" },
    settings: { name: "Settings", desc: "Form, booking, WhatsApp, analytics" }
  };
  const TEXTLESS = new Set(["settings", "pitches", "insights", "history", "addons"]);
  const IPT = { tentpole: "Tentpole blockbusters", animated: "Animated & family films", games: "Mobile & console games", classic: "Classic brands & characters", streaming: "Streaming series", action: "Action & thriller films" };
  const INDUSTRIES = [["food", "Food & beverage"], ["tech", "Consumer tech"], ["lifestyle", "Fashion & lifestyle"], ["retail", "Travel & retail"], ["auto", "Automotive & energy"], ["other", "Something else"]];
  const AUDIENCES = [["family", "Families & kids"], ["genz", "Gen Z & students"], ["young", "Young professionals"], ["gamers", "Gamers"], ["mass", "Everyone"]];
  const LANGS = [["en", "EN"], ["th", "TH"], ["zh", "ZH"], ["ko", "KO"], ["ja", "JA"]];
  const LANG_NAMES = { en: "English", th: "Thai", zh: "Chinese", ko: "Korean", ja: "Japanese" };
  const CATS = [["film", "Film"], ["licensing", "Licensing"], ["gaming", "Gaming"], ["streaming", "Streaming"]];

  /* ---------- State ---------- */
  const S = {
    base: null, baseHash: "", draft: null, history: [], future: [], lastGroup: "", lastGroupAt: 0,
    sel: null, tab: "text", textMap: {}, pending: new Map(), lang: "en", openItem: null
  };
  const LS = { draft: "bi-cms-draft", meta: "bi-cms-meta", gh: "bi-cms-github", ai: "bi-cms-ai", gc: "bi-cms-goatcounter" };
  const aiKey = () => { try { return localStorage.getItem("bi-cms-ai") || ""; } catch (e) { return ""; } };

  /* ---------- Pending uploads (IndexedDB) ---------- */
  const idb = (() => {
    let dbp;
    const open = () => dbp || (dbp = new Promise((res, rej) => {
      const r = indexedDB.open("bi-cms", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("files");
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    }));
    const tx = async (mode, fn) => { const db = await open(); return new Promise((res, rej) => { const t = db.transaction("files", mode); const st = t.objectStore("files"); const out = fn(st); t.oncomplete = () => res(out && out.result); t.onerror = () => rej(t.error); }); };
    return {
      put: (k, v) => tx("readwrite", (s) => s.put(v, k)),
      del: (k) => tx("readwrite", (s) => s.delete(k)),
      clear: () => tx("readwrite", (s) => s.clear()),
      all: async () => { const db = await open(); return new Promise((res) => { const out = []; const t = db.transaction("files"); t.objectStore("files").openCursor().onsuccess = (e) => { const c = e.target.result; if (c) { out.push([c.key, c.value]); c.continue(); } else res(out); }; }); }
    };
  })();
  const assetUrl = (p) => (!p ? "" : S.pending.has(p) ? S.pending.get(p).url : /^(https?:|data:|blob:)/.test(p) ? p : "../" + p);

  /* ---------- Load ---------- */
  const parseData = (text) => {
    const a = text.indexOf("/*DATA-START*/"), b = text.indexOf("/*DATA-END*/");
    if (a < 0 || b < 0) throw new Error("projects.js has no DATA markers");
    return JSON.parse(text.slice(a + 14, b));
  };
  async function load() {
    const r = await fetch("../projects.js?cms=" + Date.now(), { cache: "no-store" });
    const text = await r.text();
    S.base = parseData(text); S.baseHash = hash(JSON.stringify(S.base));
    let draft = null, meta = {};
    try { draft = JSON.parse(localStorage.getItem(LS.draft) || "null"); meta = JSON.parse(localStorage.getItem(LS.meta) || "{}"); } catch (e) {}
    for (const [k, v] of await idb.all().catch(() => [])) S.pending.set(k, { blob: v.blob, url: URL.createObjectURL(v.blob), name: v.name });
    S.draft = clone(S.base);
    if (draft && draft.version && JSON.stringify(draft) !== JSON.stringify(S.base)) {
      if (meta.baseHash && meta.baseHash !== S.baseHash) {
        const keep = await ask({
          title: "The live site changed since your draft",
          body: [h("p", {}, "Someone published new changes after you started editing in this browser."),
            h("p", {}, "Keep your draft to continue where you left off (publishing it will replace the newer version), or start fresh from what's live now.")],
          ok: "Keep my draft", cancel: "Start fresh"
        });
        if (keep) S.draft = draft; else { await idb.clear().catch(() => {}); S.pending.clear(); }
      } else S.draft = draft;
    }
    normalize(S.draft);
    saveDraft(true);
    renderBlocks(); updateStatus(); loadPreview();
    if (JSON.stringify(S.draft) !== JSON.stringify(S.base)) toast("Welcome back: your unpublished changes are still here.");
  }
  function normalize(d) {
    d.text = d.text || {}; d.sections = d.sections || []; d.contact = d.contact || {}; d.backgrounds = d.backgrounds || {};
    d.settings = d.settings || {}; d.settings.emailjs = d.settings.emailjs || {}; d.settings.addons = d.settings.addons || {};
    for (const id of Object.keys(SECTIONS)) if (!d.sections.find((s) => s.id === id)) {
      const at = d.sections.findIndex((s) => s.id === "launch");
      d.sections.splice(at > -1 ? at : d.sections.length, 0, { id, visible: true });
    }
    const hero = d.sections.findIndex((s) => s.id === "hero"); if (hero > 0) d.sections.unshift(d.sections.splice(hero, 1)[0]);
    ["projects", "products", "partnerGroups", "slate", "testimonials", "ticker", "trusted", "services", "hero", "pitches"].forEach((k) => { if (!Array.isArray(d[k])) d[k] = []; });
  }

  /* ---------- Draft, history, status ---------- */
  function saveDraft(silent) {
    try {
      localStorage.setItem(LS.draft, JSON.stringify(S.draft));
      localStorage.setItem(LS.meta, JSON.stringify({ baseHash: S.baseHash, savedAt: Date.now() }));
    } catch (e) { toast("Couldn't save the draft in this browser (storage full?).", true); }
    if (!silent) updateStatus(true);
  }
  // Call before changing S.draft. `group` merges rapid edits of the same field into one undo step.
  function snapshot(group) {
    const now = Date.now();
    if (group && group === S.lastGroup && now - S.lastGroupAt < 1200) { S.lastGroupAt = now; return; }
    S.history.push(JSON.stringify(S.draft)); if (S.history.length > 150) S.history.shift();
    S.future = []; S.lastGroup = group || ""; S.lastGroupAt = now;
  }
  const reloadSoon = debounce(() => loadPreview(true), 650);
  function changed({ reload = true, rerenderPanel = false, blocks = false } = {}) {
    saveDraft();
    if (blocks) renderBlocks();
    if (rerenderPanel) renderPanel();
    if (reload) reloadSoon();
    $("#undoBtn").disabled = !S.history.length; $("#redoBtn").disabled = !S.future.length;
  }
  function undo() {
    if (!S.history.length) return;
    S.future.push(JSON.stringify(S.draft)); S.draft = JSON.parse(S.history.pop()); S.lastGroup = "";
    changed({ rerenderPanel: true, blocks: true }); toast("Undone");
  }
  function redo() {
    if (!S.future.length) return;
    S.history.push(JSON.stringify(S.draft)); S.draft = JSON.parse(S.future.pop()); S.lastGroup = "";
    changed({ rerenderPanel: true, blocks: true }); toast("Redone");
  }
  function updateStatus(justSaved) {
    const n = summarize(S.base, S.draft).length;
    const st = $("#status");
    st.classList.toggle("dirty", n > 0); st.classList.toggle("saved", n === 0);
    $("span", st).textContent = n ? `${n} unpublished change${n > 1 ? "s" : ""}${justSaved ? " · draft saved" : ""}` : "Everything is published";
    $("#publishBtn").disabled = n === 0; $("#discardBtn").disabled = n === 0;
    $("#undoBtn").disabled = !S.history.length; $("#redoBtn").disabled = !S.future.length;
  }

  /* ---------- Human-readable change list (for the status pill and the publish screen) ---------- */
  function summarize(a, b) {
    if (!a || !b) return [];
    const out = [];
    const same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
    const order = (d) => d.sections.map((s) => s.id).join();
    if (order(a) !== order(b)) out.push("Changed the order of sections");
    for (const s of b.sections) {
      const o = a.sections.find((x) => x.id === s.id);
      if (o && (o.visible !== false) !== (s.visible !== false)) out.push(`${s.visible === false ? "Hid" : "Showed"} “${(SECTIONS[s.id] || {}).name || s.id}”`);
    }
    const keys = new Set([...Object.keys(a.text || {}), ...Object.keys(b.text || {})]);
    for (const k of keys) if (!same((a.text || {})[k], (b.text || {})[k])) {
      const t = ((b.text || {})[k] || {}).en || "";
      out.push(`Edited text${t ? `: “${t.slice(0, 48)}${t.length > 48 ? "…" : ""}”` : ` (${k})`}`);
    }
    const listDiff = (name, A, B, label) => {
      const la = A.map(label), lb = B.map(label);
      if (A.length === B.length && la.some((l, i) => l !== lb[i]) && la.filter((l) => !lb.includes(l)).length === lb.filter((l) => !la.includes(l)).length && la.filter((l) => !lb.includes(l)).length <= 2) {
        // same number of items and only a name or two differ in place: report renames, not add + remove
        let handled = true;
        la.forEach((l, i) => { if (!lb.includes(l)) { if (la.indexOf(l) !== i || lb.indexOf(lb[i]) !== i || la.includes(lb[i])) handled = false; } });
        if (handled) {
          la.forEach((l, i) => { if (l !== lb[i]) out.push(`Renamed ${name}: ${l} → ${lb[i]}`); else if (!same(A[i], B[i])) out.push(`Edited ${name}: ${l}`); });
          return;
        }
      }
      lb.forEach((l, i) => { if (!la.includes(l)) out.push(`Added ${name}: ${l}`); else if (!same(A[la.indexOf(l)], B[i])) out.push(`Edited ${name}: ${l}`); });
      la.forEach((l) => { if (!lb.includes(l)) out.push(`Removed ${name}: ${l}`); });
      const common = lb.filter((l) => la.includes(l));
      if (common.join() !== la.filter((l) => lb.includes(l)).join()) out.push(`Reordered ${name}s`);
    };
    listDiff("project", a.projects, b.projects, (p) => `${p.brand} × ${p.ip}`);
    listDiff("product", a.products, b.products, (p) => p.label);
    listDiff("quote", a.testimonials, b.testimonials, (q) => q.name || q.quote.slice(0, 30));
    listDiff("upcoming release", a.slate, b.slate, (q) => q.kind);
    listDiff("pitch page", a.pitches || [], b.pitches || [], (q) => q.brand || "untitled");
    if (!same(a.partnerGroups, b.partnerGroups)) out.push("Edited partner logos");
    if (!same(a.trusted, b.trusted)) out.push("Edited “Trusted by the studios” logos");
    if (!same(a.hero, b.hero)) out.push("Edited hero background clips");
    if (!same(a.ticker, b.ticker)) out.push("Edited the IP strip");
    if (!same(a.services, b.services)) out.push("Edited Services panel pictures/links");
    if (!same(a.backgrounds, b.backgrounds)) out.push("Changed a background picture");
    if (!same(a.contact, b.contact)) out.push("Edited contact details");
    const ao = (a.settings || {}).addons || {}, bo = (b.settings || {}).addons || {};
    ADDONS.forEach(([k, n]) => { if (!!ao[k] !== !!bo[k]) out.push(`${bo[k] ? "Switched on" : "Switched off"} add-on: ${n}`); });
    const noAddons = (x) => { const c = Object.assign({}, x || {}); delete c.addons; return c; };
    if (!same(noAddons(a.settings), noAddons(b.settings))) out.push("Changed settings");
    return out;
  }

  /* ---------- Sidebar: the page as blocks ---------- */
  function renderBlocks() {
    const ol = $("#blocks"); ol.innerHTML = "";
    S.draft.sections.forEach((s, i) => {
      const info = SECTIONS[s.id]; if (!info) return;
      if (info.addon && !addonOn(info.addon)) {
        ol.append(h("li", { class: "block off locked", tabindex: 0, "data-id": s.id, "aria-label": `${info.name} (add-on, switched off)`, title: "Switch it on under Add-ons",
          onclick: () => select("global", "addons"), onkeydown: (e) => { if (e.key === "Enter") select("global", "addons"); } },
          h("span", { class: "grip" }, svg("eyeOff")), h("span", {}, h("span", { class: "b-name" }, info.name), h("span", { class: "b-desc" }, "Add-on, off. Switch on under Add-ons")), h("span")));
        return;
      }
      const off = s.visible === false;
      const li = h("li", {
        class: `block${info.dark ? " dark" : ""}${info.locked ? " locked" : ""}${off ? " off" : ""}${S.sel && S.sel.id === s.id ? " sel" : ""}`,
        draggable: !info.locked, tabindex: 0, "data-id": s.id, "aria-label": `${info.name}${off ? " (hidden)" : ""}`,
        onclick: (e) => { if (!e.target.closest(".b-tools")) select("section", s.id); },
        onkeydown: (e) => { if (e.key === "Enter") select("section", s.id); }
      },
      h("span", { class: "grip", title: info.locked ? "Always at the top" : "Drag to move" }, info.locked ? svg("lock") : svg("grip")),
      h("span", {}, h("span", { class: "b-name" }, info.name), h("span", { class: "b-desc" }, s.id === "quotes" && !S.draft.testimonials.length ? "Hidden until a quote is added" : info.desc)),
      h("span", { class: "b-tools" },
        !info.locked && h("button", { class: "mv", title: "Move up", "aria-label": `Move ${info.name} up`, onclick: () => moveSection(i, -1) }, svg("up")),
        !info.locked && h("button", { class: "mv", title: "Move down", "aria-label": `Move ${info.name} down`, onclick: () => moveSection(i, 1) }, svg("down")),
        !info.locked && h("button", { title: off ? "Show on the site" : "Hide from the site", "aria-label": off ? `Show ${info.name}` : `Hide ${info.name}`, onclick: () => toggleSection(s.id) }, svg(off ? "eyeOff" : "eye"))
      ));
      if (!info.locked) dragify(li, ol, (from, to) => {
        snapshot(); const arr = S.draft.sections; const [m] = arr.splice(from, 1); arr.splice(Math.max(1, to), 0, m);
        changed({ blocks: true }); toast(`Moved “${info.name}”`);
      });
      ol.append(li);
    });
    const ul = $("#globalBlocks"); ul.innerHTML = "";
    for (const [id, info] of Object.entries(GLOBALS)) ul.append(h("li", { class: `block${S.sel && S.sel.id === id ? " sel" : ""}`, tabindex: 0, onclick: () => select("global", id), onkeydown: (e) => { if (e.key === "Enter") select("global", id); } },
      h("span", { class: "grip" }, ""), h("span", {}, h("span", { class: "b-name" }, info.name), h("span", { class: "b-desc" }, info.desc)), h("span")));
  }
  function moveSection(i, d) {
    const arr = S.draft.sections, j = i + d; if (j < 1 || j >= arr.length) return;
    snapshot(); [arr[i], arr[j]] = [arr[j], arr[i]]; changed({ blocks: true });
    requestAnimationFrame(() => { const el = $(`#blocks [data-id="${arr[j].id}"] .mv`); if (el) el.closest(".block").focus(); });
  }
  function toggleSection(id) {
    snapshot(); const s = S.draft.sections.find((x) => x.id === id); s.visible = s.visible === false;
    changed({ blocks: true }); toast(`${s.visible ? "Showing" : "Hidden"}: ${SECTIONS[id].name}`);
  }
  // Generic drag-and-drop reordering inside a container; onDrop(fromIndex, toIndex)
  function dragify(el, container, onDrop) {
    el.addEventListener("dragstart", (e) => { el.classList.add("dragging"); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", "x"); container._drag = el; });
    el.addEventListener("dragend", () => { el.classList.remove("dragging"); $$(".drop-before, .drop-after", container).forEach((x) => x.classList.remove("drop-before", "drop-after")); container._drag = null; });
    el.addEventListener("dragover", (e) => {
      const src = container._drag; if (!src || src === el || src.parentNode !== el.parentNode) return;
      e.preventDefault(); const r = el.getBoundingClientRect(); const after = e.clientY > r.top + r.height / 2;
      $$(".drop-before, .drop-after", container).forEach((x) => x.classList.remove("drop-before", "drop-after"));
      el.classList.add(after ? "drop-after" : "drop-before");
    });
    el.addEventListener("drop", (e) => {
      const src = container._drag; if (!src || src === el) return; e.preventDefault();
      const kids = [...el.parentNode.children].filter((c) => c.draggable);
      const from = [...el.parentNode.children].indexOf(src), toRaw = [...el.parentNode.children].indexOf(el);
      const after = el.classList.contains("drop-after");
      let to = toRaw + (after ? 1 : 0); if (from < to) to--;
      if (from !== to) onDrop(from, to);
    });
  }

  /* ---------- Preview ---------- */
  const frame = () => $("#preview");
  const fdoc = () => { try { return frame().contentDocument; } catch (e) { return null; } };
  let scrollMemo = 0, firstLoad = true;
  function loadPreview(keepScroll) {
    saveDraft(true);
    const d = fdoc(); if (keepScroll && d && d.defaultView) scrollMemo = d.defaultView.scrollY;
    try { localStorage.setItem("bi-lang", S.lang); } catch (e) {}
    $("#frameWrap").classList.add("loading");
    frame().src = previewSrc() + "&t=" + Date.now();
  }
  function previewSrc() {
    if (S.sel && S.sel.id === "pitches") {
      const pts = S.draft.pitches || [];
      const i = S.openItem && S.openItem.startsWith("pitch:") ? +S.openItem.split(":")[1] : 0;
      const pt = pts[i] || pts[0];
      if (pt) return "../pitch.html?preview=draft&cms=1&p=" + encodeURIComponent(window.BI_PAGEGEN.pitchId(pt.id || pt.brand));
    }
    return "../?preview=draft&cms=1";
  }
  frame().addEventListener("load", () => {
    const d = fdoc(); if (!d || !d.body || frame().src === "about:blank") return;
    $("#frameWrap").classList.remove("loading");
    const w = d.defaultView;
    // editor styles inside the preview
    d.head.append(Object.assign(d.createElement("style"), { textContent: `
      html.cms-edit [data-cms-text]{cursor:text;transition:outline-color .15s}
      html.cms-edit [data-cms-text]:hover{outline:2px dashed #f26b1d;outline-offset:3px}
      [data-cms-flash]{outline:3px solid #f26b1d!important;outline-offset:4px;transition:outline-color .6s}
      #floatCta{display:none!important}
      [data-cms-hidden]{position:relative;opacity:.38;filter:grayscale(.6)}
      [data-cms-hidden]::before{content:"Hidden on the live site";position:absolute;z-index:30;top:14px;left:50%;transform:translateX(-50%);padding:6px 12px;border-radius:999px;background:#161412;color:#fff;font:600 12px/1 Lexend,sans-serif;opacity:1}` }));
    d.documentElement.classList.toggle("cms-edit", $("#clickEdit").checked);
    // hidden sections stay visible in the preview (dimmed) so they can still be edited
    d.querySelectorAll("[data-hidden-by-editor]").forEach((el) => { el.hidden = false; el.setAttribute("data-cms-hidden", ""); });
    swapPending(d);
    new w.MutationObserver(() => swapPending(d)).observe(d.body, { subtree: true, childList: true });
    if (/pitch\.html$/.test(w.location.pathname)) { w.scrollTo(0, 0); return; }  // pitch preview: view only
    collectText(d);
    d.addEventListener("click", onPreviewClick, true);
    if (scrollMemo) w.scrollTo(0, scrollMemo);
    else if (S.sel && S.sel.type === "section") scrollPreviewTo(S.sel.id, true);
    if (firstLoad) { firstLoad = false; }
    if (S.sel && S.tab === "text") renderPanel();
  });
  function swapPending(d) {
    if (!S.pending.size) return;
    d.querySelectorAll("[src], [poster]").forEach((el) => {
      for (const attr of ["src", "poster"]) {
        const v = el.getAttribute(attr); if (v && S.pending.has(v)) el.setAttribute(attr, S.pending.get(v).url);
      }
    });
  }
  function scrollPreviewTo(id, instant) {
    const d = fdoc(); if (!d) return;
    const el = id === "header" ? d.getElementById("hdr") : id === "footer" ? d.querySelector("footer") : d.getElementById(id);
    if (!el || el.hidden) return;
    if (id === "header") d.defaultView.scrollTo({ top: 0, behavior: instant ? "auto" : "smooth" });
    else el.scrollIntoView({ behavior: instant ? "auto" : "smooth", block: "start" });
  }
  function onPreviewClick(e) {
    const d = fdoc();
    const t = e.target.closest("[data-cms-text]");
    const secEl = e.target.closest("main > section, footer, #hdr");
    const secId = !secEl ? null : secEl.tagName === "FOOTER" ? "footer" : secEl.id === "hdr" ? "header" : secEl.id;
    if ($("#clickEdit").checked && t) {
      e.preventDefault(); e.stopPropagation();
      const key = t.getAttribute("data-cms-text");
      const sec = t.getAttribute("data-cms-sec");
      select(sec in SECTIONS ? "section" : "global", sec, { tab: "text", focusKey: key });
      t.setAttribute("data-cms-flash", ""); setTimeout(() => t.removeAttribute("data-cms-flash"), 700);
      return;
    }
    if (secId && (!S.sel || S.sel.id !== secId)) select(secId in SECTIONS ? "section" : "global", secId, { noScroll: true });
  }

  /* Text fields: every [data-i18n] in the page, grouped by section */
  const EXCLUDE = "#slate, #partnerGroups, #filters, #indexList, .slide-cap, .tile-cap, #quoteList, #case, #reel, .ticker-run, #trackPanel, #prod, #carDots";
  function kindOf(el, ph) {
    if (ph) return "Hint text inside a form field";
    if (el.closest("#nav")) return "Menu link";
    if (el.closest(".kw")) return "Highlighted keyword";
    if (el.matches(".sec-kicker")) return "Small label above the title";
    if (el.closest("h1")) return "Headline";
    if (el.closest("h2")) return "Title";
    if (el.closest("h3")) return "Heading";
    if (el.closest(".svx-hook")) return "Panel hook line";
    if (el.closest(".btn, .hdr-cta, .float-cta, button")) return "Button";
    if (el.matches("option")) return "Dropdown option";
    if (el.closest("legend, label")) return "Form label";
    if (el.matches("dt")) return "Stat label";
    if (el.matches("dd")) return "Stat value";
    if (el.closest("a")) return "Link";
    if (el.closest("p")) return "Paragraph";
    return "Text";
  }
  function collectText(d) {
    const dict = (d.defaultView.I18N && d.defaultView.I18N.dict) || {};
    const map = {}; const counts = {};
    const plain = (html) => { const t = d.createElement("div"); t.innerHTML = html; return t.textContent.replace(/\s+/g, " ").trim(); };
    const add = (el, ph) => {
      if (el.closest(EXCLUDE)) return;
      const key = ph ? el.getAttribute("data-i18n-ph") : el.getAttribute("data-i18n");
      const secEl = el.closest("main > section, footer, #hdr, #floatCta");
      if (!secEl) return;
      const sec = secEl.tagName === "FOOTER" ? "footer" : (secEl.id === "hdr" || secEl.id === "floatCta") ? "header" : secEl.id;
      const fid = (ph ? "ph:" : "") + key;
      counts[fid] = (counts[fid] || 0) + 1;
      el.setAttribute("data-cms-text", fid); el.setAttribute("data-cms-sec", sec);
      map[sec] = map[sec] || [];
      if (map[sec].some((f) => f.id === fid)) return;
      const en = ph ? (el.dataset.enPh != null ? el.dataset.enPh : el.placeholder) : plain(el.dataset.en != null ? el.dataset.en : el.innerHTML);
      const defs = { en };
      for (const [l] of LANGS) if (l !== "en" && dict[l] && dict[l][key] != null) defs[l] = dict[l][key];
      map[sec].push({ id: fid, key, ph, kind: kindOf(el, ph), defs, long: en.length > 70 || el.matches("p") });
    };
    d.querySelectorAll("[data-i18n]").forEach((el) => add(el, false));
    d.querySelectorAll("[data-i18n-ph]").forEach((el) => add(el, true));
    for (const sec of Object.values(map)) for (const f of sec) f.count = counts[f.id];
    S.textMap = map;
  }
  // Text overrides live in draft.text[key][lang]; placeholders share the key namespace of their data-i18n-ph value
  const tget = (key, lang) => ((S.draft.text[key] || {})[lang]);
  function tset(key, lang, val, def) {
    const cur = S.draft.text[key] || {};
    if (val === "" || val === def) delete cur[lang]; else cur[lang] = val;
    if (Object.keys(cur).length) S.draft.text[key] = cur; else delete S.draft.text[key];
  }
  function livePatch(field, lang, value) {
    if (lang !== S.lang) return;
    const d = fdoc(); if (!d) return;
    d.querySelectorAll(`[data-cms-text="${CSS.escape(field.id)}"]`).forEach((el) => {
      if (field.ph) el.placeholder = value; else el.textContent = value;
    });
  }

  /* ---------- Selecting something ---------- */
  function select(type, id, opts = {}) {
    const wasPitch = !!(S.sel && S.sel.id === "pitches");
    if (!S.sel || S.sel.id !== id) { S.openItem = null; S.tab = opts.tab || (type === "global" && TEXTLESS.has(id) ? "content" : "text"); }
    if (opts.tab) S.tab = opts.tab;
    S.sel = { type, id };
    if (wasPitch !== (id === "pitches")) loadPreview();
    renderBlocks(); renderPanel(opts.focusKey);
    $("#app").classList.add("panel-open");
    if (!opts.noScroll && id !== "settings") scrollPreviewTo(id);
  }

  /* ---------- Right panel ---------- */
  const CONTENT = {};  // section id → function(container) that builds its "Content" tab
  function renderPanel(focusKey) {
    const body = $("#panelBody");
    if (!S.sel) { body.hidden = true; $("#panelEmpty").hidden = false; return; }
    $("#panelEmpty").hidden = true; body.hidden = false;
    const id = S.sel.id, info = SECTIONS[id] || GLOBALS[id];
    const hasText = !TEXTLESS.has(id);
    const hasContent = !!CONTENT[id];
    if (!hasText) S.tab = "content"; if (!hasContent) S.tab = "text";
    const scrollTop = $("#panel").scrollTop;
    body.innerHTML = "";
    const tabs = h("div", { class: "tabs", role: "tablist" },
      hasText && h("button", { class: S.tab === "text" ? "on" : "", role: "tab", onclick: () => { S.tab = "text"; renderPanel(); } }, "Text"),
      hasContent && h("button", { class: S.tab === "content" ? "on" : "", role: "tab", onclick: () => { S.tab = "content"; renderPanel(); } }, TEXTLESS.has(id) ? info.name : "Content"));
    const sec = S.draft.sections.find((s) => s.id === id);
    body.append(h("div", { class: "p-head" },
      h("h2", {}, info.name, sec && sec.visible === false ? h("span", { class: "badge" }, "Hidden") : null),
      h("p", {}, S.tab === "text" ? "Click a field and type. Changes show in the preview instantly." : info.desc),
      (hasText && hasContent) ? tabs : h("div", { style: "height:10px" })));
    const pb = h("div", { class: "p-body" }); body.append(pb);
    if (sec && sec.visible === false) pb.append(h("p", { class: "p-note warn" }, "This section is hidden on the site. Click the eye icon next to it on the left to show it again."));
    if (S.tab === "text") renderTextTab(pb, id, focusKey); else CONTENT[id](pb);
    if (!focusKey) $("#panel").scrollTop = S.lastPanel === id ? scrollTop : 0;
    S.lastPanel = id;
  }

  function renderTextTab(pb, id, focusKey) {
    const fields = S.textMap[id] || [];
    if (!fields.length) { pb.append(h("p", { class: "p-note" }, "The preview is still loading, or this part has no editable text.")); return; }
    if (id === "hero") pb.append(h("p", { class: "p-note" }, "The headline is built from pieces so the four keywords can light up. Edit each piece below."));
    if (aiKey()) {
      const todo = fields.filter((f) => tget(f.key, "en") != null || LANGS.some(([l]) => l !== "en" && f.defs[l] == null && tget(f.key, l) == null));
      pb.append(h("div", { class: "p-note", style: "display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap" },
        h("span", {}, todo.length ? `${todo.length} field${todo.length > 1 ? "s" : ""} here have English changes or missing translations.` : "All text here is translated."),
        todo.length ? h("button", { type: "button", class: "btn2", onclick: (e) => aiTranslate(todo, e.target) }, "✨ Translate them") : null));
    }
    let focusEl = null;
    for (const f of fields) {
      const fe = textField(f); pb.append(fe);
      if (focusKey && f.id === focusKey) focusEl = fe;
    }
    if (focusEl) {
      focusEl.classList.add("hl");
      requestAnimationFrame(() => { focusEl.scrollIntoView({ block: "center" }); const i = $("input, textarea", focusEl); i.focus(); i.select(); });
      setTimeout(() => focusEl.classList.remove("hl"), 1600);
    }
  }
  function textField(f) {
    let lang = S.lang;
    const wrap = h("div", { class: "field" });
    const draw = () => {
      wrap.innerHTML = "";
      const def = f.defs[lang] != null ? f.defs[lang] : (tget(f.key, "en") || f.defs.en);
      const cur = tget(f.key, lang);
      const val = cur != null ? cur : def;
      wrap.classList.toggle("changed", !!S.draft.text[f.key]);
      const langs = h("div", { class: "langs" }, LANGS.map(([l, n]) => h("button", { type: "button", class: `${l === lang ? "on" : ""}${tget(f.key, l) != null ? " has" : ""}`, title: LANG_NAMES[l] + (tget(f.key, l) != null ? " (edited)" : ""), onclick: () => { lang = l; draw(); $("input, textarea", wrap).focus(); } }, n)));
      const input = f.long ? h("textarea", { rows: Math.min(6, Math.max(2, Math.ceil(val.length / 48))) }) : h("input", { type: "text" });
      input.value = val;
      input.addEventListener("input", () => {
        snapshot("text:" + f.id + lang);
        tset(f.key, lang, input.value, f.defs[lang] != null ? f.defs[lang] : f.defs.en);
        livePatch(f, lang, input.value || def);
        changed({ reload: false });
        wrap.classList.toggle("changed", !!S.draft.text[f.key]);
        reset.hidden = tget(f.key, lang) == null;
        $$(".langs button", wrap).forEach((b, i) => b.classList.toggle("has", tget(f.key, LANGS[i][0]) != null));
        hint.hidden = !(lang === "en" && tget(f.key, "en") != null && LANGS.some(([l]) => l !== "en" && f.defs[l] != null && tget(f.key, l) == null));
      });
      const tr = aiKey() ? h("button", { type: "button", class: "mini", title: "Translate this English text into Thai, Chinese, Korean and Japanese", onclick: (e) => aiTranslate([f], e.target) }, "✨ Translate") : null;
      const reset = h("button", { type: "button", class: "mini", hidden: cur == null, title: "Go back to the original wording", onclick: () => { snapshot(); tset(f.key, lang, ""); changed({ reload: false }); livePatch(f, lang, f.defs[lang] != null ? f.defs[lang] : f.defs.en); draw(); } }, "Reset");
      const hint = h("p", { class: "f-hint warn", hidden: !(lang === "en" && cur != null && LANGS.some(([l]) => l !== "en" && f.defs[l] != null && tget(f.key, l) == null)) }, "The other languages still use the old translation. Check the language tabs above.");
      put(wrap,
        h("div", { class: "f-top" }, h("span", { class: "f-label" }, f.kind, f.count > 1 ? h("small", {}, `· used in ${f.count} places`) : null), h("span", { class: "f-actions" }, tr, reset, langs)),
        input,
        lang !== "en" && f.defs[lang] == null && cur == null ? h("p", { class: "f-hint" }, "No translation yet. Visitors in this language see the English text.") : null,
        hint);
    };
    draw();
    return wrap;
  }

  /* ---------- Reusable editing widgets ---------- */
  const fld = (label, control, hint) => h("div", { class: "field" }, h("div", { class: "f-top" }, h("span", { class: "f-label" }, label)), control, hint ? h("p", { class: "f-hint" }, hint) : null);
  function textInput(get, set, opts = {}) {
    const el = opts.long ? h("textarea", { rows: opts.rows || 3, placeholder: opts.placeholder || "" }) : h("input", { type: opts.type || "text", placeholder: opts.placeholder || "" });
    el.value = get() || "";
    el.addEventListener("input", () => { snapshot(opts.group || "in:" + (opts.label || "")); set(el.value); changed({ reload: true }); if (opts.onInput) opts.onInput(el.value); });
    return el;
  }
  function toggle(label, get, set, hint) {
    const cb = h("input", { type: "checkbox", checked: !!get() });
    cb.addEventListener("change", () => { snapshot(); set(cb.checked); changed({ rerenderPanel: true }); });
    return h("label", { class: "check" }, cb, h("span", {}, label, hint ? h("small", { class: "f-hint", style: "display:block" }, hint) : null));
  }
  function select2(options, get, set) {
    const el = h("select", { class: "in" }, options.map(([v, n]) => h("option", { value: v, selected: v === get() }, n)));
    el.addEventListener("change", () => { snapshot(); set(el.value); changed({ rerenderPanel: true }); });
    return el;
  }
  function chipsInput(arr, placeholder) {
    const box = h("div", { class: "chips" });
    const draw = () => {
      box.innerHTML = "";
      arr.forEach((t, i) => box.append(h("span", { class: "chip" }, t, h("button", { type: "button", "aria-label": `Remove ${t}`, onclick: () => { snapshot(); arr.splice(i, 1); changed(); draw(); } }, "×"))));
      const inp = h("input", { type: "text", placeholder });
      inp.addEventListener("keydown", (e) => {
        if ((e.key === "Enter" || e.key === ",") && inp.value.trim()) { e.preventDefault(); snapshot(); arr.push(inp.value.trim()); changed(); draw(); $("input", box).focus(); }
        if (e.key === "Backspace" && !inp.value && arr.length) { snapshot(); arr.pop(); changed(); draw(); $("input", box).focus(); }
      });
      box.append(inp);
    };
    draw(); return box;
  }

  /* Uploads: resize pictures in the browser, keep them until publish */
  function pickFiles(accept, multiple) {
    return new Promise((res) => {
      const inp = $("#filePick"); inp.value = ""; inp.accept = accept; inp.multiple = !!multiple;
      inp.onchange = () => res([...inp.files]); inp.click();
    });
  }
  async function processImage(file, max) {
    if (/svg|gif/.test(file.type)) return { blob: file, ext: file.type.includes("svg") ? "svg" : "gif" };
    const bmp = await createImageBitmap(file).catch(() => null);
    if (!bmp) return { blob: file, ext: (file.name.split(".").pop() || "jpg").toLowerCase() };
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = Object.assign(document.createElement("canvas"), { width: Math.round(bmp.width * scale), height: Math.round(bmp.height * scale) });
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, "image/webp", 0.86));
    return blob ? { blob, ext: "webp" } : { blob: file, ext: "jpg" };
  }
  async function upload(file, kind = "image") {
    const isVideo = file.type.startsWith("video/");
    if (kind === "image" && isVideo) { toast("That's a video. Please choose a picture here.", true); return null; }
    if (isVideo && file.size > 45e6) { toast("That video is over 45 MB. Please export a shorter or smaller version (under 25 MB works best).", true); return null; }
    if (isVideo && file.size > 25e6) toast("Heads up: big video (" + Math.round(file.size / 1e6) + " MB). It may load slowly on phones.");
    const max = kind === "logo" ? 800 : 1800;
    const { blob, ext } = isVideo ? { blob: file, ext: (file.name.split(".").pop() || "mp4").toLowerCase() } : await processImage(file, max);
    const base = slugify(file.name.replace(/\.[^.]+$/, ""));
    const path = `assets/uploads/${base}-${Date.now().toString(36)}.${ext}`;
    S.pending.set(path, { blob, url: URL.createObjectURL(blob), name: file.name });
    await idb.put(path, { blob, name: file.name }).catch(() => toast("Couldn't keep the file in this browser. It will still publish if you don't close the tab.", true));
    return { path, isVideo, kb: Math.round(blob.size / 1024) };
  }
  function mediaPicker({ get, set, kind = "image", label = "Picture", hint, allowVideo = false, allowClear = false, logo = false }) {
    const wrap = h("div", { class: "media" });
    const draw = () => {
      const v = get(); wrap.innerHTML = "";
      const isVid = v && /\.(mp4|webm|mov)$/i.test(v);
      const th = h("div", { class: `thumb${logo ? " logo" : ""}`, style: v && !isVid ? `background-image:url("${assetUrl(v)}")` : "" }, isVid ? h("video", { src: assetUrl(v), muted: true, playsinline: true, autoplay: true, loop: true }) : v ? "" : "None");
      const drop = h("button", { type: "button", class: "drop" }, h("b", {}, v ? "Replace" : "Upload"), ` ${allowVideo ? "a picture or video" : "a picture"} · or drop a file here`);
      const go = async (files) => {
        const f = files[0]; if (!f) return;
        const up = await upload(f, allowVideo ? "any" : logo ? "logo" : "image"); if (!up) return;
        snapshot(); set(up.path, up); changed({ rerenderPanel: true }); toast(`Uploaded ${f.name}${up.isVideo ? "" : ` (resized to ${up.kb} KB)`}`);
      };
      drop.onclick = async () => go(await pickFiles(allowVideo ? "image/*,video/mp4,video/webm" : "image/*"));
      drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("over"); };
      drop.ondragleave = () => drop.classList.remove("over");
      drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove("over"); go([...e.dataTransfer.files]); };
      wrap.append(th, h("div", { style: "display:grid;gap:6px" }, drop,
        hint ? h("span", { class: "f-hint" }, hint) : null,
        allowClear && v ? h("button", { type: "button", class: "mini danger", style: "justify-self:start", onclick: () => { snapshot(); set(""); changed({ rerenderPanel: true }); } }, "Remove") : null));
    };
    draw();
    return fld(label, wrap);
  }
  function gallery(arr, { label = "Pictures", hint, coverLabel = "Cover" } = {}) {
    const g = h("div", { class: "gallery" });
    arr.forEach((p, i) => g.append(h("div", { class: "gal-item" },
      h("div", { class: "thumb", style: `background-image:url("${assetUrl(p)}")` }),
      i === 0 ? h("span", { class: "tag" }, coverLabel) : null,
      h("button", { type: "button", class: "x", "aria-label": "Remove picture", onclick: () => { snapshot(); arr.splice(i, 1); changed({ rerenderPanel: true }); } }, "×"),
      h("div", { class: "mvs" },
        h("button", { type: "button", disabled: i === 0, "aria-label": "Move left", onclick: () => { snapshot(); [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; changed({ rerenderPanel: true }); } }, "◀"),
        h("button", { type: "button", disabled: i === arr.length - 1, "aria-label": "Move right", onclick: () => { snapshot(); [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]]; changed({ rerenderPanel: true }); } }, "▶")))));
    const add = h("button", { type: "button", class: "gal-add", title: "Add pictures", "aria-label": "Add pictures" }, "+");
    const go = async (files) => {
      const ups = []; for (const f of files) { const u = await upload(f, "image"); if (u) ups.push(u.path); }
      if (!ups.length) return; snapshot(); arr.push(...ups); changed({ rerenderPanel: true }); toast(`Added ${ups.length} picture${ups.length > 1 ? "s" : ""}`);
    };
    add.onclick = async () => go(await pickFiles("image/*", true));
    add.ondragover = (e) => e.preventDefault(); add.ondrop = (e) => { e.preventDefault(); go([...e.dataTransfer.files]); };
    g.append(add);
    return fld(label, g, hint);
  }
  /* A list of cards: drag to reorder, click to open, duplicate, delete (with undo) */
  function listEditor(arr, { key, title, sub, thumb, body, make, addLabel, logo, noun = "item" }) {
    const box = h("div", { class: "list" });
    arr.forEach((it, i) => {
      const id = key + ":" + i, open = S.openItem === id;
      const card = h("div", { class: `item${open ? " open" : ""}`, draggable: true });
      const head = h("div", { class: "i-head", onclick: (e) => { if (e.target.closest(".i-tools")) return; S.openItem = open ? null : id; renderPanel(); } },
        h("span", { class: "grip", title: "Drag to reorder" }, svg("grip")),
        h("div", { class: `thumb${logo ? " logo" : ""}`, style: thumb && thumb(it) ? `background-image:url("${assetUrl(thumb(it))}")` : "" }),
        h("span", { style: "min-width:0" }, h("span", { class: "i-title" }, title(it) || "Untitled"), sub ? h("span", { class: "i-sub" }, sub(it)) : null),
        h("span", { class: "i-tools" },
          h("button", { type: "button", title: "Duplicate", "aria-label": "Duplicate", onclick: () => { snapshot(); arr.splice(i + 1, 0, clone(it)); S.openItem = key + ":" + (i + 1); changed({ rerenderPanel: true }); } }, svg("copy")),
          h("button", { type: "button", class: "del", title: "Delete", "aria-label": "Delete", onclick: () => { snapshot(); arr.splice(i, 1); S.openItem = null; changed({ rerenderPanel: true, blocks: true }); toast(`Deleted ${noun}`, false, { label: "Undo", fn: undo }); } }, svg("trash"))));
      card.append(head);
      if (open) card.append(h("div", { class: "i-body" }, body(it, i)));
      dragify(card, box, (from, to) => { snapshot(); const [m] = arr.splice(from, 1); arr.splice(to, 0, m); S.openItem = null; changed({ rerenderPanel: true }); });
      box.append(card);
    });
    box.append(h("button", { type: "button", class: "add-btn", onclick: () => { snapshot(); arr.push(make()); S.openItem = key + ":" + (arr.length - 1); changed({ rerenderPanel: true, blocks: true }); } }, "+ " + addLabel));
    return box;
  }
  const projectOptions = () => [["", "No link"], ...S.draft.projects.map((p) => [projSlug(p), `${p.brand} × ${p.ip}`])];

  /* ---------- Content tabs per section ---------- */
  CONTENT.hero = (pb) => {
    const names = { film: "Film", licensing: "Licensing", gaming: "Gaming", streaming: "Streaming" };
    pb.append(h("p", { class: "p-note" }, "Each keyword in the headline has its own background clip. Hovering a keyword on the site plays its clip."));
    for (const m of S.draft.hero) {
      pb.append(h("div", { class: "group-title" }, names[m.key] || m.key));
      pb.append(mediaPicker({ label: "Background picture or video", allowVideo: true, get: () => m.src,
        set: (p, up) => { m.src = p; m.type = up && up.isVideo ? "video" : "image"; if (!up || !up.isVideo) m.poster = ""; },
        hint: "Videos: MP4, muted, ideally under 15 MB. Pictures are resized automatically." }));
      if (m.type === "video") pb.append(mediaPicker({ label: "Still shown while the video loads (optional)", get: () => m.poster, set: (p) => { m.poster = p; }, allowClear: true }));
      pb.append(fld("“Now playing” caption", textInput(() => m.caption, (v) => { m.caption = v; }, { label: "cap" + m.key })));
    }
    pb.append(h("div", { class: "group-title" }, "Trusted by the studios"));
    pb.append(listEditor(S.draft.trusted, { key: "trusted", noun: "logo", logo: true, title: (t) => t.name, sub: (t) => t.url || "No link", thumb: (t) => t.img, addLabel: "Add a studio logo",
      make: () => ({ name: "New studio", img: "", url: "" }),
      body: (t) => [fld("Name", textInput(() => t.name, (v) => { t.name = v; })), mediaPicker({ label: "Logo", logo: true, get: () => t.img, set: (p) => { t.img = p; }, hint: "PNG with a transparent or white background works best." }),
        fld("Website (opens when clicked)", textInput(() => t.url, (v) => { t.url = v; }, { type: "url", placeholder: "https://" }))] }));
  };
  CONTENT["ip-strip"] = (pb) => {
    pb.append(fld("IP names", chipsInput(S.draft.ticker, "Type a name and press Enter"), "They scroll across the strip in this order. Backspace removes the last one."));
  };
  CONTENT.work = (pb) => {
    const n = S.draft.projects.filter((p) => p.highlight).length;
    pb.append(h("p", { class: "p-note" }, `${S.draft.projects.length} projects · ${n} in the carousel. Drag to change the order (the first ones show first). Click a project to edit it.`));
    pb.append(listEditor(S.draft.projects, { key: "proj", noun: "project", addLabel: "Add a project",
      title: (p) => `${p.brand} × ${p.ip}`, sub: (p) => `${(CATS.find((c) => c[0] === p.category) || ["", p.category])[1]}${p.highlight ? " · in carousel" : ""}${p.video ? " · video" : ""}`,
      thumb: (p) => p.cover || (p.images || [])[0],
      make: () => ({ brand: "New brand", ip: "New IP", category: "film", summary: "", tags: [], images: [], highlight: false }),
      body: (p) => {
        const oldSlug = projSlug(p);
        const renamed = () => {   // keep links that point at this project working
          const ns = projSlug(p);
          S.draft.services.forEach((s) => { if (s.project === oldSlug) s.project = ns; });
        };
        const oldBrand = p.brand;
        p.tags = p.tags || []; p.images = p.images || []; p.results = p.results || [];
        return [
          h("div", { class: "row2" },
            fld("Brand", textInput(() => p.brand, (v) => { S.draft.products.forEach((d) => { if (d.project === p.brand) d.project = v; }); p.brand = v; renamed(); }, { group: "brand" + oldBrand })),
            fld("IP / film / game", textInput(() => p.ip, (v) => { p.ip = v; renamed(); }, { group: "ip" + oldBrand }))),
          fld("Category", select2(CATS, () => p.category, (v) => { p.category = v; })),
          h("div", { class: "row2" },
            fld("Brand's industry", select2(INDUSTRIES, () => p.industry || "other", (v) => { p.industry = v; }), "Used by “Find your IP” to suggest this project."),
            fld("Audience", h("div", { style: "display:grid;gap:4px" }, AUDIENCES.map(([k, n]) => toggle(n, () => (p.audience || []).includes(k), (v) => { p.audience = (p.audience || []).filter((x) => x !== k); if (v) p.audience.push(k); }))))),
          fld("Short description", textInput(() => p.summary, (v) => { p.summary = v; }, { long: true, rows: 3, label: "sum" })),
          fld("Scope tags", chipsInput(p.tags, "e.g. Product placement, then Enter")),
          fld("Where it shows", h("div", { style: "display:grid;gap:8px" },
            toggle("Show in the “Our work” carousel", () => p.highlight, (v) => { p.highlight = v; }),
            p.video ? toggle("Carousel shows the first picture instead of the video", () => p.carouselVideo === false, (v) => { if (v) p.carouselVideo = false; else delete p.carouselVideo; }) : null)),
          gallery(p.images, { label: "Pictures", hint: "The first picture is the cover. Use ◀ ▶ to reorder. Drop several files at once on the + box." }),
          p.images.length > 1 ? fld("Picture for the project grid", select2([["", "Same as cover"], ...p.images.map((x, i) => [x, `Picture ${i + 1}`])], () => p.cover || "", (v) => { if (v) p.cover = v; else delete p.cover; })) : null,
          mediaPicker({ label: "Video (optional)", allowVideo: true, allowClear: true, get: () => p.video || "", set: (path, up) => { if (!path) delete p.video; else if (up && !up.isVideo) { toast("Please choose a video file here.", true); } else p.video = path; }, hint: "MP4, ideally under 15 MB. Plays in the carousel and case study." }),
          fld("Results (optional)", pairsEditor(p.results), "Shown in the case study, e.g. 12M · Video views. Leave empty to show “Results available on request”.")
        ];
      } }));
  };
  function pairsEditor(arr) {
    const box = h("div", { class: "pairs" });
    arr.forEach((r, i) => box.append(h("div", { class: "pair" },
      textInput(() => r.value, (v) => { r.value = v; }, { placeholder: "12M", group: "rv" + i }),
      textInput(() => r.label, (v) => { r.label = v; }, { placeholder: "Video views", group: "rl" + i }),
      h("button", { type: "button", class: "mini danger", "aria-label": "Remove", onclick: () => { snapshot(); arr.splice(i, 1); changed({ rerenderPanel: true }); } }, "×"))));
    box.append(h("button", { type: "button", class: "mini", style: "justify-self:start", onclick: () => { snapshot(); arr.push({ value: "", label: "" }); changed({ rerenderPanel: true }); } }, "+ Add a result"));
    return box;
  }
  CONTENT.products = (pb) => {
    pb.append(listEditor(S.draft.products, { key: "prod", noun: "product", addLabel: "Add a product", title: (d) => d.label, sub: (d) => d.project || "", thumb: (d) => d.img,
      make: () => ({ img: "", label: "New product", project: "" }),
      body: (d) => [fld("Name", textInput(() => d.label, (v) => { d.label = v; })),
        mediaPicker({ label: "Picture", get: () => d.img, set: (p) => { d.img = p; } }),
        fld("Opens this project when clicked", select2([["", "No project"], ...S.draft.projects.map((p) => [p.brand, `${p.brand} × ${p.ip}`])], () => d.project, (v) => { d.project = v; })),
        toggle("Fill the whole tile (for photos with a background)", () => d.fill, (v) => { if (v) d.fill = true; else delete d.fill; })] }));
  };
  CONTENT.about = (pb) => {
    pb.append(mediaPicker({ label: "Background picture", get: () => S.draft.backgrounds.whyBg, set: (p) => { S.draft.backgrounds.whyBg = p; }, hint: "It's shown blurred and darkened behind the text." }));
    pb.append(h("p", { class: "p-note" }, "The title, paragraphs and stats are in the Text tab."));
  };
  CONTENT.services = (pb) => {
    const names = ["Access to global IP", "Brand consultation", "Licensing & negotiation", "Campaigns & activation"];
    S.draft.services.forEach((s, k) => {
      pb.append(h("div", { class: "group-title" }, `Panel ${k + 1}: ${names[k] || ""}`));
      pb.append(mediaPicker({ label: "Picture", get: () => s.img, set: (p) => { s.img = p; } }));
      pb.append(fld("Which part of the picture to keep in view", focusPicker(s)));
      pb.append(h("div", { class: "row2" },
        fld("“See it in action” project", select2(projectOptions(), () => s.project, (v) => { s.project = v; const p = S.draft.projects.find((x) => projSlug(x) === v); if (p) s.linkLabel = `${p.brand} × ${p.ip}`; })),
        fld("Link wording", textInput(() => s.linkLabel, (v) => { s.linkLabel = v; }, { label: "ll" + k }))));
    });
    pb.append(h("p", { class: "p-note" }, "Panel titles, hooks and tags are in the Text tab."));
  };
  function focusPicker(s) {
    const pos = ["20% 20%", "50% 20%", "80% 20%", "20% 50%", "50% 50%", "80% 50%", "20% 80%", "50% 80%", "80% 80%"];
    const near = (v) => { const [x, y] = String(v || "50% 50%").split(" ").map(parseFloat); let best = 4, d = 1e9; pos.forEach((p, i) => { const [a, b] = p.split(" ").map(parseFloat); const dd = (a - x) ** 2 + (b - y) ** 2; if (dd < d) { d = dd; best = i; } }); return best; };
    const cur = near(s.position);
    return h("div", { style: "display:flex;gap:12px;align-items:center" }, h("div", { class: "focus-grid" }, pos.map((p, i) => h("button", { type: "button", class: i === cur ? "on" : "", "aria-label": p, onclick: () => { snapshot(); s.position = p; changed({ rerenderPanel: true }); } }))), h("span", { class: "f-hint" }, "Pick the spot that matters most (a face, a product)."));
  }
  CONTENT.partners = (pb) => {
    pb.append(h("p", { class: "p-note" }, "Logos are grouped by sector. Click a logo to rename it, change its link, replace it or move it to another group."));
    S.draft.partnerGroups.forEach((g, gi) => {
      const card = h("div", { class: "pgroup-card" });
      card.append(h("div", { class: "f-top" },
        textInput(() => g.name, (v) => { g.name = v; }, { group: "gname" + gi }),
        h("span", { class: "i-tools" },
          h("button", { type: "button", title: "Move group up", "aria-label": "Move group up", disabled: gi === 0, onclick: () => { snapshot(); const a = S.draft.partnerGroups; [a[gi - 1], a[gi]] = [a[gi], a[gi - 1]]; changed({ rerenderPanel: true }); } }, svg("up")),
          h("button", { type: "button", title: "Move group down", "aria-label": "Move group down", disabled: gi === S.draft.partnerGroups.length - 1, onclick: () => { snapshot(); const a = S.draft.partnerGroups; [a[gi + 1], a[gi]] = [a[gi], a[gi + 1]]; changed({ rerenderPanel: true }); } }, svg("down")),
          h("button", { type: "button", class: "del", title: "Delete group", "aria-label": "Delete group", onclick: () => { snapshot(); S.draft.partnerGroups.splice(gi, 1); changed({ rerenderPanel: true }); toast(`Deleted group “${g.name}”`, false, { label: "Undo", fn: undo }); } }, svg("trash")))));
      const grid = h("div", { class: "logo-grid" });
      g.logos.forEach((l, li) => {
        const id = `logo:${gi}:${li}`, open = S.openItem === id;
        const c = h("button", { type: "button", class: `logo-card${open ? " open" : ""}`, draggable: true, onclick: () => { S.openItem = open ? null : id; renderPanel(); } },
          h("div", { class: "thumb logo", style: `background-image:url("${assetUrl(l.img)}")` }), h("span", {}, l.name));
        dragify(c, grid, (from, to) => { snapshot(); const [m] = g.logos.splice(from, 1); g.logos.splice(to, 0, m); S.openItem = null; changed({ rerenderPanel: true }); });
        grid.append(c);
        if (open) grid.append(h("div", { class: "logo-edit" },
          fld("Name", textInput(() => l.name, (v) => { l.name = v; }, { group: "ln" + id })),
          fld("Website", textInput(() => l.url, (v) => { l.url = v; }, { type: "url", placeholder: "https://", group: "lu" + id })),
          mediaPicker({ label: "Logo", logo: true, get: () => l.img, set: (p) => { l.img = p; } }),
          h("div", { class: "row2" },
            fld("Move to group", select2(S.draft.partnerGroups.map((x, i) => [String(i), x.name]), () => String(gi), (v) => { const [m] = g.logos.splice(li, 1); S.draft.partnerGroups[+v].logos.push(m); S.openItem = null; })),
            h("div", { style: "display:flex;gap:6px;align-items:end" },
              h("button", { type: "button", class: "mini", disabled: li === 0, onclick: () => { snapshot(); [g.logos[li - 1], g.logos[li]] = [g.logos[li], g.logos[li - 1]]; S.openItem = `logo:${gi}:${li - 1}`; changed({ rerenderPanel: true }); } }, "◀ Earlier"),
              h("button", { type: "button", class: "mini", disabled: li === g.logos.length - 1, onclick: () => { snapshot(); [g.logos[li + 1], g.logos[li]] = [g.logos[li], g.logos[li + 1]]; S.openItem = `logo:${gi}:${li + 1}`; changed({ rerenderPanel: true }); } }, "Later ▶"),
              h("button", { type: "button", class: "mini danger", onclick: () => { snapshot(); g.logos.splice(li, 1); S.openItem = null; changed({ rerenderPanel: true }); toast(`Removed ${l.name}`, false, { label: "Undo", fn: undo }); } }, "Delete")))));
      });
      const add = h("button", { type: "button", class: "logo-card", title: "Add logos", style: "border-style:dashed;color:var(--ink-3);font-size:20px;min-height:66px" }, "+");
      add.onclick = async () => {
        const files = await pickFiles("image/*", true); const added = [];
        for (const f of files) { const u = await upload(f, "logo"); if (u) added.push({ name: f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "), img: u.path, url: "" }); }
        if (!added.length) return; snapshot(); g.logos.push(...added); S.openItem = `logo:${gi}:${g.logos.length - 1}`; changed({ rerenderPanel: true }); toast(`Added ${added.length} logo${added.length > 1 ? "s" : ""}. Give ${added.length > 1 ? "them names and links" : "it a name and link"}.`);
      };
      grid.append(add);
      card.append(grid);
      pb.append(card);
    });
    pb.append(h("button", { type: "button", class: "add-btn", onclick: () => { snapshot(); S.draft.partnerGroups.push({ name: "New group", logos: [] }); changed({ rerenderPanel: true }); } }, "+ Add a group"));
  };
  CONTENT.quotes = (pb) => {
    pb.append(h("p", { class: "p-note" }, "This section appears on the site as soon as there is at least one quote. Only use real quotes you have permission to publish."));
    pb.append(listEditor(S.draft.testimonials, { key: "quote", noun: "quote", addLabel: "Add a quote", title: (q) => q.name || "New quote", sub: (q) => (q.quote || "").slice(0, 60),
      make: () => ({ quote: "", name: "", role: "", company: "" }),
      body: (q) => [fld("Quote", textInput(() => q.quote, (v) => { q.quote = v; }, { long: true, rows: 4, label: "q" })),
        h("div", { class: "row2" }, fld("Name", textInput(() => q.name, (v) => { q.name = v; })), fld("Role", textInput(() => q.role, (v) => { q.role = v; }))),
        fld("Company", textInput(() => q.company, (v) => { q.company = v; }))] }));
  };
  CONTENT.launch = (pb) => {
    pb.append(h("p", { class: "p-note" }, "The “On the slate” cards. Keep them general on the public site; the full list is shared under NDA. (Edited cards show in English for all languages until translated.)"));
    pb.append(listEditor(S.draft.slate, { key: "slate", noun: "card", addLabel: "Add a card", title: (d) => d.kind, sub: (d) => `${d.when} · ${d.note}`,
      make: () => ({ when: "2027", kind: "New release", note: "" }),
      body: (d) => [h("div", { class: "row2" }, fld("When", textInput(() => d.when, (v) => { d.when = v; })), fld("Type", textInput(() => d.kind, (v) => { d.kind = v; }))),
        fld("Description", textInput(() => d.note, (v) => { d.note = v; }))] }));
  };
  CONTENT.contact = (pb) => {
    const C = S.draft.contact; C.address = C.address || [];
    pb.append(fld("Email address", textInput(() => C.email, (v) => { C.email = v.trim(); }, { type: "email" }), "Shown in Contact and the footer."));
    pb.append(fld("LinkedIn page", textInput(() => C.linkedin, (v) => { C.linkedin = v.trim(); }, { type: "url" })));
    pb.append(fld("Address", textInput(() => C.address.join("\n"), (v) => { C.address = v.split("\n").map((x) => x.trim()).filter(Boolean); }, { long: true, rows: 3 }), "One line per row."));
    pb.append(mediaPicker({ label: "Background picture", get: () => S.draft.backgrounds.contactBg, set: (p) => { S.draft.backgrounds.contactBg = p; }, hint: "Shown very faint behind the form." }));
    pb.append(h("p", { class: "p-note" }, "Where enquiries are sent is under Settings (bottom left)."));
  };
  CONTENT.settings = (pb) => {
    const st = S.draft.settings, ej = st.emailjs;
    pb.append(h("div", { class: "group-title" }, "Enquiry emails (EmailJS)"));
    pb.append(h("p", { class: "p-note" }, "Fill these in to make the contact form send the branded emails. See EMAIL-SETUP.md for the 10-minute setup."));
    pb.append(fld("Public key", textInput(() => ej.publicKey, (v) => { ej.publicKey = v.trim(); }, { reloadless: true })));
    pb.append(fld("Service ID", textInput(() => ej.serviceId, (v) => { ej.serviceId = v.trim(); }, { placeholder: "service_…" })));
    pb.append(h("div", { class: "row2" },
      fld("Team email template ID", textInput(() => ej.notifyTemplate, (v) => { ej.notifyTemplate = v.trim(); }, { placeholder: "template_…" })),
      fld("Confirmation template ID", textInput(() => ej.confirmTemplate, (v) => { ej.confirmTemplate = v.trim(); }, { placeholder: "template_…" }))));
    pb.append(h("div", { class: "group-title" }, "Book a call & WhatsApp"));
    pb.append(fld("Booking link", textInput(() => st.booking, (v) => { st.booking = v.trim(); }, { type: "url", placeholder: "https://calendly.com/brandinfinity/30min" }), "A Calendly, Google Calendar or Microsoft Bookings link. Used by the “Book a call” add-on (switch it on under Add-ons)."));
    pb.append(h("div", { class: "row2" },
      fld("WhatsApp number", textInput(() => st.whatsapp, (v) => { st.whatsapp = v.trim(); }, { placeholder: "+65 9123 4567" }), "With country code. Used by the WhatsApp add-on."),
      fld("WhatsApp first message", textInput(() => st.whatsappText, (v) => { st.whatsappText = v; }))));
    pb.append(h("div", { class: "group-title" }, "Enquiries sheet"));
    pb.append(fld("Google Sheet script address", textInput(() => st.sheetEndpoint, (v) => { st.sheetEndpoint = v.trim(); }, { type: "url", placeholder: "https://script.google.com/macros/s/…/exec" }), "Logs every enquiry as a row. Setup: integrations/ENQUIRIES-SHEET.md."));
    pb.append(fld("Sheet link for the team (optional)", textInput(() => st.sheetUrl, (v) => { st.sheetUrl = v.trim(); }, { type: "url", placeholder: "https://docs.google.com/spreadsheets/…" })));
    pb.append(h("div", { class: "group-title" }, "Website address"));
    pb.append(fld("Public address of the site", textInput(() => st.siteUrl, (v) => { st.siteUrl = v.trim(); }, { type: "url" }), "Used for shareable links and link previews. Change it when the site moves to brandinfinity.sg."));
    pb.append(h("div", { class: "group-title" }, "AI translation (this computer only)"));
    const aiIn = h("input", { type: "password", placeholder: "sk-ant-…", value: aiKey(), autocomplete: "off" });
    pb.append(fld("Anthropic API key", aiIn, "Adds ✨ Translate buttons to text fields. Stored only in this browser, never published. Use a key from a workspace with a monthly spend limit."));
    pb.append(h("div", { style: "display:flex;gap:8px;flex-wrap:wrap" },
      h("button", { type: "button", class: "btn2", onclick: () => { const v = aiIn.value.trim(); if (v) localStorage.setItem(LS.ai, v); else localStorage.removeItem(LS.ai); toast(v ? "Translation key saved in this browser" : "Translation key removed"); renderPanel(); } }, "Save key"),
      aiKey() ? h("button", { type: "button", class: "btn2", onclick: () => { localStorage.removeItem(LS.ai); toast("Translation key removed"); renderPanel(); } }, "Remove key") : null));
    pb.append(h("div", { class: "group-title" }, "Visitor analytics"));
    pb.append(fld("GoatCounter code", textInput(() => st.goatcounter, (v) => { st.goatcounter = v.trim(); }, { placeholder: "brandinfinity" }), "The part before .goatcounter.com. See ANALYTICS.md."));
    pb.append(fld("Microsoft Clarity project ID", textInput(() => st.clarity, (v) => { st.clarity = v.trim(); }), "Optional: heatmaps and replays. Needs a cookie notice on the live domain."));
    pb.append(h("div", { class: "group-title" }, "Access & activity"));
    const g = ghConf();
    pb.append(h("p", { class: "p-note" }, `Signed in as ${S.user ? (S.user.name || S.user.login) : "an editor"} · publishing to ${g.owner}/${g.repo} (${g.branch}) · ${g.remembered ? "kept signed in on this computer" : "signs out when the browser closes or after 30 minutes idle"}.`));
    pb.append(h("div", { style: "display:flex;gap:8px;flex-wrap:wrap" }, h("button", { type: "button", class: "btn2", onclick: () => signOut() }, "Sign out")));
    const act = h("ul", { class: "activity" }, h("li", {}, h("span"), h("span", { class: "f-hint" }, "Loading recent changes…")));
    pb.append(fld("Recent changes to the site", act, "Every publish is recorded with who made it. Remove someone's access by deleting their key on GitHub."));
    loadActivity(act);
  };
  // Header & footer have text only
  CONTENT.header = null; CONTENT.footer = null;
  CONTENT.addons = (pb) => {
    const st = S.draft.settings, ao = st.addons;
    pb.append(h("p", { class: "p-note" }, "Extras for the public site. They're all off by default, so the site looks as it always has. Switch one on, check the preview, then Publish."));
    ADDONS.forEach(([k, name, desc]) => {
      const cb = h("input", { type: "checkbox", checked: !!ao[k] });
      cb.addEventListener("change", () => { snapshot(); if (cb.checked) ao[k] = true; else delete ao[k]; changed({ rerenderPanel: true, blocks: k === "finder" }); toast(`${cb.checked ? "Switched on" : "Switched off"}: ${name}`); });
      const missing = ao[k] && ((k === "booking" && !st.booking) || (k === "whatsapp" && !st.whatsapp));
      pb.append(h("label", { class: "check", style: "align-items:flex-start;margin:0 0 12px" }, cb,
        h("span", {}, h("b", {}, name), h("small", { class: "f-hint", style: "display:block" }, desc),
          missing ? h("small", { class: "f-hint", style: "display:block;color:#b3261e" }, k === "booking" ? "No booking link yet: add it in Settings, or the button stays hidden." : "No WhatsApp number yet: add it in Settings, or the button stays hidden.") : null)));
    });
    pb.append(h("p", { class: "p-note" }, "Pitch pages, Insights, History and ✨ Translate are editor tools and don't change the public site."));
  };
  delete CONTENT.header; delete CONTENT.footer;

  /* ---------- Pitch pages ---------- */
  const pitchUrl = (pt) => { let u = (S.draft.settings.siteUrl || "").trim(); if (u && !u.endsWith("/")) u += "/"; return `${u}for/${window.BI_PAGEGEN.pitchId(pt.id || pt.brand)}/`; };
  const publishedPitch = (pt) => (S.base.pitches || []).some((x) => window.BI_PAGEGEN.pitchId(x.id || x.brand) === window.BI_PAGEGEN.pitchId(pt.id || pt.brand));
  CONTENT.pitches = (pb) => {
    pb.append(h("p", { class: "p-note" }, "A personal page for one prospect: their name and logo, ideas for them, hand-picked case studies and a way to book a call. Send them the link instead of a generic deck. Pages are unlisted (hidden from Google) and can expire."));
    const pts = S.draft.pitches;
    pb.append(listEditor(pts, { key: "pitch", noun: "pitch page", addLabel: "Create a pitch page", logo: true,
      title: (pt) => `Brand Infinity × ${pt.brand || "…"}`, sub: (pt) => `/for/${window.BI_PAGEGEN.pitchId(pt.id || pt.brand)}/${pt.expires ? ` · until ${pt.expires}` : ""}${publishedPitch(pt) ? "" : " · not published yet"}`,
      thumb: (pt) => pt.logo,
      make: () => { const d = new Date(); d.setMonth(d.getMonth() + 3); return { id: "", brand: "New prospect", logo: "", tagline: "", intro: "", ipTypes: ["tentpole"], ideas: [], projects: S.draft.projects.filter((p) => p.highlight).slice(0, 3).map(projSlug), contact: { name: (S.user && (S.user.name || S.user.login)) || "", role: "", email: S.draft.contact.email || "" }, expires: d.toISOString().slice(0, 10) }; },
      body: (pt, i) => {
        pt.contact = pt.contact || {}; pt.ideas = pt.ideas || []; pt.ipTypes = pt.ipTypes || []; pt.projects = pt.projects || [];
        // keep the preview on the pitch being edited
        if (S.previewPitch !== i) { S.previewPitch = i; setTimeout(() => loadPreview(), 0); }
        const link = pitchUrl(pt);
        return [
          h("div", { class: "row2" },
            fld("Prospect (brand name)", textInput(() => pt.brand, (v) => { pt.brand = v; }, { group: "pb" + i })),
            fld("Page address", textInput(() => pt.id, (v) => { pt.id = window.BI_PAGEGEN.pitchId(v); }, { placeholder: window.BI_PAGEGEN.pitchId(pt.brand), group: "pid" + i }), `…/for/${window.BI_PAGEGEN.pitchId(pt.id || pt.brand)}/`)),
          h("div", { style: "display:flex;gap:8px;flex-wrap:wrap;align-items:center" },
            h("button", { type: "button", class: "btn2", onclick: async () => { try { await navigator.clipboard.writeText(link); toast("Link copied"); } catch (e) { toast(link); } } }, "Copy link"),
            h("a", { class: "btn2", style: "display:inline-flex;align-items:center;text-decoration:none;color:inherit", href: `../pitch.html?preview=draft&p=${encodeURIComponent(window.BI_PAGEGEN.pitchId(pt.id || pt.brand))}`, target: "_blank", rel: "noopener" }, "Open preview"),
            h("span", { class: "f-hint" }, publishedPitch(pt) ? "Live at this link." : "The link works once you press Publish.")),
          mediaPicker({ label: "Their logo (optional)", logo: true, allowClear: true, get: () => pt.logo, set: (v) => { pt.logo = v; } }),
          fld("Small line above the title", textInput(() => pt.tagline, (v) => { pt.tagline = v; }, { placeholder: `A few ideas for ${pt.brand}` })),
          fld("Personal intro", textInput(() => pt.intro, (v) => { pt.intro = v; }, { long: true, rows: 4, placeholder: `We help brands like ${pt.brand} step into the world's biggest stories…` }), "Two or three sentences in your own words: why them, why now."),
          fld("Types of IP to suggest", h("div", { style: "display:grid;gap:4px" }, Object.entries(IPT).map(([k, n]) => toggle(n, () => pt.ipTypes.includes(k), (v) => { pt.ipTypes = pt.ipTypes.filter((x) => x !== k); if (v) pt.ipTypes.push(k); })))),
          fld("Your own ideas (optional)", ideasEditor(pt.ideas), "E.g. “GrabFood × summer blockbuster: limited packaging and in-app hunts in release week.”"),
          fld("Case studies to show", h("div", { style: "display:grid;gap:4px;max-height:220px;overflow:auto" }, S.draft.projects.map((p) => toggle(`${p.brand} × ${p.ip}`, () => pt.projects.includes(projSlug(p)), (v) => { const sl = projSlug(p); pt.projects = pt.projects.filter((x) => x !== sl); if (v) pt.projects.push(sl); })))),
          mediaPicker({ label: "Big background picture (optional)", allowClear: true, get: () => pt.heroImage || "", set: (v) => { pt.heroImage = v; }, hint: "Defaults to the first case study's picture." }),
          h("div", { class: "row2" },
            fld("From (name)", textInput(() => pt.contact.name, (v) => { pt.contact.name = v; })),
            fld("Role", textInput(() => pt.contact.role, (v) => { pt.contact.role = v; }))),
          h("div", { class: "row2" },
            fld("Reply email", textInput(() => pt.contact.email, (v) => { pt.contact.email = v.trim(); }, { type: "email" })),
            fld("Available until", (() => { const el = h("input", { type: "date", class: "in", value: pt.expires || "" }); el.style.cssText = "border:1px solid var(--line-2);border-radius:8px;padding:8px 10px"; el.addEventListener("change", () => { snapshot(); pt.expires = el.value; changed({ rerenderPanel: true }); }); return el; })(), "After this date the page says it has expired."))
        ];
      } }));
    if (!pts.length) pb.append(h("p", { class: "f-hint" }, "No pitch pages yet."));
  };
  function ideasEditor(arr) {
    const box = h("div", { class: "pairs" });
    arr.forEach((r, i) => box.append(h("div", { class: "pair", style: "grid-template-columns:1fr 1.4fr 26px" },
      textInput(() => r.title, (v) => { r.title = v; }, { placeholder: "Idea", group: "it" + i }),
      textInput(() => r.text, (v) => { r.text = v; }, { placeholder: "One line on how it works", group: "ix" + i }),
      h("button", { type: "button", class: "mini danger", "aria-label": "Remove", onclick: () => { snapshot(); arr.splice(i, 1); changed({ rerenderPanel: true }); } }, "×"))));
    box.append(h("button", { type: "button", class: "mini", style: "justify-self:start", onclick: () => { snapshot(); arr.push({ title: "", text: "" }); changed({ rerenderPanel: true }); } }, "+ Add an idea"));
    return box;
  }

  /* ---------- Insights (GoatCounter) ---------- */
  CONTENT.insights = (pb) => {
    const code = (S.draft.settings.goatcounter || "").trim();
    if (!code) { pb.append(h("p", { class: "p-note" }, "Visitor stats aren't switched on yet. Create a free GoatCounter account (see ANALYTICS.md), then enter its code under Settings → Visitor analytics and publish.")); return; }
    const dash = `https://${code}.goatcounter.com`;
    const keyIn = h("input", { type: "password", placeholder: "GoatCounter API key", value: localStorage.getItem(LS.gc) || "", autocomplete: "off" });
    pb.append(h("p", { class: "p-note" }, "Numbers from the last 30 days. For more detail open the full dashboard."), h("a", { class: "btn2", style: "display:inline-flex;align-items:center;justify-self:start;text-decoration:none;color:inherit", href: dash, target: "_blank", rel: "noopener" }, "Open the GoatCounter dashboard ↗"));
    if (!localStorage.getItem(LS.gc)) {
      pb.append(fld("Show the numbers here", keyIn, "In GoatCounter: Settings → API → create a key with “Read statistics”. Stored only in this browser."));
      pb.append(h("button", { type: "button", class: "btn2", style: "justify-self:start", onclick: () => { const v = keyIn.value.trim(); if (!v) return; localStorage.setItem(LS.gc, v); renderPanel(); } }, "Save key"));
      return;
    }
    const out = h("div", { style: "display:grid;gap:14px" }, h("p", { class: "f-hint" }, "Loading…"));
    pb.append(out, h("button", { type: "button", class: "mini", style: "justify-self:start", onclick: () => { localStorage.removeItem(LS.gc); renderPanel(); } }, "Remove key"));
    loadInsights(code, out);
  };
  async function loadInsights(code, out) {
    const key = localStorage.getItem(LS.gc), end = new Date(), start = new Date(Date.now() - 30 * 864e5);
    const q = `start=${start.toISOString().slice(0, 10)}&end=${end.toISOString().slice(0, 10)}`;
    const get = async (path) => { const r = await fetch(`https://${code}.goatcounter.com/api/v0${path}`, { headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" } }); if (!r.ok) { const e = new Error("HTTP " + r.status); e.status = r.status; throw e; } return r.json(); };
    try {
      const [tot, hits] = await Promise.all([get(`/stats/total?${q}`), get(`/stats/hits?${q}&limit=100`)]);
      const rows = (hits.hits || []).map((x) => ({ path: String(x.path || "").replace(/^\//, ""), count: x.count || 0, event: !!x.event }));
      const pick = (pre) => rows.filter((r) => r.path.startsWith(pre)).sort((a, b) => b.count - a.count);
      const list = (title, items, fmt) => fld(title, items.length ? h("ol", { style: "margin:0;padding-left:18px;display:grid;gap:4px;font-size:13px" }, items.slice(0, 8).map((r) => h("li", {}, h("b", {}, String(r.count)), " · ", fmt(r.path)))) : h("p", { class: "f-hint" }, "Nothing yet."));
      const sec = {}; pick("time/").forEach((r) => { const [, name, t] = r.path.split("/"); if (t === "30s") sec[name] = r.count; });
      out.innerHTML = "";
      out.append(
        h("div", { class: "row2" },
          fld("Visits", h("strong", { style: "font-size:28px" }, String(tot.total != null ? tot.total : "–"))),
          fld("Enquiries sent", h("strong", { style: "font-size:28px" }, String((rows.find((r) => r.path === "enquiry-sent") || {}).count || 0)))),
        list("Sections people stayed 30s+ on", Object.entries(sec).map(([k, v]) => ({ path: k, count: v })).sort((a, b) => b.count - a.count), (p) => p),
        list("Most-opened case studies", pick("case-open/"), (p) => p.replace("case-open/", "")),
        list("Pitch pages opened", pick("pitch-open/"), (p) => p.replace("pitch-open/", "")),
        list("Top clicks", pick("click/"), (p) => p.replace("click/", "").replace(/\//, " → ")),
        list("“Find your IP” answers", pick("finder/done/"), (p) => p.replace("finder/done/", "").replace(/\//g, " · ")));
    } catch (e) {
      out.innerHTML = "";
      out.append(h("p", { class: "p-note warn" }, e.status === 401 || e.status === 403 ? "GoatCounter didn't accept that key. Check it has “Read statistics”, or remove it and add a new one." : "Couldn't load the numbers here (GoatCounter may not allow this browser to read them directly). The dashboard link above always works."));
    }
  }

  /* ---------- History & restore ---------- */
  CONTENT.history = (pb) => {
    pb.append(h("p", { class: "p-note" }, "Every publish is saved. Restoring loads an earlier version into the editor as a draft: check it in the preview, then press Publish to put it live. Nothing changes on the site until you do."));
    const ul = h("ul", { class: "activity" }, h("li", {}, h("span"), h("span", { class: "f-hint" }, "Loading versions…")));
    pb.append(ul);
    const c = ghConf();
    gh(`/repos/${c.owner}/${c.repo}/commits?sha=${c.branch}&path=projects.js&per_page=15`).then((list) => {
      ul.innerHTML = "";
      list.forEach((x, i) => ul.append(h("li", { style: "grid-template-columns:26px 1fr auto;align-items:center" },
        x.author && x.author.avatar_url ? h("img", { src: x.author.avatar_url + "&s=52", alt: "" }) : h("span"),
        h("span", {}, h("b", {}, (x.author && x.author.login) || (x.commit.author && x.commit.author.name) || "Someone"), " ", x.commit.message.split("\n")[0].replace(/^Site editor: /, "").slice(0, 80),
          h("span", { class: "when" }, relTime(x.commit.author.date) + (i === 0 ? " · live now" : ""))),
        i === 0 ? h("span", { class: "f-hint" }, "Current") : h("button", { type: "button", class: "mini", onclick: () => restoreVersion(x) }, "Restore"))));
      if (!list.length) ul.append(h("li", {}, h("span"), h("span", { class: "f-hint" }, "No earlier versions yet.")));
    }).catch(() => { ul.innerHTML = ""; ul.append(h("li", {}, h("span"), h("span", { class: "f-hint" }, "Couldn't load the history right now."))); });
  };
  async function restoreVersion(x) {
    const ok = await ask({ title: "Restore this version?", body: [h("p", {}, `“${x.commit.message.split("\n")[0].replace(/^Site editor: /, "").slice(0, 120)}”, ${relTime(x.commit.author.date)}.`), h("p", {}, "It replaces your current draft. The live site doesn't change until you publish, and you can undo this.")], ok: "Restore as draft" });
    if (!ok) return;
    try {
      const c = ghConf();
      const f = await gh(`/repos/${c.owner}/${c.repo}/contents/projects.js?ref=${x.sha}`);
      const data = parseData(b64utf8(f.content));
      const keepPub = (S.draft.settings || {}).publishing;
      snapshot(); S.draft = data; normalize(S.draft); if (keepPub) S.draft.settings.publishing = keepPub;
      changed({ rerenderPanel: true, blocks: true });
      toast("Earlier version loaded as a draft. Check the preview, then Publish.", false, { label: "Undo", fn: undo });
    } catch (e) { toast("Couldn't load that version: " + e.message, true); }
  }

  /* ---------- AI translation (Claude, with the editor's own key) ---------- */
  async function aiTranslate(fields, btn) {
    const key = aiKey(); if (!key || !fields.length) return;
    const label = btn ? btn.textContent : ""; if (btn) { btn.disabled = true; btn.textContent = "Translating…"; }
    let Anthropic;
    try {
      ({ default: Anthropic } = await import("https://esm.sh/@anthropic-ai/sdk@1.20.0"));
      const client = new Anthropic({ apiKey: key, dangerouslyAllowBrowser: true });
      const items = fields.map((f) => ({ id: f.id, text: tget(f.key, "en") != null ? tget(f.key, "en") : f.defs.en }));
      const res = await client.beta.messages.create({
        model: "claude-opus-5-5",
        max_tokens: 16000,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        output_config: {
          effort: "low",
          format: { type: "json_schema", schema: { type: "object", additionalProperties: false, required: ["items"], properties: { items: { type: "array", items: { type: "object", additionalProperties: false, required: ["id", "th", "zh", "ko", "ja"], properties: { id: { type: "string" }, th: { type: "string" }, zh: { type: "string" }, ko: { type: "string" }, ja: { type: "string" } } } } } } }
        },
        system: "You translate website copy for Brand Infinity, a Singapore agency that partners brands with entertainment IP across film, licensing, gaming and streaming. Translate each English string into Thai (th), Simplified Chinese (zh), Korean (ko) and Japanese (ja) as a native copywriter would for a professional marketing website. Keep brand, film, game and product names in English; keep symbols such as × and → and all numbers. Match the length and register of the source: short labels stay short, headlines stay punchy, and keep a final full stop only if the source has one. Return every id you were given.",
        messages: [{ role: "user", content: JSON.stringify({ items }) }]
      });
      if (res.stop_reason === "refusal") throw new Error("The translation request was declined.");
      if (res.stop_reason === "max_tokens") throw new Error("Too much text at once. Translate fewer fields.");
      const text = res.content.filter((b) => b.type === "text").map((b) => b.text).join("");
      const out = (JSON.parse(text).items || []);
      snapshot();
      let n = 0;
      for (const r of out) {
        const f = fields.find((x) => x.id === r.id); if (!f) continue; n++;
        for (const l of ["th", "zh", "ko", "ja"]) if (r[l]) tset(f.key, l, r[l], f.defs[l]);
        if (S.lang !== "en" && r[S.lang]) livePatch(f, S.lang, r[S.lang]);
      }
      changed({ reload: false, rerenderPanel: true });
      toast(`Translated ${n} field${n > 1 ? "s" : ""} into 4 languages. Have a native speaker check important lines.`, false, { label: "Undo", fn: undo });
    } catch (e) {
      const msg = Anthropic && e instanceof Anthropic.AuthenticationError ? "The translation key wasn't accepted. Check it under Settings."
        : Anthropic && e instanceof Anthropic.PermissionDeniedError ? "That key isn't allowed to use this model."
        : Anthropic && e instanceof Anthropic.RateLimitError ? "Too many requests (or the monthly limit is reached). Try again later."
        : Anthropic && e instanceof Anthropic.APIConnectionError ? "Couldn't reach the translation service. Check your connection."
        : e instanceof SyntaxError ? "The translation came back in an unexpected format. Try again."
        : !Anthropic ? "Couldn't load the translation tool. Check your connection."
        : "Translation failed: " + e.message;
      toast(msg, true);
    } finally { if (btn && btn.isConnected) { btn.disabled = false; btn.textContent = label; } }
  }


  /* ---------- Dialogs + toasts ---------- */
  function ask({ title, body = [], ok = "OK", cancel = "Cancel", danger = false, okDisabled = false, build }) {
    return new Promise((res) => {
      const dlg = $("#dlg"), f = $("#dlgForm"); f.innerHTML = "";
      const okBtn = h("button", { class: danger ? "btn2 danger" : "primary-btn big", value: "ok", disabled: okDisabled }, ok);
      put(f, h("h3", {}, title), ...body, h("div", { class: "dlg-btns" }, cancel ? h("button", { class: "btn2", value: "cancel" }, cancel) : null, okBtn));
      if (build) build(f, okBtn);
      dlg.onclose = () => res(dlg.returnValue === "ok");
      dlg.showModal();
    });
  }
  function toast(msg, bad, action) {
    const t = h("div", { class: `toast${bad ? " bad" : ""}` }, msg, action ? h("button", { onclick: () => { action.fn(); t.remove(); } }, action.label) : null);
    $("#toasts").append(t); setTimeout(() => t.remove(), action ? 6000 : 3200);
  }

  /* ---------- Publishing to GitHub ---------- */
  let PUB = {};   // settings.publishing from the live projects.js (public: which repository the site lives in)
  function ghConf() {
    let c = {};
    try { c = JSON.parse(sessionStorage.getItem(LS.gh) || localStorage.getItem(LS.gh) || "{}"); } catch (e) {}
    const m = location.hostname.match(/^([\w-]+)\.github\.io$/);
    return {
      owner: c.owner || PUB.owner || (m ? m[1] : ""),
      repo: c.repo || PUB.repo || (m ? location.pathname.split("/").filter(Boolean)[0] || "" : ""),
      branch: c.branch || PUB.branch || "main", token: c.token || "",
      remembered: !!localStorage.getItem(LS.gh)
    };
  }
  function saveCreds(conf, remember) {
    const v = JSON.stringify({ owner: conf.owner, repo: conf.repo, branch: conf.branch, token: conf.token });
    localStorage.removeItem(LS.gh); sessionStorage.removeItem(LS.gh);
    (remember ? localStorage : sessionStorage).setItem(LS.gh, v);
  }
  function clearCreds() { localStorage.removeItem(LS.gh); sessionStorage.removeItem(LS.gh); }
  async function gh(path, opts = {}, conf = ghConf()) {
    const r = await fetch("https://api.github.com" + path, { ...opts, headers: { Accept: "application/vnd.github+json", Authorization: "Bearer " + conf.token, "X-GitHub-Api-Version": "2022-11-28", ...(opts.body ? { "Content-Type": "application/json" } : {}) } });
    if (!r.ok) { const t = await r.text(); const e = new Error(`GitHub ${r.status}: ${t.slice(0, 200)}`); e.status = r.status; throw e; }
    return r.status === 204 ? null : r.json();
  }
  const utf8b64 = (str) => { const bytes = new TextEncoder().encode(str); let bin = ""; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(bin); };
  const b64utf8 = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\n/g, "")), (c) => c.charCodeAt(0)));
  const blobB64 = (blob) => new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(",")[1]); fr.readAsDataURL(blob); });
  function usedPaths(d) {
    const s = JSON.stringify(d); return [...S.pending.keys()].filter((p) => s.includes(JSON.stringify(p).slice(1, -1)));
  }
  async function publish() {
    const conf = ghConf();
    if (!conf.token) { signOut(false, "Please sign in again to publish."); return; }
    const list = summarize(S.base, S.draft);
    const files = usedPaths(S.draft);
    const go = await ask({
      title: `Publish ${list.length} change${list.length > 1 ? "s" : ""}?`,
      body: [h("ul", { class: "changes" }, list.map((x) => h("li", {}, x))),
        files.length ? h("p", { class: "f-hint" }, `Includes ${files.length} new file${files.length > 1 ? "s" : ""} (${Math.round(files.reduce((a, p) => a + S.pending.get(p).blob.size, 0) / 1024)} KB).`) : null,
        h("p", {}, "The live site updates about a minute after publishing.")],
      ok: "Publish now", cancel: "Not yet"
    });
    if (!go) return;
    const bar = h("i"); const step = h("p", {}, "Starting…");
    const dlg = $("#dlg"), f = $("#dlgForm"); f.innerHTML = "";
    f.append(h("h3", {}, "Publishing…"), step, h("div", { class: "progress" }, bar)); dlg.onclose = null; dlg.showModal();
    const prog = (t, pct) => { step.textContent = t; bar.style.width = pct + "%"; };
    try {
      const R = `/repos/${conf.owner}/${conf.repo}`;
      prog("Checking the live version…", 8);
      const ref = await gh(`${R}/git/ref/heads/${conf.branch}`);
      const head = await gh(`${R}/git/commits/${ref.object.sha}`);
      const pj = await gh(`${R}/contents/projects.js?ref=${conf.branch}`);
      const pjText = b64utf8(pj.content);
      const remote = parseData(pjText);
      if (hash(JSON.stringify(remote)) !== S.baseHash) {
        dlg.close();
        const ok = await ask({ title: "Someone else published in the meantime", body: [h("p", {}, "The live site changed after you started editing. Publishing now replaces those changes with your version."), h("p", {}, "To be safe: press Cancel, then Discard all changes and redo your edits on the latest version.")], ok: "Publish anyway", cancel: "Cancel", danger: true });
        if (!ok) return;
        f.innerHTML = ""; f.append(h("h3", {}, "Publishing…"), step, h("div", { class: "progress" }, bar)); dlg.showModal();
      }
      const tree = [];
      let n = 0;
      for (const p of files) {
        prog(`Uploading files (${++n} of ${files.length})…`, 10 + Math.round((n / Math.max(1, files.length)) * 55));
        const b = await gh(`${R}/git/blobs`, { method: "POST", body: JSON.stringify({ content: await blobB64(S.pending.get(p).blob), encoding: "base64" }) });
        tree.push({ path: p, mode: "100644", type: "blob", sha: b.sha });
      }
      prog("Saving content…", 72);
      const newPj = pjText.slice(0, pjText.indexOf("/*DATA-START*/") + 14) + JSON.stringify(S.draft, null, 2) + pjText.slice(pjText.indexOf("/*DATA-END*/"));
      const pjBlob = await gh(`${R}/git/blobs`, { method: "POST", body: JSON.stringify({ content: utf8b64(newPj), encoding: "base64" }) });
      tree.push({ path: "projects.js", mode: "100644", type: "blob", sha: pjBlob.sha });
      // bump ?v= so browsers fetch the new content straight away
      const ix = await gh(`${R}/contents/index.html?ref=${conf.branch}`);
      let ixText = b64utf8(ix.content);
      const vs = [...ixText.matchAll(/\?v=(\d+)/g)].map((m) => +m[1]); const nv = (vs.length ? Math.max(...vs) : 0) + 1;
      ixText = ixText.replace(/\?v=\d+/g, "?v=" + nv);
      const ixBlob = await gh(`${R}/git/blobs`, { method: "POST", body: JSON.stringify({ content: utf8b64(ixText), encoding: "base64" }) });
      tree.push({ path: "index.html", mode: "100644", type: "blob", sha: ixBlob.sha });
      // shareable pages: /work/<project>/ and /for/<pitch>/ (removed ones are deleted)
      const G = window.BI_PAGEGEN;
      const newPages = G.pages(S.draft, String(nv)), oldPaths = new Set();
      try { const ex = await gh(`${R}/git/trees/${head.tree.sha}?recursive=1`); (ex.tree || []).forEach((x) => { if (x.type === "blob" && /^(work|for)\/[^/]+\/index\.html$/.test(x.path)) oldPaths.add(x.path); }); } catch (e) { /* can't list: keep old pages rather than risk a bad delete */ }
      let k = 0;
      for (const pg of newPages) {
        prog(`Building shareable pages (${++k} of ${newPages.length})…`, 72 + Math.round((k / newPages.length) * 12));
        const b = await gh(`${R}/git/blobs`, { method: "POST", body: JSON.stringify({ content: utf8b64(pg.html), encoding: "base64" }) });
        tree.push({ path: pg.path, mode: "100644", type: "blob", sha: b.sha });
        oldPaths.delete(pg.path);
      }
      for (const gone of oldPaths) tree.push({ path: gone, mode: "100644", type: "blob", sha: null });
      prog("Creating the new version…", 85);
      const t = await gh(`${R}/git/trees`, { method: "POST", body: JSON.stringify({ base_tree: head.tree.sha, tree }) });
      const msg = "Site editor: " + (list.slice(0, 3).join("; ") + (list.length > 3 ? ` (+${list.length - 3} more)` : ""));
      const c = await gh(`${R}/git/commits`, { method: "POST", body: JSON.stringify({ message: msg.slice(0, 300), tree: t.sha, parents: [ref.object.sha] }) });
      prog("Going live…", 95);
      await gh(`${R}/git/refs/heads/${conf.branch}`, { method: "PATCH", body: JSON.stringify({ sha: c.sha }) });
      prog("Done", 100);
      // the draft is now the published version
      S.base = clone(S.draft); S.baseHash = hash(JSON.stringify(S.base));
      for (const p of files) { await idb.del(p).catch(() => {}); }
      saveDraft(true); updateStatus();
      dlg.close();
      await ask({ title: "Published ✓", body: [h("div", { class: "ok-big" }, "🎬"), h("p", {}, "Your changes are saved. The live site updates in about a minute."),
        h("p", {}, h("a", { href: "../", target: "_blank", rel: "noopener" }, "Open the live site"), " · Refresh it if it still shows the old version.")], ok: "Back to editing", cancel: null });
      watchLive();
    } catch (err) {
      try { dlg.close(); } catch (e) {}
      await ask({ title: "Couldn't publish", body: [h("p", {}, err.status === 401 ? "Your access key has expired or was removed. Sign out and sign in with a new key." : err.status === 403 || err.status === 404 ? "The access key can't save to this project. Check it has “Contents: Read and write” for the right repository." : "Something went wrong talking to GitHub. Your changes are safe in this browser. Try again in a minute."), h("p", { class: "f-hint" }, err.message)], ok: "OK", cancel: null });
    }
  }
  function watchLive() {
    const want = S.baseHash; let tries = 0;
    const tick = async () => {
      tries++;
      try { const r = await fetch("../projects.js?live=" + Date.now(), { cache: "no-store" }); const d = parseData(await r.text()); if (hash(JSON.stringify(d)) === want) { toast("Your changes are live now ✓"); return; } } catch (e) {}
      if (tries < 24) setTimeout(tick, 10000);
    };
    setTimeout(tick, 15000);
  }

  /* ---------- Wire up the chrome ---------- */
  $$(".seg button").forEach((b) => b.addEventListener("click", () => {
    $$(".seg button").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
    $("#frameWrap").dataset.device = b.dataset.device;
  }));
  $("#previewLang").addEventListener("change", (e) => { S.lang = e.target.value; loadPreview(true); });
  $("#clickEdit").addEventListener("change", (e) => { const d = fdoc(); if (d) d.documentElement.classList.toggle("cms-edit", e.target.checked); });
  $("#undoBtn").addEventListener("click", undo);
  $("#redoBtn").addEventListener("click", redo);
  $("#publishBtn").addEventListener("click", publish);
  $("#discardBtn").addEventListener("click", async () => {
    const ok = await ask({ title: "Discard all unpublished changes?", body: [h("p", {}, "This brings the editor back to what's live on the site. It can't be undone.")], ok: "Discard changes", danger: true });
    if (!ok) return;
    S.draft = clone(S.base); normalize(S.draft); S.history = []; S.future = [];
    await idb.clear().catch(() => {}); S.pending.clear();
    changed({ rerenderPanel: true, blocks: true }); updateStatus(); toast("Back to the live version");
  });
  addEventListener("keydown", (e) => {
    const typing = e.target.matches("input, textarea, select");
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z" && !typing) { e.preventDefault(); e.shiftKey ? redo() : undo(); }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") { e.preventDefault(); saveDraft(); toast("Draft saved. Press Publish to put it live."); }
    if (e.key === "Escape" && $("#app").classList.contains("panel-open") && !typing) $("#app").classList.remove("panel-open");
  });
  if (!location.hostname.endsWith("github.io") && !["localhost", "127.0.0.1"].includes(location.hostname)) {
    // On other hosts (e.g. Netlify) the editor still edits, but publishing goes to GitHub, which may not be what serves this host
    console.info("Site editor: publishing commits to GitHub; make sure this host deploys from that repository.");
  }

  window.BI_CMS = { S, summarize, publish, undo, redo };   // for tests
  /* ---------- Sign-in gate ---------- */
  const relTime = (iso) => { const m = Math.round((Date.now() - new Date(iso)) / 60000); return m < 1 ? "just now" : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : new Date(iso).toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" }); };
  async function loadActivity(ul) {
    const c = ghConf();
    try {
      const list = await gh(`/repos/${c.owner}/${c.repo}/commits?sha=${c.branch}&per_page=8`);
      ul.innerHTML = "";
      list.forEach((x) => ul.append(h("li", {},
        x.author && x.author.avatar_url ? h("img", { src: x.author.avatar_url + "&s=52", alt: "" }) : h("span"),
        h("span", {}, h("b", {}, (x.author && x.author.login) || (x.commit.author && x.commit.author.name) || "Someone"), " ",
          h("a", { href: x.html_url, target: "_blank", rel: "noopener" }, x.commit.message.split("\n")[0].replace(/^Site editor: /, "").slice(0, 90)),
          h("span", { class: "when" }, relTime(x.commit.author.date))))));
      if (!list.length) ul.append(h("li", {}, h("span"), h("span", { class: "f-hint" }, "No changes yet.")));
    } catch (e) { ul.innerHTML = ""; ul.append(h("li", {}, h("span"), h("span", { class: "f-hint" }, "Couldn't load the history right now."))); }
  }
  async function verifyKey(conf) {
    if (!conf.owner || !conf.repo) { const e = new Error("Missing project"); e.code = "project"; throw e; }
    // 1. is this a real, active key? (an unknown key gets 401 here, even though the project itself is public)
    let user = null;
    try { user = await gh("/user", {}, conf); } catch (e) { if (e.status === 401) throw e; }
    // 2. can it change the website's project?
    const repo = await gh(`/repos/${conf.owner}/${conf.repo}`, {}, conf);
    if (!repo.permissions) { const e = new Error("unknown key"); e.status = 401; throw e; }   // answered as an anonymous visitor
    if (!repo.permissions.push) { const e = new Error("read only"); e.code = "readonly"; throw e; }
    return user;
  }
  const gateMsg = (e) => e.code === "project" ? "Fill in the project settings below (owner and repository)."
    : e.code === "readonly" ? "This key can see the website's project but can't change it. It needs “Contents: Read and write”."
    : e.status === 401 ? "That key didn't work. It may be mistyped, expired or switched off."
    : e.status === 404 ? "This key doesn't have access to the website's project. Check “Repository access” when creating it."
    : e.status === 403 ? "GitHub refused this key (too many attempts or not allowed). Wait a minute and try again."
    : "Couldn't reach GitHub. Check your internet connection and try again.";
  function showGate(msg) {
    const c = ghConf();
    $("#app").hidden = true; $("#gate").hidden = false;
    $("#gateChecking").hidden = true; $("#gateForm").hidden = false;
    $("#gateOwner").value = c.owner; $("#gateRepo").value = c.repo; $("#gateBranch").value = c.branch;
    $("#gateRepoName").textContent = c.repo || "the site's repository";
    const err = $("#gateErr"); err.hidden = !msg; err.textContent = msg || "";
    $("#gateKey").value = ""; setTimeout(() => $("#gateKey").focus(), 30);
  }
  let entered = false;
  function enter(user) {
    S.user = user;
    $("#gate").hidden = true; $("#app").hidden = false;
    $("#whoName").textContent = user ? (user.name || user.login) : "Signed in";
    if (user && user.avatar_url) $("#whoAvatar").src = user.avatar_url + "&s=52"; else $("#whoAvatar").removeAttribute("src");
    $("#who").title = user ? `Signed in as ${user.login}` : "Signed in";
    if (!entered) { entered = true; load().catch((e) => { console.error(e); toast("Couldn't load the site content: " + e.message, true); }); }
  }
  async function signOut(askFirst = true, msg) {
    let wipe = false;
    if (askFirst) {
      const cb = h("input", { type: "checkbox" });
      const ok = await ask({ title: "Sign out?", body: [h("p", {}, "You'll need your access key to sign in again."),
        h("label", { class: "check" }, cb, "Also delete my unpublished changes from this computer")], ok: "Sign out" });
      if (!ok) return; wipe = cb.checked;
    }
    clearCreds();
    if (wipe) { localStorage.removeItem(LS.draft); localStorage.removeItem(LS.meta); await idb.clear().catch(() => {}); }
    // a full reload (not just a hash change) so nothing of the editor stays on screen
    location.replace(location.pathname + "?signed-out=" + (msg ? encodeURIComponent(msg) : "1"));
  }
  $("#signOut").addEventListener("click", () => signOut());
  $("#gateForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const conf = { owner: $("#gateOwner").value.trim(), repo: $("#gateRepo").value.trim(), branch: $("#gateBranch").value.trim() || "main", token: $("#gateKey").value.trim() };
    if (!conf.token) return;
    const btn = $("#gateBtn"); btn.disabled = true; btn.textContent = "Checking…"; $("#gateErr").hidden = true;
    try {
      const user = await verifyKey(conf);
      saveCreds(conf, $("#gateRemember").checked);
      enter(user);
    } catch (err) { $("#gateErr").hidden = false; $("#gateErr").textContent = gateMsg(err); $("#gateKey").select(); }
    btn.disabled = false; btn.textContent = "Sign in";
  });
  // Session-only sign-ins lock after 30 minutes without activity
  let lastAct = Date.now();
  ["mousemove", "keydown", "click", "scroll", "touchstart"].forEach((ev) => addEventListener(ev, () => { lastAct = Date.now(); }, { passive: true }));
  setInterval(() => {
    const c = ghConf();
    if (entered && c.token && !c.remembered && Date.now() - lastAct > 30 * 60000) signOut(false, "Signed out after 30 minutes without activity. Your changes are saved; sign in to continue.");
  }, 30000);
  async function startGate() {
    try { const r = await fetch("../projects.js?cms=" + Date.now(), { cache: "no-store" }); PUB = ((parseData(await r.text()).settings) || {}).publishing || {}; } catch (e) {}
    const so = new URLSearchParams(location.search).get("signed-out");
    const note = so && so !== "1" ? so : "";
    if (so) history.replaceState(null, "", location.pathname);
    const c = ghConf();
    if (!c.token) return showGate(note);
    try { enter(await verifyKey(c)); }
    catch (e) {
      if (e.status === 401 || e.status === 404 || e.code) { clearCreds(); return showGate(gateMsg(e) + " Please sign in again."); }
      showGate(gateMsg(e));   // offline etc.: keep the saved key, let them retry
    }
  }
  startGate();
})();
