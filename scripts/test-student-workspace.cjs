const fs=require('node:fs');
const assert=require('node:assert/strict');
const {JSDOM,ResourceLoader,VirtualConsole}=require('jsdom');
const root='http://kapsarota.test';
class Local extends ResourceLoader {
  fetch(s){ const u=new URL(s); if(u.origin!==root)return null; try{return Promise.resolve(fs.readFileSync('.'+u.pathname));}catch{return null;} }
}
const sleep=(ms=80)=>new Promise(r=>setTimeout(r,ms));
async function boot(path,{member=false,roster,risks}={}){
  const filename=path.split('#')[0];
  let src=fs.readFileSync(filename,'utf8');
  if(filename==='panel.html'){
    const auth=src.match(/await import\('\.\/(kr-uyelik-[0-9.]+\.js)'\)/);
    assert.ok(auth && fs.existsSync(auth[1]),'Expected the local membership library');
    src=src.replace(auth[0],"await Promise.resolve(window.__testAuth)");
  }
  if(filename==='risk-haritasi.html')src=src.replace("window.location.assign('pdr-ogrenci-merkezi.html'+(onlyRisk?'#risk-izleme':'#ogrenci-listesi'));","window.__next='pdr-ogrenci-merkezi.html'+(onlyRisk?'#risk-izleme':'#ogrenci-listesi');");
  const vc=new VirtualConsole();const errors=[];
  vc.on('jsdomError',e=>{if(e.type!=='not implemented')errors.push(String(e.detail?.stack??e));});
  const d=new JSDOM(src,{url:root+'/'+path,runScripts:'dangerously',resources:new Local(),virtualConsole:vc,beforeParse(w){
    w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};w.TextEncoder=TextEncoder;
    w.confirm=()=>{w.confirmations=(w.confirmations||0)+1;return true;};
    w.fetch=async s=>new Response(fs.readFileSync('.'+new URL(s,root).pathname));
    if(roster)w.localStorage.setItem('kapsarota_pdr_v1_fallback',JSON.stringify({version:1,students:roster}));
    if(risks)w.localStorage.setItem('kr_risk_haritasi_saved_v1',JSON.stringify({sourceLabel:'Fixture',students:risks}));
    const user={id:'fixture-local-member',email_confirmed_at:'2026-05-01',is_anonymous:false,user_metadata:{}};
    w.__testAuth={createClient:()=>({
      auth:{getSession:async()=>({data:{session:member?{user}:null}}),getUser:async()=>({data:{user}}),
        onAuthStateChange:cb=>{w.__authEvent=cb;}},
      rpc:async()=>({data:null}),
      from:()=>({select:()=>({eq:()=>({order:()=>({limit:async()=>({data:[]})})})})})
    })};
  }});
  await new Promise(r=>d.window.addEventListener('load',r,{once:true}));
  await sleep(120);
  return [d.window,errors];
}
async function main(){
 const [guest,ge]=await boot('panel.html#ogrenci-merkezi');
 assert.equal(guest.document.getElementById('memberArea').hidden,true);
 assert.deepEqual(ge,[]);guest.close();
 const [m,me]=await boot('panel.html#ogrenci-merkezi',{member:true});
 const center=m.document.getElementById('ogrenci-merkezi');
 assert.equal(m.document.getElementById('memberArea').hidden,false, m.document.getElementById('authMessage').textContent);
 const links=[...center.querySelectorAll('a')].map(a=>a.getAttribute('href'));
 for(const link of ['ogrenci-arsivi.html','pdr-ogrenci-merkezi.html#ogrenci-listesi','pdr-ogrenci-merkezi.html#risk-izleme','profesyonel-egitim-koclugu.html'])assert.ok(links.includes(link));
 assert.ok(!links.some(link=>link.includes('?')));
 m.__authEvent('SIGNED_OUT',null);
 assert.equal(m.document.getElementById('memberArea').hidden,true);
 assert.deepEqual(me,[]);m.close();
 const roster=[
  {id:'synthetic-med',className:'8/A',name:'ORNEK-ORTA',riskLevel:'med'},
  {id:'synthetic-high',className:'7/B',name:'ORNEK-YUKSEK',riskLevel:'high'},
  {id:'synthetic-low',className:'6/C',name:'ORNEK-DUSUK',riskLevel:'low'}
 ];
 const [x,xe]=await boot('pdr-ogrenci-merkezi.html#risk-izleme',{roster});
 const id=s=>x.document.getElementById(s);
 assert.equal(id('riskFilter').value,'watch');
 assert.match(id('studentGrid').textContent,/ORNEK-ORTA/);
 assert.match(id('studentGrid').textContent,/ORNEK-YUKSEK/);
 assert.doesNotMatch(id('studentGrid').textContent,/ORNEK-DUSUK/);
 id('studentGrid').querySelector('button[data-open="synthetic-high"]').click();
 assert.equal(id('pTitle').textContent,'ORNEK-YUKSEK');
 for(const a of id('pBridgeLinks').querySelectorAll('a'))assert.ok(!a.href.includes('?')&&!a.href.includes('ORNEK'));
 x.location.hash='#ogrenci-listesi';await sleep();
 assert.equal(id('riskFilter').value,'all');assert.match(id('studentGrid').textContent,/ORNEK-DUSUK/);
 assert.deepEqual(xe,[]);x.close();
 const [demo]=await boot('risk-haritasi.html');
 demo.document.getElementById('btnSyncPdr').click();await sleep();
 assert.equal(demo.confirmations,undefined);
 assert.equal((await demo.KapsaPdrStore.load()).students.length,0);
 assert.equal(demo.document.getElementById('btnSyncCoach'),null);
 demo.close();
 const [invalid]=await boot('risk-haritasi.html',{risks:[
   {id:'s_demo',className:'8/A',name:'ORNEK-AKTAR',rawText:'Sürekli devamsızlık, Ekonomik yetersizlik, BEP'}
 ]});
 invalid.document.getElementById('btnSyncPdr').click();await sleep();
 assert.equal(invalid.confirmations,undefined);
 assert.equal((await invalid.KapsaPdrStore.load()).students.length,0);invalid.close();
 const [risk]=await boot('risk-haritasi.html',{risks:[
  {id:'s_r1',className:'8/A',name:'TEST-R17',rawText:'Sürekli devamsızlık, Ekonomik yetersizlik, BEP'},
  {id:'s_r2',className:'8/A',name:'TEST-R18',rawText:''},
 ]});
 risk.document.getElementById('btnSyncPdr').click();await sleep(160);
 assert.equal(risk.confirmations,1);
 assert.equal(risk.__next,'pdr-ogrenci-merkezi.html#risk-izleme');
 const saved=(await risk.KapsaPdrStore.load()).students;
 assert.deepEqual([...saved.map(s=>s.name)],['TEST-R17']);
 assert.equal(saved[0].riskLevel,'clean','Imported factors require review');
 assert.equal(saved[0].reviewedAt,'');
 assert.equal(risk.localStorage.getItem('kr_kocluk_ogrenciler_v1'),null);risk.close();
 console.log('Member gate, archive links, risk filtering, synthetic data isolation, and browser-local transfer passed.');
}
main().catch(e=>{console.error(e);process.exit(1)});
