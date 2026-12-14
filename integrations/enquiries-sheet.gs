/**
 * Brand Infinity — log website enquiries to this Google Sheet.
 *
 * Setup (5 minutes): see integrations/ENQUIRIES-SHEET.md
 *   Extensions → Apps Script → paste this file → Deploy → New deployment →
 *   Web app, Execute as: Me, Who has access: Anyone → copy the /exec address →
 *   paste it in the site editor under Settings → Enquiries sheet → Publish.
 *
 * The website sends each enquiry here as JSON. Every enquiry becomes one row,
 * newest at the bottom, with a "Status" column for the team to fill in.
 */
var SHEET_NAME = "Enquiries";
var HEADERS = ["Received (SGT)", "Name", "Email", "Company", "Budget", "Launch", "IP in mind", "Interested in", "Message", "Came from", "Language", "Page", "Status", "Notes"];
var MAX = 3000; // longest text kept per cell

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var d = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    var email = clean(d.email, 200);
    // basic checks so random traffic doesn't fill the sheet
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !clean(d.name, 200) || !clean(d.message, MAX)) return out({ ok: false, error: "missing fields" });
    lock.waitLock(10000);
    var sh = sheet();
    sh.appendRow([
      Utilities.formatDate(new Date(), "Asia/Singapore", "yyyy-MM-dd HH:mm"),
      clean(d.name, 200), email, clean(d.company, 200), clean(d.budget, 100), clean(d.launch, 100),
      clean(d.ip, 300), clean(d.interest, 300), clean(d.message, MAX),
      d.source === "finder" ? "Find-your-IP brief builder" : clean(d.source, 60) === "pitch" ? "Pitch page" : "Contact form",
      clean(d.language, 10), clean(d.page, 300), "New", ""
    ]);
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

// Visiting the /exec address in a browser shows this, so you can check it's deployed.
function doGet() { return out({ ok: true, hint: "Brand Infinity enquiries endpoint is running." }); }

function sheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold").setBackground("#161412").setFontColor("#ffffff");
    sh.setFrozenRows(1);
    sh.setColumnWidth(9, 380);
    var status = SpreadsheetApp.newDataValidation().requireValueInList(["New", "Replied", "Call booked", "Proposal sent", "Won", "Not a fit"], true).build();
    sh.getRange(2, 13, 1000, 1).setDataValidation(status);
  }
  return sh;
}

// Text only: trims, shortens, and stops a value being read as a spreadsheet formula.
function clean(v, max) {
  var s = String(v == null ? "" : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max);
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
