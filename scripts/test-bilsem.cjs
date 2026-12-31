const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('bilsem-atolyesi.html','utf8');
const elements=new Map();
class El {
 constructor(){this.style={setProperty(){}};this.children=[];this.dataset={};this.classList={toggle(){},add(){}};this.value='10';this._html='';this.hidden=false;}
 set innerHTML(v){this._html=v;this.children=[];}
 get innerHTML(){return this._html}
 insertBefore(el,before){const i=this.children.indexOf(before);this.children.splice(i<0?this.children.length:i,0,el);return el}
 add(el){this.appendChild(el)}
 appendChild(el){this.children.push(el);}
 querySelector(){return null;}
 querySelectorAll(sel){if(sel==='button')return this.children;return [];}
 setAttribute(k,v){this[k]=v;}
 addEventListener(){}
 scrollIntoView(){}
 insertAdjacentHTML(_,s){this._html=s+this._html;}
}
const get=id=>{if(!elements.has(id))elements.set(id,new El());return elements.get(id)};
const map=new Map();
const document={getElementById:get,querySelectorAll(){return []},createElement(){return new El()},body:new El()};
const localStorage={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
const ctx={Option:class{constructor(text,value){this.text=text;this.value=value}},URLSearchParams,location:{search:"",hash:""},console,document,localStorage,setTimeout:(fn)=>{fn();return 1},clearTimeout(){},setInterval(){return 1},clearInterval(){},confirm:()=>true,window:{addEventListener(){},speechSynthesis:{cancel(){}}},Date,Math,TextEncoder,TextDecoder,Uint8Array,crypto:require('node:crypto').webcrypto,btoa,atob,Blob,CompressionStream,DecompressionStream};
vm.createContext(ctx);
// Instrument the final IIFE boundary rather than depending on adjacent startup calls.
const scripts=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map(m=>m[1]);
const engines=scripts.filter(s=>s.includes('const TOPIC_KEYS')&&s.includes('const NET_POOL'));
assert.equal(engines.length,1,'BİLSEM engine script not uniquely identified');
const engine=engines[0];
const tail=/\}\)\(\);\s*$/;
assert.match(engine,tail,'BİLSEM engine closure not found');
const js=engine.replace(tail,'globalThis.api={spatialGame,rollFaces,motionRoute,motionScore,motionRows,GENERATORS,TOPIC_KEYS,loadPractice,recordAnswer,skillFor,effectiveLevel,startCoach,continuePractice,stopCoach,startSim,finishSim,renderReport,dayKey,loadState,get state(){return state}, get coach(){return coach}, get currentQ(){return currentQ}, captureBackup, sealBackup, openBackup, applyBackup, sanitizeSnapshot, selectProfile, makeBook, paperFrame, activityTotals, pastDays, saveEncryptedCloud, NET_POOL, netFold, mazeStep, mazeKey, moveMaze, get mazeTrail(){return mazeTrail}, get solutionFrames(){return solutionFrames}, get solutionIndex(){return solutionIndex}, get simQueue(){return simQueue}, get simActive(){return simActive}};\n  })();');
vm.runInContext(js,ctx,{timeout:15000});
const a=ctx.api;
assert.ok(a,'BİLSEM test instrumentation did not initialize');
assert.equal(a.TOPIC_KEYS.length,22);
for(let d=0;d<4;d++){
 const faces=[0,1,2,3,4,5];
 assert.deepEqual([...a.rollFaces(a.rollFaces(faces,d),d^1)],faces);
}
assert.equal(a.motionRows([]).length,8);
for(let i=3;i<=7;i++)for(let level=1;level<=3;level++){
 const old=document.createElement;
 class NodeStub extends El{
   append(...args){this.children.push(...args)}
   replaceChildren(){this.children=[]}
   querySelector(){return new NodeStub()}
 }
 document.createElement=()=>new NodeStub();
 try{
 const board=new NodeStub(),msg=new NodeStub();let done=0;
 a.spatialGame(i,level,board,msg,()=>!done,()=>done++,true);
 const buttons=board.children[1].children;
 assert(buttons.length>=2&&msg.textContent);
 if(i===6){for(let j=0;j<7;j++)buttons.forEach(b=>b.onclick());}
 else if(i!==7)buttons[0].onclick();
 if(i!==7)assert.equal(done,1);
 }finally{document.createElement=old}
}
for(const n of [3,4])for(let i=0;i<500;i++){
 const {path,arrows}=a.motionRoute(n,5);
 assert.equal(path.length,6);
 arrows.forEach((dir,j)=>{
 const x=path[j],y=path[j+1];
 assert(y>=0&&y<n*n);
 assert.equal(Math.abs(x%n-y%n)+Math.abs(Math.floor(x/n)-Math.floor(y/n)),1);
 assert.equal(y-x,{'←':-1,'→':1,'↑':-n,'↓':n}[dir]);
 });
}
const gameHistory=[],beforeGame=a.state.solved;
for(const correct of [true,false,true,true,true,true,true,true])gameHistory.push(a.motionScore(gameHistory,correct));
assert.deepEqual(gameHistory.map(x=>x.level),[1,1,1,2,2,3,3,3]);
assert.equal(a.motionRows([gameHistory])[0].length,8);
assert.equal(a.state.solved,beforeGame);
assert.equal(a.NET_POOL.length,35);assert.equal(a.NET_POOL.filter(n=>n.fold.valid).length,11);
for(let lvl=1;lvl<=3;lvl++)for(let i=0;i<200;i++){
 const q=a.GENERATORS.maze(lvl), m=q.maze;
 assert.equal(m.edges.size,m.n*m.n-1);
 assert.equal(q.options.length,4);
 for(const opt of q.options){let at=m.start;
  for(const d of opt.dirs){at=a.mazeStep(m,at,d);if(!at)break;}
  assert.equal(!!at&&a.mazeKey(at)===a.mazeKey(m.end),opt.ok,'maze route validity');
 }
 assert.equal(q.solutionFrames.length,m.dirs.length+1);
 const net=a.GENERATORS.net(lvl);for(const opt of net.options)assert.equal(a.netFold(opt.cells).valid,opt.ok);
}
const bad=[];
for(const [t,g] of Object.entries(a.GENERATORS)) for(let l=1;l<=3;l++) for(let i=0;i<200;i++){
 const q=g(l);
 if(q.topic!==t||q.options.length!==4||q.options.filter(o=>o.ok).length!==1||new Set(q.options.map(o=>o.svg)).size!==4) {bad.push({t,l,prompt:q.prompt,opt:q.options.map(o=>o.svg).map(x=>x.slice(0,130))});break;}
}
console.log('Generator validation problems',JSON.stringify(bad.slice(0,10)));
assert(!bad.length, 'Generator validation failed');
get('coachLength').value='5';
a.startCoach();
assert.equal(a.coach.queue.length,5);
for(let i=0;i<5;i++){
 let q=a.currentQ;
 const correct=q.options.findIndex(o=>o.ok);
 get('prOptions').children[correct].onclick();
 assert.equal(a.coach.done,i+1);
 a.continuePractice();
}
assert.equal(a.coach,null);assert.equal(a.state.daily[a.dayKey()],5);
let topic='rotation';a.state.skill[topic]={level:2,run:0,mistakes:0,stage:0,due:'',assisted:0,independent:0};
const q=a.GENERATORS[topic](2);
a.recordAnswer(q,true,false,true);a.recordAnswer(q,true,false,true);a.recordAnswer(q,true,false,true);
assert.equal(a.effectiveLevel(topic),3);assert.equal(a.effectiveLevel('matrix'),2);
a.recordAnswer(q,false,false,true);a.recordAnswer(q,false,false,true);
assert.equal(a.effectiveLevel(topic),2);
a.recordAnswer(q,true,true);
assert.equal(a.skillFor(topic).assisted,1);
assert(a.skillFor(topic).due>a.dayKey());
assert.equal(a.loadState(1).solved,0);
assert.equal(a.loadState(2).solved,11);
a.loadPractice('maze');
assert.equal(get('mazeControls').hidden,false);
get('mazeExplore').onclick();assert.equal(get('mazeNavBox').hidden,false);
const m=a.currentQ.maze;for(const d of m.dirs)a.moveMaze(d);assert.match(get('mazeStatus').textContent,/B hedefine ulaştın/);
get('prOptions').children[a.currentQ.options.findIndex(o=>o.ok)].onclick();
assert(a.skillFor('maze').assisted>=1);assert.equal(get('solutionWrap').hidden,false);
get('solutionOpen').onclick();assert.equal(a.solutionIndex,0);
get('solutionNext').onclick();assert.equal(a.solutionIndex,1);
a.loadPractice('net');assert.equal(get('solutionWrap').hidden,true);
get('prOptions').children[a.currentQ.options.findIndex(o=>o.ok)].onclick();assert.equal(a.solutionFrames.length,3);
for(const level of [1,2,3]){
 for(const topic of ['matrix','rotation']){
   const q=a.GENERATORS[topic](level);
   assert.ok(q.solutionFrames.length>=3);
   assert.ok(q.solutionFrames.at(-1).html.includes(q.options.find(o=>o.ok).svg));
 }
}
a.startCoach();
const first=a.currentQ, second=a.coach.queue[1], count=a.coach.queue.length;
get('prOptions').children[first.options.findIndex(o=>!o.ok)].onclick();
assert.equal(get('solutionPanel').hidden,false);
assert.equal(get('similarPractice').hidden,false);
get('similarPractice').onclick();
assert.equal(a.currentQ.topic,first.topic);
assert.equal(a.coach.queue.length,count+1);
assert.equal(a.coach.queue[2],second);
assert.equal(get('similarPractice').hidden,true);
get('prOptions').children[a.currentQ.options.findIndex(o=>o.ok)].onclick();
a.continuePractice();
assert.equal(a.currentQ.topic,second);
a.stopCoach();
a.startSim(25,0);
assert.equal(a.simQueue.length,25);assert.equal(new Set(a.simQueue.map(q=>q.topic)).size,20);
assert(a.simActive);a.finishSim(true);assert(!a.simActive);
a.startSim(3,0,'rotation');assert(a.simQueue.every(q=>q.topic==='rotation'));a.finishSim(true);
console.log('PASS: 13200 generated items, 22 topic keys, exactly one correct and four distinct options; daily session, skill adaptation, due dates, saved grade separation and simulation flow.');

(async()=>{
  const old=a.state.solved;
  a.selectProfile('B');assert.equal(a.state.solved,0);
  a.recordAnswer(a.GENERATORS.events(2),true);
  assert.equal(a.state.solved,1);assert.equal(a.activityTotals(a.pastDays(7)).ind,1);
  const snapshot=a.captureBackup(),pw='sadece-test-parolasi-123';
  const cipher=await a.sealBackup(snapshot,pw);
  assert(!JSON.stringify(cipher).includes('profile'));
  assert.equal((await a.openBackup(cipher,pw)).data.solved,1);
  await assert.rejects(a.openBackup(cipher,'hatali-test-parolasi-123'));
  const changed={...cipher,c:cipher.c.replace(/^./,m=>m==='A'?'B':'A')};
  assert.notEqual(changed.c,cipher.c);
  await assert.rejects(a.openBackup(changed,pw));
  a.selectProfile('A');assert.equal(a.state.solved,old);
  assert(a.applyBackup(await a.openBackup(cipher,pw)));assert.equal(a.state.solved,1);
  a.selectProfile('A');assert.equal(a.state.solved,old);
  const book=a.makeBook('mix',18);
  assert.equal(book.length,18);assert(book.every(q=>!['memory','digit','music','auditory','listening'].includes(q.topic)));
  assert(a.makeBook('net',12).every(q=>q.topic==='net'));
  assert.equal((a.paperFrame(5).match(/<circle /g)||[]).length,4);
  const user={id:'TEST-account',email_confirmed_at:'2026-12-19',user_metadata:{untouched:'yes'}};
  let updates=0;
  const client={auth:{getUser:async()=>({data:{user:structuredClone(user)}}),updateUser:async({data})=>{updates++;Object.assign(user.user_metadata,data);return {data:{user}};}}};
  await a.saveEncryptedCloud(client,structuredClone(user),cipher);assert.equal(updates,1);
  assert.equal(user.user_metadata.untouched,'yes');
  assert.equal((await a.openBackup(user.user_metadata.kr_bilsem_encrypted_backup_v1,pw)).data.solved,1);
  await assert.rejects(a.saveEncryptedCloud(client,structuredClone(user),{...cipher,c:'A'.repeat(5000)}));
  assert.equal(updates,1);
  await a.saveEncryptedCloud(client,structuredClone(user),null);assert.equal(updates,2);
  assert.equal(user.user_metadata.kr_bilsem_encrypted_backup_v1,null);
  console.log('PASS: profile isolation, weekly summaries, printable booklet, paper symmetry, AES-GCM round trip and tamper/wrong-password rejection, mocked cloud write/read-back and size cap.');
})().catch(e=>{console.error(e);process.exitCode=1;});

