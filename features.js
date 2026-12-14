/*
  FEATURES — Find-your-IP brief builder, release planner, Book a call / WhatsApp buttons, Copy link on case studies.
  Settings live in projects.js → SITE_DATA.settings (booking, whatsapp, whatsappText, siteUrl), editable in /admin.
*/
(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const I18N = window.I18N || { t: (k, en) => (en != null ? en : k), lang: "en" };
  const T = (en) => I18N.t(en, en);
  const D = window.SITE_DATA || {};
  const ST = D.settings || {};
  const ON = ST.addons || {}; // optional add-ons, all off unless switched on in the editor
  const slug = (p) => (p.brand + "-" + p.ip).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const track = (name) => { try { window.BI_ANALYTICS && window.BI_ANALYTICS.send(name); } catch (e) {} };

  /* ---------- Shared bits ---------- */
  const waLink = (text) => {
    const n = String(ST.whatsapp || "").replace(/[^\d]/g, "");
    return n ? `https://wa.me/${n}?text=${encodeURIComponent(text || ST.whatsappText || "")}` : "";
  };
  const WA_ICON = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7a2.8 2.8 0 0 0 1.8-1.3 2.3 2.3 0 0 0 .2-1.3c-.1-.1-.2-.2-.5-.3z"/></svg>';
  const CAL_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  /* ---------- Release planner ---------- */
  const MONTHS = (d) => d.toLocaleDateString(I18N.lang === "zh" ? "zh-CN" : I18N.lang || "en", { month: "short", year: "numeric" });
  function planner(el, opts = {}) {
    if (!el) return;
    const now = new Date(); now.setDate(1);
    const opts24 = []; for (let i = 1; i <= 24; i++) { const d = new Date(now.getFullYear(), now.getMonth() + i, 1); opts24.push(d); }
    let pick = opts.start || 9;
    const draw = () => {
      const launch = opts24[pick - 1];
      const ideal = new Date(launch.getFullYear(), launch.getMonth() - 9, 1);
      const latest = new Date(launch.getFullYear(), launch.getMonth() - 6, 1);
      const monthsLeft = pick;
      const status = monthsLeft >= 9 ? T("You're in the ideal window. Start partner talks now and you'll have the widest choice of releases.")
        : monthsLeft >= 6 ? T("Still a good window for film and series tie-ins. Start this month.")
        : monthsLeft >= 3 ? T("Tight for a film tie-in, but licensing and in-game partnerships can still land in time.")
        : T("Very soon: licensing existing characters or in-game moments are the fastest routes.");
      // timeline: 12 months before launch → 2 months after
      const span = 14, pos = (d) => Math.max(0, Math.min(100, ((d - new Date(launch.getFullYear(), launch.getMonth() - 12, 1)) / (1000 * 3600 * 24 * 30.44)) / span * 100));
      const today = pos(now);
      el.innerHTML = `
        <div class="pl-head">
          <p class="mono pl-k">${esc(T("Release planner"))}</p>
          <label class="pl-pick"><span>${esc(T("When do you want to launch?"))}</span>
            <select aria-label="${esc(T("Launch month"))}">${opts24.map((d, i) => `<option value="${i + 1}"${i + 1 === pick ? " selected" : ""}>${esc(MONTHS(d))}</option>`).join("")}</select>
          </label>
        </div>
        <div class="pl-bar" role="img" aria-label="${esc(T("Timeline"))}">
          <span class="pl-seg s1" style="left:0;width:${pos(latest)}%"><b>${esc(T("Choose the IP & partner"))}</b></span>
          <span class="pl-seg s2" style="left:${pos(latest)}%;width:${pos(launch) - pos(latest)}%"><b>${esc(T("Deal, approvals & production"))}</b></span>
          <span class="pl-seg s3" style="left:${pos(launch)}%;width:${100 - pos(launch)}%"><b>${esc(T("Live"))}</b></span>
          ${today > 0 && today < 100 ? `<span class="pl-today" style="left:${today}%"><i>${esc(T("Today"))}</i></span>` : ""}
        </div>
        <div class="pl-out">
          <p><span class="mono">${esc(T("Ideal start"))}</span><strong>${esc(ideal <= now ? T("Now") : MONTHS(ideal))}</strong></p>
          <p><span class="mono">${esc(T("Latest start for a film tie-in"))}</span><strong>${esc(latest < now ? T("Passed") : latest.getTime() === now.getTime() ? T("Now") : MONTHS(latest))}</strong></p>
          <p class="pl-status">${esc(status)}</p>
        </div>`;
      $("select", el).addEventListener("change", (e) => { pick = +e.target.value; draw(); track("planner/" + pick + "m"); if (opts.onChange) opts.onChange(pick); });
    };
    draw();
    document.addEventListener("langchange", draw);
  }

  /* ---------- Find your IP ---------- */
  const IND = [["food", "Food & beverage"], ["tech", "Consumer tech"], ["lifestyle", "Fashion & lifestyle"], ["retail", "Travel & retail"], ["auto", "Automotive & energy"], ["other", "Something else"]];
  const AUD = [["family", "Families & kids"], ["genz", "Gen Z & students"], ["young", "Young professionals"], ["gamers", "Gamers"], ["mass", "Everyone"]];
  const MKT = ["Singapore", "Malaysia", "Thailand", "Indonesia", "Philippines", "Vietnam", "Greater China", "Korea", "Japan", "Across Asia Pacific"];
  const WIN = [["soon", "Within 3 months", "Within 3 months"], ["q2", "3–6 months", "3–6 months"], ["q3", "6–12 months", "6–12 months"], ["later", "12+ months", "12+ months"]];
  const IPT = {
    tentpole: { name: "Tentpole blockbusters", desc: "Superhero and summer films with global marketing behind them.", aud: ["genz", "young", "mass", "family"], ind: ["tech", "food"], interest: "Film" },
    animated: { name: "Animated & family films", desc: "Characters kids love and parents trust.", aud: ["family", "mass"], ind: ["food", "retail"], interest: "Film" },
    games: { name: "Mobile & console games", desc: "In-game items, skins and esports moments that players actually use.", aud: ["gamers", "genz"], ind: ["tech", "food", "auto"], interest: "Gaming" },
    classic: { name: "Classic brands & characters", desc: "Toys, board games and characters for limited-edition products.", aud: ["family", "mass"], ind: ["retail", "food", "lifestyle"], interest: "Licensing" },
    streaming: { name: "Streaming series", desc: "Returning shows with loyal fans, all year round.", aud: ["young", "genz"], ind: ["lifestyle", "tech"], interest: "Streaming" },
    action: { name: "Action & thriller films", desc: "Stylish stories for grown-up audiences.", aud: ["young"], ind: ["lifestyle", "auto"], interest: "Film" }
  };
  const URGE = {
    soon: "Tight timing: licensing existing characters or in-game moments move fastest.",
    q2: "Good timing for licensing and in-game work. For a film tie-in, talk to us this month.",
    q3: "A great window to line up an upcoming release. Big releases often lock partners in 6–12 months ahead.",
    later: "Perfect: you'll have the widest choice of upcoming releases."
  };
  function finder(root) {
    if (!root) return;
    const st = { step: 0, ind: "", aud: "", mkt: [], win: "" };
    const steps = [
      { key: "ind", q: "What does your brand do?", opts: IND },
      { key: "aud", q: "Who do you want to reach?", opts: AUD },
      { key: "mkt", q: "Which markets?", multi: true, opts: MKT.map((m) => [m, m]) },
      { key: "win", q: "When do you want to launch?", opts: WIN.map(([k, n]) => [k, n]) }
    ];
    const results = () => {
      const P = D.projects || [];
      const ipScore = Object.entries(IPT).map(([k, v]) => [k, (v.aud.includes(st.aud) ? 2 : 0) + (v.ind.includes(st.ind) ? 1 : 0)]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => k);
      const projScore = P.map((p) => [p, (p.industry === st.ind ? 2 : 0) + ((p.audience || []).includes(st.aud) ? 1.5 : 0) + (p.highlight ? 0.3 : 0)]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([p]) => p);
      return { ips: ipScore, projects: projScore };
    };
    const draw = () => {
      if (st.step < steps.length) {
        const s = steps[st.step], val = st[s.key];
        const ok = s.multi ? val.length > 0 : !!val;
        root.innerHTML = `
          <div class="fd-card">
            <div class="fd-top"><span class="mono">${esc(T("Step"))} ${st.step + 1} / ${steps.length}</span><span class="fd-prog"><i style="width:${(st.step / steps.length) * 100}%"></i></span></div>
            <h3 class="fd-q">${esc(T(s.q))}</h3>
            ${s.multi ? `<p class="fd-hint">${esc(T("Pick as many as you like."))}</p>` : ""}
            <div class="fd-opts" role="group" aria-label="${esc(T(s.q))}">
              ${s.opts.map(([k, n]) => `<button type="button" class="fd-opt${(s.multi ? val.includes(k) : val === k) ? " on" : ""}" data-k="${esc(k)}" aria-pressed="${s.multi ? val.includes(k) : val === k}">${esc(T(n))}</button>`).join("")}
            </div>
            <div class="fd-nav">
              ${st.step > 0 ? `<button type="button" class="fd-back">← ${esc(T("Back"))}</button>` : "<span></span>"}
              ${s.multi ? `<button type="button" class="btn btn-primary fd-next" ${ok ? "" : "disabled"}>${esc(T("Next"))}</button>` : ""}
            </div>
          </div>`;
        $$(".fd-opt", root).forEach((b) => b.addEventListener("click", () => {
          const k = b.dataset.k;
          if (s.multi) { const i = val.indexOf(k); if (i > -1) val.splice(i, 1); else val.push(k); draw(); }
          else { st[s.key] = k; st.step++; if (st.step === 1) track("finder/start"); draw(); }
        }));
        const nx = $(".fd-next", root); if (nx) nx.addEventListener("click", () => { st.step++; draw(); });
        const bk = $(".fd-back", root); if (bk) bk.addEventListener("click", () => { st.step--; draw(); });
        return;
      }
      const r = results();
      track(`finder/done/${st.ind}/${st.aud}/${st.win}`);
      const ttl = (p) => `${esc(p.brand)}<i>×</i>${esc(p.ip)}`;
      const img = (p) => p.cover || (p.images || [])[0] || "";
      root.innerHTML = `
        <div class="fd-card fd-result">
          <div class="fd-top"><span class="mono">${esc(T("Your matches"))}</span><button type="button" class="fd-back fd-restart">↺ ${esc(T("Start again"))}</button></div>
          <h3 class="fd-q">${esc(T("IP worth exploring"))}</h3>
          <div class="fd-ips">${r.ips.map((k, i) => `<div class="fd-ip"><span class="mono">0${i + 1}</span><strong>${esc(T(IPT[k].name))}</strong><p>${esc(T(IPT[k].desc))}</p></div>`).join("")}</div>
          <h3 class="fd-q fd-q2">${esc(T("Work like this"))}</h3>
          <div class="fd-proj">${r.projects.map((p) => `<a class="fd-p" href="#project/${slug(p)}"><span class="frame"><img src="${esc(img(p))}" alt="" loading="lazy"></span><span>${ttl(p)}</span></a>`).join("")}</div>
          <p class="fd-urge"><span class="dot"></span>${esc(T(URGE[st.win] || ""))}</p>
          <div class="fd-cta">
            <button type="button" class="btn btn-primary fd-send">${esc(T("Send this brief"))}</button>
            ${ST.booking ? `<a class="btn fd-book" href="${esc(ST.booking)}" target="_blank" rel="noopener">${CAL_ICON} ${esc(T("Book a call"))}</a>` : ""}
          </div>
        </div>`;
      $(".fd-restart", root).addEventListener("click", () => { Object.assign(st, { step: 0, ind: "", aud: "", mkt: [], win: "" }); draw(); });
      $(".fd-send", root).addEventListener("click", () => {
        const form = $("#form"); if (!form) return;
        const ipNames = r.ips.map((k) => IPT[k].name);
        $$('input[name="interest"]', form).forEach((cb) => { cb.checked = r.ips.some((k) => IPT[k].interest === cb.value); });
        const win = WIN.find((w) => w[0] === st.win); const sel = $('select[name="timing"]', form); if (sel && win) sel.value = win[2];
        const ta = $('textarea[name="message"]', form);
        const lines = [
          `Industry: ${(IND.find((x) => x[0] === st.ind) || ["", ""])[1]}`,
          `Audience: ${(AUD.find((x) => x[0] === st.aud) || ["", ""])[1]}`,
          `Markets: ${st.mkt.join(", ")}`,
          `Launch: ${win ? win[1] : ""}`,
          `IP to explore: ${ipNames.join(", ")}`, "", ""];
        if (ta) ta.value = lines.join("\n") + (ta.value || "");
        const src = $('input[name="source"]', form); if (src) src.value = "finder";
        track("finder/send");
        $("#contact").scrollIntoView({ behavior: "smooth" });
        setTimeout(() => { const n = $('input[name="name"]', form); if (n) n.focus({ preventScroll: true }); }, 700);
      });
    };
    draw();
    document.addEventListener("langchange", draw);
  }

  /* ---------- Book a call + WhatsApp on the main site ---------- */
  function contactButtons() {
    const wa = ON.whatsapp ? waLink() : "";
    const booking = ON.booking ? ST.booking : "";
    const info = $(".contact-info .contact-meta");
    if (info && (booking || wa)) {
      const row = document.createElement("div"); row.className = "talk-row";
      row.innerHTML = `${booking ? `<a class="btn btn-primary" href="${esc(booking)}" target="_blank" rel="noopener" data-track="book-call">${CAL_ICON} <span data-i18n="Book a call">${esc(T("Book a call"))}</span></a>` : ""}${wa ? `<a class="btn talk-wa" href="${esc(wa)}" target="_blank" rel="noopener" data-track="whatsapp">${WA_ICON} WhatsApp</a>` : ""}`;
      info.parentNode.insertBefore(row, info);
    }
    const band = $(".cta-band-btns");
    if (band && booking) band.insertAdjacentHTML("afterbegin", `<a class="btn btn-primary" href="${esc(booking)}" target="_blank" rel="noopener" data-track="book-call-band">${CAL_ICON} <span data-i18n="Book a call">${esc(T("Book a call"))}</span></a>`);
    if (wa && $("#floatCta")) {
      const f = document.createElement("a"); f.className = "wa-float"; f.href = wa; f.target = "_blank"; f.rel = "noopener";
      f.setAttribute("aria-label", "WhatsApp"); f.setAttribute("data-track", "whatsapp-float"); f.innerHTML = WA_ICON;
      document.body.appendChild(f);
      const sync = () => f.classList.toggle("on", $("#floatCta").classList.contains("on"));
      new MutationObserver(sync).observe($("#floatCta"), { attributes: true, attributeFilter: ["class"] }); sync();
    }
  }

  /* ---------- Copy link on case studies ---------- */
  function shareButton() {
    const next = $("#casePrev"); if (!ON.share || !next || $("#caseShare")) return;
    next.insertAdjacentHTML("beforebegin", '<button id="caseShare" data-i18n="Copy link">Copy link</button> · ');
    const btn = $("#caseShare");
    btn.addEventListener("click", async () => {
      const m = location.hash.match(/^#project\/(.+)$/); if (!m) return;
      let base = (ST.siteUrl || "").trim(); if (base && !base.endsWith("/")) base += "/";
      const url = base ? `${base}work/${m[1]}/` : location.href;
      try { await navigator.clipboard.writeText(url); } catch (e) { const t = document.createElement("textarea"); t.value = url; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); } catch (e2) {} t.remove(); }
      btn.dataset.i18n = "Link copied"; btn.textContent = T("Link copied");
      track("case-share/" + m[1]);
      setTimeout(() => { btn.dataset.i18n = "Copy link"; btn.textContent = T("Copy link"); }, 2000);
    });
  }

  window.BI_FEATURES = { planner, finder, waLink, WA_ICON, CAL_ICON, track, IPT };
  if (document.getElementById("finderRoot")) finder($("#finderRoot"));
  if (document.getElementById("planner")) planner($("#planner"));
  if (document.getElementById("hero")) { contactButtons(); shareButton(); if (window.I18N && I18N.apply) I18N.apply(); }
})();
