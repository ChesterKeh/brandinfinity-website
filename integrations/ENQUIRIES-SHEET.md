# Enquiries → Google Sheet

Every enquiry from the website (the contact form and the “Find your IP” brief builder) can also be saved as a row in a Google Sheet. The team gets one shared list with a **Status** column (New → Replied → Call booked → Proposal sent → Won / Not a fit), so nothing gets lost in someone's inbox.

This works alongside the email notifications. It doesn't replace them.

**Cost:** free (Google Sheets + Apps Script on any Google account or Google Workspace).

## Setup (about 5 minutes)

1. Create a new Google Sheet, e.g. **“Brand Infinity – Website enquiries”**. Use a company Google account so it stays with the company.
2. In the sheet, open **Extensions → Apps Script**.
3. Delete what's there and paste everything from [`enquiries-sheet.gs`](enquiries-sheet.gs). Click **Save**.
4. Click **Deploy → New deployment**. Under “Select type” (the gear icon) choose **Web app**, then set:
   - **Execute as:** Me
   - **Who has access:** Anyone

   Click **Deploy**. Google asks you to authorise the script. It only gets access to this one spreadsheet.
5. Copy the **Web app URL**. It looks like `https://script.google.com/macros/s/…/exec`.
6. Open the site editor (`/admin`) and go to **Settings → Enquiries sheet**:
   - paste the address into **Google Sheet script address**
   - optionally paste the normal sheet link into **Sheet link for the team**
7. Press **Publish**. Send a test enquiry from the live site. A row titled **Enquiries** should appear within a few seconds.

## Good to know

- **“Anyone” access** means anyone who knows the address can send it data. That's also how a website form works. The script only accepts rows with a name, a valid email address and a message. It shortens very long text and stops a cell being treated as a formula. It can't read or change anything else in your Google account.
- **Changing the script later:** use **Deploy → Manage deployments → Edit → New version**. That keeps the same address. A *New deployment* creates a new address, which you'd then need to paste into the editor again.
- **Who can see the enquiries:** only people you share the Google Sheet with.
- **Personal data:** enquiries contain names and email addresses. Share the sheet only with people who handle enquiries, and delete old rows you no longer need, in line with Singapore's PDPA.
