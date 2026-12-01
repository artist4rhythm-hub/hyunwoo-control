/* =========================================================
   관제탑 앱 이름표  catalog.js  v1  (2026-12-01)
   - v1: 처음 만듦 (관제탑 v4)
     · 저장소 이름 → 한글 이름·묶음·기본 아이콘
     · GitHub 밖에 올린 사이트(자동으로 못 찾는 것) 목록
   - 관제탑을 열 때 한 번, 아직 손대지 않은 칸만 채워요.
     (이름이 저장소 이름 그대로이거나 묶음이 '개인'·'기타'일 때만 바꿈)
   - 새 앱은 여기 적지 않아도 돼요. 관제탑이 사이트에서 이름·아이콘을 읽어 와요.
     묶음까지 정해 두고 싶을 때만 한 줄 보태고 CATALOG_VER 숫자를 올리세요.
   ========================================================= */
export const CATALOG_VER = 1;

export const GROUPS = ["학교", "신앙·교회", "리듬 하우스·음악", "생활·가족", "사업·서비스", "기타"];

export const CATALOG = {
  "gyosa-seongyosa":    { name: "교사 선교사", group: "학교", icon: "groups" },
  "public-web":         { name: "학교 홈페이지 (GitHub)", group: "학교", icon: "school" },
  "daniel-parents":     { name: "학부모 서비스", group: "학교", icon: "family_restroom" },
  "daniel-amatz":       { name: "말씀 암송 선포 (다니엘 아마츠)", group: "학교", icon: "menu_book" },
  "suhak-sireoyeo":     { name: "수학하기 시러여!", group: "학교", icon: "edit_note" },
  "dream-brew":         { name: "꿈Brew 교내 카페", group: "학교", icon: "coffee" },
  "amsong":             { name: "말씀암송 선포구절", group: "신앙·교회", icon: "menu_book" },
  "gijil":              { name: "빚으신 나 기질검사", group: "신앙·교회", icon: "church" },
  "segyeopjul":         { name: "세 겹 줄", group: "신앙·교회", icon: "church" },
  "mokyang-note":       { name: "목자의 삶", group: "신앙·교회", icon: "church" },
  "joycorner-note":     { name: "조이코너 노트", group: "신앙·교회", icon: "sticky_note_2" },
  "jeja-life":          { name: "제자의 삶", group: "신앙·교회", icon: "menu_book" },
  "metronome":          { name: "리듬 하우스 메트로놈", group: "리듬 하우스·음악", icon: "graphic_eq" },
  "rhythm-house-score": { name: "리듬 하우스 악보", group: "리듬 하우스·음악", icon: "music_note" },
  "rhythm-house":       { name: "리듬 하우스 연습실 예약", group: "리듬 하우스·음악", icon: "calendar_month" },
  "cuepad":             { name: "DA cue pad", group: "리듬 하우스·음악", icon: "graphic_eq" },
  "badasseugi-helper":  { name: "받아쓰기 도우미", group: "생활·가족", icon: "edit_note" },
  "emergency-stock":    { name: "우리집 비상 비축", group: "생활·가족", icon: "family_restroom" },
  "bulmung-note":       { name: "불멍노트", group: "생활·가족", icon: "sticky_note_2" },
  "chronos-planner":    { name: "원형 생활계획표", group: "생활·가족", icon: "schedule" },
  "bellkeeper":         { name: "벨키퍼 자동 종소리", group: "사업·서비스", icon: "notifications" },
  "taxi-app":           { name: "황금기사 Gold Knight", group: "사업·서비스", icon: "local_taxi" },
  "uri-eonje":          { name: "우리 언제 만날까", group: "기타", icon: "calendar_month" },
  "hyunwoo-control":    { name: "현우의 관제탑", group: "기타", icon: "dashboard" },
};

/* GitHub 밖에 올린 사이트 — 비공개 저장소·Cloudflare 등은 자동으로 찾지 못해서 여기에 적어 둠 */
export const EXTERNAL_SITES = [
  { name: "다니엘아마츠학교 홈페이지 (외부 공개)", url: "https://danielamatz-school.pages.dev/", group: "학교", icon: "school",
    hosting: "cloudflare", repo: "school-web", memo: "Cloudflare Pages에 올린 학교 공개 홈페이지. 저장소 school-web은 비공개.",
    links: [
      { name: "공개 자료", url: "https://danielamatz-school.pages.dev/open.html" },
      { name: "쉬운 화면", url: "https://danielamatz-school.pages.dev/plain.html" },
      { name: "개인정보 안내", url: "https://danielamatz-school.pages.dev/privacy.html" },
    ] },
  { name: "Re:Leaf 방문 바디 컨디셔닝", url: "https://releaf-care.pages.dev/", group: "사업·서비스", icon: "star",
    hosting: "cloudflare", repo: "releaf-care", memo: "Cloudflare Pages. 주소를 저장소 이름으로 찾아낸 것이라, 맞는지 한 번 확인해 주세요.", links: [] },
];
