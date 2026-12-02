/* =========================================================
   관제탑 앱 이름표  catalog.js  v3  (2026-12-02)
   - v3: 우리 언제 만날까 — Cloudflare 주소(uri-eonje.pages.dev)를 외부 사이트로 추가,
         앱 정보(facts: 버전 v1.10 · Firebase uri-eonje · 보안 규칙 v1.9 · 관리자 화면 admin.html) 채움.
         facts는 factsVer를 올릴 때만 한 번 채워요(앱 고치기에서 바꾼 값은 그 뒤로 덮어쓰지 않음).
   - v2: 앱마다 실제 화면(페이지) 목록 PAGES · 아이콘 그림 ICONS 추가 (각 저장소를 직접 읽어서 만듦),
         묶음 탭에 쓰는 짧은 이름 GROUP_SHORT, 그루터기 사회적협동조합 사이트(grutergi-coop) 추가
   - v1: 처음 만듦 (관제탑 v4)
     · 저장소 이름 → 한글 이름·묶음·기본 아이콘
     · GitHub 밖에 올린 사이트(자동으로 못 찾는 것) 목록
   - 관제탑을 열 때 한 번, 아직 손대지 않은 칸만 채워요.
     (이름이 저장소 이름 그대로이거나 묶음이 '개인'·'기타'일 때만 바꿈)
   - 새 앱은 여기 적지 않아도 돼요. 관제탑이 사이트에서 이름·아이콘을 읽어 와요.
     묶음까지 정해 두고 싶을 때만 한 줄 보태고 CATALOG_VER 숫자를 올리세요.
   ========================================================= */
export const CATALOG_VER = 3;

export const GROUPS = ["학교", "신앙·교회", "리듬 하우스·음악", "생활·가족", "사업·서비스", "기타"];
/* 묶음 탭에 보일 짧은 이름 (탭 크기를 똑같이 맞추려고 5글자 안쪽으로) */
export const GROUP_SHORT = { "리듬 하우스·음악": "음악", "사업·서비스": "사업" };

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
  "uri-eonje":          { name: "우리 언제 만날까", group: "기타", icon: "calendar_month",
                          facts: { version: "v1.10", firebaseProject: "uri-eonje", rulesVer: "v1.9", adminPage: "admin.html", adminNote: "사용량 현황 포함" }, factsVer: 1 },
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
  { name: "그루터기 사회적협동조합(가칭)", url: "https://grutergi-coop.github.io/", group: "학교", icon: "groups",
    hosting: "github", repo: "grutergi-coop.github.io", memo: "다른 GitHub 계정(grutergi-coop)의 사이트. 공고·조합원·관리자 화면이 있어요.", links: [] },
  { name: "우리 언제 만날까 (Cloudflare)", url: "https://uri-eonje.pages.dev/", group: "기타", icon: "calendar_month",
    hosting: "cloudflare", repo: "uri-eonje", memo: "같은 앱(저장소 uri-eonje)을 Cloudflare Pages에도 올린 주소. 해외에서 열 때 쓰는 주소. 연결 코드 data-app=\"uri-eonje\" 넣음(v1.10).", links: [] },
];

/* 앱 안의 화면 — 저장소의 .html 파일을 읽어 만든 목록 [파일, 화면 이름]
   (공유 링크처럼 주소 뒤에 번호가 붙어야 열리는 화면, 시험용 화면은 뺌) */
export const PAGES = {
  "bellkeeper": [["app.html", "관리자"], ["play.html", "재생기"]],
  "cuepad": [["admin.html", "관리자"]],
  "daniel-parents": [["board.html", "학부모 게시판"], ["club-enroll.html", "방과후 동아리 · 조이클래스"], ["club.html", "동아리 개설 신청 · 강사 포털"], ["daniel.html", "다니엘아마츠학교 학부모 서비스"], ["home-daniel.html", "다니엘아마츠학교 학부모"], ["home-jihyebit.html", "그루터기 선교원 학부모"], ["home.html", "학부모 홈"], ["info.html", "보호자 정보 확인"], ["jihyebit.html", "그루터기 선교원 학부모 서비스"], ["login-daniel.html", "로그인 · 다니엘아마츠학교"], ["login-jihyebit.html", "로그인 · 그루터기 선교원"], ["login.html", "로그인"]],
  "dream-brew": [["admin.html", "주문 취합 관리"], ["brochure.html", "안내지"], ["poster.html", "안내 포스터"], ["statement.html", "거래명세서 발급"]],
  "gijil": [["room.html", "빚으신 나 모임방"]],
  "grutergi-coop.github.io": [["coop/notice.html", "공고(안) (검토용)"], ["privacy.html", "개인정보 처리방침"], ["admin/", "관리자"], ["coop/", "협동조합 (검토용)"], ["member/", "조합원"], ["notice/", "공고·공시"]],
  "gyosa-seongyosa": [["about.html", "기능 안내"], ["academic.html", "학사일정"], ["act-expense.html", "활동 경비"], ["admin.html", "관리자"], ["approval.html", "전자결재"], ["archive.html", "PDF 보관본"], ["attend.html", "출석부"], ["board.html", "게시판"], ["build-expense.html", "공사 경비"], ["calendar.html", "구글 캘린더"], ["cert.html", "증명서 발급"], ["checkin.html", "출근부"], ["class-parents.html", "우리 반 학부모"], ["class.html", "반편성"], ["club-admin.html", "동아리"], ["club-status.html", "동아리 현황"], ["consult.html", "학부모 상담"], ["directory.html", "교직원 명부"], ["expense.html", "수행성 경비"], ["family-notice.html", "가정통신문"], ["history.html", "연혁"], ["install-guide.html", "앱으로 설치하기"], ["message.html", "쪽지함"], ["minutes.html", "회의록"], ["nhp.html", "나학평"], ["parent-admin.html", "학부모 관리"], ["parent-expense.html", "수행성 경비 안내 · 다니엘아마츠학교"], ["payreq.html", "경비 지급 요청서"], ["schedule-assign.html", "시간표 배치"], ["site-admin.html", "홈페이지 관리"], ["students.html", "학생관리"], ["timetable-final.html", "완성 시간표"], ["timetable.html", "시간표"], ["work.html", "근무시간"]],
  "metronome": [["privacy.html", "개인정보처리방침"]],
  "public-web": [["about-daniel.html", "소개 · 다니엘아마츠학교"], ["about-jihyebit.html", "소개 · 그루터기 선교원"], ["admission-daniel.html", "입학 안내 · 다니엘아마츠학교"], ["admission-jihyebit.html", "입학 안내 · 그루터기 선교원"], ["jihyebit.html", "홈 · 그루터기 선교원"], ["news-daniel.html", "소식 · 다니엘아마츠학교"], ["news-jihyebit.html", "소식 · 그루터기 선교원"], ["visit-daniel.html", "오시는 길 · 다니엘아마츠학교"], ["visit-jihyebit.html", "오시는 길 · 그루터기 선교원"]],
  "rhythm-house": [["board.html", "연습실 현황판"], ["display.html", "전체 현황판 (와이드)"]],
  "suhak-sireoyeo": [["admin.html", "관리자"], ["coverage.html", "정류장 채움 지도"]],
  "taxi-app": [["intro.html", "택시 기사님의 하루 목표와 월급"], ["privacy.html", "개인정보 처리방침"], ["taxi-stats.html", "택시 매출 관리"], ["terms.html", "이용약관"]],
  "uri-eonje": [["admin.html", "관리자 (사용량 현황)"]],
};

/* 앱 아이콘 그림 — 사이트 주소 기준 경로. 꽉 찬 정사각형 그림(apple-touch-icon·maskable)을 골라
   모든 앱 아이콘이 같은 크기로 보이게 함. 여기 없는 앱은 '아이콘 없음'으로 보임 */
export const ICONS = {
  "amsong": "icons/icon-maskable-512.png",
  "badasseugi-helper": "icons/apple-touch-icon.png",
  "bellkeeper": "icons/icon-maskable-512.png",
  "bulmung-note": "icons/apple-touch-icon.png",
  "chronos-planner": "icon-512.png",
  "cuepad": "apple-touch-icon.png",
  "daniel-amatz": "icons/icon-192x192.png",
  "emergency-stock": "img/apple-touch-icon.png",
  "gijil": "icons/apple-touch-icon.png",
  "grutergi-coop.github.io": "assets/apple-touch-icon.png",
  "gyosa-seongyosa": "icon-192.png",
  "jeja-life": "apple-touch-icon.png",
  "joycorner-note": "apple-touch-icon.png",
  "metronome": "icons/icon-maskable-512.png",
  "mokyang-note": "icons/apple-touch-icon.png",
  "rhythm-house": "icon-192.png",
  "rhythm-house-score": "icon-192.png",
  "segyeopjul": "icons/icon-192.png",
  "suhak-sireoyeo": "icons/apple-touch-icon.png",
  "taxi-app": "apple-touch-icon.png",
  "uri-eonje": "img/icon-maskable.png",
};
