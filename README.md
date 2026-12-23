# Canvas Radar

Never miss a Canvas deadline — including ones that move.

Canvas Radar is a Chrome extension that watches your Canvas assignments and makes
sure new or changed deadlines never slip past you.

## Why

Canvas has a calendar and notifications, but students still miss deadlines:
notifications get buried, and when a professor posts a new assignment or moves a
due date, nothing clearly tells you it changed. Canvas Radar fixes that.

## Features

- **Live badge** — toolbar count of unsubmitted work due in the next 48 hours;
  red when something is due in under 6 hours or overdue.
- **One popup** — overdue, due today, due tomorrow, and the next 7 days across
  all courses, with countdowns and points. Click any item to open it in Canvas.
- **"What changed" alerts** — notified when a new assignment is posted or a
  deadline is added or moved, with old → new dates.
- **Smart reminders** — 48h, 24h, and 3h before unsubmitted work is due, with
  quiet hours. Submitted work never nags you.
- **Any Canvas school** — enter your school's Canvas URL once. No API token;
  uses your existing Canvas login.

## Privacy

All data stays in your browser (`chrome.storage.local`). Canvas Radar only talks
to your school's Canvas site, using your existing login. No accounts, no tracking,
no data collection, no ads. Read-only: it never submits or changes anything in
Canvas. See the [privacy policy](https://nidheesh03.github.io/canvas-radar-privacy.html).

## Install

Chrome Web Store: *(link coming after review)*

Or load it manually:

1. Clone/download this repo.
2. Open `chrome://extensions`, turn on **Developer mode**.
3. **Load unpacked** → select this folder.
4. Enter your school's Canvas URL (e.g. `canvas.illinois.edu`) and connect.

## Tech

Manifest V3, vanilla HTML/CSS/JS, no build step, no dependencies. A content-script
bridge reads deadlines through your logged-in Canvas session; the service worker
handles sync, badge, change detection, and notifications.

## Built by

[Nidheesh Khandelwal](https://nidheesh03.github.io/) — UIUC, Information Sciences + Data Science.

Not affiliated with Instructure or Canvas LMS.
