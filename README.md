# CareCalm — Healthcare Appointment & Symptom Checker UX/UI Case Study

A complete **Individual UX/UI Case Study Ecosystem** focused on **trust, clarity, and reducing anxiety** in healthcare experiences:
- **Patient Mobile App** (all 19 Section 6 Core, Symptom Checker & Supporting screens + Lo-Fi/Hi-Fi toggle)
- **Doctor / Clinic Dashboard (Landscape)** (live queue control, 30-second Pre-Visit Symptom Briefs, wait-time analytics)
- **Landscape Product Landing Page**
- **Figma Auto-Builder Plugin** (`figma-plugin/`) to generate editable Frames, Auto Layout components, and Color Styles directly inside **Figma Desktop**
- **UX Case Study Workbook** (`docs/healthcare_ux_case_study_workbook.md`) + **Interactive UX Board**

---

## 1. تشغيل الـ Figma Plugin على جهازك (30 ثانية)

1. نزّل المشروع على جهازك:
   - اضغط **Code → Download ZIP** وفك الضغط، أو شغّل:
     ```bash
     git clone https://github.com/abdogad132-coder/carecalm-healthcare-ux-ui.git
     ```
2. افتح تطبيق **Figma Desktop** (لازم نسخة الديسكتوب عشان تدعم Local Development Plugins)، وافتح ملف تصميم جديد فاضي.
3. من القائمة العلوية اختر:
   **Plugins → Development → Import plugin from manifest...**
4. اختار الملف:
   `figma-plugin/manifest.json`
5. بعد الاستيراد، شغّل الإضافة من:
   **Plugins → Development → CareCalm UI/UX Auto-Builder**

### الإضافة (v2.0) هتولّدلك أوتوماتيك جوه Figma:
- **Local Color Styles** (`CareCalm/Brand/*`, `Surface/*`, `Text/*`, `Semantic/*`)
- صفحة **`00 — User Flow & Information Architecture`** (خريطة الـ User Flow + الـ Sitemap كعناصر Vector قابلة للتعديل)
- صفحة **`01 — CareCalm Design System`** (باليت الألوان + مقياس الخطوط + الكارت الموثّق للدكتور والأزرار)
- صفحة **`02 — Lo-Fi Wireframes (390×844)`** (6 شاشات Wireframes رمادية مع ملاحظات UX Rationale فوق كل شاشة)
- صفحة **`03 — Patient Mobile App Hi-Fi (18 Screens)`** (**الـ 18 شاشة كاملة** مع شريط التنقل السفلي و **74 توصيلة Prototype تفاعلية** — اضغط زر **Play ▶** فوق على اليمين وجرّب التطبيق فورًا!)
- صفحة **`04 — Clinic Dashboard & Landscape Landing (1440×900)`** (الداشبورد الكامل بالرسم البياني + صفحة الهبوط العرضية موصّلة بـ Prototype)

> تقدر كمان تستورد `figma-plugin/carecalm-tokens.json` في **Tokens Studio** أو تستخدم `assets/carecalm-user-flow-figma.svg` كـ SVG منفصل.

---

## 2. فتح البروتوتايبس التفاعلية على المتصفح

افتح الملف **`prototypes/index.html`** مباشرة في Chrome / Edge / Safari (مش محتاج سيرفر أو تثبيت أي مكتبات):
- `prototypes/carecalm_mobile_prototype.html` — تطبيق الموبايل التفاعلي (مع زر **Lo-Fi Wireframe / Hi-Fi UI** وشرح الـ UX لكل شاشة).
- `prototypes/carecalm_clinic_and_landing.html` — **Clinic Dashboard** + **Landing Page** + **Design System**.
- `prototypes/carecalm_ux_board.html` — بورد الـ **Persona**، **Crazy 8**، خريطة **User Flow**، وحاسبة **Usability Testing**.

---

## 3. برزنتيشن الـ Case Study على Canva
- رابط التعديل: https://www.canva.com/d/RTLRNnwtYqWxgTQ
- رابط المعاينة: https://www.canva.com/d/gEEVLEIdtZ20k2a

---

## 4. هيكل المشروع

```text
carecalm-healthcare-ux-ui/
├── README.md
├── figma-plugin/
│   ├── manifest.json
│   ├── code.js
│   └── carecalm-tokens.json
├── docs/
│   └── healthcare_ux_case_study_workbook.md
├── prototypes/
│   ├── index.html
│   ├── carecalm_mobile_prototype.html
│   ├── carecalm_clinic_and_landing.html
│   └── carecalm_ux_board.html
└── assets/
    └── carecalm-user-flow-figma.svg
```
