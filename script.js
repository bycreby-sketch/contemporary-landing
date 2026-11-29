document.documentElement.classList.add('js');

(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  /* 헤더: 스크롤 시 반투명 블러 */
  const header = $('.site-header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* 모바일 메뉴 */
  const nav = $('#nav');
  const menuToggle = $('#menuToggle');
  const setMenu = (open) => {
    nav.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  };
  menuToggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  $$('a', nav).forEach((a) => a.addEventListener('click', () => setMenu(false)));

  /* 상품 썸네일 → 메인 이미지 전환 */
  const mainImage = $('#mainImage');
  const thumbs = $$('.thumb');
  thumbs.forEach((thumb) => {
    thumb.addEventListener('click', () => {
      if (thumb.classList.contains('is-active')) return;
      thumbs.forEach((t) => t.classList.toggle('is-active', t === thumb));
      const n = Number(thumb.dataset.index) + 1;
      const src = `images/product-${n}.jpg`;
      mainImage.dataset.label = `product-${n}.jpg — 상품 이미지 ${n}`;
      mainImage.classList.add('is-switching');
      setTimeout(() => {
        // 이전 이미지가 로드 실패로 제거됐을 수 있으므로 매번 새로 만든다
        $('img', mainImage)?.remove();
        const img = new Image();
        img.alt = `상품 이미지 ${n}`;
        img.onerror = () => img.remove();
        img.src = src;
        mainImage.appendChild(img);
        requestAnimationFrame(() => mainImage.classList.remove('is-switching'));
      }, 200);
    });
  });

  /* 색상 칩 */
  const swatchName = $('#swatchName');
  const swatches = $$('.swatch');
  swatches.forEach((sw) => {
    sw.addEventListener('click', () => {
      swatches.forEach((s) => {
        const on = s === sw;
        s.classList.toggle('is-active', on);
        s.setAttribute('aria-checked', String(on));
      });
      swatchName.textContent = sw.dataset.name;
      // 색상에 맞는 사진으로 전환
      if (sw.dataset.thumb) thumbs[Number(sw.dataset.thumb)]?.click();
    });
  });

  /* 위시리스트 */
  const wishBtn = $('#wishBtn');
  wishBtn.addEventListener('click', () => {
    const on = wishBtn.getAttribute('aria-pressed') !== 'true';
    wishBtn.setAttribute('aria-pressed', String(on));
    toast(on ? '위시리스트에 담았어요' : '위시리스트에서 뺐어요');
  });

  /* 아코디언 */
  $$('.acc-head').forEach((head) => {
    head.addEventListener('click', () => {
      const item = head.closest('.acc-item');
      const open = !item.classList.contains('is-open');
      item.classList.toggle('is-open', open);
      head.setAttribute('aria-expanded', String(open));
    });
  });

  /* 수량 + 장바구니 */
  const qtyValue = $('#qtyValue');
  const qtyMinus = $('#qtyMinus');
  const qtyPlus = $('#qtyPlus');
  const cartCount = $('#cartCount');
  const MAX_QTY = 10;
  let qty = 1;
  let cart = 0;
  const renderQty = () => {
    qtyValue.textContent = qty;
    qtyMinus.disabled = qty <= 1;
    qtyPlus.disabled = qty >= MAX_QTY;
  };
  qtyMinus.addEventListener('click', () => { qty = Math.max(1, qty - 1); renderQty(); });
  qtyPlus.addEventListener('click', () => { qty = Math.min(MAX_QTY, qty + 1); renderQty(); });
  renderQty();

  $('#addToCart').addEventListener('click', () => {
    cart += qty;
    cartCount.textContent = cart;
    cartCount.classList.add('has-items');
    toast(`Layered Henley Tee (${swatchName.textContent}) ${qty}개를 장바구니에 담았어요`);
  });

  /* 뉴스레터 */
  const form = $('#subscribeForm');
  const email = $('#email');
  const formMsg = $('#formMsg');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    email.classList.toggle('is-invalid', !ok);
    formMsg.classList.toggle('is-error', !ok);
    if (!ok) {
      formMsg.textContent = '올바른 이메일 주소를 입력해 주세요.';
      email.focus();
      return;
    }
    formMsg.textContent = '구독해 주셔서 감사해요. 10% 쿠폰을 메일로 보내드렸어요.';
    form.reset();
  });

  /* 토스트 */
  const toastEl = $('#toast');
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2400);
  }

  /* 스크롤 페이드인 */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }
})();
