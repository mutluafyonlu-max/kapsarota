'use strict';
(() => {
 const $=id=>document.getElementById(id);
 const tr=(value,digits=2)=>Number(value).toLocaleString('tr-TR',{maximumFractionDigits:digits});
 const norm=s=>s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
 const search=(q,s)=>norm(q).trim().split(/[,\s]+/).filter(Boolean).every(w=>norm(s).includes(w));
 const lgs=[['Türkçe',20,4],['Matematik',20,4],['Fen bilimleri',20,4],['İnkılap tarihi',10,1],['Din kültürü',10,1],['Yabancı dil',10,1]];
 const tyt=[['TYT Türkçe',40,33],['TYT Sosyal',20,17],['TYT Matematik',40,33],['TYT Fen',20,17]];
 const ayt={SAY:[['AYT Matematik',40,30],['Fizik',14,10],['Kimya',13,10],['Biyoloji',13,10]],EA:[['AYT Matematik',40,30],['Edebiyat',24,18],['Tarih-1',10,7],['Coğrafya-1',6,5]],'SÖZ':[['Edebiyat',24,18],['Tarih-1',10,7],['Coğrafya-1',6,5],['Tarih-2',11,8],['Coğrafya-2',11,8],['Felsefe grubu',12,9],['Din / ek felsefe',6,5]],'DİL':[['YDT Yabancı dil',80,60]]};
 const code={TYT:'tyt',SAY:'say',EA:'ea','SÖZ':'soz','DİL':'dil'};
 const sources='https://afyonram.meb.k12.tr/meb_iys_dosyalar/03/01/213620/dosyalar/2026_04/69ec96ab532eb267935720_L%C4%B0SE_TANITIM_K%C4%B0TAP%C3%87I%C4%9EI_1_1.pdf';
 const a=(tag,value,cls)=>{const el=document.createElement(tag);if(value)el.textContent=value;if(cls)el.className=cls;return el};
 function field(id,title,min,max,required=true){const label=a('label',title);const inp=a('input');inp.type='number';inp.id=id;inp.step='any';inp.min=min;inp.max=max;inp.required=required;label.append(inp);return label}
 function makeNets(el,prefix,tests,penalty){tests.forEach(([name,max],i)=>el.append(field(prefix+i,name+' neti',-Math.floor(max/penalty*100)/100,max)))}
 function val(id){return $(id).valueAsNumber}
 function lFields(){
  const central=$('lm').value==='central', local=$('lm').value==='local';
  $('lc').hidden=!central;$('lo').hidden=!local;$('lh').hidden=$('lm').value!=='boarding';
  const area=$('lv');area.replaceChildren();if(!central)return;
  switch($('li').value){
    case 'point':area.append(field('lpoint','LGS puanı',100,500));break;
    case 'percent':area.append(field('lpercent','Türkiye yüzdelik dilimi (%)',0,100));break;
    case 'net':makeNets(area,'ln',lgs,3);break;
  }
 }
 function yFields(){
  const area=$('yv');area.replaceChildren();
  if($('yi').value==='point')area.append(field('ypoint','Sonuç belgesindeki yerleştirme puanı',100,560));
  if($('yi').value==='net'){
   makeNets(area,'yn',tyt.concat(ayt[$('yt').value]||[]),4);
   area.append(field('diploma','Diploma notu (50–100)',50,100));
  }
 }
 const cap=(x,min,max)=>Math.max(min,Math.min(max,x));
 function lScore(nets){
  return 100+400*cap(nets.reduce((s,n,i)=>s+n*lgs[i][2],0)/270,0,1);
 }
 function yScore(type,nets,diploma){
  const part=(tests,ns)=>tests.reduce((s,[,m,w],i)=>s+ns[i]/m*w/100,0);
  const t=part(tyt,nets);
  const raw=type==='TYT'?t:.4*t+part(ayt[type],nets.slice(4));
  return 100+400*cap(raw,0,1)+.6*diploma;
 }
 function get(url){return fetch(url).then(r=>{if(!r.ok)throw Error('Veri yüklenemedi');return r})}
 let ldata;const ydata={};
 function programs(type){
  if(!ydata[type]){
   ydata[type]=get('kr-yks-'+code[type]+'-2026.txt').then(r=>r.text()).then(async text=>{
    const bytes=Uint8Array.from(atob(text),x=>x.charCodeAt(0));
    const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    const [unis,depts,types,rows]=await new Response(stream).json();
    return rows.map(([n,t,u,d,c,s])=>[n,types[t],unis[u],depts[d],c,s]);
   }).catch(e=>{delete ydata[type];throw e});
  }
  return ydata[type];
 }
 function card(title,badge,lines,link,text){
  const box=a('article','','card');if(badge)box.append(a('span',badge,'badge'));box.append(a('h3',title));lines.forEach(x=>box.append(a('p',x)));
  if(link){const l=a('a',text);l.href=link;box.append(l)}return box;
 }
 function compare(delta,tolerance,unit){
  if(Math.abs(delta)<.00001)return 'Geçmiş referansla aynı';
  if(tolerance&&Math.abs(delta)<=tolerance)return 'Senaryo aralığında';
  return (delta>0?'Referanstan daha iyi: ':'Referans daha seçici: ')+tr(Math.abs(delta))+unit;
 }
 let lcalls=0,ycalls=0,shown=12,yrows=[],ystate={};
 async function renderL(usingInput){
  const call=++lcalls,mode=$('lm').value,filter=$('lb').value,kind=$('li').value;
  let cmp=null, stat='',key=3,tol=0;
  if(usingInput&&mode==='central'){
   if(kind==='point'){cmp=val('lpoint');stat='LGS puanı: '+tr(cmp)+'. '}
   if(kind==='percent'){cmp=val('lpercent');key=4;stat='Türkiye geneli yüzdelik dilim: %'+tr(cmp)+'. '}
   if(kind==='net'){const n=lgs.map((_,i)=>val('ln'+i));cmp=lScore(n);tol=25;stat='Toplam '+tr(n.reduce((s,x)=>s+x,0))+' net · Deneme senaryosu '+tr(Math.max(100,cmp-25),0)+'–'+tr(Math.min(500,cmp+25),0)+'. Bu aralık hata payı veya yerleşme olasılığı değildir. '}
  }
  if(usingInput&&mode==='local'){
   const g=['g6','g7','g8'].map(val), filled=g.filter(Number.isFinite).length;
   if(filled&&filled!==3){$('lr').textContent='OBP için üç sınıfın yıl sonu puanını da gir.';$('ll').replaceChildren();return}
   if(filled===3){cmp=g.reduce((s,x)=>s+x,0)/3;stat='OBP: '+tr(cmp)+'. Önce e-Okul’daki kayıt alanını kontrol et. '}
  }
  $('lr').textContent='Okullar yükleniyor…';$('ll').replaceChildren();
  try {
   if(!ldata)ldata=get('kr-lgs-2026.json').then(r=>r.json()).catch(e=>{ldata=null;throw e});
   const rows=(await ldata).filter(([name,track,board])=>(mode==='boarding'?!!board:track===mode)&&(filter==='all'||(filter==='any'?!!board:board.includes(filter==='girl'?'g':'b')))&&search($('lq').value,name));
   if(call!==lcalls)return;
   function delta(row){return row[key]===null?null:key===4?row[key]-cmp:cmp-row[key]}
   if(cmp!==null)rows.sort((x,y)=>(Math.abs(delta(x)??Infinity)-Math.abs(delta(y)??Infinity))||x[5]-y[5]);
   $('lr').textContent=stat+(rows.length?rows.length+' okul/program kaydı.':'Filtreye uygun okul bulunamadı.');
   $('ll').replaceChildren(...rows.map(r=>{
    const [name,track,board,score,pct,p]=r;const d=delta(r);
    return card(name,track==='central'?'Merkezî sınav':'Yerel yerleştirme',[board==='gb'?'Pansiyon: Kız ve erkek':board?'Pansiyon: '+(board==='g'?'Kız':'Erkek'):'Pansiyon: Yok',score===null?'Puan referansı gösterilmiyor':(track==='central'?'Kitapçık LGS puanı: ':'Kitapçık OBP: ')+tr(score,4),...(pct===null?[]:['Kitapçık yüzdelik dilimi: %'+tr(pct)]),...(cmp===null||d===null?[]:[compare(d,tol,key===4?' yüzde puan':' puan')])],sources+'#page='+p,'RAM kitapçığı · s. '+p);
   }));
  }catch(e){if(call===lcalls)$('lr').textContent='Okul verisi yüklenemedi. MEB Rota Maarif bağlantısını kullan.'}
 }
 function yPrint(){
  const {type,cmp,tol}=ystate;
  $('yl').replaceChildren(...yrows.slice(0,shown).map(([id,inst,uni,dep,num,score])=>card(dep,type+' · '+inst,[uni,'2026 taban: '+tr(score,5)+' · Genel kontenjan: '+num,...(cmp===null?[]:[compare(cmp-score,tol,' puan')])],'https://yokatlas.yok.gov.tr/'+(type==='TYT'?'onlisans.php?p=':'lisans.php?y=')+id,'YÖK Atlas · '+id)));
  $('more').hidden=yrows.length<=shown;
 }
 async function renderY(usingInput){
  const call=++ycalls,type=$('yt').value,mode=$('yi').value;let cmp=null,tol=0,stat='';
  if(usingInput&&mode==='point'){cmp=val('ypoint');stat='Yerleştirme puanı: '+tr(cmp)+'. '}
  if(usingInput&&mode==='net'){
   const tests=tyt.concat(ayt[type]||[]);cmp=yScore(type,tests.map((_,i)=>val('yn'+i)),val('diploma'));tol=30;
   stat='Deneme senaryosu '+tr(Math.max(100,cmp-30),0)+'–'+tr(Math.min(560,cmp+30),0)+'. Bu aralık hata payı veya yerleşme olasılığı değildir. ';
  }
  $('yr').textContent='2026 programları yükleniyor…';$('yl').replaceChildren();$('more').hidden=true;
  try {
   const all=await programs(type);if(call!==ycalls)return;
   const q=$('yq').value;
   yrows=all.filter((r)=>search(q,r.slice(0,4).join(' ')));
   if(cmp!==null)yrows.sort((x,y)=>Math.abs(x[5]-cmp)-Math.abs(y[5]-cmp));
   ystate={type,cmp,tol};shown=12;yPrint();
   $('yr').textContent=stat+(yrows.length?tr(yrows.length,0)+' program · '+(cmp===null?'2026 genel kontenjan verisi':'2026 taban puanına yakınlığa göre sıralı'):'Filtreye uygun program bulunamadı.');
  }catch(e){if(call===ycalls)$('yr').textContent='Program verisi yüklenemedi. ÖSYM tabloları bağlantısından devam edebilirsin.'}
 }
 $('lf').addEventListener('submit',e=>{e.preventDefault();renderL(true)});
 $('yf').addEventListener('submit',e=>{e.preventDefault();renderY(true)});
 $('lm').addEventListener('change',()=>{lFields();renderL(false)});
 $('li').addEventListener('change',lFields);
 $('lb').addEventListener('change',()=>renderL($('lf').checkValidity()));
 $('yt').addEventListener('change',()=>{yFields();renderY(false)});
 $('yi').addEventListener('change',yFields);
 $('more').addEventListener('click',()=>{shown+=12;yPrint();const items=$('yl').children;items[Math.max(0,shown-12)]?.querySelector('a')?.focus()});
 function land(){if(location.hash==='#lgs-obp')$('lm').value='local';else if(location.hash==='#lgs-pansiyon')$('lm').value='boarding';else if(location.hash==='#lgs')$('lm').value='central';else return;lFields();renderL(false);if(location.hash.startsWith('#lgs-'))$('lgs').scrollIntoView()}
 window.addEventListener('hashchange',land);
 lFields();yFields();renderL(false);renderY(false);land();
})();


/* 81 İl Seçicisi Entegrasyonu */
(function(){
  const yil=document.getElementById('yil'), yq=document.getElementById('yq');
  if(!yil||!yq) return;
  const slugMap={};
  Array.from(yil.options).forEach(o=>{
    if(!o.value) return;
    const sl=o.value.toLocaleLowerCase('tr').replace(/ç/g,'c').replace(/ğ/g,'g').replace(/ı/g,'i').replace(/ö/g,'o').replace(/ş/g,'s').replace(/ü/g,'u');
    slugMap[sl]=o.value;
  });
  const paramIl=(new URLSearchParams(location.search).get('il')||'').toLowerCase();
  if(paramIl && slugMap[paramIl]){ yil.value=slugMap[paramIl]; yq.value=slugMap[paramIl]; }
  yil.addEventListener('change',()=>{
    yq.value=yil.value;
    const yf=document.getElementById('yf');
    if(yf) yf.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
  });
})();
