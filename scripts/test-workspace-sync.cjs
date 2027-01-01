const assert=require('node:assert/strict');
const src=require('node:fs').readFileSync(require('node:path').resolve(__dirname,'../kr-auto-sync.js'),'utf8').replace("const lib=await import('./kr-uyelik-2.120.1.js');","const lib={};");
let cloud=null,id=0;
function device(){
 const store=()=>Object.create({getItem(k){return this[k]??null},setItem(k,v){this[k]=v},removeItem(k){delete this[k]}});
 const local=store(),session=store(),nodes={krSyncConsent:{},krSyncPass:{},krSyncAgain:{}};
 const doc={getElementById(k){return nodes[k]??={}},addEventListener(){},createElement(){return {click(){}}}};
 let state=null;
 const client={auth:{getUser:async()=>({data:{user:{id:'abc'}}})},from(){let write,revision;return {
 select(){return this},eq(k,v){if(k==='revision')revision=v;return this},maybeSingle:async()=>({data:cloud}),insert(x){write=x;return this},update(x){write=x;return this},single:async()=>{if(revision!==cloud?.revision)return {error:'conflict'};cloud={...write,revision:String(++id)};return {data:cloud}}
 }}};
 const win={addEventListener(){},KAPSA_AUTH:{},krSyncClient:client,KapsaPdrStore:{syncRead:async()=>state,syncReplace:async v=>state=v}};
 new Function('window','top','document','sessionStorage','localStorage','setInterval','confirm',src)(win,win,doc,session,local,()=>{},()=>true);
 return {session,local,nodes,get state(){return state},set state(v){state=v},async open(pass='Soru42!a'){nodes.krSyncConsent.checked=true;if(!cloud)nodes.krSyncCreate.onclick();nodes.krSyncPass.value=pass;if(!cloud)nodes.krSyncAgain.value=pass;await nodes.krSyncOpen.onclick();return nodes.krSyncStatus.textContent},now(){return nodes.krSyncNow.onclick()}}
}
(async()=>{
const a=device(),b=device();
for(const bad of ['Abcd1!x','abcdefgh!','abcdefg1','1234567 ','uzunparoladaözelkarakteryok1','uzunparoladarakamyok!']){
 assert.match(await device().open(bad),/8 karakter/);
 assert.equal(cloud,null);
}
const fav='kr.ui.favorites.1',daily='kr.daily.v1.student.1';
a.local[fav]='["bep-pro.html"]';b.local[fav]='["bilsem-atolyesi.html"]';
a.local['kr.ui.recent.1']='["private.html"]';
a.local[daily]='2027-01-01';
a.state={students:[{meetings:[{note:'example123'}]}]};a.local['kr.bep.pro.1']='A';a.local.kr_gemini_vision_key='key';a.local.kr_academic_coaching_v1='x'.repeat(210000);
assert.match(await a.open(),/parolanız oluşturuldu/);assert(!cloud.envelope.includes('example123'));assert.match(await b.open(),/Parolanız doğrulandı/);assert.deepEqual(a.state,b.state);assert.equal(b.local['kr.bep.pro.1'],'A');assert.equal(b.local.kr_gemini_vision_key,undefined);assert.equal(b.local.kr_academic_coaching_v1.length,210000);
assert.deepEqual(JSON.parse(b.local[fav]),['bep-pro.html','bilsem-atolyesi.html']);
assert.equal(b.local[daily],'2027-01-01');assert.equal(b.local['kr.ui.recent.1'],undefined);
await a.now();assert.equal(a.local[fav],b.local[fav]);
a.local[fav]='["bilsem-atolyesi.html"]';b.local[fav]='["bep-pro.html","bilsem-atolyesi.html","kocluk.html"]';
await b.now();await a.now();await b.now();
assert.deepEqual(JSON.parse(b.local[fav]),['bilsem-atolyesi.html','kocluk.html']);
assert.equal(a.local[fav],b.local[fav]);
b.local['kr.bep.pro.1']='B';await b.now();await a.now();assert.equal(a.local['kr.bep.pro.1'],'B');
a.local['kr.bep.pro.1']='A2';b.local['kr.bep.pro.1']='B2';await a.now();await b.now();assert.match(b.nodes.krSyncStatus.textContent,/farklı sürüm/);
assert.match(await device().open('wrong passphrase'),/Parola hatalı/);const token=a.session['kr.sync.unlock.2'];
async function reset(d,data){
 d.nodes.krSyncNew={value:'Yeni123!'};d.nodes.krSyncConfirm={value:'Yeni123!'};
 d.nodes.krSyncRescue={files:data?[{text:async()=>data}]:[]};
 await d.nodes.krSyncReset.onclick();return d.nodes.krSyncStatus.textContent;
}
const old=cloud;
assert.match(await reset(device(),'{}'),/doğrulanamadı/);assert.equal(old,cloud);
assert.match(await reset(device(),token),/yenilendi/);
assert.match(await device().open(),/Parola hatalı/);
const c=device();assert.match(await c.open('Yeni123!'),/Eşitlendi/);assert.deepEqual(c.state,a.state);assert.equal(c.local['kr.bep.pro.1'],'A2');
assert.match(await reset(device(),token),/doğrulanamadı/);
assert.match(await reset(c),/yenilendi/);
console.log('PASS')
})()