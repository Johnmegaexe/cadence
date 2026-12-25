# Cadence — Calm, Effortless To-Do List PWA

**Cadence** is a single-page To-Do List web application and installable Progressive Web App (PWA) crafted with an Apple + Google Antigravity-inspired design language. It runs with **zero paid services** using **Supabase** (Auth, Postgres, Row Level Security, Realtime) and **Cloudflare Workers Static Assets**.

---

## What Was Built

### Core Requirements
- **Authentication**: Sign up, log in, log out, persistent sessions across refreshes, strict route protection (signed-out visitors are redirected to `/login` and cannot see or reach any list data), and clear validation/error banners for wrong credentials, duplicate accounts, and empty fields.
- **Lists**: Create lists with custom color dots, click-to-rename inline, delete with an accessible confirmation dialog, drag-and-drop list reordering, and strict per-user ownership.
- **Items**: Add, inline-edit, toggle done / not done (with tactile animated checkmark, strikethrough, and separate collapsible **Completed** section), delete (with **Undo** toast), and live **open item count** on every list and sidebar badge.
- **Server-Side Persistence & Isolation**: All accounts, lists, and tasks live in Supabase Postgres with **non-recursive Row Level Security (RLS)** so one user can never read or modify another user's data—even via direct REST calls or URL tampering.

### Stretch Goals & Extra Craft
- **Task Detail Modal**: Click a task's name to open a full record — rename, rich notes (auto-saved on blur), due date, priority, status, list, created/completed timestamps, and a two-step delete. Hovering a task instead reveals a **pen icon** for fast inline renaming, so the two actions never collide.
- **Add to Calendar**: Any task with a due date can be pushed to **Google Calendar**, **Outlook Web**, or downloaded as a standards-compliant **`.ics`** file (RFC 5545 escaping + line folding, end-exclusive all-day range, 9-hour reminder) for Apple Calendar and everything else.
- **Due Dates & Overdue Highlighting**: Timezone-safe date dropdown with quick presets (`Today`, `Tomorrow`, `Weekend`, `Next week`) and a full month calendar grid, with coral/rose highlighting for overdue open items.
- **Priority Dropdown**: Every task row in both List and Table view carries a real priority (severity) menu — `High`, `Medium`, `Low`, `None` — instead of click-to-cycle guessing.
- **Profile & Settings**: A tabbed account centre reachable from the sidebar or the mobile header avatar — display name, email, workspace stats, theme (Light / Dark / System), default task layout, avatar colour, password change, install, and sign-out.
- **Native-feeling Mobile Sheets**: Below `sm`, every dropdown and modal becomes a portalled bottom sheet with a grabber, flick-down-to-dismiss, background scroll lock, and home-indicator safe-area padding. Dropdowns are portalled on desktop too, so they can never be clipped by a scrolling table or a swipeable row.
- **Smart Natural Quick-Add**: Type `"Finalize slides tomorrow !high"` to auto-detect due date & priority chips inline as you type.
- **Drag-and-Drop on Desktop & Mobile**: Powered by `@dnd-kit` with dedicated grip handles (`touch-none` only on the handle so phone vertical scroll stays smooth) across both **List** and **Table** views, persisted atomically via Postgres RPCs.
- **Table View (Asana/ClickUp/Jira-style)**: Switch between serene **List** view and structured **Table** view with sortable columns and row reshuffling.
- **Filters & Clear Completed**: Apple-style segmented filter (`All` | `Open` | `Done`), instant search, sort selector (`Manual`, `Due date`, `Priority`, `Newest`), and one-click **Clear completed** with Undo.
- **Zen Focus Mode (`F`)**: Full-screen frosted spotlight displaying your top open task with a circular 25m / 15m / 5m flow timer and **Complete & Next**.
- **Momentum Ring**: Animated SVG progress ring beside every list title showing completion progress in real time.
- **Command Palette (`⌘K` / `Ctrl+K`)**: Keyboard-first quick switcher for lists, views, Focus Mode, and Dark Mode.
- **List Sharing**: Share any list by email as `Can edit` or `View only`, backed by secure Postgres RPCs.
- **Mobile Swipe Gestures**: Swipe right to complete/reopen or swipe left to delete on touchscreens, plus an ergonomic bottom Quick-Add Dock.
- **Dark Mode**: Class-based Light / Dark / System theme with no white flash on reload.
- **Installable PWA**: Web manifest, custom PNG icons (192, 512, maskable, Apple Touch Icon), production-only Service Worker (static assets only—never caches auth/API data), and an in-app Install button + iOS Safari guide.
- **Password Reset & Optional OAuth**: Full `/forgot-password` and `/reset-password` flows, plus optional Google/GitHub sign-in toggled by `VITE_ENABLE_OAUTH=true`.
- **Automated Tests & CI**: Vitest + React Testing Library suite and GitHub Actions workflow (`.github/workflows/ci.yml`).

---

## Tech Stack & Hosting

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript 5, Vite 6, Tailwind CSS v4 |
| Drag & Drop | `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` |
| Auth & Database | Supabase Auth + Postgres + Row Level Security + Realtime |
| Hosting | Cloudflare Workers (Static Assets with SPA fallback, free tier) |
| Testing & CI | Vitest, React Testing Library, jsdom, GitHub Actions |

---

## Quick Start (Local Development)

### 1. Clone & install
```bash
git clone <YOUR_REPO_URL>
cd to-do-list
npm install
```

### 2. Configure Supabase (Free Tier — ~3 minutes)
1. Create a new project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New Query**, paste the full contents of [`supabase/schema.sql`](./supabase/schema.sql), and click **Run**.
3. **No custom email domain workaround**: Open **Authentication → Providers → Email** and turn **Confirm email** **OFF**. New users can now sign up and log in immediately with email + password without configuring an email provider.
   - *(Optional)* To enable real password-reset emails later using your Gmail: in **Authentication → SMTP Settings**, configure `smtp.gmail.com` (port `465`, SSL), your Gmail address, and a Google **App Password**.
4. Open **Project Settings → API** and copy your **Project URL** and **anon public key**.

### 3. Add environment variables
```bash
cp .env.example .env.local
```
Update `.env.local`:
```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
VITE_ENABLE_OAUTH=false
```

### 4. Seed the Judge Test Account (optional)
```bash
npm run seed
```
This creates/verifies the judge test account (`judge@cadence.app` / `CadenceJudge2026!`) and populates 3 realistic lists (`Product Launch`, `Personal Focus`, `Weekend Errands`) with open, completed, due-today, and overdue tasks.

### 5. Run locally
```bash
npm run dev
```

*(Note: To preview the UI locally without Supabase credentials yet, run with `VITE_DEV_MOCK=true` in `.env.local`. Production builds never use mock mode—they require real Supabase variables.)*

---

## Deploy to Cloudflare Workers (Free Tier)

### Option A — Automatic Git Deploy (Recommended)
1. Push this repo to GitHub.
2. In the Cloudflare Dashboard, go to **Workers & Pages → Create → Import a repository**.
3. Set:
   - **Build command**: `npm run build`
   - **Deploy command**: `npx wrangler deploy` (uses the included `wrangler.jsonc`)
   - **Environment variables (Build)**: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
4. Deploy! You'll get a live HTTPS `https://cadence-todo.<your-subdomain>.workers.dev` URL immediately.
5. In Supabase **Authentication → URL Configuration**, add your live `*.workers.dev` URL to **Site URL** and **Redirect URLs**.

### Option B — CLI Deploy
```bash
npm run deploy
```

---

## Verification Scripts

```bash
npm run typecheck   # TypeScript strict check
npm run lint        # ESLint
npm run test        # Vitest unit & integration suite
npm run build       # Production Vite build
npm run icons       # Regenerate PWA PNG icons from scripts/generate-icons.mjs
```

---

## Submission Deliverables Checklist

- **Live URL**: `https://cadence-todo.<your-subdomain>.workers.dev` *(update after deploying)*
- **Repository**: `<YOUR_GITHUB_REPO_URL>` *(update after pushing)*
- **Test Account**:
  - **Email**: `judge@cadence.app`
  - **Password**: `CadenceJudge2026!`
  *(run `npm run seed` once against your live Supabase project)*

---

## Known Issues & Trade-Offs

- **Email confirmation & password reset**: Because no custom domain SMTP is configured on the free tier, Supabase's **Confirm email** toggle is recommended **OFF** for frictionless judge testing. Password reset UI (`/forgot-password` & `/reset-password`) is fully wired and works once SMTP (e.g., Gmail App Password) is connected in Supabase Dashboard.
- **Sharing lookup**: Collaborators must already have a Cadence account before being invited by email (`share_list_by_email` RPC).
- **Offline writes**: The Service Worker caches static app assets so Cadence launches instantly offline, but task mutations require an active connection to Supabase Postgres to guarantee server-side consistency.
