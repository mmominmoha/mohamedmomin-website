// Google Apps Script: saves each learner sign-up as a new row in this Google Sheet.
// Paste this into Extensions > Apps Script in your "Website Learners" sheet.
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['Date', 'Name', 'Email', 'Country', 'Phone / WhatsApp', 'Course', 'Page']);
    }
    var p = e.parameter;
    sheet.appendRow([new Date(), p.name || '', p.email || '', p.country || '', p.phone || '', p.course || '', p.page || '']);
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}
