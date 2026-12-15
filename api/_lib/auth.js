import crypto from 'node:crypto';

const SECRET = () => process.env.SESSION_SECRET || '';
const sign = (v) => crypto.createHmac('sha256', SECRET()).update(v).digest('base64url');
const eq = (a, b) => {
  const A = Buffer.from(String(a)), B = Buffer.from(String(b));
  return A.length === B.length && crypto.timingSafeEqual(A, B);
};

export function checkPassword(user, pw) {
  const real = process.env.ADMIN_PASSWORD, ru = process.env.ADMIN_USER || '';
  return !!real && !!SECRET() && eq(String(user || '').trim().toLowerCase(), ru.toLowerCase()) & eq(pw || '', real);
}

export function setSession(res) {
  const exp = String(Date.now() + 1000 * 60 * 60 * 12); // 12h
  const token = `${exp}.${sign(exp)}`;
  res.setHeader('Set-Cookie', `c42s=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=43200`);
}

export function clearSession(res) {
  res.setHeader('Set-Cookie', 'c42s=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0');
}

export function isAuthed(req) {
  const t = req.cookies?.c42s;
  if (!t || !SECRET()) return false;
  const [exp, sig] = t.split('.');
  return !!exp && !!sig && eq(sig, sign(exp)) && Number(exp) > Date.now();
}
