const TABS=['Mapa','Missões','Inventário','Magia','Habilidades','Personagem','Mods','Sistema'];
document.querySelectorAll('[data-tabs]').forEach(e=>{const on=e.dataset.tabs;e.innerHTML=`<span class="k">LB</span>`+TABS.map(t=>`<span class="${t===on?'on':''}">${t}</span>`).join('')+`<span class="k">RB</span>`});
document.querySelectorAll('[data-top]').forEach(e=>e.innerHTML=`<div class="who"><span class="disp" style="font-size:19px">Hjalmar</span><span class="mu">Nível 23</span></div><div class="when num mu">Fredas, 19 de Last Seed, 4E 201 · 21h40</div>`);
document.querySelectorAll('.fr').forEach(f=>f.insertAdjacentHTML('afterbegin','<i class="c c1"></i><i class="c c2"></i><i class="c c3"></i><i class="c c4"></i><i class="dt"></i><i class="db"></i>'));
