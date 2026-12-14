# Visitor analytics: which sections people read and what they click

`analytics.js` measures, for every visit:

| What | How it's recorded | Example events |
|---|---|---|
| **Time per section** | The section in the middle of the screen gets the time, only while the tab is visible and the visitor isn't idle. Case studies and the showreel count as their own sections. | `time/services/30s` = this visitor spent 30s+ on Services |
| **Clicks** | Every link, button and control, labelled by what it is and where it sits | `click/work/project:realme-spider-man-far-from-home`, `click/hero/hero-keyword:gaming`, `click/partners/partner:sony pictures`, `click/header/button:Start a project` |
| **Session** | Total engaged time, scroll depth, language changes, case studies opened | `session/1m`, `scroll/75%`, `language/ko`, `case-open/heinemann-monopoly` |

Nothing personal is collected, and nothing typed into the contact form is ever sent.

## See it working now (no account needed)

Open the site with `?track=debug` on the end, e.g.
https://chesterkeh.github.io/brandinfinity-website/?track=debug

A panel in the bottom-left shows seconds per section and every event as it fires. Add `?track=off` to hide it.
Normal visitors never see the panel.

## Collect the data (pick one or both, both free)

### Option A: GoatCounter (recommended to start: simple, no cookies, no consent banner needed)
1. Sign up at https://www.goatcounter.com and choose a code, e.g. `brandinfinity` (your dashboard becomes `brandinfinity.goatcounter.com`).
2. Put the code in `projects.js`: `goatcounter: "brandinfinity"`.
3. Publish. Visits and all the events above appear on the dashboard.
4. To see the numbers inside the site editor (**Dashboard**), create an API key in GoatCounter (Settings → API, tick only “Read statistics”) and paste it into the Dashboard panel. It is stored only in that browser. Counting starts from the day the code is published; there's no history before that.
   For the state/region breakdown on the dashboard's world map, check that **Region** is ticked in GoatCounter's settings, among the options for what data it collects. Country is collected by default. Ticking **Language** there also fills the dashboard's “Browser language” card.

Other events: `finder/start`, `finder/done/<industry>/<audience>/<window>`, `finder/send`, `planner/<months>m`, `case-share/<slug>`, `pitch-open/<id>`, `enquiry-sent`.

**Reading it:** the dashboard lists each event with a count.
- **Section attention:** compare `time/services/30s` with `time/partners/30s` to see which section holds people.
- **Drop-off:** `scroll/50%` vs `scroll/100%` shows how far down people get.
- **What works:** `click/…` counts show which projects, partners and buttons get clicked. For example, how many `Start a project` clicks come from the header versus the floating button.

### Option B: Microsoft Clarity (heatmaps + session replays)
1. Sign up at https://clarity.microsoft.com and create a project for the site.
2. Copy the **project ID** (Settings → Overview, a short code like `abcd1234ef`).
3. Put it in `projects.js`: `clarity: "abcd1234ef"`.
4. In Clarity's settings, set **masking to Strict** so form text is never recorded.

Clarity adds **click heatmaps**, **scroll heatmaps** and **recordings** of real visits. The same events appear as
filters, e.g. "show me sessions where someone opened a case study".
Clarity uses cookies, so before switching it on for the real brandinfinity.sg, add a short privacy / cookie notice
(Singapore PDPA). GoatCounter doesn't need one.

## Changing what's tracked
- Give any element a custom label with `data-track="my-label"`.
- Time milestones are set in `analytics.js` (`STEPS`: 5, 15, 30, 60, 120, 300 seconds).
