const {JSDOM}=require('jsdom'),fs=require('fs'),assert=require('assert/strict');
const w=new JSDOM(fs.readFileSync('rehberlik-servisi-2.html','utf8'),{url:'https://example.org',runScripts:'outside-only'}).window;
w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;w.URL.createObjectURL=()=>'blob:test';w.URL.revokeObjectURL=()=>{};
w.eval(fs.readFileSync('kr-docx.js','utf8'));
w.eval(fs.readFileSync('kr-yillik.js','utf8'));
const g=id=>w.document.getElementById('ar'+id);
const totals=()=>Array.from(g('Report').querySelectorAll('strong'),n=>+n.textContent);
const switchYear=i=>{g('Year').selectedIndex=i;g('Year').onchange()};
switchYear(1);
assert.ok(g('Date').min.endsWith('-09-01')&&g('Date').max.endsWith('-08-31'));
g('Count').value='18';g('Save').click();
assert.deepEqual(totals(),[1,18,0]);
g('Checks').querySelector('input').click();
g('Rows').querySelector('button').click();g('Doc').selectedIndex=2;g('Count').value='20';g('Save').click();
assert.deepEqual(totals(),[1,20,1]);
g('Filter').click();assert.equal(g('Rows').querySelectorAll('button').length,0);
switchYear(0);assert.deepEqual(totals(),[0,0,0]);assert.ok(!g('Checks').querySelector('input').checked);
switchYear(1);assert.ok(g('Checks').querySelector('input').checked);
assert.deepEqual(totals(),[1,20,1]);
g('Task').querySelector('button').click();
assert.equal(g('Agenda').querySelectorAll('button').length,2);
g('Mode').selectedIndex=1;g('Mode').onchange();
g('Next').click();assert.equal(g('Agenda').childElementCount,0);
g('Prev').click();g('Agenda').querySelector('button').click();
assert.equal(g('Agenda').querySelector('button').textContent,'Yeniden aç');
assert.equal(g('Charts').querySelectorAll('meter').length,2);
assert.deepEqual(totals(),[1,20,1]);
let output;
w.Blob=class{constructor(parts){output=Buffer.from(parts[0])}};
w.URL.createObjectURL=()=>'blob:test';w.HTMLAnchorElement.prototype.click=()=>{};
g('Word').click();assert.equal(output.slice(0,2).toString(),'PK');
output=null;g('Zip').click();
require('child_process').execFileSync('python3',['-c',`import sys,zipfile,io,json
from xml.etree import ElementTree as ET
z=zipfile.ZipFile(io.BytesIO(sys.stdin.buffer.read()))
assert z.testzip() is None
assert json.loads(z.read('Arsiv.json'))['tasks'][0]['done']
assert 'Faaliyetler/Sınıf etkinlikleri.csv' in z.namelist()
doc=zipfile.ZipFile(io.BytesIO(z.read('Rapor.docx')))
assert doc.testzip() is None
assert 'Katılım' in ''.join(ET.fromstring(doc.read('word/document.xml')).itertext())`],{input:output});
w.print=()=>assert.ok(w.document.body.classList.contains('annual'));g('Print').click();
w.dispatchEvent(new w.Event('afterprint'));assert.ok(!w.document.body.classList.contains('annual'));
w.confirm=()=>true;g('Rows').querySelectorAll('button')[1].click();assert.deepEqual(totals(),[0,0,0]);
(async()=>{
const zip=output;
w.localStorage.clear();switchYear(1);
async function restore(buf){
 Object.defineProperty(g('Backup'),'files',{configurable:true,value:[{size:buf.length,arrayBuffer:async()=>buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength)}]});
 await g('Backup').onchange();
}
await restore(zip);assert.equal(g('Merge').hidden,false);g('Merge').click();
assert.deepEqual(totals(),[1,20,1]);await restore(zip);assert.ok(g('Merge').hidden);
await restore(Buffer.from('{"year":"bad"}'));assert.ok(g('Merge').hidden);
assert.ok(g('Term').textContent.includes('20 katılım'));
g('Subject').selectedIndex=6;g('Subject').onchange();assert.match(g('Code').textContent,/160\.02\.06/);
g('Mode').selectedIndex=2;g('Mode').onchange();
g('Job').value='Veli randevusu';g('Time').value='10:15';g('Task').querySelector('button').click();
assert.ok(g('Agenda').textContent.includes('10:15'));
g('Time').value='10:15';g('Task').querySelector('button').click();
assert.match(g('Msg').textContent,/başka/);
assert.equal(g('TodayN').textContent,'—');
assert.equal(g('Bars').childElementCount,12);
g('Bars').children[0].click();assert.equal(g('Mode').selectedIndex,1);assert.ok(g('Plan').open);
switchYear(0);g('AddJob').click();g('Job').selectedIndex=0;g('Time').value='23:59';
g('Task').querySelector('button').click();
assert.equal(g('TodayN').textContent,'1');assert.equal(g('NextN').textContent,'1');
g('TodayList').querySelector('button').click();assert.equal(g('Mode').selectedIndex,2);
g('Agenda').querySelector('button').click();assert.equal(g('TodayN').textContent,'0');
g('AddRow').click();g('Count').value='12';g('Save').click();
assert.equal(g('DocsN').textContent,'1');g('Pending').click();assert.ok(g('Audit').parentElement.open);
assert.equal(g('Rows').querySelectorAll('div').length,1);
assert.match(g('Total').textContent,/12 katılım/);
w.close();
})().catch(e=>{console.error(e);process.exit(1)});