const assert=require('node:assert/strict');
const fs=require('node:fs');
const read=name=>fs.readFileSync(name,'utf8');
const html=read('otomatik-bep-olusturucu.html');
const src=html.slice(html.indexOf('const krLocalSteps='),html.indexOf('function renderSkills()'));
const {krLocalSteps,krPlanSteps}=require('node:vm').runInNewContext(src+';({krLocalSteps,krPlanSteps})');
const readData=band=>JSON.parse(read('bep-data-'+band+'.json'));
const data=Object.assign({},...['okuloncesi','ilkokul','ortaokul','lise','ozelegitim','mtal'].map(readData),{'*':readData('profiller').modules});
const seen=new Set();
let n=0;
for(const [grade,areas] of Object.entries(data)){
  for(const items of Object.values(areas)) for(const item of items){
    n++;
    const key=grade+'|'+item[1];
    if(krLocalSteps[key]) seen.add(key);
    for(const kind of ['BEP','ZEP']) for(let score=1;score<=5;score++){
      const steps=krPlanSteps(grade,item,score,kind);
      assert.equal(steps.length,krLocalSteps[key]?5:2,key);
      assert(steps.every(x=>x && !x.includes('undefined')));
      assert(steps.at(-2).includes(score+'/5'));
      assert(steps.at(-1).startsWith(kind==='ZEP'?'Ürün':'İzleme'));
    }
  }
}
assert.equal(seen.size,Object.keys(krLocalSteps).length);
assert(seen.size>=43);
console.log(n+' kayıt, '+seen.size+' basamaklı hedef doğrulandı.');
