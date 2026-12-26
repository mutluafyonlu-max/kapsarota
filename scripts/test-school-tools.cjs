const vm=require('node:vm'),fs=require('fs'),s=fs.readFileSync('lgs-net-hesaplama.html','utf8');
const rows=[],els={netSummary:{},netDiag:{},netBody:{querySelectorAll:()=>rows}},document={getElementById:n=>els[n]??={setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]}}};
const a=vm.runInNewContext(s.slice(s.indexOf('const EXAMS='),s.indexOf('function renderTable'))+s.slice(s.indexOf('function calc(){'),s.indexOf("document.querySelectorAll('.tab[data-exam]').forEach(b=>b.addEventListener"))+';({calc,EXAMS})',{document});
for(let sub of a.EXAMS.LGS.subs){const values={'.d':{value:sub.d},'.w':{value:sub.w}};rows.push({dataset:{max:sub.m},querySelector:k=>values[k]??={}})}
const assert=require('node:assert/strict');
for(const value of [16,20,16.5,-1,17]){
  rows[0].querySelector('.d').value=value;
  a.calc();
  const valid=value===16||value===17;
  assert.equal(els.dlNetWord.disabled,!valid);
  assert.equal(!!els.toPlanLink.href,valid);
  assert.equal(!!els.toAnalysisLink.href,valid);
  assert.equal(!!els.netSummary.innerHTML,valid);
}
const deo=fs.readFileSync('destek-egitim-odasi-cizelgesi.html','utf8');
const issue=vm.runInNewContext(deo.slice(deo.indexOf('function scheduleIssue'),deo.indexOf('function updateKpi'))+'scheduleIssue');
const first={day:'Salı',period:'2–3. Ders'};
assert.match(issue([first,{day:'Salı',period:'3-4'}]),/çakışma/);
assert.equal(issue([first,{day:'Salı',period:'4-5'},{day:'Cuma',period:'2'}]),'');
for(const [page,button] of [['toplanti-tutanaklari','dlBepMinuteDoc'],['donem-sonu-paketi','dlEndTermWord']]){
  const html=fs.readFileSync('bep-'+page+'.html','utf8');
  const script=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(m=>m[1].includes(button))[1];
  let saved;
  const fields={};
  const document={querySelectorAll:()=>[],getElementById:id=>fields[id]??={value:'TEST',addEventListener(k,f){this[k]=f}}};
  vm.runInNewContext(script,{document,clearTimeout(){},setTimeout(){},window:{KR_DOCX:{downloadHtmlAsDocx(...args){saved=args}}}});
  fields[button].click();
  assert.match(saved[0],/\.docx$/);
  assert.match(saved[2],/TEST/);
  assert.doesNotMatch(saved[2],/<script/);
}
console.log('Net validation, schedule overlaps and BEP Word export handlers passed.');
