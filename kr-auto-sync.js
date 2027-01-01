/* Account-scoped encrypted workspace. Only explicit work records are portable. */
(()=>{
'use strict';
if(window!==top||window.krSyncLoaded)return;
window.krSyncLoaded=true;
const session='kr.sync.unlock.2',meta='kr.sync.base.2',table='kr_workspaces_v2',pdr='pdr360';
const panel=document.getElementById('krSyncPanel');
const favorites='kr.ui.favorites.1';
function decodeFavorites(raw){
 const list=JSON.parse(raw??'[]');
 if(!Array.isArray(list)||list.some(x=>typeof x!=='string'||!/^[-a-zA-Z0-9_]+\.html$/.test(x)))stop('Favori listesi okunamadı. Eşitleme durdu.');
 return [...new Set(list)];
}
const ids=new Set(('kr.ui.favorites.1 kr.bep.pro.1 kr_academic_coaching_v1 kr_kocluk_karne_v1 kr_kocluk_ogrenciler_v1 kr_kocluk_detay_profil_v1 kapsarota_kocluk_kazanim_v1 kr_akademik_gelisim_v1 kapsarota_kocluk_studyo_v1 kapsarota_bep_roster_v1 kapsarota_bep_draft_v1 kapsarota_kdf_draft_v1 kr_bep_veri_takibi_v1 kr_bep_alt_kazanim_v1 kr_bep_active_file_v1 kr_risk_haritasi_saved_v1 kr_bilsem_atolye_v2 kr_bilsem_sessions_v2 kr_bilsem_profile kapsarota_ai_chat_v1').split(' '));
const allowed=k=>ids.has(k)||/^kr\.daily\.v1\.(?:student|[01245])\.[012]$/.test(k)||/^(kr\.mat\.v1\.\d+$|kr-bep-monitor-v1:|kr\.iokbs\.(mini\.)?v1\.|kr_study_v2_)/.test(k);
const $=id=>document.getElementById('krSync'+id);
const enc=new TextEncoder(),pack=x=>{let s='',b=new Uint8Array(x);for(let i=0;i<b.length;i+=16384)s+=String.fromCharCode(...b.subarray(i,i+16384));return btoa(s)};
const bytes=x=>Uint8Array.from(atob(x),c=>c.charCodeAt(0));
const hash=async v=>pack(await crypto.subtle.digest('SHA-256',enc.encode(v)));
const stop=m=>{throw new Error(m)};
let db,user,key,salt,active=false,running=false,dirty=true,conflict=null,version='',lastCheck=0;
let creating=false;
function status(m,state='warn'){
 const box=$('Status');if(box){box.textContent=m;box.setAttribute?.('data-state',state)}
 if(panel&&$('Help')?.open)$('HelpStatus').textContent=m;
}
function mode(create){
 creating=create;
 $('Create').setAttribute?.('aria-pressed',String(create));
 $('Existing').setAttribute?.('aria-pressed',String(!create));
 $('Repeat').hidden=!create;
 $('Label').textContent=create?'Yeni eşitleme parolası':'Eşitleme parolası';
 $('Rule').textContent=create?passHint:'İlk cihazda belirlediğiniz parolayı girin. Kurtarma dosyası gerekmez.';
 $('Pass').autocomplete=create?'new-password':'current-password';
 $('Pass').value=$('Again').value='';
 $('Reveal').checked=false;
 $('Pass').type=$('Again').type='password';
 $('Check').textContent='';
 $('Open').textContent=create?'Parola oluştur ve eşitle':'Eşitlemeyi aç';
}
const passHint='Yeni eşitleme parolası en az 8 karakter, bir rakam ve bir özel karakter (ör. !, #, %) içermeli.';
const validNew=p=>Array.from(p).length>=8&&/[0-9]/.test(p)&&/[\p{P}\p{S}]/u.test(p);
async function derive(pass,salt){
 const k=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveBits']);
 return pack(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:bytes(salt),iterations:600000},k,256));
}
async function cipher(data,decrypt=false,secret=key,nonceSalt=salt){
 const k=await crypto.subtle.importKey('raw',bytes(secret),'AES-GCM',false,['encrypt','decrypt']);
 const iv=decrypt?bytes(data.iv):crypto.getRandomValues(new Uint8Array(12));
 const cfg={name:'AES-GCM',iv,additionalData:enc.encode('KapsaRota-workspace-v2:'+user)};
 if(decrypt){
  const result=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt(cfg,k,bytes(data.box))));
  if(!result||Array.isArray(result)||Object.entries(result).some(([k,v])=>!(allowed(k)||k===pdr)||typeof v!=='string'))stop('Arşiv biçimi geçersiz.');
  return result;
 }
 return JSON.stringify({salt:nonceSalt,iv:pack(iv),box:pack(await crypto.subtle.encrypt(cfg,k,enc.encode(JSON.stringify(data))))});
}
async function collect(){
 const out={};
 for(const k of Object.keys(localStorage).filter(allowed).sort())out[k]=localStorage.getItem(k);
 const state=await window.KapsaPdrStore.syncRead();
 if(state)out[pdr]=JSON.stringify(state);
 return Object.fromEntries(Object.keys(out).sort().map(k=>[k,out[k]]));
}
async function fingerprints(data){
 const result={};for(const [k,v] of Object.entries(data))result[k]=await hash(v);
 return result;
}
function merge(local,remote,base){
 const result={},conflicts=[];
 for(const k of new Set([...Object.keys(local),...Object.keys(remote),...Object.keys(base)])){
  const a=local[k],b=remote[k],c=base[k];
  if(a!==b&&a!==c&&b!==c){conflicts.push(k);continue}
  const chosen=a===undefined&&b!==undefined?b:a===c?b:a;if(chosen!==undefined)result[k]=chosen;
 }
 return {result,conflicts};
}
function baseInfo(){
 const base=JSON.parse(localStorage.getItem(meta)||'{}');
 if(base.uid&&base.uid!==user)stop('Bu tarayıcı başka bir hesaba bağlı. Ayrı bir tarayıcı profili kullanın.');
 return base;
}
async function verify(){
 const {data,error}=await db.auth.getUser();
 if(error||!data.user||data.user.is_anonymous||data.user.id!==user)stop('Aynı üye hesabıyla tekrar giriş yapın.');
}
async function readCloud(){
 const r=await db.from(table).select('revision,envelope').eq('owner_id',user).maybeSingle();
 if(r.error)stop('Buluta erişilemedi. Kayıtlarınız cihazda kaldı.');
 return r.data;
}
async function restore(before,after){
 const state=after[pdr]?JSON.parse(after[pdr]):null;
 if(state&&!Array.isArray(state.students))stop('PDR kaydı doğrulanamadı.');
 if(JSON.stringify(await collect())!==JSON.stringify(before))stop('Cihazdaki kayıt değişti. Tekrar eşitleyin.');
 const change=(a,b)=>{
   for(const k of new Set([...Object.keys(a),...Object.keys(b)])){
    if(k===pdr||a[k]===b[k])continue;
    if(b[k]===undefined)localStorage.removeItem(k);else localStorage.setItem(k,b[k]);
   }
 };
 try{
   change(before,after);
   if(before[pdr]!==after[pdr])await window.KapsaPdrStore.syncReplace(state,before[pdr]);
 }catch(e){change(after,before);throw e}
}
function locked(){
 return !active||JSON.parse(sessionStorage.getItem(session)||'{}').uid!==user;
}
async function connect(){
 if(!db){
   const lib=await import('./kr-uyelik-2.120.1.js');
   if(!window.KAPSA_AUTH)await import('./auth-config.js');
   db=window.krSyncClient||lib.createClient(KAPSA_AUTH.url,KAPSA_AUTH.publishableKey);
 }
}
async function sync(pass,prefer,create=false){
 if(running)return;
 running=true;
 try{
  if(!pass&&locked())return status('Önce eşitleme parolanızı girin.');
  await connect();
  if(!window.KapsaPdrStore)await import('./kr-pdr-store.js?v=sync3');
  if(pass){active=false;sessionStorage.removeItem(session)}
  if(pass||!user)user=(await db.auth.getUser()).data.user?.id;
  await verify();
  const base=baseInfo(),row=await readCloud(),rev=row?.revision||'';
  const env=row?JSON.parse(row.envelope):null;
  if(pass){
   // Existing encrypted archives must remain readable with their original passphrase.
   if(!env&&base.rev)stop('Önceki bulut kaydı bulunamadı. Yeni kayıt oluşturulmadı. Hesabınızı kontrol edin.');
   if(env&&create){mode(false);return status('Bu hesapta eşitleme zaten kurulu. Önceki parolanızı girin.')}
   if(!env&&!create){mode(true);return status('Bu hesapta henüz eşitleme kurulmamış. Yeni bir parola belirleyin.')}
   if(!env&&!validNew(pass))return status(passHint);
   if(!env&&!confirm('Bu hesap için yeni bir şifreli bulut alanı oluşturulsun mu? İlk eşitlemeden sonra kurtarma dosyanızı indirin.'))return status('Eşitleme başlatılmadı.');
   salt=env?.salt||pack(crypto.getRandomValues(new Uint8Array(16)));
   key=await derive(pass,salt);
  }else{
   if(locked())stop('Eşitleme kilitli.');
   if(!row&&base.rev)stop('Bulut kopyası bulunamadı. Üye panelinde yeniden kontrol edin.');
  }
  let remote={};
  if(env)try{remote=await cipher(env,true)}catch{stop('Parola hatalı veya bulut kopyası açılamadı. Hiçbir kayıt değiştirilmedi.')}
  if(pass){
   sessionStorage.setItem(session,JSON.stringify({uid:user,key,salt}));active=true;
  }
  if(locked())return;
  const local=await collect(),a=await fingerprints(local),b=await fingerprints(remote);
  const {result,conflicts}=merge(a,b,base.hashes||{});
  let combined;
  if(local[favorites]!==undefined||remote[favorites]!==undefined){
   const left=decodeFavorites(local[favorites]),right=decodeFavorites(remote[favorites]);
   const old=new Set(base.favoriteList||[]);
   // First pairing takes the union. Later removals apply only to previously shared items.
   if(local[favorites]!==undefined&&remote[favorites]!==undefined&&a[favorites]!==b[favorites]){
     const list=right.filter(p=>!old.has(p)||left.includes(p));
     for(const p of left)if(!right.includes(p)&&!old.has(p))list.push(p);
     combined=JSON.stringify(list);
     result[favorites]=await hash(combined);
     const i=conflicts.indexOf(favorites);if(i>=0)conflicts.splice(i,1);
   }
  }
  if(conflicts.length){
   if(!prefer||!conflict||conflict.rev!==rev||conflict.local!==JSON.stringify(a)){
    conflict={rev,local:JSON.stringify(a)};
    if(panel)$('Conflict').hidden=false;
    stop('İki farklı sürüm var. Otomatik yazma durdu. Üye panelinden sürümü seçin.');
   }
   if(!confirm('Çakışan kayıtlar için '+(prefer==='local'?'bu cihaz':'bulut')+' kullanılacak. Diğer sürüm şifreli dosya olarak indirilecek. Devam edilsin mi?'))return;
   const link=document.createElement('a');
   link.href=URL.createObjectURL(new Blob([prefer==='local'?row.envelope:await cipher(local)],{type:'application/json'}));
   link.download='KapsaRota-onceki-surum-'+Date.now()+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
   for(const k of conflicts){const h=(prefer==='local'?a:b)[k];if(h!==undefined)result[k]=h}
  }
  const merged={};for(const k of Object.keys(result).sort())merged[k]=result[k]===a[k]?local[k]:remote[k];
  if(combined!==undefined)merged[favorites]=combined;
  const differs=h=>Object.keys({...result,...h}).some(k=>result[k]!==h[k]);
  const pull=differs(a),push=!row||differs(b);
  if(pull&&!panel)stop('Bulutta yeni kayıt var. Üye panelinde eşitleyin ve bu sayfayı yenileyin.');
  if(pull||push){
   await verify();if(locked())return;
   if((baseInfo().rev||'')!==(base.rev||''))stop('Başka sekmede eşitleme yapıldı. Yeniden deneyin.');
  }
  let next=rev;
  if(push){
   const envelope=await cipher(merged);
   if(envelope.length>16000000)stop('Bulut sınırı aşıldı. Cihaz kayıtları korundu.');
   const q=db.from(table);
   const write=row?q.update({envelope}).eq('owner_id',user).eq('revision',rev):q.insert({owner_id:user,envelope});
   const r=await write.select('revision').single();
   if(r.error||!r.data?.revision||r.data.revision===rev)stop('Yazma doğrulanmadı. Başka cihazda değişiklik olabilir. Yeniden eşitleyin.');
   next=r.data.revision;
  }
  if(locked())return;
  if(pull){
    await restore(local,merged);
    if(typeof window.dispatchEvent==='function')window.dispatchEvent(new Event('kr-workspace-restored'));
  }
  localStorage.setItem(meta,JSON.stringify({uid:user,rev:next,hashes:result,favoriteList:decodeFavorites(merged[favorites])}));
  conflict=null;if(panel)$('Conflict').hidden=true;
  version=JSON.stringify(Object.fromEntries(Object.keys(merged).sort().map(k=>[k,merged[k]])));lastCheck=Date.now();dirty=false;
  if(pass&&panel)mode(false);
  const notice=create?'✓ Eşitleme parolanız oluşturuldu. Şifreli bulut kaydınız hazır. Kurtarma dosyanızı indirin. ':pass?'✓ Parolanız doğrulandı. Bu sekmede eşitleme açık. ':'';
  status(notice+'Eşitlendi · '+new Date().toLocaleTimeString('tr-TR')+(pull?' · Açık çalışma sekmelerini yenileyin.':''),'ok');
 }catch(e){lastCheck=Date.now();status(e.message||'Eşitleme tamamlanamadı.');dirty=false}
 finally{running=false}
}

function pause(){
 if(panel){$('Consent').checked=false;mode(false);for(const id of ['New','Confirm','Rescue'])if($(id))$(id).value='';}
 active=false;key=null;sessionStorage.removeItem(session);status('Eşitleme durduruldu. Yerel kayıtlar bu tarayıcıda kalır.');
}
async function tick(){
 if(!active||running||conflict||document.hidden||Date.now()-lastCheck<1200)return;
 try{
  if(locked()){pause();return}
  if(dirty||Date.now()-lastCheck>60000||JSON.stringify(await collect())!==version)await sync();
 }catch{status('Yerel kayıt okunamadı. Üye panelini kontrol edin.')}
}
function start(){
 if(panel){
  $('Existing').onclick=()=>{if(!running){mode(false);status('Mevcut eşitleme parolanızı girin.','idle')}};
  $('Create').onclick=()=>{if(!running){mode(true);status('Yeni parola belirleyin ve tekrar girin.','idle')}};
  $('Reveal').onchange=()=>{$('Pass').type=$('Again').type=$('Reveal').checked?'text':'password'};
  $('Pass').oninput=$('Again').oninput=()=>{
   const p=$('Pass').value;
   $('Check').textContent=!creating||!p?'':!validNew(p)?passHint:p!==$('Again').value?'İki kutuya aynı parolayı girin.':'✓ Parolalar eşleşiyor. Oluşturmak için aşağıdaki düğmeye basın.';
  };
  $('Open').onclick=async()=>{
   if(running)return;
   const pass=$('Pass').value;
   if(creating&&!validNew(pass))return status(passHint);
   if(!pass)return status('Eşitleme parolanızı girin.');
   if(creating&&pass!==$('Again').value)return status('Parola tekrarı eşleşmedi.');
   if(!$('Consent').checked)return status('Önce bu cihazdaki kayıtların size ait olduğunu onaylayın.');
   const create=creating;mode(create);
   $('Open').disabled=true;
   try{status('Hesap ve kayıtlar kontrol ediliyor…','idle');await sync(pass,null,create)}
   finally{$('Open').disabled=false}
  };
  $('SaveKey').onclick=async()=>{
   if(running||locked())return status('Önce eşitlemeyi açın.');
   running=true;
   try{
    await connect();await verify();
    const row=await readCloud();
    await cipher(JSON.parse(row.envelope),true);
    if(locked())return;
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([JSON.stringify({uid:user,key,salt})],{type:'application/json'}));
    link.download='KapsaRota-kurtarma-'+Date.now()+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    status('Kurtarma dosyası için indirme başlatıldı. Dosyayı güvenli bir yerde saklayın.','ok');
   }catch{status('Anahtar doğrulanamadı. Eşitlemeyi yeniden açın.')}
   finally{running=false}
  };
  $('Reset').onclick=async()=>{
   if(running)return;
   const pass=$('New').value,file=$('Rescue').files?.[0];
   if(!validNew(pass))return status(passHint);
   if(pass!==$('Confirm').value)return status('Parola tekrarı eşleşmedi.');
   if(!file&&locked())return status('Kurtarma dosyasını seçin veya eşitlemenin açık olduğu sekmeyi kullanın.');
   running=true;
   try{
    await connect();
    if(!active)user=(await db.auth.getUser()).data.user?.id;
    await verify();baseInfo();
    if(file&&file.size>2048)stop('Dosya geçersiz.');
    const token=file?JSON.parse(await file.text()):{uid:user,key,salt};
    const row=await readCloud(),env=JSON.parse(row.envelope);
    if(token.uid!==user||token.salt!==env.salt||!token.key)stop('Anahtar geçersiz.');
    const remote=await cipher(env,true,token.key);
    if(!confirm('Bulut kayıtları yeni parola ile şifrelenecek. Diğer cihazlarda yeni parolayı girmeniz gerekecek. Devam edilsin mi?'))return;
    const s=pack(crypto.getRandomValues(new Uint8Array(16))),k=await derive(pass,s);
    const envelope=await cipher(remote,false,k,s);
    await verify();
    if(!file&&locked())return status('Eşitleme kilitlendi.');
    const r=await db.from(table).update({envelope}).eq('owner_id',user).eq('revision',row.revision).select('revision').single();
    if(r.error||!r.data?.revision||r.data.revision===row.revision)return status('Değişiklik doğrulanamadı. Bulut sürümünü kontrol edin.');
    mode(false);
    pause();conflict=null;$('Conflict').hidden=true;
    status('Parola yenilendi. Yeni parolayla eşitlemeyi açıp yeni kurtarma dosyasını indirin.','ok');
   }catch{status('Parola değişikliği doğrulanamadı. Hesabı, bağlantıyı ve kurtarma dosyasını kontrol edin.')}
   finally{running=false}
  };
  $('Now').onclick=()=>sync();
  $('Stop').onclick=pause;
  $('Local').onclick=()=>sync(null,'local');$('Remote').onclick=()=>sync(null,'remote');
  $('Import').onchange=async e=>{
   const file=e.target.files[0];e.target.value='';
   if(!file||running||locked())return status('Önce eşitleme kilidini açın.');
   running=true;
   try{
    await verify();
    const data=await cipher(JSON.parse(await file.text()),true);
    if(!confirm('Dosyadaki alanlar bu cihazda geri yüklensin mi? Mevcut kayıtların önce şifreli yedeğini indirin.'))return;
    const before=await collect();
    await restore(before,{...before,...data});pause();status('Yerel kopya geri yüklendi. Kontrol ettikten sonra yeniden eşitleyin.');
   }catch{status('Dosya açılamadı. Hesabı ve eşitleme parolasını kontrol edin.')}
   finally{running=false}
  };
  $('Backup').onclick=async()=>{
   if(locked())return status('Önce eşitleme kilidini açın.');
   try{
    await verify();const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([await cipher(await collect())],{type:'application/json'}));
    link.download='KapsaRota-esitleme-'+Date.now()+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
   }catch{status('Yedek oluşturulamadı.')}
  };
 }
 const cache=JSON.parse(sessionStorage.getItem(session)||'null');
 if(!cache?.key)return;
 user=cache.uid;key=cache.key;salt=cache.salt;active=true;
 if(!panel){
  const link=document.createElement('a');link.href='panel.html#esitleme';link.id='krSyncStatus';link.className='no-print';
  link.style.cssText='position:fixed;bottom:8px;left:8px;z-index:9900;background:#43203b;color:white;padding:7px 12px;max-width:70vw;border-radius:12px;font:13px system-ui';
  link.textContent='Eşitleme kontrol ediliyor…';document.body.append(link);
 }
 tick();
}
window.addEventListener('online',tick);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick();else if(active&&!conflict&&!running)sync()});
window.addEventListener('focus',tick);
window.addEventListener('kr-sync-change',()=>{dirty=true;setTimeout(tick,450)});
window.addEventListener('storage',e=>{if(e.key?.startsWith('sb-')&&!e.newValue)pause()});
window.addEventListener('kr-signout',pause);
setInterval(tick,4000);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();