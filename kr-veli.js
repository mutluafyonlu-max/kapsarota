// One verified parent account and a separate 256-bit link per student.
// Neither the invitation row nor the academic workspace contains the identity.
(()=>{
'use strict';
const root=document.getElementById('kr-veli');
if(!root)return;
if(!root.hasAttribute('data-veli')&&['veli','ogrenci'].includes(new URLSearchParams(location.search).get('panel'))){root.hidden=true;return}
const parent=root.hasAttribute('data-veli'),$=id=>document.getElementById('v-'+id);
const subjects=['Türkçe','Matematik','Fen Bilimleri','İnkılap Tarihi','Din Kültürü','İngilizce'];
const lessons=[...subjects,'Beden Eğitimi ve Spor','Görsel Sanatlar','Müzik','Teknoloji ve Tasarım','Rehberlik ve Kariyer Planlama'];
const uuid=/^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const round=x=>Math.round(x*100)/100;
const maxDenemeParticipants=10000000;
const validDenemeCount=n=>Number.isInteger(n)&&n>0&&n<=maxDenemeParticipants;
function denemePosition(rank,participants){
 if(!validDenemeCount(rank)||!validDenemeCount(participants)||rank>participants)return '';
 const pct=100*rank/participants;
 return pct<0.01?'İlk %0,01 içinde':'İlk %'+pct.toLocaleString('tr-TR',{maximumFractionDigits:2});
}
const today=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'});
const pack=x=>btoa(String.fromCharCode(...new Uint8Array(x))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
const unpack=x=>Uint8Array.from(atob(x.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
const error=message=>{throw new Error(message)};
const table='kr_coach_exchange_v1',INV='kr-veli-invite-1',RES='kr-veli-result-1';
let user,client,sessionId,latest,refreshing=false,lastSnapshot;
const info=msg=>$('info').textContent=msg;
function login(){
 const back=parent?'veli-giris.html'+location.hash:'profesyonel-egitim-koclugu.html#veli-kayitlari';
 try{sessionStorage.setItem('kr.login.back',back)}catch{info('Tarayıcı depolama izni gerekli. Bağlantıyı normal tarayıcıda açın.');return}
 location.assign('panel.html?donus=kocluk');
}
const safe=fn=>async ev=>{try{await fn(ev)}catch(e){info(e instanceof Error?e.message:'İşlem tamamlanamadı. Bağlantıyı kontrol edin.')}};
async function auth(){
 if(!client){
  const c=window.KAPSA_AUTH;
  client=(await import('./kr-uyelik-2.120.1.js')).createClient(c.url,c.publishableKey);
  client.auth.onAuthStateChange((event,s)=>{if(sessionId&&(event==='SIGNED_OUT'||(s&&s.user.id!==sessionId))){window.krFollowCounts?.clear(sessionId);familySummary(null);location.reload()}});
 }
 const {data,error:failure}=await client.auth.getUser();
 if(failure&&failure.name!=='AuthSessionMissingError'&&failure.status!==401&&failure.status!==403)error('Oturum kontrolü yapılamadı. Bağlantınızı kontrol edip tekrar deneyin.');
 if(!data?.user?.email_confirmed_at||data.user.is_anonymous){ $('connect').textContent='Üye girişi yap veya kayıt ol';$('connect').dataset.login='1';error('Oturum açık değil. Giriş yaptığınızda bu sayfaya döneceksiniz.'); }
 if(sessionId&&sessionId!==data.user.id)error('Hesap değişti. Sayfayı yenileyin.');
 user=data.user;sessionId=user.id;
}
async function request(q){
 const r=await q;
 if(r.error)error('Bulut paylaşımı kullanılamıyor. Oturum veya paylaşım tablosu izinlerini kontrol edin. İşlem doğrulanamadı.');
 return r.data;
}
async function query(column,type,other){
 let all=[];
 for(let offset=0;;offset+=100){
  let q=client.from(table).select('id,owner,recipient,payload,created_at').eq(column,user.id).eq('role','veli').eq('payload->>type',type);
  if(other)q=q.eq(column==='owner'?'recipient':'owner',other);
  const rows=await request(q.order('created_at',{ascending:false}).order('id').range(offset,offset+99));
  all.push(...rows);if(rows.length<100)return all;
 }
}
async function insert(recipient,payload){
 return request(client.from(table).insert({owner:user.id,recipient,role:'veli',payload}).select('id,created_at').single());
}
async function remove(id){
 await request(client.from(table).delete().eq('owner',user.id).eq('id',id).select('id').single());
}
function keyName(id){return 'kr-vlink:'+sessionId+':'+id}
async function crypt(inv,key,record,decrypt=false){
 const secret=await crypto.subtle.importKey('raw',unpack(key),'AES-GCM',false,['encrypt','decrypt']);
 const ctx={name:'AES-GCM',iv:decrypt?unpack(record.iv):crypto.getRandomValues(new Uint8Array(12)),additionalData:new TextEncoder().encode([inv.id,inv.owner,inv.recipient].join(':'))};
 if(decrypt)return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt(ctx,secret,unpack(record.box))));
 return {type:RES,invite:inv.id,iv:pack(ctx.iv),box:pack(await crypto.subtle.encrypt(ctx,secret,new TextEncoder().encode(JSON.stringify(record))))};
}
function validate(v){
 const str=(x,n)=>typeof x==='string'&&x.trim()&&x.length<=n&&!/[<>\x00-\x1f]/.test(x);
 if(!str(v.name,80)||!str(v.surname,80)||!/^8\/[A-ZÇĞİÖŞÜ0-9]{1,4}$/.test(v.cls)||!/^\d{1,8}$/.test(v.no))error('Ad, soyad, şube ve okul numarasını kontrol edin.');
 if(!Array.isArray(v.exams)||v.exams.length>100||!Array.isArray(v.grades)||v.grades.length>40)error('En çok 100 deneme ve 40 ders girilebilir.');
 if(v.years&&(!Array.isArray(v.years)||v.years.length!==3||v.years.some(x=>x!==null&&(!Number.isFinite(x)||x<0||x>100))))error('Yıl sonu puanlarını kontrol edin.');
 const seen=new Set();
 for(const x of v.exams){
  if(!str(x.name,70)||!/^20\d\d-\d\d-\d\d$/.test(x.date)||x.date>today()||new Date(x.date).toISOString().slice(0,10)!==x.date||x.parts.length!==6)error('Deneme adı ve tarihini kontrol edin.');
  const tag=x.date+x.name.trim().toLocaleLowerCase('tr');if(seen.has(tag))error('Aynı tarih ve isimde iki deneme var.');seen.add(tag);
  let sum=0;
  x.parts=x.parts.map(({d,y},i)=>{
   const total=i<3?20:10;
   if(!Number.isInteger(d)||!Number.isInteger(y)||d<0||y<0||d+y>total)error(x.name+' / '+subjects[i]+' doğru ve yanlış toplamı en çok '+total+' olabilir.');
   sum+=3*d-y;return {subject:subjects[i],total,d,y,b:total-d-y,net:round(d-y/3)};
  });x.net=round(sum/3);
  for(const [field,max] of [['score',500],['school',99999],['rank',99999]])if(x[field]!=null&&(!Number.isFinite(x[field])||x[field]<0||x[field]>max||(field!=='score'&&(!Number.isInteger(x[field])||!x[field]))))error('Puan veya sıralamayı kontrol edin.');
  if([x.denemeRank,x.denemeParticipants].some(n=>n!=null&&!validDenemeCount(n)))error('Deneme sırası ve katılımcı sayısı pozitif tam sayı olmalı.');
  if(x.denemeRank!=null&&x.denemeParticipants!=null&&x.denemeRank>x.denemeParticipants)error('Deneme sırası katılımcı sayısından büyük olamaz.');
 }
 seen.clear();
 for(const g of v.grades){
  if(g.hours!==undefined&&(!Number.isInteger(g.hours)||g.hours<1||g.hours>40))error('Haftalık ders saatini kontrol edin.');
  if(!str(g.subject,55)||seen.has(g.subject.toLocaleLowerCase('tr')))error('Ders adı boş ya da tekrarlı.');seen.add(g.subject.toLocaleLowerCase('tr'));
  if(!Array.isArray(g.values)||g.values.length!==6||g.values.some(x=>x!==null&&(!Number.isFinite(x)||x<0||x>100)))error('Yazılılar 0 ile 100 arasında olmalı.');
 }
 if(!v.years?.every(Number.isFinite)&&!v.exams.length&&!v.grades.some(g=>g.values.some(x=>x!==null)))error('En az bir deneme veya yazılı notu ekleyin.');
 if((v.target&&!str(v.target,90))||[v.goal,v.minutes].some((x,i)=>x!=null&&(!Number.isFinite(x)||x<0||x>[500,1440][i])))error('Hedef veya süreyi kontrol edin.');
 v.exams.sort((a,b)=>a.date.localeCompare(b.date));return v;
}
const num=(label,v,max,required=false)=>'<input type="number" inputmode="decimal" aria-label="'+esc(label)+'" min="0" step="any" max="'+max+'" '+(required?'required':'')+' value="'+esc(v)+'">';
const value=e=>e.value===''?null:e.valueAsNumber;
const text=(label,id,v='',max=80,req=true)=>'<label>'+label+'<input id="v-'+id+'" maxlength="'+max+'" '+(req?'required':'')+' value="'+esc(v)+'"></label>';
const act=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=safe(fn);return b};
function updateLatestExam(){
 const out=$('latest-exam');
 if(!out)return;
 let latest=null;
 for(const exam of $('exams').children){
  const [name,date]=exam.querySelectorAll('input');
  if(!name.value.trim()||!date.value||!date.validity.valid)continue;
  let sum=0,complete=true;
  for(const [i,row] of Array.from(exam.querySelectorAll('tbody tr')).entries()){
   const [d,y]=Array.from(row.querySelectorAll('input'),value);
   if(!Number.isInteger(d)||!Number.isInteger(y)||d<0||y<0||d+y>(i<3?20:10)){
    complete=false;break;
   }
   sum+=3*d-y;
  }
  if(complete&&(!latest||date.value>latest.date))latest={date:date.value,name:name.value.trim(),net:round(sum/3)};
 }
 out.textContent=latest
  ? 'Son deneme: '+latest.name+' · '+latest.date.split('-').reverse().join('.')+' · '+latest.net.toLocaleString('tr-TR')+' net'
  : 'Son denemeyi görmek için deneme adını, tarihini ve altı dersin doğru/yanlış sayılarını girin.';
}
function addExam(x={}){
 const e=document.createElement('details');e.open=!x.date;
 e.innerHTML='<summary>'+esc(x.name||'Yeni deneme')+' '+esc(x.date)+'</summary><div class="vf"><label>Deneme adı<input maxlength="70" required value="'+esc(x.name)+'"></label><label>Tarih<input type="date" required max="'+today()+'" value="'+esc(x.date||today())+'"></label><label>Puan '+num('Puan',x.score,500)+'</label><label>Okul sırası '+num('Okul sırası',x.school,99999)+'</label><label>Sınıf sırası '+num('Sınıf sırası',x.rank,99999)+'</label></div><fieldset><legend>Bu denemedeki yüzdelik (isteğe bağlı)</legend><p>İki sayı da sonuç belgesindeki aynı deneme ve aynı gruba ait olmalı. Bu hesap LGS Türkiye geneli yüzdelik dilimi değildir.</p><div class="vf"><label>Denemedeki sıra<input type="number" inputmode="numeric" min="1" max="'+maxDenemeParticipants+'" step="1" data-deneme-rank value="'+esc(x.denemeRank)+'"></label><label>Denemeye giren kişi sayısı<input type="number" inputmode="numeric" min="1" max="'+maxDenemeParticipants+'" step="1" data-deneme-count value="'+esc(x.denemeParticipants)+'"></label></div><p data-deneme-position role="status"></p></fieldset><table><thead><tr><th>Ders</th><th>Doğru</th><th>Yanlış</th><th>Boş</th><th>Net</th></tr></thead><tbody>'+subjects.map((s,i)=>'<tr><td>'+s+'</td><td>'+num(s+' doğru',x.parts?.[i].d,i<3?20:10,true)+'</td><td>'+num(s+' yanlış',x.parts?.[i].y,i<3?20:10,true)+'</td><td></td><td></td></tr>').join('')+'</tbody></table><strong></strong> ';
 const denemeRank=e.querySelector('[data-deneme-rank]'),denemeCount=e.querySelector('[data-deneme-count]');
 const positionMessage=e.querySelector('[data-deneme-position]');
 const updatePosition=()=>{
  const rank=value(denemeRank),count=value(denemeCount);
  const invalidOrder=validDenemeCount(rank)&&validDenemeCount(count)&&rank>count;
  const orderError='Deneme sırası katılımcı sayısından büyük olamaz.';
  denemeRank.setCustomValidity(invalidOrder?orderError:'');
  const invalid=!(denemeRank.validity.valid&&denemeCount.validity.valid);
  positionMessage.textContent=invalidOrder?orderError:invalid?'Sıra ve katılımcı sayısını pozitif tam sayı olarak kontrol edin.':denemePosition(rank,count);
 };
 e.addEventListener('input',updatePosition);
 e.addEventListener('change',updatePosition);
 updatePosition();
 e.oninput=()=>{let sum=0,ok=true;e.querySelectorAll('tbody tr').forEach((tr,i)=>{
 const [d,y]=Array.from(tr.querySelectorAll('input'),value),b=(i<3?20:10)-d-y,valid=Number.isInteger(d)&&Number.isInteger(y)&&b>=0&&d>=0&&y>=0;
 tr.cells[3].textContent=valid?b:'–';tr.cells[4].textContent=valid?round(d-y/3):'–';ok&&=valid;sum+=3*d-y;
 });e.querySelector('strong').textContent=ok?'Toplam '+round(sum/3)+' net':'Altı dersin doğru ve yanlış sayılarını girin.'};
 e.oninput();e.append(act('Denemeyi kaldır',()=>{if(confirm('Bu deneme formdan kaldırılsın mı?')){e.remove();updateLatestExam()}}));$('exams').append(e);updateLatestExam()
}
function addGrade(g){
 const hours=g.hours??([5,5,4,2,2,4,2,1,1,2,1][lessons.indexOf(g.subject)]||1);const tr=$('grades').insertRow();tr.innerHTML='<td><input aria-label="Ders adı" maxlength="55" value="'+esc(g.subject)+'"><label>Haftalık saat<input class="hours" type="number" min="1" max="40" required value="'+esc(hours)+'"></label></td>'+Array.from({length:6},(_,i)=>'<td>'+num(g.subject+' '+(i+1)+'. sınav',g.values?.[i],100)+'</td>').join('');
}
function read(){
 const val=id=>$(id).value.trim();
 return validate({years:Array.from($('form').querySelectorAll('.yr'),value),name:val('name'),surname:val('surname'),cls:'8/'+val('cls').toLocaleUpperCase('tr').replace(/^8[\s/-]*/,''),no:val('no'),target:val('target'),goal:value($('goal')),minutes:value($('minutes')),
 exams:Array.from($('exams').children,e=>{
 const [n,t,p,o,r]=e.querySelectorAll('input');
 return {name:n.value.trim(),date:t.value,score:value(p),school:value(o),rank:value(r),denemeRank:value(e.querySelector('[data-deneme-rank]')),denemeParticipants:value(e.querySelector('[data-deneme-count]')),parts:Array.from(e.querySelectorAll('tr')).slice(1).map(tr=>{const [d,y]=Array.from(tr.querySelectorAll('input'),value);return {d,y}})}
 }),grades:Array.from($('grades').rows,tr=>{const [s,h,...v]=tr.querySelectorAll('input');return {subject:s.value.trim(),hours:value(h),values:v.map(value)}}).filter(g=>g.values.some(x=>x!==null))})
}
const fingerprint=async key=>pack(await crypto.subtle.digest('SHA-256',unpack(key)));
const headers='<tr><th>Ders</th>'+[1,2].map(t=>[1,2,3].map(i=>'<th>'+t+'.D '+i+'.Y</th>').join('')).join('')+'</tr>';
// Shared invitation contains only the teacher's public key. A fresh pair per
// child keeps siblings and other logged-in families separate.
const curve={name:'ECDH',namedCurve:'P-256'};
const makePair=async()=>{
 const pair=await crypto.subtle.generateKey(curve,true,['deriveBits']);
 return {pub:pack(await crypto.subtle.exportKey('raw',pair.publicKey)),priv:await crypto.subtle.exportKey('jwk',pair.privateKey)};
};
const groupStore=()=> 'kr-vgroup:'+sessionId;
const getGroup=()=>JSON.parse(localStorage.getItem(groupStore())||'null');
const labelFor=id=>'V8-'+id.replaceAll('-','').slice(0,12).toUpperCase();
async function derive(priv,pub){
 const sk=await crypto.subtle.importKey('jwk',priv,curve,false,['deriveBits']);
 const pk=await crypto.subtle.importKey('raw',unpack(pub),curve,false,[]);
 const raw=await crypto.subtle.deriveBits({name:'ECDH',public:pk},sk,256);
 return pack(await crypto.subtle.digest('SHA-256',raw));
}
function groupPanel(){
 const panel=document.createElement('section');
 panel.innerHTML='<h3>Sınıf için tek bağlantı</h3><p>Aynı bağlantıyı tüm velilere gönderin. Veli giriş yapmadan formu doldurur. Bağlantı iletilirse başka kişiler de kayıt gönderebilir. Planınıza aktarmadan önce öğrenciyi doğrulayın.</p><button id="v-group">Grup bağlantısı oluştur</button><input hidden readonly id="v-groupurl" aria-label="Grup bağlantısı"><button hidden id="v-copy">Grup bağlantısını kopyala</button><button hidden id="v-backup">Öğretmen anahtarını yedekle</button><details><summary>Başka cihazda kayıtları aç</summary><p>Özel anahtarınızı sadece kendi cihazınıza yükleyin. Yedek dosyasını velilere göndermeyin.</p><input type="file" id="v-restore" accept=".json"></details><p>Öğretmen anahtarı bu tarayıcıda saklanır. Cihaz değiştirmeden önce yedekleyin.</p>';
 $('body').prepend(panel);
 const joint=document.createElement('section');
 joint.id='v-joint';joint.hidden=true;
 joint.innerHTML='<h3>8. sınıf · Görevler ve veli not girişi</h3><p>Bu bağlantıyı sadece ilgili sınıfın velileri ve öğrencileriyle paylaşın. Not girişi veli onayıyla yapılır. Öğrenci planları ayrıca hesapla eşleştirilir.</p><textarea readonly rows="3" aria-label="Öğrenci ve veli ortak bağlantısı" id="v-combined" style="width:100%"></textarea>';
 const copyJoint=act('Ortak bağlantıyı kopyala',async()=>{
  const field=$('combined');if(joint.hidden||!field.value)return;
  try{await navigator.clipboard.writeText(field.value);info('Öğrenci ve veli bağlantısı kopyalandı.')}catch{field.focus();field.select();info('Seçili bağlantıyı kopyalayın.')}
 });
 const copyMsg=act('Sınıf mesajını kopyala',async()=>{
  const field=$('combined');if(joint.hidden||!field.value)return;
  const msg='Değerli velilerimiz ve öğrencilerimiz, aşağıdaki bağlantıdan iki işlem yapabilirsiniz. Veli olarak “Velimle deneme ve yazılı gir” seçeneğiyle üyelik olmadan sonuçları gönderebilirsiniz. Öğrencilerimiz haftalık görevleri için üye girişi yapıp “Üye hesabımdan kontrol et” seçeneğini kullanabilir. Lütfen hesap kodunuzu yalnızca öğretmeninize özelden iletin. Notları ve şifreleri gruba yazmayın.\n'+field.value;
  try{await navigator.clipboard.writeText(msg);info('Sınıf mesajı kopyalandı. Mesaj gönderilmedi.')}catch{field.focus();field.select();info('Ortak bağlantıyı seçip kopyalayın.')}
 });
 joint.append(copyJoint,copyMsg);panel.append(joint);
 function display(pair){
  $('group').hidden=true;
  $('groupurl').value=new URL('veli-giris.html#sinif.'+sessionId+'.'+pair.pub,location.href).href;
  if($('share'))$('share').hidden=false;
  for(const id of ['groupurl','backup','copy'])$(id).hidden=false;
 }
 if(navigator.share){
  const share=act('Gruba gönder',async()=>{
   try{await navigator.share({title:'KapsaRota veli girişi',text:'Değerli velilerimiz, 8. sınıf deneme sonuçlarını ve yazılı notlarını her öğrencimiz için üyelik gerekmeden buradan girebilirsiniz. Kod gerekmiyor.',url:$('groupurl').value})}catch(e){if(e.name!=='AbortError')info('Grup bağlantısını kopyalayıp paylaşabilirsiniz.')}
  });
  share.id='v-share';share.hidden=true;$('copy').after(share);
 }
 const recovery=document.createElement('details');
 recovery.id='v-key-help';
 recovery.innerHTML=`<summary style="padding:12px;cursor:pointer;font-weight:700">Anahtarımı unuttum · E-postayla kurtarma</summary>
 <p>Bu işlem sınıf bağlantısıyla gelen deneme ve yazılı kayıtları içindir. Kişisel davetler ayrı anahtar kullanır.</p>
 <p>İlk kez kullanıyorsanız anahtarın bulunduğu cihazda yedeklemeyi seçin. Özel anahtar sunucuda şifreli saklanır. Bu yöntemle sunucu yetkilileri yedeğe teknik olarak erişebilir.</p>
 <p>Yedeğiniz yoksa eski cihazınızı veya indirdiğiniz öğretmen anahtarı dosyasını kullanın.</p>
 <label>İşlem<select id="v-key-action" style="width:100%;min-height:44px"><option value="restore">Anahtarımı geri yükle</option><option value="save">Bu cihazın anahtarını yedekle</option><option value="remove">Buluttaki anahtar yedeğini sil</option></select></label>
 <button type="button" id="v-key-send">E-postama kod gönder</button>
 <div hidden id="v-key-step"><label>E-posta doğrulama kodu<input id="v-key-code" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="10" style="width:100%;min-height:44px"></label><button type="button" id="v-key-verify">Kodu doğrula ve uygula</button></div>
 <p id="v-key-status" role="status" aria-live="polite" style="padding:12px;line-height:1.55;background:#f7f2f6;color:#502040;border-radius:10px">Kod yalnızca hesabınızın doğrulanmış adresine gönderilir. Kimseyle paylaşmayın.</p>`;
 panel.prepend(recovery);
 const action=$('key-action'),send=$('key-send'),verify=$('key-verify'),token=$('key-code'),step=$('key-step'),notice=$('key-status');
 let pending=null,busy=false,nextSend=0;
 const say=(message,ok=false)=>{notice.textContent=message;notice.style.background=ok?'#e2f6ed':'#f7f2f6';notice.style.color=ok?'#155438':'#502040'};
 function resetStep(){pending=null;token.value='';step.hidden=true}
 function lock(v){busy=v;send.disabled=verify.disabled=action.disabled=v}
 action.onchange=()=>{resetStep();say('İşlemi doğrulamak için yeni bir kod isteyin.')};
 async function validPair(pair){
  if(!pair?.priv?.d||!pair.pub)throw Error();
  const probe=await makePair();
  if(await derive(probe.priv,pair.pub)!==await derive(pair.priv,probe.pub))throw Error();
 }
 send.onclick=async()=>{
  if(busy)return;
  if(Date.now()<nextSend)return say('Yeni kod için '+Math.ceil((nextSend-Date.now())/1000)+' saniye bekleyin.');
  lock(true);resetStep();
  try{
   await auth();const email=user.email,op=action.value;
   if(!email||user.phone)return say('Bu işlem doğrulanmış, yalnız e-posta ile kullanılan hesaplarda açıktır.');
   if(op==='save'){
    if(!getGroup())return say('Anahtar bu cihazda yok. Sınıf bağlantısını oluşturduğunuz cihazdan yedekleyin.');
    await validPair(getGroup());
    if(!confirm('Öğretmen anahtarınız sunucuda şifreli saklansın mı?'))return;
   }
   say('Kod isteniyor…');
   const result=await client.auth.signInWithOtp({email,options:{shouldCreateUser:false}});
   if(result.error)return say(result.error.status===429?'Çok fazla istek var. Bir süre sonra tekrar deneyin.':'Kod gönderilemedi. E-posta ayarlarını ve bağlantınızı kontrol edin.');
   pending={email,op,id:sessionId,pub:op==='save'?getGroup().pub:null};nextSend=Date.now()+60000;
   step.hidden=false;token.focus();say('Kod istendi. '+email[0]+'***@'+email.split('@')[1]+' adresinin gelen kutusunu ve spam klasörünü kontrol edin. Yalnız bağlantı geldiyse kod şablonu etkinleştirilmelidir.');
  }catch{say('İstek tamamlanamadı. Hesabınızı ve yerel anahtarınızı kontrol edin.')}
  finally{lock(false)}
 };
 verify.onclick=async()=>{
  if(busy||!pending)return;
  const value=token.value.trim(),req=pending;
  if(!/^\d{6,10}$/.test(value))return say('E-postadaki sayısal kodu eksiksiz girin.');
  if(req.op==='remove'&&!confirm('Bulut yedeği silinsin mi? Yerel anahtarınız kalır. Başka kopyanız yoksa eski kayıtlara erişiminizi kaybedebilirsiniz.'))return;
  lock(true);token.value='';
  try{
   say('Kod doğrulanıyor…');
   await auth();if(user.id!==req.id||user.email!==req.email)throw Error();
   const result=await client.auth.verifyOtp({email:req.email,token:value,type:'email'});
   if(result.error||result.data?.session?.user?.id!==req.id)return say('Kod doğrulanamadı. Son kodu kontrol edin veya yeni kod isteyin.');
   resetStep();await auth();
   if(user.id!==req.id||user.email!==req.email)throw Error();
   const backup=req.op==='save'?getGroup():null;
   if(backup&&backup.pub!==req.pub)throw Error();
   if(req.op==='save')await validPair(backup);
   const {data,error:err}=await client.rpc('kr_teacher_recovery_v1',{action_name:req.op,backup});
   if(err)return say(err.message==='backup_exists'?'Farklı bir yedek var. Üzerine yazılmadı.':'İşlem doğrulanamadı. Yeni kodla tekrar deneyin.');
   if(req.op==='restore'){
    if(!data?.pair)return say('Bu hesapta yedek bulunamadı. Eski cihazdan yedekleyin veya dosyanızı yükleyin.');
    await validPair(data.pair);
    if(getGroup()&&getGroup().pub!==data.pair.pub)return say('Bu cihazda farklı anahtar var. Korundu. Yedeği ayrı bir tarayıcı profilinde açın.');
    localStorage.setItem(groupStore(),JSON.stringify(data.pair));
    if(getGroup()?.pub!==data.pair.pub)throw Error();
    display(data.pair);
    say('✓ Öğretmen anahtarı bu cihaza geri yüklendi. Kayıtlar yenileniyor.',true);
    try{await refresh();say('✓ Anahtar geri yüklendi. Veli kayıtlarını aşağıda kontrol edin.',true)}catch{say('Anahtar geri yüklendi. Kayıtları görmek için Yenile’ye basın.')}
   }else if(data?.ok)say(req.op==='save'?'✓ Öğretmen anahtarınız yedeklendi. Başka cihazda e-posta koduyla açabilirsiniz.':'✓ Bulut yedeği silindi. Yerel anahtar korundu.',true);
   else throw Error();
  }catch{say('İşlem doğrulanamadı. Oturumunuzu ve tarayıcı kayıt izinlerini kontrol edin.')}
  finally{lock(false)}
 };
 if(getGroup())display(getGroup());else recovery.open=true;
 const shortcut=act('Anahtarımı unuttum',()=>{
   if(busy)return;recovery.open=true;if(action.value!=='restore'){action.value='restore';resetStep();}recovery.scrollIntoView({block:'center'});send.focus({preventScroll:true});
 });
 $('analysis')?.before(shortcut);
 $('group').onclick=safe(async()=>{
  $('group').disabled=true;
  try{
   await auth();const existing=getGroup();const pair=existing||await makePair();
   if(!getGroup())localStorage.setItem(groupStore(),JSON.stringify(pair));
   display(getGroup());recovery.open=true;action.value='save';resetStep();say(existing?'✓ Mevcut anahtarınız bu cihazda hazır. E-postayla kurtarma için yedekleyebilirsiniz.':'✓ Anahtarınız oluşturuldu ve bu cihaza kaydedildi. E-postayla kurtarma için şimdi yedekleyin.',true);await refresh();
  }finally{$('group').disabled=false}
 });
 $('copy').onclick=safe(async()=>{
  $('groupurl').select();
  try{await navigator.clipboard.writeText($('groupurl').value);info('Grup bağlantısı kopyalandı.')}
  catch{info('Bağlantıyı seçip kopyalayın.')}
 });
 $('backup').onclick=()=>{
  if(!confirm('Bu özel yedeği güvenli bir yerde saklayın. Veli grubuna göndermeyin.'))return;
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify({account:sessionId,pair:getGroup()})],{type:'application/json'}));
  a.download='KapsaRota-OGRETMEN-OZEL-ANAHTAR.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
 };
 $('restore').onchange=safe(async()=>{
  const file=$('restore').files[0];if(!file||file.size>4096)return;
  await auth();const {account,pair}=JSON.parse(await file.text());
  if(account!==sessionId||!pair?.priv?.d||!pair.pub)error('Yedek bu hesaba ait değil.');
  const probe=await makePair();
  if(await derive(probe.priv,pair.pub)!==await derive(pair.priv,probe.pub))error('Anahtar doğrulanamadı.');
  if(getGroup()&&getGroup().pub!==pair.pub){
   if(!confirm('Bu tarayıcıda farklı bir anahtar var. Yüklediğiniz yedek anahtar ile değiştirmek ve eski kayıtları açmak istiyor musunuz?'))return;
  }
  localStorage.setItem(groupStore(),JSON.stringify(pair));display(pair);await refresh();info('✓ Öğretmen anahtarı yüklendi ve kayıtlar yenilendi.');
 });
}
async function family(teacher,pub,create=false,chosen){
 if(!uuid.test(teacher)||pub?.length!==87||!/^[A-Za-z0-9_-]+$/.test(pub)){
   error('Sınıf bağlantısı eksik. Öğretmeninizin paylaştığı bağlantıyı tamamıyla açın.');
 }
 if(teacher===user.id){
   return {preview:true,inv:{owner:teacher}};
 }
 const records=(await query('owner',RES,teacher)).filter(r=>r.payload.group===pub);
 const mine=[...new Set(records.map(r=>r.payload.invite))];
 if(!create&&!chosen&&mine.length>1){
  $('body').replaceChildren();
  for(const id of mine){
   const pair=JSON.parse(localStorage.getItem(keyName(id))||'null');
   let label='Kayıt '+labelFor(id);
   if(pair){
    const v=await crypt({id,owner:teacher,recipient:user.id},await derive(pair.priv,pub),records.find(r=>r.payload.invite===id).payload,true);
    label=v.name+' '+v.surname;
   }
   $('body').append(act(label,()=>openParent(false,id)));
  }
  $('body').append(act('Başka çocuk ekle',()=>openParent(true)));info('Güncellemek istediğiniz öğrenciyi seçin.');return;
 }
 const id=chosen||(!create&&mine[0])||crypto.randomUUID();
 let pair=JSON.parse(localStorage.getItem(keyName(id))||'null');
 if(!pair&&mine.includes(id)){
  $('body').replaceChildren(act('Gönderilerimi yönet',()=>location.assign('veli-giris.html')));
  error('Önceki kaydı girdiğiniz cihazdan açın. Yeni kayıt oluşturmadan önce eski gönderiyi kontrol edin.');
 }
 if(!pair){pair=await makePair();localStorage.setItem(keyName(id),JSON.stringify(pair))}
 return {id,key:await derive(pair.priv,pub),extra:{group:pub,child:pair.pub},inv:{id,owner:teacher,recipient:user.id,payload:{code:labelFor(id)}}};
}

// A guest only has write access. No student history is fetched from the server.
async function guestForm(teacher,pub,choose){
 root.innerHTML='<h2>Hoş geldiniz</h2><p id="v-info" role="status"></p><div id="v-body"></div>';
 if(!uuid.test(teacher)||!/^[A-Za-z0-9_-]{87}$/.test(pub))return info('Bağlantı eksik. Öğretmeninizin paylaştığı sınıf bağlantısını yeniden açın.');
 $('body').before(portalNode('p','Sınıf bağlantısı bilgi göndermek içindir. Haftalık karne ve öğretmene yanıt için öğretmeninizden kişisel davet isteyin.'));
 const prefix='kr-v8:'+teacher+':'+pub+':';
 let records=[];try{records=Object.keys(localStorage).filter(k=>k.startsWith(prefix))}catch{}
 if(choose===undefined&&records.length>1){
  info('Bu cihazda işlem yaptığınız öğrenciyi seçin.');
  for(const [i,k] of records.entries())$('body').append(act('Öğrenci '+(i+1)+' · '+labelFor(k.slice(prefix.length)),()=>guestForm(teacher,pub,k)));
  $('body').append(act('Başka çocuk ekle',()=>guestForm(teacher,pub,null)));return;
 }
 const saved=choose===undefined?records[0]:choose;
 const id=saved?saved.slice(prefix.length):crypto.randomUUID(),key=prefix+id;
 const rec=saved?JSON.parse(localStorage.getItem(key)):{pair:await makePair()};
 const inv={id,owner:teacher,recipient:id,payload:{code:labelFor(id)}};
 const secret=await derive(rec.pair.priv,pub);
 const v=rec.copy?validate(await crypt(inv,secret,rec.copy,true)):{};
 info('Üyelik veya kod gerekmez. Çocuğunuzun denemelerini ve yazılı sonuçlarını girin.');
 renderForm(v,true,inv);
 const form=$('form');
 form.querySelector('h2 + p').textContent='Öğrenci kaydı '+labelFor(id)+' · Boş bıraktığınız yazılılar ortalamaya katılmaz.';
 form.querySelector('p:has(a[href="veri-guvenligi.html"])').firstChild.textContent='Bilgiler bağlantının sahibi olan öğretmene şifreli iletilir. Yalnız öğretmeninizden aldığınız bağlantıyı kullanın. ';
 const remember=document.createElement('label');
 remember.innerHTML='<input type="checkbox" id="v-remember"> Kendi cihazımda güncellemek için bir kopya sakla. Ortak cihazda seçmeyin.';
 $('remember')?.remove();form.querySelector('#v-send').parentElement.before(remember);
 $('remember').checked=!!saved;
 form.addEventListener('invalid',e=>{const d=e.target.closest('details');if(d)d.open=true},true);
 form.onsubmit=async e=>{
  e.preventDefault();const f=$('feedback');f.replaceChildren();$('send').disabled=true;
  try{
   const data=read(),{iv,box}=await crypt(inv,secret,data),body={child:rec.pair.pub,iv,box};
   f.textContent='Şifreli kayıt gönderiliyor…';
   const cfg=window.KAPSA_AUTH;let response,msg;
   try{
    response=await fetch(cfg.url+'/rest/v1/rpc/kr_v8_send',{method:'POST',headers:{apikey:cfg.publishableKey,'Content-Type':'application/json'},body:JSON.stringify({target:teacher,t:pub,student:id,body,prior:rec.version||null}),signal:AbortSignal.timeout(20000)});
    msg=await response.json()
   }catch{error('Gönderim doğrulanamadı. Bağlantınızı kontrol edin. Bilgiler formda duruyor.')}
   if(!response.ok||!uuid.test(msg)){
    if(msg?.message==='stale_form')error('Bu kayıt değişmiş. Son kaydı açmak için sayfayı yenileyin.');
    if(msg?.message==='closed_link')error('Bu bağlantı henüz etkin değil veya öğretmeniniz gönderimi kapattı.');
    if(msg?.message==='try_later')error('Yoğunluk var. Bir dakika sonra tekrar deneyin.');
    f.textContent='Otomatik gönderim yapılamadı. Öğretmeninize ulaşmadı. İsterseniz şifreli dosyayı indirip yalnız öğretmeninize iletin. ';
    f.append(act('Şifreli dosyayı indir',()=>{
      const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({teacher,group:pub,id,body})],{type:'application/json'}));
      a.download=labelFor(id)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
    }));return;
   }
   rec.version=msg;rec.copy=body;
   f.textContent='Kaydedildi. Öğretmeninize ulaştı. Öğrenci kaydı '+labelFor(id)+'.';
   try{if($('remember').checked)localStorage.setItem(key,JSON.stringify(rec));else localStorage.removeItem(key)}catch{f.textContent+=' Bu tarayıcıda kopya saklanamadı.'}
   $('send').textContent='Değişiklikleri kaydet';
  }catch(e){f.textContent=e.message}finally{$('send').disabled=false}
 };
 $('body').append(act('Başka çocuk ekle',async()=>{if(confirm('Kaydedilmemiş değişiklikler kaybolur. Yeni form açılsın mı?')){await guestForm(teacher,pub,null);window.scrollTo(0,0)}}));
 if(saved)$('body').append(act('Bu cihazdaki kopyayı kaldır',()=>{if(confirm('Öğretmendeki kayıt silinmez. Cihazdaki kopya kaldırılsın mı?')){localStorage.removeItem(key);location.reload()}}));
}
async function receiveGuests(pair){
 const localKey='kr-imported:'+user.id+':'+pair.pub;
 const rows=new Map(JSON.parse(localStorage.getItem(localKey)||'[]'));
 const status=$('gateway');
 const joint=$('joint');
 if(joint){joint.hidden=true;$('combined').value='';}
 try{
  const mode=await request(client.rpc('kr_v8_link',{t:pair.pub}));
  status.textContent=mode?'Üyeliksiz kayıt açık.':'Yeni kayıtlar kapalı.';
  if(mode && !$('groupurl').value.includes('/v.html#')){
   try{
    const code=await request(client.rpc('kr_v8_short',{t:pair.pub}));
    if(/^[a-zA-Z0-9_-]{22}$/.test(code))$('groupurl').value='https://www.kapsarota.com/v.html#'+code;
   }catch{status.textContent+=' Kısa adres alınamadı. Uzun bağlantıyı kullanabilirsiniz.'}
  }
  if(mode&&joint){
   const formUrl=new URL($('groupurl').value);
   const fragment=formUrl.hash.slice(1);
   if(/^[A-Za-z0-9_-]{22}$/.test(fragment)||fragment==='sinif.'+sessionId+'.'+pair.pub){
    $('combined').value='https://www.kapsarota.com/profesyonel-egitim-koclugu.html?panel=ogrenci#notlar.'+fragment;
    joint.hidden=false;
   }
  }
  status.append(act(mode?'Gönderimi kapat':'Gönderimi aç',async()=>{
   await auth();await request(client.rpc('kr_v8_link',{t:pair.pub,active:!mode}));await refresh()
  }));
  for(let i=0;;i+=100){
   const batch=await request(client.rpc('kr_v8_list',{t:pair.pub,skip_rows:i}));
   for(const row of batch)rows.set(row.student,{...row,cloud:true});
   if(batch.length<100)break;
  }
 }catch{if(joint)joint.hidden=true;status.textContent='Üyeliksiz bulut bağlantısı doğrulanamadı. Şifreli dosyaları aşağıdan içe aktarabilirsiniz.'}
 $('import').onchange=safe(async()=>{
  const data=new Map(JSON.parse(localStorage.getItem(localKey)||'[]'));
  for(const file of $('import').files){
   if(file.size>190000)error('Dosya çok büyük.');
   const {teacher,group,id,body}=JSON.parse(await file.text());
   if(!uuid.test(id)||teacher!==user.id||group!==pair.pub)error('Dosya bu sınıf bağlantısına ait değil.');
   validate(await crypt({id,owner:teacher,recipient:id},await derive(pair.priv,body.child),body,true));
   data.set(id,{student:id,body,version:crypto.randomUUID()});
  }
  localStorage.setItem(localKey,JSON.stringify([...data]));$('import').value='';await refresh();
 });
 return [...rows.values()].map(r=>({id:r.version,owner:r.student,recipient:user.id,guest:true,cloud:r.cloud,localKey,payload:{...r.body,group:pair.pub,invite:r.student}}))
}
function report(v){
 const e=v.exams,latest=e.at(-1),before=e.at(-2),alerts=[];
 const mean=a=>round(a.reduce((sum,x)=>sum+x,0)/a.length);
 const grades=v.grades.map(g=>({subject:g.subject,a:g.values.filter(x=>x!==null)})).filter(g=>g.a.length);
 const stats=grades.map(g=>({subject:g.subject,avg:mean(g.a),last:g.a.at(-1)}));
 const bar=(name,x,max)=>'<div class="vbar"><span>'+esc(name)+'</span><meter min="'+(max===90?-30:0)+'" max="'+max+'" value="'+x+'"></meter><b>'+x+'</b></div>';
 if(before){
  const diff=round(latest.net-before.net);
  alerts.push(diff<0?'Son denemede '+Math.abs(diff)+' net düşüş var. Önce yanlışları konu, işlem ve süre hatası olarak ayırın.':diff>0?'Son denemede '+diff+' net artış var. Hangi çalışma yönteminin işe yaradığını konuşun.':'Son iki denemenin neti aynı. Derslerdeki değişimleri karşılaştırın.');
 }
 if(latest){
  const weak=[...latest.parts].sort((a,b)=>a.net/a.total-b.net/b.total)[0];
  if(weak.net<weak.total*.7)alerts.push(weak.subject+' dersinde '+weak.y+' yanlış, '+weak.b+' boş var. Bu hafta iki eksik konudan beşer soru çözerek başlayın.');
  const timed=latest.parts.filter(p=>p.b>=p.total*.3);
  if(timed.length)alerts.push(timed.map(p=>p.subject).join(', ')+': Soruların en az %30’u boş. Zaman yetmedi mi, konu mu eksik? Kısa bir süreli deneme yapın.');
  if(v.goal&&latest.score!=null)alerts.push(latest.score>=v.goal?'Son sınav puanı hedefe ulaştı.':'Son sınav ile hedef arasında '+round(v.goal-latest.score)+' puan var. Deneme puanları sınavın zorluğuna göre değişebilir.');
 }
 for(const g of stats.filter(g=>g.last<50))alerts.push(g.subject+' son yazılısı '+g.last+'. Öğretmenle birlikte en çok puan kaybedilen soruları inceleyin.');
 if(!e.length)alerts.push('Deneme girilmemiş. İlk denemeyi eklediğinizde ders netleri görünecek.');
 if(!stats.length)alerts.push('Yazılı notu girilmemiş. Boş alanları sıfır saymadık.');
 if(!alerts.length)alerts.push('Gelişimi karşılaştırmak için bir sonraki sınavı da kaydedin.');
 return '<h2>'+esc(v.name+' '+v.surname)+'</h2><p>'+esc(v.cls)+' · No '+esc(v.no)+' · '+e.length+' deneme</p><h3>Okul başarı puanı</h3><p>'+[6,7,8].map((n,i)=>n+'. sınıf '+esc(v.years?.[i]??'—')).join(' · ')+'</p><strong style="white-space:pre-line">'+esc(KRObp.calculate(v.years||[null,null,null],v.grades.map(g=>({...g,hours:g.hours??1}))))+'</strong><h3>Dikkat edilecek noktalar</h3><ul>'+alerts.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'+
 (e.length?'<h3>Deneme netleri · Ortalama '+mean(e.map(x=>x.net))+'</h3>'+e.map(x=>bar(x.date+' '+x.name,x.net,90)).join('')+'<h3>Son denemede ders netleri</h3>'+latest.parts.map(p=>bar(p.subject+' / '+p.total,p.net,p.total)).join(''):'')+
 (stats.length?'<h3>Yazılı ortalamaları</h3><p>Yalnızca girilen sınavların ortalamasıdır. Resmî dönem notu değildir.</p>'+stats.map(g=>bar(g.subject,g.avg,100)).join(''):'')+detail(v)
}
function classView(entries){
 const target=$('analysis'),cls=$('class')?.value,code=$('pupil')?.value;
 target.innerHTML='<h2>Deneme ve yazılı analizi</h2><p>Veli beyanlarıdır. Aynı sınıf ve numarayla gelen farklı kayıtları öğrenciyle doğrulayın.</p><div class="vf"><label>Sınıf<select id="v-class"></select></label><label>Öğrenci<select id="v-pupil"></select></label></div><div id="v-report"></div>';
 const classes=$('class'),pupils=$('pupil'),card=$('report');
 entries.sort((a,b)=>a.v.cls.localeCompare(b.v.cls,'tr')||Number(a.v.no)-Number(b.v.no));
 for(const cl of new Set(entries.map(x=>x.v.cls)))classes.add(new Option(cl+' ('+entries.filter(x=>x.v.cls===cl).length+')',cl));
 if(entries.some(x=>x.v.cls===cls))classes.value=cls;
 if(!entries.length){card.textContent='İlk kayıt geldiğinde sınıf ve öğrenci burada görünecek.';return}
 function draw(){
  card.replaceChildren();const found=entries.find(x=>x.id===pupils.value&&x.v.cls===classes.value);if(!found)return;
  const {v,item}=found;
  card.innerHTML=report(v);
  card.append(act('Koçluk planına aktar',()=>item.querySelector('button').click()));
  card.append(act('Karneyi yazdır / PDF',()=>{
   document.body.classList.add('v-print');try{window.print()}finally{document.body.classList.remove('v-print')}
  }));
 }
 function choose(){
  pupils.replaceChildren(new Option('Öğrenci seçin',''));
  for(const x of entries.filter(x=>x.v.cls===classes.value))pupils.add(new Option(x.v.no+' · '+x.v.name+' '+x.v.surname+' · '+x.code,x.id));
  if([...pupils.options].some(o=>o.value===code))pupils.value=code;draw()
 }
 classes.onchange=choose;pupils.onchange=draw;choose()
}
function renderForm(v,grouped,inv){
 $('body').innerHTML='<form id="v-form" autocomplete="off"><h2>Öğrenci bilgileri</h2><p>'+(grouped?'Bu formu öğretmeninizin paylaştığı bağlantıdan açtıysanız bilgileri aşağıya girin. Öğrenci kodu gerekmez.':'Öğrenci kodu '+esc(inv.payload.code))+'</p><details><summary>Alıcı hesabını kontrol et</summary>'+esc(inv.owner)+'</details><p role="note"><strong>Deneme için yalnızca kurgusal bilgiler kullanın.</strong> Gerçek ad, okul numarası veya bir öğrenciyle eşleştirilebilecek bilgi girmeyin.</p><div class="vf">'+text('Örnek ad','name',v.name)+text('Örnek soyad','surname',v.surname)+text('Örnek 8. sınıf şubesi (A, B…)','cls',v.cls?.slice(2),4)+text('Örnek numara','no',v.no,8)+text('Hedef lise (isteğe bağlı)','target',v.target,90,false)+'<label>Hedef puan<input type="number" step="any" id="v-goal" min="0" max="500" value="'+esc(v.goal)+'"></label><label>Günlük çalışma (dk)<input type="number" id="v-minutes" min="0" max="1440" value="'+esc(v.minutes)+'"></label></div><h2>Deneme geçmişi</h2><p>Her LGS denemesini ayrı ekleyin. Boşları ve netleri biz hesaplıyoruz. Puan ve sıralama isteğe bağlıdır.</p><p id="v-latest-exam" role="status"></p><div id="v-exams"></div><button type="button" id="v-add">+ Deneme ekle</button><h2>8. sınıf yazılıları</h2><p>D dönem, Y yazılıdır. Örneğin 2.D 1.Y ikinci dönemin ilk yazılısıdır. Yapılmayan sınavları boş bırakın. Tabloda sağa kaydırabilirsiniz.</p><div class="scroll"><table class="grades"><thead>'+headers+'</thead><tbody id="v-grades"></tbody></table></div><button type="button" id="v-extra">+ Seçmeli ders ekle</button><p>Bilgiler bu bağlantıyı oluşturan öğretmenle paylaşılır. Kayıt şifreli olarak bulutta tutulur. Kayıtlarınızı güncellemek için bu bağlantıyı aynı cihaz ve tarayıcıda açın. <a href="veri-guvenligi.html" target="_blank" rel="noopener">Veri güvenliği ve başvuru</a></p><label><input type="checkbox" required> Bu öğrencinin velisiyim. Bilgileri bağlantıyı gönderen öğretmenle paylaşmak istiyorum.</label><p><button id="v-send">Kaydet ve öğretmenime gönder</button></p><strong id="v-feedback" role="status"></strong></form>';
 const exams=$('exams');
 exams.addEventListener('input',updateLatestExam);
 exams.addEventListener('change',updateLatestExam);
 (v.exams||[]).forEach(addExam);
 updateLatestExam();
 for(const subject of new Set([...lessons,...(v.grades||[]).map(g=>g.subject)]))addGrade(v.grades?.find(g=>g.subject===subject)||{subject});
 KRObp.attach($('form'),$('grades'),$('extra'),false,v);
 $('add').onclick=()=>addExam();$('extra').onclick=()=>addGrade({subject:''});
}
// Personal invitations only. Portal envelopes never enter the academic submission stream.
const portalType='family-week-v1';
const portalNode=(tag,value='')=>{const n=document.createElement(tag);n.textContent=value;return n};
const portalDate=d=>new Date(d).toLocaleDateString('tr-TR',{timeZone:'Europe/Istanbul'});
const homeOptions=['Henüz değerlendiremedik','Düzenli çalıştı','Başlamakta zorlandı','Konu desteği gerekiyor','Programı yeniden değerlendirelim'];
async function portalSend(inv,key,data){
 const enc=await crypt(inv,key,{...data,scope:portalType});
 const recipient=data.kind==='card'?inv.recipient:inv.owner;
 return insert(recipient,{type:RES,portal:portalType,portalId:inv.id,box:enc.box,iv:enc.iv});
}
async function portalRead(rows,inv,key,kind){
 const from=kind==='card'?inv.owner:inv.recipient,to=kind==='card'?inv.recipient:inv.owner;
 const out=[];
 for(const r of rows){
  if(r.owner!==from||r.recipient!==to||r.payload.portal!==portalType||r.payload.portalId!==inv.id)continue;
  try{
   const v=await crypt(inv,key,r.payload,true);
   if(v.scope!==portalType||v.kind!==kind)continue;
   if(kind==='card'&&(typeof v.text!=='string'||v.text.length>1600))continue;
   if(kind==='reply'&&(!homeOptions.includes(v.home)||!Number.isInteger(v.days)||v.days<0||v.days>7||typeof v.note!=='string'||v.note.length>300||typeof v.slot!=='string'||v.slot.length>80))continue;
   out.push({...v,id:r.id,at:r.created_at});
  }catch{}
 }
 return out.sort((a,b)=>b.at.localeCompare(a.at));
}
function portalReply(v){
 return [portalDate(v.at),v.home,'Evde çalışma · '+v.days+' gün',v.slot?'Görüşme talebi · '+v.slot:'',v.note].filter(Boolean).join(' · ');
}
async function parentPortal(inv,key,check){
 const panel=portalNode('section');if($('form'))$('form').before(panel);else $('body').append(panel);
 panel.append(portalNode('h2','Haftalık karne ve öğretmene dönüş'));
 const [cards,answers]=await Promise.all([
  query('recipient',RES,inv.owner).then(rows=>portalRead(rows,inv,key,'card')),
  query('owner',RES,inv.owner).then(rows=>portalRead(rows,inv,key,'reply'))
 ]);
 const card=cards[0];
 if(card){
  const text=portalNode('p',card.text);text.style.whiteSpace='pre-line';
  panel.append(portalNode('strong','Son paylaşım · '+portalDate(card.at)),text);
 }else panel.append(portalNode('p','Henüz karne paylaşılmadı. Öğretmene geri bildirim gönderebilirsiniz.'));
 const form=portalNode('form');panel.append(form);
 function field(title,tag){
  const l=portalNode('label',title),n=portalNode(tag);l.append(n);form.append(l);return n;
 }
 const home=field('Evde çalışma gözlemi','select');for(const label of homeOptions)home.add(new Option(label,label));
 const days=field('Son 7 günde evde çalışılan gün sayısı','input');days.type='number';days.min=0;days.max=7;days.required=true;
 const note=field('Öğretmene kısa not · Özel bilgi yazmayın','textarea');note.maxLength=300;
 const slot=field('Görüşme istiyorsanız uygun gün ve saatler','input');slot.maxLength=80;
 const send=portalNode('button','Öğretmene gönder'),status=portalNode('p');status.setAttribute('role','status');
 form.append(portalNode('p','Görüşme talebi için öğretmenin onayını bekleyin. Yanıtınız öğretmen hesabıyla paylaşılır.'),send,status);
 const log=portalNode('div'),receipt=portalNode('p');
 receipt.setAttribute('role','status');panel.insertBefore(receipt,form);panel.append(log);
 const matched=new Set();
 function receiptText(){
 receipt.textContent=!card?'Yanıtınız genel geri bildirim olarak iletilir.':matched.size?'Son karne için '+matched.size+' yanıt kaydedildi. Öğretmenin okuma durumu bilinmiyor.':'Son karneye henüz yanıt göndermediniz.';
 }
 receiptText();
 function show(v){
  if(card&&card.id===v.cardId){matched.add(v.id);receiptText()}
  const related=cards.find(c=>c.id===v.cardId);
  const item=portalNode('div');item.append(portalNode('strong',related?'Karne · '+portalDate(related.at):v.cardId?'Eski karne · bağlantı bulunamadı':'Genel geri bildirim'),portalNode('p',portalReply(v)),act('Yanıtımı sil',async()=>{
   if(confirm('Bu geri bildirim silinsin mi?')){await auth();await remove(v.id);item.remove();matched.delete(v.id);receiptText()}
  }));log.prepend(item);
 }
 answers.reverse().forEach(show);
 form.onsubmit=async e=>{
  e.preventDefault();if(send.disabled)return;
  const data={kind:'reply',cardId:card?.id||'',home:home.value,days:days.valueAsNumber,note:note.value.trim(),slot:slot.value.trim()};
  if(!confirm('Geri bildiriminiz öğretmene gönderilsin mi?'))return;
  send.disabled=true;
  try{
   await auth();await check();
   const r=await portalSend(inv,key,data);
   if(!r?.id||!r.created_at)throw Error('missing receipt');
   show({...data,id:r.id,at:r.created_at});form.reset();status.textContent='Gönderim kaydedildi · '+portalDate(r.created_at)+(data.slot?' · Görüşme talebiniz için öğretmenin onayını bekleyin.':'');
  }catch{status.textContent='Gönderim doğrulanamadı. Tekrar denemeden önce sayfayı yenileyip kayıtları kontrol edin.'}
  finally{send.disabled=false}
 };
}
function teacherPortal(item,inv,key,code,cards){
 const source=inv.payload.sourceInvite;
 const linkedGroup=uuid.test(source||'')&&labelFor(source)===code;
 const planId=linkedGroup?source:inv.id;
 const panel=portalNode('details');item.append(panel);
 panel.append(portalNode('summary','Haftalık karne paylaş'));
 const preview=portalNode('p');preview.style.whiteSpace='pre-line';
 let draft='';
 const extra=portalNode('div');panel.append(extra);
 let linked='',options=[];
 function localPlan(){
   const data=JSON.parse(localStorage.getItem('kr.bep.pro.1')||'{"list":[]}');
   const plans=data.list.filter(p=>p.code===code);
   return plans.length===1?plans[0]:null;
 }
 function summary(){
   const base=window.KRFamilyCard?.(code,planId)||'';
   if(!base)return '';
   const selected=options.filter(x=>x.box.checked);
   if(!selected.length)return base;
   if(JSON.stringify(localPlan())!==linked)error('BEP dosyası değişti. Hedefleri yeniden açın.');
   const body=base+'\n\nBEP · Seçilen hedeflerde genel durum\n'+selected.map(x=>x.line).join('\n');
   if(body.length>1600)error('Daha az hedef seçin.');
   return body;
 }
 function clearDraft(){draft='';send.disabled=true;preview.textContent=''}
 const choose=act('BEP hedeflerini seç',()=>{
  clearDraft();extra.replaceChildren();options=[];
  if(!window.KRFamilyCard?.(code,planId))error('Önce kişisel daveti ve haftalık koçluk planını eşleştirin.');
  const p=localPlan();if(!p)error('Bu kodla tek bir yerel BEP PRO dosyası bulunmalı.');
  linked=JSON.stringify(p);
  extra.append(portalNode('p','Dosya ve veli eşleşmesini doğrulayın. Yalnız işaretli hedef başlığı, oturum sayısı ve öğretmen kararı paylaşılır. Başlıklarda özel bilgi bulunmamalı.'));
  for(const g of p.goals){
   const line=g.title+' · '+g.rows.length+' oturum · '+(['İzleme sürüyor','Yöntem değişikliği','Kalıcılık takibi','Tamamlandı'][Number(g.decision)]||'Karar bekliyor');
   const label=portalNode('label',line),box=portalNode('input');box.type='checkbox';box.onchange=clearDraft;
   label.prepend(box);extra.append(label);options.push({box,line});
  }
 });
 panel.insertBefore(choose,extra);
 const send=act('Kontrol ettim, veliyle paylaş',async()=>{
  if(!draft||send.disabled||!confirm(code+' koduna bağlı veli hesabıyla bu karne paylaşılsın mı?'))return;
  send.disabled=true;
  try{
   await auth();
   const active=await request(client.from(table).select('id').eq('id',inv.id).eq('owner',user.id).eq('recipient',inv.recipient).maybeSingle());
   if(!active||await fingerprint(key)!==inv.payload.hash)error('Davet doğrulanamadı.');
   if(!draft||draft!==summary())error('Plan değişti. Önizlemeyi yenileyin.');
   await portalSend(inv,key,{kind:'card',text:draft});
   preview.textContent='Karne paylaşıldı.';draft='';options=[];extra.replaceChildren();await refresh();
  }finally{send.disabled=!draft}
 });
 send.disabled=true;
 panel.append(portalNode('p',linkedGroup?'Sınıf kaydına bağlı karne. Öğrenci ve veli hesabını kontrol edin.':'Önce veli kaydını Koçluk Pro’ya aktarın. Haftalık özete isterseniz seçili BEP hedeflerini ekleyin.'),act('Karneyi önizle',()=>{
  clearDraft();draft=summary();
  preview.textContent=draft||'Eşleşen öğrenci dosyası veya bu hafta için görev yok.';send.disabled=!draft;
 }),preview,send);
 for(const card of cards){
  const r=portalNode('details');r.append(portalNode('summary','Paylaşılan karne · '+portalDate(card.at)),portalNode('p',card.text),act('Karneyi kaldır',async()=>{
   if(confirm('Karne veli portalından kaldırılsın mı?')){await auth();await remove(card.id);await refresh()}
  }));panel.append(r);
 }
}
async function openParent(create=false,chosen){
 await auth();
 const [a,b,c]=location.hash.slice(1).trim().split('.');
 const grouped=a==='sinif',ctx=grouped?await family(b,c,create,chosen):null;
 if(grouped&&!ctx)return;
 const [id,key]=grouped?[ctx.id,ctx.key]:[a,b];
 if(!ctx?.preview&&(!uuid.test(id)||!key||key.length!==43))error('Öğretmeninizin gönderdiği kişisel bağlantıyı açın.');
 async function check(){
  if(grouped)return ctx.inv;
  const inv=await request(client.from(table).select('id,owner,recipient,payload').eq('id',id).eq('recipient',user.id).eq('role','veli').maybeSingle());
  if(!inv||inv.payload.type!==INV||inv.payload.hash!==await fingerprint(key))error('Davet bu hesaba ait değil veya öğretmen bağlantıyı kapattı.');
  return inv;
 }
 const inv=await check();
 if(!grouped&&uuid.test(inv.payload.sourceInvite||'')&&labelFor(inv.payload.sourceInvite)===inv.payload.code){
  $('connect').hidden=true;
  $('body').replaceChildren(portalNode('p','Bu özel bağlantı yalnızca karne ve geri bildirim içindir. Deneme bilgilerini sınıf bağlantısından güncelleyebilirsiniz.'));
  await parentPortal(inv,key,check);return;
 }
 async function previous(){return (await query('owner',RES,inv.owner)).filter(r=>r.payload.invite===id)}
 const rows=ctx?.preview?[]:await previous();latest=rows[0]?.id;
 const v=latest?validate(await crypt(inv,key,rows[0].payload,true)):{};
 $('connect').hidden=true;
 renderForm(v,grouped,inv);
 if(!grouped)parentPortal(inv,key,check).catch(()=>info('Karne ve geri dönüşler alınamadı. Sayfayı yenileyin.'));
 if(ctx?.preview){
  info('Öğretmen hesabınız açık. Aşağıda velilerin göreceği formu deneyebilirsiniz. Önizlemede bilgi gönderilmez.');
  const form=$('form');form.onsubmit=e=>e.preventDefault();
  form.querySelector('h2').textContent='Veli formu önizlemesi';
  form.querySelector('h2 + p').textContent='Gerçek öğrenci bilgisi girmeden deneme ekleyebilir ve net hesaplayabilirsiniz.';
  form.querySelector('input[type=checkbox]').closest('label').remove();
  $('send').replaceWith(act('Koçluk Pro’ya dön',()=>location.assign('profesyonel-egitim-koclugu.html#veli-kayitlari')));
  return;
 }
 $('form').addEventListener('invalid',e=>{const d=e.target.closest('details');if(d)d.open=true},true);
 $('form').onsubmit=async e=>{
  e.preventDefault();$('send').disabled=true;
  try{
   const data=read();await auth();await check();const old=await previous();
   if(old[0]?.id!==latest)error('Başka bir cihazda değişiklik yapıldı. Sayfayı yenileyip son kaydı kontrol edin.');
   const result=await insert(inv.owner,{...await crypt(inv,key,data),...ctx?.extra});latest=result.id;
   const cleanup=await Promise.allSettled(old.map(x=>remove(x.id)));
   $('feedback').textContent=cleanup.some(x=>x.status==='rejected')?'Yeni kayıt gönderildi. Önceki sürüm silinemedi.':'Kaydedildi. Öğretmeniniz sonuçları Koçluk Pro’da görebilir. Yeni sınavlar için aynı bağlantıyı açın.';
  }catch(err){$('feedback').textContent=err.message||'Kayıt doğrulanamadı.'}finally{$('send').disabled=false}
 };
 $('body').append(act('Buluttaki gönderilerimi sil',async()=>{
  if(!confirm('Bu öğrenciye ait gönderileriniz silinsin mi? Öğretmenin daha önce aldığı yerel kopyaları ayrıca silmesi gerekir.'))return;
  await auth();for(const r of await previous())await remove(r.id);
  if(!grouped)for(const r of await query('owner',RES,inv.owner))if(r.payload.portalId===id)await remove(r.id);
  location.reload()
 }));
 if(grouped)$('body').append(act('Başka çocuk ekle',async()=>{
  if(!confirm('Kaydetmediğiniz değişiklikler kaybolur. Başka bir çocuk için boş form açılsın mı?'))return;
  await openParent(true);window.scrollTo(0,0)
 }));
 info(latest?'Son kaydınız yüklendi.':'Yeni öğrenci kaydı');
}
function detail(v){
 const recent=v.exams.slice(-3),fall=recent.length===3&&recent[2].net<recent[1].net&&recent[1].net<recent[0].net;
 const low=v.grades.filter(g=>g.values.filter(x=>x!==null).at(-1)<50).map(g=>g.subject);
 const note=(fall?'Son üç denemede netler art arda düştü. ':'')+(low.length?'Son yazılısı 50 altında olan dersler: '+low.join(', '):'');
 const row=a=>'<tr>'+a.map(x=>'<td>'+esc(x??'—')+'</td>').join('')+'</tr>';
 return '<p><strong>'+esc(note)+'</strong></p><p>Hedef lise: '+esc(v.target||'—')+' · Hedef puan: '+esc(v.goal??'—')+' · Çalışma: '+esc(v.minutes??'—')+' dk</p><div class="scroll"><table><thead>'+headers+'</thead><tbody>'+v.grades.map(g=>row([g.subject,...g.values])).join('')+'</tbody></table></div>'+v.exams.slice().reverse().map(x=>'<details><summary>'+esc(x.date)+' · '+esc(x.name)+' · '+x.net+' net</summary><p>Puan '+(x.score??'—')+' · Okul sırası '+(x.school??'—')+' · Sınıf sırası '+(x.rank??'—')+'</p><table><thead><tr><th>Ders</th><th>D</th><th>Y</th><th>B</th><th>Net</th></tr></thead><tbody>'+x.parts.map(p=>row([p.subject,p.d,p.y,p.b,p.net])).join('')+'</tbody></table></details>').join('')
}
function url(id,key){return new URL('veli-giris.html#'+id+'.'+key,location.href).href}
function familySummary(inbox,partial){
 try{sessionStorage.removeItem('kr.family.counts')}catch{}
 if(inbox&&sessionId)window.krFollowCounts?.write(sessionId,'family',inbox.length,inbox.filter(x=>x.answer.slot).length,partial);
}
async function refresh(automatic=false){
 if(refreshing)return;refreshing=true;
 try{
 await auth();
 let invs=[],replies=[];
 try{[invs,replies]=await Promise.all([query('owner',INV),query('recipient',RES)])}catch{
 lastSnapshot=null;
 info($('list').childElementCount?'Veli kayıtları yenilenemedi. Önceki liste ekranda kaldı. Bağlantıyı kontrol edip Yenile’ye basın.':'Veli kayıtlarına ulaşılamadı. Kayıt sayısı bilinmiyor. Bağlantıyı kontrol edip Yenile’ye basın.');
 return;
 }
 const portalRows=replies.filter(r=>r.payload.portal===portalType);
 replies=replies.filter(r=>!r.payload.portal);
 let outgoing=[];
 if(invs.length)try{outgoing=(await query('owner',RES)).filter(r=>r.payload.portal===portalType)}catch{
 lastSnapshot=null;info('Karne geçmişi alınamadı. Liste güncellenmedi. Yeniden paylaşmadan önce Yenile’ye basın.');return;
 }
 const inbox=[];let incomplete=false;
 const pair=getGroup(),seen=new Set();let locked=0;
 if(pair)replies.push(...await receiveGuests(pair));
 const entries=[];
 for(const reply of replies){
  const {group,child,invite}=reply.payload;
  if(!group||!uuid.test(invite)||!uuid.test(reply.owner)||reply.recipient!==user.id)continue;
  const identity=reply.owner+':'+invite;
  if(seen.has(identity))continue;seen.add(identity);
  if(!pair||group!==pair.pub){locked++;continue}
  invs.push({id:invite,owner:user.id,recipient:reply.owner,groupReply:reply,payload:{code:labelFor(invite)}});
 }
 const snapshot=JSON.stringify([portalRows.map(r=>r.id),outgoing.map(r=>r.id),pair?.pub,invs.map(x=>[x.id,!!localStorage.getItem(keyName(x.id))]),replies.map(x=>x.id)]);
 if(snapshot===lastSnapshot&&automatic===true)return;
 const box=document.createDocumentFragment(),open=new Set(Array.from($('list').querySelectorAll('details[open]'),e=>e.dataset.id));
 const openCls=new Set(Array.from($('list').querySelectorAll('details.v-cls-group[open]'),e=>e.dataset.cls));
 let count=0;
 const identities=new Set();
 const byClass=new Map(),pendingItems=[];
 for(const inv of invs){
  const key=inv.groupReply?true:localStorage.getItem(keyName(inv.id)),code=inv.payload.code;
  if(!window.KRStudentCode.valid(code))continue;
  const item=document.createElement('details');item.dataset.id=inv.id;item.open=open.has(inv.id);
  const sum=document.createElement('summary');item.append(sum);
  sum.textContent=code+' · Yanıt bekleniyor';
  const reply=inv.groupReply||replies.find(r=>!r.payload.group&&r.owner===inv.recipient&&r.payload.invite===inv.id);
  let studentEntry=null;
  if(key){
   if(reply){
    try{
     const secret=inv.groupReply?await derive(pair.priv,reply.payload.child):key;
     const v=validate(await crypt(inv,secret,reply.payload,true));count++;
     const last=v.exams.at(-1),prior=v.exams.at(-2);
     sum.textContent=[v.name+' '+v.surname,v.no,v.cls,code,v.exams.length+' deneme',last?last.net+' net':'Yazılı',prior?'Değişim '+round(last.net-prior.net):''].filter(Boolean).join(' · ');
     const inner=document.createElement('div');inner.innerHTML=detail(v);item.append(inner);
     studentEntry={v,code,item,id:inv.recipient+':'+inv.id,invId:!inv.groupReply&&uuid.test(inv.payload.sourceInvite||'')&&labelFor(inv.payload.sourceInvite)===code?inv.payload.sourceInvite:inv.id,sortKey:(v.name+' '+v.surname).trim()};
     entries.push(studentEntry);
     const identity=v.cls+'/'+Number(v.no);
     if(identities.has(identity)){sum.textContent+=' · Aynı şube ve numara başka davette de var. Önce eşleşmeyi kontrol edin.'}
     identities.add(identity);
     item.append(act('Kodla Koçluk Pro’ya aktar ve aç',async()=>{
      await auth();
      if(!window.KRVeliImport(code,v,studentEntry.invId))info('Dosyada değişiklik yapılmadı.');
     }));
    }catch{incomplete=true;sum.textContent=code+' · Yanıt açılamadı. Bağlantıyı doğrulayın.'}
   }
   if(inv.groupReply&&studentEntry){
    item.append(act('Haftalık karne için kişisel davet hazırla',()=>{
     if(invs.some(r=>!r.groupReply&&r.payload.code===code))return info('Bu kod için kişisel davet var. Mevcut davetten özel bağlantıyı kopyalayın.');
     const form=$('one');form.open=true;$('code').value=code;$('account').value='';
     $('code').dataset.source=inv.id;
     $('url').value='';$('url').hidden=true;
     form.scrollIntoView({block:'center'});$('account').focus();
     info('Öğrenci kodu hazır. Veli hesap kodunu ayrıca doğrulayın. Henüz davet veya karne gönderilmedi.');
    }));
   }
   if(!inv.groupReply){
    if(inv.payload.sourceInvite)sum.textContent=code+' · Kişisel karne ve veli yanıtları';
    const cards=await portalRead(outgoing,inv,key,'card');
    teacherPortal(item,inv,key,code,cards);
    for(const answer of await portalRead(portalRows,inv,key,'reply')){
     const card=cards.find(c=>c.id===answer.cardId);
     inbox.push({code,answer,week:card?'Karne · '+portalDate(card.at):answer.cardId?'Eski karne · bağlantı bulunamadı':'Genel geri bildirim'});
    }
   }
   if(reply?.guest)item.append(act('Bu kaydı sil',async()=>{
    if(!confirm('Bu veli kaydı silinsin mi? Daha önce aktarılan çalışma planı ayrıca silinmelidir.'))return;
    await auth();
    if(reply.cloud)await request(client.rpc('kr_v8_remove',{t:pair.pub,student:inv.id}));
    const m=new Map(JSON.parse(localStorage.getItem(reply.localKey)||'[]'));m.delete(inv.id);localStorage.setItem(reply.localKey,JSON.stringify([...m]));await refresh()
   }));
   if(!inv.groupReply)item.append(act('Özel bağlantıyı kopyala',async()=>{await navigator.clipboard.writeText(url(inv.id,key));info('Kopyalandı. Yalnız bu veliye gönderin.')}));
  }else{
   incomplete=true;sum.textContent=code+' · Bu cihazda anahtar yok';
   item.append(act('Bağlantıdan geri yükle',async()=>{
    const input=prompt('Bu veliye verdiğiniz özel bağlantıyı yapıştırın.');if(!input)return;
    const [id,k]=input.split('#').pop().split('.');
    if(id!==inv.id||!k||await fingerprint(k)!==inv.payload.hash)error('Bağlantı uyuşmuyor.');
    localStorage.setItem(keyName(id),k);await refresh()
   }));
  }
  if(!inv.groupReply)item.append(act('Daveti kapat',async()=>{
   if(!confirm('Paylaşılan karneler kaldırılacak. Veli artık bu bağlantıyla gönderi yapamaz. Önce veliden gönderilerini silmesini isteyin. Buluttaki eski gönderiler ve yerel planlar ayrıca silinmelidir.'))return;
   await auth();
   for(const r of await query('owner',RES,inv.recipient))if(r.payload.portalId===inv.id)await remove(r.id);
   await remove(inv.id);localStorage.removeItem(keyName(inv.id));$('url').value='';$('url').hidden=true;await refresh()
  }));
  if(studentEntry){
   const clsKey=studentEntry.v.cls||'Diğer';
   if(!byClass.has(clsKey))byClass.set(clsKey,[]);
   byClass.get(clsKey).push(studentEntry);
  }else{
   pendingItems.push(item);
  }
 }
 // Sort classes naturally (8/A, 8/B, 8/C...) and students alphabetically (tr)
 entries.sort((a,b)=>a.v.cls.localeCompare(b.v.cls,'tr',{numeric:true})||a.sortKey.localeCompare(b.sortKey,'tr'));
 if(entries.length&&typeof window.KRVeliImport==='function'){
  const identity=e=>e.v.cls+'/'+Number(e.v.no);
  const counts=new Map(),codes=new Map();
  for(const e of entries){
   counts.set(identity(e),(counts.get(identity(e))||0)+1);
   codes.set(e.code,(codes.get(e.code)||0)+1);
  }
  const duplicate=e=>counts.get(identity(e))>1||codes.get(e.code)>1;
  const report=document.createElement('section');report.setAttribute('role','status');
  const collisions=entries.filter(duplicate);
  if(collisions.length)report.textContent=collisions.length+' kayıtta şube ve numara veya öğrenci kodu tekrarlanıyor. Bu kayıtlar tek tek incelenmeli.';
  const bulkBtn=act('⚡ Hepsini Koçluğa Aktar · '+entries.length+' öğrenci',async()=>{
   await auth();
   if(!confirm('Yeni sonuçlar bu cihazdaki koçluk dosyalarına aktarılacak. Çakışan kayıtlar ve mevcut notları değiştiren gönderiler tek tek incelemeye ayrılacak. Devam edilsin mi?'))return;
   let ok=0,same=0;
   const review=[],failed=[];
   for(const e of entries){
    if(duplicate(e)){review.push([e,'Şube ve numara veya kod tekrarı']);continue}
    try{
     const result=window.KRVeliImport(e.code,e.v,e.invId,true);
     if(result===true)ok++;
     else if(result==='same')same++;
     else review.push([e,'Mevcut dosyayı ve değişiklikleri karşılaştırın']);
    }catch{failed.push([e,'Eşleşmeyi ve cihaz kaydını kontrol edin'])}
   }
   if(ok)window.KRVeliRefresh?.();
   const message=ok+' aktarıldı · '+same+' zaten kayıtlı · '+review.length+' inceleme bekliyor · '+failed.length+' aktarılamadı';
   report.textContent=message;info(message);
   for(const [e,reason] of [...review,...failed]){
    const line=document.createElement('p');
    line.append(act(e.v.cls+' · '+e.code+' · İncele',()=>{
     const parent=e.item.parentElement?.closest('details');
     if(parent)parent.open=true;e.item.open=true;e.item.scrollIntoView({block:'center'});
    }),document.createTextNode(' '+reason));report.append(line);
   }
  });
  bulkBtn.style.cssText='background:#781c50;color:#fff;border:1.5px solid #781c50;border-radius:10px;padding:9px 15px;font-weight:800;font-size:13.5px;cursor:pointer;margin:0 0 10px;display:inline-flex;align-items:center;gap:6px';
  box.prepend(bulkBtn,report);
 }
 const sortedClasses=[...byClass.keys()].sort((a,b)=>a.localeCompare(b,'tr',{numeric:true}));
 for(const clsName of sortedClasses){
  const list=byClass.get(clsName).sort((a,b)=>a.sortKey.localeCompare(b.sortKey,'tr'));
  const grp=document.createElement('details');grp.className='v-cls-group';grp.dataset.cls=clsName;
  if(openCls.has(clsName)||(openCls.size===0&&sortedClasses.length===1))grp.open=true;
  const gsum=document.createElement('summary');
  gsum.style.fontWeight='800';
  gsum.textContent='📂 '+clsName+' Şubesi ('+list.length+' öğrenci · A→Z)';
  grp.append(gsum);
  const wrap=document.createElement('div');wrap.style.paddingLeft='12px';wrap.style.borderLeft='2px solid #cbd5e1';wrap.style.margin='6px 0 10px';
  for(const st of list)wrap.append(st.item);
  grp.append(wrap);
  box.append(grp);
 }
 if(pendingItems.length){
  const pgrp=document.createElement('details');pgrp.className='v-cls-group';pgrp.dataset.cls='__pending';
  if(openCls.has('__pending'))pgrp.open=true;
  const psum=document.createElement('summary');psum.textContent='Kişisel karneler ve bekleyen davetler ('+pendingItems.length+')';
  pgrp.append(psum,...pendingItems);box.append(pgrp);
 }
 const responses=portalNode('details');responses.dataset.id='portal-responses';responses.open=open.has(responses.dataset.id)||location.hash==='#veli-donusleri';
 responses.append(portalNode('summary','Veli geri dönüşleri · '+inbox.length+' kayıt · '+inbox.filter(x=>x.answer.slot).length+' görüşme talebi'));
 const requestsOnly=portalNode('input');requestsOnly.type='checkbox';
 requestsOnly.checked=!!$('list').querySelector('[data-id="portal-responses"] input[type="checkbox"]:checked');
 const filter=portalNode('label','Yalnız görüşme talepleri');filter.prepend(requestsOnly);responses.append(filter);
 const back=portalNode('a','Günlük iş merkezime dön');back.href='pdr-ogrenci-merkezi.html#krDesk';back.style.display='block';responses.append(back);
 const feed=portalNode('div');responses.append(feed);
 function drawInbox(){
  feed.replaceChildren();
  for(const {code,answer,week} of inbox.sort((a,b)=>b.answer.at.localeCompare(a.answer.at))){
   if(requestsOnly.checked&&!answer.slot)continue;
   feed.append(portalNode('strong',[code,week].filter(Boolean).join(' · ')),portalNode('p',portalReply(answer)));
  }
  if(!feed.childElementCount)feed.append(portalNode('p','Görüntülenecek geri bildirim yok.'));
 }
 requestsOnly.onchange=drawInbox;drawInbox();box.prepend(responses);
 classView(entries);familySummary(inbox,!pair||locked>0||incomplete);lastSnapshot=snapshot;document.querySelector('#veli-kayitlari > summary').textContent='Veli kayıtları ('+count+'/'+invs.length+') · Deneme ve yazılı analizi';$('list').replaceChildren(box);if(location.hash==='#veli-donusleri'&&!automatic)responses.scrollIntoView({block:'start'});info((pair?'':'Bu tarayıcıda sınıf anahtarı yok. Sınıf bağlantısıyla gelen kayıtlar kontrol edilemedi. Anahtarımı unuttum bölümünden yedeğinizi açın. ')+(locked?locked+' gönderi için öğretmen anahtarını geri yükleyin. ':'')+count+' kayıt açıldı · '+sortedClasses.length+' şube · '+invs.length+' kayıt / davet · '+new Date().toLocaleTimeString('tr-TR'));
 }finally{refreshing=false}
}
function invitePanel(){
 $('body').innerHTML='<details id="v-one"><summary>İsteğe bağlı kişisel davet</summary><p>Veliden doğrulanmış hesap kodunu alın. Her çocuk için ayrı bir öğrenci kodu kullanın. Bağlantıyı sadece ilgili veliye özelden gönderin. Başka cihazda kayıtları açabilmek için bağlantıyı güvenli saklayın.</p><div class="vf">'+text('Veli hesap kodu','account','',36)+text('Öğrenci kodu','code','V8-'+crypto.randomUUID().slice(0,8))+'</div><button id="v-invite">Kişisel bağlantı oluştur</button><input id="v-url" readonly hidden aria-label="Özel bağlantı"></details><p id="v-gateway"></p><details><summary>Şifreli veli dosyası yükle</summary><input id="v-import" type="file" multiple accept=".json"></details><section id="v-analysis"></section><h3>Gönderiler ve davetler</h3><div id="v-list"></div>';
 groupPanel();
 $('code').oninput=()=>{delete $('code').dataset.source};
 $('invite').onclick=safe(async()=>{
 $('invite').disabled=true;
 try{
  await auth();const id=$('account').value.trim().toLowerCase(),code=window.KRStudentCode.read($('code').value);
  if(!uuid.test(id)||id===user.id||!code)error('Veli hesap kodunu ve harf ile rakam içeren öğrenci kodunu kontrol edin.');
  const invs=await query('owner',INV);
  if(invs.some(x=>x.payload.code===code))error('Bu kod zaten davetli. Mevcut bağlantıyı kopyalayın.');
  if(!confirm(code+' kodu için '+id+' hesabını doğruladınız mı? Bu bağlantıyı sadece bu veli kullanabilir.'))return;
  const key=pack(crypto.getRandomValues(new Uint8Array(32)));
  const source=$('code').dataset.source;
  const extra=uuid.test(source||'')&&labelFor(source)===code?{sourceInvite:source}:{};
  if(extra.sourceInvite&&!confirm('Bu özel davet '+code+' kodlu sınıf kaydının haftalık karnesine bağlanacak. Veli ve öğrenci eşleşmesini kontrol ettiniz mi?'))return;
  const inv=await insert(id,{type:INV,code,hash:await fingerprint(key),...extra});
  delete $('code').dataset.source;
  $('url').hidden=false;$('url').value=url(inv.id,key);$('url').select();
  localStorage.setItem(keyName(inv.id),key);
  $('code').value='V8-'+crypto.randomUUID().slice(0,8);$('account').value='';await refresh()
 }finally{$('invite').disabled=false}
 })
}
root.innerHTML='<h2>'+(parent?'8. sınıf veli girişi':'Veli kayıtları')+'</h2><p>'+(parent?'Doğrulanmış hesabınızla giriş yapın. Sınıf bağlantısıyla girişte kod gerekmez. Öğretmeninizin gönderdiği bağlantıyı kullanın.':'Yeni gönderiler bu sayfa açıkken otomatik güncellenir. <a href="veli-giris.html">Veli girişini aç</a>')+' <a id="v-login" href="panel.html">Üye girişi</a></p><button id="v-connect">Hesabımı bağla</button><p role="status" id="v-info"></p><div id="v-body"></div>';
$('login').onclick=e=>{e.preventDefault();login()};
async function connect(manual=false){
 if($('connect').disabled)return;
 $('connect').disabled=true;info('Hesabınız kontrol ediliyor…');
 try{
 await auth();
 delete $('connect').dataset.login;
 $('login').hidden=true;
 if(!$('account-actions')){
  const bar=document.createElement('div');bar.id='v-account-actions';
  const coach=document.createElement('a');coach.href='profesyonel-egitim-koclugu.html#veli-kayitlari';coach.textContent='Koçluk Pro · Deneme ve yazılı analizi';
  if(parent)bar.append(coach,document.createElement('br'));
  bar.append(act('Hesap değiştir',async()=>{
   if(!confirm('Bu cihazda oturumu kapatıp farklı bir hesapla giriş yapmak istiyor musunuz? Kaydedilmemiş değişiklikler kaybolur.'))return;
   const previous=sessionId;sessionId=null;
   const result=await client.auth.signOut({scope:'local'});
   if(result.error){sessionId=previous;error('Oturum kapatılamadı. Tekrar deneyin.')}window.krFollowCounts?.clear(previous);
   login()
  }));$('info').after(bar);
 }
 if(parent){
  if(location.hash)return await openParent();
  $('connect').textContent='Gönderilerimi yenile';
  info('Sınıf bağlantısını öğretmeninizden alıp açın. Sadece kişisel davet için hesap kodu gerekir.');
  $('body').replaceChildren(act('Hesap kodumu kopyala',()=>navigator.clipboard.writeText(user.id)));
  const replies=await query('owner',RES);
  for(const id of new Set(replies.map(r=>r.payload.invite||r.payload.portalId))){
   const rows=replies.filter(r=>(r.payload.invite||r.payload.portalId)===id),row=rows[0];
   const d=document.createElement('details'),summary=document.createElement('summary');
   summary.textContent='Gönderi · '+new Date(row.created_at).toLocaleString('tr-TR');d.append(summary);
   d.append(document.createTextNode('Alıcı: '+row.recipient+' / Davet: '+id));
   d.append(act('Bu davetin tüm gönderilerini sil',async()=>{
    if(!confirm('Bu davete ait bulut kayıtlarını silmek istiyor musunuz? Öğretmenin yerel dosyası ayrıca silinmelidir.'))return;
    await auth();for(const r of rows)await remove(r.id);d.remove()
   }));$('body').append(d);
  }return
 }
 if(!$('list'))invitePanel();$('connect').textContent='Yenile';await refresh();
 if(location.hash==='#deneme-yazili'&&$('pupil')?.options.length)$('analysis').scrollIntoView({block:'start'})
 }catch(e){
  if(manual&&$('connect').dataset.login)return login();
  info(e.message||'Bağlantı kurulamadı. Tekrar deneyin.');
 }finally{$('connect').disabled=false}
}
$('connect').onclick=()=>$('connect').dataset.login?login():connect(true);
if(!parent){
 familySummary(null);
 const toggle=document.createElement('details');toggle.id='veli-kayitlari';
 const title=document.createElement('summary');title.textContent='Veli kayıtları · Deneme ve yazılı analizi';
 toggle.append(title);root.before(toggle);toggle.append(root);function reveal(){if(['#veli-kayitlari','#deneme-yazili','#veli-donusleri'].includes(location.hash)){
 toggle.open=true;requestAnimationFrame(()=>($('analysis')||toggle).scrollIntoView({block:'start'}))
 }}
 reveal();window.addEventListener('hashchange',reveal);
 connect();
 setInterval(()=>{if(!document.hidden&&$('list'))safe(()=>refresh(true))()},45000);
}else if(!location.hash){
 root.innerHTML='<h2>Hoş geldiniz</h2><p>Üye olmanız gerekmiyor. Bilgileri doğru öğretmene göndermek için sınıf grubunda paylaşılan özel bağlantıya dokunun veya buraya yapıştırın.</p><label>Sınıf bağlantısı<input type="url" id="v-paste" autocomplete="off"></label><button id="v-open">Bilgi girişini aç</button><p id="v-info" role="status"></p><p><a href="profesyonel-egitim-koclugu.html#deneme-yazili">Öğretmen girişi ve analizler</a></p>';
 $('open').onclick=()=>{
  try{
   const u=new URL($('paste').value.trim());if(!['www.kapsarota.com','kapsarota.com'].includes(u.hostname)||!(/^#[a-zA-Z0-9_-]{22}$/.test(u.hash)||/^#sinif[.][0-9a-f-]{36}[.][A-Za-z0-9_-]{87}$/i.test(u.hash)))throw Error();
   location.hash=u.hash;
  }catch{info('Sınıf bağlantısının tamamını yapıştırın. Öğretmeninizden Koçluk Pro grup bağlantısını isteyebilirsiniz.')}
 };
 window.addEventListener('hashchange',()=>location.reload());
}else if(/^#[a-zA-Z0-9_-]{22}$/.test(location.hash)){
 root.textContent='Veli formu açılıyor…';
 window.addEventListener('hashchange',()=>location.reload());
 (async()=>{
  const cfg=window.KAPSA_AUTH;
  const r=await fetch(cfg.url+'/rest/v1/rpc/kr_v8_resolve',{method:'POST',headers:{apikey:cfg.publishableKey,'Content-Type':'application/json'},body:JSON.stringify({code:location.hash.slice(1)}),signal:AbortSignal.timeout(12000)});
  if(!r.ok)throw Error();
  const link=await r.json();
  if(!link){root.textContent='Bu bağlantı geçersiz veya kayıt kapalı. Öğretmeninizden güncel bağlantıyı isteyin.';return}
  await guestForm(link.teacher,link.pub);
 })().catch(()=>{root.textContent='Form açılamadı. İnternet bağlantınızı kontrol edin. ';root.append(act('Tekrar dene',()=>location.reload()))});
}else if(location.hash.startsWith('#sinif.')){
 const [,teacher,pub]=location.hash.slice(1).split('.');
 guestForm(teacher,pub).catch(()=>info('Form açılamadı. Bağlantıyı normal tarayıcıda tam olarak açın.'));
 window.addEventListener('hashchange',()=>location.reload());
}else{
 connect();
 window.addEventListener('focus',()=>{if(!$('form')&&!sessionId&&!$('connect').disabled)connect()});
 window.addEventListener('hashchange',()=>location.reload());
}
})();

