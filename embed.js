/* =========================================================
   앱 접속 통계 창  embed.js  v4  (2026-12-23)
   - v4: 로그인 안전 설정(session.js) 적용 — 여기서 로그인하면 '잠깐 로그인', 막히거나 기간이 지난 로그인이면 로그아웃
   - v3: 요일·시간 열지도 카드 추가, 최근 14일 막대에 '올린 날' 표시(▼)와 앞뒤 3일 견줌
   - v2: 열람 횟수(다시 연 것 포함)·평균 머문 시간·다시 온 사람 비율을 요약 카드에 추가 (연결 코드 v7 기록부터)
   - v1: 처음 만듦. 주소 뒤 ?app=저장소이름 의 기록만 모아 그래프로 보여 줌
     · 숫자 요약 → 최근 14일 → 시간대 → 화면별 → 방문 환경(기기·여는 방법·나라·시간대·운영체제·브라우저·언어·들어온 경로)
     · 관제탑 주인 계정만 읽을 수 있음(보안 규칙이 지킴). 로그인 안 돼 있으면 로그인 단추
   ========================================================= */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, collection, query, where, orderBy, limit, getDocs, Timestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig, OWNER_EMAIL } from "./firebase-config.js";
import { CATALOG, ICONS } from "./catalog.js?v=7";
import { aggregate, insightCards, detailCards, dayBarsHtml, hourBarsHtml, heatHtml, deployNote } from "./stats-core.js?v=2";
import { prepare, markLogin, clearMarks, takeWhy, logout, guard } from "./session.js?v=1";

const P = new URLSearchParams(location.search);
const APP = (P.get("app") || "").slice(0, 60), INLINE = P.get("inline") === "1";
const SITE = "https://artist4rhythm-hub.github.io/hyunwoo-control/";
const fb = initializeApp(firebaseConfig), auth = getAuth(fb), db = getFirestore(fb);
const $ = s => document.querySelector(s), box = $("#hs");
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ms = n => `<span class="ms" aria-hidden="true">${n}</span>`;
const toDate = t => t?.toDate ? t.toDate() : (t ? new Date(t) : null);
if (INLINE) document.body.classList.add("inline");

let rows = [], period = "30", loadedAt = 0;
const cat = CATALOG[APP] || {}, NAME = cat.name || APP || "앱";

function fixIco() { box.querySelectorAll('img[data-fall]').forEach(im => im.onerror = () => { const sp = document.createElement('span'); sp.className = 'app-ico'; sp.innerHTML = ms(cat.icon || 'apps'); im.replaceWith(sp); }); }
function fit() { fixIco(); if (INLINE && parent !== window) parent.postMessage({ hc: "h", h: document.documentElement.scrollHeight }, "*"); }
new ResizeObserver(fit).observe(document.body);

function head(extra = "") {
  const ic = ICONS[APP];
  const fall = `<span class="app-ico">${ms(cat.icon || "apps")}</span>`;
  return `<div class="hs-head">${ic ? `<img class="app-ico" src="https://artist4rhythm-hub.github.io/${esc(APP)}/${esc(ic)}" alt="" data-fall>` : fall}
    <div style="flex:1;min-width:0"><div class="hs-t">${esc(NAME)}</div><div class="muted hs-s">접속 통계 · 현우의 관제탑</div></div>${extra}</div>`;
}
function gate(msg, btn) {
  box.innerHTML = head() + `<div class="card">${`<div class="empty"><p>${esc(msg)}</p></div>`}${btn || ""}</div>`; fit();
}

let deploys = [];
async function load() {
  try { const a = await getDocs(query(collection(db, "apps"), where("repo", "==", APP), limit(1))); deploys = a.docs[0]?.data().deploys || []; } catch (e) {}
  const since = Timestamp.fromMillis(Date.now() - 30 * 86400000);
  try {
    // 앱별로 바로 찾기(색인이 있으면 빠름)
    const qs = await getDocs(query(collection(db, "reports"), where("app", "==", APP), where("at", ">=", since), orderBy("at", "desc"), limit(5000)));
    rows = qs.docs.map(d => d.data());
  } catch (e) {
    // 색인이 아직 없으면: 최근 30일 전체에서 이 앱만 골라냄
    const qs = await getDocs(query(collection(db, "reports"), where("at", ">=", since), orderBy("at", "desc"), limit(5000)));
    const k = APP.toLowerCase();
    rows = qs.docs.map(d => d.data()).filter(r => String(r.app || "").toLowerCase() === k);
  }
  loadedAt = Date.now();
}
function pageName(page) {
  let s = String(page || "/").replace(/index\.html(?=$|#)/, "");
  const r = "/" + APP.toLowerCase(); if (s.toLowerCase().startsWith(r)) s = s.slice(r.length);
  if (!s || s === "/") return "첫 화면";
  if (s.startsWith("/#")) return "첫 화면 " + s.slice(1);
  return s.replace(/^\//, "");
}
function draw() {
  const t0 = new Date(); t0.setHours(0, 0, 0, 0);
  const since = period === "today" ? t0.getTime() : Date.now() - Number(period) * 86400000;
  const viewsAll = rows.filter(r => r.type === "open"), opensAll = viewsAll.filter(r => r.msg !== "again"), firsts = opensAll.filter(r => !r.msg);
  const stays = rows.filter(r => r.type === "stay"), stayAvg = stays.length && firsts.length ? Math.round(stays.reduce((t, r) => t + (Number(r.sec) || 0), 0) / firsts.length) : null;
  const rk = firsts.filter(r => typeof r.ret === "boolean"), retPct = rk.length ? Math.round(rk.filter(r => r.ret).length / rk.length * 100) : null;
  const dur = s => s < 60 ? s + "초" : Math.round(s / 60) + "분";
  const inP = r => (toDate(r.at)?.getTime() || 0) >= since;
  const op = firsts.filter(inP), pv = opensAll.filter(inP), errs = rows.filter(r => r.type === "error" && inP(r));
  const agg = aggregate(op);
  const pages = new Map(); pv.forEach(r => { const n = pageName(r.page); pages.set(n, (pages.get(n) || 0) + 1); });
  const pl = [...pages].sort((a, b) => b[1] - a[1]), pmax = pl[0]?.[1] || 1;
  const today = firsts.filter(r => toDate(r.at) >= t0).length, d7 = firsts.filter(r => toDate(r.at) >= Date.now() - 7 * 86400000).length;
  const seg = `<div class="seg sm" role="tablist">${[["today", "오늘"], ["7", "7일"], ["30", "30일"]].map(([k, l]) => `<button type="button" data-p="${k}" class="${period === k ? "on" : ""}">${l}</button>`).join("")}</div>`;
  box.innerHTML = head(seg) + `
    <div class="grid g4 hs-mini">
      <div class="card stat"><div class="lbl">${ms("today")}오늘</div><div class="num">${today}</div><div class="sub">오늘 연 기기</div></div>
      <div class="card stat"><div class="lbl">${ms("date_range")}최근 7일</div><div class="num">${d7}</div><div class="sub">하루 한 번씩 셈</div></div>
      <div class="card stat"><div class="lbl">${ms("calendar_month")}최근 30일</div><div class="num">${firsts.length}</div><div class="sub">열람 ${viewsAll.length}회${stayAvg != null ? " · 머문 시간 " + dur(stayAvg) : ""}${retPct != null ? " · 다시 온 사람 " + retPct + "%" : ""}</div></div>
      <div class="card stat"><div class="lbl">${ms(errs.length ? "error" : "check_circle")}화면 오류</div><div class="num" style="color:${errs.length ? "var(--bad)" : "var(--ok)"}">${errs.length}</div><div class="sub">고른 기간</div></div></div>
    <div class="card" style="margin-top:14px"><div class="sec-title">${ms("bar_chart")}최근 14일 <small class="muted hs-tip">▼ 앱을 고쳐 올린 날</small></div>${dayBarsHtml(firsts, 14, 80, deploys.map(x => x.d))}${deployNote(deploys, firsts, rows.filter(r => r.type === "error"))}</div>
    <div class="card" style="margin-top:14px"><div class="sec-title">${ms("calendar_view_week")}요일·시간 열지도 <small class="muted hs-tip">최근 30일 · 진할수록 많이 열어요</small></div>${heatHtml(firsts)}</div>
    <div class="hs-grid" style="margin-top:14px">
      <div class="card"><div class="sec-title">${ms("schedule")}많이 여는 시간</div>${hourBarsHtml(op)}</div>
      <div class="card"><div class="sec-title">${ms("web")}화면별</div>${pl.length ? `<div class="bars">${pl.slice(0, 8).map(([n, c]) => `<div><div class="bl"><span style="word-break:break-all">${esc(n)}</span><span>${c}</span></div><div class="bar"><i style="width:${c / pmax * 100}%"></i></div></div>`).join("")}</div>` : `<p class="hs-empty">기록이 없어요.</p>`}</div></div>
    <div class="sec-title" style="margin-top:22px">${ms("travel_explore")}방문 환경 <small class="muted hs-tip">같은 기기는 하루 한 번으로 셈</small></div>
    ${op.length ? insightCards(agg) + `<div style="margin-top:14px">${detailCards(agg)}</div>` : `<div class="card"><div class="empty"><p>고른 기간에 들어온 기록이 없어요.</p></div></div>`}
    <div class="hs-foot muted">불러온 때 ${new Date(loadedAt).toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })}
      · <button type="button" class="hs-link" data-reload>${ms("refresh")}새로 불러오기</button>
      · <a class="hs-link" href="${SITE}#visits" target="_blank" rel="noopener">${ms("open_in_new")}관제탑에서 전체 보기</a></div>`;
  box.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { period = b.dataset.p; draw(); });
  box.querySelector("[data-reload]").onclick = async () => { box.querySelector("[data-reload]").disabled = true; await load(); draw(); };
  fit();
}

let stopGuard = null, turn = 0;
onAuthStateChanged(auth, async u => {
  const my = ++turn;
  if (stopGuard) { stopGuard(); stopGuard = null; }
  if (!u) { rows = []; prepare(auth, false).catch(() => {}); }
  if (!APP) return gate("어느 앱인지 알 수 없어요.");
  if (!u) return gate(takeWhy() || "관제탑 계정으로 로그인하면 이 앱의 통계를 볼 수 있어요.",
    `<div style="text-align:center;padding-bottom:18px"><button class="btn primary" id="hsLogin">${ms("login")}관제탑 계정으로 로그인</button></div>`), $("#hsLogin").onclick = () => { markLogin(false); signInWithPopup(auth, new GoogleAuthProvider()).catch(() => { clearMarks(); gate("로그인하지 못했어요. 잠시 뒤 다시 해 주세요."); }); };
  if (u.email !== OWNER_EMAIL) return gate("관제탑 권한이 있는 계정만 볼 수 있어요.", `<div style="text-align:center;padding-bottom:18px"><button class="btn" id="hsOut">${ms("logout")}다른 계정으로</button></div>`), $("#hsOut").onclick = () => logout(auth);
  const st = await guard(auth, db, u); if (!st) return;
  if (my !== turn) { st(); return; }
  stopGuard = st;
  try { await load(); draw(); }
  catch (e) { console.error(e); gate("통계를 불러오지 못했어요. 잠시 뒤 다시 열어 주세요."); }
});
