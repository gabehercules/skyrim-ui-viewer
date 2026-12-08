// Habilidades v5: céu + constelação de Uma Mão desenhados para os mockups 05d–05g.
// <body data-sky="jogo|mod" data-sel="índice do talento escolhido ou vazio">
(function () {
  const B = document.body, SKY = B.dataset.sky, SEL = B.dataset.sel === '' || B.dataset.sel == null ? -1 : +B.dataset.sel;
  const CX = 960, CY = 595;
  // talentos de Uma Mão: nome, graus tidos, graus totais, x, y, pais
  const P = [
    ['Homem de Armas', 3, 5, 0, 250, []],
    ['Cortar e Retalhar', 1, 3, -160, 190, [0]],
    ['Quebra-Ossos', 0, 3, -215, 80, [0]],
    ['Espadachim', 0, 3, 160, 190, [0]],
    ['Rajada Dupla', 0, 2, 215, 80, [0]],
    ['Selvageria Dupla', 0, 1, 235, -60, [4]],
    ['Postura de Luta', 1, 1, 0, 105, [0]],
    ['Golpe Selvagem', 0, 1, -80, -40, [6]],
    ['Investida Crítica', 0, 1, 80, -60, [6]],
    ['Golpe Paralisante', 0, 1, 0, -215, [7, 8]],
  ];
  // disponível = pai tido e nível suficiente (no mockup: estes)
  const AVAIL = new Set([2, 3, 4]);
  P.forEach(p => { p[3] = Math.round(p[3] * 1.2); p[4] = Math.round(p[4] * 1.2); });
  const st = i => P[i][1] >= P[i][2] ? 'own' : P[i][1] > 0 ? 'part' : AVAIL.has(i) ? 'avail' : 'lock';

  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'under'); svg.setAttribute('viewBox', '0 0 1920 1080'); svg.setAttribute('width', 1920); svg.setAttribute('height', 1080);
  let h = '';
  const jogo = SKY === 'jogo';
  h += `<defs><filter id="neb" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".0026 .0042" numOctaves="5" seed="${jogo ? 4 : 11}"/><feColorMatrix values="0 0 0 0 ${jogo ? '.08' : '.12'}  0 0 0 0 ${jogo ? '.32' : '.2'}  0 0 0 0 ${jogo ? '.52' : '.34'}  0 0 0 1.25 ${jogo ? '-.42' : '-.55'}"/></filter>
<radialGradient id="halo"><stop offset="0" stop-color="#f3ecdc" stop-opacity=".6"/><stop offset="1" stop-color="#f3ecdc" stop-opacity="0"/></radialGradient>
<radialGradient id="haloA"><stop offset="0" stop-color="#e2c27e" stop-opacity=".5"/><stop offset="1" stop-color="#e2c27e" stop-opacity="0"/></radialGradient>
<radialGradient id="bgx" cx="50%" cy="48%" r="70%"><stop offset="0" stop-color="${jogo ? '#10243a' : '#131a26'}"/><stop offset=".6" stop-color="${jogo ? '#08111d' : '#0a0d14'}"/><stop offset="1" stop-color="#04060a"/></radialGradient></defs>`;
  h += `<rect width="1920" height="1080" fill="url(#bgx)"/><rect width="1920" height="1080" filter="url(#neb)" opacity="${jogo ? .95 : .6}"/>`;
  for (let i = 0; i < 520; i++) {
    const x = rnd() * 1920, y = rnd() * 1080, s = [0.6, 0.8, 1, 1, 1.3, 1.7][Math.floor(rnd() * 6)];
    h += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${s}" fill="#eaf3ff" opacity="${(0.25 + rnd() * 0.6).toFixed(2)}"/>`;
  }
  // brilhos maiores (cruz), como no céu do jogo
  for (let i = 0; i < 9; i++) {
    const x = rnd() * 1920, y = 140 + rnd() * 800, s = 5 + rnd() * 7;
    h += `<path d="M${x - s} ${y}h${2 * s}M${x} ${y - s}v${2 * s}" stroke="#eaf3ff" stroke-opacity=".45" stroke-width=".8"/><circle cx="${x}" cy="${y}" r="1.4" fill="#fff" opacity=".9"/>`;
  }
  if (jogo) {
    // constelações vizinhas (ficam embaixo dos painéis laterais)
    const nb = (pts) => pts.map((p, i) => (i ? `<line x1="${pts[i - 1][0]}" y1="${pts[i - 1][1]}" x2="${p[0]}" y2="${p[1]}" stroke="#cfe6ff" stroke-opacity=".14"/>` : '') + `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="#cfe6ff" opacity=".32"/>`).join('');
    h += nb([[330, 260], [250, 340], [300, 450], [220, 560], [290, 640], [360, 760]]);
    h += nb([[1600, 250], [1690, 330], [1640, 450], [1720, 560], [1660, 660], [1590, 780]]);
  } else {
    // astrolábio por trás da constelação (desenhado pelo mod)
    const R = 330;
    h += `<circle cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="#e8e5de" stroke-opacity=".07"/><circle cx="${CX}" cy="${CY}" r="${R + 14}" fill="none" stroke="#e8e5de" stroke-opacity=".12"/>`;
    for (let a = 0; a < 360; a += 5) {
      const big = a % 30 === 0, rad = a * Math.PI / 180, r1 = R + 14, r2 = r1 + (big ? 12 : 5);
      h += `<line x1="${(CX + r1 * Math.cos(rad)).toFixed(1)}" y1="${(CY + r1 * Math.sin(rad)).toFixed(1)}" x2="${(CX + r2 * Math.cos(rad)).toFixed(1)}" y2="${(CY + r2 * Math.sin(rad)).toFixed(1)}" stroke="#e8e5de" stroke-opacity="${big ? .3 : .14}"/>`;
    }
    h += `<circle cx="${CX}" cy="${CY}" r="${R * .55}" fill="none" stroke="#e8e5de" stroke-opacity=".05" stroke-dasharray="2 7"/>`;
  }
  // linhas
  P.forEach((p, i) => p[5].forEach(j => {
    const a = P[j], on = st(j) === 'own' && st(i) !== 'lock' && st(i) !== 'avail' ? 1 : 0, nx = st(i) === 'avail';
    const col = jogo ? '#cfe6ff' : on ? '#efe6cf' : nx ? '#c8a868' : '#e8e5de';
    const op = on ? (jogo ? .75 : .85) : nx ? (jogo ? .4 : .5) : (jogo ? .2 : .16);
    h += `<line x1="${CX + a[3]}" y1="${CY + a[4]}" x2="${CX + p[3]}" y2="${CY + p[4]}" stroke="${col}" stroke-opacity="${op}" stroke-width="${on ? 2 : 1.4}" ${!jogo && !on && !nx ? 'stroke-dasharray="3 6"' : ''}/>`;
  }));
  // estrelas
  P.forEach((p, i) => {
    const x = CX + p[3], y = CY + p[4], s = st(i);
    if (jogo) {
      if (s === 'own' || s === 'part') h += `<circle cx="${x}" cy="${y}" r="22" fill="url(#halo)"/><circle cx="${x}" cy="${y}" r="7" fill="#fff"/>`;
      else if (s === 'avail') h += `<circle cx="${x}" cy="${y}" r="5.5" fill="#fff" opacity=".9"/>`;
      else h += `<circle cx="${x}" cy="${y}" r="4.5" fill="#9fb6cc" opacity=".45"/>`;
    } else {
      if (s === 'own' || s === 'part') h += `<circle cx="${x}" cy="${y}" r="26" fill="url(#halo)"/><path d="M${x} ${y - 9}L${x + 9} ${y}L${x} ${y + 9}L${x - 9} ${y}Z" fill="#f3ecdc"/>`;
      else if (s === 'avail') h += `<circle cx="${x}" cy="${y}" r="20" fill="url(#haloA)"/><path d="M${x} ${y - 8}L${x + 8} ${y}L${x} ${y + 8}L${x - 8} ${y}Z" fill="none" stroke="#e2c27e" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="2" fill="#e2c27e"/>`;
      else h += `<path d="M${x} ${y - 6}L${x + 6} ${y}L${x} ${y + 6}L${x - 6} ${y}Z" fill="#0b0e14" stroke="#7d8794" stroke-width="1.2"/>`;
      // graus: pontinhos embaixo
      if (p[2] > 1) for (let k = 0; k < p[2]; k++) {
        const dx = x + (k - (p[2] - 1) / 2) * 8;
        h += `<circle cx="${dx}" cy="${y + 17}" r="2" fill="${k < p[1] ? '#f3ecdc' : 'none'}" stroke="${k < p[1] ? 'none' : '#7d8794'}" stroke-width="1"/>`;
      }
    }
    if (i === SEL) h += `<circle cx="${x}" cy="${y}" r="17" fill="none" stroke="#e8d3a2" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="26" fill="none" stroke="#e8d3a2" stroke-opacity=".35"/>`;
  });
  svg.innerHTML = h;
  B.insertBefore(svg, B.firstChild);

  // rótulos
  const L = document.querySelector('.L'), lab = document.createElement('div');
  lab.className = 'plabels';
  lab.innerHTML = P.map((p, i) => {
    const s = st(i), rk = p[2] > 1 ? ` <i>${p[1]}/${p[2]}</i>` : '';
    return `<span class="pl ${s}${i === SEL ? ' on' : ''}" style="left:${CX + p[3]}px;top:${CY + p[4]}px">${p[0]}${jogo ? rk : ''}</span>`;
  }).join('');
  L.appendChild(lab);
  // linha do talento escolhido até o cartão (versão B)
  const lead = document.querySelector('[data-lead]');
  if (lead && SEL >= 0) {
    const p = P[SEL], x = CX + p[3] + 30, y = CY + p[4], x2 = +lead.dataset.lead;
    const s2 = document.createElementNS(ns, 'svg');
    s2.setAttribute('class', 'under'); s2.setAttribute('width', 1920); s2.setAttribute('height', 1080); s2.style.zIndex = 1;
    s2.innerHTML = `<line x1="${x}" y1="${y}" x2="${x2}" y2="${y}" stroke="#e8d3a2" stroke-opacity=".45"/><circle cx="${x2}" cy="${y}" r="3" fill="#e8d3a2"/>`;
    L.appendChild(s2);
    lead.style.top = (y - 250) + 'px';
  }
})();
