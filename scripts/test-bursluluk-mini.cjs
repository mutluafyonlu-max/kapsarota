const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','bursluluk-turkiye-geneli.html'),'utf8');
const source=html.slice(html.indexOf('  (() => {'),html.indexOf('  </script>',html.indexOf('  (() => {')));
const prefix=source.slice(0,source.indexOf('    let QUESTIONS ='));
const records=source.slice(source.indexOf('    function records('),source.indexOf('    function historyView('));
const signatureSource=source.slice(source.indexOf('    function signature('),source.indexOf("    byId('studyOpen').ontoggle"));
const data=new Map();
const storage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
const ctx=vm.createContext({localStorage:storage,console});
vm.runInContext(prefix+`const keyFor=g=>'kr.iokbs.v1.'+g;`+records+signatureSource+`
globalThis.api={buildMini,miniPool,miniWeakness,generateExam,signature,skillOf,miniHistory};})();`,ctx);
const {buildMini,miniPool,miniWeakness,generateExam,signature}=ctx.api;
for(let grade=4;grade<=11;grade++){
  for(const subject of ['all','Türkçe','Matematik','Fen Bilimleri','Sosyal Bilgiler']){
    for(const count of [5,10,15]){
      const qs=buildMini(String(grade),count,subject,'',12345);
      assert(qs.length>0&&qs.length<=count);
      assert.equal(new Set(qs.map(q=>q.subj+'|'+q.q)).size,qs.length);
      for(const [i,q] of qs.entries()){
        assert.equal(q.id,i+1);assert.equal(q.opts.length,4);
        assert.equal(new Set(q.opts).size,4);assert(q.ans>=0&&q.ans<4);
        if(subject!=='all')assert.equal(q.subj,subject);
      }
    }
  }
  for(const q of miniPool(String(grade))){
    const qs=buildMini(String(grade),5,q.subj,ctx.api.skillOf(q),12345);
    assert(qs.every(x=>ctx.api.skillOf(x)===ctx.api.skillOf(q)));
  }
}
const qs=generateExam('6','orta',20,'B');
const picks=qs.map(q=>q.ans);
const target=qs.find(q=>q.subj==='Matematik');
picks[target.id-1]=-1;
const record={at:Date.now(),form:'B',d:'orta',p:picks,correct:19,version:signature(qs)};
storage.setItem('kr.iokbs.v1.6',JSON.stringify([record]));
const name=target.subj+' · '+ctx.api.skillOf(target);
assert.equal(miniWeakness('6').get(name).errors,1);
const mini=buildMini('6',5,'all','',42);
assert(mini.some(q=>q.subj+' · '+ctx.api.skillOf(q)===name));
record.version++;
storage.setItem('kr.iokbs.v1.6',JSON.stringify([record]));
assert.equal(miniWeakness('6').size,0);
storage.setItem('kr.iokbs.mini.v1.6',JSON.stringify([{at:Date.now(),skills:[{name,total:5,errors:2}]}]));
assert.equal(miniWeakness('6').get(name).errors,2);
storage.setItem('kr.iokbs.mini.v1.6','bad json');
assert.equal(miniWeakness('6').size,0);
console.log('Bursluluk mini testleri başarılı.');
