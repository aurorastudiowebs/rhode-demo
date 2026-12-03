/* Rhode — unofficial redesign concept · AURORA STUDIO
   Vanilla JS single-page store: hash router, catalog, filters, search,
   wishlist and bag persisted in localStorage, instant EN / RO switching. */
(function () {
  'use strict';

  const { products, categories, concerns } = window.CATALOG;
  const byId = Object.fromEntries(products.map(p => [p.id, p]));
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const app = $('#app');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const PHOTOS = {
    hero: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04',
    band: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108',
    edit: 'https://images.unsplash.com/photo-1519699047748-de8e457a634e'
  };
  const img = (url, w) => `${url}?auto=format&fit=crop&w=${w}&q=72`;
  const srcset = (url, widths) => widths.map(w => `${img(url, w)} ${w}w`).join(', ');

  const FREE_SHIP = 60; // USD base
  const SHIP_FEE = 6;   // USD base

  /* ---------------- persistent state ---------------- */
  const store = {
    read(key, fallback) { try { const v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (e) { return fallback; } },
    write(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* private mode */ } }
  };
  let cart = store.read('rc_cart', []).filter(l => byId[l.id]);
  let wish = store.read('rc_wish', []).filter(id => byId[id]);

  /* ---------------- i18n ---------------- */
  const { dict, plural, langs } = window.I18N;
  let lang = store.read('rc_lang', null);
  if (!langs.includes(lang)) lang = /^ro\b/i.test(navigator.language || '') ? 'ro' : 'en';

  // Fixed illustrative rates (1 USD = …). MDL is the default storefront currency.
  const CURRENCIES = { MDL: { rate: 17.8 }, EUR: { rate: 0.92 }, USD: { rate: 1 } };
  let currency = store.read('rc_cur', 'MDL');
  if (!CURRENCIES[currency]) currency = 'MDL';

  function t(key, vars) {
    let v = dict[lang][key];
    if (v === undefined) v = dict.en[key];
    if (v === undefined) return key;
    if (v && typeof v === 'object' && !Array.isArray(v) && vars && 'n' in vars) {
      const cat = plural(lang, vars.n);
      v = v[cat] || v.other;
    }
    if (typeof v === 'string' && vars) v = v.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
    return v;
  }
  // Localised field: plain strings pass through, {en, ro} objects resolve to the active language
  const L = v => (v && typeof v === 'object' && !Array.isArray(v) ? (v[lang] !== undefined ? v[lang] : v.en) : v);

  /* ---------------- helpers ---------------- */
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* Currency: catalog prices are stored in USD and converted with fixed,
     illustrative rates. Unit prices are rounded to whole units (like a real
     price list) and every total is built from those rounded unit prices, so
     line items always add up exactly to the subtotal. */
  function conv(usd) { return Math.round(usd * CURRENCIES[currency].rate); }
  function fmt(amount) {
    const locale = lang === 'ro' ? 'ro-RO' : 'en-US';
    if (currency === 'MDL') {
      // "1 068 lei" in Romanian, "1,068 MDL" in English
      const num = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(amount);
      return `${num} ${lang === 'ro' ? 'lei' : 'MDL'}`;
    }
    // "€29" / "29 €"; dollars stay "$32" in English and "32 USD" in Romanian
    return new Intl.NumberFormat(locale, {
      style: 'currency', currency, currencyDisplay: currency === 'EUR' ? 'narrowSymbol' : 'symbol',
      minimumFractionDigits: 0, maximumFractionDigits: 0
    }).format(amount);
  }
  const money = usd => fmt(conv(usd));            // a single catalog price
  const lineAmount = (p, qty) => conv(p.price) * qty; // in display currency
  const shadeOf = (p, sid) => p.shades ? (p.shades.find(s => s.id === sid) || p.shades[0]) : null;
  const shadeName = s => (s ? L(s.name) : '');
  // Romanian uses a decimal comma: "5,3 g"
  const sizeOf = p => { const s = L(p.size); return lang === 'ro' ? s.replace(/(\d)\.(\d)/g, '$1,$2') : s; };
  const productUrl = (p, sid) => `#/product/${p.id}${sid ? '?shade=' + sid : ''}`;
  const catLabel = id => { const c = categories.find(x => x.id === id); return c ? L(c.label) : ''; };
  const renderTitle = (p, s) => (s ? t('common.in', { name: p.name, shade: shadeName(s) }) : p.name);
  const docTitle = s => { document.title = s ? `${s} — Rhode Concept` : t('meta.title'); };
  const icon = {
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20Z"/></svg>',
    left: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6 8.5 12l6 6"/></svg>',
    right: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 6 6 6-6 6"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
    filter: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>'
  };

  /* ---------------- cart & wishlist ---------------- */
  function saveCart() { store.write('rc_cart', cart); updateCounts('cart'); renderCart(); }
  function saveWish() { store.write('rc_wish', wish); updateCounts('wish'); }

  function addToCart(id, shade, qty, quiet) {
    const p = byId[id]; if (!p) return;
    const s = shadeOf(p, shade);
    const key = id + '|' + (s ? s.id : '');
    const line = cart.find(l => l.key === key);
    if (line) line.qty = Math.min(line.qty + (qty || 1), 10);
    else cart.push({ key, id, shade: s ? s.id : null, qty: Math.min(qty || 1, 10) });
    saveCart();
    if (!quiet) toast(t('toast.added', { name: p.name + (s ? ' · ' + shadeName(s) : '') }), t('toast.viewBag'), () => openOverlay('cart'));
  }
  function setQty(key, qty) {
    const line = cart.find(l => l.key === key); if (!line) return;
    if (qty <= 0) return removeLine(key);
    line.qty = Math.min(qty, 10); saveCart();
  }
  function removeLine(key) {
    const i = cart.findIndex(l => l.key === key); if (i < 0) return;
    const [removed] = cart.splice(i, 1); saveCart();
    toast(t('toast.removed', { name: byId[removed.id].name }), t('toast.undo'), () => { cart.splice(i, 0, removed); saveCart(); });
  }
  const cartCount = () => cart.reduce((n, l) => n + l.qty, 0);
  const cartTotal = () => cart.reduce((n, l) => n + lineAmount(byId[l.id], l.qty), 0); // display currency
  const freeShip = () => conv(FREE_SHIP);
  const shipFee = () => conv(SHIP_FEE);

  function wishLabel(p, on) { return on ? t('common.unsave', { name: p.name }) : t('common.save', { name: p.name }); }
  function toggleWish(id) {
    const on = !wish.includes(id);
    const p = byId[id];
    wish = on ? [...wish, id] : wish.filter(x => x !== id);
    saveWish();
    $$(`[data-action="wish"][data-id="${id}"]`).forEach(b => {
      b.setAttribute('aria-pressed', on);
      b.setAttribute('aria-label', b.classList.contains('wish-btn') ? t(on ? 'pdp.wishRemove' : 'pdp.wishAdd') : wishLabel(p, on));
    });
    toast(on ? t('toast.saved', { name: p.name }) : t('toast.unsaved', { name: p.name }), on ? t('toast.viewWishlist') : null, () => { location.hash = '#/wishlist'; });
    if (currentPath() === '/wishlist') { const y = window.scrollY; renderRoute(true); window.scrollTo(0, y); }
  }

  function updateCounts(which, silent) {
    const map = { cart: cartCount(), wish: wish.length };
    (which ? [which] : ['cart', 'wish']).forEach(k => {
      const el = $(`[data-count="${k}"]`); if (!el) return;
      el.textContent = map[k]; el.hidden = map[k] === 0;
      if (!silent) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
    });
    const cartBtn = $('.site-header [data-open="cart"]');
    if (cartBtn) cartBtn.setAttribute('aria-label', map.cart === 1 ? t('nav.bagOne') : t('nav.bag', { n: map.cart }));
  }

  /* ---------------- toast ---------------- */
  let toastTimer;
  function toast(msg, actionLabel, action) {
    const el = $('[data-toast]');
    el.innerHTML = `<span>${esc(msg)}</span>${actionLabel ? `<button type="button">${esc(actionLabel)}</button>` : ''}`;
    if (actionLabel) $('button', el).addEventListener('click', () => { el.classList.remove('is-on'); action(); });
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-on'), 3600);
  }

  /* ---------------- product tile ---------------- */
  function tile(p, opts) {
    const o = opts || {};
    const s = shadeOf(p, o.shade);
    const wished = wish.includes(p.id);
    const swatches = p.shades && !o.compact ? `<div class="tile__swatches" role="group" aria-label="${esc(t('common.shadesOf', { name: p.name }))}">${p.shades.map(sh =>
      `<button type="button" class="swatch" data-action="swatch" data-id="${p.id}" data-shade="${sh.id}" aria-pressed="${s && sh.id === s.id}" aria-label="${esc(shadeName(sh))}" title="${esc(shadeName(sh))}"><span style="background:${sh.hex}"></span></button>`).join('')}</div>` : '';
    const badge = p.badge ? `<span class="tile__badge">${esc(L(p.badge))}</span>` : (p.compare ? `<span class="tile__badge">${esc(t('common.setSaving'))}</span>` : '');
    const meta = esc(L(p.kind)) + (p.shades && o.compact ? ` · ${esc(t('common.shades', { n: p.shades.length }))}` : '');
    return `<article class="tile${o.reveal ? ' reveal' : ''}${o.compact ? ' tile--compact' : ''}" data-tile="${p.id}" data-shade="${s ? s.id : ''}"${o.delay ? ` data-delay="${o.delay}"` : ''}>
      <div class="tile__media" style="--tile-bg:${p.bg}">
        <div class="render render--alt" aria-hidden="true">${Render.product(p, { shade: s && s.id, view: 'angle', arch: true, title: false })}</div>
        <div class="render render--main" aria-hidden="true">${Render.product(p, { shade: s && s.id, arch: true, title: false })}</div>
        ${badge}
        ${o.compact ? '' : `<button type="button" class="icon-btn tile__wish" data-action="wish" data-id="${p.id}" aria-pressed="${wished}" aria-label="${esc(wishLabel(p, wished))}">${icon.heart}</button>
        <button type="button" class="tile__add" data-action="add" data-id="${p.id}" aria-label="${esc(t('common.addNamed', { name: p.name }))}">${esc(t('common.addToBagPrice', { price: money(p.price) }))}</button>`}
      </div>
      <div class="tile__info">
        <h3 class="tile__name"><a href="${productUrl(p, s && s.id)}" data-tile-link>${o.highlight ? o.highlight(p.name) : esc(p.name)}</a></h3>
        <p class="tile__price">${p.compare ? `<s class="tile__compare">${money(p.compare)}</s>` : ''}${money(p.price)}</p>
        <p class="tile__kind">${meta}</p>
        ${swatches}
      </div>
    </article>`;
  }

  function setTileShade(tileEl, shadeId) {
    const p = byId[tileEl.dataset.tile];
    tileEl.dataset.shade = shadeId;
    $('.render--main', tileEl).innerHTML = Render.product(p, { shade: shadeId, arch: true, title: false });
    $('.render--alt', tileEl).innerHTML = Render.product(p, { shade: shadeId, view: 'angle', arch: true, title: false });
    $('[data-tile-link]', tileEl).setAttribute('href', productUrl(p, shadeId));
    $$('.swatch', tileEl).forEach(b => b.setAttribute('aria-pressed', b.dataset.shade === shadeId));
  }

  /* ---------------- reveal on scroll ---------------- */
  let io;
  function observeReveals(root, instant) {
    const els = $$('.reveal, .band', root);
    if (instant || reduceMotion || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('is-in')); return; }
    if (!io) io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(e => io.observe(e));
  }

  /* ---------------- rails ---------------- */
  function bindRail(section) {
    const rail = $('.rail', section); if (!rail) return;
    const prev = $('[data-rail="prev"]', section), next = $('[data-rail="next"]', section);
    const update = () => {
      if (!prev) return;
      prev.disabled = rail.scrollLeft <= 4;
      next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4;
    };
    const step = dir => rail.scrollBy({ left: dir * rail.clientWidth * 0.8, behavior: reduceMotion ? 'auto' : 'smooth' });
    prev && prev.addEventListener('click', () => step(-1));
    next && next.addEventListener('click', () => step(1));
    rail.addEventListener('scroll', update, { passive: true });
    update();
  }
  function railSection(id, title, eyebrow, list, linkHref, linkLabel) {
    return `<section class="rail-section" aria-labelledby="rail-${id}">
      <div class="rail-head reveal">
        <div><p class="eyebrow">${esc(eyebrow)}</p><h2 class="h2" id="rail-${id}">${title}</h2></div>
        <div class="rail-controls">
          ${linkHref ? `<a class="text-link" href="${linkHref}">${esc(linkLabel)}</a>` : ''}
          <button type="button" class="icon-btn" data-rail="prev" aria-label="${esc(t('common.scrollLeft'))}">${icon.left}</button>
          <button type="button" class="icon-btn" data-rail="next" aria-label="${esc(t('common.scrollRight'))}">${icon.right}</button>
        </div>
      </div>
      <div class="rail" tabindex="0" aria-label="${esc(eyebrow)}">${list.map(p => tile(p)).join('')}</div>
    </section>`;
  }

  /* ================= ROUTES ================= */

  /* ---------- home ---------- */
  const RITUAL_IDS = ['pineapple-refresh', 'glazing-milk', 'peptide-glazing-fluid', 'barrier-restore-cream'];
  // kept across re-renders so a language switch doesn't reset what the visitor picked
  const homeState = { studioPid: 'peptide-lip-treatment', studioSid: 'watermelon-slice', ritual: 2, spotSid: 'sleepy-girl' };

  function viewHome() {
    docTitle();
    const hero = byId['peptide-glazing-fluid'];
    const counts = id => products.filter(p => p.category === id).length;
    const featured = products.filter(p => p.featured).sort((a, b) => a.featured - b.featured);
    const lipT = byId['peptide-lip-treatment'];
    const blush = byId['pocket-blush'];
    const ritual = t('home.ritual');
    const inlineObj = (p, shade) => `<span class="inline-obj" style="background:${p.bg}" aria-hidden="true">${Render.product(p, { shade, view: 'detail', title: false })}</span>`;

    app.innerHTML = `
      <section class="hero grain" aria-labelledby="hero-title">
        <span class="hero__word" aria-hidden="true">rhode</span>
        <div class="hero__copy">
          <p class="eyebrow">${esc(t('home.eyebrow'))}</p>
          <h1 class="display" id="hero-title">
            <span class="line"><span>${esc(t('home.h1a'))}</span></span>
            <span class="line"><span><em>${esc(t('home.h1b'))}</em></span></span>
          </h1>
          <p class="lede">${esc(t('home.lede'))}</p>
          <div class="hero__ctas">
            <a class="btn btn--cream" href="${productUrl(hero)}">${esc(t('home.ctaPrimary', { price: money(hero.price) }))}</a>
            <a class="text-link" href="#ritual">${esc(t('home.ctaSecondary'))}</a>
          </div>
          <dl class="hero__facts">
            ${[1, 2, 3].map(i => `<div><dt>${esc(t('home.fact' + i + 't'))}</dt><dd>${esc(t('home.fact' + i + 'd'))}</dd></div>`).join('')}
          </dl>
        </div>
        <div class="hero__stage">
          <div class="hero__arch">${Render.product(hero, { title: false, plinth: true, plinthTone: '#8A3B48', glow: '#F0B9B4' })}</div>
          <figure class="hero__photo duo">
            <img src="${img(PHOTOS.hero, 480)}" srcset="${srcset(PHOTOS.hero, [320, 480, 720])}" sizes="(max-width: 960px) 34vw, 18vw" alt="${esc(t('home.heroAlt'))}" width="480" height="640" fetchpriority="high">
          </figure>
          <a class="hero__tag" href="${productUrl(hero)}"><strong>${esc(hero.name)}</strong><span>${esc(t('home.heroTagMeta', { size: sizeOf(hero), price: money(hero.price) }))}</span>${icon.arrow}</a>
          <p class="hero__caption" aria-hidden="true">${esc(t('home.caption'))}</p>
        </div>
      </section>

      <nav class="index-strip" aria-label="${esc(t('home.indexLabel'))}">
        <ol>
          ${['skin', 'lip', 'cheek', 'sets'].map((c, i) => `<li><a href="#/shop?cat=${c}"><span class="num">0${i + 1}</span><span class="name">${esc(catLabel(c))}</span><span class="cnt">${esc(t('common.products', { n: counts(c) }))}</span><span class="go" aria-hidden="true">${icon.arrow}</span></a></li>`).join('')}
        </ol>
      </nav>

      <section class="manifesto" aria-label="${esc(t('home.philosophy'))}">
        <p class="eyebrow reveal">${esc(t('home.philosophy'))}</p>
        <p class="manifesto__text reveal" data-delay="1">${t('home.manifesto', { obj1: inlineObj(byId['barrier-restore-cream']), obj2: inlineObj(lipT, 'watermelon-slice') })}</p>
        <ul class="manifesto__foot reveal" data-delay="2">${t('home.pillars').map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      </section>

      <section class="studio" aria-labelledby="studio-title" data-studio>
        <div class="studio__stage reveal" style="--stage:${lipT.bg}">
          <div class="render" data-studio-render></div>
          <p class="studio__meta" data-studio-meta></p>
          <p class="studio__swatch-name" data-studio-name aria-live="polite"></p>
        </div>
        <div class="studio__panel reveal" data-delay="1">
          <p class="eyebrow">${esc(t('home.studioEyebrow'))}</p>
          <h2 class="h2" id="studio-title">${t('home.studioTitle')}</h2>
          <p class="body-lg muted">${esc(t('home.studioText'))}</p>
          <div class="segmented" role="group" aria-label="${esc(t('home.formula'))}">
            <button type="button" data-studio-product="peptide-lip-treatment" aria-pressed="false">${esc(t('home.treatment'))}</button>
            <button type="button" data-studio-product="peptide-lip-tint" aria-pressed="false">${esc(t('home.tint'))}</button>
          </div>
          <div class="shade-list" data-studio-shades role="group" aria-label="${esc(t('home.shades'))}"></div>
          <div class="cta-row">
            <button type="button" class="btn btn--ink" data-studio-add></button>
            <a class="text-link" data-studio-link href="#">${esc(t('common.viewDetails'))}</a>
          </div>
        </div>
      </section>

      <section class="ritual grain" id="ritual" aria-labelledby="ritual-title">
        <div class="ritual__inner">
          <div class="ritual__head reveal">
            <h2 class="h2" id="ritual-title">${t('home.ritualTitle')}</h2>
            <a class="text-link" href="#/product/the-glazing-edit">${esc(t('home.ritualSet'))}</a>
          </div>
          <ol class="ritual__list">
            ${RITUAL_IDS.map((id, i) => `<li class="ritual__step">
              <button type="button" data-ritual="${i}" aria-expanded="false">
                <span class="n">0${i + 1}</span><span class="t">${esc(ritual[i].t)}</span><span class="p">${esc(byId[id].name)}</span>
                <span class="d"><span>${esc(ritual[i].d)} <a class="text-link" href="${productUrl(byId[id])}" tabindex="-1">${esc(t('home.shopNamed', { name: byId[id].name }))}</a></span></span>
              </button></li>`).join('')}
          </ol>
          <div class="ritual__stage">
            <div class="ritual__frame" data-ritual-frame><div class="render" data-ritual-render></div></div>
            <div class="ritual__cap"><span data-ritual-name></span><span class="muted" data-ritual-price></span></div>
          </div>
        </div>
      </section>

      <section class="band" aria-label="${esc(t('home.bandLabel'))}">
        <img src="${img(PHOTOS.band, 1600)}" srcset="${srcset(PHOTOS.band, [800, 1200, 1600, 2200])}" sizes="100vw" alt="${esc(t('home.bandAlt'))}" loading="lazy" decoding="async" width="1600" height="1067">
        <div class="band__copy">
          <p class="band__quote reveal">${esc(t('home.band1'))}<br><em>${esc(t('home.band2'))}</em></p>
          <div class="band__aside reveal" data-delay="1">
            <p>${esc(t('home.bandText'))}</p>
            <a class="text-link" href="#/shop?cat=skin">${esc(t('home.bandCta'))}</a>
          </div>
        </div>
      </section>

      <section class="spotlight" aria-labelledby="spot-title" data-spotlight>
        <div class="spotlight__inner">
          <div class="spotlight__media reveal"><div class="render" data-spot-render></div></div>
          <div class="spotlight__copy reveal" data-delay="1">
            <p class="eyebrow">${esc(t('home.spotEyebrow'))} — ${esc(catLabel('cheek'))}</p>
            <h2 class="h2" id="spot-title">${t('home.spotTitle')}</h2>
            <p class="body-lg muted">${esc(t('home.spotText'))}</p>
            <div class="spotlight__shades">
              <p class="opt__label"><strong>${esc(t('home.spotShade'))}</strong><span data-spot-name></span></p>
              <div class="shade-picker" role="radiogroup" aria-label="${esc(t('home.spotShade'))}">${blush.shades.map(s => `<button type="button" class="swatch" role="radio" data-spot-shade="${s.id}" aria-checked="false" aria-label="${esc(shadeName(s))}" title="${esc(shadeName(s))}"><span style="background:${s.hex}"></span></button>`).join('')}</div>
            </div>
            <div class="cta-row">
              <button type="button" class="btn btn--ink" data-spot-add></button>
              <a class="text-link" data-spot-link href="${productUrl(blush)}">${esc(t('common.viewDetails'))}</a>
            </div>
          </div>
        </div>
      </section>

      ${railSection('best', t('home.bestTitle'), t('home.bestEyebrow'), featured, '#/shop', t('common.shopAll'))}

      <section class="concept concept--dark grain" aria-labelledby="concept-title">
        <div class="concept__title reveal">
          <p class="eyebrow">${esc(t('home.conceptEyebrow'))}</p>
          <h2 class="h2" id="concept-title">${t('home.conceptTitle')}</h2>
        </div>
        <div class="concept__body reveal" data-delay="1">
          <p>${t('home.concept1')}</p>
          <p>${t('home.concept2')}</p>
          <a class="text-link" href="#/concept">${esc(t('home.conceptLink'))}</a>
        </div>
      </section>

      <section class="letter" aria-labelledby="letter-title">
        <div class="letter__inner">
          <h2 class="h2 reveal" id="letter-title">${t('home.letterTitle')}</h2>
          <form class="reveal" data-delay="1" data-newsletter novalidate>
            <label class="field-label" for="nl-email">${esc(t('home.letterLabel'))}</label>
            <div class="field-row">
              <input id="nl-email" name="email" type="email" autocomplete="email" placeholder="${lang === 'ro' ? 'nume@exemplu.ro' : 'you@example.com'}" required aria-describedby="nl-msg">
              <button type="submit">${esc(t('home.letterBtn'))}</button>
            </div>
            <p class="form-msg" id="nl-msg" aria-live="polite">${esc(t('home.letterHint'))}</p>
          </form>
        </div>
      </section>`;

    initStudio();
    initRitual();
    initSpotlight();
    bindRail($('.rail-section', app));
  }

  function swapRender(el, html, animate, delay) {
    const paint = () => { el.innerHTML = html; el.classList.remove('is-out'); };
    if (animate && !reduceMotion) { el.classList.add('is-out'); setTimeout(paint, delay || 260); } else paint();
  }

  function initStudio() {
    const root = $('[data-studio]'); if (!root) return;
    const renderEl = $('[data-studio-render]', root);
    const draw = (animate) => {
      const p = byId[homeState.studioPid], s = shadeOf(p, homeState.studioSid);
      homeState.studioSid = s.id;
      swapRender(renderEl, Render.product(p, { shade: s.id, arch: true, titleText: renderTitle(p, s) }), animate);
      $('.studio__stage', root).style.setProperty('--stage', Render.tone(s.hex, 0.74));
      $('[data-studio-name]', root).textContent = shadeName(s);
      $('[data-studio-meta]', root).innerHTML = `${esc(p.name)}<br>${esc(sizeOf(p))} · ${money(p.price)}`;
      $('[data-studio-shades]', root).innerHTML = p.shades.map(sh => `<button type="button" class="shade-row" data-studio-shade="${sh.id}" aria-pressed="${sh.id === s.id}"><span class="dot" style="background:${sh.hex}"></span><span class="label">${esc(shadeName(sh))}</span><span class="hint">${esc(t('home.selected'))}</span></button>`).join('');
      $('[data-studio-add]', root).textContent = t('home.studioAdd', { shade: shadeName(s), price: money(p.price) });
      $('[data-studio-link]', root).setAttribute('href', productUrl(p, s.id));
      $$('[data-studio-product]', root).forEach(b => b.setAttribute('aria-pressed', b.dataset.studioProduct === p.id));
    };
    root.addEventListener('click', e => {
      const prod = e.target.closest('[data-studio-product]');
      const shade = e.target.closest('[data-studio-shade]');
      if (prod && prod.dataset.studioProduct !== homeState.studioPid) { homeState.studioPid = prod.dataset.studioProduct; homeState.studioSid = byId[homeState.studioPid].shades[0].id; draw(true); }
      if (shade && shade.dataset.studioShade !== homeState.studioSid) { homeState.studioSid = shade.dataset.studioShade; draw(true); const b = $(`[data-studio-shade="${homeState.studioSid}"]`, root); b && b.focus(); }
      if (e.target.closest('[data-studio-add]')) addToCart(homeState.studioPid, homeState.studioSid, 1);
    });
    draw(false);
  }

  function initRitual() {
    const steps = $$('[data-ritual]'); if (!steps.length) return;
    const frame = $('[data-ritual-frame]'), renderEl = $('[data-ritual-render]');
    let active = -1;
    const set = (i, animate) => {
      if (i === active) return; active = i; homeState.ritual = i;
      const p = byId[RITUAL_IDS[i]];
      steps.forEach((b, j) => {
        b.parentElement.classList.toggle('is-active', j === i);
        b.setAttribute('aria-expanded', j === i);
        $('a', b).tabIndex = j === i ? 0 : -1;
      });
      swapRender(renderEl, Render.product(p, { arch: true }), animate, 220);
      frame.style.background = p.bg;
      $('[data-ritual-name]').innerHTML = `<a class="text-link" href="${productUrl(p)}">${esc(p.name)}</a>`;
      $('[data-ritual-price]').textContent = `${sizeOf(p)} · ${money(p.price)}`;
    };
    steps.forEach((b, i) => {
      b.addEventListener('click', e => { if (!e.target.closest('a')) set(i, true); });
      b.addEventListener('mouseenter', () => { if (window.matchMedia('(hover: hover)').matches) set(i, true); });
    });
    set(homeState.ritual, false);
  }

  function initSpotlight() {
    const root = $('[data-spotlight]'); if (!root) return;
    const p = byId['pocket-blush'];
    const renderEl = $('[data-spot-render]', root);
    const draw = animate => {
      const s = shadeOf(p, homeState.spotSid);
      swapRender(renderEl, Render.product(p, { shade: s.id, plinth: true, plinthTone: Render.tone(s.hex, 0.55), titleText: renderTitle(p, s) }), animate);
      root.style.setProperty('--spot', Render.tone(s.hex, 0.8));
      $('[data-spot-name]', root).textContent = shadeName(s);
      $('[data-spot-add]', root).textContent = t('home.studioAdd', { shade: shadeName(s), price: money(p.price) });
      $('[data-spot-link]', root).setAttribute('href', productUrl(p, s.id));
      $$('[data-spot-shade]', root).forEach(b => { const on = b.dataset.spotShade === s.id; b.setAttribute('aria-checked', on); b.setAttribute('aria-pressed', on); });
    };
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-spot-shade]');
      if (b && b.dataset.spotShade !== homeState.spotSid) { homeState.spotSid = b.dataset.spotShade; draw(true); }
      if (e.target.closest('[data-spot-add]')) addToCart(p.id, homeState.spotSid, 1);
    });
    draw(false);
  }

  /* ---------- shop ---------- */
  const PRICE = [
    { id: 'under-25', test: p => p.price < 25 },
    { id: '25-35', test: p => p.price >= 25 && p.price <= 35 },
    { id: 'over-35', test: p => p.price > 35 }
  ];
  const priceLabel = id => t('shop.prices')[id].replace('{a}', money(25)).replace('{b}', money(35));
  const SORTS = ['featured', 'price-asc', 'price-desc', 'name'];

  function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  // Searchable text in both languages, so "buze" and "lip" both find lip products
  const both = v => (v && typeof v === 'object' && !Array.isArray(v) ? Object.values(v).flat().join(' ') : (Array.isArray(v) ? v.join(' ') : v || ''));
  function matches(p, q) {
    if (!q) return 1;
    const terms = norm(q).split(/\s+/).filter(Boolean);
    const words = s => norm(s).split(/[^a-z0-9$]+/).filter(Boolean);
    const cat = categories.find(c => c.id === p.category);
    const hay = words([p.name, both(p.kind), both(cat.label), both(p.tagline), both(p.description),
      (p.shades || []).map(s => both(s.name)).join(' '), p.concerns.map(c => both(concerns.find(x => x.id === c).label)).join(' ')].join(' '));
    // every term must prefix-match a word ("lip" finds "lip tint", not "slips")
    if (!terms.every(tm => hay.some(w => w.startsWith(tm)))) return 0;
    const nameWords = words(p.name);
    const base = norm(p.name).startsWith(norm(q)) ? 30 : terms.every(tm => nameWords.some(w => w.startsWith(tm))) ? 20 : 10;
    return base + (p.featured ? 10 - Math.min(p.featured, 9) : 0) / 10;
  }
  function highlighter(q) {
    if (!q) return s => esc(s);
    const terms = norm(q).split(/\s+/).filter(Boolean).map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const re = new RegExp('(^|[^a-z])(' + terms.join('|') + ')', 'gi');
    return s => esc(s).replace(re, '$1<mark>$2</mark>');
  }

  let shop = null;
  function viewShop(params) {
    shop = {
      cat: categories.some(c => c.id === params.get('cat')) ? params.get('cat') : 'all',
      q: params.get('q') || '',
      concerns: new Set((params.get('concern') || '').split(',').filter(c => concerns.some(x => x.id === c))),
      price: PRICE.some(x => x.id === params.get('price')) ? params.get('price') : '',
      sort: SORTS.includes(params.get('sort')) ? params.get('sort') : 'featured',
      open: shop ? shop.open : false
    };
    const cat = categories.find(c => c.id === shop.cat);
    docTitle(cat ? L(cat.label) : t('shop.docTitle'));
    const countFor = id => id === 'all' ? products.length : products.filter(p => p.category === id).length;

    app.innerHTML = `
      <div class="dark-head grain">
        <header class="shop-head">
          <p class="eyebrow">${esc(t('shop.categories'))} · ${esc(t('common.products', { n: countFor(shop.cat) }))}</p>
          <h1 class="display">${cat ? esc(L(cat.label)) : t('shop.title')}</h1>
          <p class="body-lg">${esc(cat ? L(cat.blurb) : t('shop.blurb'))}</p>
        </header>
        <nav class="cat-tabs" aria-label="${esc(t('shop.categories'))}">
          ${[{ id: 'all', label: t('shop.all') }, ...categories].map(c => `<a href="#/shop${c.id === 'all' ? '' : '?cat=' + c.id}" ${shop.cat === c.id ? 'aria-current="page"' : ''}>${esc(L(c.label))}<sup>${countFor(c.id)}</sup></a>`).join('')}
        </nav>
      </div>
      <div class="sheet-cap" aria-hidden="true"></div>
      <div class="toolbar">
        <div class="toolbar__inner">
          <label class="toolbar__search">
            ${icon.search}<span class="visually-hidden">${esc(t('shop.searchLabel'))}</span>
            <input type="search" placeholder="${esc(t('shop.searchIn', { cat: cat ? L(cat.label).toLowerCase() : t('shop.allProducts') }))}" value="${esc(shop.q)}" data-shop-q autocomplete="off">
          </label>
          <div class="toolbar__right">
            <button type="button" class="filter-toggle" data-filter-toggle aria-expanded="${shop.open}" aria-controls="filters">${icon.filter}<span>${esc(t('shop.filter'))}</span><span class="n" data-filter-n hidden></span></button>
            <label class="select"><span class="visually-hidden">${esc(t('shop.sortLabel'))}</span>
              <select data-shop-sort>${SORTS.map(s => `<option value="${s}"${s === shop.sort ? ' selected' : ''}>${esc(t('shop.sort', { s: t('shop.sorts')[s] }))}</option>`).join('')}</select>
            </label>
            <span class="toolbar__count" data-shop-count aria-live="polite"></span>
          </div>
        </div>
      </div>
      <div class="filters" id="filters" ${shop.open ? '' : 'hidden'}>
        <form class="filters__inner" data-filters>
          <fieldset><legend>${esc(t('shop.concern'))}</legend><div class="check-list">
            ${concerns.map(c => `<label class="chip"><input type="checkbox" name="concern" value="${c.id}"${shop.concerns.has(c.id) ? ' checked' : ''}><span>${esc(L(c.label))}</span></label>`).join('')}
          </div></fieldset>
          <fieldset><legend>${esc(t('shop.price'))}</legend><div class="check-list">
            ${PRICE.map(x => `<label class="chip"><input type="checkbox" name="price" value="${x.id}"${shop.price === x.id ? ' checked' : ''}><span>${esc(priceLabel(x.id))}</span></label>`).join('')}
          </div></fieldset>
          <button type="button" class="text-link" data-clear-filters style="justify-self:start">${esc(t('shop.clear'))}</button>
        </form>
      </div>
      <div class="active-filters" data-active-filters></div>
      <div class="grid" data-grid></div>`;

    const q = $('[data-shop-q]');
    let timer;
    q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => { shop.q = q.value.trim(); syncShop(); }, 160); });
    $('[data-shop-sort]').addEventListener('change', e => { shop.sort = e.target.value; syncShop(); });
    $('[data-filter-toggle]').addEventListener('click', e => {
      shop.open = !shop.open;
      $('#filters').hidden = !shop.open;
      e.currentTarget.setAttribute('aria-expanded', shop.open);
    });
    $('[data-filters]').addEventListener('change', e => {
      if (e.target.name === 'concern') e.target.checked ? shop.concerns.add(e.target.value) : shop.concerns.delete(e.target.value);
      if (e.target.name === 'price') {
        $$('input[name="price"]').forEach(i => { if (i !== e.target) i.checked = false; });
        shop.price = e.target.checked ? e.target.value : '';
      }
      syncShop();
    });
    $('[data-clear-filters]').addEventListener('click', clearFilters);
    $('[data-active-filters]').addEventListener('click', e => {
      const b = e.target.closest('[data-remove]'); if (!b) return;
      const [k, v] = b.dataset.remove.split(':');
      if (k === 'concern') shop.concerns.delete(v);
      if (k === 'price') shop.price = '';
      if (k === 'q') { shop.q = ''; q.value = ''; }
      if (k === 'all') return clearFilters();
      $$('[data-filters] input').forEach(i => { i.checked = (i.name === 'concern' && shop.concerns.has(i.value)) || (i.name === 'price' && shop.price === i.value); });
      syncShop();
    });
    renderGrid();
  }

  function clearFilters() {
    shop.concerns.clear(); shop.price = ''; shop.q = '';
    const q = $('[data-shop-q]'); if (q) q.value = '';
    $$('[data-filters] input').forEach(i => { i.checked = false; });
    syncShop();
  }

  function syncShop() {
    const p = new URLSearchParams();
    if (shop.cat !== 'all') p.set('cat', shop.cat);
    if (shop.q) p.set('q', shop.q);
    if (shop.concerns.size) p.set('concern', [...shop.concerns].join(','));
    if (shop.price) p.set('price', shop.price);
    if (shop.sort !== 'featured') p.set('sort', shop.sort);
    const qs = p.toString();
    history.replaceState(null, '', '#/shop' + (qs ? '?' + qs : ''));
    renderGrid();
  }

  function renderGrid(instant) {
    const grid = $('[data-grid]'); if (!grid) return;
    let list = products
      .filter(p => shop.cat === 'all' || p.category === shop.cat)
      .map(p => ({ p, score: matches(p, shop.q) }))
      .filter(x => x.score > 0)
      .filter(x => !shop.concerns.size || [...shop.concerns].every(c => x.p.concerns.includes(c)))
      .filter(x => !shop.price || PRICE.find(pr => pr.id === shop.price).test(x.p));

    const order = {
      featured: (a, b) => (shop.q ? b.score - a.score : 0) || (a.p.featured || 99) - (b.p.featured || 99),
      'price-asc': (a, b) => a.p.price - b.p.price,
      'price-desc': (a, b) => b.p.price - a.p.price,
      name: (a, b) => a.p.name.localeCompare(b.p.name, lang)
    };
    list.sort(order[shop.sort]);
    list = list.map(x => x.p);

    const n = list.length;
    $('[data-shop-count]').textContent = t('common.products', { n });
    const active = shop.concerns.size + (shop.price ? 1 : 0);
    const badge = $('[data-filter-n]'); badge.hidden = !active; badge.textContent = active;

    const chips = [
      ...(shop.q ? [[`q:${shop.q}`, `“${shop.q}”`]] : []),
      ...[...shop.concerns].map(c => [`concern:${c}`, L(concerns.find(x => x.id === c).label)]),
      ...(shop.price ? [[`price:${shop.price}`, priceLabel(shop.price)]] : [])
    ];
    $('[data-active-filters]').innerHTML = chips.length ? chips.map(([k, l]) => `<button type="button" class="pill" data-remove="${esc(k)}" aria-label="${esc(t('shop.removeFilter', { f: l }))}">${esc(l)}</button>`).join('') + `<button type="button" class="text-btn" data-remove="all:">${esc(t('shop.clear'))}</button>` : '';

    if (!n) {
      grid.innerHTML = `<div class="empty"><h2 class="h2">${t('shop.emptyTitle')}</h2><p>${shop.q ? esc(t('shop.emptyQ', { q: shop.q })) : esc(t('shop.emptyF'))}</p><button type="button" class="btn btn--line" data-empty-clear>${esc(t('shop.emptyBtn'))}</button></div>`;
      $('[data-empty-clear]').addEventListener('click', clearFilters);
      return;
    }
    const hl = highlighter(shop.q);
    const showEditorial = !shop.q && !active && (shop.cat === 'all' || shop.cat === 'skin') && n >= 4;
    const shadeHit = p => { const s = shop.q && p.shades && p.shades.find(sh => norm(both(sh.name)).includes(norm(shop.q))); return s && s.id; };
    const tiles = list.map((p, i) => tile(p, { reveal: true, delay: i % 4, highlight: shop.q ? hl : null, shade: shadeHit(p) }));
    if (showEditorial) {
      tiles.splice(Math.min(5, tiles.length), 0, `<aside class="editorial duo reveal" aria-label="${esc(t('shop.editorialLabel'))}">
        <img src="${img(PHOTOS.edit, 900)}" srcset="${srcset(PHOTOS.edit, [600, 900, 1300])}" sizes="(max-width: 640px) 100vw, 50vw" alt="${esc(t('shop.editorialAlt'))}" loading="lazy" decoding="async">
        <div class="editorial__copy"><p>${t('shop.editorial')}</p><a class="text-link" href="#/product/the-glazing-edit">${esc(t('shop.editorialCta'))}</a></div>
      </aside>`);
    }
    grid.innerHTML = tiles.join('');
    observeReveals(grid, instant);
  }

  /* ---------- product ---------- */
  const VIEWS = ['front', 'angle', 'detail', 'texture'];
  function viewProduct(id, params) {
    const p = byId[id];
    if (!p) return viewNotFound();
    let shade = shadeOf(p, params.get('shade'));
    let qty = 1, idx = 0;
    const viewName = v => t('pdp.views')[v];
    docTitle(p.name);
    const wished = () => wish.includes(p.id);
    const related = [
      ...products.filter(x => x.id !== p.id && x.category === p.category),
      ...(p.set || []).map(s => byId[s]),
      ...products.filter(x => x.id !== p.id && x.category !== p.category && x.featured)
    ].filter((x, i, a) => x && x.id !== p.id && a.indexOf(x) === i).slice(0, 6);

    app.innerHTML = `
      <div class="dark-head dark-head--slim grain">
        <nav class="crumbs" aria-label="${esc(t('pdp.crumbs'))}"><ol>
          <li><a href="#/">${esc(t('pdp.home'))}</a></li><li><a href="#/shop?cat=${p.category}">${esc(catLabel(p.category))}</a></li><li aria-current="page">${esc(p.name)}</li>
        </ol></nav>
      </div>
      <div class="sheet-cap" aria-hidden="true"></div>
      <section class="pdp" style="--pdp-bg:${p.bg}">
        <div class="gallery" aria-roledescription="carousel" aria-label="${esc(t('pdp.images', { name: p.name }))}">
          <div class="gallery__thumbs" role="group" aria-label="${esc(t('pdp.chooseImage'))}" data-thumbs></div>
          <div class="gallery__viewport">
            <div class="gallery__track" tabindex="0" data-track aria-live="polite"></div>
            <button type="button" class="icon-btn gallery__nav gallery__nav--prev" data-gal="-1" aria-label="${esc(t('pdp.prev'))}">${icon.left}</button>
            <button type="button" class="icon-btn gallery__nav gallery__nav--next" data-gal="1" aria-label="${esc(t('pdp.next'))}">${icon.right}</button>
            <p class="gallery__label" data-gal-label></p>
            <div class="gallery__dots" aria-hidden="true">${VIEWS.map(() => '<span></span>').join('')}</div>
          </div>
        </div>
        <div class="buy">
          <p class="eyebrow">${esc(catLabel(p.category))} · ${esc(L(p.kind))}</p>
          <h1>${esc(p.name)}</h1>
          <p class="buy__tagline">${esc(L(p.tagline))}</p>
          <div class="buy__price">${p.compare ? `<s>${money(p.compare)}</s>` : ''}<span>${money(p.price)}</span><span class="size">${esc(sizeOf(p))}</span></div>
          ${p.shades ? `<div class="opt"><p class="opt__label"><strong>${esc(t('pdp.shade'))}</strong><span data-shade-name>${esc(shadeName(shade))}</span></p>
            <div class="shade-picker" role="radiogroup" aria-label="${esc(t('pdp.shade'))}">${p.shades.map(s => `<button type="button" class="swatch" role="radio" data-pdp-shade="${s.id}" aria-checked="${s.id === shade.id}" aria-pressed="${s.id === shade.id}" aria-label="${esc(shadeName(s))}" title="${esc(shadeName(s))}"><span style="background:${s.hex}"></span></button>`).join('')}</div></div>` : ''}
          <div class="buy__actions">
            <div class="qty" role="group" aria-label="${esc(t('pdp.qty'))}">
              <button type="button" data-qty="-1" aria-label="${esc(t('pdp.dec'))}">−</button><output data-qty-out aria-live="polite">1</output><button type="button" data-qty="1" aria-label="${esc(t('pdp.inc'))}">+</button>
            </div>
            <button type="button" class="btn btn--ink" data-pdp-add>${esc(t('common.addToBagPrice', { price: money(p.price) }))}</button>
            <button type="button" class="wish-btn" data-action="wish" data-id="${p.id}" aria-pressed="${wished()}" aria-label="${esc(t(wished() ? 'pdp.wishRemove' : 'pdp.wishAdd'))}">${icon.heart}</button>
          </div>
          <p class="buy__note">${esc(t('pdp.note', { price: money(FREE_SHIP) }))}</p>
          <p class="buy__desc">${esc(L(p.description))}</p>
          <div class="accordion">
            <details open><summary>${esc(t('pdp.love'))}</summary><div class="acc-body"><ul>${L(p.benefits).map(b => `<li>${esc(b)}</li>`).join('')}</ul></div></details>
            <details><summary>${esc(t('pdp.how'))}</summary><div class="acc-body"><p>${esc(L(p.howto))}</p></div></details>
            <details><summary>${esc(t('pdp.ingredients'))}</summary><div class="acc-body"><p>${esc(L(p.ingredients))}</p><p class="fine">${esc(t('pdp.ingNote'))}</p></div></details>
          </div>
        </div>
      </section>
      ${related.length ? railSection('related', t('pdp.related'), t('pdp.relatedEyebrow'), related) : ''}
      <div class="sticky-buy" data-sticky-buy aria-hidden="true">
        <p>${esc(p.name)}<span data-sticky-meta></span></p>
        <button type="button" class="btn btn--ink" data-pdp-add tabindex="-1">${esc(t('common.addShort', { price: money(p.price) }))}</button>
      </div>`;

    const track = $('[data-track]'), thumbs = $('[data-thumbs]');
    const drawGallery = () => {
      const sid = shade && shade.id;
      track.innerHTML = VIEWS.map((v, i) => `<div class="gallery__slide" data-view="${v}" role="group" aria-roledescription="slide" aria-label="${esc(t('pdp.slide', { i: i + 1, n: VIEWS.length, v: viewName(v) }))}">${Render.product(p, { shade: sid, view: v, arch: v === 'angle', plinth: v === 'front', plinthTone: Render.tone(p.bg, -0.08), titleText: renderTitle(p, shade) })}</div>`).join('');
      thumbs.innerHTML = VIEWS.map((v, i) => `<button type="button" data-thumb="${i}" aria-label="${esc(t('pdp.show', { v: viewName(v).toLowerCase() }))}" aria-current="${i === idx}">${Render.product(p, { shade: sid, view: v, title: false })}</button>`).join('');
      $('[data-sticky-meta]').textContent = `${shade ? shadeName(shade) + ' · ' : ''}${sizeOf(p)}`;
    };
    const markSlide = () => {
      $$('[data-thumb]', thumbs).forEach((b, j) => b.setAttribute('aria-current', j === idx));
      $$('.gallery__dots span').forEach((d, j) => d.classList.toggle('is-on', j === idx));
      $('[data-gal-label]').textContent = `${String(idx + 1).padStart(2, '0')} / ${String(VIEWS.length).padStart(2, '0')} — ${viewName(VIEWS[idx])}`;
    };
    const go = (i, smooth) => {
      idx = (i + VIEWS.length) % VIEWS.length;
      track.scrollTo({ left: track.clientWidth * idx, behavior: smooth && !reduceMotion ? 'smooth' : 'auto' });
      markSlide();
    };
    drawGallery(); markSlide();

    let st;
    track.addEventListener('scroll', () => {
      clearTimeout(st);
      st = setTimeout(() => { const i = Math.round(track.scrollLeft / track.clientWidth); if (i !== idx) { idx = i; markSlide(); } }, 60);
    }, { passive: true });
    track.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + 1, true); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx - 1, true); }
    });
    thumbs.addEventListener('click', e => { const b = e.target.closest('[data-thumb]'); if (b) go(+b.dataset.thumb, true); });
    $$('[data-gal]').forEach(b => b.addEventListener('click', () => go(idx + +b.dataset.gal, true)));

    $$('[data-pdp-shade]').forEach(b => b.addEventListener('click', () => {
      shade = shadeOf(p, b.dataset.pdpShade);
      $$('[data-pdp-shade]').forEach(x => { const on = x === b; x.setAttribute('aria-checked', on); x.setAttribute('aria-pressed', on); });
      $('[data-shade-name]').textContent = shadeName(shade);
      drawGallery(); go(idx, false);
      history.replaceState(null, '', productUrl(p, shade.id));
    }));
    $('.shade-picker') && $('.shade-picker').addEventListener('keydown', e => {
      if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
      const btns = $$('[data-pdp-shade]'); const i = btns.findIndex(b => b.dataset.pdpShade === shade.id);
      const nb = btns[(i + (e.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length];
      e.preventDefault(); nb.click(); nb.focus();
    });
    $$('[data-qty]').forEach(b => b.addEventListener('click', () => {
      qty = Math.max(1, Math.min(10, qty + +b.dataset.qty));
      $('[data-qty-out]').textContent = qty;
      $('.buy__actions [data-pdp-add]').textContent = t('common.addToBagPrice', { price: fmt(lineAmount(p, qty)) });
    }));
    $$('[data-pdp-add]').forEach(b => b.addEventListener('click', () => addToCart(p.id, shade && shade.id, qty)));

    // mobile sticky add bar once the main button scrolls away
    const sticky = $('[data-sticky-buy]'), mainBtn = $('.buy__actions [data-pdp-add]');
    if ('IntersectionObserver' in window) {
      const sio = new IntersectionObserver(([en]) => {
        const on = !en.isIntersecting && en.boundingClientRect.top < 0;
        sticky.classList.toggle('is-on', on);
        sticky.setAttribute('aria-hidden', !on);
        $('button', sticky).tabIndex = on ? 0 : -1;
      });
      sio.observe(mainBtn);
      cleanup.push(() => sio.disconnect());
    }
    const rs = $('.rail-section', app); if (rs) bindRail(rs);
  }

  /* ---------- wishlist ---------- */
  function viewWishlist() {
    docTitle(t('wish.docTitle'));
    const list = wish.map(id => byId[id]);
    app.innerHTML = `
      <div class="dark-head grain"><header class="page-head">
        <h1 class="display">${t('wish.title')}</h1>
        <p class="body-lg">${esc(list.length ? t('wish.count', { n: list.length }) : t('wish.emptyIntro'))}</p>
        ${list.length ? `<div class="cta-row"><button type="button" class="btn btn--cream" data-wish-all>${esc(t('wish.addAll'))}</button></div>` : ''}
      </header></div>
      <div class="sheet-cap" aria-hidden="true"></div>
      <div class="grid">${list.length ? list.map((p, i) => tile(p, { reveal: true, delay: i % 4 })).join('') :
        `<div class="empty"><h2 class="h2">${t('wish.emptyTitle')}</h2><p>${esc(t('wish.emptyText'))}</p><a class="btn btn--ink" href="#/shop">${esc(t('wish.emptyBtn'))}</a></div>`}</div>
      ${!list.length ? railSection('start', t('wish.start'), t('wish.startEyebrow'), products.filter(p => p.featured).sort((a, b) => a.featured - b.featured)) : ''}`;
    const all = $('[data-wish-all]');
    if (all) all.addEventListener('click', () => {
      list.forEach(p => { const s = shadeOf(p); addToCart(p.id, s && s.id, 1, true); });
      toast(t('toast.addedAll', { n: list.length }), t('toast.viewBag'), () => openOverlay('cart'));
    });
    const rs = $('.rail-section', app); if (rs) bindRail(rs);
  }

  /* ---------- concept ---------- */
  function viewConcept() {
    docTitle(t('concept.docTitle'));
    const hexes = ['#5C1A2B', '#C28C8F', '#F3DAD5', '#DDB9A6', '#F8EFE7', '#2B1A17'];
    app.innerHTML = `
      <div class="dark-head grain"><header class="page-head">
        <p class="eyebrow">${esc(t('concept.eyebrow'))}</p>
        <h1 class="display">${t('concept.title')}</h1>
        <p class="body-lg">${esc(t('concept.intro'))}</p>
      </header></div>
      <div class="sheet-cap" aria-hidden="true"></div>
      <section class="concept concept--page">
        <div class="concept__title">
          <p class="eyebrow">${esc(t('concept.brief'))}</p>
          <h2 class="h2">${t('concept.briefTitle')}</h2>
        </div>
        <div class="concept__body">
          <p>${t('concept.p1')}</p>
          <p>${t('concept.p2')}</p>
          <p>${t('concept.p3')}</p>
          <dl class="spec">${t('concept.spec').map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
          <div>
            <p class="eyebrow" style="margin-bottom:16px">${esc(t('concept.palette'))}</p>
            <ul class="palette">${t('concept.colours').map((n, i) => `<li><i style="background:${hexes[i]}"></i>${esc(n)}<br>${hexes[i]}</li>`).join('')}</ul>
          </div>
          <div class="cta-row"><a class="btn btn--ink" href="#/shop">${esc(t('concept.browse'))}</a><a class="text-link" href="#/">${esc(t('concept.home'))}</a></div>
        </div>
      </section>`;
  }

  function viewNotFound() {
    docTitle(t('nf.docTitle'));
    app.innerHTML = `<div class="dark-head grain"><header class="page-head page-head--tall"><h1 class="display">${t('nf.title')}</h1><p class="body-lg">${esc(t('nf.text'))}</p><div class="cta-row"><a class="btn btn--cream" href="#/">${esc(t('nf.home'))}</a><a class="text-link" href="#/shop">${esc(t('common.shopAll'))}</a></div></header></div><div class="sheet-cap" aria-hidden="true"></div>`;
  }

  /* ---------------- router ---------------- */
  let cleanup = [];
  function parseHash() {
    const raw = location.hash.startsWith('#/') ? location.hash.slice(1) : '/';
    const [path, qs] = raw.split('?');
    return { path: path.replace(/\/+$/, '') || '/', params: new URLSearchParams(qs || '') };
  }
  const currentPath = () => parseHash().path;

  // instant = re-render in place (language switch, wishlist edits) without entrance motion
  function renderRoute(instant) {
    cleanup.forEach(fn => fn()); cleanup = [];
    app.classList.toggle('no-anim', !!instant);
    const { path, params } = parseHash();
    const parts = path.split('/').filter(Boolean);
    app.dataset.route = parts[0] || 'home';
    if (path === '/') viewHome();
    else if (parts[0] === 'shop') viewShop(params);
    else if (parts[0] === 'product' && parts[1]) viewProduct(parts[1], params);
    else if (parts[0] === 'wishlist') viewWishlist();
    else if (parts[0] === 'concept') viewConcept();
    else viewNotFound();

    $$('[data-nav]').forEach(a => {
      const on = (parts[0] === 'shop' && ((a.dataset.nav === 'shop' && !params.get('cat')) || a.dataset.nav === params.get('cat')));
      a.classList.toggle('is-active', on);
      on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    });
    if (!reduceMotion && !instant) { app.classList.remove('is-entering'); void app.offsetWidth; app.classList.add('is-entering'); }
    observeReveals(app, instant);
  }

  let lastPath = null;
  function onHashChange() {
    if (location.hash && !location.hash.startsWith('#/')) return; // in-page anchors handled separately
    const { path } = parseHash();
    const samePage = path === lastPath && path === '/shop';
    lastPath = path;
    closeAll();
    renderRoute();
    if (!samePage) {
      window.scrollTo(0, 0);
      $('#main').focus({ preventScroll: true });
    }
  }

  /* ---------------- language ---------------- */
  function applyStatic() {
    document.documentElement.lang = lang;
    const md = $('meta[name="description"]'); if (md) md.setAttribute('content', t('meta.description'));
    $$('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    $$('[data-i18n-html]').forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); });
    $$('[data-i18n-attr]').forEach(el => el.dataset.i18nAttr.split(',').forEach(pair => {
      const [attr, key] = pair.split(':'); el.setAttribute(attr.trim(), t(key.trim()));
    }));
    $$('[data-cat-label]').forEach(el => { el.textContent = catLabel(el.dataset.catLabel); });
    $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
    $$('[data-currency]').forEach(b => b.setAttribute('aria-pressed', b.dataset.currency === currency));
    $$('[data-cur-name]').forEach(el => { el.textContent = t('cur.' + el.dataset.curName); });
    $$('[data-cur-current]').forEach(el => { el.textContent = currency; });
    $$('[data-cur-rates]').forEach(el => { el.textContent = rateNote(); });
    const cb = $('[data-cur-toggle]');
    if (cb) cb.setAttribute('aria-label', t('cur.choose', { code: currency }));
  }

  // Re-render everything in place, keeping scroll, bag, wishlist, filters and open overlays
  function rerenderAll() {
    applyStatic();
    const y = window.scrollY;
    renderRoute(true);
    window.scrollTo(0, y);
    renderCart();
    updateCounts(null, true);
    if (!$('#search').hidden) renderSearch($('[data-search-input]').value);
    if (!$('#checkout').hidden) checkoutState.done ? renderCheckoutDone() : renderCheckout();
  }

  function setLang(next) {
    if (next === lang || !langs.includes(next)) return;
    lang = next;
    store.write('rc_lang', lang);
    rerenderAll();
    toast(t('toast.lang'));
  }

  function setCurrency(next, quiet) {
    closeCurrencyMenu();
    if (next === currency || !CURRENCIES[next]) return;
    currency = next;
    store.write('rc_cur', currency);
    rerenderAll();
    if (!quiet) toast(t('cur.toast', { code: currency }));
  }

  const rateNote = () => t('cur.note', { mdl: fmtRate(CURRENCIES.MDL.rate), eur: fmtRate(CURRENCIES.EUR.rate) });
  const fmtRate = r => new Intl.NumberFormat(lang === 'ro' ? 'ro-RO' : 'en-US', { minimumFractionDigits: 2 }).format(r);

  /* header currency popover (desktop/tablet); menu & footer use inline switches */
  const curWrap = $('[data-cur-wrap]');
  const curBtn = $('[data-cur-toggle]');
  const curMenu = $('[data-cur-menu]');
  function openCurrencyMenu() {
    curMenu.hidden = false;
    curBtn.setAttribute('aria-expanded', 'true');
    const active = $(`[data-currency="${currency}"]`, curMenu) || $('[data-currency]', curMenu);
    active.focus();
  }
  function closeCurrencyMenu(restore) {
    if (!curMenu || curMenu.hidden) return;
    curMenu.hidden = true;
    curBtn.setAttribute('aria-expanded', 'false');
    if (restore) curBtn.focus();
  }
  curBtn.addEventListener('click', e => { e.stopPropagation(); curMenu.hidden ? openCurrencyMenu() : closeCurrencyMenu(); });
  curMenu.addEventListener('keydown', e => {
    const items = $$('[data-currency]', curMenu); const i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeCurrencyMenu(true); }
    if (e.key === 'Tab') closeCurrencyMenu();
  });
  document.addEventListener('click', e => { if (curWrap && !curWrap.contains(e.target)) closeCurrencyMenu(); });

  /* ---------------- overlays ---------------- */
  const openStack = [];
  let lastFocus = null;
  function focusables(el) {
    return $$('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])', el).filter(x => !x.hidden && x.offsetParent !== null);
  }
  function openOverlay(id) {
    const el = document.getElementById(id); if (!el || !el.hidden) return;
    if (!openStack.length) lastFocus = document.activeElement;
    el.hidden = false; void el.offsetWidth; el.classList.add('is-open');
    openStack.push(id);
    document.body.classList.add('is-locked');
    $$(`[aria-controls="${id}"]`).forEach(b => b.setAttribute('aria-expanded', 'true'));
    if (id === 'cart') renderCart();
    if (id === 'search') renderSearch($('[data-search-input]').value);
    setTimeout(() => {
      const first = id === 'search' ? $('[data-search-input]') : focusables(el).find(x => !x.classList.contains('scrim'));
      first && first.focus();
    }, 60);
  }
  function closeOverlay(id, restore) {
    const el = document.getElementById(id); if (!el || el.hidden) return;
    el.classList.remove('is-open');
    const i = openStack.indexOf(id); if (i > -1) openStack.splice(i, 1);
    $$(`[aria-controls="${id}"]`).forEach(b => b.setAttribute('aria-expanded', 'false'));
    setTimeout(() => { if (!el.classList.contains('is-open')) el.hidden = true; }, reduceMotion ? 0 : 420);
    if (!openStack.length) {
      document.body.classList.remove('is-locked');
      if (restore !== false && lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
    }
  }
  function closeAll() { [...openStack].forEach(id => closeOverlay(id, false)); }

  document.addEventListener('keydown', e => {
    const top = openStack[openStack.length - 1];
    if (e.key === 'Escape' && top) { e.preventDefault(); closeOverlay(top); return; }
    if (e.key === 'Tab' && top) {
      const f = focusables(document.getElementById(top)); if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      return;
    }
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    if (!top && !typing && (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k'))) { e.preventDefault(); openOverlay('search'); }
  });

  /* ---------------- cart drawer ---------------- */
  function renderCart() {
    const body = $('[data-cart-body]'), foot = $('[data-cart-foot]');
    const n = cartCount(), total = cartTotal();
    $('[data-cart-title-count]').textContent = n ? `(${n})` : '';
    if (!cart.length) {
      const picks = ['peptide-glazing-fluid', 'peptide-lip-treatment'].map(id => byId[id]);
      body.innerHTML = `<div class="cart-empty"><p class="serif">${esc(t('cart.empty'))}</p><p class="muted">${esc(t('cart.emptyText'))}</p>
        <a class="btn btn--line" href="#/shop">${esc(t('common.shopAll'))}</a>
        <div class="cart-suggest">${picks.map(p => tile(p, { compact: true })).join('')}</div></div>`;
      foot.innerHTML = ''; foot.hidden = true;
      return;
    }
    foot.hidden = false;
    const goal = freeShip();
    const left = Math.max(0, goal - total);
    body.innerHTML = `<div class="ship-meter">${left ? t('cart.away', { price: fmt(left) }) : t('cart.free')}
        <div class="bar" role="progressbar" aria-label="${esc(t('cart.progress'))}" aria-valuemin="0" aria-valuemax="${goal}" aria-valuenow="${Math.min(total, goal)}" aria-valuetext="${esc(fmt(Math.min(total, goal)))} / ${esc(fmt(goal))}"><i style="transform:scaleX(${Math.min(1, total / goal)})"></i></div></div>
      <ul>${cart.map(l => {
        const p = byId[l.id], s = shadeOf(p, l.shade);
        return `<li class="line-item">
          <a class="line-item__img" href="${productUrl(p, s && s.id)}" style="background:${p.bg}" aria-label="${esc(p.name)}">${Render.product(p, { shade: s && s.id, title: false })}</a>
          <div>
            <h3><a href="${productUrl(p, s && s.id)}">${esc(p.name)}</a></h3>
            <p class="meta">${s ? esc(shadeName(s)) + ' · ' : ''}${esc(sizeOf(p))}</p>
            <div class="qty" role="group" aria-label="${esc(t('cart.qtyFor', { name: p.name }))}">
              <button type="button" data-line-qty="-1" data-key="${l.key}" aria-label="${esc(t('cart.dec'))}">−</button><span aria-live="polite">${l.qty}</span><button type="button" data-line-qty="1" data-key="${l.key}" aria-label="${esc(t('cart.inc'))}">+</button>
            </div>
          </div>
          <div class="line-item__right"><span>${fmt(lineAmount(p, l.qty))}</span><button type="button" class="text-btn" data-line-remove="${l.key}">${esc(t('cart.remove'))}</button></div>
        </li>`;
      }).join('')}</ul>`;
    foot.innerHTML = `<div class="sum-row"><span>${esc(t('cart.subtotal'))}</span><strong>${fmt(total)}</strong></div>
      <p class="sum-note">${esc(t('cart.note'))} ${esc(rateNote())}</p>
      <button type="button" class="btn btn--ink btn--block" data-checkout>${esc(t('cart.checkout', { price: fmt(total) }))}</button>`;
  }

  $('#cart').addEventListener('click', e => {
    const q = e.target.closest('[data-line-qty]');
    if (q) { const l = cart.find(x => x.key === q.dataset.key); setQty(l.key, l.qty + +q.dataset.lineQty); const nb = $(`[data-line-qty="${q.dataset.lineQty}"][data-key="${q.dataset.key}"]`); nb && nb.focus(); }
    const r = e.target.closest('[data-line-remove]'); if (r) removeLine(r.dataset.lineRemove);
    if (e.target.closest('[data-checkout]')) openCheckout();
    if (e.target.closest('a[href^="#/"]')) closeOverlay('cart', false);
  });

  /* ---------------- simulated checkout ---------------- */
  const checkoutState = { done: false };
  function renderCheckout() {
    const total = cartTotal();
    const ship = total >= freeShip() ? 0 : shipFee();
    $('[data-checkout-body]').innerHTML = `
      <button type="button" class="icon-btn modal__close" aria-label="${esc(t('common.close'))}" data-close>${icon.close}</button>
      <p class="eyebrow">${esc(t('co.eyebrow'))}</p>
      <h2 id="checkout-title">${t('co.title')}</h2>
      <p>${esc(t('co.text'))}</p>
      <ul class="order-list">
        ${cart.map(l => { const p = byId[l.id], s = shadeOf(p, l.shade); return `<li><span>${l.qty} × ${esc(p.name)}${s ? ' — ' + esc(shadeName(s)) : ''}</span><span>${fmt(lineAmount(p, l.qty))}</span></li>`; }).join('')}
        <li><span>${esc(t('co.shipping'))}</span><span>${ship ? fmt(ship) : esc(t('co.free'))}</span></li>
        <li><strong>${esc(t('co.total'))}</strong><strong>${fmt(total + ship)}</strong></li>
      </ul>
      <div class="modal__actions">
        <button type="button" class="btn btn--ink" data-demo-complete>${esc(t('co.complete'))}</button>
        <button type="button" class="btn btn--line" data-close>${esc(t('co.keep'))}</button>
      </div>`;
  }
  function renderCheckoutDone() {
    $('[data-checkout-body]').innerHTML = `<button type="button" class="icon-btn modal__close" aria-label="${esc(t('common.close'))}" data-close>${icon.close}</button>
      <p class="eyebrow">${esc(t('co.doneEyebrow'))}</p><h2 id="checkout-title">${t('co.doneTitle')}</h2>
      <p>${esc(t('co.doneText'))}</p>
      <div class="modal__actions"><a class="btn btn--ink" href="#/" data-close-all>${esc(t('co.doneBtn'))}</a></div>`;
  }
  function openCheckout() { checkoutState.done = false; renderCheckout(); openOverlay('checkout'); }
  $('#checkout').addEventListener('click', e => {
    if (e.target.closest('[data-demo-complete]')) {
      cart = []; saveCart();
      checkoutState.done = true;
      renderCheckoutDone();
      $('[data-checkout-body] .btn').focus();
    }
    if (e.target.closest('[data-close-all]')) closeAll();
  });

  /* ---------------- search overlay ---------------- */
  function renderSearch(q) {
    const out = $('[data-search-results]');
    q = (q || '').trim();
    const suggest = list => list.map(s => `<button type="button" data-suggest="${esc(s)}">${esc(s)}</button>`).join('');
    if (!q) {
      out.innerHTML = `<div class="search__suggest"><span class="eyebrow">${esc(t('search.popular'))}</span>${suggest(t('search.suggest'))}</div>
        <div class="search__results" style="margin-top:32px">${products.filter(p => p.featured && p.featured <= 6).map(p => tile(p, { compact: true })).join('')}</div>`;
      return;
    }
    const res = products.map(p => ({ p, s: matches(p, q) })).filter(x => x.s).sort((a, b) => b.s - a.s).map(x => x.p);
    const hl = highlighter(q);
    out.innerHTML = res.length
      ? `<p class="eyebrow">${esc(t('search.results', { n: res.length }))}</p>
         <div class="search__results" style="margin-top:18px">${res.slice(0, 6).map(p => tile(p, { compact: true, highlight: hl })).join('')}</div>
         <div class="search__foot"><a class="text-link" href="#/shop?q=${encodeURIComponent(q)}">${esc(t('search.viewAll', { q }))}</a></div>`
      : `<p class="serif search__none">${esc(t('search.none', { q }))}</p><p class="muted" style="margin:10px 0 22px">${esc(t('search.noneHint'))}</p>
         <div class="search__suggest">${suggest(t('search.noneSuggest'))}</div>`;
  }
  let searchT;
  $('[data-search-input]').addEventListener('input', e => { clearTimeout(searchT); searchT = setTimeout(() => renderSearch(e.target.value), 120); });
  $('[data-search-form]').addEventListener('submit', e => {
    e.preventDefault();
    const q = $('[data-search-input]').value.trim();
    location.hash = '#/shop' + (q ? '?q=' + encodeURIComponent(q) : '');
  });
  $('#search').addEventListener('click', e => {
    const s = e.target.closest('[data-suggest]');
    if (s) { const inp = $('[data-search-input]'); inp.value = s.dataset.suggest; renderSearch(inp.value); inp.focus(); }
  });

  /* ---------------- global delegation ---------------- */
  document.addEventListener('click', e => {
    const langBtn = e.target.closest('[data-lang]');
    if (langBtn) { setLang(langBtn.dataset.lang); return; }
    const curChoice = e.target.closest('[data-currency]');
    if (curChoice) { const fromPopover = !!curChoice.closest('[data-cur-menu]'); setCurrency(curChoice.dataset.currency); if (fromPopover) curBtn.focus(); return; }

    const opener = e.target.closest('[data-open]');
    if (opener) { e.preventDefault(); openOverlay(opener.dataset.open); return; }
    const closer = e.target.closest('[data-close]');
    if (closer) { const ov = closer.closest('.search, .menu, .drawer, .modal'); if (ov) closeOverlay(ov.id); }

    const act = e.target.closest('[data-action]');
    if (act) {
      const { action, id } = act.dataset;
      if (action === 'wish') toggleWish(id);
      if (action === 'add') { const tl = act.closest('[data-tile]'); addToCart(id, tl && tl.dataset.shade, 1); }
      if (action === 'swatch') setTileShade(act.closest('[data-tile]'), act.dataset.shade);
    }

    // in-page anchors (#ritual, #top, #main) should scroll, not route
    const a = e.target.closest('a[href^="#"]');
    if (a && !a.getAttribute('href').startsWith('#/')) {
      const target = document.getElementById(a.getAttribute('href').slice(1));
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }); if (target.id === 'main') target.focus({ preventScroll: true }); }
    }
    // links inside overlays close them when they navigate to the current hash
    if (a && a.getAttribute('href') === location.hash) closeAll();
  });

  document.addEventListener('submit', e => {
    const f = e.target.closest('[data-newsletter]'); if (!f) return;
    e.preventDefault();
    const input = $('input', f), msg = $('.form-msg', f);
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim());
    msg.classList.toggle('is-error', !ok);
    input.setAttribute('aria-invalid', !ok);
    msg.textContent = ok ? t('home.letterOk') : t('home.letterErr');
    if (ok) input.value = '';
    else input.focus();
  });

  /* ---------------- header state ---------------- */
  const header = $('.site-header');
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => { header.classList.toggle('is-scrolled', window.scrollY > 8); ticking = false; });
  }, { passive: true });

  /* ---------------- boot ---------------- */
  window.addEventListener('hashchange', onHashChange);
  window.addEventListener('storage', e => {
    if (e.key === 'rc_cart') { cart = store.read('rc_cart', []).filter(l => byId[l.id]); updateCounts('cart', true); renderCart(); }
    if (e.key === 'rc_wish') { wish = store.read('rc_wish', []).filter(id => byId[id]); updateCounts('wish', true); }
    if (e.key === 'rc_lang') { const v = store.read('rc_lang', 'en'); if (v !== lang) setLang(v); }
    if (e.key === 'rc_cur') { const v = store.read('rc_cur', 'MDL'); if (v !== currency) setCurrency(v, true); }
  });
  applyStatic();
  updateCounts(null, true);
  lastPath = parseHash().path;
  renderRoute();
})();
