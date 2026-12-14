/*
  DASHBOARD — visitors and performance, inside the editor.
  Reads GoatCounter's API straight from the browser (it allows that) with a read-only key kept in this browser.
  What the site sends is described in analytics.js: page views, plus events such as "enquiry-sent",
  "time/<section>/30s", "scroll/50%", "session/1m", "case-open/<slug>", "click/<section>/<label>".
  window.BI_DASH.render(el, { code, key, days, sample, links })
*/
(() => {
  "use strict";
  const h = (tag, attrs = {}, ...kids) => {
    const el = tag === "svg" || attrs.svg ? document.createElementNS("http://www.w3.org/2000/svg", tag) : document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false || k === "svg") continue;
      if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    }
    el.append(...kids.flat().filter((x) => x != null && x !== false).map((x) => (typeof x === "string" || typeof x === "number" ? String(x) : x)));
    return el;
  };
  const s = (tag, attrs = {}, ...kids) => h(tag, Object.assign({ svg: true }, attrs), ...kids);
  const fmt = (n) => (n == null ? "–" : Number(n).toLocaleString("en-SG"));
  const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : 0);
  const day = (d) => d.toISOString().slice(0, 10);
  const nice = (d) => new Date(d + "T00:00:00Z").toLocaleDateString("en-SG", { day: "numeric", month: "short", timeZone: "UTC" });
  const SECTION_NAMES = { hero: "Hero", "ip-strip": "IP strip", work: "Our work", products: "Products", "why-us": "Why us", services: "Services", partners: "Partners",
    quotes: "Client quotes", finder: "Find your IP", "launch-band": "Launch band", contact: "Contact", footer: "Footer", "case-study": "Case studies (open)", showreel: "Showreel", header: "Header", "floating-cta": "Floating button" };

  /* ---------- GoatCounter API, paced under its limit of 4 requests a second ---------- */
  function api(code, key) {
    let last = 0;
    return async function get(path) {
      for (let attempt = 0; attempt < 3; attempt++) {
        const wait = Math.max(0, last + 320 - Date.now()); if (wait) await new Promise((r) => setTimeout(r, wait));
        last = Date.now();
        const r = await fetch(`https://${code}.goatcounter.com/api/v0${path}`, { headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" } });
        if (r.status === 429) { await new Promise((res) => setTimeout(res, 1200)); continue; }
        if (!r.ok) { const e = new Error("HTTP " + r.status); e.status = r.status; throw e; }
        return r.json();
      }
      const e = new Error("busy"); e.status = 429; throw e;
    };
  }
  const range = (days, back = 0) => {
    // `days` whole days ending today (UTC), the last one still in progress; `back` shifts to the period before
    const now = new Date(); now.setUTCMinutes(0, 0, 0); now.setUTCHours(now.getUTCHours() + 1);
    const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const start = new Date(today.getTime() - (days - 1 + back * days) * 864e5);
    const end = back ? new Date(start.getTime() + days * 864e5) : now;
    return { start, end, q: `start=${encodeURIComponent(start.toISOString())}&end=${encodeURIComponent(end.toISOString())}` };
  };

  // Turn GoatCounter's answers into the numbers the dashboard shows
  function shape(days, cur, prev, tables) {
    const R = range(days);
    const rows = (cur.hits || []).map((x) => ({ path: String(x.path || "").replace(/^\//, ""), count: x.count || 0, event: !!x.event, stats: x.stats || [] }));
    const prows = (prev.hits || []).map((x) => ({ path: String(x.path || "").replace(/^\//, ""), count: x.count || 0, event: !!x.event }));
    const pages = rows.filter((r) => !r.event), ppages = prows.filter((r) => !r.event);
    const byDay = {};
    for (let d = new Date(R.start); d < R.end; d = new Date(d.getTime() + 864e5)) byDay[day(d)] = 0;
    pages.forEach((r) => r.stats.forEach((st) => { if (st.day in byDay) byDay[st.day] += st.daily || 0; }));
    const ev = (list, name) => (list.find((r) => r.event && r.path === name) || {}).count || 0;
    const pick = (pre) => rows.filter((r) => r.event && r.path.startsWith(pre)).map((r) => ({ name: r.path.slice(pre.length), count: r.count })).sort((a, b) => b.count - a.count);
    const visitors = pages.reduce((a, r) => a + r.count, 0);
    const secs = {}; pick("time/").forEach((r) => { const [name, t] = r.name.split("/"); if (t === "30s") secs[name] = r.count; });
    const hs = (t) => ((t && t.stats) || []).map((x) => ({ name: x.name || "", count: x.count || 0 }));
    return {
      days: Object.entries(byDay).map(([d, v]) => ({ day: d, v })),
      visitors, visitorsPrev: ppages.reduce((a, r) => a + r.count, 0),
      enq: ev(rows, "enquiry-sent"), enqPrev: ev(prows, "enquiry-sent"),
      engaged: ev(rows, "session/1m"), engagedPrev: ev(prows, "session/1m"),
      scroll: ["25%", "50%", "75%", "100%"].map((m) => ({ name: m === "100%" ? "To the bottom" : `${m} of the page`, count: ev(rows, "scroll/" + m) })),
      sections: Object.entries(secs).map(([k, v]) => ({ name: SECTION_NAMES[k] || k, count: v })).sort((a, b) => b.count - a.count),
      cases: pick("case-open/").map((r) => ({ name: r.name.replace(/-/g, " "), count: r.count })),
      clicks: pick("click/").map((r) => { const [sec, ...rest] = r.name.split("/"); return { name: `${rest.join("/")} · ${SECTION_NAMES[sec] || sec}`, count: r.count }; }),
      pitches: pick("pitch-open/"), finder: pick("finder/done/").map((r) => ({ name: r.name.replace(/\//g, " · "), count: r.count })),
      refs: hs(tables.toprefs).map((r) => ({ name: r.name || "Direct, or the source isn't shared", count: r.count })),
      countries: ((tables.locations && tables.locations.stats) || []).map((r) => ({ id: r.id || "", name: r.name || "Unknown", count: r.count || 0 })),
      languages: hs(tables.languages).filter((r) => r.name).map((r) => ({ name: r.name, count: r.count })),
      devices: hs(tables.sizes).map((r) => ({ name: r.name || "Unknown", count: r.count })),
      browsers: hs(tables.browsers).map((r) => ({ name: r.name || "Unknown", count: r.count })),
      truncated: !!cur.more
    };
  }
  async function load(get, days) {
    const cur = range(days), prev = range(days, 1);
    const hits = await get(`/stats/hits?${cur.q}&group=day&limit=100`);
    const hitsPrev = await get(`/stats/hits?${prev.q}&limit=100`);
    const tables = {};
    for (const page of ["toprefs", "locations", "sizes", "browsers", "languages"]) { try { tables[page] = await get(`/stats/${page}?${cur.q}&limit=${page === "locations" ? 100 : 8}`); } catch (e) { if (e.status === 401 || e.status === 403) throw e; } }
    return shape(days, hits, hitsPrev, tables);
  }

  /* ---------- Sample numbers, so the layout can be seen before GoatCounter is set up ---------- */
  function sample(days) {
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const R = range(days), out = [];
    for (let d = new Date(R.start); d < R.end; d = new Date(d.getTime() + 864e5)) { const wk = [0, 6].includes(d.getUTCDay()) ? 0.55 : 1; out.push({ day: day(d), v: Math.round((38 + rnd() * 30) * wk) }); }
    const v = out.reduce((a, x) => a + x.v, 0), n = (f) => Math.round(v * f);
    return {
      days: out, visitors: v, visitorsPrev: Math.round(v * 0.86), enq: Math.max(1, n(0.011)), enqPrev: Math.max(1, n(0.008)), engaged: n(0.41), engagedPrev: n(0.37),
      scroll: [["25% of the page", 0.78], ["50% of the page", 0.55], ["75% of the page", 0.36], ["To the bottom", 0.21]].map(([name, f]) => ({ name, count: n(f) })),
      sections: [["Our work", 0.44], ["Hero", 0.38], ["Services", 0.22], ["Case studies (open)", 0.19], ["Partners", 0.12], ["Contact", 0.09], ["Why us", 0.08]].map(([name, f]) => ({ name, count: n(f) })),
      cases: [["msi venom", 0.09], ["realme spider man far from home", 0.07], ["roborock the garfield movie", 0.05], ["tic tac mobile legends bang bang", 0.04], ["anker transformers", 0.03]].map(([name, f]) => ({ name, count: n(f) })),
      clicks: [["Start a project · Header", 0.12], ["Watch showreel · Hero", 0.1], ["project:msi-venom · Our work", 0.07], ["nav:#services · Header", 0.05], ["email · Contact", 0.03]].map(([name, f]) => ({ name, count: n(f) })),
      pitches: [], finder: [],
      refs: [["Direct, or the source isn't shared", 0.46], ["Google", 0.24], ["LinkedIn", 0.17], ["WhatsApp", 0.07], ["Instagram", 0.04]].map(([name, f]) => ({ name, count: n(f) })),
      countries: [["SG", "Singapore", 0.41], ["MY", "Malaysia", 0.1], ["TH", "Thailand", 0.07], ["ID", "Indonesia", 0.06], ["PH", "Philippines", 0.05], ["HK", "Hong Kong", 0.045], ["VN", "Vietnam", 0.035],
        ["US", "United States", 0.04], ["GB", "United Kingdom", 0.03], ["AU", "Australia", 0.03], ["JP", "Japan", 0.025], ["KR", "South Korea", 0.02], ["IN", "India", 0.02], ["CN", "China", 0.015], ["TW", "Taiwan", 0.012],
        ["AE", "United Arab Emirates", 0.01], ["DE", "Germany", 0.008], ["FR", "France", 0.006], ["CA", "Canada", 0.005], ["", "Unknown", 0.009]].map(([id, name, f]) => ({ id, name, count: Math.max(1, n(f)) })),
      languages: [["English", 0.74], ["Chinese", 0.1], ["Thai", 0.05], ["Malay", 0.04], ["Japanese", 0.03], ["Korean", 0.02]].map(([name, f]) => ({ name, count: n(f) })),
      devices: [["Computer monitors", 0.52], ["Phones", 0.41], ["Tablets and small laptops", 0.07]].map(([name, f]) => ({ name, count: n(f) })),
      browsers: [["Chrome", 0.55], ["Safari", 0.33], ["Edge", 0.08], ["Firefox", 0.04]].map(([name, f]) => ({ name, count: n(f) })),
      truncated: false
    };
  }

  /* ---------- Pieces ---------- */
  let tip;
  const showTip = (e, html) => {
    if (!tip) { tip = h("div", { class: "dash-tip", role: "status" }); document.body.append(tip); }
    tip.innerHTML = html; tip.hidden = false;
    const r = tip.getBoundingClientRect(), x = Math.min(innerWidth - r.width - 8, e.clientX + 14), y = Math.max(8, e.clientY - r.height - 12);
    tip.style.left = x + "px"; tip.style.top = y + "px";
  };
  const hideTip = () => { if (tip) tip.hidden = true; };
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function delta(now, before, days, unit) {
    if (!before && !now) return h("p", { class: "dash-delta flat" }, "No data yet");
    if (!before) return h("p", { class: "dash-delta flat" }, `New in the last ${days} days`);
    const ch = unit === "pt" ? Math.round((now - before) * 10) / 10 : Math.round(((now - before) / before) * 100);
    const up = ch > 0, flat = ch === 0;
    return h("p", { class: `dash-delta ${flat ? "flat" : up ? "up" : "down"}` }, h("span", { "aria-hidden": "true" }, flat ? "→" : up ? "▲" : "▼"), ` ${up ? "+" : ""}${ch}${unit === "pt" ? " pts" : "%"} vs the ${days} days before`);
  }
  function tile(label, value, sub, d) {
    return h("div", { class: "dash-tile" }, h("p", { class: "dash-k" }, label), h("p", { class: "dash-v" }, value), sub ? h("p", { class: "dash-sub" }, sub) : null, d);
  }
  function barList(title, items, total, { note, empty, unit, of = "of all visitors", onPick } = {}) {
    const max = Math.max(1, ...items.map((x) => x.count));
    const box = h("section", { class: "dash-card" }, h("h3", {}, title), note ? h("p", { class: "dash-note" }, note) : null);
    if (!items.length) { box.append(h("p", { class: "dash-empty" }, empty || "Nothing yet.")); return box; }
    const ol = h("ol", { class: "dash-bars" });
    items.slice(0, 8).forEach((x) => {
      const share = total ? pct(x.count, total) : null;
      const val = unit === "share" && total ? `${share}%` : fmt(x.count);
      const li = h("li", { tabindex: 0 },
        h("span", { class: "dash-bl" }, x.name), h("span", { class: "dash-bv" }, val),
        h("span", { class: "dash-bt", "aria-hidden": "true" }, h("i", { style: `width:${Math.max(1.5, (x.count / max) * 100)}%` })));
      const html = `<b>${esc(x.name)}</b><br>${fmt(x.count)} visitors${share != null ? ` · ${share}% ${of}` : ""}`;
      if (onPick) { li.classList.add("pick"); li.addEventListener("click", () => onPick(x)); li.addEventListener("keydown", (e) => { if (e.key === "Enter") onPick(x); }); }
      li.addEventListener("mousemove", (e) => showTip(e, html)); li.addEventListener("mouseleave", hideTip);
      li.addEventListener("focus", () => { const r = li.getBoundingClientRect(); showTip({ clientX: r.left + 40, clientY: r.top }, html); }); li.addEventListener("blur", hideTip);
      ol.append(li);
    });
    box.append(ol);
    return box;
  }
  function dayChart(days) {
    const box = h("section", { class: "dash-card dash-wide" });
    const total = days.reduce((a, x) => a + x.v, 0), avg = days.length ? total / days.length : 0;
    box.append(h("h3", {}, "Visitors per day"), h("p", { class: "dash-note" }, `Average ${fmt(Math.round(avg))} a day. Hover a day for its number.`));
    const holder = h("div", { class: "dash-chart" }); box.append(holder);
    const table = h("details", { class: "dash-table" }, h("summary", {}, "See the numbers as a table"),
      h("table", {}, h("thead", {}, h("tr", {}, h("th", {}, "Day"), h("th", {}, "Visitors"))), h("tbody", {}, days.map((x) => h("tr", {}, h("td", {}, nice(x.day)), h("td", {}, fmt(x.v)))))));
    box.append(table);
    const draw = () => {
      const W = Math.max(280, holder.clientWidth), H = 220, L = 40, Rr = 58, T = 12, B = 26, pw = W - L - Rr, ph = H - T - B;
      const raw = Math.max(1, ...days.map((x) => x.v)), step = Math.pow(10, Math.floor(Math.log10(raw))), top = Math.ceil(raw / step) * step || 1;
      const y = (v) => T + ph - (v / top) * ph, slot = pw / days.length, bw = Math.min(24, Math.max(2, slot * 0.64));
      const svg = s("svg", { width: W, height: H, viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": `Visitors per day, ${days.length} days, ${fmt(total)} in total` });
      [0, top / 2, top].forEach((g) => { svg.append(s("line", { x1: L, x2: W - Rr, y1: y(g), y2: y(g), class: "dash-grid" }), s("text", { x: L - 8, y: y(g) + 4, "text-anchor": "end", class: "dash-ax" }, fmt(Math.round(g)))); });
      days.forEach((x, i) => {
        const bh = Math.max(x.v ? 2 : 0, (x.v / top) * ph), bx = L + i * slot + (slot - bw) / 2, by = T + ph - bh, r = Math.min(4, bw / 2, bh);
        const path = bh ? `M${bx},${by + bh}V${by + r}Q${bx},${by} ${bx + r},${by}H${bx + bw - r}Q${bx + bw},${by} ${bx + bw},${by + r}V${by + bh}Z` : "";
        if (path) svg.append(s("path", { d: path, class: "dash-col" }));
        const hit = s("rect", { x: L + i * slot, y: T, width: slot, height: ph, class: "dash-hit" });
        const html = `<b>${nice(x.day)}</b><br>${fmt(x.v)} visitors`;
        hit.addEventListener("mousemove", (e) => { showTip(e, html); hit.classList.add("on"); });
        hit.addEventListener("mouseleave", () => { hideTip(); hit.classList.remove("on"); });
        svg.append(hit);
      });
      // average line: dashed, secondary ink, named at its end
      svg.append(s("line", { x1: L, x2: W - Rr, y1: y(avg), y2: y(avg), class: "dash-ref" }), s("text", { x: W - Rr + 6, y: y(avg) + 4, "text-anchor": "start", class: "dash-ax dash-refl" }, `avg ${fmt(Math.round(avg))}`));
      const ticks = days.length <= 8 ? days.map((_, i) => i) : [0, Math.floor((days.length - 1) / 2), days.length - 1];
      ticks.forEach((i) => svg.append(s("text", { x: L + i * slot + slot / 2, y: H - 6, "text-anchor": "middle", class: "dash-ax" }, nice(days[i].day))));
      holder.innerHTML = ""; holder.append(svg);
    };
    requestAnimationFrame(draw);
    if (window.ResizeObserver) { let w = 0; new ResizeObserver(() => { if (holder.clientWidth !== w) { w = holder.clientWidth; draw(); } }).observe(holder); }
    return box;
  }

  /* ---------- Where visitors are: world map, world regions, every country, regions inside a country ---------- */
  const VIEWS = { World: [0, 0, 960, 500], "Asia-Pacific": [585, 105, 375, 315], Europe: [415, 40, 200, 135], Americas: [40, 40, 400, 400] };
  const SAMPLE_REGIONS = { MY: [["Kuala Lumpur", 0.46], ["Selangor", 0.28], ["Penang", 0.12], ["Johor", 0.09], ["Sabah", 0.05]], TH: [["Bangkok", 0.71], ["Chiang Mai", 0.12], ["Phuket", 0.09], ["Chon Buri", 0.08]],
    ID: [["Jakarta", 0.55], ["West Java", 0.2], ["Bali", 0.13], ["East Java", 0.12]], US: [["California", 0.38], ["New York", 0.27], ["Texas", 0.13], ["Washington", 0.12], ["Florida", 0.1]],
    AU: [["New South Wales", 0.48], ["Victoria", 0.34], ["Queensland", 0.18]], GB: [["England", 0.86], ["Scotland", 0.14]] };
  function geoCard(d, opts) {
    const W = window.BI_WORLD || { w: 960, h: 500, land: "", c: {} };
    const list = d.countries.filter((c) => c.count > 0).sort((a, b) => b.count - a.count);
    const total = list.reduce((a, c) => a + c.count, 0);
    const box = h("section", { class: "dash-card dash-wide dash-geo" });
    box.append(h("h3", {}, "Where your visitors are"));
    if (!list.length) { box.append(h("p", { class: "dash-empty" }, "No locations yet. GoatCounter works out the country from each visit; they'll appear here once people visit.")); return box; }
    const where = (c) => (c.id && W.c[c.id] ? W.c[c.id][3] : "Unknown");
    const groups = {}; list.forEach((c) => { groups[where(c)] = (groups[where(c)] || 0) + c.count; });
    const top = list[0], home = where(top), countriesN = list.filter((c) => c.id).length;
    const restHome = list.filter((c) => c !== top && where(c) === home).reduce((a, c) => a + c.count, 0);
    box.append(h("p", { class: "dash-note" }, `Visitors from ${countriesN} ${countriesN === 1 ? "country" : "countries"}. ${pct(top.count, total)}% from ${top.name}` +
      (home !== "Unknown" ? `, ${pct(restHome, total)}% from the rest of ${home}, ${pct(total - top.count - restHome - (groups.Unknown || 0), total)}% from further away.` : ".") +
      (groups.Unknown ? ` Location unknown for ${pct(groups.Unknown, total)}%.` : "")));
    let view = "World";
    const zoom = h("div", { class: "dash-range dash-zoom", role: "group", "aria-label": "Map area" });
    const mapBox = h("div", { class: "dash-map" });
    const drillBox = h("div", { class: "dash-drill", "aria-live": "polite" });
    const drawZoom = () => { zoom.innerHTML = ""; Object.keys(VIEWS).forEach((k) => zoom.append(h("button", { type: "button", class: k === view ? "on" : "", "aria-pressed": String(k === view), onclick: () => { view = k; drawZoom(); drawMap(); } }, k))); };
    const max = Math.max(...list.map((c) => c.count));
    const drawMap = () => {
      const vb = VIEWS[view], pxW = Math.max(280, mapBox.clientWidth), k = vb[2] / pxW;
      const svg = s("svg", { viewBox: vb.join(" "), width: "100%", style: `aspect-ratio:${vb[2]} / ${vb[3]}`, role: "img", "aria-label": `Map of visitors by country, ${view}. The table below lists every country.` });
      svg.append(s("path", { d: W.land, class: "dash-land" }));
      const pts = list.filter((c) => c.id && W.c[c.id]);
      const inView = (p) => p[0] >= vb[0] && p[0] <= vb[0] + vb[2] && p[1] >= vb[1] && p[1] <= vb[1] + vb[3];
      pts.forEach((c) => {
        const p = W.c[c.id], r = (4 + Math.sqrt(c.count / max) * 22) * k;
        const dot = s("circle", { cx: p[0], cy: p[1], r, class: "dash-dot", "stroke-width": 1.5 * k, tabindex: 0, "aria-label": `${c.name}: ${fmt(c.count)} visitors` });
        const html = `<b>${esc(c.name)}</b><br>${fmt(c.count)} visitors · ${pct(c.count, total)}%<br><span style="opacity:.75">${esc(p[3])} · click for regions</span>`;
        dot.addEventListener("mousemove", (e) => showTip(e, html)); dot.addEventListener("mouseleave", hideTip);
        dot.addEventListener("click", () => drill(c)); dot.addEventListener("keydown", (e) => { if (e.key === "Enter") drill(c); });
        svg.append(dot);
      });
      // name the three biggest in view, with a halo so the land doesn't cut through the text
      // Try right, left, above, below each bubble; skip the name if every spot hits a bubble or another name.
      const fs = 12 * k, boxes = [], hits = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
      const discs = pts.filter((c) => inView(W.c[c.id])).map((c) => { const p = W.c[c.id], r = (4 + Math.sqrt(c.count / max) * 22) * k; return { x: p[0] - r, y: p[1] - r, w: 2 * r, h: 2 * r }; });
      pts.filter((c) => inView(W.c[c.id])).slice(0, 4).forEach((c) => {
        const p = W.c[c.id], r = (4 + Math.sqrt(c.count / max) * 22) * k, tw = c.name.length * fs * 0.6, gap = 4 * k;
        const spots = [[p[0] + r + gap, p[1] - fs / 2, "start"], [p[0] - r - gap - tw, p[1] - fs / 2, "start"], [p[0] - tw / 2, p[1] - r - gap - fs, "start"], [p[0] - tw / 2, p[1] + r + gap, "start"]];
        const ok = spots.map(([x, y]) => ({ x, y, w: tw, h: fs })).find((bx) => bx.x >= vb[0] && bx.x + bx.w <= vb[0] + vb[2] && bx.y >= vb[1] && bx.y + bx.h <= vb[1] + vb[3]
          && !boxes.some((o) => hits(o, bx)) && !discs.some((o) => hits(o, { x: bx.x + gap / 2, y: bx.y + 1 * k, w: bx.w - gap, h: bx.h - 2 * k })));
        if (!ok) return;
        boxes.push(ok);
        svg.append(s("text", { x: ok.x, y: ok.y + fs * 0.82, class: "dash-maplabel", style: `font-size:${fs}px;stroke-width:${3 * k}px` }, c.name));
      });
      mapBox.innerHTML = ""; mapBox.append(svg);
    };
    async function drill(c) {
      if (!c.id) return;
      drillBox.innerHTML = ""; drillBox.append(h("p", { class: "dash-empty" }, `Loading ${c.name}…`));
      let regs = [];
      try {
        if (opts.sample) regs = (SAMPLE_REGIONS[c.id] || []).map(([name, f]) => ({ name, count: Math.max(1, Math.round(c.count * f)) }));
        else { const r = await opts.get(`/stats/locations/${encodeURIComponent(c.id)}?${range(opts.days).q}&limit=20`); regs = ((r && r.stats) || []).filter((x) => x.count).map((x) => ({ name: x.name || "Unknown", count: x.count })); }
      } catch (e) { if (e.status === 404) regs = []; else { drillBox.innerHTML = ""; drillBox.append(h("p", { class: "dash-empty" }, `Couldn't load the regions for ${c.name} just now.`)); return; } }
      drillBox.innerHTML = "";
      const closeBtn = h("button", { type: "button", class: "dash-x", "aria-label": "Close", onclick: () => { drillBox.innerHTML = ""; } }, "×");
      if (!regs.length) drillBox.append(h("div", { class: "dash-card" }, closeBtn, h("h3", {}, `Inside ${c.name}`), h("p", { class: "dash-empty" }, c.id === "SG" || c.id === "HK" ? "Not split further." : "No state or region breakdown for this country. GoatCounter only has it for some countries, and only when “Region” is ticked in its settings.")));
      else { const bl = barList(`Inside ${c.name}`, regs, c.count, { unit: "share", of: `of ${c.name}`, note: `${fmt(c.count)} visitors, by state or region.` }); bl.prepend(closeBtn); drillBox.append(bl); }
      drillBox.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
    const side = barList("By world region", Object.entries(groups).map(([name, count]) => ({ name, count })).sort((a, b) => (a.name === "Unknown") - (b.name === "Unknown") || b.count - a.count), total, { unit: "share", of: "of visitors" });
    side.classList.add("dash-flat");
    box.append(h("div", { class: "dash-geo-top" }, h("div", {}, zoom, mapBox, h("p", { class: "dash-note" }, "Bubble size = visitors. Click a bubble or a country below for its states or regions.")), side), drillBox);
    // every country, as a table
    let all = false;
    const tblBox = h("div", { class: "dash-countries" });
    const drawTable = () => {
      const rows = all ? list : list.slice(0, 12);
      tblBox.innerHTML = "";
      tblBox.append(h("table", {}, h("thead", {}, h("tr", {}, h("th", {}, "Country"), h("th", {}, "World region"), h("th", { class: "num" }, "Visitors"), h("th", { class: "num" }, "Share"), h("th", { "aria-hidden": "true" }))),
        h("tbody", {}, rows.map((c) => {
          const tr = h("tr", { tabindex: c.id ? 0 : null, class: c.id ? "pick" : "" }, h("td", {}, c.name), h("td", {}, where(c)), h("td", { class: "num" }, fmt(c.count)), h("td", { class: "num" }, pct(c.count, total) + "%"),
            h("td", { class: "bar", "aria-hidden": "true" }, h("i", { style: `width:${Math.max(1.5, (c.count / max) * 100)}%` })));
          if (c.id) { tr.addEventListener("click", () => drill(c)); tr.addEventListener("keydown", (e) => { if (e.key === "Enter") drill(c); }); }
          return tr;
        }))));
      if (list.length > 12) tblBox.append(h("button", { type: "button", class: "dash-more", onclick: () => { all = !all; drawTable(); } }, all ? "Show fewer" : `Show all ${list.length} countries`));
    };
    box.append(tblBox);
    drawZoom(); drawTable(); requestAnimationFrame(drawMap);
    if (window.ResizeObserver) { let w = 0; new ResizeObserver(() => { if (mapBox.clientWidth !== w) { w = mapBox.clientWidth; drawMap(); } }).observe(mapBox); }
    return box;
  }

  /* ---------- The page ---------- */
  function paint(el, d, opts) {
    const n = opts.days, rate = pct(d.enq, d.visitors), ratePrev = pct(d.enqPrev, d.visitorsPrev);
    el.innerHTML = "";
    if (opts.sample) el.append(h("p", { class: "dash-sample" }, h("b", {}, "Sample numbers."), " This is what the dashboard will look like. None of these are your real visitors. Connect GoatCounter in the panel on the right to see real data."));
    el.append(
      h("div", { class: "dash-tiles" },
        tile("Visitors", fmt(d.visitors), `last ${n} days`, delta(d.visitors, d.visitorsPrev, n)),
        tile("Enquiries sent", fmt(d.enq), "through the contact form", delta(d.enq, d.enqPrev, n)),
        tile("Enquiry rate", `${rate}%`, "of visitors sent an enquiry", delta(rate, ratePrev, n, "pt")),
        tile("Stayed 1 minute+", `${pct(d.engaged, d.visitors)}%`, `${fmt(d.engaged)} visitors`, delta(pct(d.engaged, d.visitors), pct(d.engagedPrev, d.visitorsPrev), n, "pt"))),
      dayChart(d.days),
      geoCard(d, opts),
      h("div", { class: "dash-grid3" },
        barList("Where visitors come from", d.refs, d.visitors, { unit: "share" }),
        d.languages.length ? barList("Browser language", d.languages, d.visitors, { unit: "share", note: "The language their phone or computer is set to." }) : null,
        barList("Screen", d.devices, d.visitors, { unit: "share" }),
        barList("How far people scroll", d.scroll, d.visitors, { unit: "share", note: "Share of visitors who got at least this far." }),
        barList("Sections people read", d.sections, d.visitors, { unit: "share", note: "Visitors who spent 30 seconds or more on it." }),
        barList("Most-opened case studies", d.cases, d.visitors),
        barList("Top clicks", d.clicks, d.visitors),
        barList("Browsers", d.browsers, d.visitors, { unit: "share" }),
        d.finder.length ? barList("“Find your IP” answers", d.finder, d.visitors) : null,
        d.pitches.length ? barList("Pitch pages opened", d.pitches, null) : null),
      d.truncated ? h("p", { class: "dash-note" }, "Showing the 100 most common pages and events. The full list is in GoatCounter.") : null);
  }
  async function render(el, opts) {
    el.innerHTML = ""; hideTip();
    const head = h("div", { class: "dash-head" },
      h("div", {}, h("h2", {}, "Website dashboard"), h("p", { class: "dash-note" }, opts.sample ? "Sample numbers" : `Live from GoatCounter · updated ${new Date().toLocaleTimeString("en-SG", { hour: "numeric", minute: "2-digit" })}`)),
      h("div", { class: "dash-range", role: "group", "aria-label": "Time range" }, [7, 30, 90].map((dd) => h("button", { type: "button", "aria-pressed": String(dd === opts.days), class: dd === opts.days ? "on" : "", onclick: () => opts.onRange && opts.onRange(dd) }, `${dd} days`))),
      !opts.sample ? h("button", { type: "button", class: "dash-refresh", onclick: () => render(el, opts) }, "Refresh") : null);
    const body = h("div", { class: "dash-body" }, h("p", { class: "dash-empty" }, "Loading the numbers…"));
    el.append(head, body);
    if (opts.sample) return paint(body, sample(opts.days), opts);
    opts.get = api(opts.code, opts.key);
    try { paint(body, await load(opts.get, opts.days), opts); }
    catch (e) {
      body.innerHTML = "";
      body.append(h("p", { class: "dash-sample warn" }, e.status === 401 || e.status === 403 ? "GoatCounter didn't accept the key. Check it has “Read statistics”, or remove it in the panel on the right and add a new one."
        : e.status === 404 ? "GoatCounter couldn't find that site code. Check the code under Settings → Visitor analytics."
        : e.status === 429 ? "GoatCounter is busy. Wait a few seconds and press Refresh."
        : "Couldn't reach GoatCounter just now. Check the internet connection and press Refresh."));
    }
  }
  window.BI_DASH = { render, shape, sample };
})();
