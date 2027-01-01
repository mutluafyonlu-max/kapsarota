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
 return {local,nodes,get state(){return state},set state(v){state=v},async open(pass='this is a test pass'){nodes.krSyncConsent.checked=true;nodes.krSyncPass.value=nodes.krSyncAgain.value=pass;await nodes.krSyncOpen.onclick();return nodes.krSyncStatus.textContent},now(){return nodes.krSyncNow.onclick()}}
}
(async()=>{
const a=device(),b=device();
a.state={students:[{meetings:[{note:'example123'}]}]};a.local['kr.bep.pro.1']='A';a.local.kr_gemini_vision_key='key';a.local.kr_academic_coaching_v1='x'.repeat(210000);
console.log(await a.open());assert(!cloud.envelope.includes('example123'));console.log(await b.open());assert.deepEqual(a.state,b.state);assert.equal(b.local['kr.bep.pro.1'],'A');assert.equal(b.local.kr_gemini_vision_key,undefined);assert.equal(b.local.kr_academic_coaching_v1.length,210000);
b.local['kr.bep.pro.1']='B';await b.now();await a.now();assert.equal(a.local['kr.bep.pro.1'],'B');
a.local['kr.bep.pro.1']='A2';b.local['kr.bep.pro.1']='B2';await a.now();await b.now();assert.match(b.nodes.krSyncStatus.textContent,/farklı sürüm/);
assert.match(await device().open('wrong passphrase'),/Parola hatalı/);console.log('PASS')
})()