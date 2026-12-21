window.GEAR.iniciar(() => {
  const G = window.GEAR, esc = G.esc;
  const d = G.dadosDaPagina();
  G.avisoRascunho(d);
  G.aplicarTema(d.tema);
  const S = G.preencherSecoes(d);
  G.preencherGeral(d);

  // imagem e moldura do topo
  const H = S.heroi || {}, hq = document.getElementById('heroi-quadro');
  if (hq) {
    if (H.moldura) hq.className = 'pola m-' + (G.MOLDURAS.some(([k]) => k === H.moldura) ? H.moldura : 'polaroid');
    if (G.enfeites(H.enfeite)) { const cx = document.createElement('div'); cx.className = 'enf-caixa'; hq.before(cx); cx.append(hq); cx.insertAdjacentHTML('beforeend', G.enfeites(H.enfeite)); }
    if (H.foto) hq.querySelector('.foto').innerHTML = `<img src="${esc(H.foto)}" alt="${esc(H.legenda || '')}">`;
    if (H.legenda) document.getElementById('heroi-legenda').textContent = H.legenda;
  }
  G.acessoSecreto();

  // engrenagens decorativas
  document.getElementById('eng-a').innerHTML = G.engrenagem(40, 30, 10);
  document.getElementById('eng-b').innerHTML = G.engrenagem(22, 16, 8);
  document.getElementById('eng-c').innerHTML = G.engrenagem(118, 88, 12);

  const prem = (d.premiacoes || []).slice();
  const podios = prem.filter(p => +p.colocacao >= 1 && +p.colocacao <= 3);
  const titulos = prem.filter(p => +p.colocacao === 1);
  const comps = new Set(prem.filter(p => +p.colocacao).map(p => p.ano + '|' + p.evento));

  document.getElementById('numeros').innerHTML = [
    [podios.length, 'pódios', 'am'],
    [titulos.length, 'títulos', ''],
    [prem.filter(p => +p.colocacao).length, 'colocações', '']
  ].map(([n, t, c]) => `<div><b class="${c}">${esc(n)}</b><span>${esc(t)}</span></div>`).join('');

  // pilares
  const icones = [
    `<svg viewBox="0 0 44 44"><rect width="44" height="44" rx="10" fill="#f6c51b"/><g transform="translate(22 22)" fill="#16121c">${G.engrenagem(14, 10, 8)}</g><circle cx="22" cy="22" r="4" fill="#f6c51b"/></svg>`,
    `<svg viewBox="0 0 44 44"><rect width="44" height="44" rx="10" fill="#642db2"/><ellipse cx="22" cy="27" rx="14" ry="5" fill="none" stroke="#fff" stroke-width="2.5"/><path d="M14 27 L17 16 H27 L30 27 Z" fill="#f6c51b"/></svg>`,
    `<svg viewBox="0 0 44 44"><rect width="44" height="44" rx="10" fill="#f2efe9"/><path d="M10 30 L22 12 L34 30 Z" fill="none" stroke="#642db2" stroke-width="3"/><circle cx="22" cy="26" r="3" fill="#642db2"/></svg>`
  ];
  document.getElementById('pilares').innerHTML = (d.pilares || []).map((p, i) =>
    `<div class="pilar">${icones[i % 3]}<div><h3>${esc(p.titulo)}</h3><p>${esc(p.texto)}</p></div></div>`).join('');

  // linha do tempo
  const chave = m => { const n = parseInt(m.ano, 10); return isNaN(n) ? -1 : n; };
  const marcos = (d.marcos || []).slice().sort((a, b) => chave(a) - chave(b));
  const anos = document.getElementById('anos'), car = document.getElementById('carrossel');
  let temIlus = false;
  anos.innerHTML = marcos.map((m, i) =>
    `<button type="button" role="tab" data-i="${i}" aria-label="${esc(m.ano)}: ${esc(m.titulo)}"><i>${/^\d{4}$/.test(String(m.ano)) ? String(m.ano).slice(-2) : `<svg viewBox="-12 -12 24 24" width="20" height="20" aria-hidden="true"><g fill="currentColor">${G.engrenagem(11, 8, 8)}</g><circle r="3.2" fill="var(--card2)"/></svg>`}</i><span>${esc(m.ano)}</span></button>`).join('');
  car.innerHTML = marcos.map((m, i) => {
    const fotos = (m.fotos || []).filter(f => f && f.src).slice(0, 2);
    if (!fotos.length) temIlus = true;
    const quadros = (fotos.length ? fotos : [{ src: '', legenda: m.titulo }]).map((f, k) =>
      G.quadro({ moldura: m.moldura, enfeite: m.enfeite, media: G.midia(f.src, m.arte, f.legenda || m.titulo), legenda: f.legenda || (f.src ? m.titulo : 'ilustração'), marca: m.ano, r: k ? 2 : -1.5 })).join('');
    return `<article class="slide" data-i="${i}" aria-roledescription="slide" aria-label="${esc(m.ano)}">
      <div class="fotos${fotos.length > 1 ? ' duas' : ''}">${quadros}</div>
      <div><span class="ano">${esc(m.ano)}</span><h3>${esc(m.titulo)}</h3><p>${esc(m.texto)}</p></div>
    </article>`;
  }).join('');
  document.getElementById('dica-ilus').hidden = !temIlus;

  const slides = [...car.querySelectorAll('.slide')];
  let atual = 0;
  function marcar(i) {
    atual = i;
    slides.forEach((s, k) => s.classList.toggle('ativo', k === i));
    anos.querySelectorAll('button').forEach((b, k) => {
      b.classList.toggle('feito', k <= i);
      if (k === i) { b.setAttribute('aria-current', 'true'); b.setAttribute('aria-selected', 'true'); }
      else { b.removeAttribute('aria-current'); b.setAttribute('aria-selected', 'false'); }
    });
    const b = anos.querySelectorAll('button')[i];
    if (b) anos.scrollTo({ left: b.offsetLeft - anos.clientWidth / 2 + b.clientWidth / 2, behavior: 'smooth' });
  }
  function ir(i) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    const s = slides[i]; if (!s) return;
    car.scrollTo({ left: s.offsetLeft - (car.clientWidth - s.clientWidth) / 2, behavior: 'smooth' });
    marcar(i);
  }
  const obsSlides = new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting && e.intersectionRatio > .6) marcar(+e.target.dataset.i); });
  }, { root: car, threshold: [.6] });
  slides.forEach(s => obsSlides.observe(s));
  anos.addEventListener('click', e => { const b = e.target.closest('button'); if (b) ir(+b.dataset.i); });
  document.getElementById('ant').addEventListener('click', () => ir(atual - 1));
  document.getElementById('prox').addEventListener('click', () => ir(atual + 1));
  car.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); ir(atual - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); ir(atual + 1); }
  });
  let tRes;
  addEventListener('resize', () => { clearTimeout(tRes); tRes = setTimeout(() => ir(atual), 150); });
  // começa no marco mais recente
  requestAnimationFrame(() => {
    const ult = slides.length - 1;
    const s = slides[ult];
    if (s) { car.scrollLeft = s.offsetLeft - (car.clientWidth - s.clientWidth) / 2; marcar(ult); }
  });

  // conquistas
  document.getElementById('placar').innerHTML = [
    [podios.length, 'pódios'],
    [titulos.length, 'títulos (1º lugar)'],
    [prem.filter(p => +p.colocacao).length, 'colocações registradas'],
    [comps.size, 'competições']
  ].map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join('');

  let filtro = 'todos';
  function desenharConquistas() {
    const lista = prem.filter(p => filtro === 'todos' || (+p.colocacao >= 0 && +p.colocacao <= 3));
    const porAno = {};
    lista.forEach(p => { (porAno[p.ano] = porAno[p.ano] || {}); (porAno[p.ano][p.evento] = porAno[p.ano][p.evento] || []).push(p); });
    const anosOrd = Object.keys(porAno).sort((a, b) => b.localeCompare(a));
    document.getElementById('temporadas').innerHTML = anosOrd.map(a =>
      `<div class="temp"><b>${esc(a)}</b><div>${Object.entries(porAno[a]).map(([ev, rs]) =>
        `<div class="ev"><h3>${esc(ev)}</h3><ul class="res">${rs.sort((x, y) => (+x.colocacao || 99) - (+y.colocacao || 99)).map(r =>
          `<li><span class="${G.classeMedalha(r.colocacao)}">${esc(G.colocacao(r.colocacao))}</span><span>${esc(r.categoria)}</span>${r.robo ? `<span class="robo">· ${esc(r.robo)}</span>` : ''}</li>`).join('')}</ul></div>`).join('')}</div></div>`).join('')
      || '<p class="vazio">Nenhum resultado neste filtro.</p>';
  }
  document.querySelectorAll('[data-f]').forEach(b => b.addEventListener('click', () => {
    filtro = b.dataset.f;
    document.querySelectorAll('[data-f]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    desenharConquistas();
    G.surgir(document.getElementById('temporadas'));
  }));
  desenharConquistas();

  // equipe
  const pessoa = (p, lider) => `<div class="pessoa${lider ? ' lider' : ''}"><div class="avatar">${p.foto ? `<img src="${esc(p.foto)}" alt="">` : esc(G.iniciais(p.nome))}</div>
    <div><b>${esc(p.nome)}</b><span class="papel">${esc(p.papel)}</span>${p.detalhe ? `<div class="det">${esc(p.detalhe)}</div>` : ''}</div></div>`;
  const eq = d.equipe || {};
  document.getElementById('coordenacao').innerHTML = (eq.coordenacao || []).map(p => pessoa(p)).join('');
  document.getElementById('lideranca').innerHTML = (eq.lideranca || []).map(p => pessoa(p, true)).join('');

  // apoio
  document.getElementById('apoios').innerHTML = (d.apoio || []).map(a => {
    const sigla = String(a.nome || '').split(/\s+[—–-]\s+/)[0].slice(0, 4);
    return `<div class="apoio"><div class="selo">${a.logo ? `<img src="${esc(a.logo)}" alt="">` : esc(sigla)}</div>
      <div><small>${esc(a.tipo)}</small><b>${esc(a.nome)}</b><p>${esc(a.texto)}</p></div></div>`;
  }).join('');

  G.animar('.cab, .pilar, .placar > div, .temp, .pessoa, .apoio, .chamada .wrap > *, .anos');

  // exportação em Markdown (visualizador do Claude)
  addEventListener('claude:export', e => {
    e.detail && e.detail.setRows && e.detail.setRows('#temporadas', prem.map(p => ({ Ano: p.ano, Evento: p.evento, Categoria: p.categoria, 'Colocação': G.colocacao(p.colocacao), 'Robô': p.robo || '' })));
  });
});
