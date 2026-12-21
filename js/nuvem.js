/* Conteúdo ao vivo no Supabase (via API REST, sem biblioteca).
   Sem url/chave em config.js, tudo continua funcionando só com js/dados.js. */
(function () {
  const G = window.GEAR, C = window.GEAR_NUVEM || {};
  const ativa = !!(C.url && C.chave);
  const base = String(C.url || '').replace(/\/+$/, '');
  const SESS = 'gear-sessao-v1', CACHE = 'gear-nuvem-cache-v1';
  const cab = t => ({ apikey: C.chave, Authorization: 'Bearer ' + (t || C.chave) });
  const prazo = ms => { const c = new AbortController(); setTimeout(() => c.abort(), ms); return c.signal; };

  async function carregar() {
    if (!ativa) return false;
    try {
      const r = await fetch(base + '/rest/v1/site?id=eq.principal&select=dados', { headers: cab(), signal: prazo(3500), cache: 'no-store' });
      if (!r.ok) throw new Error('http ' + r.status);
      const l = await r.json(), d = l[0] && l[0].dados;
      if (d && d.geral) {
        window.GEAR_DADOS = d;
        try { localStorage.setItem(CACHE, JSON.stringify(d)); } catch (e) { }
        return true;
      }
    } catch (e) {
      // sem rede ou Supabase fora do ar: usa a última cópia vista, senão o dados.js
      try { const c = localStorage.getItem(CACHE); if (c) window.GEAR_DADOS = JSON.parse(c); } catch (e2) { }
    }
    return false;
  }

  // Roda a página só depois de buscar o conteúdo (evita piscar o texto antigo)
  function iniciar(fn) {
    if (!ativa) { fn(); return; }
    const html = document.documentElement;
    html.classList.add('carregando');
    const fim = () => { html.classList.remove('carregando'); };
    carregar().then(() => { fim(); fn(); }, () => { fim(); fn(); });
  }

  // ---------- login ----------
  const sessao = () => { try { return JSON.parse(localStorage.getItem(SESS)); } catch (e) { return null; } };
  function guardar(j) {
    localStorage.setItem(SESS, JSON.stringify({ access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000, email: (j.user && j.user.email) || '' }));
  }
  const logado = () => !!sessao();
  const email = () => (sessao() || {}).email || '';
  async function entrar(mail, senha) {
    let r;
    try {
      r = await fetch(base + '/auth/v1/token?grant_type=password', { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, cab()), body: JSON.stringify({ email: mail, password: senha }) });
    } catch (e) { throw new Error('Sem conexão com o Supabase. Tente de novo.'); }
    if (!r.ok) throw new Error('E-mail ou senha incorretos.');
    guardar(await r.json());
  }
  function sair() {
    const s = sessao();
    try { localStorage.removeItem(SESS); } catch (e) { }
    if (s) fetch(base + '/auth/v1/logout', { method: 'POST', headers: cab(s.access) }).catch(() => { });
  }
  async function token() {
    const s = sessao(); if (!s) return null;
    if (s.exp - Date.now() > 60000) return s.access;
    try {
      const r = await fetch(base + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, cab()), body: JSON.stringify({ refresh_token: s.refresh }) });
      if (!r.ok) { localStorage.removeItem(SESS); return null; }
      guardar(await r.json()); return sessao().access;
    } catch (e) { return s.access; }
  }

  // ---------- gravar ----------
  async function publicar(dados) {
    const t = await token(); if (!t) throw new Error('Sua sessão expirou. Entre de novo.');
    let r;
    try {
      r = await fetch(base + '/rest/v1/site?on_conflict=id', {
        method: 'POST',
        headers: Object.assign({ 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' }, cab(t)),
        body: JSON.stringify({ id: 'principal', dados, atualizado: new Date().toISOString() })
      });
    } catch (e) { throw new Error('Sem conexão com o Supabase. Nada foi publicado.'); }
    if (r.status === 401 || r.status === 403) throw new Error('Sem permissão para publicar. Entre de novo.');
    if (!r.ok) throw new Error('O Supabase recusou a gravação (erro ' + r.status + ').');
    try { localStorage.setItem(CACHE, JSON.stringify(dados)); } catch (e) { }
  }
  async function enviarFoto(blob) {
    const t = await token(); if (!t) throw new Error('Sua sessão expirou. Entre de novo.');
    const ext = blob.type === 'image/png' ? 'png' : blob.type === 'image/webp' ? 'webp' : 'jpg';
    const nome = Date.now().toString(36) + Math.random().toString(36).slice(2, 7) + '.' + ext;
    let r;
    try {
      r = await fetch(base + '/storage/v1/object/fotos/' + nome, { method: 'POST', headers: Object.assign({ 'Content-Type': blob.type || 'image/jpeg' }, cab(t)), body: blob });
    } catch (e) { throw new Error('Sem conexão para enviar a foto.'); }
    if (!r.ok) throw new Error('Não consegui enviar a foto (erro ' + r.status + ').');
    return base + '/storage/v1/object/public/fotos/' + nome;
  }

  G.iniciar = iniciar;
  G.nuvem = { ativa, carregar, logado, email, entrar, sair, publicar, enviarFoto };
})();
