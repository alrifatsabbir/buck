const CACHE_NAME = "buck-shell-v5";
const APP_SHELLS = ["/", "/console/"];
const ROUTE_DATA = [
  "/index.txt",
  "/__next._tree.txt",
  "/__next.__PAGE__.txt",
  "/console/index.txt",
  "/console/__next._tree.txt",
  "/console/__next.console/__PAGE__.txt",
  "/favicon.ico",
];
const ROUTE_DATA_ALIASES = {
  "/console/__next.console/__PAGE__.txt": [
    "/console/__next.console.__PAGE__.txt",
  ],
};

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then(async (cache) => {
        const pages = await Promise.all(
          APP_SHELLS.map(async (path) => {
            const response = await fetch(path);
            if (!response.ok) {
              throw new Error(`Could not cache the app shell at ${path}.`);
            }
            const html = await response.clone().text();
            await cache.put(path, response);
            return html;
          }),
        );

        await cache.addAll(["/manifest.webmanifest", "/icon.svg"]);
        await Promise.all(
          ROUTE_DATA.map(async (path) => {
            const response = await fetch(path);
            if (!response.ok) return;
            await cache.put(path, response.clone());
            const aliases = ROUTE_DATA_ALIASES[path] ?? [];
            await Promise.all(
              aliases.map((alias) => cache.put(alias, response.clone())),
            );
          }),
        );
        const assets = [
          ...new Set(
            pages.flatMap((html) =>
              [...html.matchAll(/(?:src|href)="([^"]*\/_next\/static\/[^"]+)"/g)]
                .map((match) => match[1]),
            ),
          ),
        ];

        await Promise.all(
          assets.map(async (asset) => {
            const url = new URL(asset, self.location.origin);
            const response = await fetch(url);
            if (response.ok) await cache.put(url.pathname, response);
          }),
        );
      })
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) =>
                (key.startsWith("buck-shell-") ||
                  key.startsWith("little-by-little-shell-")) &&
                key !== CACHE_NAME,
            )
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    const shellPath =
      url.pathname === "/console" || url.pathname === "/console/"
        ? "/console/"
        : "/";

    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            event.waitUntil(
              caches.open(CACHE_NAME).then((cache) => cache.put(shellPath, copy)),
            );
          }
          return response;
        })
        .catch(async () => {
          const cachedPage = await caches.match(shellPath);
          return cachedPage ?? Response.error();
        }),
    );
    return;
  }

  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname === "/icon.svg" ||
    url.pathname === "/favicon.ico" ||
    url.pathname.endsWith(".txt")
  ) {
    event.respondWith(
      caches.match(request, { ignoreSearch: true }).then(
        (cached) =>
          cached ??
          fetch(request).then((response) => {
            if (response.ok) {
              const copy = response.clone();
              event.waitUntil(
                caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)),
              );
            }
            return response;
          }),
      ),
    );
  }
});
