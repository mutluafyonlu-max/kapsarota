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
 function practice(host,row,edit){
  const x=row.payload,box=document.createElement('section');
  box.className='block';box.style.cssText='overflow-wrap:anywhere;border-left:4px solid #79224b;padding:14px';
  box.innerHTML='<h3>Günlük soru takibi · '+(row.role==='veli'?'Veli':'Öğrenci')+'</h3><p>'+esc(x.code)+' · '+esc(x.track)+' · '+esc(x.week)+' haftası</p>';
  if(edit)host.prepend(box);else host.append(box);
  const info=document.createElement('p'),list=document.createElement('div');
  info.setAttribute('role','status');box.append(info,list);
  let records=[],form;
  function show(){
   list.replaceChildren();
   const sum=records.reduce((n,r)=>n+r.correct+r.wrong,0),bad=records.reduce((n,r)=>n+r.wrong,0),blank=records.reduce((n,r)=>n+r.skipped,0);
   const total=document.createElement('strong');total.textContent=records.length?sum+' çözülen · '+(sum-bad)+' doğru · '+bad+' yanlış · '+blank+' boş':'Bu hafta henüz giriş yok.';list.append(total);
   const priority=records.filter(r=>r.correct+r.wrong+r.skipped>=5&&r.wrong+r.skipped>0)
    .sort((a,b)=>(b.wrong+b.skipped)/(b.correct+b.wrong+b.skipped)-(a.wrong+a.skipped)/(a.correct+a.wrong+a.skipped))[0];
   if(priority){
    const plan=document.createElement('p');
    plan.textContent='Birlikte gözden geçirin · '+priority.subject+' / '+priority.topic+' · '+priority.day+' · '+priority.wrong+' yanlış, '+priority.skipped+' boş. '+(priority.skipped>priority.wrong?'Boş bıraktığın bir soruyu süre tutmadan yeniden deneyebilirsin.':'Yanlış yaptığın bir sorunun çözümünde ilk farklı adımı işaretleyebilirsin.')+' Sonra iki benzer soru deneyebilirsin.';
    list.append(plan);
   }
   const days=new Map();
   for(const r of records)days.set(r.day,(days.get(r.day)||0)+r.correct+r.wrong);
   if(days.size){const daily=document.createElement('p');daily.textContent=Array.from(days,([day,count])=>day+' · '+count+' soru').join(' / ');list.append(daily)}
   for(const r of records){
    const line=document.createElement('p');line.textContent=[r.day,r.subject,r.topic,r.correct+' D / '+r.wrong+' Y / '+r.skipped+' B',r.note].filter(Boolean).join(' · ');
    if(form){const e=document.createElement('button');e.type='button';e.textContent='Düzelt';e.onclick=()=>{for(const k of ['day','subject','topic','correct','wrong','skipped','note'])form.elements[k].value=r[k];form.elements.correct.focus()};line.append(' ',e)}
    list.append(line);
   }
  }
  async function loadRows(){
   info.textContent='Kayıtlar alınıyor…';
   try{
    const {data,error}=await client.from('kr_practice_v1').select('*').eq('plan_id',row.id).order('day',{ascending:false});
    if(error||!Array.isArray(data))throw Error();records=data;show();info.textContent='Son kontrol · '+new Date().toLocaleTimeString('tr-TR',{timeZone:'Europe/Istanbul'})+' (Türkiye)';if(form)form.querySelector('button').disabled=false;
   }catch{info.textContent=edit?'Kayıtlar alınamadı. Lütfen haftayı yeniden açın.':'Yenileme başarısız. Görünen kayıtlar eski olabilir.'}
  }
  if(edit){
   const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul'}).format(new Date());
   const end=new Date(Date.parse(x.week+'T00:00:00Z')+6*86400000).toISOString().slice(0,10),max=today<end?today:end;
   if(max>=x.week){
    form=document.createElement('form');
    form.style.cssText='display:grid;gap:10px;grid-template-columns:minmax(0,1fr)';
    form.innerHTML='<label>Tarih<input type="date" required name="day" min="'+esc(x.week)+'" max="'+max+'" value="'+max+'"></label><label>Ders<select name="subject" required>'+subjectsFor(x.track,x.results).map(v=>'<option>'+esc(v)+'</option>').join('')+'</select></label><label>Konu veya test<input name="topic" required maxlength="120" placeholder="Örn. Üslü ifadeler · Test 2"></label><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">'+['Doğru','Yanlış','Boş'].map((l,i)=>'<label>'+l+'<input style="width:100%;min-width:0;box-sizing:border-box" type="number" inputmode="numeric" required min="0" max="500" value="0" name="'+['correct','wrong','skipped'][i]+'"></label>').join('')+'</div><label>Çözüm yolu veya zorlandığın adım (isteğe bağlı)<textarea name="note" maxlength="500" rows="3" placeholder="Kişisel bilgi yazmayın."></textarea></label><small>Koçunuz bu kaydı görebilir. Aynı gün, ders ve test için toplam sayıları girin.</small><button class="kcw-primary" disabled>Koçuma gönder</button>';
    box.insertBefore(form,info);
    form.onsubmit=async e=>{
     e.preventDefault();const v=Object.fromEntries(new FormData(form));v.topic=v.topic.trim();v.note=v.note.trim();
     for(const k of ['correct','wrong','skipped'])v[k]=Number(v[k]);
     const n=v.correct+v.wrong+v.skipped;
     if(!v.topic||n<1||n>500){info.textContent='Konu yazın ve toplam 1–500 soru girin.';return}
     const match=r=>r.day===v.day&&r.subject===v.subject&&r.topic===v.topic;
     const old=records.find(match);
     if(old&&!confirm('Bu testin önceki sayıları ve notu güncellensin mi?'))return;
     const submit=form.querySelector('button');submit.disabled=true;
     try{
      const db=client.from('kr_practice_v1');
      const req=old?db.update({correct:v.correct,wrong:v.wrong,skipped:v.skipped,note:v.note}).match({plan_id:row.id,day:v.day,subject:v.subject,topic:v.topic}):db.insert({...v,plan_id:row.id});
      const {data,error}=await req.select().single();if(error||!data)throw error;
      records=[data,...records.filter(r=>!match(r))];form.reset();show();info.textContent=(old?'Güncellendi':'Kaydedildi')+' · '+data.day+' · '+data.subject+' · '+data.topic+' · '+n+' soru. Koçunuzun erişimine açıldı.';
     }catch{info.textContent='Kayıt doğrulanamadı. Haftayı yeniden açıp kontrol edin.'}finally{submit.disabled=false}
    };
   }else box.append('Hafta başladığında giriş açılır.');
  }
  if(!edit){
   const reload=document.createElement('button');reload.type='button';reload.textContent='Soru kayıtlarını yenile';
   reload.onclick=async()=>{reload.disabled=true;try{await loadRows()}finally{reload.disabled=false}};
   box.insertBefore(reload,info);
  }
  loadRows();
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
   document.getElementById('calisma-anketi')?.remove();studyForm(view,x,null);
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
  }refresh();if(row)practice(view,row,true);
 }
 async function importFile(file){
  if(!file||file.size>800000)throw Error();
  return JSON.parse(await file.text());
 }
 function holiday(panel){
  const base='https://www.kapsarota.com/profesyonel-egitim-koclugu.html?panel=';
  const area=document.createElement('section');area.className='rt';
  area.innerHTML=`<div class="rline"><div><small>KOÇLUK PRO &nbsp; / &nbsp; ARA TATİL</small><h3>Günlük soru takibi</h3></div>
  <div class="rtools"><button type="button" class="kcw-primary">Tüm kayıtları getir</button><button type="button" data-demo>Örnek görünüm</button></div></div>
  <p role="status">Paylaşılan planları ve günlük soru sayılarını buradan takip edebilirsiniz.</p>
  <div class="rtools"><a href="${base}ogrenci" target="_blank" rel="noopener">Öğrenci ekranını aç ↗</a><a href="${base}veli" target="_blank" rel="noopener">Veli ekranını aç ↗</a></div>
  <details class="sharebox"><summary>Bağlantıları ve hazır mesajları kopyala</summary></details>
  <div class="rfilters" hidden><label>Öğrenci kodu<input type="search" placeholder="Kod ara" maxlength="40"></label><label>Hafta<select></select></label><label>Bildiren<select><option value="">Öğrenci ve veli</option><option value="ogrenci">Öğrenci</option><option value="veli">Veli</option></select></label><label>Kayıt durumu<select><option value="">Tümü</option><option value="yes">Giriş var</option><option value="no">Giriş yok</option></select></label></div>
  <div data-report hidden><div class="rstats"></div><div data-chart></div><div class="rline"><h4>Haftalık planlar</h4><button type="button" data-csv>CSV indir</button></div><div data-results style="overflow-wrap:anywhere"></div></div>`;
  panel.append(area);
  const el=k=>area.querySelector(k),btn=el('button'),status=el('[role=status]'),filters=el('.rfilters'),search=el('input'),[week,who,state]=area.querySelectorAll('select'),out=el('[data-results]'),report=el('[data-report]'),demo=el('[data-demo]');
  let plans=[],sample=false,visible=[];
  const fmt=d=>String(d).split('-').reverse().join('.');
  const label=p=>p.role==='veli'?'Veli':'Öğrenci';
  function draw(){
   const subset=plans.filter(p=>(!week.value||week.value===p.payload.week)&&(!who.value||p.role===who.value)&&String(p.payload.code).toUpperCase().includes(search.value.trim().toUpperCase()));
   const codes=new Set(subset.map(p=>p.payload.code)),active=new Set(subset.filter(p=>p.rows.length).map(p=>p.payload.code));
   const totals={ogrenci:0,veli:0},days=Array.from({length:7},()=>[0,0]);
   for(const p of subset)for(const r of p.rows){
    const n=r.correct+r.wrong;totals[p.role]+=n;
    const day=(new Date(r.day+'T12:00:00Z').getUTCDay()+6)%7;if(days[day])days[day][Number(p.role==='veli')]+=n;
   }
   el('.rstats').innerHTML=[['Kayıt girilen öğrenci',active.size+' / '+codes.size],['Kayıt beklenen öğrenci',codes.size-active.size],['Öğrenci bildirimi (soru)',totals.ogrenci],['Veli bildirimi (soru)',totals.veli]].map(([k,v])=>'<div><small>'+k+'</small><b>'+v+'</b></div>').join('');
   const peak=Math.max(1,...days.flat());
   el('[data-chart]').innerHTML='<strong>Günlere göre çözülen sorular</strong><br><small><b style="color:#167866">● Öğrenci</b> &nbsp; <b style="color:#88375a">● Veli</b> · Boşlar hariç · '+(week.value?fmt(week.value)+' haftası':'Tüm haftaların toplamı')+'</small><div class="rbars">'+days.map(([n,m],i)=>'<div><span style="color:#167866">'+n+'</span> / <span style="color:#88375a">'+m+'</span><div style="display:flex;align-items:end;gap:3px"><i style="flex:1;height:'+Math.max(2,n*82/peak)+'px"></i><i style="flex:1;background:#88375a;height:'+Math.max(2,m*82/peak)+'px"></i></div>'+['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'][i]+'</div>').join('')+'</div><small>Durum filtresi yalnızca aşağıdaki plan listesini değiştirir.</small>';
   visible=subset.filter(p=>!state.value||Boolean(p.rows.length)===(state.value==='yes'));
   out.replaceChildren();if(!visible.length)out.textContent='Bu seçimle eşleşen plan yok.';
   el('[data-csv]').disabled=!visible.length;
   for(const plan of visible){
    const {code,track,week:date}=plan.payload,rows=plan.rows;
    const n=rows.reduce((sum,r)=>sum+r.correct+r.wrong,0);
    const d=document.createElement('details'),summary=document.createElement('summary');
    summary.textContent=[code,track,fmt(date),label(plan),rows.length?n+' soru':'Giriş yok'].join(' · ');
    d.append(summary);
    for(const r of rows){
     const line=document.createElement('p');
     line.textContent=[fmt(r.day),r.subject,r.topic,r.correct+' doğru / '+r.wrong+' yanlış / '+r.skipped+' boş',r.note].filter(Boolean).join(' · ');d.append(line);
    }
    if(plan.role==='ogrenci'&&Array.isArray(plan.payload.tasks)){
     const tasks=plan.payload.tasks,done=tasks.filter(t=>t.done||plan.completed?.includes(t.id));
     const line=document.createElement('p');line.textContent=done.length+' / '+tasks.length+' görev tamamlandı.';d.append(line);
    }
    out.append(d);
   }
  }
  function show(){
   week.replaceChildren(new Option('Tüm haftalar',''));
   for(const date of [...new Set(plans.map(p=>p.payload.week))].sort().reverse())week.add(new Option(fmt(date),date));
   search.value=who.value=state.value='';report.hidden=filters.hidden=!plans.length;
   status.textContent=sample?'ÖRNEK VERİ · Bu kayıtlar kurgusaldır ve kaydedilmez.':plans.length?'Kayıtlar yenilendi. Öğrenci ve veli bildirimleri ayrı gösterilir.':'Henüz paylaşım yok. Öğrenci seçip Rapor ve karne bölümünden hesap eşleştirin.';
   demo.textContent=sample?'Örneği kapat':'Örnek görünüm';if(plans.length)draw();
  }
  demo.onclick=()=>{
   if(sample){sample=false;plans=[];visible=[];show();status.textContent='Hesabınızdaki planlar için Tüm kayıtları getir düğmesini kullanın.';return}
   sample=true;
   plans=['A','B','C','D','E'].map((code,i)=>({role:i===3?'veli':'ogrenci',payload:{week:'2026-12-28',track:'LGS',code:'Örnek '+code},rows:i===4?[]:[0,1,2,3,4].map(j=>({day:['2026-12-28','2026-12-29','2026-12-30','2026-12-31','2027-01-01'][j],subject:j%2?'Matematik':'Türkçe',topic:j%2?'Üslü ifadeler':'Paragraf',correct:10+(j*7+i*3)%17,wrong:2+i,skipped:j%2}))}));show();
  };
  el('[data-csv]').onclick=()=>{
   const lines=[['Kod','Hafta','Kaynak','Tarih','Ders','Konu','Doğru','Yanlış','Boş','Çözülen']];
   for(const p of visible)for(const r of p.rows.length?p.rows:[null])lines.push([p.payload.code,p.payload.week,label(p),...(r?[r.day,r.subject,r.topic,r.correct,r.wrong,r.skipped,r.correct+r.wrong]:['Giriş yok','','','','','',''])]);
   const cell=v=>'"'+String(v).replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"';
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+lines.map(l=>l.map(cell).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download=(sample?'Ornek-':'')+'Ara-Tatil.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  };
  async function refresh(){
   if(btn.disabled)return;
   demo.disabled=btn.disabled=true;sample=false;demo.textContent='Örnek görünüm';visible=[];report.hidden=filters.hidden=true;out.replaceChildren();plans=[];status.textContent='Haftalık planlar ve soru kayıtları alınıyor…';
   try{
    const owner=await auth(),map=new Map();
    for(let start=0;;start+=100){
     const {data,error}=await client.from(table).select('id,role,payload,completed').eq('owner',owner).eq('payload->>type','kr-plan-v1').order('created_at',{ascending:false}).order('id').range(start,start+99);
     if(error)throw error;
     for(const r of data)map.set(r.id,{...r,rows:[]});
     if(data.length<100)break;
    }
    const ids=[...map.keys()];
    for(let i=0;i<ids.length;i+=40){
     for(let offset=0;;offset+=200){
      const {data,error}=await client.from('kr_practice_v1').select('*').in('plan_id',ids.slice(i,i+40)).order('day',{ascending:false}).order('plan_id').order('subject').order('topic').range(offset,offset+199);
      if(error)throw error;
      for(const r of data)map.get(r.plan_id)?.rows.push(r);
      if(data.length<200)break;
     }
    }
    if((await auth())!==owner)throw Error('login');
    plans=[...map.values()].sort((a,b)=>Number(!!b.rows.length)-Number(!!a.rows.length));
    show();
    const count=role=>plans.filter(p=>p.role===role).reduce((n,p)=>n+p.rows.length,0);
    window.krFollowCounts?.write(owner,'practice',count('ogrenci'),count('veli'));
   }catch(e){status.textContent=e.message==='login'?'Üye girişi yaptıktan sonra tekrar deneyin.':'Kayıtlar alınamadı. Bağlantınızı kontrol edip tekrar deneyin.'}
   finally{demo.disabled=btn.disabled=false}
  }
  search.oninput=week.onchange=who.onchange=state.onchange=draw;
  btn.onclick=()=>{
   const v=$('v-connect');
   if(v){const parent=$('veli-kayitlari');if(parent)parent.open=true;if(!v.dataset.login&&!v.disabled)v.click()}
   refresh();
  };
  document.addEventListener('click',e=>{
   if((e.target.id==='v-connect'&&!e.target.dataset.login)||e.target.id==='sync'){
    panel.open=true;refresh();
   }
  });
  function follow(){if(location.hash==='#ara-tatil-takip'){panel.open=true;panel.scrollIntoView({block:'start'})}}
  window.addEventListener('hashchange',follow);follow();
 }
 function start(){
  document.querySelector('.roles a[href="?panel='+role+'"]').setAttribute('aria-current','page');
  if(role==='koc'){
   const invite=$('ara-tatil-takip')||document.createElement('details'),title=document.createElement('summary');invite.hidden=false;
   title.textContent='Ara Tatil Öğrenci ve Veli Takibi';
   invite.id='ara-tatil-takip';invite.className='kcw';
   invite.append(title);document.querySelector('.roles').after(invite);holiday(invite);studentLink(invite);invite.querySelector('.sharebox').append(invite.lastElementChild);return false;
  }
  const area=$('portal');area.hidden=false;
  area.innerHTML=`<h2>${role==='ogrenci'?'Öğrenci':'Veli'} paneli</h2><section class="block"><p>Üye girişi yaptıktan sonra hesabınızı kontrol edin. İlk paylaşım için hesap kodunuzu yalnızca koçunuza iletin. Alternatif olarak koçunuzun ilettiği haftalık JSON dosyasını açabilirsiniz.</p><label>Akademik dosya<input id="open" type="file" accept=".json"></label><button id="connect">Üye hesabımdan kontrol et</button><div id="connection" role="status"></div><section id="view"></section></section>`;
  if(role==='ogrenci'){familyEntry(area);const survey=studyForm(area,null,null);area.prepend(survey);}
  const entry=$('connect').parentElement;area.querySelector('h2').after(entry);
  entry.insertAdjacentHTML('afterbegin','<h3>Günlük soru girişi</h3><a href="panel.html" target="_blank" rel="noopener">1. Üye girişi yap</a><p>2. Bu ekrana dönüp hesabını kontrol et. Paylaşılan haftayı seç.</p>');
  $('open').onchange=async e=>{try{renderPortal(await importFile(e.target.files[0]));}catch{$('view').textContent='Bu panel için geçerli bir paylaşım dosyası seçin.';}};
  $('connect').onclick=async()=>{
   try{$('view').replaceChildren();const id=await auth();$('connection').textContent='Koçunuza ileteceğiniz hesap kodu '+id;
    const items=await fetchItems('recipient',id);
    const received=items.filter(r=>r.role===role);
    {
     const copy=document.createElement('button');copy.type='button';copy.textContent='Hesap kodumu kopyala';
     copy.onclick=async()=>{try{await navigator.clipboard.writeText(id);copy.textContent='Kod kopyalandı · Yalnızca koçunla paylaş'}catch{copy.textContent='Yukarıdaki kodu seçip kopyala'}};
     $('connection').append(copy);
    }
    if(!received.length)$('connection').append(' · Bu panelde henüz paylaşım yok.');
    for(const row of received){
     const b=document.createElement('button');b.textContent=row.payload.code+' · '+row.payload.week;b.onclick=()=>{renderPortal(row.payload,row);$('view').scrollIntoView({block:'start'})};$('connection').append(b);
    }
   }catch(e){fail(e);}
  };return true;
 }
 function studentLink(parent){
  const link='https://www.kapsarota.com/profesyonel-egitim-koclugu.html?panel=ogrenci';
  const message='Sevgili öğrencilerim, haftalık çalışma planınıza aşağıdaki bağlantıdan ulaşabilirsiniz. İlk girişte Üye girişi yaptıktan sonra öğrenci paneline dönün ve “Üye hesabımdan kontrol et” düğmesine basın. Hesap kodunuzu sadece bana özel mesajla gönderin. Şifrenizi paylaşmayın. Planınızı paylaştıktan sonra aynı düğmeyle haftanızı açıp görevlerinizi işaretleyin ve “İlerlemeyi ilet” düğmesine basın.\n'+link;
  const block=document.createElement('section');block.className='block';
  block.innerHTML='<h3>Öğrenci ve veli bağlantılarını kopyala</h3><p>Ortak bağlantıyı sınıf grubuna gönderebilirsiniz. Kişisel görevler için öğrenciyle ayrıca hesap eşleştirin. 8. sınıf veli formunu da eklemek için aşağıdaki adımı kullanın.</p><a href="#veli-kayitlari">Veli kayıtları → Grup bağlantısı oluştur → Ortak bağlantıyı kopyala</a>';
  const field=document.createElement('textarea');field.readOnly=true;field.rows=2;field.style.width='100%';field.setAttribute('aria-label','Öğrenci bağlantısı veya hazır mesaj');field.value=link;
  const status=document.createElement('p');status.setAttribute('role','status');block.append(field);
  const parentLink=link.replace('panel=ogrenci','panel=veli');
  for(const [title,value] of [['Öğrenci bağlantısını kopyala',link],['Veli bağlantısını kopyala',parentLink],['Veli mesajını kopyala','Değerli velimiz, günlük soru takibi için giriş yapıp “Üye hesabımdan kontrol et” seçeneğini açabilirsiniz. Hesap kodunuzu yalnızca bana özelden iletin. Paylaşım sonrası haftayı seçerek soru sayılarını girebilirsiniz. Öğrencinin girdiği çalışmayı tekrar göndermeniz gerekmez. '+parentLink],['WhatsApp mesajını kopyala',message]]){
   const b=document.createElement('button');b.type='button';b.textContent=title;
   b.onclick=async()=>{field.value=value;field.rows=value===link?2:7;try{await navigator.clipboard.writeText(value);status.textContent='Kopyalandı. Mesaj gönderilmedi.'}catch{field.focus();field.select();status.textContent='Seçili metni kopyalayabilirsiniz.'}};
   block.append(b);
  }
  block.append(status);parent.append(block);
 }
 const studyQuestions=[
  ['Derse başlama','Ödevlerimden hangisine önce başlayacağımı seçmekte zorlandım.','Okul ödevleriyle LGS çalışmalarını sıraya koymakta zorlandım.','Bir küçük görev seç. Başlamadan önce neyi bitireceğini söyle.','Haftanın üç gününde ilk görevi kendin seçip işaretle.','Hangi derse başlamak daha kolay geliyor?'],
  ['Konuyu anlama','Örneği sınıfta anladım ama evde benzerini çözerken takıldım.','Konuyu tekrar ettiğim hâlde farklı biçimde sorulduğunda takıldım.','Bir örneği incele. Çözümü kapatıp ilk adımı kendi cümlenle açıkla.','Üç benzer soruda hangi adımı yardımsız yapabildiğini kaydet.','En son hangi adımda yardım istedin?'],
  ['Yönergeyi okuma','Sorunun benden ne istediğini anlamadan cevap verdim.','Soru kökündeki bir koşulu kaçırdığım için yanlış yaptım.','Cevaplamadan önce isteneni tek cümleyle söyle.','Beş soruda isteneni yazıp cevabınla karşılaştır.','Bir soruyu birlikte okursak hangi kelimeye dikkat edersin?'],
  ['Dikkati sürdürme','Çalışırken başka şeylere yönelip ödevimi yarım bıraktım.','Bildirimler veya çevremdeki şeyler yüzünden çalışmam sık sık bölündü.','Masanda sadece bir dersin malzemesini bırak. Bir kısa çalışmadan sonra mola ver.','Üç gün boyunca kaç kısa çalışmayı bitirdiğini işaretle.','Daha rahat çalıştığın bir yer veya saat var mı?'],
  ['Zamanı kullanma','Bir soruda çok oyalanınca diğerlerine zamanım kalmadı.','Denemede zor sorularda uzun kaldığım için çözebileceğim soruları boş bıraktım.','Takıldığın soruya bir işaret koy. Diğerlerini bitirdiğinde geri dön.','İki kısa uygulamada dönüp tamamladığın soru sayısını karşılaştır.','Hangi soruyu geçip sonra dönmek isterdin?'],
  ['Yanlıştan öğrenme','Yanlış cevabın nedenini bulmadan yeni soruya geçtim.','Denemeden sonra netime baktım ama yanlış ve boşlarımı yeniden çözmedim.','Bir yanlış seç. İlk takıldığın yeri bul ve çözümü kapatıp tekrar dene.','İki gün sonra benzer iki soruyu yardımsız dene.','Bir yanlışı birlikte incelesek hangisini seçersin?'],
  ['Yardım ve uyum','Yeni derslere veya farklı öğretmenlerin ödev düzenine alışırken yardım istemekte zorlandım.','Deneme sonucum düştüğünde öğretmenimle hangi konuda destek istediğimi konuşmakta zorlandım.','Bir soru hazırla. “Buraya kadar yaptım, sonraki adımı gösterebilir misiniz?” diye sor.','Hafta içinde bir öğretmeninle konuş ve öğrendiğin bir adımı dene.','Kimden nasıl bir destek almak isterdin?'],
  ['Çalışma yükü','Birden fazla dersin ödevi olunca dinlenmeye zaman ayıramadım.','Soru hedefimi yetiştirmeye çalışırken dinlenmeye zaman ayıramadım.','Bugün için yapılabilir bir görev seç. Dinlenme zamanını da planına yaz.','Üç günün sonunda hem çalışmaya hem molaya zaman ayırabildiğin günleri say.','Programdan bir şeyi azaltabilsen neyi seçerdin?']
 ];
 const answerText=['Hiç','Bazen','Sık sık'];
 const studyTag='kr-study-check-1';
 function studySummary(data){
  const values=data.answers;
  if(![5,8].includes(data.grade)||!Array.isArray(values)||values.length!==studyQuestions.length||!values.every(v=>[null,0,1,2].includes(v)))throw Error();
  const answered=values.filter(v=>v!==null).length;
  const areas=values.map((v,i)=>({v,i})).filter(o=>o.v>0).sort((a,b)=>b.v-a.v);
  if(!answered||data.pick!==null&&!areas.some(o=>o.i===data.pick))throw Error();
  if(data.pick!==null)areas.sort((a,b)=>Number(b.i===data.pick)-Number(a.i===data.pick));
  return {answered,areas,first:areas[0]?.i};
 }
 function studyForm(parent,plan,submit){
  const box=document.createElement('details');box.className='block';box.id='calisma-anketi';
  box.innerHTML='<summary style="cursor:pointer;font-weight:750;padding:12px 0">5 ve 8. sınıf · Ders çalışırken neler oluyor?</summary><p>Son iki haftayı düşün. Doğru ya da yanlış cevap yok. İstersen soruyu boş bırak. Bu çalışma notunu etkilemez.</p><label>Sınıfım<select><option value="5">5. sınıf</option><option value="8">8. sınıf</option></select></label>';
  const grade=box.querySelector('select');grade.value=plan?.track==='LGS'?'8':'5';
  const list=document.createElement('div'),out=document.createElement('div');
  out.setAttribute('aria-live','polite');
  const action=(title,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=title;b.onclick=fn;return b};
  const text=(p,t)=>{const n=document.createElement('p');n.textContent=t;p.append(n)};
  function questions(){
   list.replaceChildren();out.replaceChildren();
   const fields=studyQuestions.map((q,i)=>{
    const label=document.createElement('label'),answer=document.createElement('select');
    label.style.cssText='display:grid;gap:6px;margin:14px 0;white-space:normal';
    label.textContent=(i+1)+'. '+q[grade.value==='5'?1:2];answer.add(new Option('Yanıtlamadan geç',''));
    answerText.forEach((v,j)=>answer.add(new Option(v,j)));
    answer.onchange=()=>out.replaceChildren();label.append(answer);list.append(label);return answer;
   });
   list.append(action('Önerilerimi gör',()=>{
    out.replaceChildren();
    const data={grade:+grade.value,answers:fields.map(n=>n.value===''?null:+n.value),pick:null};
    if(data.answers.every(x=>x===null)){text(out,'Öneri için en az bir soruyu yanıtla. İstersen burada durabilirsin.');return}
    const result=studySummary(data),focus=document.createElement('div');
    text(out,result.answered+' soruyu yanıtladın. Boş bıraktıkların değerlendirilmedi.');
    function advice(){
     focus.replaceChildren();
     const {first}=studySummary(data);
     if(first==null)text(focus,'Yanıtlarında bir güçlük belirtmedin. İşine yarayan bir yöntemi seçip bu hafta da dene.');
     else{
      const q=studyQuestions[first];
      text(focus,'Bugün · '+q[3]);text(focus,'Bu hafta · '+q[4]);text(focus,'Öğretmenimle konuşabilirim · '+q[5]);
     }
    }
    if(result.areas.length){
     const label=document.createElement('label'),pick=document.createElement('select');
     label.textContent='Önce hangisini çalışmak istersin?';
     pick.add(new Option('İlk öneriyi kullan',''));
     result.areas.forEach(({i})=>pick.add(new Option(studyQuestions[i][0],i)));
     pick.onchange=()=>{data.pick=pick.value===''?null:+pick.value;advice()};label.append(pick);out.append(label);
    }
    out.append(focus);advice();
    if(plan){
     text(out,'Yanıtlar otomatik gönderilmez. İstersen yalnızca koçuna özelden iletmek için kodunu, sınıfını, hafta bilgisini ve tüm yanıtlarını içeren dosyayı indir.');
     out.append(action('Yanıt dosyamı indir',()=>download({type:studyTag,code:plan.code,track:plan.track,week:plan.week,...data},'calisma-anketi')));
    }else if(submit)out.append(action('Öğrenciyle gözden geçirdim · Kaydet',()=>submit(data)));
    else text(out,'Burası kişisel deneme alanı. Yanıtların kaydedilmez. Koçuna iletmek için önce öğrenci panelinden haftalık planını aç, ardından planın içindeki anketi doldur.');
   }),action('Yanıtları temizle',questions));
  }
  grade.onchange=questions;box.append(list,out);questions();parent.append(box);
  if(location.hash==='#calisma-anketi')box.open=true;
  return box;
 }
 function studyReport(a,p){
  const s=a.s,track=a.trackOf(s),box=document.createElement('section');box.className='kcw-card';
  const tag=(name,value)=>{const e=document.createElement(name);e.textContent=value;return e};
  const btn=(label,fn)=>{const b=tag('button',label);b.type='button';b.onclick=fn;return b};
  const entries=(s.studyChecks||[]).filter(e=>e.track===track).sort((a,b)=>b.week.localeCompare(a.week));
  box.append(tag('h3','Rehber öğretmen · Çalışma alışkanlıkları'),tag('p','Öğrenci beyanı görüşmeye başlangıç sağlar. Başarı düşüşünün nedenini tek başına belirlemez. Yanıtlar veli özetine veya paylaşılan plana aktarılmaz.'));
  const status=tag('p','');status.setAttribute('role','status');
  function accept(data){
   const {answered}=studySummary(data);
   const entry={track,week:a.weekStart,grade:data.grade,answers:data.answers.slice(),pick:data.pick};
   const previous=entries.find(e=>e.week===entry.week);
   if(previous&&JSON.stringify(previous.answers)===JSON.stringify(entry.answers)&&previous.grade===entry.grade&&previous.pick===entry.pick){status.textContent='Aynı yanıtlar zaten kayıtlı.';return}
   if(!confirm(s.code+' · '+entry.grade+'. sınıf · '+a.dateFmt(entry.week)+' haftası · '+answered+' yanıt. '+(previous?'Bu haftaki yanıtlar değiştirilsin mi?':'Bu cihazdaki koçluk dosyasına kaydedilsin mi?')))return;
   const old=s.studyChecks;
   s.studyChecks=[entry,...(old||[]).filter(e=>e!==previous)];
   if(!a.save()){s.studyChecks=old;return}
   a.render();const again=document.getElementById("kr-study-report");if(again)again.open=true;a.say('Görüşme özeti Rapor ve karne bölümünde kaydedildi.');
  }
  const upload=tag('label','Öğrencinin anket dosyasını aç'),input=document.createElement('input');input.type='file';input.accept='.json';
  input.onchange=async()=>{
   if(!input.files[0])return;
   try{
    const data=await importFile(input.files[0]);
    if(!box.isConnected||data.type!==studyTag||data.code!==s.code||data.track!==track||data.week!==a.weekStart)throw Error();
    accept(data);
   }catch{status.textContent='Dosya uygun değil. Öğrenci kodu, sınav grubu, hafta ve dosya türünü kontrol edin.'}
   input.value='';
  };
  upload.append(input);box.append(upload,status);studyForm(box,null,accept);
  if(entries.length){
   const choice=tag('label','Görüşme haftası'),weeks=document.createElement('select'),view=document.createElement('div');
   entries.forEach((e,i)=>weeks.add(new Option(a.dateFmt(e.week)+' · '+e.grade+'. sınıf',i)));
   choice.append(weeks);box.append(choice,view);
   function show(){
    const e=entries[+weeks.value],{answered,areas,first}=studySummary(e);
    const prior=entries.find(x=>x.grade===e.grade&&x.week<e.week);
    const lines=['Çalışma alışkanlıkları · '+s.code+' · '+e.grade+'. sınıf · '+a.dateFmt(e.week),answered+' / 8 yanıt · Öğrencinin son iki haftaya ilişkin beyanı'];
    if(first!=null){
     const q=studyQuestions[first];
     lines.push((e.pick===null?'Önerilen odak':'Öğrencinin seçimi')+' · '+q[0], 'Görüşme sorusu · '+q[5],'İlk adım · '+q[3],'Bir haftalık izleme · '+q[4]);
    }else lines.push('Yanıtlanan maddelerde güçlük bildirilmedi. İşe yarayan bir alışkanlığı sorun.');
    lines.push('Bir sonraki görüşmede öğrencinin örneğini ve görev kayıtlarını birlikte değerlendirin.');
    for(const [i,q] of studyQuestions.entries()){
     const v=e.answers[i],old=prior?.answers[i];
     lines.push(q[0]+' · '+(v==null?'Yanıtsız':answerText[v])+(v!=null&&old!=null&&v!==old?' (önceki '+a.dateFmt(prior.week)+' · '+answerText[old]+')':''));
    }
    view.replaceChildren(tag('p',lines[0]));
    const content=tag('div',lines.slice(1).join('\n'));content.style.whiteSpace='pre-line';view.append(content);
    view.append(btn('Görüşme raporunu yazdır / PDF',()=>{
     const sheet=tag('div',lines.join('\n\n'));sheet.className='kcw-print';sheet.style.whiteSpace='pre-line';document.body.append(sheet);document.body.classList.add('kcw-printing');
     try{window.print()}finally{sheet.remove();document.body.classList.remove('kcw-printing')}
    }));
   }
   weeks.value=String(Math.max(0,entries.findIndex(e=>e.week===a.weekStart)));weeks.onchange=show;show();
  }
  const holder=document.createElement('details'),title=tag('summary','5 ve 8. sınıf · Öğrenci anketi ve görüşme raporu');
  holder.id='kr-study-report';title.style.cssText='cursor:pointer;font-weight:700;padding:12px 0';holder.append(title,box);p.prepend(holder);
 }

 function controls(a,p){
  if(!a.demo)studyReport(a,p);
  if(a.demo){p.insertAdjacentHTML('beforeend','<p>Örnek dosya paylaşılamaz. Paylaşım için bir öğrenci kodu oluşturun.</p>');return;}
  const panel=document.createElement('section');panel.className='block';p.append(panel);
  panel.innerHTML=`<h3>Öğrenci ve veli panelleri</h3><p>Öğrenci görevleri işaretleyip ilerleme dosyasını geri verebilir. Veli akademik özeti alır. Her iki hesap da günlük soru kaydı gönderebilir. Alıcı kendi cihazında bu sayfadaki ilgili paneli açmalıdır.</p>
  <label>Alıcı<select id="recipient"><option value="ogrenci">Öğrenci</option><option value="veli">Veli</option></select></label><pre id="summary"></pre><button id="package">Kontrol ettim · JSON indir</button>
  <label>Öğrencinin deneme, yazılı ve ilerleme dosyasını al<input type="file" accept=".json" id="receive"></label>
  <details open><summary>Hesaplar arası paylaşım ve soru takibi</summary><p>Üye girişi yapın. Alıcı kendi cihazında öğrenci veya veli panelinden “Üye hesabımdan kontrol et” düğmesine basarak hesap kodunu alabilir. Kodu ve alıcıyı paylaşmadan önce doğrulayın. Soru kayıtları seçili öğrenci ve hafta için alınır. Veli ve öğrenci bildirimleri ayrı gösterilir. Paylaşımlar anlık kopyadır. Yerel kayıt silinmeden önce paylaşımı kaldırın.</p><input placeholder="Alıcının hesap kodu" id="account"><button id="send">Kopyayı paylaş</button><button id="sync">Soru kayıtlarını ve ilerlemeyi gör</button></details><div id="connection" role="status"></div>`;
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
     if(r.payload.code===a.s.code&&r.payload.week===a.weekStart&&r.payload.track===a.trackOf(a.s))practice($('connection'),r,false);
     const b=document.createElement('button');b.textContent=r.payload.code+' · '+r.payload.week+' · '+r.role+' · Kaldır';
     b.onclick=async()=>{if(confirm('Paylaşım ve bağlı günlük soru kayıtları silinecek. Devam edilsin mi?')){const {error}=await client.from(table).delete().eq('id',r.id);if(error)fail(error);else $('sync').click();}};$('connection').append(b);
     if(r.role==='ogrenci'&&r.payload.code===a.s.code&&r.payload.week===a.weekStart&&r.payload.track===a.trackOf(a.s)){
      const get=document.createElement('button');get.textContent='İlerlemeyi al';get.onclick=()=>accept({code:r.payload.code,track:r.payload.track,week:r.payload.week,type:'kr-progress-v1',completed:r.completed});$('connection').append(get);
     }
    }
   }catch(e){fail(e);}
  };
 }
 function studyFocus(s,track,week){
  const entry=s.studyChecks?.find(e=>e.track===track&&e.week===week);
  if(!entry)return null;
  try{
   const {first}=studySummary(entry);
   if(first==null)return null;
   const [name,,,action,goal,question]=studyQuestions[first];
   return {name,action,goal,question};
  }catch{return null}
 }
 return {start,controls,studyFocus};
})();


