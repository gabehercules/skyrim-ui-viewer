/* GuildMaster · Menu da Guilda (protótipo Prisma UI)
 *
 * Tudo aqui é de mentira: nenhum dado vem do jogo ainda. O objetivo é testar
 * legibilidade, navegação por gamepad/teclado e o estilo (translúcido x chapado).
 *
 * Ligação com o C++ (src/UI/GuildMenu.cpp):
 *   C++ -> JS : window.gmOnOpen(""), window.gmOnClose("")        (InteropCall)
 *   JS  -> C++: window.gmClose(""), window.gmSound("UIMenuOK"),
 *               window.gmBlur("1"|"0"), window.gmLog("texto")      (RegisterJSListener)
 * Fora do jogo (abrindo o index.html num navegador) essas funções não existem
 * e o menu abre sozinho, para dar para ajustar o visual sem abrir o Skyrim.
 */
(function () {
  'use strict';

  const IN_GAME = !!window.prismaUi;
  const stage = document.getElementById('stage');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  function native(name, arg) {
    if (typeof window[name] === 'function') {
      try { window[name](String(arg ?? '')); } catch (e) { /* ignora */ }
    }
  }
  const sound = (id) => native('gmSound', id);
  const log = (t) => native('gmLog', t);

  /* ---------- peças repetidas (iguais ao parts.js dos mockups) ---------- */
  const CREST = (s = 70) => `<svg width="${s}" height="${s * 1.15}" viewBox="0 0 100 115"><path d="M8 8h84v44c0 29-19 46-42 56C27 98 8 81 8 52z" fill="rgba(232,229,222,.06)" stroke="#d9d5cc" stroke-width="2.2"/><path d="M14 14h72v38c0 25-16 40-36 49C30 92 14 77 14 52z" fill="none" stroke="rgba(232,229,222,.3)" stroke-width="1"/><path d="M14 66l36-26 36 26v8L50 48 14 74z" fill="#d9d5cc"/><circle cx="50" cy="26" r="8" fill="#d9d5cc"/><circle cx="54" cy="23" r="7" fill="#101012"/><path d="M50 78l3.5 8 8.5 1-6.5 5.5 2 8.5-7.5-4.5-7.5 4.5 2-8.5-6.5-5.5 8.5-1z" fill="#c8a868"/></svg>`;
  const SIDE = `
<div class="row" style="gap:18px;align-items:center">${CREST(64)}<div class="col" style="gap:6px"><div class="t1" style="font-size:26px">Corvo Cinzento</div><div class="lab n" style="font-size:11.5px">Livro-razão da guilda</div></div></div>
<div class="lab" style="margin-top:34px">Companhia</div>
<div class="col" style="margin-top:8px">
 <div class="kv"><span>Rótulo</span><span>Mercenários</span></div>
 <div class="kv"><span>Situação</span><span>Não registrada</span></div>
 <div class="kv"><span>Nível</span><span class="num">4</span></div>
 <div class="kv"><span>Membros</span><span class="num">7 de 8 camas</span></div>
 <div class="kv"><span>Tesouro</span><span class="num">4.820 ouro</span></div>
 <div class="kv"><span>Fama</span><span class="num">312</span></div>
</div>
<div class="col" style="gap:8px;margin-top:10px"><div class="row mu" style="font-size:13px"><span>Nível 5</span><span class="sp"></span><span class="num">1.860 / 3.000</span></div><div class="bar"><i style="width:62%"></i></div></div>
<div class="lab" style="margin-top:34px">Objetivo</div>
<div style="margin-top:10px;font-size:16px">Acabar com 100 grupos de bandidos</div>
<div class="col" style="gap:8px;margin-top:10px"><div class="bar"><i style="width:37%"></i></div><div class="row mu num" style="font-size:13px"><span>37 de 100</span></div></div>
<div class="lab" style="margin-top:34px">Sede</div>
<div style="margin-top:10px">Halted Stream Camp</div><div class="mu" style="font-size:14px;margin-top:2px">Whiterun Hold</div>`;

  const TAB_IDS = $$('.scr[data-tab]').map((s) => s.id);
  const EXTRA_IDS = $$('.scr[data-extra]').map((s) => s.id);

  $$('[data-side]').forEach((e) => (e.innerHTML = SIDE));
  $$('[data-crest]').forEach((e) => (e.innerHTML = CREST(+e.dataset.crest)));
  $$('.fr').forEach((f) => f.insertAdjacentHTML('afterbegin', '<i class="c c1"></i><i class="c c2"></i><i class="c c3"></i><i class="c c4"></i><i class="dt"></i><i class="db"></i>'));

  /* ---------- estado ---------- */
  const S = {
    style: 'transl',      // 'transl' | 'chapado'
    alpha: 0.8,           // opacidade dos painéis/véu no modo translúcido
    blur: true,           // desfoque nativo do jogo atrás do menu (UIBlurManager)
    input: IN_GAME ? 'pad' : 'kb',
    screen: 'visao',
    back: null,           // tela para onde B volta (subtelas e extras)
    focus: {},            // último foco de cada tela
  };

  /* ---------- glifos: gamepad x teclado ---------- */
  const GLYPH = {
    A: { pad: 'A', kb: 'Enter', round: true },
    B: { pad: 'B', kb: 'Esc', round: true },
    X: { pad: 'X', kb: 'R', round: true },
    Y: { pad: 'Y', kb: 'F', round: true },
    LBRB: { pad: ['LB', 'RB'], kb: ['Q', 'E'] },
    PAD: { pad: ['✛'], kb: ['Setas'] },
  };
  function renderKeys() {
    $$('[data-keys]').forEach((bar) => {
      const parts = bar.dataset.keys.split(',').map((p) => p.split(':'));
      const html = parts.map(([k, label]) => {
        const g = GLYPH[k];
        const v = g[S.input];
        const caps = Array.isArray(v) ? v.map((x) => `<b>${x}</b>`).join('') : `<b class="${g.round && S.input === 'pad' ? 'g' : ''}">${v}</b>`;
        return `<span class="kb">${caps}${label}</span>`;
      }).join('');
      bar.innerHTML = html + `<span class="sp"></span><span>${bar.dataset.foot || 'Livro-razão · na Sede'}</span>`;
    });
    const tk = S.input === 'pad' ? ['LB', 'RB'] : ['Q', 'E'];
    $$('[data-tabs]').forEach((nav) => {
      const on = nav.closest('.scr').dataset.tab;
      nav.innerHTML = `<span class="k">${tk[0]}</span>` + TAB_IDS.map((id) => {
        const t = document.getElementById(id).dataset.tab;
        return `<span data-goto="${id}" class="${t === on ? 'on' : ''}">${t}</span>`;
      }).join('') + `<span class="k">${tk[1]}</span>`;
    });
    renderDbg();
  }
  function setInput(mode) {
    if (S.input !== mode) { S.input = mode; renderKeys(); }
  }

  /* ---------- faixa de teste e avisos ---------- */
  function renderDbg() {
    const pad = S.input === 'pad';
    $('#dbg').innerHTML =
      `Protótipo · dados falsos<br>` +
      `<b>${pad ? 'View/Back' : 'V'}</b> telas extras · <b>${pad ? 'Start' : 'T'}</b> estilo: ${S.style === 'transl' ? 'translúcido' : 'chapado'}<br>` +
      `<b>${pad ? 'LT / RT' : '[ / ]'}</b> opacidade: ${Math.round(S.alpha * 100)}% · <b>${pad ? 'R3' : 'G'}</b> desfoque: ${S.blur ? 'ligado' : 'desligado'}`;
  }
  let toastT = 0;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove('show'), 1600);
  }

  /* ---------- escala: palco 1920x1080 cabe na tela do jogo ---------- */
  function fit() {
    const w = window.innerWidth, h = window.innerHeight;
    const k = Math.min(w / 1920, h / 1080);
    stage.style.transform = `translate(${(w - 1920 * k) / 2}px, ${(h - 1080 * k) / 2}px) scale(${k})`;
  }
  window.addEventListener('resize', fit);

  /* ---------- estilo ---------- */
  function applyStyle() {
    stage.classList.toggle('transl', S.style === 'transl');
    stage.classList.toggle('chapado', S.style === 'chapado');
    stage.style.setProperty('--a', S.alpha.toFixed(2));
    renderDbg();
  }

  /* ---------- telas e foco ---------- */
  const scr = () => document.getElementById(S.screen);
  const navs = (s = scr()) => $$('[data-nav]', s).filter((e) => !e.classList.contains('off'));
  const cur = () => $('[data-nav].on', scr());

  function bind(el) {
    const s = scr();
    $$('[data-b]', s).forEach((b) => {
      const v = el.dataset[b.dataset.b];
      if (v !== undefined) b.textContent = v;
    });
  }
  function setFocus(el, quiet) {
    if (!el) return;
    const old = cur();
    if (old === el) return;
    if (old) old.classList.remove('on');
    el.classList.add('on');
    S.focus[S.screen] = el;
    bind(el);
    if (!quiet) sound('UIMenuFocus');
  }
  function show(id, opts = {}) {
    const prev = S.screen;
    $$('.scr').forEach((s) => s.classList.toggle('act', s.id === id));
    S.screen = id;
    const el = document.getElementById(id);
    stage.classList.toggle('light', el.hasAttribute('data-light'));
    if (opts.back !== undefined) S.back = opts.back;
    else if (el.dataset.tab) S.back = null;
    const f = S.focus[id] && S.focus[id].isConnected ? S.focus[id] : ($('[data-first]', el) || navs(el)[0]);
    $$('[data-nav].on', el).forEach((e) => e.classList.remove('on'));
    if (f) setFocus(f, true);
    if (prev !== id) log('tela: ' + id);
  }

  /* navegação espacial: escolhe o item mais próximo na direção pedida */
  function move(dir) {
    const c = cur();
    const list = navs();
    if (!list.length) return;
    if (!c) { setFocus(list[0]); return; }
    const r0 = c.getBoundingClientRect();
    const cx = r0.left + r0.width / 2, cy = r0.top + r0.height / 2;
    let best = null, bestScore = Infinity;
    for (const e of list) {
      if (e === c) continue;
      const r = e.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const dx = x - cx, dy = y - cy;
      let main, side;
      if (dir === 'up') { main = -dy; side = Math.abs(dx); }
      else if (dir === 'down') { main = dy; side = Math.abs(dx); }
      else if (dir === 'left') { main = -dx; side = Math.abs(dy); }
      else { main = dx; side = Math.abs(dy); }
      if (main <= 2) continue;
      const score = main + side * 2.2;
      if (score < bestScore) { bestScore = score; best = e; }
    }
    if (best) setFocus(best);
  }

  function tab(step) {
    let i = TAB_IDS.indexOf(S.screen);
    if (i < 0) return;
    i = (i + step + TAB_IDS.length) % TAB_IDS.length;
    sound('UIMenuFocus');
    show(TAB_IDS[i]);
  }

  function cycleExtra() {
    const i = EXTRA_IDS.indexOf(S.screen);
    sound('UIMenuOK');
    if (i < 0) { S.lastTab = TAB_IDS.includes(S.screen) ? S.screen : 'visao'; show(EXTRA_IDS[0], { back: S.lastTab }); }
    else if (i + 1 < EXTRA_IDS.length) show(EXTRA_IDS[i + 1], { back: S.lastTab });
    else show(S.lastTab || 'visao', { back: null });
    toast(document.getElementById(S.screen).dataset.extra || document.getElementById(S.screen).dataset.tab);
  }

  /* ---------- ações (todas falsas) ---------- */
  function updateTeam() {
    const n = $$('#equipe .mm.sel').length;
    $('#eqCount').textContent = `Membros disponíveis · ${n} de 4`;
    $('#eqChance').textContent = `${Math.min(95, 20 + n * 22)}%`;
  }
  function accept() {
    const c = cur();
    if (!c) return;
    const act = c.dataset.act || '';
    sound('UIMenuOK');
    if (act === 'equipe') {
      const item = c.dataset.t ? c : $('#contratos [data-nav][data-t].on') || S.focus.contratos;
      $('#equipe [data-b=contrato]').textContent = (item && item.dataset.t) || 'Contrato';
      show('equipe', { back: 'contratos' });
    } else if (act === 'sel') {
      c.classList.toggle('sel'); updateTeam();
    } else if (act === 'seg') {
      $$('div', c).forEach((d) => d.classList.toggle('s'));
    } else if (act === 'pick') {
      const g = c.closest('[data-group]');
      $$('.pick', g).forEach((e) => e.classList.remove('pick'));
      c.classList.add('pick');
    } else if (c.classList.contains('nd')) {
      toast(c.classList.contains('g') || c.classList.contains('s') ? 'Já desbloqueado' : 'Desbloqueado (de mentira)');
    } else if (act.startsWith('msg:')) {
      toast(act.slice(4));
    } else {
      toast('Protótipo: ainda não faz nada');
    }
  }
  function extraButton(letter) {
    const bar = $('[data-keys]', scr());
    const spec = bar ? bar.dataset.keys.split(',').map((p) => p.split(':')).find(([k]) => k === letter) : null;
    if (!spec) return;
    sound('UIMenuOK');
    if (S.screen === 'equipe' && letter === 'X') { $$('#equipe .seg div').forEach((d) => d.classList.toggle('s')); return; }
    toast(`${spec[1]} (de mentira)`);
  }
  function back() {
    sound('UIMenuCancel');
    if (S.back) { const b = S.back; S.back = null; show(b); return; }
    close();
  }
  function close() {
    if (IN_GAME) native('gmClose', '');
    else toast('No jogo, isto fecha o menu');
  }

  /* ---------- ajustes de teste ---------- */
  function toggleStyle() {
    S.style = S.style === 'transl' ? 'chapado' : 'transl';
    applyStyle(); sound('UIMenuFocus');
    toast(S.style === 'transl' ? 'Estilo: translúcido' : 'Estilo: chapado');
  }
  function alphaStep(d) {
    S.alpha = Math.max(0.4, Math.min(0.97, Math.round((S.alpha + d) * 100) / 100));
    applyStyle(); toast(`Opacidade ${Math.round(S.alpha * 100)}%`);
  }
  function toggleBlur() {
    S.blur = !S.blur;
    native('gmBlur', S.blur ? '1' : '0');
    renderDbg(); toast(S.blur ? 'Desfoque ligado' : 'Desfoque desligado');
  }

  /* ---------- entrada: teclado ---------- */
  document.addEventListener('keydown', (ev) => {
    setInput('kb');
    const k = ev.key;
    const map = {
      ArrowUp: () => move('up'), w: () => move('up'), W: () => move('up'),
      ArrowDown: () => move('down'), s: () => move('down'), S: () => move('down'),
      ArrowLeft: () => move('left'), a: () => move('left'), A: () => move('left'),
      ArrowRight: () => move('right'), d: () => move('right'), D: () => move('right'),
      Enter: accept, ' ': accept,
      // Esc não chega aqui no jogo (o C++ chama window.gmBack); no navegador chega.
      Escape: () => { if (!IN_GAME) back(); }, Backspace: back, Tab: back,
      q: () => tab(-1), Q: () => tab(-1), e: () => tab(1), E: () => tab(1),
      PageUp: () => tab(-1), PageDown: () => tab(1),
      r: () => extraButton('X'), R: () => extraButton('X'),
      f: () => extraButton('Y'), F: () => extraButton('Y'),
      t: toggleStyle, T: toggleStyle, g: toggleBlur, G: toggleBlur,
      v: cycleExtra, V: cycleExtra,
      '[': () => alphaStep(-0.05), ']': () => alphaStep(0.05),
      F5: () => location.reload(),
    };
    const fn = map[k];
    if (fn) { ev.preventDefault(); fn(); }
  });

  /* ---------- entrada: mouse ---------- */
  stage.addEventListener('mousemove', (ev) => {
    const el = ev.target.closest && ev.target.closest('[data-nav]');
    if (el && el.closest('.scr') === scr() && !el.classList.contains('off')) setFocus(el);
  });
  stage.addEventListener('click', (ev) => {
    const g = ev.target.closest && ev.target.closest('[data-goto]');
    if (g) { sound('UIMenuFocus'); show(g.dataset.goto); return; }
    const el = ev.target.closest && ev.target.closest('[data-nav]');
    if (el && el.closest('.scr') === scr()) { setFocus(el, true); accept(); }
  });
  stage.addEventListener('contextmenu', (ev) => { ev.preventDefault(); back(); });

  /* ---------- entrada: gamepad (eventos do Prisma UI, índices W3C) ---------- */
  if (IN_GAME && window.prismaUi.controls) {
    window.prismaUi.controls.addEventListener('gamepadbuttondown', (ev) => {
      setInput('pad');
      const b = ev.detail.w3cButtonIndex;
      switch (b) {
        case 0: accept(); break;            // A
        case 1: back(); break;              // B
        case 2: extraButton('X'); break;    // X
        case 3: extraButton('Y'); break;    // Y
        case 4: tab(-1); break;             // LB
        case 5: tab(1); break;              // RB
        case 6: alphaStep(-0.05); break;    // LT
        case 7: alphaStep(0.05); break;     // RT
        case 8: cycleExtra(); break;        // View/Back
        case 9: toggleStyle(); break;       // Start
        case 11: toggleBlur(); break;       // R3
        case 12: move('up'); break;
        case 13: move('down'); break;
        case 14: move('left'); break;
        case 15: move('right'); break;
        default: log('botão sem uso: ' + b + ' (skyrim ' + ev.detail.skyrimIdCode + ')');
      }
    });
  }

  /* ---------- abrir/fechar (chamados pelo C++) ---------- */
  window.gmOnOpen = function () {
    stage.classList.remove('hidden');
    fit();
    show(S.screen);
    native('gmBlur', S.blur ? '1' : '0');
  };
  window.gmBack = function () { setInput('kb'); back(); };
  window.gmOnClose = function () {
    stage.classList.add('hidden');
  };

  /* ---------- início ---------- */
  renderKeys();
  applyStyle();
  fit();
  if (!IN_GAME) {
    document.body.classList.add('browser');
    // pré-visualização: index.html#membros,chapado,kb
    const h = decodeURIComponent(location.hash.slice(1)).split(',');
    if (h[0] && document.getElementById(h[0])) S.screen = h[0];
    if (h.includes('chapado')) S.style = 'chapado';
    if (h.includes('pad')) S.input = 'pad';
    renderKeys(); applyStyle();
    window.gmOnOpen();
  } else {
    show('visao');
  }
})();
