const assert=require('node:assert/strict'),fs=require('node:fs');
const read=p=>fs.readFileSync(p,'utf8');
const b=read('bep-pro.html'),p=read('pdr-ogrenci-merkezi.html');
for(const page of [p,b])for(const m of page.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(m[1]);
const {practiceGoals,readingExample}=new Function(b.slice(b.indexOf('const readingPractice'),b.indexOf('function useReading'))+';return {practiceGoals,readingExample}')();
assert.equal(practiceGoals.length,11);
for(const title of practiceGoals)for(let i=0;i<3;i++){const x=readingExample(title,i);assert(x.task&&x.answer);if(title===practiceGoals[0])assert.equal(x.task.split('●').length-1,+x.answer)}
const termCounts=new Function('deskDateValid',p.slice(p.indexOf('function termCounts'),p.indexOf('function termView'))+';return termCounts')(d=>!!d);
const st={className:'SECRET',meetings:[{date:'2026-10-01'},{date:'2026-10-02'},{date:'2027-01-03'}]};
let r=termCounts([st],[{who:st,kind:'Akademik'},{who:st,kind:'Görüşme',group:'late'}],'2026-09-01','2026-12-31');assert(!r.report.includes('SECRET'));assert(r.report.includes('kaydı · 2'));assert.equal(r.groups.get('SECRET').alerts,1);console.log('OK')