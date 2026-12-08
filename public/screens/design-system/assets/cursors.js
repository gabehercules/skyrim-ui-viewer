// Cursores em teste. Cada um: viewBox, desenho, ponto de clique (hotspot) e tamanho na tela a 1080p.
window.CURSORS = {
  orig: {
    name: 'Original do jogo', tag: 'cursormenu.swf (vanilla)',
    vb: '0 0 42 42', w: 32, h: 32, hot: [0, 0],
    svg: '<path d="M40.6 23.5 L34.6 22.65 32.95 24.3 27.85 24.9 28.6 17.95 3.65 3.55 3.5 3.55 17.95 28.7 24.8 27.85 24.25 32.95 22.65 34.6 23.5 40.6 26 40.6 26.8 34.15 34.15 26.8 40.6 26 40.6 23.5 M41.95 27.25 L34.7 28 28 34.7 27.25 41.95 22.3 41.95 21.25 34.15 23.05 32.35 23.4 29.3 17.25 30 0 0 30.1 17.35 29.3 23.4 32.35 23.05 34.15 21.25 41.95 22.3 41.95 27.25 M27.1 27.1 L30.6 26.65 26.65 30.6 27.1 27.1 M25.2 25.15 L19.35 25.9 10.6 10.6 25.9 19.45 25.2 25.15" fill="#000" fill-opacity=".8" fill-rule="evenodd"/><path d="M40.6 23.5 L40.6 26 34.15 26.8 26.8 34.15 26 40.6 23.5 40.6 22.65 34.6 24.25 32.95 24.8 27.85 17.95 28.7 3.5 3.55 3.65 3.55 28.6 17.95 27.85 24.9 32.95 24.3 34.6 22.65 40.6 23.5 M25.2 25.15 L25.9 19.45 10.6 10.6 19.35 25.9 25.2 25.15 M27.1 27.1 L26.65 30.6 30.6 26.65 27.1 27.1" fill="#bbbdbf" fill-opacity=".6" fill-rule="evenodd"/>',
    note: 'O de hoje nos menus do jogo e do SkyUI: punho de espada em cinza translúcido.'
  },
  a: {
    name: 'A · Marfim com filete', tag: 'o da tela de Habilidades',
    vb: '0 0 30 34', w: 26, h: 30, hot: [2, 2],
    svg: '<path d="M2 2 L2 27 L8.5 21 L13 31 L17.5 29 L13 19.5 L22 19.5 Z" fill="#e8e5de" stroke="#0a0c10" stroke-width="1.6" stroke-linejoin="round"/><path d="M5 8 L5 20.5 L8.6 17.2" fill="none" stroke="#c8a868" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>',
    note: 'Seta clássica marfim, contorno escuro e um filete dourado por dentro. Combina com o tema Céu.'
  },
  b: {
    name: 'B · Seta branca', tag: 'o do Prisma (cursor.png)',
    vb: '0 0 21 27', w: 21, h: 27, hot: [1, 1],
    svg: '<path d="M2.2 2.2 L2.2 24.2 L8.6 18.2 L18.6 18.2 Z" fill="#fff" stroke="#000" stroke-width="1.6" stroke-linejoin="miter"/>',
    note: 'A ponta de seta sem haste que o Prisma desenha nas nossas telas com foco (vem pronta com o Prisma). Neutra, sem cara de Skyrim.'
  },
  c: {
    name: 'D · Lâmina', tag: 'novo',
    vb: '0 0 28 30', w: 26, h: 28, hot: [2, 2],
    svg: '<path d="M2 2 L25 14.2 L15 16.6 L10.2 27.8 Z" fill="#efe8d8" stroke="#0a0c10" stroke-width="1.6" stroke-linejoin="round"/><path d="M2 2 L15 16.6 L10.2 27.8 Z" fill="#c9bfa8"/><path d="M2 2 L25 14.2 L15 16.6 L10.2 27.8 Z" fill="none" stroke="#0a0c10" stroke-width="1.6" stroke-linejoin="round"/><path d="M4.2 4.4 L14.2 15.6" stroke="#c8a868" stroke-width="1.3" stroke-linecap="round"/>',
    note: 'Ponta de lâmina com duas faces (luz e sombra) e o fio dourado. Lembra o punho do original sem o peso dele.'
  }
};
window.cursorSVG = function (k, scale, extra) {
  var c = CURSORS[k], s = scale || 1;
  return '<svg class="cz" width="' + (c.w * s) + '" height="' + (c.h * s) + '" viewBox="' + c.vb + '" style="' + (extra || '') + '">' + c.svg + '</svg>';
};
