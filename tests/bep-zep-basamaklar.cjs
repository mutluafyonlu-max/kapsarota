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
