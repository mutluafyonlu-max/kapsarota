const {JSDOM,ResourceLoader,VirtualConsole}=require('jsdom');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const base='http://kapsarota.test';
class Local extends ResourceLoader {
 fetch(url){
  const u=new URL(url);if(u.origin!==base)return null;
  try{return Promise.resolve(fs.readFileSync('.'+u.pathname));}catch{return null;}
 }
}
const wait=(ms=25)=>new Promise(r=>setTimeout(r,ms));
async function load(file){
 const errs=[];const vc=new VirtualConsole();
 vc.on('jsdomError',e=>{if(e.type !== 'not implemented') errs.push(String(e.cause?.stack||e.detail?.stack||e));});
 const dom=new JSDOM(fs.readFileSync(file,'utf8'),{url:base+'/'+file,runScripts:'dangerously',resources:new Local(),virtualConsole:vc,
 beforeParse(w){w.URL.createObjectURL=()=> 'blob:test';w.URL.revokeObjectURL=()=>{};w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};w.fetch=async url=>new Response(fs.readFileSync(path.basename(url)));w.confirm=()=>true;
 w.File.prototype.arrayBuffer=async function(){const impl=this[Object.getOwnPropertySymbols(this)[0]];const b=impl._buffer;return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);};
 }});
 await new Promise(r=>dom.window.addEventListener('load',r,{once:true}));
 await wait(100);
 return [dom.window,errs];
}
async function main(){
 const [w,errors]=await load('profesyonel-egitim-koclugu.html');
 const d=w.document, id=x=>d.getElementById(x), btn=t=>[...d.querySelectorAll('#kcw button')].find(b=>b.textContent===t), click=t=>{const b=btn(t);assert.ok(b,t);b.click();};
 const fill=(name,value)=>{const a=d.querySelector('#kcw form [name="'+name+'"]');a.value=value;return a;};
 assert.equal(id('kcw-empty').hidden,false);
 click('Örnek öğrenciyle dene');click('Analiz');click('Plana görev ekle');fill('check','5 soruluk kısa yoklama');
 click('Görevi kaydet');click('Tamamlandı olarak işaretle');click('Rapor');click('Veli akademik özeti önizle');
 const pre=d.querySelector('#kcw pre').textContent;
 assert.match(pre,/ÖRNEK VERİ/);assert.match(pre,/Tamamlanan: 20 dk/);assert.doesNotMatch(pre,/İşlem hatası|yoklama/);
 assert.equal(btn('Onayla ve kopyala').disabled,true);
 const approval=d.querySelector('#kcw input[type=checkbox]');approval.click();
 assert.equal(btn('Onayla ve kopyala').disabled,false);
 assert.equal(w.localStorage.getItem('kr_academic_coaching_v1'),null);
 click('Öğrenci ekle');fill('code','OGR-COACH-01');click('Kodu kaydet');click('Haftalık planı düzenle');fill('topic','Türkçe · paragraf');click('Görevi kaydet');
 const records=JSON.parse(w.localStorage.getItem('kr_academic_coaching_v1'));assert.equal(records.length,1);assert.equal(records[0].tasks.length,1);
 click('Sonraki hafta');assert.match(id('kcw-pane').textContent,/Henüz plan yok/);click('Önceki hafta');assert.match(id('kcw-pane').textContent,/Türkçe · paragraf/);
 click('Görüşme');fill('barrier','Koça özel not');fill('decision','Yöntemi birlikte değiştir');click('Görüşme kararını kaydet');
 click('Rapor');click('Veli akademik özeti önizle');assert.doesNotMatch(d.querySelector('#kcw pre').textContent,/Koça özel not|Yöntemi birlikte değiştir/);
 assert.ok(id('krAgendaBox'),'legacy agenda remains');
 assert.equal(id('krCoachQuickBar'),null);
 assert.deepEqual(errors,[]);w.close();

 const [x,errs]=await load('ogrenci-kocluk-paneli.html');
 const q=n=>x.document.getElementById(n);
 assert.equal(q('advancedDemoBanner').hidden,false);
 x.document.querySelector('[data-tab=toplu]').click();
 const file=new x.File(['Öğrenci Kodu;Şube;Net;Ad Soyad;T.C. Kimlik;Veli Telefon\nOGR-A01;8/A;54;TEST-PRIVATE-NAME;12345678912;5551234567\n'],'fixture.csv');
 Object.defineProperty(q('bulkFileInput'),'files',{value:[file]});
 q('bulkFileInput').dispatchEvent(new x.Event('change',{bubbles:true}));
 await wait(40);assert.equal(q('bulkPreview').hidden,false,q('bulkUploadStatus').textContent);
 assert.match(q('bulkPreviewSample').textContent,/OGR-A01/);assert.doesNotMatch(q('bulkPreviewSample').textContent,/TEST-PRIVATE|12345678912|5551234567/);
 q('bulkConfirmBtn').click();
 assert.match(q('bulkUploadStatus').textContent,/1 akademik satır/);
 const key=x.KR_KOCLUK_CORE.STORE_KEY;
 const old=x.localStorage.getItem(key);assert.match(old,/OGR-A01/);assert.doesNotMatch(old,/TEST-PRIVATE|12345678912|5551234567/);
 q('load600Btn').click();assert.equal(q('exitAdvancedDemo').hidden,false);assert.equal(x.localStorage.getItem(key),old);
 q('exitAdvancedDemo').click();assert.match(q('bulkTableBody').textContent,/OGR-A01/);
 assert.deepEqual(errs,[]);x.close();console.log('Coaching workspace UI and sanitized bulk import passed.');
}
main().catch(e=>{console.error(e);process.exit(1)});
