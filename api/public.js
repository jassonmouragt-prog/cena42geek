import { sql } from './_lib/db.js';

// Dados públicos usados pelo bio site e pela loja
export default async function handler(req, res) {
  try {
    const [cfg, cats, prods, evs] = await Promise.all([
      sql`select chave, valor from config`,
      sql`select id, nome from categorias order by ordem, nome`,
      sql`select p.id, p.nome, p.descricao, p.preco, p.preco_antigo, p.caracteristicas, p.destaque, p.icone, p.tamanhos, (p.img is not null) as tem_img,
                 extract(epoch from p.atualizado_em)::bigint as v, c.nome as cat
          from produtos p left join categorias c on c.id = p.categoria_id
          where p.ativo order by p.ordem, p.id`,
      sql`select nome, data, local, stand, link from eventos
          where ativo and data > now() - interval '12 hours' order by data limit 1`
    ]);
    const c = Object.fromEntries(cfg.map(r => [r.chave, r.valor]));
    const usadas = new Set(prods.map(p => p.cat).filter(Boolean));
    res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=300');
    res.status(200).json({
      whatsapp: c.whatsapp || '',
      instagram: c.instagram || '',
      evento: evs[0] || null,
      categorias: ['Todos', ...cats.map(x => x.nome).filter(n => usadas.has(n))],
      produtos: prods.map(p => ({
        id: p.id, nome: p.nome, descricao: p.descricao, preco: Number(p.preco), preco_antigo: p.preco_antigo ? Number(p.preco_antigo) : null,
        caracteristicas: p.caracteristicas, destaque: p.destaque,
        cat: p.cat || 'Outros', icone: p.icone,
        tamanhos: p.tamanhos?.length ? p.tamanhos : null,
        img: p.tem_img ? `/api/img?id=${p.id}&v=${p.v}` : ''
      }))
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Erro ao carregar dados' });
  }
}
