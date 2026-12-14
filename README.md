# Community Meals KMS — The Salvation Army (Butler, PA)

**Kitchen Management System (KMS) and Operations Suite for The Salvation Army Butler Worship & Service Center (313 W. Cunningham St., Butler, PA).**

Built to support commercial culinary standards and ServSafe / HACCP food safety routines, this zero-build web application unifies multi-zone inventory tracking, menu-driven prep pulls, recipe portion scaling, vendor purchase orders, receiving & donation receipts, safety & sanitation logs, and operational reporting.

---

## Live Deployment & Schedule

- **Live App:** https://quintessential-baker.github.io/salvation-army-kms/
- **Architecture:** Vanilla ES6+ JavaScript modules (`index.html` + `js/` + `js/views/`), Tailwind CSS (CDN), Chart.js, QRCode.js, and html5-qrcode with Supabase cloud sync and `localStorage` fallback.
- **Operating Schedule:**
  - **Lunch Service:** Monday, Tuesday, Wednesday, and Friday (11:30 AM – 12:30 PM; standard shift 8:30 AM – 2:30 PM)
  - **Prep, Inventory & Admin:** Thursday

---

## Core Modules & Workflows

- **Dashboard & Alerts (`js/views/dashboard.js`):** Shift overview, active announcements, and low-stock / operational alerts.
- **Living Stock (`js/views/stock.js`):** On-hand quantities, par levels, units, and storage zones without price clutter on stock cards.
- **Orders & POs (`js/views/orders.js`):** Menu + par order suggestions across daily, weekly, and monthly horizons, consolidated vendor requests, and manager approval/routing.
- **PO Check-In & Donations (`js/views/receive.js`):** Delivery check-in with pack conversions, catch-weight handling, and in-kind donation intake/receipts.
- **Menu & Next-Day Prep (`js/views/menu.js`, `js/views/prep.js`):** Calendar meal planning, portion scaling, next-day pull lists, shortage alerts, and shift closeout steps.
- **Recipes (`js/views/recipes.js`):** Portion scaling, allergen visibility, and printable recipe sheets.
- **Food Safety, Storage & Checklists (`js/views/safety.js`, `js/views/storage.js`, `js/views/checklists.js`):** Temperature logs (`41°F–135°F` danger zone, cold hold `≤ 41°F`, hot hold `≥ 135°F`, cook/reheat `≥ 165°F`, 2-stage cooling `135°F → 70°F` in 2h and `≤ 41°F` within 6h), 3-compartment sink wash/rinse/sanitize/air-dry workflow, Day-Dot FIFO labels (up to 7 days refrigerated), and daily/weekly/monthly checklists.
- **Forecasting, Records, Reports, Users & Help (`js/views/forecasting.js`, `js/views/records.js`, `js/views/report.js`, `js/views/users.js`, `js/views/help.js`):** Attendance tracking & forecasting, store-use / waste / spoilage logs & blind physical audits, management reports, PIN/role access, and guided help/training.

---

## Local Preview & Deployment

Serve over HTTP (required for ES modules rather than `file://`):

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000` in your browser. Pushing to `main` updates GitHub Pages (and any connected hosting project).

### iPhone, iPad & Android app

The same code ships as a native app (offline use, native camera scanner, push notifications) through Capacitor. Run `npm install`, then `npm run ios` on a Mac with Xcode. Full step-by-step setup, push notification keys, TestFlight and App Store release: [`docs/IOS_APP_SETUP.md`](./docs/IOS_APP_SETUP.md).

---

## Documentation & Security

- [`docs/OPERATIONS_QUICKSTART.md`](./docs/OPERATIONS_QUICKSTART.md) — Daily shift and routine kitchen guide
- [`docs/KITCHEN_HANDBOOK_AND_SOPS.md`](./docs/KITCHEN_HANDBOOK_AND_SOPS.md) — Food safety, labeling, storage, and ordering SOPs
- [`docs/SUPABASE_SETUP.md`](./docs/SUPABASE_SETUP.md) — Database schema and configuration notes
- [`docs/IOS_APP_SETUP.md`](./docs/IOS_APP_SETUP.md) — iPhone / iPad app build, push notifications, TestFlight & App Store
- [`SECURITY.md`](./SECURITY.md) — Client key and PIN/account security guidelines
- [`LICENSE`](./LICENSE) & [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md) — Licensing and third-party notices
