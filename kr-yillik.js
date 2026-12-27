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
 const folder=r=>['Sınıf etkinlikleri','Görüşmeler','Grup çalışmaları','Seminerler','Toplantılar','Yönlendirmeler'][kinds.indexOf(r.kind)]||'Diğer';
 const jobs=['Etkinlik planla','Veli toplantısı','Öğretmen toplantısı','Rapor hazırla','Evrakları arşivle','Planı değerlendir'];
 jobs.forEach(v=>get('Job').add(new Option(v,v)));
 const iso=n=>new Date(n).toISOString().slice(0,10);
 const shift=(d,n)=>iso(Date.parse(d)+86400000*n);
 const tr=d=>d.split('-').reverse().join('.');
 const focus=get('Focus'),due=get('Due'),mode=get('Mode');
 function initDates(){
   for(const el of [focus,due]){
     el.min=year.value+'-09-01';el.max=(+year.value+1)+'-08-31';
     el.value=start(today)===+year.value?today:el.min;
   }
 }
 function planning(rows,base){
   const entries=Object.keys(localStorage).filter(k=>k.startsWith(base+'task:')).map(key=>({...JSON.parse(localStorage.getItem(key)),key})).sort((a,b)=>a.date.localeCompare(b.date));
   const alert=get('Alert');alert.replaceChildren();
   const soon=entries.filter(x=>!x.done&&x.date<=shift(today,7));
   if(soon.length){
     alert.append('Geciken veya önümüzdeki 7 gün içinde tamamlanacak görevler · '+soon.length+' ');
     for(const x of soon)node('button',(x.date<today?'Gecikti · ':x.date===today?'Bugün · ':'')+tr(x.date)+' · '+x.job,alert).onclick=()=>{
       focus.value=x.date;get('Plan').open=true;agenda();
     };
   }
   function agenda(){
     const d=focus.value;
     if(!d||!focus.validity.valid){focus.value=focus.min;return agenda()}
     const weekly=mode.selectedIndex===0;
     let from=weekly?shift(d,-((new Date(d).getUTCDay()+6)%7)):d.slice(0,7)+'-01';
     let to=weekly?shift(from,6):iso(Date.UTC(+d.slice(0,4),+d.slice(5,7),0));
     if(from<focus.min)from=focus.min;if(to>focus.max)to=focus.max;
     get('Range').textContent=tr(from)+' – '+tr(to);
     get('Prev').disabled=from===focus.min;get('Next').disabled=to===focus.max;
     get('Prev').onclick=()=>{focus.value=shift(from,-1);agenda()};
     get('Next').onclick=()=>{focus.value=shift(to,1);agenda()};
     const list=get('Agenda');list.replaceChildren();
     for(let day=from;day<=to;day=shift(day,1)){
       const activities=rows.filter(x=>x.date===day),pending=entries.filter(x=>x.date===day);
       if(!activities.length&&!pending.length)continue;
       const card=node('article','',list);
       node('b',new Date(day).toLocaleDateString('tr-TR',{timeZone:'UTC',weekday:'long',day:'numeric',month:'long'}),card);
       for(const r of activities)node('div',r.kind+' · '+r.group+' · '+r.count+' katılım',card);
       for(const x of pending){
         const line=node('div',(x.done?'✓ ':x.date<today?'Gecikti · ':'Görev · ')+x.job,card);
         node('button',x.done?'Yeniden aç':'Tamamla',line).onclick=()=>run(()=>{
           localStorage.setItem(x.key,JSON.stringify({job:x.job,date:x.date,done:!x.done}));draw()
         });
         node('button','Sil',line).onclick=()=>{if(confirm('Görev silinsin mi?'))run(()=>{localStorage.removeItem(x.key);draw()})};
       }
     }
     if(!list.childElementCount)list.textContent='Bu tarih aralığında görev veya faaliyet yok.';
   }
   focus.onchange=mode.onchange=agenda;agenda();
   get('Task').onsubmit=e=>{
     e.preventDefault();if(!due.value||!due.validity.valid)return;
     run(()=>{
       localStorage.setItem(base+'task:'+crypto.randomUUID(),JSON.stringify({job:get('Job').value,date:due.value,done:false}));
       focus.value=due.value;draw();
     });
   };
   const charts=get('Charts');charts.replaceChildren();
   if(rows.length)for(const [title,key] of [['Faaliyetlerin klasörlere dağılımı',folder],['Aylık faaliyet sayısı',r=>r.date.slice(0,7)]]){
     const groups=new Map();
     for(const r of rows)groups.set(key(r),(groups.get(key(r))||0)+1);
     node('h3',title,charts);
     for(const [name,n] of [...groups].sort()){
       const label=node('label',name+' · '+n,charts),bar=node('meter','',label);
       bar.max=rows.length;bar.value=n;
     }
   }
   const title=year.selectedOptions[0].text+' Yıllık Rehberlik Raporu';
   function html(){
     const copy=get('Report').cloneNode(true);
     copy.querySelectorAll('article').forEach(a=>a.replaceWith(node('p',a.firstChild.textContent+' · '+a.lastChild.textContent,document.createDocumentFragment())));
     const heading=document.createElement('h3');heading.textContent='Evrak sınıflandırması';copy.append(heading);
     for(const name of new Set(rows.map(folder)))node('p',name+' · '+rows.filter(r=>folder(r)===name).length,copy);
     return copy.innerHTML;
   }
   get('Word').disabled=!rows.length;
   get('Word').onclick=()=>{try{window.KR_DOCX.downloadHtmlAsDocx('Rehberlik-'+year.value+'.docx',title,html())}catch{msg.textContent='Word raporu hazırlanamadı. Sayfayı yenileyin.'}};
   get('Zip').onclick=()=>{
     try{
       const api=window.KR_DOCX;
       const files=[{name:'Rapor.docx',data:api.buildDocxUint8Array(title,html())}];
       const data={year:year.value,activities:rows.map(({key,...r})=>({...r,folder:folder(r),status:get('Doc').options[r.doc].text})),tasks:entries.map(({key,...x})=>x),checks:tasks.map((task,i)=>({task,done:localStorage.getItem(base+'check:'+i)==='1'}))};
       files.push({name:'Arsiv.json',data:JSON.stringify(data,null,2)});
       const csv=v=>'"'+String(v).replace(/^[=+@\-\s]/,"' function draw(){").replaceAll('"','""')+'"';
       for(const name of new Set(rows.map(folder))){
         const values=data.activities.filter(r=>r.folder===name).map(r=>[r.date,r.kind,r.group,r.count,r.status].map(csv).join(';'));
         files.push({name:'Faaliyetler/'+name+'.csv',data:'\uFEFFTarih;Tür;Grup;Katılım;Belge durumu\r\n'+values.join('\r\n')});
       }
       const a=document.createElement('a');a.download='Rehberlik-'+year.value+'.zip';a.href=URL.createObjectURL(new Blob([api.makeZip(files)],{type:'application/zip'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
     }catch{msg.textContent='Arşiv oluşturulamadı. Sayfayı yenileyin.'}
   };
 }
 initDates();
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
   });update();planning(rows,base);
   get('Filter').textContent=filter?'Tüm faaliyetleri göster':'Belgesi arşivlenmeyenleri göster';
   if(filter)node('h3','Arşiv bekleyenler ('+pending.length+')',list);
   for(const r of filter?pending:rows){
     const row=node('div','',list);
     node('span',[r.date.split('-').reverse().join('.'),folder(r),r.kind,r.group,r.count+' katılım',get('Doc').options[r.doc].text].join(' · '),row);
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
     focus.value=date.value;reset();filter=false;draw();msg.textContent='Faaliyet bu tarayıcıya kaydedildi.';
   });
 };
 get('Cancel').onclick=()=>{reset();get('Entry').open=false};
 year.onchange=()=>run(()=>{filter=false;initDates();reset();draw()});
 get('Filter').onclick=()=>run(()=>{filter=!filter;draw()});
 get('Print').onclick=()=>{document.body.classList.add('annual');window.print()};
 window.addEventListener('afterprint',()=>document.body.classList.remove('annual'));
 window.addEventListener('storage',e=>{if(!e.key||e.key.startsWith(prefix))run(draw)});
 reset();run(draw);
})();