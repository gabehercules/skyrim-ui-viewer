// Habilidades v5, versão C (05h/05i): céu do jogo + constelação desenhada pela página.
// Estrelas: bloom frio + brilho quente + raios longos que cintilam, somados com mix-blend-mode:screen (luz soma, não cobre).
// Conexões: rastro de cometa em curva leve: cauda que se abre e some perto da estrela de origem, fio fino
// e brilhante chegando na estrela de destino, poeira estelar espalhada em volta e um brilho correndo pelo rastro.
// <body data-sel="índice do talento escolhido ou vazio">
(function () {
  const B = document.body, VEIO = document.body.dataset.trail === 'veio', SEL = B.dataset.sel === '' || B.dataset.sel == null ? -1 : +B.dataset.sel;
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
  const f = n => n.toFixed(1);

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
  let defs = `<radialGradient id="kBloom"><stop offset="0" stop-color="#cfe3ff" stop-opacity=".34"/><stop offset=".35" stop-color="#8fb6ec" stop-opacity=".12"/><stop offset="1" stop-color="#6f9ad8" stop-opacity="0"/></radialGradient>
<radialGradient id="kWarm"><stop offset="0" stop-color="#fff3d8" stop-opacity=".9"/><stop offset=".22" stop-color="#ffdfa3" stop-opacity=".42"/><stop offset=".6" stop-color="#f0bf72" stop-opacity=".08"/><stop offset="1" stop-color="#f0bf72" stop-opacity="0"/></radialGradient>
<radialGradient id="kCool"><stop offset="0" stop-color="#f2f7ff" stop-opacity=".85"/><stop offset=".3" stop-color="#bcd5ff" stop-opacity=".25"/><stop offset="1" stop-color="#9dbdf0" stop-opacity="0"/></radialGradient>
<radialGradient id="kCore"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#fffaf0"/><stop offset="1" stop-color="#fff2d6" stop-opacity="0"/></radialGradient>
<linearGradient id="kRay" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="kRayW" x1="0" x2="1"><stop offset="0" stop-color="#ffe3ad" stop-opacity="0"/><stop offset=".5" stop-color="#fff4dc" stop-opacity=".9"/><stop offset="1" stop-color="#ffe3ad" stop-opacity="0"/></linearGradient>
<filter id="kSoft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter><filter id="kSoft2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
<radialGradient id="kSel"><stop offset="0" stop-color="#ffe2a8" stop-opacity=".18"/><stop offset="1" stop-color="#ffe2a8" stop-opacity="0"/></radialGradient>`;
  let trails = '', dust = '', stars = '';

  // rastro de A (origem) até B (destino)
  let gi = 0;
  const trail = (ax, ay, bx, by, kind) => {
    const id = 'kt' + (gi++);
    const L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L, nx = -uy, ny = ux;
    const bend = L * .07 * (gi % 2 ? 1 : -1);
    const cx = (ax + bx) / 2 + nx * bend, cy = (ay + by) / 2 + ny * bend;
    const Q = t => [(1 - t) * (1 - t) * ax + 2 * (1 - t) * t * cx + t * t * bx, (1 - t) * (1 - t) * ay + 2 * (1 - t) * t * cy + t * t * by];
    const D = t => { const dx = 2 * (1 - t) * (cx - ax) + 2 * t * (bx - cx), dy = 2 * (1 - t) * (cy - ay) + 2 * t * (by - cy), l = Math.hypot(dx, dy); return [-dy / l, dx / l]; };
    const t0 = kind === 'dim' ? .08 : .05, t1 = kind === 'dim' ? .92 : .965;
    const W = kind === 'lit' ? 11 : kind === 'next' ? 7.5 : 0;
    const wid = t => W * Math.pow(1 - t, 1.4) + (kind === 'lit' ? .9 : .5);
    const ribbon = (k) => {
      const Ls = [], Rs = [];
      for (let s = 0; s <= 24; s++) {
        const t = t0 + (t1 - t0) * s / 24, q = Q(t), n = D(t), w = wid(t) * k / 2;
        Ls.push(f(q[0] + n[0] * w) + ' ' + f(q[1] + n[1] * w)); Rs.unshift(f(q[0] - n[0] * w) + ' ' + f(q[1] - n[1] * w));
      }
      return 'M' + Ls.join('L') + 'L' + Rs.join('L') + 'Z';
    };
    const p0 = Q(t0), p1 = Q(t1);
    const gseg = `gradientUnits="userSpaceOnUse" x1="${f(p0[0])}" y1="${f(p0[1])}" x2="${f(p1[0])}" y2="${f(p1[1])}"`;
    const curve = `M${f(p0[0])} ${f(p0[1])}Q${f(cx)} ${f(cy)} ${f(p1[0])} ${f(p1[1])}`;
    if (VEIO && kind !== 'dim') {
      // veio de luz: fios que se entrelaçam, convergem nas estrelas, com bordas suaves e uma luz que percorre cada fio em tempos diferentes
      const strong = kind === 'lit';
      const nS = strong ? 3 : 2, amp = strong ? 7 : 4.5, waves = strong ? 2.5 : 2;
      defs += `<linearGradient id="${id}v" ${gseg}><stop offset="0" stop-color="${strong ? '#f6d9a6' : '#cfe0f6'}" stop-opacity="${strong ? .55 : .3}"/><stop offset=".5" stop-color="${strong ? '#d9f3ee' : '#d6e6f7'}" stop-opacity="${strong ? .75 : .45}"/><stop offset="1" stop-color="#ffffff" stop-opacity="${strong ? .95 : .7}"/></linearGradient>`;
      const strand = (ph, ext) => {
        let d = '';
        for (let s2 = 0; s2 <= 48; s2++) {
          const t = t0 + (t1 - t0) * s2 / 48, q = Q(t), n = D(t), env = Math.sin(Math.PI * s2 / 48);
          const w = amp * env * Math.sin(s2 / 48 * Math.PI * 2 * waves + ph + ext);
          d += (s2 ? 'L' : 'M') + f(q[0] + n[0] * w) + ' ' + f(q[1] + n[1] * w);
        }
        return d;
      };
      // halo comum, largo e desfocado
      trails += `<path d="${curve}" fill="none" stroke="url(#${id}v)" stroke-width="${strong ? 16 : 10}" stroke-opacity="${strong ? .22 : .14}" filter="url(#kSoft2)"/>`;
      for (let k = 0; k < nS; k++) {
        const ph = k * Math.PI * 2 / nS, dur = (strong ? 5 : 7) + k * 1.3, del = -(gi * 1.7 + k * 2.1);
        const a = strand(ph, 0), b = strand(ph, Math.PI * .5), c2 = strand(ph, Math.PI);
        const morph = `<animate attributeName="d" values="${a};${b};${c2};${b};${a}" dur="${(9 + k * 2.5).toFixed(1)}s" repeatCount="indefinite"/>`;
        // borda suave: o mesmo fio desfocado por baixo
        trails += `<path d="${a}" fill="none" stroke="url(#${id}v)" stroke-width="${strong ? 4.5 : 3}" stroke-opacity=".5" filter="url(#kSoft)">${morph}</path>`;
        trails += `<path d="${a}" fill="none" stroke="url(#${id}v)" stroke-width="${strong ? 1.1 : .8}" stroke-linecap="round">${morph}</path>`;
        // luz que percorre o fio, suave e longa, em tempo diferente para cada fio
        trails += `<path class="veio" d="${a}" pathLength="100" fill="none" stroke="${strong ? '#fff4dc' : '#eef5ff'}" stroke-opacity="${strong ? .85 : .55}" stroke-width="${strong ? 5 : 3.5}" stroke-linecap="round" stroke-dasharray="22 78" filter="url(#kSoft)" style="animation-duration:${dur.toFixed(1)}s;animation-delay:${del.toFixed(1)}s">${morph}</path>`;
      }
    } else
    if (kind === 'lit') {
      defs += `<linearGradient id="${id}" ${gseg}><stop offset="0" stop-color="#f2c888" stop-opacity=".05"/><stop offset=".45" stop-color="#f6d6a0" stop-opacity=".32"/><stop offset=".85" stop-color="#fff0d4" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="1"/></linearGradient>`;
      defs += `<linearGradient id="${id}g" ${gseg}><stop offset="0" stop-color="#9dbdf0" stop-opacity="0"/><stop offset=".6" stop-color="#cfe0ff" stop-opacity=".1"/><stop offset="1" stop-color="#fff2d6" stop-opacity=".22"/></linearGradient>`;
      trails += `<path d="${ribbon(3.2)}" fill="url(#${id}g)"/>`;           // névoa larga
      trails += `<path d="${ribbon(1)}" fill="url(#${id})"/>`;              // corpo da cauda
      trails += `<path d="${curve}" fill="none" stroke="url(#${id})" stroke-width=".9"/>`; // fio
      trails += `<path class="comet" d="${curve}" pathLength="100" fill="none" stroke="#fff3da" stroke-opacity=".55" stroke-width="9" stroke-linecap="round" stroke-dasharray="14 86" filter="url(#kSoft2)" style="animation-delay:-${(gi * .9).toFixed(1)}s"/><path class="comet" d="${curve}" pathLength="100" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-linecap="round" stroke-dasharray="8 92" filter="url(#kSoft)" style="animation-delay:-${(gi * .9 - .15).toFixed(2)}s"/>`;
    } else if (kind === 'next') {
      defs += `<linearGradient id="${id}" ${gseg}><stop offset="0" stop-color="#f2c888" stop-opacity=".04"/><stop offset=".5" stop-color="#c8dbf6" stop-opacity=".26"/><stop offset="1" stop-color="#e6f0ff" stop-opacity=".8"/></linearGradient>`;
      trails += `<path d="${ribbon(1)}" fill="url(#${id})"/>`;
      trails += `<path class="comet slow" d="${curve}" pathLength="100" fill="none" stroke="#e6f0ff" stroke-opacity=".45" stroke-width="6" stroke-linecap="round" stroke-dasharray="12 88" filter="url(#kSoft2)" style="animation-delay:-${(gi * 1.3).toFixed(1)}s"/>`;
    }
    // poeira estelar em volta do rastro (nas bloqueadas, é só ela)
    const n = kind === 'lit' ? 34 : kind === 'next' ? 22 : 16;
    for (let k = 0; k < n; k++) {
      const t = t0 + (t1 - t0) * (kind === 'dim' ? k / (n - 1) : Math.pow(rnd(), .8));
      const q = Q(t), nn = D(t), spread = kind === 'dim' ? 2.5 : wid(t) * 1.6 + 3;
      const o = (rnd() - .5) * 2 * spread, rr = kind === 'dim' ? .7 + rnd() * .5 : .4 + rnd() * (kind === 'lit' ? 1.3 : .9);
      const op = kind === 'dim' ? .28 + rnd() * .2 : (kind === 'lit' ? .35 : .25) + rnd() * .5 * (1 - Math.abs(o) / (spread + .01));
      const col = kind === 'lit' ? (rnd() < .5 ? '#fff4dc' : '#dbe8ff') : '#d6e4f7';
      dust += `<circle class="tw" cx="${f(q[0] + nn[0] * o)}" cy="${f(q[1] + nn[1] * o)}" r="${rr.toFixed(2)}" fill="${col}" opacity="${op.toFixed(2)}" style="animation-delay:-${(rnd() * 4).toFixed(2)}s;animation-duration:${(2.4 + rnd() * 2.6).toFixed(2)}s"/>`;
    }
  };
  P.forEach((p, i) => p[5].forEach(j => {
    const a = P[j];
    const kind = lit(st(j)) && lit(st(i)) ? 'lit' : lit(st(j)) && st(i) === 'avail' ? 'next' : 'dim';
    trail(CX + a[3], CY + a[4], CX + p[3], CY + p[4], kind);
  }));

  // estrelas
  const ray = (len, th, rot, grad) => `<rect x="${-len}" y="${-th / 2}" width="${2 * len}" height="${th}" rx="${th / 2}" fill="url(#${grad})" transform="rotate(${rot})"/>`;
  const arc = (rr, a0, a1) => `M${f(Math.cos(a0) * rr)} ${f(Math.sin(a0) * rr)}A${rr} ${rr} 0 0 1 ${f(Math.cos(a1) * rr)} ${f(Math.sin(a1) * rr)}`;
  P.forEach((p, i) => {
    const x = CX + p[3], y = CY + p[4], s = st(i), dl = (i * .83 % 4).toFixed(2);
    let g = `<g transform="translate(${x} ${y})">`;
    if (i === SEL) g += `<circle r="70" fill="url(#kSel)"/>`;
    if (lit(s)) {
      const k = s === 'own' ? 1 : .82;
      g += `<circle r="${74 * k}" fill="url(#kBloom)"/>`;
      g += `<circle class="brth" r="${30 * k}" fill="url(#kWarm)" style="animation-delay:-${dl}s"/>`;
      g += `<g class="spk" style="animation-delay:-${dl}s">${ray(58 * k, 2, 0, 'kRay')}${ray(46 * k, 2, 90, 'kRay')}${ray(20 * k, 1.3, 45, 'kRayW')}${ray(20 * k, 1.3, -45, 'kRayW')}</g>`;
      g += `<g class="spk2" style="animation-delay:-${dl}s">${ray(30 * k, 1, 22, 'kRayW')}${ray(30 * k, 1, -68, 'kRayW')}</g>`;
      g += `<circle r="${8 * k}" fill="url(#kCore)"/><circle r="2.6" fill="#fff"/>`;
    } else if (s === 'avail') {
      g += `<circle r="44" fill="url(#kBloom)" opacity=".8"/>`;
      g += `<circle class="brth" r="16" fill="url(#kCool)" style="animation-delay:-${dl}s"/>`;
      g += `<g class="spk" style="animation-delay:-${dl}s">${ray(26, 1.4, 0, 'kRay')}${ray(22, 1.4, 90, 'kRay')}</g>`;
      g += `<circle r="4.2" fill="url(#kCore)"/><circle r="1.7" fill="#fff"/>`;
      g += `<g class="spin"><circle r="13" fill="none" stroke="#dbe8ff" stroke-opacity=".5" stroke-width=".9" stroke-dasharray="1.2 4.6"/></g>`;
    } else {
      g += `<circle r="14" fill="url(#kBloom)" opacity=".45"/>`;
      g += `<g class="tw2" style="animation-delay:-${dl}s">${ray(8, .8, 0, 'kRay')}${ray(8, .8, 90, 'kRay')}</g><circle r="1.9" fill="#c4d3e6" opacity=".75"/>`;
    }
    // graus: anel em segmentos em volta
    if (p[2] > 1) {
      const R = lit(s) ? 17 : 13, n = p[2], gap = .34, step = Math.PI * 2 / n;
      for (let kk = 0; kk < n; kk++) {
        const a0 = -Math.PI / 2 + kk * step + gap / 2, a1 = a0 + step - gap, on = kk < p[1];
        g += `<path d="${arc(R, a0, a1)}" fill="none" stroke="${on ? '#ffe7b8' : '#c9d6e6'}" stroke-opacity="${on ? .95 : .4}" stroke-width="${on ? 1.8 : 1.2}" stroke-linecap="round"/>`;
      }
    }
    if (i === SEL) {
      g += `<g class="spin slow"><circle r="25" fill="none" stroke="#e8d3a2" stroke-opacity=".8" stroke-width="1" stroke-dasharray="26 13.3"/>` +
        `<path d="M0 -36 L3.2 -32.5 L0 -29 L-3.2 -32.5 Z" fill="#e8d3a2"/><path d="M0 36 L3.2 32.5 L0 29 L-3.2 32.5 Z" fill="#e8d3a2" opacity=".6"/></g>`;
    }
    stars += g + '</g>';
  });

  const cons = mk('under cons');
  cons.innerHTML = `<defs>${defs}</defs><g class="add">${trails}</g><g class="add">${dust}</g><g class="add">${stars}</g>`;
  const Lr = document.querySelector('.L');
  Lr.insertBefore(cons, Lr.firstChild);

  // rótulos
  const lab = document.createElement('div');
  lab.className = 'plabels c5';
  lab.innerHTML = P.map((p, i) => {
    const s = st(i), rk = p[2] > 1 ? ` <i>${p[1]}/${p[2]}</i>` : '';
    return `<span class="pl ${s}${i === SEL ? ' on' : ''}" style="left:${CX + p[3]}px;top:${CY + p[4]}px">${p[0]}${rk}</span>`;
  }).join('');
  Lr.appendChild(lab);
})();
