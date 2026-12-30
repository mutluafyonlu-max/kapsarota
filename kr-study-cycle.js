/* KapsaRota • Personal study cycle. No network or identity fields. */
window.KRStudyCycle=(()=>{
'use strict';
const banks={
 LGS:{
 'Matematik':'Çarpanlar ve katlar|Üslü ifadeler|Kareköklü ifadeler|Veri analizi|Olasılık|Cebir ve özdeşlikler|Doğrusal denklemler|Eşitsizlikler|Üçgenler|Eşlik ve benzerlik|Dönüşüm geometrisi|Geometrik cisimler',
 'Türkçe':'Sözcükte anlam|Cümlede anlam|Paragraf ve çıkarım|Sözel mantık|Grafik ve görsel okuma|Fiilimsiler|Cümlenin ögeleri|Cümle türleri|Yazım ve noktalama|Anlatım bozukluğu',
 'Fen Bilimleri':'Mevsimler ve iklim|DNA ve genetik kod|Basınç|Madde ve endüstri|Basit makineler|Enerji dönüşümleri|Elektrik yükleri',
 'İnkılap Tarihi':'Bir kahraman doğuyor|Millî uyanış|Millî mücadele|Atatürkçülük|Demokratikleşme|Dış politika|Atatürk sonrası',
 'Din Kültürü':'Kader inancı|Zekât ve sadaka|Din ve hayat|Hz. Muhammed’in örnekliği|Kur’an ve özellikleri',
 'İngilizce':'Friendship|Teen Life|In the Kitchen|On the Phone|The Internet|Adventures|Tourism|Chores|Science|Natural Forces'},
 TYT:{
 'Türkçe':'Sözcük ve cümle anlamı|Paragraf|Ses bilgisi|Yazım|Noktalama|Sözcük türleri|Fiiller|Cümle bilgisi|Anlatım bozukluğu',
 'Matematik':'Temel kavramlar|Sayı basamakları|Bölünebilme|Rasyonel sayılar|Eşitsizlikler|Mutlak değer|Üslü ve köklü ifadeler|Denklemler|Oran ve orantı|Problemler|Kümeler|Mantık|Fonksiyonlar|Olasılık|İstatistik|Üçgenler|Çokgenler|Çember|Katı cisimler',
 'Fizik':'Madde|Hareket|Kuvvet ve enerji|Isı ve sıcaklık|Basınç|Elektrik|Dalgalar|Optik',
 'Kimya':'Atom|Periyodik sistem|Etkileşimler|Maddenin hâlleri|Kimyasal hesaplamalar|Karışımlar|Asit ve baz',
 'Biyoloji':'Canlıların yapısı|Hücre|Sınıflandırma|Bölünme|Kalıtım|Ekoloji',
 'Tarih':'İlk çağ|İslam tarihi|Türk devletleri|Osmanlı|Millî mücadele|Cumhuriyet',
 'Coğrafya':'Harita|İklim|Yer şekilleri|Nüfus|Bölgeler|Afetler',
 'Felsefe':'Bilgi|Varlık|Ahlak|Sanat|Din|Siyaset|Bilim',
 'Din Kültürü':'İnanç|İbadet|Ahlak|Din ve kültür'},
 AYT:{
 'Matematik':'Fonksiyonlar|Polinomlar|İkinci derece denklemler|Parabol|Trigonometri|Logaritma|Diziler|Limit|Türev|İntegral|Sayma ve olasılık|Analitik geometri|Çember ve daire',
 'Fizik':'Vektörler|Newton yasaları|Atışlar|Momentum|Tork|Elektrik ve manyetizma|Çembersel hareket|Dalga mekaniği|Modern fizik',
 'Kimya':'Modern atom|Gazlar|Çözeltiler|Tepkime enerjisi|Hız|Denge|Elektrokimya|Organik kimya',
 'Biyoloji':'İnsan sistemleri|Komünite ve popülasyon|Genden proteine|Enerji dönüşümleri|Bitki biyolojisi',
 'Edebiyat':'Şiir bilgisi|Edebî sanatlar|Halk edebiyatı|Divan edebiyatı|Tanzimat|Servetifünun|Millî edebiyat|Cumhuriyet edebiyatı|Eser ve yazarlar',
 'Tarih':'İlk Türk devletleri|Türk İslam tarihi|Osmanlı|İnkılap tarihi|Çağdaş Türk ve dünya tarihi',
 'Coğrafya':'Ekosistem|Nüfus politikaları|Türkiye ekonomisi|Küresel ortam|Çevre sorunları',
 'Felsefe grubu':'Felsefe|Psikoloji|Sosyoloji|Mantık','Din Kültürü':'Din ve bilim|İnançlar|İslam düşüncesi'},
 YDT:{'Yabancı dil':'Kelime|Dil bilgisi|Boşluk doldurma|Cümle tamamlama|Çeviri|Paragraf|Diyalog|Anlam bütünlüğü'},
 ARA:{'Matematik':'Sayılar ve işlemler|Problem çözme|Geometri|Veri yorumlama','Türkçe ve edebiyat':'Metin yorumlama|Yazılı anlatım|Dil bilgisi','Fen':'Kavramlar|Deney yorumlama|Grafik okuma','Sosyal':'Kronoloji|Harita okuma|Neden sonuç','Yabancı dil':'Kelime|Okuma|Yazma','Diğer':'Yazılıda zorlandığım konu'}
};
const strategies=[
 ['Defterden bir örnek seç, kapatıp çöz.','Kuralı birine anlat ve iki benzer soru dene.'],
 ['İki yanlışın ilk hatalı adımını bul.','Üç yeni soru çöz, sonucunu farklı yoldan kontrol et.'],
 ['Karışık sorularda isteneni önce kendi sözlerinle yaz.','İki farklı çözümü karşılaştır, kısa yolu gerekçelendir.']
];
const shift=(date,n)=>{const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const iso=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul'}).format(new Date());
const fmt=d=>d.split('-').reverse().join('.');
const rate=r=>r?.total>0?100*r.ok/r.total:null;
function rank(list,goal){
 const weight=goal==='school' ? 0.75 : goal==='exam' ? 0.15 : 0.5;
 return list.map(r=>{
  const score=rate(r),g=r.grade;
  return {...r,priority:score==null?g:g==null?score:score*(1-weight)+g*weight};
 }).sort((a,b)=>(a.priority??101)-(b.priority??101));
}
function subjectMethod(item,school,level){
 const subject=item.subject||'';
 const pairs=[
  [/Matematik/,['Soruda verilenleri yaz. Bir örneği tüm işlem basamaklarını gerekçelendirerek çöz.','Önce tahmin et. İşlemi yap, sonucu yerine koyarak ya da ters işlemle denetle.']],
  [/Türkçe|Edebiyat/,['Bir metnin ana düşüncesini yaz. Metinden iki ifadeyle cevabını destekle.','Soru kökündeki sınırlayıcı sözcüğü işaretle. İki şık arasında kalırsan metinden kanıt ara.']],
  [/Fen|Fizik|Kimya|Biyoloji/,['Bir kavramı şekil veya tabloyla açıkla. Bir örnek ve bir karşı örnek ver.','Grafik ya da deney sorusunda değişen ve sabit kalanları ayır. Sonucu önce kendin tahmin et.']],
  [/İngilizce|Yabancı dil/,['Üç sözcüğü yeni birer cümlede kullan. Kitabı kapatıp cümleleri tekrar yaz.','Kısa bir metinde bağlamdan anlam çıkar. Cevabını destekleyen ifadeyi bul.']],
  [/İnkılap|Tarih|Sosyal/,['Bir olayın nedenini, gelişimini ve sonucunu üç cümleyle açıkla.','Kaynak metinde açıkça verilen bilgiyle kendi yorumunu ayır. İki seçeneği kanıtla ele.']],
  [/Coğrafya/,['Bir harita veya grafikte iki yeri karşılaştır ve farkın nedenini yaz.','Haritada ölçek ve işaretleri kontrol et. Çıkarımını iki veriyle doğrula.']],
  [/Din|Felsefe/,['İki yakın kavramı ayır. Her biri için günlük yaşamdan örnek yaz.','Paragraftaki temel düşünceyi bul. Örnekle kavramı eşleştirip diğer seçeneği neden elediğini açıkla.']]
 ];
 const pair=pairs.find(([pattern])=>pattern.test(subject));
 if(!pair)return '';
 return (level===0?'Bir örnekten yardım al. ':level===2?'Kaynağı kapat. ':'')+pair[1][school?0:1];
}
function build(list,goal,start,minutes){
 const pool=rank(list,goal).slice(0,4);
 if(!pool.length)return [];
 return Array.from({length:12},(_,i)=>{
  const date=shift(start,i);
  if(i===5||i===6)return {date,rest:true};
  const j=i>6?i-2:i;
  const rotation=[
   [],[0,0,0,0,0,0,0,0,0,0],[0,1,0,1,0,1,0,1,0,0],
   [0,1,2,0,1,0,2,1,2,0],[0,1,2,3,0,1,2,3,1,0]
  ];
  const item=pool[rotation[pool.length][j]];
  const score=item.priority,level=score==null||score<50?0:score<80?1:2;
  const school=goal==='school'||(goal==='both'&&j%2===1);
  const method=school?'Notları kapat. Bir açık uçlu soruya gerekçeli cevap yaz, defterinle karşılaştır.':
    level===2?'Kısa bir süre tut. Zor soruyu işaretleyip geri dön.':'Sorudaki verileri çizimle göster, sonra bir benzerini dene.';
  const action=j===0?'Ön kontrol için beş kısa soru çöz. Yanlış ve boşlarını ayır.':
    j===9?'İlk konudan beş yeni soru çöz. İlk günle karşılaştır. Tekrar tarihini belirle.':
    j===4?'Haftanın iki yanlışını çözüme bakmadan yeniden dene.':
    j===5?'Kısa testle başla. Önceki çalışmada kullandığın yöntemi hatırlamaya çalış.':
    j===7?'Bir arkadaşına anlatır gibi çözüm basamaklarını sırala. Atladığın adımı bul.':
    j===8?'Eski bir yanlışa benzer yeni bir soru yaz. Çözümünü gerekçelendir.':strategies[level][j%2];
  const block=Math.floor(minutes/3);
  const younger=item.mode==='ARA'&&Number(item.level)<=7;
  const technique=younger&&school?'Ders kitabından bir soru seç. Cevabını önce sesli anlat, sonra üç cümleyle yaz.':method;
  return {date,minutes,title:item.name,action,method:(j%3===0||j===5||j===7)?(subjectMethod(item,school,level)||technique):technique,check:'Bir hatanın nedenini yaz. Doğru ve toplam sayını konu takibine işle.',block};
 });
}
function mount(root,a,initial='LGS'){
 const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
 const btn=(label,fn)=>{const b=el('button',label);b.type='button';b.onclick=fn;return b};
 const track=a?a.trackOf(a.s):initial;
 const family=initial==='TYT'?'YKS':initial;
 const localKey='kr_study_v2_'+family;
 let data;
 try{data=a?a.s.topicCycles?.[track]:JSON.parse(localStorage.getItem(localKey))}catch{}
 data=data||{items:[],goal:track==='ARA'?'school':'both',minutes:track==='ARA'?30:60,start:'2027-01-25',plan:[]};
 // Keep the last active plan in the original fields for existing profiles.
 function switchLevel(next){
  if(data.planLevel===next)return;
  const plans=data.byLevel??={};
  if(data.planLevel)plans[data.planLevel]={plan:data.plan,caption:data.caption,goal:data.goal,start:data.start,minutes:data.minutes};
  Object.assign(data,{plan:[],caption:'',goal:'school',start:'2027-01-25',minutes:30},plans[next]||{},{planLevel:next});
  delete plans[next];
 }
 const box=el('section',null,'krstudy');root.append(box);
 box.innerHTML=`<style>
 .krstudy{background:#fff;color:#193146;border:1px solid #d5e4e7;border-radius:18px;padding:clamp(12px,2vw,22px);margin:16px auto;font:15px/1.5 system-ui;overflow-wrap:anywhere}
 .krstudy *{box-sizing:border-box}.krstudy h2,.krstudy h3{color:#12435a;margin:4px 0 10px}.krstudy p{margin:6px 0 12px}
 .krstudy .ksgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,175px),1fr));gap:10px;margin:10px 0}
 .krstudy label{display:grid;gap:4px;font-weight:600;min-width:0}.krstudy :is(input,select,button){font:inherit;width:100%;min-width:0;padding:10px;border-radius:10px;color:#17334b;background:white;border:1px solid #a3bbc7;min-height:44px}
 .krstudy button{cursor:pointer;color:white;background:#09685f;border:0;margin:4px 0;width:auto}.krstudy button:disabled{opacity:.65;cursor:default}
 .krstudy article{border-left:4px solid #098275;background:#eff8f6;border-radius:8px;padding:12px;margin:9px 0;break-inside:avoid}
 .krstudy article button{background:#18405a;margin-right:6px}.krstudy summary{cursor:pointer;font-weight:700;padding:10px 0}.krstudy [role=status]{font-weight:bold;color:#864219}
 @media print{body.ksprinting>*:not(.kscopy){display:none!important}.kscopy button{display:none!important}.kscopy article{font-size:12px;padding:5px;margin:4px}.kscopy p{margin:2px}}
 </style><h2>Konu takibi ve sömestr planım</h2><p>Öncelik hesabında test yüzdesi ile yazılı notu kullanılır. Sınav hedefinde testin ağırlığı %85, okul hedefinde yazılının ağırlığı %75, dengeli planda ikisi eşittir. Tek ölçüm varsa o kullanılır. Ölçülmeyen konular en sona alınır.</p><p>İşlediğin konuları seç. Son kısa testini ve varsa dersin yazılı notunu gir. Her dersten bir örnekle başlayabilirsin. Listeler çalışma önerisidir.</p>`;
 const msg=el('div');msg.setAttribute('role','status');box.append(msg);
 const save=()=>{
  if(a){(a.s.topicCycles??={})[track]=data;return a.save()}
  try{localStorage.setItem(localKey,JSON.stringify(data));return true}catch{msg.textContent='Tarayıcı kaydedemedi. Sayfayı kapatmadan planını yazdır.';return false}
 };
 const field=(p,label,options,type='text')=>{
  const l=el('label',label),n=el(options?'select':'input');if(options)for(const v of options)n.add(new Option(...(Array.isArray(v)?v:[v,v])));else n.type=type;
  l.append(n);p.append(l);return n;
 };
 const form=el('form'),grid=el('div',null,'ksgrid');form.append(grid);box.append(form);
 const modes=!a?(initial==='TYT'?['TYT','AYT','YDT']:[initial]):track.startsWith('YKS')?['TYT','AYT','YDT']:track==='LGS'?['LGS']:['ARA'];
 const mode=field(grid,'Düzey',modes.map(m=>[m==='ARA'?'Ara sınıf':m,m]));
 if(!a&&modes.includes(initial))mode.value=initial;
 const levelChoice=field(grid,'Ara sınıf',[5,6,7,9,10,11].map(n=>[n+'. sınıf',n]));
 if(mode.value==='ARA'){
  levelChoice.value=data.planLevel||'5';
  switchLevel(levelChoice.value);
 }
 levelChoice.parentElement.hidden=mode.value!=='ARA';
 levelChoice.parentElement.style.display=mode.value==='ARA'?'grid':'none';
 const subject=field(grid,'Ders',[]),topic=field(grid,'Konu',[]),custom=field(grid,'Kendi konum (isteğe bağlı)');custom.maxLength=48;
 const ok=field(grid,'Doğru',null,'number'),total=field(grid,'Toplam soru',null,'number'),grade=field(grid,'Son yazılı / 100',null,'number');
 for(const n of [ok,total,grade]){n.min=n===total?1:0;n.max=n===grade?100:250;n.step=n===grade?'0.01':'1'}
 const status=field(grid,'Çalışma durumu',['Yeni','Çalışıyorum','Tekrar gerekli','Pekişti']);
 const fresh=field(grid,'Aynı sonucu yeni test say',null,'checkbox');
 fresh.style.width='22px';fresh.style.minHeight='22px';
 function clear(){fresh.checked=false;custom.value=ok.value=total.value=grade.value='';status.selectedIndex=0}
 function topics(){clear();topic.replaceChildren();for(const v of banks[mode.value][subject.value].split('|'))topic.add(new Option(v,v))}
 function subjects(){subject.replaceChildren();for(const v of Object.keys(banks[mode.value]))subject.add(new Option(v,v));topics()}
 mode.onchange=subjects;subject.onchange=topics;topic.onchange=clear;subjects();
 if(a){
   const fill=btn('Ders ölçümünü getir',()=>{
     const clean=v=>String(v).toLocaleLowerCase('tr').replace(/^(ayt|tyt) /,'').trim();
     const row=a.scores.normalize(a.s.assessments).find(r=>clean(r.subject)===clean(subject.value));
     if(!row){msg.textContent='Bu derse ait ölçüm yok. Konu testi sonucunu elle girebilirsin.';return}
     if(row.grade!=null)grade.value=row.grade;
     msg.textContent=(row.grade!=null?'Yazılı aktarıldı. ':'Yazılı kaydı yok. ')+(row.net!=null?'Ders neti '+row.net+'. ':'')+'Konu testi için doğru sayısını ayrıca gir.';
   });form.append(fill);
  }
  const submit=el('button','Konuyu kaydet');submit.type='submit';form.append(submit);
 const rows=el('div');box.append(rows);
 const settings=el('div',null,'ksgrid');
 const goal=field(settings,'Önceliğim',[['Sınavla alan lise / YKS','exam'],['Yazılı ve okul notu (OBP)','school'],['Dengeli çalışma','both']]);
 const start=field(settings,'Başlangıç',null,'date'),duration=field(settings,'Günlük net süre',[20,30,45,60,90,120].map(n=>[n+' dakika',n]));
 start.min='2020-01-01';start.max='2099-12-01';start.value=data.start;duration.value=data.minutes;goal.value=data.goal;
 box.append(el('h3','İki haftalık çalışma döngüsü'),settings,el('p','25 Ocak – 5 Şubat 2027 · 10 çalışma günü ve arada 2 dinlenme günü. Başlangıcı değiştirebilirsin. Üç oturum arasında 5–10 dakika mola ver. Okul notu hedefi yazılı hazırlığı içindir. Yerleşme veya OBP tahmini yapılmaz.'));
 const plan=el('div'),notice=el('div');notice.setAttribute('role','status');
 function renderRows(){
  rows.replaceChildren();
  const ordered=rank(data.items.filter(r=>mode.value!=='ARA'||r.level===levelChoice.value),goal.value);
  rows.append(el('strong',ordered.length+' konu · '+ordered.filter(r=>r.status==='Pekişti').length+' pekişti · '+ordered.filter(r=>r.due&&r.due<=iso()).length+' tekrar bekliyor'));
  for(const r of ordered){
   const card=el('article'),pct=rate(r);
   const diff=pct!=null&&r.before!=null?' · Önceki ölçüme göre '+Math.round(pct-r.before)+' yüzde puan':'';
   card.append(el('strong',r.name),el('p',r.status+(pct==null?'':' · '+r.ok+'/'+r.total+' doğru · %'+Math.round(pct))+diff+(r.grade==null?'':' · Yazılı '+r.grade)+(r.due?' · Tekrar '+fmt(r.due):'')));
   if(r.history?.length){
    const history=el('details');
    history.append(el('summary','Son ölçümler · '+r.history.length+' kayıt'));
    for(const x of r.history.slice().reverse())history.append(el('p',(x.date?fmt(x.date):'Önceki ölçüm')+' · '+x.ok+'/'+x.total+' doğru · %'+Math.round(rate(x))));
    card.append(history);
   }
   if(r.due&&r.due<=iso())card.append(el('p','Bugün tekrar et · Önce çözüme bakmadan iki eski soruyu dene. Sonra yeni sorulardaki sonucunu kaydet.'));
   card.append(btn('Ölçümü güncelle',()=>{
    mode.value=r.mode;levelChoice.value=r.level||'5';subjects();subject.value=r.subject;topics();topic.value=r.topic;custom.value=r.custom;ok.value=r.ok??'';total.value=r.total??'';grade.value=r.grade??'';status.value=r.status;ok.focus();
   }),btn('Listeden çıkar',()=>{if(confirm('Bu konu ve ölçümü listeden çıkarılsın mı? Mevcut plan değişmez.')){data.items=data.items.filter(t=>t.name!==r.name);save();renderRows()}}));
   rows.append(card);
  }
 }
 form.onsubmit=e=>{
  e.preventDefault();
  if((ok.value==='')!==(total.value==='')||+ok.value>+total.value){msg.textContent='Doğru ve toplamı birlikte gir. Doğru sayısı toplamı aşamaz.';ok.focus();return}
  const name=[mode.value==='ARA'?levelChoice.value+'. sınıf':mode.value,subject.value,custom.value.trim()||topic.value].join(' · ');
  const old=data.items.find(r=>r.name===name);
  const r={name,level:levelChoice.value,mode:mode.value,subject:subject.value,topic:topic.value,custom:custom.value.trim(),status:status.value,
    ok:ok.value===''?old?.ok??null:+ok.value,total:total.value===''?old?.total??null:+total.value,grade:grade.value===''?old?.grade??null:+grade.value};
  const pct=rate(r);
  const measured=ok.value!==''&&(!old||old.ok!==r.ok||old.total!==r.total||fresh.checked);
  r.before=measured&&old?rate(old):old?.before;
  r.history=(old?.history||[]).slice(-5);
  if(measured){
   if(old&&rate(old)!=null&&!r.history.length)r.history.push({date:'',ok:old.ok,total:old.total});
   r.history.push({date:iso(),ok:r.ok,total:r.total});
  }
  r.due=measured||!old?shift(iso(),pct==null?2:pct<50?1:pct<80?3:7):old.due;
  data.items=[r,...data.items.filter(t=>t.name!==name)];
  if(save())msg.textContent='Konu kaydedildi. İstersen yalnız ikinci haftayı güncelleyebilirsin.';
  renderRows();clear();
 };
 levelChoice.onchange=()=>{
  switchLevel(levelChoice.value);clear();goal.value=data.goal;start.value=data.start;duration.value=data.minutes;
  msg.textContent=notice.textContent='';explain();renderRows();renderPlan();
 };
 const guide=el('article');box.append(guide);
 function explain(){
  guide.textContent=goal.value==='school'?'Yazılı hedefi · Son kâğıdında puan kaybettiğin iki soruyu seç. İşlem adımlarını ve gerekçeyi yaz. Ders kitabındaki örnekle karşılaştır. Öğretmenine “Tam puan için hangi adım eksik?” diye sor.':
  goal.value==='exam'?'Sınav hedefi · Son denemeden bir yanlış ve bir boş seç. Bilgi, okuma, işlem veya süre nedenini belirle. İkinci hafta farklı sorularda aynı hatayı kontrol et.':'Dengeli hedef · Bir gün sınav sorusunu çöz, sonraki gün aynı konuyu açık uçlu soruyla anlat. Başarıyı hem doğru sayısıyla hem açıklama kalitesiyle izle.';
 }
 goal.onchange=()=>{renderRows();explain()};explain();
 function renderPlan(){
  plan.replaceChildren();if(!data.plan.length)return;
  if(mode.value==='ARA'&&data.planLevel!==levelChoice.value){plan.append(el('p','Kayıtlı çizelge '+data.planLevel+'. sınıfa ait. Yeni plan oluşturursan önceki çizelge değişir.'));return}
  plan.append(el('h3','Sömestr çalışma çizelgem'),el('p',data.caption+(a?' · Görevleri aktardıktan sonra ilerlemeyi Bu hafta sekmesinde izle.':' · Çalışılan gün '+data.plan.filter(t=>t.done).length+'/10')));
  const refreshMsg=el('p');refreshMsg.setAttribute('role','status');
  plan.append(btn('Yalnız ikinci haftayı güncelle',()=>{
   const selected=eligible();
   if(!selected.length){refreshMsg.textContent='Güncellemek için tekrar edilecek bir konu seç.';return}
   const next=build(selected,data.goal,data.start,data.minutes);
   const changes=[];
   for(let i=7;i<12;i++){
    const old=data.plan[i];
    if(old.done||a?.s.tasks.some(x=>a.same(x,a.s)&&x.cycleDay===old.date))continue;
    const job=next[i];
    if(i===11&&job.title!==data.plan[0].title)job.action='Bu konudan beş yeni soru çöz. Önceki ölçümle karşılaştır ve bir sonraki adımını yaz.';
    changes.push([i,job]);
   }
   if(!changes.length){refreshMsg.textContent='Tamamlanan veya koça aktarılan günler korundu. Güncellenecek gün kalmadı.';return}
   if(!confirm('Son ölçümler ve kayıtlı plan hedefiyle ikinci haftanın '+changes.length+' günü yeniden düzenlensin mi? İlk hafta, tamamlanan ve haftalık plana aktarılan günler korunur.'))return;
   changes.forEach(([i,job])=>{data.plan[i]=job});
   if(save()){renderPlan();notice.textContent='İkinci hafta güncellendi. İlk haftanın çalışmalarını koruduk.'}
  }),refreshMsg);
  for(const t of data.plan){
   const card=el('article');plan.append(card);
   card.append(el('strong',fmt(t.date)+' · '+(t.rest?'Dinlenme günü':t.title)));
   if(t.rest){card.append(el('p','Bugün görev yok. Ailenle zaman geçir veya sevdiğin bir etkinliğe vakit ayır.'));continue}
   card.append(el('p',t.block+' dk · '+t.action),el('p',t.block+' dk · '+t.method),el('p',(t.minutes-2*t.block)+' dk · '+t.check));
   if(!a){const toggle=btn(t.done?'✓ Tamamlandı · Geri al':'Günü tamamla',()=>{t.done=!t.done;save();renderPlan()});
   toggle.setAttribute('aria-pressed',String(!!t.done));card.append(toggle);}
  }
  plan.append(btn('Yazdır / PDF',()=>{
   const copy=el('section',null,'krstudy kscopy');copy.append(box.querySelector('style').cloneNode(true),plan.cloneNode(true));document.body.append(copy);document.body.classList.add('ksprinting');
   try{window.print()}finally{copy.remove();document.body.classList.remove('ksprinting')}
  }));
  if(a)plan.append(btn('Haftalık görevlere aktar',()=>{
   const jobs=data.plan.filter(t=>!t.rest),tasks=a.s.tasks;
   const add=jobs.filter(t=>!tasks.some(x=>a.same(x,a.s)&&x.cycleDay===t.date));
   if(!add.length){notice.textContent='Bu tarihler zaten aktarılmış.';return}
   for(const t of add){
    const w=a.monday(t.date);
    if(tasks.filter(x=>a.same(x,a.s)&&!x.generated&&a.monday(x.date)===w).length+add.filter(x=>a.monday(x.date)===w).length>14){notice.textContent=fmt(w)+' haftasında 14 ek görev sınırı aşılır. Planı gözden geçir.';return}
   }
   if(!confirm(add.length+' günlük görev eklenecek. Daha önce aktarılan günler ve mevcut haftalık görevler korunur. İlerleme bundan sonra haftalık görevlerden izlenir.'))return;
   tasks.push(...add.map(t=>({id:a.uid(),track,cycleDay:t.date,date:t.date,minutes:t.minutes,done:!!t.done,topic:t.title.slice(0,120),check:t.action.slice(0,90),studyGuide:[t.action,t.method,t.check]})));
   if(!a.save()){tasks.splice(-add.length);return}
   a.changeWeek(a.monday(add[0].date));a.say('Görevler eklendi. Öğrenciye her haftayı Rapor bölümünden ayrı paylaşın.');
  }));
 }
 function eligible(){
  return data.items.filter(r=>(r.status!=='Pekişti'||(r.due&&r.due<=iso()))&&(mode.value!=='ARA'||r.level===levelChoice.value));
 }
 box.append(btn('Kişisel planımı oluştur',()=>{
  if(!start.value||!start.reportValidity()){notice.textContent='Geçerli bir başlangıç tarihi seç.';return}
  const chosen=eligible();
  if(!chosen.length){notice.textContent='Önce yeni veya tekrar gerektiren bir konu kaydet.';return}
  if(data.plan.length&&!confirm('Yeni çizelge mevcut çizelgenin ve gün işaretlerinin yerini alacak. Devam edilsin mi?'))return;
  data.planLevel=levelChoice.value;data.goal=goal.value;data.minutes=+duration.value;data.start=start.value;
  data.caption=goal.selectedOptions[0].text+' · '+data.minutes+' dk/gün';
  data.plan=build(chosen,data.goal,data.start,data.minutes);
  save();renderPlan();notice.textContent='Öncelikli '+Math.min(4,chosen.length)+' konu seçildi. '+(chosen.length<2?'Çeşitlilik için ikinci bir konu ekleyebilirsin.':'');
  plan.scrollIntoView({block:'start'});
 }),notice,plan);
 renderRows();renderPlan();
}
return {mount};
})();
