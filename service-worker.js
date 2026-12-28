
const CACHE_NAME = "aethra-app-v2";
const APP_ROOT = new URL("./", self.registration.scope).href;

self.addEventListener("install", (event) => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE_NAME);

        const essentialFiles = [
            "./",
            "./index.html",
            "./manifest.json",
            "./icons/icon-192.png",
            "./icons/icon-512.png"
        ];

        await Promise.all(
            essentialFiles.map(async (file) => {
                try {
                    await cache.add(file);
                    console.log("[AETHRA] Cached:", file);
                } catch (error) {
                    console.warn("[AETHRA] Could not cache:", file, error);
                }
            })
        );

        await self.skipWaiting();
    })());
});

self.addEventListener("activate", (event) => {
    event.waitUntil((async () => {
        const cacheNames = await caches.keys();

        await Promise.all(
            cacheNames
                .filter(name =>
                    name.startsWith("aethra-app-") &&
                    name !== CACHE_NAME
                )
                .map(name => caches.delete(name))
        );

        await self.clients.claim();

        console.log("[AETHRA] Service Worker V2 activated.");
    })());
});

self.addEventListener("fetch", (event) => {
    const request = event.request;

    if (request.method !== "GET") return;

    const url = new URL(request.url);

    // Only handle AETHRA's own website.
    if (url.origin !== self.location.origin) return;

    // Ignore browser extensions and requests outside the app scope.
    if (!url.href.startsWith(APP_ROOT)) return;

    event.respondWith((async () => {
        const cache = await caches.open(CACHE_NAME);

        // HTML navigation: prefer the latest online version.
        if (request.mode === "navigate") {
            try {
                const response = await fetch(request);

                if (response.ok && response.type === "basic") {
                    await cache.put(request, response.clone());
                }

                return response;
            } catch (error) {
                return (
                    await cache.match(request) ||
                    await cache.match(new URL("./index.html", APP_ROOT).href) ||
                    new Response("AETHRA is offline. This page has not been cached yet.", {
                        status: 503,
                        headers: {
                            "Content-Type": "text/plain; charset=utf-8"
                        }
                    })
                );
            }
        }

        // Static resources: use cached copies first.
        const cachedResponse = await cache.match(request);

        if (cachedResponse) {
            return cachedResponse;
        }

        // Fetch and cache resources not previously stored.
        try {
            const response = await fetch(request);

            if (response.ok && response.type === "basic") {
                await cache.put(request, response.clone());
            }

            return response;
        } catch (error) {
            return new Response(
                "AETHRA is offline. This resource has not been cached yet.",
                {
                    status: 503,
                    headers: {
                        "Content-Type": "text/plain; charset=utf-8"
                    }
                }
            );
        }
    })());
});

console.log("[AETHRA] Service Worker V2 loaded.");


