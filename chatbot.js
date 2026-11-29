/* ==========================================================
   AI 챗봇 위젯
   - 답변 엔진: getReply(text) → Promise<string>
     server.js의 /api/chat(OpenRouter 프록시)을 먼저 쓰고,
     실패하면 키워드 기반 localReply로 대체한다.
   - UI: 위젯 마크업을 JS로 주입하므로 index.html에는
     chatbot.css / chatbot.js 연결만 있으면 된다.
   ========================================================== */
(() => {
  const BOT_NAME = 'BYCREBY Concierge';

  /* ---------- 임시 지식 베이스 (임의로 만든 답변) ---------- */
  const KB = [
    {
      id: 'shipping',
      keywords: ['배송', '택배', '언제 와', '언제와', '도착', '배달', '출고', 'shipping'],
      answer:
        '주문 후 1~2영업일 안에 출고되고, 출고 다음 날 대부분 도착해요.\n' +
        '5만 원 이상 구매 시 무료배송이고, 그 미만은 배송비 3,000원이 붙어요.\n' +
        '제주·도서산간은 1~2일 더 걸릴 수 있어요.',
    },
    {
      id: 'return',
      keywords: ['교환', '반품', '환불', '취소', 'return', '사이즈 교환'],
      answer:
        '상품을 받은 날부터 7일 안에 교환·반품을 신청할 수 있어요.\n' +
        '단순 변심도 첫 교환은 무료예요. 택을 떼지 않고 착용 흔적이 없어야 해요.\n' +
        '환불은 상품이 회수된 뒤 2~3영업일 안에 처리돼요.',
    },
    {
      id: 'size',
      keywords: ['사이즈', '치수', '핏', '키가', '몸무게', '작아', '커요', '클까', '작을까', 'size'],
      answer:
        '대부분의 상품은 S / M 두 가지 사이즈로 나와요.\n' +
        '키와 평소 입는 사이즈를 알려주시면 추천해 드릴게요. 예) "165cm, 평소 55 입어요"',
    },
    {
      id: 'material',
      keywords: ['소재', '원단', '세탁', '빨래', '드라이', '보풀', '울 소재', '면 소재', '혼용률', 'material'],
      answer:
        '울·니트류는 드라이클리닝을 권장해요.\n' +
        '저지와 티셔츠류는 찬물에 뒤집어 단독 손세탁하고, 그늘에 뉘어서 말려 주세요.\n' +
        '정확한 혼용률은 각 상품 페이지의 DETAILS에서 확인할 수 있어요.',
    },
    {
      id: 'henley',
      keywords: ['헨리', 'henley', '티셔츠', '러스트', '네이비', '레이어드'],
      answer:
        'Layered Henley Tee는 안쪽에 다른 톤의 티셔츠를 덧댄 듯한 레이어드 디자인이에요.\n' +
        '컬러는 Rust와 Navy 두 가지, 가격은 ₩89,000이에요.\n' +
        '몸에 붙지 않는 레귤러 핏이라 평소 사이즈 그대로 고르시면 돼요.',
    },
    {
      id: 'stock',
      keywords: ['재입고', '품절', '재고', '입고', '언제 나와'],
      answer:
        '품절 상품은 보통 2~3주 안에 재입고돼요.\n' +
        '상품 페이지에서 "재입고 알림"을 신청하시면 입고되는 날 문자로 알려드려요.',
    },
    {
      id: 'coupon',
      keywords: ['쿠폰', '할인', '적립', '포인트', '세일', '이벤트', '프로모션'],
      answer:
        '뉴스레터를 구독하시면 첫 구매 10% 할인 쿠폰을 바로 보내드려요.\n' +
        '구매 금액의 2%는 적립금으로 쌓이고, 다음 주문부터 쓸 수 있어요.',
    },
    {
      id: 'store',
      keywords: ['매장', '오프라인', '쇼룸', '위치', '주소', '방문', '피팅'],
      answer:
        '서울 성수동에 쇼룸이 있어요. 화~일 12:00~20:00 (월요일 휴무)\n' +
        '방문 전에 예약하시면 원하는 상품을 미리 준비해 둘게요.',
    },
    {
      id: 'payment',
      keywords: ['결제', '카드', '무통장', '페이', '할부', '영수증'],
      answer:
        '신용카드, 카카오페이, 네이버페이, 토스페이, 무통장입금을 지원해요.\n' +
        '5만 원 이상 카드 결제는 2~3개월 무이자 할부가 가능해요.',
    },
    {
      id: 'contact',
      keywords: ['상담', '전화', '연락', '사람', '직원', '문의'],
      answer:
        '상담원 연결은 평일 10:00~17:00 (점심 12:30~13:30)에 가능해요.\n' +
        '고객센터 1588-0000 또는 카카오톡 채널 "@bycreby"로 문의해 주세요.',
    },
    {
      id: 'greeting',
      keywords: ['안녕', '하이', 'hello', '반가'],
      answer: '안녕하세요! 무엇이든 편하게 물어보세요. 배송, 사이즈, 교환처럼 궁금한 걸 적어 주시면 돼요.',
    },
    {
      id: 'thanks',
      keywords: ['고마', '감사', 'thank', '땡큐'],
      answer: '도움이 되었다니 다행이에요. 또 궁금한 게 생기면 언제든 불러 주세요.',
    },
  ];

  const FALLBACK =
    '죄송해요, 아직 그 질문에는 정확히 답하기 어려워요.\n' +
    '배송 · 교환/반품 · 사이즈 · 소재/세탁 · 쿠폰 · 매장 중에서 골라 주시거나, 상담원 연결을 요청해 주세요.';

  const QUICK_REPLIES = [
    { label: '배송 기간', text: '배송은 얼마나 걸려요?' },
    { label: '교환 · 반품', text: '교환이나 반품은 어떻게 해요?' },
    { label: '사이즈 추천', text: '사이즈 추천해 주세요' },
    { label: '세탁 방법', text: '세탁은 어떻게 해야 해요?' },
    { label: '첫 구매 쿠폰', text: '할인 쿠폰 있나요?' },
  ];

  /* ---------- 답변 엔진 ---------- */
  const normalize = (s) => s.toLowerCase().replace(/\s+/g, ' ').trim();

  // "165cm", "키 158" 같은 입력에서 키를 뽑아 사이즈를 추천한다
  function sizeAdvice(text) {
    // cm 단위가 붙었거나 "키" 뒤에 오는 숫자만 키로 본다 (주문번호 등 오인 방지)
    const m = text.match(/키\s*(1[4-8]\d)|(1[4-8]\d)\s*(?:cm|센치|센티)/i);
    if (!m) return null;
    const height = Number(m[1] || m[2]);
    // 키 숫자를 지운 뒤에 평소 사이즈를 찾는다 ("155cm"의 55를 사이즈로 읽지 않도록)
    const rest = text.replace(m[0], ' ');
    const usual = /(^|\D)(66|77)(\D|$)|\bl\b|라지/i.test(rest) ? 'M'
      : /(^|\D)(44|55)(\D|$)|\bs\b|스몰/i.test(rest) ? 'S' : null;
    const pick = usual || (height >= 167 ? 'M' : 'S');
    return (
      `${height}cm${usual ? `, 평소 사이즈를 고려하면` : '라면'} ${pick} 사이즈를 추천드려요.\n` +
      (pick === 'S'
        ? '여유 있게 입고 싶으시면 M도 괜찮아요. 어깨가 살짝 떨어지는 핏이 돼요.'
        : '조금 더 단정한 핏을 원하시면 S도 입으실 수 있어요.')
    );
  }

  function matchIntent(text) {
    const t = normalize(text);
    let best = null;
    let bestScore = 0;
    for (const item of KB) {
      const score = item.keywords.reduce((n, k) => n + (t.includes(k) ? k.length : 0), 0);
      if (score > bestScore) { best = item; bestScore = score; }
    }
    return best;
  }

  // 키워드 기반 답변 (AI 서버를 못 쓸 때의 대체 엔진)
  function localReply(text) {
    const sized = sizeAdvice(text);
    if (sized) return sized;
    const intent = matchIntent(text);
    return intent ? intent.answer : FALLBACK;
  }

  // AI 답변: 로컬 서버(server.js)의 /api/chat → OpenRouter.
  // 파일을 직접 열었거나 키가 없거나 오류가 나면 키워드 답변으로 대체한다.
  const history = [];
  let aiAvailable = location.protocol.startsWith('http');

  async function getReply(text) {
    history.push({ role: 'user', content: text });
    let reply = null;
    if (aiAvailable) {
      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: history.slice(-20) }),
          signal: AbortSignal.timeout(20000),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.reply) reply = data.reply;
        else if (res.status === 404 || data.error === 'NO_API_KEY') aiAvailable = false; // 다시 시도하지 않음
      } catch { /* 네트워크 오류·타임아웃 → 대체 */ }
    }
    if (!reply) reply = localReply(text);
    history.push({ role: 'assistant', content: reply });
    return reply;
  }

  /* ---------- UI ---------- */
  const root = document.createElement('div');
  root.className = 'chatbot';
  root.innerHTML = `
    <button class="chat-launcher" type="button" aria-controls="chatPanel" aria-expanded="false">
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
        <path d="M4 5.5h16v10H9l-4 3.5v-3.5H4z" stroke-linejoin="round"/>
      </svg>
      <span>Ask us</span>
    </button>
    <section class="chat-panel" id="chatPanel" role="dialog" aria-modal="false" aria-labelledby="chatTitle" hidden>
      <header class="chat-header">
        <div>
          <p class="chat-title" id="chatTitle"></p>
          <p class="chat-status"><span class="chat-dot"></span>보통 바로 답변해요</p>
        </div>
        <button class="chat-close" type="button" aria-label="채팅 닫기">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 6l12 12M18 6L6 18"/></svg>
        </button>
      </header>
      <div class="chat-log" role="log" aria-live="polite"></div>
      <div class="chat-quick" aria-label="자주 묻는 질문"></div>
      <form class="chat-form" autocomplete="off">
        <label class="sr-only" for="chatInput">메시지 입력</label>
        <input id="chatInput" class="chat-input" type="text" placeholder="궁금한 점을 입력하세요" maxlength="300">
        <button class="chat-send" type="submit" aria-label="보내기" disabled>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 12h13M13 6l6 6-6 6"/></svg>
        </button>
      </form>
    </section>
  `;
  document.body.appendChild(root);

  const launcher = root.querySelector('.chat-launcher');
  const panel = root.querySelector('.chat-panel');
  const closeBtn = root.querySelector('.chat-close');
  const log = root.querySelector('.chat-log');
  const quick = root.querySelector('.chat-quick');
  const form = root.querySelector('.chat-form');
  const input = root.querySelector('.chat-input');
  const sendBtn = root.querySelector('.chat-send');
  root.querySelector('.chat-title').textContent = BOT_NAME;

  let greeted = false;
  let busy = false;

  function addMessage(text, who) {
    const row = document.createElement('div');
    row.className = `chat-msg chat-msg--${who}`;
    const bubble = document.createElement('p');
    bubble.className = 'chat-bubble';
    bubble.textContent = text; // 사용자 입력은 항상 textContent로 (XSS 방지)
    row.appendChild(bubble);
    log.appendChild(row);
    log.scrollTop = log.scrollHeight;
    return row;
  }

  function showTyping() {
    const row = document.createElement('div');
    row.className = 'chat-msg chat-msg--bot chat-typing';
    row.setAttribute('aria-label', '답변 작성 중');
    row.innerHTML = '<p class="chat-bubble"><span></span><span></span><span></span></p>';
    log.appendChild(row);
    log.scrollTop = log.scrollHeight;
    return row;
  }

  async function ask(text) {
    const q = text.trim();
    if (!q || busy) return;
    busy = true;
    addMessage(q, 'user');
    input.value = '';
    sendBtn.disabled = true;
    const typing = showTyping();
    try {
      const reply = await getReply(q);
      typing.remove();
      addMessage(reply, 'bot');
    } catch (err) {
      typing.remove();
      addMessage('잠시 연결이 원활하지 않아요. 조금 뒤에 다시 시도해 주세요.', 'bot');
    } finally {
      busy = false;
      input.focus();
    }
  }

  QUICK_REPLIES.forEach(({ label, text }) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chat-chip';
    chip.textContent = label;
    chip.addEventListener('click', () => ask(text));
    quick.appendChild(chip);
  });

  function open() {
    panel.hidden = false;
    requestAnimationFrame(() => root.classList.add('is-open'));
    launcher.setAttribute('aria-expanded', 'true');
    if (!greeted) {
      greeted = true;
      addMessage(`안녕하세요, ${BOT_NAME}예요.\n배송, 사이즈, 교환 등 궁금한 점을 물어보세요.`, 'bot');
    }
    setTimeout(() => input.focus(), 150);
  }

  function close() {
    root.classList.remove('is-open');
    launcher.setAttribute('aria-expanded', 'false');
    setTimeout(() => { if (!root.classList.contains('is-open')) panel.hidden = true; }, 250);
    launcher.focus();
  }

  launcher.addEventListener('click', () => (root.classList.contains('is-open') ? close() : open()));
  closeBtn.addEventListener('click', close);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && root.classList.contains('is-open')) close();
  });
  input.addEventListener('input', () => { sendBtn.disabled = !input.value.trim(); });
  form.addEventListener('submit', (e) => { e.preventDefault(); ask(input.value); });

  // 테스트·외부 연동용으로 엔진만 노출
  window.BrandChatbot = { getReply, open, close };
})();
