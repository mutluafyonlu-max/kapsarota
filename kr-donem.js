/* Shared pseudonymous index. No counselling records in the academic index. */
(()=>{
'use strict';
const $=id=>document.getElementById(id), mode=$('bepCode')?'bep':$('kcw')?'coach':'pdr';
if(mode==='coach'&&($('kcw').hidden||!$('portal')?.hidden))return;
const title={pdr:'Rehberlik ajandası',coach:'Koçluk çalışma alanı',bep:'BEP dönem izlemi'}[mode];
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const valid=c=>/^[A-Z][A-Z0-9_-]{1,19}$/.test(c)&&/\d/.test(c)&&! /\d{11}/.test(c);
const date=d=>new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
const today=()=>date(new Date()), shift=(s,n)=>{const d=new Date(s+'T12:00');d.setDate(d.getDate()+n);return date(d)};
const indexKey='kr.directory.1', read=()=>JSON.parse(localStorage.getItem(indexKey)||'[]');
function write(k,v){localStorage.setItem(k,v);if(localStorage.getItem(k)!==v)throw Error('Yazma doğrulanamadı')}
function add(list){
 const rows=read(),seen=new Map(rows.map(r=>[r.code,r.className]));
 for(const item of list){
  const code=String(item.code||'').trim().toUpperCase(),className=String(item.className||'').trim().toUpperCase();
  if(!valid(code)||className&&!/^(?:[1-9]|1[0-2])(?:[ /-]?[A-ZÇĞİÖŞÜ])?$/.test(className))throw Error('Kod veya şube uygun değil. Örnek AB12,8/A');
  if(seen.has(code)){if(className&&seen.get(code)&&className!==seen.get(code))throw Error(code+' farklı şubede kayıtlı');continue}
  seen.set(code,className);rows.push({code,className});
 }
 write(indexKey,JSON.stringify(rows));fill();
}
window.KRDirectory={add};
let current='',dirty=false,rows=[],key=null,stamp='',salt,timeout;
const root=document.createElement('section');root.id='termHub';
document.querySelector('main').prepend(root);
const link={coach:'yazili-notuna-gore-ders-programi',pdr:'rehberlik-ogrenci-takip-programi',bep:'bep-performans-degerlendirme'}[mode];
root.innerHTML=`<div class="thLine"><h2>${title}</h2><a href="${link}.html">Kullanım ve kaynaklar ↗</a></div>
<div class="thLine"><label>Ortak öğrenci<select id="thWho"></select></label><button id="thAdd">Öğrenci aktar</button><button id="thRun">Çalışma alanını aç</button></div>
<div id="thImport" hidden><p>Yalnız kurgusal kod ve şube. Her satıra bir öğrenci yazın. Ortak liste bu tarayıcı profilinde açık saklanır. Aynı kod ikinci kez eklenmez.</p>
<textarea id="thCsv" aria-label="Kod ve şube" placeholder="AB12,8/A"></textarea><input type="file" id="thFile" accept=".csv,.txt" aria-label="CSV dosyası"><button id="thSave">Listeye ekle</button>
${mode==='coach'?'<button id="thMore">PDF, Word, Excel ve rehberlikten seç</button>':''}<button id="thPull">Mevcut kodları önizle</button></div>
<div id="thDesk" hidden></div><div id="thStatus" role="status"></div>`;
const desk=$('thDesk'),who=$('thWho'),say=m=>$('thStatus').textContent=m;
function fill(){who.replaceChildren(new Option('Kod seçin',''),...read().map(r=>new Option(r.code+' · '+r.className,r.code)));who.value=current}
try{fill()}catch{say('Liste açılamadı. Tarayıcı depolamasını kontrol edin.')}
$('thAdd').onclick=()=>$('thImport').hidden=!$('thImport').hidden;
$('thFile').onchange=async e=>{const f=e.target.files[0];if(f&&f.size<200000)$('thCsv').value=await f.text();else say('200 KB altında bir liste seçin.')};
$('thSave').onclick=()=>{try{const before=read().length;add($('thCsv').value.trim().split(/\r?\n/).filter(x=>x.trim()).map(s=>{const [code,className]=s.split(/[,;\t]/);return {code,className}}));say((read().length-before)+' yeni kod eklendi.');$('thCsv').value=''}catch(e){say(e.message)}};
$('thPull').onclick=async()=>{try{
 const a=window.krAcademicDesk?.list()||JSON.parse(localStorage.getItem('kr_academic_coaching_v1')||'[]');
 const b=mode==='pdr'?(await window.KapsaPdrStore.load()).students:[];
 $('thCsv').value=[...a,...b].map(r=>[String(r.code||r.name).toUpperCase(),r.className||'']).filter(([c])=>valid(c)).map(x=>x.join(',')).join('\n');say('Kodları kontrol edin. İsim ve özel not aktarmayın.')
}catch{say('Kodlar okunamadı.')}};
if($('thMore'))$('thMore').onclick=()=>$('kcw-pick')?.click();
function guard(){return !dirty||confirm('Kaydedilmemiş alanlar bırakılacak. Devam edilsin mi?')}
window.addEventListener('beforeunload',e=>{if(dirty||window.krWritePending||$('kbMeetNote')?.value.trim()){e.preventDefault();e.returnValue=''}});
desk.oninput=e=>{if(e.target.closest('#thEdit'))dirty=true;touch()};
function group(){return read().find(r=>r.code===current)?.className||''}
function sync(){
 const id={coach:'kbCode',bep:'bepCode',pdr:'searchInput'}[mode],el=$(id);
 if(el&&el.value!==current){el.value=current;if(mode==='bep')window.dispatchEvent(new Event('kr-switch-bep'));el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))}
 if(mode==='coach'&&current){window.krAcademicDesk.open(current,group());if([...$('kbClass').options].some(o=>o.value===group()))$('kbClass').value=group()}
}
who.onchange=()=>{if(!guard()||($('kbMeetNote')?.value.trim()&&!confirm('Kaydedilmemiş çalışma notu temizlensin mi?'))){who.value=current;return}dirty=false;current=who.value;draft=null;selected='';try{sync();if(!desk.hidden)draw();say('')}catch(e){say(e.message)}};
$('thRun').onclick=()=>{if(!guard())return;dirty=false;desk.hidden=!desk.hidden;if(!desk.hidden)draw()};
const screens=['Ana panel','Öğrenci yönetimi','Yazılı notları','Deneme analizi','Kazanım analizi','Haftalık program','Görev ve ödevler','Görüşmeler','Veli raporu','Dönem gelişimi'];
function chart(values){return values.map(([d,v])=>`<div class="thBar"><span>${esc(d)}</span><meter min="0" max="100" value="${Number(v)}"></meter><b>%${Math.round(v)}</b></div>`).join('')}
function coach(){
 desk.innerHTML='<div class="thGrid">'+screens.map((s,i)=>`<button data-go="${i}">${i+1} · ${s}</button>`).join('')+'</div><div id="thView"></div>';
 desk.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{
 const n=+b.dataset.go,api=window.krAcademicDesk,s=api.active(),out=$('thView');out.replaceChildren();
 if(n===1){$('thImport').hidden=false;return}
 if(!n){out.textContent=api.list().length+' dosya · '+(s?s.code+' · '+s.tasks.filter(t=>!t.done).length+' açık görev':'Öğrenci seçin');return}
 if(!s||s.code!==current)return say('Önce ortak öğrenci seçin.');
 if(n===9){
 const subjects=new Map();for(const h of [...(s.scoreHistory||[])].reverse())if(h.grade!=null){if(!subjects.has(h.subject))subjects.set(h.subject,[]);subjects.get(h.subject).push([h.date,h.grade])}
 out.innerHTML='<h3>'+esc(s.code)+' · Dönem raporu</h3>'+s.tasks.filter(t=>t.done).length+'/'+s.tasks.length+' görev tamamlandı · '+s.meetings.length+' görüşme'+[...subjects].map(([name,v])=>'<h4>'+esc(name)+'</h4>'+chart(v)).join('')+'<button>Raporu yazdır</button>';out.querySelector('button').onclick=()=>printOnly(out);return}
 if(n===2){api.go(4);document.getElementById('legacyScoreEditor')?.scrollIntoView();return}
 if(n===4){$('kbKazanimPanel').open=true;$('kbKazanimPanel').scrollIntoView();return}
 api.go([0,0,1,5,0,4,0,2,3][n]);
 });
 desk.querySelector('button').click();
 const backup=document.createElement('button');backup.textContent='Akademik yedek indir';
 backup.onclick=async()=>{try{
 const data=await window.KRBackup.wrap(localStorage.getItem('kr_academic_coaching_v1')||'[]','academic-v1');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download='akademik-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }catch(e){say(e.message)}};
 const restore=document.createElement('input');restore.type='file';restore.accept='.json';restore.setAttribute('aria-label','Akademik yedeği aç');
 restore.onchange=async()=>{try{
 const blob=await restore.files[0].text();if(JSON.parse(blob).encrypted!=='KR1')throw Error('Şifreli akademik yedek gerekli.');
 const raw=await window.KRBackup.unwrap(blob,'academic-v1'),list=JSON.parse(raw);
 if(!Array.isArray(list)||list.some(r=>!r.code||!Array.isArray(r.tasks)||!Array.isArray(r.meetings)))throw Error('Geçersiz yedek');
 if(confirm('Koçluk dosyaları yedekle değiştirilsin mi?')){write('kr_academic_coaching_v1',raw);location.reload()}
 }catch{say('Yedek veya parola geçersiz.')}};
 desk.append(backup,' Koçluk dosyalarını geri yükle',restore)
}
function printOnly(el){
 const frame=document.createElement('iframe');frame.style.cssText='position:fixed;left:-200vw;width:800px';document.body.append(frame);
 const doc=frame.contentDocument,copy=el.cloneNode(true);copy.querySelectorAll('button,input,select').forEach(x=>x.remove());doc.body.append(copy);frame.contentWindow.print();setTimeout(()=>frame.remove(),30000)
}
const store='kr.term.v1.'+mode,enc=new TextEncoder(),bytes=a=>new Uint8Array(a);
async function derive(pass,s){
 const raw=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt:bytes(s),iterations:600000,hash:'SHA-256'},raw,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
async function decode(blob,pass){
 const v=JSON.parse(blob),k=await derive(pass,v.salt);
 const list=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(v.iv),additionalData:enc.encode(store)},k,bytes(v.data))));
 if(!Array.isArray(list))throw Error();return {list,k,s:v.salt}
}
window.KRBackup={
 async wrap(text,scope){
  const pw=prompt('Yedek için en az 12 karakterli ayrı bir parola girin. Parola kurtarılamaz.');
  if(!pw||pw.length<12)throw Error('En az 12 karakter gerekli.');
  const salt=[...crypto.getRandomValues(bytes(16))],iv=crypto.getRandomValues(bytes(12));
  const data=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(scope)},await derive(pw,salt),enc.encode(text));
  return JSON.stringify({encrypted:'KR1',salt,iv:[...iv],data:[...new Uint8Array(data)]})
 },
 async unwrap(text,scope){
  const obj=JSON.parse(text);
  if(obj.encrypted!=='KR1'){if(confirm('Eski şifresiz yedeği yüklemek istiyor musunuz?'))return text;throw Error('İptal edildi.')}
  const pass=prompt('Yedek parolasını girin.');
  if(!pass)throw Error('İptal edildi.');
  return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(obj.iv),additionalData:enc.encode(scope)},await derive(pass,obj.salt),bytes(obj.data)))
 }
};
function touch(){clearTimeout(timeout);if(key)timeout=setTimeout(lock,900000)}
function lock(){key=null;rows=[];draft=null;selected='';dirty=false;draw();say('Alan kilitlendi.')}
async function save(next){
 const iv=crypto.getRandomValues(bytes(12)),k=key;
 const data=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(store)},k,enc.encode(JSON.stringify(next)));
 if(!k||key!==k||localStorage.getItem(store)!==stamp)throw Error('Kayıt değişti. Kilitleyip tekrar açın.');
 const raw=JSON.stringify({salt,iv:[...iv],data:[...new Uint8Array(data)]});write(store,raw);stamp=raw;rows=next;dirty=false;touch();draw();say('Şifreli yerel kayıt doğrulandı. Buluta gönderilmedi.')
}
function unlock(){
 desk.innerHTML=`<p>Yalnız kurgusal veriler. Bu bölümün kayıtları cihazda şifrelenir. Eski formlar kapsam dışındadır. Her bölüm için farklı parola kullanın. 15 dakika işlem yapılmazsa kilitlenir. Parola kurtarılamaz.</p><input id="thPass" type="password" autocomplete="off" aria-label="Bölüm parolası" placeholder="En az 12 karakter"><button id="thUnlock">${localStorage.getItem(store)?'Kilidi aç':'Şifreli alan oluştur'}</button><details><summary>Yedeği geri yükle</summary><input type="file" id="thRestore" accept=".json"><button id="thLoad">Yedek parolasıyla geri yükle</button></details>`;
 async function open(restore){
  const pass=$('thPass').value;if(pass.length<12)return say('En az 12 karakter girin.');
  try{
   stamp=localStorage.getItem(store);
   const blob=restore?await $('thRestore').files[0].text():stamp;
   if(blob){
    const x=await decode(blob,pass);
    if(restore){
     if(stamp){const old=prompt('Mevcut alanın parolası');if(!old)return;await decode(stamp,old)}
     if(!confirm('Mevcut dönem kayıtlarının yerine yedek yüklensin mi?'))return;
     if(stamp!==localStorage.getItem(store))throw Error();write(store,blob);stamp=blob
    }
    rows=x.list;key=x.k;salt=x.s;touch();draw();say('Şifreli alan açıldı.');
   }else{salt=[...crypto.getRandomValues(bytes(16))];key=await derive(pass,salt);await save([])}
  }catch{key=null;rows=[];say('Parola, yedek veya cihaz depolaması doğrulanamadı. Tekrar deneyin.')}
 }
 $('thUnlock').onclick=()=>open(false);$('thLoad').onclick=()=>open(true)
}
const input=(label,name,t='text',value='',attrs='')=>`<label>${label}<input name="${name}" type="${t}" value="${esc(value)}" ${attrs}></label>`;
const select=(label,name,items)=>`<label>${label}<select name="${name}">${items.map(x=>'<option>'+esc(x)+'</option>').join('')}</select></label>`;
const pdrTypes=['Öğrenci görüşmesi','Veli kararı','Yeni öğrenci uyumu','Devamsızlık / terk önleme','RAM yönlendirme','5395 tedbir izlemi','Koruyucu çalışma','Önleyici etkinlik','Sınıf rehberliği'];
let period='Hafta',start=today(),selected='',draft=null;
function draw(){
 desk.hidden=false;
 if(mode==='coach')return coach();
 if(!key)return unlock();
 desk.innerHTML='<div class="thLine"><button id="thLock">Kilitle</button><button id="thBackup">Şifreli yedek indir</button><button id="thPrint">Özeti yazdır</button></div><div id="thSummary"></div><div id="thEdit"></div><div id="thLog"></div>';
 $('thLock').onclick=()=>{if(guard())lock()};
 $('thBackup').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([stamp],{type:'application/json'}));a.download=mode+'-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
 $('thPrint').onclick=()=>printOnly($('thSummary'));
 const own=rows.filter(r=>r.code===current).sort((a,b)=>a.day.localeCompare(b.day));
 if(mode==='pdr')guidance(own);else bep(own)
}
function editor(body,make){
 if(!current){$('thEdit').textContent='Kayıt için öğrenci kodu seçin.';return}
 $('thEdit').innerHTML='<form class="thGrid">'+input('Tarih','day','date',today(),'required')+body+'<button type="submit">İzleme kaydı ekle</button></form>';
 const f=$('thEdit').firstChild;
 f.onsubmit=async e=>{e.preventDefault();const btn=f.querySelector('button');btn.disabled=true;dirty=true;
 try{
 const data=Object.fromEntries(new FormData(f)),r=make(data);
 await save([...rows,{...r,id:crypto.randomUUID(),code:current,group:group()}])
 }catch(err){say('Kaydedilemedi. '+err.message);btn.disabled=false;btn.textContent='Yeniden dene'}}
}
function counts(list,field){const map=new Map();for(const r of list)map.set(r[field],(map.get(r[field])||0)+1);return [...map].map(([k,n])=>esc(k)+' · '+n).join(' / ')||'Kayıt yok'}
function guidance(own){
 const a=new Date(start+'T12:00'),year=a.getFullYear(),month=a.getMonth();
 const week=shift(start,-((a.getDay()+6)%7)),base=month>=8?year:year-1;
 const [from,to]=period==='Hafta'?[week,shift(week,6)]:period==='Ay'?[date(new Date(year,month,1)),date(new Date(year,month+1,0))]:month>=8||month===0?[base+'-09-01',(base+1)+'-01-31']:[year+'-02-01',year+'-08-31'];
 const range=d=>d>=from&&d<=to,list=rows.filter(r=>range(r.day)),done=list.filter(r=>r.state==='Tamamlandı');
 const open=rows.filter(r=>r.state!=='Tamamlandı'),due=open.filter(r=>(r.next||r.day)<=today());
 const calendar=rows.flatMap(r=>[r.day,r.state!=='Tamamlandı'&&r.next].map((d,i)=>d&&range(d)?{d,r,i}:null)).filter(Boolean).sort((a,b)=>a.d.localeCompare(b.d));
 $('thSummary').innerHTML=`<div class="thLine">${input('Referans tarihi','base','date',start,'id="thBase"')}${['Hafta','Ay','Dönem'].map(x=>'<button data-period="'+x+'" aria-pressed="'+(period===x)+'">'+x+'</button>').join('')}<button id="thManager">Yönetici özeti</button></div>
 <h3>${from} – ${to}</h3><p>Faaliyet kaydı ${list.length} · Tamamlanan ${done.length} · Bekleyen takip (tüm tarihler) ${due.length}</p>
 <p>${counts(done,'kind')}</p><h4>Şube ihtiyaçları · kayıt sıklığı</h4>${counts(list.map(r=>({key:(r.group||'Şubesiz')+' / '+r.need})),'key')}
 <p>Bu sayımlar risk puanı değildir. Dönem aralıkları eylül–ocak ve şubat–ağustostur.</p>`;
 $('thBase').onchange=e=>{if(e.target.value&&guard()){dirty=false;start=e.target.value;draw()}};
 desk.querySelectorAll('[data-period]').forEach(b=>b.onclick=()=>{if(guard()){dirty=false;period=b.dataset.period;draw()}});
 $('thManager').onclick=()=>{
 const w=window.open('about:blank','_blank');if(!w)return say('Açılır pencereye izin verin.');
 w.opener=null;
 const sufficient=new Set(list.map(r=>r.code)).size>=5;
 w.document.body.style.cssText='font:18px/1.6 system-ui;max-width:720px;margin:10% auto;padding:20px;color:#143b50';
 w.document.body.innerHTML='<h1>Okul rehberlik özeti</h1><p>'+from+' – '+to+'</p>'+(sufficient?'<h2>'+list.length+' faaliyet kaydı</h2><p>'+done.length+' tamamlandı · '+(list.length-done.length)+' açık</p>':'Beşten az farklı öğrenci için sonuç gösterilmez.');
 };
 $('thSummary').insertAdjacentHTML('beforeend','<h4>Ajanda</h4>'+calendar.map(({d,r,i})=>'<p>'+d+' · '+esc(r.code)+' · '+(i?'Takip / ':'')+esc(r.kind)+' · '+esc(r.state)+'</p>').join(''));
 editor(select('Süreç','kind',pdrTypes)+select('İhtiyaç','need',['Uyum','Devam','Akademik','Sosyal','Aile','Diğer'])+select('Aşama','state',['Planlandı','Görüşüldü','Başvuru yapıldı','Yanıt bekleniyor','İzlemede','Tamamlandı'])+input('Karar / adım (kişisel bilgi yazmayın)','action','text','','required maxlength="140"')+input('Takip tarihi','next','date'),r=>{
 if(r.next&&r.next<r.day)throw Error('Takip tarihi önce olamaz.');return r});
 $('thLog').innerHTML='<h3>Bekleyen hatırlatmalar</h3>'+due.map(r=>'<p>'+esc(r.code)+' · '+esc(r.kind)+' · '+(r.next||r.day)+'</p>').join('')+'<h3>Öğrenci gelişim çizelgesi</h3>'+own.map(r=>`<p>${r.day} · ${esc(r.kind)} · ${esc(r.action)} · ${esc(r.state)} ${r.state==='Tamamlandı'?'':'<button data-finish="'+esc(r.id)+'">Tamamla</button>'}</p>`).join('');
 desk.querySelectorAll('[data-finish]').forEach(b=>b.onclick=async()=>{if(!guard())return;try{await save(rows.map(r=>r.id===b.dataset.finish?{...r,state:'Tamamlandı',closed:today()}:r))}catch(e){say(e.message)}})
}
function bep(own){
 const topics=[...new Set([draft?.topic,...own.map(r=>r.topic)].filter(Boolean))];
 if(!topics.includes(selected))selected=topics[0]||'';
 const list=own.filter(r=>r.topic===selected),first=list[0],last=list.at(-1),src=last||(draft?.topic===selected?draft:{})||{};
 const link=src.url||'https://tymm.meb.gov.tr/';
 $('thSummary').innerHTML='<h3>'+esc(current)+' · Hedef gelişimi</h3><select id="thGoal" aria-label="İzlenen hedef">'+topics.map(t=>'<option>'+esc(t)+'</option>').join('')+'</select>'+
 (first?'<p>'+esc(selected)+' · Başlangıç %'+first.percent+' → son %'+last.percent+' · hedef %'+last.target+'</p>'+chart(list.map(r=>[r.day,r.percent]))+list.map(r=>'<p>'+r.day+' · Bağımsız '+r.free+'/'+r.total+' · Sözel '+r.voice+' · Fiziksel '+r.help+' · '+esc(r.decision)+' · '+esc(r.review)+' · '+esc(r.ref||'Kod bekleniyor')+'</p>').join(''):'<p>Beceri satırından izlemeye alın veya aşağıda yeni hedef girin.</p>');
 $('thGoal').value=selected;$('thGoal').onchange=e=>{if(guard()){dirty=false;selected=e.target.value;draw()}};
 const num=(label,n,v,min=0,max=100)=>input(label,n,'number',v,'min="'+min+'" max="'+max+'" required');
 editor(input('Beceri / gözlenebilir davranış','topic','text',selected,'required maxlength="280"')+input('Program kodu (kaynakta doğrulayın)','ref','text',src.ref)+input('MEB program bağlantısı','url','url',link,'required')+
 num('Fırsat sayısı','total',10,1)+num('Bağımsız doğru','free',0)+num('Sözel ipucuyla','voice',0)+num('Fiziksel yardımla','help',0)+num('Başarı ölçütü (%)','target',last?.target||80,1)+num('Ardışık oturum','repeat',last?.repeat||3,1,20)+select('Birim kararı','decision',['Sürdür','Değiştir','Tamamla'])+input('BEP birimi değerlendirmesi','review','text','','required maxlength="240"'),r=>{
 const u=new URL(r.url);if(u.protocol!=='https:'||!u.hostname.endsWith('.meb.gov.tr'))throw Error('MEB bağlantısı gerekli.');
 if(+r.free + +r.voice + +r.help>+r.total)throw Error('Yardım düzeyleri toplamı fırsat sayısını aşıyor.');
 if(!r.topic.trim())throw Error('Beceri girin.');selected=r.topic;return {...r,percent:Math.floor(100*r.free/r.total)}});
 const f=$('thEdit').firstChild;if(!f||f.nodeName!=='FORM')return;
 const hint=document.createElement('p');f.after(hint);
 const source=document.createElement('a');source.href=link;source.rel='noopener';source.target='_blank';source.textContent=src.ref?'Program kaynağını aç · '+src.ref:'MEB programında eşleştirme ara';hint.after(source);
 function goal(){
 const r=Object.fromEntries(new FormData(f)),pct=Math.floor(100*r.free/r.total);
 const series=own.filter(x=>x.topic===r.topic&&x.day<=r.day).map(x=>x.percent).concat(pct).slice(-r.repeat);
 hint.textContent='Önerilen hedef • '+r.topic+' becerisinde '+r.repeat+' ardışık oturumda en az %'+r.target+' bağımsız başarı. Bu ölçüm %'+pct+'. '+(series.length===+r.repeat&&series.every(n=>n>=+r.target)?'Ölçüt sağlandı. Birim kalıcılığı değerlendirsin.':series.length>=3&&new Set(series).size===1?'İlerleme sabit. İpucu ve materyali gözden geçirin.':'Öğretimi ve ölçümü sürdürün.')
 }
 f.oninput=goal;goal();
}
window.addEventListener('kr-target',e=>{
 if(!guard())return;dirty=false;draft=e.detail;selected=draft.topic;
 const c=$('bepCode').value.trim().toUpperCase();
 if(!valid(c)){current='';who.value=''}else if(c!==current){try{add([{code:c}]);who.value=current=c}catch(err){return say(err.message)}}
 draw();root.scrollIntoView()
});
window.addEventListener('kr-coach-selected',e=>{
 if(mode!=='coach'||!e.detail||!valid(e.detail.code))return;
 const {code,className}=e.detail;
 if(code===current)return;
 try{add([{code,className:className==='Genel'?'':className}]);current=who.value=code;
 const el=$('kbCode');if(el&&el.value!==code){el.value=code;el.dispatchEvent(new Event('change',{bubbles:true}))}
 if(!desk.hidden)draw()}catch(e){say(e.message)}
});
window.addEventListener('pagehide',()=>{if(key)lock()});
})();
