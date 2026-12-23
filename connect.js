/* =========================================================
   관제탑 연결 코드  connect.js  v8  (2026-12-23)
   - v8: 통계 단추를 '내 기기로 기억하기'를 켠 기기에서만 보임(30일). 잠깐 로그인한 기기에는 다른 앱에 단추가 안 나옴
         · 열어 둔 앱으로 돌아올 때 다시 확인해서, 그 사이 로그아웃했으면 단추와 통계 창을 바로 없앰
   - v7: 열람 횟수·머문 시간·다시 온 사람
         · 같은 화면을 다시 열면 '다시 열람'을 보냄(30분에 한 번까지) → 사람 수와 열람 수를 따로 봄
         · 처음 온 기기인지 다시 온 기기인지(ret) 함께 보냄 — 기기 안 표시로만 셈, 누구인지는 모름
         · 화면이 보인 시간(초)을 화면을 떠날 때 보냄(5초 넘을 때만, 한 번에 최대 30분)
   - v6: '하루'를 그 기기의 날짜로 셈(전에는 세계 표준시라 한국에서는 아침 9시에 날이 바뀌었음)
   - v5: 앱 메뉴 자리 정리용 보강(앱마다 따로 적을 것을 줄임)
         · [data-hc-menu] 와 .hc-only 는 관제탑 주인이 아니면 자동으로 숨김, 인쇄 때도 숨김, 단추 글자 줄바꿈 안 함
         · 앱 공통 자바스크립트(왼쪽 메뉴 파일 등)에서 window.HC_MENU = true 로 해도 data-menu 와 같은 뜻
           (화면 파일이 많은 앱에서 연결 코드 줄을 하나하나 고치지 않아도 됨)
   - v4: 인쇄·PDF 저장 화면에는 통계 단추와 창이 나오지 않음(모든 앱 공통)
         · 앱이 자기 메뉴에 통계 자리를 두고 싶으면: 연결 코드에 data-menu 를 붙이고
           <script ... data-app="저장소이름" data-menu defer></script>
           메뉴 안 아무 단추에 data-hc-menu 를 붙이면 → 떠 있는 단추는 숨고, 그 단추가 통계 창을 엶
         · 관제탑 주인이면 <html> 에 hc-owner 표시가 붙음 → 앱에서 [data-hc-menu] 를 주인에게만 보이게 할 수 있음
   - v3: 방문 환경을 함께 보냄 → 관제탑 '접속 수 › 방문 환경'에서 그래프로 봄
         · 기기 종류(휴대폰·태블릿·컴퓨터), 기기 시간대(나라 추정용), 언어, 들어온 곳(사이트 이름만), 화면 크기, 홈 화면 앱으로 열었는지
         · 보안 규칙이 아직 옛것이면 예전 방식으로 다시 보냄(기록이 끊기지 않게)
         · 관제탑 주인 계정이 이 브라우저에서 관제탑에 로그인해 있으면, 앱 화면 오른쪽 아래에 '통계' 단추가 보임
           (다른 사람에게는 안 보임) → 누르면 그 앱의 접속 통계 창이 열림
         · 화면 안에 <div data-hc-stats></div> 를 두면 그 자리에 통계를 바로 보여 줌(관리자 화면용)
   - v2: 화면(페이지)마다 하루 한 번 '열림'을 보냄 → 관제탑 '접속 수'에서 화면별 숫자를 볼 수 있음
   - v1: 처음 만듦. 앱에 아래 한 줄만 넣으면 됨(</body> 바로 앞)
     <script src="https://artist4rhythm-hub.github.io/hyunwoo-control/connect.js" data-app="저장소이름" defer></script>
   - 보내지 않는 것: 사람들이 입력한 내용, 로그인 정보, IP 주소, 정확한 위치
   ========================================================= */
(function () {
  var me = document.currentScript;
  var app = ((me && me.getAttribute("data-app")) || location.pathname.split("/")[1] || location.hostname).slice(0, 60);
  var HC = "https://artist4rhythm-hub.github.io/hyunwoo-control/";
  var KEY = "AIzaSyCfsB-nG7j21-yWM1oiVOz4j2wnJ1ml2jE";
  var URL_ = "https://firestore.googleapis.com/v1/projects/hyunwoo-control/databases/(default)/documents/reports?key=" + KEY;
  var USE_MENU = !!(me && me.hasAttribute("data-menu"));
  // v5: 앱 메뉴 자리 기본 규칙 — 주인이 아니면 숨김, 인쇄 때 숨김, 글자 줄바꿈 안 함
  try {
    var base = document.createElement("style"); base.id = "hc-base";
    base.textContent = "html:not(.hc-owner) [data-hc-menu],html:not(.hc-owner) .hc-only{display:none!important}" +
      "[data-hc-menu]{white-space:nowrap;cursor:pointer}" +
      "@media print{[data-hc-menu],.hc-only,#hc-stats-btn,#hc-stats-pane{display:none!important}}";
    (document.head || document.documentElement).appendChild(base);
  } catch (e) {}
  var OWNER_H = "df6f9e85ed3ef543c9a0c413e984354d1053aa88eb7465f5720bdb80e9c6758a"; // 주인 계정 주소를 감춘 값(SHA-256)

  /* ---------- 방문 환경 ---------- */
  function env() {
    var ua = navigator.userAgent, w = screen.width || 0, h = screen.height || 0, dev = "pc";
    if (/iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua)) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) dev = "tablet";
    else if (/Mobi|iPhone|iPod|Android/i.test(ua)) dev = "phone";
    var tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
    var ref = ""; try {
      if (document.referrer) {
        var u = new URL(document.referrer);
        ref = (u.hostname === location.hostname && u.pathname.split("/")[1] === location.pathname.split("/")[1]) ? "self" : u.hostname;
      }
    } catch (e) {}
    var pwa = false; try { pwa = !!(window.matchMedia("(display-mode: standalone)").matches || navigator.standalone); } catch (e) {}
    return { dev: dev, tz: tz.slice(0, 40), lang: String(navigator.language || "").slice(0, 20), ref: ref.slice(0, 60), scr: (w + "x" + h).slice(0, 20), pwa: pwa };
  }
  var E = env();
  var RET = false; try { var kf = "hc_first_" + app, td = new Date().toDateString(), fv = localStorage.getItem(kf); if (!fv) localStorage.setItem(kf, td); else RET = fv !== td; } catch (e) {}
  function send(type, msg, old, extra) {
    try {
      var f = {
        app: { stringValue: app }, type: { stringValue: type },
        msg: { stringValue: String(msg || "").slice(0, 300) },
        page: { stringValue: (location.pathname + location.hash).slice(0, 120) },
        ua: { stringValue: navigator.userAgent.slice(0, 160) },
        at: { timestampValue: new Date().toISOString() } };
      var useOld = old; try { useOld = old || sessionStorage.getItem("hc_old") === "1"; } catch (e) {}
      if (!useOld) {
        f.dev = { stringValue: E.dev }; f.tz = { stringValue: E.tz }; f.lang = { stringValue: E.lang };
        f.ref = { stringValue: E.ref }; f.scr = { stringValue: E.scr }; f.pwa = { booleanValue: E.pwa };
        if (type === "open") f.ret = { booleanValue: RET };
        if (type === "stay") f.sec = { integerValue: String(extra || 0) };
      }
      fetch(URL_, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fields: f }), keepalive: true })
        .then(function (r) {
          // 보안 규칙이 아직 옛것이면(새 칸을 막음) 예전 방식으로 한 번 더
          if (!useOld && (r.status === 400 || r.status === 403)) { try { sessionStorage.setItem("hc_old", "1"); } catch (e) {} if (type !== "stay") send(type, msg, true); }
        }).catch(function () {});
    } catch (e) {}
  }
  // 하루 한 번 '열림' — 화면(주소)마다 하루 한 번. 그날 그 앱에서 처음이면 msg "", 아니면 msg "page"
  function seen() {
    var n0 = new Date(), d = n0.getFullYear() + "-" + ("0" + (n0.getMonth() + 1)).slice(-2) + "-" + ("0" + n0.getDate()).slice(-2), path = (location.pathname + location.hash).slice(0, 120);
    try {
      var kp = "hc_seenp_" + app + "_" + path, ka = "hc_seen_" + app;
      if (localStorage.getItem(kp) === d) {
        var kg = "hc_ag_" + app + "_" + path, last = Number(localStorage.getItem(kg) || 0), now = Date.now();
        if (!last) { localStorage.setItem(kg, String(now)); return; }
        if (now - last >= 30 * 60000) { localStorage.setItem(kg, String(now)); send("open", "again"); }
        return;
      }
      try { localStorage.setItem("hc_ag_" + app + "_" + path, String(Date.now())); } catch (e2) {}
      localStorage.setItem(kp, d);
      var first = localStorage.getItem(ka) !== d;
      if (first) localStorage.setItem(ka, d);
      send("open", first ? "" : "page");
    } catch (e) { send("open", ""); }
  }
  seen();
  window.addEventListener("hashchange", seen);
  // v7: 머문 시간 — 화면이 보인 동안만 재고, 가려지거나 떠날 때 보냄
  var t0 = document.visibilityState === "hidden" ? 0 : Date.now(), stays = 0;
  function stay() {
    if (!t0) return; var sec = Math.round((Date.now() - t0) / 1000); t0 = 0;
    if (sec >= 5 && stays++ < 6) send("stay", "", false, Math.min(sec, 1800));
  }
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") stay(); else t0 = Date.now(); });
  window.addEventListener("pagehide", stay);
  // 화면 오류 (한 번 열 때 최대 5개)
  var n = 0;
  window.addEventListener("error", function (e) {
    if (n++ < 5) send("error", (e.message || "\uc624\ub958") + " @" + String(e.filename || "").split("/").pop() + ":" + (e.lineno || ""));
  });
  window.addEventListener("unhandledrejection", function (e) {
    if (n++ < 5) send("error", String((e.reason && e.reason.message) || e.reason || "\ucc98\ub9ac\ub418\uc9c0 \uc54a\uc740 \uc624\ub958"));
  });

  /* ---------- 통계 창 (관제탑 주인에게만) ---------- */
  function statsUrl() { return HC + "embed.html?app=" + encodeURIComponent(app) + "&from=" + encodeURIComponent(location.pathname); }
  // 화면 안 자리: <div data-hc-stats></div>
  function inline() {
    var spots = document.querySelectorAll("[data-hc-stats]:not([data-hc-done])");
    for (var i = 0; i < spots.length; i++) {
      var f = document.createElement("iframe");
      f.src = statsUrl() + "&inline=1"; f.title = "\uc811\uc18d \ud1b5\uacc4"; f.loading = "lazy";
      f.style.cssText = "width:100%;border:0;min-height:320px;display:block;border-radius:14px;background:transparent";
      spots[i].setAttribute("data-hc-done", "1"); spots[i].appendChild(f);
    }
  }
  window.addEventListener("message", function (e) {
    if (e.origin !== "https://artist4rhythm-hub.github.io" || !e.data || e.data.hc !== "h") return;
    var fs = document.querySelectorAll("[data-hc-stats] iframe");
    for (var i = 0; i < fs.length; i++) if (fs[i].contentWindow === e.source) fs[i].style.height = Math.ceil(e.data.h) + "px";
  });
  // 이 브라우저에 관제탑 주인 로그인이 남아 있는지(같은 주소 안의 앱에서만 알 수 있음)
  function hash(s, cb) {
    try {
      crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)).then(function (b) {
        cb(Array.prototype.map.call(new Uint8Array(b), function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""));
      }, function () { cb(""); });
    } catch (e) { cb(""); }
  }
  function isOwner(cb) {
    if (location.hostname !== "artist4rhythm-hub.github.io" || !window.indexedDB) return cb(false);
    var tr = 0; try { tr = Number(localStorage.getItem("hc_trust")) || 0; } catch (e) {}
    if (!tr || Date.now() - tr > 30 * 86400000) return cb(false); // v8: 기억한 기기가 아니면 단추 없음
    try {
      var rq = indexedDB.open("firebaseLocalStorageDb");
      rq.onupgradeneeded = function () { try { rq.transaction.abort(); } catch (e) {} };
      rq.onerror = function () { cb(false); };
      rq.onsuccess = function () {
        var db = rq.result;
        try {
          if (!db.objectStoreNames.contains("firebaseLocalStorage")) { db.close(); return cb(false); }
          var g = db.transaction("firebaseLocalStorage", "readonly").objectStore("firebaseLocalStorage").get("firebase:authUser:" + KEY + ":[DEFAULT]");
          g.onsuccess = function () {
            var v = g.result && g.result.value; db.close();
            if (!v || !v.email) return cb(false);
            hash(String(v.email).toLowerCase(), function (h) { cb(h === OWNER_H); });
          };
          g.onerror = function () { db.close(); cb(false); };
        } catch (e) { db.close(); cb(false); }
      };
    } catch (e) { cb(false); }
  }
  var ICON = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M5 20q-.4 0-.7-.3T4 19v-6q0-.4.3-.7T5 12h2q.4 0 .7.3T8 13v6q0 .4-.3.7T7 20Zm6 0q-.4 0-.7-.3T10 19V9q0-.4.3-.7T11 8h2q.4 0 .7.3T14 9v10q0 .4-.3.7T13 20Zm6 0q-.4 0-.7-.3T16 19V5q0-.4.3-.7T17 4h2q.4 0 .7.3T20 5v14q0 .4-.3.7T19 20Z"/></svg>';
  function button() {
    if (document.getElementById("hc-stats-btn")) return;
    var small = false; try { small = localStorage.getItem("hc_btn_small_" + app) === "1"; } catch (e) {}
    var st = document.createElement("style");
    st.textContent = "@media print{#hc-stats-btn,#hc-stats-pane{display:none!important}}" + ((USE_MENU || window.HC_MENU === true) ? "#hc-stats-btn{display:none!important}" : "") + "#hc-stats-btn{position:fixed;right:14px;bottom:calc(88px + env(safe-area-inset-bottom));z-index:2147483000;width:46px;height:46px;border:0;border-radius:999px;background:#1E3932;color:#D4E9E2;display:grid;place-items:center;box-shadow:0 6px 18px rgba(0,0,0,.25);cursor:pointer;opacity:.92;transition:transform .15s,width .2s,opacity .2s;padding:0}" +
      "#hc-stats-btn:active{transform:scale(.94)}#hc-stats-btn.small{width:14px;right:0;border-radius:10px 0 0 10px;opacity:.6}#hc-stats-btn.small svg{display:none}" +
      "#hc-stats-pane{position:fixed;inset:0;z-index:2147483001;display:none}#hc-stats-pane.on{display:block}" +
      "#hc-stats-pane .hc-scrim{position:absolute;inset:0;background:rgba(0,0,0,.35)}" +
      "#hc-stats-pane .hc-box{position:absolute;top:0;right:0;bottom:0;width:min(620px,100vw);background:#F2F0EB;box-shadow:-10px 0 30px rgba(0,0,0,.25);display:flex;flex-direction:column;animation:hcIn .22s ease}" +
      "@media (prefers-color-scheme:dark){#hc-stats-pane .hc-box{background:#101513}}" +
      "@keyframes hcIn{from{transform:translateX(30px);opacity:0}}" +
      "#hc-stats-pane .hc-top{display:flex;align-items:center;gap:8px;padding:10px 10px 10px 16px;padding-top:calc(10px + env(safe-area-inset-top));background:#1E3932;color:#fff;font:600 15px system-ui,-apple-system,sans-serif}" +
      "#hc-stats-pane .hc-top span{flex:1}#hc-stats-pane .hc-top button{height:38px;min-width:38px;padding:0 12px;border:0;border-radius:10px;background:rgba(255,255,255,.14);color:#fff;font:500 13px system-ui,sans-serif;cursor:pointer}" +
      "#hc-stats-pane iframe{flex:1;width:100%;border:0}";
    document.head.appendChild(st);
    var b = document.createElement("button");
    b.id = "hc-stats-btn"; b.type = "button"; b.title = "\uc811\uc18d \ud1b5\uacc4 (\uad00\uc81c\ud0d1 \uc8fc\uc778\uc5d0\uac8c\ub9cc \ubcf4\uc5ec\uc694)"; b.setAttribute("aria-label", "\uc811\uc18d \ud1b5\uacc4 \uc5f4\uae30");
    b.innerHTML = ICON; if (small) b.className = "small";
    var p = document.createElement("div"); p.id = "hc-stats-pane";
    p.innerHTML = '<div class="hc-scrim"></div><div class="hc-box" role="dialog" aria-label="\uc811\uc18d \ud1b5\uacc4"><div class="hc-top">' + ICON + '<span>\uc811\uc18d \ud1b5\uacc4</span>' +
      '<button type="button" data-hc="small">' + (small ? "\ub2e8\ucd94 \ud06c\uac8c" : "\ub2e8\ucd94 \uc811\uae30") + '</button><button type="button" data-hc="close" aria-label="\ub2eb\uae30">\u2715</button></div></div>';
    function close() { p.classList.remove("on"); }
    b.onclick = function () {
      var box = p.querySelector(".hc-box");
      if (!box.querySelector("iframe")) { var f = document.createElement("iframe"); f.src = statsUrl(); f.title = "\uc811\uc18d \ud1b5\uacc4"; box.appendChild(f); }
      p.classList.add("on");
    };
    p.querySelector(".hc-scrim").onclick = close;
    p.querySelector('[data-hc="close"]').onclick = close;
    p.querySelector('[data-hc="small"]').onclick = function () {
      small = !small; b.className = small ? "small" : ""; this.textContent = small ? "\ub2e8\ucd94 \ud06c\uac8c" : "\ub2e8\ucd94 \uc811\uae30";
      try { localStorage.setItem("hc_btn_small_" + app, small ? "1" : "0"); } catch (e) {}
    };
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    document.body.appendChild(b); document.body.appendChild(p);
    // v4: 앱 메뉴 안의 [data-hc-menu] 단추로 열기
    document.documentElement.classList.add("hc-owner");
    window.hcOpenStats = function () { if (b.isConnected) b.onclick(); };
    // v8: 돌아왔을 때 로그아웃돼 있으면 단추와 창을 없앰
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState !== "visible" || !b.isConnected) return;
      isOwner(function (ok) { if (!ok) { b.remove(); p.remove(); document.documentElement.classList.remove("hc-owner"); } });
    });
    document.addEventListener("click", function (e) {
      var t = e.target && e.target.closest && e.target.closest("[data-hc-menu]");
      if (t && b.isConnected) { e.preventDefault(); b.onclick(); }
    });
    try { document.dispatchEvent(new CustomEvent("hc:owner")); } catch (e) {}
  }
  function ready(fn) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn); else fn(); }
  ready(function () {
    inline();
    try { new MutationObserver(function () { inline(); }).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
    isOwner(function (ok) { if (ok) button(); });
  });
})();
