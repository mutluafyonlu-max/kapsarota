/* KapsaRota Sınav Rotası v1.0 | Tarihler: 02.12.2026 resmî takvimleri.
   Tarihleri aşağıdaki tek listede düzenleyin. Saatler açıklanmadığından hedef, sınav gününün Türkiye saatiyle 00:00 başlangıcıdır. */
(()=>{'use strict';
const OSYM='https://www.osym.gov.tr/Sayfa/SinavTakvimi';
const MEB='https://www.meb.gov.tr/lgs-kapsamindaki-merkezi-sinavin-tarihi-belli-oldu/haber/42348/tr';
const groups=[
 {key:'yks',name:'YKS',title:'YKS’ye',source:OSYM,events:[['2027-06-19','YKS · TYT'],['2027-06-20','YKS · AYT / YDT']]},
 {key:'lgs',name:'LGS',title:'LGS’ye',source:MEB,events:[['2027-06-13','LGS · Merkezî sınav']]},
 {key:'kpss',name:'KPSS',title:'KPSS’ye',source:OSYM,events:[['2027-09-12','KPSS A Grubu · Genel Yetenek / Genel Kültür']]},
 {key:'ales',name:'ALES',title:'ALES’e',source:OSYM,events:[['2027-04-18','ALES/1'],['2027-07-11','ALES/2'],['2027-11-28','ALES/3']]},
 {key:'dgs',name:'DGS',title:'DGS’ye',source:OSYM,events:[['2027-07-18','DGS · Dikey Geçiş Sınavı']]}
];
const DAY=86400000, INTERVAL=5000;
const midnight=s=>Date.parse(s+'T00:00:00+03:00');
const dateFormat=new Intl.DateTimeFormat('tr-TR',{day:'numeric',month:'long',year:'numeric',weekday:'long',timeZone:'Europe/Istanbul'});
function currentEvent(g,now){return g.events.find(e=>now<midnight(e[0])+DAY)||null;}
function parts(ms){const sec=Math.max(0,Math.ceil(ms/1000));return [Math.floor(sec/86400),Math.floor(sec%86400/3600),Math.floor(sec%3600/60),sec%60];}
function init(){
 if(document.getElementById('kr-sinav-sayac'))return;
 const root=document.createElement('section');root.id='kr-sinav-sayac';root.setAttribute('aria-label','Sınav geri sayımı');
 root.innerHTML=`<div class="krs-shell" data-theme="yks"><div class="krs-top"><div class="krs-kicker"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2M9 2h6" stroke-linecap="round"/></svg>KapsaRota · Sınav rotası</div><div class="krs-controls"><button type="button" data-act="prev" aria-label="Önceki sınav">‹</button><button type="button" data-act="pause" aria-label="Otomatik geçişi durdur">Ⅱ</button><button type="button" data-act="next" aria-label="Sonraki sınav">›</button></div></div><div class="krs-main"><div><h2 class="krs-title"></h2><p class="krs-date"></p><p class="krs-detail"></p></div><div><div class="krs-units" role="timer" aria-live="off">${['GÜN','SAAT','DAKİKA','SANİYE'].map(s=>`<div class="krs-unit"><strong>00</strong><span>${s}</span></div>`).join('')}</div><div class="krs-status" hidden></div></div></div><div class="krs-bottom"><div class="krs-tabs" role="group" aria-label="Sınav seç">${groups.map((g,i)=>`<button type="button" data-index="${i}" aria-pressed="${i===0}">${g.name}</button>`).join('')}</div><a class="krs-cta" href="calisma-programi-olustur.html">Ücretsiz çalışma planı oluştur <span aria-hidden="true">→</span></a></div><div class="krs-track" aria-hidden="true"><div></div></div><p class="krs-note">Türkiye saati · Sınav gününün başlangıcına kalan süre (00.00). Sınav saati değildir. Tarihler değişebilir. <a class="krs-source" href="${OSYM}" target="_blank" rel="noopener noreferrer">Resmî takvim</a> · 02.12.2026</p></div>`;
 const hero=document.querySelector('main .hero')||document.querySelector('.hero');
 const slot=document.getElementById('kr-exam-slot');
 if(slot)slot.append(root);else if(hero)hero.insertAdjacentElement('afterend',root);else{const main=document.querySelector('main');if(main)main.prepend(root);else document.body.prepend(root);}
 const $=s=>root.querySelector(s), shell=$('.krs-shell'), main=$('.krs-main'), units=$('.krs-units'), status=$('.krs-status'), nums=[...root.querySelectorAll('.krs-unit strong')], buttons=[...root.querySelectorAll('[data-index]')], pause=$('[data-act=pause]'), bar=$('.krs-track div');
 let index=0, paused=window.matchMedia('(prefers-reduced-motion: reduce)').matches, hover=false, elapsed=0,last=Date.now(), eventKey='';
 function syncPause(){pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-label',paused?'Otomatik geçişi başlat':'Otomatik geçişi durdur');}
 function render(now){const g=groups[index],e=currentEvent(g,now), key=g.key+':'+(e?.[0]||'none');
  if(key!==eventKey){eventKey=key;shell.dataset.theme=g.key;$('.krs-title').textContent=g.title+' kaç gün kaldı?';$('.krs-date').textContent=e?dateFormat.format(midnight(e[0])):'Yeni sınav tarihi bekleniyor';$('.krs-detail').textContent=e?e[1]:'Güncel duyurular için resmî takvimi kontrol edin.';$('.krs-source').href=g.source;buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));main.classList.remove('krs-flash');void main.offsetWidth;main.classList.add('krs-flash');}
  const future=e&&now<midnight(e[0]);units.hidden=!future;status.hidden=!!future;
  if(future){parts(midnight(e[0])-now).forEach((v,i)=>{const value=String(v).padStart(2,'0');if(nums[i].textContent!==value)nums[i].textContent=value;});}else status.textContent=e?'Bugün sınav günü. Başarılar!':'Yeni takvim açıklanınca güncellenecek.';
 }
 function select(i,manual=false){index=(i+groups.length)%groups.length;elapsed=0;last=Date.now();if(manual){paused=true;syncPause();}render(last);bar.style.width='0%';}
 root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!root.contains(b))return;if(b.dataset.index!==undefined)select(Number(b.dataset.index),true);else if(b.dataset.act==='prev')select(index-1,true);else if(b.dataset.act==='next')select(index+1,true);else if(b.dataset.act==='pause'){paused=!paused;syncPause();elapsed=0;last=Date.now();}});
 root.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')hover=true;});root.addEventListener('pointerleave',()=>{hover=false;});
 syncPause();render(last);
 let visible=true;
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting;last=Date.now();if(visible)render(last);
 }).observe(root);
 setInterval(()=>{if(!visible||document.hidden)return;const now=Date.now(),delta=Math.max(0,Math.min(now-last,500));last=now;if(!paused&&!hover&&!document.hidden){elapsed+=delta;if(elapsed>=INTERVAL)select(index+1);}render(now);bar.style.width=(elapsed/INTERVAL*100)+'%';},200);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
