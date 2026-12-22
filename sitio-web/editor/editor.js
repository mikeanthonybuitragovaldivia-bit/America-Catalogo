(function () {
  'use strict';

  var root = document.getElementById('root');
  var token = localStorage.getItem('cameEditorToken') || '';
  var DATA = null;
  var view = location.hash.slice(1) || 'productos';
  var filters = { q: '', brand: '', category: '', status: '' };
  var sheet = null; // formulario abierto

  var ICONS = {
    box: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.700 5 8.700-5"/><path d="M12 22V12"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.500"/><rect x="14" y="3" width="7" height="7" rx="1.500"/><rect x="14" y="14" width="7" height="7" rx="1.500"/><rect x="3" y="14" width="7" height="7" rx="1.500"/>',
    tag: '<path d="M12.590 2.590A2 2 0 0 0 11.170 2H4a2 2 0 0 0-2 2v7.170a2 2 0 0 0 .590 1.420l8.700 8.700a2.400 2.400 0 0 0 3.420 0l6.580-6.580a2.400 2.400 0 0 0 0-3.420z"/><circle cx="7.500" cy="7.500" r=".8"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.100-3.100a2 2 0 0 0-2.800 0L6 21"/>',
    gear: '<path d="M4 21v-7"/><path d="M4 10V3"/><path d="M12 21v-9"/><path d="M12 8V3"/><path d="M20 21v-5"/><path d="M20 12V3"/><path d="M2 14h4"/><path d="M10 8h4"/><path d="M18 16h4"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    edit: '<path d="M12 20h9"/><path d="M16.500 3.500a2.120 2.120 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M10 11v6"/><path d="M14 11v6"/>',
    copy: '<rect x="8" y="8" width="14" height="14" rx="2"/><path d="M4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2"/>',
    eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    up: '<path d="m18 15-6-6-6 6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.300-4.300"/>',
    star: '<path d="M12 2l3.090 6.260L22 9.270l-5 4.870 1.180 6.880L12 17.770l-6.180 3.250L7 14.140 2 9.270l6.910-1.010z"/>',
    camera: '<path d="M14.500 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.500-3z"/><circle cx="12" cy="13" r="3"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>'
  };
  function icon(n, s) { return '<svg width="' + (s || 20) + '" height="' + (s || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[n] + '</svg>'; }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function plain(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function slug(s) { return plain(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'item'; }
  function unique(base, taken) { var id = base, n = 2; while (taken.indexOf(id) > -1) id = base + '-' + n++; return id; }
  function brandById(id) { return DATA.brands.filter(function (b) { return b.id === id; })[0]; }
  function thumb(u) { return u ? '<img src="' + esc(u) + '" alt="" loading="lazy">' : '<span class="noimg">' + icon('image', 22) + '</span>'; }

  function toast(msg, opts) {
    var el = document.getElementById('toast');
    opts = opts || {};
    el.className = 'show' + (opts.error ? ' error' : '');
    el.innerHTML = '<span>' + esc(msg) + '</span>' + (opts.undo ? '<button>Deshacer</button>' : '');
    if (opts.undo) el.querySelector('button').onclick = function () { el.className = ''; opts.undo(); };
    clearTimeout(toast.t);
    toast.t = setTimeout(function () { el.className = ''; }, opts.undo ? 7000 : 3500);
  }

  /* ---------- Servidor ---------- */
  function api(url, method, body) {
    return fetch(url, {
      method: method || 'GET',
      cache: 'no-store',
      headers: Object.assign({ Authorization: 'Bearer ' + token }, body ? { 'Content-Type': 'application/json' } : {}),
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok) {
          var e = new Error(j.error || 'Error ' + r.status);
          e.status = r.status;
          throw e;
        }
        return j;
      });
    }, function () { throw new Error('Sin conexión. Revisa tu internet.'); });
  }

  /* ---------- Cambios hechos desde otra sesión ---------- */
  function names(list) {
    var n = list.slice(0, 3).map(function (p) { return '"' + p.name + '"'; }).join(', ');
    return list.length > 3 ? n + ' y ' + (list.length - 3) + ' más' : n;
  }
  function differences(a, b) {
    function map(d) { var m = {}; d.products.forEach(function (p) { m[p.id] = p; }); return m; }
    var before = map(a), after = map(b), out = [];
    var added = b.products.filter(function (p) { return !before[p.id]; });
    var removed = a.products.filter(function (p) { return !after[p.id]; });
    var changed = b.products.filter(function (p) { return before[p.id] && JSON.stringify(before[p.id]) !== JSON.stringify(p); });
    if (added.length) out.push('Agregó ' + names(added));
    if (removed.length) out.push('Eliminó ' + names(removed));
    if (changed.length) out.push('Modificó ' + names(changed));
    if (JSON.stringify([a.brands, a.slides, a.settings]) !== JSON.stringify([b.brands, b.slides, b.settings])) out.push('Cambió marcas, categorías, portada o ajustes');
    return out;
  }
  function notice(lines) {
    var el = document.getElementById('notice');
    if (!el) {
      el = document.createElement('div');
      el.id = 'notice';
      el.setAttribute('role', 'alert');
      document.body.appendChild(el);
    }
    el.innerHTML = '<b>Otra persona hizo cambios</b>' + lines.map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') + '<button class="btn primary">Entendido</button>';
    el.querySelector('button').onclick = function () { el.remove(); };
  }
  // Muestra la versión nueva sin perder lo que se está escribiendo en la pantalla.
  function receive(d) {
    if (!DATA || d.version <= DATA.version) return false;
    var lines = differences(DATA, d);
    var open = sheet && sheet.productId;
    if (open) {
      var mine = DATA.products.filter(function (p) { return p.id === open; })[0];
      var theirs = d.products.filter(function (p) { return p.id === open; })[0];
      if (!theirs) lines.unshift('Ojo: eliminó el producto que tienes abierto. No se podrá guardar.');
      else if (JSON.stringify(mine) !== JSON.stringify(theirs)) lines.unshift('Ojo: modificó el producto que tienes abierto. Si guardas, queda tu versión.');
    }
    var a = document.activeElement;
    var keep = a && a.tagName === 'INPUT' && root.contains(a) && a.type !== 'checkbox' && a.type !== 'file' ? { sel: a.id ? '#' + a.id : 'input[name="' + a.name + '"]', value: a.value } : null;
    DATA = d;
    render();
    var again = keep && root.querySelector(keep.sel);
    if (again) { again.value = keep.value; again.focus(); }
    if (lines.length) notice(lines);
    return true;
  }
  // Revisa la copia pública (no gasta del cupo limitado del almacén); solo si hay algo más nuevo pide la versión exacta.
  var checking = false;
  function check(direct) {
    if (!DATA || !token || saving || checking || document.hidden) return;
    checking = true;
    (direct ? Promise.resolve({ version: Infinity }) : api('/api/catalog')).then(function (d) {
      if (d.version > DATA.version) return api('/api/catalog?fresh=1').then(function (f) { if (!saving) receive(f); });
    }).catch(function () {}).then(function () { checking = false; });
  }
  setInterval(check, 45000);
  addEventListener('focus', function () { check(); });
  document.addEventListener('visibilitychange', function () { check(); });
  // Otra pestaña del mismo navegador: se sabe al instante.
  addEventListener('storage', function (e) { if (e.key === 'cameEditorSaved') check(true); });

  // Aplica un cambio, lo publica y permite deshacerlo.
  var saving = false;
  function commit(change, message, undoable) {
    if (saving) { toast('Espera, se está guardando el cambio anterior', { error: true }); return Promise.resolve(false); }
    var before = clone(DATA), next = clone(DATA);
    if (change(next) === false) return Promise.resolve(false);
    saving = true;
    document.body.classList.add('saving');
    return api('/api/catalog', 'PUT', { catalog: next, baseVersion: before.version }).then(function (r) {
      next.version = r.version;
      DATA = next;
      render();
      localStorage.setItem('cameEditorSaved', String(r.version));
      toast(message, undoable === false ? {} : {
        undo: function () {
          if (DATA.version !== r.version) return toast('Ya no se puede deshacer: hay cambios más recientes', { error: true });
          commit(function (d) {
            d.settings = before.settings; d.brands = before.brands; d.products = before.products; d.slides = before.slides;
          }, 'Cambio deshecho', false);
        }
      });
      return true;
    }).catch(function (e) {
      if (e.status === 401) { logout(); }
      if (e.status === 409) {
        // Los datos cambiaron en otro dispositivo: se traen solos, sin recargar la página.
        return api('/api/catalog?fresh=1').then(function (d) {
          receive(d);
          toast('No se guardó todavía. Vuelve a intentarlo.', { error: true });
          return false;
        }).catch(function () { toast(e.message, { error: true }); return false; });
      }
      toast(e.message, { error: true });
      return false;
    }).then(function (ok) {
      saving = false;
      document.body.classList.remove('saving');
      return ok;
    });
  }

  /* ---------- Fotos ---------- */
  // Reduce la foto en el teléfono o la PC antes de subirla (más rápido y ahorra espacio).
  function compress(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var k = Math.min(1, 1400 / Math.max(img.width, img.height));
        var c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        var g = c.getContext('2d');
        g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
        g.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = function () { reject(new Error('No se pudo leer la foto "' + file.name + '"')); };
      img.src = url;
    });
  }
  function upload(file) { return compress(file).then(function (data) { return api('/api/upload', 'POST', { data: data }); }).then(function (r) { return r.url; }); }

  /* ---------- Acceso ---------- */
  function logout() { token = ''; localStorage.removeItem('cameEditorToken'); closeSheet(true); renderLogin(); }
  function renderLogin(problem) {
    root.innerHTML = '<div class="login"><form><img src="/logo-came.png" alt="CAME"><h1>Editor de la tienda</h1>'
      + (problem === 'setup'
        ? '<p class="notice">El editor todavía no tiene contraseña. Agrega la variable <b>EDITOR_PASSWORD</b> en Vercel y vuelve a publicar.</p>'
        : '<p>Escribe tu contraseña para administrar productos y categorías.</p><label class="field"><span>Contraseña</span><input type="password" name="password" autocomplete="current-password" required></label><p class="error-text" role="alert"></p><button class="btn primary block">Entrar</button>')
      + '<a href="/">Volver a la tienda</a></form></div>';
    var form = root.querySelector('form');
    form.onsubmit = function (e) {
      e.preventDefault();
      var btn = form.querySelector('button');
      btn.disabled = true; btn.textContent = 'Entrando…';
      api('/api/login', 'POST', { password: form.password.value }).then(function (r) {
        token = r.token;
        localStorage.setItem('cameEditorToken', token);
        load();
      }).catch(function (err) {
        btn.disabled = false; btn.textContent = 'Entrar';
        form.querySelector('.error-text').textContent = err.message;
      });
    };
  }
  function load() {
    root.innerHTML = '<div class="boot"><i></i>Cargando tu tienda…</div>';
    api('/api/login').then(function () { return api('/api/catalog?fresh=1'); }).then(function (d) {
      DATA = d; render();
    }).catch(function (e) {
      if (e.status === 503) return renderLogin('setup');
      if (e.status === 401) return renderLogin();
      root.innerHTML = '<div class="boot">' + esc(e.message) + '<button class="btn primary">Reintentar</button></div>';
      root.querySelector('button').onclick = load;
    });
  }

  /* ---------- Vistas ---------- */
  var TABS = [['productos', 'Productos', 'box'], ['categorias', 'Categorías', 'grid'], ['marcas', 'Marcas', 'tag'], ['portada', 'Portada', 'image'], ['ajustes', 'Ajustes', 'gear']];
  function render() {
    if (!TABS.some(function (t) { return t[0] === view; })) view = 'productos';
    var title = TABS.filter(function (t) { return t[0] === view; })[0][1];
    var y = window.scrollY;
    root.innerHTML = '<aside class="side"><img src="/logo-came.png" alt="CAME"><nav>' + TABS.map(function (t) {
      return '<button data-view="' + t[0] + '"' + (t[0] === view ? ' class="active" aria-current="page"' : '') + '>' + icon(t[2], 22) + '<span>' + t[1] + '</span></button>';
    }).join('') + '</nav><a class="side-link" href="/" target="_blank" rel="noopener">' + icon('eye') + ' Ver tienda</a></aside>'
      + '<main><header class="top"><h1>' + title + '</h1><span class="status"></span><a class="btn ghost only-mobile" href="/" target="_blank" rel="noopener" aria-label="Ver tienda">' + icon('eye') + '</a>'
      + (view === 'productos' ? '<button class="btn primary only-desktop" data-act="new-product">' + icon('plus') + ' Nuevo producto</button>' : '')
      + (view === 'marcas' ? '<button class="btn primary only-desktop" data-act="new-brand">' + icon('plus') + ' Nueva marca</button>' : '')
      + (view === 'portada' ? '<button class="btn primary only-desktop" data-act="new-slide">' + icon('plus') + ' Nueva diapositiva</button>' : '')
      + '</header><div class="content" id="content"></div></main>'
      + ({ productos: 'new-product', marcas: 'new-brand', portada: 'new-slide' }[view] ? '<button class="fab only-mobile" data-act="' + { productos: 'new-product', marcas: 'new-brand', portada: 'new-slide' }[view] + '" aria-label="Agregar">' + icon('plus', 28) + '</button>' : '');
    ({ productos: viewProducts, categorias: viewCategories, marcas: viewBrands, portada: viewSlides, ajustes: viewSettings })[view]();
    window.scrollTo(0, y);
  }
  function content() { return document.getElementById('content'); }

  function options(list, selected, first) {
    return (first ? '<option value="">' + esc(first) + '</option>' : '') + list.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === selected ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('');
  }
  function brandOptions() { return DATA.brands.map(function (b) { return [b.id, b.name]; }); }

  function viewProducts() {
    var brand = brandById(filters.brand);
    var out = DATA.products.filter(function (p) { return !p.available; }).length;
    var noimg = DATA.products.filter(function (p) { return !p.images.length; }).length;
    content().innerHTML = '<div class="summary"><div><b>' + DATA.products.length + '</b>productos</div><div><b>' + out + '</b>agotados</div><div><b>' + noimg + '</b>sin foto</div></div>'
      + '<div class="filters"><label class="search">' + icon('search', 18) + '<input type="search" id="q" placeholder="Buscar por nombre…" value="' + esc(filters.q) + '"></label>'
      + '<select id="f-brand" aria-label="Marca">' + options(brandOptions(), filters.brand, 'Todas las marcas') + '</select>'
      + (brand ? '<select id="f-cat" aria-label="Categoría">' + options(brand.categories.map(function (c) { return [c.name, c.name]; }), filters.category, 'Todas las categorías') + '</select>' : '')
      + '<select id="f-status" aria-label="Estado">' + options([['on', 'Disponibles'], ['off', 'Agotados'], ['featured', 'Destacados'], ['noimg', 'Sin foto']], filters.status, 'Cualquier estado') + '</select></div>'
      + '<p class="count" id="count"></p><ul class="rows" id="rows"></ul>';
    var limit = 40;
    function draw() {
      var q = plain(filters.q);
      var list = DATA.products.filter(function (p) {
        return (!q || plain(p.name).indexOf(q) > -1) && (!filters.brand || p.brand === filters.brand) && (!filters.category || p.category === filters.category)
          && (!filters.status || (filters.status === 'on' && p.available) || (filters.status === 'off' && !p.available) || (filters.status === 'featured' && p.featured) || (filters.status === 'noimg' && !p.images.length));
      });
      document.getElementById('count').textContent = list.length + (list.length === 1 ? ' resultado' : ' resultados');
      document.getElementById('rows').innerHTML = list.length ? list.slice(0, limit).map(function (p) {
        var b = brandById(p.brand);
        var price = p.variants.map(function (v) { return v.price; }).filter(Boolean).join(' · ') || 'Sin precio';
        return '<li class="row" data-id="' + esc(p.id) + '"><button class="row-main" data-act="edit-product">' + thumb(p.images[0]) + '<span><b>' + esc(p.name) + '</b><small>' + esc(b.name) + ' · ' + esc(p.category || 'Sin categoría') + '</small><em>' + esc(price) + '</em></span></button>'
          + '<div class="row-actions"><label class="switch" title="Disponible"><input type="checkbox" data-toggle="available"' + (p.available ? ' checked' : '') + '><i></i><span>' + (p.available ? 'Disponible' : 'Agotado') + '</span></label>'
          + '<button class="btn icon' + (p.featured ? ' on' : '') + '" data-act="feature" aria-label="Destacar" title="Destacar en el inicio">' + icon('star') + '</button>'
          + '<button class="btn icon" data-act="duplicate" aria-label="Duplicar" title="Duplicar">' + icon('copy') + '</button>'
          + '<button class="btn icon danger" data-act="delete-product" aria-label="Eliminar" title="Eliminar">' + icon('trash') + '</button></div></li>';
      }).join('') + (list.length > limit ? '<li><button class="btn ghost block" data-more>Mostrar más (' + (list.length - limit) + ')</button></li>' : '')
        : '<li class="empty">' + icon('box', 40) + '<p>No hay productos con estos filtros.</p><button class="btn primary" data-act="new-product">Agregar producto</button></li>';
    }
    document.getElementById('q').oninput = function () { filters.q = this.value; limit = 40; draw(); };
    document.getElementById('f-brand').onchange = function () { filters.brand = this.value; filters.category = ''; render(); };
    document.getElementById('f-status').onchange = function () { filters.status = this.value; draw(); };
    if (brand) document.getElementById('f-cat').onchange = function () { filters.category = this.value; draw(); };
    document.getElementById('rows').onclick = function (e) { if (e.target.closest('[data-more]')) { limit += 40; draw(); } };
    draw();
  }

  var catBrand = '';
  function viewCategories() {
    var b = brandById(catBrand) || DATA.brands[0];
    catBrand = b.id;
    content().innerHTML = '<div class="pills">' + DATA.brands.map(function (x) { return '<button data-catbrand="' + x.id + '"' + (x.id === b.id ? ' class="active"' : '') + '>' + esc(x.name) + '</button>'; }).join('') + '</div>'
      + '<form class="quick" id="new-cat"><input name="name" placeholder="Nombre de la nueva categoría" maxlength="50" required aria-label="Nueva categoría"><button class="btn primary">' + icon('plus') + ' Crear</button></form>'
      + '<ul class="rows">' + (b.categories.length ? b.categories.map(function (c, i) {
        var n = DATA.products.filter(function (p) { return p.brand === b.id && p.category === c.name; }).length;
        return '<li class="row" data-index="' + i + '"><button class="row-main" data-act="edit-cat">' + thumb(c.image) + '<span><b>' + esc(c.name) + '</b><small>' + n + (n === 1 ? ' producto' : ' productos') + '</small></span></button>'
          + '<div class="row-actions"><button class="btn icon" data-act="cat-up" aria-label="Subir"' + (i ? '' : ' disabled') + '>' + icon('up') + '</button>'
          + '<button class="btn icon" data-act="cat-down" aria-label="Bajar"' + (i < b.categories.length - 1 ? '' : ' disabled') + '>' + icon('down') + '</button>'
          + '<button class="btn icon" data-act="edit-cat" aria-label="Editar">' + icon('edit') + '</button>'
          + '<button class="btn icon danger" data-act="delete-cat" aria-label="Eliminar">' + icon('trash') + '</button></div></li>';
      }).join('') : '<li class="empty">' + icon('grid', 40) + '<p>Esta marca no tiene categorías. Crea la primera arriba.</p></li>') + '</ul>';
    document.getElementById('new-cat').onsubmit = function (e) {
      e.preventDefault();
      var name = this.elements.name.value.trim();
      if (!name) return;
      if (b.categories.some(function (c) { return plain(c.name) === plain(name); })) return toast('Esa categoría ya existe', { error: true });
      commit(function (d) { d.brands.filter(function (x) { return x.id === b.id; })[0].categories.push({ name: name, image: '' }); }, 'Categoría creada');
    };
  }

  function viewBrands() {
    content().innerHTML = '<ul class="cards">' + DATA.brands.map(function (b) {
      var n = DATA.products.filter(function (p) { return p.brand === b.id; }).length;
      return '<li data-id="' + b.id + '"><div class="cover" style="background-color:' + esc(b.color) + '">' + (b.cover ? '<img src="' + esc(b.cover) + '" alt="">' : '') + '</div><div class="cards-body"><b>' + esc(b.name) + '</b><small>' + esc(b.tagline) + '</small><small>' + n + ' productos · ' + b.categories.length + ' categorías</small>'
        + '<div class="row-actions"><button class="btn ghost" data-act="edit-brand">' + icon('edit', 16) + ' Editar</button><button class="btn icon danger" data-act="delete-brand" aria-label="Eliminar">' + icon('trash') + '</button></div></div></li>';
    }).join('') + '</ul>';
  }

  function viewSlides() {
    content().innerHTML = '<p class="hint">Son las imágenes grandes que rotan al abrir la tienda.</p><ul class="rows">' + (DATA.slides.length ? DATA.slides.map(function (s, i) {
      return '<li class="row" data-index="' + i + '"><button class="row-main wide" data-act="edit-slide">' + thumb(s.image) + '<span><b>' + esc(s.title || 'Sin título') + '</b><small>' + esc(s.text) + '</small></span></button>'
        + '<div class="row-actions"><button class="btn icon" data-act="slide-up" aria-label="Subir"' + (i ? '' : ' disabled') + '>' + icon('up') + '</button>'
        + '<button class="btn icon" data-act="slide-down" aria-label="Bajar"' + (i < DATA.slides.length - 1 ? '' : ' disabled') + '>' + icon('down') + '</button>'
        + '<button class="btn icon" data-act="edit-slide" aria-label="Editar">' + icon('edit') + '</button>'
        + '<button class="btn icon danger" data-act="delete-slide" aria-label="Eliminar">' + icon('trash') + '</button></div></li>';
    }).join('') : '<li class="empty">' + icon('image', 40) + '<p>No hay diapositivas.</p></li>') + '</ul>';
  }

  function viewSettings() {
    content().innerHTML = '<form class="panel" id="settings"><h2>WhatsApp de pedidos</h2><label class="field"><span>Número con código de país, sin el signo +</span><input name="whatsapp" inputmode="numeric" pattern="[0-9]{8,15}" required value="' + esc(DATA.settings.whatsapp) + '"></label><button class="btn primary">Guardar número</button></form>'
      + '<div class="panel"><h2>Copia de seguridad</h2><p>Descarga todo el catálogo en un archivo, o restaura uno que hayas descargado antes.</p><div class="btns"><button class="btn ghost" data-act="export">Descargar copia</button><label class="btn ghost">Restaurar copia<input type="file" accept="application/json,.json" id="import" hidden></label></div></div>'
      + '<div class="panel"><h2>Sesión</h2><button class="btn ghost" data-act="logout">' + icon('logout') + ' Cerrar sesión</button></div>';
    document.getElementById('settings').onsubmit = function (e) {
      e.preventDefault();
      var v = this.elements.whatsapp.value.trim();
      commit(function (d) { d.settings.whatsapp = v; }, 'Número actualizado');
    };
    document.getElementById('import').onchange = function () {
      var file = this.files[0], input = this;
      if (!file) return;
      file.text().then(function (t) {
        var copy = JSON.parse(t);
        if (!copy.products || !copy.brands || !copy.slides || !copy.settings) throw new Error();
        ask('¿Restaurar esta copia?', 'Se reemplazará todo el catálogo actual por el del archivo (' + copy.products.length + ' productos).', 'Restaurar', function () {
          commit(function (d) { d.settings = copy.settings; d.brands = copy.brands; d.products = copy.products; d.slides = copy.slides; }, 'Copia restaurada');
        });
      }).catch(function () { toast('Ese archivo no es una copia del catálogo', { error: true }); }).then(function () { input.value = ''; });
    };
  }

  /* ---------- Panel de edición ---------- */
  // En PC se abre a la derecha; en el celular ocupa toda la pantalla.
  function openSheet(title, body, onSave) {
    closeSheet(true);
    var el = document.createElement('div');
    el.className = 'sheet';
    el.innerHTML = '<div class="sheet-bg" data-sheet-close></div><form class="sheet-box" role="dialog" aria-modal="true" aria-label="' + esc(title) + '" novalidate><header><button type="button" class="btn icon" data-sheet-close aria-label="Cerrar">' + icon('close') + '</button><h2>' + esc(title) + '</h2><button class="btn primary">Guardar</button></header><div class="sheet-body">' + body + '</div></form>';
    document.body.appendChild(el);
    document.body.classList.add('locked');
    sheet = { el: el, dirty: false, uploading: 0 };
    var form = el.querySelector('form');
    form.addEventListener('input', function () { sheet.dirty = true; });
    form.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT') e.preventDefault(); });
    form.onsubmit = function (e) {
      e.preventDefault();
      if (sheet.uploading) return toast('Espera a que terminen de subir las fotos', { error: true });
      var bad = form.querySelector(':invalid');
      if (bad) { bad.focus(); bad.scrollIntoView({ block: 'center' }); return toast('Completa los campos marcados', { error: true }); }
      var result = onSave(form);
      if (result) result.then(function (ok) { if (ok) closeSheet(true); });
    };
    el.addEventListener('click', function (e) { if (e.target.closest('[data-sheet-close]')) closeSheet(); });
    return form;
  }
  function closeSheet(force) {
    if (!sheet) return;
    if (!force && sheet.dirty) return ask('¿Salir sin guardar?', 'Los cambios de este formulario se perderán.', 'Salir', function () { closeSheet(true); });
    sheet.el.remove(); sheet = null;
    document.body.classList.remove('locked');
  }
  function ask(title, text, okLabel, onOk) {
    var el = document.createElement('div');
    el.className = 'dialog';
    el.innerHTML = '<div role="alertdialog" aria-modal="true"><h2>' + esc(title) + '</h2><p>' + esc(text) + '</p><div class="btns"><button class="btn ghost" data-no>Cancelar</button><button class="btn solid-danger" data-yes>' + esc(okLabel) + '</button></div></div>';
    el.onclick = function (e) {
      if (e.target === el || e.target.closest('[data-no]')) el.remove();
      else if (e.target.closest('[data-yes]')) { el.remove(); onOk(); }
    };
    document.body.appendChild(el);
    el.querySelector('[data-no]').focus();
  }

  // Selector de fotos: galería o cámara, arrastrar y soltar, ordenar y quitar.
  function photoPicker(holder, images, multiple) {
    function draw(progress) {
      holder.innerHTML = '<div class="photos">' + images.map(function (u, i) {
        return '<figure><img src="' + esc(u) + '" alt="">' + (multiple && i === 0 ? '<figcaption>Principal</figcaption>' : '')
          + '<div>' + (multiple && i ? '<button type="button" data-ph="left" data-i="' + i + '" aria-label="Mover antes">' + icon('left', 16) + '</button>' : '')
          + '<button type="button" data-ph="del" data-i="' + i + '" aria-label="Quitar foto">' + icon('trash', 16) + '</button>'
          + (multiple && i < images.length - 1 ? '<button type="button" data-ph="right" data-i="' + i + '" aria-label="Mover después">' + icon('right', 16) + '</button>' : '') + '</div></figure>';
      }).join('')
        + '<label class="drop">' + (progress ? '<i class="spin"></i><span>Subiendo…</span>' : icon('camera', 28) + '<span>' + (images.length && !multiple ? 'Cambiar foto' : 'Agregar foto') + '</span>') + '<input type="file" accept="image/*"' + (multiple ? ' multiple' : '') + ' hidden></label></div>'
        + '<div class="url-add"><input type="url" placeholder="o pega el enlace de una imagen (https://…)" aria-label="Enlace de imagen"><button type="button" class="btn ghost" data-ph="url">Usar enlace</button></div>';
      holder.querySelector('input[type=file]').onchange = function () { add(this.files); };
    }
    function push(u) { if (!multiple) images.length = 0; images.push(u); }
    function add(files) {
      var list = Array.prototype.filter.call(files, function (f) { return /^image\//.test(f.type); });
      if (!multiple) list = list.slice(0, 1);
      if (!list.length || !sheet) return;
      var mine = sheet;
      mine.uploading++; mine.dirty = true; draw(true);
      list.reduce(function (chain, file) { return chain.then(function () { return upload(file).then(function (u) { push(u); draw(true); }); }); }, Promise.resolve())
        .catch(function (e) { toast(e.message, { error: true }); })
        .then(function () { mine.uploading--; draw(mine.uploading > 0); });
    }
    holder.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ph]');
      if (!b) return;
      var i = Number(b.dataset.i), act = b.dataset.ph;
      if (act === 'url') {
        var v = holder.querySelector('.url-add input').value.trim();
        if (!/^(https?:\/\/|\/)/i.test(v)) return toast('El enlace debe empezar con https://', { error: true });
        var drive = v.indexOf('drive.google.com') > -1 && (v.match(/[?&]id=([\w-]{10,})/) || v.match(/\/d\/([\w-]{10,})/));
        push(drive ? 'https://lh3.googleusercontent.com/d/' + drive[1] : v);
      } else if (act === 'del') images.splice(i, 1);
      else { var j = act === 'left' ? i - 1 : i + 1; var t = images[i]; images[i] = images[j]; images[j] = t; }
      sheet.dirty = true; draw();
    });
    holder.addEventListener('dragover', function (e) { e.preventDefault(); holder.classList.add('over'); });
    holder.addEventListener('dragleave', function () { holder.classList.remove('over'); });
    holder.addEventListener('drop', function (e) { e.preventDefault(); holder.classList.remove('over'); add(e.dataTransfer.files); });
    draw();
  }

  function field(label, control, help) { return '<label class="field"><span>' + label + '</span>' + control + (help ? '<small>' + help + '</small>' : '') + '</label>'; }

  function productForm(original) {
    var isNew = !original;
    var p = original ? clone(original) : { id: '', brand: filters.brand || DATA.brands[0].id, category: filters.category || '', name: '', description: '', benefits: [], usage: '', ingredients: '', images: [], variants: [{ label: '', price: '' }], available: true, featured: false };
    function catOptions(brandId) {
      var b = brandById(brandId);
      return options(b.categories.map(function (c) { return [c.name, c.name]; }), p.category, 'Elige una categoría') + '<option value="__new">+ Crear categoría nueva…</option>';
    }
    var form = openSheet(isNew ? 'Nuevo producto' : 'Editar producto',
      '<section><h3>Fotos</h3><div id="photos"></div></section>'
      + '<section><h3>Lo principal</h3>' + field('Nombre del producto', '<input name="name" required maxlength="90" value="' + esc(p.name) + '" placeholder="Ej: Jabón de Coco">')
      + '<div class="two">' + field('Marca', '<select name="brand">' + options(brandOptions(), p.brand) + '</select>') + field('Categoría', '<select name="category" required>' + catOptions(p.brand) + '</select>') + '</div>'
      + '<label class="field" id="newcat" hidden><span>Nombre de la categoría nueva</span><input name="newcategory" maxlength="50"></label></section>'
      + '<section><h3>Presentaciones y precios</h3><div id="variants"></div><button type="button" class="btn ghost" data-v="add">' + icon('plus', 16) + ' Agregar otra presentación</button></section>'
      + '<section><h3>Contenido de su página</h3>' + field('Descripción', '<textarea name="description" rows="5" placeholder="¿Qué es y para quién es? La primera frase sale destacada.">' + esc(p.description) + '</textarea>')
      + field('Beneficios', '<textarea name="benefits" rows="4" placeholder="Hidrata la piel&#10;Aroma natural">' + esc((p.benefits || []).join('\n')) + '</textarea>', 'Opcional. Uno por línea.')
      + field('Modo de uso', '<textarea name="usage" rows="3">' + esc(p.usage) + '</textarea>', 'Opcional.')
      + field('Ingredientes', '<textarea name="ingredients" rows="3">' + esc(p.ingredients) + '</textarea>', 'Opcional.') + '</section>'
      + '<section><h3>Visibilidad</h3><label class="switch big"><input type="checkbox" name="available"' + (p.available ? ' checked' : '') + '><i></i><span>Disponible para la venta</span></label><label class="switch big"><input type="checkbox" name="featured"' + (p.featured ? ' checked' : '') + '><i></i><span>Destacado en el inicio</span></label></section>'
      + (isNew ? '' : '<section class="btns"><a class="btn ghost" target="_blank" rel="noopener" href="/p/' + esc(p.id) + '">' + icon('eye', 16) + ' Ver su página</a></section>'),
      function (f) {
        var el = f.elements;
        var name = el.name.value.trim();
        var category = el.category.value === '__new' ? el.newcategory.value.trim() : el.category.value;
        if (!name) { toast('Escribe el nombre del producto', { error: true }); return; }
        if (!category) { toast('Elige o escribe una categoría', { error: true }); return; }
        var next = {
          id: p.id, brand: el.brand.value, category: category, name: name,
          description: el.description.value.trim(),
          benefits: el.benefits.value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean),
          usage: el.usage.value.trim(), ingredients: el.ingredients.value.trim(),
          images: p.images,
          variants: p.variants.map(function (v) { return { label: v.label.trim(), price: /^\d+([.,]\d+)?$/.test(v.price.trim()) ? v.price.trim() + ' Bs' : v.price.trim() }; }).filter(function (v) { return v.label || v.price; }),
          available: el.available.checked, featured: el.featured.checked
        };
        if (!next.variants.length) next.variants = [{ label: '', price: '' }];
        return commit(function (d) {
          var b = d.brands.filter(function (x) { return x.id === next.brand; })[0];
          if (!b.categories.some(function (c) { return c.name === next.category; })) b.categories.push({ name: next.category, image: '' });
          if (isNew) {
            next.id = unique(slug(name), d.products.map(function (x) { return x.id; }));
            d.products.unshift(next);
          } else {
            var i = d.products.map(function (x) { return x.id; }).indexOf(p.id);
            if (i < 0) { toast('Otra persona eliminó este producto', { error: true }); return false; }
            d.products[i] = next;
          }
        }, isNew ? 'Producto publicado' : 'Cambios publicados');
      });

    sheet.productId = p.id;
    photoPicker(form.querySelector('#photos'), p.images, true);
    function drawVariants() {
      form.querySelector('#variants').innerHTML = p.variants.map(function (v, i) {
        return '<div class="variant"><input data-vi="' + i + '" data-k="label" value="' + esc(v.label) + '" placeholder="Presentación (100 ml)" aria-label="Presentación"><input data-vi="' + i + '" data-k="price" value="' + esc(v.price) + '" placeholder="Precio (55)" inputmode="decimal" aria-label="Precio">'
          + '<button type="button" class="btn icon danger" data-v="del" data-i="' + i + '" aria-label="Quitar presentación"' + (p.variants.length > 1 ? '' : ' disabled') + '>' + icon('trash', 18) + '</button></div>';
      }).join('');
    }
    drawVariants();
    form.addEventListener('input', function (e) { if (e.target.dataset.vi) p.variants[e.target.dataset.vi][e.target.dataset.k] = e.target.value; });
    form.addEventListener('click', function (e) {
      var b = e.target.closest('[data-v]');
      if (!b) return;
      if (b.dataset.v === 'add') p.variants.push({ label: '', price: '' });
      else p.variants.splice(Number(b.dataset.i), 1);
      sheet.dirty = true; drawVariants();
    });
    form.elements.brand.onchange = function () { p.category = ''; form.elements.category.innerHTML = catOptions(this.value); form.querySelector('#newcat').hidden = true; };
    form.elements.category.onchange = function () {
      p.category = this.value;
      form.querySelector('#newcat').hidden = this.value !== '__new';
      if (this.value === '__new') form.elements.newcategory.focus();
    };
  }

  function categoryForm(brandId, index) {
    var c = clone(brandById(brandId).categories[index]);
    var images = c.image ? [c.image] : [];
    var form = openSheet('Editar categoría', '<section>' + field('Nombre', '<input name="name" required maxlength="50" value="' + esc(c.name) + '">') + '</section><section><h3>Foto de portada</h3><div id="photos"></div></section>', function (f) {
      var name = f.elements.name.value.trim();
      if (!name) return;
      if (((brandById(brandId) || {}).categories || []).some(function (x) { return x.name !== c.name && plain(x.name) === plain(name); })) { toast('Ya existe una categoría con ese nombre', { error: true }); return; }
      return commit(function (d) {
        var list = (d.brands.filter(function (x) { return x.id === brandId; })[0] || { categories: [] }).categories;
        var at = list.map(function (x) { return x.name; }).indexOf(c.name);
        if (at < 0) { toast('Otra persona eliminó o renombró esta categoría', { error: true }); return false; }
        list[at] = { name: name, image: images[0] || '' };
        d.products.forEach(function (p) { if (p.brand === brandId && p.category === c.name) p.category = name; });
        d.slides.forEach(function (s) { if (s.brand === brandId && s.category === c.name) s.category = name; });
      }, 'Categoría actualizada');
    });
    photoPicker(form.querySelector('#photos'), images, false);
  }

  function brandForm(original) {
    var isNew = !original;
    var b = original ? clone(original) : { id: '', name: '', fullName: '', tagline: '', icon: 'leaf', color: '#3f6b4a', logo: '', cover: '', categories: [] };
    var cover = b.cover ? [b.cover] : [], logo = b.logo ? [b.logo] : [];
    var form = openSheet(isNew ? 'Nueva marca' : 'Editar marca',
      '<section>' + field('Nombre', '<input name="name" required maxlength="40" value="' + esc(b.name) + '">')
      + field('Nombre completo', '<input name="fullName" maxlength="70" value="' + esc(b.fullName) + '">', 'Opcional.')
      + field('Frase corta', '<input name="tagline" maxlength="90" value="' + esc(b.tagline) + '">')
      + '<div class="two">' + field('Color', '<input type="color" name="color" value="' + esc(b.color) + '">')
      + field('Icono', '<select name="icon">' + options([['leaf', 'Hoja'], ['sprout', 'Brote'], ['dumbbell', 'Pesa'], ['shirt', 'Polera'], ['bag', 'Bolsa']], b.icon) + '</select>') + '</div></section>'
      + '<section><h3>Foto de portada</h3><div id="cover"></div></section><section><h3>Logo (opcional)</h3><div id="logo"></div></section>',
      function (f) {
        var el = f.elements, name = el.name.value.trim();
        if (!name) return;
        var next = { id: b.id, name: name, fullName: el.fullName.value.trim() || name, tagline: el.tagline.value.trim(), icon: el.icon.value, color: el.color.value, logo: logo[0] || '', cover: cover[0] || '', categories: b.categories };
        return commit(function (d) {
          if (isNew) { next.id = unique(slug(name), d.brands.map(function (x) { return x.id; })); d.brands.push(next); }
          else {
            var at = d.brands.map(function (x) { return x.id; }).indexOf(b.id);
            if (at < 0) { toast('Otra persona eliminó esta marca', { error: true }); return false; }
            next.categories = d.brands[at].categories; // conserva las categorías creadas mientras tanto
            d.brands[at] = next;
          }
        }, isNew ? 'Marca creada' : 'Marca actualizada');
      });
    photoPicker(form.querySelector('#cover'), cover, false);
    photoPicker(form.querySelector('#logo'), logo, false);
  }

  function slideForm(index) {
    var isNew = index === undefined;
    var s = isNew ? { image: '', title: '', text: '', ctaText: 'Ver catálogo', brand: DATA.brands[0].id, category: '', link: '' } : clone(DATA.slides[index]);
    var images = s.image ? [s.image] : [];
    var was = isNew ? '' : JSON.stringify(DATA.slides[index]);
    function catOptions(brandId) { var b = brandById(brandId) || DATA.brands[0]; return options(b.categories.map(function (c) { return [c.name, c.name]; }), s.category, 'Todo el catálogo'); }
    var form = openSheet(isNew ? 'Nueva diapositiva' : 'Editar diapositiva',
      '<section><h3>Imagen (mejor horizontal)</h3><div id="photos"></div></section><section>'
      + field('Título', '<input name="title" required maxlength="70" value="' + esc(s.title) + '">')
      + field('Texto', '<textarea name="text" rows="3" maxlength="180">' + esc(s.text) + '</textarea>')
      + field('Texto del botón', '<input name="ctaText" maxlength="30" value="' + esc(s.ctaText) + '">')
      + '<div class="two">' + field('El botón lleva a la marca', '<select name="brand">' + options(brandOptions(), s.brand) + '</select>') + field('Categoría', '<select name="category">' + catOptions(s.brand) + '</select>') + '</div></section>',
      function (f) {
        var el = f.elements;
        if (!images.length) { toast('Agrega una imagen', { error: true }); return; }
        var next = { image: images[0], title: el.title.value.trim(), text: el.text.value.trim(), ctaText: el.ctaText.value.trim(), brand: el.brand.value, category: el.category.value, link: s.link };
        return commit(function (d) {
          if (isNew) { d.slides.push(next); return; }
          var at = d.slides.map(function (x) { return JSON.stringify(x); }).indexOf(was);
          if (at < 0) { toast('Otra persona cambió o eliminó esta diapositiva', { error: true }); return false; }
          d.slides[at] = next;
        }, 'Portada actualizada');
      });
    photoPicker(form.querySelector('#photos'), images, false);
    form.elements.brand.onchange = function () { s.category = ''; form.elements.category.innerHTML = catOptions(this.value); };
  }

  /* ---------- Acciones ---------- */
  function move(list, i, step) { var j = i + step; if (j < 0 || j >= list.length) return false; var t = list[i]; list[i] = list[j]; list[j] = t; }
  function findProduct(d, id) { return d.products.filter(function (p) { return p.id === id; })[0]; }

  root.addEventListener('click', function (e) {
    var v = e.target.closest('[data-view]');
    if (v) { view = v.dataset.view; history.replaceState(null, '', '#' + view); window.scrollTo(0, 0); render(); return; }
    var cb = e.target.closest('[data-catbrand]');
    if (cb) { catBrand = cb.dataset.catbrand; render(); return; }
    var b = e.target.closest('[data-act]');
    if (!b) return;
    var row = b.closest('[data-id],[data-index]');
    var id = row && row.dataset.id, i = row ? Number(row.dataset.index) : NaN;
    var act = b.dataset.act;

    if (act === 'new-product') productForm();
    else if (act === 'edit-product') productForm(findProduct(DATA, id));
    else if (act === 'feature') commit(function (d) { var p = findProduct(d, id); p.featured = !p.featured; }, 'Destacados actualizados');
    else if (act === 'duplicate') commit(function (d) {
      var p = clone(findProduct(d, id));
      p.name += ' (copia)'; p.id = unique(slug(p.name), d.products.map(function (x) { return x.id; })); p.available = false;
      d.products.splice(d.products.indexOf(findProduct(d, id)) + 1, 0, p);
    }, 'Copia creada como agotada: edítala y actívala');
    else if (act === 'delete-product') ask('¿Eliminar este producto?', '"' + findProduct(DATA, id).name + '" dejará de verse en la tienda.', 'Eliminar', function () {
      commit(function (d) { d.products = d.products.filter(function (p) { return p.id !== id; }); }, 'Producto eliminado');
    });
    else if (act === 'edit-cat') categoryForm(catBrand, i);
    else if (act === 'cat-up' || act === 'cat-down') commit(function (d) {
      return move(d.brands.filter(function (x) { return x.id === catBrand; })[0].categories, i, act === 'cat-up' ? -1 : 1);
    }, 'Orden actualizado');
    else if (act === 'delete-cat') {
      var name = brandById(catBrand).categories[i].name;
      var n = DATA.products.filter(function (p) { return p.brand === catBrand && p.category === name; }).length;
      if (n) return toast('"' + name + '" tiene ' + n + ' productos. Muévelos a otra categoría o elimínalos primero.', { error: true });
      ask('¿Eliminar la categoría?', '"' + name + '" no tiene productos.', 'Eliminar', function () {
        commit(function (d) {
          var list = d.brands.filter(function (x) { return x.id === catBrand; })[0].categories;
          var at = list.map(function (x) { return x.name; }).indexOf(name);
          if (at < 0 || d.products.some(function (p) { return p.brand === catBrand && p.category === name; })) { toast('Otra persona cambió esta categoría. Revisa la lista.', { error: true }); return false; }
          list.splice(at, 1);
        }, 'Categoría eliminada');
      });
    } else if (act === 'new-brand') brandForm();
    else if (act === 'edit-brand') brandForm(brandById(id));
    else if (act === 'delete-brand') {
      var count = DATA.products.filter(function (p) { return p.brand === id; }).length;
      if (count) return toast('Esta marca tiene ' + count + ' productos. Elimínalos o cámbialos de marca primero.', { error: true });
      if (DATA.brands.length < 2) return toast('Debe quedar al menos una marca', { error: true });
      ask('¿Eliminar la marca?', '"' + brandById(id).name + '" y sus categorías se quitarán de la tienda.', 'Eliminar', function () {
        commit(function (d) { d.brands = d.brands.filter(function (x) { return x.id !== id; }); d.slides = d.slides.filter(function (s) { return s.brand !== id; }); }, 'Marca eliminada');
      });
    } else if (act === 'new-slide') slideForm();
    else if (act === 'edit-slide') slideForm(i);
    else if (act === 'slide-up' || act === 'slide-down') commit(function (d) { return move(d.slides, i, act === 'slide-up' ? -1 : 1); }, 'Orden actualizado');
    else if (act === 'delete-slide') {
      var slide = JSON.stringify(DATA.slides[i]);
      ask('¿Eliminar la diapositiva?', 'Dejará de rotar en el inicio.', 'Eliminar', function () {
        commit(function (d) {
          var at = d.slides.map(function (x) { return JSON.stringify(x); }).indexOf(slide);
          if (at < 0) { toast('Otra persona ya cambió esta diapositiva', { error: true }); return false; }
          d.slides.splice(at, 1);
        }, 'Diapositiva eliminada');
      });
    }
    else if (act === 'export') {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(DATA, null, 1)], { type: 'application/json' }));
      a.download = 'catalogo-came-' + new Date().toISOString().slice(0, 10) + '.json';
      a.click();
    } else if (act === 'logout') logout();
  });
  root.addEventListener('change', function (e) {
    if (e.target.dataset.toggle !== 'available') return;
    var id = e.target.closest('[data-id]').dataset.id, on = e.target.checked;
    commit(function (d) { findProduct(d, id).available = on; }, on ? 'Marcado como disponible' : 'Marcado como agotado').then(function (ok) { if (!ok) e.target.checked = !on; });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var d = document.querySelector('.dialog');
    if (d) d.remove(); else closeSheet();
  });
  addEventListener('beforeunload', function (e) { if (sheet && sheet.dirty) { e.preventDefault(); e.returnValue = ''; } });

  load();
})();
