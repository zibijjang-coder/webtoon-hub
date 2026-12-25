# 사이다 회귀 웹툰관 — webtoon-hub

회귀·각성·사이다 웹툰 시리즈를 한곳에 모아 보여주는 정적 허브 페이지입니다.
GitHub Pages: **https://zibijjang-coder.github.io/webtoon-hub/**

## 수록 작품 (2026-12-26 기준, 총 5개 시리즈)

| # | 작품 | 장르 | 상태 | 링크 |
|---|------|------|------|------|
| ① | 《조선 아씨, 판을 뒤집다》 | 사극 회귀·사이다 | 연재 중 (총 50화·11화 공개 50컷) | https://zibijjang-coder.github.io/joseon-webtoon/ |
| ② | 「인생 2회차: 루저의 역습」 | 타임슬립 회귀·사이다 | 완결 (50화 + 5화 합본 10편) | https://danawooya-byte.github.io/life2-webtoon/ · https://danawooya-byte.github.io/life2-webtoon/shorts/ |
| ③ | 「상장폐지 날, 2009년으로 회귀했다」 | 투자·금융 회귀 | 완결 (50화 + 5화 합본 10편) | https://danawooya-byte.github.io/delisting-2009-webtoon/ · https://danawooya-byte.github.io/delisting-2009-webtoon/shorts/ |
| ④ | 「폐업날, 미슐랭 3스타의 혀가 깨어났다」 | 요리 각성·사이다 | 공개 준비 중 (1~18화 + 합본 3종, 제작 재개 대기) | 웹 링크 없음 |
| ⑤ | 「요리·셰프 웹툰 쇼츠」 | 옴니버스 주방·셰프 단편 | 공개 전환 대기 (총 30편, EP.01~17 비공개 업로드 완료·18~30 대기) | 유튜브 채널 https://www.youtube.com/@delisting2009webtoon |

- 유튜브 통합 채널: https://www.youtube.com/@delisting2009webtoon
- 상태 필터 탭: `전체`(5) / `완결`(2) / `연재 중`(1) / `공개 준비 중`(2) — 주소 끝에 `#filter=completed` 처럼 해시로 바로 열 수 있습니다.

## 구성

```
index.html            페이지 본문 (카드 5장, 필터 탭, 푸터)
styles.css            다크 네이비/골드 테마, 모바일 1열 → 760px 이상 2열
app.js                상태 필터 동작 (전체/완결/연재 중/공개 준비 중)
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
⑤는 공개 전환되면 배지 문구만 `연재 중` 등으로 바꾸면 됩니다.

© 2026 지비
