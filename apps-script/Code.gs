/**
 * Forrest Yoga Chicago — weekly schedule + ProtonMeet link requests
 *
 * This script is designed to be bound to the weekly Google Sheet:
 * Extensions > Apps Script, paste this file, then deploy as a web app.
 *
 * Tabs:
 *   Schedule       — public rows used by the website
 *   Private links  — ProtonMeet links; never publish this tab
 *   Subscribers    — collected update requests
 */

var SETTINGS = {
  scheduleSheet: "Schedule",
  linksSheet: "Private links",
  subscribersSheet: "Subscribers",
  ownerEmail: "forrestyogachicago@gmail.com",
  fromName: "Forrest Yoga Chicago",
  siteUrl: "https://forrestyogachicago.com"
};

function doGet() {
  return jsonResponse({
    ok: true,
    service: "Forrest Yoga Chicago"
  });
}

function doPost(e) {
  try {
    var params = (e && e.parameter) || {};
    var action = String(params.action || "").toLowerCase();

    if (action === "join") return handleJoin(params);
    if (action === "subscribe") return handleSubscribe(params);

    return jsonResponse({ ok: false, error: "Unknown action." });
  } catch (error) {
    console.error(error);
    return jsonResponse({ ok: false, error: "Server error." });
  }
}

function handleSubscribe(params) {
  var email = normalizeEmail(params.email);
  if (!email) {
    return jsonResponse({ ok: false, error: "A valid email is required." });
  }

  var spreadsheet = SpreadsheetApp.getActive();
  var sheet = getOrCreateSheet_(spreadsheet, SETTINGS.subscribersSheet, [
    "Timestamp",
    "Email",
    "Source"
  ]);

  var values = sheet.getDataRange().getValues();
  var alreadySubscribed = values.some(function (row, index) {
    return index > 0 && normalizeEmail(row[1]) === email;
  });

  if (!alreadySubscribed) {
    sheet.appendRow([
      new Date(),
      email,
      String(params.source || "website").slice(0, 80)
    ]);
  }

  return jsonResponse({ ok: true, subscribed: true });
}

function handleJoin(params) {
  var email = normalizeEmail(params.email);
  var classId = String(params.classId || "").trim().slice(0, 80);

  if (!email || !classId) {
    return jsonResponse({
      ok: false,
      error: "Email and class are required."
    });
  }

  var spreadsheet = SpreadsheetApp.getActive();
  var scheduleSheet = spreadsheet.getSheetByName(SETTINGS.scheduleSheet);
  if (!scheduleSheet) {
    return jsonResponse({ ok: false, error: "Schedule tab not found." });
  }

  var scheduleRow = findRecordById_(scheduleSheet, classId);
  if (!scheduleRow) {
    return jsonResponse({ ok: false, error: "Class not found." });
  }

  var record = scheduleRow.record;
  var status = String(record.status || "").toLowerCase();
  var joinFlag = String(record.join || "").toLowerCase();

  if (status === "off" || !/^(yes|true|1|y)$/.test(joinFlag)) {
    return jsonResponse({
      ok: false,
      error: "This class is not open for online join."
    });
  }

  var linksSheet = spreadsheet.getSheetByName(SETTINGS.linksSheet);
  if (!linksSheet) {
    return jsonResponse({ ok: false, error: "Private links tab not found." });
  }

  var linkRow = findRecordById_(linksSheet, classId);
  var linkRecord = linkRow ? linkRow.record : {};
  var protonLink = "";
  var linkKeys = ["proton_link", "protonmeet_link", "link", "meet_link", "url"];
  for (var k = 0; k < linkKeys.length; k += 1) {
    var candidate = String(linkRecord[linkKeys[k]] || "").trim();
    if (candidate) {
      protonLink = candidate;
      break;
    }
  }

  if (!protonLink || !/^https?:\/\//i.test(protonLink)) {
    return jsonResponse({
      ok: false,
      error: "No ProtonMeet link is set for this class."
    });
  }

  var label = formatDate_(record.date);
  if (record.time) label += (label ? " · " : "") + record.time;

  MailApp.sendEmail({
    to: email,
    replyTo: SETTINGS.ownerEmail,
    name: SETTINGS.fromName,
    subject: "Your ProtonMeet link — " + label,
    body: [
      "Hi,",
      "",
      "Here is the ProtonMeet link for " + label + ":",
      protonLink,
      "",
      "The link changes for security, so please don't share it.",
      "Join a few minutes early if you can.",
      "",
      "Forrest Yoga Chicago",
      SETTINGS.siteUrl,
      "",
      "If you did not request this link, you can ignore this email."
    ].join("\n")
  });

  return jsonResponse({ ok: true, sent: true });
}

function findRecordById_(sheet, wantedId) {
  var values = sheet.getDataRange().getValues();
  if (values.length < 2) return null;

  var headers = values[0].map(normalizeHeader_);
  var idIndex = findColumnIndex_(headers, ["id", "class_id", "classid", "class_code", "code"]);
  if (idIndex === -1) return null;

  for (var rowIndex = 1; rowIndex < values.length; rowIndex += 1) {
    if (String(values[rowIndex][idIndex]).trim() !== wantedId) continue;

    var record = {};
    headers.forEach(function (header, columnIndex) {
      record[header] = values[rowIndex][columnIndex];
    });

    return {
      rowNumber: rowIndex + 1,
      record: record
    };
  }

  return null;
}

function getOrCreateSheet_(spreadsheet, name, headers) {
  var sheet = spreadsheet.getSheetByName(name);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(name);
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
  }

  return sheet;
}

function findColumnIndex_(headers, candidates) {
  for (var i = 0; i < candidates.length; i += 1) {
    var index = headers.indexOf(candidates[i]);
    if (index !== -1) return index;
  }
  return -1;
}

function normalizeHeader_(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_");
}

function normalizeEmail(value) {
  var email = String(value || "").trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : "";
}

function dateValue_(value) {
  if (Object.prototype.toString.call(value) === "[object Date]" && !isNaN(value)) {
    return value;
  }

  var text = String(value || "").trim();
  var match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(text);
  if (match) {
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12, 0, 0);
  }

  match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text);
  if (match) {
    return new Date(Number(match[3]), Number(match[1]) - 1, Number(match[2]), 12, 0, 0);
  }

  match = /^(\d{4})\/(\d{1,2})\/(\d{1,2})$/.exec(text);
  if (match) {
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12, 0, 0);
  }

  return null;
}

function formatDate_(value) {
  var date = dateValue_(value);
  if (!date) return String(value || "");
  return Utilities.formatDate(date, Session.getScriptTimeZone(), "EEE, MMM d");
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
