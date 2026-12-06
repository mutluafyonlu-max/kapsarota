(() => {
"use strict";
const one=(s,r=document)=>r.querySelector(s), all=(s,r=document)=>Array.from(r.querySelectorAll(s));
const drawer=one("#kr-drawer"), open=one("[data-drawer-open]");
if(drawer&&open&&typeof drawer.showModal==="function"){
 open.hidden=false;
 const nav=open.closest("nav");if(nav)nav.classList.add("drawer-active-nav");
 const shut=one("[data-drawer-close]",drawer);
 open.addEventListener("click",()=>{drawer.showModal();open.setAttribute("aria-expanded","true");document.body.classList.add("drawer-open");if(shut)shut.focus();});
 if(shut)shut.addEventListener("click",()=>drawer.close());
 drawer.addEventListener("click",e=>{if(e.target!==drawer)return;const a=drawer.getBoundingClientRect();if(e.clientX<a.left||e.clientX>a.right||e.clientY<a.top||e.clientY>a.bottom)drawer.close();});
 drawer.addEventListener("close",()=>{document.body.classList.remove("drawer-open");open.setAttribute("aria-expanded","false");open.focus();});
}
const tour=one("[data-tour]"), controls=one("[data-tour-controls]");
if(tour&&controls){
 const slides=all("[data-tour-item]",tour);const count=one("[data-tour-count]",controls), play=one("[data-tour-play]",controls), prev=one("[data-tour-prev]",controls), next=one("[data-tour-next]",controls);let i=0,timer=null;
 if(slides.length){
  const render=()=>{slides.forEach((s,n)=>s.hidden=n!==i);if(count)count.textContent=(i+1)+" / "+slides.length;};
  const shift=n=>{i=(i+n+slides.length)%slides.length;render();};
  const stop=()=>{if(timer!==null)clearInterval(timer);timer=null;if(play){play.setAttribute("aria-pressed","false");play.textContent="Otomatik geçişi başlat";}};
  if(prev)prev.addEventListener("click",()=>{stop();shift(-1);});
  if(next)next.addEventListener("click",()=>{stop();shift(1);});
  if(play)play.addEventListener("click",()=>{if(timer!==null){stop();return;}play.setAttribute("aria-pressed","true");play.textContent="Otomatik geçişi durdur";timer=setInterval(()=>{if(!document.hidden)shift(1);},6500);});
  tour.addEventListener("focusin",()=>{if(timer!==null)stop();});controls.hidden=false;render();
 }
}
const topics=all("[data-topic]"), progress=one("[data-topic-total]");
if(progress&&topics.length){
 const key="kr_lgs_studio_v1";let state={};let canSave=true;
 try{const store=JSON.parse(localStorage.getItem(key)||"{}");if(store&&typeof store==="object"&&!Array.isArray(store))state=store;}catch(_){canSave=false;}
 const update=()=>progress.textContent="İlerleme: "+topics.filter(s=>s.value==="3").length+" / "+topics.length+" başlık tamamlandı."+(canSave?"":" Bu tarayıcıda kalıcı kayıt kullanılamıyor.");
 for(const s of topics){if(["0","1","2","3"].includes(state[s.dataset.topic]))s.value=state[s.dataset.topic];s.addEventListener("change",()=>{state[s.dataset.topic]=s.value;try{localStorage.setItem(key,JSON.stringify(state));}catch(_){canSave=false;}update();});}update();
}
const fit=one("[data-slide-controls]"), slides=all("[data-slide]");if(fit&&slides.length){
 let i=0;const b=one("[data-slide-prev]",fit),n=one("[data-slide-next]",fit),c=one("[data-slide-count]",fit);
 const render=()=>{slides.forEach((s,j)=>s.hidden=i!==j);if(b)b.disabled=i===0;if(n)n.disabled=i===slides.length-1;if(c)c.textContent=(i+1)+" / "+slides.length;};
 if(b)b.addEventListener("click",()=>{if(i>0){i--;render();}});if(n)n.addEventListener("click",()=>{if(i+1<slides.length){i++;render();}});fit.hidden=false;render();
}
const filter=one("[data-province-filter]");if(filter){
 const choices=all("[data-province]"),input=one("[data-province-query]",filter), official=one("[data-official-only]",filter), label=one("[data-prov-count]",filter);
 if(input&&official){
  const norm=s=>s.trim().toLocaleLowerCase("tr-TR").replace(/ı/g,"i").normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  const render=()=>{let c=0;for(const item of choices){item.hidden=!norm(item.dataset.province||"").includes(norm(input.value))||(official.checked&&item.dataset.official!=="true");if(!item.hidden)c++;}if(label)label.textContent=c+" / "+choices.length+" il";};
  input.addEventListener("input",render);official.addEventListener("change",render);filter.hidden=false;render();
 }
}
const print=one("[data-print-board]");if(print){
 const label=one("[data-print-status]"), posters=all("[data-panel]"), printControls=one("[data-print-controls]");
 function clean(){document.body.classList.remove("print-pano-only");posters.forEach(p=>p.removeAttribute("data-no-print"));}
 window.addEventListener("afterprint",clean);
 print.addEventListener("click",()=>{clean();const excluded=posters.filter(p=>{const pick=one("[data-poster-pick]",p);return pick&&!pick.checked;});if(excluded.length===posters.length){if(label)label.textContent="Yazdırmak için en az bir kart seç.";return;}if(label)label.textContent="";excluded.forEach(p=>p.setAttribute("data-no-print",""));document.body.classList.add("print-pano-only");window.print();});
 if(printControls)printControls.hidden=false;
}
})();