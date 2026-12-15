/* Carrega os dados do banco (Neon) via /api/public */
window.C42Ready = fetch('/api/public')
  .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(d => (window.C42 = d))
  .catch(() => (window.C42 = {
    whatsapp: '558496589171', instagram: 'https://www.instagram.com/cena42geek/',
    evento: null, categorias: ['Todos'], produtos: []
  }));
