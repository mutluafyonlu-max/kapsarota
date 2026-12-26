// Offline fixture only. No browser, network or real student records.
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const read = file => fs.readFileSync(require('node:path').join(__dirname, '..', file), 'utf8');
const page = read('calisma-programi-olustur.html');
const subjects = vm.runInNewContext('(' + page.match(/const EXAM_SUBJECTS = (\{[^}]+\});/)[1] + ').LGS');
const veli = read('kr-veli.js');
const lessons = Array.from(vm.runInNewContext(veli.split('const lessons=')[1].split(';')[0], {
  subjects: vm.runInNewContext(veli.split('const subjects=')[1].split(';')[0])
}));
const A = 'TEST-12', B = 'TEST-34', key = 'kr_kocluk_karne_v1';
const a = {code:A, cls:'8/A', grades:lessons.map(subject=>({
  subject, hours:2, values:[subject==='Matematik'?60:null,90,null,null,null,null]
})), exams:[{net:14.67, parts:[{subject:'Matematik', d:15, y:1, b:4, net:14.67}]}]};
const b = {code:B, cls:'8/B', grades:[{subject:'Türkçe',values:[84]}], exams:[]};
let mem = JSON.stringify({[A]:a,[B]:b}), fail = false;
const store = {
  getItem:k=>k===key?mem:null,
  setItem(k,v){ assert.equal(k,key); if(fail) throw Error('quota'); mem=v; }
};
const el = {};
function node(){
  return {style:{}, value:'', before(n){el[n.id]=n}, after(n){el[n.id]=n},
    dispatchEvent(){}, addEventListener(e,f){this[e]=f},
    set innerHTML(v){for(const m of v.matchAll(/id="(kr-[^"]+)"/g)) el[m[1]]=node()}
  };
}
el['yazili-panel']=node();
el.cExam={value:'LGS'};
el.cStudent=node();
el.cBranch=node();
const inputs={};
el.gradesGrid={children:subjects.map(subj=>{
  inputs[subj]={...node(),dataset:{subj}};
  return {querySelector:()=>inputs[subj]};
})};
const window={addEventListener(e,fn){if(e==='DOMContentLoaded') fn()}};
const ctx=vm.createContext({window,Event,document:{getElementById:id=>el[id],createElement:node}, localStorage:store,setTimeout:fn=>fn()});
for(const file of ['kr-student-code.js','kr-akademik-arsiv.js','kr-calisma-deneme-kopru.js']) vm.runInContext(read(file),ctx);
const sel=el['kr-vb-select'], save=el['kr-vb-save'].onclick, net=el['kr-dn-0'];
const select=code=>{sel.value=code;sel.onchange()};
const db=()=>JSON.parse(mem);
select(A);
assert.equal(inputs.Matematik.readOnly,true);
assert.equal(net.readOnly,true);
save();
assert.deepEqual(db()[A],a);
inputs.Türkçe.value='0';
save();
const expected=structuredClone(a);
expected.grades[0].values[1]=0;
assert.deepEqual(db()[A].grades,expected.grades);
assert.deepEqual(db()[A].exams,a.exams);
select(B);
assert.equal(el.cStudent.value,B);
assert.equal(el.cBranch.value,b.cls);
assert.equal(inputs.Matematik.value,'');
assert.equal(net.value,'');
assert.equal(net.readOnly,false);
inputs.Türkçe.value='85';
for(const v of ['24','-7','NaN']){
  net.value=v;
  net.input();
  assert.match(el['kr-deneme-summary'].textContent,/Geçersiz/);
  save();
  assert.deepEqual(db()[B],b);
}
net.value='-6.67';
fail=true;
save();
assert.match(el['kr-vb-msg'].textContent,/doğrulanamadı/);
assert.deepEqual(db()[B],b);
fail=false;
save();
assert.equal(db()[B].exams[0].net,-6.67);
assert.deepEqual(db()[B].grades,[{subject:'Türkçe',values:[85]}]);
const updated=db();
updated[B].grades[0].values[0]=55;
mem=JSON.stringify(updated);
inputs.Türkçe.value='95';
save();
assert.deepEqual(db(),updated);
select(A);
assert.equal(Number(inputs.Matematik.value),75);
select('');
assert.equal(inputs.Matematik.value,'');
assert.equal(net.value,'');
const arc=window.KRAcademicArchive, map=new Map();
arc.restore({getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)},arc.read(store),()=>'id',true);
assert.equal(lessons.length,11);
assert.deepEqual(JSON.parse(map.get(key))[A].grades,expected.grades.map(({subject,values})=>({subject,values})));
console.log('Grade bridge, storage errors, conflicts and all 11 archived subjects passed.');
