const CREST=(s=120)=>`<svg class="crest" width="${s}" height="${s*1.15}" viewBox="0 0 100 115"><defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34465a"/><stop offset="1" stop-color="#1e2a37"/></linearGradient></defs><path d="M6 6h88v46c0 30-20 48-44 58C26 100 6 82 6 52z" fill="url(#cg)" stroke="#c9a45c" stroke-width="3.5"/><path d="M6 64l44-30 44 30v10L50 44 6 74z" fill="#c9a45c"/><circle cx="50" cy="24" r="9" fill="#ece5d5"/><circle cx="54" cy="21" r="8" fill="#2b3a4c"/><path d="M50 78l4 9 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#ece5d5"/></svg>`;
document.querySelectorAll('[data-crest]').forEach(e=>e.innerHTML=CREST(+e.dataset.crest||120));
const ICON={
 overview:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/></svg>'
};

const SIDE=`
 <div class="row" style="align-items:flex-start;gap:18px"><div data-crest="86"></div>
  <div class="col" style="gap:8px;padding-top:6px"><span class="cap">Guilda</span><div class="h gname">Companhia do Corvo Cinzento</div></div></div>
 <div class="row" style="flex-wrap:wrap;gap:8px"><span class="tag">Rótulo: Mercenários</span><span class="tag warn">● Não registrada</span></div>
 <div class="col" style="gap:8px"><div class="row"><span class="cap">Nível da guilda</span><span class="sp"></span><span class="h ac" style="font-size:26px">4</span></div>
  <div class="bar"><i style="width:62%"></i></div><div class="row mu" style="font-size:14px"><span class="num">1.860 / 3.000 XP</span><span class="sp"></span><span>2 pontos de recurso</span></div></div>
 <div class="hr" style="margin:2px 0"></div>
 <div class="col">
  <div class="kv"><span>Membros</span><span class="num">7 / 8 camas <span class="mu">(teto 10)</span></span></div>
  <div class="kv"><span>Tesouro</span><span class="num ac">4.820 ouro</span></div>
  <div class="kv"><span>Fama</span><span class="num">312</span></div>
  <div class="kv"><span>Dívida de registro</span><span class="num warn">640 ouro</span></div>
 </div>
 <div class="hr" style="margin:2px 0"></div>
 <div class="col" style="gap:8px"><span class="cap">Objetivo</span><div style="font-size:16.5px;line-height:1.35">Acabar com 100 grupos de bandidos</div>
  <div class="bar ok"><i style="width:37%"></i></div><div class="row mu num" style="font-size:14px"><span>37 / 100</span><span class="sp"></span><span>+4 esta semana</span></div></div>
 <span class="sp"></span>
 <div class="col" style="gap:6px"><span class="cap">Sede</span><div>Halted Stream Camp</div><div class="mu" style="font-size:14.5px">Whiterun Hold · por location</div></div>
`;
const NAV=`
 <div class="tabs"><span class="gp sh">LB</span>
  <div class="tab on">Visão geral</div><div class="tab">Membros</div><div class="tab">Missões</div><div class="tab">Objetivo</div><div class="tab">Recursos</div><div class="tab">Sede</div>
  <span class="gp sh">RB</span></div>
 <span class="sp"></span>
 <div class="col" style="align-items:flex-end;gap:4px"><span class="h" style="font-size:22px">Morndas, 17 de Last Seed</span><span class="mu" style="font-size:14px">4E 202 · 14h20</span></div>
`;
document.querySelectorAll('[data-side]').forEach(e=>{e.innerHTML=SIDE;e.querySelectorAll('[data-crest]').forEach(c=>c.innerHTML=CREST(+c.dataset.crest))});
document.querySelectorAll('[data-nav]').forEach(e=>{e.innerHTML=NAV;const on=e.dataset.nav;e.querySelectorAll('.tab').forEach(t=>{t.classList.toggle('on',t.textContent.trim()===on);(e.dataset.lock||'').split(',').filter(Boolean).forEach(l=>{if(t.textContent.trim()===l){t.innerHTML+=' <span class="lock">🔒</span>';t.style.opacity=.45}})})});
