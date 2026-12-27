(()=>{
 const get=id=>document.getElementById('ar'+id), year=get('Year'), date=get('Date'), form=get('Form'), msg=get('Msg');
 const kinds=['Sınıf rehberliği','Bireysel görüşme','Grup çalışması','Seminer','Toplantı','Yönlendirme','Diğer'];
 const groups=['Öğrenci','Veli','Öğretmen','Karma'];
 const tasks=['Faaliyetleri yıllık planla karşılaştırdım','Katılım sayılarını kontrol ettim','Belgelerin dosya kodlarını ve imzalarını kontrol ettim','Yıllık raporu gözden geçirdim'];
 let refreshDashboard;let today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'});
 const start=d=>Number(d.slice(0,4))-(Number(d.slice(5,7))<9?1:0);
 const prefix='kr_annual_v1:';
 let editing=null,filter=false;
 for(let i=start(today);i>=start(today)-10;i--)year.add(new Option(i+'–'+(i+1),i));
 for(const [field,values] of [['Kind',kinds],['Group',groups]])values.forEach(v=>get(field).add(new Option(v,v)));
 const subjects=['Genel rehberlik','Psikolojik ölçme','Rehberlik programı','RAM modülü','Eğitsel ve mesleki rehberlik','Hayat boyu rehberlik','Kariyer çalışması','Uyumlu eğitim ortamı','Psikososyal koruma ve önleme','Öğrenciyi tanıma','Aile eğitimi ve rehberliği','Psikolojik danışma ve rehberlik'];
 const code=i=>'160.02'+(i?'.'+String(i).padStart(2,'0'):'');
 subjects.forEach((v,i)=>get('Subject').add(new Option(v,i)));
 const showCode=()=>get('Code').textContent='Önerilen kod · '+code(get('Subject').selectedIndex);
 get('Subject').onchange=showCode;
 const validTime=v=>typeof v==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(v);
 function term(rows){
   const box=get('Term'),a=get('From'),b=get('To');
   function renderTerm(){
     box.replaceChildren();get('TermPrint').disabled=true;
     if(!a.value||!b.value||!a.validity.valid||!b.validity.valid||a.value>b.value){box.textContent='Seçili yıl içinde geçerli bir tarih aralığı girin.';return}
     const subset=rows.filter(x=>x.date>=a.value&&x.date<=b.value);
     node('h2','Rehberlik servisi dönem değerlendirmesi',box);
     node('p',tr(a.value)+' – '+tr(b.value),box);
     if(!subset.length){node('p','Bu dönem için faaliyet yok.',box);return}
     get('TermPrint').disabled=false;
     const sum=xs=>xs.reduce((s,x)=>s+x.count,0);
     node('p',subset.length+' faaliyet · '+sum(subset)+' katılım · '+subset.filter(x=>x.doc===2).length+' belge arşivlendi',box);
     for(const [title,key] of [['Faaliyet sayıları','kind'],['Hedef gruplara göre katılım','group']]){
       const card=node('article','',box);node('h3',title,card);
       const values=[...new Set(subset.map(r=>r[key]))].map(k=>{
         const items=subset.filter(x=>x[key]===k);return [k,key==='kind'?items.length:sum(items)];
       }).sort((a,b)=>b[1]-a[1]);
       for(const [k,n] of values){
         node('p',k+' · '+n,card);
         const bar=node('div','',card);bar.className='bar';bar.style.width=100*n/(values[0][1]||1)+'%';
       }
     }
     node('p','Katılımlar tekrarları içerir. Arşivlenmesi beklenen belge sayısı '+subset.filter(x=>x.doc!==2).length+'.',box);
     node('p','Rehber öğretmen / Psikolojik danışman                          Okul müdürü',box);
   }
   a.onchange=b.onchange=renderTerm;renderTerm();
   get('TermPrint').onclick=()=>{
     const copy=box.cloneNode(true);copy.id='termCopy';document.body.append(copy);document.body.classList.add('termOnly');
     try{window.print()}finally{copy.remove();document.body.classList.remove('termOnly')}
   };
 }
 function readArchive(buffer){
   const view=new DataView(buffer),decoder=new TextDecoder('utf-8',{fatal:true});
   let pos=0;
   if(view.getUint32(0,true)!==0x04034b50)return JSON.parse(decoder.decode(buffer));
   while(pos+30<=buffer.byteLength&&view.getUint32(pos,true)===0x04034b50){
     const size=view.getUint32(pos+18,true),len=view.getUint16(pos+26,true),offset=pos+30+len+view.getUint16(pos+28,true);
     if(offset+size>buffer.byteLength||view.getUint16(pos+8,true)!==0)throw Error();
     if(decoder.decode(new Uint8Array(buffer,pos+30,len))==='Arsiv.json'){
       const bytes=new Uint8Array(buffer,offset,size);
       let crc=-1;
       for(const byte of bytes){crc^=byte;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
       if(((crc^-1)>>>0)!==view.getUint32(pos+14,true))throw Error();
       return JSON.parse(decoder.decode(bytes));
     }
     pos=offset+size;
   }
   throw Error();
 }
 function restorePlan(data){
   if(data.year!==year.value)throw Error();
   const base=prefix+year.value+':',changes=[];
   const check=v=>{if(!v)throw Error()};
   function normalize(v,task){
     const d=v.date;
     check(typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&iso(Date.parse(d))===d&&start(d)===+year.value);
     if(task){
       check(jobs.includes(v.job)&&typeof v.done==='boolean'&&(!v.time||validTime(v.time)));
       return {date:d,job:v.job,done:v.done,time:v.time||''};
     }
     check(kinds.includes(v.kind)&&groups.includes(v.group)&&Number.isInteger(v.count)&&v.count>=0&&v.count<=99999&&[0,1,2].includes(v.doc)&&Number.isInteger(v.subject??0)&&subjects[v.subject??0]);
     return {date:d,kind:v.kind,group:v.group,count:v.count,doc:v.doc,subject:v.subject??0};
   }
   for(const [items,task] of [[data.activities,false],[data.tasks,true]]){
     check(Array.isArray(items)&&items.length<=10000);
     const p=base+(task?'task:':'item:'),seen=new Map();
     for(const k of Object.keys(localStorage).filter(k=>k.startsWith(p))){
       const s=JSON.stringify(normalize(JSON.parse(localStorage.getItem(k)),task));seen.set(s,(seen.get(s)||0)+1);
     }
     for(const v of items){
       const s=JSON.stringify(normalize(v,task));
       if(seen.get(s))seen.set(s,seen.get(s)-1);else changes.push([p+crypto.randomUUID(),s]);
     }
   }
   check(Array.isArray(data.checks)&&data.checks.length===tasks.length);
   data.checks.forEach((v,i)=>{
     check(v.task===tasks[i]&&typeof v.done==='boolean');
     const k=base+'check:'+i;if(v.done&&localStorage.getItem(k)===null)changes.push([k,'1']);
   });
   return changes;
 }
 const backup=get('Backup'),review=get('Review'),merge=get('Merge');
 let ticket=0;
 function clearImport(){ticket++;backup.value='';merge.hidden=true;merge.onclick=null;review.textContent=''}
 backup.onchange=async()=>{
   const id=++ticket,f=backup.files[0];merge.hidden=true;merge.onclick=null;review.textContent='';
   if(!f)return;
   try{
     if(f.size>12*1024*1024)throw Error();
     const data=readArchive(await f.arrayBuffer());if(id!==ticket)return;
     if(data.year!==year.value){review.textContent='Önce yedeğin eğitim yılını seçin.';return}
     const n=restorePlan(data).length;
     review.textContent=n?n+' kayıt veya kontrol eklenecek. Birebir aynı kayıtlar atlanır. Değişmiş kayıtlar ayrı eklenir.':'Tüm kayıtlar zaten mevcut.';
     merge.hidden=!n;
     merge.onclick=()=>{
       const added=[];
       try{
         const plan=restorePlan(data);
         if(plan.length!==n){clearImport();review.textContent='Kayıtlar değişti. Yedeği yeniden seçin.';return}
         for(const [k,s] of plan){localStorage.setItem(k,s);added.push(k)}
       }catch{
         for(const k of added)localStorage.removeItem(k);
         review.textContent='Aktarım yapılamadı. Depolama alanını kontrol edin.';return;
       }
       clearImport();filter=false;reset();draw();review.textContent=added.length+' kayıt veya kontrol eklendi.';
     };
   }catch{if(id===ticket)review.textContent='Geçerli bir KapsaRota yedeği seçin (en fazla 12 MB).'}
 };
 function reset(){
   form.reset();showCode();editing=null;get('Save').textContent='Kaydet';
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
 const jobs=['Etkinlik planla','Veli toplantısı','Öğretmen toplantısı','Rapor hazırla','Evrakları arşivle','Planı değerlendir','Öğrenci randevusu','Veli randevusu','Öğretmen randevusu'];
 jobs.forEach(v=>get('Job').add(new Option(v,v)));
 const iso=n=>new Date(n).toISOString().slice(0,10);
 const shift=(d,n)=>iso(Date.parse(d)+86400000*n);
 const tr=d=>d.split('-').reverse().join('.');
 const focus=get('Focus'),due=get('Due'),mode=get('Mode');
 function initDates(){
   clearImport();for(const el of [focus,due,get("From"),get("To")]){
     el.min=year.value+'-09-01';el.max=(+year.value+1)+'-08-31';
     el.value=el===get('From')?el.min:el===get('To')?el.max:start(today)===+year.value?today:el.min;
   }
 }
 function dashboard(rows,entries,agenda){
   const now=new Date(),clock=now.toLocaleTimeString('sv-SE',{timeZone:'Europe/Istanbul',hour:'2-digit',minute:'2-digit'});
   const current=+year.value===start(today);
   get('Stamp').textContent=current?now.toLocaleDateString('tr-TR',{timeZone:'Europe/Istanbul',weekday:'long',day:'numeric',month:'long',year:'numeric'}):year.selectedOptions[0].text+' · Arşiv görünümü';
   function jump(el){
     el.tabIndex=-1;el.focus({preventScroll:true});el.scrollIntoView?.({block:'start'});
   }
   function openDate(d,view){
     focus.value=d;mode.selectedIndex=view;get('Plan').open=true;agenda();jump(get('Plan').querySelector('summary'));
   }
   get('AddJob').onclick=()=>{
     openDate(current?today:focus.min,2);due.value=focus.value;jump(get('Job'));
   };
   get('AddRow').onclick=()=>{
     if(editing&&!confirm('Düzenlemeden çıkıp yeni faaliyet açılsın mı?'))return;
     reset();get('Entry').open=true;jump(date);
   };
   const active=entries.filter(x=>!x.done),daily=active.filter(x=>x.date===today);
   const upcoming=active.filter(x=>x.time&&x.date<=shift(today,7)&&(x.date>today||x.date===today&&x.time>=clock));
   for(const [key,items,empty] of [['Today',daily,'Bugün açık görev yok.'],['Next',upcoming,'Önümüzdeki 7 gün için saatli kayıt yok.']]){
     const box=get(key+'List');box.replaceChildren();
     get(key+'N').textContent=current?items.length:'—';
     if(!current){box.textContent='Güncel yıl seçili değil.';continue}
     if(!items.length)box.textContent=empty;
     items.forEach((x,i)=>{
       const btn=node('button',(key==='Next'?tr(x.date).slice(0,5)+' · ':'')+(x.time?x.time+' · ':'')+x.job,box);
       btn.hidden=i>=3;btn.onclick=()=>openDate(x.date,2);
     });
     if(items.length>3){
       const expand=node('button','Tümünü göster ('+items.length+')',box);
       expand.onclick=()=>{for(const btn of box.children)btn.hidden=false;expand.remove()};
     }
   }
   const pending=rows.filter(r=>r.doc!==2),missing=pending.filter(r=>r.doc===0).length;
   get('DocsN').textContent=pending.length;
   get('DocsList').textContent=missing+' hazırlanacak · '+(pending.length-missing)+' hazır';
   get('Pending').hidden=!pending.length;
   get('Pending').onclick=()=>{filter=true;draw();get('Audit').parentElement.open=true;jump(get('Filter'))};
   const bars=get('Bars');bars.replaceChildren();
   get('Total').textContent=rows.length+' faaliyet · '+rows.reduce((n,r)=>n+r.count,0)+' katılım';
   const months=Array.from({length:12},(_,i)=>iso(Date.UTC(+year.value,8+i,1)));
   const counts=months.map(d=>rows.filter(r=>r.date.slice(0,7)===d.slice(0,7)).length);
   months.forEach((d,i)=>{
     const label=new Date(d).toLocaleDateString('tr-TR',{timeZone:'UTC',month:'short'});
     const btn=node('button','',bars);
     btn.setAttribute('aria-label',label+' '+d.slice(0,4)+' · '+counts[i]+' faaliyet · Takvimde aç');
     if(today.slice(0,7)===d.slice(0,7))btn.setAttribute('aria-current','date');
     node('b',counts[i],btn);node('i','',btn).style.height=counts[i]?Math.max(4,Math.round(66*counts[i]/Math.max(...counts)))+'px':'0px';
     node('span',label,btn);btn.onclick=()=>openDate(d,1);
   });
 }
 function planning(rows,base){
   const entries=Object.keys(localStorage).filter(k=>k.startsWith(base+'task:')).map(key=>({...JSON.parse(localStorage.getItem(key)),key})).sort((a,b)=>a.date.localeCompare(b.date)||(a.time||'').localeCompare(b.time||''));
   const alert=get('Alert');alert.replaceChildren();
   const soon=entries.filter(x=>!x.done&&x.date<=shift(today,7));
   if(soon.length){
     alert.append('Geciken veya önümüzdeki 7 gün içinde tamamlanacak görevler · '+soon.length+' ');
     for(const x of soon)node('button',(x.date<today?'Gecikti · ':x.date===today?'Bugün · ':'')+tr(x.date)+' · '+(x.time?x.time+' · ':'')+x.job,alert).onclick=()=>{
       focus.value=x.date;mode.selectedIndex=2;get('Plan').open=true;agenda();get('Range').scrollIntoView?.();
     };
   }
   function agenda(){
     const d=focus.value;
     if(!d||!focus.validity.valid){focus.value=focus.min;return agenda()}
     const weekly=mode.selectedIndex===0;
     let from=mode.selectedIndex===2?d:weekly?shift(d,-((new Date(d).getUTCDay()+6)%7)):d.slice(0,7)+'-01';
     let to=mode.selectedIndex===2?d:weekly?shift(from,6):iso(Date.UTC(+d.slice(0,4),+d.slice(5,7),0));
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
         const line=node('div',(x.done?'✓ ':x.date<today?'Gecikti · ':'Görev · ')+(x.time?x.time+' · ':'')+x.job,card);
         node('button',x.done?'Yeniden aç':'Tamamla',line).onclick=()=>run(()=>{
           localStorage.setItem(x.key,JSON.stringify({job:x.job,date:x.date,time:x.time||"",done:!x.done}));draw()
         });
         node('button','Sil',line).onclick=()=>{if(confirm('Görev silinsin mi?'))run(()=>{localStorage.removeItem(x.key);draw()})};
       }
     }
     if(!list.childElementCount)list.textContent='Bu tarih aralığında görev veya faaliyet yok.';
   }
   focus.onchange=mode.onchange=agenda;agenda();
   dashboard(rows,entries,agenda);
   refreshDashboard=()=>dashboard(rows,entries,agenda);
   get('Task').onsubmit=e=>{
     e.preventDefault();if(!due.value||!due.validity.valid)return;
     run(()=>{
       const time=get('Time').value;
       if(get('Job').value.endsWith('randevusu')&&!time){msg.textContent='Randevu saati seçin.';return}
       if(time&&entries.some(x=>x.date===due.value&&x.time===time&&!x.done)){msg.textContent='Bu saatte başka bir görev var.';return}
       localStorage.setItem(base+'task:'+crypto.randomUUID(),JSON.stringify({job:get('Job').value,date:due.value,time,done:false}));
       focus.value=due.value;get('Time').value='';draw();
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
       const data={year:year.value,activities:rows.map(({key,...r})=>({...r,code:code(r.subject||0),folder:folder(r),status:get('Doc').options[r.doc].text})),tasks:entries.map(({key,...x})=>x),checks:tasks.map((task,i)=>({task,done:localStorage.getItem(base+'check:'+i)==='1'}))};
       files.push({name:'Arsiv.json',data:JSON.stringify(data,null,2)});
       const csv=v=>'"'+String(v).replace(/^[=+@\-\s]/,"'$&").replaceAll('"','""')+'"';
       for(const name of new Set(rows.map(folder))){
         const values=data.activities.filter(r=>r.folder===name).map(r=>[r.date,r.code,r.kind,r.group,r.count,r.status].map(csv).join(';'));
         files.push({name:'Faaliyetler/'+name+'.csv',data:'\uFEFFTarih;Kod;Tür;Grup;Katılım;Belge durumu\r\n'+values.join('\r\n')});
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
   });update();planning(rows,base);term(rows);
   get('Filter').textContent=filter?'Tüm faaliyetleri göster':'Belgesi arşivlenmeyenleri göster';
   if(filter)node('h3','Arşiv bekleyenler ('+pending.length+')',list);
   for(const r of filter?pending:rows){
     const row=node('div','',list);
     node('span',[r.date.split('-').reverse().join('.'),folder(r),code(r.subject||0),r.kind,r.group,r.count+' katılım',get('Doc').options[r.doc].text].join(' · '),row);
     node('button','Düzenle',row).onclick=()=>{
       editing=r.key;get('Subject').selectedIndex=r.subject||0;showCode();date.value=r.date;get('Kind').value=r.kind;get('Group').value=r.group;get('Count').value=r.count;get('Doc').selectedIndex=r.doc;
       get('Entry').open=true;get('Save').textContent='Güncelle';date.focus();
     };
     const del=node('button','Sil',row);del.className='soft';
     del.onclick=()=>{if(confirm('Bu faaliyet yerel arşivden silinsin mi?'))run(()=>{localStorage.removeItem(r.key);if(editing===r.key)reset();draw()})};
   }
 }
 form.onsubmit=e=>{
   e.preventDefault();if(!form.reportValidity()||start(date.value)!==+year.value)return;
   run(()=>{
     const row={subject:get("Subject").selectedIndex,date:date.value,kind:get('Kind').value,group:get('Group').value,count:Number(get('Count').value),doc:get('Doc').selectedIndex};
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
 window.setInterval(()=>{
   const next=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'});
   if(next!==today){
     const follow=+year.value===start(today);today=next;
     if(+year.options[0].value<start(today))year.add(new Option(start(today)+'–'+(start(today)+1),start(today)),0);
     if(follow&&+year.value!==start(today)){year.value=start(today);year.onchange();return}
     if(follow)date.max=today;
     run(draw);
   }else if(refreshDashboard&&!document.getElementById('pano').contains(document.activeElement))refreshDashboard();
 },60000);
})();