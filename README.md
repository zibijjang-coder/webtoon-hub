# 사이다 회귀 웹툰관 — webtoon-hub

회귀·각성·사이다 웹툰 시리즈를 한곳에 모아 보여주는 정적 허브 페이지입니다.
GitHub Pages: **https://zibijjang-coder.github.io/webtoon-hub/**

## 수록 작품 (2026-12-27 기준, 총 5개 시리즈)

| # | 작품 | 장르 | 상태 | 링크 |
|---|------|------|------|------|
| ① | 《조선 아씨, 판을 뒤집다》 | 사극 회귀·사이다 | 연재 중 (총 50화·11화 공개 50컷) | https://zibijjang-coder.github.io/joseon-webtoon/ |
| ② | 「인생 2회차: 루저의 역습」 | 타임슬립 회귀·사이다 | 완결 (50화 + 5화 합본 10편) · 허브 내 연속 재생 지원 | https://danawooya-byte.github.io/life2-webtoon/ · https://danawooya-byte.github.io/life2-webtoon/shorts/ |
| ③ | 「상장폐지 날, 2009년으로 회귀했다」 | 투자·금융 회귀 | 완결 (50화 + 5화 합본 10편) · 허브 내 연속 재생 지원 | https://danawooya-byte.github.io/delisting-2009-webtoon/ · https://danawooya-byte.github.io/delisting-2009-webtoon/shorts/ |
| ④ | 「폐업날, 미슐랭 3스타의 혀가 깨어났다」 | 요리 각성·사이다 | 공개 준비 중 (1~28화 + 합본 5종, 29화 준비 완료) | 웹 링크 없음 |
| ⑤ | 「요리·셰프 웹툰 쇼츠」 | 옴니버스 주방·셰프 단편 | 매일 19:00 연재 중 (EP.01~26 예약 완료 · EP.27~30 예정) | 재생목록 https://www.youtube.com/playlist?list=PLRN6koIaxjEE |

- 유튜브 통합 채널(청람 웹툰): https://www.youtube.com/@delisting2009webtoon
- 상태 필터 탭: `전체`(5) / `완결`(2) / `연재 중`(2) / `공개 준비 중`(1) — 주소 끝에 `#filter=completed` 처럼 해시로 바로 열 수 있습니다.

## 쇼츠 연속 재생 플레이어 (2026-12-27 추가)

② 「인생 2회차」와 ③ 「상장폐지 날」 카드의 **▶ 쇼츠 연속 보기** 버튼을 누르면 허브 안에서 전체화면 세로 플레이어가 열립니다.

- 직접 MP4 URL 규칙(실측): `https://danawooya-byte.github.io/delisting-2009-webtoon/shorts/ep01.mp4` ~ `ep50.mp4`, `https://danawooya-byte.github.io/life2-webtoon/shorts/ep01.mp4` ~ `ep50.mp4` (100개 모두 HTTP 200 · `video/mp4` · `Access-Control-Allow-Origin: *`)
- 자동 다음 화(기본 ON, 상단 `자동넘김 ON/OFF`), 끝나면 1.2초 카운트다운 후 다음 화
- 이전/다음 큰 버튼 + 위/아래 스와이프 + 키보드 `ArrowUp`/`ArrowDown`/`Space`
- 다음 화 프리로드(숨은 `<video preload="metadata">`, 재생 70% 이후에는 `auto`로 승격)
- 회차 목록 드로어(1~50 숫자 그리드, 본 회차 표시, 원하는 화로 바로 점프)
- `localStorage`에 시청 진도 저장 → 카드에 `이어보기 (N화)` / `완독 · 다시 보기` 표시
- 재생 실패 시 자동 건너뛰지 않고 안내 문구 + `다시 시도` / `다음 화` 버튼
- 합본(5화 묶음) 전환: `shorts-data.js`의 `compilations` 배열에 `{ t, d, src, from, to }`(직접 MP4)를 넣으면 드로어에 `1화씩 / 합본` 탭이 자동으로 나타납니다. 2026-12-27 현재 두 시리즈 모두 공개된 합본 MP4가 없어 비어 있습니다.

## 구성

```
index.html            페이지 본문 (상단 바로가기, 카드 5장, 필터 탭, 푸터)
styles.css            다크 네이비/골드 테마, 모바일 1열 → 760px 이상 2열, 플레이어 스타일
app.js                상태 필터 동작 (전체/완결/연재 중/공개 준비 중)
shorts-data.js        쇼츠 회차 데이터 (시리즈별 50화 제목·길이, 합본 목록)
player.js             쇼츠 연속 재생 플레이어 (모달·자동넘김·스와이프·드로어·진도 저장)
assets/covers/*.jpg   카드 썸네일 600×800 (3:4)
assets/og-image.jpg   SNS 공유 이미지 1200×630
assets/favicon.svg    파비콘
.nojekyll             GitHub Pages Jekyll 처리 건너뛰기
```

## 썸네일 출처

- ① `joseon-webtoon/img/cover.jpg` (실제 사이트 대표 표지)
- ② `life2-webtoon/cover.jpg` (실제 사이트 대표 표지)
- ③ `delisting-2009-webtoon/cover.jpg` (실제 사이트 대표 표지)
- ④ `images` CLI로 생성한 고유 표지 (미슐랭 3스타 요리 각성)
- ⑤ `images` CLI로 생성한 고유 표지 (주방·셰프 옴니버스)

## 웹 링크가 생기면

④의 웹 주소가 공개되면 `index.html`의 해당 카드에서
`<span class="btn btn-disabled">…</span>` 부분을 `<a class="btn btn-gold" href="…" target="_blank" rel="noopener">…</a>`로 바꾸고
`data-status="upcoming"` → `"ongoing"`(또는 `"completed"`), 배지/숫자(탭·상단 통계)를 함께 고치면 됩니다.
④·⑤에 직접 MP4가 공개되면 `shorts-data.js`에 시리즈 항목을 추가하고 카드에 `data-shorts-open` 버튼을 붙이면 같은 플레이어가 그대로 동작합니다.

© 2026 지비
