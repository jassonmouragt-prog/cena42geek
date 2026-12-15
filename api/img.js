import { sql } from './_lib/db.js';

export default async function handler(req, res) {
  const id = parseInt(req.query.id, 10);
  if (!id) return res.status(400).end();
  const [row] = await sql`select img from produtos where id = ${id}`;
  const m = row?.img?.match(/^data:(image\/[\w+.-]+);base64,(.+)$/);
  if (!m) return res.status(404).end();
  res.setHeader('Content-Type', m[1]);
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable'); // URL muda com ?v=
  res.status(200).send(Buffer.from(m[2], 'base64'));
}
