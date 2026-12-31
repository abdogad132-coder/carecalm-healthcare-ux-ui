// CareCalm UI/UX Auto-Builder v2.0 — Complete Figma Plugin (dynamic-page safe)
// Generates 5 complete, editable Figma pages:
//   00 — User Flow & Information Architecture (Editable Vector Diagrams)
//   01 — CareCalm Design System (Color Styles, Swatches, Type Scale, Components)
//   02 — Lo-Fi Wireframes (6 Core Structural Wireframes + UX Rationale Notes)
//   03 — Patient Mobile App Hi-Fi (ALL 18 Section 6 Screens + Clickable Prototype Connections!)
//   04 — Clinic Dashboard & Landscape Landing (Full 1440x900 Desktop Ecosystem + Prototype Link)

const COLORS = {
  primary:      { r: 0.051, g: 0.580, b: 0.533 }, // #0D9488
  primaryDark:  { r: 0.059, g: 0.463, b: 0.431 }, // #0F766E
  primarySoft:  { r: 0.800, g: 0.984, b: 0.945 }, // #CCFBF1
  bg:           { r: 0.973, g: 0.980, b: 0.988 }, // #F8FAFC
  card:         { r: 1.000, g: 1.000, b: 1.000 }, // #FFFFFF
  border:       { r: 0.886, g: 0.910, b: 0.941 }, // #E2E8F0
  borderStrong: { r: 0.580, g: 0.639, b: 0.722 }, // #94A3B8
  text:         { r: 0.059, g: 0.090, b: 0.165 }, // #0F172A
  muted:        { r: 0.278, g: 0.333, b: 0.412 }, // #475569
  success:      { r: 0.082, g: 0.502, b: 0.239 }, // #15803D
  successSoft:  { r: 0.863, g: 0.988, b: 0.906 }, // #DCFCE7
  warning:      { r: 0.851, g: 0.467, b: 0.024 }, // #D97706
  warningSoft:  { r: 0.996, g: 0.953, b: 0.780 }, // #FEF3C7
  error:        { r: 0.863, g: 0.149, b: 0.149 }, // #DC2626
  errorSoft:    { r: 0.996, g: 0.886, b: 0.886 }, // #FEE2E2
  wireBg:       { r: 0.945, g: 0.953, b: 0.965 }, // #F1F5F9
  wireFill:     { r: 0.847, g: 0.867, b: 0.898 }, // #D8DDE5
  noteBg:       { r: 0.996, g: 0.976, b: 0.875 }  // #FEF9DF
};

let FONT_REGULAR = { family: "Inter", style: "Regular" };
let FONT_MEDIUM  = { family: "Inter", style: "Medium" };
let FONT_BOLD    = { family: "Inter", style: "Bold" };

const prototypeLinks = [];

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
      // Try next font family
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

// CRITICAL FIX: resize FIRST, then set textAutoResize = "HEIGHT" so multi-line text never overlaps!
function makeText(content, size = 14, weight = "regular", color = COLORS.text, width = null) {
  const t = figma.createText();
  t.fontName = weight === "bold" ? FONT_BOLD : weight === "medium" ? FONT_MEDIUM : FONT_REGULAR;
  t.fontSize = size;
  t.lineHeight = { value: Math.round(size * 1.4), unit: "PIXELS" };
  t.fills = solid(color);
  t.characters = content;
  if (width) {
    t.resize(width, Math.max(t.height, size + 8));
    t.textAutoResize = "HEIGHT";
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

function makeButton(label, primary = true, width = 342, styleOverride = null) {
  const bg = styleOverride === "danger" ? COLORS.error : styleOverride === "wire" ? COLORS.wireFill : (primary ? COLORS.primary : COLORS.card);
  const txtCol = styleOverride === "danger" ? COLORS.card : styleOverride === "wire" ? COLORS.text : (primary ? COLORS.card : COLORS.text);
  const border = styleOverride === "wire" ? COLORS.borderStrong : (primary || styleOverride === "danger" ? null : COLORS.border);
  const b = makeAutoFrame(label, "HORIZONTAL", 8, 12, bg, 12, border);
  b.primaryAxisAlignItems = "CENTER";
  b.counterAxisAlignItems = "CENTER";
  b.primaryAxisSizingMode = "FIXED";
  b.counterAxisSizingMode = "FIXED";
  b.resize(width, 44);
  b.appendChild(makeText(label, 14, "medium", txtCol));
  return b;
}

function queueLink(sourceNode, targetFrame) {
  if (sourceNode && targetFrame) {
    prototypeLinks.push({ sourceNode, targetFrame });
  }
}

async function applyPrototypeLinks() {
  let count = 0;
  for (const { sourceNode, targetFrame } of prototypeLinks) {
    try {
      await sourceNode.setReactionsAsync([
        {
          trigger: { type: "ON_CLICK" },
          actions: [
            {
              type: "NODE",
              destinationId: targetFrame.id,
              navigation: "NAVIGATE",
              transition: {
                type: "DISSOLVE",
                easing: { type: "EASE_OUT" },
                duration: 0.22
              },
              preserveScrollPosition: false
            }
          ]
        }
      ]);
      count++;
    } catch (e) {
      // Skip if host restricts a specific reaction type
    }
  }
  return count;
}

function makePhoneFrame(name, x, y, wireframe = false) {
  const phone = figma.createFrame();
  phone.name = name;
  phone.x = x;
  phone.y = y;
  phone.resize(390, 844);
  phone.fills = solid(wireframe ? COLORS.card : COLORS.bg);
  phone.cornerRadius = 32;
  phone.strokes = solid(wireframe ? COLORS.borderStrong : COLORS.border);
  phone.strokeWeight = 2;
  phone.layoutMode = "VERTICAL";
  phone.primaryAxisSizingMode = "FIXED";
  phone.counterAxisSizingMode = "FIXED";
  phone.paddingTop = 20;
  phone.paddingBottom = 20;
  phone.paddingLeft = 24;
  phone.paddingRight = 24;
  phone.itemSpacing = 12;

  const status = makeAutoFrame("Status Bar", "HORIZONTAL", 0, 0, null, 0, null);
  status.primaryAxisAlignItems = "SPACE_BETWEEN";
  status.appendChild(makeText("09:41", 12, "bold", COLORS.text));
  status.appendChild(makeText(wireframe ? "LO-FI WIREFRAME" : "CareCalm", 12, "medium", COLORS.muted));
  status.appendChild(makeText("5G • 94%", 12, "regular", COLORS.muted));
  appendFill(phone, status);
  return phone;
}

function addBottomTabBar(phone, activeTab, targets) {
  // Spacer pushes tab bar cleanly toward the bottom
  const spacer = figma.createFrame();
  spacer.name = "Flexible Spacer";
  spacer.fills = [];
  spacer.resize(10, 10);
  phone.appendChild(spacer);
  spacer.layoutGrow = 1;

  const bar = makeAutoFrame("Bottom Tab Bar", "HORIZONTAL", 6, 8, COLORS.card, 16, COLORS.border);
  bar.primaryAxisAlignItems = "SPACE_BETWEEN";
  appendFill(phone, bar);

  const items = [
    ["Home", "home"],
    ["Symptoms", "symptom"],
    ["Visits", "tracking"],
    ["Profile", "profile"]
  ];
  for (const [label, key] of items) {
    const isActive = activeTab === key;
    const tab = makeAutoFrame("Tab / " + label, "HORIZONTAL", 0, 8, isActive ? COLORS.primarySoft : null, 10, null);
    tab.primaryAxisAlignItems = "CENTER";
    tab.appendChild(makeText(label, 12, isActive ? "bold" : "medium", isActive ? COLORS.primary : COLORS.muted));
    appendFill(bar, tab);
    if (targets && targets[key]) {
      queueLink(tab, targets[key]);
    }
  }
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
  frame.paddingTop = 28;
  frame.paddingBottom = 28;
  frame.paddingLeft = 44;
  frame.paddingRight = 44;
  frame.itemSpacing = 20;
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

// =========================================================================
// PAGE 0: USER FLOW & INFORMATION ARCHITECTURE (EDITABLE VECTOR DIAGRAMS)
// =========================================================================
function buildUserFlowAndIAPage() {
  const page = figma.createPage();
  page.name = "00 — User Flow & Information Architecture";

  const board = makeAutoFrame("UX Architecture Board", "VERTICAL", 36, 48, COLORS.bg, 24, COLORS.border);
  board.x = 0;
  board.y = 0;
  board.appendChild(makeText("CareCalm — End-to-End User Flow & Information Architecture", 28, "bold", COLORS.text));
  board.appendChild(makeText("Editable Figma diagram covering Patient Core Flow, Calm Symptom Triage Branch, ER Safety Escalation, and Clinic Dashboard Sync.", 14, "regular", COLORS.muted, 960));

  // Section 1: Core Flow Horizontal Chain
  const flowSec = makeAutoFrame("1. Core Patient & Clinic User Flow", "VERTICAL", 18, 28, COLORS.card, 20, COLORS.border);
  appendFill(board, flowSec);
  flowSec.appendChild(makeText("A. Primary Booking Flow (Happy Path — Under 60 Seconds)", 16, "bold", COLORS.text));

  const row1 = makeAutoFrame("Happy Path Row", "HORIZONTAL", 12, 0, null, 0, null);
  row1.counterAxisAlignItems = "CENTER";
  const happySteps = [
    ["1. Splash & Auth", "Phone + OTP", COLORS.bg, COLORS.border],
    ["2. Home Hub", "Search or Triage", COLORS.primarySoft, COLORS.primary],
    ["3. Doctor Listing", "Wait ≤12m Filter", COLORS.bg, COLORS.border],
    ["4. Doctor Profile", "Verified + Reviews", COLORS.bg, COLORS.border],
    ["5. Slot & Brief", "Self/Family + Consent", COLORS.bg, COLORS.border],
    ["6. Confirmation", "SMS + Prep Checklist", COLORS.successSoft, COLORS.success],
    ["7. Live Queue", "Synced w/ Clinic", COLORS.primarySoft, COLORS.primary]
  ];
  happySteps.forEach(([title, sub, bg, bdr], idx) => {
    const box = makeAutoFrame(title, "VERTICAL", 4, 14, bg, 12, bdr);
    box.appendChild(makeText(title, 13, "bold", COLORS.text));
    box.appendChild(makeText(sub, 12, "regular", COLORS.muted));
    row1.appendChild(box);
    if (idx < happySteps.length - 1) {
      row1.appendChild(makeText("→", 18, "bold", COLORS.primary));
    }
  });
  flowSec.appendChild(row1);

  flowSec.appendChild(makeText("B. Calm Symptom Checker & Emergency Safety Branch (From Home Hub)", 16, "bold", COLORS.text));
  const row2 = makeAutoFrame("Symptom Branch Row", "HORIZONTAL", 12, 0, null, 0, null);
  row2.counterAxisAlignItems = "CENTER";
  const symSteps = [
    ["2b. Symptom Check", "4 Calm Progressive Steps", COLORS.primarySoft, COLORS.primary],
    ["Safety Gate", "Red-Flag Symptoms?", COLORS.warningSoft, COLORS.warning],
    ["If YES → Urgent ER", "Call 123 Immediately", COLORS.errorSoft, COLORS.error],
    ["If NO → Suggested Spec", "Attach Brief → Doctor List", COLORS.successSoft, COLORS.success],
    ["Clinic Dashboard Sync", "Doctor Reviews Brief + Live Queue", COLORS.card, COLORS.text]
  ];
  symSteps.forEach(([title, sub, bg, bdr], idx) => {
    const box = makeAutoFrame(title, "VERTICAL", 4, 14, bg, 12, bdr);
    box.appendChild(makeText(title, 13, "bold", COLORS.text));
    box.appendChild(makeText(sub, 12, "regular", COLORS.muted));
    row2.appendChild(box);
    if (idx < symSteps.length - 1) {
      row2.appendChild(makeText("→", 18, "bold", COLORS.primary));
    }
  });
  flowSec.appendChild(row2);

  // Section 2: Information Architecture (Sitemap)
  const iaSec = makeAutoFrame("2. Information Architecture (Sitemap)", "VERTICAL", 18, 28, COLORS.card, 20, COLORS.border);
  appendFill(board, iaSec);
  iaSec.appendChild(makeText("Ecosystem Information Architecture (18 Mobile Screens + Clinic Web + Landing Page)", 16, "bold", COLORS.text));

  const iaCols = makeAutoFrame("IA Columns", "HORIZONTAL", 16, 0, null, 0, null);
  appendFill(iaSec, iaCols);
  const iaGroups = [
    ["Mobile Tab 1: Home", ["Global Search & Specialties", "Calm Symptom Checker CTA", "Active Visit Shortcut", "Doctor Listing + Wait Filters", "Doctor Profile & Verified Reviews", "Booking, Slots & Confirmation"]],
    ["Mobile Tab 2: Symptoms", ["Non-Diagnostic Disclaimer", "Step 1: Body Area", "Step 2–3: Duration & Impact", "Step 4: Red-Flag ER Check", "Suggested Specialists Handoff", "1-Tap Pre-Visit Brief Attachment"]],
    ["Mobile Tab 3: Visits", ["Live Queue Status Tracker", "Patients Ahead & Leave Time", "Pre-Visit Clinic Chat", "Reschedule / Directions", "Completed Bookings History", "1-Tap Book Follow-Up"]],
    ["Mobile Tab 4: Profile", ["Family Profiles (Self / Mother)", "Medical History & Allergies", "Reminders & Notifications", "Privacy & Consent Controls", "Help & FAQs", "Emergency Hotline (123)"]],
    ["Web: Clinic & Landing", ["Clinic Live Queue Control", "30-Sec Pre-Visit Brief Viewer", "Slot Availability Toggles", "7-Day Wait-Time Analytics", "Landscape Product Landing", "Patient & Clinic Value Props"]]
  ];
  for (const [heading, items] of iaGroups) {
    const col = makeAutoFrame(heading, "VERTICAL", 8, 16, COLORS.bg, 14, COLORS.border);
    col.appendChild(makePill(heading, COLORS.primarySoft, COLORS.primary));
    for (const it of items) {
      col.appendChild(makeText("• " + it, 12, "regular", COLORS.text, 205));
    }
    appendFill(iaCols, col);
  }

  page.appendChild(board);
  return page;
}

// =========================================================================
// PAGE 1: DESIGN SYSTEM
// =========================================================================
function buildDesignSystemPage() {
  const page = figma.createPage();
  page.name = "01 — CareCalm Design System";

  const board = makeAutoFrame("Design System Board", "VERTICAL", 28, 48, COLORS.bg, 24, COLORS.border);
  board.x = 0;
  board.y = 0;
  board.appendChild(makeText("CareCalm — Healthcare Design System", 32, "bold", COLORS.text));
  board.appendChild(makeText("Semantic color hierarchy, WCAG AA typography, 8px spacing scale, and trust-first reusable components.", 15, "regular", COLORS.muted));

  // Color swatches row
  const swatchRow = makeAutoFrame("Color Palette", "HORIZONTAL", 14, 0, null, 0, null);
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
    rect.resize(136, 64);
    rect.cornerRadius = 8;
    rect.fills = solid(col);
    c.appendChild(rect);
    c.appendChild(makeText(label, 13, "bold", COLORS.text));
    c.appendChild(makeText(hex, 12, "regular", COLORS.muted));
    swatchRow.appendChild(c);
  }
  board.appendChild(swatchRow);

  // Two-column: Typography + Core Components
  const lower = makeAutoFrame("Typography & Components", "HORIZONTAL", 24, 0, null, 0, null);
  appendFill(board, lower);

  // Typography card
  const typo = makeAutoFrame("Typography Scale (Inter)", "VERTICAL", 12, 20, COLORS.card, 16, COLORS.border);
  typo.appendChild(makePill("Typography & Accessibility (WCAG AA)", COLORS.primarySoft, COLORS.primary));
  typo.appendChild(makeText("Display / Screen Title — 24px Bold", 24, "bold", COLORS.text));
  typo.appendChild(makeText("Section Heading — 18px Bold", 18, "bold", COLORS.text));
  typo.appendChild(makeText("Card Title / Action — 15px Bold", 15, "bold", COLORS.text));
  typo.appendChild(makeText("Body Copy — 14px Regular (1.4x line height)", 14, "regular", COLORS.muted));
  typo.appendChild(makeText("Metadata & Badges — 12px Medium (Min readable size)", 12, "medium", COLORS.muted));
  appendFill(lower, typo);

  // Reusable Component Preview: Verified Doctor Card + Buttons
  const comps = makeAutoFrame("Core UI Components", "VERTICAL", 12, 20, COLORS.card, 16, COLORS.border);
  comps.appendChild(makePill("Reusable Component / Doctor Card", COLORS.successSoft, COLORS.success));
  comps.appendChild(makeText("Dr. Nadia El-Sayed", 16, "bold", COLORS.text));
  comps.appendChild(makeText("ENT Specialist • Maadi Care Medical Center", 13, "regular", COLORS.muted));
  const badgeRow = makeAutoFrame("Trust Badges", "HORIZONTAL", 8, 0, null, 0, null);
  badgeRow.appendChild(makePill("✓ Syndicate Verified", COLORS.successSoft, COLORS.success));
  badgeRow.appendChild(makePill("~10 min avg wait", COLORS.primarySoft, COLORS.primary));
  badgeRow.appendChild(makePill("★ 4.9 (318)", COLORS.bg, COLORS.text));
  comps.appendChild(badgeRow);
  comps.appendChild(makeButton("Primary Action — Book Earliest Slot", true, 360));
  comps.appendChild(makeButton("Secondary Action — Ask Clinic Desk", false, 360));
  appendFill(lower, comps);

  page.appendChild(board);
  return page;
}

// =========================================================================
// PAGE 2: LO-FI WIREFRAMES (6 CORE SCREENS + UX RATIONALE NOTES)
// =========================================================================
function buildWireframesPage() {
  const page = figma.createPage();
  page.name = "02 — Lo-Fi Wireframes (390×844)";
  const gapX = 440;

  const wireframes = [
    {
      name: "WF 01 — Onboarding",
      note: "UX Note: Explain Trust, Calm Triage & Wait Transparency in 3 skippable steps so urgent users are never blocked.",
      blocks: ["[3-Step Progress Indicator + Skip]", "[Illustration Wireframe Box 180px]", "Headline: Calm, Verified Healthcare", "Primary CTA: Get Started", "Secondary CTA: Skip to Home"]
    },
    {
      name: "WF 02 — Home Hub",
      note: "UX Note: Dual-path hierarchy serves known-specialty searchers and anxious symptom-checkers without ad clutter.",
      blocks: ["Greeting Header + Notification Bell", "[Global Search Input Field]", "[Calm Symptom Checker Hero Card]", "[Active Upcoming Visit Queue Card]", "[2x2 Specialty Grid + Top Doctors]"]
    },
    {
      name: "WF 03 — Symptom Checker",
      note: "UX Note: Progressive disclosure (1 question/step) + visible non-diagnostic disclaimer lowers patient anxiety.",
      blocks: ["Back Arrow + Step Progress Bar (1/4)", "[Non-Diagnostic Safety Banner]", "Question: Where is discomfort?", "[4 Large 44px+ Option Buttons]", "Safety Gate → ER 123 or Specialty"]
    },
    {
      name: "WF 04 — Doctor Profile",
      note: "UX Note: Place Syndicate Verification, Audited Wait Time (~10m), and Fee above the fold to earn booking trust.",
      blocks: ["Back + Syndicate Verified Badge", "[Avatar + Name + Clinic Info]", "[3-Col Metrics: Rating | Wait | Fee]", "Bio & Care Approach Paragraph", "[Verified Patient Review Card]", "[Ask Desk | Select Slot CTAs]"]
    },
    {
      name: "WF 05 — Booking & Schedule",
      note: "UX Note: Supports Family Caregivers (Self / Mother) + 1-tap Pre-Visit Symptom Brief consent under 60 seconds.",
      blocks: ["Doctor Summary Bar + Fee", "[Who is this for? Self | Mother]", "[Visit Type: In-Clinic | Video]", "[Time Slot Pill Grid]", "[✓ Attach Pre-Visit Brief Toggle]", "Primary CTA: Confirm Booking"]
    },
    {
      name: "WF 06 — Live Queue Tracker",
      note: "UX Note: Syncs directly with Clinic Dashboard so patients see exact patients ahead and leave home on time.",
      blocks: ["Status Title + Past Visits Link", "[Live Queue Card: 2 Ahead / ~16m]", "[3-Step Synced Progress Checklist]", "[Message Clinic | Reschedule CTAs]", "[Bottom Tab Navigation Bar]"]
    }
  ];

  wireframes.forEach((wf, idx) => {
    const x = idx * gapX;

    // UX Sticky Note above each wireframe
    const note = makeAutoFrame("UX Rationale Note", "VERTICAL", 4, 14, COLORS.noteBg, 10, COLORS.warning);
    note.x = x;
    note.y = 0;
    note.appendChild(makeText(wf.note, 12, "medium", COLORS.text, 362));
    page.appendChild(note);

    // Grayscale Wireframe Phone
    const phone = makePhoneFrame(wf.name, x, 110, true);
    phone.appendChild(makeText(wf.name, 18, "bold", COLORS.text));
    for (const blk of wf.blocks) {
      const isTall = blk.includes("Box") || blk.includes("Hero") || blk.includes("Grid") || blk.includes("Checklist");
      const box = makeAutoFrame(blk, "VERTICAL", 6, isTall ? 24 : 14, COLORS.wireBg, 10, COLORS.borderStrong);
      box.dashPattern = [6, 4];
      box.appendChild(makeText(blk, 13, "medium", COLORS.muted, 310));
      appendFill(phone, box);
    }
    page.appendChild(phone);
  });

  return page;
}

// =========================================================================
// PAGE 3: ALL 18 PATIENT MOBILE APP SCREENS + CLICKABLE PROTOTYPE LINKS
// =========================================================================
function buildMobileAppPage() {
  const page = figma.createPage();
  page.name = "03 — Patient Mobile App Hi-Fi (18 Screens)";
  const gapX = 440;
  const gapY = 920;

  // Pre-create all 18 screen frames so every button can wire clickable prototype transitions cleanly!
  const S = {
    splash:     makePhoneFrame("01 — Splash Screen", 0, 0),
    onboarding: makePhoneFrame("02 — Onboarding (Trust Framing)", gapX * 1, 0),
    auth:       makePhoneFrame("03 — Login / Sign Up", gapX * 2, 0),
    otp:        makePhoneFrame("04 — OTP Verification", gapX * 3, 0),
    home:       makePhoneFrame("05 — Home (Dual Path Discovery)", gapX * 4, 0),
    doctors:    makePhoneFrame("06 — Doctor Listing & Filters", gapX * 5, 0),

    symptom1:   makePhoneFrame("07 — Symptom Checker (Step 1/4)", 0, gapY),
    symptom4:   makePhoneFrame("08 — Symptom Safety Check (Step 4/4)", gapX * 1, gapY),
    suggested:  makePhoneFrame("09 — Suggested Specialists", gapX * 2, gapY),
    profileDoc: makePhoneFrame("10 — Doctor Profile", gapX * 3, gapY),
    booking:    makePhoneFrame("11 — Booking & Schedule", gapX * 4, gapY),
    confirm:    makePhoneFrame("12 — Booking Confirmation", gapX * 5, gapY),

    tracking:   makePhoneFrame("13 — Live Queue Tracking", 0, gapY * 2),
    chat:       makePhoneFrame("14 — Pre-Visit Clinic Chat", gapX * 1, gapY * 2),
    history:    makePhoneFrame("15 — Bookings History", gapX * 2, gapY * 2),
    notifs:     makePhoneFrame("16 — Notifications & Reminders", gapX * 3, gapY * 2),
    profile:    makePhoneFrame("17 — Profile & Family Hub", gapX * 4, gapY * 2),
    medHelp:    makePhoneFrame("18 — Medical History & Emergency Help", gapX * 5, gapY * 2)
  };

  const tabTargets = {
    home: S.home,
    symptom: S.symptom1,
    tracking: S.tracking,
    profile: S.profile
  };

  // --- 01. Splash Screen ---
  const spLogo = makeAutoFrame("Brand Emblem", "HORIZONTAL", 0, 20, COLORS.primary, 24, null);
  spLogo.primaryAxisAlignItems = "CENTER";
  spLogo.counterAxisAlignItems = "CENTER";
  spLogo.primaryAxisSizingMode = "FIXED";
  spLogo.counterAxisSizingMode = "FIXED";
  spLogo.resize(84, 84);
  spLogo.appendChild(makeText("C", 36, "bold", COLORS.card));
  const spCenter = makeAutoFrame("Splash Hero", "VERTICAL", 14, 32, COLORS.card, 24, COLORS.border);
  spCenter.counterAxisAlignItems = "CENTER";
  spCenter.appendChild(spLogo);
  spCenter.appendChild(makeText("CareCalm", 28, "bold", COLORS.text));
  spCenter.appendChild(makeText("Verified doctors, calm symptom guidance, and predictable clinic visits.", 14, "regular", COLORS.muted, 278));
  appendFill(S.splash, spCenter);
  const bSplashStart = makeButton("Get Started →", true);
  S.splash.appendChild(bSplashStart);
  queueLink(bSplashStart, S.onboarding);
  S.splash.appendChild(makeText("Trusted by families • Privacy-first healthcare", 12, "medium", COLORS.muted, 342));

  // --- 02. Onboarding ---
  S.onboarding.appendChild(makePill("Step 1 of 3 • Trust First", COLORS.primarySoft, COLORS.primary));
  const obCard = makeAutoFrame("Onboarding Visual", "VERTICAL", 10, 22, COLORS.primarySoft, 20, COLORS.primary);
  obCard.appendChild(makeText("Find verified doctors without guesswork", 20, "bold", COLORS.primaryDark, 298));
  obCard.appendChild(makeText("Every profile shows syndicate credentials, honest reviews, and real average clinic wait times.", 14, "regular", COLORS.text, 298));
  appendFill(S.onboarding, obCard);
  const obCard2 = makeAutoFrame("Core Promises", "VERTICAL", 8, 16, COLORS.card, 16, COLORS.border);
  obCard2.appendChild(makeText("✓ Calm, non-diagnostic symptom guidance", 13, "medium", COLORS.text, 310));
  obCard2.appendChild(makeText("✓ Audited clinic wait times (~10 mins)", 13, "medium", COLORS.text, 310));
  obCard2.appendChild(makeText("✓ Live queue sync from clinic reception", 13, "medium", COLORS.text, 310));
  appendFill(S.onboarding, obCard2);
  const bObNext = makeButton("Continue to Sign In", true);
  const bObSkip = makeButton("Skip & Explore Home", false);
  S.onboarding.appendChild(bObNext);
  S.onboarding.appendChild(bObSkip);
  queueLink(bObNext, S.auth);
  queueLink(bObSkip, S.home);

  // --- 03. Login / Sign Up ---
  S.auth.appendChild(makeText("Welcome to CareCalm", 22, "bold", COLORS.text));
  S.auth.appendChild(makeText("Enter your phone number to book appointments and get live queue reminders.", 13, "regular", COLORS.muted, 342));
  const nameIn = makeAutoFrame("Full Name Field", "VERTICAL", 4, 14, COLORS.card, 12, COLORS.border);
  nameIn.appendChild(makeText("Full Name", 12, "medium", COLORS.muted));
  nameIn.appendChild(makeText("Salma Hassan", 14, "bold", COLORS.text));
  appendFill(S.auth, nameIn);
  const phoneIn = makeAutoFrame("Phone Field", "VERTICAL", 4, 14, COLORS.card, 12, COLORS.primary);
  phoneIn.appendChild(makeText("Mobile Number (Egypt)", 12, "medium", COLORS.muted));
  phoneIn.appendChild(makeText("+20  100 245 8890", 14, "bold", COLORS.text));
  appendFill(S.auth, phoneIn);
  const privBox = makeAutoFrame("Privacy Reassurance", "VERTICAL", 4, 12, COLORS.primarySoft, 12, null);
  privBox.appendChild(makeText("Your health notes stay private and are only shared with a doctor when you approve.", 12, "regular", COLORS.primaryDark, 318));
  appendFill(S.auth, privBox);
  const bSendOtp = makeButton("Send Verification Code", true);
  const bGuest = makeButton("Continue as Guest", false);
  S.auth.appendChild(bSendOtp);
  S.auth.appendChild(bGuest);
  queueLink(bSendOtp, S.otp);
  queueLink(bGuest, S.home);

  // --- 04. OTP Verification ---
  S.otp.appendChild(makeText("Enter 4-digit code", 22, "bold", COLORS.text));
  S.otp.appendChild(makeText("Sent via SMS to +20 100 245 8890", 13, "regular", COLORS.muted, 342));
  const otpRow = makeAutoFrame("OTP Boxes", "HORIZONTAL", 12, 0, null, 0, null);
  for (const d of ["4", "8", "2", "9"]) {
    const box = makeAutoFrame("Digit " + d, "HORIZONTAL", 0, 12, COLORS.card, 12, COLORS.primary);
    box.primaryAxisAlignItems = "CENTER";
    box.counterAxisAlignItems = "CENTER";
    box.primaryAxisSizingMode = "FIXED";
    box.counterAxisSizingMode = "FIXED";
    box.resize(76, 56);
    box.appendChild(makeText(d, 22, "bold", COLORS.text));
    otpRow.appendChild(box);
  }
  S.otp.appendChild(otpRow);
  S.otp.appendChild(makeText("Didn't receive a code? Resend in 0:24", 12, "medium", COLORS.primary));
  const bVerify = makeButton("Verify & Open CareCalm", true);
  S.otp.appendChild(bVerify);
  queueLink(bVerify, S.home);

  // --- 05. Home (Dual Path Discovery — Full Content + Bottom Nav) ---
  const hTop = makeAutoFrame("Home Header", "HORIZONTAL", 8, 0, null, 0, null);
  hTop.primaryAxisAlignItems = "SPACE_BETWEEN";
  hTop.counterAxisAlignItems = "CENTER";
  const hGreet = makeAutoFrame("Greeting", "VERTICAL", 2, 0, null, 0, null);
  hGreet.appendChild(makeText("Good morning,", 12, "regular", COLORS.muted));
  hGreet.appendChild(makeText("Salma Hassan", 18, "bold", COLORS.text));
  hTop.appendChild(hGreet);
  const bNotifPill = makePill("Alerts (2)", COLORS.card, COLORS.primary);
  bNotifPill.strokes = solid(COLORS.border);
  bNotifPill.strokeWeight = 1;
  hTop.appendChild(bNotifPill);
  appendFill(S.home, hTop);
  queueLink(bNotifPill, S.notifs);

  const searchBar = makeAutoFrame("Search Input", "HORIZONTAL", 8, 12, COLORS.card, 12, COLORS.border);
  searchBar.appendChild(makeText("Search doctor, specialty, or clinic...", 13, "regular", COLORS.muted));
  appendFill(S.home, searchBar);
  queueLink(searchBar, S.doctors);

  const triageCta = makeAutoFrame("Symptom Checker CTA", "VERTICAL", 8, 16, COLORS.primarySoft, 16, COLORS.primary);
  triageCta.appendChild(makeText("Not sure which doctor to see? (~1 min)", 12, "bold", COLORS.primaryDark));
  triageCta.appendChild(makeText("Check symptoms calmly & match the right specialist.", 15, "bold", COLORS.text, 310));
  const bStartSym = makeButton("Start Calm Symptom Check →", true, 310);
  triageCta.appendChild(bStartSym);
  appendFill(S.home, triageCta);
  queueLink(bStartSym, S.symptom1);

  const liveMini = makeAutoFrame("Active Visit Live Queue", "VERTICAL", 6, 14, COLORS.card, 16, COLORS.border);
  liveMini.appendChild(makePill("● Live Clinic Sync — 2 Ahead", COLORS.successSoft, COLORS.success));
  liveMini.appendChild(makeText("Dr. Nadia El-Sayed • Today, 4:30 PM", 14, "bold", COLORS.text));
  liveMini.appendChild(makeText("Estimated wait ~16 mins • Tap to track →", 12, "regular", COLORS.muted));
  appendFill(S.home, liveMini);
  queueLink(liveMini, S.tracking);

  S.home.appendChild(makeText("Browse Specialties", 13, "bold", COLORS.muted));
  const spRow = makeAutoFrame("Specialties Row", "HORIZONTAL", 8, 0, null, 0, null);
  appendFill(S.home, spRow);
  for (const sp of ["ENT Specialist", "Internal Med"]) {
    const spCard = makeAutoFrame(sp, "VERTICAL", 4, 12, COLORS.card, 12, COLORS.border);
    spCard.appendChild(makeText(sp, 13, "bold", COLORS.text));
    spCard.appendChild(makeText("Verified clinics", 12, "regular", COLORS.muted));
    appendFill(spRow, spCard);
    queueLink(spCard, S.doctors);
  }
  addBottomTabBar(S.home, "home", tabTargets);

  // --- 06. Doctor Listing & Filters ---
  S.doctors.appendChild(makeText("Verified Doctors Nearby (4)", 18, "bold", COLORS.text));
  const filters = makeAutoFrame("Filter Chips", "HORIZONTAL", 8, 0, null, 0, null);
  filters.appendChild(makePill("ENT Specialist", COLORS.primary, COLORS.card));
  filters.appendChild(makePill("Wait ≤ 12m ✓", COLORS.successSoft, COLORS.success));
  S.doctors.appendChild(filters);
  for (const [docName, sub, wait] of [
    ["Dr. Nadia El-Sayed", "ENT • Maadi Care • ★ 4.9 (318)", "~10m wait • Today 4:30 PM"],
    ["Dr. Tarek Mansour", "Internal Med • Zamalek • ★ 4.8", "~12m wait • Today 5:00 PM"],
    ["Dr. Omar Abdelrahman", "Pediatrics • Heliopolis • ★ 4.9", "~8m wait • Today 4:00 PM"]
  ]) {
    const dc = makeAutoFrame(docName, "VERTICAL", 6, 14, COLORS.card, 16, COLORS.border);
    dc.appendChild(makeText(docName, 15, "bold", COLORS.text));
    dc.appendChild(makeText(sub, 12, "regular", COLORS.muted));
    dc.appendChild(makePill("✓ Verified • " + wait, COLORS.successSoft, COLORS.success));
    appendFill(S.doctors, dc);
    queueLink(dc, S.profileDoc);
  }
  addBottomTabBar(S.doctors, "home", tabTargets);

  // --- 07. Symptom Checker Step 1/4 ---
  S.symptom1.appendChild(makePill("Step 1 of 4 • Calm Triage", COLORS.primarySoft, COLORS.primary));
  const disc1 = makeAutoFrame("Medical Disclaimer", "VERTICAL", 4, 12, COLORS.card, 12, COLORS.border);
  disc1.appendChild(makeText("Guidance only — not a medical diagnosis. Helps match you with the right specialist.", 12, "regular", COLORS.muted, 318));
  appendFill(S.symptom1, disc1);
  S.symptom1.appendChild(makeText("Where are you noticing discomfort?", 18, "bold", COLORS.text, 342));
  for (const area of ["Head & Sinus (Selected)", "Chest & Breathing", "Stomach & Digestion", "Child Fever / Cold"]) {
    const btn = makeButton(area, area.includes("Selected"));
    S.symptom1.appendChild(btn);
    queueLink(btn, S.symptom4);
  }
  addBottomTabBar(S.symptom1, "symptom", tabTargets);

  // --- 08. Symptom Checker Step 4/4 (Red-Flag Safety Check) ---
  S.symptom4.appendChild(makePill("Step 4 of 4 • Quick Safety Check", COLORS.primarySoft, COLORS.primary));
  S.symptom4.appendChild(makeText("Head & Sinus • 2–4 days • Moderate", 13, "bold", COLORS.primaryDark));
  const safetyCard = makeAutoFrame("Safety Question", "VERTICAL", 8, 16, COLORS.card, 16, COLORS.border);
  safetyCard.appendChild(makeText("Any urgent warning signs?", 17, "bold", COLORS.text));
  safetyCard.appendChild(makeText("Are you experiencing sudden severe chest pain, trouble breathing, fainting, or sudden weakness?", 13, "regular", COLORS.muted, 310));
  appendFill(S.symptom4, safetyCard);
  const bNoRedFlag = makeButton("No — Show Calm Specialist Match", true);
  const bYesRedFlag = makeButton("Yes — Emergency Guidance (123)", false, 342, "danger");
  S.symptom4.appendChild(bNoRedFlag);
  S.symptom4.appendChild(bYesRedFlag);
  queueLink(bNoRedFlag, S.suggested);
  queueLink(bYesRedFlag, S.medHelp);
  addBottomTabBar(S.symptom4, "symptom", tabTargets);

  // --- 09. Suggested Specialists Handoff ---
  S.suggested.appendChild(makeText("Recommended Guidance", 20, "bold", COLORS.text));
  const res = makeAutoFrame("Triage Result", "VERTICAL", 6, 16, COLORS.successSoft, 16, COLORS.success);
  res.appendChild(makeText("Routine Clinic Visit Recommended", 12, "bold", COLORS.success));
  res.appendChild(makeText("Best Match: ENT Specialist", 17, "bold", COLORS.text));
  res.appendChild(makeText("For Head & Sinus lasting 2–4 days, an ENT specialist can evaluate calmly and offer relief.", 12, "regular", COLORS.muted, 310));
  appendFill(S.suggested, res);
  const matchCard = makeAutoFrame("Matched Doctor Card", "VERTICAL", 8, 16, COLORS.card, 16, COLORS.border);
  matchCard.appendChild(makeText("Dr. Nadia El-Sayed • ★ 4.9", 15, "bold", COLORS.text));
  matchCard.appendChild(makeText("Maadi Care • ~10m avg wait • 450 EGP", 12, "regular", COLORS.muted));
  const bAttachBook = makeButton("Attach Brief & Book (4:30 PM)", true, 310);
  matchCard.appendChild(bAttachBook);
  appendFill(S.suggested, matchCard);
  queueLink(bAttachBook, S.booking);
  addBottomTabBar(S.suggested, "symptom", tabTargets);

  // --- 10. Doctor Profile ---
  S.profileDoc.appendChild(makePill("✓ Syndicate Verified • MD ENT", COLORS.successSoft, COLORS.success));
  S.profileDoc.appendChild(makeText("Dr. Nadia El-Sayed", 22, "bold", COLORS.text));
  S.profileDoc.appendChild(makeText("ENT Specialist • 14 yrs exp • Maadi Care Medical Center", 13, "regular", COLORS.muted, 342));
  const stats = makeAutoFrame("Key Metrics", "HORIZONTAL", 10, 14, COLORS.card, 14, COLORS.border);
  stats.primaryAxisAlignItems = "SPACE_BETWEEN";
  stats.appendChild(makeText("★ 4.9 (318)", 13, "bold", COLORS.text));
  stats.appendChild(makeText("~10m wait", 13, "bold", COLORS.success));
  stats.appendChild(makeText("450 EGP", 13, "bold", COLORS.text));
  appendFill(S.profileDoc, stats);
  S.profileDoc.appendChild(makeText("Specializes in sinus care, recurring headaches, and calm patient-first visits.", 13, "regular", COLORS.muted, 342));
  const rev = makeAutoFrame("Verified Review", "VERTICAL", 4, 14, COLORS.card, 14, COLORS.border);
  rev.appendChild(makeText("Mona K. • Verified Visit ★ 5.0", 12, "bold", COLORS.text));
  rev.appendChild(makeText("\"Saw me right on schedule and already read my symptom notes before I sat down.\"", 12, "regular", COLORS.muted, 314));
  appendFill(S.profileDoc, rev);
  const bPickSlot = makeButton("Select Time Slot (Today 4:30 PM)", true);
  const bAskDesk = makeButton("Ask Clinic Care Desk", false);
  S.profileDoc.appendChild(bPickSlot);
  S.profileDoc.appendChild(bAskDesk);
  queueLink(bPickSlot, S.booking);
  queueLink(bAskDesk, S.chat);

  // --- 11. Booking & Schedule ---
  S.booking.appendChild(makeText("Book Appointment", 20, "bold", COLORS.text));
  S.booking.appendChild(makeText("Who is this visit for?", 13, "bold", COLORS.text));
  const whoRow = makeAutoFrame("Family Switcher", "HORIZONTAL", 8, 0, null, 0, null);
  whoRow.appendChild(makePill("Self (Salma) ✓", COLORS.primarySoft, COLORS.primary));
  whoRow.appendChild(makePill("Mother (Hoda)", COLORS.card, COLORS.muted));
  S.booking.appendChild(whoRow);
  S.booking.appendChild(makeText("Available Slots — Today", 13, "bold", COLORS.text));
  S.booking.appendChild(makeButton("Today, 4:30 PM (Selected)", true));
  S.booking.appendChild(makeButton("Today, 5:15 PM", false));
  const briefBox = makeAutoFrame("Pre-Visit Brief Consent", "VERTICAL", 4, 12, COLORS.primarySoft, 12, COLORS.primary);
  briefBox.appendChild(makeText("✓ Attach 1-Min Pre-Visit Brief to Doctor", 13, "bold", COLORS.primaryDark));
  briefBox.appendChild(makeText("Head & Sinus (2–4 days) + Allergies synced privately to Clinic Dashboard.", 12, "regular", COLORS.text, 318));
  appendFill(S.booking, briefBox);
  const bConfirm = makeButton("Confirm Booking • 450 EGP", true);
  S.booking.appendChild(bConfirm);
  queueLink(bConfirm, S.confirm);

  // --- 12. Booking Confirmation ---
  const confHero = makeAutoFrame("Confirmation Banner", "VERTICAL", 6, 18, COLORS.successSoft, 18, COLORS.success);
  confHero.counterAxisAlignItems = "CENTER";
  confHero.appendChild(makeText("✓ You're all set!", 20, "bold", COLORS.success));
  confHero.appendChild(makeText("Booking #CC-4921 confirmed. Reminders scheduled via SMS & App.", 12, "regular", COLORS.text, 306));
  appendFill(S.confirm, confHero);
  const confDetails = makeAutoFrame("Visit Summary", "VERTICAL", 8, 16, COLORS.card, 16, COLORS.border);
  confDetails.appendChild(makeText("Doctor: Dr. Nadia El-Sayed (ENT)", 13, "bold", COLORS.text));
  confDetails.appendChild(makeText("Patient: Self (Salma) • In-Clinic", 13, "regular", COLORS.muted));
  confDetails.appendChild(makeText("Time: Today, 4:30 PM • Maadi Care", 13, "bold", COLORS.primary));
  confDetails.appendChild(makeText("Pre-Visit Brief: Synced to Clinic Dashboard ✓", 12, "medium", COLORS.success));
  appendFill(S.confirm, confDetails);
  const prepCard = makeAutoFrame("Calm Prep Checklist", "VERTICAL", 4, 14, COLORS.card, 14, COLORS.border);
  prepCard.appendChild(makeText("Before you arrive", 13, "bold", COLORS.text));
  prepCard.appendChild(makeText("• No fasting needed • Check Live Queue 30m before leaving", 12, "regular", COLORS.muted, 314));
  appendFill(S.confirm, prepCard);
  const bOpenTrack = makeButton("Open Live Queue Tracker →", true);
  const bBackHome = makeButton("Back to Home", false);
  S.confirm.appendChild(bOpenTrack);
  S.confirm.appendChild(bBackHome);
  queueLink(bOpenTrack, S.tracking);
  queueLink(bBackHome, S.home);

  // --- 13. Live Queue Tracking ---
  const trHead = makeAutoFrame("Tracking Header", "HORIZONTAL", 8, 0, null, 0, null);
  trHead.primaryAxisAlignItems = "SPACE_BETWEEN";
  trHead.appendChild(makeText("Live Queue Status", 18, "bold", COLORS.text));
  const bPastLink = makePill("Past Visits →", COLORS.card, COLORS.primary);
  trHead.appendChild(bPastLink);
  appendFill(S.tracking, trHead);
  queueLink(bPastLink, S.history);

  const queueCard = makeAutoFrame("Live Queue Card", "VERTICAL", 8, 16, COLORS.primarySoft, 16, COLORS.primary);
  queueCard.appendChild(makePill("● Live Clinic Sync Active", COLORS.card, COLORS.primary));
  queueCard.appendChild(makeText("2 Patients Ahead", 24, "bold", COLORS.text));
  queueCard.appendChild(makeText("Estimated wait ~16 mins • On schedule (leave in 10m)", 13, "regular", COLORS.muted, 310));
  appendFill(S.tracking, queueCard);

  const stepsBox = makeAutoFrame("Progress Checklist", "VERTICAL", 10, 16, COLORS.card, 16, COLORS.border);
  stepsBox.appendChild(makeText("✓ Booking Confirmed (#CC-4921)", 13, "medium", COLORS.success));
  stepsBox.appendChild(makeText("✓ Pre-Visit Brief Reviewed by Dr. Nadia", 13, "medium", COLORS.success));
  stepsBox.appendChild(makeText("● Room 3 Preparing Your Turn", 13, "bold", COLORS.primary));
  appendFill(S.tracking, stepsBox);

  const bMsgClinic = makeButton("Message Clinic Care Desk", false);
  S.tracking.appendChild(bMsgClinic);
  queueLink(bMsgClinic, S.chat);
  addBottomTabBar(S.tracking, "tracking", tabTargets);

  // --- 14. Pre-Visit Consultation Chat ---
  S.chat.appendChild(makeText("Dr. Nadia's Care Desk", 18, "bold", COLORS.text));
  S.chat.appendChild(makePill("● Typically replies in ~5 mins", COLORS.successSoft, COLORS.success));
  const m1 = makeAutoFrame("Clinic Msg 1", "VERTICAL", 4, 12, COLORS.card, 14, COLORS.border);
  m1.appendChild(makeText("Hello Salma! We received your booking for Today at 4:30 PM and your symptom brief.", 13, "regular", COLORS.text, 314));
  appendFill(S.chat, m1);
  const m2 = makeAutoFrame("Patient Msg", "VERTICAL", 4, 12, COLORS.primary, 14, null);
  m2.appendChild(makeText("Should I stop my nasal spray before the visit?", 13, "medium", COLORS.card, 314));
  appendFill(S.chat, m2);
  const m3 = makeAutoFrame("Clinic Msg 2", "VERTICAL", 4, 12, COLORS.card, 14, COLORS.border);
  m3.appendChild(makeText("No need to stop—just bring a photo of the spray with you. See you soon!", 13, "regular", COLORS.text, 314));
  appendFill(S.chat, m3);
  const bBackTrack = makeButton("← Back to Live Queue", false);
  S.chat.appendChild(bBackTrack);
  queueLink(bBackTrack, S.tracking);

  // --- 15. Bookings History ---
  S.history.appendChild(makeText("Bookings History", 20, "bold", COLORS.text));
  const hUp = makeAutoFrame("Upcoming Card", "VERTICAL", 4, 14, COLORS.primarySoft, 14, COLORS.primary);
  hUp.appendChild(makeText("UPCOMING • Today, 4:30 PM", 12, "bold", COLORS.primaryDark));
  hUp.appendChild(makeText("Dr. Nadia El-Sayed • Self (Salma)", 14, "bold", COLORS.text));
  appendFill(S.history, hUp);
  queueLink(hUp, S.tracking);
  for (const [dt, doc, note] of [
    ["14 Nov 2026 • Completed", "Dr. Tarek Mansour", "Internal Med • Mother (Hoda) • Book Follow-Up →"],
    ["02 Sep 2026 • Completed", "Dr. Yasmine Fawzy", "Cardiology • Routine ECG • Book Follow-Up →"]
  ]) {
    const hc = makeAutoFrame(doc, "VERTICAL", 4, 14, COLORS.card, 14, COLORS.border);
    hc.appendChild(makeText(dt, 12, "medium", COLORS.success));
    hc.appendChild(makeText(doc, 14, "bold", COLORS.text));
    hc.appendChild(makeText(note, 12, "regular", COLORS.muted, 314));
    appendFill(S.history, hc);
    queueLink(hc, S.booking);
  }
  addBottomTabBar(S.history, "tracking", tabTargets);

  // --- 16. Notifications ---
  S.notifs.appendChild(makeText("Calm Alerts & Reminders", 20, "bold", COLORS.text));
  for (const [tag, body, highlight] of [
    ["Live Queue Update • 5m ago", "Only 2 patients ahead with Dr. Nadia. Clinic is running right on schedule.", true],
    ["Pre-Visit Brief Reviewed • 40m ago", "Dr. Nadia's desk confirmed your symptom summary is attached to your chart.", false],
    ["Appointment Reminder • Yesterday", "Reminder: Routine ENT visit scheduled for Today at 4:30 PM at Maadi Care.", false]
  ]) {
    const nc = makeAutoFrame(tag, "VERTICAL", 4, 14, highlight ? COLORS.primarySoft : COLORS.card, 14, highlight ? COLORS.primary : COLORS.border);
    nc.appendChild(makeText(tag, 12, "bold", highlight ? COLORS.primaryDark : COLORS.text));
    nc.appendChild(makeText(body, 12, "regular", COLORS.muted, 314));
    appendFill(S.notifs, nc);
    if (highlight) queueLink(nc, S.tracking);
  }
  const bNotifBack = makeButton("← Back to Home", false);
  S.notifs.appendChild(bNotifBack);
  queueLink(bNotifBack, S.home);

  // --- 17. Profile & Family Hub ---
  S.profile.appendChild(makeText("Salma Hassan", 22, "bold", COLORS.text));
  S.profile.appendChild(makeText("+20 100 245 8890 • Cairo, Egypt", 13, "regular", COLORS.muted));
  const famCard = makeAutoFrame("Family Profiles", "VERTICAL", 6, 14, COLORS.primarySoft, 14, COLORS.primary);
  famCard.appendChild(makeText("Family Profiles Managed", 12, "bold", COLORS.primaryDark));
  famCard.appendChild(makeText("• Salma (Self, Age 29)  • Hoda (Mother, Age 62)", 12, "medium", COLORS.text, 314));
  appendFill(S.profile, famCard);
  const menuLinks = [
    ["Medical History & Allergies", S.medHelp],
    ["Bookings History (3 Visits)", S.history],
    ["Queue Reminders & Notifications", S.notifs],
    ["Help & Emergency Hotline (123)", S.medHelp]
  ];
  for (const [label, target] of menuLinks) {
    const row = makeAutoFrame(label, "HORIZONTAL", 8, 14, COLORS.card, 12, COLORS.border);
    row.primaryAxisAlignItems = "SPACE_BETWEEN";
    row.appendChild(makeText(label, 13, "medium", COLORS.text));
    row.appendChild(makeText("→", 13, "bold", COLORS.muted));
    appendFill(S.profile, row);
    queueLink(row, target);
  }
  addBottomTabBar(S.profile, "profile", tabTargets);

  // --- 18. Medical History & Emergency Help ---
  S.medHelp.appendChild(makeText("Medical History & Help", 20, "bold", COLORS.text));
  const erBox = makeAutoFrame("Emergency Banner", "VERTICAL", 6, 14, COLORS.errorSoft, 14, COLORS.error);
  erBox.appendChild(makeText("Medical Emergency?", 13, "bold", COLORS.error));
  erBox.appendChild(makeText("For urgent emergencies in Egypt, call 123 (Ambulance) immediately instead of waiting for a routine slot.", 12, "regular", COLORS.text, 314));
  appendFill(S.medHelp, erBox);
  const algBox = makeAutoFrame("Allergies", "VERTICAL", 4, 14, COLORS.warningSoft, 14, COLORS.warning);
  algBox.appendChild(makeText("Saved Allergies", 12, "bold", COLORS.warning));
  algBox.appendChild(makeText("Penicillin (mild rash) • Seasonal pollen", 13, "medium", COLORS.text, 314));
  appendFill(S.medHelp, algBox);
  const medBox = makeAutoFrame("Medications & Labs", "VERTICAL", 4, 14, COLORS.card, 14, COLORS.border);
  medBox.appendChild(makeText("Current Medications & Recent Labs", 13, "bold", COLORS.text));
  medBox.appendChild(makeText("Vitamin D3 (1000 IU) • CBC Panel Oct 2026 (Normal)", 12, "regular", COLORS.muted, 314));
  appendFill(S.medHelp, medBox);
  const bHelpBack = makeButton("← Back to Profile", false);
  S.medHelp.appendChild(bHelpBack);
  queueLink(bHelpBack, S.profile);

  // Append all 18 screens to page
  Object.values(S).forEach(frame => page.appendChild(frame));

  // Set official Figma Prototype Flow Starting Point!
  try {
    page.flowStartingPoints = [
      { nodeId: S.splash.id, name: "CareCalm Patient Flow (18 Screens)" },
      { nodeId: S.home.id, name: "Quick Start from Home" }
    ];
  } catch (e) {}

  return page;
}

// =========================================================================
// PAGE 4: CLINIC DASHBOARD & LANDSCAPE LANDING PAGE (1440×900 — FULL BALANCE)
// =========================================================================
function buildDesktopEcosystemPage() {
  const page = figma.createPage();
  page.name = "04 — Clinic Dashboard & Landscape Landing (1440×900)";

  // --- Frame 1: Doctor / Clinic Dashboard ---
  const dash = makeDesktopFrame("Clinic Dashboard — Landscape (1440×900)", 0, 0);
  const dHead = makeAutoFrame("Dashboard Header", "HORIZONTAL", 16, 0, null, 0, null);
  dHead.primaryAxisAlignItems = "SPACE_BETWEEN";
  dHead.counterAxisAlignItems = "CENTER";
  const dTitleCol = makeAutoFrame("Title", "VERTICAL", 4, 0, null, 0, null);
  dTitleCol.appendChild(makeText("CLINIC OPERATIONS • MAADI CARE MEDICAL CENTER", 12, "bold", COLORS.primary));
  dTitleCol.appendChild(makeText("Dr. Nadia El-Sayed — Live Queue & Pre-Visit Briefs", 22, "bold", COLORS.text));
  dHead.appendChild(dTitleCol);
  dHead.appendChild(makeButton("Complete Current & Call Next →", true, 260));
  appendFill(dash, dHead);

  // KPI Strip
  const kpiRow = makeAutoFrame("KPI Row", "HORIZONTAL", 16, 0, null, 0, null);
  appendFill(dash, kpiRow);
  for (const [k, v, sub] of [
    ["Remaining Queue", "3 Patients", "On schedule today"],
    ["Live Avg. Wait", "8 mins", "4m faster than 12m target"],
    ["Pre-Visit Briefs Ready", "4 / 4", "Saves ~5m intake/visit"],
    ["Punctuality Score", "96%", "Verified Badge Active"]
  ]) {
    const kc = makeAutoFrame(k, "VERTICAL", 4, 16, COLORS.card, 14, COLORS.border);
    kc.appendChild(makeText(k, 12, "medium", COLORS.muted));
    kc.appendChild(makeText(v, 22, "bold", COLORS.text));
    kc.appendChild(makeText(sub, 12, "medium", COLORS.success));
    appendFill(kpiRow, kc);
  }

  // Middle Row: Queue + Pre-Visit Brief Inspector (properly hugging height!)
  const split = makeAutoFrame("Queue & Pre-Visit Workspace", "HORIZONTAL", 20, 0, null, 0, null);
  appendFill(dash, split);

  const qCard = makeAutoFrame("Today's Queue", "VERTICAL", 10, 20, COLORS.card, 16, COLORS.border);
  qCard.appendChild(makeText("Today's Appointment Queue (Live Sync ON)", 16, "bold", COLORS.text));
  appendFill(split, qCard);
  for (const row of [
    "4:00 PM — Ahmed Kamal (In-Clinic) • In Room • ✓ Brief Reviewed",
    "4:15 PM — Nourhan Adel (In-Clinic) • Waiting • ✓ Brief Reviewed",
    "4:30 PM — Salma Hassan (In-Clinic) • Confirmed • Review Brief →",
    "5:15 PM — Hoda Mahmoud (Video Consult) • Confirmed • Caregiver"
  ]) {
    const r = makeAutoFrame("Queue Row", "HORIZONTAL", 8, 12, COLORS.bg, 10, COLORS.border);
    r.appendChild(makeText(row, 13, "medium", COLORS.text));
    appendFill(qCard, r);
  }

  const brief = makeAutoFrame("Pre-Visit Brief Inspector", "VERTICAL", 10, 20, COLORS.card, 16, COLORS.primary);
  brief.counterAxisSizingMode = "FIXED";
  brief.resize(460, 100);
  brief.primaryAxisSizingMode = "AUTO";
  brief.appendChild(makePill("Synced from CareCalm Mobile App", COLORS.primarySoft, COLORS.primaryDark));
  brief.appendChild(makeText("Salma Hassan (Age 29) — 4:30 PM", 17, "bold", COLORS.text));
  brief.appendChild(makeText("Primary Area: Head & Sinus • Duration: 2–4 days • Impact: Moderate", 13, "regular", COLORS.muted, 420));
  brief.appendChild(makePill("Allergies: Penicillin (mild rash), Seasonal pollen", COLORS.warningSoft, COLORS.warning));
  brief.appendChild(makeText("Notes: Using saline spray; zero emergency red flags.", 13, "regular", COLORS.text, 420));
  brief.appendChild(makeButton("Mark Brief Reviewed & Notify Patient", true, 420));
  split.appendChild(brief);

  // Bottom Row: Slot Availability + 7-Day Wait Time Bar Chart
  const bottomRow = makeAutoFrame("Slots & Analytics Row", "HORIZONTAL", 20, 0, null, 0, null);
  appendFill(dash, bottomRow);

  const slotsCard = makeAutoFrame("Today's Slot Control", "VERTICAL", 12, 20, COLORS.card, 16, COLORS.border);
  slotsCard.counterAxisSizingMode = "FIXED";
  slotsCard.resize(460, 100);
  slotsCard.primaryAxisSizingMode = "AUTO";
  slotsCard.appendChild(makeText("Slot Availability (Syncs Instantly to App)", 15, "bold", COLORS.text));
  const slotPills = makeAutoFrame("Slot Pills", "HORIZONTAL", 8, 0, null, 0, null);
  slotPills.appendChild(makePill("4:30 PM Booked", COLORS.bg, COLORS.muted));
  slotPills.appendChild(makePill("5:45 PM Open ✓", COLORS.primarySoft, COLORS.primaryDark));
  slotPills.appendChild(makePill("6:15 PM Open ✓", COLORS.primarySoft, COLORS.primaryDark));
  slotsCard.appendChild(slotPills);
  slotsCard.appendChild(makeText("Click any slot in the web dashboard to block or reopen live booking.", 12, "regular", COLORS.muted, 420));
  bottomRow.appendChild(slotsCard);

  const chartCard = makeAutoFrame("7-Day Wait-Time Analytics", "VERTICAL", 12, 20, COLORS.card, 16, COLORS.border);
  appendFill(bottomRow, chartCard);
  const cHead = makeAutoFrame("Chart Header", "HORIZONTAL", 8, 0, null, 0, null);
  cHead.primaryAxisAlignItems = "SPACE_BETWEEN";
  cHead.appendChild(makeText("Clinic Wait-Time Trend (Target ≤ 12 mins)", 15, "bold", COLORS.text));
  cHead.appendChild(makePill("Avg 8 mins Today", COLORS.successSoft, COLORS.success));
  appendFill(chartCard, cHead);

  const barsRow = makeAutoFrame("Bar Chart", "HORIZONTAL", 24, 8, COLORS.bg, 12, COLORS.border);
  barsRow.counterAxisAlignItems = "MAX";
  appendFill(chartCard, barsRow);
  for (const [day, mins, h] of [
    ["Sat", "11m", 66], ["Sun", "14m", 82], ["Mon", "9m", 54],
    ["Tue", "12m", 70], ["Wed", "8m", 48], ["Thu", "10m", 60], ["Today", "8m", 48]
  ]) {
    const col = makeAutoFrame(day, "VERTICAL", 4, 0, null, 0, null);
    col.counterAxisAlignItems = "CENTER";
    col.appendChild(makeText(mins, 12, "bold", COLORS.text));
    const bar = figma.createRectangle();
    bar.resize(44, h);
    bar.cornerRadius = 6;
    bar.fills = solid(day === "Today" ? COLORS.success : COLORS.primary);
    col.appendChild(bar);
    col.appendChild(makeText(day, 12, "regular", COLORS.muted));
    barsRow.appendChild(col);
  }

  page.appendChild(dash);

  // --- Frame 2: Landscape Landing Page ---
  const land = makeDesktopFrame("Product Landing Page — Landscape (1440×900)", 1520, 0);
  const nav = makeAutoFrame("Top Nav", "HORIZONTAL", 24, 0, null, 0, null);
  nav.primaryAxisAlignItems = "SPACE_BETWEEN";
  nav.counterAxisAlignItems = "CENTER";
  nav.appendChild(makeText("CareCalm", 22, "bold", COLORS.primary));
  nav.appendChild(makeText("For Patients   •   Symptom Guide   •   For Clinics   •   Trust & Safety", 14, "medium", COLORS.muted));
  const bNavDemo = makeButton("Open Clinic Dashboard →", true, 230);
  nav.appendChild(bNavDemo);
  appendFill(land, nav);
  queueLink(bNavDemo, dash);

  const hero = makeAutoFrame("Hero Split", "HORIZONTAL", 40, 32, COLORS.card, 24, COLORS.border);
  appendFill(land, hero);

  const heroLeft = makeAutoFrame("Hero Copy", "VERTICAL", 16, 0, null, 0, null);
  heroLeft.appendChild(makePill("UX/UI Healthcare Ecosystem • Mobile + Clinic Sync", COLORS.primarySoft, COLORS.primaryDark));
  heroLeft.appendChild(makeText("Healthcare booking designed for calm, not guesswork.", 42, "bold", COLORS.text, 640));
  heroLeft.appendChild(makeText("Bridge uncertain symptoms to syndicate-verified, punctual specialists—while clinics review 30-second Pre-Visit Briefs and sync live queues.", 15, "regular", COLORS.muted, 600));
  const ctaRow = makeAutoFrame("CTAs", "HORIZONTAL", 12, 0, null, 0, null);
  const bTryDash = makeButton("Try Clinic Dashboard Live →", true, 240);
  ctaRow.appendChild(bTryDash);
  ctaRow.appendChild(makeButton("Explore 18 Mobile Screens", false, 220));
  heroLeft.appendChild(ctaRow);
  appendFill(hero, heroLeft);
  queueLink(bTryDash, dash);

  const heroRight = makeAutoFrame("USP Preview Card", "VERTICAL", 12, 24, COLORS.bg, 20, COLORS.border);
  heroRight.counterAxisSizingMode = "FIXED";
  heroRight.resize(500, 100);
  heroRight.primaryAxisSizingMode = "AUTO";
  heroRight.appendChild(makeText("Closed-Loop Care Experience", 16, "bold", COLORS.text));
  heroRight.appendChild(makePill("1. Calm 4-Step Symptom-to-Specialty Triage", COLORS.primarySoft, COLORS.primaryDark));
  heroRight.appendChild(makePill("2. Audited Wait Times & Verified Credentials", COLORS.successSoft, COLORS.success));
  heroRight.appendChild(makePill("3. Real-Time Clinic Queue & Pre-Visit Brief Sync", COLORS.card, COLORS.text));
  heroRight.appendChild(makeText("< 60s booking • ~10 min audited wait • 100% verified clinics", 13, "medium", COLORS.muted, 440));
  hero.appendChild(heroRight);

  // Bottom 2-Column Stakeholder Value Strip
  const valueRow = makeAutoFrame("Dual Stakeholder Value", "HORIZONTAL", 20, 0, null, 0, null);
  appendFill(land, valueRow);

  const vPat = makeAutoFrame("For Patients & Families", "VERTICAL", 8, 24, COLORS.card, 18, COLORS.border);
  vPat.appendChild(makePill("FOR PATIENTS & CAREGIVERS", COLORS.primarySoft, COLORS.primaryDark));
  vPat.appendChild(makeText("Trustworthy care without waiting-room anxiety", 18, "bold", COLORS.text));
  vPat.appendChild(makeText("• Switch effortlessly between Self & Elderly Parent / Child profiles.\n• Audited wait times and transparent fees—zero promo noise.\n• Clear ER 123 escalation whenever red-flag symptoms appear.", 13, "regular", COLORS.muted, 580));
  appendFill(valueRow, vPat);

  const vDoc = makeAutoFrame("For Doctors & Clinics", "VERTICAL", 8, 24, COLORS.card, 18, COLORS.border);
  vDoc.appendChild(makePill("FOR DOCTORS & CLINICS", COLORS.successSoft, COLORS.success));
  vDoc.appendChild(makeText("Prepared consultations & smoother clinic flow", 18, "bold", COLORS.text));
  vDoc.appendChild(makeText("• Read a structured 30-second Pre-Visit Brief before patients enter.\n• Cut lobby crowding and no-shows with 1-click Live Queue sync.\n• Earn a Verified Punctuality Badge that boosts clinic bookings.", 13, "regular", COLORS.muted, 580));
  appendFill(valueRow, vDoc);

  page.appendChild(land);

  try {
    page.flowStartingPoints = [
      { nodeId: land.id, name: "CareCalm Landing → Clinic Dashboard" }
    ];
  } catch (e) {}

  return page;
}

async function main() {
  await loadFontsSafe();
  await createPaintStyles();

  // Remember previous CareCalm plugin pages so we can replace them cleanly after creating v2.0
  const oldPluginNames = new Set([
    "00 — User Flow & Information Architecture",
    "01 — CareCalm Design System",
    "02 — Patient Mobile App (390×844)",
    "02 — Lo-Fi Wireframes (390×844)",
    "03 — Patient Mobile App Hi-Fi (18 Screens)",
    "03 — Clinic Dashboard & Landscape Landing (1440×900)",
    "04 — Clinic Dashboard & Landscape Landing (1440×900)"
  ]);
  const oldPages = figma.root.children.filter(p => oldPluginNames.has(p.name));

  buildUserFlowAndIAPage();
  buildDesignSystemPage();
  buildWireframesPage();
  const mobilePage = buildMobileAppPage();
  buildDesktopEcosystemPage();

  const linkedCount = await applyPrototypeLinks();
  await figma.setCurrentPageAsync(mobilePage);

  // Clean up previous plugin run pages safely now that new currentPage is active
  for (const op of oldPages) {
    try {
      if (op.id !== mobilePage.id) op.remove();
    } catch (e) {}
  }

  figma.viewport.scrollAndZoomIntoView(mobilePage.children);
  figma.notify("CareCalm v2.0 Ready! 5 Pages, 18 Mobile Screens, Wireframes, Flows & " + linkedCount + " Prototype Links!");
  figma.closePlugin();
}

main().catch(err => {
  figma.notify("Error: " + String(err));
  figma.closePlugin();
});
