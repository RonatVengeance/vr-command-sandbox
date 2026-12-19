# VR Command Sandbox

A separate copy of VR Command for testing changes. It runs on its own with made-up
sample data and has **no connection** to the live app, its Supabase database,
QuickBooks, email, texts or push notifications.

## Run it

```bash
npm install
npm run dev        # http://localhost:3100
```

Sign in with any password:

- `owner@sandbox.test` (or any other email) → Owner / Admin
- `alex@sandbox.test`, `marcus@sandbox.test`, … → Technician view

Changes you make are saved to `.data/db.json`. Use **Reset sample data** on the Home
page (or delete `.data/`) to start fresh. On a hosted preview the disk is read-only,
so changes are kept in memory only and reset when the server restarts.

## How it was built

Rebuilt from what the live app shows in a browser (screens, layout, wording and its
public stylesheet tokens, fonts and logo). The live app's source code, database and
server logic were not available, so those are re-created by hand.

## Where it only approximates the live app

- **Data:** all customers, cars, staff, leads and numbers are fake. Field names and
  stage lists match what the screens show; the real database schema is unknown.
- **Sign-in:** fake. No Supabase auth, password reset or invite emails.
- **QuickBooks:** not connected. Invoice balances, POs, "Add to QuickBooks",
  "Create PO" and "Enter bill" are sample numbers or disabled.
- **Ask VR:** answers simple questions from the sample data; it doesn't call an AI.
- **Messages / Texts / Notifications:** nothing is sent. Inbox screens are a best guess
  (they weren't opened on the live app so nothing got marked as read).
- **Photos:** picking photos only bumps a count; files aren't stored.
- **Forecast:** no drag and drop; set a build date and tech on the job instead.
- **Pay sheet / efficiency math:** simplified, using sample rates and time clock.
- **Not filled in yet:** Reports tabs other than Overview, most Admin meeting slides,
  VR Family chat/members/profile, garage Updates/Photos/Dyno/Documents/Invoices tabs,
  build process form, customer Edit, Proposals, garage feedback, Terms page.
- **Customer-facing app:** only the staff "view garage as customer" screens are copied.
