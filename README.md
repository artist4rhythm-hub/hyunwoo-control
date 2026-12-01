# 현우의 관제탑 (v4)

내가 만든 앱들을 한곳에서 살피는 관제탑이에요.

- 주소: https://artist4rhythm-hub.github.io/hyunwoo-control/
- Firebase 프로젝트: hyunwoo-control (Firestore: 서울 asia-northeast3)
- 로그인: Google, artist4rhythm@gmail.com 계정만

## 화면
| 화면 | 하는 일 |
|---|---|
| 홈 | 고를 수 있는 위젯으로 오늘 상황 한눈에 |
| 앱 목록 | 앱 추가·고치기, 사이트·저장소·Firebase 바로 가기, 접속 확인 |
| 주간 점검 | 앱마다 열림·로그인·휴대폰 화면·다크 모드·오류 없음 확인 |
| 주소록 | 사이트 주소(외부 사이트 포함), 앱마다 연결한 외부 링크 |
| 관리자 | 새 앱 연결, 휴지통, 오류 알림판, GitHub 불러오기, 자동 백업 |

## 파일
- `index.html` 화면 틀 · `style.css` 공통 디자인 규격 · `app.js` 동작
- `firebase-config.js` Firebase 연결 값 · `firestore.rules` 보안 규칙(콘솔에 붙여 넣는 원본)
- `catalog.js` 앱 이름표(한글 이름·묶음, GitHub 밖 사이트 목록)
- `connect.js` 다른 앱에 넣는 연결 코드 · `tools/check.mjs` + `.github/workflows/weekly-check.yml` 매주 월요일 자동 점검 · `checks/` 자동 점검 결과
- `sw.js` 홈 화면 설치용 · 고칠 때마다 `CACHE` 숫자를 올려 주세요
