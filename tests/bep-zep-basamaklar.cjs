const assert=require('node:assert/strict');
const fs=require('node:fs');
const read=name=>fs.readFileSync(name,'utf8');
const html=read('otomatik-bep-olusturucu.html');
const src=html.slice(html.indexOf('const krLocalSteps='),html.indexOf('function renderSkills()'));
const {krLocalSteps,krSharedSteps,krPlanSteps}=require('node:vm').runInNewContext(src+';({krLocalSteps,krSharedSteps,krPlanSteps})');
const readData=band=>JSON.parse(read('bep-data-'+band+'.json'));
const data=Object.assign({},...['okuloncesi','ilkokul','ortaokul','lise','ozelegitim','mtal'].map(readData),{'*':readData('profiller').modules});
const focus=new Set(["3|Türkçe","3|Matematik","4|Türkçe","4|Matematik","5|Türkçe","5|Matematik","oe1|Günlük Yaşam Becerileri","oe2|Günlük Yaşam ve Ev Becerileri","oe3|Bağımsız Yaşam ve Ev Yönetimi"]);
["6|Türkçe","6|Matematik","6|Fen Bilimleri","7|Türkçe","7|Matematik","7|Fen Bilimleri","8|Türkçe","8|Matematik","8|Fen Bilimleri","oe1|İletişim Becerileri (Sözel / PECS)","oe2|İletişim ve Sosyal Etkileşim","oe3|İletişim ve Öz Savunuculuk","oem|İş Yeri İletişimi ve Ekip Uyumu"].forEach(k=>focus.add(k));
for(const grade of ['1','2','3','4','5','8','oe1','oe2','oe3']){
 const area=({'1':'Hayat Bilgisi','2':'Hayat Bilgisi','8':'T.C. İnkılap Tarihi ve Atatürkçülük',oe1:'Toplumsal Uyum Becerileri',oe2:'Toplumsal Uyum ve Güvenlik',oe3:'Toplumsal Uyum ve Kamu Alanları'})[grade]||'Fen Bilimleri';
 assert(data[grade][area].length>=12);
 focus.add(grade+'|'+area);
}
focus.add('3|Hayat Bilgisi');
for(const grade of ['oe1','oe2','oe3','oem']){
 for(const area of Object.keys(data[grade])){
  if(grade==='oem'||/^(Uyarlanmış (Görsel Sanatlar|Beden Eğitimi)|Psikomotor|İş Eğitimi)/.test(area)) focus.add(grade+'|'+area);
 }
}
for(const grade of Array.from({length:12},(_,i)=>String(i+1))){
 const subjects=Object.keys(data[grade]).filter(area=>/^(Görsel Sanatlar|Müzik|Beden Eğitimi)/.test(area));
 assert.equal(subjects.length,Number(grade)<9?3:2);
 for(const area of subjects) focus.add(grade+'|'+area);
}
for(const [grade,areas] of Object.entries(data)){
 for(const area of Object.keys(areas)){
  if(grade==='0'||/^(Sosyal-Duygusal Öğrenme|ÖÖG ·|Mesleki Gelişim|Bilişim Teknolojileri · .*MTAL|İşletmelerde Mesleki Eğitim)/.test(area)) focus.add(grade+'|'+area);
 }
}
for(const grade of ['mtal9','mtal10','mtal11','mtal12']){
 for(const area of Object.keys(data[grade])) focus.add(grade+'|'+area);
}
for(const [grade,areas] of Object.entries(data)){
 for(const area of Object.keys(areas)){
  if(/Bağımsız Çalışma|^OSB ·|^DEHB ·|^Bedensel ·|^ZEP \/ BİLSEM/.test(area)) focus.add(grade+'|'+area);
 }
}
const seen=new Set();
let n=0, covered=0, zep=0;
const matched=new Set();
for(const [grade,areas] of Object.entries(data)){
  for(const [area,items] of Object.entries(areas)) for(const item of items){
    n++;
    const key=grade+'|'+item[1];
    if(krLocalSteps[key]) seen.add(key);
    const shared=krSharedSteps[item[1]];
    const path=krLocalSteps[key]||shared;
    if(shared) matched.add(item[1]);
    if(path){
      covered++;
      assert.equal(new Set(path).size,3,key);
      assert(path.every(s=>typeof s==='string'&&s.trim().length>5),key);
    }
    if((['0','1','2'].includes(grade) && ['Dil ve Erken Okuryazarlık','Erken Matematik ve Kavramlar','Türkçe','Matematik'].includes(area)) ||
       (['oe1','oe2'].includes(grade) && /^İşlevsel (Okuma-Yazma|Matematik)/.test(area))) assert(path,key);
    if(['Sosyal Bilgiler','İngilizce','Din Kültürü ve Ahlak Bilgisi','Öz Bakım Becerileri','Öz Bakım ve Ergenlik Hijyeni'].includes(area)) assert(path,key);
    if(['9','10','11','12'].includes(grade) && ['Türk Dili ve Edebiyatı','Matematik','Fizik','Kimya','Biyoloji','Tarih','Coğrafya'].includes(area)) assert(path,key);
    if(focus.has(grade+'|'+area)) assert(path,key);
    if(area.startsWith('ZEP ·') && /^\d+$/.test(grade)){assert(path,key);zep++;}
    for(const kind of ['BEP','ZEP']) for(let score=1;score<=5;score++){
      const steps=krPlanSteps(grade,item,score,kind);
      assert.equal(steps.length,path?5:2,key);
      assert(steps.every(x=>x && !x.includes('undefined')));
      assert(steps.at(-2).includes(score+'/5'));
      assert(steps.at(-1).startsWith(kind==='ZEP'?'Ürün':'İzleme'));
    }
  }
}
assert.equal(seen.size,Object.keys(krLocalSteps).length);
assert(seen.size>=43);
assert.equal(matched.size,Object.keys(krSharedSteps).length);
assert(zep>=132);
assert(covered>=3323);
assert(n-covered<=1,`Eksik basamak sayısı: ${n-covered}`);
console.log(zep+' ZEP dahil');
console.log(n+' kayıt, '+covered+' basamaklı hedef doğrulandı.');

const ctx={};
require('node:vm').runInNewContext(read('kr-tymm-codes.js'),ctx);
const refs=JSON.parse(read('data/bep-meb-dogrulama.json'));
assert.equal(refs.verifiedCount,refs.verified.length);
const related=refs.verified.filter(r=>r.relation==='related'&&r.course==='Matematik'&&['1','2','3'].includes(r.grade));
assert(related.length>=52);
for(const r of related){
  assert(data[r.grade][r.course].some(i=>i[1]===r.topic),r.topic);
  const hit=ctx.KR_TYMM.reference(r.grade,r.course,r.topic);
  assert.deepEqual(JSON.parse(JSON.stringify(hit)),r);
  assert(r.code.startsWith('MAT.'+r.grade+'.'));
  assert(r.scope && r.url.startsWith('https://tymm.meb.gov.tr/') && /#page=\d+$/.test(r.url));
}
for(const [grade,topic,code] of [["1","100'e kadar 1'er, 5'er ve 10'ar ritmik sayma","MAT.1.1.5"],["1","20'ye kadar 2'şer ileri ve 10'dan geriye 1'er ritmik sayma","MAT.1.1.5"],["2","Bütün, yarım ve çeyrek ilişkisini modelleme","MAT.2.1.7"],["2","Verilen 3 kategorili çetele tablosundan 4 soruyu yanıtlama","MAT.2.4.1"],["3","Üç basamaklı sayıda yüzler, onlar ve birler basamağı değerini bulma","MAT.3.1.2"]]){
  assert.equal(ctx.KR_TYMM.reference(grade,'Matematik',topic).code,code);
}
console.log(related.length+' matematik bağlantısı doğrulandı.');

const primary=refs.verified.filter(r=>['Türkçe','Hayat Bilgisi','Fen Bilimleri'].includes(r.course)&&['1','2','3','4'].includes(r.grade)&&r.relation==='related');
assert(primary.length>=115);
const keys=new Set();
for(const r of primary){
 const key=[r.grade,r.course,r.topic].join('|');
 assert(!keys.has(key),key);
 keys.add(key);
 assert(data[r.grade][r.course].some(i=>i[1]===r.topic),key);
 const hit=ctx.KR_TYMM.reference(r.grade,r.course,r.topic);
 assert.deepEqual(JSON.parse(JSON.stringify(hit)),r);
 const legacy=r.grade==='4';
 const url=new URL(r.url);
 assert.equal(url.protocol,'https:');
 assert.equal(url.hostname,legacy?'mufredat.meb.gov.tr':'tymm.meb.gov.tr');
 assert(/^#page=[1-9]\d*$/.test(url.hash)&&r.scope,key);
 const prefix=legacy?(r.course==='Türkçe'?'T.4.':'F.4.'):r.course==='Türkçe'?null:(r.course==='Hayat Bilgisi'?'HB.':'FB.')+r.grade+'.';
 assert(prefix?r.code.startsWith(prefix):/^T\.[DOKY]\.[123]\.\d+$/.test(r.code)&&r.code.split('.')[2]===r.grade,key);
}
for(const [grade,course,topic,expected] of [["1","Hayat Bilgisi","Adını, soyadını, sınıfını ve sevdiği 2 etkinliği ifade etme","HB.1.1.1"],["3","Hayat Bilgisi","Okulun ve sınıfın basit krokisini çizme/okuma","HB.3.5.2"],["3","Fen Bilimleri","Priz, yıpranmış kablo ve ıslak zemin risklerinde güvenli davranışı seçme","FB.3.6.2"],["4","Türkçe","Paragrafta ana düşünceyi ayırt etme","T.4.3.17"],["4","Fen Bilimleri","Pil, ampul, anahtar ve kablo ile basit devre kurma","F.4.7.1.2"]]){
 assert.equal(ctx.KR_TYMM.reference(grade,course,topic).code,expected);
}
console.log(primary.length+' ilkokul Türkçe, Hayat Bilgisi ve Fen Bilimleri bağlantısı doğrulandı.');
