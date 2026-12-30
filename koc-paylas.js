/* Explicit academic handoff. Private fields are never copied into a package. */
window.KRShare=(()=>{
 const $=id=>document.getElementById(id),esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
 const requested=new URLSearchParams(location.search).get('panel');
 const role=['ogrenci','veli'].includes(requested)?requested:'koc';
 const table='kr_coach_exchange_v1';
 const download=(obj,file)=>{
  const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify(obj)],{type:'application/json'}));
  link.download=file+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000);
 };
 let client;
 async function auth(){
  const c=window.KAPSA_AUTH;
  client??=(await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm')).createClient(c.url,c.publishableKey);
  const {data}=await client.auth.getUser();
  if(!data?.user?.email_confirmed_at)throw Error('login');
  return data.user.id;
 }
 async function fetchItems(column,id){
  const {data,error}=await client.from(table).select('*').eq(column,id).order('created_at',{ascending:false});
  if(error)throw error;
  return data.filter(x=>x.payload?.type==='kr-plan-v1');
 }
 function fail(e){$('connection').textContent=e.message==='login'?'Önce Üye girişi bağlantısından doğrulanmış hesabınızla oturum açın.':'Çevrim içi eşleşme kullanılamıyor. JSON dosyasıyla çalışabilirsiniz.';}
 function growth(a){
  const track=a.trackOf(a.s),rows=a.scores.normalize(a.s.assessments),history=Array.isArray(a.s.scoreHistory)?a.s.scoreHistory:[];
  return rows.flatMap(row=>{
   const related=history.filter(h=>h.track===track&&a.scores.key(h.subject)===a.scores.key(row.subject)&&typeof h.date==='string'&&/^20\d\d-\d\d-\d\d$/.test(h.date));
   const cur=related[0];if(!cur)return [];
   const prev=related.find((h,i)=>i>0&&h.date!==cur.date);
   const gradeDiff=prev&&Number.isFinite(prev.grade)&&Number.isFinite(cur.grade)?Math.round((cur.grade-prev.grade)*100)/100:null;
   const netDiff=prev&&Number.isFinite(prev.net)&&Number.isFinite(cur.net)&&Number.isFinite(cur.total)&&prev.total===cur.total?Math.round((cur.net-prev.net)*100)/100:null;
   if(gradeDiff===null&&netDiff===null)return [];
   return [{subject:row.subject,from:prev.date,to:cur.date,gradeDiff,netDiff}];
  }).slice(0,40);
 }
 function growthLines(x){
  return (Array.isArray(x.growth)?x.growth:[]).slice(0,40).filter(r=>r&&typeof r.subject==='string'&&typeof r.from==='string'&&typeof r.to==='string').map(r=>r.subject+' · '+r.from+' → '+r.to+' · '+[Number.isFinite(r.gradeDiff)?'Yazılı '+(r.gradeDiff>0?'+':'')+r.gradeDiff:null,Number.isFinite(r.netDiff)?'Net '+(r.netDiff>0?'+':'')+r.netDiff:null].filter(Boolean).join(' · '));
 }
 function deliver(a,role){
  const db=a.s.studio[a.trackOf(a.s)],tasks=a.ordered(a.weekly(a.s)),meet=a.s.meetings[0]?.nextDate;
  return {type:'kr-plan-v1',role,code:a.s.code,week:a.weekStart,track:a.trackOf(a.s),next:meet||'',
    growth:growth(a),progress:a.done(a.s),duration:a.planned(a.s),results:a.scores.normalize(a.s.assessments).map(({subject,grade,net,total,goal})=>({subject,grade,net,total,goal})),
    tasks:role==='ogrenci'?tasks.map(({id,topic,time,date,minutes,done,studyGuide})=>({id,topic,time,date,minutes,done,...(Array.isArray(studyGuide)?{studyGuide}:{} )})):[],
    focus:role==='ogrenci'?db.habits[a.weekStart]?.goal||'':'',id:a.uid()};
 }
 function familyPath(hash){
  if(!hash.startsWith('#notlar.'))return '';
  const code=hash.slice(8);
  if(/^[A-Za-z0-9_-]{22}$/.test(code))return 'v.html#'+code;
  if(/^sinif\.[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}\.[a-zA-Z0-9_-]{87}$/i.test(code))return 'veli-giris.html#'+code;
  return '';
 }
 function familyEntry(area){
  const block=document.createElement('section');block.className='block';
  function refreshEntry(){
   const path=familyPath(location.hash);
   block.innerHTML='<h3>8. sınıf · Deneme ve yazılı sonuçları</h3>';
   if(!path){
    block.append('Üyeliksiz veli girişi için öğretmeninizin gönderdiği ortak sınıf bağlantısını açın. Öğrenci olarak aşağıdan planınızı açıp sonuç dosyanızı hazırlayabilirsiniz.');return;
   }
   const link=document.createElement('a');link.href=path;link.className='kcw-primary';link.textContent='Velimle deneme ve yazılı gir';
   block.append(link,document.createElement('br'),'Veli onayıyla üyelik gerekmeden gönderilir. Yalnızca kendi öğretmeninizin bağlantısını kullanın. Görevler için aşağıdan öğrenci hesabınızı açın.');
  }
  refreshEntry();area.prepend(block);window.addEventListener('hashchange',refreshEntry);
 }
 function subjectsFor(track,rows){
  const subjects={LGS:['Türkçe','Matematik','Fen Bilimleri','İnkılap Tarihi','Din Kültürü','İngilizce'],TYT:['Türkçe','Matematik','Sosyal Bilimler','Fen Bilimleri'],AYT_SAY:['AYT Matematik','Fizik','Kimya','Biyoloji'],AYT_EA:['AYT Matematik','Edebiyat','Tarih 1','Coğrafya 1'],AYT_SOZ:['Edebiyat','Tarih 1','Coğrafya 1','Tarih 2','Coğrafya 2','Felsefe','Din Kültürü'],KPSS:['Türkçe','Matematik','Tarih','Coğrafya','Vatandaşlık','Güncel Bilgiler'],ARA:['Türkçe','Matematik','Fen Bilimleri','Sosyal Bilgiler','İngilizce']};
  const base=track.startsWith('YKS_')?[...subjects.TYT,...(subjects[track.replace('YKS','AYT')]||[])]:subjects[track]||[];
  return [...new Set([...base,...rows.map(r=>r.subject)])];
 }
 function validateResults(list,track,existing){
  if(!Array.isArray(list)||list.length>60)throw Error();
  const allowed=subjectsFor(track,existing),seen=new Set();
  return list.map(({subject,total,net,grade})=>{
   if(!allowed.includes(subject)||seen.has(subject))throw Error();
   seen.add(subject);
   if(grade!=null&&(!Number.isFinite(grade)||grade<0||grade>100))throw Error();
   if(net!=null||total!=null){
    const cap=track==='LGS'?[20,20,20,10,10,10][allowed.indexOf(subject)]:null;
    if(!Number.isInteger(total)||total<1||total>(cap||180)||!Number.isFinite(net)||net>total||net<Math.round(-total*100/(track==='LGS'?3:4))/100)throw Error();
   }else if(grade==null)throw Error();
   return {subject,total,net,grade};
  });
 }
 function resultFields(view,x,row){
  const panel=document.createElement('details');panel.className='block';
  panel.innerHTML='<summary>Deneme neti ve yazılı notu ekle</summary><p>Her ders için net ve soru sayısını birlikte, yazılı notunu ayrı girebilirsin. Boş alanlar mevcut notları değiştirmez. Sonuçlar dosya olarak indirilir. Dosyayı yalnızca koçuna özelden ilet. Görevlerin çevrim içi iletimi notları içermez.</p>';
  const entries=subjectsFor(x.track,x.results).map(subject=>{
   const field=document.createElement('fieldset'),legend=document.createElement('legend');legend.textContent=subject;field.append(legend);
   const inputs=['Soru sayısı','Net','Yazılı / 100'].map((title,i)=>{
    const label=document.createElement('label'),input=document.createElement('input');label.textContent=title;input.type='number';input.step=i?'any':'1';
    if(i!==1)input.min=i?'0':'1';input.max=i===2?'100':'180';
    label.append(input);field.append(label);return input;
   });
   panel.append(field);return {subject,inputs};
  });
  const save=document.createElement('button');save.type='button';save.textContent='Sonuç ve ilerleme dosyamı indir';
  const note=document.createElement('p');note.setAttribute('role','status');panel.append(save,note);
  save.onclick=()=>{
   const list=[];
   for(const {subject,inputs} of entries){
    if(inputs.some(i=>!i.reportValidity()))return;
    const [total,net,grade]=inputs.map(i=>i.value===''?null:i.valueAsNumber);
    if(total==null&&net==null&&grade==null)continue;
    try{list.push(...validateResults([{subject,total,net,grade}],x.track,x.results))}catch{note.textContent=subject+' için neti, soru sayısını ve yazılıyı kontrol et.';return}
   }
   if(!list.length){note.textContent='En az bir ders sonucu gir.';return}
   const completed=x.tasks.filter((t,i)=>view.querySelectorAll('.checktask input')[i].checked).map(t=>t.id);
   download({type:'kr-progress-v1',code:x.code,week:x.week,track:x.track,completed,submittedScores:list},'deneme-yazili-ilerleme');
   note.textContent='Dosyayı koçuna özelden ilet. Otomatik gönderim yapılmadı.';
  };
  $('return').after(panel);
 }
 function renderPortal(x,row){
  if(x?.type!=='kr-plan-v1'||x.role!==role||!Array.isArray(x.tasks)||!Array.isArray(x.results))throw Error();
  const view=$('view');
  view.innerHTML=`<h2>${esc(x.code)} · ${esc(x.track)}</h2><p>${esc(x.week)} haftası · Sonraki görüşme ${esc(x.next||'belirlenmedi')}</p><h3 id="stat"></h3><meter id="progress" max="100"></meter><p>${esc(x.focus)}</p>
  ${x.results.map(r=>`<p>${esc(r.subject)} · Yazılı ${esc(r.grade??'—')}/100 · Net ${esc(r.net??'—')} / ${esc(r.total??'—')} · Hedef ${esc(r.goal??'—')}</p>`).join('')}`;
  const lines=growthLines(x);
  view.insertAdjacentHTML('beforeend','<h3>Gelişim ve değerlendirme</h3>'+(lines.length?lines.map(r=>'<p>'+esc(r)+'</p>').join(''):'<p>Farklı tarihlerde karşılaştırılabilir iki ölçüm henüz yok.</p>')+'<p>Net değişimi yalnızca aynı soru sayısındaki ölçümler için gösterilir. Bu, resmî başarı veya yüzdelik dilim değildir.</p>');
  if(role==='ogrenci'){
   const todayCard=document.createElement('section');todayCard.id='krTodayStudy';todayCard.className='block';view.prepend(todayCard);
   for(const t of x.tasks){
    const lab=document.createElement('label');lab.className='checktask';
    const input=document.createElement('input');input.type='checkbox';input.checked=!!t.done||!!row?.completed?.includes(t.id);input.onchange=refresh;
    lab.append(input,document.createTextNode([t.date,t.time,t.topic,t.minutes+' dk'].filter(Boolean).join(' · ')));view.append(lab);
    if(Array.isArray(t.studyGuide)){
      const guide=document.createElement('ol');
      for(const line of t.studyGuide.slice(0,3)){const li=document.createElement('li');li.textContent=line;guide.append(li)}
      view.append(guide);
    }
   }
   view.insertAdjacentHTML('beforeend','<p>Tamamlanan görevler koça iletilir. Koç kaydındaki işaretler geri alınmaz.</p><button id="return" class="kcw-primary">İlerlemeyi '+(row?'ilet':'indir')+'</button>');
   resultFields(view,x,row);
   $('return').onclick=async()=>{
    const completed=x.tasks.filter((t,i)=>view.querySelectorAll('.checktask input')[i].checked).map(t=>t.id);
    if(row){
     try{const {error}=await client.from(table).update({completed}).eq('id',row.id).select().single();if(error)throw error;$('connection').textContent='İlerleme paylaşıldı.';}catch(e){fail(e);}
    }else download({type:'kr-progress-v1',code:x.code,week:x.week,track:x.track,completed},'haftalik-ilerleme');
   };
  }else view.insertAdjacentHTML('beforeend','<p>Hafta sonunda öğrenciyle birlikte bir ilerleme örneği ve gelecek hafta için bir destek adımı seçin.</p>');
  function refresh(){
   if(role==='ogrenci'){
    const now=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul'}).format(new Date());
    const inputs=view.querySelectorAll('.checktask input');
    const due=x.tasks.filter((t,i)=>t.date===now&&!inputs[i].checked);
    $('krTodayStudy').textContent=due.length?'Bugün kalan '+due.length+' görev · '+due.reduce((n,t)=>n+Number(t.minutes),0)+' dk. İlk adımın '+due[0].topic:
     x.tasks.some(t=>t.date===now)?'Bugünün görevlerini tamamladın. İlerlemeni koçuna iletmeyi unutma.':'Bu planda bugün için görev yok. Aşağıdaki tarihleri kontrol et.';
   }
   let n=role==='veli'?x.progress:Array.from(view.querySelectorAll('.checktask input')).reduce((n,el,i)=>n+(el.checked?Number(x.tasks[i].minutes):0),0);
   $('stat').textContent=n+' / '+x.duration+' dk tamamlandı';$('progress').value=x.duration?n/x.duration*100:0;
  }refresh();
 }
 async function importFile(file){
  if(!file||file.size>800000)throw Error();
  return JSON.parse(await file.text());
 }
 function start(){
  document.querySelector('.roles a[href="?panel='+role+'"]').setAttribute('aria-current','page');
  if(role==='koc'){
   const invite=document.createElement('details'),title=document.createElement('summary');
   title.textContent='Öğrenciye bağlantı gönder';title.style.cssText='cursor:pointer;font-weight:700;padding:12px 0';
   invite.append(title);studentLink(invite);document.querySelector('.roles').after(invite);return false;
  }
  const area=$('portal');area.hidden=false;
  area.innerHTML=`<h2>${role==='ogrenci'?'Öğrenci':'Veli'} paneli</h2><section class="block"><p>Üye girişi yaptıktan sonra hesabınızı kontrol edin. İlk paylaşım için hesap kodunuzu yalnızca koçunuza iletin. Alternatif olarak koçunuzun ilettiği haftalık JSON dosyasını açabilirsiniz.</p><label>Akademik dosya<input id="open" type="file" accept=".json"></label><button id="connect">Üye hesabımdan kontrol et</button><div id="connection" role="status"></div><section id="view"></section></section>`;
  if(role==='ogrenci')familyEntry(area);
  $('open').onchange=async e=>{try{renderPortal(await importFile(e.target.files[0]));}catch{$('view').textContent='Bu panel için geçerli bir paylaşım dosyası seçin.';}};
  $('connect').onclick=async()=>{
   try{const id=await auth();$('connection').textContent='Koçunuza ileteceğiniz hesap kodu '+id;
    const items=await fetchItems('recipient',id);
    const received=items.filter(r=>r.role===role);
    if(role==='ogrenci'){
     const copy=document.createElement('button');copy.type='button';copy.textContent='Hesap kodumu kopyala';
     copy.onclick=async()=>{try{await navigator.clipboard.writeText(id);copy.textContent='Kod kopyalandı · Yalnızca koçunla paylaş'}catch{copy.textContent='Yukarıdaki kodu seçip kopyala'}};
     $('connection').append(copy);
    }
    if(!received.length)$('connection').append(' · Bu panelde henüz paylaşım yok.');
    for(const row of received){
     const b=document.createElement('button');b.textContent=row.payload.code+' · '+row.payload.week;b.onclick=()=>renderPortal(row.payload,row);$('connection').append(b);
    }
   }catch(e){fail(e);}
  };return true;
 }
 function studentLink(parent){
  const link='https://www.kapsarota.com/profesyonel-egitim-koclugu.html?panel=ogrenci';
  const message='Sevgili öğrencilerim, haftalık çalışma planınıza aşağıdaki bağlantıdan ulaşabilirsiniz. İlk girişte Üye girişi yaptıktan sonra öğrenci paneline dönün ve “Üye hesabımdan kontrol et” düğmesine basın. Hesap kodunuzu sadece bana özel mesajla gönderin. Şifrenizi paylaşmayın. Planınızı paylaştıktan sonra aynı düğmeyle haftanızı açıp görevlerinizi işaretleyin ve “İlerlemeyi ilet” düğmesine basın.\n'+link;
  const block=document.createElement('section');block.className='block';
  block.innerHTML='<h3>Öğrenci giriş bağlantısı</h3><p>Ortak bağlantıyı sınıf grubuna gönderebilirsiniz. Kişisel görevler için öğrenciyle ayrıca hesap eşleştirin. 8. sınıf veli formunu da eklemek için aşağıdaki adımı kullanın.</p><a href="#veli-kayitlari">Veli kayıtları → Grup bağlantısı oluştur → Ortak bağlantıyı kopyala</a>';
  const field=document.createElement('textarea');field.readOnly=true;field.rows=2;field.style.width='100%';field.setAttribute('aria-label','Öğrenci bağlantısı veya hazır mesaj');field.value=link;
  const status=document.createElement('p');status.setAttribute('role','status');block.append(field);
  for(const [title,value] of [['Öğrenci bağlantısını kopyala',link],['WhatsApp mesajını kopyala',message]]){
   const b=document.createElement('button');b.type='button';b.textContent=title;
   b.onclick=async()=>{field.value=value;field.rows=value===link?2:7;try{await navigator.clipboard.writeText(value);status.textContent='Kopyalandı. Mesaj gönderilmedi.'}catch{field.focus();field.select();status.textContent='Seçili metni kopyalayabilirsiniz.'}};
   block.append(b);
  }
  block.append(status);parent.append(block);
 }
 function controls(a,p){
  if(a.demo){p.insertAdjacentHTML('beforeend','<p>Örnek dosya paylaşılamaz. Paylaşım için bir öğrenci kodu oluşturun.</p>');return;}
  const panel=document.createElement('section');panel.className='block';p.append(panel);
  panel.innerHTML=`<h3>Öğrenci ve veli panelleri</h3><p>Öğrenci görevleri işaretleyip ilerleme dosyasını geri verebilir. Veli yalnızca akademik özeti alır. Alıcı kendi cihazında bu sayfadaki ilgili paneli açmalıdır.</p>
  <label>Alıcı<select id="recipient"><option value="ogrenci">Öğrenci</option><option value="veli">Veli</option></select></label><pre id="summary"></pre><button id="package">Kontrol ettim · JSON indir</button>
  <label>Öğrencinin deneme, yazılı ve ilerleme dosyasını al<input type="file" accept=".json" id="receive"></label>
  <details><summary>Hesaplar arası paylaşım</summary><p>Üye girişi yapın. Alıcı kendi cihazında öğrenci veya veli panelinden “Üye hesabımdan kontrol et” düğmesine basarak hesap kodunu alabilir. Kodu ve alıcıyı paylaşmadan önce doğrulayın. Paylaşımlar anlık kopyadır. Yerel kayıt silinmeden önce paylaşımı kaldırın.</p><input placeholder="Alıcının hesap kodu" id="account"><button id="send">Kopyayı paylaş</button><button id="sync">Paylaşımları ve ilerlemeyi kontrol et</button></details><div id="connection" role="status"></div>`;
  let x;
  function preview(){
   x=deliver(a,$('recipient').value);$('summary').textContent=[
    x.code+' · '+x.track+' · '+x.week+' haftası',
    'Tamamlanan süre '+x.progress+' / '+x.duration+' dk',
    'Sonraki görüşme '+(x.next||'belirlenmedi'),x.focus,
    ...x.results.map(r=>r.subject+' · Yazılı '+(r.grade??'—')+' · Net '+(r.net??'—')+' / '+(r.total??'—')+' · Hedef '+(r.goal??'—')),
    'Gelişim (ölçümler arası):',...(growthLines(x).length?growthLines(x):['Karşılaştırılabilir iki ölçüm yok.']),
    ...x.tasks.map(t=>[t.done?'✓':'○',t.date,t.time,t.topic,t.minutes+' dk',...(t.studyGuide||[])].join(' '))
   ].filter(Boolean).join('\n');
  }
  preview();$('recipient').onchange=preview;
  $('package').onclick=()=>download(x,x.role+'-hafta');
  function accept(data){
   if(data.type!=='kr-progress-v1'||data.week!==a.weekStart||data.code!==a.s.code||data.track!==a.trackOf(a.s)||!Array.isArray(data.completed))throw Error();
   const done=a.weekly(a.s).filter(t=>!t.done&&data.completed.includes(t.id));
   const proposal=validateResults(data.submittedScores??(data.result?[data.result]:[]),data.track,a.s.assessments||[]);
   let changed=false;
   if(proposal.length){
    const rows=(a.s.assessments||[]).map(r=>({...r}));
    const lines=[];
    for(const item of proposal){
     const {subject,net,total,grade}=item;
     let prior=rows.find(r=>a.scores.key(r.subject)===a.scores.key(subject));
     if(!prior){prior={subject,grade:null,net:null,total:null,goal:null};rows.push(prior)}
     if(net!=null&&prior.goal>total){alert(subject+' için kayıtlı net hedefi soru sayısından büyük. Önce hedefi kontrol edin.');return}
     const changes=[];
     if(net!=null){changes.push('Net '+(prior.net??'—')+' → '+net+'/'+total);prior.net=net;prior.total=total}
     if(grade!=null){changes.push('Yazılı '+(prior.grade??'—')+' → '+grade);prior.grade=grade}
     lines.push(subject+' · '+changes.join(' · '));
    }
    if(rows.length>40){alert('En fazla 40 ders kaydedilebilir. Ders listesini kontrol edin.');return}
    if(confirm(a.s.code+' için değişiklikleri kontrol edin. Tam deneme grafiği değişmez.\n'+lines.join('\n')+'\nDers sonuçları kaydedilsin mi?')){
     a.s.assessments=a.scores.normalize(rows);changed=true;
    }
   }
   if(!done.length&&!proposal.length){alert('Yeni tamamlanan eşleşmiş görev yok.');return;}
   if(done.length&&confirm(done.length+' görev tamamlandı olarak işaretlensin mi?')){done.forEach(t=>t.done=true);changed=true;}
   if(changed)a.update('İlerleme işlendi.');
  }
  $('receive').onchange=async e=>{try{accept(await importFile(e.target.files[0]));}catch{alert('Kod, hafta, sınav veya dosya biçimi uyuşmuyor.');}};
  $('send').onclick=async()=>{
   const recipient=$('account').value.trim();if(!/^[0-9a-f-]{36}$/i.test(recipient)||!confirm(x.code+' için '+x.role+' dosyası '+recipient+' hesabına gönderilsin mi?'))return;
   try{
    const payload=x,owner=await auth();const {error}=await client.from(table).insert({owner,recipient,role:payload.role,payload});
    if(error)throw error;$('connection').textContent='Paylaşıldı.';
   }catch(e){fail(e);}
  };
  $('sync').onclick=async()=>{
   try{const id=await auth();const items=await fetchItems('owner',id);$('connection').textContent='Paylaşım sayısı '+items.length;
    for(const r of items){
     const b=document.createElement('button');b.textContent=r.payload.code+' · '+r.payload.week+' · '+r.role+' · Kaldır';
     b.onclick=async()=>{if(confirm('Bu paylaşım kaldırılsın mı?')){const {error}=await client.from(table).delete().eq('id',r.id);if(error)fail(error);else b.remove();}};$('connection').append(b);
     if(r.role==='ogrenci'&&r.payload.code===a.s.code&&r.payload.week===a.weekStart&&r.payload.track===a.trackOf(a.s)){
      const get=document.createElement('button');get.textContent='İlerlemeyi al';get.onclick=()=>accept({code:r.payload.code,track:r.payload.track,week:r.payload.week,type:'kr-progress-v1',completed:r.completed});$('connection').append(get);
     }
    }
   }catch(e){fail(e);}
  };
 }
 return {start,controls};
})();


