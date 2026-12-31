const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
 for(const width of [360,390]){
 const page=await browser.newPage({viewport:{width,height:800},hasTouch:true});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('dialog',d=>d.accept());
 await page.route('**/*',r=>r.request().resourceType()==='document'?r.fulfill({contentType:'text/html',body:fs.readFileSync('bursluluk-turkiye-geneli.html')}):r.abort());
 await page.goto('https://example.test/');
 page.setDefaultTimeout(5000);
 await page.selectOption('#stGrade','6');
 await page.selectOption('#miniSubject','Matematik');
 await page.selectOption('#miniSkill','Geometri');
 await page.selectOption('#miniCount','5');
 const fits=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await fits();
 await page.tap('#miniStart');
 assert.equal(await page.locator('#qWrap article').count(),5);
 await fits();
 await page.locator('#qWrap .opt').first().tap();
 await page.tap('#btnFinish');
 await fits();
 await page.getByText('Mini deneme sonucunu kaydet',{exact:true}).tap();
 await page.tap('#btnNewTry');
 assert.equal(await page.locator('#progressGraph progress').count(),1);
 await page.tap('#dailyStart');
 assert.equal(await page.locator('#qWrap article').count(),10);
 for(let i=0;i<10;i++)await page.locator('#qWrap article').nth(i).locator('.opt').first().tap();
 await page.tap('#btnFinish');
 assert.equal(await page.locator('#timeReport div').count(),10);
 await page.getByText('Mini deneme sonucunu kaydet',{exact:true}).tap();
 await page.tap('#btnNewTry');
 assert.match(await page.locator('#dailyPlan h2').innerText(),/tamamlandı/);
 await fits();
 await page.tap('#miniClear');
 assert.equal(await page.locator('#progressGraph progress').count(),0);
 await page.tap('#btnStart');
 assert.equal(await page.locator('#qWrap article').count(),80);
 await page.addInitScript(()=>{window.KAPSA_AUTH={url:'https://example.test',publishableKey:'test'}});
 let payload;
 await page.route('**/rpc/kr_iokbs_send',r=>{payload=r.request().postDataJSON();return r.fulfill({json:true})});
 await page.goto('https://example.test/task#odev=11111111-1111-4111-8111-111111111111&g=7&f=B');
 await page.tap('#assignmentStart');
 assert.equal(await page.locator('#qWrap article').count(),20);
 await page.locator('#qWrap .opt').first().tap();
 await page.tap('#btnFinish');
 await page.getByText('Ödev sonucu öğretmen paneline iletildi.').waitFor();
 assert.equal(payload.c+payload.w,1);
 assert.equal(payload.g,7);
 assert.deepEqual(errors,[]);
 await page.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
