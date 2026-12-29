<div align="center">

  <img src="public/buck.svg" alt="Buck" width="72" height="72" /><br /><br />

**A private bucket list that lives entirely on your device.**

No account. No server. No cloud. No tracking. Just your list.

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-06b6d4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![PWA](https://img.shields.io/badge/PWA-ready-5a0fc8?style=flat-square)](https://web.dev/progressive-web-apps/)
[![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)](LICENSE)

</div>

---

## What is Buck?

Most apps want you to be productive. Buck just wants you to remember what matters.

It is a bucket list — for the trip you keep putting off, the skill you want to pick up, the milestone you do not want to miss. Everything stays in `IndexedDB` in your browser. Nothing leaves your device unless you export it yourself.

```
This year   →  Run a half marathon before December
Someday     →  See the northern lights
Life goal   →  Build something people actually use
Milestone   →  30th birthday trip to Japan
```

---

## Features

- **Four time horizons** — This year, Someday, Life goal, Milestone
- **Eight categories** — Explore, Create, Connect, Learn, Health, Career, Family, Everyday
- **Four statuses** — Planned, In progress, Completed, Dropped
- **Progress notes** — Timestamped log per goal, not just a checkbox
- **Calendar view** — See every goal and completion on a month grid
- **Priority + pins** — High / Medium / Low, pin what matters most
- **Offline-first PWA** — Install it, use it with no signal
- **JSON backup** — Export everything, restore anywhere, no account needed

---

## Getting started

```bash
npm install
npm run dev
```

| Route | What |
|---|---|
| `localhost:3000` | Landing page |
| `localhost:3000/console` | Your list |

---

## Deploy

```bash
npm run build
```

Outputs a fully static site to `out/`. Drop it on any HTTPS host — Vercel, Netlify, Cloudflare Pages, plain nginx. No server, no API, no database to manage.

> HTTPS is required for the service worker. Open the deployed app once while online so the shell caches before you go offline.

---

## How data works

```
Your browser
│
├── IndexedDB         ← all your goals live here, nowhere else
├── Cache Storage     ← app shell only, never your list data
│
└── JSON export       ← the only way data leaves the device
                         (you trigger it, you keep the file)
```

The app requests persistent storage on first use. A grant reduces the chance the browser auto-evicts it — but it is not a guarantee. **Export a backup before clearing browser data or switching devices.**

---

## Project structure

```
app/
├── page.tsx              Landing page
├── console/page.tsx      App shell
├── globals.css           Tokens, grid, animations
└── layout.tsx            Fonts, metadata

components/
├── bucket-list-app.tsx   List, calendar, horizon view, all dialogs
├── brand.tsx             Logo + wordmark
├── install-button.tsx    PWA install prompt
└── scroll-reveal.tsx     IntersectionObserver, TextSwap, spotlight hover

lib/
└── goal-store.ts         IndexedDB layer, backup parse/export, helpers

public/
├── buck.svg              App icon
└── sw.js                 Service worker
```

---

## Lint

```bash
npm run lint
```

---

## Docs

- [Product requirements](docs/PRD.md)
- [System architecture](docs/SYSTEM_ARCHITECTURE.md)
- [Design system](docs/DESIGN_SYSTEM.md)
- [Delivery model](docs/DELIVERY_MODEL.md)

---

<div align="center">

Made with no cloud, no account, and no tracking. Just a browser and a list.

</div>
