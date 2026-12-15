/* Cena 42 Geek — efeitos (requer GSAP carregado antes) */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const rnd = gsap.utils.random;
  const colors = ['#39ff88', '#ff3d9a', '#ffd23d', '#3de8ff'];

  // ---------- fundo: estrelas + sprites flutuando com parallax ----------
  const bg = document.getElementById('bg');
  if (bg) {
    const layer = document.createElement('div'); layer.className = 'layer'; bg.appendChild(layer);
    for (let i = 0; i < 60; i++) {
      const s = document.createElement('i'); s.className = 'star';
      s.style.left = rnd(0, 100) + '%'; s.style.top = rnd(0, 70) + '%';
      if (Math.random() < .2) s.style.background = colors[i % 4];
      layer.appendChild(s);
    }
    const icons = ['👾', '🍄', '⭐', '💎', '🕹️', '🪙', '🗡️', '🛡️', '🎮', '👻'];
    const sprites = icons.map((ic, i) => {
      const s = document.createElement('span'); s.className = 'sprite'; s.textContent = ic;
      s.style.left = rnd(2, 92) + '%'; s.style.top = rnd(5, 90) + '%';
      s.style.fontSize = rnd(18, 34, 1) + 'px'; s.dataset.depth = rnd(10, 40, 1);
      layer.appendChild(s); return s;
    });
    if (!reduce) {
      gsap.to('.star', { opacity: () => rnd(.1, 1), duration: () => rnd(.4, 1.4), repeat: -1, yoyo: true, ease: 'steps(2)', stagger: { each: .04, from: 'random' } });
      sprites.forEach(s => gsap.to(s, { y: () => rnd(-40, 40), x: () => rnd(-25, 25), rotation: () => rnd(-20, 20), duration: () => rnd(3, 6), repeat: -1, yoyo: true, ease: 'sine.inOut', delay: rnd(0, 2) }));
      if (fine) {
        const movers = sprites.map(s => ({ x: gsap.quickTo(s, 'xPercent', { duration: .8, ease: 'power3' }), d: +s.dataset.depth }));
        addEventListener('pointermove', e => {
          const nx = e.clientX / innerWidth - .5;
          movers.forEach(m => m.x(-nx * m.d * 4));
        }, { passive: true });
      }
    }
  }

  if (reduce) return;

  // ---------- rastro de pixels no cursor ----------
  if (fine) {
    let last = 0;
    addEventListener('pointermove', e => {
      const now = performance.now(); if (now - last < 35) return; last = now;
      const p = document.createElement('i'); p.className = 'trail';
      p.style.background = colors[(Math.random() * 4) | 0];
      document.body.appendChild(p);
      gsap.fromTo(p, { x: e.clientX - 3, y: e.clientY - 3, opacity: 1, scale: 1 },
        { y: e.clientY + rnd(10, 40), x: e.clientX + rnd(-12, 12), opacity: 0, scale: .3, duration: .7, ease: 'power2.out', onComplete: () => p.remove() });
    }, { passive: true });
  }

  // ---------- explosão de pixels ao clicar em botões ----------
  function burst(x, y, n = 12) {
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i'); p.className = 'trail big';
      p.style.background = colors[i % 4]; document.body.appendChild(p);
      const a = (i / n) * Math.PI * 2, r = rnd(40, 90);
      gsap.fromTo(p, { x: x - 4, y: y - 4 }, { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r + 20, opacity: 0, rotation: rnd(-180, 180), duration: .6, ease: 'power3.out', onComplete: () => p.remove() });
    }
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('.btn, .cat'); if (b) burst(e.clientX, e.clientY);
  });
  window.C42burst = burst;

  // ---------- tilt 3D em cards / logo ----------
  if (fine) {
    document.addEventListener('pointerover', e => {
      const el = e.target.closest('[data-tilt]'); if (!el || el._tilt) return;
      el._tilt = true;
      const rx = gsap.quickTo(el, 'rotationX', { duration: .5, ease: 'power3' });
      const ry = gsap.quickTo(el, 'rotationY', { duration: .5, ease: 'power3' });
      gsap.set(el, { transformPerspective: 700 });
      el.addEventListener('pointermove', ev => {
        const r = el.getBoundingClientRect();
        ry(((ev.clientX - r.left) / r.width - .5) * 16);
        rx(-((ev.clientY - r.top) / r.height - .5) * 16);
      });
      el.addEventListener('pointerleave', () => { rx(0); ry(0); });
    });
  }

  // ---------- glitch periódico ----------
  document.querySelectorAll('.glitch').forEach(el => {
    gsap.timeline({ repeat: -1, repeatDelay: rnd(3, 6), delay: 2 })
      .to(el, { x: 4, skewX: 14, textShadow: '-4px 0 #3de8ff, 4px 0 #ff3d9a', duration: .06, ease: 'steps(1)' })
      .to(el, { x: -3, skewX: -8, textShadow: '4px 0 #39ff88, -4px 0 #ffd23d', duration: .06, ease: 'steps(1)' })
      .set(el, { x: 0, skewX: 0, clearProps: 'textShadow' });
  });

  // ---------- Konami code: ↑↑↓↓←→←→BA ----------
  const code = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let k = 0;
  addEventListener('keydown', e => {
    k = (e.key.toLowerCase() === code[k].toLowerCase() || e.key === code[k]) ? k + 1 : 0;
    if (k < code.length) return; k = 0;
    const msg = document.createElement('div'); msg.className = 'konami pix'; msg.textContent = '+30 VIDAS!'; document.body.appendChild(msg);
    gsap.fromTo(msg, { scale: .6, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .4, ease: 'back.out(3)', yoyo: true, repeat: 1, repeatDelay: 1.4, onComplete: () => msg.remove() });
    for (let i = 0; i < 40; i++) {
      const s = document.createElement('span'); s.className = 'rain'; s.textContent = ['👾', '🍄', '⭐', '🪙', '❤️'][i % 5];
      document.body.appendChild(s);
      gsap.fromTo(s, { x: rnd(0, innerWidth), y: -40 }, { y: innerHeight + 40, rotation: rnd(-360, 360), duration: rnd(1.2, 2.4), delay: rnd(0, .8), ease: 'power1.in', onComplete: () => s.remove() });
    }
  });
})();
