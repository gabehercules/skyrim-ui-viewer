// Habilidades v5, versão C (05h/05i): céu do jogo + constelação desenhada pela página, com estrelas
// em camadas (halo, raios, núcleo, anel de graus) e hastes de luz (feixe com gradiente, brilho e
// partículas correndo). Só gradientes, traços e animação CSS: nada de filtro SVG pesado.
// <body data-sel="índice do talento escolhido ou vazio">
(function () {
  const B = document.body, SEL = B.dataset.sel === '' || B.dataset.sel == null ? -1 : +B.dataset.sel;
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
  const AVAIL = new Set([2, 3, 4]);
  P.forEach(p => { p[3] = Math.round(p[3] * 1.2); p[4] = Math.round(p[4] * 1.2); });
  const st = i => P[i][1] >= P[i][2] ? 'own' : P[i][1] > 0 ? 'part' : AVAIL.has(i) ? 'avail' : 'lock';
  const lit = s => s === 'own' || s === 'part';

  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const ns = 'http://www.w3.org/2000/svg';
  const mk = (cls) => { const s = document.createElementNS(ns, 'svg'); s.setAttribute('class', cls); s.setAttribute('viewBox', '0 0 1920 1080'); s.setAttribute('width', 1920); s.setAttribute('height', 1080); return s; };

  /* ---------- céu do jogo (igual ao das outras versões) ---------- */
  let h = `<defs><filter id="neb" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".0026 .0042" numOctaves="5" seed="4"/><feColorMatrix values="0 0 0 0 .08  0 0 0 0 .32  0 0 0 0 .52  0 0 0 1.25 -.42"/></filter>
<radialGradient id="bgx" cx="50%" cy="48%" r="70%"><stop offset="0" stop-color="#10243a"/><stop offset=".6" stop-color="#08111d"/><stop offset="1" stop-color="#04060a"/></radialGradient></defs>
<rect width="1920" height="1080" fill="url(#bgx)"/><rect width="1920" height="1080" filter="url(#neb)" opacity=".95"/>`;
  for (let i = 0; i < 520; i++) {
    const x = rnd() * 1920, y = rnd() * 1080, s = [0.6, 0.8, 1, 1, 1.3, 1.7][Math.floor(rnd() * 6)];
    h += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${s}" fill="#eaf3ff" opacity="${(0.25 + rnd() * 0.6).toFixed(2)}"/>`;
  }
  for (let i = 0; i < 9; i++) {
    const x = rnd() * 1920, y = 140 + rnd() * 800, s = 5 + rnd() * 7;
    h += `<path d="M${x - s} ${y}h${2 * s}M${x} ${y - s}v${2 * s}" stroke="#eaf3ff" stroke-opacity=".45" stroke-width=".8"/><circle cx="${x}" cy="${y}" r="1.4" fill="#fff" opacity=".9"/>`;
  }
  const nb = (pts) => pts.map((p, i) => (i ? `<line x1="${pts[i - 1][0]}" y1="${pts[i - 1][1]}" x2="${p[0]}" y2="${p[1]}" stroke="#cfe6ff" stroke-opacity=".14"/>` : '') + `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="#cfe6ff" opacity=".32"/>`).join('');
  h += nb([[330, 260], [250, 340], [300, 450], [220, 560], [290, 640], [360, 760]]);
  h += nb([[1600, 250], [1690, 330], [1640, 450], [1720, 560], [1660, 660], [1590, 780]]);
  const sky = mk('under'); sky.innerHTML = h; B.insertBefore(sky, B.firstChild);

  /* ---------- constelação ---------- */
  let d = `<defs>
<radialGradient id="cHaloOwn"><stop offset="0" stop-color="#ffe9c2" stop-opacity=".55"/><stop offset=".35" stop-color="#ffd99a" stop-opacity=".16"/><stop offset="1" stop-color="#ffd99a" stop-opacity="0"/></radialGradient>
<radialGradient id="cHaloAv"><stop offset="0" stop-color="#bcd6ff" stop-opacity=".42"/><stop offset=".4" stop-color="#9fc2ff" stop-opacity=".1"/><stop offset="1" stop-color="#9fc2ff" stop-opacity="0"/></radialGradient>
<radialGradient id="cHaloSel"><stop offset="0" stop-color="#ffe2a8" stop-opacity=".22"/><stop offset="1" stop-color="#ffe2a8" stop-opacity="0"/></radialGradient>
<radialGradient id="cCoreOwn"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#fff6e2"/><stop offset=".8" stop-color="#f1d49a" stop-opacity=".9"/><stop offset="1" stop-color="#e8c27a" stop-opacity="0"/></radialGradient>
<radialGradient id="cCoreAv"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#e2eeff"/><stop offset="1" stop-color="#a9c6f0" stop-opacity="0"/></radialGradient>
<radialGradient id="cSpk"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset=".25" stop-color="#fff3da" stop-opacity=".55"/><stop offset="1" stop-color="#fff3da" stop-opacity="0"/></radialGradient>
<radialGradient id="cSpkAv"><stop offset="0" stop-color="#eef5ff" stop-opacity=".85"/><stop offset="1" stop-color="#cfe0ff" stop-opacity="0"/></radialGradient>
<radialGradient id="cDust" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#f6d9a0" stop-opacity=".09"/><stop offset="1" stop-color="#f6d9a0" stop-opacity="0"/></radialGradient>
</defs>`;

  // poeira dourada atrás do caminho já aprendido
  P.forEach((p, i) => { if (lit(st(i))) d += `<circle cx="${CX + p[3]}" cy="${CY + p[4]}" r="95" fill="url(#cDust)"/>`; });

  // hastes: começam e terminam fora do núcleo; feixe com gradiente ao longo da linha
  let gi = 0;
  P.forEach((p, i) => p[5].forEach(j => {
    const a = P[j], ax = CX + a[3], ay = CY + a[4], bx = CX + p[3], by = CY + p[4];
    const L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L;
    const g0 = lit(st(j)) ? 11 : 8, g1 = lit(st(i)) ? 11 : st(i) === 'avail' ? 10 : 7;
    const x1 = ax + ux * g0, y1 = ay + uy * g0, x2 = bx - ux * g1, y2 = by - uy * g1;
    const kind = lit(st(j)) && lit(st(i)) ? 'lit' : lit(st(j)) && st(i) === 'avail' ? 'next' : 'dim';
    const id = 'cl' + (gi++);
    const seg = `x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"`;
    if (kind === 'lit') {
      d += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" ${seg}><stop offset="0" stop-color="#fff1d6" stop-opacity=".95"/><stop offset=".5" stop-color="#f3d9a6" stop-opacity=".5"/><stop offset="1" stop-color="#fff1d6" stop-opacity=".95"/></linearGradient>`;
      d += `<line ${seg} stroke="#f0cf8f" stroke-opacity=".10" stroke-width="9" stroke-linecap="round"/>`;
      d += `<line ${seg} stroke="#f0cf8f" stroke-opacity=".16" stroke-width="3.5" stroke-linecap="round"/>`;
      d += `<line ${seg} stroke="url(#${id})" stroke-width="1.4" stroke-linecap="round"/>`;
      d += `<line class="flow" ${seg} stroke="#fffaf0" stroke-width="2" stroke-linecap="round" stroke-dasharray="0.1 34" style="animation-delay:-${(gi * .37).toFixed(2)}s"/>`;
    } else if (kind === 'next') {
      d += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" ${seg}><stop offset="0" stop-color="#fff1d6" stop-opacity=".8"/><stop offset=".6" stop-color="#c9dcf6" stop-opacity=".32"/><stop offset="1" stop-color="#c9dcf6" stop-opacity=".55"/></linearGradient>`;
      d += `<line ${seg} stroke="#bcd3f2" stroke-opacity=".07" stroke-width="6" stroke-linecap="round"/>`;
      d += `<line ${seg} stroke="url(#${id})" stroke-width="1.1" stroke-linecap="round"/>`;
      d += `<line class="flow slow" ${seg} stroke="#e8f1ff" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="0.1 46" style="animation-delay:-${(gi * .53).toFixed(2)}s"/>`;
    } else {
      // ainda fora de alcance: trilha de poeira (pontinhos)
      d += `<line ${seg} stroke="#a9bdd6" stroke-opacity=".38" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="0.1 7"/>`;
    }
  }));

  // estrelas
  const arc = (rr, a0, a1) => {
    const p0 = [Math.cos(a0) * rr, Math.sin(a0) * rr], p1 = [Math.cos(a1) * rr, Math.sin(a1) * rr];
    return `M${p0[0].toFixed(2)} ${p0[1].toFixed(2)}A${rr} ${rr} 0 0 1 ${p1[0].toFixed(2)} ${p1[1].toFixed(2)}`;
  };
  const spikes = (len, len2, grad, delay) =>
    `<g class="spk" style="animation-delay:-${delay}s"><ellipse rx="${len}" ry="1.1" fill="url(#${grad})"/><ellipse rx="1.1" ry="${len}" fill="url(#${grad})"/>` +
    `<ellipse rx="${len2}" ry=".6" fill="url(#${grad})" transform="rotate(45)"/><ellipse rx="${len2}" ry=".6" fill="url(#${grad})" transform="rotate(-45)"/></g>`;
  P.forEach((p, i) => {
    const x = CX + p[3], y = CY + p[4], s = st(i);
    let g = `<g transform="translate(${x} ${y})">`;
    if (i === SEL) g += `<circle r="60" fill="url(#cHaloSel)"/>`;
    if (lit(s)) {
      const big = s === 'own' ? 1 : .8;
      g += `<circle class="brth" r="${38 * big}" fill="url(#cHaloOwn)" style="animation-delay:-${(i * .7).toFixed(1)}s"/>`;
      g += spikes(34 * big, 13 * big, 'cSpk', (i * .9).toFixed(1));
      g += `<circle r="7.5" fill="url(#cCoreOwn)"/><circle r="2.4" fill="#fff"/>`;
    } else if (s === 'avail') {
      g += `<circle r="26" fill="url(#cHaloAv)"/>`;
      g += spikes(17, 7, 'cSpkAv', (i * .9).toFixed(1));
      g += `<circle r="5" fill="url(#cCoreAv)"/><circle r="1.8" fill="#fff"/>`;
      g += `<g class="spin"><circle r="12.5" fill="none" stroke="#d8e6ff" stroke-opacity=".55" stroke-width="1" stroke-dasharray="1.5 4.5"/></g>`;
    } else {
      g += `<circle r="7" fill="none" stroke="#9fb3cc" stroke-opacity=".22" stroke-width="1"/><circle r="2.6" fill="#a9bbd2" fill-opacity=".55"/>`;
    }
    // graus: anel em segmentos em volta da estrela
    if (p[2] > 1) {
      const R = lit(s) ? 17 : 13, n = p[2], gap = .32, step = Math.PI * 2 / n;
      for (let k = 0; k < n; k++) {
        const a0 = -Math.PI / 2 + k * step + gap / 2, a1 = a0 + step - gap;
        const on = k < p[1];
        g += `<path d="${arc(R, a0, a1)}" fill="none" stroke="${on ? '#f6dfae' : '#c9d6e6'}" stroke-opacity="${on ? .95 : .45}" stroke-width="${on ? 2 : 1.4}" stroke-linecap="round"/>`;
      }
    }
    if (i === SEL) {
      g += `<g class="spin slow"><circle r="24" fill="none" stroke="#e8d3a2" stroke-opacity=".85" stroke-width="1"/>` +
        [0, 90, 180, 270].map(a => `<path d="M0 -28 L0 -35" stroke="#e8d3a2" stroke-width="1.4" transform="rotate(${a})"/>`).join('') +
        `<path d="M0 -38 L3.2 -34.5 L0 -31 L-3.2 -34.5 Z" fill="#e8d3a2"/></g><circle r="31" fill="none" stroke="#e8d3a2" stroke-opacity=".18"/>`;
    }
    d += g + '</g>';
  });
  const cons = mk('under cons'); cons.innerHTML = d;
  const L = document.querySelector('.L');
  L.insertBefore(cons, L.firstChild);

  // rótulos
  const lab = document.createElement('div');
  lab.className = 'plabels c5';
  lab.innerHTML = P.map((p, i) => {
    const s = st(i), rk = p[2] > 1 ? ` <i>${p[1]}/${p[2]}</i>` : '';
    return `<span class="pl ${s}${i === SEL ? ' on' : ''}" style="left:${CX + p[3]}px;top:${CY + p[4]}px">${p[0]}${rk}</span>`;
  }).join('');
  L.appendChild(lab);
})();
