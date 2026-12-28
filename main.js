/* Cheffest — interactions: mobile nav, menu filter/search, cart drawer, dialogs, newsletter */
(() => {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scrollBehavior = reduceMotion ? 'auto' : 'smooth';
  const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (n) => `$${n.toFixed(2)}`;

  /* ---------- Elements ---------- */
  const header = $('.site-header');
  const navToggle = $('[data-nav-toggle]');
  const mobileNav = $('#mobileNav');

  /* ---------- Dishes & cart state ---------- */
  const dishCards = $$('.dish-card');
  const dishes = dishCards.map((card) => ({
    id: card.dataset.dishId,
    name: card.dataset.name,
    price: parseFloat(card.dataset.price),
    image: card.dataset.image,
    category: card.dataset.category,
    description: ($('.dish-desc', card)?.textContent || '').trim(),
  }));
  const dishById = new Map(dishes.map((dish) => [dish.id, dish]));

  const CART_KEY = 'cheffest_cart_v1';
  const cart = new Map();
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    if (Array.isArray(saved)) {
      saved.forEach((entry) => {
        const id = entry && entry[0];
        const qty = Math.min(99, Math.floor(Number(entry && entry[1])));
        if (dishById.has(id) && qty > 0) cart.set(id, qty);
      });
    }
  } catch (error) { /* storage blocked — cart simply starts empty */ }

  const cartDialog = $('#cartDialog');
  const cartList = $('#cartList');
  const cartEmpty = $('#cartEmpty');
  const cartFoot = $('#cartFoot');
  const cartSubtotal = $('#cartSubtotal');
  const cartNotice = $('#cartNotice');
  const cartOpenBtn = $('[data-cart-open]');
  const cartCountEls = $$('[data-cart-count]');

  const cartItems = () => Array.from(cart, ([id, qty]) => ({ ...dishById.get(id), qty })).filter((item) => item.id);

  const saveCart = () => {
    try { localStorage.setItem(CART_KEY, JSON.stringify(Array.from(cart))); } catch (error) { /* ignore */ }
  };

  function renderCart({ pop = false, keepNotice = false } = {}) {
    const items = cartItems();
    const count = items.reduce((n, item) => n + item.qty, 0);
    const total = items.reduce((n, item) => n + item.qty * item.price, 0);

    cartCountEls.forEach((el) => {
      el.textContent = String(count);
      el.hidden = count === 0;
      if (pop) {
        el.classList.remove('is-pop');
        void el.offsetWidth;
        el.classList.add('is-pop');
      }
    });
    if (cartOpenBtn) cartOpenBtn.setAttribute('aria-label', count ? `Open cart, ${count} item${count === 1 ? '' : 's'}` : 'Open cart');

    cartEmpty.hidden = items.length > 0;
    cartFoot.hidden = items.length === 0;
    cartList.innerHTML = items.map((item) => `
      <li class="cart-item">
        <img class="cart-thumb" src="${esc(item.image)}" alt="" width="64" height="64" loading="lazy">
        <div>
          <p class="cart-item-name">${esc(item.name)}</p>
          <p class="cart-item-price">${money(item.price)} each</p>
          <div class="qty" role="group" aria-label="Quantity for ${esc(item.name)}">
            <button type="button" data-cart-action="dec" data-id="${esc(item.id)}" aria-label="Decrease quantity of ${esc(item.name)}"><svg class="icon" aria-hidden="true"><use href="#i-minus"/></svg></button>
            <output aria-live="polite">${item.qty}</output>
            <button type="button" data-cart-action="inc" data-id="${esc(item.id)}" aria-label="Increase quantity of ${esc(item.name)}"><svg class="icon" aria-hidden="true"><use href="#i-plus"/></svg></button>
          </div>
        </div>
        <div class="cart-item-side">
          <span class="cart-line-total">${money(item.price * item.qty)}</span>
          <button class="cart-remove" type="button" data-cart-action="remove" data-id="${esc(item.id)}" aria-label="Remove ${esc(item.name)} from cart"><svg class="icon" aria-hidden="true"><use href="#i-trash"/></svg></button>
        </div>
      </li>`).join('');
    cartSubtotal.textContent = money(total);
    if (!keepNotice) cartNotice.hidden = true;
    saveCart();
  }

  function addToCart(id) {
    const dish = dishById.get(id);
    if (!dish) return;
    const next = (cart.get(id) || 0) + 1;
    if (next > 99) { showToast('Maximum quantity reached'); return; }
    cart.set(id, next);
    renderCart({ pop: true });
    showToast(`${dish.name} added to cart`);
  }

  function handleCartAction(action, id) {
    if (!id || !cart.has(id)) return;
    const qty = cart.get(id);
    if (action === 'inc') {
      if (qty >= 99) { showToast('Maximum quantity reached'); return; }
      cart.set(id, qty + 1);
    } else if (action === 'dec') {
      if (qty <= 1) cart.delete(id); else cart.set(id, qty - 1);
    } else if (action === 'remove') {
      cart.delete(id);
    } else {
      return;
    }
    renderCart({ pop: action !== 'dec' });
  }

  /* ---------- Toast ---------- */
  const toastEl = $('#toast');
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 2200);
  }

  /* ---------- Dialogs ---------- */
  function openDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    document.body.classList.add('no-scroll');
    if (dialog === cartDialog) cartNotice.hidden = true; // a fresh open never shows an old checkout notice
  }

  function closeDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.close === 'function' && dialog.open) dialog.close();
    else dialog.removeAttribute('open');
    if (!$$('dialog[open]').length) document.body.classList.remove('no-scroll');
  }

  function bindDialog(dialog) {
    if (!dialog) return;
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside = event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;
      if (!inside) closeDialog(dialog);
    });
    dialog.addEventListener('close', () => {
      if (!$$('dialog[open]').length) document.body.classList.remove('no-scroll');
      if (dialog === cartDialog) cartNotice.hidden = true;
    });
  }
  [$$('dialog.modal'), cartDialog].flat().forEach(bindDialog);

  /* ---------- Mobile navigation ---------- */
  function setNav(open) {
    if (!mobileNav || !navToggle) return;
    mobileNav.hidden = !open;
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  /* ---------- Scrolling helpers ---------- */
  function scrollToEl(el, focusEl, block = 'start') {
    if (!el) return;
    el.scrollIntoView({ behavior: scrollBehavior, block });
    if (focusEl) setTimeout(() => focusEl.focus({ preventScroll: true }), reduceMotion ? 0 : 450);
  }

  function focusSubscribe() {
    setNav(false);
    scrollToEl($('#support'), $('#subscribeEmail'), 'center');
  }

  /* ---------- Menu filter & search ---------- */
  let activeFilter = 'all';
  let searchTerm = '';
  const searchInput = $('#menuSearch');
  const searchWrap = $('#menuSearchWrap');
  const menuCount = $('#menuCount');
  const menuEmpty = $('#menuEmpty');
  const menuSection = $('#menu');
  const filterChips = $$('[data-filter]');

  function applyFilters() {
    const term = searchTerm.trim().toLowerCase();
    let visible = 0;
    dishCards.forEach((card) => {
      const dish = dishById.get(card.dataset.dishId);
      const inCategory = activeFilter === 'all' || dish.category === activeFilter;
      const haystack = `${dish.name} ${dish.description} ${dish.category}`.toLowerCase();
      const matches = inCategory && (!term || haystack.includes(term));
      card.hidden = !matches;
      if (matches) visible += 1;
    });
    menuEmpty.hidden = visible !== 0;
    menuCount.textContent = `Showing ${visible} of ${dishes.length} dishes`;
    const isFiltered = activeFilter !== 'all' || term.length > 0;
    $$('[data-reset-filters]').forEach((btn) => { btn.hidden = !isFiltered; });
    filterChips.forEach((chip) => chip.setAttribute('aria-pressed', String(chip.dataset.filter === activeFilter)));
  }

  function resetFilters() {
    activeFilter = 'all';
    searchTerm = '';
    if (searchInput) searchInput.value = '';
    applyFilters();
  }

  function focusSearch() {
    if (!searchInput || !searchWrap) return;
    setNav(false);
    searchWrap.scrollIntoView({ behavior: scrollBehavior, block: 'center' });
    searchWrap.classList.remove('is-pulse');
    void searchWrap.offsetWidth;
    searchWrap.classList.add('is-pulse');
    setTimeout(() => searchInput.focus({ preventScroll: true }), reduceMotion ? 0 : 450);
  }
  if (searchWrap) searchWrap.addEventListener('animationend', () => searchWrap.classList.remove('is-pulse'));
  if (searchInput) {
    searchInput.addEventListener('input', () => { searchTerm = searchInput.value; applyFilters(); });
    searchInput.addEventListener('search', () => { searchTerm = searchInput.value; applyFilters(); });
  }

  /* ---------- Read more ---------- */
  function toggleReadMore(btn) {
    const target = document.getElementById(btn.getAttribute('aria-controls'));
    if (!target) return;
    const expanded = btn.getAttribute('aria-expanded') === 'true';
    target.hidden = expanded;
    btn.setAttribute('aria-expanded', String(!expanded));
    const label = $('[data-read-more-label]', btn);
    if (label) label.textContent = expanded ? 'Read More' : 'Read Less';
  }

  /* ---------- Newsletter ---------- */
  const subscribeForm = $('#subscribeForm');
  const subscribeEmail = $('#subscribeEmail');
  const formMsg = $('#formMsg');
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (subscribeForm && subscribeEmail && formMsg) {
    subscribeForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const value = subscribeEmail.value.trim();
      if (!EMAIL_RE.test(value)) {
        formMsg.textContent = 'Please enter a valid email address.';
        formMsg.className = 'form-msg is-error';
        subscribeEmail.focus();
        return;
      }
      formMsg.textContent = "Thanks! This demo form doesn't send or store emails.";
      formMsg.className = 'form-msg is-success';
      subscribeForm.reset();
    });
    subscribeEmail.addEventListener('input', () => {
      if (formMsg.classList.contains('is-error')) {
        formMsg.textContent = '';
        formMsg.className = 'form-msg';
      }
    });
  }

  /* ---------- Click handling (delegated) ---------- */
  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    if (mobileNav && !mobileNav.hidden && !target.closest('.site-header')) setNav(false);

    if (target.closest('[data-nav-toggle]')) { setNav(mobileNav ? mobileNav.hidden : false); return; }

    if (target.closest('#mobileNav a')) setNav(false);

    if (target.closest('[data-focus-subscribe]')) { focusSubscribe(); return; }

    if (target.closest('[data-search-jump]')) { focusSearch(); return; }

    const addBtn = target.closest('[data-add-to-cart]');
    if (addBtn) {
      const card = addBtn.closest('.dish-card');
      if (card) addToCart(card.dataset.dishId);
      return;
    }

    const chip = target.closest('[data-filter]');
    if (chip) { activeFilter = chip.dataset.filter || 'all'; applyFilters(); return; }

    const filterLink = target.closest('[data-filter-link]');
    if (filterLink) {
      setNav(false);
      activeFilter = filterLink.dataset.filterLink || 'all';
      searchTerm = '';
      if (searchInput) searchInput.value = '';
      applyFilters();
      scrollToEl(menuSection, null);
      return;
    }

    if (target.closest('[data-reset-filters]')) { resetFilters(); return; }

    const readMore = target.closest('[data-read-more]');
    if (readMore) { toggleReadMore(readMore); return; }

    const dialogOpen = target.closest('[data-dialog-open]');
    if (dialogOpen) { openDialog(document.getElementById(dialogOpen.dataset.dialogOpen)); return; }

    const dialogClose = target.closest('[data-dialog-close]');
    if (dialogClose) { closeDialog(dialogClose.closest('dialog')); return; }

    if (target.closest('[data-cart-open]')) { openDialog(cartDialog); return; }
    if (target.closest('[data-cart-close]')) { closeDialog(cartDialog); return; }

    const cartAction = target.closest('[data-cart-action]');
    if (cartAction) { handleCartAction(cartAction.dataset.cartAction, cartAction.dataset.id); return; }

    if (target.closest('[data-cart-clear]')) { cart.clear(); renderCart({ pop: true }); return; }

    if (target.closest('[data-cart-checkout]')) { cartNotice.hidden = false; cartNotice.scrollIntoView({ block: 'nearest' }); return; }

    if (target.closest('[data-browse-menu]')) { closeDialog(cartDialog); scrollToEl(menuSection, null); return; }
  });

  /* ---------- Header state on scroll ---------- */
  const onScroll = () => { if (header) header.classList.toggle('is-scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Escape closes mobile nav ---------- */
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobileNav && !mobileNav.hidden) {
      setNav(false);
      if (navToggle) navToggle.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 900 && mobileNav && !mobileNav.hidden) setNav(false);
  });

  /* ---------- Scroll spy ---------- */
  const navLinks = $$('[data-nav-link]');
  const spySections = ['home', 'about', 'menu', 'franchise', 'contact'].map((id) => document.getElementById(id)).filter(Boolean);
  if ('IntersectionObserver' in window && spySections.length && navLinks.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const hash = `#${entry.target.id}`;
        navLinks.forEach((link) => {
          const active = link.getAttribute('href') === hash;
          link.classList.toggle('is-active', active);
          if (active) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    spySections.forEach((section) => spy.observe(section));
  }

  /* ---------- Reveal on scroll ---------- */
  const revealEls = $$('.reveal');
  if (revealEls.length) {
    if ('IntersectionObserver' in window && !reduceMotion) {
      const io = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
      revealEls.forEach((el) => io.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add('is-in'));
    }
  }

  /* ---------- Init ---------- */
  renderCart();
  applyFilters();
})();
