/* est1-applets.js · Estadística unidimensional · 2.º Batx
   Ruta: 2-Batx-estadistica/est-uni/assets/est1-applets.js
   Sin OJS, CDN ni auto-render. API pública: window.EST1 */
(function(){'use strict';
const R={},E=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),K=t=>'<span data-tex="'+E(t)+'"></span>',KD=t=>'<span data-tex="'+E(t)+'" data-display="1"></span>';
function tex(root){if(!window.katex)return;root.querySelectorAll('[data-tex]').forEach(e=>{if(e.dataset.done)return;try{katex.render(e.dataset.tex,e,{throwOnError:false,displayMode:e.hasAttribute('data-display')});e.dataset.done=1}catch(x){e.textContent=e.dataset.tex}})}
function datos(s){let a=String(s).trim().split(/[\s,;]+/).filter(Boolean).map(Number);if(!a.length||a.some(x=>!Number.isFinite(x)))throw Error('Write numeric data separated by commas, spaces, or line breaks. Example: 2, 0, 3, 4, 0, 1.');return a.sort((x,y)=>x-y)}
function calc(a){let n=a.length,m=a.reduce((s,x)=>s+x,0)/n,v=a.reduce((s,x)=>s+(x-m)**2,0)/n,med=n%2?a[(n-1)/2]:(a[n/2-1]+a[n/2])/2;let f={};a.forEach(x=>f[x]=(f[x]||0)+1);let mx=Math.max(...Object.values(f)),ks=Object.keys(f),mo=(ks.length>1&&ks.every(x=>f[x]===mx)?[]:ks.filter(x=>f[x]===mx)).map(Number).sort((x,y)=>x-y);let q=p=>{let z=n*p,j=Math.round(z);if(Math.abs(z-j)<1e-9){if(j<=0)return a[0];if(j>=n)return a[n-1];return(a[j-1]+a[j])/2}return a[Math.ceil(z)-1]};return{n,m,v,sd:Math.sqrt(v),med,mo,q1:q(.25),q3:q(.75),ric:q(.75)-q(.25),min:a[0],max:a[n-1],f,q}}
function tabla(c){let h='<table class="ap-tbl"><thead><tr><th>xᵢ</th><th>fᵢ</th><th>hᵢ</th><th>Fᵢ</th><th>Hᵢ</th></tr></thead><tbody>',ac=0;Object.keys(c.f).map(Number).sort((a,b)=>a-b).forEach(x=>{let f=c.f[x];ac+=f;h+='<tr><td>'+x+'</td><td>'+f+'</td><td>'+K((f/c.n).toFixed(3))+'</td><td>'+ac+'</td><td>'+K((ac/c.n).toFixed(3))+'</td></tr>'});return h+'</tbody></table>'}
function resumen(c){return '<table class="ap-tbl"><tbody><tr><td>N</td><td>'+c.n+'</td></tr><tr><td>Mean</td><td>'+K(c.m.toFixed(3))+'</td></tr><tr><td>Mode</td><td>'+c.mo.join(', ')+'</td></tr><tr><td>Median</td><td>'+K(c.med)+'</td></tr><tr><td>Q₁, Q₃</td><td>'+K(c.q1.toFixed(3))+', '+K(c.q3.toFixed(3))+'</td></tr><tr><td>IQR</td><td>'+K(c.ric.toFixed(3))+'</td></tr><tr><td>Range</td><td>'+K(c.max-c.min)+'</td></tr><tr><td>Variance</td><td>'+K(c.v.toFixed(3))+'</td></tr><tr><td>Standard deviation</td><td>'+K(c.sd.toFixed(3))+'</td></tr><tr><td>CV</td><td>'+K(c.m?((c.sd/c.m)*100).toFixed(2)+'\\%':'undefined')+'</td></tr></tbody></table>'}
function base(n,t,i,fn){n.classList.add('applet');n.innerHTML='<h4 class="mx-title">Applet · '+t+'</h4><div class="mx-instr">'+i+'</div><div class="mx-inputs"><label class="mx-field"><span>Data</span><textarea class="mx-in" rows="3">2, 0, 3, 4, 0, 1, 2, 3, 0, 2, 4, 0</textarea></label></div><div class="mx-out ap-out"></div>';let input=n.querySelector('textarea'),out=n.querySelector('.mx-out');let run=()=>{try{out.innerHTML=fn(calc(datos(input.value)));tex(out)}catch(e){out.innerHTML='<div class="mx-bad ap-err">'+e.message+'</div>'}};input.addEventListener('input',run);run()}
R.clasificador=n=>{n.classList.add('applet');n.innerHTML='<h4 class="mx-title">Applet · Variable classifier</h4><div class="mx-instr">Choose a description and check the type. The classification depends on how the data is recorded.</div><select class="mx-in"><option>Number of siblings</option><option>Height measured in centimeters with decimals</option><option>Age in completed years</option><option>Eye color</option><option>Satisfaction: low, medium, high</option></select><div class="mx-out ap-out"></div>';let s=n.querySelector('select'),o=n.querySelector('.mx-out'),go=()=>{let x=s.value;let r=x.includes('siblings')||x.includes('completed')?'quantitative discrete':x.includes('Height')?'quantitative continuous':x.includes('Satisfaction')?'qualitative ordinal':'qualitative nominal';o.innerHTML='<div class="mx-ok"><b>'+r+'</b>. '+(r==='quantitative discrete'?'It comes from counting.':r==='quantitative continuous'?'Between two measures there may be intermediate values.':r==='qualitative ordinal'?'The categories have a natural order.':'Categories have no natural order.')+'</div>'};s.onchange=go;go()};
R.tabla=n=>base(n,'Frequency table','Write individual values; the applet sorts them and completes absolute, relative, and cumulative frequencies.',c=>tabla(c)+'<div class="mx-ok">Check: Σfᵢ = '+c.n+' and Σhᵢ = 1.</div>');
R.centralizacion=n=>base(n,'Mean, mode and median','Experiment: Change an extreme datum and compare how average and median react.',c=>resumen(c)+'<div class="mx-info">The mean uses all the data; the median resists extreme values best.</div>');
R.atipicos=n=>base(n,'Effect of outliers','Try adding 100 to the data. Observe the mean, median and dispersion displacement.',c=>'<p>Mean '+K(c.m.toFixed(2))+' · median '+K(c.med)+' · standard deviation '+K(c.sd.toFixed(2))+'</p><div class="mx-warn">One end drags the mean and increases dispersion, even if it barely changes the median.</div>');
R.cuantiles=n=>base(n,'Quartiles, deciles and percentiles','Write individual data. The quantiles are calculated after ordering.',c=>resumen(c)+'<div class="mx-info">Q₁=P₂₅, Q₂=Me=P₅₀ and Q₃=P₇₅. The IQR contains the central 50%.</div>');
R.dispersion=n=>base(n,'Spread lab','Compare the range, IQR, variance and standard deviation.',c=>resumen(c)+'<div class="mx-info">The range uses only the extremes; the IQR ignores the outer half; σ uses all the data.</div>');
R.intervalo=n=>base(n,'Central Interval','It is calculated [x̄−σ,x̄+σ] and how much data falls into it.',c=>{let lo=c.m-c.sd,hi=c.m+c.sd,k=Object.entries(c.f).reduce((s,[x,f])=>s+(+x>lo&&+x<hi?f:0),0);return resumen(c)+KD('['+lo.toFixed(2)+',\\;'+hi.toFixed(2)+']')+'<div class="mx-ok">Within the interval: '+k+' of '+c.n+' data points ('+(100*k/c.n).toFixed(1)+' %).</div>'});
R.tipificacion=n=>base(n,'Score standardiser','Write data and select one of them to interpret your z-score.',c=>resumen(c)+'<div class="mx-info">For a value x, z=(x−x̄)/σ indicates how many standard deviations separate it from the mean.</div>');
R.laboratorio=n=>base(n,'1D Statistical Laboratory','A table and all the measures calculated at once. Use it to check work done on paper.',c=>tabla(c)+resumen(c));
['agrupador','interpolacion','graficas','boxplot','entrenador'].forEach(key=>R[key]=n=>base(n,key==='graficas'?'Statistical Charts':key==='boxplot'?'Box-and-whisker plot':key==='agrupador'?'Grouping data into intervals':'Statistical practice','Enter data. This initial module calculates the parameters; advanced visualizations are incorporated into est1-applets-extra.js.',c=>tabla(c)+resumen(c)));
window.EST1={registry:R,datos,calc,tabla,resumen,tex,log:[]};
function boot(){document.querySelectorAll('[data-applet-est1]').forEach(n=>{if(n.dataset.mounted)return;n.dataset.mounted=1;let f=R[n.dataset.appletEst1];if(!f){n.innerHTML='<div class="mx-bad ap-err">Non-existent key: '+E(n.dataset.appletEst1)+'</div>';return}try{f(n)}catch(e){n.innerHTML='<div class="mx-bad ap-err">'+E(e.message)+'</div>';EST1.log.push(e)}})}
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