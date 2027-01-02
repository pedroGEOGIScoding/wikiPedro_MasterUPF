/* est1-applets.js · Estadística unidimensional · 2.º Batx
   Ruta: 2-Batx-estadistica/est-uni/assets/est1-applets.js
   Sin OJS, CDN ni auto-render. API pública: window.EST1 */
(function(){'use strict';
const R={},E=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),K=t=>'<span data-tex="'+E(t)+'"></span>',KD=t=>'<span data-tex="'+E(t)+'" data-display="1"></span>';
function tex(root){if(!window.katex)return;root.querySelectorAll('[data-tex]').forEach(e=>{if(e.dataset.done)return;try{katex.render(e.dataset.tex,e,{throwOnError:false,displayMode:e.hasAttribute('data-display')});e.dataset.done=1}catch(x){e.textContent=e.dataset.tex}})}
function trocea(s){let t=String(s).replace(/;/g,' ').replace(/,(?=\s|$)/g,' ').split(/\s+/).filter(Boolean);if(t.length<2||t.some(x=>x.split(',').length>2))t=t.join(' ').split(/[\s,]+/).filter(Boolean);return t.map(x=>Number(x.replace(',','.')))}
function datos(s){let a=trocea(s);if(!a.length||a.some(x=>!Number.isFinite(x)))throw Error('Escriu dades numèriques separades per espais, punt i coma o coma seguida d’espai. Decimals amb coma (2,5) o amb punt (2.5). Exemple: 2, 0, 3, 4, 0, 1.');return a.sort((x,y)=>x-y)}
function calc(a){let n=a.length,m=a.reduce((s,x)=>s+x,0)/n,v=a.reduce((s,x)=>s+(x-m)**2,0)/n,med=n%2?a[(n-1)/2]:(a[n/2-1]+a[n/2])/2;let f={};a.forEach(x=>f[x]=(f[x]||0)+1);let mx=Math.max(...Object.values(f)),ks=Object.keys(f),mo=(ks.length>1&&ks.every(x=>f[x]===mx)?[]:ks.filter(x=>f[x]===mx)).map(Number).sort((x,y)=>x-y);let q=p=>{let z=n*p,j=Math.round(z);if(Math.abs(z-j)<1e-9){if(j<=0)return a[0];if(j>=n)return a[n-1];return(a[j-1]+a[j])/2}return a[Math.ceil(z)-1]};return{n,m,v,sd:Math.sqrt(v),med,mo,q1:q(.25),q3:q(.75),ric:q(.75)-q(.25),min:a[0],max:a[n-1],f,q}}
function tabla(c){let h='<table class="ap-tbl"><thead><tr><th>xᵢ</th><th>fᵢ</th><th>hᵢ</th><th>Fᵢ</th><th>Hᵢ</th></tr></thead><tbody>',ac=0;Object.keys(c.f).map(Number).sort((a,b)=>a-b).forEach(x=>{let f=c.f[x];ac+=f;h+='<tr><td>'+x+'</td><td>'+f+'</td><td>'+K((f/c.n).toFixed(3))+'</td><td>'+ac+'</td><td>'+K((ac/c.n).toFixed(3))+'</td></tr>'});return h+'</tbody></table>'}
function resumen(c){return '<table class="ap-tbl"><tbody><tr><td>N</td><td>'+c.n+'</td></tr><tr><td>Mitjana</td><td>'+K(c.m.toFixed(3))+'</td></tr><tr><td>Moda</td><td>'+c.mo.join(', ')+'</td></tr><tr><td>Mitjana</td><td>'+K(c.med)+'</td></tr><tr><td>Q₁, Q₃</td><td>'+K(c.q1.toFixed(3))+', '+K(c.q3.toFixed(3))+'</td></tr><tr><td>RIC</td><td>'+K(c.ric.toFixed(3))+'</td></tr><tr><td>Recorregut</td><td>'+K(c.max-c.min)+'</td></tr><tr><td>Variància</td><td>'+K(c.v.toFixed(3))+'</td></tr><tr><td>Desviació típica</td><td>'+K(c.sd.toFixed(3))+'</td></tr><tr><td>CV</td><td>'+K(c.m?((c.sd/c.m)*100).toFixed(2)+'\\%':'no definit')+'</td></tr></tbody></table>'}
function base(n,t,i,fn){n.classList.add('applet');n.innerHTML='<h4 class="mx-title">Applet · '+t+'</h4><div class="mx-instr">'+i+'</div><div class="mx-inputs"><label class="mx-field"><span>Dades</span><textarea class="mx-in" rows="3">2, 0, 3, 4, 0, 1, 2, 3, 0, 2, 4, 0</textarea></label></div><div class="mx-out ap-out"></div>';let input=n.querySelector('textarea'),out=n.querySelector('.mx-out');let run=()=>{try{out.innerHTML=fn(calc(datos(input.value)));tex(out)}catch(e){out.innerHTML='<div class="mx-bad ap-err">'+e.message+'</div>'}};input.addEventListener('input',run);run()}
R.clasificador=n=>{n.classList.add('applet');n.innerHTML='<h4 class="mx-title">Applet · Classificador de variables</h4><div class="mx-instr">Tria una descripció i comprova el tipus. La classificació depèn de com es registra la dada.</div><select class="mx-in"><option>Nombre de germans</option><option>Estatura mesurada en centímetres amb decimals</option><option>Edat en anys complerts</option><option>Color d\'ulls</option><option>Satisfacció: baixa, mitjana, alta</option></select><div class="mx-out ap-out"></div>';let s=n.querySelector('select'),o=n.querySelector('.mx-out'),go=()=>{let x=s.value;let r=x.includes('hermanos')||x.includes('cumplidos')?'quantitativa discreta':x.includes('Estatura')?'quantitativa contínua':x.includes('Satisfacción')?'qualitativa ordinal':'qualitativa nominal';o.innerHTML='<div class="mx-ok"><b>'+r+'</b>. '+(r==='quantitativa discreta'?'Procedeix de comptar.':r==='quantitativa contínua'?'Entre dues mesures pot haver-hi valors intermedis.':r==='qualitativa ordinal'?'Les categories tenen ordre natural.':'Les categories no tenen ordre natural.')+'</div>'};s.onchange=go;go()};
R.tabla=n=>base(n,'Taula de freqüències','Escriu valors individuals; l\'applet els ordena i completa freqüències absolutes, relatives i acumulades.',c=>tabla(c)+'<div class="mx-ok">Comprovació: Σfᵢ = '+c.n+' y Σhᵢ = 1.</div>');
R.centralizacion=n=>base(n,'Mitjana, moda i mediana','Experimenta: canvia una dada extrema i compara com reaccionen mitjana i mediana.',c=>resumen(c)+'<div class="mx-info">La mitjana utilitza totes les dades; la mitjana resisteix millor els valors extrems.</div>');
R.atipicos=n=>base(n,'Efecte de valors atípics','Prova afegir 100 a les dades. Observa el desplaçament de mitjana, mediana i dispersió.',c=>'<p>Mitjana '+K(c.m.toFixed(2))+' · mediana '+K(c.med)+' · desviació típica '+K(c.sd.toFixed(2))+'</p><div class="mx-warn">Un extrem arrossega la mitjana i augmenta la dispersió, encara que tot just canviï la mitjana.</div>');
R.cuantiles=n=>base(n,'Quartils, decils i percentils','Escriu dades individuals. Els quantils es calculen després d\'ordenar.',c=>resumen(c)+'<div class="mx-info">Q₁=P₂₅, Q₂=Me=P₅₀ i Q₃=P₇₅. El RIC conté el 50% central.</div>');
R.dispersion=n=>base(n,'Laboratori de dispersió','Compara el recorregut, el RIC, la variància i la desviació típica.',c=>resumen(c)+'<div class="mx-info">El recorregut utilitza només extrems; el RIC ignora la meitat exterior;  usa totes les dades.</div>');
R.intervalo=n=>base(n,'Interval central','Es calcula x−σ,x+σ] i quantes dades cauen dins.',c=>{let lo=c.m-c.sd,hi=c.m+c.sd,k=Object.entries(c.f).reduce((s,[x,f])=>s+(+x>lo&&+x<hi?f:0),0);return resumen(c)+KD('['+lo.toFixed(2)+',\\;'+hi.toFixed(2)+']')+'<div class="mx-ok">Dins de l\'interval: '+k+' de '+c.n+' dades ('+(100*k/c.n).toFixed(1)+' %).</div>'});
R.tipificacion=n=>base(n,'Tipificador de puntuacions','Escriu dades i seleccioneu-ne una per a interpretar la puntuació z.',c=>resumen(c)+'<div class="mx-info">Per a un valor x, z=(x−x)/ indica quantes desviacions típiques el separen de la mitjana.</div>');
R.laboratorio=n=>base(n,'Laboratori estadístic 1D','Una taula i tots els paràmetres calculats d\'una vegada. Utilitzeu-ho per a comprovar la tasca feta en paper.',c=>tabla(c)+resumen(c));
['agrupador','interpolacion','graficas','boxplot','entrenador'].forEach(key=>R[key]=n=>base(n,key==='graficas'?'Gràfiques estadístiques':key==='boxplot'?'Diagrama de caixa i bigotis':key==='agrupador'?'Agrupa les dades en intervals':'Pràctica estadística','Introdueix dades. Aquest mòdul inicial calcula els paràmetres; les visualitzacions avançades s\'incorporen a est1-applets-extra.js.',c=>tabla(c)+resumen(c)));
window.EST1={registry:R,trocea,datos,calc,tabla,resumen,tex,log:[]};
function boot(){document.querySelectorAll('[data-applet-est1]').forEach(n=>{if(n.dataset.mounted)return;n.dataset.mounted=1;let f=R[n.dataset.appletEst1];if(!f){n.innerHTML='<div class="mx-bad ap-err">Clau inexistent: '+E(n.dataset.appletEst1)+'</div>';return}try{f(n)}catch(e){n.innerHTML='<div class="mx-bad ap-err">'+E(e.message)+'</div>';EST1.log.push(e)}})}
function startWhenReady(){
  var attempts=0;
  (function waitForExtra(){
    if(window.EST1 && window.EST1.extra===true){
      boot();
      return;
    }
    if(attempts++>=200){
      boot();
      return;
    }
    setTimeout(waitForExtra,10);
  })();
}
if(document.readyState==='loading'){
  document.addEventListener('DOMContentLoaded',startWhenReady);
}else{
  startWhenReady();
}
})();