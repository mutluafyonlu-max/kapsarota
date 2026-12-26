const assert = require('node:assert/strict');
const vm = require('node:vm');
const read = file => require('node:fs').readFileSync(require('node:path').join(__dirname,'..',file),'utf8');
const html = read('tymm-yillik-ve-gunluk-plan.html');
const source = html.slice(html.indexOf('const HOLIDAY_WEEKS'),html.indexOf('\n};',html.indexOf('const SPECIAL_DAYS'))+3)
 + html.slice(html.indexOf('function buildCalendarWeeks('),html.indexOf('function buildAnnualTableHtml('));
const rows = vm.runInNewContext(source+';buildCalendarWeeks([])',{$:()=>({value:'4'}),makeTymmCode:()=>'',window:{}});
const active = rows.filter(r=>!r.isHol);
assert.equal(rows.length,41);
assert.equal(active.length,37);
assert.equal(active.filter(r=>r.term==='d1').at(-1).rng,'18.01.2027 – 22.01.2027');
assert.equal(active.find(r=>r.term==='d2').rng,'08.02.2027 – 12.02.2027');
assert.equal(active.at(-1).rng,'21.06.2027 – 25.06.2027');
const bridge = read('kr-bep-tek-dosya.js');
let date = '';
const row = {querySelector:sel=>({textContent:sel.endsWith('strong')?'2. Toplama':'İki sayıyı toplar.'})};
const doc = {readyState:'loading',addEventListener(){},getElementById:id=>id==='bepArea'?{value:'Matematik'}:null,
 querySelectorAll:sel=>sel.includes('date')?[{value:date}]:sel.includes('.kr-decision')?[{closest:()=>row}]:[]};
const ctx={window:{location:{pathname:'/'}},document:doc};
vm.runInNewContext(bridge.replace('  function init()', '  window.api={collectBepSnapshot,runComplianceLint}; function init()'),ctx);
const api = ctx.window.api;
const snapshot=api.collectBepSnapshot();
assert.equal(snapshot.course,'Matematik');
assert.equal(snapshot.kdas.join(''),'Toplama — İki sayıyı toplar.');
for (date of ['2026-11-16','2026-11-20','2027-01-25','2027-02-05','2027-03-08','2027-03-12','2027-05-17']) assert.ok(api.runComplianceLint().issues.length,date);
for (date of ['2026-11-09','2027-01-18','2027-01-22','2027-02-08','2027-04-05','2027-06-25']) assert.equal(api.runComplianceLint().issues.length,0,date);
console.log('Calendar, holiday boundaries and BEP targets passed.');
