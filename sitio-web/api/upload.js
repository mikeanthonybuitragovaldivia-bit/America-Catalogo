const { writeImage, canWrite, isAuthorized } = require('./_lib');

const TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' });
  if (!isAuthorized(req)) return res.status(401).json({ error: 'Inicia sesión otra vez' });
  if (!canWrite()) return res.status(503).json({ error: 'El almacén de fotos todavía no está conectado en Vercel' });
  try {
    const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec((req.body || {}).data || '');
    if (!match) return res.status(400).json({ error: 'El archivo no es una foto válida' });
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 3 * 1024 * 1024) return res.status(413).json({ error: 'La foto es demasiado grande' });
    return res.status(200).json({ url: await writeImage(buffer, TYPES[match[1]], match[1]) });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'No se pudo subir la foto' });
  }
};
