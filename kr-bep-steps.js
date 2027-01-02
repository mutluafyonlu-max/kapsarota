(()=>{
 const get=id=>document.getElementById(id),nav=get('guidePlan'),form=get('gpForm');
 const tabs=[...nav.querySelectorAll('a')],all=get('gpAll'),result=get('resultSec');
 const grid=form.querySelector('.form-grid'),parts=new Map();
 let step=1,full=false;
 const group=(el,n)=>{if(el)parts.set(el,n)};
 let n=1;
 for(const el of [...form.children]){
   if(el.matches('script,style')||el===grid)continue;
   if(el.contains(get('bepVoice')))n=2;
   if(el.id==='step2Title')n=3;
   if(el.id==='krQuality')n=5;
   group(el,el.id==='krBepObsEvidence'?2:el.id==='krAdvice'?3:n);
 }
 let stage=1;
 for(const el of grid.children){
   if(el.contains(get('bepStart')))stage=4;
   group(el,stage);
 }
 const heading=document.createElement('h2');heading.id='gpHeading';form.prepend(heading);
 const foot=document.createElement('div');foot.id='gpFoot';foot.className='no-print';
 foot.innerHTML='<button type="button" id="gpBack">← Geri</button><button type="button" id="gpNext"></button>';
 form.after(foot);
 for(const [id,label,index] of [['bepRosterPanel','Kayıtlı öğrenciler ve toplu işlemler',1],['krBepTracker','Öğrenci listesi ve süreç takibi',1],['krBepSchoolHub','Okul BEP işlemleri',1],['krUdaBank','Hazır ve özel amaçlar',3]]){
   const node=get(id);if(!node)continue;
   const wrap=document.createElement('details'),title=document.createElement('summary');
   wrap.className='krCompact no-print';title.textContent=label;node.before(wrap);wrap.append(title,node);group(wrap,index);
 }
 const hint=document.createElement('p');
 hint.id='gpHint';nav.append(hint);
 const prompts=[
   'Öğrenci kodunu, sınıfı ve çalışacağınız ders alanını seçin.',
   'Öğrencinin ve velinin görüşlerini yazın. Gözlem sonuçlarını ekleyin.',
   'Gözlemlediğiniz becerileri puanlayın ve öncelikli hedefleri seçin.',
   'Tarihleri, öğretim ortamını, sorumluları ve destekleri belirleyin.',
   'Seçimlerinizi gözden geçirin. Düzenlemek için ilgili satıra dokunun.'
 ];
 const review=document.createElement('div');review.id='gpReview';
 get('krQuality').before(review);group(review,5);
 const rows=tabs.slice(0,4).map((tab,i)=>{
   const button=document.createElement('button'),label=document.createElement('strong'),value=document.createElement('span');
   button.type='button';label.textContent=tab.textContent.slice(3)+' ↗';
   button.append(label,value);review.append(button);
   button.onclick=()=>{full=false;show(i+1)};
   return value;
 });
 const choice=id=>get(id).selectedOptions[0]?.textContent.trim()||'Seçilmedi';
 const date=id=>get(id).value.split('-').reverse().join('.')||'Tarih eksik';
 function updateReview(){
   if(!full&&step!==5)return;
   rows[0].textContent=choice('bepGrade')+' · '+choice('bepArea');
   const recorded=['bepVoice','bepFamilyVoice','bepObsNote'].filter(id=>get(id).value.trim());
   rows[1].textContent=recorded.length+' / 3 görüş ve gözlem notu';
   rows[2].textContent=get('bepProgress').textContent.trim()||'Ölçüm bekleniyor';
   rows[3].textContent=date('bepStart')+' – '+date('bepEnd')+' · '+choice('bepEnv');
 }
 form.addEventListener('input',updateReview);
 form.addEventListener('change',updateReview);
 function status(){
   updateReview();
   const progress=get('bepProgress').textContent.trim();
   get('guideStatus').textContent=(full?'Tüm adımlar':'Adım '+step+'/5')+' · '+get('bepType').value+(progress?' · '+progress:'')+(!result.hidden?' · Taslak hazır':'');
 }
 function show(next,scroll=true){
   step=next;
   hint.hidden=full;hint.textContent=prompts[step-1];
   for(const [el,index] of parts)el.classList.toggle('gpOff',!full&&index!==step);
   grid.classList.toggle('gpOff',!full&&step!==1&&step!==4);
   result.classList.toggle('gpOff',!full&&step!==5);
   tabs.forEach((link,i)=>i+1===step&&!full?link.setAttribute('aria-current','step'):link.removeAttribute('aria-current'));
   all.textContent=full?'Adımlara dön':'Tümünü göster';all.setAttribute('aria-pressed',String(full));
   heading.hidden=full||step===1||step===3;heading.textContent=tabs[step-1].textContent;
   foot.hidden=full;get('gpBack').hidden=step===1;get('gpNext').hidden=step===5;
   get('gpNext').textContent=step<5?'İleri · '+tabs[step].textContent.slice(3)+' →':'';
   status();
   if(scroll){nav.focus({preventScroll:true});nav.scrollIntoView({block:'start'})}
 }
 function reveal(node){
   if(!node)return;
   for(const [el,index] of parts)if(el.contains(node)){show(index,false);break}
   if(result.contains(node))show(5,false);
   for(let p=node;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
 }
 function route(){
   const target=get(location.hash.slice(1));if(!target)return;
   reveal(target);requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
 }
 nav.addEventListener('click',e=>{
   const link=e.target.closest('a');if(!link||e.ctrlKey||e.metaKey||e.shiftKey)return;
   e.preventDefault();full=false;show(tabs.indexOf(link)+1);
 });
 all.onclick=()=>{full=!full;show(step)};
 get('gpNext').onclick=()=>show(Math.min(5,step+1));
 get('gpBack').onclick=()=>show(Math.max(1,step-1));
 document.addEventListener('click',e=>{
   const link=e.target.closest('a[href^="#"]');
   if(link&&!nav.contains(link))reveal(get(link.hash.slice(1)));

   if(e.target.closest('#krQualityLink,#buildBepBtn'))show(5,false);
 },true);
 document.addEventListener('kr:reveal-field',e=>reveal(e.target));
 document.addEventListener('invalid',e=>reveal(e.target),true);
 window.addEventListener('hashchange',route);
 new MutationObserver(status).observe(get('bepProgress'),{childList:true,characterData:true,subtree:true});
 new MutationObserver(()=>{if(!result.hidden)show(5,false);else status()}).observe(result,{attributes:true,attributeFilter:['hidden']});
 get('bepType').addEventListener('change',status);
 show(1,false);if(location.hash)route();
})();