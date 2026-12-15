import { sql } from './_lib/db.js';
import { isAuthed } from './_lib/auth.js';

const txt = (v, max = 300) => String(v ?? '').trim().slice(0, max);
const int = (v) => (v === '' || v == null ? null : parseInt(v, 10) || null);

export default async function handler(req, res) {
  if (!isAuthed(req)) return res.status(401).json({ error: 'Não autorizado' });

  try {
    if (req.method === 'GET') {
      const [cats, prods, evs, cfg] = await Promise.all([
        sql`select c.id, c.nome, c.ordem, count(p.id)::int as qtd from categorias c
            left join produtos p on p.categoria_id = c.id group by c.id order by c.ordem, c.nome`,
        sql`select id, nome, descricao, preco, preco_antigo, caracteristicas, destaque, categoria_id, icone, tamanhos, ativo, ordem,
                   (img is not null) as tem_img, extract(epoch from atualizado_em)::bigint as v
            from produtos order by ordem, id`,
        sql`select id, nome, data, local, stand, link, ativo from eventos order by data desc`,
        sql`select chave, valor from config`
      ]);
      return res.status(200).json({ cats, prods, evs, cfg: Object.fromEntries(cfg.map(r => [r.chave, r.valor])) });
    }

    if (req.method !== 'POST') return res.status(405).end();
    const { action, data: d = {} } = req.body || {};

    switch (action) {
      case 'cat.save': {
        const nome = txt(d.nome, 60);
        if (!nome) return res.status(400).json({ error: 'Nome obrigatório' });
        if (d.id) await sql`update categorias set nome=${nome}, ordem=${int(d.ordem) ?? 0} where id=${d.id}`;
        else await sql`insert into categorias (nome, ordem) values (${nome}, ${int(d.ordem) ?? 0})`;
        break;
      }
      case 'cat.del':
        await sql`delete from categorias where id=${d.id}`;
        break;

      case 'prod.save': {
        const nome = txt(d.nome, 120);
        if (!nome) return res.status(400).json({ error: 'Nome obrigatório' });
        const preco = Math.max(0, Number(String(d.preco).replace(',', '.')) || 0);
        const tam = (Array.isArray(d.tamanhos) ? d.tamanhos : String(d.tamanhos || '').split(','))
          .map(t => txt(t, 10)).filter(Boolean);
        const f = [nome, txt(d.descricao, 600), preco, int(d.categoria_id), txt(d.icone, 8) || '👾', tam, d.ativo !== false, int(d.ordem) ?? 0];
        // img: undefined = manter, null/"" = remover, data URL = trocar
        const antigo = String(d.preco_antigo ?? '').trim() ? Math.max(0, Number(String(d.preco_antigo).replace(',', '.')) || 0) || null : null;
        const carac = txt(d.caracteristicas, 2000), dest = !!d.destaque;
        let img;
        if (typeof d.img === 'string' && d.img.startsWith('data:image/')) {
          if (d.img.length > 900_000) return res.status(400).json({ error: 'Imagem muito grande' });
          img = d.img;
        } else if (d.img === null || d.img === '') img = null;

        if (d.id) {
          await sql`update produtos set nome=${f[0]}, descricao=${f[1]}, preco=${f[2]}, categoria_id=${f[3]},
                    icone=${f[4]}, tamanhos=${f[5]}, ativo=${f[6]}, ordem=${f[7]}, preco_antigo=${antigo}, caracteristicas=${carac}, destaque=${dest}, atualizado_em=now() where id=${d.id}`;
          if (img !== undefined) await sql`update produtos set img=${img}, atualizado_em=now() where id=${d.id}`;
        } else {
          await sql`insert into produtos (nome, descricao, preco, categoria_id, icone, tamanhos, ativo, ordem, img, preco_antigo, caracteristicas, destaque)
                    values (${f[0]}, ${f[1]}, ${f[2]}, ${f[3]}, ${f[4]}, ${f[5]}, ${f[6]}, ${f[7]}, ${img ?? null}, ${antigo}, ${carac}, ${dest})`;
        }
        break;
      }
      case 'prod.toggle':
        await sql`update produtos set ativo = not ativo, atualizado_em=now() where id=${d.id}`;
        break;
      case 'prod.del':
        await sql`delete from produtos where id=${d.id}`;
        break;

      case 'ev.save': {
        const nome = txt(d.nome, 120);
        if (!nome || !d.data) return res.status(400).json({ error: 'Nome e data obrigatórios' });
        const v = [nome, new Date(d.data).toISOString(), txt(d.local, 200), txt(d.stand, 60), txt(d.link, 400), d.ativo !== false];
        if (d.id) await sql`update eventos set nome=${v[0]}, data=${v[1]}, local=${v[2]}, stand=${v[3]}, link=${v[4]}, ativo=${v[5]} where id=${d.id}`;
        else await sql`insert into eventos (nome, data, local, stand, link, ativo) values (${v[0]}, ${v[1]}, ${v[2]}, ${v[3]}, ${v[4]}, ${v[5]})`;
        break;
      }
      case 'ev.del':
        await sql`delete from eventos where id=${d.id}`;
        break;

      case 'cfg.save': {
        const wa = txt(d.whatsapp, 20).replace(/\D/g, '');
        if (wa.length < 12) return res.status(400).json({ error: 'WhatsApp inválido (use 55 + DDD + número)' });
        await sql`insert into config values ('whatsapp', ${wa}) on conflict (chave) do update set valor=excluded.valor`;
        await sql`insert into config values ('instagram', ${txt(d.instagram, 200)}) on conflict (chave) do update set valor=excluded.valor`;
        break;
      }
      default:
        return res.status(400).json({ error: 'Ação inválida' });
    }
    res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e);
    const dup = String(e.message).includes('duplicate');
    res.status(dup ? 409 : 500).json({ error: dup ? 'Já existe um registro com esse nome' : 'Erro no servidor' });
  }
}
