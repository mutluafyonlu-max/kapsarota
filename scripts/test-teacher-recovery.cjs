const assert=require('node:assert/strict');
const src=require('node:fs').readFileSync(require('node:path').resolve(__dirname,'../kr-veli.js'),'utf8');
const part=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const build=new Function('client','localStorage','user',`
const nodes={},sessionId=user.id,auth=async()=>{},refresh=async()=>{},confirm=()=>true,display=()=>{},panel={prepend(){}};
const document={createElement:()=>({})},$=id=>nodes[id]??={style:{},focus(){}};
`+part('const pack=', 'const error=')+part('const curve=', 'function groupPanel()')+part(' const recovery=document.createElement',' if(getGroup())display(getGroup());else recovery.open=true;')+`
return {$,makePair,getGroup,groupStore};`);
const user={id:'teacher',email:'teacher@example.invalid'};
let pair=null,calls=0;
const client={auth:{signInWithOtp:async o=>{assert.equal(o.email,user.email);assert.equal(o.options.shouldCreateUser,false);return {}},verifyOtp:async o=>o.token==='123456'?{data:{session:{user}}}:{error:true}},
rpc:async(name,{action_name,backup})=>{calls++;assert.equal(name,'kr_teacher_recovery_v1');if(action_name==='save')pair=backup;return {data:{ok:true,pair}}}};
function device(){return build(client,{getItem(k){return this[k]},setItem(k,v){this[k]=v}},user)}
async function send(d,op){d.$('key-action').value=op;await d.$('key-send').onclick()}
async function verify(d,code){d.$('key-code').value=code;await d.$('key-verify').onclick();return d.$('key-status').textContent}
(async()=>{
 const mem={getItem(k){return this[k]},setItem(k,v){this[k]=v}},a=build(client,mem,user),b=device();
 const key=await a.makePair();mem[a.groupStore()]=JSON.stringify(key);
 await send(a,'save');assert.match(await verify(a,'999999'),/doğrulanamadı/);assert.equal(calls,0);
 assert.match(await verify(a,'123456'),/yedeklendi/);
 await send(b,'restore');assert.match(await verify(b,'123456'),/geri yüklendi/);assert.deepEqual(b.getGroup(),key);
 const other=await a.makePair();mem[a.groupStore()]=JSON.stringify(other);
 const c=build(client,mem,user);await send(c,'restore');assert.match(await verify(c,'123456'),/Korundu/);assert.deepEqual(c.getGroup(),other);
 console.log('Teacher recovery PASS');
})();