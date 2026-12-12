const assert=require('node:assert/strict');
const fs=require('node:fs');
const {JSDOM,ResourceLoader,VirtualConsole}=require('jsdom');
const a=require('../kr-calisma-uyarilari.js');
const url='http://kapsarota.test';
class Local extends ResourceLoader {
  fetch(s){const u=new URL(s);if(u.origin!==url)return null;try{return Promise.resolve(fs.readFileSync('.'+u.pathname));}catch{return null;}}
}
const delay=(ms=45)=>new Promise(r=>setTimeout(r,ms));
async function load(file){
  const vc=new VirtualConsole(), errors=[];
  vc.on('jsdomError',e=>{if(e.type!=='not implemented')errors.push(String(e.detail??e));});
  const dom=new JSDOM(fs.readFileSync(file,'utf8'),{url:url+'/'+file,runScripts:'dangerously',resources:new Local(),virtualConsole:vc,
    beforeParse(w){w.fetch=async p=>{const u=new URL(p,url);return new Response(fs.readFileSync('.'+u.pathname));};w.TextEncoder=TextEncoder;w.URL.createObjectURL=()=> 'blob:test';w.URL.revokeObjectURL=()=>{};w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};w.confirm=()=>true;}
  });
  await new Promise(r=>dom.window.addEventListener('load',r,{once:true}));await delay(100);
  return [dom.window,errors];
}
function score(w,selector,input){
  const t=w.document.querySelector(selector);assert.ok(t,selector);
  for(const [name,v] of Object.entries(input))t.querySelector('[data-score="'+name+'"]').value=v;
  t.querySelector('[data-score-save]').click();
}
async function main(){
  const list=[{subject:'Matematik',grade:48,net:4,total:20,goal:12},{subject:'Türkçe',grade:82,net:9,total:20},{subject:'Fen',grade:42,net:17,total:20},{subject:'İngilizce',grade:'',net:0},{subject:'Sosyal',grade:0},{subject:'Müzik',grade:60,net:5,total:10}];
  const d=a.analyze(list);
  assert.equal(d.alerts[0].subject,'Matematik');assert.equal(d.alerts.length,4);
  assert.ok(d.alerts.find(x=>x.subject==='Fen').written);assert.ok(!d.alerts.find(x=>x.subject==='Fen').exam);
  assert.equal(d.missingScale,true);assert.ok(!d.alerts.find(x=>x.subject==='İngilizce'));
  assert.match(a.lines(d).join('\n'),/Sosyal: yazılı 0\/100/);
  assert.match(a.analyze([{subject:'Fen',grade:'  '}]).message,/girilm[e]/);
  assert.deepEqual(a.analyze([{subject:'Fen',grade:60,net:5,total:10}]).alerts,[]);
  assert.equal(a.analyze([{subject:'Fen',net:-1,total:20}]).alerts[0].exam,true);
  const [w,we]=await load('profesyonel-egitim-koclugu.html'), doc=w.document, id=x=>doc.getElementById(x);
  id('kcw-add').click();doc.querySelector('#kcw-student-form input').value='OGR-UI-01';doc.querySelector('#kcw-student-form button[type=submit]').click();
  assert.match(id('kcw-pane').textContent,/düşük performans varsayılmadı/);
  doc.querySelector('[data-kcw-tab="1"]').click();
  score(w,'#kcw-pane',{subject:'Matematik',grade:'48',net:'4',total:'20',goal:'12'});
  assert.equal(id('stName').value,'OGR-UI-01');
  assert.match(id('legacyScoreWarnings').textContent,/48\/100/);
  id('kcw-track').value='YKS_SAY';id('kcw-track').dispatchEvent(new w.Event('change'));
  assert.doesNotMatch(id('legacyScoreWarnings').textContent,/48\/100/);
  id('kcw-track').value='LGS';id('kcw-track').dispatchEvent(new w.Event('change'));
  assert.match(id('legacyScoreWarnings').textContent,/48\/100/);
  const form=doc.querySelector('#kcw-pane form');
  form.elements.subject.value='Matematik';form.elements.topic.value='Kesir';form.elements.net.value='0';form.elements.examTotal.value='20';form.elements.examGoal.value='12';form.querySelector('button[type=submit]').click();
  doc.querySelector('[data-kcw-tab="0"]').click();
  assert.match(id('kcw-pane').textContent,/Matematik: yazılı 48\/100.*deneme 0 net/);
  [...id('kcw-pane').querySelectorAll('button')].find(b=>b.textContent==='Matematik için görev hazırla').click();
  assert.match(id('kcw-task-form').elements.topic.value,/Matematik/);
  id('stName').value='OGR-LEGACY-01';id('stName').dispatchEvent(new w.Event('change'));
  score(w,'#legacyScoreEditor',{subject:'Türkçe',grade:'31'});
  id('btnGeneratePlan').click();
  assert.match(id('legacyScoreWarnings').textContent,/Türkçe: yazılı 31\/100/);assert.match(id('planGrid').textContent,/Yazılı odağı/);
  id('stName').value='OGR-LEGACY-02';id('stName').dispatchEvent(new w.Event('change'));
  assert.doesNotMatch(id('legacyScoreWarnings').textContent,/31\/100/);assert.deepEqual(we,[]);
  w.close();
  const [x,xe]=await load('pdr-ogrenci-merkezi.html'), p=x.document, pid=n=>p.getElementById(n);
  pid('btnLoadSample').click();await delay();
  const cards=[...p.querySelectorAll('#studentGrid button[data-open]')];assert.equal(cards.length,3);
  cards[0].click();assert.match(pid('pAcademicWarnings').textContent,/düşük performans varsayılmadı/);
  score(x,'#pAcademicScores',{subject:'Fen Bilimleri',grade:'42',net:'3',total:'20'});await delay();
  pid('btnBuildPlan').click();await delay();
  assert.match(pid('pPlanText').value,/Fen Bilimleri: yazılı 42\/100.*deneme 3 net/);
  assert.match(pid('pPlanText').value,/Pazartesi: Fen Bilimleri/);
  cards[1].click();assert.match(pid('pAcademicWarnings').textContent,/düşük performans varsayılmadı/);
  pid('btnBuildPlan').click();await delay();assert.doesNotMatch(pid('pPlanText').value,/42\/100/);
  cards[0].click();assert.match(pid('pAcademicWarnings').textContent,/42\/100/);
  assert.deepEqual(xe,[]);x.close();console.log('Professional workspaces and 360° score-aware plans passed.');
}
main().catch(e=>{console.error(e);process.exit(1)});
