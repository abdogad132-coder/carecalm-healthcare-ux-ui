// CareCalm UI/UX Auto-Builder — Local Figma Plugin (dynamic-page safe)
// Import via Figma Desktop: Plugins -> Development -> Import plugin from manifest...
// Generates editable Design System styles + Patient Mobile App (390x844) + Clinic Dashboard & Landscape Landing (1440x900).

const COLORS = {
  primary:      { r: 0.051, g: 0.580, b: 0.533 }, // #0D9488
  primarySoft:  { r: 0.800, g: 0.984, b: 0.945 }, // #CCFBF1
  bg:           { r: 0.973, g: 0.980, b: 0.988 }, // #F8FAFC
  card:         { r: 1.000, g: 1.000, b: 1.000 }, // #FFFFFF
  border:       { r: 0.886, g: 0.910, b: 0.941 }, // #E2E8F0
  text:         { r: 0.059, g: 0.090, b: 0.165 }, // #0F172A
  muted:        { r: 0.278, g: 0.333, b: 0.412 }, // #475569
  success:      { r: 0.082, g: 0.502, b: 0.239 }, // #15803D
  successSoft:  { r: 0.863, g: 0.988, b: 0.906 }, // #DCFCE7
  warning:      { r: 0.851, g: 0.467, b: 0.024 }, // #D97706
  warningSoft:  { r: 0.996, g: 0.953, b: 0.780 }, // #FEF3C7
  error:        { r: 0.863, g: 0.149, b: 0.149 }, // #DC2626
  errorSoft:    { r: 0.996, g: 0.886, b: 0.886 }  // #FEE2E2
};

let FONT_REGULAR = { family: "Inter", style: "Regular" };
let FONT_MEDIUM  = { family: "Inter", style: "Medium" };
let FONT_BOLD    = { family: "Inter", style: "Bold" };

async function loadFontsSafe() {
  const candidates = [
    [
      { family: "Inter", style: "Regular" },
      { family: "Inter", style: "Medium" },
      { family: "Inter", style: "Bold" }
    ],
    [
      { family: "Roboto", style: "Regular" },
      { family: "Roboto", style: "Medium" },
      { family: "Roboto", style: "Bold" }
    ]
  ];
  for (const set of candidates) {
    try {
      await figma.loadFontAsync(set[0]);
      await figma.loadFontAsync(set[1]);
      await figma.loadFontAsync(set[2]);
      FONT_REGULAR = set[0];
      FONT_MEDIUM = set[1];
      FONT_BOLD = set[2];
      return;
    } catch (e) {
      // Try next fallback font family
    }
  }
  await figma.loadFontAsync(FONT_REGULAR);
  FONT_MEDIUM = FONT_REGULAR;
  FONT_BOLD = FONT_REGULAR;
}

function solid(color, opacity = 1) {
  return [{ type: "SOLID", color, opacity }];
}

function appendFill(parent, child) {
  parent.appendChild(child);
  child.layoutSizingHorizontal = "FILL";
  return child;
}

function makeText(content, size = 14, weight = "regular", color = COLORS.text, width = null) {
  const t = figma.createText();
  t.fontName = weight === "bold" ? FONT_BOLD : weight === "medium" ? FONT_MEDIUM : FONT_REGULAR;
  t.fontSize = size;
  t.fills = solid(color);
  t.characters = content;
  if (width) {
    t.textAutoResize = "HEIGHT";
    t.resize(width, Math.max(t.height, size + 6));
  }
  return t;
}

function makeAutoFrame(name, direction = "VERTICAL", gap = 12, pad = 16, bg = COLORS.card, radius = 16, border = COLORS.border) {
  const f = figma.createFrame();
  f.name = name;
  f.layoutMode = direction;
  f.itemSpacing = gap;
  f.paddingTop = pad;
  f.paddingBottom = pad;
  f.paddingLeft = pad;
  f.paddingRight = pad;
  f.primaryAxisSizingMode = "AUTO";
  f.counterAxisSizingMode = "AUTO";
  f.fills = bg ? solid(bg) : [];
  f.cornerRadius = radius;
  if (border) {
    f.strokes = solid(border);
    f.strokeWeight = 1;
  }
  return f;
}

function makePill(text, bg, textColor) {
  const p = makeAutoFrame("Badge", "HORIZONTAL", 4, 6, bg, 999, null);
  p.paddingLeft = 10;
  p.paddingRight = 10;
  p.appendChild(makeText(text, 12, "medium", textColor));
  return p;
}

function makeButton(label, primary = true, width = 342) {
  const b = makeAutoFrame(label, "HORIZONTAL", 8, 12, primary ? COLORS.primary : COLORS.card, 12, primary ? null : COLORS.border);
  b.primaryAxisAlignItems = "CENTER";
  b.counterAxisAlignItems = "CENTER";
  b.primaryAxisSizingMode = "FIXED";
  b.counterAxisSizingMode = "FIXED";
  b.resize(width, 44);
  b.appendChild(makeText(label, 14, "medium", primary ? COLORS.card : COLORS.text));
  return b;
}

function makePhoneFrame(name, x, y) {
  const phone = figma.createFrame();
  phone.name = name;
  phone.x = x;
  phone.y = y;
  phone.resize(390, 844);
  phone.fills = solid(COLORS.bg);
  phone.cornerRadius = 32;
  phone.strokes = solid(COLORS.border);
  phone.strokeWeight = 2;
  phone.layoutMode = "VERTICAL";
  phone.primaryAxisSizingMode = "FIXED";
  phone.counterAxisSizingMode = "FIXED";
  phone.paddingTop = 24;
  phone.paddingBottom = 24;
  phone.paddingLeft = 24;
  phone.paddingRight = 24;
  phone.itemSpacing = 14;

  // Status bar (append first, then FILL)
  const status = makeAutoFrame("Status Bar", "HORIZONTAL", 0, 0, null, 0, null);
  status.primaryAxisAlignItems = "SPACE_BETWEEN";
  status.appendChild(makeText("09:41", 12, "bold", COLORS.text));
  status.appendChild(makeText("CareCalm", 12, "medium", COLORS.muted));
  status.appendChild(makeText("5G • 94%", 12, "regular", COLORS.muted));
  appendFill(phone, status);
  return phone;
}

function makeDesktopFrame(name, x, y) {
  const frame = figma.createFrame();
  frame.name = name;
  frame.x = x;
  frame.y = y;
  frame.resize(1440, 900);
  frame.fills = solid(COLORS.bg);
  frame.strokes = solid(COLORS.border);
  frame.strokeWeight = 1;
  frame.layoutMode = "VERTICAL";
  frame.primaryAxisSizingMode = "FIXED";
  frame.counterAxisSizingMode = "FIXED";
  frame.paddingTop = 32;
  frame.paddingBottom = 32;
  frame.paddingLeft = 48;
  frame.paddingRight = 48;
  frame.itemSpacing = 24;
  return frame;
}

async function createPaintStyles() {
  const existingStyles = await figma.getLocalPaintStylesAsync();
  const existing = existingStyles.map(s => s.name);
  const defs = [
    ["CareCalm/Brand/Primary Teal", COLORS.primary],
    ["CareCalm/Brand/Primary Soft", COLORS.primarySoft],
    ["CareCalm/Surface/Background", COLORS.bg],
    ["CareCalm/Surface/Card White", COLORS.card],
    ["CareCalm/Surface/Border", COLORS.border],
    ["CareCalm/Text/Primary Slate", COLORS.text],
    ["CareCalm/Text/Muted Slate", COLORS.muted],
    ["CareCalm/Semantic/Verified Green", COLORS.success],
    ["CareCalm/Semantic/Caution Amber", COLORS.warning],
    ["CareCalm/Semantic/Emergency Red Only", COLORS.error]
  ];
  for (const [name, color] of defs) {
    if (!existing.includes(name)) {
      const st = figma.createPaintStyle();
      st.name = name;
      st.paints = solid(color);
    }
  }
}

function buildDesignSystemPage() {
  const page = figma.createPage();
  page.name = "01 — CareCalm Design System";

  const board = makeAutoFrame("Design System Board", "VERTICAL", 32, 48, COLORS.bg, 24, COLORS.border);
  board.x = 0;
  board.y = 0;
  board.appendChild(makeText("CareCalm — Healthcare Design System", 32, "bold", COLORS.text));
  board.appendChild(makeText("Built for clinical trust, calm readability (WCAG AA), and low patient anxiety.", 16, "regular", COLORS.muted));

  // Color swatches row
  const swatchRow = makeAutoFrame("Color Palette", "HORIZONTAL", 16, 0, null, 0, null);
  const swatches = [
    ["Primary Teal", "#0D9488", COLORS.primary],
    ["Primary Soft", "#CCFBF1", COLORS.primarySoft],
    ["Verified Green", "#15803D", COLORS.success],
    ["Caution Amber", "#D97706", COLORS.warning],
    ["Emergency Red", "#DC2626", COLORS.error],
    ["Slate Ink", "#0F172A", COLORS.text]
  ];
  for (const [label, hex, col] of swatches) {
    const c = makeAutoFrame(label, "VERTICAL", 8, 12, COLORS.card, 12, COLORS.border);
    const rect = figma.createRectangle();
    rect.resize(130, 64);
    rect.cornerRadius = 8;
    rect.fills = solid(col);
    c.appendChild(rect);
    c.appendChild(makeText(label, 13, "bold", COLORS.text));
    c.appendChild(makeText(hex, 12, "regular", COLORS.muted));
    swatchRow.appendChild(c);
  }
  board.appendChild(swatchRow);

  // Core Component Preview: Verified Doctor Card
  board.appendChild(makeText("Core Reusable Component — Verified Doctor Card", 18, "bold", COLORS.text));

  const docCard = makeAutoFrame("Component / Doctor Card", "VERTICAL", 10, 16, COLORS.card, 16, COLORS.border);
  docCard.appendChild(makeText("Dr. Nadia El-Sayed", 16, "bold", COLORS.text));
  docCard.appendChild(makeText("ENT Specialist • Maadi Care Medical Center", 13, "regular", COLORS.muted));
  const badgeRow = makeAutoFrame("Trust Badges", "HORIZONTAL", 8, 0, null, 0, null);
  badgeRow.appendChild(makePill("✓ Syndicate Verified", COLORS.successSoft, COLORS.success));
  badgeRow.appendChild(makePill("~10 min avg wait", COLORS.primarySoft, COLORS.primary));
  badgeRow.appendChild(makePill("★ 4.9 (318)", COLORS.bg, COLORS.text));
  docCard.appendChild(badgeRow);
  docCard.appendChild(makeButton("Book Earliest Slot — Today 4:30 PM", true, 342));
  board.appendChild(docCard);

  page.appendChild(board);
  return page;
}

function buildMobileAppPage() {
  const page = figma.createPage();
  page.name = "02 — Patient Mobile App (390×844)";
  const gapX = 440;
  const gapY = 920;

  // Row 1: Core Flow (Screens 1 - 5)
  // Screen 1: Splash & Onboarding
  const s1 = makePhoneFrame("01 — Onboarding / Trust", 0, 0);
  s1.appendChild(makePill("Step 1 of 3", COLORS.primarySoft, COLORS.primary));
  const heroBox = makeAutoFrame("Illustration Placeholder", "VERTICAL", 8, 24, COLORS.primarySoft, 20, null);
  heroBox.appendChild(makeText("Calm, Verified Healthcare", 20, "bold", COLORS.primary, 294));
  heroBox.appendChild(makeText("Syndicate-verified doctors, audited wait times, and gentle symptom guidance.", 14, "regular", COLORS.text, 294));
  appendFill(s1, heroBox);
  s1.appendChild(makeText("Know which specialist to visit—without searching scary diagnoses online.", 14, "regular", COLORS.muted, 342));
  s1.appendChild(makeButton("Get Started", true));
  s1.appendChild(makeButton("Skip to Home", false));
  page.appendChild(s1);

  // Screen 2: Login / OTP Auth
  const s2 = makePhoneFrame("02 — Login & OTP Verification", gapX * 1, 0);
  s2.appendChild(makeText("Welcome to CareCalm", 22, "bold", COLORS.text));
  s2.appendChild(makeText("Fast mobile login to receive live clinic queue updates.", 13, "regular", COLORS.muted, 342));
  const phoneField = makeAutoFrame("Phone Field", "HORIZONTAL", 8, 14, COLORS.card, 12, COLORS.border);
  phoneField.appendChild(makeText("+20  100 245 8890", 14, "medium", COLORS.text));
  appendFill(s2, phoneField);
  const otpRow = makeAutoFrame("OTP Boxes", "HORIZONTAL", 12, 0, null, 0, null);
  for (const d of ["4", "8", "2", "9"]) {
    const box = makeAutoFrame("Digit", "HORIZONTAL", 0, 14, COLORS.card, 12, COLORS.primary);
    box.primaryAxisAlignItems = "CENTER";
    box.counterAxisAlignItems = "CENTER";
    box.primaryAxisSizingMode = "FIXED";
    box.counterAxisSizingMode = "FIXED";
    box.resize(74, 52);
    box.appendChild(makeText(d, 20, "bold", COLORS.text));
    otpRow.appendChild(box);
  }
  s2.appendChild(otpRow);
  s2.appendChild(makeButton("Verify & Continue", true));
  s2.appendChild(makeText("Your medical notes stay private until you choose to share them.", 12, "regular", COLORS.muted, 342));
  page.appendChild(s2);

  // Screen 3: Home (Search + Symptom CTA + Live Queue)
  const s3 = makePhoneFrame("03 — Home (Dual Path Discovery)", gapX * 2, 0);
  s3.appendChild(makeText("Good morning, Salma", 20, "bold", COLORS.text));
  const search = makeAutoFrame("Search Input", "HORIZONTAL", 8, 12, COLORS.card, 12, COLORS.border);
  search.appendChild(makeText("Search doctor, specialty, or clinic...", 13, "regular", COLORS.muted));
  appendFill(s3, search);

  const triageCta = makeAutoFrame("Symptom Checker CTA", "VERTICAL", 8, 16, COLORS.primarySoft, 16, COLORS.primary);
  triageCta.appendChild(makeText("Not sure which doctor to see?", 12, "bold", COLORS.primary));
  triageCta.appendChild(makeText("Check symptoms calmly & match the right specialist (~1 min)", 15, "bold", COLORS.text, 310));
  triageCta.appendChild(makeButton("Start Calm Symptom Check →", true, 310));
  appendFill(s3, triageCta);

  const liveMini = makeAutoFrame("Active Visit Live Queue", "VERTICAL", 6, 14, COLORS.card, 16, COLORS.border);
  liveMini.appendChild(makePill("● Live Clinic Sync — 2 Ahead", COLORS.successSoft, COLORS.success));
  liveMini.appendChild(makeText("Dr. Nadia El-Sayed • Today, 4:30 PM", 14, "bold", COLORS.text));
  liveMini.appendChild(makeText("Estimated wait ~16 mins • On schedule", 12, "regular", COLORS.muted));
  appendFill(s3, liveMini);
  page.appendChild(s3);

  // Screen 4: Doctor Listing + Filters
  const s4 = makePhoneFrame("04 — Doctor Listing & Filters", gapX * 3, 0);
  s4.appendChild(makeText("Find a Verified Doctor", 20, "bold", COLORS.text));
  const filters = makeAutoFrame("Filter Chips", "HORIZONTAL", 8, 0, null, 0, null);
  filters.appendChild(makePill("ENT Specialist", COLORS.primary, COLORS.card));
  filters.appendChild(makePill("Wait ≤ 12m", COLORS.successSoft, COLORS.success));
  s4.appendChild(filters);
  for (const [docName, sub, wait] of [
    ["Dr. Nadia El-Sayed", "ENT • Maadi Care • ★ 4.9", "~10m wait • Today 4:30 PM"],
    ["Dr. Tarek Mansour", "Internal Med • Zamalek • ★ 4.8", "~12m wait • Today 5:00 PM"],
    ["Dr. Omar Abdelrahman", "Pediatrics • Heliopolis • ★ 4.9", "~8m wait • Today 4:00 PM"]
  ]) {
    const dc = makeAutoFrame(docName, "VERTICAL", 6, 14, COLORS.card, 16, COLORS.border);
    dc.appendChild(makeText(docName, 15, "bold", COLORS.text));
    dc.appendChild(makeText(sub, 12, "regular", COLORS.muted));
    dc.appendChild(makePill("✓ Verified • " + wait, COLORS.successSoft, COLORS.success));
    appendFill(s4, dc);
  }
  page.appendChild(s4);

  // Screen 5: Doctor Profile & Verified Trust
  const s5 = makePhoneFrame("05 — Doctor Profile", gapX * 4, 0);
  s5.appendChild(makePill("✓ Syndicate Verified • MD ENT", COLORS.successSoft, COLORS.success));
  s5.appendChild(makeText("Dr. Nadia El-Sayed", 22, "bold", COLORS.text));
  s5.appendChild(makeText("ENT Specialist • 14 yrs exp • Maadi Care", 13, "regular", COLORS.muted));
  const stats = makeAutoFrame("Key Metrics", "HORIZONTAL", 10, 12, COLORS.card, 14, COLORS.border);
  stats.primaryAxisAlignItems = "SPACE_BETWEEN";
  stats.appendChild(makeText("★ 4.9 (318)", 13, "bold", COLORS.text));
  stats.appendChild(makeText("~10m wait", 13, "bold", COLORS.success));
  stats.appendChild(makeText("450 EGP", 13, "bold", COLORS.text));
  appendFill(s5, stats);
  s5.appendChild(makeText("Specializes in sinus care, recurring headaches, and calm patient-first visits.", 13, "regular", COLORS.muted, 342));
  const rev = makeAutoFrame("Verified Review", "VERTICAL", 4, 12, COLORS.card, 12, COLORS.border);
  rev.appendChild(makeText("Mona K. • Verified Visit ★ 5.0", 12, "bold", COLORS.text));
  rev.appendChild(makeText("\"Saw me right on schedule and already read my symptom notes.\"", 12, "regular", COLORS.muted, 318));
  appendFill(s5, rev);
  s5.appendChild(makeButton("Select Time Slot (Today 4:30 PM)", true));
  s5.appendChild(makeButton("Ask Clinic Care Desk", false));
  page.appendChild(s5);

  // Row 2: Symptom Triage, Booking, Confirmation, Live Queue & Profile (Screens 6 - 10)
  // Screen 6: Calm Symptom Checker
  const s6 = makePhoneFrame("06 — Symptom Checker (4 Steps)", 0, gapY);
  s6.appendChild(makePill("Step 1 of 4 • Calm Triage", COLORS.primarySoft, COLORS.primary));
  const disclaimer = makeAutoFrame("Medical Disclaimer", "VERTICAL", 4, 12, COLORS.card, 12, COLORS.border);
  disclaimer.appendChild(makeText("Guidance only — not a medical diagnosis. For urgent emergencies call 123.", 12, "regular", COLORS.muted, 318));
  appendFill(s6, disclaimer);
  s6.appendChild(makeText("Where are you noticing discomfort?", 18, "bold", COLORS.text, 342));
  for (const area of ["Head & Sinus (Selected)", "Chest & Breathing", "Stomach & Digestion", "Child Fever / Cold"]) {
    s6.appendChild(makeButton(area, area.includes("Selected")));
  }
  page.appendChild(s6);

  // Screen 7: Suggested Specialists Handoff
  const s7 = makePhoneFrame("07 — Suggested Specialists", gapX * 1, gapY);
  s7.appendChild(makeText("Recommended Guidance", 20, "bold", COLORS.text));
  const res = makeAutoFrame("Triage Result", "VERTICAL", 6, 16, COLORS.successSoft, 16, COLORS.success);
  res.appendChild(makeText("Routine Clinic Visit Recommended", 12, "bold", COLORS.success));
  res.appendChild(makeText("Best Match: ENT Specialist", 16, "bold", COLORS.text));
  res.appendChild(makeText("For Head & Sinus lasting 2–4 days, an ENT specialist can evaluate calmly.", 12, "regular", COLORS.muted, 310));
  appendFill(s7, res);
  const matchCard = makeAutoFrame("Matched Doctor", "VERTICAL", 8, 14, COLORS.card, 16, COLORS.border);
  matchCard.appendChild(makeText("Dr. Nadia El-Sayed • ★ 4.9", 15, "bold", COLORS.text));
  matchCard.appendChild(makeText("Maadi Care • ~10m wait • Today 4:30 PM", 12, "regular", COLORS.muted));
  matchCard.appendChild(makeButton("Attach Brief & Book Now", true, 314));
  appendFill(s7, matchCard);
  page.appendChild(s7);

  // Screen 8: Booking & Schedule + Pre-Visit Brief
  const s8 = makePhoneFrame("08 — Booking & Schedule", gapX * 2, gapY);
  s8.appendChild(makeText("Book Appointment", 20, "bold", COLORS.text));
  s8.appendChild(makeText("Who is this visit for?", 13, "bold", COLORS.text));
  const whoRow = makeAutoFrame("Family Switcher", "HORIZONTAL", 8, 0, null, 0, null);
  whoRow.appendChild(makePill("Self (Salma)", COLORS.primarySoft, COLORS.primary));
  whoRow.appendChild(makePill("Mother (Hoda)", COLORS.card, COLORS.muted));
  s8.appendChild(whoRow);
  s8.appendChild(makeText("Available Slots — Today", 13, "bold", COLORS.text));
  s8.appendChild(makeButton("Today, 4:30 PM (Selected)", true));
  s8.appendChild(makeButton("Today, 5:15 PM", false));
  const briefBox = makeAutoFrame("Pre-Visit Brief Consent", "VERTICAL", 4, 12, COLORS.primarySoft, 12, COLORS.primary);
  briefBox.appendChild(makeText("✓ Share 1-Min Pre-Visit Brief with Doctor", 13, "bold", COLORS.primary));
  briefBox.appendChild(makeText("Head & Sinus (2-4 days) + Allergies synced privately.", 12, "regular", COLORS.text, 318));
  appendFill(s8, briefBox);
  s8.appendChild(makeButton("Confirm Booking • 450 EGP", true));
  page.appendChild(s8);

  // Screen 9: Confirmation & Live Queue Tracking
  const s9 = makePhoneFrame("09 — Live Queue Tracking", gapX * 3, gapY);
  s9.appendChild(makeText("Appointment Status", 20, "bold", COLORS.text));
  const queueCard = makeAutoFrame("Live Queue Status", "VERTICAL", 8, 16, COLORS.primarySoft, 16, COLORS.primary);
  queueCard.appendChild(makePill("● Live Clinic Sync Active", COLORS.card, COLORS.primary));
  queueCard.appendChild(makeText("2 Patients Ahead", 24, "bold", COLORS.text));
  queueCard.appendChild(makeText("Estimated wait ~16 mins • Leave home in 10 mins", 13, "regular", COLORS.muted, 310));
  appendFill(s9, queueCard);
  const stepsBox = makeAutoFrame("Progress Checklist", "VERTICAL", 10, 16, COLORS.card, 16, COLORS.border);
  stepsBox.appendChild(makeText("✓ Booking Confirmed (#CC-4921)", 13, "medium", COLORS.success));
  stepsBox.appendChild(makeText("✓ Pre-Visit Brief Reviewed by Dr. Nadia", 13, "medium", COLORS.success));
  stepsBox.appendChild(makeText("● Room 3 Preparing Your Turn", 13, "bold", COLORS.primary));
  appendFill(s9, stepsBox);
  s9.appendChild(makeButton("Message Clinic Desk", false));
  page.appendChild(s9);

  // Screen 10: Profile, Family & Medical History
  const s10 = makePhoneFrame("10 — Profile & Family Hub", gapX * 4, gapY);
  s10.appendChild(makeText("Salma Hassan", 22, "bold", COLORS.text));
  s10.appendChild(makeText("+20 100 245 8890 • Cairo", 13, "regular", COLORS.muted));
  const famCard = makeAutoFrame("Family Profiles", "VERTICAL", 6, 14, COLORS.primarySoft, 14, COLORS.primary);
  famCard.appendChild(makeText("Family Profiles Managed", 12, "bold", COLORS.primary));
  famCard.appendChild(makeText("• Salma (Self, Age 29)   • Hoda (Mother, Age 62)", 12, "medium", COLORS.text));
  appendFill(s10, famCard);
  for (const item of [
    "Medical History & Allergies (Penicillin)",
    "Bookings History (3 Past Visits)",
    "Live Queue Reminders & Alerts",
    "Help & Emergency Hotline (123)"
  ]) {
    const row = makeAutoFrame(item, "HORIZONTAL", 8, 14, COLORS.card, 12, COLORS.border);
    row.primaryAxisAlignItems = "SPACE_BETWEEN";
    row.appendChild(makeText(item, 13, "medium", COLORS.text));
    row.appendChild(makeText("→", 13, "bold", COLORS.muted));
    appendFill(s10, row);
  }
  page.appendChild(s10);

  return page;
}

function buildDesktopEcosystemPage() {
  const page = figma.createPage();
  page.name = "03 — Clinic Dashboard & Landscape Landing (1440×900)";

  // Frame 1: Doctor / Clinic Dashboard
  const dash = makeDesktopFrame("Clinic Dashboard — Landscape (1440×900)", 0, 0);
  const dHead = makeAutoFrame("Dashboard Header", "HORIZONTAL", 16, 0, null, 0, null);
  dHead.primaryAxisAlignItems = "SPACE_BETWEEN";
  const dTitleCol = makeAutoFrame("Title", "VERTICAL", 4, 0, null, 0, null);
  dTitleCol.appendChild(makeText("CLINIC OPERATIONS • MAADI CARE", 12, "bold", COLORS.primary));
  dTitleCol.appendChild(makeText("Dr. Nadia El-Sayed — Live Queue & Pre-Visit Briefs", 24, "bold", COLORS.text));
  dHead.appendChild(dTitleCol);
  dHead.appendChild(makeButton("Complete Current & Call Next →", true, 260));
  appendFill(dash, dHead);

  // KPI Strip
  const kpiRow = makeAutoFrame("KPI Row", "HORIZONTAL", 16, 0, null, 0, null);
  appendFill(dash, kpiRow);
  const kpis = [
    ["Remaining Queue", "3 Patients", "On schedule"],
    ["Live Avg. Wait", "8 mins", "4m faster than target"],
    ["Pre-Visit Briefs Ready", "4 / 4", "Saves ~5m per visit"],
    ["Punctuality Score", "96%", "Verified Badge Active"]
  ];
  for (const [k, v, sub] of kpis) {
    const kc = makeAutoFrame(k, "VERTICAL", 6, 18, COLORS.card, 14, COLORS.border);
    kc.appendChild(makeText(k, 12, "medium", COLORS.muted));
    kc.appendChild(makeText(v, 24, "bold", COLORS.text));
    kc.appendChild(makeText(sub, 12, "medium", COLORS.success));
    appendFill(kpiRow, kc);
  }

  // Main Split: Queue + Brief Inspector
  const split = makeAutoFrame("Main Workspace", "HORIZONTAL", 24, 0, null, 0, null);
  appendFill(dash, split);

  const qCard = makeAutoFrame("Today's Queue", "VERTICAL", 12, 24, COLORS.card, 16, COLORS.border);
  qCard.appendChild(makeText("Today's Appointment Queue", 18, "bold", COLORS.text));
  appendFill(split, qCard);
  for (const row of [
    "4:00 PM — Ahmed Kamal (In-Clinic) • In Room • ✓ Brief Reviewed",
    "4:15 PM — Nourhan Adel (In-Clinic) • Waiting • ✓ Brief Reviewed",
    "4:30 PM — Salma Hassan (In-Clinic) • Confirmed • Review Brief →",
    "5:15 PM — Hoda Mahmoud (Video Consult) • Confirmed • Family Caregiver"
  ]) {
    const r = makeAutoFrame("Queue Row", "HORIZONTAL", 8, 12, COLORS.bg, 10, COLORS.border);
    r.appendChild(makeText(row, 13, "medium", COLORS.text));
    appendFill(qCard, r);
  }

  const brief = makeAutoFrame("Pre-Visit Brief Inspector", "VERTICAL", 12, 24, COLORS.card, 16, COLORS.primary);
  brief.counterAxisSizingMode = "FIXED";
  brief.resize(480, 380);
  brief.appendChild(makePill("Synced from CareCalm Mobile App", COLORS.primarySoft, COLORS.primary));
  brief.appendChild(makeText("Salma Hassan (Age 29) — 4:30 PM", 18, "bold", COLORS.text));
  brief.appendChild(makeText("Primary Area: Head & Sinus • Duration: 2–4 days • Impact: Moderate", 13, "regular", COLORS.muted, 430));
  brief.appendChild(makePill("Allergies: Penicillin (mild rash), Seasonal pollen", COLORS.warningSoft, COLORS.warning));
  brief.appendChild(makeText("Notes: Using saline spray; no red-flag symptoms reported.", 13, "regular", COLORS.text, 430));
  brief.appendChild(makeButton("Mark Brief Reviewed & Notify Patient", true, 430));
  split.appendChild(brief);

  page.appendChild(dash);

  // Frame 2: Landscape Landing Page
  const land = makeDesktopFrame("Product Landing Page — Landscape (1440×900)", 1520, 0);
  const nav = makeAutoFrame("Top Nav", "HORIZONTAL", 24, 0, null, 0, null);
  nav.primaryAxisAlignItems = "SPACE_BETWEEN";
  nav.appendChild(makeText("CareCalm", 20, "bold", COLORS.primary));
  nav.appendChild(makeText("For Patients   •   Symptom Guide   •   For Clinics   •   Trust & Safety", 14, "medium", COLORS.muted));
  nav.appendChild(makeButton("Download App / Clinic Demo", true, 230));
  appendFill(land, nav);

  const hero = makeAutoFrame("Hero Split", "HORIZONTAL", 48, 32, COLORS.card, 24, COLORS.border);
  appendFill(land, hero);

  const heroLeft = makeAutoFrame("Hero Copy", "VERTICAL", 18, 0, null, 0, null);
  heroLeft.appendChild(makePill("UX/UI Healthcare Ecosystem • Mobile + Clinic Sync", COLORS.primarySoft, COLORS.primary));
  heroLeft.appendChild(makeText("Healthcare booking designed for calm, not guesswork.", 44, "bold", COLORS.text, 620));
  heroLeft.appendChild(makeText("Bridge uncertain symptoms to syndicate-verified, punctual specialists—while clinics see 30-second Pre-Visit Briefs and sync live queues.", 16, "regular", COLORS.muted, 580));
  const ctaRow = makeAutoFrame("CTAs", "HORIZONTAL", 12, 0, null, 0, null);
  ctaRow.appendChild(makeButton("Explore Patient Prototype", true, 230));
  ctaRow.appendChild(makeButton("Try Clinic Dashboard", false, 210));
  heroLeft.appendChild(ctaRow);
  appendFill(hero, heroLeft);

  const heroRight = makeAutoFrame("USP Preview Card", "VERTICAL", 14, 24, COLORS.bg, 20, COLORS.border);
  heroRight.counterAxisSizingMode = "FIXED";
  heroRight.resize(500, 380);
  heroRight.appendChild(makeText("Closed-Loop Care Experience", 16, "bold", COLORS.text));
  heroRight.appendChild(makePill("1. Calm 4-Step Symptom-to-Specialty Triage", COLORS.primarySoft, COLORS.primary));
  heroRight.appendChild(makePill("2. Audited Wait Times & Verified Credentials", COLORS.successSoft, COLORS.success));
  heroRight.appendChild(makePill("3. Real-Time Clinic Queue & Pre-Visit Brief Sync", COLORS.card, COLORS.text));
  heroRight.appendChild(makeText("< 60s booking • ~10 min audited wait • 100% verified clinics", 13, "medium", COLORS.muted, 440));
  hero.appendChild(heroRight);

  page.appendChild(land);
  return page;
}

async function main() {
  await loadFontsSafe();
  await createPaintStyles();
  buildDesignSystemPage();
  const mobilePage = buildMobileAppPage();
  buildDesktopEcosystemPage();
  await figma.setCurrentPageAsync(mobilePage);
  figma.viewport.scrollAndZoomIntoView(mobilePage.children);
  figma.notify("CareCalm Design System, 10 Mobile Screens, Clinic Dashboard & Landing Page created!");
  figma.closePlugin();
}

main().catch(err => {
  figma.notify("Error: " + String(err));
  figma.closePlugin();
});
