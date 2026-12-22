const { readCatalog, writeCatalog, canWrite, isAuthorized } = require('./_lib');

function validate(c) {
  if (!c || typeof c !== 'object') return 'Catálogo vacío';
  if (!c.settings || !Array.isArray(c.brands) || !Array.isArray(c.products) || !Array.isArray(c.slides)) return 'Faltan datos en el catálogo';
  if (!c.brands.length) return 'Debe existir al menos una marca';
  const brands = new Set();
  for (const b of c.brands) {
    if (!b.id || !/^[a-z0-9-]+$/.test(b.id) || !b.name || !Array.isArray(b.categories)) return 'Hay una marca incompleta';
    brands.add(b.id);
  }
  const ids = new Set();
  for (const p of c.products) {
    if (!p.id || !/^[a-z0-9-]+$/.test(p.id) || ids.has(p.id)) return 'Hay productos con el mismo enlace';
    if (!p.name || !brands.has(p.brand) || !Array.isArray(p.images) || !Array.isArray(p.variants)) return 'El producto "' + (p.name || p.id) + '" está incompleto';
    ids.add(p.id);
  }
  return null;
}

module.exports = async (req, res) => {
  try {
    if (req.method === 'GET') {
      // El editor pide siempre lo último (?fresh=1); la tienda usa una caché corta.
      res.setHeader('Cache-Control', req.query.fresh ? 'no-store' : 'public, max-age=0, s-maxage=20, stale-while-revalidate=60');
      return res.status(200).json(await readCatalog(!!req.query.fresh));
    }
    if (req.method === 'PUT') {
      if (!isAuthorized(req)) return res.status(401).json({ error: 'Inicia sesión otra vez' });
      if (!canWrite()) return res.status(503).json({ error: 'El almacén de datos todavía no está conectado en Vercel' });
      const { catalog, baseVersion } = req.body || {};
      const problem = validate(catalog);
      if (problem) return res.status(400).json({ error: problem });
      const current = await readCatalog(true);
      if (current.version !== baseVersion) return res.status(409).json({ error: 'Otra persona o pestaña guardó antes. Recarga el editor.' });
      catalog.version = Math.max(Date.now(), current.version + 1);
      await writeCatalog(catalog);
      return res.status(200).json({ version: catalog.version });
    }
    res.setHeader('Allow', 'GET, PUT');
    return res.status(405).json({ error: 'Método no permitido' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'No se pudo completar la operación' });
  }
};
