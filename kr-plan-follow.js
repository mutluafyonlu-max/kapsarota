(() => {
'use strict';
const today=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'});
function valid(d){
 return typeof d==='string'&&/^20\d\d-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
}
const labels=['Gecikmiş','Bugün','Önümüzdeki 7 gün','Tarihsiz','Daha sonra','Tamamlandı'];
function state(date,done,day){
 if(done)return 5;
 if(!valid(date))return 3;
 if(date<day)return 0;
 if(date===day)return 1;
 return Date.parse(date)-Date.parse(day)<=7*86400000?2:4;
}
const goals=r=>(Array.isArray(r.selectedTargets)?r.selectedTargets:[]).flatMap((v,i)=>v===true&&Number(r.scores?.[i])>0?[{i,name:String(r.targetNames?.[i]||'Hedef '+(i+1))}]:[]);
const history=(r,g)=>(Array.isArray(r.followLog)?r.followLog:[]).filter(x=>x&&x.i===g.i&&x.name===g.name&&valid(x.day)&&[0,1,2].includes(x.decision)).sort((a,b)=>a.day.localeCompare(b.day));
function rosterRows(list,day){
 return list.flatMap((r,index)=>goals(r).map(g=>{
  const log=history(r,g),last=log.at(-1);
  return {r,index,g,log,status:state(last?.next,last?.decision===2,day)};
 }));
}
function proRows(list,day){
 return list.flatMap((p,i)=>p.goals.map((g,j)=>({p,i,g,j,status:state(g.review,Number(g.decision)===3,day)})));
}
function totals(list,plans,day){
 const summary=(name,size,rows)=>name+' · '+size+' kayıt · '+rows.length+' hedef\n'+labels.map((l,i)=>l+' '+rows.filter(x=>x.status===i).length).join(' • ');
 return ['BEP ve ZEP izleme · '+day,...['BEP','ZEP'].map(type=>{
  const a=list.filter(r=>(r.type||'BEP')===type);
  return summary(type+' klasörü',a.length,rosterRows(a,day))+'\nHedef seçilmemiş kayıt '+a.filter(r=>!goals(r).length).length;
 }),summary('BEP PRO',plans.length,proRows(plans,day))+'\nÖlçüm girilmemiş açık hedef '+proRows(plans,day).filter(x=>x.status!==5&&!x.g.rows?.length).length].join('\n\n');
}
const el=(tag,text='')=>{const n=document.createElement(tag);n.textContent=text;return n};
function panel(host,rows,title,render){
 const open=host.firstChild?.open,filter=host.querySelector('select')?.value||'all';
 const box=el('details');box.open=open??(location.hash==='#'+host.id);
 if(box.open&&host.closest('details'))host.closest('details').open=true;
 box.style.cssText='background:#fff;border:1px solid #ddced9;padding:14px;border-radius:14px;margin:12px 0;overflow-wrap:anywhere;color:#41203a';
 const head=el('summary',title+' · '+rows.filter(x=>x.status<3).length+' yakın veya gecikmiş · '+rows.filter(x=>x.status===3).length+' tarihsiz');
 head.style.cssText='cursor:pointer;font-weight:750';
 const sel=el('select'),area=el('div');sel.setAttribute('aria-label','Takip durumu');
 sel.add(new Option('Tüm hedefler ('+rows.length+')','all'));
 labels.forEach((l,i)=>sel.add(new Option(l+' ('+rows.filter(x=>x.status===i).length+')',i)));
 sel.value=filter;
 box.append(head,sel,area);host.replaceChildren(box);
 function draw(){
  area.replaceChildren();
  const items=rows.filter(x=>sel.value==='all'||x.status===+sel.value).sort((a,b)=>a.status-b.status);
  if(!items.length)area.append(el('p',rows.length?'Bu durumda hedef yok.':'Takip için hedef seçip kaydedin.'));
  for(const x of items){
   const card=el('details');card.style.cssText='padding:10px 0;border-bottom:1px solid #ede4ec';
   const title=el('summary',labels[x.status]+' · '+x.caption);title.style.cursor='pointer';card.append(title);
   card.ontoggle=()=>{if(card.open&&card.childElementCount===1)render(card,x)};
   area.append(card);
  }
 }
 sel.onchange=draw;draw();
}
function pro(host,list,go){
 const rows=proRows(list,today());
 for(const x of rows)x.caption=x.p.code+' · '+x.g.title+' · '+(x.g.review||'Tarih yok');
 panel(host,rows,'BEP değerlendirme takvimi',(card,x)=>{
  const a=x.g.rows||[],b=el('button','Değerlendirmeyi aç');b.type='button';b.onclick=()=>go(x.i,x.j);
  card.append(el('p',a.length+' oturum · '+(a.length?'Son ölçüm '+(a.at(-1).date||''):'İlk ölçümü planlayın.')),b);
 });
}
function roster(host,list,save){
 const rows=rosterRows(list,today());
 for(const x of rows)x.caption=(x.r.type||'BEP')+' · '+x.r.code+' · '+x.r.area+' · '+x.g.name+' · '+(x.log.at(-1)?.next||'');
 panel(host,rows,'BEP ve ZEP hedef izleme',(card,x)=>{
  const z=x.r.type==='ZEP',decisions=z?['Ürünü geliştir','Yeni yöntem dene','Hedef tamamlandı']:['Sürdür','Yöntemi değiştir','Hedef tamamlandı'];
  const criteria=z?['Özgünlük','Kanıta dayalı açıklama','Ürünün işlevi','Sunum ve savunma']:['Bağımsız uygulama','Doğruluk','Genelleme','Kalıcılık'];
  const levels=['Henüz gözlenmedi','Yoğun destekle','Kısmen bağımsız','Bağımsız'];
  card.append(el('p','Klasör puanı '+x.r.scores[x.g.i]+' · Yalnız aynı ölçütü kendi içinde karşılaştırın.'));
  for(const v of x.log)card.append(el('p',[v.day,v.product,v.criterion,levels[v.level],decisions[v.decision],v.next].filter(Boolean).join(' · ')));
  function field(title,type,options){
   const l=el('label',title+' '),n=el(options?'select':'input');n.style.cssText='display:block;width:100%;padding:8px;box-sizing:border-box;margin:5px 0 10px';
   if(options)options.forEach(o=>n.add(new Option(o,o)));else n.type=type;
   l.append(n);card.append(l);return n;
  }
  const day=field('Gözlem günü','date');day.value=day.max=today();day.min=x.log.at(-1)?.day||'2000-01-01';
  const product=field(z?'Ürün veya proje kanıtı':'Etkinlik veya gözlem kanıtı','text');product.maxLength=140;product.placeholder=z?'Örn. Su tüketimi prototipi':'Örn. Bağımsız okuma örneği';
  const criterion=field('Ölçüt',null,criteria),level=field('Gözlenen düzey',null,levels),decision=field('Öğretmen kararı',null,decisions),next=field('Sonraki değerlendirme','date');
  if(criteria.includes(x.log.at(-1)?.criterion))criterion.value=x.log.at(-1).criterion;
  decision.onchange=()=>next.disabled=decision.selectedIndex===2;
  const msg=el('p','Kişisel bilgi yazmayın. Kayıt bu tarayıcıdaki klasöre eklenir.');msg.setAttribute('role','status');
  const b=el('button','Gözlemi kaydet');b.type='button';b.className='btn primary';
  b.onclick=()=>{
   if(!valid(day.value)||!day.checkValidity()||!product.value.trim()||(!next.disabled&&(!valid(next.value)||next.value<=day.value))){msg.textContent='Gözlem gününü ve kanıtı girin. Açık hedefler için sonraki bir tarih seçin.';return}
   if(!confirm('Gözlem bu hedefin geçmişine eklensin mi?'))return;
   const row={...x.g,day:day.value,product:product.value.trim(),criterion:criterion.value,level:level.selectedIndex,decision:decision.selectedIndex,next:next.disabled?'':next.value};
   try{save(x.index,row)}catch{msg.textContent='Kaydedilemedi. Klasörü yenileyip depolamayı kontrol edin.'}
  };
  card.append(msg,b);
 });
}
window.KRPlanFollow={totals,roster,pro};
})();