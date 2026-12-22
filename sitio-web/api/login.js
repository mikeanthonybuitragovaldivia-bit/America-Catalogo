const { password, safeEqual, createToken, isAuthorized } = require('./_lib');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!password()) return res.status(503).json({ error: 'setup' });
  if (req.method === 'GET') return res.status(isAuthorized(req) ? 200 : 401).json({ ok: isAuthorized(req) });
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' });
  if (!safeEqual((req.body || {}).password || '', password())) {
    await new Promise((r) => setTimeout(r, 1200)); // frena los intentos a ciegas
    return res.status(401).json({ error: 'Contraseña incorrecta' });
  }
  return res.status(200).json({ token: createToken() });
};
