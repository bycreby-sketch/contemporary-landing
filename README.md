# BRAND — Contemporary Womenswear

30대 여성을 위한 컨템퍼러리 의류 브랜드의 랜딩페이지입니다.
"조용한 자신감, 매일의 우아함"을 콘셉트로, 사진이 주인공이 되는 웜 베이지 톤의 미니멀한 디자인으로 만들었습니다.

- 배포 주소: https://contemporary-landing.vercel.app (정적 페이지. AI 챗봇은 로컬 실행에서만 동작)
- 기술: HTML · CSS · JavaScript (프레임워크·빌드 없음) + 의존성 없는 Node 서버

## 페이지 구성

| 섹션 | 내용 |
|---|---|
| Hero | 메인 화보와 브랜드 카피 |
| Collection | Outerwear · Knit & Blouse · Pants & Skirt 카드 |
| Philosophy | 브랜드 철학과 세 가지 가치 (다크 섹션) |
| Signature Product | Layered Henley Tee. 이미지 갤러리, 컬러 선택, 수량, 장바구니 |
| Lookbook | Autumn / Winter 룩 3컷 |
| Newsletter | 이메일 구독 (첫 구매 10% 혜택) |
| AI Concierge | 우측 하단 챗봇. 배송·교환·사이즈·세탁 상담 |

## 로컬에서 실행하기

Node.js 20.12 이상이 필요합니다. 설치할 npm 패키지는 없습니다.

```bash
node server.js
```

브라우저에서 http://localhost:3000 을 엽니다.

## AI 챗봇 설정 (OpenRouter)

챗봇은 [OpenRouter](https://openrouter.ai)의 **DeepSeek V4 Flash** 모델로 답변합니다.

1. `.env.example`을 복사해 `.env` 파일을 만듭니다.
2. `OPENROUTER_API_KEY=` 뒤에 본인의 키를 붙여넣습니다. 따옴표 없이 넣으세요.
   ```
   OPENROUTER_API_KEY=sk-or-v1-...
   OPENROUTER_MODEL=deepseek/deepseek-v4-flash
   PORT=3000
   ```
3. 서버를 다시 시작합니다(`node server.js`).

동작 방식은 다음과 같습니다.

- 브라우저 → `server.js`의 `/api/chat` → OpenRouter 순서로 요청이 갑니다. **API 키는 서버에만 있고 브라우저로 전달되지 않습니다.**
- 키가 없거나 연결에 실패하면 내장된 키워드 답변으로 자동 전환되므로, 챗봇이 멈추지 않습니다.
- `.env`는 `.gitignore`에 들어 있어 GitHub에 올라가지 않습니다.

## 폴더 구조

```
index.html      페이지 마크업
styles.css      디자인 토큰과 레이아웃 (반응형 1024 / 768 / 480px)
script.js       갤러리·아코디언·장바구니·스크롤 애니메이션
chatbot.js/css  AI 챗봇 위젯
server.js       로컬 서버 + OpenRouter 프록시
images/         사진 (파일명 규칙은 images/README.md 참고)
.env.example    환경변수 예시
```

## 참고

가격, 상품 설명, 배송·교환 정책, 사업자 정보, 브랜드명(`BRAND`)은 모두 예시로 넣은 내용입니다.
