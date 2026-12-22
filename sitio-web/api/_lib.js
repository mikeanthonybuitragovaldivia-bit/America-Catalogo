// Utilidades compartidas por las funciones del servidor (los archivos con "_" no son rutas).
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const seed = require('../data/catalog.json');

const CATALOG_PATH = 'catalog/catalog.json';
// Sin token de Blob (pruebas en la computadora) se guarda en la carpeta .data
const LOCAL_DIR = path.join(__dirname, '..', '.data');
const useBlob = () => !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
const canWrite = () => useBlob() || !process.env.VERCEL;

// El almacén público guarda en caché cada dirección hasta un minuto y no permite saltarse esa caché.
// Por eso cada guardado crea además un archivo con nombre nuevo (catalog/v/<versión>.json), que
// nunca está desactualizado. El editor lee ese; la tienda lee la copia fija, más barata.
const VERSIONS = 'catalog/v/';
const KEEP = 30;
const versionOf = (b) => Number(b.pathname.slice(VERSIONS.length).replace('.json', ''));

async function listVersions() {
  const { list } = require('@vercel/blob');
  const { blobs } = await list({ prefix: VERSIONS, limit: 1000 });
  return blobs.sort((a, b) => versionOf(b) - versionOf(a));
}

async function download(blob) {
  const r = await fetch(blob.url);
  if (!r.ok) throw new Error('No se pudo leer el catálogo (' + r.status + ')');
  return r.json();
}

// fresh = true: la última versión exacta (editor y guardado).
async function readCatalog(fresh) {
  if (useBlob()) {
    if (fresh) {
      const [latest] = await listVersions();
      if (latest) return download(latest);
    }
    const { get } = require('@vercel/blob');
    const res = await get(CATALOG_PATH, { access: 'public' });
    // Si todavía no se guardó nada desde el editor, se usa el catálogo inicial.
    if (!res || !res.stream) return seed;
    return JSON.parse(await new Response(res.stream).text());
  }
  try {
    return JSON.parse(fs.readFileSync(path.join(LOCAL_DIR, 'catalog.json'), 'utf8'));
  } catch (e) {
    return seed;
  }
}

async function writeCatalog(data) {
  const body = JSON.stringify(data);
  if (useBlob()) {
    const { put, del } = require('@vercel/blob');
    const json = { access: 'public', contentType: 'application/json' };
    // Las versiones anteriores quedan como copias de seguridad.
    await put(VERSIONS + data.version + '.json', body, json);
    await put(CATALOG_PATH, body, { ...json, allowOverwrite: true, cacheControlMaxAge: 60 });
    try {
      if (data.version % 10 === 0) {
        const old = (await listVersions()).slice(KEEP);
        if (old.length) await del(old.map((b) => b.url));
      }
    } catch (e) {
      console.error(e); // limpiar copias viejas no debe hacer fallar el guardado
    }
    return;
  }
  fs.mkdirSync(LOCAL_DIR, { recursive: true });
  fs.writeFileSync(path.join(LOCAL_DIR, 'catalog.json'), body);
}

async function writeImage(buffer, ext, type) {
  const name = Date.now() + '-' + crypto.randomBytes(5).toString('hex') + '.' + ext;
  if (useBlob()) {
    const { put } = require('@vercel/blob');
    const blob = await put('fotos/' + name, buffer, { access: 'public', contentType: type });
    return blob.url;
  }
  const dir = path.join(LOCAL_DIR, 'fotos');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, name), buffer);
  return '/.data/fotos/' + name;
}

// --- Sesión del editor -------------------------------------------------
const password = () => process.env.EDITOR_PASSWORD || '';
const sign = (text) => crypto.createHmac('sha256', password()).update(text).digest('hex');
function safeEqual(a, b) {
  const x = crypto.createHash('sha256').update(String(a)).digest();
  const y = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
}
function createToken() {
  const exp = String(Date.now() + 30 * 24 * 3600 * 1000);
  return exp + '.' + sign(exp);
}
function isAuthorized(req) {
  if (!password()) return false;
  const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const [exp, mac] = token.split('.');
  return !!mac && Number(exp) > Date.now() && safeEqual(mac, sign(exp));
}

module.exports = { readCatalog, writeCatalog, writeImage, canWrite, password, safeEqual, createToken, isAuthorized };
