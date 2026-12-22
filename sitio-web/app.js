(function () {
  'use strict';

  var app = document.getElementById('app');
  if (!app) return;
  var PAGE = app.getAttribute('data-page');
  var DATA = null;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Iconos ---------- */
  var ICONS = {
    leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
    sprout: '<path d="M7 20h10"/><path d="M10 20c0-4.4-1.600-6-4-6-2 0-3 1-3 3s1 3 3 3z"/><path d="M14 20c0-6.2 2.5-9.5 8-9.5C22 15 18.500 20 14 20Z"/><path d="M10 15.500C9.500 12.500 11 10.500 12.500 8"/>',
    dumbbell: '<path d="M14.400 14.400 9.600 9.600"/><path d="M18.657 21.485a2 2 0 1 1-2.829-2.828l-1.767 1.768a2 2 0 1 1-2.829-2.829l6.364-6.364a2 2 0 1 1 2.829 2.829l-1.768 1.767a2 2 0 1 1 2.828 2.829z"/><path d="M6.404 12.768a2 2 0 1 1-2.829-2.829l1.768-1.767a2 2 0 1 1-2.828-2.829l2.828-2.828a2 2 0 1 1 2.829 2.828l1.767-1.768a2 2 0 1 1 2.829 2.829z"/>',
    shirt: '<path d="M20.380 3.460 16 2a4 4 0 0 1-8 0L3.620 3.460a2 2 0 0 0-1.340 2.230l.580 3.470a1 1 0 0 0 .990.840H6v10c0 1.100.900 2 2 2h8a2 2 0 0 0 2-2V10h2.150a1 1 0 0 0 .990-.840l.580-3.470a2 2 0 0 0-1.340-2.230z"/>',
    bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.650a1 1 0 0 0-.220-.620L18.700 8.380A1 1 0 0 0 17.930 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
    hand: '<path d="M18 11V6a2 2 0 0 0-4 0v5"/><path d="M14 10V4a2 2 0 0 0-4 0v6"/><path d="M10 10.500V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.800 0-4.500-.860-5.990-2.340l-3.600-3.600a2 2 0 0 1 2.830-2.820L7 15"/>',
    chat: '<path d="M7.900 20A9 9 0 1 0 4 16.100L2 22Z"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.590 13.510 6.830 3.980"/><path d="m15.410 6.510-6.820 3.980"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    menu: '<path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/>',
    close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.300-4.300"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    minus: '<path d="M5 12h14"/>',
    zoom: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.300-4.300"/><path d="M11 8v6"/><path d="M8 11h6"/>'
  };
  function icon(name, size) {
    return '<svg class="ico" width="' + (size || 20) + '" height="' + (size || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || ICONS.leaf) + '</svg>';
  }

  /* ---------- Utilidades ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  // Solo enlaces web o rutas del propio sitio.
  function safeUrl(u) {
    u = String(u || '').trim();
    return /^(https?:\/\/|\/)/i.test(u) ? esc(u) : '';
  }
  function bg(u) {
    u = String(u || '').trim();
    return /^(https?:\/\/|\/)/i.test(u) ? "background-image:url('" + esc(encodeURI(decodeURI(u)).replace(/'/g, '%27')) + "')" : '';
  }
  function plain(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function params() { return new URLSearchParams(location.search); }
  function brandById(id) { return DATA.brands.filter(function (b) { return b.id === id; })[0]; }
  function productById(id) { return DATA.products.filter(function (p) { return p.id === id; })[0]; }
  function productsOf(brandId) { return DATA.products.filter(function (p) { return p.brand === brandId; }); }
  function productUrl(p) { return '/p/' + encodeURIComponent(p.id); }
  function catUrl(brandId, cat) { return '/catalogo.html?marca=' + brandId + (cat ? '&cat=' + encodeURIComponent(cat) : ''); }
  function priceNumber(t) { var m = String(t || '').replace(',', '.').match(/\d+(\.\d+)?/); return m ? parseFloat(m[0]) : null; }
  function priceText(t) { return String(t || '').replace(/(\d)\s*bs\.?$/i, '$1 Bs'); }
  function fromPrice(p) {
    var v = p.variants.filter(function (x) { return x.price; });
    if (!v.length) return 'Consultar';
    var min = v.reduce(function (a, b) { return (priceNumber(b.price) || 1e9) < (priceNumber(a.price) || 1e9) ? b : a; });
    var distinct = v.some(function (x) { return priceNumber(x.price) !== priceNumber(min.price); });
    return (distinct ? '<small>desde</small> ' : '') + esc(priceText(min.price));
  }
  function waLink(text) { return 'https://wa.me/' + String(DATA.settings.whatsapp).replace(/\D/g, '') + (text ? '?text=' + encodeURIComponent(text) : ''); }

  /* ---------- Carrito ---------- */
  function getCart() { try { return JSON.parse(localStorage.getItem('izCart') || '{}'); } catch (e) { return {}; } }
  function setCart(c) { localStorage.setItem('izCart', JSON.stringify(c)); drawCount(); }
  function drawCount(bump) {
    var c = getCart(), n = 0;
    Object.keys(c).forEach(function (k) { n += c[k].qty; });
    Array.prototype.forEach.call(document.querySelectorAll('.cart-count'), function (el) {
      el.textContent = n;
      el.classList.toggle('show', n > 0);
      if (bump) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
    });
  }
  function addToCart(p, idx, qty, fromEl) {
    var v = p.variants[idx] || p.variants[0];
    var key = p.id + (v.label ? '__' + v.label : '');
    var c = getCart();
    if (c[key]) c[key].qty += qty;
    else c[key] = { name: p.name, pres: v.label, price: v.price, img: p.images[0] || '', qty: qty };
    setCart(c);
    fly(fromEl, p.images[0]);
    drawCount(true);
    toast(p.name + ' agregado al pedido');
  }
  function fly(from, img) {
    var target = document.getElementById('cart-btn');
    if (!from || !target || !img || reduceMotion || !document.body.animate) return;
    var a = from.getBoundingClientRect(), b = target.getBoundingClientRect();
    var el = document.createElement('div');
    el.className = 'fly';
    el.setAttribute('style', bg(img).replace(/&#39;/g, "'") + ';left:' + (a.left + a.width / 2 - 30) + 'px;top:' + (a.top + a.height / 2 - 30) + 'px');
    document.body.appendChild(el);
    el.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: 'translate(' + (b.left - a.left - a.width / 2 + b.width / 2) + 'px,' + (b.top - a.top - a.height / 2 + b.height / 2) + 'px) scale(.2)', opacity: .4 }
    ], { duration: 700, easing: 'cubic-bezier(.5,-0.2,.3,1)' }).onfinish = function () { el.remove(); };
  }
  function drawCart() {
    var c = getCart(), keys = Object.keys(c), total = 0, complete = true;
    var rows = keys.map(function (k) {
      var it = c[k], n = priceNumber(it.price);
      if (n === null) complete = false; else total += n * it.qty;
      return '<li class="cart-item"><img src="' + safeUrl(it.img) + '" alt=""><div><b>' + esc(it.name) + '</b><span>' + esc(it.pres) + (it.price ? ' · ' + esc(priceText(it.price)) : '') + '</span>'
        + '<div class="stepper small"><button data-cart="-1" data-key="' + esc(k) + '" aria-label="Quitar uno">' + icon('minus', 14) + '</button><output>' + it.qty + '</output><button data-cart="1" data-key="' + esc(k) + '" aria-label="Agregar uno">' + icon('plus', 14) + '</button></div></div>'
        + '<button class="link-btn" data-remove="' + esc(k) + '">Quitar</button></li>';
    }).join('');
    var message = 'Hola, quiero hacer un pedido:\n' + keys.map(function (k) {
      var it = c[k];
      return '- ' + it.name + (it.pres ? ' (' + it.pres + ')' : '') + ' x' + it.qty + (it.price ? ' - ' + priceText(it.price) : '');
    }).join('\n') + (total ? '\n\nTotal' + (complete ? '' : ' parcial') + ': ' + total + ' Bs' : '') + '\n\n¡Gracias!';
    document.getElementById('drawer').innerHTML = '<header><h2>Tu pedido</h2><button class="icon-btn" data-close aria-label="Cerrar">' + icon('close') + '</button></header>'
      + (keys.length
        ? '<ul>' + rows + '</ul><footer>' + (total ? '<div class="total"><span>Total' + (complete ? '' : ' parcial') + '</span><b>' + total + ' Bs</b></div>' : '') + '<a class="btn btn-wa btn-block" target="_blank" rel="noopener" href="' + waLink(message) + '">' + icon('chat', 18) + ' Enviar pedido por WhatsApp</a></footer>'
        : '<div class="empty">' + icon('bag', 42) + '<p>Todavía no agregaste productos.</p><a class="btn btn-primary" href="/catalogo.html">Ver catálogo</a></div>');
  }
  function openDrawer() { drawCart(); document.body.classList.add('drawer-open'); }
  function closeAll() {
    document.body.classList.remove('drawer-open', 'menu-open');
    var lb = document.querySelector('.lightbox');
    if (lb) lb.remove();
  }

  function toast(msg) {
    var el = document.getElementById('toast');
    el.innerHTML = icon('check', 16) + ' <span>' + esc(msg) + '</span>';
    el.classList.add('show');
    clearTimeout(toast.t);
    toast.t = setTimeout(function () { el.classList.remove('show'); }, 2400);
  }
  function share(p) {
    var url = location.origin + productUrl(p);
    if (navigator.share) navigator.share({ title: p.name, url: url }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { toast('Enlace copiado'); });
  }

  /* ---------- Piezas ---------- */
  function card(p, i) {
    var img = p.images[0];
    return '<article class="card reveal" style="--d:' + ((i || 0) % 8) * 60 + 'ms">'
      + '<a class="card-media" href="' + productUrl(p) + '">' + (img ? '<img src="' + safeUrl(img) + '" alt="' + esc(p.name) + '" loading="lazy">' : icon('leaf', 48))
      + (p.available ? '' : '<span class="tag tag-out">Agotado</span>') + (p.featured && p.available ? '<span class="tag">Destacado</span>' : '')
      + '<span class="card-view">Ver producto ' + icon('arrow', 16) + '</span></a>'
      + '<div class="card-body"><span class="eyebrow">' + esc(p.category) + '</span><h3><a href="' + productUrl(p) + '">' + esc(p.name) + '</a></h3>'
      + '<div class="card-foot"><span class="price">' + fromPrice(p) + '</span>'
      + '<button class="round-btn" data-add="' + esc(p.id) + '"' + (p.available ? '' : ' disabled') + ' aria-label="Agregar ' + esc(p.name) + ' al pedido">' + icon('plus') + '</button></div></div></article>';
  }
  function head(kicker, title, link, linkText) {
    return '<div class="section-head reveal"><div><span class="kicker">' + esc(kicker) + '</span><h2>' + esc(title) + '</h2></div>'
      + (link ? '<a class="text-link" href="' + link + '">' + esc(linkText) + ' ' + icon('arrow', 16) + '</a>' : '') + '</div>';
  }
  function trust() {
    var items = [['leaf', '100% natural', 'Ingredientes de origen vegetal'], ['hand', 'Hecho a mano', 'Producción propia en Bolivia'], ['truck', 'Envíos al país', 'Coordinamos tu entrega'], ['chat', 'Te asesoramos', 'Pedidos directos por WhatsApp']];
    return '<section class="trust">' + items.map(function (t, i) {
      return '<div class="trust-item reveal" style="--d:' + i * 90 + 'ms"><span>' + icon(t[0], 24) + '</span><div><b>' + t[1] + '</b><small>' + t[2] + '</small></div></div>';
    }).join('') + '</section>';
  }
  function marquee(words) {
    if (!words.length) return '';
    var row = words.map(function (w) { return '<span>' + esc(w) + '</span>' + icon('leaf', 16); }).join('');
    return '<div class="marquee" aria-hidden="true"><div>' + row + row + '</div></div>';
  }
  function steps() {
    var s = [['Elige', 'Explora las categorías y agrega lo que te gusta a tu pedido.'], ['Envía', 'Manda tu pedido por WhatsApp con un solo toque.'], ['Recibe', 'Coordinamos el pago y el envío hasta donde estés.']];
    return '<section class="section">' + head('Fácil y rápido', 'Cómo pedir') + '<ol class="steps">' + s.map(function (x, i) {
      return '<li class="reveal" style="--d:' + i * 120 + 'ms"><em>0' + (i + 1) + '</em><h3>' + x[0] + '</h3><p>' + x[1] + '</p></li>';
    }).join('') + '</ol></section>';
  }
  function ctaBand() {
    return '<section class="cta-band reveal"><h2>¿No sabes cuál elegir?</h2><p>Escríbenos y te ayudamos a encontrar el producto ideal para ti.</p><a class="btn btn-gold" target="_blank" rel="noopener" href="' + waLink('Hola, quiero que me asesoren sobre sus productos.') + '">' + icon('chat', 18) + ' Hablar por WhatsApp</a></section>';
  }
  function pick(list, max) {
    var av = list.filter(function (p) { return p.available; });
    var out = av.filter(function (p) { return p.featured; }), seen = {};
    out.forEach(function (p) { seen[p.category] = 1; });
    av.forEach(function (p) { if (out.length < max && !seen[p.category] && out.indexOf(p) < 0) { seen[p.category] = 1; out.push(p); } });
    av.forEach(function (p) { if (out.length < max && out.indexOf(p) < 0) out.push(p); });
    return out.slice(0, max);
  }

  /* ---------- Estructura general ---------- */
  function shell() {
    var brandId = params().get('marca');
    var current = PAGE === 'producto' ? productById(decodeURIComponent(location.pathname.split('/').pop())) : null;
    if (current) brandId = current.brand;
    var brand = brandById(brandId);
    var link = function (href, label, page) { return '<a href="' + href + '"' + (PAGE === page ? ' class="active"' : '') + '>' + label + '</a>'; };
    var menu = DATA.brands.map(function (b) { return '<a href="' + catUrl(b.id) + '">' + icon(b.icon, 18) + ' ' + esc(b.name) + '</a>'; }).join('');
    app.innerHTML = '<div class="progress"></div>'
      + '<header class="nav"><a class="logo" href="/"><img src="/logo-came.png" alt="CAME"></a>'
      + (brand ? '<a class="brand-badge" style="--m:' + esc(brand.color) + '" href="/index.html?marca=' + brand.id + '">' + icon(brand.icon, 14) + ' ' + esc(brand.name) + '</a>' : '')
      + '<nav class="nav-links">' + link('/', 'Inicio', 'home')
      + '<div class="dropdown"><a href="/catalogo.html"' + (PAGE === 'catalogo' || PAGE === 'producto' ? ' class="active"' : '') + '>Productos ' + icon('down', 14) + '</a><div class="dropdown-menu">' + menu + '</div></div>'
      + link('/contacto.html', 'Contacto', 'contacto') + '</nav>'
      + '<button class="cart-btn" id="cart-btn" data-cart-open>' + icon('bag', 18) + '<span>Mi pedido</span><i class="cart-count">0</i></button>'
      + '<button class="icon-btn burger" data-menu aria-label="Menú">' + icon('menu', 24) + '</button></header>'
      + '<main id="main"></main>'
      + '<footer class="footer"><div class="footer-grid"><div><img src="/logo-came.png" alt="CAME"><p>Productos naturales elaborados de forma artesanal en Bolivia.</p></div>'
      + '<div><h4>Marcas</h4>' + DATA.brands.map(function (b) { return '<a href="/index.html?marca=' + b.id + '">' + esc(b.name) + '</a>'; }).join('') + '</div>'
      + '<div><h4>Navegación</h4><a href="/">Inicio</a><a href="/catalogo.html">Catálogo</a><a href="/contacto.html">Contacto</a></div>'
      + '<div><h4>Hablemos</h4><a target="_blank" rel="noopener" href="' + waLink() + '">' + icon('chat', 16) + ' WhatsApp</a><p>Envíos a todo el país</p></div></div>'
      + '<div class="footer-bottom">© ' + new Date().getFullYear() + ' CAME · Todos los derechos reservados</div></footer>'
      + '<div class="overlay" data-close></div><aside class="drawer" id="drawer" aria-label="Tu pedido"></aside>'
      + (PAGE === 'producto' ? '' : '<a class="wa-float" target="_blank" rel="noopener" aria-label="WhatsApp" href="' + waLink('Hola, tengo una consulta.') + '">' + icon('chat', 26) + '</a>')
      + '<div id="toast" role="status"></div>';
  }
  function main() { return document.getElementById('main'); }

  /* ---------- Inicio ---------- */
  function hero(slides) {
    if (!slides.length) return '';
    return '<section class="hero">' + slides.map(function (s, i) {
      var href = safeUrl(s.link) || catUrl(s.brand || DATA.brands[0].id, s.category);
      return '<div class="slide' + (i ? '' : ' active') + '"><div class="slide-bg" style="' + bg(s.image) + '"></div><div class="slide-content">'
        + '<span class="kicker">Catálogo CAME</span><h1>' + esc(s.title) + '</h1><p>' + esc(s.text) + '</p>'
        + '<div class="btn-row"><a class="btn btn-gold" href="' + href + '">' + esc(s.ctaText || 'Ver catálogo') + ' ' + icon('arrow', 18) + '</a><a class="btn btn-glass" href="#marcas">Nuestras marcas</a></div></div></div>';
    }).join('')
      + (slides.length > 1 ? '<div class="hero-nav"><button data-slide="-1" aria-label="Anterior">' + icon('left') + '</button><div class="dots">'
        + slides.map(function (s, i) { return '<button data-dot="' + i + '"' + (i ? '' : ' class="active"') + ' aria-label="Diapositiva ' + (i + 1) + '"></button>'; }).join('')
        + '</div><button data-slide="1" aria-label="Siguiente">' + icon('right') + '</button></div>' : '')
      + '</section>';
  }
  function initHero() {
    var el = document.querySelector('.hero');
    if (!el) return;
    var slides = el.querySelectorAll('.slide'), dots = el.querySelectorAll('[data-dot]'), i = 0, timer, x = null;
    if (slides.length < 2) return;
    function show(n) {
      slides[i].classList.remove('active'); dots[i].classList.remove('active');
      i = (n + slides.length) % slides.length;
      slides[i].classList.add('active'); dots[i].classList.add('active');
    }
    function play() { clearInterval(timer); if (!reduceMotion) timer = setInterval(function () { show(i + 1); }, 6000); }
    el.addEventListener('click', function (e) {
      var s = e.target.closest('[data-slide]'), d = e.target.closest('[data-dot]');
      if (s) { show(i + Number(s.dataset.slide)); play(); }
      if (d) { show(Number(d.dataset.dot)); play(); }
    });
    el.addEventListener('touchstart', function (e) { x = e.touches[0].clientX; }, { passive: true });
    el.addEventListener('touchend', function (e) {
      if (x === null) return;
      var dx = e.changedTouches[0].clientX - x;
      if (Math.abs(dx) > 45) { show(i + (dx < 0 ? 1 : -1)); play(); }
      x = null;
    });
    play();
  }
  function home() {
    var brand = brandById(params().get('marca'));
    if (brand) return brandHome(brand);
    var cats = [];
    DATA.brands.forEach(function (b) { b.categories.forEach(function (c) { cats.push(c.name); }); });
    var brandCards = DATA.brands.map(function (b, i) {
      var n = productsOf(b.id).length;
      return '<a class="brand-card reveal" style="--m:' + esc(b.color) + ';--d:' + i * 90 + 'ms" href="/index.html?marca=' + b.id + '"><div class="brand-bg" style="' + bg(b.cover) + '"></div>'
        + '<span class="brand-icon">' + icon(b.icon, 28) + '</span><div><h3>' + esc(b.name) + '</h3><p>' + esc(b.tagline) + '</p><span class="brand-meta">' + (n ? n + ' productos' : 'Muy pronto') + ' ' + icon('arrow', 16) + '</span></div></a>';
    }).join('');
    var first = DATA.brands[0];
    main().innerHTML = hero(DATA.slides) + marquee(cats) + trust()
      + '<section class="section" id="marcas">' + head('Nuestras marcas', 'Cuidado para cada momento') + '<div class="brand-grid">' + brandCards + '</div></section>'
      + '<section class="stats reveal"><div><b data-count="' + DATA.products.length + '">0</b><span>productos</span></div><div><b data-count="' + cats.length + '">0</b><span>categorías</span></div><div><b data-count="' + DATA.brands.length + '">0</b><span>marcas propias</span></div></section>'
      + '<section class="section">' + head('Lo más buscado', 'Productos destacados', catUrl(first.id), 'Ver todo el catálogo') + '<div class="grid">' + pick(DATA.products, 8).map(card).join('') + '</div></section>'
      + steps() + ctaBand();
    initHero();
  }
  function brandHome(b) {
    var list = productsOf(b.id);
    var title = b.logo ? '<img class="brand-logo" src="' + safeUrl(b.logo) + '" alt="' + esc(b.fullName || b.name) + '">' : '<span class="brand-icon big">' + icon(b.icon, 40) + '</span><h1>' + esc(b.fullName || b.name) + '</h1>';
    var intro = '<section class="brand-hero" style="--m:' + esc(b.color) + '"><i></i><i></i><i></i><div class="rise">' + title + '<p>' + esc(b.tagline) + '</p>'
      + (list.length ? '<a class="btn btn-primary" href="' + catUrl(b.id) + '">Ver catálogo ' + icon('arrow', 18) + '</a>' : '') + '</div></section>';
    if (!list.length) {
      main().innerHTML = intro + '<section class="section center reveal"><h2>Muy pronto</h2><p class="muted">Estamos preparando el catálogo de esta marca.</p><a class="btn btn-primary" href="/">Ver otras marcas</a></section>';
      return;
    }
    var cats = b.categories.map(function (c, i) {
      var n = list.filter(function (p) { return p.category === c.name; }).length;
      return '<a class="cat-card reveal" style="--d:' + (i % 5) * 70 + 'ms" href="' + catUrl(b.id, c.name) + '"><div style="' + bg(c.image) + '"></div><span><b>' + esc(c.name) + '</b><small>' + (n ? n + (n === 1 ? ' producto' : ' productos') : 'Muy pronto') + '</small></span></a>';
    }).join('');
    main().innerHTML = intro + trust()
      + '<section class="section">' + head('Explora', 'Compra por categoría') + '<div class="cat-grid">' + cats + '</div></section>'
      + '<section class="section">' + head('Selección', 'Productos destacados', catUrl(b.id), 'Ver todos') + '<div class="grid">' + pick(list, 8).map(card).join('') + '</div></section>'
      + steps() + ctaBand();
  }

  /* ---------- Catálogo ---------- */
  function catalog() {
    var q = params();
    // Los enlaces antiguos compartidos llevaban ?producto=
    if (q.get('producto') && productById(q.get('producto'))) return location.replace('/p/' + encodeURIComponent(q.get('producto')));
    var brand = brandById(q.get('marca')) || DATA.brands[0];
    var cat = q.get('cat') || '';
    var list = productsOf(brand.id);
    main().innerHTML = '<section class="page-head" style="--m:' + esc(brand.color) + '"><div class="rise"><span class="kicker">Catálogo</span><h1>' + esc(brand.fullName || brand.name) + '</h1><p>' + esc(brand.tagline) + '</p></div></section>'
      + '<div class="tabs">' + DATA.brands.map(function (b) { return '<a' + (b.id === brand.id ? ' class="active"' : '') + ' href="' + catUrl(b.id) + '">' + icon(b.icon, 16) + ' ' + esc(b.name) + '</a>'; }).join('') + '</div>'
      + '<div class="toolbar"><label class="search">' + icon('search', 18) + '<input id="q" type="search" placeholder="Buscar producto..." aria-label="Buscar producto"></label>'
      + '<select id="sort" aria-label="Ordenar"><option value="">Recomendados</option><option value="az">Nombre A-Z</option><option value="low">Menor precio</option><option value="high">Mayor precio</option></select>'
      + '<div class="chips" id="chips">' + [''].concat(brand.categories.map(function (c) { return c.name; })).map(function (c) {
        return '<button class="chip' + (c === cat ? ' active' : '') + '" data-cat="' + esc(c) + '">' + esc(c || 'Todos') + '</button>';
      }).join('') + '</div></div>'
      + '<section class="section"><p class="muted" id="count"></p><div class="grid" id="grid"></div></section>';

    var input = document.getElementById('q'), sort = document.getElementById('sort');
    function draw() {
      var term = plain(input.value.trim());
      var out = list.filter(function (p) { return (!cat || p.category === cat) && (!term || plain(p.name + ' ' + p.description + ' ' + p.category).indexOf(term) > -1); });
      var min = function (p) { var n = p.variants.map(function (v) { return priceNumber(v.price); }).filter(function (x) { return x !== null; }); return n.length ? Math.min.apply(null, n) : 1e9; };
      if (sort.value === 'az') out.sort(function (a, b) { return a.name.localeCompare(b.name); });
      if (sort.value === 'low') out.sort(function (a, b) { return min(a) - min(b); });
      if (sort.value === 'high') out.sort(function (a, b) { return (min(b) % 1e9) - (min(a) % 1e9); });
      document.getElementById('count').textContent = out.length + (out.length === 1 ? ' producto' : ' productos');
      var grid = document.getElementById('grid');
      grid.innerHTML = out.length ? out.map(card).join('') : '<div class="empty">' + icon('search', 40) + '<p>' + (list.length ? 'No encontramos productos con esa búsqueda.' : 'Muy pronto verás productos aquí.') + '</p></div>';
      reveal(grid);
    }
    input.addEventListener('input', draw);
    sort.addEventListener('change', draw);
    document.getElementById('chips').addEventListener('click', function (e) {
      var b = e.target.closest('[data-cat]');
      if (!b) return;
      cat = b.dataset.cat;
      Array.prototype.forEach.call(this.children, function (c) { c.classList.toggle('active', c === b); });
      history.replaceState(null, '', catUrl(brand.id, cat));
      draw();
    });
    draw();
  }

  /* ---------- Landing de producto ---------- */
  function product() {
    var p = productById(decodeURIComponent(location.pathname.split('/').pop()));
    if (!p) {
      main().innerHTML = '<section class="section center notfound"><h1>Producto no disponible</h1><p class="muted">Puede que se haya movido o eliminado.</p><a class="btn btn-primary" href="/catalogo.html">Ver catálogo</a></section>';
      return;
    }
    var b = brandById(p.brand), sel = 0, qty = 1;
    var sentences = String(p.description || '').match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [];
    var lead = (sentences[0] || '').trim();
    var benefits = (p.benefits || []).filter(Boolean);
    var related = productsOf(p.brand).filter(function (x) { return x.id !== p.id && x.category === p.category; });
    if (related.length < 4) related = related.concat(productsOf(p.brand).filter(function (x) { return x.id !== p.id && x.category !== p.category; }));
    var images = p.images.length ? p.images : [];
    var faq = [['¿Cómo hago mi pedido?', 'Toca "Pedir por WhatsApp" o agrega varios productos a tu pedido y envíalos juntos en un solo mensaje.'], ['¿Hacen envíos?', 'Sí, enviamos a todo el país. Coordinamos el costo y la forma de entrega por WhatsApp.'], ['¿Venden por mayor?', 'Sí. Escríbenos y te pasamos las condiciones.']];

    main().innerHTML = '<nav class="crumbs"><a href="/">Inicio</a>' + icon('right', 14) + '<a href="' + catUrl(b.id) + '">' + esc(b.name) + '</a>' + icon('right', 14) + '<a href="' + catUrl(b.id, p.category) + '">' + esc(p.category) + '</a></nav>'
      + '<section class="product" style="--m:' + esc(b.color) + '">'
      + '<div class="gallery slide-left"><button class="stage" data-zoom aria-label="Ampliar foto">' + (images.length ? '<img id="main-img" src="' + safeUrl(images[0]) + '" alt="' + esc(p.name) + '">' : icon('leaf', 80)) + (images.length ? '<span class="zoom-hint">' + icon('zoom', 18) + ' Ampliar</span>' : '') + '</button>'
      + (images.length > 1 ? '<div class="thumbs">' + images.map(function (u, i) { return '<button data-thumb="' + i + '"' + (i ? '' : ' class="active"') + '><img src="' + safeUrl(u) + '" alt="Foto ' + (i + 1) + '"></button>'; }).join('') + '</div>' : '') + '</div>'
      + '<div class="info rise"><span class="kicker">' + esc(b.name) + ' · ' + esc(p.category) + '</span><h1>' + esc(p.name) + '</h1>'
      + '<p class="lead">' + esc(lead) + '</p>'
      + '<div class="price-line"><strong id="price"></strong><span class="stock ' + (p.available ? 'ok' : 'no') + '">' + (p.available ? 'Disponible' : 'Agotado') + '</span></div>'
      + (p.variants.length > 1 || p.variants[0].label ? '<div class="field"><span>Presentación</span><div class="variants">' + p.variants.map(function (v, i) { return '<button data-variant="' + i + '"' + (i ? '' : ' class="active"') + '>' + esc(v.label || 'Opción ' + (i + 1)) + (p.variants.length > 1 && v.price ? '<small>' + esc(priceText(v.price)) + '</small>' : '') + '</button>'; }).join('') + '</div></div>' : '')
      + '<div class="buy"><div class="stepper"><button data-qty="-1" aria-label="Menos">' + icon('minus', 16) + '</button><output id="qty">1</output><button data-qty="1" aria-label="Más">' + icon('plus', 16) + '</button></div>'
      + '<button class="btn btn-primary grow" data-buy' + (p.available ? '' : ' disabled') + '>' + icon('bag', 18) + ' Agregar al pedido</button></div>'
      + '<a class="btn btn-wa btn-block" id="order-now" target="_blank" rel="noopener">' + icon('chat', 18) + (p.available ? ' Pedir por WhatsApp' : ' Consultar disponibilidad') + '</a>'
      + '<button class="text-link share" data-share>' + icon('share', 16) + ' Compartir este producto</button>'
      + '<ul class="assurances"><li>' + icon('leaf', 18) + ' Ingredientes naturales</li><li>' + icon('hand', 18) + ' Hecho a mano en Bolivia</li><li>' + icon('truck', 18) + ' Envíos a todo el país</li></ul></div></section>'
      + (benefits.length ? '<section class="section">' + head('Por qué te va a gustar', 'Beneficios') + '<div class="benefits">' + benefits.map(function (t, i) { return '<div class="reveal" style="--d:' + i * 80 + 'ms"><span>' + icon('check', 20) + '</span><p>' + esc(t) + '</p></div>'; }).join('') + '</div></section>' : '')
      + '<section class="section details">'
      + (p.description ? '<article class="reveal"><span class="kicker">Conócelo</span><h2>Sobre este producto</h2><p>' + esc(p.description).replace(/\n+/g, '</p><p>') + '</p></article>' : '')
      + (p.usage ? '<article class="reveal"><span class="kicker">Paso a paso</span><h2>Modo de uso</h2><p>' + esc(p.usage).replace(/\n/g, '<br>') + '</p></article>' : '')
      + (p.ingredients ? '<article class="reveal"><span class="kicker">Transparencia</span><h2>Ingredientes</h2><p>' + esc(p.ingredients).replace(/\n/g, '<br>') + '</p></article>' : '')
      + '</section>'
      + steps()
      + '<section class="section faq">' + head('Dudas comunes', 'Preguntas frecuentes') + faq.map(function (f) { return '<details class="reveal"><summary>' + f[0] + icon('down', 18) + '</summary><p>' + f[1] + '</p></details>'; }).join('') + '</section>'
      + (related.length ? '<section class="section">' + head('También te puede gustar', 'Productos relacionados', catUrl(b.id, p.category), 'Ver categoría') + '<div class="grid">' + related.slice(0, 4).map(card).join('') + '</div></section>' : '')
      + '<div class="buybar"><div><b>' + esc(p.name) + '</b><span id="bar-price"></span></div><button class="btn btn-primary" data-buy' + (p.available ? '' : ' disabled') + '>' + (p.available ? 'Agregar' : 'Agotado') + '</button></div>';

    function update() {
      var v = p.variants[sel];
      var text = v.price ? priceText(v.price) : 'Consultar precio';
      document.getElementById('price').textContent = text;
      document.getElementById('bar-price').textContent = (v.label ? v.label + ' · ' : '') + text;
      document.getElementById('order-now').href = waLink('Hola, quiero ' + (p.available ? 'pedir' : 'consultar por') + ': ' + p.name + (v.label ? ' (' + v.label + ')' : '') + ' x' + qty + (v.price ? ' - ' + priceText(v.price) : '') + '\n' + location.origin + productUrl(p));
      document.getElementById('qty').textContent = qty;
    }
    main().addEventListener('click', function (e) {
      var t;
      if ((t = e.target.closest('[data-variant]'))) {
        sel = Number(t.dataset.variant);
        Array.prototype.forEach.call(t.parentNode.children, function (c) { c.classList.toggle('active', c === t); });
        update();
      } else if ((t = e.target.closest('[data-qty]'))) {
        qty = Math.max(1, Math.min(99, qty + Number(t.dataset.qty)));
        update();
      } else if ((t = e.target.closest('[data-thumb]'))) {
        var img = document.getElementById('main-img');
        img.src = images[Number(t.dataset.thumb)];
        img.classList.remove('swap'); void img.offsetWidth; img.classList.add('swap');
        Array.prototype.forEach.call(t.parentNode.children, function (c) { c.classList.toggle('active', c === t); });
      } else if ((t = e.target.closest('[data-buy]'))) {
        addToCart(p, sel, qty, document.getElementById('main-img') || t);
      } else if (e.target.closest('[data-share]')) {
        share(p);
      } else if (e.target.closest('[data-zoom]') && images.length) {
        var lb = document.createElement('div');
        lb.className = 'lightbox';
        lb.innerHTML = '<button class="icon-btn" aria-label="Cerrar">' + icon('close', 26) + '</button><img src="' + document.getElementById('main-img').getAttribute('src').replace(/"/g, '&quot;') + '" alt="">';
        lb.addEventListener('click', function (ev) {
          if (ev.target.tagName === 'IMG') lb.classList.toggle('zoomed');
          else lb.remove();
        });
        document.body.appendChild(lb);
      }
    });
    update();
    var buy = document.querySelector('.buy'), bar = document.querySelector('.buybar');
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { bar.classList.toggle('show', !en[0].isIntersecting && en[0].boundingClientRect.top < 0); }).observe(buy);
    }
  }

  /* ---------- Contacto ---------- */
  function contact() {
    main().innerHTML = '<section class="page-head"><div class="rise"><span class="kicker">Contacto</span><h1>Hablemos</h1><p>Consultas, pedidos especiales y compras por mayor.</p></div></section>'
      + '<section class="section"><div class="contact-grid">'
      + [['chat', 'Escríbenos', 'La forma más rápida de atenderte es por WhatsApp.', '<a class="btn btn-wa" target="_blank" rel="noopener" href="' + waLink('Hola, tengo una consulta.') + '">Abrir WhatsApp</a>'],
        ['bag', 'Arma tu pedido', 'Elige tus productos y envíalos todos en un solo mensaje.', '<a class="btn btn-primary" href="/catalogo.html">Ver catálogo</a>'],
        ['truck', 'Envíos', 'Enviamos a todo el país. Coordinamos contigo la entrega.', '<a class="text-link" target="_blank" rel="noopener" href="' + waLink('Hola, quiero consultar por un envío.') + '">Consultar envío</a>']]
        .map(function (c, i) { return '<div class="reveal" style="--d:' + i * 100 + 'ms"><span>' + icon(c[0], 28) + '</span><h3>' + c[1] + '</h3><p>' + c[2] + '</p>' + c[3] + '</div>'; }).join('')
      + '</div></section>' + trust();
  }

  /* ---------- Animaciones ---------- */
  var observer = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      Array.prototype.forEach.call(en.target.querySelectorAll('[data-count]'), countUp);
      observer.unobserve(en.target);
    });
  }, { threshold: 0.08 }) : null;
  function reveal(root) {
    Array.prototype.forEach.call(root.querySelectorAll('.reveal:not(.in)'), function (el) {
      if (observer) observer.observe(el); else el.classList.add('in');
    });
  }
  function countUp(el) {
    var end = Number(el.dataset.count), start = null;
    if (reduceMotion) { el.textContent = end; return; }
    requestAnimationFrame(function step(t) {
      start = start || t;
      var k = Math.min((t - start) / 1400, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    });
  }

  function start() {
    shell();
    ({ home: home, catalogo: catalog, producto: product, contacto: contact }[PAGE] || home)();
    drawCount();
    reveal(app);

    document.addEventListener('click', function (e) {
      var t;
      if (e.target.closest('[data-cart-open]')) openDrawer();
      else if (e.target.closest('[data-close]')) closeAll();
      else if (e.target.closest('[data-menu]')) document.body.classList.toggle('menu-open');
      else if ((t = e.target.closest('[data-add]'))) {
        var p = productById(t.dataset.add);
        if (p) addToCart(p, 0, 1, t.closest('.card'));
      } else if ((t = e.target.closest('[data-cart]'))) {
        var c = getCart(), k = t.dataset.key;
        if (c[k]) { c[k].qty += Number(t.dataset.cart); if (c[k].qty < 1) delete c[k]; setCart(c); drawCart(); }
      } else if ((t = e.target.closest('[data-remove]'))) {
        var cart = getCart(); delete cart[t.dataset.remove]; setCart(cart); drawCart();
      } else if (e.target.closest('.nav-links a')) document.body.classList.remove('menu-open');
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });
    // Las fotos que fallen muestran un fondo neutro en lugar de un icono roto.
    document.addEventListener('error', function (e) { if (e.target.tagName === 'IMG') e.target.classList.add('broken'); }, true);

    var onScroll = function () {
      var h = document.documentElement.scrollHeight - innerHeight;
      document.querySelector('.nav').classList.toggle('scrolled', scrollY > 10);
      document.querySelector('.progress').style.transform = 'scaleX(' + (h > 0 ? scrollY / h : 0) + ')';
      document.body.classList.toggle('past-fold', scrollY > 500);
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    if (location.hash) { var el = document.querySelector(location.hash); if (el) el.scrollIntoView(); }
  }

  app.innerHTML = '<div class="loader"><img src="/logo-came.png" alt="CAME"><i></i></div>';
  fetch('/api/catalog')
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .catch(function () { return fetch('/data/catalog.json').then(function (r) { return r.json(); }); })
    .then(function (d) { DATA = d; start(); })
    .catch(function (e) {
      console.error(e);
      app.innerHTML = '<div class="loader"><p>No se pudo cargar el catálogo. Revisa tu conexión y recarga la página.</p></div>';
    });
})();
