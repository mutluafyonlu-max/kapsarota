/* Academic coaching workspace. Explicit local academic-only import; separate coaching storage. */
(() => {
  'use strict';
  const host = document.getElementById('kcw');
  if (!host) return;
  if (window.KRShare.start()) {host.hidden=true;return;}
  const scores = window.KR_CALISMA_UYARILARI;
  const KEY = 'kr_academic_coaching_v1';
  const categories = ['Konu eksiği', 'İşlem hatası', 'Soru okuma', 'Süre yönetimi'];
  const labels = ['Bu hafta', 'Analiz', 'Görüşme', 'Rapor ve karne', 'Program', 'Denemeler', 'Rehberlik', 'Konu ve sömestr'];
  const dateFmt = d => d ? d.split('-').reverse().join('.') : 'Belirlenmedi';
  const uid = () => crypto.randomUUID?.() || Math.random().toString(36).slice(2);
  const today = () => {
    const x = new Date();
    return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`;
  };
  const shifted = (d,n) => {
    const x=new Date(d+'T12:00:00'); x.setDate(x.getDate()+n);
    return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`;
  };
  const monday = d => shifted(d, -((new Date(d+'T12:00:00').getDay()+6)%7));
  let weekStart=monday(today());
  const newStudent = code => ({id:uid(), code, tasks:[], findings:[], meetings:[]});
  let records=[], current=null, demo=null, tab=0, edit='', reportText='';
  try { const saved=JSON.parse(localStorage.getItem(KEY) || '[]'); if(Array.isArray(saved)) records=saved; } catch(_) {}
  host.innerHTML = `
    <div class="welcome"><div><small id="today"></small><h2 class="headline">Koçluk panosu</h2></div>
    <div class="kcw-actions"><button class="kcw-primary" type="button" id="kcw-add">Öğrenci ekle</button><button type="button" id="kcw-demo">Örnek öğrenciyle dene</button></div></div>
    <p class="privacy">Bu cihazda çalışıyorsunuz. Gerçek isim yerine öğrenci kodu kullanın. Özel görüşme bilgilerini paylaşmayın.</p>
    <form id="kcw-student-form" hidden><label>Öğrenci kodu (örn. OGR-8A-01)<input name="code" required maxlength="32" autocomplete="off"></label>
      <div class="kcw-actions"><button type="submit" class="kcw-primary">Kodu kaydet</button><button type="button" id="kcw-cancel-student">Vazgeç</button></div>
    </form>
    <p id="kcw-status" role="status"></p>
    <section id="kcw-priorities" aria-label="Bugünkü takip" class="kcw-card no-print" hidden></section><div id="dash"></div><div id="kcw-empty"><div class="intro"><div><small>YAZILIYA GÖRE PLANLAMA</small><h2>Hangi derse kaç dakika?</h2><p>Notları girin, çalışma saatlerini seçin. Ders sürelerini ve molaları birlikte düzenleyin.</p><button id="tryplan" class="kcw-primary">Örnek haftayı incele →</button></div><section><strong>Örnek · 18 × 10 dk</strong><p>Matematik · 40 <b>110 dk</b></p><meter min="0" max="180" value="110"></meter><p>Türkçe · 80 <b>70 dk</b></p><meter min="0" max="180" value="70"></meter></section></div></div>
    <div class="kcw-grid" id="kcw-grid" hidden>
      <aside class="kcw-side" id="profile">
        <label>Öğrenci dosyası <select id="kcw-roster"></select></label><details><summary>Sınıf / şube düzenle</summary>
        <label>Sınıf / şube<input id="kcw-group" maxlength="16" placeholder="8/A" autocomplete="off"></label>
        <button type="button" id="kcw-setgroup">Şubeyi kaydet</button>
        <small>Bu cihazdaki koçluk dosyası için geçerli. Sınav grubunu ayrıca seçin.</small></details>
        <button type="button" id="kcw-pick">Risk haritası / rehberlik / dosyadan öğrenci seç</button>
        <label>Sınav grubu<select id="kcw-track"><option value="LGS">LGS</option><option value="YKS_SAY">YKS Sayısal</option><option value="YKS_EA">YKS Eşit Ağırlık</option><option value="YKS_SOZ">YKS Sözel</option><option value="ARA">Ara sınıf</option><option value="KPSS">KPSS</option></select></label>
        <button type="button" id="kcw-plan">Program oluştur</button>
        <small>Ölçümler ve programlar sınav grubuna göre ayrılır.</small>
        <span id="kcw-demo-label" class="kcw-demo" hidden>Örnek öğrenci · kaydedilmez</span>
        <div id="nextbox">Sonraki görüşme <b id="kcw-next"></b></div><details><summary>Dosya işlemleri</summary><label>Kodla hızlı geçiş<input id="stName" maxlength="32"></label><small>Yeni kod yeni bir dosya açar.</small><button type="button" id="kcw-delete">Yerel dosyayı sil</button></details>
      </aside>
      <div>
        <nav aria-label="Öğrenci dosyası bölümleri">${[0,7,4,1,5,2,6,3].map(i=>`<button type="button" data-kcw-tab="${i}" aria-pressed="false">${labels[i]}</button>`).join('')}</nav>
        <div class="kcw-pane" id="kcw-pane"></div>
      </div>

    </div>`;
  document.querySelector('.headline').replaceWith(document.getElementById('headline'));
  const $ = id => document.getElementById('kcw-'+id);
  const active = () => current==='demo' ? demo : records.find(s=>s.id===current);
  const str = (v,max=200) => String(v||'').trim().slice(0,max);
  function say(msg) { $('status').textContent = msg; }
  function capture(s){
    const rows=scores.normalize(s.assessments);
    const track=s.track||'LGS';
    const history=(s.scoreHistory||[]).filter(h=>h.track!==track||rows.some(r=>scores.key(r.subject)===scores.key(h.subject)));
    for(const r of rows){
      const prev=history.find(h=>h.track===track&&scores.key(r.subject)===scores.key(h.subject));
      if(!prev||['net','grade','goal','total'].some(k=>prev[k]!==r[k]))history.unshift({...r,track,date:today()});
    }
    s.scoreHistory=history.slice(0,160);
  }
  function save() {
    if (current==='demo') return true;
    try {
      if(active())capture(active());
      localStorage.setItem(KEY, JSON.stringify(records));
      if(localStorage.getItem(KEY)!==JSON.stringify(records))throw Error();
      window.krWritePending=false;
      queueMicrotask(drawPriorities);
      if(active())window.krPlanSync?.(active().code,active().track||'LGS',false);
      return true;
    }
    catch (_) { window.krWritePending=true; $('status').after(button('Yeniden kaydet',function(){if(save()){say('Yerel kayıt doğrulandı');this.remove()}})); say('Tarayıcı depolamasına yazılamadı. Bu değişiklik sayfa kapanınca kaybolabilir.'); return false; }
  }
  function html(tag,text,cls) {
    const n=document.createElement(tag);
    n.textContent=text;
    if(cls) n.className=cls;
    return n;
  }
  function button(text, fn, cls) {
    const b=html('button',text,cls);
    b.type='button'; b.addEventListener('click',fn);
    return b;
  }
  function select(id) {current=id; tab=0; weekStart=monday(today()); edit=''; reportText='';
    const s=active();
    if(s&&current!=='demo'){
      s.track=s.track||'LGS';
      if(!s.assessments?.length)s.assessments=window.krPreviousRows?.(s.code,s.track)||[];
      window.krPlanSync?.(s.code,s.track,true);
    }
    render();
    if(s&&current!=='demo')window.dispatchEvent(new CustomEvent('kr-coach-selected',{detail:{code:s.code,className:s.className}}));
  }
  const trackOf=s=>s.track||'LGS';
  const same=(t,s)=>(t.track||s.firstTrack||'LGS')===trackOf(s);
  const sessionPulse=new WeakMap();
  function dailyPriorities(list,now,late){
    const pending=new Map(late.map(x=>[x.r,x.n])),rows=[];
    const valid=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d&&d<=now;
    for(const r of list){
      const actions=[],track=trackOf(r),next=r.meetings?.[0]?.nextDate;
      const add=(reason,tip,label,index,target='')=>actions.push({reason,tip,label,index,target});
      if(valid(next))add(next===now?'Bugün görüşme':'Görüşme · '+dateFmt(next),'Son hedefi birlikte değerlendirin ve yeni bir tarih seçin.','Görüşmeyi aç',2,'meeting');
      const contact=familyLog(r).filter(x=>!x.closed&&valid(x.next)).sort((a,b)=>a.next.localeCompare(b.next))[0];
      if(contact)add('Veli takibi · '+dateFmt(contact.next),'Son iletişim kaydını kontrol edip dönüşü kaydedin.','Veli takibini aç',2,'family-contact');
      if(pending.has(r))add(pending.get(r)+' görev işaretlenmemiş · 14 gün','Önce öğrenciyle doğrulayın. Gerekirse bir telafi zamanı seçin.','Haftayı aç',0,'late');
      const reviews=(r.findings||[]).filter(x=>x&&same(x,r)&&!x.closed&&valid(x.retry)).sort((a,b)=>a.retry.localeCompare(b.retry));
      if(reviews.length)add(reviews.length+' tekrar bekliyor','Önce '+(reviews[0].subject||'ilgili ders')+' için benzer bir soru çözmeyi önerin.','Tekrarı aç',0,'recall');
      const exams=(r.studio?.[track]?.exams||[]).filter(x=>x&&x.mode&&!x.partial&&Number.isFinite(x.net)&&valid(x.date)&&x.date>=shifted(now,-42)).sort((a,b)=>b.date.localeCompare(a.date));
      for(const mode of new Set(exams.map(x=>x.mode))){
        const [last,prev]=exams.filter(x=>x.mode===mode);
        if(prev&&last.date!==prev.date&&last.date>=shifted(now,-7)&&last.net<prev.net)
          add(mode.replace('_',' ')+' · '+prev.net.toLocaleString('tr-TR')+' → '+last.net.toLocaleString('tr-TR')+' net','Son iki tam denemede yanlış yapılan konuları karşılaştırın.','Denemeleri aç',5);
      }
      if(actions.length)rows.push({r,actions,when:[next,contact?.next].filter(valid).sort()[0]||'9999',n:pending.get(r)||0,reviews:reviews.length});
    }
    return rows.sort((a,b)=>a.when.localeCompare(b.when)||b.n-a.n||b.reviews-a.reviews||String(a.r.code).localeCompare(String(b.r.code),'tr',{numeric:true}));
  }
  function drawPriorities(){
    const box=$('priorities');if(!box)return;
    const role=new URLSearchParams(location.search).get('panel');
    box.hidden=true;box.replaceChildren();
    if(current==='demo'||!records.length||(role&&role!=='koc'))return;
    const now=today(),rows=dailyPriorities(records,now,window.krWeeklyQueue?.(records,now)||[]);
    box.hidden=false;
    const head=html('div','','priorityHead');
    head.append(html('strong','Bugünkü takip · '+rows.length+' öğrenci'),button('Yenile',drawPriorities));
    box.append(head);
    if(!rows.length){box.append(html('p','Bugün için takip önerisi yok.'));return}
    box.append(html('small',dateFmt(now)+' · Önce görüşme ve veli takip tarihleri, sonra eksik görevler, tekrarlar ve net düşüşleri.'));
    const line=(item,act)=>{
      const row=html('div','','priorityLine'),info=html('div');
      info.append(html('strong',[item.r.code,item.r.className].filter(Boolean).join(' · ')),html('b',act.reason),html('span',act.tip));
      row.append(info,button(act.label,()=>{
        select(item.r.id);if(act.index)go(act.index);
        let dest=act.target&&$(act.target);
        if(act.target==='late')dest=Array.from($('pane').querySelectorAll('details')).find(d=>d.querySelector('summary')?.textContent.startsWith('Telafi planı'));
        if(dest?.tagName==='DETAILS')dest.open=true;
        dest=dest||$('pane');dest.tabIndex=-1;dest.focus({preventScroll:true});dest.scrollIntoView({block:'start'});
      }));return row;
    };
    const more=html('details');more.append(html('summary','Diğer öğrenciler ('+(rows.length-3)+')'));
    rows.forEach((item,i)=>{
      const parent=i<3?box:more;
      parent.append(line(item,item.actions[0]));
      if(item.actions.length>1){
        const rest=html('details');rest.append(html('summary',item.r.code+' · Diğer nedenler ('+(item.actions.length-1)+')'));
        for(const act of item.actions.slice(1))rest.append(line(item,act));
        parent.append(rest);
      }
    });
    if(rows.length>3)box.append(more);
  }
  function render() {
    drawPriorities();
    window.KRPro.dashboard(api());
    const s=active(); $('grid').hidden=!s; $('empty').hidden=!!s;
    if(!s) return;
    const roster=$('roster');
    roster.replaceChildren();
    const groups=new Map();
    for(const r of records){
      const group=r.className||'Genel';
      if(!groups.has(group)){const g=document.createElement('optgroup');g.label=group;groups.set(group,g);}
      groups.get(group).append(new Option(r.code,r.id));
    }
    roster.append(...[...groups.entries()].sort((a,b)=>a[0].localeCompare(b[0],'tr',{numeric:true})).map(x=>x[1]));
    if (demo) roster.append(new Option('Örnek öğrenci', 'demo'));
    roster.value=current;
    host.querySelector('#krLateList')?.remove();
    if(!demo||current!=='demo'){
      const queue=html('details','','kcw-card');queue.id='krLateList';
      const now=today(),from=shifted(now,-14);
      const late=window.krWeeklyQueue?window.krWeeklyQueue(records,now):records.map(r=>({r,n:(r.tasks||[]).filter(t=>same(t,r)&&!t.done&&t.date>=from&&t.date<now).length})).filter(x=>x.n).sort((a,b)=>b.n-a.n);
      queue.append(html('summary','Son 14 gün · Gecikmiş görevi olan '+late.length+' öğrenci'),html('p','Yalnızca tamamlandı işareti eksik görevler listelenir. Durumu öğrenciyle kontrol edin.'));
      for(const {r,n} of late)queue.append(button(r.code+' · '+n+' görev',()=>{select(r.id);const pane=$('pane'),plan=Array.from(pane.querySelectorAll('details')).find(d=>d.querySelector('summary')?.textContent.startsWith('Telafi planı'));if(plan)plan.open=true;(plan||pane).scrollIntoView({block:'start'})}));
      const anchor=$('pane');anchor.before(queue);
      if(['#krLateStart','#krLateList'].includes(location.hash)&&!host.dataset.queueVisited){
        host.dataset.queueVisited='1';queue.open=true;
        requestAnimationFrame(()=>queue.scrollIntoView({block:'start'}));
      }
    }
    $('group').value=s.className||'Genel';
    $('track').value=s.track||'LGS';$('track').disabled=false;$('plan').disabled=false;document.getElementById('stName').value=s.code;
    $('demo-label').hidden=current!=='demo';
    $('delete').hidden=current==='demo';
    $('next').textContent=dateFmt(s.meetings[0]?.nextDate);
    host.querySelectorAll('[data-kcw-tab]').forEach(b=>b.setAttribute('aria-pressed', String(+b.dataset.kcwTab===tab)));
    const pane=$('pane'); pane.replaceChildren();
    if(tab<4)[week,analysis,meeting,reports][tab](pane,s);
    if(tab===7&&trackOf(s)==='KPSS')pane.append(html('p','Konu takibi için LGS, YKS veya ara sınıf seçin.'));
    else if(tab===7)window.KRStudyCycle.mount(pane,api());
    else window.KRPro.draw(api(),pane,tab);
  }
  function update(msg){ if(save()) say(msg); render(); }
  const date = () => today();
  const ordered = tasks => tasks.slice().sort((a,b)=>(a.date+(a.time||"")).localeCompare(b.date+(b.time||"")));
  const weekly = s => s.tasks.filter(t=>same(t,s)&&t.date>=weekStart&&t.date<=shifted(weekStart,6));
  const planned = s=>weekly(s).reduce((n,x)=>n+x.minutes,0);
  const done = s=>weekly(s).filter(x=>x.done).reduce((n,x)=>n+x.minutes,0);
  const reviewSteps = [
    ['Çözümlü bir örneği incele. Kapatıp kuralı kendi sözlerinle anlat.',
     'Üç benzer soruyu notlarına bakmadan çöz. Takıldığın adımı işaretle.',
     'Beş yeni soru çöz. Dörtten az doğruysa bir örneği öğretmeninle incele.'],
    ['Yanlış çözümde ilk hatalı satırı bul. İşareti veya işlemi düzelt.',
     'Dört işlem sorusu çöz. Sonucu ters işlemle ya da tahminle kontrol et.',
     'Beş soruda her satırı gözden geçir. Aynı hata tekrarlandı mı?'],
    ['İki soruda isteneni kendi cümlenle yaz. Olumsuz ifadeleri işaretle.',
     'Üç soruda verilenleri ve isteneni ayır. Çözmeden önce ne aradığını söyle.',
     'Beş soru çöz. Her cevabın sorulan şeyi karşılayıp karşılamadığını kontrol et.'],
    ['Üç soru çöz. En çok süre alan adımı belirle ve nedenini düşün.',
     'Beş soruda önce kolayları çöz. Takıldığın soruyu işaretleyip geri dön.',
     'Beş yeni soruda süreyi ve doğru sayını karşılaştır. Hangi yöntem işe yaradı?']
  ];
  function reviewPlan(s,focus,kind,start){
    const label=str(focus,87);
    return [0,2,6].map((offset,i)=>({
      track:trackOf(s),date:shifted(start,offset),minutes:[10,15,10][i],
      topic:label+' · '+categories[kind]+' · '+['İlk deneme','Pekiştirme','Kontrol'][i],
      check:reviewSteps[kind][i], done:false
    }));
  }
  function reviewBlock(s,plan){
    for(const job of plan){
      const tasks=s.tasks.filter(t=>same(t,s));
      if(tasks.some(t=>t.topic===job.topic&&t.date===job.date))return 'Bu tarihte aynı görev zaten var. Önce haftalık planı kontrol edin.';
      const w=monday(job.date);
      if(tasks.filter(t=>!t.generated&&monday(t.date)===w).length+plan.filter(t=>monday(t.date)===w).length>14)
        return dateFmt(w)+' haftasında 14 ek görev sınırı aşılır. Başlangıç gününü değiştirin.';
    }
    return '';
  }
  function reviewCard(box,s){
    box.replaceChildren();
    const options=s.findings.filter(f=>same(f,s)&&!f.closed).map(f=>({subject:f.subject,name:f.subject+' · '+f.topic,kind:categories.indexOf(f.kind)}));
    const rows=scores.normalize(s.assessments);
    const seen=new Set();
    for(const row of [...scores.analyze(s.assessments).alerts,...rows]){
      const key=scores.key(row.subject);
      if(!seen.has(key)&&row.subject){
        options.push({name:row.subject,kind:-1});seen.add(key);
      }
    }
    box.append(html('h3','Yanlıştan haftalık plana'),html('p','7 gün · 3 kısa çalışma · 35 dakika. Hata nedenini öğrenciyle birlikte seçin.'));
    if(!options.length){box.append(html('p','Önce bir ders sonucu girin veya aşağıdaki hata defterine bir bulgu ekleyin.'));return;}
    const grid=html('div','','kcw-field-grid');
    function field(title,el){
      const label=html('label',title);label.append(el);grid.append(label);return el;
    }
    const choice=field('Ders veya açık bulgu',html('select'));
    options.forEach((o,i)=>choice.add(new Option(o.name+(o.kind>=0?' · '+categories[o.kind]:''),i)));
    const kind=field('Hata türü',html('select'));
    kind.add(new Option('Birlikte seçin',''));
    categories.forEach((c,i)=>kind.add(new Option(c,i)));
    const start=field('İlk çalışma günü',html('input'));
    start.type='date';start.min=start.value=today();start.max=shifted(today(),365);
    const list=html('div');list.setAttribute('aria-live','polite');
    box.append(grid,list);
    function preview(){
      list.replaceChildren();
      if(!kind.value||!start.value||!start.checkValidity()){list.append(html('p','Hata türü ve önümüzdeki bir yıl içinde bir tarih seçin.'));return;}
      const plan=reviewPlan(s,options[choice.selectedIndex].name,+kind.value,start.value);
      for(const t of plan){
        const load=s.tasks.filter(x=>same(x,s)&&x.date===t.date).reduce((n,x)=>n+Number(x.minutes),0);
        list.append(html('strong',dateFmt(t.date)+' · '+t.minutes+' dk · Gün toplamı '+(load+t.minutes)+' dk'),html('p',t.check));
      }
      const reason=reviewBlock(s,plan);
      if(reason){list.append(html('p',reason));return;}
      list.append(button('3 görevi haftalık plana ekle',()=>{
        if(active()!==s||reviewBlock(s,plan))return preview();
        const source=options[choice.selectedIndex],subject=source.subject||source.name,supportId=uid();
        s.tasks.push(...plan.map((t,i)=>({...t,id:uid(),supportId,supportStep:i,supportStart:plan[0].date,subject,supportKey:scores.key(subject)})));
        if(!save()){s.tasks.splice(-3);return;}
        weekStart=monday(plan[0].date);go(0);
        say('Üç görev eklendi. Son kontrol günü '+dateFmt(plan[2].date)+'.');
      },'kcw-primary'));
    }
    choice.onchange=()=>{const k=options[choice.selectedIndex].kind;kind.value=k<0?'':String(k);preview();};
    kind.onchange=start.onchange=preview;choice.onchange();
  }
  function weekBalance(tasks,start,now){
    const days=Array.from({length:7},(_,i)=>({date:shifted(start,i),total:0,finished:0}));
    const late=[];
    for(const t of tasks){
      const d=days.find(x=>x.date===t.date);
      if(!d)continue;
      const mins=Number(t.minutes)||0;
      d.total+=mins;
      if(t.done)d.finished+=mins;
      else if(t.date<now)late.push(t);
    }
    const light=days.filter(d=>d.date>=now).sort((a,b)=>a.total-b.total)[0];
    return {days,late,light};
  }
  function balanceCard(p,s){
    const tasks=ordered(weekly(s));
    if(!tasks.length)return;
    const {days,late,light}=weekBalance(tasks,weekStart,today());
    const box=html('details','','kcw-card');
    box.append(html('summary','Haftanın çalışma yükü · '+(late.length?late.length+' geciken görev':'Geciken görev yok')));
    box.open=late.length>0;
    box.append(html('p','Tamamlanan görev süresi / planlanan süre (dk)'));
    const peak=Math.max(1,...days.map(d=>d.total));
    days.forEach((d,i)=>{
      const row=html('div','');
      row.style.cssText='display:grid;grid-template-columns:3em 1fr 6em;gap:8px;align-items:center;margin:6px 0';
      const bar=html('div',''),fill=html('div','');
      bar.style.cssText='height:10px;border-radius:6px;background:#dacade;overflow:hidden;width:'+100*d.total/peak+'%';
      fill.style.cssText='height:100%;background:#10776c;width:'+100*d.finished/(d.total||1)+'%';
      bar.append(fill);
      row.append(html('span',['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'][i]),bar,html('span',d.finished+' / '+d.total));
      box.append(row);
    });
    if(light)box.append(html('p','Kalan günler içinde en hafif plan · '+dateFmt(light.date)+' · '+light.total+' dk'));
    for(const t of late){
      box.append(html('strong',dateFmt(t.date)+' · '+t.topic+' · '+t.minutes+' dk'));
      if(t.generated||t.cycleDay||t.supportId||t.roadDay||t.time){
        box.append(html('p','Bağlı veya saatli görev. İlgili programdaki sırayı kontrol edin.'));
        continue;
      }
      if(!light){box.append(html('p','Bu hafta sona erdi. Yeni tarihi görev düzenleyicisinden seçebilirsiniz.'));continue;}
      if(tasks.some(x=>x.date===light.date&&x.topic===t.topic)){
        box.append(html('p','Önerilen günde aynı görev var. Haftalık planı kontrol edin.'));continue;
      }
      box.append(button(dateFmt(light.date)+' için önizle · toplam '+(light.total+Number(t.minutes))+' dk',()=>{
        edit=t.id;render();
        const form=$('task-form');
        form.elements.day.value=light.date;
        form.elements.day.dispatchEvent(new Event('input'));
        form.elements.day.focus();
      }));
    }
    p.append(box);
  }
  const recallIntervals=[1,3,7,14];
  function reviewQueue(s,now){
    return s.findings.filter(f=>same(f,s)&&!f.closed&&f.retry&&f.retry<=now)
      .sort((a,b)=>a.retry.localeCompare(b.retry));
  }
  function reviewChange(f,grade,now){
    const level=Math.min(3,Math.max(0,Number.isInteger(f.reviewLevel)?f.reviewLevel:0));
    const next=grade===2?level+1:grade===1?level:0;
    const closed=next===4;
    return {reviewLevel:next,closed,retry:closed?'':shifted(now,grade===2?recallIntervals[next]:1),
      lastReview:{date:now,grade,prior:{retry:f.retry||'',reviewLevel:level,closed:!!f.closed}}};
  }
  function recallPanel(p,s,rest){
    const now=today(),queue=reviewQueue(s,now);
    const recent=s.findings.filter(f=>same(f,s)&&f.lastReview?.date===now);
    if(!queue.length&&!recent.length)return;
    const panel=html('section','','kcw-card');
    panel.style.cssText='border-left:4px solid #81254e;padding:16px;overflow-wrap:anywhere';
    p.append(panel);
    const heading=html('h3','Hata defterim · '+queue.length+' tekrar bekliyor');
    heading.tabIndex=-1;heading.id='kcw-recall';panel.append(heading);
    function change(f,patch){
      if(active()!==s||!same(f,s)||today()!==now){render();return}
      const before={...f};Object.assign(f,patch);
      if(!save()){for(const k in patch)f[k]=before[k];return}
      render();$('kcw-recall')?.focus();
    }
    if(recent.length){
      const log=html('details','');
      log.append(html('summary','Bugün değerlendirilen konu · '+recent.length));
      for(const f of recent){
        const r=f.lastReview;
        log.append(html('p',f.subject+' · '+f.topic+' — '+['Yeniden deneyeceğim','İpucu aldım','Kendim çözdüm'][r.grade]+(f.closed?' · Tamamlandı':' · '+dateFmt(f.retry))));
        if(r.prior)log.append(button('Son değerlendirmeyi geri al',()=>change(f,{...r.prior,lastReview:null})));
      }
      panel.append(log);
    }
    if(!queue.length){panel.append(html('p','Bugünkü tekrarların tamam. Eline sağlık!'));return}
    const f=queue[0],area=html(rest?'details':'div','');
    if(rest)area.append(html('summary','Bugün planlı görev yok. İstersen bir konuya bakabilirsin.'));
    panel.append(area);
    area.append(html('strong',f.subject+' · '+f.topic),html('p',[f.question,f.kind].filter(Boolean).join(' · ')),
      html('p','Çözüme bakmadan soruyu yeniden deneyebilirsin. Hangi adımla başladın?'));
    const reveal=html('details','');
    reveal.append(html('summary','Denememi kontrol et'),html('p',f.solution||'Çözümünü cevap anahtarıyla karşılaştırabilirsin.'));
    if(f.strategy)reveal.append(html('p','Hatırlatma · '+f.strategy));
    reveal.append(html('p','Nasıl geçti?'));
    const row=html('div','');row.style.cssText='display:flex;flex-wrap:wrap;gap:8px';
    ['Tekrar deneyeceğim','İpucu aldım','Kendim çözdüm'].forEach((title,grade)=>{
      const patch=reviewChange(f,grade,now);
      const b=button(title+' · '+(patch.closed?'Tamamla':dateFmt(patch.retry)),()=>change(f,patch));
      b.style.minHeight='44px';row.append(b);
    });
    reveal.append(row);area.append(reveal);
  }
  function mistakeSlots(s,now){
    const start=monday(now),end=shifted(start,6);
    const tasks=s.tasks.filter(t=>same(t,s)&&t.date>=start&&t.date<=end);
    const capacity=Math.max(0,Math.min(3-tasks.filter(t=>t.reviewId).length,14-tasks.filter(t=>!t.generated).length));
    const days=weekBalance(tasks,start,now).days.filter(d=>d.date>=now);
    const rest=days.filter(d=>!d.total).at(-1);
    const plans=[];
    const all=s.findings.filter(f=>same(f,s)&&f.id&&!f.closed&&f.retry&&f.retry<=end)
      .sort((a,b)=>a.retry.localeCompare(b.retry));
    for(const f of all){
      if(plans.length>=Math.min(3,capacity))break;
      if(s.tasks.some(t=>same(t,s)&&t.reviewId===f.id&&(!t.done||t.reviewDue===f.retry)))continue;
      const d=days.filter(d=>d!==rest&&!d.used&&d.date>=f.retry&&d.total<=65&&!tasks.some(t=>t.reviewId&&t.date===d.date))
        .sort((a,b)=>a.total-b.total||a.date.localeCompare(b.date))[0];
      if(!d)continue;
      d.used=true;
      plans.push({reviewId:f.id,reviewDue:f.retry,date:d.date,minutes:25,track:trackOf(s),done:false,
        topic:str(f.subject+' · '+f.topic+' · Tekrar',120),
        check:({'İşlem hatası':'İlk farklı işlemi bulup iki benzer soruyla kontrol edebilirsin.',
        'Soru okuma':'Soruda isteneni kendi sözlerinle yazıp tekrar çözebilirsin.',
        'Süre yönetimi':'Önce süresiz çözebilir, sonra benzer bir soruda süre tutabilirsin.'})[f.kind]||'Bir örneği inceleyip ardından iki benzer soru çözebilirsin.'});
    }
    return plans;
  }
  function mistakeCard(p,s){
    const now=today();
    if(weekStart!==monday(now)||!s.findings.some(f=>same(f,s)&&!f.closed))return;
    const list=mistakeSlots(s,now),box=html('details','','kcw-card');
    box.append(html('summary','Hata defterinden haftalık tekrar · '+list.length+' öneri'));
    if(!list.length)box.append(html('p','Bu hafta için uygun yeni tekrar yok. Mevcut görevleri ve tekrar tarihlerini kontrol edebilirsin.'));
    else{
      box.append(html('p','Günde en fazla bir ek çalışma. Son boş gün dinlenmeye ayrılır. Hata kaydını tekrar sonrasında ayrıca değerlendirebilirsin.'));
      for(const t of list)box.append(html('strong',dateFmt(t.date)+' · '+t.topic+' · 25 dk'),html('p',t.check));
      box.append(button('Gösterilen tekrarları haftama ekle',()=>{
        if(active()!==s||today()!==now||JSON.stringify(list)!==JSON.stringify(mistakeSlots(s,now))){render();return}
        const old=s.tasks;s.tasks=[...old,...list.map(t=>({...t,id:uid()}))];
        if(!save()){s.tasks=old;return}
        reportText='';render();say(list.length+' tekrar haftana eklendi.');
      },'kcw-primary'));
    }
    p.append(box);
  }
  function dailyFocus(p,s){
    mistakeCard(p,s);
    if(weekStart!==monday(today()))return;
    const tasks=ordered(weekly(s).filter(t=>t.date===today()));
    if(!tasks.length){recallPanel(p,s,true);return}
    const left=tasks.filter(t=>!t.done);
    const card=html('section','','kcw-card');
    card.append(html('h3','Bugün · '+(tasks.length-left.length)+' / '+tasks.length+' görev tamamlandı'));
    if(left.length){
      const t=left[0];
      card.append(html('strong',t.topic+' · '+t.minutes+' dk'),html('p',t.check||'Bitirince öğrendiğin bir şeyi kendi sözlerinle anlat.'));
      card.append(button('Bu görevi tamamladım',()=>{t.done=true;update('Görev tamamlandı.');},'kcw-primary'));
    }else card.append(html('p','Bugünkü planını tamamladın. Yarın da kullanmak istediğin bir yöntem neydi?'));
    const progress=html('progress','');progress.max=tasks.length;progress.value=tasks.length-left.length;
    progress.setAttribute('aria-label','Bugünkü görev ilerlemesi');progress.style.cssText='width:100%;accent-color:#81254e';
    card.querySelector('h3').after(progress);
    p.append(card);recallPanel(p,s,false);
  }
  function coachingPulse(s){
    const track=trackOf(s), db=s.studio?.[track]||{};
    const modes=track.startsWith('YKS_')?['TYT',track.replace('YKS','AYT')]:[track];
    const end=shifted(weekStart,6), num=n=>Number(n.toFixed(2)).toLocaleString('tr-TR');
    const exams=(db.exams||[]).filter(e=>!e.partial&&Number.isFinite(e.net)&&e.date<=today()&&e.date<=end)
      .sort((a,b)=>a.date.localeCompare(b.date));
    const results=modes.map(mode=>{
      const series=exams.filter(e=>e.mode===mode),last=series.at(-1),prev=series.at(-2),third=series.at(-3);
      const label=mode.replace('_',' '), goal=db.goals?.[mode];
      if(!last)return {text:label+' · Henüz tam deneme yok.',fresh:false};
      let text=label+' · '+dateFmt(last.date)+' · '+num(last.net)+' net';
      if(Number.isFinite(goal)){
        const diff=goal-last.net;
        text+=' · Şimdiki hedef '+num(goal)+' · '+(diff>0?num(diff)+' net kaldı':'Hedefe ulaştın');
      }
      let tip='';
      if(prev){
        const change=last.net-prev.net;
        text+=' · Önceki denemeye göre '+(change>0?'+':'')+num(change)+' net';
        if(change<0){
          const drops=(last.parts||[]).map(p=>{
            const before=prev.parts?.find(x=>x.subject===p.subject&&x.total===p.total);
            return {subject:p.subject,loss:before?before.net-p.net:0};
          }).filter(x=>x.loss>0).sort((a,b)=>b.loss-a.loss);
          const focus=drops[0];
          tip=(third&&prev.net<third.net?'İki kez üst üste düşüş. ':'Tek düşüş eğilim göstermez. ')+
            (focus?focus.subject+' dersinde '+num(focus.loss)+' net azalma. ':'')+
            'İki soruyu yeniden çöz. Nerede takıldığını hata defterine yaz.';
        }
      }else text+=' · İlk ölçüm';
      return {text,tip,fresh:last.date>=weekStart};
    });
    const tasks=weekly(s), finished=tasks.filter(t=>t.done),days=new Set(finished.map(t=>t.date)).size;
    const target=s.coachTargets?.[track]||{};
    const aim=Number(target.days)||3;
    const progress=finished.length+' / '+tasks.length+' görev · '+done(s)+' / '+planned(s)+' dk · '+days+' çalışma günü';
    const encouragement=!tasks.length?'İlk adım için kısa bir görev seç.':days>=aim?'Haftalık gün hedefine ulaştın. Sana en çok yardımcı olan yöntemi anlat.':
      days?'Emek verdiğin her gün önemli. Bir sonraki adımını seç.':'En kısa görevle başla. İlk beş dakikada tek bir soruya odaklan.';
    return {results,target,aim,progress,days,encouragement};
  }
  function netHistory(s,start,now){
    const track=trackOf(s),db=s.studio?.[track]||{};
    const modes=track.startsWith('YKS_')?['TYT',track.replace('YKS','AYT')]:[track];
    const weeks=Array.from({length:6},(_,i)=>shifted(start,(i-5)*7));
    return modes.map(mode=>({mode,points:weeks.map(date=>{
      const end=shifted(date,6);
      const sample=(db.exams||[]).filter(e=>e.mode===mode&&!e.partial&&Number.isFinite(e.net)&&e.date>=date&&e.date<=end&&e.date<=now);
      const tasks=s.tasks.filter(t=>same(t,s)&&t.date>=date&&t.date<=end);
      return {date,n:sample.length,mean:sample.length?sample.reduce((sum,e)=>sum+e.net,0)/sample.length:null,all:tasks.length,done:tasks.filter(t=>t.done).length};
    })}));
  }
  function catchUpPlan(s,start,now){
    if(start!==monday(now))return [];
    const jobs=ordered(s.tasks.filter(t=>same(t,s)&&!t.done&&t.date<now&&t.date>=shifted(start,-7)&&!t.generated&&!t.cycleDay&&!t.time&&!t.supportId&&!t.roadDay&&!t.supportKey&&Number(t.minutes)>0));
    const current=s.tasks.filter(t=>same(t,s)&&t.date>=start&&t.date<=shifted(start,6));
    const days=weekBalance(current,start,now).days.filter(d=>d.date>=now);
    const changes=[];
    let count=current.filter(t=>!t.generated).length;
    for(const task of jobs){
      if(changes.length===3)break;
      if(task.date<start&&count>=14)continue;
      const slot=days.filter(d=>!d.used&&d.total+Number(task.minutes)<=90&&!current.some(t=>t.topic===task.topic&&t.date===d.date)).sort((a,b)=>a.total-b.total)[0];
      if(!slot)continue;
      if(task.date<start)count++;
      slot.used=true;
      changes.push({task,from:task.date,to:slot.date,total:slot.total+Number(task.minutes)});
    }
    return changes;
  }
  function weeklyReview(p,s){
    const panel=html('details','','kcw-card');
    panel.append(html('summary','6 haftalık net grafiği ve çalışma düzeni'));
    for(const {mode,points} of netHistory(s,weekStart,today())){
      panel.append(html('h4',mode.replace('_',' ')+' · Tam denemelerin haftalık ortalaması'));
      const max=Math.max(1,...points.map(x=>Math.abs(x.mean||0)));
      for(const x of points){
        const row=html('div'),bar=html('div'),fill=html('div');
        row.style.cssText='display:grid;grid-template-columns:3.5rem 1fr 6rem;align-items:center;gap:6px;margin:9px 0';
        bar.style.cssText='background:#eae2eb;border-radius:6px;height:10px;position:relative';
        const width=Math.abs(x.mean||0)/max*50;
        fill.style.cssText='height:100%;position:absolute;width:'+width+'%;left:'+(x.mean<0?50-width:50)+'%;background:'+(x.mean<0?'#a43542':'#137566');
        bar.append(fill);row.append(html('span',dateFmt(x.date).slice(0,5)),bar,html('span',x.n?x.mean.toLocaleString('tr-TR',{maximumFractionDigits:2})+' net ('+x.n+')':'Kayıt yok'));
        panel.append(row);
      }
    }
    panel.append(html('p','Çubuklar ortadaki sıfırdan başlar. Parantez içindeki sayı tam deneme adedidir. Her sınav kendi ölçeğinde gösterilir.'));
    panel.append(button('Ders bazında deneme gir',()=>go(5)));
    panel.append(html('h4','Haftalık görüşme · Yanıtlar yalnızca sayfa yenilenene kadar bu oturumda kalır'));
    const check= sessionPulse.get(s)||new Map();sessionPulse.set(s,check);
    const key=trackOf(s)+'/'+weekStart;
    const values=check.get(key)||[0,0,0];
    const history=html('p');
    function showPulse(){
      history.textContent=Array.from({length:6},(_,i)=>{
        const d=shifted(weekStart,-7*i),v=check.get(trackOf(s)+'/'+d);
        return v?dateFmt(d)+' · '+['Kaygı','Uyku / mola','Motivasyon'].map((label,j)=>label+' '+(['—','zorlandım','rahat','—'][v[j]])).join(' / '):'';
      }).filter(Boolean).join(' • ');
    }
    const choices=[
      ['Sınav öncesi kaygı çalışmayı zorlaştırdı mı?','Bir sonraki denemeyi kısa bölümlere ayırın. Gerekirse okul rehberlik servisiyle görüşün.'],
      ['Uykudan veya molalardan ödün verdin mi?','Geç saatlerdeki bir görevi gündüze taşıyın ve mola süresini birlikte belirleyin.'],
      ['Çalışmaya başlamakta zorlandın mı?','Öğrencinin seçtiği tek bir soruyla başlayın. Sonra hangi adımın işe yaradığını konuşun.']
    ];
    for(const [question,tip] of choices){
      const label=html('label',question),sel=html('select'),hint=html('p');
      for(const option of ['Seçiniz','Evet','Hayır','Konuşmak istemiyorum'])sel.add(new Option(option,option));
      const j=choices.findIndex(x=>x[0]===question);
      sel.selectedIndex=values[j];hint.textContent=values[j]===1?tip:'';
      sel.onchange=()=>{values[j]=sel.selectedIndex;check.set(key,values);showPulse();hint.textContent=sel.selectedIndex===1?tip:''};
      label.append(sel);panel.append(label,hint);
    }
    showPulse();panel.append(history,button('Bu öğrencinin oturum yanıtlarını temizle',()=>{check.clear();render()}));
    p.append(panel);
    const subjects=s.topicCycles?.[trackOf(s)]?.items;
    if(Array.isArray(subjects)&&subjects.length){
      const targets=subjects.map(item=>{
        const rows=(Array.isArray(item.history)?item.history:[]).filter(x=>x?.date>=shifted(weekStart,-35)&&x.date<=shifted(weekStart,6)&&x.date<=today()&&Number.isFinite(x.ok)&&x.ok>=0&&x.ok<=x.total&&x.total>0);
        const n=rows.reduce((a,b)=>a+Number(b.total),0),ok=rows.reduce((a,b)=>a+b.ok,0);
        return {name:item.name,n,ok,rate:n?ok/n:1};
      }).filter(x=>x.n>=5&&x.rate<0.8).sort((a,b)=>a.rate-b.rate).slice(0,2);
      if(targets.length){
        const plan=html('section','','kcw-card');plan.append(html('h4','Öncelikli tekrar · Son 6 hafta'),html('p','En az 5 soru ve %80 altında doğruluk. Her çalışma için ayrı bir gün seçebilirsin.'));
        for(const x of targets)plan.append(html('strong',x.name+' · '+x.ok+'/'+x.n+' doğru'),html('p','25 dakika · 5 dakika örnek inceleyip 15 dakika benzer sorular çözebilirsin. Son 5 dakikada hatanın nedenini yazabilirsin.'));
        p.append(plan)
      }
      const group=html('details','','kcw-card');
      group.append(html('summary','Konu bazında ilerleme · 6 hafta'),html('p','Kayıtlı ölçümlerden haftalık doğru yanıt oranı hesaplanır. Soru sayısı ve zorluk değişebilir.'));
      for(const item of subjects){
        const rows=(Array.isArray(item.history)?item.history:[]).filter(x=>x?.date&&x.date<=today()&&Number.isFinite(x.ok)&&x.ok>=0&&x.ok<=x.total&&x.total>0);
        const detail=html('details');detail.append(html('summary',item.name));
        let found=false;
        for(let i=-5;i<=0;i++){
          const start=shifted(weekStart,i*7),end=shifted(start,6);
          const subset=rows.filter(x=>x.date>=start&&x.date<=end);
          if(!subset.length)continue;
          const ok=subset.reduce((n,x)=>n+x.ok,0),all=subset.reduce((n,x)=>n+Number(x.total),0);
          const label=dateFmt(start)+' · '+ok+'/'+all+' doğru · %'+Math.round(100*ok/all);
          const bar=html('progress');bar.max=all;bar.value=ok;bar.setAttribute('aria-label',label);
          detail.append(html('p',label),bar);found=true;
        }
        if(!found)detail.append(html('p','Bu dönemde tarihli ölçüm yok.'));
        group.append(detail);
      }
      group.append(button('Konu takibini aç',()=>go(7)));p.append(group);
    }
    const moves=catchUpPlan(s,weekStart,today());
    if(!moves.length)return;
    const box=html('details','','kcw-card');
    box.append(html('summary','Telafi planı · '+moves.length+' görev önerisi'),html('p','Bu hafta ve geçen haftadan en fazla üç görev. Günlük toplam 90 dakikayı aşmaz. Onayladığınızda görevlerin eski tarihleri değişir.'));
    for(const m of moves)box.append(html('p',m.task.topic+' · '+dateFmt(m.from)+' → '+dateFmt(m.to)+' · Gün toplamı '+m.total+' dk'));
    box.append(button('Önerilen tarihleri uygula',()=>{
      if(!confirm('Listelenen görevler yeni günlerine taşınsın mı?'))return;
      const fresh=catchUpPlan(s,weekStart,today());
      if(active()!==s||fresh.length!==moves.length||moves.some((m,i)=>fresh[i].task!==m.task||fresh[i].to!==m.to||fresh[i].from!==m.from)){render();return}
      for(const m of moves)m.task.date=m.to;
      if(!save()){for(const m of moves)m.task.date=m.from;say('Telafi değişiklikleri kaydedilemedi.');return}
      edit='';render();say('Telafi görevleri taşındı.');
    }));
    p.append(box);
  }
  function coachingCard(p,s){
    const track=trackOf(s),{results,target,aim,progress,days,encouragement}=coachingPulse(s);
    const card=html('section','','kcw-card');
    card.append(html('h3',target.school?'Hedefim · '+target.school:'Hedefim ve haftalık gelişimim'),
      html('strong',progress),html('p','Haftalık hedefim '+aim+' gün · '+encouragement));
    const bar=html('progress');bar.max=aim;bar.value=Math.min(days,aim);bar.style.width='100%';
    bar.setAttribute('aria-label','Çalışılan günlerin haftalık hedefe oranı');card.append(bar);
    for(const r of results){
      card.append(html('p',r.text));
      if(r.tip&&r.fresh)card.append(html('strong',r.tip));
    }
    const details=html('details'),form=html('form');
    details.append(html('summary','Hedefimi düzenle'));
    const school=html('input'),count=html('select');
    school.maxLength=90;school.value=target.school||'';
    const label=html('label',track==='LGS'?'Hedef lise':track.startsWith('YKS_')?'Hedef üniversite ve bölüm':'Akademik hedef');
    label.append(school);
    const freq=html('label','Haftada kaç gün çalışmak istiyorum?');
    for(let d=1;d<=7;d++)count.add(new Option(d+' gün',d));
    count.value=String(aim);freq.append(count);
    const submit=html('button','Hedefimi kaydet','kcw-primary');submit.type='submit';
    form.append(label,freq,submit);
    form.onsubmit=e=>{
      e.preventDefault();
      (s.coachTargets??={})[track]={school:str(school.value,90),days:+count.value};
      update('Hedef güncellendi.');
    };
    details.append(form);card.append(details);
    const actions=html('div','','kcw-row');
    actions.append(button('Net hedefi ve denemeler',()=>go(5)),button('Hata defterine git',()=>go(1)),button('Gelişim karnesi ve veli raporu',()=>go(3)));
    card.append(actions);p.append(card);
  }
  function familyWeek(s){
    const {progress,days,results}=coachingPulse(s), fresh=results.filter(r=>r.fresh);
    return ['Sayın Velimiz,',dateFmt(weekStart)+' – '+dateFmt(shifted(weekStart,6)),
      weekly(s).length?'Tamamlanan çalışmalar · '+progress:'Bu haftaya henüz görev girilmedi.',
      ...fresh.map(r=>r.text),...(!fresh.length?['Bu hafta için tam deneme kaydı yok.']:[]),
      '',days?'Çocuğunuza “Bu hafta hangi yöntem işini kolaylaştırdı?” diye sorabilirsiniz.':'Birlikte küçük bir başlangıç seçin. “Bugün hangi konuyla başlamak istersin?” diye sorun.',
      fresh.some(r=>r.tip)?'Denemelerin zorlukları değişebilir. Birlikte iki zor soruyu seçin ve çözüm yolunu anlatması için zaman tanıyın.':'Haftaya çocuğunuzun seçtiği bir çalışma için birlikte uygun bir zaman belirleyin.'
    ].join('\n');
  }
  function week(p,s) {
    if(current!=='demo'){
      const panel=document.createElement('details');
      panel.innerHTML='<summary>Bursluluk ödevleri · 20 soru</summary><p>Seçili öğrenciye özel bağlantı 7 gün geçerlidir. Yalnız öğrenciyle paylaşın. İlk sonuç kabul edilir. Sonuçlar cihazdan bildirilir ve sınav doğrulaması sağlamaz.</p><label>Sınıf <select data-grade></select></label> <label>Kitapçık <select data-form><option>A</option><option>B</option><option>C</option></select></label><p role="status"></p><div></div>';
      p.append(panel);
      const grade=panel.querySelector('[data-grade]'),form=panel.querySelector('[data-form]'),status=panel.querySelector('[role=status]'),list=panel.querySelector('div');
      for(let i=4;i<=11;i++)grade.add(new Option(i+'. sınıf',i));
      grade.value=String(parseInt(s.className)||5);
      if(!grade.value)grade.value='5';
      let busy=false;
      async function loadTasks(action,token){
        if(busy)return;
        busy=true;status.textContent='Bağlanılıyor…';list.replaceChildren();
        try{
          const cfg=window.KAPSA_AUTH;
          const db=window.krIokbsClient??=(await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm')).createClient(cfg.url,cfg.publishableKey);
          const {data}=await db.auth.getUser();
          if(!data?.user?.email_confirmed_at){status.textContent='Önce doğrulanmış hesabınızla giriş yapın.';return}
          const table=()=>db.from('kr_iokbs_tasks');
          if(action==='new'){
            const {error}=await table().insert({student:String(s.id),grade:Number(grade.value),form:form.value});
            if(error)throw error;
          }
          if(action==='delete'){
            const {error}=await table().delete().eq('token',token);
            if(error)throw error;
          }
          const result=await table().select('*').eq('student',String(s.id)).order('created_at',{ascending:false});
          if(result.error)throw result.error;
          status.textContent=result.data.length+' ödev · Yeni sonuçlar için listeyi yenileyin.';
          for(const r of result.data){
            const item=document.createElement('section');list.append(item);
            const expired=Date.now()-Date.parse(r.created_at)>=604800000;
            item.textContent=new Date(r.created_at).toLocaleDateString('tr-TR')+' · '+r.grade+'. sınıf · '+r.form+' · '+(r.submitted?r.correct+' doğru · '+r.wrong+' yanlış · '+(20-r.correct-r.wrong)+' boş · '+(r.correct-r.wrong/3).toFixed(2)+' net':expired?'Süresi doldu':'Bekleniyor');
            if(!expired&&!r.submitted){
              const url=new URL('bursluluk-turkiye-geneli.html',location.href);
              url.hash='odev='+r.token+'&g='+r.grade+'&f='+r.form;
              const input=document.createElement('input');input.readOnly=true;input.value=url.href;input.setAttribute('aria-label','Ödev bağlantısı');
              item.append(input,button('Bağlantıyı kopyala',async()=>{
                try{await navigator.clipboard.writeText(input.value);status.textContent='Kopyalandı.'}
                catch{input.select();status.textContent='Seçilen bağlantıyı kopyalayın.'}
              }));
            }
            item.append(button('Ödevi sil',()=>{if(confirm('Bağlantı ve varsa sonuç silinsin mi?'))loadTasks('delete',r.token)}));
          }
        }catch{status.textContent='İşlem doğrulanamadı. Bağlantınızı kontrol edip listeyi yenileyin.'}
        finally{busy=false}
      }
      panel.insertBefore(button('Ödev oluştur',()=>loadTasks('new')),status);
      panel.insertBefore(button('Listeyi yenile',()=>loadTasks()),status);
      panel.ontoggle=()=>{if(panel.open)loadTasks()};
    }

    const due=impactPlans(s).filter(x=>x.complete&&((x.end<=today()&&x.control.supportScore==null)||(x.follow<=today()&&x.control.supportScore!=null&&x.control.supportRecall==null)));
    if(due.length)p.append(button('Kontrol veya tekrar bekleyen planlar · '+due.length,()=>{go(3);$('pane').querySelector('[data-impact]')?.scrollIntoView({block:'start'})},'kcw-primary'));
    p.append(html('h3','Haftalık çalışma planı'));
    const dates=html('div','','kcw-row');
    dates.append(button('Önceki hafta',()=>{weekStart=shifted(weekStart,-7);edit='';render();}),
      html('strong',dateFmt(weekStart)+' – '+dateFmt(shifted(weekStart,6))),
      button('Sonraki hafta',()=>{weekStart=shifted(weekStart,7);edit='';render();}));
    p.append(dates,html('p',weekly(s).length? `Planlanan: ${planned(s)} dk · Tamamlanan: ${done(s)} dk`:'Henüz plan yok.'));
    const waiting=familyDue(s);
    p.append(button('Veli iletişimi'+(waiting.length?' · Bugün veya gecikmiş '+waiting.length+' takip':''),()=>{
      go(2);const panel=$('family-contact');panel.open=true;panel.scrollIntoView({block:'start'});
    }));
    dailyFocus(p,s);
    balanceCard(p,s);
    coachingCard(p,s);
    weeklyReview(p,s);
    const prev=s.tasks.filter(t=>same(t,s)&&t.date>=shifted(weekStart,-7)&&t.date<weekStart);
    if(prev.length){
      const sum=prev.reduce((n,t)=>n+(t.done?t.minutes:0),0);
      p.append(html('p','Önceki hafta '+sum+' dk tamamlandı. Bu hafta farkı '+(done(s)-sum)+' dk.','kcw-note'));
    }
    const open = button('Haftalık planı düzenle',()=>{edit='new'; render(); $('task-form')?.elements.topic.focus();},'kcw-primary');
    const result = scores.analyze(s.assessments);
    const panel=html('section','','kcw-card');
    panel.append(html('h4','Son yazılı ve denemeye göre çalışma uyarıları'));
    const warnings=html('div','');warnings.id='legacyScoreWarnings';scores.warnings(warnings,result);panel.append(warnings);
    result.alerts.slice(0,3).forEach(a=>panel.append(button(a.subject+' için görev hazırla',()=>{
      edit='score:'+a.subject;render();$('task-form')?.elements.topic.focus();
    })));
    panel.append(button('Yazılı ve net gir',()=>{tab=1;edit='';render();$('pane').querySelector('[data-score="subject"]')?.focus();}));
    panel.append(button('7 günlük tekrar planı hazırla',()=>{go(1);$('review')?.scrollIntoView({block:'center'});}));
    p.append(panel,open);
    ordered(weekly(s)).filter(t=>!t.generated).forEach(t=>{
      const card=html('article','','kcw-card');
      card.append(html('strong',t.topic),html('span',`${dateFmt(t.date)} · ${t.minutes} dk · ${t.done ? 'Tamamlandı' : 'Planlandı'}`));
      if(t.check) card.append(html('span',`Kontrol: ${t.check}`));
      const row=html('div','','kcw-row');
      row.append(button(t.done?'Tamamlanmadı olarak işaretle':'Tamamlandı olarak işaretle',()=>{t.done=!t.done; update('Çalışma durumu güncellendi.');}),button('Görevi düzenle',()=>{edit=t.id;render();$('task-form')?.elements.topic.focus();}));
      card.append(row); p.append(card);
    });
    if(!edit) return;
    const existing=s.tasks.find(t=>t.id===edit);
    const source=edit.startsWith('finding:') ? s.findings.find(f=>f.id===edit.slice(8)) : null;
    const scoreAlert=edit.startsWith('score:') ? result.alerts.find(a=>a.subject===edit.slice(6)) : null;
    const form=document.createElement('form'); form.id='kcw-task-form';
    form.innerHTML=`<h3>${existing?'Görevi düzenle':'Yeni haftalık görev'}</h3>
      <label>Ders ve görev<input name="topic" required maxlength="120" autocomplete="off"></label>
      <div class="kcw-field-grid"><label>Gün<input name="day" type="date" required></label><label>Planlanan dakika<input name="minutes" type="number" min="5" max="180" step="1" required></label></div>
      <label>Nasıl kontrol edeceğiz?<input name="check" maxlength="90" placeholder="Örn. Cuma 5 soruluk kısa yoklama"></label>
      <div class="kcw-actions"><button type="submit" class="kcw-primary">Görevi kaydet</button></div>`;
    form.querySelector('.kcw-actions').append(button('Vazgeç',()=>{edit='';render();}));
    form.elements.topic.value=existing?.topic || (source ? source.subject+' · '+source.topic:scoreAlert ? scoreAlert.subject+' · '+(scoreAlert.written?'Konu tekrarı ve açık uçlu soru':'Branş denemesi ve yanlış analizi'):'');
    form.elements.day.value=existing?.date || (monday(today())===weekStart ? today() : weekStart);
    form.elements.minutes.value=existing?.minutes || 20;
    const preview=html('p','','kcw-note');
    preview.setAttribute('aria-live','polite');
    form.insertBefore(preview,form.querySelector('.kcw-actions'));
    function showLoad(){
      const day=form.elements.day.value,mins=form.elements.minutes.valueAsNumber;
      if(!day||!form.elements.minutes.validity.valid){preview.textContent='';return;}
      const others=s.tasks.filter(t=>same(t,s)&&t!==existing&&t.date===day);
      const total=others.reduce((n,t)=>n+Number(t.minutes),0);
      preview.textContent=dateFmt(day)+' · Diğer görevler '+total+' dk · Bu görevle '+(total+mins)+' dk.'+
        (existing&&day!==existing.date?' Kaydettiğinizde görev '+dateFmt(existing.date)+' tarihinden taşınacak.':'');
    }
    form.addEventListener('input',showLoad);
    showLoad();
    form.elements.check.value=existing?.check || (scoreAlert ? 'Hafta sonunda kısa yoklama ve yanlış analizi.' : '');
    form.addEventListener('submit', e=>{
      e.preventDefault();
      if(s.tasks.filter(t=>!t.generated&&same(t,s)&&t.id!==existing?.id&&monday(t.date)===monday(form.elements.day.value)).length>=14){say('En fazla 14 ek görev belirleyin. Yeni görev için önce birini düzenleyin veya kaldırın.');return;}
      const topic=str(form.elements.topic.value,120);
      if(!topic){say('Görev adı boş bırakılamaz.');return;}
      const t={track:trackOf(s),id:existing?.id || uid(),topic,date:form.elements.day.value,minutes:Number(form.elements.minutes.value),check:str(form.elements.check.value,90),done:existing?.done||false};
      if(existing){
        if(existing.roadDay)existing.roadEdited=true;
        if(existing.studyGuide&&(existing.topic!==t.topic||existing.check!==t.check||existing.minutes!==t.minutes)){
          existing.studyGuide=t.check?[t.check]:[];
        }
        Object.assign(existing,t);
      }else s.tasks.push(t);
      edit=''; weekStart=monday(t.date); update('Haftalık görev kaydedildi.');
    });
    if(existing) form.querySelector('.kcw-actions').append(button('Görevi kaldır',()=>{s.tasks=s.tasks.filter(t=>t.id!==existing.id);edit='';update('Görev plandan kaldırıldı.');}));
    p.append(form);
  }
  function analysis(p,s) {
    p.append(html('h3','Deneme ve hata defteri'),html('p','Sonucun nedenini ve bir sonraki küçük adımı belirleyin.'));
    const editor=html('div','','kcw-card');
    scores.mount(editor,s.assessments,next=>{
      const prev=s.assessments, dates=s.assessmentExamDates;
      s.assessments=next;
      s.assessmentExamDates={...dates};
      const previous=new Map(scores.normalize(prev).map(row=>[scores.key(row.subject),row]));
      for(const [key] of previous)if(!next.some(r=>scores.key(r.subject)===key))delete s.assessmentExamDates['ders:'+key];
      for(const row of next){
        const key=scores.key(row.subject), prior=previous.get(key);
        if(row.net!==null&&(!prior||prior.net!==row.net||prior.total!==row.total||prior.goal!==row.goal))s.assessmentExamDates['ders:'+key]=today();
      }
      if(save()){trend();window.KRPro.dashboard(api());return true;}s.assessments=prev;s.assessmentExamDates=dates;return false;
    }, {open:true,keepMissing:true});
    p.append(editor);
    const alerts=html('div','');alerts.id='legacyScoreWarnings';p.append(alerts);
    const summary=html('section','','kcw-card');p.append(summary);
    const review=html('section','','kcw-card');review.id='kcw-review';p.insertBefore(review,summary);
    const trend=()=>{
      reviewCard(review,s);
      scores.warnings(alerts,scores.analyze(s.assessments));
      summary.replaceChildren(html('strong','Son iki kayıt · '+(s.track||'LGS').replace('_',' ')));
      const history=(s.scoreHistory||[]).filter(x=>x.track===(s.track||'LGS'));
      for(const r of scores.normalize(s.assessments)){
        const pair=history.filter(x=>scores.key(x.subject)===scores.key(r.subject)).slice(0,2).reverse();
        const values=(pair.length?pair:[r]).map(x=>(x.date?dateFmt(x.date)+' · ':'')+[x.grade!=null?'Yazılı '+x.grade+'/100':'',x.net!=null?'Net '+x.net+(x.total?'/'+x.total:''):'',x.goal!=null?'Hedef '+x.goal:''].filter(Boolean).join(' · '));
        summary.append(html('p',r.subject+' — '+values.join(' → ')));
      }
      if(!s.assessments?.length)summary.append(html('p','İlk ölçümünüz burada görünecek.'));
    };
    trend();
    const entries=s.findings.filter(f=>same(f,s));
    const entryText=f=>[f.examDate,f.subject+' · '+f.topic,f.kind,f.evidence,'Soru / kaynak  '+(f.question||'________'),'Doğru çözüm  '+(f.solution||'________________________'),'Bir sonraki adım  '+(f.strategy||'________________________'),'Tekrar  '+(f.retry||'____ / ____')+' · '+(f.closed?'Tekrar tamamlandı':'Yeniden deneyeceğim')].filter(Boolean).join('\n');
    p.append(html('h3','Hata defterim · '+entries.filter(f=>!f.closed).length+' açık konu'));
    if(entries.length)p.append(button('Hata defterini yazdır / PDF',()=>{
      const sheet=html('div','KapsaRota   /   Hata defterim   ·   '+trackOf(s)+'\n\n'+entries.map(entryText).join('\n\n')+'\n\nDüzenleme Notu • Tekrar tarihini ve çözüm adımlarını güncelleyebilirsin.','kcw-print');
      sheet.hidden=true;document.body.append(sheet);document.body.classList.add('kcw-printing');
      try{window.print()}finally{sheet.remove();document.body.classList.remove('kcw-printing')}
    }));
    entries.forEach(f=>{
      const card=html('article','','kcw-card');
      card.append(html('strong',f.subject+' · '+f.topic),html('span',[f.examDate&&dateFmt(f.examDate),f.net!==undefined&&f.net!==''?f.net+' net':'',f.kind,f.evidence].filter(Boolean).join(' · ')));
      const detail=html('details','');
      detail.append(html('summary',(f.closed?'✓ Tekrar tamamlandı':f.retry&&f.retry<=today()?'Tekrar zamanı geldi':'Çözüm ve tekrar')+(f.retry?' · '+dateFmt(f.retry):'')));
      const fields={};
      for(const [k,title] of Object.entries({question:'Kaynak ve soru numarası',solution:'Doğru çözüm nasıl?',strategy:'Benzer soruda ne yapabilirim?',retry:'Tekrar tarihi'})){
        const label=html('label',title),input=document.createElement(k==='solution'?'textarea':'input');
        if(k==='retry')input.type='date';else input.maxLength=400;
        input.value=f[k]||'';input.style.width='100%';label.append(input);detail.append(label);fields[k]=input;
      }
      const msg=html('p','');msg.setAttribute('role','status');
      detail.append(button('Çözümü kaydet',()=>{
        if(fields.retry.value&&f.examDate&&fields.retry.value<f.examDate){msg.textContent='Tekrar tarihi denemeden önce olamaz.';return}
        const prev={...f};for(const [k,v] of Object.entries(fields))f[k]=v.value.trim();
        if(prev.retry!==f.retry)f.lastReview=null;
        if(save()){msg.textContent='Çözüm kaydedildi.';detail.querySelector('summary').textContent=(f.closed?'✓ Tekrar tamamlandı':'Çözüm ve tekrar')+(f.retry?' · '+dateFmt(f.retry):'')}
        else{f.lastReview=prev.lastReview;for(const k in fields)f[k]=prev[k];msg.textContent='Kaydedilemedi. Tekrar deneyin.'}
      }),msg);
      if(!f.retry&&!f.closed)detail.append(button('Yarın hatırlat',()=>{fields.retry.value=shifted(f.examDate>today()?f.examDate:today(),1);msg.textContent='Tarihi onaylamak için çözümü kaydedin.'}));
      card.append(detail);
      card.append(button('Plana görev ekle',()=>{tab=0; edit='finding:'+f.id; render(); $('task-form')?.elements.topic.focus();}));
      p.append(card);
    });
    const form=document.createElement('form');
    form.innerHTML=`<div class="kcw-field-grid"><label>Deneme tarihi<input type="date" name="examDate"></label><label>Branş neti (isteğe bağlı)<input name="net" type="number" min="-30" max="180" step="0.01"></label><label>Branş soru sayısı<input name="examTotal" type="number" min="1" max="180" step="1"></label><label>Hedef net (isteğe bağlı)<input name="examGoal" type="number" min="0" max="180" step=".01"></label></div><div class="kcw-field-grid"><label>Ders<input name="subject" required maxlength="40"></label><label>Konu<input name="topic" required maxlength="78"></label></div>
      <label>Hata türü<select name="kind">${categories.map(x=>`<option>${x}</option>`).join('')}</select></label>
      <label>Somut bulgu <input name="evidence" maxlength="130" placeholder="Örn. 5 sorunun 3’ünde payda eşitleme hatası"></label>
      <p>İlk tekrar için bir gün sonrasını öneriyoruz. Tarihi değiştirebilirsiniz.</p>
      <button type="submit" class="kcw-primary">Bulguyu kaydet</button>`;
    form.addEventListener('submit',e=>{
      e.preventDefault();
      const subject=str(form.elements.subject.value,40),topic=str(form.elements.topic.value,78);
      if(!subject||!topic){say('Ders ve konu boş bırakılamaz.');return;}
      const net=form.elements.net.value, total=form.elements.examTotal.value, goal=form.elements.examGoal.value;
      if(total && ((net!=='' && Math.abs(+net)>+total)||(goal!=='' && +goal>+total))){say('Net veya hedef branş soru sayısını aşamaz.');return;}
      const examDate=form.elements.examDate.value;
      s.findings.unshift({id:uid(),track:trackOf(s),subject,topic,kind:form.elements.kind.value,examDate,net,retry:shifted(examDate>today()?examDate:today(),1),evidence:str(form.elements.evidence.value,130)});
      if(net!==''){
        const rows=scores.normalize(s.assessments), prior=rows.find(r=>scores.key(r.subject)===scores.key(subject));
        s.assessmentExamDates ||= {};
        const subjectKey='ders:'+scores.key(subject);
        if(!s.assessmentExamDates[subjectKey]||examDate>=s.assessmentExamDates[subjectKey]){
          s.assessments=scores.normalize(rows.filter(r=>scores.key(r.subject)!==scores.key(subject)).concat({subject,grade:prior?.grade,net,total,goal}));
          s.assessmentExamDates[subjectKey]=examDate;
        }
      }
      update('Deneme bulgusu kaydedildi.');
    });
    form.elements.examDate.value=today();
    p.append(form);
  }
  function familyLog(s){
    return (Array.isArray(s.familyContacts)?s.familyContacts:[]).filter(r=>r&&typeof r.date==='string'&&typeof r.next==='string');
  }
  function familyDue(s){
    return familyLog(s).filter(r=>!r.closed&&r.next&&r.next<=today()).sort((a,b)=>a.next.localeCompare(b.next));
  }
  function familyContact(p,s){
    const box=html('details','','kcw-card'),due=familyDue(s);
    box.id='kcw-family-contact';
    box.open=!!due.length;
    box.append(html('summary','Veli iletişimi ve geri dönüş takibi'+(due.length?' · '+due.length+' takip zamanı geldi':'')));
    p.append(box);
    const options={
      'Haftalık gelişim':()=>familyWeek(s)+'\n\nEvde işe yarayan bir yöntemi benimle paylaşabilir misiniz?',
      'Çalışma düzeni':()=> 'Sayın Velimiz, bu hafta çocuğunuzla birlikte kısa bir çalışma için uygun bir zaman seçebilir misiniz? Hangi saatte başlamanın daha kolay olduğunu birlikte değerlendirelim.',
      'Görüşme daveti':()=> 'Sayın Velimiz, çocuğunuzun çalışmalarını birlikte değerlendirmek ve önümüzdeki hafta için küçük bir hedef belirlemek istiyorum. Size uygun iki görüşme zamanı paylaşabilir misiniz?',
      'Geri dönüş':()=> 'Sayın Velimiz, birlikte belirlediğimiz adım evde nasıl ilerledi? Kolay gelen bir noktayı ve desteğe ihtiyaç duyduğunuz bir konuyu paylaşabilir misiniz?'
    };
    function field(title,tag,items){
      const label=html('label',title),node=html(tag,'');
      if(items)for(const value of items)node.add(new Option(value,value));
      label.append(node);box.append(label);return node;
    }
    const kind=field('İletişim konusu','select',Object.keys(options));
    const draft=field('Düzenlenebilir mesaj · Konu değişince taslak yenilenir','textarea');
    draft.rows=8;
    const checked=field('Alıcıyı ve içeriği kontrol ettim','input');
    checked.type='checkbox';checked.style.width='auto';
    const status=html('p','');status.setAttribute('role','status');
    const copy=button('Mesajı kopyala',async()=>{
      if(!checked.checked||!draft.value.trim())return;
      try{await navigator.clipboard.writeText(draft.value);status.textContent='Kopyalandı. Gönderim ve iletişim kaydı yapılmadı.'}
      catch{draft.focus();draft.select();status.textContent='Seçili metni elle kopyalayabilirsiniz.'}
    });
    box.append(copy,status);
    function reset(){checked.checked=false;copy.disabled=true;status.textContent=''}
    kind.onchange=()=>{draft.value=(current==='demo'?'ÖRNEK VERİ\n':'')+options[kind.value]();reset()};
    draft.oninput=reset;checked.onchange=()=>copy.disabled=!checked.checked||!draft.value.trim();
    kind.onchange();
    box.append(html('h4','Gerçekleşen iletişimi kaydet'),html('p','Mesaj metni kaydedilmez. Seçimler öğrenci dosyasında tutulur. Kaydetmeden önce konu ve tarihi kontrol edin.'));
    const day=field('İletişim tarihi','input');day.type='date';day.required=true;day.max=day.value=today();
    const channel=field('Kanal','select',['Mesaj','Telefon','Yüz yüze','Çevrim içi görüşme']);
    const result=field('Sonuç','select',['Yanıt bekleniyor','Ulaşılamadı','Görüşüldü','Ortak hedef belirlendi']);
    const next=field('Yeniden iletişim tarihi','input');next.type='date';
    function limits(){
      next.min=day.value;
      next.required=result.selectedIndex<2;
    }
    day.oninput=result.onchange=limits;limits();
    const history=html('div','');
    function commit(rows){
      const before=s.familyContacts;s.familyContacts=rows;
      if(!save()){s.familyContacts=before;return}
      render();const panel=$('family-contact');if(panel){panel.open=true;panel.scrollIntoView({block:'nearest'})}
      say(current==='demo'?'Örnek kayıt güncellendi.':'Veli iletişim kaydı güncellendi.');
    }
    box.append(button('İletişimi kaydet',()=>{
      if(!day.reportValidity()||!next.reportValidity())return;
      const row={id:uid(),date:day.value,kind:kind.value,channel:channel.value,result:result.value,next:next.value};
      commit([row,...familyLog(s)]);
    },'kcw-primary'),history);
    history.append(html('h4','İletişim geçmişi'));
    if(!familyLog(s).length)history.append(html('p','Henüz kayıt yok.'));
    for(const r of familyLog(s).sort((a,b)=>b.date.localeCompare(a.date))){
      const item=html('article','','kcw-card');
      item.append(html('strong',dateFmt(r.date)+' · '+r.kind+' · '+r.channel),html('p',r.result));
      if(r.closed)item.append(html('p',r.closed+' · '+dateFmt(r.closedAt)));
      else if(r.next){
        item.append(html('p',(r.next<today()?'Geciken takip':r.next===today()?'Bugün takip':'Takip')+' · '+dateFmt(r.next)));
        for(const label of ['Veli yanıtladı','Takip tamamlandı'])item.append(button(label,()=>commit(familyLog(s).map(x=>x===r?{...x,closed:label,closedAt:today()}:x))));
      }
      item.append(button('Kaydı kaldır',()=>{if(confirm('Bu iletişim kaydı kaldırılsın mı?'))commit(familyLog(s).filter(x=>x!==r))}));
      history.append(item);
    }
  }
  function meeting(p,s) {
    familyContact(p,s);
    p.append(html('h3','Görüşme ve karar'),html('p','20 dakikalık akış: gerçekleşmeyi gözden geçirin, engeli belirleyin ve gelecek haftayı öğrenciyle birlikte kararlaştırın.'));
    const form=document.createElement('form');form.id='kcw-meeting';
    form.innerHTML=`<label>① Ne planladık?<textarea name="planned" maxlength="240"></textarea></label>
      <label>② Ne gerçekleşti?<textarea name="realized" maxlength="240"></textarea></label>
      <label>③ Çalışma engeli neydi? (Yalnız akademik gözlem)<textarea name="barrier" maxlength="240"></textarea></label>
      <label>④ Gelecek hafta neyi değiştireceğiz?<select name="adjust"><option>Mevcut hedefi sürdür</option><option>Süreyi azalt</option><option>Yöntemi değiştir</option><option>Hedefi böl</option></select></label>
      <label>Birlikte kararlaştırılan adım<textarea name="decision" maxlength="240" required></textarea></label>
      <label>Sonraki görüşme tarihi<input name="nextDate" type="date"></label>
      <label>Öğrenci ve koçun birlikte onayı <input name="confirmed" type="checkbox" style="width:auto;justify-self:start"></label>
      <button type="submit" class="kcw-primary">Görüşme kararını kaydet</button>`;
    form.addEventListener('submit',e=>{
      e.preventDefault();
      const m=Object.fromEntries(new FormData(form));
      if(!str(m.decision,240)){say('Bir sonraki adımı yazın.');return;}
      s.meetings.unshift({...m, date:date(), confirmed:form.elements.confirmed.checked});
      update('Görüşme kararı kaydedildi.');
    });
    p.append(form);
    for (const m of s.meetings) {
      const card=html('article','','kcw-card'); card.append(html('strong',`${dateFmt(m.date)} · ${m.adjust}`),html('span',m.decision),html('span',m.confirmed?'Öğrenci ve koç birlikte onayladı':'Birlikte onay bekliyor')); p.append(card);
    }
  }
  function academic(s) {
    return [`Öğrenci kodu: ${s.code}`,`Hafta: ${dateFmt(weekStart)} – ${dateFmt(shifted(weekStart,6))}`,`Planlanan: ${planned(s)} dk · Tamamlanan: ${done(s)} dk`,
      ...ordered(weekly(s)).map(t=>`${dateFmt(t.date)} ${t.time||''} · ${t.topic} · ${t.minutes} dk${t.done?' · Tamamlandı':''}`),
      `Sonraki görüşme: ${dateFmt(s.meetings[0]?.nextDate)}`].join('\n');
  }
  const lgsSubjects=['Türkçe','Matematik','Fen Bilimleri','İnkılap Tarihi','Din Kültürü','İngilizce'];
  const lgsCaps=[20,20,20,10,10,10];
  const reportNumber=n=>n.toLocaleString('tr-TR',{maximumFractionDigits:2});
  function netSteps(values,goal){
    // Allocate integer hundredths to avoid rounding above the chosen target.
    const units=values.map(n=>Math.round(n*100)),sum=units.reduce((a,b)=>a+b,0);
    const gap=Math.max(0,Math.round(goal*100)-sum);
    const room=9000-sum;
    const rows=units.map((n,i)=>{
      const exact=room?gap*(100*lgsCaps[i]-n)/room:0;
      return {i,current:n/100,add:Math.floor(exact),fraction:exact%1};
    });
    const left=gap-rows.reduce((v,r)=>v+r.add,0);
    rows.slice().sort((a,b)=>b.fraction-a.fraction).slice(0,left).forEach(r=>r.add++);
    return {sum:sum/100,gap:gap/100,rows:rows.map(r=>({...r,add:r.add/100,target:(units[r.i]+r.add)/100}))};
  }
  function obpCase(y6,y7,y8,goal){
    const needed=Math.ceil((goal*3-y6-y7)*100-1e-7)/100;
    return {needed,maximum:(y6+y7+100)/3,average:y8==null?null:(y6+y7+y8)/3};
  }
  function progressSheet(p,s){
    const track=trackOf(s),pulse=coachingPulse(s),net=reportNumber;
    const css=html('style',`
      .krProgress{font:15px/1.5 system-ui;color:#17304b;overflow-wrap:anywhere;white-space:normal}
      .krProgress .heading{background:#153659;color:white;padding:17px;border-radius:14px;margin:10px 0}
      .krProgress .heading strong{font-size:20px;color:white}
      .krProgress .units{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,155px),1fr));gap:10px}
      .krProgress .unit{background:#eef7f6;border-left:4px solid #087c72;padding:11px;border-radius:9px;break-inside:avoid}
      .krProgress .unit strong{display:block;color:#095c56}
      .krProgress .unit p,.krProgress p{margin:5px 0}
      .krProgress progress{width:100%;accent-color:#087c72}
      .krProgress label{display:grid;gap:5px;min-width:0}
      .krProgress input{width:100%;min-width:0;box-sizing:border-box;padding:9px}
      .krProgress button{margin:7px 6px 5px 0}
      .krProgress .advice{padding:10px;background:#fff3d7;color:#664309;border-radius:8px}
      @media print{body.krSolo>*:not(.krPaper){display:none!important}.krPaper{display:block!important;font-size:11pt;print-color-adjust:exact}.krPaper .units{grid-template-columns:repeat(3,1fr)}.krPaper .controls,.krPaper button{display:none!important}.krPaper h3{break-after:avoid}}
    `);
    const sheet=html('section','','krProgress'),head=html('div','','heading');
    head.append(html('strong',(current==='demo'?'ÖRNEK · ':'')+'Haftalık gelişim karnem'),html('div',s.code+' · '+track.replace('_',' ')+' · '+dateFmt(weekStart)+' – '+dateFmt(shifted(weekStart,6))));
    if(pulse.target.school)head.append(html('div','Hedefim · '+pulse.target.school));
    sheet.append(css,head);
    const cards=html('div','','units');
    const unit=(parent,title,body,value,max)=>{
      const card=html('div','','unit');card.append(html('strong',title),html('p',body));
      if(max>0){const bar=html('progress');bar.max=max;bar.value=Math.max(0,Math.min(value,max));bar.setAttribute('aria-label',title);card.append(bar)}
      parent.append(card);return card;
    };
    const tasks=weekly(s),finished=tasks.filter(t=>t.done).length;
    unit(cards,'Görevler',tasks.length?finished+' / '+tasks.length+' tamamlandı':'Plan girilmedi',finished,tasks.length);
    unit(cards,'Çalışma süresi',done(s)+' / '+planned(s)+' dk',done(s),planned(s));
    unit(cards,'Çalışılan gün',pulse.days+' gün · Hedef '+pulse.aim,pulse.days,pulse.aim);
    sheet.append(cards,html('p',pulse.encouragement,'advice'));
    sheet.append(html('h3','Deneme gelişimi'));
    for(const result of pulse.results){
      sheet.append(html('p',result.text));
      if(result.fresh&&result.tip)sheet.append(html('p',result.tip,'advice'));
    }
    const prevStart=shifted(weekStart,-7);
    const prior=s.tasks.filter(t=>same(t,s)&&t.date>=prevStart&&t.date<weekStart);
    if(prior.length&&tasks.length){
      const past=prior.filter(t=>t.done).length;
      const pct=Math.round(100*finished/tasks.length),oldPct=Math.round(100*past/prior.length);
      sheet.append(html('h3','İki haftanın görev takibi'),html('p','Önceki hafta '+past+'/'+prior.length+' (%'+oldPct+') · Seçili hafta '+finished+'/'+tasks.length+' (%'+pct+').'));
      if(shifted(weekStart,6)>=today())sheet.append(html('p','Hafta tamamlanmadan ilerleme oranı değişebilir.'));
      else sheet.append(html('p',pct<oldPct?'Bir sonraki görüşmede tamamlanmayan bir görevi seçin. Süresini kısaltmak mı, gününü değiştirmek mi işe yarar?': 'İşe yarayan bir çalışma alışkanlığını seçip gelecek haftaya taşı.'));
    }
    const items=s.topicCycles?.[track]?.items||[];
    if(items.length){
      sheet.append(html('h3','Güncel konu takibi'));
      const changes=items.filter(r=>r.total>0&&Number.isFinite(r.before)).map(r=>({name:r.name,diff:Math.round(100*r.ok/r.total-r.before)}));
      const gain=changes.filter(r=>r.diff>0).sort((a,b)=>b.diff-a.diff)[0];
      if(gain)sheet.append(html('p','İlerleme · '+gain.name+' konusunda son iki test arasında doğru oranı '+gain.diff+' yüzde puan yükseldi. Hangi yöntemi tekrar kullanabilirsin?','advice'));
      const list=html('div','','units');
      for(const r of items.filter(t=>t.total>0).sort((a,b)=>a.ok/a.total-b.ok/b.total).slice(0,3))
        unit(list,r.name,r.ok+'/'+r.total+' doğru · '+r.status+(r.due?' · Tekrar '+dateFmt(r.due):''),r.ok,r.total);
      sheet.append(html('p',items.filter(r=>r.status==='Pekişti').length+' / '+items.length+' konu pekişti. Ölçülen konulardan doğru oranı en düşük üçü gösterilir.'),list);
    }
    const print=button('Renkli karneyi yazdır / PDF',()=>{
      const copy=sheet.cloneNode(true);copy.classList.add('krPaper');
      document.body.append(copy);document.body.classList.add('krSolo');
      try{window.print()}finally{copy.remove();document.body.classList.remove('krSolo')}
    },'kcw-primary');
    p.append(sheet,print);
    if(track!=='LGS')return;
    const db=s.studio?.LGS||{}, last=(db.exams||[]).filter(e=>!e.partial&&e.date<=today()&&e.date<=shifted(weekStart,6)&&e.parts?.length===6).sort((a,b)=>a.date.localeCompare(b.date)).at(-1);
    if(s.parentGrades?.length){
      const history=html('details'),grid=html('div','','units');
      history.append(html('summary','Veliden gelen yazılı geçmişi · '+s.parentGrades.length+' ders'));
      history.append(html('p','Gönderilen notların basit ortalaması gösterilir. Boş sınavlar hesaba katılmaz. Dönem puanı değildir.'));
      for(const row of s.parentGrades){
        const notes=row.values.filter(Number.isFinite);
        if(!notes.length)continue;
        const avg=notes.reduce((a,b)=>a+b,0)/notes.length;
        const card=unit(grid,row.subject+' · Ortalama '+net(avg),row.values.map((n,i)=>n==null?'':(i+1)+'. sınav '+net(n)).filter(Boolean).join(' · '),avg,100);
        if(notes.length>1){
          const d=notes.at(-1)-notes.at(-2);
          card.append(html('p','Son iki yazılı · '+(d>0?'+':'')+net(d)+' puan'));
        }
      }
      history.append(grid);sheet.append(history);
    }
    const old=s.lgsRoad||{};
    const input=(parent,title,value,max=100,min=0)=>{
      const l=html('label',title),i=html('input');i.type='number';i.min=min;i.max=max;i.step='0.01';i.value=value??'';l.append(i);parent.append(l);return i;
    };
    const read=i=>i.value!==''&&i.checkValidity()?Number(i.value):null;
    const controls=html('div','','controls'),grid=html('div','','units');
    const values=lgsSubjects.map((name,i)=>input(grid,name+' / '+lgsCaps[i],last?.parts.find(r=>r.subject===name)?.net??(last?null:old.nets?.[i]),lgsCaps[i],-Math.round(lgsCaps[i]*100/3)/100));
    const goal=input(grid,'Çalışma hedefi / 90',old.goal??db.goals?.LGS,90);
    const explain=html('p',last?'Son tam deneme · '+dateFmt(last.date):'Altı dersin netini aynı denemeden gir. Boş bırakılan alan sıfır sayılmaz.');
    controls.append(explain,grid);
    const reload=button('Kayıtlı senaryo netlerini getir',()=>{
      values.forEach((v,i)=>v.value=old.nets[i]??'');
      explain.textContent='Kayıtlı çalışma senaryosu · Deneme kaydı değiştirilmez.';refresh();
    });
    if(old.nets)controls.append(reload);
    const results=html('div'),actions=html('div','','controls');
    sheet.append(html('h3','Lise hedefim · Derslere göre çalışma planı'),html('p',pulse.target.school||'Hedef lise adını Bu hafta bölümünde Hedefimi düzenle ile kaydedebilirsin.'),html('p','Kalan neti her derste artırılabilecek netle orantılı dağıtıyoruz. Bu bir çalışma senaryosudur. Okulun kesin kabul netini veya puanı göstermez.'),controls,results,actions);
    const obpFields=html('div','','units controls');
    const grades=['6. sınıf YBP','7. sınıf YBP','8. sınıf YBP tahmini','Hedef OBP'].map((label,i)=>input(obpFields,label,old.grades?.[i]??s.parentYears?.[i]));
    const output=html('div');
    sheet.append(html('h3','Okul başarı puanı · Ortaokul'),html('p','6, 7 ve 8. sınıf yıl sonu başarı puanlarının ortalaması. Bu hesap yerleşme garantisi vermez.'),obpFields,output);
    if(s.parentYears?.some(Number.isFinite)){
      const years=html('p','Veliden gelen yıl sonu puanları · '+s.parentYears.map((v,i)=>(6+i)+'. sınıf '+(v==null?'—':net(v))).join(' · '));
      sheet.insertBefore(years,obpFields);
      obpFields.append(button('Veli puanlarını senaryoya getir',()=>{
        s.parentYears.forEach((value,i)=>{if(Number.isFinite(value))grades[i].value=value});refresh();
      }));
    }
    const note=html('p');note.setAttribute('role','status');
    const instructions=['Bir paragrafta cevabını destekleyen cümleyi işaretle.','Yanlış yaptığın soruda ilk hatalı işlemi bul ve ters işlemle kontrol et.','Bir deneyde değişkenleri ayır ve sonucu gerekçelendir.','Bir olayın neden ve sonucunu kronolojik sırayla anlat.','İki yakın kavramı örneklerle ayır.','Bir diyalogda konuşanın amacını belirle, kanıt ifadeyi bul.'];
    function refresh(){
      note.textContent='';results.replaceChildren();actions.replaceChildren();output.replaceChildren();
      const [y6,y7,y8,target]=grades.map(read);
      if(y6!=null&&y7!=null){
        const x=obpCase(y6,y7,y8,target??0);
        const scenario=html('div','','units');
        unit(scenario,'6 ve 7. sınıf',net(y6)+' · '+net(y7));
        if(x.average!=null)unit(scenario,'Tahmini OBP',net(x.average)+' · 8. sınıf '+net(y8),x.average,100);
        unit(scenario,'8. sınıf 100 olursa',net(x.maximum),x.maximum,100);
        output.append(scenario);
        if(target!=null)output.append(html('p','Hedef '+net(target)+' · '+(x.needed>100?'Bu hedef önceki yılların puanlarıyla mümkün görünmüyor. Erişilebilir bir ara hedef belirle.':x.needed<=0?'Önceki iki yılın toplamı bu ortalama için yeterli.':'Gereken 8. sınıf yıl sonu puanı en az '+net(x.needed)+(y8==null?'':y8>=x.needed?' · Tahmin hedefi karşılıyor.':' · Tahmine göre '+net(x.needed-y8)+' puan artış gerekli.')),'advice'));
        const low=scores.normalize(s.assessments||[]).filter(r=>Number.isFinite(r.grade)).sort((a,b)=>a.grade-b.grade)[0];
        if(low)output.append(html('p','Yazılı çalışması · '+low.subject+' ('+net(low.grade)+'/100). Son yazılıdan iki soruyu gerekçeli çöz. Öğretmenine hangi adımın eksik olduğunu sor.'));
      }else output.append(html('p','Senaryo için 6 ve 7. sınıf yıl sonu puanlarını gir.'));
      const nets=values.map(read),g=read(goal);
      if(nets.includes(null)||g==null){results.append(html('p','Ders dağılımı için altı neti ve hedefi tamamla.'));return}
      const plan=netSteps(nets,g),grid=html('div','','units');
      results.append(html('p','Toplam '+net(plan.sum)+' net · Hedef '+net(g)+' · '+(plan.gap?net(plan.gap)+' net kaldı':'Hedef karşılandı'),'advice'),grid);
      for(const r of plan.rows)unit(grid,lgsSubjects[r.i],net(r.current)+' → '+net(r.target)+' net · +'+net(r.add),r.current,lgsCaps[r.i]);
      const focus=plan.rows.filter(r=>r.add>0).sort((a,b)=>b.add-a.add).slice(0,3);
      if(!focus.length){results.append(html('p','Kısa bir karma testle doğruluğunu koru. Son iki yanlışını tekrar çöz.'));return}
      const start=weekStart>today()?weekStart:today();
      const end=shifted(start,6);
      const existing=s.tasks.filter(t=>same(t,s)&&t.date>=start&&t.date<=end);
      const days=[0,1,2,3,4,5,6].map(i=>{
        const date=shifted(start,i),scheduled=existing.filter(t=>t.date===date);
        return {date,load:scheduled.reduce((n,t)=>n+Number(t.minutes),0),reserved:scheduled.some(t=>t.roadDay)};
      });
      const jobs=[],revised=[];
      results.append(html('h4','Öncelikli çalışmalar · Ders başına 25 dakika'));
      for(const r of focus){
        const subject=lgsSubjects[r.i],title=subject+' · Hedefe doğru '+net(r.target)+' net';
        const prior=existing.find(t=>t.roadDay&&t.subject===subject);
        if(prior){
          const canUpdate=!prior.done&&!prior.roadEdited&&prior.topic!==title&&prior.topic.startsWith(subject+' · Hedefe doğru ');
          if(canUpdate)revised.push({prior,title});
          results.append(html('p',dateFmt(prior.date)+' · '+prior.topic+' · '+(prior.done?'Tamamlandı':canUpdate?'Yeni hedef '+net(r.target)+' net · Güncelleme bekliyor':'Mevcut görev korunacak')));
          continue;
        }
        const candidates=days.filter(d=>!d.reserved);
        candidates.sort((x,y)=>x.load-y.load||x.date.localeCompare(y.date));
        const slot=candidates[0];
        if(!slot){results.append(html('p',subject+' için bu yedi günde boş hedef günü yok. Sonraki haftayı seç.'));continue}
        slot.reserved=true;
        const t={date:slot.date,minutes:25,track:'LGS',subject,topic:title,check:instructions[r.i],studyGuide:['5 dk · Son denemeden bir yanlış veya boş seç.','15 dk · '+instructions[r.i],'5 dk · İki benzer soruda aynı hatayı kontrol et.'],done:false};
        jobs.push(t);
        results.append(html('p',dateFmt(t.date)+' · '+subject+' · Gün toplamı '+(slot.load+25)+' dk · '+t.check));
      }
      if(!jobs.length&&!revised.length)return;
      const caption=revised.length?'Hedefleri güncelle ('+revised.length+')'+(jobs.length?' ve görev ekle ('+jobs.length+')':''):'Bu çalışmaları haftalık plana ekle';
      actions.append(button(caption,()=>{
        if(active()!==s)return;
        const pending=jobs.filter(j=>!s.tasks.some(t=>same(t,s)&&t.roadDay&&t.date>=start&&t.date<=end&&t.subject===j.subject));
        const changes=revised.filter(x=>!x.prior.done&&!x.prior.roadEdited&&x.prior.topic!==x.title);
        if(!pending.length&&!changes.length){note.textContent='Görevler zaten güncel.';return}
        const warning=reviewBlock(s,pending);
        if(warning){note.textContent=warning;return}
        const original=changes.map(x=>x.prior.topic);
        changes.forEach(x=>{x.prior.topic=x.title});
        s.tasks.push(...pending.map(t=>({...t,roadDay:t.date,id:uid()})));
        if(!save()){
          if(pending.length)s.tasks.splice(-pending.length);
          changes.forEach((x,i)=>{x.prior.topic=original[i]});return;
        }
        const dates=pending.map(t=>t.date).concat(changes.map(x=>x.prior.date)).sort();
        weekStart=monday(dates[0]);go(0);
        say(pending.length+' görev eklendi, '+changes.length+' hedef güncellendi. Son çalışma '+dateFmt(dates.at(-1))+'.');
      }));
    }
    const fields=[...values,goal,...grades];
    fields.forEach(i=>i.oninput=()=>{if(values.includes(i))explain.textContent='Elle düzenlenmiş netler · Deneme kaydı değiştirilmez.';refresh()});
    sheet.append(button('Senaryoyu öğrenci dosyasına kaydet',()=>{
      if(fields.some(i=>!i.reportValidity()))return;
      s.lgsRoad={goal:read(goal),nets:values.map(read),grades:grades.map(read)};
      Object.assign(old,s.lgsRoad);if(!reload.isConnected)controls.append(reload);
      if(save())note.textContent=current==='demo'?'Örnek öğrenci değişiklikleri geçicidir.':'Senaryo kaydedildi. Yeni açılışta son tam deneme netleri önceliklidir.';
    }),note);
    refresh();
  }
  function supportOptions(s){
    const track=trackOf(s), byKey=new Map(),key=scores.key;
    const get=subject=>{
      const k=key(subject);
      if(!byKey.has(k))byKey.set(k,{subject,lines:[],priority:0,kind:-1});
      return byKey.get(k);
    };
    for(const row of scores.normalize(s.assessments)){
      const o=get(row.subject);
      if(row.grade!=null){
        o.grade=row.grade;o.lines.push('Kayıtlı yazılı '+reportNumber(row.grade)+'/100');
        if(row.grade<60)o.priority+=2;
      }
      if(row.net!=null){
        o.hasExam=true;o.lines.push('Kayıtlı net '+reportNumber(row.net)+(row.total?' / '+row.total:''));
        if(row.goal!=null&&row.net<row.goal){o.priority+=2;o.lines.push('Hedefe '+reportNumber(row.goal-row.net)+' net kaldı')}
      }
    }
    if(track==='LGS')for(const row of s.parentGrades||[]){
      const values=row.values.filter(Number.isFinite);
      if(values.length<2)continue;
      const o=get(row.subject);
      if(o.grade==null)o.grade=values.at(-1);
      o.lines.push('Veliden son iki yazılı '+values.slice(-2).map(reportNumber).join(' → '));
      if(values.at(-1)<values.at(-2))o.priority+=2;
    }
    const modes=track.startsWith('YKS_')?['TYT',track.replace('YKS','AYT')]:[track];
    for(const m of modes){
      const exams=(s.studio?.[track]?.exams||[]).filter(e=>!e.partial&&e.mode===m&&e.date&&e.date<=today()).sort((a,b)=>a.date.localeCompare(b.date));
      const [last,previous]=Array.from(new Map(exams.map(e=>[e.date,e])).values()).reverse();
      for(const part of last?.parts||[]){
        if(!Number.isFinite(part.net)||!(part.total>0))continue;
        const o=get(part.subject);o.hasExam=true;
        const past=previous?.parts?.find(p=>key(p.subject)===key(part.subject)&&p.total===part.total&&Number.isFinite(p.net));
        o.lines.push(m.replace('_',' ')+' · '+(past?dateFmt(previous.date)+' '+reportNumber(past.net)+' → ':'')+dateFmt(last.date)+' '+reportNumber(part.net)+' net / '+part.total);
        if(past&&past.net>part.net)o.priority+=3;
      }
    }
    for(const f of s.findings||[]){
      if(!same(f,s)||f.closed)continue;
      const o=get(f.subject);
      if(!o.topic){o.topic=f.topic;o.kind=categories.indexOf(f.kind);o.priority++;o.lines.push('Açık hata kaydı · '+f.topic+' · '+f.kind)}
    }
    return [...byKey.values()].sort((a,b)=>b.priority-a.priority);
  }
  function supportPlan(s,o,start,kind){
    const focus=o.subject+(o.topic?' · '+o.topic:'');
    const steps=kind>=0?reviewSteps[kind]:
      o.grade!=null&&(o.grade<60||!o.hasExam)?[
        'Son yazılıdan bir soruyu seç. Çözümde puan kaybettiğin adımı bul.',
        'İki açık uçlu soru çöz. Her adımı gerekçelendir ve örnek cevapla karşılaştır.',
        'Aynı konudan beş kısa soru çöz. Açıklamalarını kontrol et.']:
      ['Son çalışmandan bir soruyu tekrar çöz. Sorunun senden ne istediğini yaz.',
       'Üç benzer soru çöz. Takıldığın adımı işaretle ve farklı bir yol dene.',
       'Aynı konudan beş yeni soru çöz. İlk denemeden farklı yaptığın bir şeyi yaz.'];
    const jobs=reviewPlan(s,focus,Math.max(0,kind),start),supportId=uid();
    return jobs.map((t,i)=>({...t,supportId,supportStep:i,supportStart:start,subject:o.subject,supportKey:scores.key(o.subject),
      topic:str(focus,82)+' · Destek · '+['Başlangıç','Uygulama','Kontrol'][i],
      check:steps[i],studyGuide:[steps[i],i===2?'Beş yeni soruda doğru sayını ve yardım aldığın adımı koçunla paylaş.':'Bir sonraki görüşme için bir soru hazırla.']}));
  }
  function impactPlans(s){
    const groups=new Map();
    for(const t of s.tasks||[]){
      if(!t.supportId||!same(t,s))continue;
      if(!groups.has(t.supportId))groups.set(t.supportId,[]);
      groups.get(t.supportId).push(t);
    }
    const plans=[];
    for(const group of groups.values()){
      const tasks=ordered(group);
      const control=tasks.find(t=>t.supportStep===2)||tasks.find(t=>t.topic?.endsWith(' · Kontrol'))||tasks.at(-1);
      const begin=tasks.find(t=>t.supportStep===0)?.date||control.supportStart||tasks[0].date;
      const end=control.date,follow=shifted(end,7);
      plans.push({tasks,control,begin,end,follow,subject:control.subject||'Ders',complete:tasks.length===3&&tasks[0].date===begin&&tasks.at(-1)===control&&begin<end});
    }
    return plans.sort((a,b)=>b.end.localeCompare(a.end));
  }
  function impactEvidence(s,plan,now){
    const {begin,end,subject}=plan,track=trackOf(s),key=scores.key(subject);
    if(now<end)return [];
    const from=shifted(begin,-28),to=shifted(end,28);
    const lines=[],sets=new Map();
    function add(label,d,n){
      if(!Number.isFinite(n)||!d||d<from||d>to||d>now)return;
      if(!sets.has(label))sets.set(label,new Map());
      const days=sets.get(label);
      if(days.has(d)&&days.get(d)!==n)days.set(d,null);else days.set(d,n);
    }
    for(const e of s.studio?.[track]?.exams||[]){
      if(e.partial||!e.mode)continue;
      for(const v of e.parts||[])if(v.subject&&scores.key(v.subject)===key&&v.total>0)
        add(e.mode+' · '+v.total+' soru · net',e.date,v.net);
    }
    let prev;
    const history=(s.scoreHistory||[]).filter(h=>h.track===track&&h.subject&&scores.key(h.subject)===key).slice().reverse();
    for(const h of history){
      if(Number.isFinite(h.grade)&&h.grade!==prev)add('Yazılı not kaydı / 100',h.date,h.grade);
      prev=h.grade;
    }
    for(const [label,days] of sets){
      const rows=[...days].filter(x=>Number.isFinite(x[1])).sort((a,b)=>a[0].localeCompare(b[0]));
      const a=rows.filter(x=>x[0]<begin).at(-1),b=rows.find(x=>x[0]>=end);
      if(a&&b)lines.push(label+' · '+dateFmt(a[0])+' '+reportNumber(a[1])+' → '+dateFmt(b[0])+' '+reportNumber(b[1])+' ('+(b[1]>a[1]?'+':'')+reportNumber(b[1]-a[1])+')');
    }
    return lines;
  }
  function impactLines(s,plan,now=today()){
    const {tasks,control:t,begin,end,follow,complete,subject}=plan;
    const valid=v=>Number.isInteger(v)&&v>=0&&v<=5;
    const a=t.supportBase,b=t.supportScore,c=t.supportRecall;
    const fmt=v=>valid(v)?v+'/5':'ölçülmedi';
    const finished=tasks.filter(x=>x.done).length;
    const lines=[subject+' · '+dateFmt(begin)+' – '+dateFmt(end),
      'Görevler · '+finished+'/'+tasks.length+' tamamlandı. Tamamlanan görevlerin plan süresi '+tasks.filter(x=>x.done).reduce((sum,x)=>sum+Number(x.minutes||0),0)+' dk.',
      'Bağımsız doğru · Başlangıç '+fmt(a)+' → Kontrol '+fmt(b)+' → Tekrar '+fmt(c)];
    if(!complete){lines.push('Görevler eksik veya tarih sırası değişmiş. Haftalık planı kontrol edin.');return lines}
    if(valid(a)&&valid(b))lines.push('Başlangıçtan kontrole · '+(b>a?'+':'')+(b-a)+' doğru / 5');
    if(valid(b)&&valid(c))lines.push('Kontrolden tekrara · '+(c>b?'+':'')+(c-b)+' doğru / 5');
    if(!valid(a))lines.push('Başlangıç kaydı yok. İlerleme miktarı hesaplanamaz.');
    if(!valid(b))lines.push((now<end?'Planlanan kontrol · ':'Kontrol sonucu bekleniyor · ')+dateFmt(end));
    else if(!valid(c))lines.push((now<follow?'Kalıcılık kontrolü · ':'Kalıcılık kontrolü bekleniyor · ')+dateFmt(follow));
    let result=valid(c)?c:b;
    for(const w of [2,4,6]){
      const due=shifted(end,7*w),v=t['supportWeek'+w];
      const measured=valid(v)&&now>=due;
      const delta=measured&&valid(a)?v-a:null;
      lines.push(w+'. hafta · '+dateFmt(due)+' · '+(measured?fmt(v)+(delta===null?'':' · Başlangıca göre '+(delta>0?'+':'')+delta+' doğru'):now<due?'Planlandı':'Ölçüm bekleniyor'));
      if(measured)result=v;
    }
    if(finished<3)lines.push('Öğrenciyle tamamlanmayan görevi seçin. Süreyi veya günü birlikte değiştirin.');
    if(valid(result))lines.push(valid(result)&&valid(b)&&result<b?'Kontrole göre daha az doğru var. Unutulan adımı bulup iki benzer soruyla yeniden deneyin.':result>=4?'Bir yeni örnekte öğrenciden çözüm yolunu açıklamasını isteyin.':result>=2?'Öğrencinin takıldığı adımı modelleyin. Ardından ipucunu azaltarak yeniden deneyin.':'Hedefi tek beceriye indirin. Birlikte bir örnek çözün, sonra bağımsız deneme yapın.');
    const evidence=impactEvidence(s,plan,now);
    if(evidence.length)lines.push(...evidence);
    else lines.push('Karşılaştırılabilir yazılı veya deneme çifti yok.');
    if(t.supportChoice)lines.push('Koç kararı · '+t.supportChoice);
    return lines;
  }
  function impactPanel(card,s){
    const plans=impactPlans(s);
    if(!plans.length){card.append(html('p','Destek planını eklediğinizde altı haftalık izlemi burada görebilirsiniz.','kcw-note'));return}
    const history=html('details');history.open=true;history.dataset.impact='yes';
    history.append(html('summary','Başarı ve müdahale analizi · '+plans.length+' plan'),
      html('p','Başlamadan önce, kontrol gününde ve kontrolden 1, 2, 4, 6 hafta sonra aynı beceriden benzer güçlükte beş farklı soru sorun. Yardım almadan çözülenleri sayın. Ölçülmeyen alanı boş bırakın.'),
      html('p','Aynı ders ve sınav grubunda, başlangıçtan önceki 28 günün son kaydı ile kontrolden itibaren 28 gün içindeki ilk kayıt karşılaştırılır. Denemelerde tür ve soru sayısı eşleşir. Yazılılarda notun kayıt tarihi kullanılır. Değişim tek başına yöntemin etkisini kanıtlamaz.','kcw-note'));
    for(const plan of plans){
      const t=plan.control,row=html('details','','kcw-card');
      const title=html('summary'),result=html('div');
      const paint=()=>{
        const lines=impactLines(s,plan);
        title.textContent=lines[0]+' · '+(!plan.complete?'Planı incele':t.supportScore==null?'Kontrol '+dateFmt(plan.end):t.supportRecall==null?'Tekrar '+dateFmt(plan.follow):t.supportWeek6==null?'6. hafta takibi · '+dateFmt(shifted(plan.end,42)):'6. hafta kaydedildi');
        result.replaceChildren(...lines.slice(1).map(x=>html('p',x)));
      };
      paint();row.append(title,result);
      if(!plan.complete){history.append(row);continue}
      const fields=html('div','','kcw-field-grid');
      function selectField(name,choices,value){
        const l=html('label',name),el=html('select');
        for(const [v,label] of choices)el.add(new Option(label,v));
        el.value=value==null?'':String(value);l.append(el);fields.append(l);return el;
      }
      const range=[['','Ölçülmedi'],...Array.from({length:6},(_,i)=>[String(i),i+' / 5'])];
      const base=selectField('Başlangıç · '+dateFmt(plan.begin),range,t.supportBase);
      const end=selectField('Kontrol · '+dateFmt(plan.end),range,t.supportScore);
      const recall=selectField('Tekrar · '+dateFmt(plan.follow),range,t.supportRecall);
      const followups=[2,4,6].map(w=>{
        const key='supportWeek'+w,due=shifted(plan.end,w*7);
        const field=selectField(w+'. hafta · '+dateFmt(due),range,t[key]);
        field.disabled=today()<due;
        return {key,field};
      });
      const choice=selectField('Koç kararı',['','Sürdür','Süreyi düzenle','Yöntemi değiştir','Hedefi küçült','Yeni örneğe geç'].map(v=>[v,v||'Karar bekleniyor']),t.supportChoice);
      base.disabled=today()<plan.begin;end.disabled=today()<plan.end;
      const sync=()=>{recall.disabled=today()<plan.follow||end.value===''};
      end.onchange=sync;sync();
      const status=html('p');status.setAttribute('role','status');
      row.append(fields,button('Değerlendirmeyi kaydet',()=>{
        if(active()!==s||!same(t,s))return;
        if(end.value===''&&recall.value!==''){status.textContent='Önce tekrar sonucunu temizleyin veya kontrol sonucunu seçin.';recall.disabled=false;return}
        const old={...t},read=el=>el.value===''?null:Number(el.value);
        for(const {key,field} of followups)if(!field.disabled)t[key]=read(field);
        Object.assign(t,{supportBase:read(base),supportScore:read(end),supportRecall:read(recall),supportChoice:choice.value});
        if(!save()){for(const key of ['supportBase','supportScore','supportRecall','supportChoice',...followups.map(x=>x.key)])if(!(key in old))delete t[key];Object.assign(t,old);status.textContent='Kaydedilemedi.';return}
        reportText='';const preview=$('pane').querySelector('[data-impact-preview]');if(preview){preview.hidden=true;preview.replaceChildren()}
        paint();status.textContent=current==='demo'?'Örnek değerlendirme geçici olarak işlendi.':'Değerlendirme kaydedildi.';
      },'kcw-primary'),status);
      history.append(row);
    }
    card.append(history);
  }
  function supportCard(p,s){
    const options=supportOptions(s),card=html('section','','kcw-card');
    card.append(html('h3','Bireysel destek · 7 gün'),html('p','Güncel öğrenci dosyası kullanılır. Önce düşüş, hedef farkı, 60 altı yazılı ve açık hata kayıtları olan dersleri inceleyin. Eksik ölçümler puanlanmaz.'));
    p.append(card);
    impactPanel(card,s);
    if(!options.length){card.append(html('p','Henüz bir ölçüm veya açık hata kaydı yok.'),button('Analize git',()=>go(1)));return}
    const controls=html('div','','kcw-field-grid');
    const field=(title,tag)=>{
      const label=html('label',title),el=html(tag);label.append(el);controls.append(label);return el;
    };
    const subject=field('Ders','select'),kind=field('Çalışma yöntemi','select'),start=field('Başlangıç','input');
    options.forEach((o,i)=>subject.add(new Option(o.subject,i)));
    kind.add(new Option('Ölçüme göre çalışma',-1));
    categories.forEach((v,i)=>kind.add(new Option(v,i)));
    start.type='date';start.min=today();start.max=shifted(today(),365);start.value=weekStart>today()?weekStart:today();
    const focus=window.KRShare?.studyFocus?.(s,trackOf(s),weekStart);
    const use=field('Anket önerisini görevlere ekle','input'),include=field('Veli taslağına ders sonuçlarını ekle','input');
    use.type=include.type='checkbox';use.style.width=include.style.width='auto';use.disabled=!focus;
    card.append(html('p',focus?dateFmt(weekStart)+' haftası · '+focus.name+' · '+focus.question+' Bu yöntemi seçilen derste denemeyi öğrenciyle kararlaştırın.':'Seçili hafta için anketten bir çalışma önerisi yok. Ders kayıtlarıyla devam edebilirsiniz.'));
    const view=html('div');card.append(controls,view);
    function draw(){
      view.replaceChildren();
      const o=options[subject.selectedIndex];
      if(!start.value||!start.checkValidity()){view.append(html('p','Bugünden itibaren bir yıl içinde bir tarih seçin.'));return}
      const jobs=supportPlan(s,o,start.value,Number(kind.value)),end=jobs[2].date;
      if(focus&&use.checked){
        const tips=[focus.action,focus.goal,'Bu hafta hangi yöntem işine yaradı? Bir örnek göster.'];
        jobs.forEach((job,i)=>{
          job.check=tips[i]+' '+job.check;
          job.studyGuide[0]=job.check;
        });
      }
      const check='Başlamadan önce aynı konudan beş soruyu yardım almadan çöz ve doğru sayını kaydet. Kontrol günü aynı konudan beş yeni soru çöz. En az dört doğruya bağımsız ulaştıysan bir hafta sonra tekrar et. Aksi durumda zorlandığın adımı öğretmeninle yeniden çalış.';
      const evidence=o.lines.join(' · ');
      view.append(html('strong','Çalışmanın dayanağı'),html('p',evidence),html('p','Öğrenciye sor · Bu derste ilk hangi adımda zorlanıyorsun? Bir örnek gösterebilir misin?'));
      const lines=jobs.map(t=>dateFmt(t.date)+' · '+t.minutes+' dk · '+t.check);
      jobs.forEach((t,i)=>{
        const load=s.tasks.filter(x=>same(x,s)&&x.date===t.date).reduce((n,x)=>n+x.minutes,0);
        view.append(html('p',lines[i]+' (Mevcut plan '+load+' dk)'));
      });
      view.append(html('p',check,'kcw-note'));
      const duplicate=s.tasks.some(t=>same(t,s)&&t.supportKey===scores.key(o.subject)&&t.date>=start.value&&t.date<=end);
      const problem=duplicate?'Bu derste seçilen tarih aralığında destek görevi var. Haftalık planı kontrol edin.':reviewBlock(s,jobs);
      if(problem)view.append(html('p',problem));
      else view.append(button('3 görevi plana ekle · 35 dk',()=>{
        if(active()!==s||reviewBlock(s,jobs))return;
        s.tasks.push(...jobs.map(t=>({...t,id:uid()})));
        if(!save()){s.tasks.splice(-jobs.length);return}
        weekStart=monday(start.value);go(0);say('Destek görevleri eklendi. Kontrol günü '+dateFmt(end)+'.');
      },'kcw-primary'));
      const strategy=Number(kind.value)>=0?['bir örneği kendi sözleriyle anlatmasını','işlem sonucunu farklı bir yoldan kontrol etmesini','soruda ne istendiğini anlatmasını','soruları hangi sırayla çözdüğünü anlatmasını'][Number(kind.value)]:'bir sorunun çözümünü kendi sözleriyle anlatmasını';
      const draft=html('textarea');draft.rows=6;draft.style.width='100%';
      draft.value=(current==='demo'?'ÖRNEK · ':'')+'Sayın Velimiz, '+dateFmt(start.value)+' – '+dateFmt(end)+' arasında '+o.subject+' dersi için üç kısa çalışma öneriyorum. İlk gün 10, üçüncü gün 15 ve son gün 10 dakika ayırmak yeterli. Çocuğunuzdan '+strategy+' isteyebilirsiniz. Zorlandığında “Hangi adımı birlikte inceleyelim?” diye sorun. Son gün beş yeni soruda hangi yöntemin işe yaradığını birlikte değerlendirelim.';
      const results=o.lines.filter(line=>!line.startsWith('Açık hata kaydı'));
      if(include.checked&&results.length)draft.value+='\n\nDers kayıtları · '+results.join(' · ')+'.';
      draft.value+='\n\nHafta sonunda beş sorudan kaçını yardım almadan çözdüğünü ve kendi başına yapabildiği bir adımı not edebilirsiniz. Bir sonraki görüşmede bu örnek üzerinden ilerleyelim.';
      const label=html('label','Veli mesajı · Düzenlenebilir taslak');label.append(draft);
      const approval=html('label','Mesajı ve alıcıyı kontrol ettim'),box=html('input');box.type='checkbox';box.style.width='auto';approval.prepend(box);
      const status=html('p');status.setAttribute('role','status');
      const copy=button('Veli mesajını kopyala',async()=>{
        if(!box.checked||!draft.value.trim())return;
        try{await navigator.clipboard.writeText(draft.value);status.textContent='Kopyalandı. Mesaj gönderilmedi.'}
        catch{draft.focus();draft.select();status.textContent='Seçili mesajı elle kopyalayabilirsiniz.'}
      });
      copy.disabled=true;box.onchange=()=>{copy.disabled=!box.checked||!draft.value.trim()};
      draft.oninput=()=>{box.checked=false;copy.disabled=true;status.textContent=''};
      view.append(label,approval,copy,status);
    }
    subject.onchange=()=>{kind.value=String(options[subject.selectedIndex].kind);draw()};
    use.onchange=include.onchange=kind.onchange=start.onchange=draw;subject.onchange();
  }
  function reports(p,s) {
    p.append(html('h3','Raporlar'),html('p','Paylaşmadan önce doğru öğrenciyi ve rapor içeriğini kontrol edin.'));
    const choices=html('div','','kcw-row');
    const templates={
      'Destek değerlendirmesi':()=>['Öğrenci kodu · '+s.code+' · '+trackOf(s),'Karşılaştırmalar gözlemseldir. Yazılılarda kayıt tarihi esas alınır.',...(impactPlans(s).length?impactPlans(s).map(x=>impactLines(s,x).join('\n')):['Destek planı bulunmuyor.'])].join('\n\n'),
      'Öğrenci planı':()=>academic(s)+'\n'+weekly(s).filter(t=>t.check).map(t=>`${t.topic}: ${t.check}`).join('\n')+'\n\n'+scores.lines(scores.analyze(s.assessments)).join('\n'),
      'Koç takip notu':()=>academic(s)+'\n\n'+s.findings.map(f=>[f.subject,f.topic,f.kind,f.evidence].filter(Boolean).join(' · ')).join('\n')+'\n\n'+s.meetings.map(m=>[dateFmt(m.date),m.planned,m.realized,m.barrier,m.adjust,m.decision].filter(Boolean).join(' · ')).join('\n'),
      'Veli akademik özeti':()=>familyWeek(s)
    };
    const view=html('div',''); view.hidden=true;view.dataset.impactPreview='yes';
    for(const [name,template] of Object.entries(templates)) {
      choices.append(button(name+' önizle',()=>{
        reportText=(current==='demo'?'ÖRNEK VERİ\n':'')+name.toLocaleUpperCase('tr')+'\n\n'+template();
        view.hidden=false; view.replaceChildren(html('pre',reportText));
        if(name==='Veli akademik özeti') {
          const confirmation=html('label','Paylaşılacak akademik özeti kontrol ettim');
          const box=document.createElement('input'); box.type='checkbox'; box.style.width='auto'; box.style.justifySelf='start';
          const copy=button('Onayla ve kopyala',async()=>{
            try { await navigator.clipboard.writeText(reportText);say('Veli özeti kopyalandı. Otomatik gönderilmedi.'); }
            catch (_) { say('Pano erişilemedi. Önizlemedeki metni elle kopyalayabilirsiniz.'); }
          });
          copy.disabled=true; box.addEventListener('change',()=>{copy.disabled=!box.checked;});
          confirmation.prepend(box); view.append(confirmation,copy);
        }
        view.append(button('Yazdır / PDF',()=>{
          const sheet=html('div',reportText,'kcw-print'); sheet.hidden=true; document.body.append(sheet);
          document.body.classList.add('kcw-printing');
          try {window.print();} finally {sheet.remove(); document.body.classList.remove('kcw-printing');}
        }));
      }));
    }
    p.append(choices,view);
    supportCard(p,s);
    progressSheet(p,s);
  }
  $('add').addEventListener('click',()=>{$('student-form').hidden=false;$('student-form').elements.code.focus();});
  $('cancel-student').addEventListener('click',()=>{$('student-form').hidden=true;});
  $('student-form').addEventListener('submit',e=>{
    e.preventDefault();
    const code=e.currentTarget.elements.code.value.trim().toUpperCase();
    if(!window.KRStudentCode.valid(code)){say(window.KRStudentCode.message);return;}
    if(records.some(s=>s.code===code)){say('Bu kod zaten var.');return;}
    const s=newStudent(code);records.push(s);
    e.currentTarget.reset();e.currentTarget.hidden=true;select(s.id);update('Öğrenci dosyası bu cihazda oluşturuldu.');
  });
  $('demo').addEventListener('click',()=>{
    if(!demo){
      demo=newStudent('ORNEK-8A-01');demo.id='demo';
      window.KRPro.seed(demo,api());
      const sample=supportPlan(demo,{subject:'Matematik',topic:'Kesirler'},shifted(today(),-14),1);
      sample.forEach((t,i)=>demo.tasks.push({...t,id:uid(),done:true,...(i===2?{supportBase:2,supportScore:4,supportRecall:3}: {})}));
      demo.findings.push({id:uid(),subject:'Matematik',topic:'Kesirlerde payda eşitleme',kind:'İşlem hatası',evidence:'Örnek denemede 5 sorunun 3’ünde payda eşitleme hatası.'});
      demo.meetings.push({date:date(),nextDate:shifted(today(),7),decision:'Sonraki görüşmede kısa yoklamayı birlikte gözden geçir.',adjust:'Mevcut hedefi sürdür',confirmed:false});
    }
    select('demo');say('Örnek kayıtlar kurgusaldır ve kalıcı olarak saklanmaz.');
  });
  $('setgroup').onclick=()=>{
    const s=active();if(!s)return;
    const value=$('group').value.trim().toLocaleUpperCase('tr-TR').replace(/\s*[-/]\s*|\s+/g,'/');
    if(!/^(?:[1-9]|1[0-2])(?:\/[A-ZÇĞİÖŞÜ0-9]{1,8})?$/.test(value)&&value!=='GENEL'){say('Sınıfı 8/A, 8 veya Genel biçiminde yazın.');return}
    const prev=s.className;s.className=value==='GENEL'?'Genel':value;
    if(!save()){s.className=prev;return}
    render();say('Sınıf güncellendi. Sınav grubu değişmedi.');
  };
  $('roster').addEventListener('change',e=>select(e.target.value));
  $('delete').addEventListener('click',()=>{
    const s=active();if(!s||current==='demo'||!confirm(s.code+' kodlu yerel koçluk dosyası silinsin mi?'))return;
    window.krForgetPlan?.(s.code);records=records.filter(r=>r.id!==s.id);select(records[0]?.id||null);update('Yerel dosya silindi.');
  });
  host.querySelectorAll('[data-kcw-tab]').forEach(b=>b.addEventListener('click',()=>{tab=+b.dataset.kcwTab;edit='';reportText='';render();}));
  $('plan').onclick=()=>go(4);
  $('track').onchange=e=>{
    const s=active();if(!s)return;
    s.firstTrack ||= trackOf(s);
    s.byTrack=s.byTrack||{};
    s.byTrack[s.track||'LGS']={rows:s.assessments||[],dates:s.assessmentExamDates||{}};
    s.track=e.target.value;
    s.assessments=s.byTrack[s.track]?.rows||window.krPreviousRows?.(s.code,s.track)||[];
    s.assessmentExamDates=s.byTrack[s.track]?.dates||{};
    edit='';reportText='';window.krPlanSync?.(s.code,s.track,true);update('Sınav grubu değişti. Önceki grubun ölçümleri korundu.');
  };
  window.krAcademicFile=(code,track,rows)=>{
    const s=records.find(r=>r.code===code);
    if(!s||(s.track||'LGS')!==track)return null;
    if(rows===undefined)return scores.normalize(s.assessments);
    const prev=s.assessments;
    s.assessments=scores.normalize(rows);s.assessmentExamDates=Object.fromEntries(s.assessments.filter(r=>r.net!=null).map(r=>['ders:'+scores.key(r.subject),today()]));
    capture(s);
    try{localStorage.setItem(KEY,JSON.stringify(records));}catch(_){s.assessments=prev;return false;}
    if(active()===s){reportText='';render();}
    return true;
  };
  function go(i){tab=i;edit='';render();$('pane').scrollIntoView({block:'start'});}
  window.krAcademicDesk={
    list:()=>records.map(({code,className})=>({code,className})),
    open(code,group){
      let student=records.find(s=>s.code.toUpperCase()===code);
      if(!student){student=newStudent(code);student.className=group;records.push(student);if(!save()){records.pop();throw Error('Koçluk dosyası yazılamadı')}}
      select(student.id);
    },
    go,active
  };
  function api(){return {s:active(),records,demo:current==='demo',weekStart,weekly,today,shifted,monday,uid,say,go,save,update,select,render,scores,done,planned,dateFmt,trackOf,same,ordered,
    changeWeek:w=>{weekStart=w;go(0);}};}
  document.getElementById('tryplan').onclick=()=>{$('demo').click();go(4);};
  document.getElementById('stName').onchange=e=>{
    const code=e.target.value.trim().toUpperCase();
    const existing=records.find(r=>r.code===code);
    if(existing)select(existing.id);
    else if(window.KRStudentCode.valid(code)&&confirm('Yeni öğrenci dosyası açılsın mı?')){
      const s=newStudent(code);records.push(s);select(s.id);save();
    }else {render();if(!window.KRStudentCode.valid(code))say(window.KRStudentCode.message);return;}
    go(4);
  };
  window.addEventListener('storage',e=>{if(e.key===KEY){host.inert=true;alert('Başka sekmede dosya değişti. Güncel kayıtları görmek için sayfayı yenileyin.');}});
  if(window.KRAcademicRoster){
    const importApi={
      exists:code=>records.some(s=>s.code===code),
      import:rows=>{
        if(host.inert)return false;
        const next=records.slice();let count=0;
        for(const row of rows){
          const existing=next.find(s=>s.code===row.code);
          if(existing){if(existing.className&&existing.className!=='Genel'&&row.className!=='Genel'&&existing.className!==row.className){say('Aynı öğrenci kodu başka bir sınıfta kayıtlı. Kodu kontrol edin.');return false;}continue;}
          const s=newStudent(row.code);s.className=row.className;
          s.track=/^8(?:\/|$)/.test(row.className)?'LGS':'ARA';
          s.assessments=scores.normalize(row.rows);capture(s);next.push(s);count++;
        }
        try{localStorage.setItem(KEY,JSON.stringify(next));}catch(_){say('Öğrenciler kaydedilemedi.');return false;}
        records=next;if(rows.length)select(records.find(s=>s.code===rows[0].code).id);return count;
      },
      grades:rows=>{
        if(host.inert)return false;
        const next=JSON.parse(JSON.stringify(records));
        for(const row of rows){
          const s=next.find(x=>x.code===row.code);if(!s)return false;
          const old=scores.normalize(s.assessments).find(x=>scores.key(x.subject)===scores.key(row.subject));
          s.assessments=scores.normalize([...scores.normalize(s.assessments).filter(x=>scores.key(x.subject)!==scores.key(row.subject)),{...old,subject:row.subject,grade:row.grade}]);
          capture(s);
        }
        try{localStorage.setItem(KEY,JSON.stringify(next));}catch(_){say('Notlar kaydedilemedi.');return false;}
        records=next;reportText='';if(active()&&current!=='demo')window.krPlanSync?.(active().code,active().track||'LGS',false);
        render();return true;
      }
    };
    const holder=html('div','');host.insertBefore(holder,$('status'));
    window.KRAcademicRoster.mount(holder,importApi);
    $('pick').onclick=()=>{const panel=document.getElementById('kcw-import-panel');panel.open=true;panel.scrollIntoView({block:'start'});};
  }
  // Names, school numbers and the private link stay outside academic storage.
  window.KRFamilyCard=(code,invite)=>{
    const matches=records.filter(s=>s.code===code&&s.parentInvite===invite);
    if(!invite||matches.length!==1||host.inert)return '';
    const s=matches[0],start=monday(today()),end=shifted(start,6);
    const tasks=s.tasks.filter(t=>same(t,s)&&t.date>=start&&t.date<=end);
    if(!tasks.length)return '';
    const finished=tasks.filter(t=>t.done),days=new Set(finished.map(t=>t.date)).size;
    const mins=items=>items.reduce((n,t)=>n+(Number(t.minutes)||0),0);
    return [dateFmt(start)+' – '+dateFmt(end),'Tamamlanan görevler · '+finished.length+' / '+tasks.length,
      'Tamamlanan görevlerin planlanan süresi · '+mins(finished)+' / '+mins(tasks)+' dk',
      'Görev tamamlanan gün · '+days,
      days?'Bu hafta hangi çalışma yönteminin işe yaradığını birlikte konuşabilirsiniz.':'İlk çalışma için birlikte kısa ve uygun bir zaman seçebilirsiniz.'
    ].join('\n');
  };
  function prepareVeli(code,v,invite){
    const index=records.findIndex(x=>x.code===code),existing=records[index];
    if(host.inert||!window.KRStudentCode.valid(code)||!invite)throw Error('Kod veya çalışma alanı geçersiz.');
    if(existing&&((existing.parentInvite&&existing.parentInvite!==invite)||(existing.track&&existing.track!=='LGS')||(existing.className&&existing.className!=='Genel'&&existing.className!==v.cls)))throw Error('Öğrenci kodu, sınıf veya davet eşleşmiyor.');
    if(records.some(x=>x.parentInvite===invite&&x.code!==code))throw Error('Davet başka bir dosyada.');
    const s=existing?structuredClone(existing):newStudent(code);
    const changes=[],checks=[];
    if(existing&&!existing.parentInvite)checks.push('Mevcut dosya ilk kez bu veli kaydıyla eşleşecek.');
    s.track='LGS';s.className=v.cls;s.parentInvite=invite;
    const db=((s.studio??={}).LGS??={exams:[],goals:{},habits:{}});
    const signature=e=>JSON.stringify([e.date,e.net,e.parts?.map(p=>[p.subject,p.total,p.net,p.d,p.y])]);
    const incoming=v.exams.map(e=>({id:uid(),date:e.date,net:e.net,parts:e.parts.map(({subject,total,d,y,b,net})=>({subject,total,d,y,b,net})),partial:false,mode:'LGS',fromParent:true}));
    const lastExam=()=>db.exams.filter(e=>e.mode==='LGS'&&!e.partial).slice().sort((x,y)=>x.date.localeCompare(y.date)).at(-1);
    const before=lastExam(),beforeSig=before?signature(before):null;
    for(const date of new Set(incoming.map(e=>e.date))){
      const old=db.exams.filter(e=>e.mode==='LGS'&&!e.partial&&e.date===date);
      const fresh=incoming.filter(e=>e.date===date&&!old.some(x=>signature(x)===signature(e)));
      if(!fresh.length)continue;
      const previous=old.filter(e=>e.fromParent);
      if(previous.length===1&&incoming.filter(e=>e.date===date).length===1){
        checks.push(dateFmt(date)+' · Veli denemesi güncellenecek ('+previous[0].net+' → '+fresh[0].net+' net).');
        Object.assign(previous[0],fresh[0],{id:previous[0].id});
      }else{
        if(old.length||fresh.length>1)checks.push(dateFmt(date)+' · Aynı tarihte farklı sonuçlar var. Ayrı deneme olarak eklenir.');
        db.exams.push(...fresh);
        changes.push(dateFmt(date)+' · '+fresh.length+' yeni deneme');
      }
    }
    db.exams.sort((x,y)=>x.date.localeCompare(y.date));
    const map=new Map(scores.normalize(s.assessments).map(r=>[scores.key(r.subject),r]));
    s.parentFields??=[];
    function apply(subject,field,value){
      const key=scores.key(subject),r=map.get(key)||{subject};
      const old=s.parentFields.find(o=>scores.key(o.subject)===key&&o.field===field);
      if(r[field]===value||old?.value===value)return;
      const label=subject+' · '+({grade:'Yazılı',net:'Net',total:'Soru'})[field]+' '+(r[field]??'—')+' → '+value;
      if(r[field]!=null)checks.push(label);else changes.push(label);
      if(old)old.value=value;else s.parentFields.push({subject,field,before:r[field]??null,value});
      r[field]=value;map.set(key,r);
    }
    s.parentYears??=[null,null,null];
    (v.years||[]).forEach((value,i)=>{
      const prev=s.parentYears[i];
      if(!Number.isFinite(value)||prev===value)return;
      (prev==null?changes:checks).push((6+i)+'. sınıf yıl sonu '+(prev??'—')+' → '+value);
      s.parentYears[i]=value;
    });
    s.parentGrades??=[];
    for(const g of v.grades){
      if(!g.values.some(Number.isFinite))continue;
      const prior=s.parentGrades.find(x=>scores.key(x.subject)===scores.key(g.subject));
      const values=g.values.map((n,i)=>n??prior?.values[i]??null);
      if(prior&&JSON.stringify(prior.values)===JSON.stringify(values))continue;
      if(prior){
        values.forEach((n,i)=>{if(prior.values[i]!=null&&prior.values[i]!==n)checks.push(g.subject+' · '+(i+1)+'. not '+prior.values[i]+' → '+n)});
        prior.values=values;
      }else s.parentGrades.push({subject:g.subject,values});
      changes.push(g.subject+' · '+values.filter(Number.isFinite).length+' yazılı kaydı');
      apply(g.subject,'grade',values.filter(Number.isFinite).at(-1));
    }
    const last=lastExam();
    if(last?.fromParent&&signature(last)!==beforeSig){
      for(const part of last.parts){apply(part.subject,'net',part.net);apply(part.subject,'total',part.total)}
    }
    if(map.size>40||s.parentGrades.length>40)throw Error('Ders sınırı aşıldı.');
    s.assessments=scores.normalize([...map.values()]);
    return {index,s,changes,checks};
  }
  window.KRVeliImport=(code,v,invite,bulk=false)=>{
    const {index,s,changes,checks}=prepareVeli(code,v,invite);
    if(index>=0&&!changes.length&&!checks.length){
      if(bulk)return 'same';
      select(s.id);say('Bu sonuçlar zaten kayıtlı. Mevcut dosya açıldı.');return true;
    }
    if(bulk&&checks.length)return 'review';
    if(!bulk&&!confirm([code+' · '+s.className,'Önceki kayıtlardaki boş bırakılan notlar korunur.',...checks,...changes,'Bu değişiklikler kaydedilsin mi?'].join('\n')))return false;
    capture(s);
    const next=records.slice();if(index<0)next.push(s);else next[index]=s;
    const serialized=JSON.stringify(next);
    localStorage.setItem(KEY,serialized);
    if(localStorage.getItem(KEY)!==serialized)throw Error('Kayıt doğrulanamadı.');
    records=next;
    if(!bulk){select(s.id);say('Sonuçlar kaydedildi. Yazılı geçmişi Rapor ve karne bölümünde.');host.scrollIntoView({block:'start'})}
    return true;
  };
  window.KRVeliRefresh=()=>{if(!active()&&records.length)select(records[0].id);else render()};
  window.addEventListener('pageshow',drawPriorities);
  let priorityDay=today();
  setInterval(()=>{if(today()!==priorityDay){priorityDay=today();drawPriorities()}},60000);
  if(records.length) select(records[0].id);
  else render();
})();


