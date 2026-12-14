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
- Two people editing at the same time: whoever publishes second is warned before overwriting the other's changes.
- The Wix version shows the same site, so publishing here updates it too.
- The Netlify upload package (`tools/make-deploy.py`) is separate: rebuild and re-upload it if you use that host.
- Everything is in version history on GitHub, so any published change can be rolled back.
