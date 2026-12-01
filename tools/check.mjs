/* =========================================================
   관제탑 주간 자동 점검  tools/check.mjs  v3  (2026-12-01)
   - v3: 바탕색을 글자 바로 아래에 깔린 것으로 찾음(배경 그림 위 글자를 잘못 재던 것)
   - v2: 다크 모드 대비를 화면에 보이는 글자 여러 곳에서 재어 가운데 값으로(로딩 화면 뒤 숨은 글자 때문에 잘못 나오던 것)
   - v1: 처음 만듦. GitHub Actions가 매주 월요일 아침에 실행
     · 관제탑에 등록된 주소 + GitHub Pages 저장소를 모두 열어 봄
     · 열림(걸린 시간), 휴대폰 크기에서 옆으로 넘치는지, 다크 모드 글자 대비,
       화면 오류, 바깥으로 연결된 링크를 모으고 휴대폰 화면 사진(밝게·어둡게)을 찍음
     · 결과: checks/latest.json, checks/history/주번호.json, checks/shots/*.jpg
   ========================================================= */
import { chromium } from "playwright";
import fs from "fs/promises";

const USER = "artist4rhythm-hub";
const PROJECT = "hyunwoo-control";
const KEY = "AIzaSyCfsB-nG7j21-yWM1oiVOz4j2wnJ1ml2jE";

async function siteList() {
  const sites = new Map();
  try {
    const r = await fetch(`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/public/checklist?key=${KEY}`);
    if (r.ok) {
      const j = await r.json();
      for (const v of j.fields?.sites?.arrayValue?.values || []) {
        const f = v.mapValue?.fields || {};
        const url = f.url?.stringValue;
        if (url) sites.set(url, { url, name: f.name?.stringValue || url, repo: f.repo?.stringValue || "" });
      }
    }
  } catch (e) { console.log("관제탑 목록 읽기 실패:", e.message); }
  try {
    const r = await fetch(`https://api.github.com/users/${USER}/repos?per_page=100`, {
      headers: process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {} });
    for (const x of await r.json()) {
      if (!x.has_pages || x.fork) continue;
      const url = `https://${USER}.github.io/${x.name}/`;
      if (![...sites.values()].some(s => s.repo === x.name || s.url.replace(/\/+$/, "") === url.replace(/\/+$/, ""))) sites.set(url, { url, name: x.name, repo: x.name });
    }
  } catch (e) { console.log("GitHub 목록 읽기 실패:", e.message); }
  return [...sites.values()];
}

function lum(c) {
  const m = String(c).match(/[\d.]+/g); if (!m) return null;
  const [r, g, b] = m.slice(0, 3).map(Number).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const ratio = (a, b) => { const x = lum(a), y = lum(b); if (x == null || y == null) return null; return Math.round(((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)) * 10) / 10; };

/* 화면에 실제로 보이는 글자들의 글자색·바탕색 (v2: 숨은 글자·그림 바탕은 빼고 여러 곳을 재서 가운데 값) */
const colorsInPage = () => {
  const vis = el => { for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === "none" || s.visibility === "hidden" || +s.opacity < 0.1) return false; } return true; };
  // 글자 한가운데 아래에 깔린 것들을 위에서부터 보며 바탕을 찾음(고정된 배경 그림·캔버스·반투명 판은 잴 수 없으니 뺀)
  const bgOf = (el, x, y) => {
    for (const e of document.elementsFromPoint(x, y)) {
      if (e !== el && !e.contains(el) && !el.contains(e) && getComputedStyle(e).position === "static") continue;
      const s = getComputedStyle(e);
      if (/^(CANVAS|IMG|VIDEO|svg)$/i.test(e.tagName) || (s.backgroundImage && s.backgroundImage !== "none")) return null;
      const m = s.backgroundColor.match(/rgba?\(([^)]+)\)/); if (!m) continue;
      const a = m[1].split(",").map(Number); const alpha = a.length > 3 ? a[3] : 1;
      if (alpha === 0) continue;
      if (alpha < 0.95) return null;
      return s.backgroundColor;
    }
    return "rgb(255, 255, 255)";
  };
  const out = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode() && out.length < 40) {
    const el = w.currentNode.parentElement;
    if (!el || w.currentNode.textContent.trim().length < 2) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1 || r.bottom < 0 || r.top > innerHeight || !vis(el)) continue;
    const bg = bgOf(el, r.left + Math.min(r.width / 2, 20), r.top + r.height / 2); if (bg) out.push({ fg: getComputedStyle(el).color, bg });
  }
  return out;
};

async function checkOne(browser, s) {
  const slug = (s.repo || s.name).replace(/[^\w-]+/g, "_").slice(0, 50) || "site";
  const out = { name: s.name, repo: s.repo, url: s.url, ok: false, ms: null, status: null, consoleErrors: [], mobileOverflow: 0, darkContrast: null, links: [], shots: {} };
  // 1) 컴퓨터 크기: 열림·화면 오류·바깥 링크
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  page.on("console", m => { if (m.type() === "error" && out.consoleErrors.length < 10) out.consoleErrors.push(m.text().slice(0, 200)); });
  page.on("pageerror", e => { if (out.consoleErrors.length < 10) out.consoleErrors.push(String(e.message).slice(0, 200)); });
  try {
    const t0 = Date.now();
    const res = await page.goto(s.url, { waitUntil: "load", timeout: 30000 });
    out.ms = Date.now() - t0; out.status = res?.status() ?? null;
    out.ok = !!res && res.status() < 400;
    await page.waitForTimeout(2500);
    out.links = await page.evaluate(() => {
      const seen = new Set(), list = [];
      for (const a of document.querySelectorAll("a[href]")) {
        let u; try { u = new URL(a.href, location.href); } catch { continue; }
        if (!/^https?:$/.test(u.protocol) || u.host === location.host || seen.has(u.href)) continue;
        seen.add(u.href); list.push({ href: u.href, text: (a.textContent || a.title || "").trim().slice(0, 60) });
        if (list.length >= 40) break;
      }
      return list;
    });
  } catch (e) { out.error = String(e.message).split("\n")[0].slice(0, 160); }
  await ctx.close();
  if (!out.ok) return out;
  // 2) 휴대폰 크기: 밝게·어둡게
  for (const scheme of ["light", "dark"]) {
    const c = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, colorScheme: scheme });
    const p = await c.newPage();
    try {
      await p.goto(s.url, { waitUntil: "load", timeout: 30000 });
      await p.waitForTimeout(2500);
      if (scheme === "light") out.mobileOverflow = await p.evaluate(() => Math.max(0, document.documentElement.scrollWidth - window.innerWidth));
      else {
        const rs = (await p.evaluate(colorsInPage)).map(c => ratio(c.fg, c.bg)).filter(x => x != null).sort((a, b) => a - b);
        out.darkContrast = rs.length ? rs[Math.floor(rs.length / 2)] : null;
      }
      const file = `checks/shots/${slug}-${scheme}.jpg`;
      await p.screenshot({ path: file, type: "jpeg", quality: 45 });
      out.shots[scheme] = file;
    } catch (e) { out.error = (out.error ? out.error + " / " : "") + String(e.message).split("\n")[0].slice(0, 120); }
    await c.close();
  }
  return out;
}

function weekId(d = new Date()) {
  const k = new Date(d.getTime() + 9 * 3600000); // 한국 시간 기준
  const x = new Date(Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate()));
  const day = x.getUTCDay() || 7; x.setUTCDate(x.getUTCDate() + 4 - day);
  const w = Math.ceil(((x - new Date(Date.UTC(x.getUTCFullYear(), 0, 1))) / 86400000 + 1) / 7);
  return `${x.getUTCFullYear()}-W${String(w).padStart(2, "0")}`;
}

const sites = await siteList();
console.log(`점검할 사이트 ${sites.length}개`);
await fs.mkdir("checks/shots", { recursive: true });
await fs.mkdir("checks/history", { recursive: true });
const browser = await chromium.launch();
const results = [];
for (const s of sites) {
  const r = await checkOne(browser, s);
  console.log(`${r.ok ? "✓" : "✗"} ${s.name}  ${r.ms ?? "-"}ms  넘침 ${r.mobileOverflow}px  다크대비 ${r.darkContrast ?? "-"}  오류 ${r.consoleErrors.length}`);
  results.push(r);
}
await browser.close();
const report = { at: new Date().toISOString(), week: weekId(), results };
await fs.writeFile("checks/latest.json", JSON.stringify(report, null, 1));
await fs.writeFile(`checks/history/${report.week}.json`, JSON.stringify(report, null, 1));
