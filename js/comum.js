/* Funções usadas por todas as páginas do site. */
window.GEAR = (function () {
  const CHAVE = 'gear-rascunho-v1';

  function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // Lê o rascunho do painel (se houver) ou o conteúdo publicado em dados.js
  function dados() {
    const base = JSON.parse(JSON.stringify(window.GEAR_DADOS || {}));
    try {
      const r = localStorage.getItem(CHAVE);
      if (r) { const d = JSON.parse(r); d._rascunho = true; return d; }
    } catch (e) { /* sem localStorage */ }
    return base;
  }
  function salvarRascunho(d) {
    try { localStorage.setItem(CHAVE, JSON.stringify(d)); return true; } catch (e) { return false; }
  }
  function descartarRascunho() {
    try { localStorage.removeItem(CHAVE); } catch (e) { }
  }

  function colocacao(n) {
    n = Number(n);
    if (!n) return 'Homenagem';
    return n + 'º lugar';
  }
  function classeMedalha(n) {
    n = Number(n);
    if (!n) return 'med hon';
    return 'med' + (n <= 3 ? ' p' + n : '');
  }

  // Ilustrações usadas quando ainda não há foto
  const ARTES = {
    sumo: `<rect width="400" height="300" fill="#17131e"/><circle cx="330" cy="60" r="90" fill="var(--roxo)" opacity=".18"/>
      <ellipse cx="200" cy="215" rx="170" ry="52" fill="#08070b"/><ellipse cx="200" cy="210" rx="160" ry="46" fill="none" stroke="var(--papel)" stroke-width="6"/>
      <ellipse cx="200" cy="210" rx="140" ry="38" fill="#0e0c12"/>
      <ellipse cx="200" cy="200" rx="78" ry="12" fill="#000" opacity=".6"/>
      <path d="M128 196 L146 140 H254 L272 196 Z" fill="var(--roxo)"/><path d="M146 140 H254 L262 164 H138 Z" fill="var(--roxo2)"/>
      <path d="M118 198 L130 182 H270 L282 198 Z" fill="#cfd3da"/><path d="M118 198 H282 L278 204 H122 Z" fill="#8d8f96"/>
      <rect x="160" y="122" width="80" height="20" rx="3" fill="#2f8a4a"/><rect x="170" y="150" width="60" height="18" rx="3" fill="#0c0a10"/>
      <text x="200" y="164" font-family="Roboto Condensed,Arial" font-weight="700" font-size="12" fill="#fff" text-anchor="middle">GEAR</text>
      <path d="M214 122 C220 100 238 96 248 104" stroke="#e2433a" stroke-width="4" fill="none"/><rect x="242" y="98" width="18" height="10" rx="2" fill="var(--amarelo)" transform="rotate(20 251 103)"/>`,
    linha: `<rect width="400" height="300" fill="var(--papel)"/><path d="M-10 240 C80 240 90 120 190 120 S330 60 410 90" stroke="#111" stroke-width="22" fill="none"/>
      <path d="M-10 240 C80 240 90 120 190 120 S330 60 410 90" stroke="var(--papel)" stroke-width="4" fill="none" stroke-dasharray="2 18" opacity=".5"/>
      <g transform="translate(176 92) rotate(-14)"><ellipse cx="30" cy="62" rx="56" ry="10" fill="#000" opacity=".18"/>
      <rect x="-12" y="8" width="84" height="50" rx="8" fill="var(--roxo)"/><rect x="-4" y="16" width="36" height="22" rx="3" fill="#16121c"/>
      <rect x="40" y="18" width="24" height="12" rx="2" fill="var(--amarelo)"/><rect x="-22" y="14" width="10" height="38" rx="3" fill="#16121c"/><rect x="72" y="14" width="10" height="38" rx="3" fill="#16121c"/>
      <path d="M-4 58 H64 L74 74 H-14 Z" fill="var(--roxo2)"/>${[0,1,2,3,4].map(i=>`<circle cx="${-8+i*18}" cy="76" r="4" fill="var(--amarelo)"/>`).join('')}</g>`,
    artbot: `<rect width="400" height="300" fill="#17131e"/><rect x="40" y="40" width="320" height="220" fill="var(--papel)" transform="rotate(-3 200 150)"/>
      <path d="M200 150 m-6 0 a6 6 0 1 1 12 0 a14 14 0 1 1 -28 0 a24 24 0 1 1 48 0 a36 36 0 1 1 -72 0 a50 50 0 1 1 100 0 a64 64 0 1 1 -128 0" fill="none" stroke="var(--roxo)" stroke-width="4"/>
      <path d="M90 230 C130 210 150 250 190 226" stroke="var(--amarelo)" stroke-width="5" fill="none"/>
      <g transform="translate(250 150)"><circle r="34" fill="var(--roxo2)"/><circle r="24" fill="#16121c"/><circle cx="-8" cy="-4" r="4" fill="var(--amarelo)"/><circle cx="8" cy="-4" r="4" fill="var(--amarelo)"/>
      <rect x="-4" y="24" width="8" height="34" fill="var(--amarelo)"/><path d="M-4 58 H4 L0 68 Z" fill="#111"/></g>`,
    lego: `<rect width="400" height="300" fill="#17131e"/><ellipse cx="200" cy="250" rx="150" ry="22" fill="#000" opacity=".5"/>
      ${[[90,170,'var(--roxo)'],[180,170,'var(--roxo2)'],[270,170,'var(--roxo)'],[135,110,'var(--amarelo)'],[225,110,'var(--papel)'],[180,50,'var(--roxo2)']].map(([x,y,c])=>`<g><rect x="${x-40}" y="${y}" width="80" height="60" rx="4" fill="${c}"/><rect x="${x-40}" y="${y+48}" width="80" height="12" fill="#000" opacity=".18"/>${[-20,20].map(o=>`<rect x="${x+o-11}" y="${y-10}" width="22" height="12" rx="3" fill="${c}"/>`).join('')}</g>`).join('')}`,
    evento: `<rect width="400" height="300" fill="#17131e"/><path d="M0 300 L200 60 L400 300 Z" fill="var(--roxo)" opacity=".25"/>
      <rect x="70" y="70" width="260" height="70" rx="6" fill="var(--roxo)"/><text x="200" y="116" font-family="Roboto Condensed,Arial" font-weight="700" font-size="32" fill="#fff" text-anchor="middle">G.E.A.R.</text>
      <rect x="60" y="180" width="280" height="80" rx="6" fill="#221d2c"/><rect x="60" y="180" width="280" height="10" fill="var(--amarelo)"/>
      <circle cx="120" cy="226" r="16" fill="var(--roxo2)"/><circle cx="200" cy="226" r="16" fill="var(--amarelo)"/><circle cx="280" cy="226" r="16" fill="var(--roxo2)"/>`,
    trofeu: `<rect width="400" height="300" fill="#17131e"/><circle cx="200" cy="130" r="110" fill="var(--roxo)" opacity=".28"/>
      <path d="M150 60 H250 V110 C250 150 225 170 200 170 C175 170 150 150 150 110 Z" fill="var(--amarelo)"/>
      <path d="M150 74 C112 74 112 130 158 132 M250 74 C288 74 288 130 242 132" stroke="var(--amarelo)" stroke-width="10" fill="none"/>
      <path d="M200 60 V170" stroke="#fff" stroke-width="6" opacity=".25"/><rect x="190" y="168" width="20" height="36" fill="#d6a80e"/>
      <rect x="150" y="204" width="100" height="22" rx="3" fill="var(--roxo2)"/><rect x="134" y="226" width="132" height="30" rx="3" fill="var(--roxo)"/>`,
    fundacao: `<rect width="400" height="300" fill="var(--roxo)"/><rect width="400" height="300" fill="#000" opacity=".35"/><circle cx="200" cy="150" r="128" fill="var(--roxo2)" opacity=".35"/>
      <image href="img/logo-gear.png" x="80" y="30" width="240" height="240"/>`
  };
  function engrenagem(R, r, dentes) {
    let d = '';
    for (let i = 0; i < dentes; i++) {
      const a = i / dentes * Math.PI * 2, w = Math.PI / dentes * .55;
      const p = [[r, a - w * 1.4], [R, a - w], [R, a + w], [r, a + w * 1.4]].map(([q, t]) => `${(q * Math.cos(t)).toFixed(1)} ${(q * Math.sin(t)).toFixed(1)}`);
      d += (i ? 'L' : 'M') + p.join(' L') + ' ';
    }
    return `<path d="${d}Z"/>`;
  }
  function arte(tipo) {
    return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Ilustração">${ARTES[tipo] || ARTES.sumo}</svg>`;
  }
  function midia(src, tipo, alt) {
    return src ? `<img src="${esc(src)}" alt="${esc(alt || '')}" loading="lazy">` : arte(tipo);
  }
  function iniciais(nome) {
    const p = String(nome || '').replace(/^(Prof(a)?\.|Dr(a)?\.)\s*/gi, '').replace(/(Prof(a)?\.|Dr(a)?\.)\s*/gi, '').trim().split(/\s+/);
    return ((p[0] || '')[0] || '') + (p.length > 1 ? p[p.length - 1][0] : '');
  }


  // ---------- cores ----------
  const TEMA_PADRAO = { bg: '#0c0a10', bg2: '#131019', card: '#1a1622', ink: '#f4f1f8', mut: '#b3abc2', roxo: '#642db2', roxo2: '#7246a7', amarelo: '#f6c51b', papel: '#f2efe9' };
  const CORES = [
    ['bg', 'Fundo'], ['bg2', 'Fundo das faixas'], ['card', 'Cartões'], ['ink', 'Texto'], ['mut', 'Texto secundário'],
    ['roxo', 'Cor principal (roxo)'], ['roxo2', 'Cor de apoio (roxo claro)'], ['amarelo', 'Destaque (amarelo)'], ['papel', 'Papel das molduras']
  ];
  const PALETAS = [
    ['GEAR padrão', TEMA_PADRAO],
    ['Roxo profundo', { bg: '#120b1f', bg2: '#1a1029', card: '#22163a', ink: '#f6f2fb', mut: '#bcb0d0', roxo: '#642db2', roxo2: '#7246a7', amarelo: '#f6c51b', papel: '#f2efe9' }],
    ['Grafite', { bg: '#111214', bg2: '#18191c', card: '#202226', ink: '#f2f2f3', mut: '#aeb0b6', roxo: '#7246a7', roxo2: '#8a5fc0', amarelo: '#ffd23f', papel: '#efefea' }],
    ['Claro', { bg: '#f6f4f9', bg2: '#ebe6f3', card: '#ffffff', ink: '#1b1524', mut: '#5b5368', roxo: '#642db2', roxo2: '#7246a7', amarelo: '#f6c51b', papel: '#ffffff' }]
  ];
  function lum(hex) {
    const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '')); if (!m) return 0;
    const n = parseInt(m[1], 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
    return .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
  }
  function contraste(a, b) { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
  function aplicarTema(t) {
    const tema = Object.assign({}, TEMA_PADRAO, t || {}), r = document.documentElement.style;
    Object.keys(TEMA_PADRAO).forEach(k => r.setProperty('--' + k, tema[k]));
    const escuro = c => lum(c) < .18;
    r.setProperty('--sobre-dest', escuro(tema.amarelo) ? '#ffffff' : '#16121c');
    r.setProperty('--sobre-roxo', escuro(tema.roxo) ? '#ffffff' : '#16121c');
    r.setProperty('--tinta-papel', escuro(tema.papel) ? '#f4f1f8' : '#1b1622');
    r.colorScheme = escuro(tema.bg) ? 'dark' : 'light';
    document.documentElement.classList.toggle('tema-claro', !escuro(tema.bg));
    return tema;
  }

  // ---------- molduras ----------
  const MOLDURAS = [['polaroid', 'Polaroid com fita'], ['reta', 'Polaroid reta'], ['fita', 'Só fita adesiva'], ['rasgado', 'Papel rasgado'], ['cartao', 'Cartão roxo'], ['sem', 'Sem moldura']];
  // ---------- enfeites: figurinhas de LEGO e eletrônica nos cantos da foto ----------
  const SOMBRA = 'rgba(0,0,0,.22)';
  const ICONES = {
    lego: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="4" y="5" width="40" height="40" rx="4" fill="rgba(0,0,0,.25)"/><rect x="4" y="3" width="40" height="40" rx="4" fill="var(--amarelo)" stroke="${SOMBRA}" stroke-width="1.5"/>` +
      [[14, 13], [34, 13], [14, 33], [34, 33]].map(([x, y]) => `<circle cx="${x + .8}" cy="${y + 1.6}" r="7" fill="${SOMBRA}"/><circle cx="${x}" cy="${y}" r="7" fill="var(--amarelo)" stroke="${SOMBRA}" stroke-width="1.2"/><circle cx="${x - 2.2}" cy="${y - 2.2}" r="2.4" fill="#fff" opacity=".4"/>`).join('') + `</svg>`,
    legoLado: `<svg viewBox="0 0 56 40" aria-hidden="true"><rect x="10" y="3" width="12" height="9" rx="1.5" fill="var(--roxo2)" stroke="${SOMBRA}" stroke-width="1.2"/><rect x="34" y="3" width="12" height="9" rx="1.5" fill="var(--roxo2)" stroke="${SOMBRA}" stroke-width="1.2"/>` +
      `<rect x="4" y="10" width="48" height="27" rx="3" fill="var(--roxo2)" stroke="${SOMBRA}" stroke-width="1.5"/><rect x="5" y="30" width="46" height="6" rx="2" fill="rgba(0,0,0,.22)"/><rect x="8" y="13" width="40" height="2.5" rx="1" fill="#fff" opacity=".22"/></svg>`,
    resistor: `<svg viewBox="0 0 64 24" aria-hidden="true"><path d="M3 12H61" stroke="#cfd3da" stroke-width="2.6" stroke-linecap="round"/><rect x="16" y="4.5" width="32" height="15" rx="7.5" fill="var(--papel)" stroke="${SOMBRA}" stroke-width="1.2"/>` +
      `<rect x="22" y="4.8" width="3.2" height="14.4" fill="var(--roxo)"/><rect x="28" y="4.8" width="3.2" height="14.4" fill="var(--roxo2)"/><rect x="34" y="4.8" width="3.2" height="14.4" fill="#16121c"/><rect x="41" y="4.8" width="3" height="14.4" fill="var(--amarelo)"/><rect x="19" y="7" width="26" height="2.4" rx="1.2" fill="#fff" opacity=".45"/></svg>`,
    led: `<svg viewBox="0 0 32 58" aria-hidden="true"><circle cx="16" cy="18" r="15" fill="var(--amarelo)" opacity=".18"/><path d="M12.5 34V55M19.5 34V48" stroke="#cfd3da" stroke-width="2.6" stroke-linecap="round"/>` +
      `<path d="M7 32V17a9 9 0 0 1 18 0v15z" fill="var(--amarelo)" stroke="${SOMBRA}" stroke-width="1.2"/><rect x="4.5" y="30" width="23" height="5" rx="1.5" fill="var(--amarelo)" stroke="${SOMBRA}" stroke-width="1.2"/><path d="M11 21v-4a5 5 0 0 1 5-5" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".6"/></svg>`,
    chip: `<svg viewBox="0 0 48 44" aria-hidden="true">` + [0, 1, 2, 3].map(i => `<rect x="${9 + i * 9.2}" y="2" width="4" height="9" rx="1" fill="#cfd3da"/><rect x="${9 + i * 9.2}" y="33" width="4" height="9" rx="1" fill="#cfd3da"/>`).join('') +
      `<rect x="3" y="9" width="42" height="26" rx="3" fill="#1b1622" stroke="var(--roxo2)" stroke-width="1.6"/><path d="M3 18a4 4 0 0 1 0 8" fill="var(--roxo2)"/><circle cx="10" cy="15" r="1.8" fill="var(--papel)" opacity=".7"/>` +
      `<text x="25" y="25" font-size="7.5" font-family="Roboto Mono,monospace" font-weight="500" text-anchor="middle" fill="var(--amarelo)">GEAR</text></svg>`,
    capacitor: `<svg viewBox="0 0 30 58" aria-hidden="true"><path d="M11 40V55M19 40V50" stroke="#cfd3da" stroke-width="2.6" stroke-linecap="round"/><rect x="4" y="3" width="22" height="38" rx="4" fill="var(--roxo)" stroke="${SOMBRA}" stroke-width="1.2"/>` +
      `<rect x="18" y="3.6" width="6" height="36.8" fill="var(--papel)" opacity=".5"/><path d="M19.5 12h3M19.5 21h3M19.5 30h3" stroke="var(--roxo)" stroke-width="1.6"/><rect x="5" y="6" width="3" height="30" rx="1.5" fill="#fff" opacity=".2"/></svg>`,
    engrenagem: `<svg viewBox="0 0 48 48" aria-hidden="true"><g transform="translate(24 25)">${[0, 45, 90, 135, 180, 225, 270, 315].map(g => `<rect x="-4.5" y="-22" width="9" height="10" rx="1.5" fill="var(--roxo2)" stroke="${SOMBRA}" stroke-width="1.2" transform="rotate(${g})"/>`).join('')}` +
      `<circle r="16" fill="var(--roxo2)" stroke="${SOMBRA}" stroke-width="1.2"/><circle r="9" fill="var(--roxo)"/><circle r="4.5" fill="var(--amarelo)"/><path d="M-11 -6a12 12 0 0 1 8-6" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".35" fill="none"/></g></svg>`,
    roda: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="25" r="21" fill="#1b1622" stroke="${SOMBRA}" stroke-width="1.5"/><circle cx="24" cy="25" r="19" fill="none" stroke="#3a3346" stroke-width="3.5" stroke-dasharray="4 3"/>` +
      `<circle cx="24" cy="25" r="12" fill="var(--amarelo)" stroke="${SOMBRA}" stroke-width="1.2"/>${[0, 72, 144, 216, 288].map(g => `<circle cx="24" cy="17.5" r="1.9" fill="rgba(0,0,0,.28)" transform="rotate(${g} 24 25)"/>`).join('')}<circle cx="24" cy="25" r="4" fill="#16121c"/><path d="M15 20a10 10 0 0 1 6-5" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".45" fill="none"/></svg>`,
    porca: `<svg viewBox="0 0 44 44" aria-hidden="true"><path d="M22 3 39 12.5v19L22 41 5 31.5v-19z" fill="#cfd3da" stroke="${SOMBRA}" stroke-width="1.5"/><path d="M22 3 39 12.5 22 22 5 12.5z" fill="#fff" opacity=".25"/>` +
      `<circle cx="22" cy="22" r="8.5" fill="#8b8f98" stroke="${SOMBRA}" stroke-width="1.2"/><circle cx="22" cy="22" r="6" fill="none" stroke="#6b6f78" stroke-width="1.4" stroke-dasharray="2.5 2"/></svg>`,
    servo: `<svg viewBox="0 0 64 42" aria-hidden="true"><rect x="1" y="18" width="62" height="7" rx="2" fill="var(--roxo)" stroke="${SOMBRA}" stroke-width="1.2"/><rect x="8" y="11" width="48" height="27" rx="3" fill="var(--roxo2)" stroke="${SOMBRA}" stroke-width="1.6"/><rect x="10" y="32" width="44" height="5" rx="2" fill="rgba(0,0,0,.2)"/>` +
      `<rect x="10" y="4" width="24" height="7" rx="3.5" fill="var(--papel)" stroke="${SOMBRA}" stroke-width="1.2"/><circle cx="22" cy="10" r="4" fill="#cfd3da" stroke="${SOMBRA}"/><rect x="34" y="27" width="18" height="4" rx="1" fill="var(--amarelo)"/>` +
      `<path d="M56 30h6M56 33h6M56 36h6" stroke-width="2" stroke-linecap="round" stroke="var(--amarelo)"/><path d="M56 33h6" stroke="#d6453d" stroke-width="2"/><path d="M56 36h6" stroke="#6b5a45" stroke-width="2"/></svg>`,
    ultrassom: `<svg viewBox="0 0 64 40" aria-hidden="true">${[0, 1, 2, 3].map(i => `<rect x="${24 + i * 5}" y="31" width="2.6" height="8" fill="#cfd3da"/>`).join('')}<rect x="2" y="4" width="60" height="28" rx="3" fill="var(--roxo2)" stroke="${SOMBRA}" stroke-width="1.5"/>` +
      [17, 47].map(x => `<circle cx="${x}" cy="18" r="12" fill="#cfd3da" stroke="${SOMBRA}" stroke-width="1.2"/><circle cx="${x}" cy="18" r="8.5" fill="#2b2533"/><circle cx="${x}" cy="18" r="8.5" fill="none" stroke="#4a4256" stroke-width="1.2" stroke-dasharray="1.4 1.6"/><circle cx="${x - 3}" cy="14" r="2" fill="#fff" opacity=".3"/>`).join('') +
      `<rect x="29" y="7" width="6" height="4" rx="1" fill="#cfd3da"/></svg>`,
    placa: `<svg viewBox="0 0 64 46" aria-hidden="true"><rect x="2" y="3" width="60" height="40" rx="4" fill="var(--roxo)" stroke="${SOMBRA}" stroke-width="1.5"/><rect x="0" y="15" width="11" height="13" rx="1.5" fill="#cfd3da" stroke="${SOMBRA}"/>` +
      [7, 57].flatMap(x => [8, 38].map(y => `<circle cx="${x}" cy="${y}" r="2.2" fill="#0c0a10" stroke="#cfd3da" stroke-width="1"/>`)).join('') +
      Array.from({ length: 8 }, (_, i) => `<rect x="${17 + i * 5}" y="6" width="4" height="4" fill="#16121c"/><circle cx="${19 + i * 5}" cy="8" r=".9" fill="var(--amarelo)"/><rect x="${17 + i * 5}" y="35" width="4" height="4" fill="#16121c"/>`).join('') +
      `<rect x="25" y="17" width="20" height="13" rx="1.5" fill="#16121c"/><circle cx="52" cy="22" r="2.2" fill="var(--amarelo)"/><circle cx="52" cy="22" r="4.5" fill="var(--amarelo)" opacity=".25"/></svg>`,
    bateria: `<svg viewBox="0 0 30 58" aria-hidden="true"><rect x="11" y="2" width="8" height="7" rx="1.5" fill="#cfd3da" stroke="${SOMBRA}"/><rect x="4" y="8" width="22" height="47" rx="3.5" fill="var(--roxo)" stroke="${SOMBRA}" stroke-width="1.2"/>` +
      `<path d="M4.6 11.5a3 3 0 0 1 3-3h14.8a3 3 0 0 1 3 3V22H4.6z" fill="var(--amarelo)"/><path d="M15 12v7M11.5 15.5h7" stroke="#16121c" stroke-width="2.2" stroke-linecap="round"/><path d="M11.5 46h7" stroke="var(--papel)" stroke-width="2.2" stroke-linecap="round"/><rect x="6" y="24" width="3" height="28" rx="1.5" fill="#fff" opacity=".2"/></svg>`,
    jumper: `<svg viewBox="0 0 70 34" aria-hidden="true"><path d="M10 25C22 2 42 34 58 10" stroke="rgba(0,0,0,.3)" stroke-width="5.5" fill="none" stroke-linecap="round" transform="translate(1 2)"/><path d="M10 25C22 2 42 34 58 10" stroke="var(--amarelo)" stroke-width="5" fill="none" stroke-linecap="round"/>` +
      `<rect x="1" y="21" width="12" height="8" rx="1.5" fill="#16121c" transform="rotate(-25 7 25)"/><path d="M2 27 -3 29" stroke="#cfd3da" stroke-width="1.8" transform="rotate(-25 7 25)"/>` +
      `<rect x="55" y="5" width="12" height="8" rx="1.5" fill="#16121c" transform="rotate(-35 61 9)"/><path d="M66 9h5" stroke="#cfd3da" stroke-width="1.8" transform="rotate(-35 61 9)"/></svg>`,
    legoPlaca: `<svg viewBox="0 0 76 26" aria-hidden="true"><rect x="2" y="5" width="72" height="19" rx="3" fill="rgba(0,0,0,.25)"/><rect x="2" y="3" width="72" height="19" rx="3" fill="var(--papel)" stroke="${SOMBRA}" stroke-width="1.5"/>` +
      [11, 29, 47, 65].map(x => `<circle cx="${x + .6}" cy="13.8" r="6.2" fill="${SOMBRA}"/><circle cx="${x}" cy="12.5" r="6.2" fill="var(--papel)" stroke="${SOMBRA}" stroke-width="1.2"/><circle cx="${x - 2}" cy="10.5" r="1.8" fill="#fff" opacity=".7"/>`).join('') + `</svg>`,
    legoRedondo: `<svg viewBox="0 0 38 38" aria-hidden="true"><circle cx="19" cy="20.5" r="16" fill="rgba(0,0,0,.25)"/><circle cx="19" cy="19" r="16" fill="var(--amarelo)" stroke="${SOMBRA}" stroke-width="1.5"/><circle cx="19.6" cy="20.2" r="8.5" fill="${SOMBRA}"/>` +
      `<circle cx="19" cy="19" r="8.5" fill="var(--amarelo)" stroke="${SOMBRA}" stroke-width="1.2"/><circle cx="16.4" cy="16.4" r="2.6" fill="#fff" opacity=".45"/></svg>`
  };
  // [ícone, posição, largura]
  const CONJUNTOS = {
    lego: [['lego', 'tr', ''], ['legoLado', 'lb', '']],
    eletronica: [['led', 'tr', 'estreita'], ['resistor', 'lb', 'larga'], ['chip', 'rm', '']],
    misto: [['lego', 'tr', ''], ['resistor', 'lb', 'larga'], ['capacitor', 'rm', 'estreita']],
    lego2: [['legoPlaca', 'tr', 'larga'], ['legoRedondo', 'lb', 'peq'], ['legoLado', 'rm', '']],
    micro: [['placa', 'tr', 'larga'], ['bateria', 'lb', 'estreita'], ['led', 'rm', 'estreita']],
    sensores: [['ultrassom', 'tr', 'larga'], ['jumper', 'lb', 'larga'], ['servo', 'rm', '']],
    mecanica: [['engrenagem', 'tr', ''], ['roda', 'lb', ''], ['porca', 'rm', 'peq']],
    robotica: [['engrenagem', 'tr', ''], ['placa', 'lb', 'larga'], ['roda', 'rm', 'peq']]
  };
  const ENFEITES = [['', 'Nenhum'], ['lego', 'Blocos de LEGO'], ['lego2', 'LEGO colorido'], ['eletronica', 'Eletrônica'], ['micro', 'Placa e bateria'],
    ['sensores', 'Sensores e fios'], ['mecanica', 'Mecânica'], ['misto', 'LEGO + eletrônica'], ['robotica', 'Robótica']];
  function enfeites(tipo) {
    const c = CONJUNTOS[tipo]; if (!c) return '';
    return c.map(([ic, pos, lg], i) => `<span class="enf ${pos} ${lg}" style="--i:${i}">${ICONES[ic]}</span>`).join('');
  }

  function quadro(o) {
    const m = MOLDURAS.some(([k]) => k === o.moldura) ? o.moldura : 'polaroid';
    const fig = `<figure class="pola m-${m}" style="--r:${o.r ?? -1.5}deg;margin:0"><div class="foto"${o.proporcao ? ` style="aspect-ratio:${o.proporcao}"` : ''}>${o.media}</div>` +
      `<figcaption><span>${esc(o.legenda || '')}</span><b>${esc(o.marca || '')}</b></figcaption></figure>`;
    return CONJUNTOS[o.enfeite] ? `<div class="enf-caixa">${fig}${enfeites(o.enfeite)}</div>` : fig;
  }

  // ---------- textos e visibilidade das seções ----------
  function preencherSecoes(d) {
    const S = d.secoes || {};
    document.querySelectorAll('[data-s]').forEach(el => {
      const [a, b] = el.dataset.s.split('.'); const v = S[a] && S[a][b];
      if (typeof v === 'string' && v.trim() !== '') el.textContent = v;
    });
    document.querySelectorAll('[data-sec]').forEach(el => { const x = S[el.dataset.sec]; if (x && x.visivel === false) el.hidden = true; });
    document.querySelectorAll('[data-nav]').forEach(el => { const x = S[el.dataset.nav]; if (x && x.visivel === false) el.hidden = true; });
    return S;
  }

  // Faixa de aviso quando a página mostra o rascunho do painel
  function avisoRascunho(d) {
    if (!d._rascunho) return;
    const b = document.createElement('div');
    b.className = 'rasc';
    b.innerHTML = '<span>Você está vendo o rascunho do painel (só neste navegador).</span><button type="button" id="rasc-sair">Ver versão publicada</button><a href="admin.html">Voltar ao painel</a>';
    document.body.prepend(b);
    b.querySelector('#rasc-sair').addEventListener('click', () => { descartarRascunhoPergunta(); });
  }
  function descartarRascunhoPergunta() {
    // sem confirm(): o rascunho continua disponível no painel até ser descartado lá
    try { sessionStorage.setItem('gear-ver-publicado', '1'); } catch (e) { }
    location.reload();
  }
  function dadosDaPagina() {
    let verPublicado = false;
    try { verPublicado = sessionStorage.getItem('gear-ver-publicado') === '1'; } catch (e) { }
    if (verPublicado) return JSON.parse(JSON.stringify(window.GEAR_DADOS || {}));
    return dados();
  }

  // Acesso escondido ao painel: clicar 5 vezes no © do rodapé ou digitar "gear" + Enter... ou apenas "geargear"
  function acessoSecreto() {
    let cliques = 0, t;
    document.querySelectorAll('.segredo').forEach(el => el.addEventListener('click', () => {
      cliques++; clearTimeout(t); t = setTimeout(() => cliques = 0, 1500);
      if (cliques >= 5) location.href = 'admin.html';
    }));
    let buf = '';
    addEventListener('keydown', e => {
      if (e.target.closest && e.target.closest('input,textarea,select')) return;
      buf = (buf + (e.key || '')).slice(-8).toLowerCase();
      if (buf === 'geargear') location.href = 'admin.html';
    });
  }

  function preencherGeral(d) {
    const g = d.geral || {};
    document.querySelectorAll('[data-g]').forEach(el => { const v = g[el.dataset.g]; if (v !== undefined && v !== '') el.textContent = v; });
    document.querySelectorAll('[data-link]').forEach(el => { const v = g[el.dataset.link]; if (v) el.href = v; else el.hidden = true; });
    document.querySelectorAll('[data-g-src]').forEach(el => { const v = g[el.dataset.gSrc]; if (v) el.src = v; });
    const ano = document.getElementById('ano-atual'); if (ano) ano.textContent = new Date().getFullYear();
  }

  // Movimento: revelar ao rolar, sombra do cabeçalho e seção atual no menu
  const semMovimento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function animar(seletor) {
    const topo = document.querySelector('.topo');
    if (topo) {
      const f = () => topo.classList.toggle('rolou', scrollY > 8);
      addEventListener('scroll', f, { passive: true }); f();
    }
    if (semMovimento() || !('IntersectionObserver' in window)) return;
    const alvos = [...document.querySelectorAll(seletor)].filter(el => el.getBoundingClientRect().top > innerHeight * .92);
    const obsRev = new IntersectionObserver(es => {
      const novos = es.filter(e => e.isIntersecting).map(e => e.target);
      novos.forEach((el, i) => {
        el.style.setProperty('--d', Math.min(i, 6) * 70 + 'ms'); el.classList.add('vis'); obsRev.unobserve(el);
        const fim = ev => { if (ev.target !== el) return; el.classList.remove('rev', 'vis'); el.style.removeProperty('--d'); el.removeEventListener('transitionend', fim); };
        el.addEventListener('transitionend', fim);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    alvos.forEach(el => { el.classList.add('rev'); obsRev.observe(el); });
    // links do menu que apontam para seções desta página
    const links = [...document.querySelectorAll('.menu a[href^="#"]')];
    const secoes = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
    if (secoes.length) {
      const obsMenu = new IntersectionObserver(es => es.forEach(e => {
        if (!e.isIntersecting) return;
        links.forEach(a => a.classList.toggle('atual', a.getAttribute('href') === '#' + e.target.id));
      }), { rootMargin: '-45% 0px -50% 0px' });
      secoes.forEach(s => obsMenu.observe(s));
    }
  }
  // efeito curto quando uma lista é redesenhada por um filtro
  function surgir(container) {
    if (semMovimento()) return;
    [...container.children].forEach((el, i) => { el.style.setProperty('--d', Math.min(i, 8) * 45 + 'ms'); el.classList.remove('surge'); void el.offsetWidth; el.classList.add('surge'); });
  }

  return { ENFEITES, enfeites, ICONES, CONJUNTOS, TEMA_PADRAO, CORES, PALETAS, contraste, aplicarTema, MOLDURAS, quadro, preencherSecoes, animar, surgir, CHAVE, esc, dados, dadosDaPagina, salvarRascunho, descartarRascunho, colocacao, classeMedalha, arte, midia, iniciais, avisoRascunho, acessoSecreto, preencherGeral, engrenagem };
})();
