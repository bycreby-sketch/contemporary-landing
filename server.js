/* ==========================================================
   로컬 서버 (의존성 없음, Node 20.12+)
   - 정적 파일 서빙
   - POST /api/chat → OpenRouter 프록시 (API 키는 서버에만 있음)
   실행: node server.js  →  http://localhost:3000
   ========================================================== */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = __dirname;
try { process.loadEnvFile(path.join(ROOT, '.env')); } catch { /* .env 없음 → 키워드 답변 모드 */ }

const PORT = Number(process.env.PORT) || 3000;
const MODEL = process.env.OPENROUTER_MODEL || 'deepseek/deepseek-v4-flash';
const apiKey = () => (process.env.OPENROUTER_API_KEY || '').trim();

const SYSTEM_PROMPT = `당신은 "BYCREBY Concierge"입니다. 30대 여성을 위한 컨템퍼러리 의류 브랜드 BYCREBY의 온라인 상담원이에요.
- 한국어 존댓말로, 친근하고 차분하게 2~4문장으로 짧게 답하세요. 마크다운 기호(**, #, -)는 쓰지 마세요.
- 아래 브랜드 정보에 있는 내용만 사실로 말하세요. 모르는 내용(재고 수량, 주문 조회, 정보에 없는 상품 등)은 지어내지 말고 고객센터를 안내하세요.
- 스타일링 조언(어떤 옷과 어울리는지 등)은 브랜드 톤(조용한 자신감, 오래 입는 옷)에 맞게 자유롭게 해도 됩니다.
- 브랜드·쇼핑과 관계없는 요청은 정중하게 거절하고 쇼핑 관련 질문으로 안내하세요.

[브랜드 정보]
배송: 주문 후 1~2영업일 안에 출고, 출고 다음 날 대부분 도착. 5만 원 이상 무료배송, 미만은 3,000원. 제주·도서산간은 1~2일 추가.
교환·반품: 수령 후 7일 이내 신청. 단순 변심도 첫 교환 무료. 택 미제거·착용 흔적 없어야 함. 환불은 회수 후 2~3영업일.
사이즈: 대부분 S / M 두 가지. 키 167cm 이상 또는 평소 66·77이면 M, 그 외(44·55)는 S 추천. 여유 있는 핏을 원하면 한 치수 위.
세탁: 울·니트류는 드라이클리닝 권장. 저지·티셔츠류는 찬물에 뒤집어 단독 손세탁, 그늘에 뉘어 건조. 정확한 혼용률은 상품 페이지 DETAILS 참고.
시그니처 상품: Layered Henley Tee, ₩89,000, 컬러 Rust·Navy. 안쪽에 톤이 다른 티셔츠를 덧댄 듯한 레이어드 헨리넥, 3버튼 플라켓, 앞판 세로 절개, 레이온 혼방 골지 저지, 레귤러 핏(평소 사이즈 그대로), 모델 175cm S 착용, Made in Korea. 데님·슬랙스·재킷 안에 모두 잘 어울림.
컬렉션: Outerwear(구조적인 어깨, 부드러운 울 코트·재킷), Knit & Blouse, Pants & Skirt(체형을 고려한 패턴).
재입고: 품절 상품은 보통 2~3주 안에 재입고. 상품 페이지에서 "재입고 알림" 신청 시 문자 안내.
혜택: 뉴스레터 구독 시 첫 구매 10% 할인 쿠폰. 구매 금액의 2% 적립.
쇼룸: 서울 성수동, 화~일 12:00~20:00 (월요일 휴무). 방문 전 예약하면 상품을 미리 준비.
결제: 신용카드, 카카오페이, 네이버페이, 토스페이, 무통장입금. 5만 원 이상 카드 결제 2~3개월 무이자.
고객센터: 평일 10:00~17:00 (점심 12:30~13:30), 1588-0000, 카카오톡 채널 "@bycreby".`;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
};
// 브라우저에 절대 내보내지 않을 파일
const BLOCKED = new Set(['server.js', 'claude.md', 'package.json']);

function sendJson(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(obj));
}

function serveStatic(req, res) {
  let rel;
  try { rel = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { rel = '/'; }
  if (rel === '/') rel = '/index.html';
  const file = path.normalize(path.join(ROOT, rel));
  const name = path.basename(file);
  const ext = path.extname(file).toLowerCase();
  // 경로 탈출, 숨김 파일(.env 등), 서버 파일, 허용하지 않은 확장자 차단
  // (NUL·역슬래시 거부, Windows는 대소문자 구분이 없으므로 소문자로 비교)
  if (/[\0\\]/.test(rel) || !file.startsWith(ROOT + path.sep)
      || path.relative(ROOT, file).split(path.sep).some((p) => p.startsWith('.'))
      || BLOCKED.has(name.toLowerCase()) || !MIME[ext]) {
    res.writeHead(404); return res.end('Not found');
  }
  try {
    fs.readFile(file, (err, data) => {
      if (err) { res.writeHead(404); return res.end('Not found'); }
      res.writeHead(200, { 'Content-Type': MIME[ext] });
      res.end(data);
    });
  } catch {
    res.writeHead(404); res.end('Not found');
  }
}

function readBody(req, limit = 32 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) { reject(new Error('TOO_LARGE')); req.destroy(); } else chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

async function handleChat(req, res) {
  if (!apiKey()) return sendJson(res, 503, { error: 'NO_API_KEY' });

  let messages;
  try {
    const body = JSON.parse(await readBody(req));
    messages = (Array.isArray(body.messages) ? body.messages : [])
      .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
      .slice(-20) // 최근 10턴
      .map((m) => ({ role: m.role, content: m.content.slice(0, m.role === 'user' ? 300 : 1200) }));
  } catch {
    return sendJson(res, 400, { error: 'BAD_REQUEST' });
  }
  if (!messages.length || messages[messages.length - 1].role !== 'user') {
    return sendJson(res, 400, { error: 'BAD_REQUEST' });
  }

  try {
    const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey()}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': `http://localhost:${PORT}`,
        'X-Title': 'BYCREBY Concierge',
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
        max_tokens: 400,
        temperature: 0.6,
      }),
      signal: AbortSignal.timeout(25000),
    });
    const data = await r.json().catch(() => ({}));
    const reply = data?.choices?.[0]?.message?.content?.trim();
    if (!r.ok || !reply) {
      console.error('[openrouter]', r.status, data?.error?.message || 'empty reply');
      return sendJson(res, 502, { error: 'UPSTREAM' });
    }
    sendJson(res, 200, { reply });
  } catch (err) {
    console.error('[openrouter]', err.message);
    sendJson(res, 502, { error: 'UPSTREAM' });
  }
}

// 예상 못 한 오류로 서버가 꺼지지 않게 하는 안전망
process.on('uncaughtException', (err) => console.error('[server]', err.message));

http.createServer((req, res) => {
  if (req.url.startsWith('/api/chat')) {
    if (req.method !== 'POST') return sendJson(res, 405, { error: 'METHOD' });
    return handleChat(req, res);
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
  serveStatic(req, res);
}).listen(PORT, () => {
  console.log(`▶ http://localhost:${PORT}`);
  console.log(apiKey()
    ? `  AI 챗봇: ${MODEL}`
    : '  AI 챗봇: 꺼짐 (.env의 OPENROUTER_API_KEY가 비어 있음 → 키워드 답변으로 동작)');
});
