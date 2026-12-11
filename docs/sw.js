
const CACHE_NAME = "piggy-v1";

const FILES = [
    "./",
    "./index.html",
    "./style.css",
    "./app.js",
    "./manifest.webmanifest",
    "./assets/icon-192.png",
    "./assets/icon-512.png",
    "./assets/apple-touch-icon.png"
];

// Install Service Worker
self.addEventListener("install", event => {

    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(FILES);
        })
    );

    self.skipWaiting();
});

// Activate Service Worker
self.addEventListener("activate", event => {

    event.waitUntil(
        caches.keys().then(keys => {

            return Promise.all(
                keys.filter(key =>
                    key.startsWith("piggy-") &&
                    key !== CACHE_NAME
                ).map(key => caches.delete(key))
            );

        }).then(() => self.clients.claim())
    );
});

// Offline support
self.addEventListener("fetch", event => {

    if (event.request.method !== "GET" ||
        new URL(event.request.url).origin !== self.location.origin) {
        return;
    }

    event.respondWith(

        fetch(event.request).catch(() => {
            return caches.match(event.request);
        })

    );
});
