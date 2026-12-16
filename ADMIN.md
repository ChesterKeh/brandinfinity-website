# Site editor: change the website without code

Open **`/admin`** on the site, e.g. https://chesterkeh.github.io/brandinfinity-website/admin/

The screen has three parts:

| Left: **Page** | Middle: **Live preview** | Right: **Editor** |
|---|---|---|
| Every section as a block. **Drag** to reorder, click the **eye** to hide or show. Hero is locked to the top. | The real site with your changes. Switch **desktop / tablet / phone** and **language** at the top. | What you're editing: a **Text** tab and, for most sections, a **Content** tab (pictures, lists, links). |

## Everyday tasks

| I want to… | Do this |
|---|---|
| Change any wording | Click the text in the preview (Click-to-edit is on), then type in the box that opens on the right. |
| Change it in Thai / Chinese / Korean / Japanese | Same box: use the **EN · TH · ZH · KO · JA** tabs. A dot means that language has been edited. |
| Undo a wording change | **Reset** on the field, or the ↶ undo button (Ctrl/Cmd+Z). |
| Move a section | Drag its block on the left (or focus it and use ▲ ▼). |
| Hide a section | Click the eye icon. Hidden sections show dimmed in the preview so you can still edit them. |
| Add or edit a project | **Our work → Content**. Click a project to open it. Drop pictures on the **+** box; the first picture is the cover. Tick *Show in the “Our work” carousel* to feature it. |
| Reorder projects | Drag the project cards (the first ones show first). |
| Add a partner logo | **Partners → Content** → **+** in a group. Then click the logo to name it and add its website. |
| Change a hero background clip | **Hero → Content**: each keyword (Film, Licensing, Gaming, Streaming) has its own picture or video. |
| Add a client quote | **Client quotes → Content**. The section appears as soon as one quote exists. |
| Change email, LinkedIn, address | **Contact → Content**. |
| Turn on enquiry emails / analytics | **Settings** (bottom left). |
| Make a personal page for a prospect | **Pitch pages → Create a pitch page**. Add their name and logo, a short intro, your ideas, and tick the case studies to show. **Copy link** and send it after you publish. The page is hidden from Google and can expire on a date you choose. |
| Translate new English text | Add a translation key under **Settings → AI translation** (optional, kept on this computer only). Each text field then has a **✨ Translate** button, and each section has **✨ Translate them**. Get a native speaker to check important lines. |
| Go back to an earlier version | **History & restore → Restore** on any earlier publish. It loads as a draft: check the preview, then Publish. |
| See how the site is doing | **Dashboard** (under “Everywhere on the site”). It fills the middle of the screen with visitors per day, enquiries and the enquiry rate (each compared with the period before), where visitors come from, **where in the world they are** (a world map you can zoom to Asia-Pacific, Europe or the Americas, visitors by world region, every country with its share, and a click-through to states or regions inside a country), phone vs computer, how far people scroll, which sections they read, the most-opened case studies and the top clicks. Pick 7, 30 or 90 days. Until GoatCounter is connected it shows clearly labelled **sample numbers**; the panel on the right walks you through connecting it (see `ANALYTICS.md`). |
| Switch on an optional extra | **Add-ons** (under “Everywhere on the site”). Find your IP, the release planner, Copy link on case studies, Book a call and WhatsApp are all **off by default**, so the site looks as it always has. Tick one, check the preview, then Publish. |
| Add a booking link or WhatsApp | Put the link or number in **Settings → Book a call & WhatsApp**, then switch the button on under **Add-ons**. |
| Log enquiries in a Google Sheet | **Settings → Enquiries sheet**. Setup: `integrations/ENQUIRIES-SHEET.md`. |
| Tag a project for “Find your IP” | Open the project in **Our work → Content** and set its **Brand's industry** and **Audience**. The brief builder suggests matching case studies. |

**Pictures** are resized automatically (a 5 MB photo becomes ~200 KB), so the site stays fast.
**Videos** should be MP4, ideally under 15 MB.

## Saving and publishing

- Every change is saved as a **draft in your browser** straight away. You can close the tab and come back.
- The top bar shows how many **unpublished changes** you have.
- **Publish** shows the list of changes, then puts them live. The site updates about a minute later, and the editor tells you when it's live.
- **Discard all changes** (bottom left) goes back to what's live.

## Signing in (security)

The editor is locked. Opening `/admin` shows a **Sign in** screen; nothing of the editor loads until a valid key is entered.

- **What protects the site:** changes can only go live with an **access key that has write permission** to the website's GitHub project.
  The key is checked with GitHub **every time** the editor opens, so a deleted or expired key stops working immediately.
- **One key per person** (recommended): everyone signs in with their own key. The top bar shows who is signed in, and
  **Settings → Recent changes** shows who published what and when. To remove someone's access, delete their key on GitHub
  (github.com → Settings → Developer settings → Personal access tokens).
- **Keep me signed in on this computer:** leave it **unticked** on shared or work-pool computers. Then the editor signs out
  when the browser closes, or after **30 minutes without activity**.
- **Sign out** is in the top bar. It can also wipe any unpublished changes from that computer.
- The editor page is hidden from Google (`noindex` + `robots.txt`).

### Creating a key (2 minutes, done by the site owner)
1. Sign in to GitHub as the site owner and open https://github.com/settings/personal-access-tokens/new
2. Name it after the person (e.g. "Site editor – Mei"), set an **expiry date**, and under **Repository access** pick
   **Only select repositories → brandinfinity-website**.
3. Under **Permissions → Repository permissions**, set **Contents** to **Read and write**. Nothing else.
4. Generate, and send the key to that person privately (not by email in plain text if you can avoid it; a password manager or in person is best).

Keys only work on this one project and can only change its files: they can't touch anything else in the GitHub account.

### Even stronger (once the site is on Cloudflare)
Cloudflare Access can put a company-email login (one-time code by email) in front of `/admin`, so people outside the team
can't even see the sign-in page. Cloudflare has a free tier for small teams (check its current limits); it takes about 10 minutes to switch on after moving to Cloudflare.

## Good to know
- The **privacy policy** (`privacy.html`) and the **cookie banner** are not edited here. The banner only appears once a Microsoft Clarity ID is set under Settings → Visitor analytics, and Clarity only runs for visitors who accept.
- The **menu at the top** follows the order of the sections on the page, so reordering sections here reorders the menu too.
- Two people editing at the same time: whoever publishes second is warned before overwriting the other's changes.
- The Wix version shows the same site, so publishing here updates it too.
- The Netlify upload package (`tools/make-deploy.py`) is separate: rebuild and re-upload it if you use that host.
- Every publish is kept. **History & restore** brings back any earlier version, and GitHub keeps the full history too.
- Publishing also rebuilds the shareable pages: `/work/<project>/` for each case study (with a proper preview card when pasted into WhatsApp or LinkedIn) and `/for/<prospect>/` for each pitch page. Pages for deleted projects or pitches are removed.

## Keys kept in your browser only

The translation key (Anthropic) and the GoatCounter key are saved only in the browser you enter them in. They are never published to the website. Anyone using that browser profile can use them, so add them only on your own computer.

- **AI translation** uses Claude through your own Anthropic API key (console.anthropic.com → API keys). Set a monthly spend limit there. Translating a typical section costs a few US cents. If a request is declined, it is automatically retried on another model.
- **Dashboard** uses a GoatCounter API key with “Read statistics” only, kept in that browser. If the numbers don't load, the full GoatCounter dashboard link in the panel always works.
