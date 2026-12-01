/* =========================================================
   관제탑 연결 코드  connect.js  v2  (2026-12-02)
   - v2: 화면(페이지)마다 하루 한 번 '열림'을 보냄 → 관제탑 '접속 수'에서 화면별 숫자를 볼 수 있음
         (앱 접속 수는 예전처럼 앱마다 하루 한 번으로 셈)
   - v1: 처음 만듦. 앱에 아래 한 줄만 넣으면 됨(</body> 바로 앞)
     <script src="https://artist4rhythm-hub.github.io/hyunwoo-control/connect.js" data-app="저장소이름" defer></script>
   - 보내는 것: 앱 이름, 하루 한 번 '열림', 화면 오류 문장(한 번 열 때 최대 5개), 화면 주소, 브라우저 종류
   - 보내지 않는 것: 사람들이 입력한 내용, 로그인 정보
   ========================================================= */
(function () {
  var me = document.currentScript;
  var app = ((me && me.getAttribute("data-app")) || location.pathname.split("/")[1] || location.hostname).slice(0, 60);
  var URL_ = "https://firestore.googleapis.com/v1/projects/hyunwoo-control/databases/(default)/documents/reports?key=AIzaSyCfsB-nG7j21-yWM1oiVOz4j2wnJ1ml2jE";
  function send(type, msg) {
    try {
      var body = { fields: {
        app: { stringValue: app }, type: { stringValue: type },
        msg: { stringValue: String(msg || "").slice(0, 300) },
        page: { stringValue: (location.pathname + location.hash).slice(0, 120) },
        ua: { stringValue: navigator.userAgent.slice(0, 160) },
        at: { timestampValue: new Date().toISOString() } } };
      fetch(URL_, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), keepalive: true }).catch(function () {});
    } catch (e) {}
  }
  // 하루 한 번 '열림' — 화면(주소)마다 하루 한 번. 그날 그 앱에서 처음이면 msg "", 아니면 msg "page"
  function seen() {
    var d = new Date().toISOString().slice(0, 10), path = (location.pathname + location.hash).slice(0, 120);
    try {
      var kp = "hc_seenp_" + app + "_" + path, ka = "hc_seen_" + app;
      if (localStorage.getItem(kp) === d) return;
      localStorage.setItem(kp, d);
      var first = localStorage.getItem(ka) !== d;
      if (first) localStorage.setItem(ka, d);
      send("open", first ? "" : "page");
    } catch (e) { send("open", ""); }
  }
  seen();
  window.addEventListener("hashchange", seen);
  // 화면 오류 (한 번 열 때 최대 5개)
  var n = 0;
  window.addEventListener("error", function (e) {
    if (n++ < 5) send("error", (e.message || "오류") + " @" + String(e.filename || "").split("/").pop() + ":" + (e.lineno || ""));
  });
  window.addEventListener("unhandledrejection", function (e) {
    if (n++ < 5) send("error", String((e.reason && e.reason.message) || e.reason || "처리되지 않은 오류"));
  });
})();
