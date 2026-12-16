# Brand Infinity — website

A single-page, editorial redesign of [brandinfinity.sg](https://www.brandinfinity.sg/), built to showcase projects and drive partnership enquiries.

Work can be browsed as an editorial **Grid** or a text **Index** (hover a row to preview). Each project opens as a full-screen case study with its own shareable link, e.g. `/#project/tumi-bullet-train`.

Plain HTML, CSS and JavaScript. No build step, so it runs on GitHub Pages, Netlify, Vercel or any static host.

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Add or edit a project

All work is in **`projects.js`**. Copy an entry, change the fields, and drop images into `assets/work/`:

```js
{
  brand: "Brand", ip: "IP name",
  category: "film",            // film | gaming | streaming | licensing
  summary: "One-line description.",
  tags: ["Film tie-in", "Retail"],
  images: ["assets/work/my-project.webp"],
  video: "assets/video/my-project.mp4",   // optional
}
```

The grid layout alternates large and small images automatically, so order in the list is the order on the page.

Mark a project `highlight: true` to show it in the Our Work carousel.

The **Products & activations** tiles are the `PRODUCTS` list, and the partner logos are `PARTNER_GROUPS` (one row per sector, logo files in `assets/logos/`), both in the same file.

The opening montage is the four `hero-media` items near the top of `index.html`, one per highlighted word (Film, Licensing, Gaming, Streaming). Swap a file there to change what plays.

## Contact form

The form opens the visitor's email app with a pre-filled message to connect@brandinfinity.sg. To collect submissions without email, point the form at a service like Formspree or Netlify Forms.

## Publish on GitHub Pages

Repository **Settings → Pages → Deploy from a branch → `main` / root**.

## Partner links

Each partner logo opens that brand's website in a new tab. The addresses are in the `PARTNER_LINKS` list at the bottom of `projects.js`.


## Features added in round 9

- **Showreel**: the "Watch showreel" button in the hero plays every campaign film back to back. Any project with a `video` is included automatically.
- **Case-study results**: add `results: [{ value: "12M", label: "Video views" }]` to a project in `projects.js`. Without it the case study shows "Results available on request".
- **On the slate**: the four cards in the dark launch band come from `window.SLATE` in `projects.js`. Keep them generic; the real slate is shared under NDA.
- **How it works**: the 4 steps under Services are plain HTML in `index.html`.
- **Testimonials**: add quotes to `window.TESTIMONIALS` in `projects.js`. The section stays hidden while the list is empty.
- **Contact form**: by default it opens the visitor's email app. To have enquiries arrive straight in the inbox, create a free form at formspree.io (set the notification email to connect@brandinfinity.sg) and paste its URL into `SITE.formEndpoint` in `projects.js`.
- **Visit stats**: sign up at goatcounter.com, then put your code (the `xxx` in `xxx.goatcounter.com`) into `SITE.goatcounter`. Off until set. Showreel opens and sent enquiries are counted as events.
- **Languages**: EN / ไทย / 中文 / 한국어 / 日本語 picker in the header, remembered per visitor. Translations live in `i18n.js`; anything not translated falls back to English. Long paragraphs (service descriptions, Why us, project summaries) are English only for now. Have a native speaker review before using with clients.
- **Credentials PDF**: `assets/brand-infinity-credentials.pdf`, linked in Contact and the footer.
- **Link preview**: `assets/og.jpg` is the image shown when the link is shared on WhatsApp, LinkedIn, Slack etc.

To rebuild the PDF and preview image after changing projects or copy:

```bash
python3 -m http.server 8765
```

```bash
node tools/build-assets.js
```

The deck layout is `tools/credentials.html`; the preview image is `tools/og.html`. If the site moves to a new address, update the `og:url`, `og:image` and `twitter:image` tags in `index.html`.

## Services panels

The four services are expanding panels in `index.html` (search for `class="svx"`). Each panel has an image, a one-line hook, tags and a "See it in action" link to a case study (`#project/<slug>`). They rotate every 6.5 seconds while on screen, pause on hover, and stack as tappable cards on phones. To change a panel's picture, swap the `src` of its `svx-img`.

## After editing CSS or JS

Browsers keep `styles.css` and the `.js` files for up to 10 minutes. When you change them, bump the `?v=` number on their links at the bottom and top of `index.html` (e.g. `styles.css?v=14` → `?v=15`) so visitors get the new files together with the new page.

## Hosting and Wix

- **Upload package for any host:** `python3 tools/make-deploy.py https://www.brandinfinity.sg/` writes `../brandinfinity-site-deploy.zip` (site files only, link previews pointed at the final address, cache headers). Drag the unzipped folder into https://app.netlify.com/drop or Cloudflare Pages.
- **Wix:** `wix/wix-custom-code.html` shows the site full-screen on the existing Wix site. Step-by-step instructions are in `wix/WIX-SETUP.md`. Switch the snippet off to go back to the old Wix site.

## Cinema look (preview)

Add `?look=cinema` to the address (e.g. `https://chesterkeh.github.io/brandinfinity-website/?look=cinema`) to see the cinema / ticketing style: marquee bulbs, letter-board titles, admit-one ticket cards, a giant ticket for the launch band and a booking-ticket contact form. It lives in `cinema.css` and only applies with that link, so the normal address is unchanged. To make it the default, change the inline script in `index.html` so it always sets `data-look="cinema"`.

## Enquiry emails

`emails/` holds the two branded email templates (team notification + visitor confirmation) and `EMAIL-SETUP.md`, the 10-minute EmailJS set-up that makes the form send them. Until the four EmailJS values are filled in under `SITE.emailjs` in `projects.js`, the form opens the visitor's email app.

## Analytics

`analytics.js` tracks time per section, clicks and scroll depth (no personal data). See `ANALYTICS.md` for set-up (GoatCounter and/or Microsoft Clarity) and add `?track=debug` to the address to watch it live.

## Site editor (/admin)

`admin/` is a no-code editor: drag sections to reorder or hide them, click any text in the live preview to edit it (all 5 languages), and manage projects, products, partner logos, hero clips, quotes, contact details and settings with uploads. Publishing commits to this repository. All editable content lives in the JSON block in `projects.js` (`window.SITE_DATA`). See `ADMIN.md`.

The editor also has pitch pages, a visitor Dashboard (`admin/dashboard.js`, reads GoatCounter; the world map data in `admin/worldmap.js` is generated by `tools/build-worldmap.js` from Natural Earth (public domain) and world-countries (ODbL 1.0)), History & restore, and optional one-click translation with Claude.

## Sales features

- **All of these are optional add-ons, off by default** (`settings.addons` in `projects.js`: `finder`, `planner`, `share`, `booking`, `whatsapp`). Switch them on in the editor under **Add-ons**. With none switched on, the public site is the same as before they were added.
- **Find your IP** (`#finder`, `features.js`): a four-question brief builder. It suggests IP types and matching case studies (using each project's `industry` / `audience` tags), then pre-fills the contact form.
- **Release-window planner** (`#planner`): pick a launch month to see when the partnership conversation should start (ideally 9 months before launch, 6 at the latest).
- **Shareable case studies**: `work/<slug>/index.html` redirects to the open case study and gives a proper link-preview card. Use **Copy link** in a case study. Regenerate them with `node tools/build-pages.js` after editing `projects.js` by hand (the editor does it automatically).
- **Pitch pages**: `for/<id>/` personal pages for prospects (`pitch.js`, `pitch.css`; data in `SITE_DATA.pitches`). They are hidden from search engines. Preview a pitch with `pitch.html?p=<id>&preview=draft`.
- **Book a call / WhatsApp**: set `settings.booking` (Calendly, Google Calendar booking page…) and `settings.whatsapp` (number with country code).
- **Enquiries → Google Sheet**: `integrations/` (Apps Script plus guide).

## Launch basics
- **Privacy policy** (`privacy.html`): a PDPA-style draft linked from the footer and under the contact form. It is a draft: the company should review it, name its Data Protection Officer and remove any service it doesn't use. Edit the file directly (it isn't in the editor).
- **Cookie consent**: Microsoft Clarity (heatmaps) only loads after a visitor presses **Accept** in the banner. The banner and the footer's "Cookie settings" link only appear when a Clarity ID is set. GoatCounter needs no banner (no cookies, nothing personal).
- **Search engines**: `sitemap.xml` and `robots.txt` are rebuilt on every publish from Settings → Website address. `index.html` has Organization structured data (name, logo, address, email, LinkedIn). After moving to the real domain, add the site in Google Search Console and submit `sitemap.xml`.
- **Header**: one line at every width (links fold into **Menu** below 1024px), menu links follow the section order set in the editor, and the section you're reading is underlined.
- **Images**: partner logos are stored at 2× their largest display size, case-study pictures at most 1400px on the long side. New uploads through the editor are converted to WebP automatically.
