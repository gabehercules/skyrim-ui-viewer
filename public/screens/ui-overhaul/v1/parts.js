const TABS=['Missões','Estatísticas','Pausa','Mods'];
document.querySelectorAll('[data-tabs]').forEach(e=>{const on=e.dataset.tabs;e.innerHTML=`<span class="k">Q</span>`+TABS.map(t=>`<span class="${t===on?'on':''}">${t}</span>`).join('')+`<span class="k">E</span>`});
document.querySelectorAll('.fr').forEach(f=>f.insertAdjacentHTML('afterbegin','<i class="c c1"></i><i class="c c2"></i><i class="c c3"></i><i class="c c4"></i><i class="dt"></i><i class="db"></i>'));
