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
  client.auth.onAuthStateChange((event,s)=>{if(sessionId&&(event==='SIGNED_OUT'||(s&&s.user.id!==sessionId)))location.reload()});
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
 }
 seen.clear();
 for(const g of v.grades){
  if(!str(g.subject,55)||seen.has(g.subject.toLocaleLowerCase('tr')))error('Ders adı boş ya da tekrarlı.');seen.add(g.subject.toLocaleLowerCase('tr'));
  if(!Array.isArray(g.values)||g.values.length!==6||g.values.some(x=>x!==null&&(!Number.isFinite(x)||x<0||x>100)))error('Yazılılar 0 ile 100 arasında olmalı.');
 }
 if(!v.exams.length&&!v.grades.some(g=>g.values.some(x=>x!==null)))error('En az bir deneme veya yazılı notu ekleyin.');
 if((v.target&&!str(v.target,90))||[v.goal,v.minutes].some((x,i)=>x!=null&&(!Number.isFinite(x)||x<0||x>[500,1440][i])))error('Hedef veya süreyi kontrol edin.');
 v.exams.sort((a,b)=>a.date.localeCompare(b.date));return v;
}
const num=(label,v,max,required=false)=>'<input type="number" inputmode="decimal" aria-label="'+esc(label)+'" min="0" step="any" max="'+max+'" '+(required?'required':'')+' value="'+esc(v)+'">';
const value=e=>e.value===''?null:e.valueAsNumber;
const text=(label,id,v='',max=80,req=true)=>'<label>'+label+'<input id="v-'+id+'" maxlength="'+max+'" '+(req?'required':'')+' value="'+esc(v)+'"></label>';
const act=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=safe(fn);return b};
function addExam(x={}){
 const e=document.createElement('details');e.open=!x.date;
 e.innerHTML='<summary>'+esc(x.name||'Yeni deneme')+' '+esc(x.date)+'</summary><div class="vf"><label>Deneme adı<input maxlength="70" required value="'+esc(x.name)+'"></label><label>Tarih<input type="date" required max="'+today()+'" value="'+esc(x.date||today())+'"></label><label>Puan '+num('Puan',x.score,500)+'</label><label>Okul sırası '+num('Okul sırası',x.school,99999)+'</label><label>Sınıf sırası '+num('Sınıf sırası',x.rank,99999)+'</label></div><table><thead><tr><th>Ders</th><th>Doğru</th><th>Yanlış</th><th>Boş</th><th>Net</th></tr></thead><tbody>'+subjects.map((s,i)=>'<tr><td>'+s+'</td><td>'+num(s+' doğru',x.parts?.[i].d,i<3?20:10,true)+'</td><td>'+num(s+' yanlış',x.parts?.[i].y,i<3?20:10,true)+'</td><td></td><td></td></tr>').join('')+'</tbody></table><strong></strong> ';
 e.oninput=()=>{let sum=0,ok=true;e.querySelectorAll('tbody tr').forEach((tr,i)=>{
 const [d,y]=Array.from(tr.querySelectorAll('input'),value),b=(i<3?20:10)-d-y,valid=Number.isInteger(d)&&Number.isInteger(y)&&b>=0&&d>=0&&y>=0;
 tr.cells[3].textContent=valid?b:'–';tr.cells[4].textContent=valid?round(d-y/3):'–';ok&&=valid;sum+=3*d-y;
 });e.querySelector('strong').textContent=ok?'Toplam '+round(sum/3)+' net':'Altı dersin doğru ve yanlış sayılarını girin.'};
 e.oninput();e.append(act('Denemeyi kaldır',()=>{if(confirm('Bu deneme formdan kaldırılsın mı?'))e.remove()}));$('exams').append(e)
}
function addGrade(g){
 const tr=$('grades').insertRow();tr.innerHTML='<td><input aria-label="Ders adı" maxlength="55" value="'+esc(g.subject)+'"></td>'+Array.from({length:6},(_,i)=>'<td>'+num(g.subject+' '+(i+1)+'. sınav',g.values?.[i],100)+'</td>').join('');
}
function read(){
 const val=id=>$(id).value.trim();
 return validate({name:val('name'),surname:val('surname'),cls:'8/'+val('cls').toLocaleUpperCase('tr').replace(/^8[\s/-]*/,''),no:val('no'),target:val('target'),goal:value($('goal')),minutes:value($('minutes')),
 exams:Array.from($('exams').children,e=>{
 const [n,t,p,o,r]=e.querySelectorAll('input');
 return {name:n.value.trim(),date:t.value,score:value(p),school:value(o),rank:value(r),parts:Array.from(e.querySelectorAll('tr')).slice(1).map(tr=>{const [d,y]=Array.from(tr.querySelectorAll('input'),value);return {d,y}})}
 }),grades:Array.from($('grades').rows,tr=>{const [s,...v]=tr.querySelectorAll('input');return {subject:s.value.trim(),values:v.map(value)}}).filter(g=>g.values.some(x=>x!==null))})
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
 panel.innerHTML='<h3>Sınıf için tek bağlantı</h3><p>Aynı bağlantıyı tüm velilere gönderin. Her veli kendi hesabıyla giriş yapar. Bağlantı iletilirse başka kişiler de kayıt gönderebilir. Planınıza aktarmadan önce öğrenciyi doğrulayın.</p><button id="v-group">Grup bağlantısı oluştur</button><input hidden readonly id="v-groupurl" aria-label="Grup bağlantısı"><button hidden id="v-copy">Grup bağlantısını kopyala</button><button hidden id="v-backup">Öğretmen anahtarını yedekle</button><details><summary>Başka cihazda kayıtları aç</summary><p>Özel anahtarınızı sadece kendi cihazınıza yükleyin. Yedek dosyasını velilere göndermeyin.</p><input type="file" id="v-restore" accept=".json"></details><p>Özel anahtar bu tarayıcıda saklanır. Tarayıcı verilerini silmeden önce yedekleyin. Anahtar olmadan sonuçları okuyamazsınız.</p>';
 $('body').prepend(panel);
 function display(pair){
  $('group').hidden=true;
  $('groupurl').value=new URL('veli-giris.html#sinif.'+sessionId+'.'+pair.pub,location.href).href;
  if($('share'))$('share').hidden=false;
  for(const id of ['groupurl','backup','copy'])$(id).hidden=false;
 }
 if(navigator.share){
  const share=act('Gruba gönder',async()=>{
   try{await navigator.share({title:'KapsaRota veli girişi',text:'Değerli velilerimiz, 8. sınıf deneme sonuçlarını ve yazılı notlarını her öğrencimiz için kendi hesabınızla buradan girebilirsiniz. Kod gerekmiyor.',url:$('groupurl').value})}catch(e){if(e.name!=='AbortError')info('Grup bağlantısını kopyalayıp paylaşabilirsiniz.')}
  });
  share.id='v-share';share.hidden=true;$('copy').after(share);
 }
 if(getGroup())display(getGroup());
 $('group').onclick=safe(async()=>{
  $('group').disabled=true;
  try{
   await auth();const pair=getGroup()||await makePair();
   if(!getGroup())localStorage.setItem(groupStore(),JSON.stringify(pair));
   display(getGroup());info('Bağlantı hazır. Yalnız grup bağlantısını paylaşın.');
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
  if(getGroup()&&getGroup().pub!==pair.pub)error('Bu tarayıcıda farklı bir anahtar var. Mevcut yedeği koruyup başka bir tarayıcı kullanın.');
  localStorage.setItem(groupStore(),JSON.stringify(pair));display(pair);await refresh();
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
 async function previous(){return (await query('owner',RES,inv.owner)).filter(r=>r.payload.invite===id)}
 const rows=ctx?.preview?[]:await previous();latest=rows[0]?.id;
 const v=latest?validate(await crypt(inv,key,rows[0].payload,true)):{};
 $('connect').hidden=true;
 $('body').innerHTML='<form id="v-form" autocomplete="off"><h2>Öğrenci bilgileri</h2><p>'+(grouped?'Bu formu öğretmeninizin paylaştığı bağlantıdan açtıysanız bilgileri aşağıya girin. Öğrenci kodu gerekmez.':'Öğrenci kodu '+esc(inv.payload.code))+'</p><details><summary>Alıcı hesabını kontrol et</summary>'+esc(inv.owner)+'</details><div class="vf">'+text('Adı','name',v.name)+text('Soyadı','surname',v.surname)+text('8. sınıf şubesi (A, B…)','cls',v.cls?.slice(2),4)+text('Okul numarası','no',v.no,8)+text('Hedef lise (isteğe bağlı)','target',v.target,90,false)+'<label>Hedef puan<input type="number" step="any" id="v-goal" min="0" max="500" value="'+esc(v.goal)+'"></label><label>Günlük çalışma (dk)<input type="number" id="v-minutes" min="0" max="1440" value="'+esc(v.minutes)+'"></label></div><h2>Deneme geçmişi</h2><p>Her LGS denemesini ayrı ekleyin. Boşları ve netleri biz hesaplıyoruz. Puan ve sıralama isteğe bağlıdır.</p><div id="v-exams"></div><button type="button" id="v-add">+ Deneme ekle</button><h2>8. sınıf yazılıları</h2><p>D dönem, Y yazılıdır. Örneğin 2.D 1.Y ikinci dönemin ilk yazılısıdır. Yapılmayan sınavları boş bırakın. Tabloda sağa kaydırabilirsiniz.</p><div class="scroll"><table class="grades"><thead>'+headers+'</thead><tbody id="v-grades"></tbody></table></div><button type="button" id="v-extra">+ Seçmeli ders ekle</button><p>Bilgiler bu bağlantıyı oluşturan öğretmenle paylaşılır. Kayıt şifreli olarak bulutta tutulur. Kayıtlarınızı güncellemek için bu bağlantıyı aynı cihaz ve tarayıcıda açın. <a href="veri-guvenligi.html" target="_blank" rel="noopener">Veri güvenliği ve başvuru</a></p><label><input type="checkbox" required> Bu öğrencinin velisiyim. Bilgileri bağlantıyı gönderen öğretmenle paylaşmak istiyorum.</label><p><button id="v-send">Kaydet ve öğretmenime gönder</button></p><strong id="v-feedback" role="status"></strong></form>';
 (v.exams||[]).forEach(addExam);
 for(const subject of new Set([...lessons,...(v.grades||[]).map(g=>g.subject)]))addGrade(v.grades?.find(g=>g.subject===subject)||{subject});
 $('add').onclick=()=>addExam();$('extra').onclick=()=>addGrade({subject:''});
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
  await auth();for(const r of await previous())await remove(r.id);location.reload()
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
async function refresh(automatic=false){
 if(refreshing)return;refreshing=true;
 try{
 await auth();
 const [invs,replies]=await Promise.all([query('owner',INV),query('recipient',RES)]);
 const pair=getGroup(),seen=new Set();let locked=0;
 for(const reply of replies){
  const {group,child,invite}=reply.payload;
  if(!group||!uuid.test(invite)||!uuid.test(reply.owner)||reply.recipient!==user.id)continue;
  const identity=reply.owner+':'+invite;
  if(seen.has(identity))continue;seen.add(identity);
  if(!pair||group!==pair.pub){locked++;continue}
  invs.push({id:invite,owner:user.id,recipient:reply.owner,groupReply:reply,payload:{code:labelFor(invite)}});
 }
 const snapshot=JSON.stringify([pair?.pub,invs.map(x=>[x.id,!!localStorage.getItem(keyName(x.id))]),replies.map(x=>x.id)]);
 if(snapshot===lastSnapshot&&automatic===true)return;
 const box=document.createDocumentFragment(),open=new Set(Array.from($('list').querySelectorAll('details[open]'),e=>e.dataset.id));let count=0;
 const identities=new Set();
 for(const inv of invs){
  const key=inv.groupReply?true:localStorage.getItem(keyName(inv.id)),code=inv.payload.code;
  if(!window.KRStudentCode.valid(code))continue;
  const item=document.createElement('details');item.dataset.id=inv.id;item.open=open.has(inv.id);
  const sum=document.createElement('summary');item.append(sum);box.append(item);
  sum.textContent=code+' · Yanıt bekleniyor';
  const reply=inv.groupReply||replies.find(r=>!r.payload.group&&r.owner===inv.recipient&&r.payload.invite===inv.id);
  if(key){
   if(reply){
    try{
     const secret=inv.groupReply?await derive(pair.priv,reply.payload.child):key;
     const v=validate(await crypt(inv,secret,reply.payload,true));count++;
     const last=v.exams.at(-1),prior=v.exams.at(-2);
     sum.textContent=[v.cls,v.no,v.name+' '+v.surname,code,v.exams.length+' deneme',last?last.net+' net':'Yazılı',prior?'Değişim '+round(last.net-prior.net):''].filter(Boolean).join(' · ');
     const inner=document.createElement('div');inner.innerHTML=detail(v);item.append(inner);
     const identity=v.cls+'/'+Number(v.no);
     if(identities.has(identity)){sum.textContent+=' · Aynı şube ve numara başka davette de var. Önce eşleşmeyi kontrol edin.'}
     identities.add(identity);
     item.append(act('Kodla Koçluk Pro’ya aktar ve aç',async()=>{
      await auth();
      if(confirm('Bu cihazdaki Koçluk Pro dosyasına kod, sınıf ve akademik sonuçlar kaydedilecek. Ad, soyad ve okul numarası aktarılmaz. Veliye ait eski ölçümler yenilenir. Devam edilsin mi?'))window.KRVeliImport(code,v,inv.id);
     }));
    }catch{sum.textContent=code+' · Yanıt açılamadı. Bağlantıyı doğrulayın.'}
   }
   if(!inv.groupReply)item.append(act('Özel bağlantıyı kopyala',async()=>{await navigator.clipboard.writeText(url(inv.id,key));info('Kopyalandı. Yalnız bu veliye gönderin.')}));
  }else{
   sum.textContent=code+' · Bu cihazda anahtar yok';
   item.append(act('Bağlantıdan geri yükle',async()=>{
    const input=prompt('Bu veliye verdiğiniz özel bağlantıyı yapıştırın.');if(!input)return;
    const [id,k]=input.split('#').pop().split('.');
    if(id!==inv.id||!k||await fingerprint(k)!==inv.payload.hash)error('Bağlantı uyuşmuyor.');
    localStorage.setItem(keyName(id),k);await refresh()
   }));
  }
  if(!inv.groupReply)item.append(act('Daveti kapat',async()=>{
   if(!confirm('Veli artık bu bağlantıyla gönderi yapamaz. Önce veliden gönderilerini silmesini isteyin. Buluttaki eski gönderiler ve yerel planlar ayrıca silinmelidir.'))return;
   await auth();await remove(inv.id);localStorage.removeItem(keyName(inv.id));$('url').value='';$('url').hidden=true;await refresh()
  }));
 }
 lastSnapshot=snapshot;document.querySelector('#veli-kayitlari > summary').textContent='Veli kayıtları ('+count+'/'+invs.length+') ve sınıf bağlantısı';$('list').replaceChildren(box);info((locked?locked+' gönderi için öğretmen anahtarını geri yükleyin. ':'')+count+' kayıt açıldı · '+invs.length+' öğrenci / davet · '+new Date().toLocaleTimeString('tr-TR'));
 }finally{refreshing=false}
}
function invitePanel(){
 $('body').innerHTML='<details id="v-one"><summary>İsteğe bağlı kişisel davet</summary><p>Veliden doğrulanmış hesap kodunu alın. Her çocuk için ayrı bir öğrenci kodu kullanın. Bağlantıyı sadece ilgili veliye özelden gönderin. Başka cihazda kayıtları açabilmek için bağlantıyı güvenli saklayın.</p><div class="vf">'+text('Veli hesap kodu','account','',36)+text('Öğrenci kodu','code','V8-'+crypto.randomUUID().slice(0,8))+'</div><button id="v-invite">Kişisel bağlantı oluştur</button><input id="v-url" readonly hidden aria-label="Özel bağlantı"></details><div id="v-list"></div>';
 groupPanel();
 $('invite').onclick=safe(async()=>{
 $('invite').disabled=true;
 try{
  await auth();const id=$('account').value.trim().toLowerCase(),code=window.KRStudentCode.read($('code').value);
  if(!uuid.test(id)||id===user.id||!code)error('Veli hesap kodunu ve harf ile rakam içeren öğrenci kodunu kontrol edin.');
  const invs=await query('owner',INV);
  if(invs.some(x=>x.payload.code===code))error('Bu kod zaten davetli. Mevcut bağlantıyı kopyalayın.');
  if(!confirm(code+' kodu için '+id+' hesabını doğruladınız mı? Bu bağlantıyı sadece bu veli kullanabilir.'))return;
  const key=pack(crypto.getRandomValues(new Uint8Array(32)));
  const inv=await insert(id,{type:INV,code,hash:await fingerprint(key)});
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
  const coach=document.createElement('a');coach.href='profesyonel-egitim-koclugu.html#veli-kayitlari';coach.textContent='Koçluk Pro ve sınıf bağlantısı';
  if(parent)bar.append(coach,document.createElement('br'));
  bar.append(act('Hesap değiştir',async()=>{
   if(!confirm('Bu cihazda oturumu kapatıp farklı bir hesapla giriş yapmak istiyor musunuz? Kaydedilmemiş değişiklikler kaybolur.'))return;
   const previous=sessionId;sessionId=null;
   const result=await client.auth.signOut({scope:'local'});
   if(result.error){sessionId=previous;error('Oturum kapatılamadı. Tekrar deneyin.')}
   login()
  }));$('info').after(bar);
 }
 if(parent){
  if(location.hash)return await openParent();
  $('connect').textContent='Gönderilerimi yenile';
  info('Sınıf bağlantısını öğretmeninizden alıp açın. Sadece kişisel davet için hesap kodu gerekir.');
  $('body').replaceChildren(act('Hesap kodumu kopyala',()=>navigator.clipboard.writeText(user.id)));
  const replies=await query('owner',RES);
  for(const id of new Set(replies.map(r=>r.payload.invite))){
   const rows=replies.filter(r=>r.payload.invite===id),row=rows[0];
   const d=document.createElement('details'),summary=document.createElement('summary');
   summary.textContent='Gönderi · '+new Date(row.created_at).toLocaleString('tr-TR');d.append(summary);
   d.append(document.createTextNode('Alıcı: '+row.recipient+' / Davet: '+id));
   d.append(act('Bu davetin tüm gönderilerini sil',async()=>{
    if(!confirm('Bu davete ait bulut kayıtlarını silmek istiyor musunuz? Öğretmenin yerel dosyası ayrıca silinmelidir.'))return;
    await auth();for(const r of rows)await remove(r.id);d.remove()
   }));$('body').append(d);
  }return
 }
 if(!$('list'))invitePanel();$('connect').textContent='Yenile';await refresh()
 }catch(e){
  if(manual&&$('connect').dataset.login)return login();
  info(e.message||'Bağlantı kurulamadı. Tekrar deneyin.');
 }finally{$('connect').disabled=false}
}
$('connect').onclick=()=>$('connect').dataset.login?login():connect(true);
if(!parent){
 const toggle=document.createElement('details');toggle.id='veli-kayitlari';
 const title=document.createElement('summary');title.textContent='Veli kayıtları ve sınıf bağlantısı';
 toggle.append(title);root.before(toggle);toggle.append(root);toggle.open=location.hash==='#veli-kayitlari';
 connect();
 setInterval(()=>{if(!document.hidden&&$('list'))safe(()=>refresh(true))()},45000);
}else{
 connect();
 window.addEventListener('focus',()=>{if(!$('form')&&!sessionId&&!$('connect').disabled)connect()});
 window.addEventListener('hashchange',()=>location.reload());
}
})();
