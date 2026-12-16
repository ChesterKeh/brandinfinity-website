/*
  ANALYTICS — what people look at and click, so the site can be improved over time.

  Tracks (no personal data, nothing typed into the form):
    • time per section   — the section in the middle of the screen gets the time, only while the tab is visible
                           and the visitor is active. Case studies and the showreel count as their own "sections".
    • clicks             — every link/button/control, labelled by what it is and which section it sits in
                           (e.g. "project:realme-spider-man-far-from-home", "nav:#services", "partner:Sony Pictures").
    • session            — total engaged time, scroll depth, language changes.

  Sends to (set in projects.js → SITE):
    • GoatCounter  (SITE.goatcounter)        — cookie-free counts. Time is sent as milestones, e.g.
                                               "time/services/30s" = one visitor spent 30s+ on Services.
    • Microsoft Clarity (SITE.clarity)       — heatmaps + session replays, plus the same events as tags.
  Live view without any account: add ?track=debug to the address.
*/
(() => {
  if (document.documentElement.dataset.preview === "draft") return;   // editor previews don't count as visits
  const SITE = window.SITE || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const debug = (() => {
    try {
      const q = new URLSearchParams(location.search).get("track");
      if (q === "debug") sessionStorage.setItem("bi-track-debug", "1");
      if (q === "off") sessionStorage.removeItem("bi-track-debug");
      return sessionStorage.getItem("bi-track-debug") === "1";
    } catch (e) { return false; }
  })();

  /* ---------- Providers ---------- */
  // Microsoft Clarity sets cookies, so it only loads after the visitor says yes (PDPA). GoatCounter needs no consent: no cookies, nothing personal.
  if (SITE.clarity && /^[a-z0-9]+$/i.test(SITE.clarity)) {
    const KEY = "bi-consent";
    const get = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
    const set = (v) => { try { localStorage.setItem(KEY, v); } catch (e) {} };
    const T = (en) => (window.I18N && I18N.t ? I18N.t(en, en) : en);
    const loadClarity = () => {
      if (window.clarity) return;
      (function (c, l, a, r, i, t, y) {
        c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
        t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i;
        y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
      })(window, document, "clarity", "script", SITE.clarity);
    };
    const banner = () => {
      if (document.getElementById("consent")) return;
      const el = document.createElement("div");
      el.id = "consent"; el.className = "consent"; el.setAttribute("role", "region"); el.setAttribute("aria-label", T("Cookie settings"));
      el.innerHTML = `<p><span data-i18n="consent.text">${T("We'd like to use cookies for heatmaps that show how the site is used, so we can improve it. Is that OK?")}</span> <a href="privacy.html" data-i18n="f.privacy">${T("Privacy policy")}</a></p>
        <div><button type="button" class="btn btn-primary" data-v="yes" data-i18n="Accept">${T("Accept")}</button><button type="button" class="btn" data-v="no" data-i18n="No thanks">${T("No thanks")}</button></div>`;
      if (window.I18N && I18N.lang && I18N.lang !== "en") el.querySelector("[data-i18n='consent.text']").textContent = I18N.t("consent.text", el.querySelector("[data-i18n='consent.text']").textContent);
      el.addEventListener("click", (e) => {
        const b = e.target.closest("button[data-v]"); if (!b) return;
        const was = get(); set(b.dataset.v); el.remove();
        if (b.dataset.v === "yes") loadClarity();
        else if (was === "yes") location.reload();   // stop a Clarity session that was already running
      });
      document.body.appendChild(el);
    };
    if (get() === "yes") loadClarity(); else if (get() !== "no") banner();
    const legal = document.querySelector(".ftr-legal");
    if (legal) { const a = document.createElement("button"); a.type = "button"; a.className = "ftr-cookie"; a.setAttribute("data-i18n", "Cookie settings"); a.textContent = T("Cookie settings"); a.addEventListener("click", banner); legal.append(" · ", a); }
  }
  const queue = [];
  const flush = () => {
    const gc = window.goatcounter && window.goatcounter.count;
    if (!gc && SITE.goatcounter) return;               // GoatCounter still loading: keep queued
    while (queue.length) {
      const name = queue.shift();
      if (gc) { try { window.goatcounter.count({ path: name, title: name, event: true }); } catch (e) {} }
    }
  };
  setInterval(flush, 1500);
  const send = (name, data) => {
    name = String(name).slice(0, 120);
    queue.push(name); flush();
    if (window.clarity) { try { window.clarity("event", name); } catch (e) {} }
    log(name, data);
  };

  /* ---------- Sections ---------- */
  const NAMES = { hero: "hero", work: "work", products: "products", about: "why-us", services: "services", partners: "partners", quotes: "quotes", contact: "contact" };
  const sectionName = (el) => {
    if (!el) return "other";
    if (el.id && NAMES[el.id]) return NAMES[el.id];
    if (el.classList.contains("ticker")) return "ip-strip";
    if (el.classList.contains("cta-band")) return "launch-band";
    if (el.tagName === "FOOTER") return "footer";
    return el.id || "other";
  };
  const sections = () => $$("main > section:not([hidden]), body > footer");
  const sectionOf = (node) => {
    if (node.closest && node.closest("#case")) return "case-study";
    if (node.closest && node.closest("#reel")) return "showreel";
    if (node.closest && node.closest("#hdr")) return "header";
    if (node.closest && node.closest("#floatCta")) return "floating-cta";
    const s = node.closest && node.closest("main > section, body > footer");
    return sectionName(s);
  };
  const current = () => {
    const box = $("#case"), reel = $("#reel");
    if (reel && !reel.hidden) return "showreel";
    if (box && !box.hidden) return "case-study";
    const mid = innerHeight * 0.45;
    for (const s of sections()) { const r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) return sectionName(s); }
    return "other";
  };

  /* ---------- Time ---------- */
  const time = {};                       // section → seconds
  const sentMilestones = new Set();
  const STEPS = [5, 15, 30, 60, 120, 300];
  const SESSION_STEPS = [10, 30, 60, 180, 300, 600];
  let total = 0, lastActive = Date.now();
  ["mousemove", "scroll", "keydown", "touchstart", "click"].forEach((ev) => addEventListener(ev, () => { lastActive = Date.now(); }, { passive: true }));
  setInterval(() => {
    if (document.visibilityState !== "visible") return;
    const sec = current();
    const watching = sec === "showreel";
    if (!watching && Date.now() - lastActive > 60000) return;          // idle for a minute: stop the clock
    time[sec] = (time[sec] || 0) + 1; total++;
    for (const s of STEPS) if (time[sec] === s && !sentMilestones.has(sec + s)) { sentMilestones.add(sec + s); send(`time/${sec}/${s}s`); }
    for (const s of SESSION_STEPS) if (total === s) send(`session/${s >= 60 ? s / 60 + "m" : s + "s"}`);
    render();
  }, 1000);

  /* ---------- Scroll depth ---------- */
  let maxDepth = 0;
  addEventListener("scroll", () => {
    const d = Math.round(((scrollY + innerHeight) / document.documentElement.scrollHeight) * 100);
    for (const m of [25, 50, 75, 100]) if (d >= m && maxDepth < m) { maxDepth = m; send(`scroll/${m}%`); }
  }, { passive: true });

  /* ---------- Clicks ---------- */
  const clean = (t) => String(t || "").replace(/\s+/g, " ").replace(/[→←↓↑✕]/g, "").trim().slice(0, 40);
  const label = (el) => {
    const tagged = el.closest("[data-track]"); if (tagged) return tagged.dataset.track;
    const a = el.closest("a, button, select, summary, label, input[type=checkbox]");
    if (!a) return null;
    const href = a.getAttribute && a.getAttribute("href") || "";
    if (href.startsWith("#project/")) return "project:" + href.slice(9);
    if (a.closest(".plogos, .trusted")) return "partner:" + clean(a.getAttribute("aria-label") || ($("img", a) || {}).alt).replace(/ website.*$/, "");
    if (a.closest("#nav")) return "nav:" + href;
    if (a.closest("#filters")) return "filter:" + (a.dataset.f || clean(a.textContent));
    if (a.closest(".views")) return "view:" + a.dataset.view;
    if (a.closest("#carDots")) return "carousel:dot";
    if (a.id === "carPrev" || a.id === "carNext") return "carousel:" + (a.id === "carNext" ? "next" : "prev");
    if (a.classList.contains("kw")) return "hero-keyword:" + a.dataset.key;
    if (a.classList.contains("svx-tab")) return "service-panel:" + clean(($(".svx-t", a) || a).textContent);
    if (a.closest(".checks")) return "form-interest:" + clean(a.textContent);
    if (a.matches("select")) return null;                                // counted on change instead
    if (href.startsWith("mailto:")) return "email-link";
    if (href.includes("linkedin.com")) return "linkedin";
    if (href.endsWith(".pdf")) return "credentials-pdf";
    if (a.matches("input, label") && !a.closest(".checks")) return null; // typing into the form isn't a click worth counting
    const text = clean(a.getAttribute("aria-label") || a.textContent) || a.id || a.tagName.toLowerCase();
    return (a.tagName === "A" ? "link:" : "button:") + text;
  };
  document.addEventListener("click", (e) => {
    const l = label(e.target); if (!l) return;
    send(`click/${sectionOf(e.target)}/${l}`);
  }, true);
  document.addEventListener("change", (e) => {
    if (e.target.id === "langSel") send(`language/${e.target.value}`);
    else if (e.target.closest && e.target.closest("#form") && e.target.matches("select")) send(`click/contact/form-${e.target.name}:${e.target.value ? "chosen" : "cleared"}`);
  }, true);
  addEventListener("hashchange", () => { if (location.hash.startsWith("#project/")) send(`case-open/${location.hash.slice(9)}`); });

  /* ---------- Debug panel (?track=debug) ---------- */
  const events = [];
  let panel;
  function log(name) {
    if (!debug) return;
    events.unshift(`${new Date().toLocaleTimeString([], { hour12: false })}  ${name}`);
    events.length = Math.min(events.length, 8);
    render();
  }
  function render() {
    if (!debug) return;
    if (!panel) {
      panel = document.createElement("aside");
      panel.id = "trackPanel";
      panel.setAttribute("aria-label", "Analytics debug panel");
      panel.style.cssText = "position:fixed;left:12px;bottom:12px;z-index:2147483000;width:min(330px,calc(100vw - 24px));max-height:70vh;overflow:auto;background:rgba(11,11,12,.94);color:#f4efe8;font:12px/1.45 ui-monospace,Menlo,monospace;padding:12px 14px;border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.4);border:1px solid rgba(242,107,29,.5)";
      document.body.appendChild(panel);
    }
    const rows = Object.entries(time).sort((a, b) => b[1] - a[1]);
    const max = rows.length ? rows[0][1] : 1;
    const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
    const providers = [SITE.goatcounter ? "GoatCounter ✓" : "GoatCounter: not set", SITE.clarity ? "Clarity ✓" : "Clarity: not set"].join(" · ");
    panel.innerHTML = `
      <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:8px"><strong style="color:#f26b1d">Tracking (debug)</strong><span>${total}s · scroll ${maxDepth}%</span></div>
      <div style="opacity:.7;margin-bottom:8px">Now: ${esc(current())}<br>${providers}</div>
      ${rows.map(([k, v]) => `<div style="display:grid;grid-template-columns:96px 1fr 34px;gap:6px;align-items:center;margin:2px 0"><span>${esc(k)}</span><span style="height:6px;background:linear-gradient(90deg,#f26b1d,#d3121a);width:${Math.max(4, (v / max) * 100)}%"></span><span style="text-align:right">${v}s</span></div>`).join("")}
      <div style="margin-top:10px;opacity:.7">Last events sent</div>
      ${events.map((e) => `<div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(e)}</div>`).join("") || '<div style="opacity:.5">none yet — click something</div>'}
      <div style="margin-top:8px;opacity:.5">Hide: add ?track=off to the address</div>`;
  }
  window.BI_ANALYTICS = { time, get total() { return total; }, get maxDepth() { return maxDepth; }, send };
  render();
})();
