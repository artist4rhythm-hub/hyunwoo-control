/* =========================================================
   관제탑 로그인 안전 장치  session.js  v1  (2026-12-23)
   - v1: 처음 만듦. 관제탑(app.js)과 앱 통계 창(embed.js)이 함께 씀
     · 잠깐 로그인(기본): 탭을 닫으면 로그아웃. 10분 넘게 떠나 있었거나 4시간이 지나도 로그아웃
     · 내 기기로 기억하기: 켠 기기만 로그인이 유지되고, 30일마다 다시 로그인
     · 모든 기기에서 로그아웃: 누른 때보다 먼저 한 로그인은 보안 규칙이 모두 막음
   - 왜: 전에는 한 번 로그인하면 직접 로그아웃할 때까지 남아서, 남의 기기에서 잊으면 위험했음
   ========================================================= */
import { setPersistence, browserSessionPersistence, indexedDBLocalPersistence, signOut }
  from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { doc, onSnapshot, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const TRUST = "hc_trust", TMP = "hc_tmp", WHY = "hc_why";       // 기억한 기기 표시 · 잠깐 로그인 표시 · 로그아웃된 까닭
const MIN = 60000, DAY = 86400000;
export const TRUST_DAYS = 30, TMP_HOURS = 4, AWAY_MIN = 10;

const get = (st, k) => { try { return JSON.parse(st.getItem(k)); } catch { return null; } };
const put = (st, k, v) => { try { st.setItem(k, JSON.stringify(v)); } catch {} };
const del = (st, k) => { try { st.removeItem(k); } catch {} };

/* 로그인 단추를 누르기 전에 미리 정해 둠(누른 뒤에 기다리면 로그인 창이 막히는 브라우저가 있음) */
export const prepare = (auth, remember) => setPersistence(auth, remember ? indexedDBLocalPersistence : browserSessionPersistence);

export function markLogin(remember) {
  const now = Date.now();
  if (remember) { put(localStorage, TRUST, now); del(sessionStorage, TMP); }
  else { put(sessionStorage, TMP, { at: now, alive: now }); del(localStorage, TRUST); }
}
export function clearMarks() { del(localStorage, TRUST); del(sessionStorage, TMP); }

/* 로그인이 풀린 까닭 한 줄(로그인 화면에 한 번 보여 줌) */
export function takeWhy() { const w = get(sessionStorage, WHY); del(sessionStorage, WHY); return w || ""; }

export function state() {
  const t = get(sessionStorage, TMP), at = get(localStorage, TRUST);
  if (t && t.at) return { mode: "tmp", until: t.at + TMP_HOURS * 60 * MIN, alive: t.alive || t.at };
  if (typeof at === "number") return { mode: "trust", until: at + TRUST_DAYS * DAY };
  return { mode: "none", until: 0 };
}
function problem() {
  const s = state(), now = Date.now();
  if (s.mode === "none") return "로그인 방식이 더 안전하게 바뀌었어요. 다시 로그인해 주세요.";
  if (s.mode === "trust") return now > s.until ? `${TRUST_DAYS}일이 지나 로그아웃됐어요. 다시 로그인해 주세요.` : "";
  if (now > s.until) return `${TMP_HOURS}시간이 지나 로그아웃됐어요.`;
  return now - s.alive > AWAY_MIN * MIN ? "오래 자리를 비워서 로그아웃됐어요." : "";
}

export async function logout(auth, why = "") {
  if (why) put(sessionStorage, WHY, why);
  clearMarks();
  await signOut(auth);
}

/* 로그인된 동안 지켜봄. 써도 되는 로그인이면 멈춤 함수를, 아니면 로그아웃시키고 null 을 돌려줌 */
export async function guard(auth, db, user) {
  const bad = problem();
  if (bad) { await logout(auth, bad); return null; }
  let authAt = 0;
  try { authAt = Date.parse((await user.getIdTokenResult()).authTime) || 0; } catch {}
  if (authAt && Date.now() - authAt > TRUST_DAYS * DAY) { await logout(auth, `${TRUST_DAYS}일이 지나 로그아웃됐어요. 다시 로그인해 주세요.`); return null; }
  let off = false, un = () => {};
  const stop = () => { off = true; clearInterval(iv); document.removeEventListener("visibilitychange", onVis); un(); };
  const out = why => { if (!off) { stop(); logout(auth, why); } };
  const tick = () => {
    const p = problem(); if (p) return out(p);
    const t = get(sessionStorage, TMP); if (t) put(sessionStorage, TMP, { ...t, alive: Date.now() });
  };
  const onVis = () => { if (document.visibilityState === "visible") tick(); };
  const iv = setInterval(tick, 20000);
  document.addEventListener("visibilitychange", onVis);
  un = onSnapshot(doc(db, "security", "session"), d => {
    const nb = d.exists() && d.data().notBefore?.toMillis?.();
    if (nb && authAt && authAt < nb) out("«모든 기기에서 로그아웃»을 눌러서 로그아웃됐어요. 다시 로그인해 주세요.");
  }, () => {});
  tick();
  return stop;
}

/* 지금까지의 로그인을 모두 막음(이 기기 포함) */
export const logoutEverywhere = db => setDoc(doc(db, "security", "session"), { notBefore: serverTimestamp() });
