/**
 * ============================================================================
 * COACH GANESH — FREE GOOGLE SHEETS CMS + LEAD CAPTURE BACKEND
 * ============================================================================
 * Cost: $0/month forever.
 *
 * What this script does:
 * 1. `setupGaneshSheet()` — Run ONCE from the Apps Script editor to build the
 *    3 formatted tabs automatically: `Schedule`, `Plans`, and `Leads`.
 * 2. `doGet()` — Serves active rows from `Schedule` and `Plans` as live JSON
 *    to the website. Whenever Ganesh edits the Sheet from his phone, the
 *    website updates automatically!
 * 3. `doPost()` — Saves every interested person's contact form submission into
 *    the `Leads` tab AND immediately emails Ganesh with their details.
 *
 * Setup takes ~5 minutes — see SETUP_GUIDE.md for exact click-by-click steps.
 */

// ── SETTINGS ────────────────────────────────────────────────────────────────
const COACH_EMAIL = "coach.ganesh@example.com"; // <-- Replace with Ganesh's Gmail
const BRAND_NAME = "Coach Ganesh — Run & Box (Chennai)";
const TIMEZONE = "Asia/Kolkata";

const TAB_SCHEDULE = "Schedule";
const TAB_PLANS = "Plans";
const TAB_LEADS = "Leads";

// ── 1. ONE-CLICK SHEET SETUP (RUN ONCE) ─────────────────────────────────────
function setupGaneshSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // --- Schedule Tab ---
  let scheduleSheet = ss.getSheetByName(TAB_SCHEDULE);
  if (!scheduleSheet) {
    scheduleSheet = ss.insertSheet(TAB_SCHEDULE);
  }
  if (scheduleSheet.getLastRow() === 0) {
    const headers = [
      "Day",
      "Time",
      "Category",
      "Title",
      "Level",
      "Meetup Spot",
      "Map Query (Address or Lat,Lng)",
      "Google Maps Link (Optional)",
      "Notes",
      "Active",
    ];
    scheduleSheet.appendRow(headers);
    styleHeaderRow_(scheduleSheet, headers.length, "#111317");

    const sampleSchedule = [
      [
        "Tuesday",
        "05:45 AM",
        "Run Club",
        "Coastal Tempo & Strides (5K / 8K)",
        "All Paces",
        "Elliot's Beach — Karl Schmidt Memorial, Besant Nagar",
        "Karl Schmidt Memorial, Besant Nagar, Chennai, Tamil Nadu",
        "",
        "Meet 10 mins early for dynamic warm-up. Carry water.",
        "YES",
      ],
      [
        "Thursday",
        "05:45 AM",
        "Run Club",
        "Track & Speed Intervals",
        "Beginner to Fast",
        "Anna Nagar Tower Park — Main Gate, Chennai",
        "Anna Nagar Tower Park, Chennai, Tamil Nadu",
        "",
        "400m / 800m repeats + cooldown mobility session.",
        "YES",
      ],
      [
        "Saturday",
        "05:30 AM",
        "Run Club",
        "Sunrise Coastal Long Run (5K / 10K)",
        "All Paces • Community",
        "Marina Beach — Gandhi Statue Promenade, Chennai",
        "Gandhi Statue, Marina Beach, Chennai, Tamil Nadu",
        "",
        "Flagship weekend crew run. Coffee catch-up after cooldown.",
        "YES",
      ],
      [
        "Mon – Sat",
        "07:00 AM – 10:30 AM",
        "Boxing 1-on-1",
        "Morning Private Boxing & Pad Work",
        "1-on-1 • By Slot",
        "Adyar / Besant Nagar Training Studio, Chennai",
        "Besant Nagar, Chennai, Tamil Nadu",
        "",
        "60-min private sessions. Gloves & wraps provided for first session.",
        "YES",
      ],
      [
        "Mon – Fri",
        "05:30 PM – 08:30 PM",
        "Boxing 1-on-1",
        "Evening Technical Boxing & Conditioning",
        "1-on-1 • By Slot",
        "Alwarpet / Mylapore Training Studio, Chennai",
        "Alwarpet, Chennai, Tamil Nadu",
        "",
        "After-work slots. Footwork, combinations, defense & bag work.",
        "YES",
      ],
    ];
    scheduleSheet
      .getRange(2, 1, sampleSchedule.length, headers.length)
      .setValues(sampleSchedule);

    // Dropdown validations so Ganesh can tap values cleanly on his phone
    const categoryRule = SpreadsheetApp.newDataValidation()
      .requireValueInList(["Run Club", "Boxing 1-on-1", "Hybrid"], true)
      .build();
    scheduleSheet.getRange("C2:C100").setDataValidation(categoryRule);

    const activeRule = SpreadsheetApp.newDataValidation()
      .requireValueInList(["YES", "NO"], true)
      .build();
    scheduleSheet.getRange("J2:J100").setDataValidation(activeRule);
    scheduleSheet.setFrozenRows(1);
    scheduleSheet.autoResizeColumns(1, headers.length);
  }

  // --- Plans Tab ---
  let plansSheet = ss.getSheetByName(TAB_PLANS);
  if (!plansSheet) {
    plansSheet = ss.insertSheet(TAB_PLANS);
  }
  if (plansSheet.getLastRow() === 0) {
    const headers = [
      "Category",
      "Plan Name",
      "Price",
      "Cadence / Schedule Summary",
      "Badge",
      "Featured",
      "Description",
      "Features (separate with |)",
      "CTA Button Text",
      "Active",
    ];
    plansSheet.appendRow(headers);
    styleHeaderRow_(plansSheet, headers.length, "#111317");

    const samplePlans = [
      [
        "Run Club",
        "Chennai Morning Run Club",
        "Community",
        "3x / week • Dawn sessions",
        "All Paces Welcome",
        "NO",
        "Structured group roadwork along Chennai's coast and parks. Build aerobic capacity, cadence, and grit alongside people who show up before sunrise.",
        "5K, 8K & 10K pace groups with warm-up drills|Interval & tempo sessions to drop your times|Rotating Chennai meetups pinned on Google Maps|Beginner-friendly — no one runs alone",
        "Join the Run Club",
        "YES",
      ],
      [
        "Boxing 1-on-1",
        "Private Boxing Coaching",
        "1-on-1",
        "Flexible slots • Custom plan",
        "Most Popular",
        "YES",
        "Authentic boxing taught by an MMA coach — not cardio-boxercise. Real stance, head movement, footwork, pad work, and conditioning built around your goals.",
        "60-minute private pad work, technique & conditioning|Tailored for beginners, fat loss, or combat-sport prep|Hand wraps & gloves provided for your trial session|Direct feedback, drill homework & progress tracking",
        "Book 1-on-1 Trial",
        "YES",
      ],
      [
        "Hybrid",
        "Fighter Engine (Run + Box)",
        "Combo",
        "Run Club + 2x/wk 1-on-1",
        "Full System",
        "NO",
        "The complete combat-athlete conditioning block. Combine structured weekly roadwork with private boxing sessions to build endurance, sharpness, and real athleticism.",
        "Full access to all weekly Chennai Run Club sessions|Weekly 1-on-1 boxing pad work & technical coaching|Custom weekly running + recovery split|Direct WhatsApp check-ins with Coach Ganesh",
        "Apply for Hybrid",
        "YES",
      ],
    ];
    plansSheet
      .getRange(2, 1, samplePlans.length, headers.length)
      .setValues(samplePlans);

    const yesNoRule = SpreadsheetApp.newDataValidation()
      .requireValueInList(["YES", "NO"], true)
      .build();
    plansSheet.getRange("F2:F50").setDataValidation(yesNoRule);
    plansSheet.getRange("J2:J50").setDataValidation(yesNoRule);
    plansSheet.setFrozenRows(1);
    plansSheet.autoResizeColumns(1, headers.length);
  }

  // --- Leads Tab ---
  let leadsSheet = ss.getSheetByName(TAB_LEADS);
  if (!leadsSheet) {
    leadsSheet = ss.insertSheet(TAB_LEADS);
  }
  if (leadsSheet.getLastRow() === 0) {
    const headers = [
      "Timestamp (IST)",
      "Full Name",
      "Phone / WhatsApp",
      "Email",
      "Interested In",
      "Experience Level",
      "Preferred Area / Notes",
      "Status",
    ];
    leadsSheet.appendRow(headers);
    styleHeaderRow_(leadsSheet, headers.length, "#E8452C");

    const statusRule = SpreadsheetApp.newDataValidation()
      .requireValueInList(["New", "Contacted", "Trial Booked", "Active Member", "Archived"], true)
      .build();
    leadsSheet.getRange("H2:H500").setDataValidation(statusRule);
    leadsSheet.setFrozenRows(1);
    leadsSheet.autoResizeColumns(1, headers.length);
  }

  // Remove default empty "Sheet1" if unused
  const defaultSheet = ss.getSheetByName("Sheet1");
  if (defaultSheet && ss.getSheets().length > 1 && defaultSheet.getLastRow() === 0) {
    ss.deleteSheet(defaultSheet);
  }

  Logger.log("Setup complete! Schedule, Plans, and Leads tabs are ready.");
}

function styleHeaderRow_(sheet, numCols, bgHex) {
  const range = sheet.getRange(1, 1, 1, numCols);
  range
    .setBackground(bgHex)
    .setFontColor("#FFFFFF")
    .setFontWeight("bold")
    .setVerticalAlignment("middle");
  sheet.setRowHeight(1, 34);
}

// ── 2. LIVE READ API (WEBSITE FETCHES SCHEDULE & PLANS) ─────────────────────
function doGet() {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const schedule = readSchedule_(ss.getSheetByName(TAB_SCHEDULE));
    const plans = readPlans_(ss.getSheetByName(TAB_PLANS));

    return jsonResponse_({
      ok: true,
      updatedAt: new Date().toISOString(),
      schedule: schedule,
      plans: plans,
    });
  } catch (err) {
    return jsonResponse_({
      ok: false,
      error: String(err),
    });
  }
}

function readSchedule_(sheet) {
  if (!sheet || sheet.getLastRow() < 2) return [];
  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 10).getDisplayValues();
  const items = [];

  rows.forEach(function (row, idx) {
    const day = (row[0] || "").trim();
    const time = (row[1] || "").trim();
    const category = (row[2] || "").trim() || "Run Club";
    const title = (row[3] || "").trim();
    const level = (row[4] || "").trim();
    const meetupSpot = (row[5] || "").trim();
    const mapQuery = (row[6] || "").trim();
    const mapsLink = (row[7] || "").trim();
    const notes = (row[8] || "").trim();
    const active = (row[9] || "YES").trim().toUpperCase();

    if (!title || active === "NO" || active === "FALSE") return;

    items.push({
      id: "sheet-sched-" + (idx + 1),
      day: day,
      time: time,
      category: category,
      title: title,
      level: level,
      meetupSpot: meetupSpot,
      mapQuery: mapQuery || meetupSpot,
      mapsLink: mapsLink,
      notes: notes,
    });
  });

  return items;
}

function readPlans_(sheet) {
  if (!sheet || sheet.getLastRow() < 2) return [];
  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 10).getDisplayValues();
  const items = [];

  rows.forEach(function (row, idx) {
    const category = (row[0] || "").trim() || "Training";
    const name = (row[1] || "").trim();
    const price = (row[2] || "").trim();
    const cadence = (row[3] || "").trim();
    const badge = (row[4] || "").trim();
    const featured = (row[5] || "NO").trim().toUpperCase() === "YES";
    const description = (row[6] || "").trim();
    const featuresRaw = (row[7] || "").trim();
    const ctaText = (row[8] || "").trim() || "Register Interest";
    const active = (row[9] || "YES").trim().toUpperCase();

    if (!name || active === "NO" || active === "FALSE") return;

    const features = featuresRaw
      ? featuresRaw
          .split("|")
          .map(function (s) {
            return s.trim();
          })
          .filter(Boolean)
      : [];

    items.push({
      id: "sheet-plan-" + (idx + 1),
      category: category,
      name: name,
      price: price,
      cadence: cadence,
      badge: badge,
      featured: featured,
      description: description,
      features: features,
      ctaText: ctaText,
      interestValue: name,
    });
  });

  return items;
}

// ── 3. LEAD CAPTURE API (SAVES TO GOOGLE SHEET + EMAILS GANESH) ─────────────
function doPost(e) {
  try {
    let payload = {};
    if (e && e.postData && e.postData.contents) {
      payload = JSON.parse(e.postData.contents);
    } else if (e && e.parameter) {
      payload = e.parameter;
    }

    // Silent honeypot spam check
    if (payload.website && String(payload.website).trim() !== "") {
      return jsonResponse_({ ok: true, ignored: true });
    }

    const name = sanitize_(payload.name, 120);
    const phone = sanitize_(payload.phone, 40);
    const email = sanitize_(payload.email, 120);
    const interest = sanitize_(payload.interest, 80) || "Running Club";
    const experience = sanitize_(payload.experience, 60) || "Not specified";
    const notes = sanitize_(payload.notes, 600);

    if (!name || !phone) {
      return jsonResponse_({ ok: false, error: "Name and phone number are required." });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let leadsSheet = ss.getSheetByName(TAB_LEADS);
    if (!leadsSheet) {
      setupGaneshSheet();
      leadsSheet = ss.getSheetByName(TAB_LEADS);
    }

    const timestamp = Utilities.formatDate(new Date(), TIMEZONE, "dd MMM yyyy, hh:mm a");

    // Prefix phone with apostrophe so Google Sheets doesn't strip '+' or treat it as a formula
    const safePhone = "'" + phone;

    leadsSheet.appendRow([
      timestamp,
      name,
      safePhone,
      email || "—",
      interest,
      experience,
      notes || "—",
      "New",
    ]);

    // Send instant email alert to Ganesh
    sendCoachNotificationEmail_({
      timestamp: timestamp,
      name: name,
      phone: phone,
      email: email,
      interest: interest,
      experience: experience,
      notes: notes,
      sheetUrl: ss.getUrl(),
    });

    return jsonResponse_({
      ok: true,
      message: "Lead saved and notification sent.",
    });
  } catch (err) {
    return jsonResponse_({
      ok: false,
      error: String(err),
    });
  }
}

function sendCoachNotificationEmail_(lead) {
  if (!COACH_EMAIL || COACH_EMAIL === "coach.ganesh@example.com") {
    return;
  }

  const digitsOnly = lead.phone.replace(/[^\d]/g, "");
  const waNumber = digitsOnly.length === 10 ? "91" + digitsOnly : digitsOnly;
  const waLink = waNumber
    ? "https://wa.me/" +
      waNumber +
      "?text=" +
      encodeURIComponent(
        "Hey " + lead.name + ", Coach Ganesh here! Thanks for reaching out about " + lead.interest + "."
      )
    : "";

  const subject = "[New Lead] " + lead.name + " — " + lead.interest;
  const bodyLines = [
    "New interest received on " + BRAND_NAME + ":",
    "",
    "Name: " + lead.name,
    "Phone / WhatsApp: " + lead.phone,
    "Email: " + (lead.email || "Not provided"),
    "Interested In: " + lead.interest,
    "Experience Level: " + lead.experience,
    "Area / Notes: " + (lead.notes || "None"),
    "Submitted: " + lead.timestamp + " IST",
    "",
    waLink ? "Quick Reply on WhatsApp: " + waLink : "",
    "View Full Leads Sheet: " + lead.sheetUrl,
  ].filter(Boolean);

  MailApp.sendEmail({
    to: COACH_EMAIL,
    subject: subject,
    body: bodyLines.join("\n"),
    replyTo: lead.email || COACH_EMAIL,
  });
}

function sanitize_(val, maxLen) {
  if (val === undefined || val === null) return "";
  return String(val).trim().slice(0, maxLen);
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
