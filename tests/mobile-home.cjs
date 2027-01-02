const {chromium}=require('playwright-core');
const {execFileSync}=require('node:child_process');
const fs=require('node:fs'),assert=require('node:assert/strict'),http=require('node:http'),zlib=require('node:zlib');
execFileSync(process.execPath,['scripts/test-teacher-recovery.cjs'],{stdio:'inherit'});
{
 const src=fs.readFileSync('pdr-ogrenci-merkezi.html','utf8');
 const build=new Function('prettyDay',src.slice(src.indexOf('function deskDateValid'),src.indexOf('function termCounts'))+';return deskBuild')(d=>d);
 const day='2027-01-02';
 const sample={meetings:[{date:'2027-01-01',type:'Test',nextDate:day}],reportReminder:'2027-01-08',
 scoreDays:[80,55].map((grade,i)=>({date:'2027-01-0'+(i+1),rows:[{subject:'Matematik',grade},{subject:'Test',net:10-i,total:20+i}]}))};
 const jobs=build([sample],[],day).jobs;
 assert.ok(jobs.some(j=>j.kind==='Görüşme'&&j.group==='now'));
 assert.ok(jobs.some(j=>j.kind==='Tedbir raporu'&&j.group==='soon'));
 const dips=jobs.find(j=>j.kind==='Akademik').alerts;
 assert.equal(dips.length,1);assert.ok(dips[0].includes('ilk farklı işlemi'));
 const history=[[12,20],[6,10],[8,20],[5,20]].map(([net,total],i)=>({date:'2027-01-0'+(i+1),rows:[{subject:'Matematik',total,net}]}));
 const check=d=>build([{scoreDays:history}],[],d).jobs.filter(x=>x.kind==='Akademik');
 assert.equal(check('2027-01-02').length,0);
 assert.equal(check('2027-01-03').length,1);
 assert.ok(check('2027-01-04')[0].alerts[0].includes('İki ölçüm'));
 console.log('KR_DAILY_OK');
}
async function verifyFamilyFlow(){
 const src=fs.readFileSync('kr-veli.js','utf8');
 const refreshBody=src.slice(src.indexOf('async function refresh(automatic'),src.indexOf('function invitePanel()'));
 const list={childElementCount:1};let status='';
 const refresh=new Function('auth','query','$','info','INV','RES','let refreshing=false,lastSnapshot;'+refreshBody+';return refresh')(async()=>{},async()=>{throw Error('offline')},()=>list,msg=>status=msg,'invite','result');
 await refresh(true);assert.match(status,/Önceki liste/);
 list.childElementCount=0;await refresh(false);assert.match(status,/bilinmiyor/);
 const sample='12345678-abcd-4234-abcd-123456789abc';
 const branch=src.slice(src.indexOf('if(!grouped&&uuid.test(inv.payload.sourceInvite'),src.indexOf('async function previous(){return (await query'));
 assert.ok(branch.length);
 const check=new Function('inv','grouped','uuid','labelFor','$','portalNode','parentPortal','return (async()=>{const key="sample",check=()=>{};'+branch+'return false})()');
 for(const [grouped,code,expected] of [[false,'V8-12345678ABCD',1],[true,'V8-12345678ABCD',0],[false,'V8-OTHER',0]]){
  let called=0;await check({payload:{sourceInvite:sample,code}},grouped,/^[a-f0-9-]{36}$/,id=>'V8-'+id.replaceAll('-','').slice(0,12).toUpperCase(),()=>({replaceChildren(){}}),()=>{},()=>{called++});assert.equal(called,expected);
 }
 console.log('KR_FAMILY_FLOW_MOCK_OK');
}
{
 const src=fs.readFileSync('kr-kocluk-workspace.js','utf8');
 const part=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
 {
 const map=new Map(),win={},store={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 const source=fs.readFileSync('kr-follow-counts.js','utf8');
 const loadCounts=()=>{new Function('window','localStorage',source)(win,store);return win.krFollowCounts};
 let cache=loadCounts();
 cache.write('teacherA','family',3,1,true);cache.write('teacherA','practice',5,8);
 cache=loadCounts();
 assert.equal(cache.read('teacherB','family'),null);
 assert.equal(cache.read('teacherA','practice').extra,8);
 assert.equal(cache.read('teacherA','family').partial,true);
 assert.deepEqual(Object.keys(cache.read('teacherA','family')),['time','total','extra','partial']);
 for(const [key,val] of map)if(key.endsWith('.family'))map.set(key,JSON.stringify({...JSON.parse(val),time:Date.now()-604800001}));
 assert.equal(cache.read('teacherA','family'),null);
 cache.clear('teacherA');assert.equal(map.size,0);
 console.log('KR_FOLLOW_COUNTS_OK');
 }
 const priority=new Function('trackOf','same','shifted','dateFmt',part('function familyLog','function familyDue')+part('function dailyPriorities','function drawPriorities')+';return dailyPriorities')(r=>r.track||'LGS',(x,r)=>x.track===r.track,(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10),String);
 const day='2027-01-04',r1={code:'A',track:'LGS',meetings:[{nextDate:day}],findings:[{track:'LGS',retry:day},{track:'TYT',retry:day}]},r2={code:'B',familyContacts:[{date:'2026-12-29',next:'2027-01-03'}]},r3={code:'C',studio:{LGS:{exams:[{date:day,mode:'LGS',net:40},{date:'2027-01-01',mode:'LGS',net:50},{date:day,mode:'LGS',partial:true,net:70}]}}};
 const picks=priority([r1,r2,r3],day,[{r:r1,n:2}]);
 assert.deepEqual(picks.map(x=>x.r.code),['B','A','C']);
 assert.deepEqual(picks[1].actions.map(x=>x.target),['meeting','late','recall']);
 assert.equal(picks[1].reviews,1);assert.equal(picks[2].actions[0].index,5);
 r2.familyContacts[0].closed=true;r1.findings[0].closed=true;r1.meetings[0].nextDate='2027-01-05';r3.studio.LGS.exams[0].net=55;
 assert.equal(priority([r1,r2,r3],day,[]).length,0);
 console.log('KR_PRIORITY_OK');
 const {mistakeSlots,impactLines}=new Function('same','str','trackOf','dateFmt','impactEvidence',
 part('const shifted =','let weekStart=')+part('function weekBalance','function balanceCard')+
 part('function mistakeSlots','function mistakeCard')+part('function impactLines','function impactPanel')+';return {mistakeSlots,impactLines}')(
 (r,s)=>r.track===s.track,String,s=>s.track,String,()=>[]);
 const s={track:'LGS',tasks:[{track:'LGS',date:'2027-01-04',minutes:75}],findings:[1,2,3,4].map(id=>({id,track:'LGS',retry:'2027-01-03',subject:'Matematik',topic:'Kesirler'}))};
 const plans=mistakeSlots(s,'2027-01-04');
 assert.equal(plans.length,3);assert.equal(new Set(plans.map(x=>x.date)).size,3);
 assert.ok(plans.every(x=>x.date>'2027-01-04'&&x.date<'2027-01-10'));
 s.tasks.push(...plans);assert.equal(mistakeSlots(s,'2027-01-04').length,0);
 const plan={begin:'2027-01-01',end:'2027-01-04',follow:'2027-01-11',tasks:[],control:{supportBase:0,supportWeek2:2,supportWeek6:4},complete:true};
 const report=impactLines(s,plan,'2027-02-15').join(' ');
 assert.ok(report.includes('Başlangıca göre +4 doğru')&&report.includes('4. hafta · 2027-02-01 · Ölçüm bekleniyor'));
 console.log('KR_REVIEW_WEEK_OK');
}
const before=new Map();
for(const file of ['index.html','kr-sinav-sayac.js']){
 try{before.set(file,execFileSync('git',['show','HEAD^:'+file]))}catch{}
}
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 const path=url.pathname.slice(1)||'index.html';
 if(!/^[a-z0-9_.-]+$/i.test(path)||!fs.existsSync(path)||!fs.statSync(path).isFile()){res.writeHead(404);res.end();return}
 const data=url.searchParams.has('before')&&before.has(path)?before.get(path):fs.readFileSync(path);
 const mime={js:'text/javascript',html:'text/html',css:'text/css',json:'application/json',png:'image/png'}[path.split('.').pop()]||'application/octet-stream';
 res.writeHead(200,{'Content-Type':mime,'Content-Encoding':'gzip','Cache-Control':'no-store'});res.end(zlib.gzipSync(data));
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+server.address().port;
 await verifyFamilyFlow();
 const browser=await chromium.launch({channel:'chrome',headless:true});
 {
  const src=fs.readFileSync('koc-paylas.js','utf8');
  const testPage=await browser.newPage({viewport:{width:360,height:800},hasTouch:true,isMobile:true});
  await testPage.setContent('<div id="learner"></div><div id="coach"></div>');
  await testPage.evaluate(async code=>{
    const rows=[];
    const db={select(){return this},eq(){return this},order(){return {data:rows.slice()}},insert(r){rows.push(r);return this},single(){return {data:rows.at(-1)}}};
    const run=new Function('client','subjectsFor','esc',code+';return practice')({from:()=>db},()=>['Matematik'],String);
    const sample={id:'sample',role:'ogrenci',payload:{week:'2025-01-06',track:'LGS',code:'Test'}};
    run(document.querySelector('#learner'),sample,true);
    run(document.querySelector('#coach'),sample,false);
  },src.slice(src.indexOf('function practice('),src.indexOf('function renderPortal(')));
  await testPage.locator('[name=topic]').fill('Kesirler');
  await testPage.locator('[name=correct]').fill('5');
  await testPage.locator('[name=skipped]').fill('2');
  await testPage.locator('#learner form button').click({timeout:3000});
  await testPage.locator('#coach button').click({timeout:3000});
  assert.ok((await testPage.locator('#coach').innerText()).includes('Kesirler · 2025-01-12 · 0 yanlış, 2 boş'));
  await testPage.close();console.log('KR_MOBILE_PRACTICE_MOCK_OK');
 }
 try{
 {
   const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
   const page=await context.newPage();
   page.setDefaultTimeout(9000);
   await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
   const visit=path=>page.goto(base+'/'+path,{waitUntil:'domcontentloaded'});
   await visit('yeni-calismalarimiz.html');
   assert.equal(await page.locator('#vakaList .vaka-card').count(),30);
   await visit('veli-brosurleri-ve-sunumlar.html');
   assert.equal(await page.locator('#sunum-metinleri ol > li').count(),375);
   for(const id of ['btnSeminerNot','btnSeminerYoklama']){
     const [file]=await Promise.all([page.waitForEvent('download'),page.locator('#'+id).evaluate(n=>n.click())]);
     assert.match(file.suggestedFilename(),/\.docx$/);
     assert.equal(fs.readFileSync(await file.path()).subarray(0,2).toString(),'PK');
   }
   await visit('panel.html#esitleme');
   await page.locator('#krSyncPanel').waitFor({state:'attached'});
   await page.waitForFunction(()=>typeof document.querySelector('#krSyncOpen').onclick==='function');
   assert.equal(await page.locator('#krSyncRepeat').evaluate(n=>n.hidden),true);
   await page.locator('#krSyncCreate').evaluate(n=>n.click());
   assert.equal(await page.locator('#krSyncRepeat').evaluate(n=>n.hidden),false);
   await page.locator('#krSyncOpen').evaluate(n=>n.click());
   assert.match(await page.locator('#krSyncStatus').textContent(),/8 karakter/);
   await page.locator('#krSyncExisting').evaluate(n=>n.click());
   assert.equal(await page.locator('#krSyncRepeat').evaluate(n=>n.hidden),true);
   await visit('rehber-hakkimizda.html');
   assert.equal(await page.locator('link[rel=canonical]').first().getAttribute('href'),'https://www.kapsarota.com/rehber-hakkimizda.html');
   await visit('profesyonel-egitim-koclugu.html');
   const oldPriority=await page.evaluate(()=>{
     const key='kr_academic_coaching_v1',old=localStorage.getItem(key);
     localStorage.setItem(key,JSON.stringify([{id:'test-a',code:'TEST-01',tasks:[],findings:[],meetings:[]},{id:'test-b',code:'TEST-02',track:'LGS',tasks:[],findings:[],meetings:[{date:'2025-01-01',nextDate:'2025-01-02'}]}]));
     return old;
   });
   await visit('profesyonel-egitim-koclugu.html?panel=koc');
   await page.locator('#kcw-priorities .priorityLine button').click({timeout:5000});
   assert.equal(await page.locator('#kcw-roster').inputValue(),'test-b');
   assert.ok(await page.locator('#kcw-meeting').isVisible());
   await page.evaluate(old=>{const key='kr_academic_coaching_v1';if(old===null)localStorage.removeItem(key);else localStorage.setItem(key,old)},oldPriority);
   await visit('profesyonel-egitim-koclugu.html');
   console.log('KR_PRIORITY_UI_OK');
   await page.locator('#kcw-demo').evaluate(n=>n.click());
   await page.getByText('6 haftalık net grafiği ve çalışma düzeni',{exact:true}).first().waitFor({state:'attached'});
   assert.equal(await page.locator('#kcw-track option').count(),6);
   const pulse=page.locator('#kcw label').filter({hasText:'Çalışmaya başlamakta zorlandın mı?'}).locator('select').first();
   await pulse.evaluate(el=>{el.selectedIndex=1;el.dispatchEvent(new Event('change',{bubbles:true}))});
   assert.ok(await page.getByText('Motivasyon zorlandım',{exact:false}).count());
   await page.getByText('Bu öğrencinin oturum yanıtlarını temizle',{exact:true}).first().evaluate(el=>el.click());
   assert.equal(await pulse.evaluate(el=>el.selectedIndex),0);
   console.log('KR_PULSE_OK');
   await page.route('**/bep-data-*.json*',route=>route.abort());
   await visit('kaba-degerlendirme-ve-bop.html');
   await page.waitForFunction(()=>Array.from(document.querySelectorAll('#kArea option')).some(o=>o.value==='Matematik'));
   await visit('otomatik-bep-olusturucu.html');
   await page.waitForFunction(()=>Array.from(document.querySelectorAll('#bepArea option')).some(o=>o.value==='Matematik'));
   assert.equal(await page.locator('#bepGrade').inputValue(),'5');
   await page.locator('#skillList button.sc-btn[data-v="2"]').first().evaluate(n=>n.click());
   await page.locator('#skillList input[placeholder*="Doğrudan gözlem"]').first().waitFor({state:'attached'});
   assert.equal(await page.locator('#bepFamilyVoice').count(),1);
   await visit('satranc-ve-kodlama-atolyesi.html');
   await page.locator('#tabDikkat').evaluate(n=>n.click());
   assert.equal(await page.locator('#schulteGrid > *').count(),16);
   assert.ok(await page.locator('#secDikkat').isVisible());
   await page.locator('#tabChess').evaluate(n=>n.click());
   assert.equal(await page.locator('#secDikkat').isVisible(),false);
   console.log('KR_AUDIT_MOBILE PASS');
   await visit('pdr-kriz-gozlem-pano-merkezi.html#secPano');
   await page.locator('#secPano').waitFor({state:'visible'});
   await page.evaluate(()=>{
     const rec={code:'TEST-41',grade:'5',gradeLabel:'5',area:'Test',scores:[2],targetNames:['Örnek ürün'],selectedTargets:[true]};
     localStorage.setItem('kapsarota_bep_roster_v1',JSON.stringify([{...rec,type:'ZEP'},{...rec,type:'BEP'}]));
   });
   await visit('otomatik-bep-olusturucu.html?type=zep#planFollow');
   const goal=page.locator('#planFollow details details').first();
   await goal.locator('summary').evaluate(n=>n.click());
   await goal.locator('input[type=text]').evaluate(n=>n.value='Deneme ürünü');
   await goal.locator('select').last().evaluate(n=>{n.selectedIndex=2;n.dispatchEvent(new Event('change'))});
   page.once('dialog',d=>d.accept());
   await goal.locator('button').evaluate(n=>n.click());
   assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('kapsarota_bep_roster_v1')).map(r=>r.followLog?.length||0)),[1,0]);
   await visit('bep-pro.html#planCalendar');
   await page.evaluate(()=>add(true));
   await page.locator('#planCalendar details details').first().waitFor({state:'attached'});
   await page.locator('#deoLog summary').evaluate(n=>n.click());
   await page.locator('#deoLog select').last().selectOption('0');
   await page.locator('#deoSave').evaluate(n=>n.click());
   assert.match(await page.locator('#deoLog strong').innerText(),/Devam %100/);
   await visit('yonetici-paneli.html');
   await page.fill('#adminPass','fixture-test');
   await page.click('#adminLoginBtn');
   await page.click('#krCount');
   await page.waitForFunction(()=>document.querySelector('#krReport').textContent.includes('BEP PRO'));
   const report=await page.locator('#krReport').textContent();
   assert.match(await page.locator('#deoSummary').textContent(),/Devam %100/);
   assert.match(report,/ZEP klasörü · 1 kayıt/);
   assert.match(report,/BEP klasörü · 1 kayıt/);
   assert(!report.includes('TEST-41'));
   assert.equal(await page.locator('#krPublishUrls a').count(),8);
   await page.locator('#yayin-takibi details summary').evaluate(n=>n.click());
   await page.selectOption('#krPubTopic',{index:2});
   assert.match(await page.inputValue('#krPubText'),/bilsem-200-calisma-seti\.html#bilsem-pdf-denemeler/);
   await page.selectOption('#krPubChannel',{index:1});
   assert.match(await page.inputValue('#krPubText'),/45 soruluk 10 PDF/);
   console.log('KR_PUBLISH_PANEL PASS');
   await visit('calisma-programi-olustur.html');
   assert.equal(await page.locator('#planOptions').evaluate(n=>n.open),false);
   await page.selectOption('#cDays','5');
   await page.selectOption('#cMins','90');
   assert.match(await page.textContent('#planTime'),/7 saat 30 dakika/);
   assert.match(await page.textContent('#planLocal'),/kaydedildi/);
   await page.locator('#planOptions summary').evaluate(n=>n.click());
   assert.ok(await page.locator('#cCoach').isVisible());
   console.log('KR_PLAN_MOBILE PASS');
   await visit('bursluluk-turkiye-geneli.html');
   await page.evaluate(()=>{
     const g=document.getElementById('stGrade').value;
     localStorage.setItem('kr.iokbs.v1.'+g,JSON.stringify([['A',14],['B',19],['A',11]].map(([form,correct],i)=>({at:Date.now()-i*60000,d:'orta',form,correct,p:Array(20).fill(0)}))));
     document.getElementById('studyOpen').open=true;
   });
   await page.waitForFunction(()=>document.querySelector('#studyLog').textContent.includes('3 doğru fazla'),null,{timeout:6000});
   await visit('otomatik-bep-olusturucu.html');
   assert.equal(await page.locator('#guidePlan a').count(),5);
   const stepTo=async i=>page.locator('#guidePlan a').nth(i-1).click({timeout:4000});
   await page.locator('#bepCode').fill('TEST-05',{timeout:4000});
   await page.locator('#gpNext').click({timeout:4000});
   assert.ok(await page.locator('#bepVoice').isVisible());
   assert.ok(await page.locator('#bepObsDate').isVisible());
   await page.locator('#bepFamilyVoice').fill('Örnek görüş');
   await stepTo(3);
   await page.locator('#skillList button.sc-btn[data-v="2"]').first().click({timeout:5000});
   await stepTo(4);
   assert.ok(await page.locator('#bepStart').isVisible());
   assert.ok(await page.locator('#bepMat').isVisible());
   await stepTo(5);
   assert.ok(await page.locator('#buildBepBtn').isVisible());
   await page.locator('#gpAll').click();
   assert.equal(await page.locator('#bepCode').inputValue(),'TEST-05');
   assert.equal(await page.locator('#bepFamilyVoice').inputValue(),'Örnek görüş');
   assert.ok(await page.locator('#skillList .sc-btn[data-v="2"][aria-pressed="true"]').count()>0);
   await stepTo(1);
   console.log('KR_BEP_5_STEPS_OK');
   await page.locator('#krShelf button').first().evaluate(n=>n.click());
   assert.equal(await page.locator('#krShelf button').first().getAttribute('aria-pressed'),'true');
   await visit('panel.html');
   assert.equal(await page.locator('#resumeGrid a').count(),3);
   assert.equal(await page.locator('#krShelf .ksGrid a').first().getAttribute('href'),'otomatik-bep-olusturucu.html');
   await page.locator('#krShelf .ksGrid button').first().evaluate(n=>n.click());
   assert.equal(await page.locator('#krShelf .ksGrid a').count(),0);
   await page.locator('#krShelf input').evaluate(n=>n.click());
   await visit('otomatik-bep-olusturucu.html?code=TESTONLY');
   assert.equal(await page.evaluate(()=>localStorage.getItem('kr.ui.recent.1')),'["otomatik-bep-olusturucu.html"]');
   await visit('panel.html');
   await page.locator('#krShelf .ksRow button').evaluate(n=>n.click());
   assert.equal(await page.locator('#krShelf .ksGrid a').count(),0);
   await context.close();
 }
 for(const old of [true,false]){
   if(old&&!before.has('index.html'))continue;
   const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
   const page=await context.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   const cdp=await context.newCDPSession(page);
   await cdp.send('Network.enable');
   await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:120,downloadThroughput:200000,uploadThroughput:90000});
   await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
   await page.addInitScript(()=>{
     window.lastPaint=0;
     new PerformanceObserver(l=>{for(const e of l.getEntries())window.lastPaint=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});
   });
   await page.goto(base+(old?'/?before=1':'/'));
   await page.waitForSelector('#kr-rotaai-host',{state:'attached',timeout:12000});
   await page.waitForTimeout(800);
   const values=await page.evaluate(()=>{
     const nav=performance.getEntriesByType('navigation')[0];
     const early=performance.getEntriesByType('resource').filter(e=>e.startTime<nav.loadEventStart);
     return {fcp:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime),lcp:Math.round(window.lastPaint),load:Math.round(nav.loadEventStart),earlyBytes:nav.encodedBodySize+early.reduce((s,e)=>s+e.encodedBodySize,0),css:document.querySelectorAll('link[rel=stylesheet]').length,overflow:document.documentElement.scrollWidth-innerWidth};
   });
   console.log('KR_MOBILE',old?'previous':'current',JSON.stringify(values),errors);
   if(!old){
     assert.equal(values.css,0);assert.ok(values.overflow<=1);
     assert.deepEqual(errors,[]);
     await page.waitForSelector('#kr-sinav-sayac',{state:'attached'});
     if(await page.locator('#kr-cookie-reject').isVisible())await page.locator('#kr-cookie-reject').click();
     await page.locator('#kr-find').fill('Dijital Rehberlik Servisi');
     await page.locator('#kr-hits a[href*="rehberlik-servisi-2"]').first().waitFor({state:'visible',timeout:7000});
     const targets=[["Ücretsiz BEP hazırlama","otomatik-bep-olusturucu.html"],["Rehberlik evrakları","rehber-pdr-dokumanlari.html"],["BİLSEM hazırlık","bilsem-atolyesi.html"],["LGS deneme analizi","deneme-analizi-araci.html"]];
     for(const [query,path] of targets){
       await page.locator('#kr-find').fill(query);
       assert.equal(new URL(await page.locator('#kr-hits a').first().evaluate(a=>a.href)).pathname,'/'+path);
     }
     await page.locator('#kr-find').press('Escape');
     assert.equal(await page.locator('#krStart > *').count(),4);
     assert.equal(await page.locator('#krStart a:visible').count(),5);
     await page.locator('#krMore > summary').click();
     assert.ok(await page.locator('#neler-var a').first().isVisible());
     await page.locator('#krMore > summary').click();
     await page.locator('#kr-roles-title summary').click();
     await page.locator('#roleButtons button[value="0"]').evaluate(n=>n.click());
     assert.equal(await page.locator('#kr-personal > .homeTools > a').count(),3);
     assert.equal(await page.locator('#krDaily input').count(),3);
     await page.locator('#krDaily input').first().evaluate(n=>n.click());
     assert.equal(await page.locator('#krDaily progress').evaluate(n=>n.value),1);
     await page.locator('#roleButtons button[value="student"]').evaluate(n=>n.click());
     assert.equal(await page.locator('#krDaily progress').evaluate(n=>n.value),0);
     await page.locator('#roleButtons button[value="0"]').evaluate(n=>n.click());
     assert.equal(await page.locator('#krDaily progress').evaluate(n=>n.value),1);
     await page.locator('#kr-personal summary').evaluate(n=>n.click());
     assert.ok(await page.locator('#kr-personal details a').first().isVisible());
     await page.locator('#roleButtons button[value=""]').evaluate(n=>n.click());
     await page.locator('[data-drawer-open]').first().click({timeout:5000});
     assert.ok(await page.locator('#kr-drawer').isVisible());
     await page.goto(base+'/rehberlik-servisi-2.html');
     await page.waitForSelector('#arBars button');
     assert.equal(await page.locator('#arBars button').count(),12);
     assert.deepEqual(errors,[]);
     for(const [,path] of targets){
       await page.goto(base+'/'+path,{waitUntil:'domcontentloaded'});
       const meta=await page.evaluate(()=>({
         canonical:document.querySelector('link[rel=canonical]').href,
         heading:document.querySelectorAll('h1').length,
         description:document.querySelector('meta[name=description]').content,
         schema:Array.from(document.querySelectorAll('script[type="application/ld+json"]')).flatMap(s=>JSON.parse(s.textContent)['@graph']||[]),
         overflow:document.documentElement.scrollWidth-innerWidth
       }));
       assert.equal(meta.canonical,'https://www.kapsarota.com/'+path);
       assert.equal(meta.heading,1);
       assert.equal(meta.schema.find(s=>s['@type']==='WebApplication').description,meta.description);
       assert.equal(meta.schema.find(s=>s['@type']==='BreadcrumbList').itemListElement.at(-1).item,meta.canonical);
       console.log('KR_SEO',path,meta.overflow,errors);
       assert.ok(meta.overflow<=1,path);
     }
   }
   if(!old){
     for(const [path,count] of [["bep-dosyasi-ornekleri.html",10],["sinif-rehberlik-etkinlikleri.html",4],["bilsem-yeni-nesil-atolye.html",6],["lgs-haftalik-calisma-programi.html",7]]){
       await page.goto(base+'/'+path,{waitUntil:'domcontentloaded'});
       await page.locator('.kr-jump[href="#uygulama-ornekleri"]').click({timeout:6000});
       assert.equal(await page.locator('.kr-example').count(),count);
       assert.ok(await page.evaluate(()=>{const r=document.querySelector('.kr-pack').getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1}));
       if(count===6){
         await page.locator('.kr-example summary').first().click();
         assert.equal(await page.locator('.kr-example details[open]').count(),1);
       }
       await page.evaluate(()=>{window.print=()=>{window.printed=[document.querySelectorAll('#kr-copy .kr-example').length,document.querySelectorAll('#kr-copy details').length]}});
       await page.locator('.kr-pack button').click({timeout:6000});
       assert.deepEqual(await page.evaluate(()=>window.printed),[count,0]);
       await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
       assert.equal(await page.locator('#kr-copy').count(),0);
       if(count===4){
         for(let i=0;i<4;i++){
           const [file]=await Promise.all([page.waitForEvent('download',{timeout:9000}),page.locator('[data-sheet]').nth(i).click({timeout:7000})]);
           const filename=await file.path();
           execFileSync('python3',['-c',`import sys,zipfile,xml.etree.ElementTree as ET
with zipfile.ZipFile(sys.argv[1]) as z:
 assert z.testzip() is None
 txt=''.join(ET.fromstring(z.read('word/document.xml')).itertext())
 assert 'KapsaRota' in txt and '4. ' in txt and 'sınıf' in txt`,filename]);
           console.log('Verified Word',file.suggestedFilename());
         }
       }
       if(count===6){
         assert.equal(await page.locator('.q-card').count(),50);
         assert.equal(await page.locator('.q-card svg').count(),32);
         await page.locator('[data-c="uzamsal"]').click();
         assert.equal(await page.locator('.q-card').count(),25);
         await page.locator('#yeni-sorular').click();
         for(const [i,ans] of [2,1,0,3,1,2,1,2,0,3,1,2].entries()){
           const id='#soru-'+(25+i);
           await page.locator(id+' button[data-i="'+ans+'"]').click({timeout:6000});
           assert.equal(await page.locator(id+' .opt.ok').count(),1);
         }
         assert.match(await page.locator('#scoreTxt').innerText(),/Doğru: 12/);
       }
       console.log('KR_PACK',path,count);
     }
   }
   await context.close();
 }
   {
     const audit=await browser.newContext({viewport:{width:360,height:900},isMobile:true,hasTouch:true,serviceWorkers:'block'});
     await audit.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
     const pages=["index.html","panel.html","calisma-programi-olustur.html","profesyonel-egitim-koclugu.html","otomatik-bep-olusturucu.html","pdr-ogrenci-merkezi.html","bilsem-turkiye-geneli.html","bursluluk-turkiye-geneli.html","yonetici-paneli.html","kaba-degerlendirme-ve-bop.html","bep-pro.html","bilsem-atolyesi.html","veli-giris.html"];
     const failures=[];
     for(const path of pages){
       const p=await audit.newPage();
       p.on('pageerror',e=>console.log('KR_ERROR',path,e.message.slice(0,110)));
       await p.goto(base+'/'+path,{waitUntil:'domcontentloaded'});
       if(!await p.locator('#krShelf').count())await p.addScriptTag({url:base+'/kr-shelf.js'});
       if(fs.existsSync('kr-layout.css')&&!await p.locator('#kr-layout-inline,link[href*="kr-layout.css"]').count())await p.addStyleTag({path:'kr-layout.css'});
       for(const width of [360,768]){
         await p.setViewportSize({width,height:900});
         await p.waitForTimeout(220);
         const toggle=p.locator('#kr-mainbar summary');
         if(await toggle.count()){
           await toggle.focus();
           await p.keyboard.press('Enter');
           const menu=p.locator('#kr-mainbar .kr-pop');
           assert.ok(await menu.isVisible(),path+' menu '+width);
           const bounds=await menu.boundingBox();
           assert.ok(bounds.x>=-1&&bounds.x+bounds.width<=width+1,path+' menu width '+width);
           assert.equal(await menu.locator('.kr-mobile a:visible').count(),4);
           await p.keyboard.press('Escape');
           assert.ok(!await menu.isVisible());
           console.log('KR_MENU_OK',path,width);
         }
         const stats=await p.evaluate(()=>{
           const outside=Array.from(document.querySelectorAll('body *')).filter(x=>x.getBoundingClientRect().right>innerWidth+2&&x.getBoundingClientRect().width>0);
           return [document.documentElement.scrollWidth, outside.slice(0,5).map(x=>x.tagName+'#'+x.id+'.'+String(x.className).slice(0,30)),Array.from(document.querySelectorAll('button,select')).filter(x=>x.offsetHeight>0&&x.offsetHeight<32).length];
         });
         console.log('KR_VIEW',path,width,JSON.stringify(stats));
         const start={'bilsem-turkiye-geneli.html':'#btn-start','bursluluk-turkiye-geneli.html':'#btnStart'}[path];
         if(start){
           const btn=p.locator(start);
           assert.ok(await btn.isVisible());
           console.log('KR_START_TOP',path,width,await btn.evaluate(el=>el.getBoundingClientRect().top+scrollY));
         }
         if(['bilsem-turkiye-geneli.html','bursluluk-turkiye-geneli.html','pdr-ogrenci-merkezi.html','otomatik-bep-olusturucu.html'].includes(path)){
           const folds=p.locator('details.krCompact');
           assert.ok(await folds.count()>0);
           for(const fold of await folds.all()){
             const toggle=fold.locator(':scope > summary');
             await toggle.evaluate(el=>el.click());
             assert.ok(await fold.evaluate(el=>el.open));
             await toggle.evaluate(el=>el.click());
             assert.ok(!await fold.evaluate(el=>el.open));
           }
         }
         if(path==='pdr-ogrenci-merkezi.html'){
           await p.waitForFunction(()=>document.querySelector('#pdrAnonKpis h3')?.textContent==='Görüşmeler',null,{timeout:6000});
           assert.ok(await p.locator('#pdrPeriod').inputValue());
           assert.ok(await p.locator('#pdrScope option').count());
           const quick=p.locator('#morningTasks button');
           assert.equal(await quick.count(),4);
           await quick.nth(2).evaluate(b=>b.click());
           assert.equal(await p.locator('#deskKind').inputValue(),'Akademik');
           await quick.nth(2).evaluate(b=>b.click());
           assert.equal(await p.locator('#deskKind').inputValue(),'');
           const result=await p.evaluate(()=>{
             const key='kr_academic_coaching_v1',old=localStorage.getItem(key);
             const now=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul'}).format(new Date());
             const day=n=>new Date(Date.parse(now)-n*86400000).toISOString().slice(0,10);
             try{
               localStorage.setItem(key,JSON.stringify([{code:'PRIVATE',tasks:[{date:day(1)},{date:day(14)},{date:day(15)},{date:now},{date:day(2),done:true},{date:day(3),track:'TYT'}]}]));
               window.dispatchEvent(new StorageEvent('storage',{key}));
               return document.querySelector('#deskCoach').textContent;
             }finally{
               if(old===null)localStorage.removeItem(key);else localStorage.setItem(key,old);
               window.dispatchEvent(new StorageEvent('storage',{key}));
             }
           });
           assert.equal(result,'Koçluk · 1 öğrenci · 2 gecikmiş görev →');
           console.log('KR_REPORT_OK',width);
         }
         if(path==='profesyonel-egitim-koclugu.html'&&await p.locator('#kpSinavTur').isVisible()){
           const rect=await p.locator('#kpSinavTur').boundingBox();
           assert.ok(rect.x+rect.width<=width+2,'Sınav seçicisi ekrana sığmalı');
         }
         if(stats[0]>width+2)failures.push([path,width,stats[0]]);
       }
       await p.close();
     }
     await audit.close();
     console.log('KR_OVERFLOW',JSON.stringify(failures));
     assert.deepEqual(failures,[],'Mobile or tablet horizontal overflow');
   }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
