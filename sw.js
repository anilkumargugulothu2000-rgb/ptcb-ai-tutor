// PTCB AI Tutor service worker.
// 1) Offline app shell (network first, cache fallback).
const CACHE = "ptcb-tutor-v22";
const SHELL = ["./", "index.html", "app.css", "app.js", "data/bank.js", "data/lessons.js", "data/coach.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "chime.wav"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k !== "ptcb-tts").map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
function isolate(r) { return r; } // no special headers (shared-memory mode was unstable on iPhone)
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(
    // always revalidate with the server, so updates arrive immediately (GitHub Pages lets browsers reuse files for 10 minutes)
    fetch(e.request.url, { cache: "no-cache", credentials: "same-origin" }).then((r) => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); } return isolate(r); })
      .catch(() => caches.match(e.request).then((m) => m || caches.match("index.html")).then(isolate))
  );
});
