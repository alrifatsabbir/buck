# Buck

A private, offline-first bucket list. There is no account, login, signup, application server, or remote database. Ideas are stored in IndexedDB in the user's browser profile.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000/` for the landing page or `http://localhost:3000/console/` for your list. Data is saved by that browser on that device. Use **Data → Download backup** before clearing browser data or moving to a different device. Backups are plain JSON files and should be kept somewhere private.

## Build and publish

```bash
npm run build
```

Next.js writes a static site to `out/`, including the landing page at `/` and the app at `/console/`. Publish that directory to any static HTTPS host. HTTPS (or localhost during development) is required for service workers. Open the published app once while online so both page shells and their assets can be cached before using either route offline. The install flow opens the app at `/console/`.

## Product and engineering blueprint

- [Product requirements](docs/PRD.md)
- [System architecture and stack](docs/SYSTEM_ARCHITECTURE.md)
- [Interface and design system](docs/DESIGN_SYSTEM.md)
- [Delivery model and release plan](docs/DELIVERY_MODEL.md)

## Important storage limit

The app requests persistent browser storage where supported, but no web app can guarantee that browser data will remain forever. Users can clear site data, lose or replace a device, or use a browser that removes local data. There is no automatic cloud copy or cross-device sync. Exported backups are the recovery path.
