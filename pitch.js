/*
  PITCH PAGE — renders /for/<id>/ (and pitch.html?p=<id> for previews) from SITE_DATA.pitches.
  Pitch fields: id, brand, logo, tagline, intro, heroImage, ipTypes[], ideas[{title,text}], projects[slugs],
                contact{name,email,role}, expires (YYYY-MM-DD)
*/
(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const D = window.SITE_DATA || {}, ST = D.settings || {}, C = D.contact || {};
  const F = window.BI_FEATURES || {};
  const slug = (p) => (p.brand + "-" + p.ip).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const pid = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const id = window.PITCH_ID || new URLSearchParams(location.search).get("p") || "";
  const pt = (D.pitches || []).find((x) => pid(x.id || x.brand) === pid(id));
  const root = $("#pitchRoot");
  const expired = pt && pt.expires && new Date(pt.expires + "T23:59:59") < new Date();
  document.documentElement.lang = "en";

  if (!pt || expired) {
    document.title = "Brand Infinity";
    root.innerHTML = `<main class="pt-missing"><img src="assets/mark.png" alt="" width="44" height="42"><h1>${expired ? "This page has expired" : "This page isn't available"}</h1>
      <p>${expired ? "The link you have was set to expire. Get in touch and we'll send you a fresh one." : "The link may be mistyped or no longer active."}</p>
      <p><a class="btn btn-primary" href="./">Visit brandinfinity.sg</a> <a class="btn" href="mailto:${esc(C.email || "connect@brandinfinity.sg")}">Email us</a></p></main>`;
    return;
  }

  const P = (D.projects || []).filter((p) => (pt.projects || []).includes(slug(p)));
  const cover = (p) => p.cover || (p.images || []).find((x) => !/\.(mp4|webm|mov)$/i.test(x)) || "";
  const hero = pt.heroImage || (P[0] && cover(P[0])) || "assets/work/realme-spiderman.webp";
  const contact = pt.contact || {};
  const email = contact.email || C.email || "connect@brandinfinity.sg";
  const subject = encodeURIComponent(`${pt.brand} × Brand Infinity`);
  const wa = F.waLink ? F.waLink(`Hi ${contact.name || "Brand Infinity"}, it's about the ${pt.brand} × Brand Infinity page.`) : "";
  const IPT = F.IPT || {};
  const ideas = [
    ...(pt.ipTypes || []).filter((k) => IPT[k]).map((k) => ({ title: IPT[k].name, text: IPT[k].desc })),
    ...(pt.ideas || []).filter((x) => x && x.title)
  ];
  const btns = (cls = "") => `
    ${ST.booking ? `<a class="btn btn-primary ${cls}" href="${esc(ST.booking)}" target="_blank" rel="noopener" data-track="pitch-book">${F.CAL_ICON || ""} Book a call</a>` : ""}
    <a class="btn ${ST.booking ? "btn-ghost-light" : "btn-primary"} ${cls}" href="mailto:${esc(email)}?subject=${subject}" data-track="pitch-email">Reply by email</a>
    ${wa ? `<a class="btn btn-ghost-light ${cls}" href="${esc(wa)}" target="_blank" rel="noopener" data-track="pitch-whatsapp">${F.WA_ICON || ""} WhatsApp</a>` : ""}`;
  document.title = `Brand Infinity × ${pt.brand}`;

  root.innerHTML = `
  <header class="pt-hdr">
    <a class="pt-logos" href="./" aria-label="Brand Infinity website"><img src="assets/mark.png" alt="" width="28" height="27"><span>Brand Infinity</span></a>
    <span class="pt-x" aria-hidden="true">×</span>
    ${pt.logo ? `<span class="pt-their"><img src="${esc(pt.logo)}" alt="${esc(pt.brand)}"></span>` : `<span class="pt-their-name">${esc(pt.brand)}</span>`}
    <span class="mono pt-for">Prepared for ${esc(pt.brand)}</span>
  </header>
  <main>
    <section class="pt-hero" id="pt-hero">
      <div class="pt-hero-bg" aria-hidden="true"><img src="${esc(hero)}" alt=""></div>
      <div class="wrap pt-hero-in">
        <p class="mono sec-kicker">${esc(pt.tagline || "A few ideas, made for you")}</p>
        <h1 class="pt-title">Brand Infinity <i>×</i><br><span>${esc(pt.brand)}</span></h1>
        <p class="pt-intro">${esc(pt.intro || `We help brands like ${pt.brand} step into the world's biggest stories across film, licensing, gaming and streaming. Here's where we'd start.`)}</p>
        ${contact.name ? `<p class="mono pt-from">${esc(contact.name)}${contact.role ? ` · ${esc(contact.role)}` : ""} · Brand Infinity</p>` : ""}
        <div class="pt-btns">${btns()}</div>
      </div>
    </section>

    ${ideas.length ? `<section class="sec pt-ideas" id="ideas"><div class="wrap">
      <header class="sec-head"><p class="mono sec-kicker">Where we'd start</p><h2 class="sec-title">Ideas for ${esc(pt.brand)}</h2></header>
      <div class="pt-idea-grid">${ideas.map((x, i) => `<article class="pt-idea"><span class="mono">0${i + 1}</span><h3>${esc(x.title)}</h3><p>${esc(x.text || "")}</p></article>`).join("")}</div>
    </div></section>` : ""}

    ${P.length ? `<section class="sec pt-work" id="work-picks"><div class="wrap">
      <header class="sec-head"><p class="mono sec-kicker">Proof</p><h2 class="sec-title">Work we think you'll like</h2></header>
      <div class="pt-proj">${P.map((p) => `<a class="pt-p" href="./#project/${slug(p)}" data-track="pitch-case/${slug(p)}">
        <span class="frame"><img src="${esc(cover(p))}" alt="" loading="lazy"></span>
        <span class="pt-p-cap"><h3>${esc(p.brand)}<i>×</i>${esc(p.ip)}</h3><p>${esc(p.summary || "")}</p><span class="mono">See the case study →</span></span></a>`).join("")}</div>
    </div></section>` : ""}

    <section class="pt-plan" id="timing"><div class="wrap">
      <header class="sec-head"><p class="mono sec-kicker">Timing</p><h2 class="sec-title">When to start</h2></header>
      <div class="planner" id="ptPlanner"></div>
    </div></section>

    <section class="cta-band pt-end" id="talk"><div class="wrap">
      <p class="mono sec-kicker">Next step</p>
      <h2 class="cta-band-title">Let's put ${esc(pt.brand)}<br><span>in the story.</span></h2>
      <div class="pt-btns">${btns()}</div>
      <p class="pt-mail">Or write to <a href="mailto:${esc(email)}?subject=${subject}">${esc(email)}</a></p>
    </div></section>
  </main>
  <footer class="pt-foot"><div class="wrap">
    <span>Brand Infinity Pte Ltd · ${esc((C.address || []).join(", "))}</span>
    <span>This page was prepared for ${esc(pt.brand)}${pt.expires ? ` and is available until ${esc(new Date(pt.expires).toLocaleDateString("en-SG", { day: "numeric", month: "long", year: "numeric" }))}` : ""}.</span>
  </div></footer>`;

  if (F.planner) F.planner($("#ptPlanner"), { start: 9 });
  if (F.track) setTimeout(() => F.track("pitch-open/" + pid(id)), 50);
})();
