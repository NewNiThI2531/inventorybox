# InventoryBox

InventoryBox is a personal dashboard web application for managing daily-use items, notes, expenses, and monthly bills in one place.

This project is both a real personal-use app and a portfolio project.

## Tech Stack

- Next.js 16 App Router
- TypeScript
- Tailwind CSS
- Lucide React icons
- Vercel
- Google Sheet / Google Drive planned for data storage

## Current Direction

The app is now moving away from Supabase.

Planned storage:

- Google Sheet: text data for items, notes, expenses, and bills
- Google Drive: images and file uploads
- Simple password login for personal use

## Current Status

Completed so far:

- Public landing page at `/`
- Login page at `/login`
- Simple password login with `.env.local`
- Protected routes through `src/proxy.ts`
- Logout API route
- Dashboard page at `/dashboard`
- Responsive login UI for mobile and desktop
- Responsive dashboard UI with mock data
- Items page at `/items` with mock data, summary cards, add item modal, barcode field, image preview, category donut chart, and a separate shopping list page
- Bills page at `/bills` with mock data, summary cards, add bill form, and paid/unpaid status toggle
- Notes page at `/notes` with mock notes, tasks, due date/time, in-days scheduling, to-do done toggle, and filters
- Running page at `/running` with mock run records, yearly/monthly/daily drilldown, left yearly dashboard, run type, zone, pace, monthly distance chart, add run form, and mock image import
- Workouts page at `/workouts` with mock weekly schedule, add workout form, summary cards, and planned/done/skipped status controls
- Expenses page at `/expenses` with mock expense records, add expense form, category/month filters, monthly summary, category totals, receipt image preview, and mock receipt extraction
- Placeholder pages for:
  - `/settings`
- Tailwind global setup through `src/app/globals.css`
- Root App Router layout through `src/app/layout.tsx`
- Mobile dev access configured in `next.config.ts`
- Basic Thai/English language system with a language cookie, `TH/EN` toggle, and shared dictionaries
- Mock API routes for items, notes, expenses, bills, and dashboard
- Lucide icons added to dashboard summary cards, quick links, login, logout, settings, and back navigation

## Environment Variables

Create `.env.local` locally:

```env
APP_PASSWORD="your-personal-password"
AUTH_COOKIE_NAME=inventorybox_auth
GOOGLE_SHEET_ID=
GOOGLE_DRIVE_FOLDER_ID=
```

Notes:

- `.env.local` must not be committed to GitHub.
- Put real values in Vercel Environment Variables before deploy.
- `APP_PASSWORD` should be wrapped in quotes if it contains special characters.

## How To Run Locally

Install dependencies:

```bash
npm install
```

Run on the current computer:

```bash
npm run dev
```

Open:

```txt
http://localhost:3000
```

Run for mobile testing on the same Wi-Fi:

```bash
npm run dev -- -H 0.0.0.0
```

Then open the network URL shown by Next.js, for example:

```txt
http://172.20.10.5:3000
```

## Current Project Structure

```txt
src/
  app/
    globals.css
    layout.tsx
    page.tsx
    login/
      page.tsx
    dashboard/
      page.tsx
    items/
      page.tsx
      shopping/
        page.tsx
    notes/
      page.tsx
    expenses/
      page.tsx
    bills/
      page.tsx
    running/
      page.tsx
    workouts/
      page.tsx
    settings/
      page.tsx
    api/
      login/
        route.ts
      logout/
        route.ts
      items/
        route.ts
      notes/
        route.ts
      expenses/
        route.ts
      bills/
        route.ts
      dashboard/
        route.ts

  components/
    auth/
      login-form.tsx
      login-preview-panel.tsx
      mobile-login-header.tsx
    dashboard/
      logout-button.tsx
    items/
      items-manager.tsx
      shopping-list-page.tsx
    bills/
      bills-manager.tsx
    notes/
      notes-manager.tsx
    expenses/
      expenses-manager.tsx
    running/
      running-manager.tsx
    workouts/
      workouts-manager.tsx

  data/
    mock-items.ts
    mock-bills.ts
    mock-notes.ts
    mock-expenses.ts
    mock-running.ts
    mock-workouts.ts

  types/
    item.ts
    note.ts
    expense.ts
    bill.ts
    running.ts
    workout.ts

  proxy.ts
```

## What Works Now

- User can open `/login`.
- User can switch language between Thai and English on `/login` and `/dashboard`.
- User can login with `APP_PASSWORD`.
- Auth cookie is set after login.
- Protected pages redirect to `/login` when not authenticated.
- Dashboard loads after login.
- Logout clears the auth cookie and returns to `/login`.
- `/items` shows mock item records and can add new in-memory items through a modal.
- `/items` includes mock barcode scan, local image preview, mock image auto-fill, and a donut chart by category.
- `/items` links to `/items/shopping` for a focused shopping list view.
- `/items/shopping` shows item images/placeholders and category filters, including All.
- Item mock data added in `/items` is temporarily shared with `/items/shopping` through browser localStorage.
- `/bills` shows mock monthly bills, can add new in-memory bills, and can toggle paid/unpaid status.
- `/notes` shows mock notes and tasks, can add new in-memory records, can set due date/time or due in days, and can toggle tasks done.
- `/expenses` shows mock expense records, can add new in-memory expenses, can filter by month/category, and can preview receipt images before Google Drive integration.
- `/running` shows mock run records, can add new in-memory runs, and calculates yearly/monthly/daily summaries.
- `/running` supports run type such as easy, long, tempo, interval, recovery, and race.
- `/running` stores core running fields: zone, distance, duration, pace, route, note, and optional image preview.
- `/running` includes a mock image import flow for later OCR/AI extraction from running screenshots.
- `/workouts` shows a mock weekly workout schedule, can add in-memory workouts, and can switch status between planned/done/skipped.
- `/settings` no longer crashes because it has a default React component.
- Empty API route files now return mock JSON data so production build can type check successfully.

## Next Steps

Recommended order:

1. Add shared dashboard layout/navigation for protected pages.
2. Continue moving hard-coded UI text into `src/i18n/dictionaries.ts`.
3. Replace mock barcode scan with a real camera barcode scanner.
4. Replace mock receipt/running image import with real OCR/AI extraction.
5. Add Google Apps Script API or Google Sheet integration.
6. Connect text data to Google Sheet.
7. Connect image/file upload to Google Drive.
8. Deploy to Vercel.
9. Add Vercel Environment Variables.

## Google Drive / Sheet Plan

Recommended Google Drive structure:

```txt
InventoryBox
├── database
│   └── InventoryBox Database
│       ├── tab: items
│       ├── tab: notes
│       ├── tab: expenses
│       ├── tab: bills
│       ├── tab: workouts
│       └── tab: running
└── uploads
```

Recommended sheet tabs:

```txt
items
notes
expenses
bills
workouts
running
```

Recommended `expenses` tab columns:

```txt
id
date
title
amount
category
paymentMethod
merchant
note
receiptFileId
receiptImageUrl
created_at
updated_at
```

Recommended `running` tab columns:

```txt
id
date
title
runType
distanceKm
durationMinutes
pace
zone
route
note
imageFileId
imageUrl
created_at
updated_at
```

The app should store text data in Google Sheet and store only image/file IDs or URLs in the sheet. Actual image files should live in Google Drive.

## Verification

Last checked:

```bash
npm run lint
npm run build
```

Status: passing.
