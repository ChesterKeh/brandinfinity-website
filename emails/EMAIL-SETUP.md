# Making the enquiry form send real emails

When someone submits the contact form:

1. **The team** gets a branded "New enquiry: [name], [company]" email with every field, a quick-facts row
   (budget, launch, interests), the brief, and a **Reply** button that answers the sender directly.
2. **The visitor** gets a branded confirmation: "Thanks, [name]. Your story is in good hands", saying someone
   will reach out within **3–5 working days**, with a ticket-style copy of what they sent.

The emails are sent by **EmailJS**. It's free for 200 emails a month (about 100 enquiries, since each one sends two),
and it sends through a Gmail account you connect. The site already has the code; it just needs four IDs.

## Set-up (about 10 minutes)

### 1. Create the account
Sign up at https://www.emailjs.com (free plan).

### 2. Connect the Gmail inbox
**Email Services → Add New Service → Gmail → Connect Account**, then sign in with the inbox that should send and
receive (for testing: blzits88@gmail.com; once live: the Brand Infinity mailbox). Allow it to send email. Click
**Create Service** and copy the **Service ID** (looks like `service_xxxxxxx`).

### 3. Create the two templates
**Email Templates → Create New Template**, once for each file below. In the template editor, switch the content to
the **code / HTML editor**, delete the sample content, and paste the whole file.

| Template | File to paste | Subject | To Email | From Name | Reply To |
|---|---|---|---|---|---|
| Team notification | `enquiry-notification.html` | `New enquiry: {{name}}, {{company}}` | the team inbox (for testing: blzits88@gmail.com) | `Brand Infinity website` | `{{email}}` |
| Visitor confirmation | `enquiry-confirmation.html` | `We've received your enquiry \| Brand Infinity` | `{{email}}` | `Brand Infinity` | the team inbox |

Save each and copy its **Template ID** (looks like `template_xxxxxxx`).

### 4. Copy the public key
**Account → General → Public Key**.

### 5. Put the four values into the site
In `projects.js`, fill in:

```js
emailjs: {
  publicKey: "your public key",
  serviceId: "service_xxxxxxx",
  notifyTemplate: "template_for_the_team",
  confirmTemplate: "template_for_the_visitor"
},
```

Or just send the four values to Claude and they'll be added. They're designed to sit in public web pages, so they're
not secrets. Then bump the `?v=` number in `index.html` and publish.

### 6. Test
Fill in the form on the live site using blzits88@gmail.com as the email. Within a few seconds both emails should arrive.

## Good to know

- **Template fields** the site sends: `name`, `email`, `company`, `budget`, `launch`, `ip`, `interest`, `message`,
  `submitted_at` (Singapore time) and `page_lang`.
- **Spam:** the form has a hidden trap field for bots. If spam still gets through, EmailJS offers reCAPTCHA and
  security settings in the dashboard.
- **Going live:** add the Brand Infinity mailbox as a second service, update `serviceId` and the templates'
  To Email / Reply To fields. Nothing else changes.
- **Logo in the emails** loads from the website's `assets/mark.png`. If the site moves (e.g. to brandinfinity.sg),
  update that image address in both templates.
- **If EmailJS isn't set up**, the form falls back to opening the visitor's email app, as before.
