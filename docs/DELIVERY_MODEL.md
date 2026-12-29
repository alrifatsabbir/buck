# Delivery model and release plan

## Working model: iterative Agile

Use a small-team Kanban/Scrum hybrid rather than a strict waterfall. The project is small enough to ship vertical slices, and browser persistence/offline behavior needs early testing against real browsers. Keep a prioritized backlog, work in one-week iterations, and ship only when each slice meets its acceptance criteria.

### Working agreements

- Each backlog item is independently testable and delivers a user-visible capability.
- Keep work in progress low. Finish a slice before starting the next one.
- Review product, accessibility, offline, and data-loss risks at the end of each iteration.
- No release depends on collecting user data or standing up a backend.
- Treat changes to the local data schema and backup format as compatibility-sensitive work.

## Suggested iterations

| Iteration | Outcome | Completion checks |
|---|---|---|
| Foundation | Landing page and console routes, design tokens, responsive navigation, manifest, route-aware service-worker cache | Production build exports both routes to `out/`; first online visit installs the worker; reload either route offline renders the matching shell |
| List basics | IndexedDB model, create/edit/delete, planned/completed views, categories, search, empty/error/loading states | Writes survive reload; read/write failures are visible; keyboard-only form flow works |
| Data ownership | Versioned export/import, replacement confirmation, persistent-storage request, privacy copy | Backup round-trip preserves all fields; malformed input cannot change existing records |
| Release hardening | Mobile, dark mode, accessibility, browser-compatibility and offline checks | Manual acceptance tests pass in supported desktop and mobile browsers; deployment serves service worker correctly |

These are sequencing suggestions, not estimates or commitments. Validate implementation capacity and supported browsers before scheduling a release date.

## Prioritized backlog

### Must ship

- Offline app-shell caching and local IndexedDB data.
- Create, edit, delete, complete/uncomplete, filter, and search.
- Versioned backup export and validated replacement restore.
- Explicit storage and data-loss warnings.
- Responsive interface, keyboard access, and reduced-motion handling.

### Should ship

- Browser-persistent storage request and clear status.
- Dark appearance based on system preference.
- Static-host release documentation and a repeatable offline smoke test.

### Later, only with a deliberate product decision

- Multiple lists, reminders, attachment storage, encryption, or data migration between origins.
- Cross-device synchronization or sharing. These would change the no-account/no-server architecture and need explicit user approval.

## Release gates

1. **Build:** TypeScript and ESLint pass; static output exists.
2. **Persistence:** create, edit, complete, delete, and reload preserve the expected records.
3. **Backup:** export then restore round-trips the records; malformed files preserve current state.
4. **Offline:** after the worker is active, disconnect, reload `/` and `/console/`, verify each page shell, then verify list reads and writes in the console.
5. **Privacy:** network inspection confirms only static application requests; no entry content leaves the device.
6. **Usability:** test keyboard flow, screen-reader labels, system dark mode, narrow viewport, and reduced motion.
7. **Recovery language:** review all storage copy so no wording claims an absolute permanence guarantee.

## Principal risks and responses

| Risk | Response |
|---|---|
| Browser or user clears site data | Explain the limitation and make manual export/restore prominent |
| Worker misses an asset or an update | Precache the initial page dependencies, version the cache, and retest after releases |
| Bad restore file replaces a valid list | Validate all records first and require explicit replacement confirmation |
| Feature requests imply accounts or sync | Revisit the privacy and architecture promise before implementation |
| Accessibility regresses as UI grows | Include keyboard, contrast, screen-reader, and reduced-motion checks in each slice |
