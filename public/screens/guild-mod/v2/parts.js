const CREST=(s=70)=>`<svg width="${s}" height="${s*1.15}" viewBox="0 0 100 115"><path d="M8 8h84v44c0 29-19 46-42 56C27 98 8 81 8 52z" fill="rgba(232,229,222,.06)" stroke="#d9d5cc" stroke-width="2.2"/><path d="M14 14h72v38c0 25-16 40-36 49C30 92 14 77 14 52z" fill="none" stroke="rgba(232,229,222,.3)" stroke-width="1"/><path d="M14 66l36-26 36 26v8L50 48 14 74z" fill="#d9d5cc"/><circle cx="50" cy="26" r="8" fill="#d9d5cc"/><circle cx="54" cy="23" r="7" fill="#101012"/><path d="M50 78l3.5 8 8.5 1-6.5 5.5 2 8.5-7.5-4.5-7.5 4.5 2-8.5-6.5-5.5 8.5-1z" fill="#c8a868"/></svg>`;
const SIDE=`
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
const TABS=['Visão geral','Membros','Contratos','Objetivo','Tesouro','Sede'];
document.querySelectorAll('[data-side]').forEach(e=>e.innerHTML=SIDE);
document.querySelectorAll('[data-tabs]').forEach(e=>{const on=e.dataset.tabs,lk=(e.dataset.lock||'').split(',');e.innerHTML=`<span class="k">Q</span>`+TABS.map(t=>`<span class="${t===on?'on':''} ${lk.includes(t)?'lk':''}">${t}</span>`).join('')+`<span class="k">E</span>`});
document.querySelectorAll('.fr').forEach(f=>{if(f.dataset.nod===undefined)f.insertAdjacentHTML('afterbegin','<i class="c c1"></i><i class="c c2"></i><i class="c c3"></i><i class="c c4"></i><i class="dt"></i><i class="db"></i>')});
document.querySelectorAll('[data-crest]').forEach(e=>e.innerHTML=CREST(+e.dataset.crest));
