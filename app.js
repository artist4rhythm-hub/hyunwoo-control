/* =========================================================
   현우의 관제탑  app.js  v1  (2026-12-01)
   - v1: 처음 만듦
     · Google 로그인(주인 계정만 통과)
     · 홈: 고를 수 있는 위젯(요약, 이번 주 점검 링, 접속 상태, 안 본 앱, 묶음별, 최근 8주)
     · 앱 목록: 서랍(지금 상태 → 할 일 → 설명), 추가·고치기·접속 확인
     · 주간 점검: 앱마다 5가지 확인 + 메모, 진행 막대
     · 관리자: 타임머신(앱마다 최근 15개), 휴지통, 오류 알림판, GitHub 불러오기, 백업 내려받기
     · 보기 설정(테마·큰 글자·위젯·접어 둔 서랍)은 계정에 저장 → 다른 기기에서도 그대로
   - v3 (2026-12-01)
     · '자세히'가 열리자마자 닫히던 것 고침(화면을 다시 그려도 열어 둔 서랍 유지)
     · 처음 보는 기기는 밝은 화면으로 시작
     · 새 앱 자동 등록: GitHub에 사이트가 생기면 관제탑을 열 때 알아서 목록에 넣음
     · 연결 코드(connect.js): 앱에 한 줄 넣으면 실제 접속·오류가 관제탑으로 들어옴
     · 주소록: 사이트 주소(외부 사이트 포함) + 앱마다 연결한 외부 링크 모음
     · 자동 점검 결과(매주 월요일, GitHub Actions)를 주간 점검에 자동으로 체크
     · 자동 백업: 일주일에 한 번 관제탑 안에 백업(최근 8개), 되돌리기 가능
     · 밝게로 바꿔도 잠시 뒤 어둡게로 되돌아가던 것 고침(저장 중인 설정을 옛 설정이 덮어쓰지 않게)
   - v4 (2026-12-01)
     · 앱 정보 자동 채우기: 사이트에서 이름·아이콘·Firebase 프로젝트·다른 화면(관리자 등)·버전을 읽어 옴(일주일마다)
     · 이름표(catalog.js): 한글 이름·묶음 6가지, GitHub 밖에 올린 사이트(학교 외부 홈페이지 등) 자동 등록
     · 홈: 바로 열기(앱 아이콘 모음), 지금 볼 것(문제 있는 앱), 최근 업데이트, 오래 그대로인 앱
     · 빠른 찾기( / 또는 Ctrl·⌘+K ), 자주 쓰는 앱 ☆
     · 주소록: 앱 안의 다른 화면(관리자 페이지 등) 모음, Cloudflare Pages 구분
     · GitHub에 마지막으로 올린 날을 앱마다 기록
     · 같은 주소 안의 사이트는 접속 확인을 실제 응답으로 판단
   - v5 (2026-12-02)
     · 홈을 단순하게: 맨 위 한 줄 상태(모두 괜찮음/살펴볼 앱) → 오늘 할 일(급한 순서) → 바로 열기 → '자세히 보기' 서랍들
       (점검·접속 상태·실제 사용·최근 업데이트·묶음별·최근 8주는 서랍을 열어야 보이게)
     · 앱 서랍: 홈·찾기에서 앱을 누르면 오른쪽 서랍에 그 앱의 상태·할 일·자세한 정보가 열림
     · 새 화면 '접속 수': 앱마다 오늘·7일·30일·지금까지 접속 수를 한눈에, 서랍을 열면 화면(페이지)별 숫자
     · 메뉴: 홈 · 앱 목록 · 접속 수 · 주간 점검 · 주소록 (관리자는 ⚙ 설정 서랍 안으로)
   - v6 (2026-12-02)
     · 아이콘 크기 통일: 이름표(ICONS)의 꽉 찬 정사각형 그림을 먼저 씀, 앱 줄 높이·간격 통일
     · 묶음 탭: 모든 칸 같은 크기(짧은 이름), 휴대폰에서는 4칸씩 두 줄
     · 앱 목록: '아이콘 현황' 보기(디자인 완료 / 사이트 아이콘만 / 아이콘 없음)
     · 접속 수: '표로 보기' — 앱별 오늘·7일·30일·지금까지 표, 시간대별(3시간 단위) 표와 24시간 막대
     · 주간 점검: 앱별 카드 규격 통일(5칸 단추·한 줄 상태·메모는 창으로), '전체 표' 보기, 묶음 탭
     · 주소록: 사이트 주소 / 앱 안의 화면 / 외부 링크를 묶음별로 정리, 저장소에서 읽은 실제 화면 목록(PAGES) 반영
     · 응답 시간을 초로 표시(예: 응답 0.23초)
   - v7 (2026-12-02)
     · 한 앱이 주소를 둘 가질 때(GitHub Pages + Cloudflare): 접속·오류 기록을 주소의 경로로 나눠 각 주소에 맞게 셈
       (예: /uri-eonje/… 는 GitHub 주소, /… 는 Cloudflare 주소) — 합계가 두 번 세어지지 않음
     · 연결 코드 '넣음': 사이트에서 읽은 결과 + 실제로 들어온 기록이 있으면 넣음으로 보임
     · Cloudflare Pages(*.pages.dev) 사이트도 앱 정보(이름·아이콘·연결 코드·화면)를 읽어 옴
     · 이름표(catalog.js)의 앱 정보(facts: 버전·Firebase·보안 규칙·관리자 화면)를 한 번 채워 넣음
     · 앱 정보에 '보안 규칙 버전'·'관리자 화면' 칸 추가 (앱 고치기에서 직접 바꿀 수 있음)
   - v13 (2026-12-23)
     · 로그인 안전 설정(session.js): 기본은 '잠깐 로그인'(탭을 닫으면 로그아웃), '내 기기로 기억하기'를 켠 기기만 30일 유지
     · ⚙ 설정 › 계정: 이 기기의 로그인 상태 한 줄, '모든 기기에서 로그아웃' 단추(보안 규칙 v5가 옛 로그인을 막음)
     · 왜: 남의 기기에서 로그아웃을 잊어도 안전하게
   - v12 (2026-12-04)
     · 홈 신호등판: 앱마다 상태 점(잘 들어옴·조용함·오류·코드 없음)과 '오늘 시간대별 접속' 작은 막대그래프를 한 칸에. 누르면 앱 서랍
     · 올린 날 표시: 화면 점검 때 GitHub에서 앱을 고쳐 올린 날을 읽어, 앱별 14일 막대에 ▼ 표시와 앞뒤 3일(사람·오류) 견줌
   - v11 (2026-12-04)
     · 열람 횟수: 사람 수(하루 한 번) 옆에 열람 횟수(다시 연 것 포함)를 함께 보여 줌 (연결 코드 v7부터 쌓임)
     · 머문 시간·다시 온 사람: 앱별 서랍과 연결 상태 표에 평균 머문 시간, 다시 온 사람 비율
     · 하루 요약: 지난 날의 기록을 날마다 간추려 보관(daily) → '긴 흐름(주별)' 그래프, 기록이 쌓여도 가볍게
     · 접속 수 › 새 보기 '주간 보고서': 지난 7일과 그 전 7일을 견줌(사람·열람·오류, 늘어난 앱·조용한 앱), 인쇄·글 복사
     · 오류 알림: 홈 맨 위에 최근 24시간 화면 오류 띠, 관제탑이 열려 있는 동안 새 오류가 오면 알림(설정에서 켬)
     · 빠진 화면 점검: 저장소의 화면 파일을 모두 읽어 연결 코드가 빠진 화면을 연결 상태 표에 표시(주 1회 자동·직접 누르기)
   - v10 (2026-12-03)
     · 접속 수 › 새 보기 '연결 상태': 앱마다 기록이 잘 들어오는지(잘 들어옴·조용함·코드 없음), 마지막 접속, 오늘·7일, 본 화면 수, 오류 수를 한 표로
     · 앱별 접속 서랍과 연결 상태 표에 '자세히' 단추 → 그 앱만의 통계 화면(embed.html)
     · 고침: 한 앱이 주소를 둘 가질 때(우리 언제 만날까) '지금까지' 숫자가 주소끼리 잘못 나뉘던 것
   - v9 (2026-12-03)
     · 관리자 › 새 앱 연결에 «통계 단추를 앱 메뉴 안에 두기» 서랍 추가(연결 코드 v4·v5의 data-menu / data-hc-menu 사용법)
   - v8 (2026-12-02)
     · 접속 수 › 새 보기 '방문 환경': 기기 종류·여는 방법(홈 화면 앱/브라우저) 링 그래프,
       나라(기기 시간대로 추정)·시간대·운영체제·브라우저·언어·들어온 경로 막대 그래프, 앱별 기기 표
       (기기·운영체제·브라우저는 예전 기록에서도 알아냄. 나라·언어·경로는 연결 코드 v3 이후 기록부터)
     · 앱마다 고르기(전체 또는 한 앱), 기간 오늘·7일·30일
     · 앱별 접속 서랍에 기기 종류 링·많이 들어온 나라 한 줄 추가
     · 계산·그래프는 stats-core.js 한 파일에 모아 각 앱 통계 창(embed.html)과 똑같이 보이게 함
   ========================================================= */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, onAuthStateChanged }
  from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, collection, doc, onSnapshot, addDoc, setDoc, updateDoc, deleteDoc, getDocs,
  query, orderBy, limit, where, serverTimestamp, writeBatch, Timestamp, getCountFromServer }
  from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig, OWNER_EMAIL, GITHUB_USER } from "./firebase-config.js";
import { CATALOG_VER, GROUPS, GROUP_SHORT, CATALOG, EXTERNAL_SITES, PAGES, ICONS as APP_ICONS } from "./catalog.js?v=7";
import { aggregate, insightCards, detailCards, ring as hsRing, classify, DEV_NAME, UNKNOWN, dayBarsHtml, deployNote } from "./stats-core.js?v=2";
import { prepare, markLogin, clearMarks, takeWhy, state as loginState, logout, guard, logoutEverywhere } from "./session.js?v=1";

const APP_VER = "v13";
const SITE = "https://artist4rhythm-hub.github.io/hyunwoo-control/";
const REPO = "artist4rhythm-hub/hyunwoo-control";
const fb = initializeApp(firebaseConfig);
const auth = getAuth(fb);
const db = getFirestore(fb);

/* ---------- 상수 ---------- */
const CHECKS = [
  ["open", "열림", "language"],
  ["login", "로그인", "key"],
  ["mobile", "휴대폰 화면", "smartphone"],
  ["dark", "다크 모드", "dark_mode"],
  ["noerr", "오류 없음", "task_alt"],
];
const STATUS = { live: ["운영 중", "ok"], dev: ["만드는 중", "warn"], paused: ["쉬는 중", ""] };
const ICONS = ["apps","school","groups","church","menu_book","coffee","schedule","music_note","graphic_eq","local_taxi",
  "notifications","calendar_month","edit_note","payments","family_restroom","dashboard","sticky_note_2","videocam","lan","star"];
const WIDGETS = [
  ["todo", "오늘 할 일"], ["launch", "바로 열기"], ["week", "서랍: 이번 주 점검"], ["ping", "서랍: 접속 상태"], ["usage", "서랍: 실제 사용"],
  ["updates", "서랍: 최근 업데이트"], ["groups", "서랍: 묶음별 현황"], ["trend", "서랍: 최근 8주 점검"],
];
const HOSTING = { github: "GitHub Pages", cloudflare: "Cloudflare Pages", external: "외부 사이트" };
const DEFAULT_SETTINGS = { theme: "light", fontSize: "m", widgets: Object.fromEntries(WIDGETS.map(w => [w[0], true])),
  open: {}, ghUser: GITHUB_USER, autoImport: true, ignoredRepos: [], lastGhSync: 0, lastBackup: 0, catalogVer: 0 };

/* ---------- 상태 ---------- */
const S = { user: null, apps: [], week: {}, weeks: [], errors: [], reports: [], auto: null, settings: loadLocalSettings(), view: "home", unsub: [] };
const keepOpen = {};   // 화면을 다시 그려도 열어 둔 서랍 유지
let startedUp = false, settingsLoaded = false;

/* ---------- 작은 도구 ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ms = n => `<span class="ms" aria-hidden="true">${n}</span>`;
const info = t => `<button class="info" type="button" data-tip="${esc(t)}" aria-label="${esc(t)}">${ms("info")}</button>`;
const toDate = t => t?.toDate ? t.toDate() : (t ? new Date(t) : null);
function fmtTime(t) {
  const d = toDate(t); if (!d) return "-";
  const diff = (Date.now() - d) / 1000;
  if (diff < 60) return "방금";
  if (diff < 3600) return `${Math.floor(diff / 60)}분 전`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}시간 전`;
  return `${d.getMonth() + 1}월 ${d.getDate()}일 ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("on"), 2600); }

/* ISO 주 번호: 2026-W49 */
function weekId(d = new Date()) {
  const x = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = x.getUTCDay() || 7; x.setUTCDate(x.getUTCDate() + 4 - day);
  const y0 = new Date(Date.UTC(x.getUTCFullYear(), 0, 1));
  const w = Math.ceil(((x - y0) / 86400000 + 1) / 7);
  return `${x.getUTCFullYear()}-W${String(w).padStart(2, "0")}`;
}
function weekRange(d = new Date()) {
  const m = new Date(d); m.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  const s = new Date(m); s.setDate(m.getDate() + 6);
  return `${m.getMonth() + 1}/${m.getDate()} ~ ${s.getMonth() + 1}/${s.getDate()}`;
}
const WID = weekId();

/* ---------- 빈 칸 그림 ---------- */
const EMPTY_SVG = `<svg viewBox="0 0 120 90" aria-hidden="true"><ellipse cx="60" cy="80" rx="42" ry="6" fill="currentColor" opacity=".12"/>
<rect x="34" y="22" width="52" height="46" rx="9" fill="none" stroke="currentColor" stroke-width="3" opacity=".55"/>
<path d="M44 36h32M44 46h22" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity=".4"/>
<circle cx="88" cy="20" r="9" fill="#E0B44C" opacity=".85"/><path d="M85 20l2 2 4-4" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`;
const empty = t => `<div class="empty">${EMPTY_SVG}<p>${esc(t)}</p></div>`;

/* =========================================================
   설정 (계정에 저장, 기기에는 빠른 시작용으로만 사본)
   ========================================================= */
function loadLocalSettings() {
  try { return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem("hc_settings") || "{}") }; }
  catch { return { ...DEFAULT_SETTINGS }; }
}
function applySettings() {
  const s = S.settings, h = document.documentElement;
  const dark = s.theme === "dark" || (s.theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  h.dataset.theme = dark ? "dark" : "light"; h.dataset.fs = s.fontSize || "m";
  $('meta[name="theme-color"]').content = dark ? "#101513" : "#1E3932";
  try { localStorage.setItem("hc_settings", JSON.stringify(s)); } catch {}
}
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => S.settings.theme === "system" && applySettings());
let _saveT, _localEditAt = 0;
function saveSettings(patch) {
  S.settings = { ...S.settings, ...patch }; applySettings(); _localEditAt = Date.now();
  clearTimeout(_saveT);
  _saveT = setTimeout(() => S.user && setDoc(doc(db, "settings", S.user.uid), { ...S.settings, updatedAt: serverTimestamp() }).catch(reportErr), 500);
}

/* =========================================================
   로그인
   ========================================================= */
const remember = () => $("#chkTrust").checked;
$("#chkTrust").onchange = () => prepare(auth, remember()).catch(() => {});
$("#btnLogin").onclick = async () => {
  $("#loginMsg").textContent = "";
  markLogin(remember());   // v13: 이 로그인이 '잠깐'인지 '기억한 기기'인지 표시
  const p = new GoogleAuthProvider(); p.setCustomParameters({ prompt: "select_account" });
  try { await signInWithPopup(auth, p); }
  catch (e) {
    if (e.code !== "auth/popup-blocked" && e.code !== "auth/operation-not-supported-in-this-environment") clearMarks();
    if (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment") return signInWithRedirect(auth, p);
    if (e.code !== "auth/popup-closed-by-user" && e.code !== "auth/cancelled-popup-request") $("#loginMsg").textContent = "로그인하지 못했어요. 다시 눌러 주세요.";
  }
};

let _authTurn = 0;
onAuthStateChanged(auth, async user => {
  const turn = ++_authTurn;
  S.unsub.forEach(u => u()); S.unsub = [];
  if (!user) {
    // v13: 로그아웃되면 화면에 남은 자료도 지움
    S.user = null; S.apps = []; S.reports = []; S.errors = []; $("#view").innerHTML = ""; $("#who").textContent = ""; closeSide(); $("#sideBody").innerHTML = ""; if ($("#dlg").open) closeDlg();
    $("#loading").classList.add("done"); show("login");
    $("#chkTrust").checked = false; prepare(auth, false).catch(() => {});
    const why = takeWhy(); if (why) $("#loginMsg").textContent = why;
    return;
  }
  if (user.email !== OWNER_EMAIL) {
    await logout(auth, `${user.email} 계정은 들어올 수 없어요. 주인 계정으로 로그인해 주세요.`); return;
  }
  const stop = await guard(auth, db, user);   // v13: 기간이 지났거나 막힌 로그인이면 여기서 로그아웃
  if (!stop) return;
  if (turn !== _authTurn) { stop(); return; }
  S.unsub.push(stop);
  $("#loading").classList.add("done");
  S.user = user; show("app");
  $("#who").innerHTML = `${esc(user.displayName || "")}<br>${esc(user.email)}<br><span style="opacity:.7">${APP_VER}</span>`;
  listen();
  go(location.hash.slice(1) || "home");
});
function show(which) { $("#login").classList.toggle("hidden", which !== "login"); $("#app").classList.toggle("hidden", which !== "app"); }

/* =========================================================
   실시간 자료 받기
   ========================================================= */
/* 실시간 자료가 바뀌면 화면을 다시 그림.
   단, 창이 열려 있거나 글을 쓰는 중이면 다 쓸 때까지 기다림(입력이 지워지거나 서랍이 닫히지 않게) */
let _rt, _waiting = false;
function busy() {
  if (document.querySelector("dialog[open]")) return true;
  const f = document.activeElement;
  return !!(f && $("#view").contains(f) && /^(INPUT|TEXTAREA|SELECT)$/.test(f.tagName));
}
function rerender() {
  clearTimeout(_rt);
  _rt = setTimeout(() => { if (busy()) { _waiting = true; return; } _waiting = false; render(); }, 80);
}
document.addEventListener("focusout", () => setTimeout(() => { if (_waiting && !busy()) { _waiting = false; render(); } }, 150));
function listen() {
  const u = S.user.uid;
  S.unsub.push(onSnapshot(doc(db, "settings", u), d => {
    if (!d.metadata.fromCache) settingsLoaded = true;
    // 내가 방금 바꾼 설정이 되돌아온 것이면 다시 그리지 않음(열어 둔 서랍이 닫히지 않게)
    // 방금 이 화면에서 바꾼 설정이 아직 저장 중이면, 서버에 남은 옛 설정으로 덮어쓰지 않음(밝게→어둡게로 되돌아가던 것)
    if (d.exists() && !d.metadata.hasPendingWrites && Date.now() - _localEditAt > 4000) { const { updatedAt, ...rest } = d.data(); S.settings = { ...DEFAULT_SETTINGS, ...rest }; applySettings(); rerender(); }
  }, reportErr));
  S.unsub.push(onSnapshot(collection(db, "apps"), qs => {
    S.apps = qs.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || String(a.name).localeCompare(b.name, "ko"));
    rerender();
    if (!startedUp && !qs.metadata.fromCache) { startedUp = true; setTimeout(startup, 300); }
  }, reportErr));
  const since = Timestamp.fromMillis(Date.now() - 7 * 86400000);
  S.unsub.push(onSnapshot(query(collection(db, "reports"), where("at", ">=", since), orderBy("at", "desc"), limit(3000)), qs => {
    const fresh = qs.docs.map(d => ({ id: d.id, ...d.data() })).filter(r => r.type !== "stay" && r.msg !== "again");
    notifyNewErrors(fresh); S.reports = fresh; rerender();
  }, () => {}));
  S.unsub.push(onSnapshot(doc(db, "weeks", WID), d => { S.week = d.exists() ? (d.data().apps || {}) : {}; rerender(); }, reportErr));
  S.unsub.push(onSnapshot(query(collection(db, "weeks"), orderBy("wid", "desc"), limit(8)), qs => { S.weeks = qs.docs.map(d => d.data()); rerender(); }, reportErr));
  S.unsub.push(onSnapshot(query(collection(db, "errors"), orderBy("at", "desc"), limit(100)), qs => {
    S.errors = qs.docs.map(d => ({ id: d.id, ...d.data() })); if (S.view === "admin") rerender();
  }, () => {}));
}

/* =========================================================
   화면 이동
   ========================================================= */
const TITLES = { home: ["space_dashboard", "홈"], apps: ["apps", "앱 목록"], visits: ["insights", "접속 수"], check: ["fact_check", "주간 점검"], links: ["link", "주소록"], admin: ["shield_person", "관리자"] };
function go(v) {
  if (!TITLES[v]) v = "home";
  S.view = v; history.replaceState(null, "", "#" + v);
  $$("[data-go]").forEach(b => b.classList.toggle("on", b.dataset.go === v));
  $("#headTitle").innerHTML = `${ms(TITLES[v][0])}${TITLES[v][1]}`;
  render(true); scrollTo({ top: 0 });
}
$$("[data-go]").forEach(b => b.onclick = () => go(b.dataset.go));
function render(anim) {
  if (!S.user) return;
  const el = $("#view");
  $$("details[data-key]", el).forEach(d => keepOpen[d.dataset.key] = d.open);
  const html = { home: viewHome, apps: viewApps, visits: viewVisits, check: viewCheck, links: viewLinks, admin: viewAdmin }[S.view]();
  el.innerHTML = `<div class="${anim ? "view" : ""}">${html}</div>`;
  $$("details[data-key]", el).forEach(d => { if (d.dataset.key in keepOpen) d.open = keepOpen[d.dataset.key]; });
  bindCommon(el);
  // 앱 서랍이 열려 있으면 새 자료로 다시 그림
  if (sideApp && $("#side").classList.contains("on")) {
    const a = S.apps.find(x => x.id === sideApp);
    if (a && !a.deleted) drawAppSide(a); else closeSide();
  }
}

/* ---------- 계산 ---------- */
const liveApps = () => S.apps.filter(a => !a.deleted);
const activeApps = () => liveApps().filter(a => a.status !== "paused");
function appCheck(id) { return S.week[id]?.items || {}; }
function checkCount(id) { const it = appCheck(id); return CHECKS.filter(c => it[c[0]]).length; }
const isDone = id => checkCount(id) === CHECKS.length;
function pingChip(a) {
  if (!a.url) return `<span class="chip">주소 없음</span>`;
  if (!a.ping) return `<span class="chip"><span class="dot"></span>확인 전</span>`;
  return a.ping.ok ? `<span class="chip ok" title="관제탑이 사이트에 접속해서 대답을 받기까지 걸린 시간 (${a.ping.ms}ms)"><span class="dot"></span>응답 ${secs(a.ping.ms)}</span>`
    : `<span class="chip bad" title="관제탑이 접속했을 때 사이트가 대답하지 않았어요"><span class="dot"></span>응답 없음</span>`;
}
const statusChip = a => { const s = STATUS[a.status] || STATUS.dev; return `<span class="chip ${s[1]}">${s[0]}</span>`; };
const appKey = a => String(a.repo || a.name || "").toLowerCase();
function appReports(a) { return S.reports.filter(r => ownsReport(a, r)); }
/* 한 앱이 주소를 여럿 가질 때: 기록의 화면 경로가 가장 길게 맞는 주소의 몫으로 셈 */
const urlPath = a => { try { return new URL(a.url).pathname.replace(/index\.html$/, "").toLowerCase() || "/"; } catch { return "/"; } };
function sharers(k) { return liveApps().filter(x => appKey(x) === k && x.url); }
function ownerOfReport(r) {
  const k = String(r.app || "").toLowerCase(), list = sharers(k);
  if (list.length < 2) return list[0] || null;
  const pg = String(r.page || "/").toLowerCase();
  return list.filter(x => pg.startsWith(urlPath(x))).sort((p, q) => urlPath(q).length - urlPath(p).length)[0] || list[0];
}
function ownsReport(a, r) {
  if (String(r.app || "").toLowerCase() !== appKey(a)) return false;
  if (sharers(appKey(a)).length < 2) return true;
  return ownerOfReport(r)?.id === a.id;
}
/* 연결 코드를 넣었는지: 사이트에서 읽은 결과, 이름표, 실제로 들어온 기록 */
const connOf = a => !!(a.scan?.connected || a.connected || (a.pageScan?.total && !(a.pageScan.missing || []).includes("index.html")) || appReports(a).length);
function lastOpen(a) { return appReports(a).find(r => r.type === "open")?.at; }
const errCountOf = a => appReports(a).filter(r => r.type === "error").length;
function autoOf(a) {
  if (!S.auto?.results || !a.url) return null;
  const u = a.url.replace(/\/+$/, "");
  return S.auto.results.find(r => r.url.replace(/\/+$/, "") === u || (a.repo && r.repo === a.repo)) || null;
}
function parseLinks(txt) {
  return String(txt || "").split("\n").map(l => l.trim()).filter(Boolean).map(l => {
    const i = l.lastIndexOf("|"); const name = i > 0 ? l.slice(0, i).trim() : ""; const url = (i > 0 ? l.slice(i + 1) : l).trim();
    return { name: name || url.replace(/^https?:\/\//, "").split("/")[0], url };
  }).filter(x => /^https?:\/\//.test(x.url));
}
const linksText = links => (links || []).map(x => `${x.name} | ${x.url}`).join("\n");
/* ---------- v4 도우미 ---------- */
const widgetsOn = () => ({ ...DEFAULT_SETTINGS.widgets, ...(S.settings.widgets || {}) });
const groupOf = a => a.group || "기타";
const allGroups = () => [...new Set([...GROUPS, ...liveApps().map(groupOf)])];
const usedGroups = () => allGroups().filter(g => liveApps().some(a => groupOf(a) === g));
const sameOrigin = u => { try { return new URL(u, location.href).origin === location.origin; } catch { return false; } };
function appIco(a, cls = "") {
  const u = iconUrl(a);
  return u ? `<div class="app-ico img ${cls}"><img src="${esc(u)}" alt="" loading="lazy" data-fallback="${esc(a.icon || "apps")}"></div>`
    : `<div class="app-ico ${cls}">${ms(a.icon || "apps")}</div>`;
}

function bindImgs(root) {
  $$("img[data-fallback]", root).forEach(i => {
    const fb = () => { const p = i.parentElement; if (p) { p.classList.remove("img"); p.innerHTML = ms(i.dataset.fallback); } };
    i.onerror = fb; if (i.complete && !i.naturalWidth && i.currentSrc) fb();
  });
}
const daysAgo = t => { const d = toDate(t); return d && !isNaN(d) ? Math.max(0, Math.floor((Date.now() - d) / 86400000)) : null; };
const agoText = t => { const n = daysAgo(t); return n == null ? "" : n === 0 ? "오늘 올림" : `${n}일 전 올림`; };
const verOf = a => a.version || a.scan?.ver || "";
/* 지금 살펴봐야 할 까닭들: [종류, 말] */
function problemsOf(a) {
  const p = [], r = autoOf(a);
  if (a.url && a.ping && !a.ping.ok) p.push(["bad", "응답 없음"]);
  if (r) {
    if (!r.ok) p.push(["bad", "자동 점검에서 열리지 않음"]);
    else {
      if (r.consoleErrors?.length) p.push(["bad", `화면 오류 ${r.consoleErrors.length}개`]);
      if (r.mobileOverflow > 2) p.push(["warn", `휴대폰에서 옆으로 ${r.mobileOverflow}px 넘침`]);
      if (r.darkContrast != null && r.darkContrast < 4.5) p.push(["warn", `어두운 화면 글자 대비 ${r.darkContrast}`]);
    }
  }
  const e = errCountOf(a); if (e) p.push(["bad", `실제 사용 중 오류 ${e}개`]);
  return p;
}
/* 앱 안의 다른 화면: 직접 적은 같은 사이트 링크 + 자동으로 읽은 화면 */
function subPages(a) {
  let o = "", base = ""; try { o = new URL(a.url).origin; base = /\/$|\.html?$/.test(a.url) ? a.url : a.url + "/"; } catch { return []; }
  const norm = u => String(u || "").replace(/index\.html$/, "").replace(/\/+$/, "").toLowerCase();
  const out = [], seen = new Set([norm(a.url)]);
  const push = (name, url) => { const k = norm(url); if (url && !seen.has(k)) { seen.add(k); out.push({ name, url }); } };
  (a.links || []).forEach(l => { try { if (new URL(l.url).origin === o) push(l.name, l.url); } catch {} });
  (PAGES[a.repo] || []).forEach(([f, n]) => { try { push(n, new URL(f, base).href); } catch {} });
  (a.scan?.pages || []).forEach(p => push(p.name, p.url));
  return out;
}
function copyText(t) { navigator.clipboard.writeText(t).then(() => toast("복사했어요."), () => toast("복사하지 못했어요.")); }

/* =========================================================
   홈
   ========================================================= */
function viewHome() {
  const w = widgetsOn();
  const apps = liveApps(), act = activeApps();
  if (!apps.length) return `<div class="card">${empty("아직 등록한 앱이 없어요. GitHub에서 불러오거나 직접 추가해 보세요.")}
    <div class="row" style="justify-content:center"><button class="btn primary" data-act="gh">${ms("download")}GitHub에서 불러오기</button>
    <button class="btn" data-act="add">${ms("add")}직접 추가</button></div></div>`;
  const todo = todoItems(apps);
  const undone = act.filter(a => !isDone(a.id));
  const done = act.length - undone.length;
  const pct = act.length ? Math.round(done / act.length * 100) : 0;
  const nBad = todo.filter(t => t.sev === "bad").length;
  const opens = S.reports.filter(r => r.type === "open" && !r.msg);
  const today = opens.filter(r => toDate(r.at) >= startOfToday()).length;

  /* 1) 맨 위 한 줄 상태 */
  const state = nBad ? "bad" : todo.length ? "warn" : "ok";
  const head = {
    ok: ["check_circle", "모두 괜찮아요", "지금 살펴볼 문제가 없어요."],
    warn: ["error", `살펴볼 앱 ${todo.length}개`, "급하지는 않지만 한번 봐 주세요."],
    bad: ["report", `바로 볼 앱 ${nBad}개`, `응답이 없거나 오류가 난 앱이 있어요.${todo.length > nBad ? ` 그 밖에 ${todo.length - nBad}개` : ""}`],
  }[state];
  let out = errBanner() + `<section class="hero ${state}">
    <div class="hero-ico">${ms(head[0])}</div>
    <div class="hero-txt"><b>${head[1]}</b><span>${head[2]}</span></div>
    <div class="hero-nums">
      <button data-go2="apps"><b>${apps.length}</b><small>앱</small></button>
      <button data-go2="visits"><b>${today}</b><small>오늘 접속</small></button>
      <button data-go2="check"><b>${pct}%</b><small>이번 주 점검</small></button>
    </div></section>`;
  out += signalBoard(apps);

  /* 2) 오늘 할 일: 급한 순서, 누르면 앱 서랍 */
  if (w.todo) {
    const list = todoAll ? todo : todo.slice(0, 5);
    const rows = list.map(t => `<div class="li todo">
      <button class="todo-main" data-app="${t.a.id}" aria-label="${esc(t.a.name)} 자세히 보기">${appIco(t.a)}
        <span class="todo-txt"><span class="t">${esc(t.a.name)}</span><span class="row" style="gap:4px">${t.chips.map(x => `<span class="chip ${x[0]}">${esc(x[1])}</span>`).join("")}</span></span>
        ${ms("chevron_right")}</button>
      ${t.a.url ? `<a class="btn icon s" href="${esc(t.a.url)}" target="_blank" rel="noopener" aria-label="${esc(t.a.name)} 열기">${ms("open_in_new")}</a>` : ""}</div>`);
    if (undone.length) rows.push(`<div class="li todo"><button class="todo-main" data-go2="check"><span class="app-ico">${ms("fact_check")}</span>
      <span class="todo-txt"><span class="t">이번 주 점검</span><span class="s">아직 안 본 앱 ${undone.length}개 · ${done}/${act.length} 완료</span></span>${ms("chevron_right")}</button></div>`);
    out += `<div class="card" style="margin-top:14px"><div class="sec-title">${ms("checklist")}오늘 할 일
      <span class="chip ${nBad ? "bad" : rows.length ? "warn" : "ok"}">${rows.length}개</span>
      ${info("문제가 있는 앱이 급한 순서로 와요. 줄을 누르면 오른쪽 서랍에서 그 앱의 상태를 자세히 볼 수 있어요.")}<span class="spacer"></span>
      ${todo.length > 5 ? `<button class="btn t" data-act="todoall">${todoAll ? "접기" : `모두 보기 ${todo.length}`}</button>` : ""}</div>
      ${rows.length ? `<div class="list">${rows.join("")}</div>` : empty("오늘 할 일이 없어요. 모두 괜찮아요.")}</div>`;
  }

  /* 3) 바로 열기 */
  if (w.launch) out += `<div style="margin-top:14px">${launcher(apps)}</div>`;

  /* 4) 자세히 보기: 서랍을 열어야 보임 (처음엔 지금 상태만 · 열면 내용) */
  const dr = [];
  if (w.week) {
    const per = CHECKS.map(c => [c[1], act.filter(a => appCheck(a.id)[c[0]]).length]);
    dr.push(homeDrawer("week", "fact_check", "이번 주 점검", `${weekRange()} · 아직 안 본 앱 ${undone.length}개`,
      `<span class="chip ${pct === 100 ? "ok" : ""}">${pct}% · ${done}/${act.length}</span>`,
      `<div class="row" style="gap:20px;flex-wrap:nowrap;margin-top:14px">
        <div class="ring" style="--p:${pct}"><div><b>${pct}%</b><small>${done}/${act.length} 완료</small></div></div>
        <div class="bars" style="flex:1">${per.map(([n, c]) => bar(n, c, act.length)).join("")}</div></div>
      ${undone.length ? `<div class="row" style="gap:6px;margin-top:12px">${undone.slice(0, 8).map(a => `<button class="chip" data-app="${a.id}">${esc(a.name)} ${checkCount(a.id)}/${CHECKS.length}</button>`).join("")}${undone.length > 8 ? `<span class="chip">그 밖에 ${undone.length - 8}개</span>` : ""}</div>` : ""}
      <div class="row" style="margin-top:12px"><span class="spacer"></span><button class="btn s" data-go2="check">${ms("arrow_forward")}점검하러 가기</button></div>`));
  }
  if (w.ping) {
    const pOk = apps.filter(a => a.url && a.ping?.ok).length, pBad = apps.filter(a => a.url && a.ping && !a.ping.ok).length;
    const pNone = apps.length - pOk - pBad, tot = apps.length || 1;
    const last = apps.map(a => toDate(a.ping?.at)).filter(Boolean).sort((a, b) => b - a)[0];
    dr.push(homeDrawer("ping", "sensors", "접속 상태", `사이트가 응답하는지 · 마지막 확인 ${last ? fmtTime(last) : "-"}`,
      `<span class="chip ok">${pOk}/${apps.length} 응답</span>${pBad ? `<span class="chip bad">응답 없음 ${pBad}</span>` : ""}`,
      `<div class="stack" style="margin-top:14px"><i style="width:${pOk / tot * 100}%;background:var(--ok)"></i><i style="width:${pBad / tot * 100}%;background:var(--bad)"></i><i style="width:${pNone / tot * 100}%;background:var(--line)"></i></div>
      <div class="legend"><span><b style="background:var(--ok)"></b>응답 ${pOk}</span><span><b style="background:var(--bad)"></b>응답 없음 ${pBad}</span><span><b style="background:var(--line)"></b>확인 전·주소 없음 ${pNone}</span></div>
      ${pBad ? `<div class="row" style="gap:6px;margin-top:10px">${apps.filter(a => a.url && a.ping && !a.ping.ok).map(a => `<button class="chip bad" data-app="${a.id}">${esc(a.name)}</button>`).join("")}</div>` : ""}
      <div class="row" style="margin-top:12px"><span class="spacer"></span><button class="btn s primary" data-act="pingall">${ms("radar")}모두 접속 확인</button></div>`));
  }
  if (w.usage) {
    const per = apps.map(a => [a, opens.filter(r => ownsReport(a, r)).length]).filter(x => x[1]).sort((x, y) => y[1] - x[1]);
    const max = per[0]?.[1] || 1;
    dr.push(homeDrawer("usage", "insights", "실제 사용", "최근 7일 · 연결 코드를 넣은 앱만 셀 수 있어요",
      `<span class="chip">${opens.length}회</span>`,
      `${per.length ? `<div class="bars" style="margin-top:14px">${per.slice(0, 6).map(([a, n]) => `<div><div class="bl"><span>${esc(a.name)}</span><span>${n}회</span></div><div class="bar"><i style="width:${n / max * 100}%"></i></div></div>`).join("")}</div>`
        : `<p class="muted" style="font-size:var(--t6);margin:12px 0 0">최근 7일 접속 기록이 없어요.</p>`}
      <div class="row" style="margin-top:12px"><span class="spacer"></span><button class="btn s" data-go2="visits">${ms("arrow_forward")}접속 수 화면으로</button></div>`));
  }
  if (w.updates) {
    const up = apps.filter(a => daysAgo(a.pushedAt) != null).sort((x, y) => toDate(y.pushedAt) - toDate(x.pushedAt));
    const wk = up.filter(a => daysAgo(a.pushedAt) <= 7).length, old = up.filter(a => daysAgo(a.pushedAt) > 120);
    dr.push(homeDrawer("updates", "update", "최근 업데이트", `GitHub에 올린 날 · 120일 넘게 그대로 ${old.length}개`,
      `<span class="chip">이번 주 ${wk}개</span>`,
      `${up.length ? `<div class="list" style="margin-top:6px">${up.slice(0, 6).map(a => `<button class="li li-btn" data-app="${a.id}">${appIco(a)}<div style="flex:1;min-width:0"><div class="t">${esc(a.name)}</div>
        <div class="s">${agoText(a.pushedAt)}${verOf(a) ? " · " + esc(verOf(a)) : ""}</div></div>${ms("chevron_right")}</button>`).join("")}</div>
        ${old.length ? `<p class="muted" style="font-size:var(--t6);margin:8px 0 0">오래 그대로인 앱: ${old.slice(-5).reverse().map(a => `${esc(a.name)}(${daysAgo(a.pushedAt)}일)`).join(", ")}</p>` : ""}`
        : `<p class="muted" style="font-size:var(--t6);margin:12px 0 0">GitHub에 올린 날을 아직 모르는 앱만 있어요.</p>`}`));
  }
  if (w.groups) {
    const ug = usedGroups();
    dr.push(homeDrawer("groups", "category", "묶음별 현황", `${ug.length}묶음 · 운영 중 ${apps.filter(a => a.status === "live").length}개`,
      `<span class="chip">${apps.length}개</span>`,
      `<div class="bars" style="margin-top:14px">${ug.map(g => { const ga = apps.filter(a => groupOf(a) === g); const n = ga.length || 1;
        return `<div><div class="bl"><span>${g}</span><span>${ga.length}개</span></div><div class="stack">
          <i style="width:${ga.filter(a => a.status === "live").length / n * 100}%;background:var(--ok)"></i>
          <i style="width:${ga.filter(a => a.status === "dev").length / n * 100}%;background:var(--gold)"></i>
          <i style="width:${ga.filter(a => a.status === "paused").length / n * 100}%;background:var(--line)"></i></div></div>`; }).join("")}</div>
      <div class="legend"><span><b style="background:var(--ok)"></b>운영 중</span><span><b style="background:var(--gold)"></b>만드는 중</span><span><b style="background:var(--line)"></b>쉬는 중</span></div>`));
  }
  if (w.trend) {
    const ws = [...S.weeks].reverse();
    dr.push(homeDrawer("trend", "bar_chart", "최근 8주 점검", "그 주에 5가지를 모두 확인한 앱 수",
      `<span class="chip">이번 주 ${done}개</span>`,
      ws.length ? `<div style="display:flex;align-items:flex-end;gap:8px;height:130px;padding-top:14px">${ws.map(wk => {
        const n = Object.values(wk.apps || {}).filter(x => CHECKS.every(c => x.items?.[c[0]])).length;
        const max = Math.max(1, act.length);
        return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end">
          <span style="font-size:var(--t6);font-weight:600">${n}</span>
          <div style="width:100%;max-width:34px;height:${Math.max(4, n / max * 90)}px;background:${wk.wid === WID ? "var(--accent)" : "color-mix(in srgb,var(--accent) 45%,var(--surface2))"};border-radius:6px 6px 3px 3px"></div>
          <span class="muted" style="font-size:11px">${esc(wk.wid.slice(6))}주</span></div>`; }).join("")}</div>` : `<p class="muted" style="font-size:var(--t6);margin:12px 0 0">점검 기록이 쌓이면 여기에 보여요.</p>`));
  }
  if (dr.length) out += `<div class="sec-title" style="margin-top:22px">${ms("unfold_more")}자세히 보기 <span class="muted" style="font-weight:400;font-size:var(--t6)">누르면 열려요</span></div>${dr.join("")}`;
  if (!w.todo && !w.launch && !dr.length) out += `<div class="card" style="margin-top:14px">${empty("홈에 보일 것을 ⚙ 설정에서 골라 주세요.")}</div>`;
  return out;
}
/* 홈 서랍 하나: 이름 옆에 지금 상태 한 줄과 칩, 열면 내용 */
function homeDrawer(key, ic, title, state, chips, body) {
  const k = "home_" + key;
  return `<details class="drawer" data-key="${k}" ${S.settings.open?.[k] ? "open" : ""}>
    <summary><span class="app-ico">${ms(ic)}</span><div style="flex:1;min-width:0"><div class="d-title">${title}</div><div class="d-state">${state}</div></div>
      <div class="row" style="gap:6px;justify-content:flex-end">${chips}</div>${ms("expand_more").replace('class="ms"', 'class="ms chev"')}</summary>
    <div class="d-body">${body}</div></details>`;
}
/* 오늘 할 일: 문제 있는 앱, 급한 것(빨강) 먼저 */
let todoAll = false;
function todoItems(apps) {
  return apps.map(a => { const p = problemsOf(a); return p.length ? { a, sev: p.some(x => x[0] === "bad") ? "bad" : "warn", chips: p } : null; })
    .filter(Boolean).sort((x, y) => (x.sev === "bad" ? 0 : 1) - (y.sev === "bad" ? 0 : 1));
}
function startOfToday() { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }
let launchAll = false;
function launcher(apps) {
  const list = apps.filter(a => a.url).sort((a, b) => (b.fav ? 1 : 0) - (a.fav ? 1 : 0));
  const show = launchAll ? list : list.slice(0, 12);
  return `<div class="card"><div class="sec-title">${ms("rocket_launch")}바로 열기 ${info("누르면 사이트가 새 창으로 열려요. 앱 목록에서 ☆를 누른 앱이 맨 앞에 와요. 빨간 점은 살펴볼 것이 있다는 뜻이에요.")}<span class="spacer"></span>
    ${list.length > 12 ? `<button class="btn t" data-act="launchall">${launchAll ? "접기" : `모두 보기 ${list.length}`}</button>` : ""}</div>
    <div class="launch">${show.map(a => { const p = problemsOf(a);
      return `<a href="${esc(a.url)}" target="_blank" rel="noopener" title="${esc(a.name)}">${appIco(a, "lg")}${p.length ? `<i class="ldot ${p.some(x => x[0] === "bad") ? "bad" : ""}"></i>` : ""}<span>${a.fav ? "★ " : ""}${esc(a.name)}</span></a>`; }).join("")}</div></div>`;
}
const stat = (ic, l, n, s) => `<div class="card stat"><div class="lbl">${ms(ic)}${l}</div><div class="num">${n}</div><div class="sub">${s}</div></div>`;
const bar = (n, c, t) => `<div><div class="bl"><span>${n}</span><span>${c}/${t}</span></div><div class="bar"><i style="width:${t ? c / t * 100 : 0}%"></i></div></div>`;

/* =========================================================
   앱 목록
   ========================================================= */
let appFilter = "all", appSearch = "", checkGroup = "all";
function viewApps() {
  if (appFilter !== "all" && !usedGroups().includes(appFilter)) appFilter = "all";
  const all = liveApps(), list = all.filter(a => inGroup(a, appFilter));
  const mode = viewOf("apps", "list");
  const head = `${groupTabs(appFilter, "data-filter", g => all.filter(a => inGroup(a, g)).length)}
  <div class="row" style="margin:12px 0 14px">
    ${viewSwitch("apps", [["list", "목록", "view_list"], ["icons", "아이콘 현황", "palette"]])}
    <span class="spacer"></span>
    ${mode === "list" ? `<input class="inp" id="appSearch" placeholder="찾기" value="${esc(appSearch)}" style="width:160px" aria-label="앱 찾기">` : ""}
    <button class="btn" data-act="pingall">${ms("radar")}<span>접속 확인</span></button>
    <button class="btn primary" data-act="add">${ms("add")}앱 추가</button>
  </div>`;
  if (!all.length) return head + `<div class="card">${empty("아직 등록한 앱이 없어요.")}<div class="row" style="justify-content:center"><button class="btn primary" data-act="gh">${ms("download")}GitHub에서 불러오기</button></div></div>`;
  if (mode === "icons") return head + iconBoard(list);
  return head + (list.length ? list.map(appDrawer).join("") : `<div class="card">${empty("이 묶음에는 앱이 없어요.")}</div>`);
}
function appDrawer(a) {
  const key = "app_" + a.id, open = S.settings.open?.[key];
  const q = [a.name, a.repo, a.url, a.memo, a.firebaseProject].join(" ").toLowerCase();
  const hide = appSearch && !q.includes(appSearch.toLowerCase());
  return `<details class="drawer" data-key="${key}" data-q="${esc(q)}" ${open ? "open" : ""} ${hide ? 'style="display:none"' : ""}>
    <summary class="arow">${appIco(a)}
      <div class="arow-m"><div class="d-title">${esc(a.name)}</div>
      <div class="d-state">${esc(groupOf(a))}${(a.hosting || "github") !== "github" ? " · " + esc(HOSTING[a.hosting] || "외부 사이트") : ""}${verOf(a) ? " · " + esc(verOf(a)) : ""}${agoText(a.pushedAt) ? " · " + agoText(a.pushedAt) : ""} · 이번 주 ${checkCount(a.id)}/${CHECKS.length} 확인</div></div>
      <div class="arow-c">${statusChip(a)}${pingChip(a)}${errCountOf(a) ? `<span class="chip bad">오류 ${errCountOf(a)}</span>` : ""}</div>${ms("expand_more").replace('class="ms"', 'class="ms chev"')}</summary>
    <div class="d-body">${appDetail(a)}</div></details>`;
}
/* 앱 서랍 속 내용(앱 목록 서랍과 오른쪽 앱 서랍이 같이 씀) */
function appDetail(a, side) {
  return `<div class="row" style="margin-top:12px">
      ${a.url ? `<a class="btn s primary" href="${esc(a.url)}" target="_blank" rel="noopener">${ms("open_in_new")}사이트 열기</a>
        <button class="btn s" data-act="phone" data-id="${a.id}">${ms("smartphone")}휴대폰 크기로</button>` : ""}
      ${a.repo ? `<a class="btn s" href="https://github.com/${esc(S.settings.ghUser || GITHUB_USER)}/${esc(a.repo)}" target="_blank" rel="noopener">${ms("code")}저장소</a>` : ""}
      ${a.firebaseProject ? `<a class="btn s" href="https://console.firebase.google.com/project/${esc(a.firebaseProject)}/overview" target="_blank" rel="noopener">${ms("local_fire_department")}Firebase</a>` : ""}
      <button class="btn s" data-act="ping1" data-id="${a.id}">${ms("radar")}접속 확인</button>
      <span class="spacer"></span>
      <button class="btn s star ${a.fav ? "on" : ""}" data-act="fav" data-id="${a.id}" aria-pressed="${!!a.fav}">${ms("star")}${a.fav ? "자주 쓰는 앱" : "자주 쓰는 앱으로"}</button>
      <button class="btn s" data-act="edit" data-id="${a.id}">${ms("edit")}고치기</button>
      <button class="btn s" data-act="hist" data-id="${a.id}">${ms("history")}타임머신</button>
    </div>
    <details class="d-more" data-key="${side ? "smore_" : "more_"}${a.id}" ${side ? "open" : ""}><summary>${ms("expand_more")}자세히</summary>
      <div class="list" style="margin-top:6px">
        ${kv("주소", a.url ? `<a href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.url)}</a>` : "-")}
        ${kv("올린 곳", HOSTING[a.hosting || "github"] || "외부 사이트")}
        ${a.pushedAt ? kv("GitHub에 올린 날", `${fmtTime(a.pushedAt)} · ${agoText(a.pushedAt)}`) : ""}
        ${verOf(a) ? kv("버전", esc(verOf(a))) : ""}
        ${a.scan || connOf(a) ? kv(`연결 코드 ${info("관리자 › 새 앱 연결의 한 줄을 앱에 넣었는지예요. 사이트에서 읽은 결과와 실제로 들어온 기록으로 판단해요.")}`, connOf(a) ? `<span class="chip ok">넣음</span>` : `<span class="chip">아직 안 넣음</span>`) : ""}
        ${a.rulesVer ? kv("보안 규칙", esc(a.rulesVer)) : ""}
        ${a.adminPage ? kv("관리자 화면", (() => { let u = ""; try { u = new URL(a.adminPage, /\/$|\.html?$/.test(a.url) ? a.url : a.url + "/").href; } catch {} return u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(a.adminPage)}</a>${a.adminNote ? ` · ${esc(a.adminNote)}` : ""}` : esc(a.adminPage); })()) : ""}
        ${kv("저장소", esc(a.repo || "-"))}${kv("Firebase 프로젝트", esc(a.firebaseProject || "-"))}
        ${kv("마지막 접속 확인", a.ping ? fmtTime(a.ping.at) : "-")}
        ${kv(`실제 사용 ${info("앱에 연결 코드를 넣으면, 사람들이 실제로 연 때와 화면에서 난 오류가 여기로 들어와요.")}`, lastOpen(a) ? `${fmtTime(lastOpen(a))} · 최근 7일 오류 ${errCountOf(a)}개` : `<span class="muted">연결 코드를 넣으면 보여요</span>`)}
        ${autoOf(a) ? kv("자동 점검", autoLine(autoOf(a))) : ""}
        ${kv("마지막 고침", fmtTime(a.updatedAt))}
      </div>
      ${(a.scan?.pages || []).length ? `<div class="sec-title" style="margin:12px 0 4px;font-size:var(--t5)">${ms("web")}이 앱의 다른 화면 ${info("사이트에서 자동으로 읽어 온 화면이에요. 일주일마다 다시 읽어요.")}</div>
        <div class="row" style="gap:6px">${a.scan.pages.map(l => `<a class="chip" href="${esc(l.url)}" target="_blank" rel="noopener">${ms("open_in_new")}${esc(l.name)}</a>`).join("")}</div>` : ""}
      ${(a.links || []).length ? `<div class="sec-title" style="margin:12px 0 4px;font-size:var(--t5)">${ms("link")}관련 링크</div>
        <div class="row" style="gap:6px">${a.links.map(l => `<a class="chip" href="${esc(l.url)}" target="_blank" rel="noopener">${ms("open_in_new")}${esc(l.name)}</a>`).join("")}</div>` : ""}
      ${a.memo ? `<div style="margin-top:10px;font-family:var(--font-read);line-height:1.8;white-space:pre-wrap">${esc(a.memo)}</div>` : ""}
      <div class="row" style="margin-top:10px"><span class="spacer"></span><button class="btn t danger" data-act="trash" data-id="${a.id}">${ms("delete")}휴지통으로</button></div>
    </details>`;
}
const kv = (k, v) => `<div class="li"><span class="s" style="width:130px;flex:none">${k}</span><span class="t" style="word-break:break-all">${v}</span></div>`;
function autoLine(r) {
  if (!r.ok) return `<span class="chip bad">열리지 않음</span> ${esc(r.error || "")}`;
  const p = [`<span class="chip ok">열림 ${secs(r.ms)}</span>`,
    r.mobileOverflow > 2 ? `<span class="chip bad">휴대폰에서 옆으로 ${r.mobileOverflow}px 넘침</span>` : `<span class="chip ok">휴대폰 화면 괜찮음</span>`,
    r.darkContrast != null && r.darkContrast < 4.5 ? `<span class="chip warn">다크 글자 대비 ${r.darkContrast}</span>` : `<span class="chip ok">다크 대비 ${r.darkContrast ?? "-"}</span>`,
    r.consoleErrors?.length ? `<span class="chip bad">화면 오류 ${r.consoleErrors.length}개</span>` : `<span class="chip ok">화면 오류 없음</span>`];
  const shots = ["light", "dark"].filter(k => r.shots?.[k]).map(k => `<a href="${SITE}${esc(r.shots[k])}" target="_blank" rel="noopener">${k === "light" ? "밝은" : "어두운"} 화면 사진</a>`).join(" · ");
  return `<div class="row" style="gap:4px">${p.join("")}</div>${shots ? `<div class="s" style="margin-top:4px">${shots}</div>` : ""}`;
}

/* ---------- 앱 추가·고치기 ---------- */
function editApp(id, preset) {
  const a = id ? S.apps.find(x => x.id === id) : { group: "학교", status: "live", icon: "apps", hosting: preset?.hosting || "github" };
  openDlg(`${ms(id ? "edit" : "add")}${id ? "앱 고치기" : "앱 추가"}`, `<form id="appForm" class="form-grid">
    <label class="f full">앱 이름<input class="inp" name="name" required value="${esc(a.name)}" placeholder="예: 교사 선교사 그룹웨어"></label>
    <label class="f">묶음<select class="inp" name="group">${allGroups().map(g => `<option ${a.group === g ? "selected" : ""}>${g}</option>`).join("")}</select></label>
    <label class="f">상태<select class="inp" name="status">${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${a.status === k ? "selected" : ""}>${v[0]}</option>`).join("")}</select></label>
    <label class="f">올린 곳<select class="inp" name="hosting">${Object.entries(HOSTING).map(([k, v]) => `<option value="${k}" ${(a.hosting || "github") === k ? "selected" : ""}>${v}</option>`).join("")}</select></label>
    <label class="f">사이트 주소<input class="inp" name="url" type="url" value="${esc(a.url)}" placeholder="https://..."></label>
    <label class="f">GitHub 저장소 이름<input class="inp" name="repo" value="${esc(a.repo)}" placeholder="예: gyosa-seongyosa"></label>
    <label class="f">Firebase 프로젝트<input class="inp" name="firebaseProject" value="${esc(a.firebaseProject)}" placeholder="예: daniel-amatz"></label>
    <label class="f">버전<input class="inp" name="version" value="${esc(a.version)}" placeholder="예: v12"></label>
    <label class="f">보안 규칙 버전<input class="inp" name="rulesVer" value="${esc(a.rulesVer)}" placeholder="예: v1.9"></label>
    <label class="f">관리자 화면<input class="inp" name="adminPage" value="${esc(a.adminPage)}" placeholder="예: admin.html"></label>
    <label class="f">순서 ${info("작은 숫자가 위로 올라와요.")}<input class="inp" name="order" type="number" value="${esc(a.order ?? "")}"></label>
    <div class="f full">아이콘<div class="row" id="iconPick" style="gap:6px">${ICONS.map(i => `<button type="button" class="btn icon s ${a.icon === i ? "primary" : ""}" data-icon="${i}" aria-label="${i}">${ms(i)}</button>`).join("")}</div>
      <input type="hidden" name="icon" value="${esc(a.icon || "apps")}"></div>
    <label class="f full">관련 링크 ${info("한 줄에 하나씩 '이름 | 주소'로 적어요. 예: 구글 시트 | https://docs.google.com/...")}<textarea class="inp" name="links" style="font-family:var(--font);min-height:70px" placeholder="학부모 신청서 | https://forms.gle/...">${esc(linksText(a.links))}</textarea></label>
    <label class="f full">메모<textarea class="inp" name="memo" placeholder="해야 할 일, 알아 둘 점">${esc(a.memo)}</textarea></label>
  </form>`, `<button class="btn" data-close>닫기</button><button class="btn primary" id="appSave">${ms("check")}저장</button>`);
  $$("#iconPick [data-icon]").forEach(b => b.onclick = () => {
    $$("#iconPick [data-icon]").forEach(x => x.classList.remove("primary")); b.classList.add("primary"); $('#appForm [name="icon"]').value = b.dataset.icon;
  });
  $("#appSave").onclick = async () => {
    const f = $("#appForm"); if (!f.reportValidity()) return;
    const d = Object.fromEntries(new FormData(f));
    d.order = d.order === "" ? null : Number(d.order);
    d.name = d.name.trim(); d.url = d.url.trim(); d.repo = d.repo.trim(); d.links = parseLinks(d.links);
    try { await saveApp(id, d, id ? "고치기" : "추가"); closeDlg(); toast(id ? "고쳤어요." : "추가했어요."); render(); publishChecklist(); }
    catch (e) { reportErr(e); toast("저장하지 못했어요."); }
  };
}

/* ---------- 저장 + 타임머신 ---------- */
function plain(a) { const { id, ...rest } = a; return rest; }
async function snapshotApp(id, reason) {
  const prev = S.apps.find(a => a.id === id); if (!prev) return;
  await addDoc(collection(db, "apps", id, "history"), { data: plain(prev), reason, savedAt: serverTimestamp() });
  const qs = await getDocs(query(collection(db, "apps", id, "history"), orderBy("savedAt", "desc")));
  const extra = qs.docs.slice(15);
  if (extra.length) { const b = writeBatch(db); extra.forEach(d => b.delete(d.ref)); await b.commit(); }
}
async function saveApp(id, data, reason) {
  if (id) { await snapshotApp(id, reason); await updateDoc(doc(db, "apps", id), { ...data, updatedAt: serverTimestamp() }); }
  else await addDoc(collection(db, "apps"), { ...data, deleted: false, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
}
async function openHistory(id) {
  const a = S.apps.find(x => x.id === id);
  openDlg(`${ms("history")}타임머신 · ${esc(a?.name)}`, `<p class="muted" style="margin-top:0">저장하기 직전 모습을 최근 15개까지 보관해요. 되돌리면 지금 모습도 먼저 보관되니, 되돌린 것도 다시 되돌릴 수 있어요.</p><div id="histList">불러오는 중…</div>`,
    `<button class="btn" data-close>닫기</button>`);
  const qs = await getDocs(query(collection(db, "apps", id, "history"), orderBy("savedAt", "desc")));
  const items = qs.docs.map(d => ({ hid: d.id, ...d.data() }));
  $("#histList").innerHTML = items.length ? `<div class="list">${items.map(h => `<div class="li">
    <div style="flex:1;min-width:0"><div class="t">${fmtTime(h.savedAt)} <span class="chip">${esc(h.reason || "저장")} 전</span></div>
    <div class="s">${esc(h.data?.name)} · ${esc(STATUS[h.data?.status]?.[0] || "")} · ${esc(h.data?.version || "버전 없음")}${h.data?.deleted ? " · 휴지통" : ""}</div></div>
    <button class="btn s" data-restore="${h.hid}">${ms("restore")}되돌리기</button></div>`).join("")}</div>` : empty("아직 보관된 모습이 없어요.");
  $$("[data-restore]").forEach(b => b.onclick = async () => {
    const h = items.find(x => x.hid === b.dataset.restore);
    try { await snapshotApp(id, "되돌리기"); await setDoc(doc(db, "apps", id), { ...h.data, updatedAt: serverTimestamp() });
      closeDlg(); toast("그때 모습으로 되돌렸어요."); }
    catch (e) { reportErr(e); toast("되돌리지 못했어요."); }
  });
}

/* ---------- 접속 확인 ---------- */
async function pingUrl(url) {
  const t0 = performance.now(), ac = new AbortController(), h = setTimeout(() => ac.abort(), 8000);
  try {
    // 같은 주소 안의 사이트(GitHub Pages)는 실제 응답을 보고, 바깥 사이트는 닿는지만 봄
    const same = sameOrigin(url);
    const r = await fetch(url, same ? { cache: "no-store", signal: ac.signal } : { mode: "no-cors", cache: "no-store", signal: ac.signal });
    return { ok: same ? r.ok : true, ms: Math.round(performance.now() - t0), at: Date.now() };
  }
  catch { return { ok: false, ms: null, at: Date.now() }; }
  finally { clearTimeout(h); }
}
async function pingApps(list, silent) {
  list = list.filter(a => a.url);
  if (!list.length) return silent || toast("확인할 주소가 없어요.");
  if (!silent) toast(`${list.length}개 앱 접속 확인 중…`);
  const res = await Promise.all(list.map(async a => [a, await pingUrl(a.url)]));
  await Promise.all(res.map(([a, p]) => updateDoc(doc(db, "apps", a.id), { ping: p }).catch(reportErr)));
  const bad = res.filter(r => !r[1].ok).length;
  if (!silent || bad) toast(bad ? `${bad}개 앱이 응답하지 않아요.` : "모두 응답해요.");
}

/* =========================================================
   주간 점검
   ========================================================= */
function viewCheck() {
  const act = activeApps();
  if (!act.length) return `<div class="card">${empty("점검할 앱이 없어요. 앱 목록에서 앱을 추가해 주세요.")}</div>`;
  if (checkGroup !== "all" && !usedGroups().includes(checkGroup)) checkGroup = "all";
  const list = act.filter(a => inGroup(a, checkGroup));
  const done = act.filter(a => isDone(a.id)).length, pct = Math.round(done / act.length * 100);
  const au = S.auto, mode = viewOf("check", "cards");
  const autoCard = `<div class="card" style="margin-bottom:14px"><div class="row">
      <div class="app-ico">${ms("smart_toy")}</div>
      <div style="flex:1;min-width:200px"><div style="font-weight:600">자동 점검 ${info("매주 월요일 아침 6시에 GitHub이 모든 사이트를 열어 봐요. 열림·휴대폰 화면·다크 모드·화면 오류는 자동으로 체크되고, 로그인만 직접 확인하면 돼요.")}</div>
        <div class="muted" style="font-size:var(--t6)">${au?.at ? `마지막 실행 ${fmtTime(au.at)} · ${au.results.length}개 사이트 · 문제 ${au.results.filter(r => !r.ok || r.mobileOverflow > 2 || r.consoleErrors?.length || (r.darkContrast != null && r.darkContrast < 4.5)).length}개` : "아직 실행 기록이 없어요"}</div></div>
      <a class="btn s" href="https://github.com/${REPO}/actions/workflows/weekly-check.yml" target="_blank" rel="noopener">${ms("play_arrow")}지금 실행하기</a>
    </div></div>`;
  const week = `<div class="card" style="margin-bottom:14px"><div class="row">
      <div><div style="font-weight:600">${WID.slice(0, 4)}년 ${Number(WID.slice(6))}주 <span class="muted" style="font-weight:400">· ${weekRange()}</span></div>
      <div class="muted" style="font-size:var(--t6)">5가지를 모두 확인하면 완료 ${info("열림: 사이트가 열리는지 · 로그인: 로그인이 되는지 · 휴대폰: 폰 크기에서 깨지지 않는지 · 다크: 어두운 화면에서 글자가 잘 보이는지 · 오류 없음: 오류 알림판에 새 오류가 없는지")}</div></div>
      <span class="spacer"></span><b style="font-size:var(--t2)">${done}<span class="muted" style="font-size:var(--t5);font-weight:500"> / ${act.length}</span></b></div>
    <div class="bar" style="margin-top:10px;height:12px"><i style="width:${pct}%"></i></div></div>`;
  const tools = `${groupTabs(checkGroup, "data-cgroup", g => act.filter(a => inGroup(a, g)).length)}
    <div class="row" style="margin:12px 0 14px">${viewSwitch("check", [["cards", "앱별 카드", "grid_view"], ["table", "전체 표", "table_chart"]])}</div>`;
  return autoCard + week + tools + (!list.length ? `<div class="card">${empty("이 묶음에는 점검할 앱이 없어요.")}</div>`
    : mode === "table" ? checkTable(list) : `<div class="cgrid">${list.map(checkCard).join("")}</div>`);
}

async function setCheck(id, items, extra = {}) {
  await setDoc(doc(db, "weeks", WID), { wid: WID, updatedAt: serverTimestamp(), apps: { [id]: { items, at: serverTimestamp(), ...extra } } }, { merge: true });
}

/* =========================================================
   주소록: 사이트 주소 + 외부 링크
   ========================================================= */
let linksTab = "sites", linksGroup = "all";
function viewLinks() {
  const all = liveApps();
  if (linksGroup !== "all" && !usedGroups().includes(linksGroup)) linksGroup = "all";
  // 외부 링크: 직접 적은 것 + 자동 점검이 찾은 것 (같은 사이트 안 화면은 '앱 안의 화면'으로)
  const extOf = a => {
    const mine = new Set(subPages(a).map(p => p.url).concat(a.url || "")), rows = [];
    (a.links || []).filter(l => !mine.has(l.url)).forEach(l => rows.push({ name: l.name, url: l.url, src: "직접" }));
    (autoOf(a)?.links || []).forEach(l => { if (!mine.has(l.href) && !rows.some(r => r.url === l.href)) rows.push({ name: l.text || l.href, url: l.href, src: "자동" }); });
    return rows;
  };
  const kinds = {
    sites: ["사이트 주소", "language", a => a.url ? 1 : 0],
    pages: ["앱 안의 화면", "web", a => subPages(a).length],
    ext: ["외부 링크", "link", a => extOf(a).length],
  };
  const k = kinds[linksTab] ? linksTab : "sites", kf = kinds[k][2];
  const cnt = g => all.filter(a => inGroup(a, g)).reduce((t, a) => t + kf(a), 0);
  const head = `<div class="tabs-line">${Object.entries(kinds).map(([key, [l, i, f]]) => `<button data-ltab="${key}" class="${k === key ? "on" : ""}">${ms(i)} ${l} <small class="muted">${all.reduce((t, a) => t + f(a), 0)}</small></button>`).join("")}</div>
    ${groupTabs(linksGroup, "data-lgroup", cnt)}
    <div class="row" style="margin:12px 0 14px"><span class="muted" style="font-size:var(--t6)">${{ sites: "앱마다 사이트 첫 화면 주소예요.", pages: "관리자 화면처럼 한 앱 안에 따로 있는 주소예요. 저장소의 화면 파일을 읽어서 모았어요.", ext: "앱마다 연결해 둔 구글 시트·설문지·드라이브 같은 바깥 주소예요." }[k]}</span>
      <span class="spacer"></span><button class="btn s" data-act="copysites">${ms("content_copy")}전체 주소 복사</button>
      <button class="btn s primary" data-act="addext">${ms("add")}외부 사이트 추가</button></div>`;
  const groups = (linksGroup === "all" ? usedGroups() : [linksGroup]).map(g => [g, all.filter(a => groupOf(a) === g && kf(a))]).filter(x => x[1].length);
  if (!groups.length) return head + `<div class="card">${empty(k === "ext" ? "아직 모인 외부 링크가 없어요. 앱 고치기의 '관련 링크'에 적어 두면 여기에 모여요." : "이 묶음에는 주소가 없어요.")}</div>`;
  const row = (name, url, sub) => `<div class="li lrow"><div class="lrow-m"><div class="t">${name}</div><div class="s">${esc(url)}</div></div>${sub || ""}${linkBtns(url)}</div>`;
  const appHead = (a, n) => `<div class="lapp">${appIco(a, "sm")}<b>${esc(a.name)}</b><span class="muted">${n}개</span><span class="spacer"></span><button class="btn t" data-app="${a.id}">${ms("info")}앱 상태</button></div>`;
  return head + groups.map(([g, apps]) => `<div class="card lgroup"><div class="sec-title">${ms("folder")}${esc(g)} <span class="chip">${apps.reduce((t, a) => t + kf(a), 0)}개</span></div>
    ${k === "sites" ? `<div class="list">${apps.map(a => `<div class="li lrow">${appIco(a)}<div class="lrow-m"><div class="t">${esc(a.name)}${(a.hosting || "github") !== "github" ? ` <span class="chip">${esc(HOSTING[a.hosting] || "외부 사이트")}</span>` : ""}</div><div class="s">${esc(a.url)}</div></div>${linkBtns(a.url)}</div>`).join("")}</div>`
      : k === "pages" ? apps.map(a => { const ps = subPages(a);
          return `<details class="d-more lsub" data-key="lp_${a.id}"><summary>${ms("expand_more")}${appIco(a, "sm")}<b>${esc(a.name)}</b><span class="muted">${ps.length}개</span></summary>
            <div class="list">${ps.map(p => row(esc(p.name), p.url)).join("")}</div></details>`; }).join("")
      : apps.map(a => { const rs = extOf(a);
          return `${appHead(a, rs.length)}<div class="list" style="margin-bottom:10px">${rs.map(r => { let h = ""; try { h = new URL(r.url).hostname.replace(/^www\./, ""); } catch {}
            return row(`${esc(r.name)} <span class="chip">${esc(h)}</span> <span class="chip">${r.src}</span>`, r.url); }).join("")}</div>`; }).join("")}
  </div>`).join("");
}

/* =========================================================
   관리자
   ========================================================= */
let adminTab = "connect";
function viewAdmin() {
  const tabs = [["connect", "새 앱 연결", "add_link"], ["trash", "휴지통", "delete"], ["errors", "오류 알림판", "bug_report"], ["github", "GitHub 불러오기", "download"], ["backup", "백업", "save"]];
  let body = "";
  if (adminTab === "connect") {
    const code = `<script src="${SITE}connect.js" data-app="저장소이름" defer></script>`;
    body = `<div class="card"><div class="sec-title">${ms("bolt")}새 앱을 만들면 이렇게 이어져요</div>
      <div class="list">
        <div class="li"><span class="chip ok">1</span><div style="flex:1"><div class="t">자동 등록</div><div class="s">GitHub에 새 공개 저장소를 만들고 Pages를 켜면, 다음에 관제탑을 열 때 앱 목록에 저절로 들어와요. 이름·아이콘·Firebase 프로젝트·관리자 화면 주소도 사이트에서 읽어 와서 채워요.</div></div>
          <button class="btn s ${S.settings.autoImport ? "primary" : ""}" data-act="toggleauto">${S.settings.autoImport ? ms("toggle_on") + "켜짐" : ms("toggle_off") + "꺼짐"}</button></div>
        <div class="li"><span class="chip ok">2</span><div style="flex:1"><div class="t">연결 코드 한 줄</div><div class="s">앱의 index.html에서 &lt;/body&gt; 바로 앞에 넣으면, 사람들이 실제로 연 때와 화면 오류가 관제탑에 들어와요. '저장소이름'만 바꾸세요.</div></div></div>
      </div>
      <pre class="code">${esc(code)}</pre>
      <div class="row"><button class="btn s primary" data-copy="${esc(code)}">${ms("content_copy")}연결 코드 복사</button>
        <span class="muted" style="font-size:var(--t6)">입력한 내용은 보내지 않아요. 앱 이름·화면 주소·오류 문장·브라우저 종류만 보내요.</span></div>
      <details class="card hc-guide" style="margin-top:12px">
        <summary>${ms("menu_open")}<b>통계 단추를 앱 메뉴 안에 두기</b> <span class="muted" style="font-size:var(--t6)">연결 코드 v4~</span></summary>
        <div class="s" style="margin-top:10px;font-size:var(--t5)">관제탑 주인에게만 보이는 «접속 통계» 단추를 오른쪽 아래 떠 있는 단추 대신 앱 메뉴 안에 둘 수 있어요. 인쇄·PDF 화면에서는 어느 쪽이든 자동으로 숨어요.</div>
        <div class="list" style="margin-top:8px">
          <div class="li"><span class="chip">1</span><div style="flex:1"><div class="t">연결 코드에 data-menu</div><div class="s">떠 있는 단추를 숨겨요.</div></div></div>
        </div>
        <pre class="code">${esc(`<script src="${SITE}connect.js" data-app="저장소이름" data-menu defer></script>`)}</pre>
        <div class="list">
          <div class="li"><span class="chip">2</span><div style="flex:1"><div class="t">메뉴 단추에 data-hc-menu</div><div class="s">누르면 통계 창이 열려요. 주인이 아니면 저절로 숨어요(연결 코드 v5).<br>자리: 왼쪽 메뉴 → 맨 아래 · 아래 탭만 → ⚙ 설정 서랍 «관리자» 칸 · 메뉴가 마땅치 않으면 떠 있는 단추 그대로</div></div></div>
        </div>
        <pre class="code">${esc(`<button type="button" data-hc-menu>접속 통계</button>`)}</pre>
        <div class="s muted" style="font-size:var(--t6)">더: 주인이면 &lt;html&gt;에 hc-owner 표시가 붙어요 · 주인에게만 보일 묶음은 class="hc-only" · 자바스크립트로 열기는 window.hcOpenStats() · 화면이 많은 앱은 공통 파일에서 window.HC_MENU = true</div>
        <div class="row" style="margin-top:8px"><button class="btn s" data-copy="${esc(`<script src="${SITE}connect.js" data-app="저장소이름" data-menu defer></script>`)}">${ms("content_copy")}메뉴형 연결 코드 복사</button></div>
      </details>
      <div class="list" style="margin-top:8px">
        <div class="li"><span class="chip ok">3</span><div style="flex:1"><div class="t">매주 자동 점검</div><div class="s">월요일 아침마다 모든 사이트를 열어 보고 주간 점검에 자동으로 체크해요. 새 앱도 자동으로 포함돼요.</div></div></div>
      </div>
      <div class="list">
        <div class="li"><span class="chip">4</span><div style="flex:1"><div class="t">GitHub 밖에 올린 사이트만 직접</div><div class="s">Cloudflare Pages·비공개 저장소·다른 호스팅은 자동으로 찾지 못해요. 주소록에서 '외부 사이트 추가'로 한 번만 넣어 주세요. 그 뒤 점검은 자동이에요.</div></div>
          <button class="btn s" data-act="addext">${ms("add")}외부 사이트 추가</button></div>
      </div>
      <p class="muted" style="font-size:var(--t6)">마지막 GitHub 확인 ${S.settings.lastGhSync ? fmtTime(S.settings.lastGhSync) : "-"} · <a href="#" data-act="syncnow">지금 확인</a>
        · <a href="#" data-act="rescan">앱 정보 다시 읽기</a></p></div>
      <div class="card" style="margin-top:14px"><div class="sec-title">${ms("bolt")}연결 코드를 넣은 앱 <span class="chip">${liveApps().filter(connOf).length} / ${liveApps().filter(a => a.scan).length}</span>
        ${info("연결 코드를 넣은 앱만 실제로 쓴 때와 화면 오류가 관제탑에 들어와요.")}</div>
        <div class="row" style="gap:6px">${liveApps().filter(a => a.scan).map(a => `<span class="chip ${a.scan.connected ? "ok" : ""}">${a.scan.connected ? ms("check") : ""}${esc(a.name)}</span>`).join("") || `<span class="muted" style="font-size:var(--t6)">앱 정보를 읽는 중이에요.</span>`}</div></div>`;
  } else if (adminTab === "trash") {
    const del = S.apps.filter(a => a.deleted);
    body = `<div class="card"><p class="muted" style="margin-top:0">휴지통으로 보낸 앱이에요. 되살리거나 완전히 지울 수 있어요. 앱마다 고친 기록은 <b>앱 목록 › 타임머신</b>에서 볼 수 있어요.</p>
      ${del.length ? `<div class="list">${del.map(a => `<div class="li">${appIco(a)}
        <div style="flex:1;min-width:0"><div class="t">${esc(a.name)}</div><div class="s">버린 때 ${fmtTime(a.deletedAt)}</div></div>
        <button class="btn s" data-act="untrash" data-id="${a.id}">${ms("restore_from_trash")}되살리기</button>
        <button class="btn s danger" data-act="purge" data-id="${a.id}">${ms("delete_forever")}완전히 지우기</button></div>`).join("")}</div>` : empty("휴지통이 비어 있어요.")}</div>`;
  } else if (adminTab === "errors") {
    body = `<div class="card"><div class="row" style="margin-bottom:6px"><span class="muted" style="font-size:var(--t6)">관제탑 화면에서 난 오류를 모아요. 입력한 자료는 보내지 않아요.</span><span class="spacer"></span>
      ${S.errors.length ? `<button class="btn s danger" data-act="clearerr">${ms("delete_sweep")}모두 지우기</button>` : ""}</div>
      ${S.errors.length ? `<div class="list">${S.errors.map(e => `<div class="li" style="align-items:flex-start"><span class="chip bad">${ms("error")}</span>
        <div style="flex:1;min-width:0"><div class="t" style="word-break:break-all">${esc(e.msg)}</div>
        <div class="s">${fmtTime(e.at)} · ${esc(e.page || "")} ${e.src ? "· " + esc(e.src) + ":" + esc(e.line) : ""}</div><div class="s">${esc(e.ua || "")}</div></div></div>`).join("")}</div>` : empty("새 오류가 없어요.")}</div>`;
  } else if (adminTab === "github") {
    body = `<div class="card"><div class="row"><label class="f" style="flex:1;min-width:180px">GitHub 계정<input class="inp" id="ghUser" value="${esc(S.settings.ghUser || GITHUB_USER)}"></label>
      <button class="btn primary" data-act="ghload" style="align-self:flex-end">${ms("sync")}저장소 불러오기</button></div>
      <p class="muted" style="font-size:var(--t6)">공개 저장소만 보여요. GitHub Pages가 켜진 저장소는 사이트 주소를 자동으로 채워요.</p><div id="ghList"></div></div>`;
  } else {
    body = `<div class="card"><div class="sec-title">${ms("autorenew")}자동 백업 ${info("일주일에 한 번, 관제탑을 열 때 앱 목록과 점검 기록을 관제탑 안에 따로 보관해요. 최근 8개까지 남아요.")}</div>
      <p class="muted" style="margin-top:0;font-size:var(--t6)">마지막 자동 백업 ${S.settings.lastBackup ? fmtTime(S.settings.lastBackup) : "-"}</p>
      <div id="bkList" class="muted">불러오는 중…</div>
      <div class="row" style="margin-top:10px"><button class="btn s" data-act="backupnow">${ms("backup")}지금 백업</button>
      <button class="btn s primary" data-act="export">${ms("download")}파일로 내려받기</button></div></div>
      <div class="card" style="margin-top:14px"><div class="sec-title">${ms("admin_panel_settings")}관제 권한</div>
      <div class="list">${kv("들어올 수 있는 계정", esc(OWNER_EMAIL))}${kv("지금 로그인", esc(S.user.email))}${kv("앱 버전", APP_VER)}</div>
      <p class="muted" style="font-size:var(--t6)">계정은 보안 규칙에 적혀 있어서, 다른 계정은 로그인해도 자료를 볼 수 없어요.</p></div>`;
  }
  if (adminTab === "backup") setTimeout(drawBackups, 0);
  return `<div class="tabs-line">${tabs.map(t => `<button data-atab="${t[0]}" class="${adminTab === t[0] ? "on" : ""}">${ms(t[2])} ${t[1]}${t[0] === "errors" && S.errors.length ? ` <span class="chip bad">${S.errors.length}</span>` : t[0] === "trash" && S.apps.some(a => a.deleted) ? ` <span class="chip">${S.apps.filter(a => a.deleted).length}</span>` : ""}</button>`).join("")}</div>${body}`;
}
let ghCache = null; const ghAdded = new Set();
async function loadGithub() {
  const user = $("#ghUser").value.trim() || GITHUB_USER;
  if (user !== S.settings.ghUser) saveSettings({ ghUser: user });
  $("#ghList").innerHTML = `<p class="muted">불러오는 중…</p>`;
  try {
    const r = await fetch(`https://api.github.com/users/${encodeURIComponent(user)}/repos?per_page=100&sort=pushed`);
    if (!r.ok) throw new Error("GitHub 응답 " + r.status);
    ghCache = (await r.json()).filter(x => !x.fork);
    drawGithub(user);
  } catch (e) { $("#ghList").innerHTML = empty("저장소를 불러오지 못했어요. 잠시 뒤 다시 눌러 주세요."); reportErr(e); }
}
function drawGithub(user) {
  const have = new Set([...S.apps.filter(a => !a.deleted).map(a => (a.repo || "").toLowerCase()), ...ghAdded]);
  const rows = ghCache.map(r => ({ r, has: have.has(r.name.toLowerCase()), url: r.has_pages ? `https://${user.toLowerCase()}.github.io/${r.name}/` : (r.homepage || "") }));
  const addable = rows.filter(x => !x.has && x.r.has_pages);
  $("#ghList").innerHTML = rows.length ? `<div class="row" style="margin:8px 0"><span class="muted" style="font-size:var(--t6)">${rows.length}개 저장소 · 사이트 있는 것 중 안 넣은 것 ${addable.length}개</span><span class="spacer"></span>
    ${addable.length ? `<button class="btn s primary" data-act="ghall">${ms("playlist_add")}사이트 있는 것 모두 넣기</button>` : ""}</div>
    <div class="list">${rows.map(x => `<div class="li"><div class="app-ico">${ms(x.r.has_pages ? "public" : "folder")}</div>
      <div style="flex:1;min-width:0"><div class="t">${esc(x.r.name)}</div><div class="s">${x.r.has_pages ? "사이트 있음" : "사이트 없음"} · 마지막 올림 ${fmtTime(x.r.pushed_at)}</div></div>
      ${x.has ? `<span class="chip ok">${ms("check")}등록됨</span>` : `<button class="btn s" data-ghadd="${esc(x.r.name)}">${ms("add")}넣기</button>`}</div>`).join("")}</div>` : empty("공개 저장소가 없어요.");
  $$("[data-ghadd]").forEach(b => b.onclick = async () => { const x = rows.find(y => y.r.name === b.dataset.ghadd); await addFromRepo(x); drawGithub(user); });
  const all = $('[data-act="ghall"]');
  if (all) all.onclick = async () => { for (const x of addable) await addFromRepo(x); toast(`${addable.length}개를 넣었어요.`); drawGithub(user); };
}
async function addFromRepo(x) {
  const c = CATALOG[x.r.name] || {};
  const isSchool = /daniel|gyosa|school|amatz|jihye|parent/i.test(x.r.name);
  await addDoc(collection(db, "apps"), { name: c.name || x.r.name, repo: x.r.name, url: x.url, group: c.group || (isSchool ? "학교" : "기타"), status: "live",
    hosting: "github", icon: c.icon || "apps", memo: x.r.description || "", pushedAt: x.r.pushed_at || null, deleted: false, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  ghAdded.add(x.r.name.toLowerCase());
}
function exportAll() {
  const data = { exportedAt: new Date().toISOString(), apps: S.apps, weeks: S.weeks };
  const blob = new Blob([JSON.stringify(data, (k, v) => v?.toDate ? v.toDate().toISOString() : v, 2)], { type: "application/json" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `관제탑-백업-${new Date().toISOString().slice(0, 10)}.json`; a.click();
}

/* =========================================================
   열 때 알아서 하는 일: 새 앱 등록 · 자동 백업 · 자동 점검 결과 · 접속 확인
   ========================================================= */
async function startup() {
  for (let i = 0; i < 20 && !settingsLoaded; i++) await new Promise(r => setTimeout(r, 150));   // 계정 설정이 먼저 오기를 잠깐 기다림
  try { await loadAuto(); } catch (e) { reportErr(e); }
  if ((S.settings.catalogVer || 0) < CATALOG_VER) { try { await applyCatalog(); } catch (e) { reportErr(e); } }
  const noPush = liveApps().some(a => a.repo && (a.hosting || "github") === "github" && a.pushedAt === undefined);
  const gap = Date.now() - (S.settings.lastGhSync || 0);
  if (gap > 6 * 3600000 || (noPush && gap > 10 * 60000)) syncGithub(true).catch(reportErr).finally(() => setTimeout(scanStale, 1500));
  else setTimeout(scanStale, 1500);
  if (Date.now() - (S.settings.lastBackup || 0) > 7 * 86400000) backupNow(true).catch(reportErr);
  const stale = liveApps().filter(a => a.url && (!a.ping || Date.now() - a.ping.at > 6 * 3600000));
  if (stale.length) pingApps(stale, true).catch(reportErr);
  publishChecklist();
}

/* 이름표(catalog.js) 적용: 아직 손대지 않은 칸만 채우고, GitHub 밖 사이트를 넣음. 먼저 백업함 */
async function applyCatalog() {
  const norm = u => String(u || "").replace(/\/+$/, "").toLowerCase();
  const ups = [], adds = [], rescan = [];
  for (const a of S.apps.filter(x => !x.deleted)) {
    const c = CATALOG[a.repo]; if (!c) continue;
    const p = {};
    if (c.name && (!a.name || a.name === a.repo)) p.name = c.name;
    if (c.group && (!a.group || a.group === "개인" || a.group === "기타")) p.group = c.group;
    if (c.icon && (!a.icon || a.icon === "apps")) p.icon = c.icon;
    // 앱 정보(버전·Firebase·보안 규칙·관리자 화면): 이름표의 factsVer가 올라갔을 때 한 번만 채움
    if (c.facts && (a.factsVer || 0) < (c.factsVer || 1)) { Object.assign(p, c.facts); p.factsVer = c.factsVer || 1; rescan.push(a.id); }
    if (Object.keys(p).length) ups.push([a.id, p]);
  }
  const ignored = (S.settings.ignoredRepos || []).map(x => x.toLowerCase());
  for (const e of EXTERNAL_SITES) {
    if (S.apps.some(a => norm(a.url) === norm(e.url)) || ignored.includes((e.repo || "").toLowerCase())) continue;
    const f = CATALOG[e.repo]?.facts ? { ...CATALOG[e.repo].facts, factsVer: CATALOG[e.repo].factsVer || 1 } : {};
    adds.push({ ...f, ...e, status: "live", deleted: false, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  }
  if (ups.length || adds.length) {
    if (S.apps.length) await backupNow(true);
    const b = writeBatch(db);
    ups.forEach(([id, p]) => b.update(doc(db, "apps", id), p));
    adds.forEach(d => b.set(doc(collection(db, "apps")), d));
    await b.commit();
    toast(`앱 이름·묶음을 정리했어요${adds.length ? ` · 외부 사이트 ${adds.length}개 추가` : ""}. (먼저 백업해 두었어요)`);
    setTimeout(publishChecklist, 1500);
    // 정보를 새로 받은 앱은 사이트를 바로 다시 읽어 연결 코드·화면을 확인
    setTimeout(() => rescan.forEach(id => { const a = S.apps.find(x => x.id === id); if (a?.url) scanApp(a).catch(() => {}); }), 2500);
  }
  saveSettings({ catalogVer: CATALOG_VER });
}

/* GitHub 확인: 마지막으로 올린 날 기록 + 새 사이트 자동 등록 (휴지통·완전히 지운 앱은 다시 넣지 않음) */
async function syncGithub(silent, importNew = S.settings.autoImport) {
  const user = S.settings.ghUser || GITHUB_USER;
  const r = await fetch(`https://api.github.com/users/${encodeURIComponent(user)}/repos?per_page=100&sort=pushed`);
  if (!r.ok) { if (!silent) toast("GitHub에 연결하지 못했어요."); return; }
  const all = (await r.json()).filter(x => !x.fork);
  const b = writeBatch(db); let n = 0;
  for (const x of all) {
    const a = S.apps.find(y => !y.deleted && (y.repo || "").toLowerCase() === x.name.toLowerCase() && (y.hosting || "github") === "github");
    if (a && a.pushedAt !== x.pushed_at) { b.update(doc(db, "apps", a.id), { pushedAt: x.pushed_at }); n++; }
  }
  if (n) await b.commit();
  const known = new Set([...S.apps.map(appKey), ...(S.settings.ignoredRepos || []).map(s => s.toLowerCase()), ...ghAdded]);
  const fresh = importNew ? all.filter(x => x.has_pages && !known.has(x.name.toLowerCase())) : [];
  for (const x of fresh) await addFromRepo({ r: x, url: `https://${user.toLowerCase()}.github.io/${x.name}/` });
  saveSettings({ lastGhSync: Date.now() });
  if (fresh.length) { toast(`새 앱 ${fresh.length}개를 목록에 넣었어요: ${fresh.map(x => x.name).join(", ")}`); setTimeout(scanStale, 2500); }
  else if (!silent) toast("새로 생긴 앱이 없어요.");
}

/* 앱 정보 자동 채우기: 같은 주소(GitHub Pages) 안의 사이트에서 이름·아이콘·Firebase 프로젝트·다른 화면·버전을 읽음 */
async function scanApp(a) {
  const base = /\/$|\.html?$/.test(a.url) ? a.url : a.url + "/";
  const get = async u => { const r = await fetch(u, { cache: "no-store" }); return r.ok ? r.text() : ""; };
  const abs = (p, b = base) => { try { return new URL(p, b).href; } catch { return ""; } };
  const h = await get(base); if (!h) throw new Error("사이트를 읽지 못했어요");
  const d = new DOMParser().parseFromString(h, "text/html");
  const out = { at: Date.now(), title: (d.title || "").trim().slice(0, 80), name: "", icon: "", theme: "", fb: [], pages: [], ver: "",
    connected: /hyunwoo-control\/connect\.js/.test(h) };
  const ico = d.querySelector('link[rel="apple-touch-icon"]')?.getAttribute("href") || d.querySelector('link[rel~="icon"]')?.getAttribute("href");
  if (ico) out.icon = abs(ico);
  const man = d.querySelector('link[rel="manifest"]')?.getAttribute("href");
  if (man) try {
    const mu = abs(man), j = JSON.parse(await get(mu));
    out.name = String(j.name || j.short_name || "").split(" — ")[0].trim().slice(0, 40); out.theme = String(j.theme_color || "").slice(0, 20);
    const ic = (j.icons || []).find(i => /192/.test(i.sizes || "")) || (j.icons || [])[0]; if (ic?.src) out.icon = abs(ic.src, mu);
  } catch {}
  if (!out.name) out.name = out.title.split(" — ")[0].trim().slice(0, 40);
  // Firebase 프로젝트·버전: 화면 파일 → firebase-config.js → 화면이 부르는 파일 순으로 찾음
  const pick = t => {
    for (const m of t.matchAll(/projectId["']?\s*:\s*["']([\w-]+)["']/g)) if (!out.fb.includes(m[1]) && out.fb.length < 3) out.fb.push(m[1]);
    if (!out.ver) { const v = t.match(/(?:APP_VER|APP_VERSION|VERSION)\s*=\s*["']([^"']{1,24})["']/); if (v) out.ver = v[1]; }
  };
  pick(h);
  const scripts = [...d.querySelectorAll("script[src]")].map(x => x.getAttribute("src")).filter(x => x && !/^(https?:)?\/\//.test(x)).slice(0, 6).map(x => abs(x));
  for (const u of [...scripts, abs("firebase-config.js")]) {
    if (out.fb.length && out.ver) break;
    try { pick((await get(u)).slice(0, 800000)); } catch {}
  }
  // 다른 화면: 첫 화면에 적힌 .html + 관리자 화면(admin.html)이 있는지
  const files = [...new Set([...h.matchAll(/href=["']\.?\/?([\w-]+\.html)(?:[?#][^"']*)?["']/g)].map(m => m[1]))].filter(f => f !== "index.html").slice(0, 8);
  if (!files.includes("admin.html")) files.push("admin.html");
  for (const f of files) {
    let t = ""; try { t = await get(abs(f)); } catch {}
    if (!t) continue;
    const title = ((t.match(/<title>([^<]*)/i) || [])[1] || "").trim().slice(0, 40);
    // 화면 이름에서 앱 이름 부분은 뺌 ("회의록 · 교사 선교사" → "회의록")
    const parts = title.split(/\s[·—|-]\s/).map(x => x.trim()).filter(x => x && !out.name.includes(x) && !out.title.includes(x));
    out.pages.push({ file: f, url: abs(f), name: (parts.join(" · ") || title || (f === "admin.html" ? "관리자" : f)).slice(0, 40) });
  }
  const patch = { scan: out };
  if (out.name && (!a.name || a.name === a.repo)) patch.name = out.name;
  if (!a.firebaseProject && out.fb[0]) patch.firebaseProject = out.fb[0];
  await updateDoc(doc(db, "apps", a.id), patch);
}
let _scanning = false;
async function scanStale(force) {
  if (_scanning) return 0; _scanning = true;
  try {
    const list = liveApps().filter(a => a.url && (sameOrigin(a.url) || /^https:\/\/[\w-]+\.pages\.dev\//.test(a.url)) && (force === true || !a.scan || Date.now() - a.scan.at > 7 * 86400000));
    for (const a of list) { try { await scanApp(a); } catch (e) { console.warn("앱 정보 읽기 실패:", a.name, e); } }
    return list.length;
  } finally { _scanning = false; }
}

/* 자동 점검이 볼 주소 목록(이름·주소만, 누구나 읽기 가능) */
let _lastPub = "";
function publishChecklist() {
  const sites = liveApps().filter(a => a.url && a.status !== "paused").map(a => ({ name: a.name, url: a.url, repo: a.repo || "" }));
  const j = JSON.stringify(sites); if (j === _lastPub) return; _lastPub = j;
  setDoc(doc(db, "public", "checklist"), { sites, updatedAt: serverTimestamp() }).catch(reportErr);
}

/* 자동 점검 결과 읽기 → 이번 주 점검에 자동 체크 */
async function loadAuto() {
  const r = await fetch(`${SITE}checks/latest.json?t=${Date.now()}`, { cache: "no-store" });
  if (!r.ok) return;
  S.auto = await r.json();
  if (!S.auto?.results || weekId(new Date(S.auto.at)) !== WID) { rerender(); return; }
  for (const a of activeApps()) {
    const res = autoOf(a); if (!res || S.week[a.id]?.autoAt === S.auto.at) continue;
    const auto = { open: !!res.ok, mobile: res.ok && !(res.mobileOverflow > 2), dark: res.ok && !(res.darkContrast != null && res.darkContrast < 4.5),
      noerr: res.ok && !res.consoleErrors?.length && !errCountOf(a) };
    const items = { ...appCheck(a.id) }; const on = {};
    Object.entries(auto).forEach(([k, v]) => { if (v && !items[k]) { items[k] = true; on[k] = true; } });
    await setCheck(a.id, items, { autoAt: S.auto.at, auto: { ...(S.week[a.id]?.auto || {}), ...on } });
  }
  rerender();
}

/* 자동 백업: 관제탑 안 backups 에 보관, 최근 8개 */
async function backupNow(silent) {
  const day = new Date().toISOString().slice(0, 10);
  const weeks = (await getDocs(query(collection(db, "weeks"), orderBy("wid", "desc"), limit(12)))).docs.map(d => d.data());
  await setDoc(doc(db, "backups", day), { at: serverTimestamp(), count: S.apps.length, apps: S.apps.map(a => ({ id: a.id, ...plain(a) })), weeks });
  const all = await getDocs(query(collection(db, "backups"), orderBy("at", "desc")));
  const extra = all.docs.slice(8);
  if (extra.length) { const b = writeBatch(db); extra.forEach(d => b.delete(d.ref)); await b.commit(); }
  saveSettings({ lastBackup: Date.now() });
  if (!silent) { toast("백업했어요."); drawBackups(); }
}
async function drawBackups() {
  const el = $("#bkList"); if (!el) return;
  try {
    const qs = await getDocs(query(collection(db, "backups"), orderBy("at", "desc")));
    const list = qs.docs.map(d => ({ id: d.id, ...d.data() }));
    if (!$("#bkList")) return;
    $("#bkList").innerHTML = list.length ? `<div class="list">${list.map(b => `<div class="li"><div style="flex:1"><div class="t">${esc(b.id)}</div><div class="s">${fmtTime(b.at)} · 앱 ${b.count}개</div></div>
      <button class="btn s" data-bkdl="${esc(b.id)}">${ms("download")}내려받기</button>
      <button class="btn s" data-bkrs="${esc(b.id)}">${ms("restore")}이걸로 되돌리기</button></div>`).join("")}</div>` : empty("아직 백업이 없어요.");
    $$("[data-bkdl]").forEach(x => x.onclick = () => {
      const b = list.find(y => y.id === x.dataset.bkdl);
      const blob = new Blob([JSON.stringify(b, (k, v) => v?.toDate ? v.toDate().toISOString() : v, 2)], { type: "application/json" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `관제탑-백업-${b.id}.json`; a.click();
    });
    $$("[data-bkrs]").forEach(x => x.onclick = () => {
      const b = list.find(y => y.id === x.dataset.bkrs);
      confirmDlg(`${b.id} 백업으로 앱 목록을 되돌릴까요?`, "지금 모습을 먼저 백업한 뒤 되돌려요. 그 뒤에 새로 넣은 앱은 그대로 남아요.", "되돌리기", async () => {
        await backupNow(true);
        const wb = writeBatch(db);
        b.apps.forEach(a => { const { id, ...rest } = a; wb.set(doc(db, "apps", id), { ...rest, updatedAt: serverTimestamp() }); });
        await wb.commit(); toast("백업으로 되돌렸어요.");
      });
    });
  } catch (e) { reportErr(e); if ($("#bkList")) $("#bkList").innerHTML = empty("백업 목록을 불러오지 못했어요."); }
}

/* =========================================================
   공통 단추 연결
   ========================================================= */
function bindCommon(root) {
  bindImgs(root);
  $$("[data-act]", root).forEach(b => b.onclick = e => { e.preventDefault(); act(b.dataset.act, b.dataset.id); });
  $$("[data-go2]", root).forEach(b => b.onclick = () => { if (root.id === "sideBody") closeSide(); go(b.dataset.go2); });
  $$("[data-app]", root).forEach(b => b.onclick = e => { e.preventDefault(); openAppSide(b.dataset.app); });
  $$("[data-filter]", root).forEach(b => b.onclick = () => { appFilter = b.dataset.filter; render(); });
  $$("[data-atab]", root).forEach(b => b.onclick = () => { adminTab = b.dataset.atab; render(); });
  $$("[data-ltab]", root).forEach(b => b.onclick = () => { linksTab = b.dataset.ltab; render(); });
  $$("[data-lgroup]", root).forEach(b => b.onclick = () => { linksGroup = b.dataset.lgroup; render(); });
  $$("[data-cgroup]", root).forEach(b => b.onclick = () => { checkGroup = b.dataset.cgroup; render(); });
  $$("[data-vp]", root).forEach(b => b.onclick = () => { visPeriod = b.dataset.vp; render(); });
  $$("[data-who]", root).forEach(b => b.onclick = () => { whoApp = b.dataset.who; render(); });
  $$("[data-wp]", root).forEach(b => b.onclick = () => { whoPeriod = b.dataset.wp; render(); });
  $$("[data-view]", root).forEach(b => b.onclick = () => { const [v, k] = b.dataset.view.split("|"); saveSettings({ views: { ...(S.settings.views || {}), [v]: k } }); render(); });
  $$("[data-copy]", root).forEach(b => b.onclick = e => { e.preventDefault(); copyText(b.dataset.copy); });
  // 찾기: 화면을 다시 그리지 않고 숨기기만(한글 입력이 끊기지 않게)
  const sr = $("#appSearch", root);
  if (sr) sr.oninput = () => { appSearch = sr.value; const q = appSearch.toLowerCase();
    $$("details.drawer[data-q]", root).forEach(d => d.style.display = !q || d.dataset.q.includes(q) ? "" : "none"); };
  $$("details[data-key]", root).forEach(d => d.addEventListener("toggle", () => {
    keepOpen[d.dataset.key] = d.open;
    if (d.classList.contains("drawer") && !!S.settings.open?.[d.dataset.key] !== d.open)
      saveSettings({ open: { ...(S.settings.open || {}), [d.dataset.key]: d.open } });
  }));
  $$("[data-ck]", root).forEach(b => b.onclick = async () => {
    const [id, k] = b.dataset.ck.split("|"); const it = { ...appCheck(id), [k]: !appCheck(id)[k] };
    b.classList.toggle("on", it[k]);
    try { await setCheck(id, it); } catch (e) { reportErr(e); toast("저장하지 못했어요."); }
  });
  $$("[data-note]", root).forEach(t => t.onchange = () => setCheck(t.dataset.note, appCheck(t.dataset.note), { note: t.value }).then(() => toast("메모를 저장했어요.")).catch(reportErr));
  if (S.view === "admin" && adminTab === "github" && ghCache) drawGithub(S.settings.ghUser || GITHUB_USER);
  enhanceSelects(root);
}
async function act(a, id) {
  const app = S.apps.find(x => x.id === id);
  switch (a) {
    case "add": return editApp();
    case "edit": return editApp(id);
    case "hist": return openHistory(id);
    case "gh": adminTab = "github"; go("admin"); return setTimeout(loadGithub, 50);
    case "ghload": return loadGithub();
    case "pingall": return pingApps(liveApps());
    case "ping1": return pingApps([app]);
    case "phone": return window.open(app.url, "phone_" + id, "width=390,height=844");
    case "allck": return setCheck(id, Object.fromEntries(CHECKS.map(c => [c[0], true]))).then(() => toast("모두 확인했어요."));
    case "trash": return confirmDlg(`'${app.name}'을(를) 휴지통으로 보낼까요?`, "관리자 › 휴지통에서 되살릴 수 있어요.", "휴지통으로", async () => {
      await saveApp(id, { deleted: true, deletedAt: serverTimestamp() }, "휴지통으로"); toast("휴지통으로 보냈어요."); setTimeout(publishChecklist, 800); });
    case "untrash": await saveApp(id, { deleted: false, deletedAt: null }, "되살리기"); setTimeout(publishChecklist, 800); return toast("되살렸어요.");
    case "purge": return confirmDlg(`'${app.name}'을(를) 완전히 지울까요?`, "완전히 지우면 되살릴 수 없어요. GitHub에 사이트가 남아 있어도 다시 자동 등록하지 않아요.", "완전히 지우기", async () => {
      const qs = await getDocs(collection(db, "apps", id, "history")); const b = writeBatch(db);
      qs.docs.forEach(d => b.delete(d.ref)); b.delete(doc(db, "apps", id)); await b.commit();
      if (app.repo) saveSettings({ ignoredRepos: [...new Set([...(S.settings.ignoredRepos || []), app.repo])] });
      toast("완전히 지웠어요."); });
    case "toggleauto": saveSettings({ autoImport: !S.settings.autoImport }); return render();
    case "syncnow": return syncGithub(false, true).catch(reportErr);
    case "fav": return updateDoc(doc(db, "apps", id), { fav: !app.fav }).then(() => toast(app.fav ? "자주 쓰는 앱에서 뺐어요." : "홈 '바로 열기' 맨 앞에 둘게요.")).catch(reportErr);
    case "launchall": launchAll = !launchAll; return render();
    case "todoall": todoAll = !todoAll; return render();
    case "memo": return memoDlg(id);
    case "visload": return loadVisits(true);
    case "pagescan": return scanPages(true);
    case "printrep": return window.print();
    case "notifyon": return enableNotify();
    case "rescan": toast("앱 정보를 다시 읽는 중…"); return scanStale(true).then(n => toast(`${n}개 앱 정보를 다시 읽었어요.`)).catch(reportErr);
    case "backupnow": return backupNow(false).catch(e => { reportErr(e); toast("백업하지 못했어요."); });
    case "addext": return editApp(null, { hosting: "external" });
    case "copysites": return copyText(liveApps().filter(a => a.url).flatMap(a => [`${a.name}\t${a.url}`, ...subPages(a).map(p => `${a.name} › ${p.name}\t${p.url}`)]).join("\n"));
    case "clearerr": return confirmDlg("오류 기록을 모두 지울까요?", "지운 오류 기록은 되살릴 수 없어요.", "모두 지우기", async () => {
      const b = writeBatch(db); S.errors.forEach(e => b.delete(doc(db, "errors", e.id))); await b.commit(); toast("지웠어요."); });
    case "export": return exportAll();
  }
}

/* ---------- 창 ---------- */
function openDlg(title, body, foot) {
  const d = $("#dlg"); d.innerHTML = `<div class="dh">${title}</div><div class="db">${body}</div><div class="df">${foot}</div>`;
  $$("[data-close]", d).forEach(b => b.onclick = closeDlg); enhanceSelects(d); d.showModal();
}
function closeDlg() { const d = $("#dlg"); if (d.open) d.close(); render(); }
$("#dlg").addEventListener("cancel", () => setTimeout(render, 0));
function confirmDlg(title, desc, okLabel, fn) {
  openDlg(`${ms("help")}${esc(title)}`, `<p style="margin:0">${esc(desc)}</p>`, `<button class="btn" data-close>그만두기</button><button class="btn primary" id="okBtn">${esc(okLabel)}</button>`);
  $("#okBtn").onclick = async () => { try { await fn(); } catch (e) { reportErr(e); toast("하지 못했어요."); } closeDlg(); };
}

/* ---------- 컴퓨터(마우스)에서는 화면 안 목록 ---------- */
function enhanceSelects(root) {
  if (!matchMedia("(pointer:fine)").matches) return;
  $$("select.inp", root).forEach(sel => {
    if (sel.dataset.enh) return; sel.dataset.enh = 1; sel.style.display = "none";
    const w = document.createElement("div"); w.className = "csel";
    const btn = document.createElement("button"); btn.type = "button"; btn.className = "csel-btn";
    const label = () => btn.innerHTML = `<span>${esc(sel.options[sel.selectedIndex]?.text)}</span>${ms("expand_more")}`;
    label(); w.append(btn); sel.after(w);
    btn.onclick = e => {
      e.stopPropagation(); const old = $(".csel-list", w); if (old) return old.remove();
      $$(".csel-list").forEach(x => x.remove());
      const l = document.createElement("div"); l.className = "csel-list"; l.setAttribute("role", "listbox");
      [...sel.options].forEach((o, i) => { const b = document.createElement("button"); b.type = "button"; b.className = i === sel.selectedIndex ? "on" : "";
        b.innerHTML = `${i === sel.selectedIndex ? ms("check") : `<span style="width:20px"></span>`}${esc(o.text)}`;
        b.onclick = () => { sel.selectedIndex = i; sel.dispatchEvent(new Event("change")); label(); l.remove(); }; l.append(b); });
      w.append(l);
    };
  });
}
document.addEventListener("click", () => $$(".csel-list").forEach(x => x.remove()));

/* =========================================================
   설정 서랍
   ========================================================= */
function openSide() {
  sideApp = null; $("#side").classList.remove("wide");
  $("#sideIco").textContent = "settings"; $("#sideTitle").textContent = "설정";
  const s = S.settings, wg = widgetsOn();
  const seg = (k, opts) => `<div class="tabs">${opts.map(([v, l, i]) => `<button data-set="${k}|${v}" class="${s[k] === v ? "on" : ""}">${i ? ms(i) : ""} ${l}</button>`).join("")}</div>`;
  $("#sideBody").innerHTML = `
    <div class="grp"><div>화면 밝기</div>${seg("theme", [["light", "밝게", "light_mode"], ["dark", "어둡게", "dark_mode"], ["system", "기기 따라", "contrast"]])}</div>
    <div class="grp"><div>글자 크기</div>${seg("fontSize", [["m", "보통"], ["l", "크게"], ["xl", "아주 크게"]])}</div>
    <div class="grp"><div>관리</div><div class="list">
      <button class="side-link" data-sgo="admin">${ms("shield_person")}<span class="sl-t"><b>관리자 화면</b><small>새 앱 연결 · 타임머신 · 휴지통 · 오류 알림판 · 백업</small></span>${ms("chevron_right")}</button>
    </div></div>
    <div class="grp"><div>홈에 보일 것</div><div class="checks" style="margin:0">${WIDGETS.map(([k, l]) => `<button class="ck ${wg[k] ? "on" : ""}" data-wg="${k}">${ms(wg[k] ? "check_circle" : "radio_button_unchecked")}${l}</button>`).join("")}</div></div>
    <div class="grp"><div>계정</div><div class="card" style="padding:12px"><div style="font-weight:600">${esc(S.user?.displayName || "")}</div><div class="muted" style="font-size:var(--t6)">${esc(S.user?.email || "")}</div>
      <p class="muted" style="font-size:var(--t6);margin:8px 0 10px">보기 설정은 이 계정에 저장돼서 다른 기기에서도 그대로 열려요.</p>
      <div class="ses">${ms(loginState().mode === "trust" ? "verified_user" : "timer")}<span>${loginLine()}</span></div>
      <div class="ses-btns"><button class="btn s" id="btnLogout">${ms("logout")}이 기기 로그아웃</button>
      <button class="btn s danger" id="btnLogoutAll">${ms("phonelink_erase")}모든 기기에서 로그아웃</button></div></div></div>
    <div class="muted" style="font-size:var(--t6)">현우의 관제탑 ${APP_VER}</div>`;
  $$("[data-set]").forEach(b => b.onclick = () => { const [k, v] = b.dataset.set.split("|"); saveSettings({ [k]: v }); openSide(); render(); });
  $$("[data-wg]").forEach(b => b.onclick = () => { saveSettings({ widgets: { ...wg, [b.dataset.wg]: !wg[b.dataset.wg] } }); openSide(); render(); });
  $("#btnLogout").onclick = () => { closeSide(); logout(auth); };
  $("#btnLogoutAll").onclick = () => confirmDlg("모든 기기에서 로그아웃할까요?", "이 기기를 포함해 지금까지 로그인한 모든 기기에서 관제탑 자료를 볼 수 없게 돼요. 다시 로그인하면 그 기기만 열려요.", "모두 로그아웃", async () => {
    try { await logoutEverywhere(db); } catch (e) { toast("하지 못했어요. 인터넷을 확인하고 다시 눌러 주세요."); return; }
    await logout(auth, "모든 기기에서 로그아웃했어요. 이 기기를 쓰려면 다시 로그인해 주세요.");
  });
  $$("[data-sgo]").forEach(b => b.onclick = () => { closeSide(); go(b.dataset.sgo); });
  $("#side").classList.add("on"); $("#scrim").classList.add("on");
}
/* v13: 이 기기의 로그인 상태 한 줄 */
function loginLine() {
  const s = loginState(), d = new Date(s.until);
  if (s.mode === "trust") return `<b>기억한 기기</b> ${d.getMonth() + 1}월 ${d.getDate()}일까지 로그인이 유지돼요`;
  return `<b>잠깐 로그인</b> 탭을 닫으면 로그아웃돼요`;
}
function closeSide() { sideApp = null; $("#side").classList.remove("on", "wide"); $("#scrim").classList.remove("on"); }
$("#btnSettings").onclick = openSide; $("#btnSideClose").onclick = closeSide; $("#scrim").onclick = closeSide;
addEventListener("keydown", e => e.key === "Escape" && closeSide());

/* =========================================================
   v6 공통: 묶음 탭(크기 똑같이) · 보기 바꾸기 · 표
   ========================================================= */
const gShort = g => g === "all" ? "전체" : (GROUP_SHORT[g] || g);
function groupTabs(cur, attr, count) {
  const gs = ["all", ...usedGroups()];
  return `<div class="gtabs" role="tablist" style="--n:${gs.length}">${gs.map(g => `<button type="button" role="tab" ${attr}="${esc(g)}" class="${cur === g ? "on" : ""}" aria-selected="${cur === g}" title="${esc(g === "all" ? "전체" : g)}">
    <span>${esc(gShort(g))}</span>${count ? `<small>${count(g)}</small>` : ""}</button>`).join("")}</div>`;
}
const viewOf = (v, d) => S.settings.views?.[v] || d;
function viewSwitch(v, opts) {
  const cur = viewOf(v, opts[0][0]);
  return `<div class="seg" role="tablist">${opts.map(([k, l, i]) => `<button type="button" role="tab" data-view="${v}|${k}" class="${cur === k ? "on" : ""}" aria-selected="${cur === k}">${ms(i)}<span>${l}</span></button>`).join("")}</div>`;
}
const inGroup = (a, g) => g === "all" || groupOf(a) === g;
const secs = ms => ms == null ? "-" : ms < 10000 ? `${(ms / 1000).toFixed(ms < 1000 ? 2 : 1)}초` : `${Math.round(ms / 1000)}초`;
const linkBtns = url => `<button class="btn icon s" data-copy="${esc(url)}" aria-label="주소 복사">${ms("content_copy")}</button>
  <a class="btn icon s" href="${esc(url)}" target="_blank" rel="noopener" aria-label="열기">${ms("open_in_new")}</a>`;

/* 아이콘 그림: 이름표(ICONS)의 꽉 찬 그림 → 사이트에서 읽은 그림 → 기본 선 아이콘 */
function iconUrl(a) {
  const p = APP_ICONS[a.repo];
  if (p && a.url) { try { return new URL(p, /\/$|\.html?$/.test(a.url) ? a.url : a.url + "/").href; } catch {} }
  return a.scan?.icon || "";
}
const iconState = a => APP_ICONS[a.repo] ? "done" : a.scan?.icon ? "site" : "none";
const ICON_STATE = { done: ["디자인 완료", "ok"], site: ["사이트 아이콘만", "warn"], none: ["아이콘 없음", "bad"] };

/* ---------- 앱 목록: 아이콘 현황 ---------- */
function iconBoard(list) {
  const by = k => list.filter(a => iconState(a) === k);
  const n = list.length || 1, d = by("done"), s = by("site"), z = by("none");
  const tile = a => { const st = ICON_STATE[iconState(a)];
    return `<button type="button" class="itile" data-app="${a.id}">${appIco(a, "xl")}<span class="itile-n">${esc(a.name)}</span><span class="chip ${st[1]}">${st[0]}</span></button>`; };
  const sec = (title, ic, arr, tip) => arr.length ? `<div class="sec-title" style="margin-top:20px">${ms(ic)}${title} <span class="chip">${arr.length}개</span>${tip ? info(tip) : ""}</div><div class="igrid">${arr.map(tile).join("")}</div>` : "";
  return `<div class="card"><div class="sec-title">${ms("palette")}아이콘 현황 ${info("디자인 완료: 저장소에 앱 아이콘 그림(홈 화면용)이 있어요. 사이트 아이콘만: 사이트에서 작은 아이콘을 읽어 왔지만 홈 화면용 그림은 확인되지 않았어요. 아이콘 없음: 아직 만들어야 해요.")}</div>
    <div class="stack" style="height:16px"><i style="width:${d.length / n * 100}%;background:var(--ok)"></i><i style="width:${s.length / n * 100}%;background:var(--gold)"></i><i style="width:${z.length / n * 100}%;background:var(--bad)"></i></div>
    <div class="legend"><span><b style="background:var(--ok)"></b>디자인 완료 ${d.length}</span><span><b style="background:var(--gold)"></b>사이트 아이콘만 ${s.length}</span><span><b style="background:var(--bad)"></b>아이콘 없음 ${z.length}</span></div></div>
    ${sec("아이콘을 만들어야 할 앱", "brush", z, "누르면 앱 서랍이 열려요. 그림이 필요하면 말씀해 주세요. 간단한 아이콘은 제가 SVG로 바로 만들어 드려요.")}
    ${sec("홈 화면용 그림 확인이 필요한 앱", "help", s)}
    ${sec("디자인 완료", "verified", d)}`;
}

/* ---------- 접속 수: 표로 보기 ---------- */
const BANDS = [[0, 3], [3, 6], [6, 9], [9, 12], [12, 15], [15, 18], [18, 21], [21, 24]];
let visPeriod = "7";
function heat(v, max) { if (!v) return ""; const p = Math.round(10 + 55 * v / Math.max(1, max)); return ` style="background:color-mix(in srgb,var(--accent) ${p}%,var(--surface))${p > 45 ? ";color:var(--accent-ink)" : ""}"`; }
function visTables(stats) {
  const rows = stats.filter(x => x.d30 || x.total).sort((x, y) => (y.total ?? y.d30) - (x.total ?? x.d30) || y.d30 - x.d30);
  if (!rows.length) return `<div class="card">${empty("아직 들어온 접속 기록이 없어요. 앱에 연결 코드를 넣으면 여기에 쌓여요.")}</div>`;
  const sum = k => rows.reduce((t, x) => t + (x[k] || 0), 0);
  const hasTotal = rows.some(x => x.total != null);
  const t1 = `<div class="card"><div class="sec-title">${ms("table_chart")}앱별 접속 수 ${info("같은 기기에서 하루에 여러 번 열어도 한 번으로 셉니다. '지금까지'는 연결 코드를 넣은 뒤부터 센 숫자예요.")}</div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th class="l">앱</th><th>오늘</th><th>최근 7일</th><th>최근 30일</th><th>지금까지</th></tr></thead><tbody>
    ${rows.map(x => `<tr><td class="l"><button type="button" class="tapp" data-app="${x.a.id}">${appIco(x.a, "sm")}<span>${esc(x.a.name)}</span></button></td><td>${x.today}</td><td>${x.d7}</td><td>${x.d30}</td><td><b>${x.total ?? "-"}</b></td></tr>`).join("")}
    </tbody><tfoot><tr><th class="l">합계</th><th>${sum("today")}</th><th>${sum("d7")}</th><th>${sum("d30")}</th><th>${hasTotal ? sum("total") : "-"}</th></tr></tfoot></table></div></div>`;
  const since = visPeriod === "today" ? startOfToday().getTime() : Date.now() - Number(visPeriod) * 86400000;
  const mat = rows.map(x => { const c = BANDS.map(() => 0);
    x.op.forEach(r => { const t = toDate(r.at); if (!t || t.getTime() < since) return; const h = t.getHours(); const i = BANDS.findIndex(b => h >= b[0] && h < b[1]); if (i >= 0) c[i]++; });
    return { x, c, s: c.reduce((p, q) => p + q, 0) }; });
  const col = BANDS.map((_, i) => mat.reduce((t, m) => t + m.c[i], 0)), all = col.reduce((p, q) => p + q, 0);
  const max = Math.max(1, ...mat.flatMap(m => m.c));
  const hours = Array(24).fill(0);
  rows.forEach(x => x.op.forEach(r => { const t = toDate(r.at); if (t && t.getTime() >= since) hours[t.getHours()]++; }));
  const hmax = Math.max(1, ...hours);
  const t2 = `<div class="card" style="margin-top:14px"><div class="sec-title">${ms("schedule")}시간대별 접속 ${info("그날 처음 연 시각으로 셉니다. 진할수록 많이 연 시간대예요.")}<span class="spacer"></span>
      <div class="seg sm">${[["today", "오늘"], ["7", "7일"], ["30", "30일"]].map(([k, l]) => `<button type="button" data-vp="${k}" class="${visPeriod === k ? "on" : ""}">${l}</button>`).join("")}</div></div>
    <div class="hbars">${hours.map((n, h) => `<div title="${h}시 ${n}회"><i style="height:${Math.max(2, n / hmax * 70)}px"></i><small>${h % 3 === 0 ? h : ""}</small></div>`).join("")}</div>
    <div class="tbl-wrap" style="margin-top:12px"><table class="tbl heat"><thead><tr><th class="l">앱</th>${BANDS.map(b => `<th>${b[0]}–${b[1]}시</th>`).join("")}<th>합계</th></tr></thead><tbody>
    ${mat.map(m => `<tr><td class="l"><button type="button" class="tapp" data-app="${m.x.a.id}">${appIco(m.x.a, "sm")}<span>${esc(m.x.a.name)}</span></button></td>${m.c.map(v => `<td${heat(v, max)}>${v || ""}</td>`).join("")}<td><b>${m.s}</b></td></tr>`).join("")}
    </tbody><tfoot><tr><th class="l">합계</th>${col.map(v => `<th>${v}</th>`).join("")}<th>${all}</th></tr></tfoot></table></div></div>`;
  return t1 + t2;
}

/* ---------- 주간 점검: 카드(규격 통일) · 전체 표 ---------- */
const CK_SHORT = { open: "열림", login: "로그인", mobile: "휴대폰", dark: "다크", noerr: "오류 없음" };
function checkCard(a) {
  const it = appCheck(a.id), n = checkCount(a.id), w = S.week[a.id], p = problemsOf(a);
  return `<div class="card ccard ${isDone(a.id) ? "done" : ""}">
    <div class="ccard-h">${appIco(a)}<div class="ccard-m"><div class="t">${esc(a.name)}</div><div class="s">${n}/${CHECKS.length} 확인${w?.at ? " · " + fmtTime(w.at) : ""}${w?.note ? " · 메모 있음" : ""}</div></div>
      ${isDone(a.id) ? `<span class="chip ok">${ms("check_circle")}완료</span>` : `<div class="bar" style="width:64px"><i style="width:${n / CHECKS.length * 100}%"></i></div>`}</div>
    <div class="ck5">${CHECKS.map(c => `<button type="button" class="ck ${it[c[0]] ? "on" : ""}" data-ck="${a.id}|${c[0]}" aria-pressed="${!!it[c[0]]}" aria-label="${esc(a.name)} ${c[1]}">${ms(it[c[0]] ? "check_circle" : c[2])}<span>${CK_SHORT[c[0]]}</span>${w?.auto?.[c[0]] ? "<small>자동</small>" : ""}</button>`).join("")}</div>
    <div class="ccard-p">${p.length ? p.slice(0, 3).map(x => `<span class="chip ${x[0]}">${esc(x[1])}</span>`).join("") : `<span class="muted">${autoOf(a) ? "자동 점검에서 문제 없음" : "자동 점검 기록 없음"}</span>`}</div>
    <div class="ccard-f">${a.url ? `<a class="btn s" href="${esc(a.url)}" target="_blank" rel="noopener">${ms("open_in_new")}열기</a>` : ""}
      <button class="btn s" data-act="memo" data-id="${a.id}">${ms(w?.note ? "sticky_note_2" : "edit_note")}메모</button>
      <span class="spacer"></span><button class="btn s" data-act="allck" data-id="${a.id}">${ms("done_all")}모두 확인</button></div></div>`;
}
function checkTable(act) {
  const cnt = c => act.filter(a => appCheck(a.id)[c[0]]).length;
  return `<div class="card"><div class="tbl-wrap"><table class="tbl chk"><thead><tr><th class="l">앱</th>${CHECKS.map(c => `<th>${CK_SHORT[c[0]]}</th>`).join("")}<th>완료</th><th>메모</th><th>열기</th></tr></thead><tbody>
    ${act.map(a => { const it = appCheck(a.id), w = S.week[a.id];
      return `<tr class="${isDone(a.id) ? "done" : ""}"><td class="l"><button type="button" class="tapp" data-app="${a.id}">${appIco(a, "sm")}<span>${esc(a.name)}</span></button></td>
      ${CHECKS.map(c => `<td><button type="button" class="tck ${it[c[0]] ? "on" : ""}" data-ck="${a.id}|${c[0]}" aria-pressed="${!!it[c[0]]}" aria-label="${esc(a.name)} ${c[1]}">${ms(it[c[0]] ? "check_circle" : "radio_button_unchecked")}</button></td>`).join("")}
      <td>${isDone(a.id) ? `<span class="chip ok">완료</span>` : `${checkCount(a.id)}/${CHECKS.length}`}</td>
      <td><button class="btn icon s" data-act="memo" data-id="${a.id}" aria-label="${esc(a.name)} 메모">${ms(w?.note ? "sticky_note_2" : "edit_note")}</button></td>
      <td>${a.url ? `<a class="btn icon s" href="${esc(a.url)}" target="_blank" rel="noopener" aria-label="${esc(a.name)} 열기">${ms("open_in_new")}</a>` : ""}</td></tr>`; }).join("")}
    </tbody><tfoot><tr><th class="l">확인한 앱</th>${CHECKS.map(c => `<th>${cnt(c)}/${act.length}</th>`).join("")}<th>${act.filter(a => isDone(a.id)).length}/${act.length}</th><th></th><th></th></tr></tfoot></table></div></div>`;
}
function memoDlg(id) {
  const a = S.apps.find(x => x.id === id); if (!a) return;
  openDlg(`${ms("edit_note")}${esc(a.name)} · 이번 주 메모`, `<textarea class="inp" id="memoTxt" style="min-height:140px;font-family:var(--font-read);line-height:1.8" placeholder="고칠 점이나 알아 둘 점">${esc(S.week[id]?.note || "")}</textarea>`,
    `<button class="btn" data-close>닫기</button><button class="btn primary" id="memoSave">${ms("save")}저장</button>`);
  $("#memoSave").onclick = async () => { try { await setCheck(id, appCheck(id), { note: $("#memoTxt").value }); toast("메모를 저장했어요."); } catch (e) { reportErr(e); toast("저장하지 못했어요."); } closeDlg(); };
}

/* =========================================================
   앱 서랍 (오른쪽) — 홈·찾기·접속 수에서 앱을 누르면 열림
   ========================================================= */
let sideApp = null;
function openAppSide(id) {
  const a = S.apps.find(x => x.id === id); if (!a) return;
  sideApp = id;
  $("#sideIco").textContent = "apps"; $("#sideTitle").textContent = "앱 상태";
  drawAppSide(a);
  $("#sideBody").scrollTop = 0;
  $("#side").classList.add("on", "wide"); $("#scrim").classList.add("on");
}
function drawAppSide(a) {
  const body = $("#sideBody"), top = body.scrollTop;
  const p = problemsOf(a), it = appCheck(a.id), n = checkCount(a.id);
  const opens = appReports(a).filter(r => r.type === "open" && !r.msg);
  const today = opens.filter(r => toDate(r.at) >= startOfToday()).length;
  body.innerHTML = `<div class="side-app">
    <div class="row" style="gap:12px;flex-wrap:nowrap">${appIco(a, "lg")}
      <div style="flex:1;min-width:0"><div style="font-weight:700;font-size:var(--t3);line-height:1.3">${esc(a.name)}</div>
      <div class="muted" style="font-size:var(--t6)">${esc(groupOf(a))}${verOf(a) ? " · " + esc(verOf(a)) : ""}${agoText(a.pushedAt) ? " · " + agoText(a.pushedAt) : ""}</div></div></div>
    <div class="row" style="gap:6px;margin-top:12px">${statusChip(a)}${pingChip(a)}${p.length ? p.filter(x => x[1] !== "응답 없음").map(x => `<span class="chip ${x[0]}">${esc(x[1])}</span>`).join("") : `<span class="chip ok">${ms("check_circle")}문제 없음</span>`}</div>
    <div class="side-nums">
      <div><b>${today}</b><small>오늘 접속</small></div>
      <div><b>${opens.length}</b><small>최근 7일 접속</small></div>
      <div><b>${n}/${CHECKS.length}</b><small>이번 주 점검</small></div>
    </div>
    <div class="sec-title" style="font-size:var(--t5);margin:16px 0 8px">${ms("fact_check")}이번 주 점검 ${info("누르면 바로 체크돼요. 5가지를 모두 확인하면 완료예요.")}</div>
    <div class="checks">${CHECKS.map(c => `<button class="ck ${it[c[0]] ? "on" : ""}" data-ck="${a.id}|${c[0]}" aria-pressed="${!!it[c[0]]}">${ms(it[c[0]] ? "check_circle" : c[2])}${c[1]}</button>`).join("")}</div>
    ${autoOf(a) ? `<div style="margin-top:4px">${autoLine(autoOf(a))}</div>` : ""}
    <div class="sec-title" style="font-size:var(--t5);margin:16px 0 0">${ms("bolt")}할 일</div>
    ${appDetail(a, true)}</div>`;
  bindCommon(body);
  body.scrollTop = top;
}

/* =========================================================
   접속 수 — 앱마다 오늘·7일·30일·지금까지, 서랍을 열면 화면별
   (연결 코드 connect.js가 보내는 '열림'을 셈. 같은 기기에서 하루에 여러 번 열어도 한 번)
   ========================================================= */
const V = { at: 0, loading: false, rows: [], all: [], stay: [], daily: {}, total: {}, totalById: {}, err: "" };
const visKey = r => String(r.app || "").toLowerCase();
async function loadVisits(force) {
  if (V.loading || (!force && V.at && Date.now() - V.at < 10 * 60000)) return;
  if (!S.apps.length) return; // 앱 목록이 들어온 뒤에 셈 (주소별로 나누려면 앱 정보가 필요)
  V.loading = true; V.err = ""; if (S.view === "visits") rerender();
  try {
    const since = Timestamp.fromMillis(Date.now() - 30 * 86400000);
    const qs = await getDocs(query(collection(db, "reports"), where("at", ">=", since), orderBy("at", "desc"), limit(10000)));
    const docs = qs.docs.map(d => d.data());
    V.all = docs.filter(r => r.type === "open");              // 열람(다시 연 것 포함)
    V.rows = V.all.filter(r => r.msg !== "again");             // 화면마다 하루 한 번
    V.stay = docs.filter(r => r.type === "stay");
    V.errs = docs.filter(r => r.type === "error");
    // 지금까지 전체: 앱마다 '열림' 수만 세어 옴(기록을 다 내려받지 않음)
    const names = new Set(V.rows.map(r => String(r.app || "")));
    liveApps().forEach(a => { if (a.repo) names.add(a.repo); names.add(appKey(a)); });
    const tot = {};
    await Promise.all([...names].filter(Boolean).map(async nm => {
      try {
        const c = await getCountFromServer(query(collection(db, "reports"), where("app", "==", nm), where("type", "==", "open"), where("msg", "==", "")));
        const k = nm.toLowerCase(); tot[k] = (tot[k] || 0) + c.data().count;
      } catch (e) { /* 셀 수 없으면 30일 숫자로 보여 줌 */ }
    }));
    // 한 앱이 주소를 둘 가지면: 내려받은 기록을 주소별로 나누고, 30일보다 오래된 몫은 같은 비율로 나눔 (v10)
    const byId = {};
    for (const k of Object.keys(tot)) {
      const list = sharers(k); if (list.length < 2) continue;
      const mine = V.rows.filter(r => String(r.app || "").toLowerCase() === k && !r.msg);
      const cnt = {}; list.forEach(x => { cnt[x.id] = 0; });
      mine.forEach(r => { const o = ownerOfReport(r); if (o && o.id in cnt) cnt[o.id]++; });
      const older = Math.max(0, tot[k] - mine.length);
      list.forEach(x => { byId[x.id] = cnt[x.id] + (mine.length ? Math.round(older * cnt[x.id] / mine.length) : Math.round(older / list.length)); });
    }
    V.total = tot; V.totalById = byId; V.at = Date.now();
    rollupDaily().then(() => { if (S.view === "visits") rerender(); }).catch(e => console.warn("하루 요약 실패", e));
    if (Date.now() - (S.settings.lastPageScan || 0) > 7 * 86400000) scanPages().catch(() => {});
  } catch (e) { V.err = "접속 기록을 불러오지 못했어요."; reportErr(e); }
  V.loading = false; if (S.view === "visits") rerender();
}
/* 화면 이름: 저장소 이름·index.html을 떼고 보기 좋게 */
function pageName(a, page) {
  let s = String(page || "/").replace(/index\.html(?=$|#)/, "");
  if (a?.repo) { const r = "/" + a.repo.toLowerCase(); if (s.toLowerCase().startsWith(r)) s = s.slice(r.length); }
  if (!s || s === "/") return "첫 화면";
  if (s.startsWith("/#")) return "첫 화면 " + s.slice(1);
  return s.replace(/^\//, "");
}
/* 최근 n일 하루 막대 */
function dayBars(rows, days = 14, h = 90) {
  const d0 = startOfToday().getTime() + 86400000, cnt = Array(days).fill(0);
  rows.forEach(r => { const t = toDate(r.at)?.getTime(); if (!t) return; const k = Math.floor((d0 - 1 - t) / 86400000); if (k >= 0 && k < days) cnt[days - 1 - k]++; });
  const max = Math.max(1, ...cnt);
  return `<div class="dbars" style="height:${h + 34}px">${cnt.map((n, i) => { const d = new Date(d0 - (days - i) * 86400000);
    return `<div><span>${n || ""}</span><i style="height:${Math.max(3, n / max * h)}px" class="${i === days - 1 ? "now" : ""}"></i><small>${d.getDate()}</small></div>`; }).join("")}</div>`;
}
function viewVisits() {
  if (!V.at && !V.loading && !V.err) setTimeout(() => loadVisits(), 0);
  const apps = liveApps(), d0 = startOfToday(), w7 = Date.now() - 7 * 86400000;
  const byApp = new Map();
  V.rows.forEach(r => { const o = ownerOfReport(r), k = o ? o.id : "?" + visKey(r); if (!byApp.has(k)) byApp.set(k, []); byApp.get(k).push(r); });
  const group = list => { const m = new Map(); list.forEach(r => { const o = ownerOfReport(r); if (!o) return; if (!m.has(o.id)) m.set(o.id, []); m.get(o.id).push(r); }); return m; };
  const allBy = group(V.all), stayBy = group(V.stay);
  const stats = apps.map(a => {
    const rs = byApp.get(a.id) || [], op = rs.filter(r => !r.msg);
    const va = allBy.get(a.id) || [], sv = stayBy.get(a.id) || [], rk = op.filter(r => typeof r.ret === "boolean");
    return { a, rs, op, va, vToday: va.filter(r => toDate(r.at) >= d0).length, v7: va.filter(r => toDate(r.at) >= w7).length, v30: va.length,
      stayAvg: sv.length && op.length ? Math.round(sv.reduce((t, r) => t + (Number(r.sec) || 0), 0) / op.length) : null,
      retPct: rk.length ? Math.round(rk.filter(r => r.ret).length / rk.length * 100) : null, today: op.filter(r => toDate(r.at) >= d0).length, d7: op.filter(r => toDate(r.at) >= w7).length, d30: op.length, total: a.id in V.totalById ? (V.totalById[a.id] ?? undefined) : V.total[appKey(a)] };
  });
  const used = stats.filter(x => x.d30 || x.total).sort((x, y) => y.d30 - x.d30 || (y.total || 0) - (x.total || 0));
  const quiet = stats.filter(x => !x.d30 && !x.total);
  const allOp = V.rows.filter(r => !r.msg);
  const sum = k => stats.reduce((t, x) => t + (x[k] || 0), 0);
  const hasTotal = Object.keys(V.total).length > 0;
  const max30 = Math.max(1, ...used.map(x => x.d30));
  const loading = V.loading && !V.at;

  const head = `<div class="row" style="margin-bottom:14px">${viewSwitch("visits", [["list", "앱별 목록", "view_list"], ["table", "표로 보기", "table_chart"], ["who", "방문 환경", "travel_explore"], ["status", "연결 상태", "sensors"], ["report", "주간 보고서", "summarize"]])}
    <span class="muted" style="font-size:var(--t6)">${V.loading ? "불러오는 중…" : V.at ? `불러온 때: ${fmtTime(V.at)}` : ""} ${info("앱에 연결 코드를 넣으면 접속이 쌓여요. 같은 기기에서 하루에 여러 번 열어도 한 번으로 셉니다. 화면별 숫자는 화면마다 하루 한 번씩 셉니다.")}</span>
    <span class="spacer"></span><button class="btn s" data-act="visload" ${V.loading ? "disabled" : ""}>${ms("refresh")}새로 불러오기</button></div>`;
  if (V.err && !V.at) return head + `<div class="card">${empty(V.err)}</div>`;
  if (loading) return head + `<div class="card">${empty("접속 기록을 불러오는 중이에요…")}</div>`;

  let out = head + `<div class="grid g4">
    ${stat("today", "오늘", sum("today"), `사람 수 · 열람 ${sum("vToday")}회`)}
    ${stat("date_range", "최근 7일", sum("d7"), `사람 수 · 열람 ${sum("v7")}회`)}
    ${stat("calendar_month", "최근 30일", sum("d30"), `${used.length}개 앱에서`)}
    ${stat("all_inclusive", "지금까지 전체", hasTotal ? sum("total") : "-", "연결 코드를 넣은 뒤부터")}</div>`;
  if (viewOf("visits", "list") === "table") return out + `<div style="margin-top:14px">${visTables(stats)}</div>`;
  if (viewOf("visits", "list") === "who") return head + visWho(stats);
  if (viewOf("visits", "list") === "status") return head + visStatus(stats);
  if (viewOf("visits", "list") === "report") return head + visReport(stats);
  out += `<div class="card" style="margin-top:14px"><div class="sec-title">${ms("bar_chart")}최근 14일 전체 접속</div>${dayBars(allOp)}</div>${longTrend()}
  <div class="sec-title" style="margin-top:22px">${ms("leaderboard")}앱별 접속 수 <span class="muted" style="font-weight:400;font-size:var(--t6)">많은 순 · 누르면 화면별 숫자</span></div>`;
  out += used.length ? used.map(x => visDrawer(x, max30)).join("")
    : `<div class="card">${empty("아직 들어온 접속 기록이 없어요. 앱에 연결 코드를 넣으면 여기에 쌓여요.")}</div>`;
  if (quiet.length) {
    const k = "vis_quiet";
    out += `<details class="drawer" data-key="${k}" style="margin-top:14px" ${S.settings.open?.[k] ? "open" : ""}>
      <summary><span class="app-ico">${ms("link_off")}</span><div style="flex:1;min-width:0"><div class="d-title">접속 기록이 없는 앱</div>
        <div class="d-state">연결 코드를 아직 안 넣었거나 최근 30일 동안 아무도 열지 않음</div></div>
        <div class="row" style="gap:6px;justify-content:flex-end"><span class="chip">${quiet.length}개</span></div>${ms("expand_more").replace('class="ms"', 'class="ms chev"')}</summary>
      <div class="d-body"><p class="muted" style="font-size:var(--t6);margin:12px 0 4px">각 앱의 index.html 맨 아래(&lt;/body&gt; 바로 앞)에 한 줄을 넣으면 접속을 셀 수 있어요.</p>
        <div class="list">${quiet.map(x => { const line = `<script src="${SITE}connect.js" data-app="${x.a.repo || appKey(x.a)}" defer></script>`;
          return `<div class="li">${appIco(x.a)}<div style="flex:1;min-width:0"><div class="t">${esc(x.a.name)}</div><div class="s">${connOf(x.a) ? "연결 코드 넣음 · 최근 30일 접속 없음" : "연결 코드 아직 안 넣음"}</div></div>
            ${connOf(x.a) ? "" : `<button class="btn s" data-copy="${esc(line)}">${ms("content_copy")}연결 코드 복사</button>`}</div>`; }).join("")}</div></div></details>`;
  }
  return out;
}
/* ---------- v11: 머문 시간 글자, 오류 알림, 하루 요약, 빠진 화면 점검, 주간 보고서 ---------- */
const fmtDur = s => s < 60 ? `${s}초` : s < 3600 ? `${Math.round(s / 60)}분` : `${(s / 3600).toFixed(1)}시간`;
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/* 홈 신호등판 (v12): 앱마다 상태 점 + 오늘 시간대별 접속 작은 막대 */
function signalBoard(apps) {
  const t0 = startOfToday().getTime(), d1 = Date.now() - 86400000, nowH = new Date().getHours();
  const m = new Map(); apps.forEach(a => m.set(a.id, { h: Array(24).fill(0), today: 0, w: 0, err: 0 }));
  S.reports.forEach(r => { const o = ownerOfReport(r); const x = o && m.get(o.id); if (!x) return; const t = toDate(r.at)?.getTime() || 0;
    if (r.type === "error") { if (t >= d1) x.err++; return; }
    if (r.type !== "open" || r.msg) return; x.w++; if (t >= t0) { x.today++; x.h[new Date(t).getHours()]++; } });
  const rank = { err: 0, none: 1, ok: 2, quiet: 3 }, LBL = { ok: "잘 들어옴", quiet: "조용함", err: "화면 오류", none: "코드 없음" };
  const list = apps.filter(a => a.status !== "paused").map(a => { const x = m.get(a.id); const st = x.err ? "err" : x.w ? "ok" : connOf(a) ? "quiet" : "none"; return { a, x, st }; })
    .sort((p, q) => rank[p.st] - rank[q.st] || q.x.today - p.x.today || q.x.w - p.x.w);
  const max = Math.max(1, ...list.flatMap(r => r.x.h));
  const tile = ({ a, x, st }) => `<button class="sgt ${st}" data-app="${a.id}" aria-label="${esc(a.name)} · ${LBL[st]} · 오늘 ${x.today}명">
      <span class="sg-top">${appIco(a, "sm")}<span class="sg-n">${esc(a.name)}</span><i class="sg-dot" title="${LBL[st]}"></i></span>
      <span class="sg-bars" aria-hidden="true">${x.h.map((n, h) => `<i class="${h === nowH ? "now" : ""}${h > nowH ? " later" : ""}" style="height:${n ? Math.max(4, Math.round(n / max * 30)) : 2}px" title="${h}시 ${n}명"></i>`).join("")}</span>
      <span class="sg-x"><small>0시</small><small>12</small><small>24</small></span>
      <span class="sg-s">${st === "err" ? `오류 ${x.err}건 · ` : st === "none" ? "연결 코드 없음 · " : ""}오늘 ${x.today}명</span></button>`;
  const cnt = k => list.filter(r => r.st === k).length;
  return `<div class="card" style="margin-top:14px"><div class="sec-title">${ms("traffic")}신호등판 <span class="muted" style="font-weight:400;font-size:var(--t6)">막대는 앱마다 오늘 시간대별 접속</span>
      ${info("칸마다 앱 하나예요. 점 색은 상태(초록 잘 들어옴 · 회색 조용함 · 빨강 화면 오류 · 금색 연결 코드 없음), 작은 막대는 오늘 0시부터 지금까지 시간마다 들어온 사람 수예요. 금색 막대가 지금 시간이에요. 칸을 누르면 그 앱 서랍이 열려요.")}<span class="spacer"></span>
      <span class="sg-leg">${["ok", "quiet", "err", "none"].map(k => `<span class="${k}"><i class="sg-dot"></i>${LBL[k]} ${cnt(k)}</span>`).join("")}</span></div>
    <div class="sig">${list.map(tile).join("")}</div></div>`;
}
/* 홈 맨 위: 최근 24시간 화면 오류 */
function errBanner() {
  const since = Date.now() - 86400000, m = new Map();
  S.reports.forEach(r => { if (r.type !== "error" || (toDate(r.at)?.getTime() || 0) < since) return; const o = ownerOfReport(r); const k = o ? o.name : String(r.app || "?"); m.set(k, (m.get(k) || 0) + 1); });
  if (!m.size) return "";
  const list = [...m].sort((a, b) => b[1] - a[1]), n = list.reduce((t, x) => t + x[1], 0);
  const canAsk = "Notification" in window && Notification.permission === "default";
  return `<section class="card errband"><span class="eb-ico">${ms("notification_important")}</span>
    <div style="flex:1;min-width:0"><b>최근 24시간 화면 오류 ${n}건</b><div class="s">${list.slice(0, 4).map(([k, c]) => `${esc(k)} ${c}`).join(" · ")}${list.length > 4 ? ` · 그 밖에 ${list.length - 4}개 앱` : ""}</div></div>
    ${canAsk ? `<button class="btn s" data-act="notifyon">${ms("notifications_active")}새 오류 알림 켜기</button>` : ""}
    <button class="btn s" data-go2="visits">${ms("sensors")}연결 상태 보기</button></section>`;
}
async function enableNotify() { try { const p = await Notification.requestPermission(); toast(p === "granted" ? "관제탑이 열려 있는 동안 새 오류가 오면 알려 드려요." : "알림이 꺼져 있어요. 브라우저 설정에서 켤 수 있어요."); } catch (e) {} render(); }
let _errSeen = null;
function notifyNewErrors(list) {
  const ids = new Set(list.filter(r => r.type === "error").map(r => r.id));
  if (_errSeen && "Notification" in window && Notification.permission === "granted") {
    const fresh = list.filter(r => r.type === "error" && !_errSeen.has(r.id));
    if (fresh.length) { try { new Notification(`관제탑: 화면 오류 ${fresh.length}건`, { body: `${fresh[0].app} — ${String(fresh[0].msg || "").slice(0, 80)}`, icon: "icon-192.png", tag: "hc-err" }); } catch (e) {} }
  }
  _errSeen = ids;
}
/* 하루 요약: 지난 날(어제~28일 전)의 기록을 날마다 간추려 daily/날짜 문서로 보관 */
async function rollupDaily() {
  const from = new Date(startOfToday().getTime() - 400 * 86400000);
  const qs = await getDocs(query(collection(db, "daily"), where("date", ">=", ymd(from)), orderBy("date", "desc"), limit(400)));
  const have = {}; qs.docs.forEach(d => { have[d.id] = d.data(); });
  const dayOf = r => { const t = toDate(r.at); return t ? ymd(t) : ""; };
  const by = {}; const put = (r, kind) => { const d = dayOf(r); if (!d) return; const o = ownerOfReport(r); const id = o ? o.id : "?" + String(r.app || "").toLowerCase();
    const day = by[d] || (by[d] = {}); const x = day[id] || (day[id] = { n: o ? o.name : String(r.app || ""), p: 0, v: 0, e: 0, s: 0, r: 0, h: Array(24).fill(0) });
    if (kind === "open") { x.v++; if (!r.msg) { x.p++; x.h[toDate(r.at).getHours()]++; if (r.ret === true) x.r++; } } else if (kind === "stay") x.s += Number(r.sec) || 0; else x.e++; };
  V.all.forEach(r => put(r, "open")); V.stay.forEach(r => put(r, "stay")); (V.errs || []).forEach(r => put(r, "error"));
  const t0 = startOfToday().getTime();
  for (let i = 1; i <= 28; i++) {
    const d = ymd(new Date(t0 - i * 86400000)); if (have[d] || !by[d]) continue;
    const apps = by[d], tot = Object.values(apps).reduce((t, x) => ({ p: t.p + x.p, v: t.v + x.v, e: t.e + x.e }), { p: 0, v: 0, e: 0 });
    const data = { date: d, apps, tot, at: serverTimestamp() };
    await setDoc(doc(db, "daily", d), data); have[d] = data;
  }
  // 오늘은 저장하지 않고 화면에서만 씀
  const td = ymd(new Date()); if (by[td]) have[td] = { date: td, apps: by[td], tot: Object.values(by[td]).reduce((t, x) => ({ p: t.p + x.p, v: t.v + x.v, e: t.e + x.e }), { p: 0, v: 0, e: 0 }) };
  V.daily = have;
}
/* 긴 흐름: 주별 사람 수·열람 수 (하루 요약에서) */
function longTrend() {
  const days = Object.keys(V.daily || {}); if (days.length < 2) return "";
  const t0 = startOfToday().getTime(), W = 12, wk = Array.from({ length: W }, () => ({ p: 0, v: 0 }));
  days.forEach(d => { const k = Math.floor((t0 - new Date(d + "T00:00:00").getTime()) / (7 * 86400000)); if (k >= 0 && k < W) { wk[W - 1 - k].p += V.daily[d].tot?.p || 0; wk[W - 1 - k].v += V.daily[d].tot?.v || 0; } });
  const max = Math.max(1, ...wk.map(w => w.v));
  return `<div class="card" style="margin-top:14px"><div class="sec-title">${ms("timeline")}긴 흐름 <span class="muted" style="font-weight:400;font-size:var(--t6)">최근 12주 · 진한 막대 사람 수, 옅은 막대 열람 수</span> ${info("지난 날의 기록을 날마다 간추려 보관한 '하루 요약'으로 그려요. 30일이 넘은 흐름도 여기서 볼 수 있어요. 요약 " + days.length + "일치 보관 중.")}</div>
    <div class="dbars lt" style="height:124px">${wk.map((w, i) => { const d = new Date(t0 - (W - 1 - i) * 7 * 86400000);
      return `<div title="${d.getMonth() + 1}/${d.getDate()} 주 · 사람 ${w.p} · 열람 ${w.v}"><span>${w.p || ""}</span><em><i class="v" style="height:${Math.max(3, w.v / max * 90)}px"></i><i style="height:${Math.max(3, w.p / max * 90)}px" class="${i === W - 1 ? "now" : ""}"></i></em><small>${d.getMonth() + 1}/${d.getDate()}</small></div>`; }).join("")}</div></div>`;
}
/* 빠진 화면 점검: GitHub 저장소의 html 파일을 모두 읽어 연결 코드가 없는 화면을 찾음 */
let _pageScanning = false;
const PAGE_SKIP = /^(privacy|terms|404|gcal-done|icontest|export-old|google[0-9a-f]+)/i;
async function scanPages(manual) {
  if (_pageScanning) return; _pageScanning = true; if (manual) rerender();
  let done = 0, miss = 0;
  try {
    const user = S.settings.ghUser || GITHUB_USER, host = `https://${user}.github.io/`;
    for (const a of liveApps().filter(x => x.repo && (x.hosting || "github") === "github" && String(x.url || "").startsWith(host))) {
      try {
        const r = await fetch(`https://api.github.com/repos/${user}/${a.repo}/contents/`); if (!r.ok) continue;
        const files = (await r.json()).filter(f => f.type === "file" && /\.html?$/i.test(f.name) && !PAGE_SKIP.test(f.name)).map(f => f.name);
        const missing = [];
        for (const f of files) { try { const t = await (await fetch(`${host}${a.repo}/${f}`, { cache: "no-store" })).text(); if (t && !/hyunwoo-control\/connect\.js/.test(t)) missing.push(f); } catch (e) {} }
        const patch = { pageScan: { at: Date.now(), total: files.length, missing } };
        try { // 고쳐 올린 날(최근 것부터, 날마다 하나)
          const cr = await fetch(`https://api.github.com/repos/${user}/${a.repo}/commits?per_page=40`);
          if (cr.ok) { const seen = new Map(); (await cr.json()).forEach(c => { const dt = new Date(c.commit?.committer?.date || c.commit?.author?.date); if (isNaN(dt)) return; const k = ymd(dt); if (!seen.has(k)) seen.set(k, { d: k, n: 0, m: String(c.commit.message || "").split("\n")[0].slice(0, 60) }); seen.get(k).n++; });
            patch.deploys = [...seen.values()].slice(0, 14); }
        } catch (e) {}
        await updateDoc(doc(db, "apps", a.id), patch); done++; miss += missing.length;
      } catch (e) { console.warn("화면 점검 실패:", a.name, e); }
    }
    saveSettings({ lastPageScan: Date.now() });
    if (manual) toast(`화면 점검 끝: 앱 ${done}개 · 연결 코드가 빠진 화면 ${miss}개`);
  } finally { _pageScanning = false; rerender(); }
}
/* 주간 보고서: 지난 7일과 그 전 7일 */
function visReport(stats) {
  const now = Date.now(), a7 = now - 7 * 86400000, b7 = now - 14 * 86400000;
  const inA = r => (toDate(r.at)?.getTime() || 0) >= a7, inB = r => { const t = toDate(r.at)?.getTime() || 0; return t >= b7 && t < a7; };
  const rows = stats.map(x => ({ x, pa: x.op.filter(inA).length, pb: x.op.filter(inB).length, va: x.va.filter(inA).length, vb: x.va.filter(inB).length })).filter(r => r.pa || r.pb);
  const errs = (V.errs || []), ea = errs.filter(inA).length, eb = errs.filter(inB).length;
  const S2 = k => rows.reduce((t, r) => t + r[k], 0), pa = S2("pa"), pb = S2("pb"), va = S2("va"), vb = S2("vb");
  const delta = (a, b) => { if (!b) return a ? `<span class="chip ok">새로</span>` : ""; const d = Math.round((a - b) / b * 100); return `<span class="chip ${d > 0 ? "ok" : d < 0 ? "bad" : ""}">${d > 0 ? "▲" : d < 0 ? "▼" : "–"} ${Math.abs(d)}%</span>`; };
  const up = [...rows].sort((p, q) => (q.pa - q.pb) - (p.pa - p.pb)).filter(r => r.pa > r.pb).slice(0, 5);
  const down = [...rows].sort((p, q) => (p.pa - p.pb) - (q.pa - q.pb)).filter(r => r.pa < r.pb).slice(0, 5);
  const quiet = stats.filter(x => x.a.status !== "paused" && connOf(x.a) && !x.op.some(inA));
  const top = [...rows].sort((p, q) => q.pa - p.pa).slice(0, 8), tmax = Math.max(1, ...top.map(r => Math.max(r.pa, r.pb)));
  const d1 = new Date(a7), d2 = new Date(now), span = `${d1.getMonth() + 1}/${d1.getDate()} ~ ${d2.getMonth() + 1}/${d2.getDate()}`;
  const text = [`[관제탑 주간 보고서] ${span}`, `사람 ${pa}명(전주 ${pb}) · 열람 ${va}회(전주 ${vb}) · 화면 오류 ${ea}건(전주 ${eb})`,
    `많이 쓴 앱: ${top.slice(0, 5).map(r => `${r.x.a.name} ${r.pa}`).join(", ") || "-"}`, `늘어난 앱: ${up.map(r => `${r.x.a.name} +${r.pa - r.pb}`).join(", ") || "-"}`,
    `줄어든 앱: ${down.map(r => `${r.x.a.name} ${r.pa - r.pb}`).join(", ") || "-"}`, `조용한 앱(7일간 방문 없음): ${quiet.map(x => x.a.name).join(", ") || "없음"}`].join("\n");
  const li = (r, sign) => `<div class="li">${appIco(r.x.a, "sm")}<div style="flex:1;min-width:0"><div class="t">${esc(r.x.a.name)}</div><div class="s">지난주 ${r.pb} → 이번 주 ${r.pa}</div></div><span class="chip ${sign > 0 ? "ok" : "bad"}">${sign > 0 ? "+" : ""}${r.pa - r.pb}</span></div>`;
  return `<div class="row" style="margin-bottom:10px"><div class="sec-title" style="margin:0">${ms("summarize")}주간 보고서 <span class="muted" style="font-weight:400;font-size:var(--t6)">${span} · 그 전 7일과 견줌</span></div><span class="spacer"></span>
      <button class="btn s" data-copy="${esc(text)}">${ms("content_copy")}글로 복사</button><button class="btn s" data-act="printrep">${ms("print")}인쇄·PDF</button></div>
    <div class="grid g4">
      <div class="card stat"><div class="lbl">${ms("group")}사람</div><div class="num">${pa}</div><div class="sub">전주 ${pb} ${delta(pa, pb)}</div></div>
      <div class="card stat"><div class="lbl">${ms("visibility")}열람</div><div class="num">${va}</div><div class="sub">전주 ${vb} ${delta(va, vb)}</div></div>
      <div class="card stat"><div class="lbl">${ms("apps")}쓰인 앱</div><div class="num">${rows.filter(r => r.pa).length}</div><div class="sub">조용한 앱 ${quiet.length}개</div></div>
      <div class="card stat"><div class="lbl">${ms("bug_report")}화면 오류</div><div class="num" style="color:${ea ? "var(--bad)" : "var(--ok)"}">${ea}</div><div class="sub">전주 ${eb}</div></div></div>
    <div class="card" style="margin-top:14px"><div class="sec-title">${ms("leaderboard")}많이 쓴 앱 <span class="muted" style="font-weight:400;font-size:var(--t6)">진한 막대 이번 주 · 옅은 막대 지난주</span></div>
      ${top.length ? `<div class="bars">${top.map(r => `<div><div class="bl"><span>${esc(r.x.a.name)}</span><span>${r.pa} <small class="muted">전주 ${r.pb}</small></span></div><div class="bar"><i style="width:${r.pa / tmax * 100}%"></i></div><div class="bar thin"><i style="width:${r.pb / tmax * 100}%;opacity:.35"></i></div></div>`).join("")}</div>` : empty("이번 주에 들어온 기록이 없어요.")}</div>
    <div class="hs-grid" style="margin-top:14px">
      <div class="card"><div class="sec-title">${ms("trending_up")}늘어난 앱</div>${up.length ? `<div class="list">${up.map(r => li(r, 1)).join("")}</div>` : `<p class="hs-empty">지난주보다 늘어난 앱이 없어요.</p>`}</div>
      <div class="card"><div class="sec-title">${ms("trending_down")}줄어든 앱</div>${down.length ? `<div class="list">${down.map(r => li(r, -1)).join("")}</div>` : `<p class="hs-empty">지난주보다 줄어든 앱이 없어요.</p>`}</div></div>
    <div class="card" style="margin-top:14px"><div class="sec-title">${ms("bedtime")}조용한 앱 <span class="muted" style="font-weight:400;font-size:var(--t6)">연결 코드는 있는데 7일간 방문 없음</span></div>
      ${quiet.length ? `<div class="row" style="gap:6px;flex-wrap:wrap">${quiet.map(x => `<span class="chip">${esc(x.a.name)}</span>`).join("")}</div>` : `<p class="hs-empty">모든 앱에 방문이 있었어요.</p>`}</div>`;
}
/* ---------- 접속 수: 연결 상태 (v10) ---------- */
const statsUrl = a => `${SITE}embed.html?app=${encodeURIComponent(a.repo || appKey(a))}`;
function visStatus(stats) {
  const w7 = Date.now() - 7 * 86400000;
  const rows = stats.filter(x => x.a.status !== "paused").map(x => {
    const conn = connOf(x.a), last = x.rs[0]?.at, pages = new Set(x.rs.map(r => pageName(x.a, r.page))).size;
    const st = x.d7 ? "ok" : conn ? "quiet" : "none";
    return { x, conn, last, pages, st, err: errCountOf(x.a) };
  }).sort((p, q) => ({ none: 0, quiet: 1, ok: 2 })[p.st] - ({ none: 0, quiet: 1, ok: 2 })[q.st] || q.x.d7 - p.x.d7);
  const n = k => rows.filter(r => r.st === k).length, all = Math.max(1, rows.length);
  const CH = { ok: `<span class="chip ok"><span class="dot"></span>잘 들어옴</span>`, quiet: `<span class="chip"><span class="dot"></span>조용함</span>`, none: `<span class="chip bad"><span class="dot"></span>코드 없음</span>` };
  return `<div class="grid g4">
    ${stat("sensors", "잘 들어옴", n("ok"), "최근 7일 안에 기록 있음")}
    ${stat("bedtime", "조용함", n("quiet"), "코드는 있는데 7일간 방문 없음")}
    ${stat("link_off", "코드 없음", n("none"), "연결 코드를 넣어야 셈")}
    ${stat("bug_report", "화면 오류", rows.reduce((t, r) => t + r.err, 0), "최근 들어온 오류")}</div>
    <div class="row" style="margin-top:12px"><span class="muted" style="font-size:var(--t6)">${ms("find_in_page")} 빠진 화면 점검: ${_pageScanning ? "읽는 중…" : S.settings.lastPageScan ? fmtTime(S.settings.lastPageScan) : "아직 안 함"} ${info("저장소에 있는 화면(html) 파일을 모두 읽어서 연결 코드가 빠진 화면을 찾아요. 한 주에 한 번 저절로 하고, 단추로 바로 할 수도 있어요. 개인정보 안내·시험용 화면은 셈에서 빼요.")}</span>
      <span class="spacer"></span><button class="btn s" data-act="pagescan" ${_pageScanning ? "disabled" : ""}>${ms("find_in_page")}지금 화면 점검</button></div>
    <div class="card" style="margin-top:14px"><div class="sec-title">${ms("sensors")}앱별 연결 상태 ${info("잘 들어옴: 최근 7일 안에 접속 기록이 있어요. 조용함: 연결 코드는 들어 있는데 7일 동안 아무도 열지 않았어요(같은 기기는 하루 한 번만 셈). 코드 없음: 사이트에서 연결 코드를 찾지 못했어요.")}</div>
      <div class="hs-stack" style="height:12px;margin-bottom:14px" title="잘 들어옴 ${n("ok")} · 조용함 ${n("quiet")} · 코드 없음 ${n("none")}"><i style="width:${n("ok") / all * 100}%"></i><i style="width:${n("quiet") / all * 100}%;background:var(--line)"></i><i style="width:${n("none") / all * 100}%;background:var(--bad)"></i></div>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th class="l">앱</th><th class="l">상태</th><th>마지막 접속</th><th>오늘</th><th>7일</th><th>열람</th><th>머문 시간</th><th>다시 옴</th><th>본 화면</th><th>빠진 화면</th><th>오류</th><th></th></tr></thead><tbody>
      ${rows.map(({ x, last, pages, st, err }) => `<tr><td class="l"><span class="tapp">${appIco(x.a, "sm")}<span>${esc(x.a.name)}</span></span></td>
        <td class="l">${CH[st]}</td><td>${last ? fmtTime(last) : "-"}</td><td>${x.today || ""}</td><td>${x.d7 || ""}</td><td>${x.v7 || ""}</td><td>${x.stayAvg != null ? fmtDur(x.stayAvg) : ""}</td><td>${x.retPct != null ? x.retPct + "%" : ""}</td><td>${pages || ""}</td>
        <td>${x.a.pageScan ? (x.a.pageScan.missing?.length ? `<span class="chip bad" title="${esc(x.a.pageScan.missing.join(", "))}">${x.a.pageScan.missing.length}개</span>` : `<span class="chip ok">없음</span>`) : ""}</td>
        <td style="color:${err ? "var(--bad)" : "inherit"}">${err || ""}</td>
        <td><a class="btn s" style="white-space:nowrap" href="${statsUrl(x.a)}" target="_blank" rel="noopener">${ms("monitoring")}자세히</a></td></tr>`).join("")}</tbody></table></div></div>`;
}
/* ---------- 접속 수: 방문 환경 ---------- */
let whoApp = "all", whoPeriod = "30";
function visWho(stats) {
  const used = stats.filter(x => x.d30).sort((p, q) => q.d30 - p.d30);
  if (!used.length) return `<div class="card">${empty("아직 들어온 접속 기록이 없어요.")}</div>`;
  if (whoApp !== "all" && !used.some(x => x.a.id === whoApp)) whoApp = "all";
  const since = whoPeriod === "today" ? startOfToday().getTime() : Date.now() - Number(whoPeriod) * 86400000;
  const pick = whoApp === "all" ? used : used.filter(x => x.a.id === whoApp);
  const rows = pick.flatMap(x => x.op).filter(r => (toDate(r.at)?.getTime() || 0) >= since);
  const agg = aggregate(rows);
  const chips = `<div class="whochips" role="tablist">
    <button type="button" data-who="all" class="${whoApp === "all" ? "on" : ""}">${ms("apps")}<span>전체 앱</span></button>
    ${used.map(x => `<button type="button" data-who="${x.a.id}" class="${whoApp === x.a.id ? "on" : ""}">${appIco(x.a, "sm")}<span>${esc(x.a.name)}</span></button>`).join("")}</div>`;
  const seg = `<div class="seg sm">${[["today", "오늘"], ["7", "7일"], ["30", "30일"]].map(([k, l]) => `<button type="button" data-wp="${k}" class="${whoPeriod === k ? "on" : ""}">${l}</button>`).join("")}</div>`;
  let out = `<div class="row" style="margin-bottom:10px"><div class="sec-title" style="margin:0">${ms("travel_explore")}방문 환경 ${info("같은 기기는 하루 한 번으로 셉니다. 나라는 기기에 설정된 시간대로 추정해요(IP 주소·정확한 위치는 모으지 않음). 기기·운영체제·브라우저는 예전 기록에서도 알아내고, 나라·언어·들어온 경로·여는 방법은 연결 코드 v3 이후 기록부터 쌓여요.")}</div><span class="spacer"></span>${seg}</div>${chips}`;
  if (!rows.length) return out + `<div class="card" style="margin-top:14px">${empty("고른 기간에 들어온 기록이 없어요.")}</div>`;
  out += `<div style="margin-top:14px">${insightCards(agg)}</div><div style="margin-top:14px">${detailCards(agg)}</div>`;
  if (whoApp === "all") {
    const tb = used.map(x => { const c = { phone: 0, tablet: 0, pc: 0 }, cn = new Map();
      x.op.forEach(r => { if ((toDate(r.at)?.getTime() || 0) < since) return; const k = classify(r); c[k.dev]++; if (k.country !== UNKNOWN) cn.set(k.country, (cn.get(k.country) || 0) + 1); });
      const t = c.phone + c.tablet + c.pc, top = [...cn].sort((p, q) => q[1] - p[1])[0];
      return { x, c, t, top }; }).filter(r => r.t).sort((p, q) => q.t - p.t);
    out += `<div class="card" style="margin-top:14px"><div class="sec-title">${ms("table_chart")}앱별 기기 ${info("막대는 휴대폰(진한 색)·태블릿·컴퓨터 비율이에요.")}</div>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th class="l">앱</th><th>휴대폰</th><th>태블릿</th><th>컴퓨터</th><th class="l" style="min-width:120px">비율</th><th>많은 나라</th></tr></thead><tbody>
      ${tb.map(({ x, c, t, top }) => `<tr><td class="l"><button type="button" class="tapp" data-who="${x.a.id}">${appIco(x.a, "sm")}<span>${esc(x.a.name)}</span></button></td>
        <td>${c.phone}</td><td>${c.tablet}</td><td>${c.pc}</td>
        <td class="l"><div class="hs-stack" title="휴대폰 ${c.phone} · 태블릿 ${c.tablet} · 컴퓨터 ${c.pc}"><i style="width:${c.phone / t * 100}%"></i><i style="width:${c.tablet / t * 100}%"></i><i style="width:${c.pc / t * 100}%"></i></div></td>
        <td>${top ? esc(top[0]) : "-"}</td></tr>`).join("")}</tbody></table></div></div>`;
  }
  return out;
}
function visDrawer(x, max30) {
  const a = x.a, k = "vis_" + a.id;
  const pages = new Map();
  x.rs.forEach(r => { const nm = pageName(a, r.page); pages.set(nm, (pages.get(nm) || 0) + 1); });
  const pl = [...pages].sort((p, q) => q[1] - p[1]), pmax = pl[0]?.[1] || 1;
  return `<details class="drawer vis" data-key="${k}" ${S.settings.open?.[k] ? "open" : ""}>
    <summary>${appIco(a)}<div style="flex:1;min-width:0"><div class="d-title">${esc(a.name)}</div>
      <div class="vbar"><i style="width:${x.d30 / max30 * 100}%"></i></div>
      <div class="d-state">오늘 ${x.today} · 7일 ${x.d7} · 30일 ${x.d30} · 열람 ${x.v30}회${x.stayAvg != null ? " · 머문 시간 " + fmtDur(x.stayAvg) : ""}${x.retPct != null ? " · 다시 온 사람 " + x.retPct + "%" : ""}</div></div>
      <div class="vnum"><b>${x.total ?? x.d30}</b><small>${x.total != null ? "지금까지" : "30일"}</small></div>${ms("expand_more").replace('class="ms"', 'class="ms chev"')}</summary>
    <div class="d-body">
      <div class="row" style="margin-top:12px;justify-content:flex-end"><a class="btn s" href="${statsUrl(a)}" target="_blank" rel="noopener">${ms("monitoring")}이 앱 통계 자세히</a>${a.url ? `<a class="btn s" href="${esc(a.url)}" target="_blank" rel="noopener">${ms("open_in_new")}앱 열기</a>` : ""}</div>
      <div class="sec-title" style="font-size:var(--t5);margin:14px 0 8px">${ms("web")}화면별 접속 <span class="muted" style="font-weight:400;font-size:var(--t6)">최근 30일</span></div>
      ${pl.length ? `<div class="bars">${pl.slice(0, 12).map(([nm, n]) => `<div><div class="bl"><span style="word-break:break-all">${esc(nm)}</span><span>${n}</span></div><div class="bar"><i style="width:${n / pmax * 100}%"></i></div></div>`).join("")}</div>
        ${pl.length > 12 ? `<p class="muted" style="font-size:var(--t6);margin:6px 0 0">그 밖에 화면 ${pl.length - 12}개</p>` : ""}` : `<p class="muted" style="font-size:var(--t6);margin:0">최근 30일 기록이 없어요.</p>`}
      <div class="sec-title" style="font-size:var(--t5);margin:16px 0 4px">${ms("bar_chart")}최근 14일 <span class="muted" style="font-weight:400;font-size:var(--t6)">▼ 고쳐 올린 날</span></div>${dayBarsHtml(x.op, 14, 60, (x.a.deploys || []).map(d => d.d))}${deployNote(x.a.deploys, x.op, (V.errs || []).filter(r => ownerOfReport(r)?.id === x.a.id))}
      ${x.op.length ? (() => { const g = aggregate(x.op), top = g.country.filter(([k]) => k !== UNKNOWN);
        return `<div class="sec-title" style="font-size:var(--t5);margin:16px 0 8px">${ms("devices")}기기 종류 <span class="muted" style="font-weight:400;font-size:var(--t6)">최근 30일</span></div>
        ${hsRing(g.dev.map(([k, n]) => [DEV_NAME[k] || k, n]), { size: 110, label: "기기 종류" })}
        <p class="muted" style="font-size:var(--t6);margin:8px 0 0">${ms("public")} ${top.length ? "나라: " + top.slice(0, 3).map(([k, n]) => `${esc(k)} ${n}`).join(" · ") : "나라는 새 연결 코드(v3) 기록부터 보여요"}</p>`; })() : ""}
      <div class="row" style="margin-top:10px">${a.url ? `<a class="btn s primary" href="${esc(a.url)}" target="_blank" rel="noopener">${ms("open_in_new")}사이트 열기</a>` : ""}
        <button class="btn s" data-app="${a.id}">${ms("info")}앱 상태</button></div>
    </div></details>`;
}

/* =========================================================
   빠른 찾기 ( / 또는 Ctrl·⌘+K )
   ========================================================= */
function openFind() {
  if (!S.user || $("#dlg").open) return;
  openDlg(`${ms("search")}빠른 찾기`, `<input class="inp" id="findQ" placeholder="앱 이름, 주소, 화면 이름" autocomplete="off" aria-label="찾을 말">
    <div id="findList" class="list" style="margin-top:8px"></div>`,
    `<span class="muted" style="font-size:var(--t6);margin-right:auto">Enter를 누르면 맨 위 사이트가 열려요</span><button class="btn" data-close>닫기</button>`);
  const rows = [];
  liveApps().forEach(a => {
    rows.push({ a, name: a.name, url: a.url, q: [a.name, a.repo, a.url, groupOf(a)].join(" ").toLowerCase() });
    subPages(a).forEach(p => rows.push({ a, name: `${a.name} › ${p.name}`, url: p.url, q: [a.name, p.name, p.url].join(" ").toLowerCase(), sub: true }));
  });
  const draw = () => {
    const q = $("#findQ").value.trim().toLowerCase();
    const hit = rows.filter(r => q ? r.q.includes(q) : !r.sub && r.a.fav).concat(q ? [] : rows.filter(r => !r.sub && !r.a.fav)).slice(0, q ? 12 : 8);
    $("#findList").innerHTML = hit.length ? hit.map(r => `<div class="li">${appIco(r.a)}
      <div style="flex:1;min-width:0"><div class="t">${esc(r.name)}</div><div class="s" style="word-break:break-all">${esc(r.url || "주소 없음")}</div></div>
      <button class="btn s" data-fapp="${r.a.id}">${ms("info")}정보</button>
      ${r.url ? `<a class="btn s primary" href="${esc(r.url)}" target="_blank" rel="noopener" data-fopen>${ms("open_in_new")}열기</a>` : ""}</div>`).join("") : `<p class="muted" style="margin:8px 0">찾는 앱이 없어요.</p>`;
    bindImgs($("#findList"));
    $$("[data-fapp]").forEach(b => b.onclick = () => {
      $("#dlg").close(); openAppSide(b.dataset.fapp);
    });
  };
  $("#findQ").oninput = draw;
  $("#findQ").onkeydown = e => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); $("#findList [data-fopen]")?.click(); } };
  draw(); $("#findQ").focus();
}
$("#btnFind").onclick = openFind;
addEventListener("keydown", e => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "");
  if (((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") || (e.key === "/" && !typing)) { e.preventDefault(); openFind(); }
});

/* =========================================================
   오류 알림판으로 보내기 (입력한 자료는 보내지 않음)
   ========================================================= */
let errCount = 0;
function reportErr(e, src, line) {
  console.error(e);
  if (!S.user || errCount++ > 10) return;
  const msg = String(e?.message || e?.reason?.message || e || "알 수 없는 오류").slice(0, 300);
  addDoc(collection(db, "errors"), { msg, src: String(src || "").slice(-80), line: line || null, page: location.hash || "/",
    ua: navigator.userAgent.slice(0, 160), ver: APP_VER, at: serverTimestamp() }).catch(() => {});
}
addEventListener("error", e => reportErr(e.error || e.message, e.filename, e.lineno));
addEventListener("unhandledrejection", e => reportErr(e.reason));

applySettings();
