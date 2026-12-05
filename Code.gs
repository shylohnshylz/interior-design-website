/**
 * ============================================================
 *  STUDIO AAROHI — BACKEND API (Google Apps Script)
 * ------------------------------------------------------------
 *  HOW TO USE (summary — full steps in README.md, Part 3):
 *   1. Create a Google Sheet  →  Extensions → Apps Script
 *   2. Delete the placeholder code and PASTE this whole file
 *   3. Edit the two values in the "EDIT ME" block below
 *   4. Deploy → New deployment → Web app
 *        Execute as:            Me
 *        Who has access:        Anyone
 *   5. Copy the Web App URL into js/config.js (GAS_WEB_APP_URL)
 *
 *  WHAT IT DOES:
 *   • Receives booking-form submissions from the website
 *   • Saves every booking as a row in the "Bookings" sheet
 *   • Emails you when a new booking arrives (optional)
 *   • Powers the admin console: list / confirm / decline / delete
 * ============================================================
 */

// =======================  EDIT ME  =========================
var SHARED_SECRET = 'change-this-secret-2026'; // Must match API_SECRET in js/config.js
var ADMIN_EMAIL   = '';                        // Your email for new-booking alerts. Leave "" to disable.
// ===========================================================

var SHEET_NAME = 'Bookings';
var HEADERS = ['Timestamp', 'ID', 'Name', 'Email', 'Phone', 'Project Type', 'Budget', 'Preferred Date', 'Message', 'Status'];
var VALID_STATUSES = ['Pending', 'Confirmed', 'Declined'];

/* ----------------------------------------------------------
 * GET requests
 *  - ?action=ping                → health check (open URL in browser to test)
 *  - ?action=bookings&secret=... → all bookings as JSON (used by admin console)
 * ---------------------------------------------------------- */
function doGet(e) {
  var params = (e && e.parameter) ? e.parameter : {};

  if (params.action === 'ping') {
    return json_({ ok: true, message: 'Studio Aarohi backend is live.' });
  }

  if (params.action === 'bookings') {
    if (params.secret !== SHARED_SECRET) {
      return json_({ ok: false, error: 'Unauthorized' });
    }
    return json_({ ok: true, bookings: readBookings_() });
  }

  // Default: a friendly "it works" page when you open the URL in a browser
  return HtmlService.createHtmlOutput(
    '<div style="font-family:sans-serif;padding:40px;text-align:center">' +
    '<h2>&#10003; Studio Aarohi backend is live</h2>' +
    '<p>This Google Apps Script is deployed correctly.<br>' +
    'Now paste this page&rsquo;s URL into <b>js/config.js</b> (GAS_WEB_APP_URL) on GitHub.</p></div>'
  );
}

/* ----------------------------------------------------------
 * POST requests (all actions from the website / admin console)
 *  body: JSON { secret, action?, ...fields }
 *  action missing or "book"  → create a new booking
 *  action "update"           → change a booking's status
 *  action "delete"           → remove a booking
 * ---------------------------------------------------------- */
function doPost(e) {
  var data = {};
  try {
    data = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, error: 'Invalid request format.' });
  }

  if (data.secret !== SHARED_SECRET) {
    return json_({ ok: false, error: 'Unauthorized' });
  }

  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000); // avoid two people writing at the exact same moment
  } catch (lockErr) {
    return json_({ ok: false, error: 'Server is busy, please try again.' });
  }

  try {
    if (data.action === 'update') return updateStatus_(data);
    if (data.action === 'delete') return deleteBooking_(data);
    return createBooking_(data);
  } catch (err) {
    return json_({ ok: false, error: 'Something went wrong: ' + err.message });
  } finally {
    lock.releaseLock();
  }
}

/* ---------------------- Booking: create ------------------- */
function createBooking_(data) {
  var name    = clean_(data.name, 120);
  var email   = clean_(data.email, 120);
  var phone   = clean_(data.phone, 40);
  var project = clean_(data.projectType, 80);
  var budget  = clean_(data.budget, 60);
  var date    = clean_(data.preferredDate, 40);
  var message = clean_(data.message, 2000);

  if (!name || !email || !phone || !project || !date) {
    return json_({ ok: false, error: 'Please fill in all required fields.' });
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return json_({ ok: false, error: 'Please enter a valid email address.' });
  }

  var id = 'BK-' + Date.now().toString(36).toUpperCase() +
           '-' + Math.floor(Math.random() * 900 + 100);

  var sheet = getSheet_();
  sheet.appendRow([
    new Date(), id, name, email, phone, project, budget, date, message, 'Pending'
  ]);

  notifyAdmin_(id, name, email, phone, project, budget, date, message);

  return json_({ ok: true, id: id, message: 'Booking received!' });
}

/* ------------------- Booking: update status --------------- */
function updateStatus_(data) {
  var id = clean_(data.id, 60);
  var status = clean_(data.status, 20);

  if (!id) return json_({ ok: false, error: 'Missing booking ID.' });
  if (VALID_STATUSES.indexOf(status) === -1) {
    return json_({ ok: false, error: 'Invalid status.' });
  }

  var rowIndex = findRowById_(id);
  if (rowIndex === -1) return json_({ ok: false, error: 'Booking not found.' });

  getSheet_().getRange(rowIndex, HEADERS.length).setValue(status);
  return json_({ ok: true, message: 'Status updated to ' + status });
}

/* -------------------- Booking: delete --------------------- */
function deleteBooking_(data) {
  var id = clean_(data.id, 60);
  if (!id) return json_({ ok: false, error: 'Missing booking ID.' });

  var rowIndex = findRowById_(id);
  if (rowIndex === -1) return json_({ ok: false, error: 'Booking not found.' });

  getSheet_().deleteRow(rowIndex);
  return json_({ ok: true, message: 'Booking deleted.' });
}

/* ------------------------ Helpers ------------------------- */
function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function readBookings_() {
  var sheet = getSheet_();
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];

  var values = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues();
  var out = [];
  for (var i = values.length - 1; i >= 0; i--) { // newest first
    var r = values[i];
    out.push({
      timestamp: r[0] instanceof Date ? r[0].toISOString() : String(r[0]),
      id: String(r[1]),
      name: String(r[2]),
      email: String(r[3]),
      phone: String(r[4]),
      projectType: String(r[5]),
      budget: String(r[6]),
      preferredDate: r[7] instanceof Date ? Utilities.formatDate(r[7], Session.getScriptTimeZone(), 'yyyy-MM-dd') : String(r[7]),
      message: String(r[8]),
      status: String(r[9]) || 'Pending'
    });
  }
  return out;
}

function findRowById_(id) {
  var sheet = getSheet_();
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;
  var ids = sheet.getRange(2, 2, lastRow - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(id)) return i + 2; // +2 = header row + 1-based
  }
  return -1;
}

function notifyAdmin_(id, name, email, phone, project, budget, date, message) {
  if (!ADMIN_EMAIL) return; // alerts disabled
  try {
    var body =
      'New booking received!\n\n' +
      'Booking ID : ' + id + '\n' +
      'Name       : ' + name + '\n' +
      'Email      : ' + email + '\n' +
      'Phone      : ' + phone + '\n' +
      'Project    : ' + project + '\n' +
      'Budget     : ' + budget + '\n' +
      'Preferred  : ' + date + '\n\n' +
      'Message:\n' + (message || '(none)') + '\n\n' +
      'Manage all bookings in the admin console of your website.';
    MailApp.sendEmail(ADMIN_EMAIL, '[Studio Aarohi] New booking: ' + name, body);
  } catch (err) {
    // Never let an email failure break the booking
    Logger.log('Email alert failed: ' + err.message);
  }
}

function clean_(value, maxLen) {
  var s = (value === undefined || value === null) ? '' : String(value).trim();
  if (s.length > maxLen) s = s.substring(0, maxLen);
  // Protect the sheet from formula-injection (cells starting with = + - @)
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}