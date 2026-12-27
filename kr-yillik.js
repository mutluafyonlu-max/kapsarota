(()=>{
 const get=id=>document.getElementById('ar'+id), year=get('Year'), date=get('Date'), form=get('Form'), msg=get('Msg');
 const kinds=['Sınıf rehberliği','Bireysel görüşme','Grup çalışması','Seminer','Toplantı','Yönlendirme','Diğer'];
 const groups=['Öğrenci','Veli','Öğretmen','Karma'];
 const tasks=['Faaliyetleri yıllık planla karşılaştırdım','Katılım sayılarını kontrol ettim','Belgelerin dosya kodlarını ve imzalarını kontrol ettim','Yıllık raporu gözden geçirdim'];
 const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'});
 const start=d=>Number(d.slice(0,4))-(Number(d.slice(5,7))<9?1:0);
 const prefix='kr_annual_v1:';
 let editing=null,filter=false;
 for(let i=start(today);i>=start(today)-10;i--)year.add(new Option(i+'–'+(i+1),i));
 for(const [field,values] of [['Kind',kinds],['Group',groups]])values.forEach(v=>get(field).add(new Option(v,v)));
 function reset(){
   form.reset();editing=null;get('Save').textContent='Kaydet';
   date.min=year.value+'-09-01';date.max=year.value==start(today)?today:(+year.value+1)+'-08-31';
   date.value=year.value==start(today)?today:date.min;
 }
 function run(fn){
   try{msg.textContent='';fn()}catch{msg.textContent='Yerel arşiv okunamadı veya kaydedilemedi. Tarayıcı depolamasını kontrol edin.'}
 }
 function node(tag,value,parent){
   const n=document.createElement(tag);n.textContent=value;parent.append(n);return n;
 }
 function draw(){
   const report=get('Report'),list=get('Rows'),checks=get('Checks'),base=prefix+year.value+':';
   report.replaceChildren();list.replaceChildren();checks.replaceChildren();
   const rows=Object.keys(localStorage).filter(k=>k.startsWith(base+'item:')).map(key=>({...JSON.parse(localStorage.getItem(key)),key})).sort((a,b)=>b.date.localeCompare(a.date));
   const pending=rows.filter(r=>r.doc!==2);
   node('h3',year.selectedOptions[0].text+' · Rehberlik servisi yıllık faaliyet raporu',report);
   const cards=node('div','',report);cards.className='grid';
   for(const [label,n] of [['Faaliyet',rows.length],['Toplam katılım',rows.reduce((s,r)=>s+r.count,0)],['Arşivlenen belge',rows.length-pending.length]])node('strong',n,node('article',label,cards));
   node('p','Katılım toplamı aynı kişinin farklı etkinliklere katılımlarını içerir.',report);
   if(rows.length){
     for(const [label,field] of [['Faaliyet türü','kind'],['Hedef grup','group'],['Ay','month']]){
       const table=node('table','',report),head=node('tr','',table);
       for(const h of [label,'Faaliyet','Katılım'])node('th',h,head);
       const totals=new Map();
       for(const r of rows){
         const k=field==='month'?r.date.slice(0,7):r[field],v=totals.get(k)||[0,0];
         totals.set(k,[v[0]+1,v[1]+r.count]);
       }
       for(const [k,v] of totals){
         const tr=node('tr','',table);for(const x of [k,...v])node('td',x,tr);
       }
     }
     node('p',pending.length+' faaliyet için belge arşivleme işlemi bekliyor.',report);
   }else node('p','Bu eğitim yılında kayıt yok. Başlamak için “Faaliyet ekle veya düzenle” bölümünü açın.',report);
   get('Print').disabled=!rows.length;
   const update=()=>get('Audit').textContent='Denetim hazırlığı · '+checks.querySelectorAll(':checked').length+'/'+tasks.length+' kontrol · '+pending.length+' belge bekliyor';
   tasks.forEach((label,i)=>{
     const l=node('label','',checks),cb=node('input','',l),key=base+'check:'+i;
     cb.type='checkbox';l.append(label);cb.checked=localStorage.getItem(key)==='1';
     cb.onchange=()=>run(()=>{const on=cb.checked;cb.checked=!on;localStorage.setItem(key,on?'1':'0');cb.checked=on;update()});
   });update();
   get('Filter').textContent=filter?'Tüm faaliyetleri göster':'Belgesi arşivlenmeyenleri göster';
   if(filter)node('h3','Arşiv bekleyenler ('+pending.length+')',list);
   for(const r of filter?pending:rows){
     const row=node('div','',list);
     node('span',[r.date.split('-').reverse().join('.'),r.kind,r.group,r.count+' katılım',get('Doc').options[r.doc].text].join(' · '),row);
     node('button','Düzenle',row).onclick=()=>{
       editing=r.key;date.value=r.date;get('Kind').value=r.kind;get('Group').value=r.group;get('Count').value=r.count;get('Doc').selectedIndex=r.doc;
       get('Entry').open=true;get('Save').textContent='Güncelle';date.focus();
     };
     const del=node('button','Sil',row);del.className='soft';
     del.onclick=()=>{if(confirm('Bu faaliyet yerel arşivden silinsin mi?'))run(()=>{localStorage.removeItem(r.key);if(editing===r.key)reset();draw()})};
   }
 }
 form.onsubmit=e=>{
   e.preventDefault();if(!form.reportValidity()||start(date.value)!==+year.value)return;
   run(()=>{
     const row={date:date.value,kind:get('Kind').value,group:get('Group').value,count:Number(get('Count').value),doc:get('Doc').selectedIndex};
     localStorage.setItem(editing||prefix+year.value+':item:'+crypto.randomUUID(),JSON.stringify(row));
     reset();filter=false;draw();msg.textContent='Faaliyet bu tarayıcıya kaydedildi.';
   });
 };
 get('Cancel').onclick=()=>{reset();get('Entry').open=false};
 year.onchange=()=>run(()=>{filter=false;reset();draw()});
 get('Filter').onclick=()=>run(()=>{filter=!filter;draw()});
 get('Print').onclick=()=>{document.body.classList.add('annual');window.print()};
 window.addEventListener('afterprint',()=>document.body.classList.remove('annual'));
 window.addEventListener('storage',e=>{if(!e.key||e.key.startsWith(prefix))run(draw)});
 reset();run(draw);
})();