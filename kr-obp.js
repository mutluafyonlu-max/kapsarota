(()=>{
const valid=n=>Number.isFinite(n)&&n>=0&&n<=100;
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
const fmt=n=>n.toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:4});
function calculate(years,grades,yks=false,diploma=null,half=false){
 let total=0,hours=0,count=0;
 for(const g of grades){
  const vals=[g.values.slice(0,3),g.values.slice(3)].map(a=>a.filter(x=>x!=null)).filter(a=>a.length);
  if(!vals.length)continue;
  if(!vals.flat().every(valid)||!Number.isInteger(g.hours)||g.hours<1||g.hours>40)return 'Notlar 0–100, haftalık ders saati 1–40 arasında olmalı.';
  total+=mean(vals.map(mean))*g.hours;hours+=g.hours;count++;
 }
 if([...years,diploma].some(n=>n!=null&&!valid(n)))return 'Puanları 0 ile 100 arasında girin.';
 const last=years.at(-1)??(hours?total/hours:null);
 const all=[...years.slice(0,-1),last];
 let msg=hours?count+' dersin yazılılarından tahmini '+(yks?12:8)+'. sınıf puanı '+fmt(total/hours)+'\n':'';
 if(years.at(-1)!=null)msg+='Hesapta girilen yıl sonu puanı kullanıldı.\n';
 if(yks&&diploma!=null&&diploma<50)return 'Diploma notu 50–100 arasında olmalı.';
 if(diploma==null&&!all.every(valid))return msg+'OBP için eksik sınıf puanlarını tamamlayın.';
 const avg=diploma??mean(all);
 if(!yks)return msg+'Tahmini okul başarı puanı (OBP) '+fmt(avg);
 if(avg<50)return msg+'Ortalama 50’nin altında. Diploma puanını okulunuzdan doğrulayın.';
 const obp=avg*5;
 return (diploma==null?msg+'Tahmini diploma notu ':'Girilen diploma notu ')+fmt(avg)+'\nYKS OBP '+fmt(obp)+' / 500\nYerleştirme puanına katkı +'+fmt(obp*(half ? 0.06 : 0.12));
}
const value=i=>i.value===''?null:i.valueAsNumber;
function attach(form,table,anchor,yks,v={}){
 const box=document.createElement('section');
 box.innerHTML='<h2>'+(yks?'Lise başarı puanların':'Okul başarı puanı (OBP)')+'</h2><p>e-Okul’daki yıl sonu puanlarını girin. Son sınıfı boş bırakırsanız yazılılardan tahmin edilir. Ders saatlerini haftalık programa göre düzeltin. Proje, katılım ve diğer değerlendirmeler sonucu değiştirebilir.</p><div class="vf">'+(yks?[9,10,11,12]:[6,7,8]).map((n,i)=>'<label>'+n+'. sınıf yıl sonu<input class="yr" type="number" inputmode="decimal" min="0" max="100" step="any" value="'+(valid(v.years?.[i])?v.years[i]:'')+'"></label>').join('')+'</div>'+(yks?'<label>Varsa kesin diploma notu (yıl puanlarının yerine geçer)<input id="diploma" type="number" min="50" max="100" step="any"></label><label><input type="checkbox" id="half"> ÖSYM kurallarına göre yarım katsayı uygulansın (0,06)</label>':'')+'<output style="display:block;background:#dff6ed;color:#124639;padding:16px;white-space:pre-line;font-weight:bold;margin:14px 0" aria-live="polite"></output>';
 anchor.after(box);
 const update=()=>{box.querySelector('output').textContent=calculate(Array.from(box.querySelectorAll('.yr'),value),Array.from(table.rows,r=>({hours:value(r.querySelector('.hours')),values:Array.from(r.querySelectorAll('td:not(:first-child) input'),value)})),yks,yks?value(box.querySelector('#diploma')):null,yks&&box.querySelector('#half').checked)};
 form.addEventListener('input',update);update();
}
window.KRObp={calculate,attach};
if(!document.getElementById('yks'))return;
const table=document.getElementById('dersler'),button=document.getElementById('ekle');
function add(name=''){
 const r=table.insertRow();
 r.innerHTML='<td><input aria-label="Ders" placeholder="Ders adı" value="'+name+'"><label>Haftalık saat<input class="hours" type="number" min="1" max="40" value="1"></label></td>'+Array.from({length:6},(_,i)=>'<td><input type="number" aria-label="'+name+' '+(i+1)+'. not" min="0" max="100" step="any"></td>').join('');
}
['Türk Dili ve Edebiyatı','Matematik','İngilizce','Fizik','Kimya','Biyoloji','Tarih','Coğrafya'].forEach(add);
button.onclick=()=>{add();document.querySelector("#yks details").open=true};attach(document.getElementById('yks'),table,button,true);
})();
