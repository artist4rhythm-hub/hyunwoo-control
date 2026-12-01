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
   ========================================================= */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, onAuthStateChanged, signOut }
  from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, collection, doc, onSnapshot, addDoc, setDoc, updateDoc, deleteDoc, getDocs,
  query, orderBy, limit, where, serverTimestamp, writeBatch, Timestamp }
  from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig, OWNER_EMAIL, GITHUB_USER } from "./firebase-config.js";

const APP_VER = "v3";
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
const GROUPS = ["학교", "개인", "기타"];
const ICONS = ["apps","school","groups","church","menu_book","coffee","schedule","music_note","graphic_eq","local_taxi",
  "notifications","calendar_month","edit_note","payments","family_restroom","dashboard","sticky_note_2","videocam","lan","star"];
const WIDGETS = [
  ["summary", "요약 카드"], ["week", "이번 주 점검"], ["ping", "접속 상태"],
  ["stale", "아직 안 본 앱"], ["groups", "묶음별 현황"], ["trend", "최근 8주 점검"],
];
const HOSTING = { github: "GitHub Pages", external: "외부 사이트" };
const DEFAULT_SETTINGS = { theme: "light", fontSize: "m", widgets: Object.fromEntries(WIDGETS.map(w => [w[0], true])),
  open: {}, ghUser: GITHUB_USER, autoImport: true, ignoredRepos: [], lastGhSync: 0, lastBackup: 0 };

/* ---------- 상태 ---------- */
const S = { user: null, apps: [], week: {}, weeks: [], errors: [], reports: [], auto: null, settings: loadLocalSettings(), view: "home", unsub: [] };
const keepOpen = {};   // 화면을 다시 그려도 열어 둔 서랍 유지
let startedUp = false;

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
$("#btnLogin").onclick = async () => {
  $("#loginMsg").textContent = "";
  const p = new GoogleAuthProvider(); p.setCustomParameters({ prompt: "select_account" });
  try { await signInWithPopup(auth, p); }
  catch (e) {
    if (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment") return signInWithRedirect(auth, p);
    if (e.code !== "auth/popup-closed-by-user" && e.code !== "auth/cancelled-popup-request") $("#loginMsg").textContent = "로그인하지 못했어요. 다시 눌러 주세요.";
  }
};

onAuthStateChanged(auth, async user => {
  S.unsub.forEach(u => u()); S.unsub = [];
  $("#loading").classList.add("done");
  if (!user) { S.user = null; show("login"); return; }
  if (user.email !== OWNER_EMAIL) {
    $("#loginMsg").textContent = `${user.email} 계정은 들어올 수 없어요. 주인 계정으로 로그인해 주세요.`;
    await signOut(auth); show("login"); return;
  }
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
  S.unsub.push(onSnapshot(query(collection(db, "reports"), where("at", ">=", since), orderBy("at", "desc"), limit(1000)), qs => {
    S.reports = qs.docs.map(d => ({ id: d.id, ...d.data() })); rerender();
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
const TITLES = { home: ["space_dashboard", "홈"], apps: ["apps", "앱 목록"], check: ["fact_check", "주간 점검"], links: ["link", "주소록"], admin: ["shield_person", "관리자"] };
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
  const html = { home: viewHome, apps: viewApps, check: viewCheck, links: viewLinks, admin: viewAdmin }[S.view]();
  el.innerHTML = `<div class="${anim ? "view" : ""}">${html}</div>`;
  $$("details[data-key]", el).forEach(d => { if (d.dataset.key in keepOpen) d.open = keepOpen[d.dataset.key]; });
  bindCommon(el);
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
  return a.ping.ok ? `<span class="chip ok"><span class="dot"></span>응답 ${a.ping.ms}ms</span>` : `<span class="chip bad"><span class="dot"></span>응답 없음</span>`;
}
const statusChip = a => { const s = STATUS[a.status] || STATUS.dev; return `<span class="chip ${s[1]}">${s[0]}</span>`; };
const appKey = a => String(a.repo || a.name || "").toLowerCase();
function appReports(a) { const k = appKey(a); return S.reports.filter(r => String(r.app || "").toLowerCase() === k); }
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
function copyText(t) { navigator.clipboard.writeText(t).then(() => toast("복사했어요."), () => toast("복사하지 못했어요.")); }

/* =========================================================
   홈
   ========================================================= */
function viewHome() {
  const w = S.settings.widgets || {};
  const apps = liveApps(), act = activeApps();
  if (!apps.length) return `<div class="card">${empty("아직 등록한 앱이 없어요. GitHub에서 불러오거나 직접 추가해 보세요.")}
    <div class="row" style="justify-content:center"><button class="btn primary" data-act="gh">${ms("download")}GitHub에서 불러오기</button>
    <button class="btn" data-act="add">${ms("add")}직접 추가</button></div></div>`;
  const done = act.filter(a => isDone(a.id)).length;
  const pct = act.length ? Math.round(done / act.length * 100) : 0;
  const pOk = apps.filter(a => a.url && a.ping?.ok).length, pBad = apps.filter(a => a.url && a.ping && !a.ping.ok).length;
  const pNone = apps.length - pOk - pBad;
  const need = act.filter(a => !isDone(a.id) || (a.ping && !a.ping.ok));
  let out = "";
  if (w.summary) out += `<div class="grid g4">
    ${stat("apps", "전체 앱", apps.length, `학교 ${apps.filter(a => a.group === "학교").length} · 개인 ${apps.filter(a => a.group === "개인").length}`)}
    ${stat("rocket_launch", "운영 중", apps.filter(a => a.status === "live").length, "실제로 쓰는 앱")}
    ${stat("construction", "만드는 중", apps.filter(a => a.status === "dev").length, "고치거나 만드는 중")}
    ${stat("priority_high", "살펴볼 앱", need.length, "이번 주 점검 전 · 응답 없음")}
  </div>`;
  const mid = [];
  if (w.week) {
    const per = CHECKS.map(c => [c[1], act.filter(a => appCheck(a.id)[c[0]]).length]);
    mid.push(`<div class="card"><div class="sec-title">${ms("fact_check")}이번 주 점검 <span class="muted" style="font-weight:400;font-size:var(--t6)">${weekRange()}</span>
      ${info("쉬는 중인 앱은 빼고 셉니다. 5가지를 모두 확인하면 완료예요.")}</div>
      <div class="row" style="gap:20px;flex-wrap:nowrap">
        <div class="ring" style="--p:${pct}"><div><b>${pct}%</b><small>${done}/${act.length} 완료</small></div></div>
        <div class="bars" style="flex:1">${per.map(([n, c]) => bar(n, c, act.length)).join("")}</div>
      </div><div class="row" style="margin-top:12px"><span class="spacer"></span><button class="btn s" data-go2="check">${ms("arrow_forward")}점검하러 가기</button></div></div>`);
  }
  if (w.ping) {
    const tot = apps.length || 1;
    const last = apps.map(a => toDate(a.ping?.at)).filter(Boolean).sort((a, b) => b - a)[0];
    mid.push(`<div class="card"><div class="sec-title">${ms("sensors")}접속 상태 ${info("사이트가 응답하는지만 봅니다. 화면이 제대로 나오는지는 주간 점검에서 확인해요.")}</div>
      <div class="stat"><div class="num">${pOk}<span class="muted" style="font-size:var(--t4);font-weight:500"> / ${apps.length} 응답</span></div></div>
      <div class="stack" style="margin-top:10px"><i style="width:${pOk / tot * 100}%;background:var(--ok)"></i><i style="width:${pBad / tot * 100}%;background:var(--bad)"></i><i style="width:${pNone / tot * 100}%;background:var(--line)"></i></div>
      <div class="legend"><span><b style="background:var(--ok)"></b>응답 ${pOk}</span><span><b style="background:var(--bad)"></b>응답 없음 ${pBad}</span><span><b style="background:var(--line)"></b>확인 전·주소 없음 ${pNone}</span></div>
      <div class="row" style="margin-top:12px"><span class="muted" style="font-size:var(--t6)">마지막 확인 ${last ? fmtTime(last) : "-"}</span><span class="spacer"></span>
      <button class="btn s primary" data-act="pingall">${ms("radar")}모두 접속 확인</button></div></div>`);
  }
  if (mid.length) out += `<div class="grid g2" style="margin-top:14px">${mid.join("")}</div>`;
  const low = [];
  if (w.stale) {
    const st = act.filter(a => !isDone(a.id)).slice(0, 6);
    low.push(`<div class="card"><div class="sec-title">${ms("pending_actions")}아직 안 본 앱 <span class="chip">${act.filter(a => !isDone(a.id)).length}개</span></div>
      ${st.length ? `<div class="list">${st.map(a => `<div class="li"><div class="app-ico">${ms(a.icon || "apps")}</div>
        <div style="flex:1;min-width:0"><div class="t">${esc(a.name)}</div><div class="s">${checkCount(a.id)}/${CHECKS.length} 확인</div></div>
        <div class="bar" style="width:70px"><i style="width:${checkCount(a.id) / CHECKS.length * 100}%"></i></div></div>`).join("")}</div>`
        : empty("이번 주 점검을 모두 마쳤어요.")}</div>`);
  }
  if (w.groups) {
    low.push(`<div class="card"><div class="sec-title">${ms("category")}묶음별 현황</div><div class="bars">
      ${GROUPS.map(g => { const ga = apps.filter(a => (a.group || "기타") === g); const n = ga.length || 1;
        return `<div><div class="bl"><span>${g}</span><span>${ga.length}개</span></div><div class="stack">
          <i style="width:${ga.filter(a => a.status === "live").length / n * 100}%;background:var(--ok)"></i>
          <i style="width:${ga.filter(a => a.status === "dev").length / n * 100}%;background:var(--gold)"></i>
          <i style="width:${ga.filter(a => a.status === "paused").length / n * 100}%;background:var(--line)"></i></div></div>`; }).join("")}
      </div><div class="legend"><span><b style="background:var(--ok)"></b>운영 중</span><span><b style="background:var(--gold)"></b>만드는 중</span><span><b style="background:var(--line)"></b>쉬는 중</span></div></div>`);
  }
  if (w.trend) {
    const ws = [...S.weeks].reverse();
    low.push(`<div class="card"><div class="sec-title">${ms("bar_chart")}최근 8주 점검 ${info("그 주에 5가지를 모두 확인한 앱 수예요.")}</div>
      ${ws.length ? `<div style="display:flex;align-items:flex-end;gap:8px;height:130px;padding-top:8px">${ws.map(wk => {
        const n = Object.values(wk.apps || {}).filter(x => CHECKS.every(c => x.items?.[c[0]])).length;
        const max = Math.max(1, act.length);
        return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end">
          <span style="font-size:var(--t6);font-weight:600">${n}</span>
          <div style="width:100%;max-width:34px;height:${Math.max(4, n / max * 90)}px;background:${wk.wid === WID ? "var(--accent)" : "color-mix(in srgb,var(--accent) 45%,var(--surface2))"};border-radius:6px 6px 3px 3px"></div>
          <span class="muted" style="font-size:11px">${esc(wk.wid.slice(6))}주</span></div>`; }).join("")}</div>` : empty("점검 기록이 쌓이면 여기에 보여요.")}</div>`);
  }
  if (low.length) out += `<div class="grid g2" style="margin-top:14px">${low.join("")}</div>`;
  if (!out) out = `<div class="card">${empty("보이는 위젯이 없어요. ⚙ 설정에서 위젯을 골라 주세요.")}</div>`;
  return out;
}
const stat = (ic, l, n, s) => `<div class="card stat"><div class="lbl">${ms(ic)}${l}</div><div class="num">${n}</div><div class="sub">${s}</div></div>`;
const bar = (n, c, t) => `<div><div class="bl"><span>${n}</span><span>${c}/${t}</span></div><div class="bar"><i style="width:${t ? c / t * 100 : 0}%"></i></div></div>`;

/* =========================================================
   앱 목록
   ========================================================= */
let appFilter = "all", appSearch = "";
function viewApps() {
  let list = liveApps();
  if (appFilter !== "all") list = list.filter(a => (a.group || "기타") === appFilter);
  return `<div class="row" style="margin-bottom:14px">
    <div class="tabs" role="tablist">${["all", ...GROUPS].map(g => `<button data-filter="${g}" class="${appFilter === g ? "on" : ""}">${g === "all" ? "전체" : g}</button>`).join("")}</div>
    <span class="spacer"></span>
    <input class="inp" id="appSearch" placeholder="찾기" value="${esc(appSearch)}" style="width:160px">
    <button class="btn" data-act="pingall">${ms("radar")}<span>접속 확인</span></button>
    <button class="btn primary" data-act="add">${ms("add")}앱 추가</button>
  </div>
  ${list.length ? list.map(appDrawer).join("") : `<div class="card">${empty(liveApps().length ? "찾는 앱이 없어요." : "아직 등록한 앱이 없어요.")}
    ${liveApps().length ? "" : `<div class="row" style="justify-content:center"><button class="btn primary" data-act="gh">${ms("download")}GitHub에서 불러오기</button></div>`}</div>`}`;
}
function appDrawer(a) {
  const key = "app_" + a.id, open = S.settings.open?.[key];
  const q = [a.name, a.repo, a.url, a.memo, a.firebaseProject].join(" ").toLowerCase();
  const hide = appSearch && !q.includes(appSearch.toLowerCase());
  return `<details class="drawer" data-key="${key}" data-q="${esc(q)}" ${open ? "open" : ""} ${hide ? 'style="display:none"' : ""}>
    <summary><div class="app-ico">${ms(a.icon || "apps")}</div>
      <div style="flex:1;min-width:0"><div class="d-title">${esc(a.name)}</div>
      <div class="d-state">${esc(a.group || "기타")}${a.hosting === "external" ? " · 외부 사이트" : ""}${a.version ? " · " + esc(a.version) : ""} · 이번 주 ${checkCount(a.id)}/${CHECKS.length} 확인</div></div>
      <div class="row" style="gap:6px;justify-content:flex-end">${statusChip(a)}${pingChip(a)}${errCountOf(a) ? `<span class="chip bad">오류 ${errCountOf(a)}</span>` : ""}</div>${ms("expand_more").replace('class="ms"', 'class="ms chev"')}</summary>
    <div class="d-body"><div class="row" style="margin-top:12px">
      ${a.url ? `<a class="btn s primary" href="${esc(a.url)}" target="_blank" rel="noopener">${ms("open_in_new")}사이트 열기</a>
        <button class="btn s" data-act="phone" data-id="${a.id}">${ms("smartphone")}휴대폰 크기로</button>` : ""}
      ${a.repo ? `<a class="btn s" href="https://github.com/${esc(S.settings.ghUser || GITHUB_USER)}/${esc(a.repo)}" target="_blank" rel="noopener">${ms("code")}저장소</a>` : ""}
      ${a.firebaseProject ? `<a class="btn s" href="https://console.firebase.google.com/project/${esc(a.firebaseProject)}/overview" target="_blank" rel="noopener">${ms("local_fire_department")}Firebase</a>` : ""}
      <button class="btn s" data-act="ping1" data-id="${a.id}">${ms("radar")}접속 확인</button>
      <span class="spacer"></span>
      <button class="btn s" data-act="edit" data-id="${a.id}">${ms("edit")}고치기</button>
      <button class="btn s" data-act="hist" data-id="${a.id}">${ms("history")}타임머신</button>
    </div>
    <details class="d-more" data-key="more_${a.id}"><summary>${ms("expand_more")}자세히</summary>
      <div class="list" style="margin-top:6px">
        ${kv("주소", a.url ? `<a href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.url)}</a>` : "-")}
        ${kv("올린 곳", HOSTING[a.hosting || "github"])}
        ${kv("저장소", esc(a.repo || "-"))}${kv("Firebase 프로젝트", esc(a.firebaseProject || "-"))}
        ${kv("마지막 접속 확인", a.ping ? fmtTime(a.ping.at) : "-")}
        ${kv(`실제 사용 ${info("앱에 연결 코드를 넣으면, 사람들이 실제로 연 때와 화면에서 난 오류가 여기로 들어와요.")}`, lastOpen(a) ? `${fmtTime(lastOpen(a))} · 최근 7일 오류 ${errCountOf(a)}개` : `<span class="muted">연결 코드를 넣으면 보여요</span>`)}
        ${autoOf(a) ? kv("자동 점검", autoLine(autoOf(a))) : ""}
        ${kv("마지막 고침", fmtTime(a.updatedAt))}
      </div>
      ${(a.links || []).length ? `<div class="sec-title" style="margin:12px 0 4px;font-size:var(--t5)">${ms("link")}관련 링크</div>
        <div class="row" style="gap:6px">${a.links.map(l => `<a class="chip" href="${esc(l.url)}" target="_blank" rel="noopener">${ms("open_in_new")}${esc(l.name)}</a>`).join("")}</div>` : ""}
      ${a.memo ? `<div style="margin-top:10px;font-family:var(--font-read);line-height:1.8;white-space:pre-wrap">${esc(a.memo)}</div>` : ""}
      <div class="row" style="margin-top:10px"><span class="spacer"></span><button class="btn t danger" data-act="trash" data-id="${a.id}">${ms("delete")}휴지통으로</button></div>
    </details></div></details>`;
}
const kv = (k, v) => `<div class="li"><span class="s" style="width:130px;flex:none">${k}</span><span class="t" style="word-break:break-all">${v}</span></div>`;
function autoLine(r) {
  if (!r.ok) return `<span class="chip bad">열리지 않음</span> ${esc(r.error || "")}`;
  const p = [`<span class="chip ok">열림 ${r.ms}ms</span>`,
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
    <label class="f">묶음<select class="inp" name="group">${GROUPS.map(g => `<option ${a.group === g ? "selected" : ""}>${g}</option>`).join("")}</select></label>
    <label class="f">상태<select class="inp" name="status">${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${a.status === k ? "selected" : ""}>${v[0]}</option>`).join("")}</select></label>
    <label class="f">올린 곳<select class="inp" name="hosting">${Object.entries(HOSTING).map(([k, v]) => `<option value="${k}" ${(a.hosting || "github") === k ? "selected" : ""}>${v}</option>`).join("")}</select></label>
    <label class="f">사이트 주소<input class="inp" name="url" type="url" value="${esc(a.url)}" placeholder="https://..."></label>
    <label class="f">GitHub 저장소 이름<input class="inp" name="repo" value="${esc(a.repo)}" placeholder="예: gyosa-seongyosa"></label>
    <label class="f">Firebase 프로젝트<input class="inp" name="firebaseProject" value="${esc(a.firebaseProject)}" placeholder="예: daniel-amatz"></label>
    <label class="f">버전<input class="inp" name="version" value="${esc(a.version)}" placeholder="예: v12"></label>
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
  try { await fetch(url, { mode: "no-cors", cache: "no-store", signal: ac.signal }); return { ok: true, ms: Math.round(performance.now() - t0), at: Date.now() }; }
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
  const done = act.filter(a => isDone(a.id)).length, pct = Math.round(done / act.length * 100);
  const au = S.auto;
  const autoCard = `<div class="card" style="margin-bottom:14px"><div class="row">
      <div class="app-ico">${ms("smart_toy")}</div>
      <div style="flex:1;min-width:200px"><div style="font-weight:600">자동 점검 ${info("매주 월요일 아침 6시에 GitHub이 모든 사이트를 열어 봐요. 열림·휴대폰 화면·다크 모드·화면 오류는 자동으로 체크되고, 로그인만 직접 확인하면 돼요.")}</div>
        <div class="muted" style="font-size:var(--t6)">${au?.at ? `마지막 실행 ${fmtTime(au.at)} · ${au.results.length}개 사이트 · 문제 ${au.results.filter(r => !r.ok || r.mobileOverflow > 2 || r.consoleErrors?.length || (r.darkContrast != null && r.darkContrast < 4.5)).length}개` : "아직 실행 기록이 없어요"}</div></div>
      <a class="btn s" href="https://github.com/${REPO}/actions/workflows/weekly-check.yml" target="_blank" rel="noopener">${ms("play_arrow")}지금 실행하기</a>
    </div></div>`;
  return autoCard + `<div class="card" style="margin-bottom:14px"><div class="row">
      <div><div style="font-weight:600">${WID.slice(0, 4)}년 ${Number(WID.slice(6))}주 <span class="muted" style="font-weight:400">· ${weekRange()}</span></div>
      <div class="muted" style="font-size:var(--t6)">5가지를 모두 확인하면 완료 ${info("열림: 사이트가 열리는지 · 로그인: 로그인이 되는지 · 휴대폰 화면: 폰 크기에서 깨지지 않는지 · 다크 모드: 어두운 화면에서 글자가 잘 보이는지 · 오류 없음: 오류 알림판에 새 오류가 없는지")}</div></div>
      <span class="spacer"></span><b style="font-size:var(--t2)">${done}<span class="muted" style="font-size:var(--t5);font-weight:500"> / ${act.length}</span></b></div>
    <div class="bar" style="margin-top:10px;height:12px"><i style="width:${pct}%"></i></div></div>
  ${act.map(a => {
    const it = appCheck(a.id), key = "chk_" + a.id, n = checkCount(a.id);
    const open = S.settings.open?.[key] ?? !isDone(a.id);
    return `<details class="drawer" data-key="${key}" ${open ? "open" : ""}>
      <summary><div class="app-ico">${ms(a.icon || "apps")}</div><div style="flex:1;min-width:0"><div class="d-title">${esc(a.name)}</div>
        <div class="d-state">${n}/${CHECKS.length} 확인${S.week[a.id]?.at ? " · " + fmtTime(S.week[a.id].at) : ""}</div></div>
        ${isDone(a.id) ? `<span class="chip ok">${ms("check_circle")}완료</span>` : `<div class="bar" style="width:70px"><i style="width:${n / CHECKS.length * 100}%"></i></div>`}
        ${ms("expand_more").replace('class="ms"', 'class="ms chev"')}</summary>
      <div class="d-body"><div class="checks">${CHECKS.map(c => `<button class="ck ${it[c[0]] ? "on" : ""}" data-ck="${a.id}|${c[0]}" aria-pressed="${!!it[c[0]]}">${ms(it[c[0]] ? "check_circle" : c[2])}${c[1]}${S.week[a.id]?.auto?.[c[0]] ? ' <small style="opacity:.75">자동</small>' : ""}</button>`).join("")}</div>
        ${autoOf(a) ? `<div style="margin-bottom:10px">${autoLine(autoOf(a))}</div>` : ""}
        ${errCountOf(a) ? `<div class="s" style="color:var(--bad);margin-bottom:8px">최근 7일 실제 사용 중 오류 ${errCountOf(a)}개: ${esc(appReports(a).find(r => r.type === "error")?.msg || "")}</div>` : ""}
        <div class="row">${a.url ? `<a class="btn s" href="${esc(a.url)}" target="_blank" rel="noopener">${ms("open_in_new")}열기</a>
          <button class="btn s" data-act="phone" data-id="${a.id}">${ms("smartphone")}휴대폰 크기로</button>` : ""}
          <button class="btn s" data-act="allck" data-id="${a.id}">${ms("done_all")}모두 확인</button></div>
        <details class="d-more"><summary>${ms("expand_more")}메모 남기기</summary>
          <textarea class="inp" data-note="${a.id}" style="margin-top:8px" placeholder="고칠 점이나 알아 둘 점">${esc(S.week[a.id]?.note || "")}</textarea></details>
      </div></details>`;
  }).join("")}`;
}
async function setCheck(id, items, extra = {}) {
  await setDoc(doc(db, "weeks", WID), { wid: WID, updatedAt: serverTimestamp(), apps: { [id]: { items, at: serverTimestamp(), ...extra } } }, { merge: true });
}

/* =========================================================
   주소록: 사이트 주소 + 외부 링크
   ========================================================= */
let linksTab = "sites";
function viewLinks() {
  const apps = liveApps();
  const tabs = `<div class="tabs-line">${[["sites", "사이트 주소", "language"], ["ext", "외부 링크", "link"]].map(t => `<button data-ltab="${t[0]}" class="${linksTab === t[0] ? "on" : ""}">${ms(t[2])} ${t[1]}</button>`).join("")}</div>`;
  if (linksTab === "sites") {
    const groups = [["github", "GitHub Pages", apps.filter(a => (a.hosting || "github") === "github" && a.url)],
      ["external", "외부 사이트", apps.filter(a => a.hosting === "external" && a.url)]];
    return tabs + `<div class="row" style="margin-bottom:12px"><span class="muted" style="font-size:var(--t6)">주소 ${apps.filter(a => a.url).length}개</span><span class="spacer"></span>
      <button class="btn s" data-act="copysites">${ms("content_copy")}전체 주소 복사</button>
      <button class="btn s primary" data-act="addext">${ms("add")}외부 사이트 추가</button></div>` +
      groups.map(([k, title, list]) => `<div class="card" style="margin-bottom:14px"><div class="sec-title">${ms(k === "github" ? "code" : "public")}${title} <span class="chip">${list.length}개</span></div>
        ${list.length ? `<div class="list">${list.map(a => `<div class="li"><div class="app-ico">${ms(a.icon || "apps")}</div>
          <div style="flex:1;min-width:0"><div class="t">${esc(a.name)}</div><div class="s" style="word-break:break-all">${esc(a.url)}</div></div>
          <button class="btn icon s" data-copy="${esc(a.url)}" aria-label="주소 복사">${ms("content_copy")}</button>
          <a class="btn icon s" href="${esc(a.url)}" target="_blank" rel="noopener" aria-label="열기">${ms("open_in_new")}</a></div>`).join("")}</div>`
          : empty(k === "external" ? "GitHub 밖에 올린 사이트(구글 사이트, 노션, 다른 호스팅 등)를 '외부 사이트 추가'로 넣어 두세요." : "주소가 있는 앱이 없어요.")}</div>`).join("");
  }
  // 외부 링크: 직접 적은 것 + 자동 점검이 찾은 것
  const rows = [];
  apps.forEach(a => {
    (a.links || []).forEach(l => rows.push({ app: a, name: l.name, url: l.url, src: "직접" }));
    (autoOf(a)?.links || []).forEach(l => { if (!rows.some(r => r.app === a && r.url === l.href)) rows.push({ app: a, name: l.text || l.href, url: l.href, src: "자동" }); });
  });
  const byDomain = {};
  rows.forEach(r => { let h = ""; try { h = new URL(r.url).hostname.replace(/^www\./, ""); } catch {} (byDomain[h] = byDomain[h] || []).push(r); });
  const doms = Object.entries(byDomain).sort((a, b) => b[1].length - a[1].length);
  return tabs + `<div class="card" style="margin-bottom:14px"><p class="muted" style="margin:0;font-size:var(--t6)">앱마다 연결해 둔 구글 시트·설문지·드라이브 같은 바깥 주소를 모았어요. '직접'은 앱 고치기에서 적은 것, '자동'은 매주 자동 점검이 사이트에서 찾아낸 것이에요.</p></div>
    ${doms.length ? doms.map(([d, list]) => `<details class="drawer" data-key="dom_${esc(d)}"><summary><div class="app-ico">${ms("link")}</div>
      <div style="flex:1;min-width:0"><div class="d-title">${esc(d || "기타")}</div><div class="d-state">${list.length}개 · ${[...new Set(list.map(r => r.app.name))].slice(0, 3).map(esc).join(", ")}</div></div>
      ${ms("expand_more").replace('class="ms"', 'class="ms chev"')}</summary><div class="d-body"><div class="list">
      ${list.map(r => `<div class="li"><div style="flex:1;min-width:0"><div class="t">${esc(r.name)} <span class="chip">${r.src}</span></div>
        <div class="s">${esc(r.app.name)} · <span style="word-break:break-all">${esc(r.url)}</span></div></div>
        <button class="btn icon s" data-copy="${esc(r.url)}" aria-label="복사">${ms("content_copy")}</button>
        <a class="btn icon s" href="${esc(r.url)}" target="_blank" rel="noopener" aria-label="열기">${ms("open_in_new")}</a></div>`).join("")}</div></div></details>`).join("")
      : `<div class="card">${empty("아직 모인 외부 링크가 없어요. 앱 고치기의 '관련 링크'에 적거나, 자동 점검이 돌면 채워져요.")}</div>`}`;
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
        <div class="li"><span class="chip ok">1</span><div style="flex:1"><div class="t">자동 등록</div><div class="s">GitHub에 새 저장소를 만들고 Pages를 켜면, 다음에 관제탑을 열 때 앱 목록에 저절로 들어와요.</div></div>
          <button class="btn s ${S.settings.autoImport ? "primary" : ""}" data-act="toggleauto">${S.settings.autoImport ? ms("toggle_on") + "켜짐" : ms("toggle_off") + "꺼짐"}</button></div>
        <div class="li"><span class="chip ok">2</span><div style="flex:1"><div class="t">연결 코드 한 줄</div><div class="s">앱의 index.html에서 &lt;/body&gt; 바로 앞에 넣으면, 사람들이 실제로 연 때와 화면 오류가 관제탑에 들어와요. '저장소이름'만 바꾸세요.</div></div></div>
      </div>
      <pre class="code">${esc(code)}</pre>
      <div class="row"><button class="btn s primary" data-copy="${esc(code)}">${ms("content_copy")}연결 코드 복사</button>
        <span class="muted" style="font-size:var(--t6)">입력한 내용은 보내지 않아요. 앱 이름·화면 주소·오류 문장·브라우저 종류만 보내요.</span></div>
      <div class="list" style="margin-top:8px">
        <div class="li"><span class="chip ok">3</span><div style="flex:1"><div class="t">매주 자동 점검</div><div class="s">월요일 아침마다 모든 사이트를 열어 보고 주간 점검에 자동으로 체크해요. 새 앱도 자동으로 포함돼요.</div></div></div>
      </div>
      <p class="muted" style="font-size:var(--t6)">마지막 GitHub 확인 ${S.settings.lastGhSync ? fmtTime(S.settings.lastGhSync) : "-"} · <a href="#" data-act="syncnow">지금 확인</a></p></div>`;
  } else if (adminTab === "trash") {
    const del = S.apps.filter(a => a.deleted);
    body = `<div class="card"><p class="muted" style="margin-top:0">휴지통으로 보낸 앱이에요. 되살리거나 완전히 지울 수 있어요. 앱마다 고친 기록은 <b>앱 목록 › 타임머신</b>에서 볼 수 있어요.</p>
      ${del.length ? `<div class="list">${del.map(a => `<div class="li"><div class="app-ico">${ms(a.icon || "apps")}</div>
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
  const isSchool = /daniel|gyosa|school|amatz|jihye|parent|da-/i.test(x.r.name);
  await addDoc(collection(db, "apps"), { name: x.r.name, repo: x.r.name, url: x.url, group: isSchool ? "학교" : "개인", status: "live",
    hosting: "github", icon: "apps", memo: x.r.description || "", deleted: false, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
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
  try { await loadAuto(); } catch (e) { reportErr(e); }
  if (S.settings.autoImport && Date.now() - (S.settings.lastGhSync || 0) > 6 * 3600000) syncGithub(true).catch(reportErr);
  if (Date.now() - (S.settings.lastBackup || 0) > 7 * 86400000) backupNow(true).catch(reportErr);
  const stale = liveApps().filter(a => a.url && (!a.ping || Date.now() - a.ping.at > 6 * 3600000));
  if (stale.length) pingApps(stale, true).catch(reportErr);
  publishChecklist();
}

/* 새 GitHub 사이트 자동 등록 (휴지통·완전히 지운 앱은 다시 넣지 않음) */
async function syncGithub(silent) {
  const user = S.settings.ghUser || GITHUB_USER;
  const r = await fetch(`https://api.github.com/users/${encodeURIComponent(user)}/repos?per_page=100&sort=pushed`);
  if (!r.ok) { if (!silent) toast("GitHub에 연결하지 못했어요."); return; }
  const repos = (await r.json()).filter(x => !x.fork && x.has_pages);
  const known = new Set([...S.apps.map(appKey), ...(S.settings.ignoredRepos || []).map(s => s.toLowerCase()), ...ghAdded]);
  const fresh = repos.filter(x => !known.has(x.name.toLowerCase()));
  for (const x of fresh) await addFromRepo({ r: x, url: `https://${user.toLowerCase()}.github.io/${x.name}/` });
  saveSettings({ lastGhSync: Date.now() });
  if (fresh.length) toast(`새 앱 ${fresh.length}개를 목록에 넣었어요: ${fresh.map(x => x.name).join(", ")}`);
  else if (!silent) toast("새로 생긴 앱이 없어요.");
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
  $$("[data-act]", root).forEach(b => b.onclick = e => { e.preventDefault(); act(b.dataset.act, b.dataset.id); });
  $$("[data-go2]", root).forEach(b => b.onclick = () => go(b.dataset.go2));
  $$("[data-filter]", root).forEach(b => b.onclick = () => { appFilter = b.dataset.filter; render(); });
  $$("[data-atab]", root).forEach(b => b.onclick = () => { adminTab = b.dataset.atab; render(); });
  $$("[data-ltab]", root).forEach(b => b.onclick = () => { linksTab = b.dataset.ltab; render(); });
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
    case "syncnow": return syncGithub(false).catch(reportErr);
    case "backupnow": return backupNow(false).catch(e => { reportErr(e); toast("백업하지 못했어요."); });
    case "addext": return editApp(null, { hosting: "external" });
    case "copysites": return copyText(liveApps().filter(a => a.url).map(a => `${a.name}\t${a.url}`).join("\n"));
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
  const s = S.settings;
  const seg = (k, opts) => `<div class="tabs">${opts.map(([v, l, i]) => `<button data-set="${k}|${v}" class="${s[k] === v ? "on" : ""}">${i ? ms(i) : ""} ${l}</button>`).join("")}</div>`;
  $("#sideBody").innerHTML = `
    <div class="grp"><div>화면 밝기</div>${seg("theme", [["light", "밝게", "light_mode"], ["dark", "어둡게", "dark_mode"], ["system", "기기 따라", "contrast"]])}</div>
    <div class="grp"><div>글자 크기</div>${seg("fontSize", [["m", "보통"], ["l", "크게"], ["xl", "아주 크게"]])}</div>
    <div class="grp"><div>홈 위젯</div><div class="checks" style="margin:0">${WIDGETS.map(([k, l]) => `<button class="ck ${s.widgets?.[k] ? "on" : ""}" data-wg="${k}">${ms(s.widgets?.[k] ? "check_circle" : "radio_button_unchecked")}${l}</button>`).join("")}</div></div>
    <div class="grp"><div>계정</div><div class="card" style="padding:12px"><div style="font-weight:600">${esc(S.user?.displayName || "")}</div><div class="muted" style="font-size:var(--t6)">${esc(S.user?.email || "")}</div>
      <p class="muted" style="font-size:var(--t6);margin:8px 0 10px">보기 설정은 이 계정에 저장돼서 다른 기기에서도 그대로 열려요.</p>
      <button class="btn s" id="btnLogout">${ms("logout")}로그아웃</button></div></div>
    <div class="muted" style="font-size:var(--t6)">현우의 관제탑 ${APP_VER}</div>`;
  $$("[data-set]").forEach(b => b.onclick = () => { const [k, v] = b.dataset.set.split("|"); saveSettings({ [k]: v }); openSide(); render(); });
  $$("[data-wg]").forEach(b => b.onclick = () => { saveSettings({ widgets: { ...s.widgets, [b.dataset.wg]: !s.widgets?.[b.dataset.wg] } }); openSide(); render(); });
  $("#btnLogout").onclick = () => { closeSide(); signOut(auth); };
  $("#side").classList.add("on"); $("#scrim").classList.add("on");
}
function closeSide() { $("#side").classList.remove("on"); $("#scrim").classList.remove("on"); }
$("#btnSettings").onclick = openSide; $("#btnSideClose").onclick = closeSide; $("#scrim").onclick = closeSide;
addEventListener("keydown", e => e.key === "Escape" && closeSide());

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
