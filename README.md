# InventoryBox

InventoryBox is a personal dashboard web application for managing daily-use items, notes, expenses, and monthly bills in one place.

This project is both a real personal-use app and a portfolio project.

## Tech Stack

- Next.js 16 App Router
- TypeScript
- Tailwind CSS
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
- Placeholder pages for:
  - `/items`
  - `/notes`
  - `/expenses`
  - `/bills`
  - `/settings`
- Tailwind global setup through `src/app/globals.css`
- Root App Router layout through `src/app/layout.tsx`
- Mobile dev access configured in `next.config.ts`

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
    notes/
      page.tsx
    expenses/
      page.tsx
    bills/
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

  types/
    item.ts
    note.ts
    expense.ts
    bill.ts

  proxy.ts
```

## What Works Now

- User can open `/login`.
- User can login with `APP_PASSWORD`.
- Auth cookie is set after login.
- Protected pages redirect to `/login` when not authenticated.
- Dashboard loads after login.
- Logout clears the auth cookie and returns to `/login`.
- `/items`, `/notes`, `/expenses`, `/bills`, and `/settings` no longer crash because each page has a default React component.

## Next Steps

Recommended order:

1. Build the full `/items` page with mock data.
2. Add item form UI: name, category, quantity, unit, price, status, note.
3. Add shared dashboard layout/navigation for protected pages.
4. Move mock data into `src/data/`.
5. Build `/notes` with mock data and note form.
6. Build `/expenses` with mock data and monthly summary.
7. Build `/bills` with mock data and paid/unpaid status.
8. Add Google Apps Script API or Google Sheet integration.
9. Connect text data to Google Sheet.
10. Connect image/file upload to Google Drive.
11. Deploy to Vercel.
12. Add Vercel Environment Variables.

## Google Drive / Sheet Plan

Recommended Google Drive structure:

```txt
InventoryBox
├── database
│   └── InventoryBox Database
│       ├── tab: items
│       ├── tab: notes
│       ├── tab: expenses
│       └── tab: bills
└── uploads
```

Recommended sheet tabs:

```txt
items
notes
expenses
bills
```

The app should store text data in Google Sheet and store only image/file IDs or URLs in the sheet. Actual image files should live in Google Drive.

## Verification

Last checked:

```bash
npm run lint
```

Status: passing.
