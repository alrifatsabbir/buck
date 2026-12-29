# Product requirements: Buck

## Product summary

Buck is a personal bucket-list web app for collecting experiences, goals, and small joys. It is designed to work offline after its first successful load and to keep all list data on the user's device.

The public landing page lives at `/` and introduces Buck with install and open-the-app actions. The personal list and its charts live at `/console/`; installing the PWA opens that console directly.

## Product principles

1. **Private by default:** no account, login, signup, analytics, tracking, server database, or synchronization.
2. **Useful without a network:** the app shell and saved list remain available offline after the app has been opened online and its service worker has cached the required files.
3. **User-owned data:** provide understandable JSON export and restore. Clearly explain that browser storage is not a permanent backup.
4. **Low pressure:** the list is a source of inspiration, not a streak, competition, or productivity score.
5. **Small and dependable:** the first release focuses on making, revisiting, and remembering ideas.

## Audience and user needs

**Primary user:** a person who wants to collect experiences in one private place, revisit them over time, and mark the ones they have completed.

**Needs**

- Capture an idea quickly, with an optional category, note, and target date.
- Find ideas by status, category, or text.
- Use the app when disconnected.
- Keep ideas on their own device without creating an account.
- Know how to protect their list before removing browser data or changing devices.

## Goals and measures

- A user can add, edit, complete, uncomplete, search, filter, delete, export, and restore list entries.
- A saved entry survives reloads in the same browser profile.
- After one online visit, the app shell and its local data can be loaded and used offline in a supported browser.
- No personal list data is transmitted to an application server or third-party service.
- The app explains device-local storage and backup limitations before users rely on it.

Success for v1 is measured by acceptance tests, not by engagement tracking. No telemetry is collected.

## Functional requirements

### Bucket-list entries

- Create an entry with a required title (1-120 characters).
- Optionally add one of five categories: Explore, Create, Connect, Learn, or Everyday.
- Optionally add a note (up to 2,000 characters) and target date.
- Edit and delete an entry.
- Mark an entry complete or return it to planned status.
- Store creation and completion timestamps.
- Show completed entries separately from planned entries.
- Search titles, notes, and category names; filter by status and category.
- Provide helpful empty, loading, and storage-error states.

### Landing page and installation

- Explain Buck's local-only and offline-ready behavior at `/`.
- Offer an install action where the browser supports an install prompt, with browser-specific guidance otherwise.
- Provide a direct link to the console at `/console/`.
- Set the installed app's launch path to `/console/`.

### Console insights

- Show completion history and category counts using only entries read from local storage.
- Show accurate zero-data states instead of sample or fabricated activity.

### Device-local persistence

- Store records in IndexedDB. Do not send records over HTTP or include them in server-rendered page data.
- Ask the browser for persistent storage protection when the user requests it. Show whether the browser grants it; do not imply this prevents user-initiated clearing or device loss.
- Report storage errors instead of showing an unsaved change as successful.
- Register a service worker to cache the static app shell and first-load assets. Do not cache user records in Cache Storage.

### Backup and restore

- Export all entries to a versioned JSON file.
- Validate the format, version, fields, lengths, categories, and dates before restoring.
- Explain and confirm that restore replaces the current local list.
- Keep the backup file local; do not upload it.
- Treat backups as unencrypted user files. Remind users to keep them somewhere private.

## Out of scope for v1

- Login, signup, user profiles, a server-side database, cloud sync, sharing, collaboration, public lists, and account recovery.
- Push reminders, location tracking, recommendation feeds, social features, or usage analytics.
- Automatic backup to a cloud drive.
- Encryption of IndexedDB or exported files. The browser profile and device account provide the security boundary in v1.

## Acceptance criteria

1. A user can create an entry, reload the page, and find the exact entry still present.
2. Editing, category/status filters, search, completion toggling, and deletion operate on persisted data.
3. Export creates a valid versioned backup. Importing it restores the entries after an explicit replacement confirmation.
4. Invalid or unsupported backup files do not modify current data and produce an understandable error.
5. After opening the app online and completing service-worker installation, disconnecting the network and reloading both `/` and `/console/` still loads the corresponding page; adding and changing entries in the console still works.
6. A failed IndexedDB read or write is visible and is never represented as a successful save.
7. Browser storage caveats are visible, and the user can request persistent storage protection where available.
8. The app works with keyboard navigation, visible focus, labels, and reduced-motion preferences; the layout remains usable at narrow mobile widths.
9. App code has no network-backed data API, tracking SDK, or user-list transmission.

## Risks and assumptions

- Browser storage is best-effort, not an absolute guarantee. Users must export backups for disaster recovery.
- Device-local data belongs to one browser profile and origin. It does not automatically move between browsers or devices.
- Service workers require HTTPS in deployment (localhost is allowed for development). First use needs connectivity to download the shell.
- Private-browsing modes and browser policies can restrict or clear persistent storage.
- The user values privacy and offline availability more than sharing or cross-device sync.
