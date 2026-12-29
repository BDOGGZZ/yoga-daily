/* Works offline: everything is saved on first visit. Online, the newest version always wins. */
const C = "yoga-v3";
const ALL = ["./", "style.css", "manifest.webmanifest", "privacy.html", "js/figure.js", "js/poses.js", "js/paths.js", "js/more.js", "js/config.js", "js/store.js", "js/player.js", "js/app.js",
  "fonts/gabarito.woff2", "fonts/figtree.woff2", "icons/icon-192.png", "icons/icon-512.png", "lib/firebase-app-compat.js", "lib/firebase-auth-compat.js", "lib/firebase-firestore-compat.js"];
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(ALL.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())));
/* only this app's old copies are removed: other apps on the same address keep theirs */
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("yoga-") && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => { const q = e.request, u = new URL(q.url); if (q.method !== "GET" || u.origin !== location.origin) return;
  const key = q.mode === "navigate" && !u.pathname.endsWith(".html") ? "./" : q;
  const saved = () => caches.open(C).then(c => c.match(key, { ignoreSearch: true }));
  if (/\/(fonts|lib|icons)\//.test(u.pathname)) { e.respondWith(saved().then(r => r || fetch(q))); return }
  e.respondWith((async () => { const net = fetch(q).then(r => { if (r.ok) { const x = r.clone(); caches.open(C).then(c => c.put(key, x)) } return r });
    const slow = new Promise(ok => setTimeout(ok, 3500)); try { const r = await Promise.race([net, slow]); if (r) return r; net.catch(() => {}); return await saved() || await net } catch (x) { return await saved() || Response.error() } })()) });
