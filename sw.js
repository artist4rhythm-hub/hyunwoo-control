/* =========================================================
   관제탑 서비스 워커  v13  (2026-12-23)
   - v13: app.js?v=13 · style.css?v=13 · session.js · connect.js v8
   - v12: app.js?v=12 · style.css?v=12 · stats-core.js?v=2
   - v11: app.js?v=11 · style.css?v=11 · connect.js v7
   - v10: app.js?v=10 · connect.js v6
   - v9: app.js?v=9 · style.css?v=9 · connect.js v5
   - v8: app.js?v=8 · style.css?v=8 · stats-core.js · 앱 통계 창(embed.html·embed.js)
   - v7: app.js?v=7 · catalog.js?v=7
   - v6: style.css?v=6 · app.js?v=6 · catalog.js?v=6 보관
   - v5: 새 버전 파일 이름(style.css?v=5 · app.js?v=5), 새 아이콘 보관
   - v4: 새 버전 파일 이름, catalog.js 보관. 관제탑 폴더 밖(다른 앱 사이트)을 읽는 요청은 건드리지 않음
   - v3.1: app.js?v=3.1 로 바꿈
   - v3: 새 버전 파일 이름으로 바꿈, 자동 점검 결과(checks/)는 보관하지 않음
   - v2: 디자인 파일(style.css) 새 버전을 받도록 숫자 올림
   - v1: 처음 만듦. 앱 껍데기만 보관(오프라인에서도 화면은 열림).
         자료는 Firebase가 실시간으로 가져오므로 보관하지 않음.
   - 파일을 고치면 CACHE 이름의 숫자를 올려 주세요.
   ========================================================= */
const CACHE = "hc-v13";
const SHELL = ["./", "index.html", "style.css?v=13", "app.js?v=13", "session.js?v=1", "stats-core.js?v=2", "firebase-config.js", "catalog.js?v=7", "icon.svg", "icon-192.png", "manifest.webmanifest"];

self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  const scope = new URL(self.registration.scope).pathname;
  if (e.request.method !== "GET" || u.origin !== location.origin || !u.pathname.startsWith(scope) || u.pathname.includes("/checks/")) return;
  // 새 버전을 먼저 받고, 안 되면 보관본
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match("index.html"))));
});
