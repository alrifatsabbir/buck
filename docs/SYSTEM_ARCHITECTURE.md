# System architecture and technology stack

## Architecture decision

Use a local-first, static web application. There is no application API, user identity, remote database, or server-side copy of bucket-list data.

```mermaid
flowchart LR
  Browser[Browser / installed PWA]
  Static[Static Next.js files over HTTPS]
  Worker[Service worker / Cache Storage]
  Store[IndexedDB on this device]
  File[User-managed JSON backup]

  Browser -->|First load and app updates| Static
  Browser -->|Cache app shell and assets| Worker
  Browser -->|Read and write list records| Store
  Store -->|Export / validated restore| File
  File -->|Import on user action| Store
  Worker -->|Offline shell and assets| Browser
```

The static host delivers application files only. It must not receive list content. Browser storage is scoped to the app's origin and the current browser profile.

The landing page is `/`; the interactive, device-local console is `/console/`. The web manifest starts at `/console/` so an installed app opens directly to the list.

## Selected stack

| Layer | Choice | Reason |
|---|---|---|
| Framework | Next.js 16 App Router, statically exported | User preference; familiar React routing and static files without a runtime application server |
| UI | React 19 + TypeScript | Typed domain model and interactive client UI |
| Styling | Tailwind CSS 4 plus project CSS tokens | Existing installed stack; tokenized responsive styling without a runtime component framework |
| Persistence | Browser IndexedDB | Structured local records, asynchronous API, no DBMS or backend |
| Offline shell | Web App Manifest + service worker + Cache Storage | Browser-managed app file caching and offline reload support |
| Backup | Versioned JSON download/upload | Portable, user-controlled recovery without accounts |
| Hosting | Any static HTTPS host serving the generated `out/` directory | No server process or API is required |
| Tests | TypeScript, ESLint, focused browser tests for persistence/offline flows | Type safety plus validation of user-visible critical paths |

Avoid adding a global state library or ORM for the first release. React state owns the current view; `lib/goal-store.ts` is the persistence boundary.

## Runtime and data flow

1. Next.js prerenders a static app shell. The interactive app mounts in a Client Component because IndexedDB, service-worker registration, and UI events are browser APIs.
2. On mount, the client opens IndexedDB and reads entries. A loading state remains visible until the read succeeds or reports an error.
3. Create, edit, complete, delete, and restore operations write to IndexedDB first. The UI refreshes from the persisted store only after a successful transaction.
4. Search and filters run against the in-memory copy of persisted entries. No network request is made for list data.
5. The service worker precaches both static page documents, their initial Next.js assets, the manifest, and icon. Navigations use the network when available and the matching cached shell (`/` or `/console/`) when unavailable. HTML and its content-hashed assets are cached together under a versioned cache.
6. Backup export serializes current entries into a versioned JSON file. Restore validates the entire file before asking for confirmation and replacing the IndexedDB store.

## Data model

**Object store:** `goals`, keyed by `id`.

| Field | Type | Rule |
|---|---|---|
| `id` | string | Unique browser-generated identifier |
| `title` | string | Required, 1-120 characters |
| `category` | enum | `Explore`, `Create`, `Connect`, `Learn`, `Everyday` |
| `notes` | string | Optional, at most 2,000 characters |
| `targetDate` | ISO date string or empty string | Optional |
| `status` | enum | `planned` or `completed` |
| `createdAt` | ISO timestamp | Required |
| `completedAt` | ISO timestamp or `null` | Set on completion, reset when returned to planned |

Backups use `format: "little-by-little-backup"` and `version: 1` as a stable format identifier. Any breaking schema update must add a migration path for existing IndexedDB data and an explicit backup version strategy before release.

## Offline and persistence boundaries

- Offline means the user has already opened the app successfully online and the service worker finished installing. A first visit cannot work without downloading the app.
- The service worker caches static application files, not private records. IndexedDB is the only source of truth for user data.
- The app calls the browser's persistent-storage request only after user action. A grant reduces automatic eviction risk; it does not prevent the user, browser, operating system, or device owner from removing the data.
- “Stored on this device” means stored under this origin in this browser profile. It is not a backup, encrypted vault, or cross-device sync.
- Exported JSON is plaintext. Users should protect downloaded copies themselves.
- A failed database operation must surface an error and must not show a success state.

## Privacy and security

- No login, signup, server database, app API, analytics, advertising, third-party scripts, or outbound data sync.
- Use same-origin static assets. Do not add a remote image, font, or telemetry dependency without updating the privacy contract.
- Validate backup content before replacing data; replacement is destructive and requires a confirmation.
- Review future third-party package additions for data collection, network calls, bundle cost, and offline behavior.
- IndexedDB is not application-level encrypted. Anyone with access to the unlocked browser profile may be able to inspect or clear it.

## Deployment and operations

Run `npm run build`; publish `out/` to a static HTTPS origin. Confirm that the host serves `sw.js` from the site root with a JavaScript content type and does not rewrite it to the HTML page. The root route must be served normally, and static Next.js assets must retain their paths. Increment the service-worker cache version when shipping new app files so an offline shell can never be paired with another release's client bundle. Development mode unregisters this worker and clears Buck's shell caches to avoid stale Next.js hot-reload assets.

There are no backend migrations, secrets, database backups, or server uptime dependencies. Release checks cover both exported routes, offline reload of each page, IndexedDB persistence, and backup round-trip in supported browsers.

## Key trade-offs

- **Static export over server rendering at runtime:** eliminates server-side user data exposure and backend operations. Future dynamic routes or server-dependent features would require an explicit architecture decision.
- **IndexedDB over localStorage:** asynchronous structured storage is a better fit for growing records and import/export operations.
- **Manual backup over sync:** preserves the no-account/no-server promise, while making clear that moving to another device requires an exported file.
- **Custom small service worker over a dependency:** this app only needs shell caching for one root route. If routes or caching rules grow, revisit a maintained PWA library and test its generated worker.
