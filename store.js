/* Cena 42 Geek — base da loja: header, rodapé, carrinho e checkout (requer GSAP + data.js) */
window.StoreReady = C42Ready.then(D => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const brl = v => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const off = p => p.preco_antigo > p.preco ? Math.round((1 - p.preco / p.preco_antigo) * 100) : 0;
  const thumb = (p, lazy = true) => p.img ? `<img src="${p.img}" alt="${esc(p.nome)}"${lazy ? ' loading="lazy"' : ''}>` : `<span class="emo">${p.icone || '👾'}</span>`;
  const ev = D.evento;

  // ---------- header / rodapé / carrinho ----------
  document.body.insertAdjacentHTML('afterbegin', `
    <div class="announce" aria-hidden="true"><div class="track">${Array(2).fill(
      `<span>🎮 Peça pelo WhatsApp em poucos cliques</span><span>📦 Retire no próximo evento${ev ? ' · ' + esc(ev.nome) : ''}</span><span>💳 Pix, cartão ou dinheiro</span><span>👾 Produtos geek com curadoria Cena 42</span>`).join('')}</div></div>
    <header class="hdr"><div class="wrap">
      <a class="brand" href="/loja.html"><img src="/logo.jpg" alt=""><div><b>CENA 42</b><small>Geek Store</small></div></a>
      <form class="search" id="sForm" role="search" action="/loja.html">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <label class="sr" for="q">Buscar</label><input id="q" name="q" placeholder="Buscar camisetas, canecas, colecionáveis..." autocomplete="off">
      </form>
      <a class="hbtn" href="/" title="Bio / início" aria-label="Início">🏠</a>
      <button class="hbtn" id="openCart" aria-label="Abrir carrinho">🛒<span class="count" id="count"></span></button>
    </div></header>`);
  document.body.insertAdjacentHTML('beforeend', `
    <footer class="ftr"><div class="wrap">
      <div><div class="brand" style="margin-bottom:14px"><img src="/logo.jpg" alt=""><div><b>CENA 42</b><small>Geek Store</small></div></div>
        <p>Produtos geek e colecionáveis para o seu inventário. Pedidos finalizados pelo WhatsApp.</p></div>
      <div><h4>Atendimento</h4><a href="https://wa.me/${D.whatsapp}" target="_blank" rel="noopener">💬 WhatsApp</a><a href="${esc(D.instagram)}" target="_blank" rel="noopener">📸 Instagram</a><a href="/">🔗 Links</a></div>
      <div><h4>Próximo evento</h4>${ev ? `<p><b style="color:var(--ink)">${esc(ev.nome)}</b></p><p>${new Date(ev.data).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' })} · ${esc(ev.local)}</p>` : '<p>Em breve!</p>'}</div>
    </div><div class="copy">© ${new Date().getFullYear()} Cena 42 Geek · <span style="opacity:.6">↑↑↓↓←→←→ B A</span></div></footer>
    <div class="shade" id="shade"></div>
    <aside class="drawer" id="drawer" aria-label="Carrinho">
      <div class="dh"><h3>Seu carrinho</h3><button class="hbtn" id="closeCart" aria-label="Fechar">✕</button></div>
      <div class="items" id="items"></div>
      <form class="df" id="checkout">
        <div class="tot"><span>Total</span><b id="total">R$ 0,00</b></div>
        <label>Seu nome<input name="nome" required autocomplete="name"></label>
        <div class="row2">
          <label>Entrega<select name="entrega"><option>Retirada</option><option>Entrega</option><option>Retirar no evento</option></select></label>
          <label>Pagamento<select name="pag"><option>Pix</option><option>Cartão</option><option>Dinheiro</option></select></label>
        </div>
        <label id="endL" hidden>Endereço<input name="end" autocomplete="street-address"></label>
        <label>Observação<textarea name="obs" rows="2"></textarea></label>
        <button class="btn wa block" type="submit">💬 Finalizar pelo WhatsApp</button>
      </form>
    </aside>
    <div class="toast" id="toast" role="status">✅ <span id="toastT">Adicionado ao carrinho</span></div>`);
  $('#sForm').onsubmit = e => { if (location.pathname.endsWith('loja.html') || location.pathname === '/loja') { e.preventDefault(); window.onSearch?.($('#q').value); } };

  // ---------- carrinho ----------
  let cart = []; try { cart = JSON.parse(localStorage.getItem('c42cart') || '[]'); } catch (e) {}
  cart = cart.filter(i => D.produtos.some(p => p.id === i.id));
  const save = () => { try { localStorage.setItem('c42cart', JSON.stringify(cart)); } catch (e) {} };
  const prod = id => D.produtos.find(p => p.id === id);

  function update() {
    const n = cart.reduce((s, i) => s + i.q, 0), tot = cart.reduce((s, i) => s + i.q * prod(i.id).preco, 0);
    $('#count').textContent = n || ''; $('#count').dataset.n = n; $('#total').textContent = brl(tot);
    $('#items').innerHTML = cart.length ? cart.map((i, ix) => { const p = prod(i.id); return `
      <div class="it"><a class="e" href="/produto.html?id=${p.id}">${p.img ? `<img src="${p.img}" alt="">` : p.icone}</a>
        <div class="n">${esc(p.nome)}<small>${i.tam ? 'Tam. ' + esc(i.tam) + ' · ' : ''}${brl(p.preco)}</small></div>
        <div class="qty"><button data-a="-" data-i="${ix}" aria-label="Menos">−</button><span>${i.q}</span><button data-a="+" data-i="${ix}" aria-label="Mais">+</button></div></div>`; }).join('')
      : `<div class="empty"><div style="font-size:48px">🎒</div><p style="margin-top:8px">Seu inventário está vazio</p></div>`;
  }
  $('#items').addEventListener('click', e => {
    const b = e.target.closest('button[data-a]'); if (!b) return;
    const i = cart[b.dataset.i]; i.q += b.dataset.a === '+' ? 1 : -1; if (i.q < 1) cart.splice(b.dataset.i, 1); save(); update();
  });
  update();

  gsap.set('#toast', { y: 20 });
  function toast(t) {
    $('#toastT').textContent = t;
    gsap.killTweensOf('#toast');
    gsap.timeline().to('#toast', { autoAlpha: 1, y: 0, duration: .3, ease: 'power3.out' }).to('#toast', { autoAlpha: 0, y: 20, duration: .2, ease: 'power2.in' }, '+=1.6');
  }
  function add(p, tam, q = 1, src) {
    const key = p.id + '|' + (tam || '');
    const f = cart.find(i => i.key === key);
    f ? f.q += q : cart.push({ key, id: p.id, tam, q });
    save(); update();
    const done = () => { gsap.fromTo('#openCart', { scale: .85, rotation: -8 }, { scale: 1, rotation: 0, duration: .5, ease: 'elastic.out(1,.4)' }); toast(`${p.nome} adicionado`); };
    if (reduce || !src) return done();
    const a = src.getBoundingClientRect(), t = $('#openCart').getBoundingClientRect();
    const fl = document.createElement('div'); fl.className = 'fly'; fl.textContent = p.icone || '⭐'; document.body.appendChild(fl);
    gsap.set(fl, { x: a.left + a.width / 2 - 15, y: a.top });
    gsap.timeline({ onComplete: () => { fl.remove(); done(); } })
      .to(fl, { x: t.left + t.width / 2 - 15, duration: .65, ease: 'power1.inOut' })
      .to(fl, { y: a.top - 100, duration: .28, ease: 'power2.out' }, 0)
      .to(fl, { y: t.top, duration: .37, ease: 'power2.in' }, .28)
      .to(fl, { scale: .3, autoAlpha: 0, duration: .12 }, '-=.1');
  }

  const dtl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } })
    .to('#shade', { autoAlpha: 1, duration: .25 }, 0)
    .fromTo('#drawer', { x: '100%' }, { x: '0%', autoAlpha: 1, duration: .45, ease: 'expo.out' }, 0);
  const open = () => { dtl.timeScale(1).play(0); if (!reduce) gsap.from('#items .it', { x: 40, autoAlpha: 0, stagger: .05, duration: .35, delay: .12 }); };
  const close = () => dtl.timeScale(1.8).reverse();
  $('#openCart').onclick = open; $('#closeCart').onclick = close; $('#shade').onclick = close;
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  const f = $('#checkout');
  f.entrega.onchange = () => { $('#endL').hidden = f.entrega.value !== 'Entrega'; f.end.required = !$('#endL').hidden; };
  f.onsubmit = e => {
    e.preventDefault();
    if (!cart.length) { gsap.fromTo('#items', { x: -8 }, { x: 0, duration: .4, ease: 'elastic.out(1,.3)' }); return; }
    let tot = 0;
    const linhas = cart.map(i => { const p = prod(i.id); tot += p.preco * i.q; return `▪️ ${i.q}x ${p.nome}${i.tam ? ' (Tam. ' + i.tam + ')' : ''} — ${brl(p.preco * i.q)}`; });
    const msg = ['🎮 *NOVO PEDIDO — CENA 42 GEEK*', '', ...linhas, '', `💰 *Total: ${brl(tot)}*`, '', `👤 Nome: ${f.nome.value}`,
      `📦 ${f.entrega.value}${f.entrega.value === 'Entrega' ? ': ' + f.end.value : ''}`, `💳 Pagamento: ${f.pag.value}`, f.obs.value ? `📝 Obs: ${f.obs.value}` : '']
      .filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n');
    window.open(`https://wa.me/${D.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  // card de produto reutilizável
  const card = p => `
    <article class="pcard" data-id="${p.id}">
      <a href="/produto.html?id=${p.id}" class="ph" aria-label="${esc(p.nome)}">${thumb(p)}</a>
      <div class="badges">${off(p) ? `<span class="badge">-${off(p)}%</span>` : ''}${p.destaque ? '<span class="badge hot">★ Destaque</span>' : ''}</div>
      <button class="quick" aria-label="Adicionar ${esc(p.nome)} ao carrinho" title="Adicionar">+</button>
      <a class="pinfo" href="/produto.html?id=${p.id}">
        <span class="pcat">${esc(p.cat)}</span>
        <span class="pname">${esc(p.nome)}</span>
        <span class="prices"><span class="price">${brl(p.preco)}</span>${off(p) ? `<span class="old">${brl(p.preco_antigo)}</span>` : ''}</span>
      </a>
    </article>`;
  // botão "+" rápido: produto com tamanho abre a página dele
  document.addEventListener('click', e => {
    const b = e.target.closest('.quick'); if (!b) return;
    const p = prod(+b.closest('.pcard').dataset.id);
    if (p.tamanhos) location.href = `/produto.html?id=${p.id}#tam`; else add(p, null, 1, b);
  });

  return { D, $, esc, brl, off, thumb, card, add, open, toast, reduce };
});
