window.GEAR.iniciar(() => {
  const G = window.GEAR, esc = G.esc;
  const ARTES = [['fundacao', 'Origem (engrenagem)'], ['sumo', 'Sumô'], ['linha', 'Seguidor de linha'], ['artbot', 'Artbot'], ['lego', 'LEGO'], ['evento', 'Evento / estande'], ['trofeu', 'Troféu']];
  const COLOC = [[0, 'Homenagem / reconhecimento'], ...Array.from({ length: 30 }, (_, i) => [i + 1, (i + 1) + 'º lugar'])];

  const N = G.nuvem;
  let dados, temRascunho;
  function carregarDados() { dados = G.dados(); temRascunho = !!dados._rascunho; delete dados._rascunho; }
  let publicando = false;
  let aba = 'premiacoes';
  let msg = '';

  const $ = id => document.getElementById(id);
  const novoId = () => 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const idDe = p => 'f-' + p.replace(/\./g, '-');

  function pegar(p) { return p.split('.').reduce((o, k) => (o == null ? o : o[k]), dados); }
  function por(p, v) {
    const ks = p.split('.'); let o = dados;
    ks.slice(0, -1).forEach((k, i) => { if (o[k] == null) o[k] = /^\d+$/.test(ks[i + 1]) ? [] : {}; o = o[k]; });
    o[ks[ks.length - 1]] = v;
  }

  // salvar rascunho
  let tSalvar;
  function salvar(agora) {
    clearTimeout(tSalvar);
    const f = () => {
      const ok = G.salvarRascunho(dados);
      temRascunho = ok;
      const h = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      const s = $('status');
      s.textContent = ok ? (N.ativa ? `Alterações salvas às ${h} neste navegador · falta clicar em Publicar no site` : `Rascunho salvo às ${h} · só neste navegador`) : 'Não foi possível salvar no navegador: baixe o dados.js antes de sair.';
      s.className = 'status' + (ok ? ' ok' : '');
      if (window.claude && window.claude.hot) window.claude.hot.snapshot(() => ({ dados }));
    };
    agora ? f() : (tSalvar = setTimeout(f, 300));
  }

  // campos
  function campo(p, rotulo, tipo, extra) {
    const v = pegar(p), id = idDe(p), cls = extra && extra.largo ? ' class="largo"' : '';
    if (tipo === 'textarea') return `<label${cls} for="${id}">${esc(rotulo)}<textarea id="${id}" data-p="${p}">${esc(v)}</textarea></label>`;
    if (tipo === 'select') return `<label${cls} for="${id}">${esc(rotulo)}<select id="${id}" data-p="${p}" ${extra.num ? 'data-num="1"' : ''}>${extra.op.map(([k, t]) => `<option value="${esc(k)}"${String(k) === String(v ?? '') ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
    if (tipo === 'img') {
      const prev = v ? `<img src="${esc(v)}" alt="">` : (extra && extra.arte ? G.arte(pegar(extra.arte)) : 'sem imagem');
      return `<div class="largo"><label for="${id}">${esc(rotulo)}</label><div class="img-campo"><div class="thumb">${prev}</div>
        <div class="img-acoes"><input id="${id}" data-p="${p}" data-img-caminho="1" value="${v && String(v).startsWith('data:') ? '' : esc(v)}" placeholder="${v && String(v).startsWith('data:') ? 'Foto enviada (fica dentro do dados.js)' : N.ativa ? 'Use Enviar foto, ou um endereço de imagem' : 'img/nome-da-foto.jpg'}" style="flex:1 1 220px">
        <label class="mini" style="display:inline-flex;align-items:center;cursor:pointer">Enviar foto<input type="file" accept="image/*" data-img="${p}"></label>
        ${v ? `<button class="mini del" type="button" data-acao="limpar-img" data-p="${p}">Tirar</button>` : ''}</div></div></div>`;
    }
    if (tipo === 'check') return `<label class="chk${extra && extra.largo ? ' largo' : ''}" for="${id}"><input type="checkbox" id="${id}" data-p="${p}" data-bool="1"${v !== false ? ' checked' : ''}> ${esc(rotulo)}</label>`;
    if (tipo === 'moldura') {
      const atual = v || 'polaroid', arte = extra && extra.arte ? pegar(extra.arte) : 'sumo';
      return `<fieldset class="largo molds"><legend>${esc(rotulo)}</legend>${G.MOLDURAS.map(([k, t]) =>
        `<label class="op-mold"><input type="radio" name="${id}" id="${id}-${k}" data-p="${p}" value="${k}"${k === atual ? ' checked' : ''}>
          <span class="prev">${G.quadro({ moldura: k, media: G.arte(arte), legenda: '', marca: '', r: -2 })}</span><span>${esc(t)}</span></label>`).join('')}</fieldset>`;
    }
    if (tipo === 'enfeite') {
      const atual = v || '';
      return `<fieldset class="largo molds enfs"><legend>${esc(rotulo)}</legend>${G.ENFEITES.map(([k, tt]) =>
        `<label class="op-mold"><input type="radio" name="${id}" id="${id}-${k || 'nenhum'}" data-p="${p}" value="${k}"${k === atual ? ' checked' : ''}>
          <span class="prev">${G.quadro({ moldura: 'reta', enfeite: k, media: G.arte('sumo'), legenda: '', marca: '', r: 0 })}</span><span>${esc(tt)}</span></label>`).join('')}</fieldset>`;
    }
    if (tipo === 'cor') return `<label class="cor" for="${id}"><input type="color" id="${id}" data-p="${p}" data-cor="1" value="${esc(v || '#000000')}"><span>${esc(rotulo)}<small>${esc(v || '')}</small></span></label>`;
    return `<label${cls} for="${id}">${esc(rotulo)}<input id="${id}" data-p="${p}" value="${esc(v)}" ${tipo === 'number' ? 'inputmode="numeric" data-num="1"' : ''}></label>`;
  }
  function cabItem(lista, i, titulo, total) {
    return `<div class="topo-it"><b>${esc(titulo || 'Sem título')}</b>
      <button class="mini" type="button" data-acao="subir" data-lista="${lista}" data-i="${i}" ${i === 0 ? 'disabled' : ''} aria-label="Subir">↑</button>
      <button class="mini" type="button" data-acao="descer" data-lista="${lista}" data-i="${i}" ${i === total - 1 ? 'disabled' : ''} aria-label="Descer">↓</button>
      <button class="mini del" type="button" data-acao="remover" data-lista="${lista}" data-i="${i}">Remover</button></div>`;
  }
  function editorLista(lista, titulo, ajuda, novo, montar, rotuloItem, rotuloAdd) {
    const arr = pegar(lista) || [];
    return `<section class="caixa"><h2>${esc(titulo)}</h2><p>${esc(ajuda)}</p><div class="lista">
      ${arr.map((it, i) => `<div class="item">${cabItem(lista, i, rotuloItem(it), arr.length)}<div class="campos">${montar(lista + '.' + i, it)}</div></div>`).join('')}
      </div><button class="bt pq" type="button" style="margin-top:14px" data-acao="adicionar" data-lista="${lista}" data-novo='${esc(JSON.stringify(novo))}'>+ ${esc(rotuloAdd || 'Adicionar')}</button></section>`;
  }

  // abas
  const TELAS = {
    premiacoes() {
      const prem = dados.premiacoes || [];
      const evs = [...new Set(prem.map(p => p.evento))], cats = [...new Set(prem.map(p => p.categoria))];
      const ordem = prem.map((p, i) => [p, i]).sort((a, b) => String(b[0].ano).localeCompare(String(a[0].ano)) || String(a[0].evento).localeCompare(String(b[0].evento)) || (+a[0].colocacao || 99) - (+b[0].colocacao || 99));
      return `<section class="caixa dest"><h2>Adicionar premiação</h2><p>Preencha e clique em Adicionar. Ela entra na seção Conquistas, no placar e na contagem de pódios.</p>
        <form id="form-prem" class="campos">
          <label for="qa-ano">Ano<input id="qa-ano" inputmode="numeric" value="${new Date().getFullYear()}" required></label>
          <label for="qa-evento">Competição / evento<input id="qa-evento" list="l-ev" required placeholder="Ex.: RoboCore Experience"></label>
          <label for="qa-cat">Categoria<input id="qa-cat" list="l-cat" required placeholder="Ex.: Sumô 3 kg Autônomo"></label>
          <label for="qa-col">Colocação<select id="qa-col">${COLOC.map(([k, t]) => `<option value="${k}"${k === 1 ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
          <label for="qa-robo">Robô (opcional)<input id="qa-robo" placeholder="Ex.: Zé-Guia"></label>
          <div style="display:flex;align-items:end"><button class="bt am" type="submit" style="width:100%">Adicionar</button></div>
        </form>
        <datalist id="l-ev">${evs.map(e => `<option value="${esc(e)}">`).join('')}</datalist>
        <datalist id="l-cat">${cats.map(e => `<option value="${esc(e)}">`).join('')}</datalist>
        ${msg ? `<p class="status ok" style="margin-top:10px">${esc(msg)}</p>` : ''}
      </section>
      <section class="caixa"><h2>Premiações cadastradas (${prem.length})</h2><p>Edite direto nos campos. A ordem no site é automática, por ano e colocação.</p><div class="lista">
      ${ordem.map(([p, i]) => `<div class="item"><div class="topo-it"><b>${esc(p.ano)} · ${esc(G.colocacao(p.colocacao))} · ${esc(p.categoria)}</b>
        <button class="mini del" type="button" data-acao="remover" data-lista="premiacoes" data-i="${i}">Remover</button></div>
        <div class="campos">${campo(`premiacoes.${i}.ano`, 'Ano')}${campo(`premiacoes.${i}.evento`, 'Evento')}${campo(`premiacoes.${i}.categoria`, 'Categoria')}
        ${campo(`premiacoes.${i}.colocacao`, 'Colocação', 'select', { op: COLOC, num: 1 })}${campo(`premiacoes.${i}.robo`, 'Robô')}</div></div>`).join('')}
      </div></section>`;
    },
    marcos() {
      return editorLista('marcos', 'Linha do tempo (carrossel da página inicial)', 'Um marco por ano, com uma ou duas fotos. Sem foto, o site mostra a ilustração escolhida.',
        { ano: String(new Date().getFullYear()), titulo: '', texto: '', arte: 'sumo', moldura: 'polaroid', fotos: [] },
        (b) => campo(b + '.ano', 'Ano') + campo(b + '.titulo', 'Título') + campo(b + '.arte', 'Ilustração (sem foto)', 'select', { op: ARTES }) +
          campo(b + '.texto', 'Texto', 'textarea', { largo: 1 }) +
          campo(b + '.fotos.0.src', 'Foto 1', 'img', { arte: b + '.arte' }) + campo(b + '.fotos.0.legenda', 'Legenda da foto 1', 'text', { largo: 1 }) +
          campo(b + '.fotos.1.src', 'Foto 2 (opcional)', 'img') + campo(b + '.fotos.1.legenda', 'Legenda da foto 2', 'text', { largo: 1 }) +
          campo(b + '.moldura', 'Moldura das fotos', 'moldura', { arte: b + '.arte' }) +
          campo(b + '.enfeite', 'Enfeites nos cantos (opcional)', 'enfeite'),
        m => `${m.ano} · ${m.titulo}`);
    },
    projetos() {
      return editorLista('projetos', 'Projetos e robôs', 'Aparecem na página Projetos, filtráveis por categoria. Clique em “+ Adicionar projeto” no fim da lista para criar um novo.',
        { nome: 'Novo projeto', categoria: '', ano: String(new Date().getFullYear()), resultado: '', descricao: '', arte: 'sumo', moldura: 'polaroid', foto: '' },
        b => campo(b + '.nome', 'Nome do robô') + campo(b + '.categoria', 'Categoria') + campo(b + '.ano', 'Ano') + campo(b + '.resultado', 'Resultado (selo amarelo)') +
          campo(b + '.arte', 'Ilustração (sem foto)', 'select', { op: ARTES }) + campo(b + '.descricao', 'Descrição', 'textarea', { largo: 1 }) + campo(b + '.foto', 'Foto', 'img', { arte: b + '.arte' }) +
          campo(b + '.moldura', 'Moldura da foto', 'moldura', { arte: b + '.arte' }) +
          campo(b + '.enfeite', 'Enfeites nos cantos (opcional)', 'enfeite'),
        p => `${p.nome} · ${p.ano}`, 'Adicionar projeto');
    },
    equipe() {
      const m = b => campo(b + '.nome', 'Nome') + campo(b + '.papel', 'Cargo / papel') + campo(b + '.detalhe', 'Detalhe (curso, unidade)') + campo(b + '.foto', 'Foto', 'img');
      return editorLista('equipe.coordenacao', 'Coordenação e orientação', 'Professores coordenadores e orientadores.', { nome: '', papel: 'Professor orientador', detalhe: 'Escola Superior de Tecnologia · UEA', foto: '' }, m, p => p.nome) +
        editorLista('equipe.lideranca', 'Liderança estudantil', 'Capitania e líderes de área da temporada.', { nome: '', papel: '', detalhe: '', foto: '' }, m, p => `${p.nome} · ${p.papel}`);
    },
    apoio() {
      return editorLista('apoio', 'Apoio institucional e patrocinadores', 'Instituições e empresas que apoiam o grupo.', { nome: '', tipo: 'Patrocinador', texto: '', logo: '' },
        b => campo(b + '.nome', 'Nome') + campo(b + '.tipo', 'Tipo (ex.: Patrocinador ouro)') + campo(b + '.texto', 'Texto', 'textarea', { largo: 1 }) + campo(b + '.logo', 'Logo', 'img'),
        a => a.nome);
    },
    geral() {
      const g = k => 'geral.' + k;
      return `<section class="caixa"><h2>Dados do grupo</h2><p>Nome no cabeçalho e no rodapé, cidade, links das redes e logos.</p><div class="campos">
        ${campo(g('sigla'), 'Sigla')}${campo(g('nome'), 'Nome do grupo')}${campo(g('instituicao'), 'Instituição')}${campo(g('cidade'), 'Cidade')}
        ${campo(g('instagram'), 'Link do Instagram')}${campo(g('instagramUsuario'), 'Usuário do Instagram')}${campo(g('linkedin'), 'Link do LinkedIn')}</div></section>
        <section class="caixa"><h2>Logos</h2><p>Use PNG ou SVG com fundo transparente. O ícone aparece no cabeçalho e na aba do navegador; o logo completo e o da instituição, no rodapé.</p><div class="campos">
        ${campo(g('logo'), 'Logo completo do GEAR', 'img')}${campo(g('logoIcone'), 'Ícone do GEAR (cabeçalho)', 'img')}${campo(g('logoInstituicao'), 'Logo da instituição — versão para fundo escuro', 'img')}${campo(g('logoInstituicaoClara'), 'Logo da instituição — versão para fundo claro', 'img')}</div></section>`;
    },
    secoes() {
      const s = (sec, k) => 'secoes.' + sec + '.' + k;
      const bloco = (titulo, ajuda, corpo) => `<section class="caixa"><h2>${esc(titulo)}</h2><p>${esc(ajuda)}</p><div class="campos">${corpo}</div></section>`;
      const padrao = sec => campo(s(sec, 'visivel'), 'Mostrar esta seção', 'check', { largo: 1 }) + campo(s(sec, 'menu'), 'Nome no menu') + campo(s(sec, 'tag'), 'Etiqueta') +
        campo(s(sec, 'titulo'), 'Título', 'text', { largo: 1 }) + campo(s(sec, 'texto'), 'Texto', 'textarea', { largo: 1 });
      return bloco('Topo da página inicial', 'Primeira coisa que o visitante vê.',
          campo(s('heroi', 'tag'), 'Etiqueta') + campo(s('heroi', 'botao1'), 'Botão amarelo') + campo(s('heroi', 'botao2'), 'Botão contornado') +
          campo('geral.titulo', 'Título principal', 'text', { largo: 1 }) + campo('geral.descricao', 'Apresentação', 'textarea', { largo: 1 }) +
          campo(s('heroi', 'foto'), 'Imagem do topo (vazio = ilustração do robô)', 'img') + campo(s('heroi', 'legenda'), 'Legenda da imagem', 'text', { largo: 1 }) +
          campo(s('heroi', 'moldura'), 'Moldura da imagem', 'moldura') +
          campo(s('heroi', 'enfeite'), 'Enfeites nos cantos (opcional)', 'enfeite')) +
        `<section class="caixa"><h2>Faixa “o que fazemos”</h2><p>Cartões logo abaixo do topo.</p><div class="campos">${campo(s('pilares', 'visivel'), 'Mostrar esta seção', 'check', { largo: 1 })}</div></section>` +
        editorLista('pilares', 'Cartões da faixa', 'Título e texto de cada cartão.', { titulo: '', texto: '' }, b => campo(b + '.titulo', 'Título') + campo(b + '.texto', 'Texto', 'textarea', { largo: 1 }), p => p.titulo, 'Adicionar cartão') +
        bloco('Linha do tempo', 'Os marcos em si ficam na aba Linha do tempo.', padrao('historia')) +
        bloco('Conquistas', 'As premiações ficam na aba Premiações.', padrao('conquistas')) +
        bloco('Equipe', 'As pessoas ficam na aba Equipe.', padrao('equipe') + campo(s('equipe', 'grupo1'), 'Título do 1º grupo') + campo(s('equipe', 'grupo2'), 'Título do 2º grupo')) +
        bloco('Apoio e patrocinadores', 'Os apoiadores ficam na aba Apoio.', padrao('apoio')) +
        bloco('Chamada final (faixa roxa)', 'Convite para apoiar o grupo, antes do rodapé.',
          campo(s('chamada', 'visivel'), 'Mostrar esta seção', 'check', { largo: 1 }) + campo(s('chamada', 'titulo'), 'Título', 'text', { largo: 1 }) +
          campo(s('chamada', 'texto'), 'Texto', 'textarea', { largo: 1 }) + campo(s('chamada', 'botao1'), 'Botão amarelo (Instagram)') + campo(s('chamada', 'botao2'), 'Botão contornado (LinkedIn)')) +
        bloco('Página Projetos', 'Topo da página com todos os robôs.',
          campo(s('projetos', 'menu'), 'Nome no menu') + campo(s('projetos', 'tag'), 'Etiqueta') + campo(s('projetos', 'titulo'), 'Título', 'text', { largo: 1 }) + campo(s('projetos', 'texto'), 'Texto', 'textarea', { largo: 1 }));
    },
    cores() {
      const t = Object.assign({}, G.TEMA_PADRAO, dados.tema || {});
      dados.tema = t;
      const c1 = G.contraste(t.ink, t.bg), c2 = G.contraste(t.mut, t.bg);
      const aviso = c1 < 4.5 || c2 < 3 ? `<p class="status" style="color:#ffb3bf">Atenção: o texto pode ficar difícil de ler sobre esse fundo (contraste ${c1.toFixed(1)}). O ideal é acima de 4,5.</p>`
        : `<p class="status ok">Contraste do texto: ${c1.toFixed(1)} (bom).</p>`;
      return `<section class="caixa dest"><h2>Paletas prontas</h2><p>Um clique troca todas as cores. Depois dá para ajustar cada uma abaixo.</p>
        <div class="paletas">${G.PALETAS.map(([nome, p], i) => `<button type="button" class="paleta" data-acao="paleta" data-i="${i}"><span>${['bg', 'card', 'roxo', 'roxo2', 'amarelo', 'papel'].map(k => `<i style="background:${esc(p[k])}"></i>`).join('')}</span>${esc(nome)}</button>`).join('')}</div></section>
        <section class="caixa"><h2>Cores do site</h2><p>As mudanças aparecem na hora aqui no painel e em “Ver site com rascunho”.</p>
        <div class="cores">${G.CORES.map(([k, nome]) => campo('tema.' + k, nome, 'cor')).join('')}</div>${aviso}</section>`;
    },
    publicar() {
      const nuvem = N.ativa ? `<section class="caixa dest"><h2>Publicar no site</h2>
        <p>Conectado como <b>${esc(N.email())}</b>. Tudo o que você edita fica salvo neste navegador até você publicar. Ao clicar, o site muda para todo mundo na hora, sem trocar arquivo.</p>
        ${msg ? `<p class="status ok" style="margin:10px 0">${esc(msg)}</p>` : ''}
        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:12px">
          <button class="bt pq am" type="button" data-acao="publicar-nuvem">Publicar no site</button>
          <button class="bt pq" type="button" data-acao="descartar" ${temRascunho ? '' : 'disabled'}>Descartar alterações</button>
        </div></section>
        <details class="caixa"><summary style="cursor:pointer;font-weight:700">Cópia de segurança (dados.js)</summary><div style="margin-top:12px">` : '';
      const fimNuvem = N.ativa ? '</div></details>' : '';
      return nuvem + `<section class="caixa dest"><h2>Como publicar as mudanças</h2>
        <ol class="passos">
          <li>O que você edita aqui fica salvo <b>só neste navegador</b>. Use “Ver site com rascunho” para conferir.</li>
          <li>Clique em <b>Baixar dados.js</b> (ou copie o código abaixo).</li>
          <li>No repositório do site (GitHub, Vercel…), substitua o arquivo <b>js/dados.js</b> pelo novo e publique.</li>
          <li>Fotos: o ideal é subir o arquivo para a pasta <b>img/</b> e escrever o caminho (ex.: img/2025-artbot.jpg). Fotos enviadas pelo botão ficam dentro do dados.js, então prefira poucas.</li>
        </ol></section>
        <section class="caixa"><h2>Código do dados.js</h2>
          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:12px">
            <button class="bt pq am" type="button" data-acao="copiar">Copiar código</button>
            <button class="bt pq" type="button" data-acao="baixar">Baixar dados.js</button>
            <label class="bt pq" style="cursor:pointer">Importar dados.js<input type="file" accept=".js,.json,application/json,text/javascript" id="importar" hidden></label>
            <button class="bt pq" type="button" data-acao="descartar" id="bt-descartar" ${temRascunho ? '' : 'disabled'}>Descartar rascunho</button>
          </div>
          ${msg ? `<p class="status ok" style="margin-bottom:10px">${esc(msg)}</p>` : ''}
          <label for="saida">Conteúdo<textarea id="saida" readonly>${esc(gerar())}</textarea></label>
        </section>` + fimNuvem;
    }
  };

  function gerar() {
    return '/* Conteúdo do site do GEAR — gerado pelo painel em ' + new Date().toLocaleString('pt-BR') + ' */\nwindow.GEAR_DADOS = ' + JSON.stringify(dados, null, 2) + ';\n';
  }

  function render() {
    $('conteudo').innerHTML = TELAS[aba]();
    document.querySelectorAll('[data-aba]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.aba === aba)));
    msg = '';
  }

  // eventos
  document.getElementById('abas').addEventListener('click', e => {
    const b = e.target.closest('[data-aba]'); if (!b) return;
    aba = b.dataset.aba; render();
  });

  const cont = $('conteudo');
  cont.addEventListener('input', e => {
    const el = e.target, p = el.dataset.p; if (!p) return;
    por(p, el.dataset.bool ? el.checked : el.dataset.num ? Number(el.value) : el.value);
    if (el.dataset.cor) { G.aplicarTema(dados.tema); const sm = el.parentElement.querySelector('small'); if (sm) sm.textContent = el.value; }
    salvar();
  });
  cont.addEventListener('change', e => {
    const el = e.target;
    if (el.dataset.imgCaminho || (el.tagName === 'SELECT' && /\.arte$/.test(el.dataset.p || ''))) { salvar(true); render(); return; }
    if (el.dataset.img) { carregarImagem(el.files[0], el.dataset.img); return; }
    if (el.dataset.cor) { render(); return; }
    if (el.id === 'importar') importar(el.files[0]);
  });
  cont.addEventListener('submit', e => {
    if (e.target.id !== 'form-prem') return;
    e.preventDefault();
    const n = { id: novoId(), ano: $('qa-ano').value.trim(), evento: $('qa-evento').value.trim(), categoria: $('qa-cat').value.trim(), colocacao: Number($('qa-col').value), robo: $('qa-robo').value.trim() };
    if (!n.ano || !n.evento || !n.categoria) return;
    (dados.premiacoes = dados.premiacoes || []).push(n);
    salvar(true);
    msg = `Adicionada: ${n.ano} · ${G.colocacao(n.colocacao)} · ${n.categoria}`;
    render();
    $('qa-evento').value = n.evento; $('qa-ano').value = n.ano;
    $('qa-cat').focus();
  });
  let confirmaDescarte = false;
  cont.addEventListener('click', e => {
    const b = e.target.closest('[data-acao]'); if (!b) return;
    const a = b.dataset.acao, lista = b.dataset.lista, i = +b.dataset.i;
    const arr = lista ? (pegar(lista) || (por(lista, []), pegar(lista))) : null;
    if (a === 'adicionar') { arr.push(Object.assign({ id: novoId() }, JSON.parse(b.dataset.novo))); salvar(true); render(); cont.querySelector('.lista:last-of-type .item:last-child input')?.focus(); }
    if (a === 'remover') { arr.splice(i, 1); salvar(true); render(); }
    if (a === 'subir' && i > 0) { [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; salvar(true); render(); }
    if (a === 'descer' && i < arr.length - 1) { [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]]; salvar(true); render(); }
    if (a === 'paleta') { dados.tema = Object.assign({}, G.PALETAS[i][1]); G.aplicarTema(dados.tema); salvar(true); msg = 'Paleta aplicada.'; render(); return; }
    if (a === 'limpar-img') { por(b.dataset.p, ''); salvar(true); render(); }
    if (a === 'copiar') {
      const t = gerar();
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { msg = 'Código copiado.'; render(); })
        .catch(() => { const s = $('saida'); s.focus(); s.select(); msg = 'Selecionei o código: use Ctrl+C (ou Copiar no celular).'; });
    }
    if (a === 'baixar') baixar();
    if (a === 'publicar-nuvem') publicarNuvem();
    if (a === 'descartar') {
      if (!confirmaDescarte) { confirmaDescarte = true; b.textContent = 'Clique de novo para descartar'; return; }
      confirmaDescarte = false;
      G.descartarRascunho(); temRascunho = false;
      dados = JSON.parse(JSON.stringify(window.GEAR_DADOS)); G.aplicarTema(dados.tema);
      $('status').textContent = 'Alterações descartadas: mostrando a versão publicada.'; $('status').className = 'status';
      msg = 'Rascunho descartado.'; render();
    }
  });

  async function publicarNuvem() {
    if (publicando) return;
    publicando = true;
    const bt = $('baixar'); const rot = bt.textContent; bt.textContent = 'Publicando…'; bt.disabled = true;
    try {
      salvar(true);
      await N.publicar(dados);
      window.GEAR_DADOS = JSON.parse(JSON.stringify(dados));
      G.descartarRascunho(); temRascunho = false;
      const h = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      $('status').textContent = `Publicado às ${h}. O site já está atualizado.`; $('status').className = 'status ok';
      msg = 'Publicado. Quem abrir o site agora já vê as mudanças.';
    } catch (e) {
      msg = (e && e.message) || 'Não consegui publicar.';
      $('status').textContent = msg; $('status').className = 'status';
      if (/sess/i.test(msg)) { portao(() => { render(); }); }
    }
    bt.textContent = rot; bt.disabled = false; publicando = false;
    aba = 'publicar'; render();
  }

  // ---------- login: senha + verificação em duas etapas + conta de editor ----------
  function tela(html) {
    let g = document.getElementById('portao');
    if (!g) {
      g = document.createElement('div'); g.id = 'portao';
      g.style.cssText = 'position:fixed;inset:0;z-index:200;background:var(--bg);display:grid;place-items:center;padding:20px;overflow:auto';
      document.body.appendChild(g);
    }
    g.innerHTML = `<div class="caixa" style="max-width:400px;width:100%"><img src="img/logo-gear-icone.png" alt="" width="56" style="margin-bottom:10px">${html}</div>`;
    return g;
  }
  function erro(er) { const e = $('lg-erro'); if (e) { e.textContent = er.message || String(er); e.style.color = '#ffb3bf'; } }
  function enviando(f, sim) { const b = f.querySelector('button[type=submit]'); if (b) b.disabled = sim; }

  function portao(depois) {
    const g = tela(`<h2>Painel do GEAR</h2><p>Acesso restrito à equipe.</p>
      <form id="form-login" style="display:grid;gap:12px">
      <label for="lg-email">E-mail<input id="lg-email" type="email" autocomplete="username" required></label>
      <label for="lg-senha">Senha<input id="lg-senha" type="password" autocomplete="current-password" required minlength="8"></label>
      <p class="status" id="lg-erro" role="alert"></p>
      <button class="bt pq am" type="submit">Entrar</button></form>`);
    $('lg-email').focus();
    $('form-login').addEventListener('submit', async e => {
      e.preventDefault(); enviando(e.target, true); $('lg-erro').textContent = '';
      try { await N.entrar($('lg-email').value.trim(), $('lg-senha').value); $('lg-senha').value = ''; segundaEtapa(depois); }
      catch (er) { erro(er); enviando(e.target, false); }
    });
  }
  async function segundaEtapa(depois) {
    try {
      const ok = (await N.fatores()).find(f => f.status === 'verified');
      if (ok) return pedirCodigo(ok.id, depois, false);
      const novo = await N.cadastrar2fa();
      pedirCodigo(novo.id, depois, novo);
    } catch (er) { portao(depois); erro(er); }
  }
  function pedirCodigo(id, depois, cadastro) {
    const qr = cadastro && cadastro.qr ? `<img src="${esc(cadastro.qr)}" alt="QR code para o aplicativo autenticador" width="200" height="200" style="background:#fff;border-radius:10px;padding:8px;margin:6px auto">` : '';
    tela(`<h2>Verificação em duas etapas</h2>
      ${cadastro ? `<p>Primeiro acesso: escaneie o QR code com um aplicativo autenticador (Google Authenticator, Microsoft Authenticator, 1Password, Authy…).</p>${qr}
        <details style="margin-bottom:10px"><summary class="status">Não consigo escanear</summary><p class="status">Digite esta chave no aplicativo:<br><code style="word-break:break-all">${esc(cadastro.segredo || '')}</code></p></details>`
        : '<p>Digite o código de 6 dígitos do seu aplicativo autenticador.</p>'}
      <form id="form-2fa" style="display:grid;gap:12px">
      <label for="lg-cod">Código<input id="lg-cod" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9 ]{6,7}" maxlength="7" required></label>
      <p class="status" id="lg-erro" role="alert"></p>
      <button class="bt pq am" type="submit">Confirmar</button>
      <button class="bt pq" type="button" id="lg-voltar">Voltar</button></form>`);
    $('lg-cod').focus();
    $('lg-voltar').addEventListener('click', () => { N.sair(); portao(depois); });
    $('form-2fa').addEventListener('submit', async e => {
      e.preventDefault(); enviando(e.target, true); $('lg-erro').textContent = '';
      try {
        await N.verificar2fa(id, $('lg-cod').value);
        if (!(await N.souEditor())) {
          N.sair();
          tela(`<h2>Sem permissão</h2><p>Esta conta entrou, mas não está na lista de editores do site. Peça para quem administra o Supabase incluir seu e-mail na tabela <b>editores</b>.</p><button class="bt pq" type="button" id="lg-voltar">Voltar</button>`);
          $('lg-voltar').addEventListener('click', () => portao(depois));
          return;
        }
        document.getElementById('portao').remove(); vigiarInatividade(); depois();
      } catch (er) { erro(er); enviando(e.target, false); $('lg-cod').select(); }
    });
  }
  // sai sozinho depois de 30 minutos sem uso
  function vigiarInatividade() {
    const LIMITE = 30 * 60 * 1000; let ultimo = Date.now();
    ['pointerdown', 'keydown', 'scroll'].forEach(ev => addEventListener(ev, () => { ultimo = Date.now(); }, { passive: true }));
    setInterval(() => { if (Date.now() - ultimo > LIMITE) { N.sair(); location.reload(); } }, 30000);
  }
  // sem Supabase: o painel só abre no próprio computador (localhost)
  const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === 'file:';
  function bloqueado() {
    tela(`<h2>Painel indisponível</h2><p>O login do painel usa o Supabase, que ainda não foi configurado neste site. Veja <b>docs/supabase.md</b> no repositório.</p><a class="bt pq" href="index.html">Voltar ao site</a>`);
  }

  function baixar() {
    try {
      const url = URL.createObjectURL(new Blob([gerar()], { type: 'text/javascript' }));
      const a = document.createElement('a'); a.href = url; a.download = 'dados.js';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    } catch (e) { }
    aba = 'publicar';
    msg = 'Se o download não começou, copie o código abaixo e salve como js/dados.js.';
    render();
  }
  $('baixar').addEventListener('click', N.ativa ? publicarNuvem : baixar);
  if (N.ativa) {
    $('baixar').textContent = 'Publicar no site';
    const so = document.createElement('button'); so.type = 'button'; so.className = 'bt pq'; so.textContent = 'Sair';
    so.addEventListener('click', () => { N.sair(); location.href = 'index.html'; });
    $('baixar').after(so);
  }
  $('ver-site').addEventListener('click', () => { salvar(true); try { sessionStorage.removeItem('gear-ver-publicado'); } catch (e) { } });

  async function colocarFoto(p, dataUrl) {
    if (!N.ativa) { por(p, dataUrl); salvar(true); render(); return; }
    try {
      $('status').textContent = 'Enviando a foto…'; $('status').className = 'status';
      const blob = await (await fetch(dataUrl)).blob();
      por(p, await N.enviarFoto(blob)); salvar(true); render();
    } catch (e) { msg = e.message || 'Não consegui enviar a foto.'; render(); }
  }
  function carregarImagem(arq, p) {
    if (!arq) return;
    const leitor = new FileReader();
    leitor.onload = () => {
      const original = leitor.result;
      if (arq.type === 'image/png' && arq.size < 300000) { colocarFoto(p, original); return; }
      const img = new Image();
      img.onload = () => {
        const max = 1200, k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        colocarFoto(p, c.toDataURL('image/jpeg', .82));
      };
      img.onerror = () => { msg = 'Não consegui ler essa imagem. Use JPG, PNG ou WebP.'; render(); };
      img.src = original;
    };
    leitor.readAsDataURL(arq);
  }

  function importar(arq) {
    if (!arq) return;
    arq.text().then(t => {
      const ini = t.indexOf('{'), fim = t.lastIndexOf('}');
      const novo = JSON.parse(t.slice(ini, fim + 1));
      if (!novo || typeof novo !== 'object' || !novo.geral) throw new Error();
      dados = novo; G.aplicarTema(dados.tema); salvar(true); msg = 'Arquivo importado para o rascunho.'; render();
    }).catch(() => { msg = 'Arquivo inválido: use um dados.js gerado por este painel.'; render(); });
  }

  // início
  function iniciar(hot) {
    carregarDados();
    if (hot && hot.dados) { dados = hot.dados; salvar(true); }
    G.aplicarTema(dados.tema);
    const s = $('status');
    if (temRascunho) { s.textContent = 'Editando o rascunho salvo neste navegador'; s.className = 'status ok'; }
    else s.textContent = 'Mostrando a versão publicada: qualquer edição vira rascunho';
    render();
  }
  function partir() {
    if (window.claude && window.claude.hot && window.claude.hot.ready) window.claude.hot.ready(iniciar); else iniciar(window.claude && window.claude.hot && window.claude.hot.data);
  }
  if (N.ativa) { if (N.completo()) { vigiarInatividade(); partir(); } else { N.sair(); portao(partir); } }
  else if (local) partir();
  else bloqueado();
});
