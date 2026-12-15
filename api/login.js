import { checkPassword, setSession, clearSession, isAuthed } from './_lib/auth.js';

export default async function handler(req, res) {
  if (req.method === 'GET') return res.status(200).json({ ok: isAuthed(req) });
  if (req.method === 'DELETE') { clearSession(res); return res.status(200).json({ ok: true }); }
  if (req.method !== 'POST') return res.status(405).end();
  await new Promise(r => setTimeout(r, 400)); // freia força bruta
  if (!checkPassword(req.body?.usuario, req.body?.senha)) return res.status(401).json({ error: 'Usuário ou senha incorretos' });
  setSession(res);
  res.status(200).json({ ok: true });
}
