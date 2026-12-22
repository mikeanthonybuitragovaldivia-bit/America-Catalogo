// Página propia de cada producto (/p/<id>). Se arma en el servidor para que
// WhatsApp, Facebook y Google vean el nombre y la foto correctos al compartir.
const { readCatalog } = require('./_lib');
const page = require('./_page');

const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

module.exports = async (req, res) => {
  let product;
  try {
    const catalog = await readCatalog();
    product = catalog.products.find((p) => p.id === req.query.id);
  } catch (e) {
    console.error(e);
  }
  const host = 'https://' + (req.headers['x-forwarded-host'] || req.headers.host);
  const title = product ? product.name + ' | Came Store' : 'Producto | Came Store';
  const desc = product ? String(product.description || '').slice(0, 180) : 'Catálogo CAME';
  let image = (product && product.images[0]) || '/og-image.png';
  if (image.startsWith('/')) image = host + image;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=20, stale-while-revalidate=60');
  res.status(product ? 200 : 404).send(page({
    page: 'producto',
    title: esc(title),
    description: esc(desc),
    meta: '<meta property="og:type" content="product">'
      + '<meta property="og:title" content="' + esc(title) + '">'
      + '<meta property="og:description" content="' + esc(desc) + '">'
      + '<meta property="og:image" content="' + esc(image) + '">'
      + '<meta property="og:url" content="' + esc(host + '/p/' + (product ? product.id : '')) + '">'
      + '<meta name="twitter:card" content="summary_large_image">'
  }));
};
