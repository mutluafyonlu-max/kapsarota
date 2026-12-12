/* Local academic planner. All derived quantities belong to the active code and track. */
window.KRPro=(()=>{
'use strict';
const $=id=>document.getElementById(id), E=val=>String(val??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const days=['Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi','Pazar'];
const subjects={LGS:['Türkçe','Matematik','Fen Bilimleri','İnkılap Tarihi','Din Kültürü','İngilizce'],TYT:['Türkçe','Matematik','Sosyal Bilimler','Fen Bilimleri'],AYT_SAY:['AYT Matematik','Fizik','Kimya','Biyoloji'],AYT_EA:['AYT Matematik','Edebiyat','Tarih 1','Coğrafya 1'],AYT_SOZ:['Edebiyat','Tarih 1','Coğrafya 1','Tarih 2','Coğrafya 2','Felsefe','Din Kültürü'],KPSS:['Türkçe','Matematik','Tarih','Coğrafya','Vatandaşlık','Güncel Bilgiler'],ARA:['Türkçe','Matematik','Fen Bilimleri','Sosyal Bilgiler','İngilizce']};
const caps={LGS:[20,20,20,10,10,10],TYT:[40,40,20,20],AYT_SAY:[40,14,13,13],AYT_EA:[40,24,10,6],AYT_SOZ:[24,10,6,11,11,12,6],KPSS:[30,30,27,18,9,6],ARA:[20,20,20,20,20]};
const modes=t=>t.startsWith('YKS_')?['TYT',t.replace('YKS','AYT')]:[t];
const name=x=>x.replace('_',' '), time=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0'), mins=t=>Number(t.slice(0,2))*60+Number(t.slice(3));
const fmt=n=>+n.toFixed(2), get=a=>((a.s.studio??={})[a.trackOf(a.s)]??={exams:[],goals:{},habits:{}});
const box=(p,html,cls='block')=>{let el=document.createElement('section');el.className=cls;el.innerHTML=html;p.append(el);return el};
const btn=(t,fn,c='')=>{let b=document.createElement('button');b.type='button';b.className=c;b.textContent=t;b.onclick=fn;return b};
const who=a=>a.s?get(a):null;
const key=window.KR_CALISMA_UYARILARI.key;
function config(a){
 const db=get(a);
 return db.cfg??={length:30,gap:10,days:days.map((d,i)=>({start:i<5?'17:00':'10:00',count:i<5?3:i===5?2:0,school:'',event:'',from:'',to:''}))};
}
function weights(a){
 let rows=a.scores.normalize(a.s.assessments);
 if(!rows.length)rows=modes(a.trackOf(a.s)).flatMap(m=>subjects[m]).map(subject=>({subject}));
 return rows.map(r=>{
   const weight=r.grade==null?1:1+2*(100-r.grade)/100;
   const deficit=r.net!=null&&r.total?Math.min(1,Math.max(0,((r.goal??r.total/2)-r.net)/r.total)):0;
   return {...r,w:weight+deficit/2};
 }).sort((x,y)=>y.w-x.w);
}
function compute(a,c){
 const rows=weights(a), times=[], week=a.weekStart, old=a.weekly(a.s).filter(t=>t.generated&&t.done);
 for(let i=0;i<7;i++){
  const d=c.days[i], date=a.shifted(week,i), completed=old.filter(t=>t.date===date);
  if(!!d.from!==!!d.to||d.from&&d.to<=d.from)throw Error(days[i]+' için etkinlik saatlerini kontrol edin.');
  if(completed.some(t=>d.from&&mins(t.time)<mins(d.to)&&mins(t.time)+t.minutes>mins(d.from)))throw Error(days[i]+' etkinliği tamamlanmış çalışmayla çakışıyor.');
  let start=mins(d.start);
  for(let j=completed.length;j<d.count;j++){
    const blocked=completed.map(t=>[mins(t.time)-c.gap,mins(t.time)+t.minutes+c.gap]);
    if(d.from)blocked.push([mins(d.from),mins(d.to)]);
    for(const [x,y] of blocked.sort((a,b)=>a[0]-b[0]))if(start<y&&start+c.length>x)start=y;
    if(start+c.length>1440)throw Error(days[i]+' gece yarısını aşıyor. Blok sayısını azaltın.');
    times.push({date,time:time(start),school:key(d.school)});
    start+=c.length+c.gap;
  }
 }
 if(!times.length&&!old.length)throw Error('En az bir çalışma bloğu seçin.');
 const sum=rows.reduce((n,r)=>n+r.w,0);
 rows.forEach(r=>{r.done=old.filter(t=>key(t.subject)===key(r.subject)).length;r.n=0;r.pct=100*r.w/sum;});
 // Sainte-Laguë allocation, with completed blocks fixed.
 for(let i=0;i<times.length;i++){
  const best=rows.reduce((x,y)=>y.w/(2*(y.done+y.n)+1)>x.w/(2*(x.done+x.n)+1)?y:x);best.n++;
 }
 const pending=rows.map(r=>({...r,left:r.n}));let last='';
 const jobs=times.map((t,i)=>{
  const choices=pending.filter(r=>r.left>0);
  const priority=r=>r.left/(r.n||1)+Number(t.school.includes(key(r.subject)))*.6-Number(last===r.subject)*1.2;
  const r=choices.sort((x,y)=>priority(y)-priority(x))[0];r.left--;last=r.subject;
  const finding=a.s.findings.find(f=>a.same(f,a.s)&&!f.closed&&key(f.subject)===key(r.subject));
  const goal=r.grade!=null&&r.grade<60?'Yazılı odağı':'Pekiştirme';
  const task=finding?finding.topic+' · hata analizi':(t.school.includes(key(r.subject))?'Aynı gün tekrarı':(r.left%2?'Konu tekrarı':'Soru çözümü'));
  return {id:a.uid(),date:t.date,time:t.time,track:a.trackOf(a.s),topic:r.subject+' · '+goal+' · '+task,subject:r.subject,minutes:c.length,check:'Bir örneği yardımsız çöz ve sonucu kontrol et.',generated:true,done:false};
 });
 return {rows,jobs,old};
}
function seed(s,a){
 a={...a,s};s.track='LGS';
 s.assessments=subjects.LGS.map((subject,i)=>({subject,grade:[82,48,64,78,92,74][i],net:[15,5,10,7,9,6][i],total:caps.LGS[i],goal:[17,10,14,8,10,8][i]}));
 const db=get(a);db.goals.LGS=70;db.exams=[48,52,51,56,52].map((net,i)=>({id:a.uid(),mode:'LGS',date:a.shifted(a.today(),(i-4)*7),net,parts:[]}));
 const c=config(a);c.days[0].school='Matematik, Türkçe';c.days[2].event='Basketbol';c.days[2].from='18:00';c.days[2].to='19:00';
 s.tasks=compute(a,c).jobs;
}
function chart(db,mode){
 const points=db.exams.filter(x=>x.mode===mode&&!x.partial).slice(-5), goal=db.goals[mode];
 if(!points.length)return '<p>İlk denemeden sonra gelişim grafiği burada görünür.</p>';
 const vals=points.map(v=>v.net), lo=Math.min(...vals)-2,hi=Math.max(...vals)+2;
 const xy=vals.map((v,i)=>[points.length===1?150:24+i*252/(vals.length-1),88-60*(v-lo)/(hi-lo)]);
 const last=vals.at(-1);
 return `<div class="graph"><strong>${E(name(mode))} · Son ${points.length} deneme</strong><span>${goal?'Hedef '+goal+' · Kalan '+fmt(Math.max(0,goal-last))+' net':'Sonuç '+last+' net'}</span>
 <svg viewBox="0 0 300 117" role="img" aria-label="Netler ${vals.join(', ')}"><path stroke="#e4e7ee" d="M15 32H285 M15 62H285 M15 92H285"/><polyline fill="none" stroke="#08766a" stroke-width="3" points="${xy.join(' ')}"/>${xy.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="4" fill="#08766a"/><text x="${x}" y="${y-9}">${vals[i]}</text><text x="${x}" y="110">${E(points[i].date.slice(5).split('-').reverse().join('.'))}</text>`).join('')}</svg></div>`;
}
function dashboard(a){
 $('today').textContent=new Date().toLocaleDateString('tr-TR',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
 const pool=a.demo?[a.s]:a.records, date=a.today(), next=a.shifted(date,7);
 const stats=pool.map(s=>{
  const db=s.studio?.[a.trackOf(s)];
  const drop=modes(a.trackOf(s)).some(m=>{const arr=db?.exams.filter(t=>t.mode===m&&!t.partial)||[];return arr.length>=2&&arr.at(-1).net<arr.at(-2).net;});
  return {s,drop,missing:s.tasks.filter(t=>!t.done&&t.date<=date&&a.same(t,s)).length,meet:s.meetings[0]?.nextDate,exam:db?.examDate};
 });
 let tasks=pool.flatMap(s=>s.tasks.filter(t=>a.same(t,s)&&t.date>=a.monday(date)&&t.date<a.shifted(a.monday(date),7)));
 let total=tasks.reduce((n,t)=>n+t.minutes,0), complete=tasks.reduce((n,t)=>n+(t.done?t.minutes:0),0);
 let nums=[['Öğrenci',pool.length],['Bugün görüşme',stats.filter(t=>t.meet===date).length],['Bekleyen görev',stats.reduce((n,t)=>n+t.missing,0)],['Haftalık ilerleme',total?'%'+Math.round(100*complete/total):'—'],['Neti düşen',stats.filter(t=>t.drop).length],['7 gün içinde sınav',stats.filter(t=>t.exam>=date&&t.exam<next).length]];
 $('dash').innerHTML=`<div class="metrics">${nums.map(([t,n],i)=>`<button data-metric="${i}"><span>${t}</span><b>${n}</b></button>`).join('')}</div><div id="desk" hidden></div><div id="krAgendaBox"></div>`;
 $('dash').querySelectorAll('[data-metric]').forEach((b,i)=>b.onclick=()=>{
  const list=$('desk');if(!list.hidden&&list.dataset.col==i){list.hidden=true;return;}list.dataset.col=i;list.hidden=false;
  const filtered=stats.filter(t=>[true,t.meet===date,t.missing,true,t.drop,t.exam>=date&&t.exam<next][i]);
  list.innerHTML='<strong>'+nums[i][0]+'</strong> ';
  if(!filtered.length)list.append('Kayıt bulunamadı.');
  filtered.forEach(t=>list.append(btn(t.s.code+' · '+[name(a.trackOf(t.s)),a.dateFmt(t.meet),t.missing+' görev',a.done(t.s)+' / '+a.planned(t.s)+' dk','Deneme karşılaştır',a.dateFmt(t.exam)][i],()=>{a.select(t.s.id);a.go([0,2,0,0,5,5][i]);})));
 });
 const errors={};
 for(const s of pool)for(const f of s.findings.filter(f=>a.same(f,s)&&!f.closed&&(f.examDate||date)>=a.monday(date)&&(f.examDate||date)<a.shifted(a.monday(date),7))){let k=f.subject+' · '+f.topic;errors[k]=(errors[k]||0)+1;}
 if(Object.keys(errors).length)$('krAgendaBox').textContent='Bu haftanın hata defteri  ·  '+Object.entries(errors).sort((x,y)=>y[1]-x[1]).slice(0,3).map(([x,n])=>x+' ('+n+')').join('   /   ');
}
function planner(a,p){
 const db=get(a),cfg=config(a),s=a.s;
 const el=box(p,`<h3>Notlardan haftalık programa</h3><p>${a.dateFmt(a.weekStart)} haftası · Düşük yazılı notuna daha fazla zaman ayrılır. Ölçüm yoksa sınav dersleri eşit başlar. İlk kayıttan sonra yalnızca not veya net girdiğiniz dersler planlanır.</p>
 <div id="legacyScoreEditor"></div><div id="legacyScoreWarnings"></div>
 <form id="settings"><div class="row2"><label>Çalışma süresi (dk)<input type="number" min="10" max="90" step="5" value="${cfg.length}" name="duration" required></label><label>Mola (dk)<input name="gap" type="number" value="${cfg.gap}" min="0" max="60" required></label></div>
 <details><summary>Okul dersleri, kurs, spor ve dinlenme</summary><p>Boş gün için blok sayısını 0 yapın. Etkinlik saatlerine denk gelen bloklar ileri alınır. Okul derslerini virgülle ayırın.</p>
 ${cfg.days.map((d,i)=>`<fieldset><legend>${days[i]}</legend><div class="row3">${[['start','Başlangıç','time'],['count','Blok','number'],['school','Okul dersleri','text'],['event','Etkinlik','text'],['from','Başlama','time'],['to','Bitiş','time']].map(([k,l,t])=>`<label>${l}<input type="${t}" name="${k}${i}" value="${E(d[k])}" ${k==='count'?'min="0" max="8" required':k==='start'?'required':'maxlength="80"'}></label>`).join('')}</div></fieldset>`).join('')}</details>
 <div id="planGrid"></div><button id="btnGeneratePlan" class="kcw-primary">Haftaya uygula</button></form>
 <details><summary>Süreler nasıl hesaplanır?</summary><p>Her derse 1 pay verilir. Son yazılı notunun 100’den farkı 50’ye bölünerek eklenir. Ölçülen net hedefin altındaysa en fazla 0,5 ek pay verilir. Bu öneri öğrenciyle değiştirilebilir. Programda yalnız girilen dersler kullanılır. Tamamlanan bloklar korunur, ek görevler ayrıca gösterilir.</p></details>`);
 const form=$('settings');
 function refresh(){
  const f=new FormData(form), c={length:+f.get('duration'),gap:+f.get('gap'),days:cfg.days.map((d,i)=>Object.fromEntries(Object.keys(d).map(k=>[k,k==='count'?+f.get(k+i):f.get(k+i)])))};
  const grid=$('planGrid');grid.textContent='';
  if(!form.checkValidity())return;
  try {
   const {jobs,old,rows}=compute(a,c);
   grid.innerHTML=`<h4>Yazılı odağı · ${jobs.length} yeni blok · ${old.length} tamamlanan</h4>${rows.map(r=>`<div class="quota"><strong>${E(r.subject)}</strong><span>${r.grade??'—'}/100</span><meter min="0" max="100" value="${r.pct}"></meter><b>${r.n*c.length+old.filter(t=>key(t.subject)===key(r.subject)).reduce((n,t)=>n+t.minutes,0)} dk</b></div>`).join('')}<p>${rows.some(r=>!r.n&&!r.done)?'Bazı derslere blok kalmadı. Blok sayısını artırabilirsiniz.':''}</p>`;
   return {jobs,c};
  }catch(e){grid.textContent=e.message;}
 }
 function preview(){a.scores.warnings($('legacyScoreWarnings'),a.scores.analyze(s.assessments));refresh();}
 a.scores.mount($('legacyScoreEditor'),s.assessments,rows=>{s.assessments=rows;if(!a.save())return false;preview();dashboard(a);return true;},{open:true,keepMissing:true});
 form.oninput=refresh;preview();
 form.onsubmit=e=>{e.preventDefault();const r=refresh();if(!r)return;
 const before=a.weekly(s).filter(t=>t.generated&&!t.done);
 if(before.length&&!confirm(before.length+' tamamlanmamış otomatik blok yenilenecek. Devam edilsin mi?'))return;
 db.cfg=r.c;(db.plans??={})[a.weekStart]=r.c;
 s.tasks=s.tasks.filter(t=>!before.includes(t)).concat(r.jobs);
 a.save();a.go(0);};
}


function board(a,p){
 const {s,weekStart:w}=a,db=get(a),cfg=db.plans?.[w]||config(a);
 const tasks=a.ordered(a.weekly(s)),auto=tasks.filter(t=>t.generated);
 const wrap=box(p,'','weekboard');p.insertBefore(wrap,p.children[3]||null);
 const pct=a.planned(s)?Math.round(100*a.done(s)/a.planned(s)):0;
 wrap.innerHTML=`<div class="overview"><div><strong>${E(s.code)} · ${E(name(a.trackOf(s)))}</strong><h2>%${pct} tamamlandı</h2><meter min="0" max="100" value="${pct}"></meter><p>${tasks.filter(t=>t.done).length} / ${tasks.length} görev · ${a.done(s)} dk</p><button id="replan">Notlara göre planla →</button></div>${chart(db,db.mode||modes(a.trackOf(s))[0])}</div>`;
 $('replan').onclick=()=>a.go(4);
 const yesterday=a.shifted(w,-7);
 const missed=s.tasks.filter(t=>a.same(t,s)&&!t.done&&t.date>=yesterday&&t.date<w);
 if(missed.length)wrap.append(btn('Geçen haftadan '+missed.length+' görevi taşı',()=>{
 if(!confirm('Tamamlanmayan görevler aynı günlere saatsiz ek görev olarak taşınacak. Onaylıyor musunuz?'))return;
 missed.forEach(t=>{t.date=a.shifted(t.date,7);t.generated=false;delete t.time;});a.update('Görevler taşındı.');}));
 if(!auto.length)return;
 const grid=box(wrap,'','days');grid.id='planGrid';
 let dragging;
 const move=(t,i,at)=>{
  if(!t||t.done)return;
  const d=cfg.days[i],day=a.shifted(w,i), others=auto.filter(x=>x!==t&&x.date===day);
  let n=mins(at||d.start);
  const fits=()=>!(d.from&&n<mins(d.to)&&n+t.minutes>mins(d.from))&&!others.some(x=>n<mins(x.time)+x.minutes+cfg.gap&&n+t.minutes+cfg.gap>mins(x.time));
  if(!at)while(!fits()&&n<1440)n+=5;
  if(!fits()||n+t.minutes>1440){alert('Çalışma veya etkinlik saati çakışıyor. Başka bir saat seçin.');return;}
  t.date=day;t.time=time(n);a.update('Program güncellendi.');return true;
 };
 days.forEach((day,i)=>{
  const date=a.shifted(w,i),d=cfg.days[i];
  let col=box(grid,`<strong>${day} <small>${a.dateFmt(date).slice(0,5)}</small></strong>${d.from?`<p>${E(d.from)}–${E(d.to)} ${E(d.event||'Etkinlik')}</p>`:''}`,'day'+(date===a.today()?' now':''));
  col.ondragover=e=>e.preventDefault();col.ondrop=e=>{e.preventDefault();move(dragging,i);};
  const group=auto.filter(x=>x.date===date);
  if(!group.length)col.append('Dinlenme');
  for(let t of group){
   const entry=box(col,`<small>${E(t.time)}–${time(mins(t.time)+t.minutes)}</small><strong>${E(t.subject)}</strong><span>${E(t.topic.split(' · ').slice(1).join(' · '))}</span>`,'lesson '+(t.done?'checked':''));
   entry.draggable=!t.done;entry.ondragstart=e=>{dragging=t;e.dataTransfer.setData('text/plain',t.id);};entry.ondragend=()=>dragging=null;
   entry.append(btn(t.done?'✓ Bitti':'Tamamla',()=>{t.done=!t.done;a.update('Görev güncellendi.');}));
   if(!t.done)entry.append(btn('Düzenle',()=>{
    const dialog=document.createElement('dialog');dialog.className='kcw';
    dialog.innerHTML=`<form><h3>Çalışmayı düzenle</h3><label>Görev<input value="${E(t.topic)}" name="job" required maxlength="130"></label><label>Gün<select name="day">${days.map((d,n)=>`<option value="${n}" ${i===n?'selected':''}>${d}</option>`).join('')}</select></label><label>Saat<input name="at" type="time" value="${t.time}" required></label><button class="kcw-primary">Kaydet</button></form>`;
    dialog.append(btn('Vazgeç',()=>dialog.close()));document.body.append(dialog);dialog.onclose=()=>dialog.remove();
    dialog.querySelector('form').onsubmit=e=>{e.preventDefault();let f=new FormData(e.target),prev=t.topic;t.topic=f.get('job');if(!move(t,+f.get('day'),f.get('at'))){t.topic=prev;return;}dialog.close();};
    dialog.showModal();
   }));
  }
 });
 wrap.append(btn('Haftalık çizelge · A4 / PDF',()=>printPlan(a)),btn('Word indir',()=>printPlan(a,true)));
}
function printPlan(a,word=false){
 const cfg=get(a).plans?.[a.weekStart],tasks=a.ordered(a.weekly(a.s));
 const html=`<h2>${a.demo?'ÖRNEK · ':''}${E(a.s.code)} · ${E(name(a.trackOf(a.s)))} · ${a.dateFmt(a.weekStart)}</h2><p>Haftalık program · ${a.planned(a.s)} dakika · ${a.done(a.s)} dakika tamamlandı</p><table><tbody>${days.map((day,i)=>{
 const d=cfg?.days[i];return `<tr><th>${day}</th><td>${d?.from?E(d.from+'–'+d.to+' '+d.event)+'<br>':''}${tasks.filter(t=>t.date===a.shifted(a.weekStart,i)).map(t=>E((t.done?'✓ ':'☐ ')+(t.time||'')+' '+t.topic+' ('+t.minutes+' dk)')).join('<br>')||'Dinlenme'}</td></tr>`;}).join('')}</tbody></table>`;
 if(word)return KR_DOCX.downloadHtmlAsDocx('Calisma-Plani.docx','Haftalık çalışma planı',html);
 const sheet=box(document.body,html,'kcw-print sheet');document.body.classList.add('kcw-printing');
 try{window.print();}finally{document.body.classList.remove('kcw-printing');sheet.remove();}
}
async function readResults(file){
 if(!file||file.size>2000000)throw Error('2 MB altında dosya seçin.');
 if(!/\.xlsx$/i.test(file.name))return (await file.text()).trim().split(/\r?\n/).map(l=>l.split(/[;,\t]/).map(x=>x.trim().replace(/^"|"$/g,'')));
 const data=new Uint8Array(await file.arrayBuffer()),v=new DataView(data.buffer),u=i=>v.getUint16(i,true),n=i=>v.getUint32(i,true),dec=new TextDecoder();
 let pos=data.length-22;
 while(pos>0&&n(pos)!==0x06054b50)pos--;
 let count=u(pos+10),cursor=n(pos+16),strings=[],rows=[];
 if(count>200)throw Error('Daha küçük bir tablo seçin.');
 const files={};
 for(let j=0;j<count;j++){
  const path=dec.decode(data.slice(cursor+46,cursor+46+u(cursor+28))),local=n(cursor+42),start=local+30+u(local+26)+u(local+28);
  if(['xl/sharedStrings.xml','xl/worksheets/sheet1.xml'].includes(path)){
   if(n(cursor+24)>3000000)throw Error('İlk sayfa çok büyük.');
   let raw=data.slice(start,start+n(cursor+20));
   if(u(cursor+10)===8){
    const reader=new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
    const chunks=[];let size=0;
    for(;;){let {done,value}=await reader.read();if(done)break;if((size+=value.length)>3000000){reader.cancel();throw Error('Tablo çok büyük.');}chunks.push(value);}
    raw=await new Blob(chunks).arrayBuffer();
   }
   files[path]=new DOMParser().parseFromString(dec.decode(raw),'application/xml');
  }
  cursor+=46+u(cursor+28)+u(cursor+30)+u(cursor+32);
 }
 strings=Array.from(files['xl/sharedStrings.xml']?.querySelectorAll('si')||[],s=>s.textContent);
 for(let row of files['xl/worksheets/sheet1.xml'].querySelectorAll('row')){
  const r=[];for(let c of row.querySelectorAll('c')){
   const col=c.getAttribute('r').replace(/\d/g,'');if(!/^[A-D]$/.test(col))continue;
   const value=c.querySelector('v')?.textContent||c.textContent;
   r[col.charCodeAt(0)-65]=c.getAttribute('t')==='s'?strings[+value]:value;
  }rows.push(r);
 }
 return rows;
}
function exams(a,p){
 const db=get(a),s=a.s,group=a.trackOf(s),list=modes(group),m=db.mode||list[0],names=subjects[m],max=caps[m],limit=max.reduce((n,x)=>n+x,0);
 const div=m==='LGS'?3:m==='ARA'?(db.divisor??0):4;
 const el=box(p,`<h3>Deneme sonuçları</h3><div class="row3"><label>Oturum<select id="mode">${list.map(t=>`<option value="${t}" ${m===t?'selected':''}>${name(t)}</option>`).join('')}</select></label><label>Hedef net<input id="target" type="number" min="0" max="${limit}" step=".01" value="${db.goals[m]??''}"></label><label>Sonraki sınav<input id="examDate" type="date" value="${E(db.examDate)}"></label></div>
 ${m==='ARA'?'<label>Bir doğruyu götüren yanlış sayısı<input id="divisor" type="number" min="0" max="10" value="'+div+'"></label>':''}
 <button id="setGoal">Hedef ve tarihi kaydet</button>${chart(db,m)}
 <details><summary>Optik sonuç aktar · Excel / CSV</summary><p>Seçili öğrencinin tek sınavına ait ilk sayfayı kullanın. Sütunlar ders, doğru, yanlış ve boş. Öğrenci adı veya numarası eklemeyin. Kaydetmeden önce tabloyu kontrol edin.</p><button id="template">Excel şablonu indir</button><input id="import" type="file" accept=".csv,.xlsx,.tsv,.txt"><p id="result"></p></details>
 <form id="trial"><label>Deneme tarihi<input name="date" type="date" value="${a.today()}" max="${a.today()}" required></label>
 <p>${div?div+' yanlış bir doğruyu götürür.':'Yanlışlar doğruyu azaltmaz.'} Netler eksiye düşebilir. Boş bırakılan satırlar ölçülmez.</p>
 <div class="examrow"><b>Ders</b><b>Doğru</b><b>Yanlış</b><b>Boş</b><b>Net</b></div>
 ${names.map((n,i)=>`<div class="examrow"><span>${E(n)} <small>/ ${max[i]}</small></span>${['doğru','yanlış','boş'].map((k,j)=>`<input type="number" min="0" max="${max[i]}" aria-label="${n} ${k}" name="r${i}${j}">`).join('')}<b id="net${i}"></b></div>`).join('')}
 <p id="total" role="status"></p><button class="kcw-primary">Denemeyi kaydet</button></form>`);
 $('mode').onchange=e=>{db.mode=e.target.value;a.update('Oturum değişti.');};
 $('setGoal').onclick=()=>{if(!$('target').reportValidity()||($('divisor')&&!$('divisor').reportValidity()))return;db.goals[m]=$('target').value===''?null:+$('target').value;db.examDate=$('examDate').value;if($('divisor'))db.divisor=+$('divisor').value;a.update('Hedef ve tarih kaydedildi.');};
 const form=$('trial'),input=(i,j)=>form.elements['r'+i+j];
 $('template').onclick=()=>KR_XLSX.downloadWorkbook('Deneme.xlsx',[{name:'Deneme',rows:[['Ders','Doğru','Yanlış','Boş'],...names.map(n=>[n,'','',''])]}]);
 $('import').onchange=async e=>{
  try{
   const rows=await readResults(e.target.files[0]),out=new Map();
   for(const [item,...raw] of rows){
    if(!item||key(item)==='ders')continue;
    const i=names.findIndex(t=>key(t)===key(item));
    if(i<0||out.has(i)||!raw.some(x=>x!=='')||raw.some(x=>x!==''&&!/^\d+$/.test(x)))throw Error('Ders, sayı veya yinelenen satır hatası. Şablonu kullanın.');
    out.set(i,raw);
   }
   if(!out.size)throw Error('Sonuç bulunamadı.');
   for(let i=0;i<names.length;i++)for(let j=0;j<3;j++)input(i,j).value=out.get(i)?.[j]??'';
   calc();$('result').textContent=out.size+' satır aktarıldı. Tabloyu kontrol edin.';
  }catch(err){$('result').textContent='Aktarılamadı. Dosya biçimini ve şablonu kontrol edin.';}
 };
 function calc(){
  let parts=[],sum=0,bad=false;
  names.forEach((subject,i)=>{
   const cells=[0,1,2].map(j=>input(i,j)),out=$('net'+i);
   if(cells.every(c=>c.value==='')){out.textContent='—';return;}
   let [d,y,b]=cells.map(c=>+c.value);
   if(!cells[2].value)b=max[i]-d-y;
   if(cells.some(c=>!c.checkValidity())||b<0||d+y+b!==max[i]){bad=true;out.textContent='Hata';return;}
   let net=d-(div?y/div:0);out.textContent=fmt(net);sum+=net;
   parts.push({subject,d,y,b,net:fmt(net),total:max[i]});
  });
  $('total').textContent=bad?'Ders soru toplamını kontrol edin.':parts.length?fmt(sum)+' net · '+parts.length+'/'+names.length+' ders':'Sonuç girin.';
  return !bad&&parts.length?{id:a.uid(),mode:m,net:fmt(sum),date:form.elements.date.value,parts,partial:parts.length!==names.length}:null;
 }
 form.oninput=calc;calc();
 form.onsubmit=e=>{
  e.preventDefault();const x=calc();if(!x)return;
  if(x.partial&&!confirm('Eksik ders var. Yalnız girilen branşlar kaydedilsin mi? Toplam net grafiğine eklenmez.'))return;
  db.exams.push(x);db.exams.sort((a,b)=>a.date.localeCompare(b.date));s.assessmentExamDates??={};
  for(let r of x.parts){
   const k='ders:'+key(r.subject);if(s.assessmentExamDates[k]>x.date)continue;
   const prior=s.assessments?.find(y=>key(y.subject)===key(r.subject));
   s.assessments=a.scores.normalize([...(s.assessments||[]).filter(y=>key(y.subject)!==key(r.subject)),{...r,grade:prior?.grade,goal:prior?.goal}]);s.assessmentExamDates[k]=x.date;
  }
  a.update('Deneme kaydedildi. Program sekmesinde yeni dağılımı inceleyin.');
 };
 for(let x of db.exams.filter(x=>x.mode===m).slice().reverse())box(el,`<details><summary>${a.dateFmt(x.date)} · ${x.net} net ${x.partial?'(kısmi)':''}</summary>${x.parts.map(r=>`<p>${E(r.subject)} · ${r.d} D / ${r.y} Y / ${r.b} B · ${r.net} net</p>`).join('')}</details>`,'history');
}


function guides(a,p){
 const d=get(a);
 box(p,`<h3>Öğrenciyle haftalık görüşme</h3><p>Bir konu seçin ve küçük bir adım belirleyin. Yalnız akademik hedefi kaydedin. Özel danışmanlık kayıtları bu alana girilmemelidir.</p>`);
 for(let [topic,ask,step] of [
 ['Motivasyon','Başladığında keyif aldığın görev hangisiydi?','İki çalışma seçeneği sunun. Öğrenci ilkini kendi seçsin.'],
 ['Sınav kaygısı','Hangi anda dikkatin dağıldı?','Kolay bir soruyla başlama ve zor soruya geri dönme provası yapın. Yoğun zorlanmada okul rehberlik servisinden destek alın.'],
 ['Erteleme','Başlamayı hangi adım zorlaştırdı?','İlk beş dakika için malzeme hazırlama ve tek soru belirleyin.'],
 ['Dikkat ve öğrenme','Hangi ortam ve süre sana uygun?','Kısa blok, görsel kontrol listesi veya sesli tekrar deneyin.'],
 ['Öz düzenleme','Kendi kendine yaptığın hangi adım işe yaradı?','Önce tahmini sonra gerçekleşen süreyi not edin ve karşılaştırın.'],
 ['Veli görüşmesi','Evde hangi destek işe yaradı?','Birlikte bir çalışma saati ve geri bildirim günü seçin. Özel görüşme içeriğini paylaşmayın.']
 ]){
 const el=box(p,`<details><summary>${topic}</summary><p>${ask}</p><p>${step}</p></details>`,'history');
 el.firstChild.append(btn('Görüşmeye geç',()=>{a.go(2);document.querySelector('[name=planned]').value=step;}));
 }
 const h=d.habits[a.weekStart]||{};
 const el=box(p,`<h3>Öz değerlendirme · ${a.dateFmt(a.weekStart)}</h3><label>Haftalık hedef<input maxlength="100" value="${E(h.goal)}" id="own"></label><div class="checks">${days.map((day,i)=>`<label><input type="checkbox" ${h.days?.[i]?'checked':''}>${day}</label>`).join('')}</div><label>Çalışmaya başlamam ne kadar kolaydı?<select id="ease"><option value="">Seçin</option>${[1,2,3,4,5].map(n=>`<option ${n==h.ease?'selected':''}>${n}</option>`).join('')}</select></label><small>1 çok zor · 5 çok kolay</small>`);
 el.append(btn('Haftayı kaydet',()=>{d.habits[a.weekStart]={goal:$('own').value,ease:$('ease').value,days:[...el.querySelectorAll('[type=checkbox]')].map(x=>x.checked)};a.update('Haftalık kontrol kaydedildi.');}));
 for(let [date,h] of Object.entries(d.habits).sort().reverse().slice(0,5))box(p,`<p>${a.dateFmt(date)} · ${E(h.goal)} · ${h.days.filter(Boolean).length}/7 gün · ${h.ease||'—'}/5</p>`,'history');
}
function draw(a,p,tab){
 const db=get(a),s=a.s;
 if(tab===0)board(a,p);
 if(tab===4)planner(a,p);
 if(tab===5)exams(a,p);
 if(tab===6)guides(a,p);
 if(tab===1){
  const rows=a.scores.normalize(s.assessments);
  const x=box(p,`<h3>Ders gelişimi</h3>${rows.map(r=>`<div class="quota"><strong>${E(r.subject)}</strong><span>${r.grade??'—'}/100</span><meter max="100" value="${r.grade??0}"></meter><b>${r.net==null?'—':r.net+' net'}</b></div>`).join('')}<p>${s.findings.filter(t=>a.same(t,s)&&t.closed).length} / ${s.findings.filter(t=>a.same(t,s)).length} hata konusu tekrar edildi.</p>`);
  for(let f of s.findings.filter(f=>a.same(f,s)))x.append(btn((f.closed?'✓ ':'○ ')+f.subject+' · '+f.topic,()=>{f.closed=!f.closed;a.update('Konu güncellendi.');}));
 }
 if(tab===3){
  const x=box(p,'<h3>Renkli haftalık çizelge</h3>');
  x.append(btn('A4 / PDF',()=>printPlan(a)),btn('Word',()=>printPlan(a,true)));
  window.KRShare.controls(a,p);
 }
}
return {seed,dashboard,draw,compute};
})();
