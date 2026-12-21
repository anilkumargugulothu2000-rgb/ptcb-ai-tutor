// PTCB AI Tutor service worker.
// 1) Offline app shell (network first, cache fallback).
// 2) Adds cross-origin isolation headers so the free on-device voice can use several CPU cores (much faster).
const CACHE = "ptcb-tutor-v16";
const SHELL = ["./", "index.html", "app.css", "app.js", "data/bank.js", "data/lessons.js", "data/coach.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "chime.wav"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k !== "ptcb-tts").map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
function isolate(r) {
  if (!r || r.status === 0 || r.type === "opaqueredirect") return r;
  const h = new Headers(r.headers);
  h.set("Cross-Origin-Opener-Policy", "same-origin");
  h.set("Cross-Origin-Embedder-Policy", "require-corp");
  h.set("Cross-Origin-Resource-Policy", "same-origin");
  return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h });
}
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then((r) => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); } return isolate(r); })
      .catch(() => caches.match(e.request).then((m) => m || caches.match("index.html")).then(isolate))
  );
});
