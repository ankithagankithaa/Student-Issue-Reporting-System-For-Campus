# Student Issue Reporting System For Campus

A 3-phase student issue reporting system, built as a static site (no backend/server needed).

## Phases

1. **Report** (`report.html`) — students submit a problem: title, description, category, location, urgency, and optional name/contact.
2. **Community Board** (`board.html`) — everyone can browse all reports, search, filter by status/category, sort, and upvote issues that affect them too.
3. **Admin Desk** (`admin.html`) — facilities staff sign in, review the full queue, change ticket status, leave a note that shows up on the public board, and delete resolved/duplicate tickets.

## Running it

No build step, no server required.

1. Unzip the folder.
2. Open `index.html` directly in a browser (double-click it), **or** for the smoothest experience serve it locally:
   ```
   cd "Folder-name"
   python3 -m http.server 8000
   ```
   then visit `http://localhost:8000`.

## Data & the admin passcode

- All data lives in the browser's `localStorage`, under the key `campusfix_issues_v1`. It comes pre-seeded with 6 sample tickets so the board and admin desk aren't empty on first load.
- The admin desk is locked behind a **demo-only** client-side passcode: `campus123` (see `js/store.js`, `ADMIN_CODE`). This is intentionally simple for a student project — it is **not** real authentication. For a production version, swap this for a real backend with hashed credentials and server-side sessions.
- Clearing your browser's site data / localStorage resets everything back to the seed data.

## Structure

```
campusfix/
├── index.html          # landing page / overview of the 3 phases
├── report.html         # Phase 01 — report form
├── board.html           # Phase 02 — public board
├── admin.html            # Phase 03 — admin desk (passcode gated)
├── css/
│   └── style.css       # full design system (tokens, components)
└── js/
    ├── store.js         # localStorage data layer, shared by all pages
    ├── ui.js             # toast helper
    ├── report.js        # report form logic
    ├── board.js          # board rendering/filtering/voting
    └── admin.js          # admin table, status updates, notes, delete
```

## Extending it to a real backend

To move this from a demo to production:
- Replace the functions in `js/store.js` (`all`, `addIssue`, `updateIssue`, `deleteIssue`, `toggleVote`) with `fetch()` calls to a real API.
- Replace the passcode gate in `admin.html`/`js/admin.js` with real login (e.g. institutional SSO) and server-side session/role checks.
- Add image upload support to the report form for photo evidence.
- Add email/push notifications when a ticket's status changes.

## Design notes

The visual language borrows from the physical paperwork of a campus facilities office — every report renders as a ticket with a perforated edge and a rubber-stamp status mark (Open / In Progress / Resolved), echoing the old hall-pass-and-binder system this replaces. Typography pairs a collegiate serif (Fraunces) for headings with a clean sans (Inter) for body text and a monospace (IBM Plex Mono) for ticket IDs and labels, reinforcing the "official form" feel.
