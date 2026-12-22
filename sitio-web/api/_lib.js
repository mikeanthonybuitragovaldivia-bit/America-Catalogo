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

async function readCatalog() {
  if (useBlob()) {
    const { get } = require('@vercel/blob');
    const res = await get(CATALOG_PATH, { access: 'public', useCache: false });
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

async function writeCatalog(data, previous) {
  const body = JSON.stringify(data);
  if (useBlob()) {
    const { put } = require('@vercel/blob');
    // Copia de seguridad de la versión anterior antes de reemplazarla.
    await put('backups/' + previous.version + '.json', JSON.stringify(previous), {
      access: 'public', addRandomSuffix: true, contentType: 'application/json'
    });
    await put(CATALOG_PATH, body, {
      access: 'public', allowOverwrite: true, contentType: 'application/json', cacheControlMaxAge: 60
    });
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
