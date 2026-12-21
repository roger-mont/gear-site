/* Conteúdo ao vivo no Supabase (via API REST, sem biblioteca).
   Sem url/chave em config.js, tudo continua funcionando só com js/dados.js. */
(function () {
  const G = window.GEAR, C = window.GEAR_NUVEM || {};
  const ativa = !!(C.url && C.chave);
  const base = String(C.url || '').replace(/\/+$/, '');
  const SESS = 'gear-sessao-v1', CACHE = 'gear-nuvem-cache-v1';
  // chave publishable (sb_publishable_…) não é JWT: vai só no apikey
  const cab = t => { const h = { apikey: C.chave }; const b = t || (/^eyJ/.test(C.chave || '') ? C.chave : ''); if (b) h.Authorization = 'Bearer ' + b; return h; };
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
  // A sessão fica em sessionStorage: some ao fechar a aba.
  const sessao = () => { try { return JSON.parse(sessionStorage.getItem(SESS)); } catch (e) { return null; } };
  function jwt(t) {
    try { return JSON.parse(atob(String(t).split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); } catch (e) { return {}; }
  }
  function guardar(j) {
    const p = jwt(j.access_token);
    sessionStorage.setItem(SESS, JSON.stringify({
      access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000,
      email: (j.user && j.user.email) || p.email || '', uid: p.sub || '', aal: p.aal || 'aal1'
    }));
  }
  function limpar() { try { sessionStorage.removeItem(SESS); localStorage.removeItem(SESS); } catch (e) { } }
  const logado = () => !!sessao();
  const email = () => (sessao() || {}).email || '';
  // aal2 = entrou com senha E com o código do aplicativo autenticador
  const completo = () => { const s = sessao(); return !!(s && s.aal === 'aal2' && s.exp > Date.now()); };

  async function req(caminho, op, t) {
    let r;
    try {
      r = await fetch(base + caminho, Object.assign({}, op, { headers: Object.assign({ 'Content-Type': 'application/json' }, cab(t), (op && op.headers) || {}) }));
    } catch (e) { throw new Error('Sem conexão com o Supabase. Tente de novo.'); }
    return r;
  }
  async function entrar(mail, senha) {
    const r = await req('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email: mail, password: senha }) });
    if (r.status === 429) throw new Error('Muitas tentativas. Espere alguns minutos e tente de novo.');
    if (!r.ok) throw new Error('E-mail ou senha incorretos.');
    guardar(await r.json());
  }
  function sair() {
    const s = sessao();
    limpar();
    if (s) fetch(base + '/auth/v1/logout', { method: 'POST', headers: cab(s.access) }).catch(() => { });
  }
  async function token() {
    const s = sessao(); if (!s) return null;
    if (s.exp - Date.now() > 60000) return s.access;
    try {
      const r = await req('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: s.refresh }) });
      if (!r.ok) { limpar(); return null; }
      guardar(await r.json()); return sessao().access;
    } catch (e) { return s.access; }
  }

  // ---------- verificação em duas etapas (TOTP) ----------
  async function fatores() {
    const t = await token(); if (!t) throw new Error('Sua sessão expirou. Entre de novo.');
    const r = await req('/auth/v1/user', { method: 'GET' }, t);
    if (!r.ok) throw new Error('Não consegui ler sua conta (erro ' + r.status + ').');
    const u = await r.json();
    return (u.factors || []).filter(f => f.factor_type === 'totp');
  }
  // Primeira vez: cria o fator e devolve o QR code para o aplicativo autenticador
  async function cadastrar2fa() {
    const t = await token(); if (!t) throw new Error('Sua sessão expirou. Entre de novo.');
    for (const f of await fatores()) if (f.status !== 'verified') await req('/auth/v1/factors/' + f.id, { method: 'DELETE' }, t);
    const r = await req('/auth/v1/factors', { method: 'POST', body: JSON.stringify({ factor_type: 'totp', friendly_name: 'Painel GEAR ' + new Date().toISOString().slice(0, 16), issuer: 'GEAR' }) }, t);
    if (!r.ok) throw new Error('Não consegui ativar a verificação em duas etapas (erro ' + r.status + '). Ela está ligada no Supabase?');
    const j = await r.json();
    return { id: j.id, qr: j.totp && j.totp.qr_code, segredo: j.totp && j.totp.secret };
  }
  async function verificar2fa(id, codigo) {
    const t = await token(); if (!t) throw new Error('Sua sessão expirou. Entre de novo.');
    const c = await req('/auth/v1/factors/' + id + '/challenge', { method: 'POST', body: '{}' }, t);
    if (c.status === 429) throw new Error('Muitas tentativas. Espere alguns minutos.');
    if (!c.ok) throw new Error('Não consegui pedir o código (erro ' + c.status + ').');
    const ch = await c.json();
    const v = await req('/auth/v1/factors/' + id + '/verify', { method: 'POST', body: JSON.stringify({ challenge_id: ch.id, code: String(codigo).replace(/\D/g, '') }) }, t);
    if (v.status === 429) throw new Error('Muitas tentativas. Espere alguns minutos.');
    if (!v.ok) throw new Error('Código incorreto ou vencido. Use o código atual do aplicativo.');
    guardar(await v.json());
  }
  // Só quem está na tabela "editores" pode publicar
  async function souEditor() {
    const t = await token(), s = sessao(); if (!t || !s) return false;
    const r = await req('/rest/v1/editores?select=user_id&user_id=eq.' + encodeURIComponent(s.uid), { method: 'GET' }, t);
    if (!r.ok) return false;
    return (await r.json()).length > 0;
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
    if (r.status === 401 || r.status === 403) throw new Error('Sem permissão para publicar: entre de novo com a verificação em duas etapas, numa conta de editor.');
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
  G.nuvem = { ativa, carregar, logado, completo, email, entrar, sair, fatores, cadastrar2fa, verificar2fa, souEditor, publicar, enviarFoto };
})();
