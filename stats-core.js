/* =========================================================
   방문 환경 계산·그래프  stats-core.js  v2  (2026-12-04)
   - v2: 날짜 막대에 '올린 날' 표시(▼), 요일·시간 열지도(heatHtml), 올린 날 앞뒤 견줌(deployNote)
   - v1: 처음 만듦. 관제탑(접속 수 › 방문 환경)과 각 앱 통계 창(embed.html)이 같이 씀
     · 기기 종류(휴대폰·태블릿·컴퓨터), 운영체제, 브라우저 → 예전 기록도 브라우저 정보(ua)로 알아냄
     · 나라(기기 시간대로 추정), 시간대, 언어, 들어온 경로, 홈 화면 앱으로 연 비율 → 새 연결 코드(v3)부터
     · 개인정보 없음: IP 주소나 정확한 위치는 모으지 않음
   ========================================================= */

const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ms = n => `<span class="ms" aria-hidden="true">${n}</span>`;

/* ---------- 시간대 → 나라 ---------- */
const TZ = {
  "Asia/Seoul": "한국", "Asia/Pyongyang": "북한", "Asia/Tokyo": "일본", "Asia/Shanghai": "중국", "Asia/Chongqing": "중국", "Asia/Harbin": "중국",
  "Asia/Urumqi": "중국", "Asia/Hong_Kong": "홍콩", "Asia/Macau": "마카오", "Asia/Taipei": "대만", "Asia/Singapore": "싱가포르",
  "Asia/Bangkok": "태국", "Asia/Ho_Chi_Minh": "베트남", "Asia/Saigon": "베트남", "Asia/Hanoi": "베트남", "Asia/Manila": "필리핀",
  "Asia/Jakarta": "인도네시아", "Asia/Makassar": "인도네시아", "Asia/Kuala_Lumpur": "말레이시아", "Asia/Phnom_Penh": "캄보디아",
  "Asia/Vientiane": "라오스", "Asia/Yangon": "미얀마", "Asia/Kolkata": "인도", "Asia/Calcutta": "인도", "Asia/Kathmandu": "네팔",
  "Asia/Dhaka": "방글라데시", "Asia/Karachi": "파키스탄", "Asia/Ulaanbaatar": "몽골", "Asia/Almaty": "카자흐스탄", "Asia/Tashkent": "우즈베키스탄",
  "Asia/Dubai": "아랍에미리트", "Asia/Riyadh": "사우디아라비아", "Asia/Jerusalem": "이스라엘", "Asia/Tehran": "이란", "Asia/Vladivostok": "러시아",
  "Europe/Moscow": "러시아", "Europe/London": "영국", "Europe/Dublin": "아일랜드", "Europe/Paris": "프랑스", "Europe/Berlin": "독일",
  "Europe/Madrid": "스페인", "Europe/Rome": "이탈리아", "Europe/Amsterdam": "네덜란드", "Europe/Brussels": "벨기에", "Europe/Zurich": "스위스",
  "Europe/Vienna": "오스트리아", "Europe/Stockholm": "스웨덴", "Europe/Oslo": "노르웨이", "Europe/Copenhagen": "덴마크", "Europe/Helsinki": "핀란드",
  "Europe/Warsaw": "폴란드", "Europe/Prague": "체코", "Europe/Budapest": "헝가리", "Europe/Athens": "그리스", "Europe/Istanbul": "튀르키예",
  "Europe/Kiev": "우크라이나", "Europe/Kyiv": "우크라이나", "Europe/Lisbon": "포르투갈",
  "America/New_York": "미국", "America/Chicago": "미국", "America/Denver": "미국", "America/Los_Angeles": "미국", "America/Phoenix": "미국",
  "America/Anchorage": "미국", "America/Detroit": "미국", "America/Indiana/Indianapolis": "미국", "Pacific/Honolulu": "미국",
  "America/Toronto": "캐나다", "America/Vancouver": "캐나다", "America/Edmonton": "캐나다", "America/Winnipeg": "캐나다", "America/Halifax": "캐나다",
  "America/Mexico_City": "멕시코", "America/Sao_Paulo": "브라질", "America/Argentina/Buenos_Aires": "아르헨티나", "America/Santiago": "칠레",
  "America/Lima": "페루", "America/Bogota": "콜롬비아", "America/Guatemala": "과테말라", "America/Asuncion": "파라과이",
  "Australia/Sydney": "호주", "Australia/Melbourne": "호주", "Australia/Brisbane": "호주", "Australia/Perth": "호주", "Australia/Adelaide": "호주",
  "Pacific/Auckland": "뉴질랜드", "Pacific/Guam": "괌(미국)", "Pacific/Saipan": "사이판(미국)", "Pacific/Fiji": "피지",
  "Africa/Nairobi": "케냐", "Africa/Johannesburg": "남아프리카공화국", "Africa/Cairo": "이집트", "Africa/Lagos": "나이지리아", "Africa/Addis_Ababa": "에티오피아",
  "Africa/Kampala": "우간다", "Africa/Dar_es_Salaam": "탄자니아"
};
const REGION = { Asia: "아시아 기타", Europe: "유럽 기타", America: "아메리카 기타", Africa: "아프리카 기타", Australia: "오세아니아 기타", Pacific: "오세아니아 기타", Atlantic: "기타", Indian: "기타" };
export const UNKNOWN = "모름 (예전 기록)";
export function countryOf(tz) {
  if (!tz) return UNKNOWN;
  if (TZ[tz]) return TZ[tz];
  if (tz === "UTC" || tz.startsWith("Etc/")) return "알 수 없음 (UTC)";
  return REGION[tz.split("/")[0]] || "기타";
}
const LANG = { ko: "한국어", en: "영어", ja: "일본어", zh: "중국어", es: "스페인어", fr: "프랑스어", de: "독일어", vi: "베트남어", th: "태국어",
  mn: "몽골어", ru: "러시아어", id: "인도네시아어", tl: "필리핀어", fil: "필리핀어", pt: "포르투갈어", km: "크메르어" };

/* ---------- 브라우저 정보(ua) → 기기·운영체제·브라우저 ---------- */
function devOf(r, ua) {
  if (r.dev === "phone" || r.dev === "tablet" || r.dev === "pc") return r.dev;
  if (/iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i.test(ua)) return "tablet";
  if (/Mobi|iPhone|iPod|Android/i.test(ua)) return "phone";
  return "pc";
}
function osOf(ua, dev) {
  if (/iPhone|iPod/.test(ua)) return "iOS (아이폰)";
  if (/iPad/.test(ua) || (dev === "tablet" && /Mac OS X/.test(ua))) return "iPadOS (아이패드)";
  if (/Android/.test(ua)) return "안드로이드";
  if (/CrOS/.test(ua)) return "크롬북";
  if (/Mac OS X|Macintosh/.test(ua)) return "macOS (맥)";
  if (/Windows/.test(ua)) return "윈도";
  if (/Linux/.test(ua)) return "리눅스";
  return "기타";
}
function brOf(ua) {
  if (/KAKAOTALK/i.test(ua)) return "카카오톡 안에서";
  if (/NAVER\(|NAVER\//.test(ua)) return "네이버 앱";
  if (/Instagram/.test(ua)) return "인스타그램 안에서";
  if (/FBAN|FBAV/.test(ua)) return "페이스북 안에서";
  if (/BAND\//.test(ua)) return "밴드 안에서";
  if (/SamsungBrowser/.test(ua)) return "삼성 인터넷";
  if (/Whale/.test(ua)) return "웨일";
  if (/Edg(e|A|iOS)?\//.test(ua)) return "엣지";
  if (/OPR\/|Opera/.test(ua)) return "오페라";
  if (/FxiOS|Firefox/.test(ua)) return "파이어폭스";
  if (/CriOS|Chrome/.test(ua)) return "크롬";
  if (/Safari/.test(ua)) return "사파리";
  return "기타";
}
function refOf(ref) {
  if (ref == null) return UNKNOWN;
  const h = String(ref).toLowerCase();
  if (!h) return "바로 열기 (주소·홈 화면·즐겨찾기)";
  if (h === "self") return "같은 앱 안에서 이동";
  const M = [["kakao", "카카오톡"], ["naver", "네이버"], ["google", "구글"], ["daum", "다음"], ["instagram", "인스타그램"], ["facebook", "페이스북"],
    ["youtube", "유튜브"], ["band.us", "밴드"], ["t.co", "X(트위터)"], ["github.com", "GitHub"], ["hyunwoo-control", "관제탑"], ["artist4rhythm-hub.github.io", "현우의 다른 앱"],
    ["notion", "노션"], ["bing", "빙"]];
  const hit = M.find(([k]) => h.includes(k));
  return hit ? hit[1] : h;
}
export const DEV_NAME = { phone: "휴대폰", tablet: "태블릿", pc: "컴퓨터" };
const DEV_ICON = { phone: "smartphone", tablet: "tablet_mac", pc: "computer" };

/* 기록 한 줄 → 보기 좋은 값 */
export function classify(r) {
  const ua = String(r.ua || ""), dev = devOf(r, ua);
  return {
    dev, os: osOf(ua, dev), br: brOf(ua),
    country: countryOf(r.tz), tz: r.tz || "",
    lang: r.lang ? (LANG[String(r.lang).toLowerCase().split("-")[0]] || r.lang) : UNKNOWN,
    ref: refOf(r.ref),
    pwa: r.pwa === true ? "홈 화면 앱" : r.pwa === false ? "브라우저" : UNKNOWN,
    scr: r.scr || ""
  };
}

/* 여러 줄 → 항목별 개수 */
export function aggregate(rows) {
  const keys = ["dev", "os", "br", "country", "tz", "lang", "ref", "pwa"];
  const out = Object.fromEntries(keys.map(k => [k, new Map()]));
  let v3 = 0;
  rows.forEach(r => {
    const c = classify(r);
    if (r.tz) v3++;
    keys.forEach(k => { const v = c[k] || UNKNOWN; out[k].set(v, (out[k].get(v) || 0) + 1); });
  });
  const sorted = {};
  keys.forEach(k => { sorted[k] = [...out[k]].sort((a, b) => (a[0] === UNKNOWN) - (b[0] === UNKNOWN) || b[1] - a[1]); });
  sorted.total = rows.length; sorted.v3 = v3;
  return sorted;
}

/* ---------- 그래프 ---------- */
const PALETTE = ["var(--accent)", "var(--gold)", "#4E8FD8", "#C2607A", "#7A6FC9", "#3BA7A0", "#9AA59F"];
/* 링(도넛) 그래프 */
export function ring(list, { size = 132, label = "", sub = "" } = {}) {
  const known = list.filter(([k]) => k !== UNKNOWN), total = known.reduce((t, x) => t + x[1], 0);
  const R = 52, C = 2 * Math.PI * R;
  let off = 0;
  const segs = total ? known.slice(0, 6).map(([k, n], i) => {
    const len = n / total * C, s = `<circle r="${R}" cx="64" cy="64" fill="none" stroke="${PALETTE[i]}" stroke-width="18" stroke-dasharray="${len.toFixed(2)} ${(C - len).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}"><title>${esc(k)} ${n}</title></circle>`;
    off += len; return s; }).join("") : "";
  const top = known[0];
  return `<div class="hs-ring"><svg viewBox="0 0 128 128" width="${size}" height="${size}" role="img" aria-label="${esc(label)}">
      <circle r="${R}" cx="64" cy="64" fill="none" stroke="var(--surface2)" stroke-width="18"/>
      <g transform="rotate(-90 64 64)">${segs}</g>
      <text x="64" y="62" text-anchor="middle" class="hs-rn">${total ? Math.round(top[1] / total * 100) + "%" : "-"}</text>
      <text x="64" y="80" text-anchor="middle" class="hs-rs">${esc(total ? top[0] : "기록 없음")}</text></svg>
    <ul class="hs-leg">${known.slice(0, 6).map(([k, n], i) => `<li><i style="background:${PALETTE[i]}"></i><span>${esc(k)}</span><b>${n}</b><small>${Math.round(n / total * 100)}%</small></li>`).join("")}${sub ? `<li class="hs-note">${esc(sub)}</li>` : ""}</ul></div>`;
}
/* 가로 막대 */
export function bars(list, { max = 8, note = "" } = {}) {
  const known = list.filter(([k]) => k !== UNKNOWN), unk = list.find(([k]) => k === UNKNOWN);
  if (!known.length) return `<p class="hs-empty">${ms("hourglass_empty")}새 연결 코드가 들어간 뒤부터 쌓여요.</p>`;
  const top = Math.max(1, known[0][1]), total = known.reduce((t, x) => t + x[1], 0);
  return `<div class="bars">${known.slice(0, max).map(([k, n]) => `<div><div class="bl"><span>${esc(k)}</span><span>${n} <small class="muted">${Math.round(n / total * 100)}%</small></span></div><div class="bar"><i style="width:${n / top * 100}%"></i></div></div>`).join("")}</div>
    ${known.length > max ? `<p class="hs-note">그 밖에 ${known.length - max}가지</p>` : ""}${unk && note ? `<p class="hs-note">${esc(note.replace("{n}", unk[1]))}</p>` : ""}`;
}

/* 한눈에 보는 묶음 (관제탑·앱 통계 창 공통) */
export function insightCards(agg) {
  const pct = (list, key) => { const known = list.filter(([k]) => k !== UNKNOWN), t = known.reduce((s, x) => s + x[1], 0), hit = known.find(([k]) => k === key); return t ? Math.round((hit?.[1] || 0) / t * 100) + "%" : "-"; };
  const abroad = agg.country.filter(([k]) => k !== UNKNOWN && k !== "한국").reduce((t, x) => t + x[1], 0);
  const card = (ic, l, n, s) => `<div class="card stat"><div class="lbl">${ms(ic)}${l}</div><div class="num">${n}</div><div class="sub">${s}</div></div>`;
  return `<div class="grid g4">
    ${card("group", "방문", agg.total, "같은 기기는 하루 한 번")}
    ${card("smartphone", "휴대폰으로", pct(agg.dev.map(([k, n]) => [DEV_NAME[k] || k, n]), "휴대폰"), "기기 종류 중")}
    ${card("public", "해외에서", agg.v3 ? abroad : "-", agg.v3 ? `시간대로 본 나라 · ${agg.country.filter(([k]) => k !== UNKNOWN).length}곳` : "새 기록부터 셈")}
    ${card("install_mobile", "홈 화면 앱으로", pct(agg.pwa, "홈 화면 앱"), agg.v3 ? "설치해서 연 비율" : "새 기록부터 셈")}</div>`;
}
export function detailCards(agg) {
  const note = "예전 기록 {n}건은 아직 이 정보가 없어요.";
  const dev = agg.dev.map(([k, n]) => [DEV_NAME[k] || k, n]);
  const c = (ic, t, tip, body) => `<div class="card"><div class="sec-title">${ms(ic)}${t}${tip ? ` <small class="muted hs-tip">${esc(tip)}</small>` : ""}</div>${body}</div>`;
  return `<div class="hs-grid">
    ${c("devices", "기기 종류", "", ring(dev, { label: "기기 종류" }))}
    ${c("install_mobile", "여는 방법", "", ring(agg.pwa, { label: "여는 방법", sub: agg.pwa.find(([k]) => k === UNKNOWN) ? "예전 기록은 빼고 셈" : "" }))}
    ${c("public", "나라", "기기 시간대로 추정", bars(agg.country, { note }))}
    ${c("schedule", "시간대", "기기에 설정된 지역", bars(agg.tz.map(([k, n]) => [k === UNKNOWN ? k : k.replace(/_/g, " "), n]), { max: 6, note }))}
    ${c("phone_iphone", "운영체제", "", bars(agg.os))}
    ${c("travel_explore", "브라우저", "", bars(agg.br))}
    ${c("translate", "언어", "", bars(agg.lang, { max: 6, note }))}
    ${c("link", "들어온 경로", "", bars(agg.ref, { max: 6, note }))}</div>`;
}
export { DEV_ICON };

/* ---------- 날짜·시간 막대 (앱 통계 창용) ---------- */
const toDate = t => t?.toDate ? t.toDate() : (t ? new Date(t) : null);
export function dayBarsHtml(rows, days = 14, h = 80, marks = []) {
  const mk = new Set(marks || []), key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const t0 = new Date(); t0.setHours(0, 0, 0, 0);
  const d0 = t0.getTime() + 86400000, cnt = Array(days).fill(0);
  rows.forEach(r => { const t = toDate(r.at)?.getTime(); if (!t) return; const k = Math.floor((d0 - 1 - t) / 86400000); if (k >= 0 && k < days) cnt[days - 1 - k]++; });
  const max = Math.max(1, ...cnt);
  return `<div class="dbars" style="height:${h + 34}px">${cnt.map((n, i) => { const d = new Date(d0 - (days - i) * 86400000);
    const up = mk.has(key(d));
    return `<div${up ? ' class="up" title="이날 앱을 고쳐 올렸어요"' : ""}><span>${up ? '<b class="upm">▼</b>' : ""}${n || ""}</span><i style="height:${Math.max(3, n / max * h)}px" class="${i === days - 1 ? "now" : ""}"></i><small>${d.getDate()}</small></div>`; }).join("")}</div>`;
}
/* 요일(월~일) × 3시간 띠 열지도 */
export function heatHtml(rows) {
  const g = Array.from({ length: 7 }, () => Array(8).fill(0));
  rows.forEach(r => { const t = toDate(r.at); if (t) g[(t.getDay() + 6) % 7][Math.floor(t.getHours() / 3)]++; });
  const max = Math.max(1, ...g.flat()); let best = [0, 0, 0];
  g.forEach((row, d) => row.forEach((n, b) => { if (n > best[2]) best = [d, b, n]; }));
  const D = "월화수목금토일";
  return `<div class="hmap">${g.map((row, d) => `<div><span>${D[d]}</span>${row.map((n, b) => `<i title="${D[d]}요일 ${b * 3}–${b * 3 + 3}시 · ${n}명" style="background:color-mix(in srgb,var(--accent) ${n ? Math.round(12 + n / max * 88) : 0}%,var(--surface2))"></i>`).join("")}</div>`).join("")}
    <div class="hx"><span></span><small>0시</small><small>6</small><small>12</small><small>18</small><small>24시</small></div></div>
    ${best[2] ? `<p class="hs-note">가장 붐비는 때: <b>${D[best[0]]}요일 ${best[1] * 3}–${best[1] * 3 + 3}시</b> (${best[2]}명)</p>` : ""}`;
}
/* 가장 최근에 올린 날의 앞 3일·뒤 3일 견줌 */
export function deployNote(deploys, opens, errs) {
  const last = (deploys || [])[0]; if (!last) return "";
  const t = new Date(last.d + "T00:00:00").getTime(), D3 = 3 * 86400000, at = r => toDate(r.at)?.getTime() || 0;
  const cnt = (list, a, b) => list.filter(r => at(r) >= a && at(r) < b).length;
  const pb = cnt(opens, t - D3, t), pa = cnt(opens, t, t + D3), eb = cnt(errs, t - D3, t), ea = cnt(errs, t, t + D3);
  const days = Math.min(3, Math.max(1, Math.ceil((Date.now() - t) / 86400000)));
  return `<p class="hs-note upnote"><b class="upm">▼</b> 올린 날 <b>${Number(last.d.slice(5, 7))}/${Number(last.d.slice(8))}</b>${last.m ? ` · ${esc(String(last.m).slice(0, 40))}` : ""}<br>앞 3일 사람 ${pb} · 오류 ${eb} → 뒤 ${days}일 사람 <b>${pa}</b> · 오류 <b style="color:${ea > eb ? "var(--bad)" : "inherit"}">${ea}</b>${ea > eb ? " · 오류가 늘었어요, 한번 살펴보세요" : ""}</p>`;
}
export function hourBarsHtml(rows) {
  const hours = Array(24).fill(0);
  rows.forEach(r => { const t = toDate(r.at); if (t) hours[t.getHours()]++; });
  const max = Math.max(1, ...hours);
  return `<div class="hbars">${hours.map((n, h) => `<div title="${h}시 ${n}회"><i style="height:${Math.max(2, n / max * 70)}px"></i><small>${h % 3 === 0 ? h : ""}</small></div>`).join("")}</div>`;
}
