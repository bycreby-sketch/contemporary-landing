# 사진 넣는 방법

아래 파일명 그대로 이 폴더(`images/`)에 넣으면 페이지에 자동으로 표시됩니다.
파일이 없는 자리는 베이지 톤 빈 칸과 파일명이 대신 보입니다.

| 파일명 | 표시 위치 | 권장 비율 / 크기 |
|---|---|---|
| `hero.jpg` | 맨 위 메인 화보 | 가로형 16:9 이상, 2400px 폭 |
| `collection-1.jpg` | 컬렉션 — Outerwear (왼쪽 작은 카드) | 세로 4:5 |
| `collection-2.jpg` | 컬렉션 — Knit & Blouse (가운데 큰 카드) | 정사각형 1:1 |
| `collection-3.jpg` | 컬렉션 — Pants & Skirt (오른쪽 카드) | 세로 4:5 |
| `product-1.jpg` ~ `product-4.jpg` | 시그니처 상품 대표컷 + 썸네일 4장 | 세로 4:5, 1600px 높이 |
| `look-1.jpg` ~ `look-6.jpg` | 룩북 그리드 | 정사각형 1:1 |

- 확장자는 `.jpg`여야 합니다. `.png`/`.webp`를 쓰려면 `index.html`(와 상품 이미지는 `script.js`)의 경로도 같이 바꿔 주세요.
- 사진은 가운데를 기준으로 자동으로 잘립니다(`object-fit: cover`).
