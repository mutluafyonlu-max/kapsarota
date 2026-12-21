(() => {
 'use strict';
 const $ = id => document.getElementById(id);
 const make = (name, label, cls) => {
   const el = document.createElement(name);
   if (label !== undefined) el.textContent = label;
   if (cls) el.className = cls;
   return el;
 };
 const button = (label, onClick, cls) => {
   const b = make('button',label,cls);
   b.type = 'button';
   b.addEventListener('click',onClick);
   return b;
 };
 const subjects = ['Türkçe','İnkılap tarihi','Din kültürü','Yabancı dil','Matematik','Fen bilimleri'];
 const limits = [20,10,10,10,20,20], key = 'kr.okul.atolye.lgs.v1';
 const today = new Date();
 const iso = d => [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 const dateLabel = d => d.split('-').reverse().join('.');
 const validDate = d => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) && d >= '1900-01-01' && Number.isFinite(Date.parse(d)) && new Date(d).toISOString().slice(0,10) === d;
 const validPair = (v,i) => Array.isArray(v) && v.length===2 && v.every(n=>Number.isInteger(n)&&n>=0) && v[0]+v[1]<=limits[i];
 const validExam = e => e && validDate(e.date) && Array.isArray(e.s) && e.s.length===6 && e.s.every(validPair);
 const total = a => a.reduce((s,n)=>s+n,0);
 // Carry integer thirds through each calculation. Round only when displaying the result.
 const net = (e,i=-1) => total(e.s.map(([d,w],j) => i===-1 || j===i ? d*3-w : 0));
 const fmt = n => (n/3).toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2});
 const delta = n => (n>0?'+':'')+fmt(n);
 let entries=[], editing=null, example=false;
 function message(s) { $('error').textContent=s; }
 function loadLocal(){
   try {
     const saved = localStorage.getItem(key);
     if(saved===null) return;
     const parsed=JSON.parse(saved);
     if(!Array.isArray(parsed)||!parsed.every(validExam))throw Error();
     entries=parsed.map(e=>({date:e.date,s:e.s})).sort((a,b)=>a.date.localeCompare(b.date));
     $('remember').checked=true;
   } catch {message('Yerel kayıt okunamadı. Bu sayfada kaydetmeden çalışabilirsiniz.');}
 }
 function save(){
   if(!$('remember').checked)return;
   try{localStorage.setItem(key,JSON.stringify(entries));}
   catch{message('Tarayıcı kaydı güncellenemedi. Sayfayı kapatmadan CSV kopyası indirin.');}
 }
 $('remember').addEventListener('change',()=>{
   message('');
   if($('remember').checked){save();return;}
   try{localStorage.removeItem(key);}
   catch{$('remember').checked=true;message('Tarayıcı kopyası silinemedi. Tarayıcınızın site verisi ayarlarını kontrol edin.');}
 });
 const rows=subjects.map((s,i)=>{
   const option=make('option',s);option.value=String(i);$('subject').append(option);
   const tr=make('tr'),head=make('th',s),blank=make('td','—');
   head.scope='row';head.append(make('small',limits[i]+' soru'));tr.append(head);
   const inputs=['doğru','yanlış'].map((label,k)=>{
     const td=make('td'),inp=make('input');
     inp.type='number';inp.min='0';inp.max=String(limits[i]);inp.step='1';inp.required=true;inp.inputMode='numeric';
     inp.id='score-'+i+'-'+k;
     inp.setAttribute('aria-label',s+' '+label+' sayısı');
     inp.addEventListener('input',()=>{message('');refresh();});
     td.append(inp);tr.append(td);return inp;
   });
   tr.append(blank);$('scores').append(tr);
   function refresh(){
     const pair=inputs.map(input=>input.valueAsNumber);
     const full=inputs.every(input=>input.value!=='');
     const invalid=full&&!validPair(pair,i);
     tr.classList.toggle('bad',invalid);
     const msg=invalid?s+' için toplam en fazla '+limits[i]+' olabilir. Negatif veya kesirli sayı girmeyin.':'';
     inputs.forEach(el=>el.setCustomValidity(msg));
     blank.textContent=invalid?'!':full?String(limits[i]-total(pair)):'—';
     return pair;
   }
   return {inputs,refresh};
 });
 function reset(){
   editing=null;
   $('formTitle').textContent='Yeni deneme';$('add').textContent='Grafiğe ekle';$('reset').textContent='Formu temizle';
   $('date').value=iso(today);
   rows.forEach(r=>{r.inputs.forEach(t=>t.value='');r.refresh();});
   message('');
 }
 $('exam').addEventListener('reset',ev=>{ev.preventDefault();reset();});
 $('exam').addEventListener('invalid',ev=>{
   const label=ev.target.getAttribute('aria-label')||'Deneme tarihi';
   message(label+' alanını kontrol edin. '+(ev.target.validity.customError?ev.target.validationMessage:'Tüm alanları geçerli değerlerle doldurun.'));
 },true);
 $('exam').addEventListener('submit',ev=>{
   ev.preventDefault();
   const item={date:$('date').value,s:rows.map(r=>r.refresh())};
   if(!validExam(item)){message('Tarihi ve her dersin doğru ve yanlış sayılarını kontrol edin.');return;}
   if(editing===null && entries.some(e=>e.date===item.date && JSON.stringify(e.s)===JSON.stringify(item.s)) && !confirm('Bu tarih ve sonuçlarla bir kayıt var. Aynı sonuçları yeniden eklemek istiyor musunuz?'))return;
   if(editing===null)entries.push(item);else entries[editing]=item;
   entries.sort((a,b)=>a.date.localeCompare(b.date));
   reset();save();render();
   if(matchMedia('(max-width:790px)').matches)$('report').scrollIntoView({block:'start'});
 });
 function edit(i){
   const e=entries[i];reset();editing=i;
   $('formTitle').textContent=(i+1)+'. denemeyi düzenle';
   $('add').textContent='Güncelle';$('reset').textContent='Vazgeç';
   $('date').value=e.date;
   e.s.forEach((pair,j)=>{pair.forEach((n,k)=>rows[j].inputs[k].value=n);rows[j].refresh();});
   $('exam').scrollIntoView({block:'start'});$('date').focus({preventScroll:true});
 }
 $('clear').onclick=()=>{
   if(!confirm('Tüm denemeler silinsin mi?'))return;
   entries=[];reset();save();render();
 };
 const examples = [
   [[12,6],[7,3],[9,0],[5,3],[8,9],[13,6]],
   [[14,5],[7,2],[8,1],[7,2],[12,6],[14,4]],
   [[15,3],[8,2],[9,1],[8,1],[11,6],[16,3]]
 ].map((s,i)=>{const d=new Date(today);d.setDate(d.getDate()-7*(2-i));return {s,date:iso(d)};});
 $('demo').onclick=()=>{
   example=!example;
   $('demo').textContent=example?'Örnekten çık':'Örnekle dene';
   $('exam').querySelectorAll('input,button:not(#demo)').forEach(el=>el.disabled=example);
   render();
 };
 function plot(list,i){
   const chart=$('chart');chart.replaceChildren();
   const data=list.slice(-10), values=data.map(e=>net(e,i));
   const min=Math.min(0,...values),max=Math.max(3,...values);
   const svgNS='http://www.w3.org/2000/svg',svg=document.createElementNS(svgNS,'svg');
   const width=Math.max(420,values.length*82+45),height=212;
   svg.setAttribute('viewBox','0 0 '+width+' '+height);svg.setAttribute('role','img');
   svg.setAttribute('aria-label',values.map((n,j)=>dateLabel(data[j].date)+' tarihinde '+fmt(n)+' net').join(', '));
   svg.style.minWidth=width>500?width+'px':'0';
   function draw(tag,attrs,txt){
     const a=document.createElementNS(svgNS,tag);
     Object.entries(attrs).forEach(([k,v])=>a.setAttribute(k,v));
     if(txt!==undefined)a.textContent=txt;svg.append(a);
   }
   const X=j=>values.length===1?width/2:46+j*(width-92)/(values.length-1);
   const Y=n=>38+(max-n)*126/(max-min);
   const label=(x,y,t,col,size=16)=>draw('text',{x,y,'text-anchor':'middle','font-size':size,'font-weight':650,fill:col},t);
   [0,0.5,1].forEach(f=>draw('line',{x1:20,x2:width-20,y1:38+126*f,y2:38+126*f,stroke:'#ebe1e6'}));
   draw('line',{x1:20,x2:width-20,y1:Y(0),y2:Y(0),stroke:'#847685','stroke-dasharray':'4 3'});
   draw('polyline',{points:values.map((v,j)=>X(j)+','+Y(v)).join(' '),fill:'none',stroke:'#06655b','stroke-width':3});
   values.forEach((n,j)=>{
     draw('circle',{cx:X(j),cy:Y(n),r:5.5,fill:'#761c4c',stroke:'white','stroke-width':2});
     label(X(j),Y(n)-12,fmt(n),'#511335',17);
     label(X(j),191,dateLabel(data[j].date).slice(0,5),'#58485b',14);
   });
   chart.append(svg);chart.scrollLeft=chart.scrollWidth;
 }
 const topics = [
   ['Paragrafta anlam','Sözcükte anlam','Cümlede anlam','Yazım ve noktalama','Görsel yorumlama'],
   ['Kronoloji','Millî Mücadele','Atatürk ilkeleri','Dış politika'],
   ['Kavramlar','Kader inancı','Zekât ve sadaka','Din ve hayat'],
   ['Kelime bilgisi','Diyalog tamamlama','Okuduğunu anlama','Tablo okuma'],
   ['Çarpanlar ve katlar','Üslü ifadeler','Kareköklü ifadeler','Olasılık','Denklemler','Geometri'],
   ['Mevsimler ve iklim','DNA ve genetik kod','Basınç','Madde ve endüstri','Basit makineler']
 ];
 const tactics = {
   unknown:['Bir soruyu çözümü görmeden yeniden dene. Tıkandığın ilk adımı işaretle.','Aynı adımda durduysan konuyu, okuduğun cümleyi ve geçen süreyi ayrı ayrı kontrol et.'],
   topic:['Çözümde tanımadığın bir kavramı seç. Notlarından bakıp kendi cümlenle tanımla.','Kavramın kullanıldığı iki farklı örnek ve bir karşı örnek yaz.'],
   step:['Çözümünü satır satır karşılaştır. İlk farklı adımı başka renkle işaretle.','İki soruyu her satırda tek işlem veya çıkarım olacak şekilde çöz. Sonucu geri kontrol et.'],
   attention:['Soru kökünde cevabı değiştiren kelimeyi işaretle. Senden isteneni tek cümleyle yaz.','İki soru kökünü önce kendi sözlerinle anlat, sonra seçenekleri aç.'],
   time:['Boş bıraktığın soruyu süre tutmadan çöz. En çok zaman alan bölümü not et.','Üç benzer soruda süre tut. Takıldığın soruyu işaretleyip sona bırakmayı dene.'],
   keep:['Doğru çözdüğün bir soruyu seç. Her adımın nedenini söyle.','Aynı sorunun bir koşulunu değiştir. Cevabın nasıl değişeceğini tahmin edip kontrol et.']
 };
 subjects.forEach((s,i)=>{const option=make('option',s);option.value=String(i);$('weakLesson').append(option);});
 let focusIndex=-1, lastSource=null;
 function updateWeek(){
   const last=(example?examples:entries).at(-1);
   $('plan7').hidden=!last;
   if(!last){focusIndex=-1;lastSource=null;return;}
   const automatic=Number($('weakLesson').value)<0;
   const i=automatic?last.s.reduce((best,[d],j)=>d/limits[j]<last.s[best][0]/limits[best]?j:best,0):Number($('weakLesson').value);
   if(i!==focusIndex || lastSource!==last){
     focusIndex=i;lastSource=last;
     $('focusTopic').replaceChildren(...['Son denemeden seçtiğim soru',...topics[i]].map(t=>make('option',t)));
     $('mistake').value=last.s[i][0]===limits[i]?'keep':'unknown';
   }
   const topic=$('focusTopic').value, goal=$('schoolGoal').value, why=$('mistake');
   const [first,second]=tactics[why.value];
   const [d,w]=last.s[i];
   $('focusReport').textContent=(example?'Örnek plan · ':'')+goal+' · '+subjects[i]+' · '+topic+' · '+why.selectedOptions[0].textContent+
     ' — '+dateLabel(last.date)+' tarihli denemede '+fmt(net(last,i))+' net, '+w+' yanlış, '+(limits[i]-d-w)+' boş.';
   const goalAction=$('schoolGoal').selectedIndex===0?'Son iki denemendeki çalışma düzenini karşılaştır. İşine yarayan bir alışkanlığı takvimine ekle.':
     $('schoolGoal').selectedIndex===6?'Okul rehberlik servisiyle yerel tercih seçeneklerini ve yıl sonu çalışmalarını konuş.':
     'Hedeflediğin okul türünden bir okulu incele. İlgi duyduğun bir ders veya kulübü not et.';
   const days=[first,second,
     '“'+topic+'” için üç kısa soru seç. Cevaplarını kontrol edip ilk zorlandığın adımı yanlış kutuna ekle.',
     'İlk sorunun çözümünü kapat. Nasıl düşündüğünü bir arkadaşına veya kendine anlat.',
     'Başka bir kaynaktan iki benzer soru çöz. Önceki hatayı tekrarladın mı? Bunu bir cümleyle yaz.',
     goalAction,
     subjects[i]+' dersinden beş soruluk bir mini test yap. İlk gündeki soruya dön. Hangi adımı artık yardımsız yapabiliyorsun?'];
   $('weekList').replaceChildren(...days.map(t=>make('li',t)));
 }
 for(const id of ['schoolGoal','weakLesson','focusTopic','mistake'])$(id).onchange=updateWeek;
 $('printWeek').onclick=()=>window.print();
 document.querySelectorAll('[data-msg]').forEach(b=>b.onclick=async()=>{
   const el=$(b.dataset.msg);
   try {
     await navigator.clipboard.writeText(el.textContent);
     b.nextElementSibling.textContent='Kopyalandı. Göndermeden önce sınıfınıza göre düzenleyin.';
   } catch {
     const range=document.createRange();range.selectNodeContents(el);
     const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);
     b.nextElementSibling.textContent='Metni seçtik. Cihazınızın kopyala komutunu kullanın.';
   }
 });
 function metrics(last,previous){
   const table=make('table'),hdr=table.createTHead().insertRow(), body=table.createTBody();
   ['Son deneme','Doğru','Yanlış','Boş','Net','Fark'].forEach(t=>{const cell=make('th',t);cell.scope='col';hdr.append(cell);});
   let review=0;
   const blanks=[];
   last.s.forEach(([d,w],i)=>{
     const row=body.insertRow(),empty=limits[i]-d-w;
     const head=make('th',subjects[i]);head.scope='row';row.append(head);
     [d,w,empty,fmt(net(last,i)),previous?delta(net(last,i)-net(previous,i)):'—'].forEach(t=>row.append(make('td',t)));
     blanks.push(empty);
     if(d/limits[i]<last.s[review][0]/limits[review])review=i;
   });
   $('metrics').replaceChildren(table);
   const c=last.s[review];
   const tip=c[0]===limits[review]?'Tüm sorular doğru. Zorlandığın bir soruyu çözümüne bakmadan bir arkadaşına anlat.':
    subjects[review]+' testinde '+c[1]+' yanlış ve '+blanks[review]+' boş var. '+(blanks[review]>c[1]?'Boş bir soruyu süre tutmadan tekrar dene. Hangi adımda durduğunu işaretle.':'Bir yanlışı seç. Sorunun istediğini kendi sözlerinle yazıp çözümü kapatarak tekrar dene.');
   $('advice').textContent=tip;
 }
 function render(){
   updateWeek();
   const list=example?examples:entries, last=list.at(-1), prev=list.at(-2), i=Number($('subject').value);
   $('history').replaceChildren();$('metrics').replaceChildren();$('chart').replaceChildren();
   $('status').textContent='';$('advice').textContent='';
   $('historyArea').hidden=$('controls').hidden=!last;
   if(!last){
     $('chart').append(make('p','İlk denemeyi ekleyince derslerin netlerini göreceksiniz. İkinci denemeyle birlikte değişim grafiği ve ders farkları görünür.','empty'));
     return;
   }
   $('status').textContent=(example?'Örnek veriler · ':'')+dateLabel(last.date)+' · '+$('subject').selectedOptions[0].textContent+' '+fmt(net(last,i))+(prev?' · Önceki denemeye göre '+delta(net(last,i)-net(prev,i)):' · İlk deneme')+(list.length>10?' · Son 10 deneme':'');
   plot(list,i);metrics(last,prev);
   list.forEach((e,j)=>{
     const row=make('div',undefined,'log');
     row.append(make('span',(j+1)+'. '+dateLabel(e.date)+' · '+fmt(net(e))+' net'));
     if(!example){
       const change=button('Düzenle',()=>edit(j),'plain');
       const del=button('Sil',()=>{
         if(!confirm((j+1)+'. deneme silinsin mi?'))return;
         entries.splice(j,1);
         if(editing===j)reset();else if(editing!==null&&editing>j){editing--;$('formTitle').textContent=(editing+1)+'. denemeyi düzenle';}
         save();render();
       },'plain');
       change.setAttribute('aria-label',(j+1)+'. denemeyi düzenle');del.setAttribute('aria-label',(j+1)+'. denemeyi sil');row.append(change,del);
     }
     $('history').prepend(row);
   });
   $('clear').hidden=example;
 }
 $('subject').onchange=render;
 $('print').onclick=()=>window.print();
 $('backup').onclick=()=>{
   const lines=[['Tarih',...subjects.flatMap(s=>['doğru','yanlış','boş','net'].map(n=>s+' '+n)),'Toplam net']];
   (example?examples:entries).forEach(e=>lines.push([dateLabel(e.date),...e.s.flatMap(([d,w],i)=>[d,w,limits[i]-d-w,fmt(net(e,i))]),fmt(net(e))]));
   const link=make('a');link.href=URL.createObjectURL(new Blob(['\uFEFF'+lines.map(l=>l.join(';')).join('\r\n')],{type:'text/csv;charset=utf-8;'}));
   link.download=(example?'Ornek-':'')+'LGS-Denemeler.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000);
 };
 reset();loadLocal();render();
 function activity(id,questions,end){
   const host=$(id).querySelector('.activity');
   let index=0;
   function show(focus){
     host.replaceChildren();
     if(index===questions.length){
       const restart=button('Baştan dene',()=>{index=0;show(true);});
       const result=make('p',end,'answer');result.tabIndex=-1;host.append(result,restart);result.focus({preventScroll:true});return;
     }
     const [question,choices,expected,reasons]=questions[index];
     const problem=make('p',question,'problem');problem.tabIndex=-1;
     const feedback=make('p','','answer');feedback.setAttribute('role','status');
     const next=button(index===questions.length-1?'Etkinliği bitir':'Sonraki soru',()=>{index++;show(true);});
     next.hidden=true;
     host.append(make('p',(index+1)+' / '+questions.length,'round'),problem);
     const buttons=choices.map((s,k)=>{
       const b=button(s,()=>{
         buttons.forEach((el,j)=>el.setAttribute('aria-pressed',String(k===j)));
         const ok=k===expected;
         feedback.classList.toggle('again',!ok);
         feedback.textContent=(ok?'':'Tekrar düşün. ')+reasons[k];
         next.hidden=!ok;
       },'choice');
       b.setAttribute('aria-pressed','false');host.append(b);return b;
     });
     host.append(feedback,next);if(focus)problem.focus({preventScroll:true});
   }
   show(false);
 }
 activity('teneffus',[
   ['Yeni bir öğrenci oyunu izliyor. Ona nasıl seslenirsin?',['“Öyle bekleme, hemen gel!”','“Paslaşıyoruz. Sen de ister misin?”','“Sanırım oyun sevmiyorsun.”'],1,['Bu söz katılmak için baskı yaratabilir.','Karar vermesi için ona fırsat verdin. Şimdi cevabını bekle.','Ne istediğini sormadan karar vermiş oldun.']],
   ['Arkadaşın “Bugün oynamak istemiyorum.” dedi. Ne dersin?',['“Peki, istersen sonra görüşürüz.”','“Neden? Söylemek zorundasın.”','“Bir daha seni çağırmam.”'],0,['Cevabına saygı gösterdin. Başka bir gün tekrar davet edebilirsin.','İstemediğinde nedenini anlatmak zorunda değil.','Bu söz, bir sonraki daveti ceza gibi hissettirebilir.']],
   ['Oyuna katılmak istiyorsun. Tur henüz bitmedi. Hangi cümleyi seçersin?',['“Siz çıkın, sıra benim!”','“Şimdi oyunu baştan başlatın.”','“Yeni tur başlayınca ben de oynayabilir miyim?”'],2,['Sırayı nasıl paylaştıklarını sorabilirsin.','Diğerlerinin oyununu bitirmesini bekleyebilirsin.','Ne zaman katılmak istediğini açıkça söyledin.']],
   ['Bir grup her gün arkadaşınla alay ediyor. Nasıl yardım edebilirsin?',['“Bunu kimseye söylemeyelim.”','“İstersen öğretmenimize birlikte anlatalım.”','“Gidip onlarla tek başıma tartışırım.”'],1,['Böyle bir durumda güvendiğin bir yetişkinden yardım iste.','Yanında olduğunu söyledin. Tehlike varsa hemen bir yetişkine haber ver.','Tek başına karşılarına çıkmak güvenli olmayabilir.']]
 ],'Dört durumu tamamladın. Bugün kullanabileceğin bir davet cümlesini kendi sözlerinle söyle.');
 function pattern(cards,n){
   const sequence=Array.from({length:n},(_,j)=>cards[j%cards.length]);
   const opts=[...new Set(cards)],answer=cards[n%cards.length];
   return ['İlk '+cards.length+' kart aynı sırayla tekrarlanıyor. '+sequence.join(' · ')+' · ?',opts,opts.indexOf(answer),opts.map(o=>o===answer?'Evet. “'+cards.join(', ')+'” grubu tekrarlandığı için sırada '+answer+' var.':'İlk '+cards.length+' kartı bir grup gibi oku. Sonra en başa dön.')];
 }
 activity('oruntu',[
   pattern(['Ay','Gün'],5),pattern(['Elma','Armut','Armut'],6),pattern(['Sarı','Mor','Mavi'],8),
   pattern(['Kuş','Taş','Kuş','Dal'],7),
   ['Her adımda 2 ekleniyor. 3, 5, 7, 9, … Sırada ne var?',['10','11','12'],1,['9’a yalnızca 1 ekledin.','9 ile 2’yi toplarsan 11 bulursun.','9’dan 12’ye gitmek için 3 eklemek gerekir.']]
 ],'Beş soruyu tamamladın. Şimdi kendi üç kartlık örüntünü oluştur. Bir arkadaşın sıradaki kartı bulabilir mi?');
})();
