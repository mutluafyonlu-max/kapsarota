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
 const known=new Set(rows.map(r=>key(r.subject)));
 for(const subject of modes(a.trackOf(a.s)).flatMap(m=>subjects[m]))if(!known.has(key(subject))){rows.push({subject});known.add(key(subject));}
 return rows.map(r=>{
   const weight=r.grade==null?1:1+2*(100-r.grade)/100;
   const deficit=r.net!=null&&r.total?Math.min(1,Math.max(0,((r.goal??r.total/2)-r.net)/r.total)):0;
   return {...r,w:weight+deficit/2};
 }).sort((x,y)=>y.w-x.w);
}
const schoolNames=text=>String(text||'').split(/[,;]+/).map(s=>key(s.trim())).filter(Boolean);
function compute(a,c){
 const rows=weights(a), times=[], week=a.weekStart, old=a.weekly(a.s).filter(t=>t.generated&&t.done);
 if(c.days.every(d=>d.count>0))throw Error('En az bir esnek gün için blok sayısını 0 yapın.');
 if(c.days.some(d=>d.count>1)&&c.gap<5)throw Error('Aralarda en az 5 dakika mola bırakın.');
 for(const r of rows)if(schoolNames(c.weak).includes(key(r.subject))||r.grade!=null&&r.grade<60)r.w+=1;
 for(let i=0;i<7;i++){
  const d=c.days[i], date=a.shifted(week,i), completed=old.filter(t=>t.date===date);
  if(!!d.from!==!!d.to||d.from&&d.to<=d.from)throw Error(days[i]+' için etkinlik saatlerini kontrol edin.');
  if(completed.some(t=>d.from&&mins(t.time)<mins(d.to)&&mins(t.time)+t.minutes>mins(d.from)))throw Error(days[i]+' etkinliği tamamlanmış çalışmayla çakışıyor.');
  let start=mins(d.start);
  if(i<5&&c.home)start=Math.max(start,mins(c.home)+30);
  for(let j=completed.length;j<d.count;j++){
    const blocked=completed.map(t=>[mins(t.time)-c.gap,mins(t.time)+t.minutes+c.gap]);
    if(d.from)blocked.push([mins(d.from),mins(d.to)]);
    for(const [x,y] of blocked.sort((a,b)=>a[0]-b[0]))if(start<y&&start+c.length>x)start=y;
    if(start+c.length>1440)throw Error(days[i]+' gece yarısını aşıyor. Blok sayısını azaltın.');
    times.push({date,time:time(start),school:schoolNames(d.school),first:j===0});
    start+=c.length+c.gap;
  }
 }
 if(!times.length&&!old.length)throw Error('En az bir çalışma bloğu seçin.');
 const sum=rows.reduce((n,r)=>n+r.w,0);
 rows.forEach(r=>{r.done=old.filter(t=>key(t.subject)===key(r.subject)).length;r.n=0;r.pct=100*r.w/sum;});
 // Sainte-Laguë allocation, with completed blocks fixed.
 const reserve=new Map();
 for(const t of times){
   if(!t.first)continue;
   const candidates=rows.filter(r=>t.school.includes(key(r.subject)));
   if(!candidates.length)continue;
   const pick=candidates.reduce((x,y)=>y.w/(1+y.n+y.done)>x.w/(1+x.n+x.done)?y:x);
   pick.n++;reserve.set(t,pick);
 }
 for(let i=reserve.size;i<times.length;i++){
  const best=rows.reduce((x,y)=>y.w/(2*(y.done+y.n)+1)>x.w/(2*(x.done+x.n)+1)?y:x);best.n++;
 }
 const pending=rows.map(r=>({...r,left:r.n-times.filter(t=>reserve.get(t)===r).length}));let last='';
 const jobs=times.map(t=>{
  const priority=r=>r.left/(r.n||1)+Number(t.school.includes(key(r.subject)))*.6-Number(last===r.subject)*1.2;
  const r=reserve.get(t)||pending.filter(x=>x.left>0).sort((x,y)=>priority(y)-priority(x))[0];
  if(!reserve.has(t))r.left--;
  last=r.subject;
  const finding=a.s.findings.find(f=>a.same(f,a.s)&&!f.closed&&key(f.subject)===key(r.subject));
  const goal=schoolNames(c.weak).includes(key(r.subject))?'Destek odağı':r.grade!=null&&r.grade<60?'Yazılı odağı':'Pekiştirme';
  const task=finding?(t.school.includes(key(r.subject))?'Aynı gün tekrarı · ':'')+finding.topic+' · hata analizi':(t.school.includes(key(r.subject))?'Aynı gün tekrarı':(r.left%2?'Konu tekrarı':'Soru çözümü'));
  return {id:a.uid(),date:t.date,time:t.time,track:a.trackOf(a.s),topic:r.subject+' · '+goal+' · '+task,subject:r.subject,minutes:c.length,check:'Bir örneği yardımsız çözerek sonucunu kontrol edebilirsin.',generated:true,done:false};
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
let classView={group:'',filter:'',query:'',open:false};
function classSnapshot(a,s,date){
 const track=a.trackOf(s),db=s.studio?.[track],group=(s.className||'').trim()||'Genel';
 const evidence=[],flags=new Set();
 const add=(k,v)=>{flags.add(k);evidence.push(v)};
 let comparisons=0;
 for(const m of modes(track)){
  const recent=(db?.exams||[]).filter(t=>t.mode===m&&!t.partial&&Number.isFinite(t.net)&&t.date&&t.date<=date).sort((x,y)=>x.date.localeCompare(y.date));
  const [x,y,z]=Array.from(new Map(recent.map(t=>[t.date,t])).values()).reverse();
  if(!x)continue;
  const goal=m==='LGS'?(s.lgsRoad?.goal??db.goals?.[m]):db.goals?.[m];
  const desc=name(m)+' · '+a.dateFmt(x.date)+' · '+fmt(x.net)+' net';
  if(!y){evidence.push(desc+' · İlk tam ölçüm');continue}
  comparisons++;
  const diff=fmt(x.net-y.net);
  const sequence=desc+' · Önceki '+fmt(y.net)+' net';
  if(diff<0){
   add('drop',sequence+' · '+diff+' net');
   if(z&&y.net<z.net)add('twice',name(m)+' · Art arda iki düşüş ('+[z.net,y.net,x.net].map(fmt).join(' → ')+')');
   if(Number.isFinite(goal)&&x.net<goal)add('gap',name(m)+' · Güncel hedef '+goal+' · Fark '+fmt(Math.max(0,goal-y.net))+' → '+fmt(goal-x.net)+' net');
  }else evidence.push(sequence+(diff>0?' · +'+diff+' net':' · Değişmedi'));
 }
 if(!comparisons)add('data','Karşılaştırma için aynı oturumda farklı günlere ait iki tam deneme gerekli.');
 const tasks=(s.tasks||[]).filter(t=>a.same(t,s)&&t.date>=a.shifted(date,-7)&&t.date<date);
 const missed=tasks.filter(t=>!t.done).length;
 if(missed)add('late',missed+' görevde tamamlanma işareti yok.');
 const meet=s.meetings?.[0]?.nextDate;
 if(meet&&meet<=date)add('due','Görüşme tarihi · '+a.dateFmt(meet));
 const grades=new Map();
 for(const row of s.scoreHistory||[]){
  if(row.track!==track||!row.subject||!row.date||row.date>date)continue;
  const key=a.scores.key(row.subject);
  if(!grades.has(key))grades.set(key,new Map());
  const days=grades.get(key);
  if(!days.has(row.date))days.set(row.date,row);
 }
 for(const days of grades.values()){
  const series=[...days.values()].sort((u,v)=>v.date.localeCompare(u.date));
  const last=series[0];
  if(!Number.isFinite(last.grade))continue;
  const index=series.findIndex(r=>r.grade!==last.grade);
  if(index<1||!Number.isFinite(series[index].grade))continue;
  const changed=series[index-1],prev=series[index];
  if(changed.date<a.shifted(date,-29))continue;
  const detail=last.subject+' · Yazılı kaydı '+a.dateFmt(prev.date)+' '+prev.grade+' → '+a.dateFmt(changed.date)+' '+changed.grade;
  if(changed.grade<prev.grade)add('written',detail);
  else evidence.push(detail);
 }
 if(meet&&meet>date&&meet<=a.shifted(date,6))add('upcoming','Planlı görüşme · '+a.dateFmt(meet));
 const combined=flags.has('written')&&flags.has('drop');
 const recommend=flags.has('due')||flags.has('twice')||combined||((flags.has('drop')||flags.has('written'))&&missed>=2);
 if(recommend)flags.add('talk');
 if(recommend||flags.has('upcoming'))flags.add('agenda');
 const priority=flags.has('due')?0:flags.has('upcoming')?1:recommend?2:flags.has('written')||flags.has('drop')?3:4;
 return {priority,s,track,group,evidence,flags,missed,meet,count:tasks.length};
}
function classOrder(x,y){
 return x.priority-y.priority||(x.priority<2?x.meet.localeCompare(y.meet):0)||x.s.code.localeCompare(y.s.code,'tr',{numeric:true});
}
function monthlyRows(a,stats,month,mode,now){
 const start=month+'-01',byClass=new Map();
 for(const {s,group,track} of stats){
  if(!modes(track).includes(mode))continue;
  if(!byClass.has(group))byClass.set(group,{group,n:0,seen:0,pairs:0,delta:0,first:0,last:0,up:0,down:0,done:0,total:0,meet:0,planned:0});
  const r=byClass.get(group);r.n++;
  const inside=d=>typeof d==='string'&&d>=start&&d.startsWith(month+'-')&&d<=now;
  const exams=(s.studio?.[track]?.exams||[]).filter(x=>x.mode===mode&&inside(x.date)&&!x.partial&&Number.isFinite(x.net)).sort((x,y)=>x.date.localeCompare(y.date));
  const days=Array.from(new Map(exams.map(x=>[x.date,x.net])).values());
  if(days.length)r.seen++;
  if(days.length>=2){
   const first=days[0],last=days.at(-1),diff=fmt(last-first);
   r.pairs++;r.first+=first;r.last+=last;r.delta+=diff;if(diff>0)r.up++;if(diff<0)r.down++;
  }
  const tasks=(s.tasks||[]).filter(t=>a.same(t,s)&&inside(t.date)&&t.date<now);
  if(tasks.length)r.planned++;
  r.total+=tasks.length;r.done+=tasks.filter(t=>t.done).length;
  r.meet+=(s.meetings||[]).filter(m=>inside(m.date)).length;
 }
 return Array.from(byClass.values()).sort((x,y)=>x.group.localeCompare(y.group,'tr',{numeric:true}));
}
function monthlyPanel(a,stats,root,group){
 const details=document.createElement('details');details.className='krMonthly';
 const el=(tag,str)=>{const n=document.createElement(tag);if(str!=null)n.textContent=str;return n};
 const controls=el('div');controls.className='krFilters';
 const month=el('input'),mode=el('select'),label=el('label','Rapor ayı'),kind=el('label','Deneme oturumu');
 month.type='month';month.max=a.today().slice(0,7);month.value=classView.month||month.max;
 const options=[...new Set(stats.flatMap(t=>modes(t.track)))];
 for(const v of options)mode.add(new Option(name(v),v));
 if(options.includes(classView.mode))mode.value=classView.mode;
 label.append(month);kind.append(mode);controls.append(label,kind);
 const body=el('section');body.className='krMonthlyBody';
 details.append(el('summary','Aylık gelişim raporu ve şube karşılaştırması'),controls,el('p','Sınıf seçimini üstten yapın. Şubeleri karşılaştırmak için Tüm sınıflar seçili olsun. Kod araması ve takip filtresi bu raporu etkilemez.'),body);
 const style=el('style',`
 .krMonthly{padding:12px 0}.krMonthlyBody{font:15px/1.5 system-ui;color:#19324a;overflow-wrap:anywhere}
 .krMonthlyBody article{padding:12px;margin:12px 0;border:1px solid #cbdcde;border-left:5px solid #107970;border-radius:12px;break-inside:avoid}
 .krMonthlyBody .bar{background:#e6edf3;border-radius:6px;overflow:hidden;height:12px;margin:4px 0 9px}
 .krMonthlyBody .bar div{height:100%;background:#146d70;print-color-adjust:exact}
 .krMonthlyBody p{margin:6px 0}
 @media print{body.krMonthPrint>*:not(.krMonthlyBody){display:none!important}.krMonthlyBody{display:block!important;font-size:11pt}}
 `);
 const print=btn('Aylık raporu yazdır / PDF',()=>{
  const copy=body.cloneNode(true);copy.prepend(style.cloneNode(true));document.body.append(copy);document.body.classList.add('krMonthPrint');
  try{window.print()}finally{copy.remove();document.body.classList.remove('krMonthPrint')}
 });
 details.append(style,print);root.append(details);
 const val=n=>fmt(n).toLocaleString('tr-TR');
 function refresh(){
  body.replaceChildren();print.disabled=true;
  if(!month.value||month.value>month.max||!mode.value){body.append(el('p','Kayıtlı öğrenciler için geçerli bir ay ve oturum seçin.'));return}
  classView.month=month.value;classView.mode=mode.value;
  const rows=monthlyRows(a,stats,month.value,mode.value,a.today()).filter(r=>!group.value||r.group===group.value);
  body.append(el('h3',(a.demo?'ÖRNEK · ':'')+'Rehberlik servisi · '+month.value+' · '+name(mode.value)));
  if(!rows.length){body.append(el('p','Bu oturumda seçili sınıf için öğrenci bulunamadı.'));return}
  print.disabled=false;
  const total=k=>rows.reduce((n,r)=>n+r[k],0);
  body.append(el('p',rows.length+' grup · '+total('n')+' öğrenci · '+total('pairs')+' karşılaştırılabilir öğrenci · '+total('meet')+' görüşme kaydı'));
  const bar=(card,title,n,max,color)=>{
   card.append(el('div',title));const outer=el('div'),inner=el('div');outer.className='bar';
   inner.style.width=Math.max(0,Math.min(100,100*n/max))+'%';inner.style.background=color;outer.append(inner);card.append(outer);
  };
  const max=(caps[mode.value]||[100]).reduce((n,v)=>n+v,0);
  for(const r of rows){
   const card=el('article');card.append(el('strong',r.group+' · '+r.n+' öğrenci'),el('p',r.seen+' öğrencide tam deneme · '+r.pairs+' öğrencide iki farklı tarih'));
   if(r.pairs){
    bar(card,'İlk ortalama · '+val(r.first/r.pairs)+' net',r.first/r.pairs,max,'#546ea2');
    bar(card,'Son ortalama · '+val(r.last/r.pairs)+' net',r.last/r.pairs,max,'#08796c');
    card.append(el('p','Ortalama değişim '+(r.delta>0?'+':'')+val(r.delta/r.pairs)+' net · '+r.up+' artış · '+r.down+' düşüş · '+(r.pairs-r.up-r.down)+' aynı'));
   }else card.append(el('p','Net karşılaştırması için yeterli ölçüm yok.'));
   if(r.total)bar(card,'Görevler · '+r.done+'/'+r.total+' (%'+Math.round(100*r.done/r.total)+') · '+r.planned+' öğrencinin planı',r.done,r.total,'#a36519');
   else card.append(el('p','Süresi geçmiş görev yok.'));
   card.append(el('p','Görüşme kaydı · '+r.meet),el('p',!r.pairs?'İzleme önerisi · Aynı oturumda iki farklı gün ölçüm planlayın.':r.down?'İzleme önerisi · Neti düşen öğrencilerle bir yanlış ve bir boş soruyu birlikte inceleyin.':'İzleme önerisi · İşe yarayan bir çalışma yöntemini sınıfla paylaşın.'));
   body.append(card);
  }
  body.append(el('p','Netler aynı öğrencilerin ay içindeki ilk ve son tam denemeleridir. Aynı günün son kaydı kullanılır. Çubuklar soru sayısına göre ölçeklenir. Negatif netler sayıyla gösterilir. Görevler seçili sınav grubuna, görüşme sayıları öğrenci dosyasına aittir. Bugün ve sonraki görevler hariçtir. Sınıf ve grup bilgileri güncel kayıtlara dayanır. Farklı sınavların zorlukları değişebilir.'));
 }
 month.onchange=mode.onchange=refresh;group.addEventListener('change',refresh);
 details.open=!!classView.monthOpen;details.ontoggle=()=>{if(details.isConnected)classView.monthOpen=details.open};
 refresh();
}
function classPanel(a,stats){
 if(classView.demo!==a.demo)classView={group:'',filter:'',query:'',open:false,demo:a.demo};
 const root=document.createElement('details');
 root.className='kcw-card krClasses';root.open=classView.open;
 root.ontoggle=()=>{if(root.isConnected)classView.open=root.open};
 root.innerHTML=`<style>
 .krClasses{margin:14px 0;color:#163550;background:white;border-radius:16px;padding:14px;overflow-wrap:anywhere}
 .krClasses summary{cursor:pointer;font-size:18px;font-weight:800;padding:6px}
 .krClasses .krFilters,.krClasses .krRows{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,225px),1fr));gap:10px}
 .krClasses label{display:grid;gap:4px;min-width:0}
 .krClasses :is(select,input){box-sizing:border-box;width:100%;min-width:0;padding:9px;background:#fff;color:#163550}
 .krClasses article{border:1px solid #cfdfeb;border-top:4px solid #09776c;border-radius:12px;padding:12px}
 .krClasses article p{margin:6px 0;font-size:14px}
 .krClasses .krMeet{border-top-color:#b66312;background:#fffbf2}
 .krClasses button{margin:5px 5px 0 0;min-height:42px}
 .krClasses [role=status]{background:#eaf4f7;padding:10px;margin:12px 0;border-radius:10px}
 @media print{.krClasses{display:none!important}}
 </style><summary>Sınıf ve şube takibi · Haftalık görüşme listesi</summary>
 <p>Önce tarihi gelen görüşmeler, ardından önümüzdeki altı günün randevuları ve yeni görüşme önerileri gösterilir. Yazılılarda aynı dersin son 30 günde değişen kayıtları karşılaştırılır. Tarihler dosyaya kayıt günüdür.</p>
 <p>Netler aynı oturumun farklı tarihlerdeki son tam denemelerine aittir. Hedef farkı iki sonuç için de bugünkü hedefle hesaplanır. Görevler son 7 tamamlanmış günü kapsar.</p>
 <div class="krFilters"><label>Sınıf ve şube<select></select></label><label>Takip konusu<select></select></label><label>Öğrenci kodu ara<input type="search" autocomplete="off" maxlength="32"></label></div>
 <div role="status"></div><div class="krRows"></div>
 <p>Görüşme önerisi, görüşme günü geldiğinde, iki ardışık net düşüşünde, hem yazılı hem net düştüğünde veya bir düşüşle birlikte en az iki görev işaretsiz kaldığında görünür. Önce kayıtları öğrenciyle doğrulayın. Denemelerin zorlukları farklı olabilir.</p>`;
 const [group,filter]=root.querySelectorAll('select'),query=root.querySelector('input'),status=root.querySelector('[role=status]'),rows=root.querySelector('.krRows');
 const groups=[...new Set(stats.map(t=>t.group))].sort((x,y)=>x.localeCompare(y,'tr',{numeric:true}));
 group.add(new Option('Tüm sınıflar',''));groups.forEach(g=>group.add(new Option(g,g)));
 if(!groups.includes(classView.group))classView.group='';
 group.value=classView.group;
 const choices=[['','Tüm öğrenciler'],['agenda','Haftalık görüşme listesi'],['written','Yazılı kaydı düşen'],['upcoming','Yaklaşan görüşmeler'],['drop','Son neti düşen'],['twice','Art arda iki düşüş'],['gap','Hedef farkı büyüyen'],['late','Eksik görev kaydı'],['talk','Görüşme önerisi'],['due','Görüşme tarihi gelen'],['data','Ölçüm eksik']];
 query.value=classView.query;
 const text=(tag,v)=>{const el=document.createElement(tag);el.textContent=v;return el};
 function drawList(){
  const pool=stats.filter(t=>(!group.value||t.group===group.value)&&t.s.code.toUpperCase().includes(query.value.trim().toUpperCase()));
  const count=k=>pool.filter(t=>!k||t.flags.has(k)).length;
  filter.replaceChildren();
  choices.forEach(([k,v])=>filter.add(new Option(v+' ('+count(k)+')',k)));
  filter.value=classView.filter;
  const visible=pool.filter(t=>!filter.value||t.flags.has(filter.value)).sort(classOrder);
  status.textContent=visible.length+' / '+pool.length+' öğrenci gösteriliyor · '+count('agenda')+' kişi görüşme listesinde · '+count('written')+' öğrencide yazılı düşüşü · '+count('talk')+' görüşme önerisi · '+count('late')+' öğrencide eksik görev kaydı';
  rows.replaceChildren();
  if(!visible.length)rows.append(text('p','Bu seçimde kayıt yok. Sınıf veya takip filtresini değiştirin.'));
  for(const t of visible){
    const card=document.createElement('article');
    if(t.flags.has('agenda'))card.className='krMeet';
    card.append(text('strong',t.s.code+' · '+t.group+' · '+name(t.track)));
    card.append(text('p',t.count?'Görevler · '+(t.count-t.missed)+'/'+t.count+' tamamlandı':'Geçmiş 7 gün için görev yok.'));
    t.evidence.forEach(v=>card.append(text('p',v)));
    if(t.priority<3)card.append(text('strong',['Görüşme tarihi geldi','Yaklaşan görüşme','Görüşme önerisi'][t.priority]));
    card.append(text('p',t.flags.has('written')?'“Son yazılıda puan kaybettiğin bir soruyu birlikte inceleyelim mi? Hangi adımı yeniden denemek istersin?”':t.missed?'“Yapıp da işaretlemediğin görev var mı? Hangisini daha küçük bir adıma bölelim?”':t.flags.has('drop')?'“En çok süreyi hangi soruda harcadın? Birlikte bir örneğe bakalım mı?”':'“Bu hafta hangi çalışma biçimini sürdürmek istersin?”'));
    for(const [title,tab] of [['Görüşme',2],['Plan',0],['Karne',3],['Deneme',5]])card.append(btn(title,()=>{a.select(t.s.id);a.go(tab)}));
    rows.append(card);
  }
 }
 group.onchange=()=>{classView.group=group.value;drawList()};
 query.oninput=()=>{classView.query=query.value;drawList()};
 filter.onchange=()=>{classView.filter=filter.value;drawList()};
 drawList();monthlyPanel(a,stats,root,group);$('dash').append(root);
}
function dashboard(a){
 $('today').textContent=new Date().toLocaleDateString('tr-TR',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
 const pool=a.demo?[a.s]:a.records, date=a.today(), next=a.shifted(date,7);
 const stats=pool.map(s=>{
  const info=classSnapshot(a,s,date);
  return {...info,drop:info.flags.has('drop'),missing:info.missed,exam:s.studio?.[a.trackOf(s)]?.examDate};
 });
 let tasks=pool.flatMap(s=>s.tasks.filter(t=>a.same(t,s)&&t.date>=a.monday(date)&&t.date<a.shifted(a.monday(date),7)));
 let total=tasks.reduce((n,t)=>n+t.minutes,0), complete=tasks.reduce((n,t)=>n+(t.done?t.minutes:0),0);
 let nums=[['Öğrenci',pool.length],['Bugün görüşme',stats.filter(t=>t.meet===date).length],['Eksik görev · 7 gün',stats.reduce((n,t)=>n+t.missing,0)],['Haftalık ilerleme',total?'%'+Math.round(100*complete/total):'—'],['Neti düşen',stats.filter(t=>t.drop).length],['7 gün içinde sınav',stats.filter(t=>t.exam>=date&&t.exam<next).length]];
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
 classPanel(a,stats);
}
function planner(a,p){
 const db=get(a),cfg=config(a),s=a.s;
 const el=box(p,`<h3>Notlardan haftalık programa</h3><p>${a.dateFmt(a.weekStart)} haftası · Düşük yazılı notuna daha fazla zaman ayrılır. Ölçüm yoksa sınav dersleri eşit başlar. Okul dersleriyle eşleşen ilk bloklar aynı gün tekrarına ayrılır.</p>
 <div id="legacyScoreEditor"></div><div id="legacyScoreWarnings"></div>
 <form id="settings"><div class="row2"><label>Çalışma süresi (dk)<input type="number" min="10" max="90" step="5" value="${cfg.length}" name="duration" required></label><label>Mola (dk)<input name="gap" type="number" value="${cfg.gap}" min="0" max="60" required></label></div>
 <div class="row2"><label>Eve varış (hafta içi, isteğe bağlı)<input name="home" type="time" value="${E(cfg.home||'')}"></label><label>Destek istediğin dersler (virgülle ayır)<input name="weak" maxlength="160" value="${E(cfg.weak||'')}" placeholder="Matematik, Türkçe"></label></div>
 <p>Eve varıştan sonra en az 30 dakika serbest zaman bırakılır.</p>
 <details id="weekOptions"><summary>Okul dersleri, kurs, spor ve dinlenme</summary>
 <div id="scheduleImports"></div><p>Boş gün için blok sayısını 0 yapın. Etkinlik saatlerine denk gelen bloklar ileri alınır. Okul derslerini virgülle ayırın.</p>
 ${cfg.days.map((d,i)=>`<fieldset><legend>${days[i]}</legend><div class="row3">${[['start','Başlangıç','time'],['count','Blok','number'],['school','Okul dersleri','text'],['event','Etkinlik','text'],['from','Başlama','time'],['to','Bitiş','time']].map(([k,l,t])=>`<label>${l}<input type="${t}" name="${k}${i}" value="${E(d[k])}" ${k==='count'?'min="0" max="8" required':k==='start'?'required':'maxlength="80"'}></label>`).join('')}</div></fieldset>`).join('')}</details>
 <div id="planGrid" role="status"></div><button id="btnGeneratePlan" class="kcw-primary">Haftaya uygula</button></form>
 <details><summary>Süreler nasıl hesaplanır?</summary><p>Her derse 1 pay verilir. Son yazılı notunun 100’den farkı 50’ye bölünerek eklenir. Ölçülen net hedefin altındaysa en fazla 0,5 ek pay verilir. Bu öneri öğrenciyle değiştirilebilir. 60 altı veya destek istenen derslere 1 ek pay verilir. Okul tekrarları önce ayrılır. Tamamlanan bloklar korunur, ek görevler ayrıca gösterilir.</p></details>`);
 const form=$('settings');
 if(a.trackOf(s)==='LGS'&&!a.demo){
  const copySchedule=(personal)=>{
   try{
    const code=s.code.trim().toUpperCase();
    const raw=JSON.parse(localStorage.getItem(personal?'kr_study_v2_plan:'+code:'kr_okul_ders_prog_v1')||'null');
    if(personal&&raw?.cStudent?.trim().toUpperCase()!==code)throw Error();
    const source=personal?raw.scheduleByExam.LGS:raw;
    const week=days.slice(0,5).map((_,i)=>source[i]);
    if(!week.some(x=>x?.length)||week.some(x=>!Array.isArray(x)||x.some(v=>!subjects.LGS.includes(v))))throw Error();
    if(!confirm(code+' için '+(personal?'kayıtlı LGS':'ortak okul')+' dersleri aktarılsın mı?\n'+week.map((x,i)=>days[i]+' • '+x.join(', ')).join('\n')))return;
    week.forEach((x,i)=>form.elements['school'+i].value=x.join(', '));refresh();
   }catch{alert('Uygun kayıt bulunamadı. Önce dersleri seçip kaydedin.')}
  };
  $('scheduleImports').append(btn('Öğrencinin LGS planından al',()=>copySchedule(true)),btn('Ortak okul tablosundan al',()=>copySchedule(false)));
  $('scheduleImports').querySelectorAll('button').forEach(b=>b.type='button');
 }
 function refresh(){
  const f=new FormData(form), c={home:f.get('home'),weak:f.get('weak'),length:+f.get('duration'),gap:+f.get('gap'),days:cfg.days.map((d,i)=>Object.fromEntries(Object.keys(d).map(k=>[k,k==='count'?+f.get(k+i):f.get(k+i)])))};
  const grid=$('planGrid');grid.textContent='';
  if(!form.checkValidity()){grid.textContent="Süreleri ve günlük blok sayılarını kontrol edin.";return;}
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
 if(a.save())a.go(0);};
}


function legacy(a,p){
 if(a.demo)return;
 const read=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}};
 const st=read('kapsarota_kocluk_studyo_v1'),all=read('kr_akademik_gelisim_v1'),ag=read('kr_kocluk_ajanda_v1');
 const {s,weekStart}=a,track=a.trackOf(s),id=s.code+'|'+track,db=get(a);
 const plan=st.profile?.name?.trim?.().toUpperCase()===s.code&&st.profile?.track===track?st:st.savedPlans?.[id];
 const arr=x=>Array.isArray(x)?x:[];
 const rows=a.scores.normalize(arr(st.scoreProfiles).find(r=>r?.key===id)?.rows).filter(r=>!s.assessments?.some(b=>key(b.subject)===key(r.subject)));
 const blocks=[];
 if(!a.weekly(s).length&&!db.importedWeek&&(!plan?.assessmentPlanKey||plan.assessmentPlanKey===id)){
  for(const d of arr(plan?.weeklyPlan)){
   const index=days.indexOf(d?.day);if(index<0)continue;
   for(const b of arr(d.blocks)){
    const t=/^([01]\d|2[0-3]):[0-5]\d/.exec(b?.time)?.[0];
    if(!t||!Number.isInteger(b.minutes)||b.minutes<=0||mins(t)+b.minutes>1440||typeof b.subject!=='string')continue;
    const subject=b.subject.slice(0,70),date=a.shifted(weekStart,index);
    if(blocks.some(x=>x.date===date&&mins(t)<mins(x.time)+x.minutes&&mins(t)+b.minutes>mins(x.time)))continue;
    blocks.push({track,generated:true,id:a.uid(),subject,topic:subject+' · '+String(b.typeLabel||'Çalışma').slice(0,45),minutes:b.minutes,time:t,date,done:!!plan.doneMap?.[b.id],check:''});
   }
  }
 }
 const agenda=arr(ag).filter(x=>String(x?.student).trim().toUpperCase()===s.code&&/^\d{4}-\d\d-\d\d$/.test(x.date));
 const past=Object.entries(all).filter(([k])=>k.startsWith(id+'|')).flatMap(([k,v])=>arr(v?.trials).map(t=>({...t,mode:k.split('|')[2]})));
 if(!rows.length&&!blocks.length&&!past.length&&!agenda.length&&!db.importedWeek)return;
 const det=document.createElement('details');p.append(det);
 det.innerHTML=`<summary>Eski stüdyo · ${E(s.code)} · ${E(track)}</summary><p>Yalnızca bu tarayıcıdaki eşleşen kayıtlar gösterilir. Mevcut notlar korunur. Programı almak için boş bir hafta seçin. Eski ajanda tarihleri ve denemeler arşivde kalır. Görüşme notları taşınmaz.</p>`;
 if(rows.length||blocks.length){
  det.append(document.createTextNode(rows.map(r=>r.subject+' · '+(r.grade??'—')+'/100').join(' / ')));
  det.append(btn('Aktar · '+rows.length+' ders ve '+blocks.length+' blok',()=>{
   if(!confirm(s.code+' · '+track+' için '+rows.length+' ölçüm ve '+blocks.length+' çalışma bloğu '+a.dateFmt(weekStart)+' haftasına aktarılsın mı?'))return;
   s.assessments=a.scores.normalize([...(s.assessments||[]),...rows]);s.tasks.push(...blocks);
   if(blocks.length)db.importedWeek=weekStart;
   a.update('Eski kayıtlar aktarıldı.');
  }));
 }
 if(db.importedWeek)det.append(btn('Aktarılan haftaya git',()=>a.changeWeek(db.importedWeek)));
 for(const t of past){const el=document.createElement('p');el.textContent=[t.date,t.mode,t.total+' net'].join(' · ');det.append(el);}
 for(const v of agenda){const el=document.createElement('p');el.textContent='Eski ajanda · '+a.dateFmt(v.date)+' '+(v.time||'')+(v.done?' · tamamlandı':'');det.append(el);}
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
 legacy(a,wrap);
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
 const html=`<h2>${a.demo?'ÖRNEK · ':''}${E(a.s.code)} · ${E(name(a.trackOf(a.s)))} · ${a.dateFmt(a.weekStart)}</h2><p>Haftalık program · ${a.planned(a.s)} dakika · ${a.done(a.s)} dakika tamamlandı</p><table><thead><tr><th>Gün</th><th>Saat</th><th>Ders / Konu</th><th>Süre</th><th>Öncelik</th><th>Not</th></tr></thead><tbody>${days.map((day,i)=>{
 const d=cfg?.days[i], list=tasks.filter(t=>t.date===a.shifted(a.weekStart,i));
 const row=(...cells)=>'<tr>'+[day,...cells].map(x=>'<td>'+E(x)+'</td>').join('')+'</tr>';
 return (d?.from?row(d.from+'–'+d.to,d.event||'Etkinlik',(mins(d.to)-mins(d.from))+' dk','Sabit',''):'')+
 (list.map(t=>row(t.time,t.topic,t.minutes+' dk',t.topic?.includes('Aynı gün')?'Aynı gün':/Destek odağı|Yazılı odağı/.test(t.topic)?'Destek':'Planlı',t.done?'✓ Tamamlandı':'☐ Bekliyor')).join('')||row('—','Dinlenme','—','Esnek','Serbest zaman'));
 }).join('')}</tbody></table>
 <p>Bloklar arasında ${E(cfg?.gap??10)} dakika mola verebilirsin. Cumartesi çalışma süren varsa bir blokta deneme yanlışlarını inceleyebilirsin.</p>
 <p><b>Veliye öneri</b> Bu hafta hangi çalışmanın işe yaradığını birlikte konuşabilirsiniz.</p>
 <p><b>Düzenleme Notu</b> Okul derslerini, eve varış saatini ve kursları haftaya göre güncelleyin.</p>`;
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
function optical(form,names,max,input,calc,mode){
 const el=document.createElement('details');form.before(el);
 el.innerHTML=`<summary>Fotoğraftan oku · KapsaRota formu (deneysel)</summary>
 <p>Bir ders için boş formu indirin ve A4’e sığdırarak yazdırın. Her satırda tek dairenin içini koyu renkle doldurun. Formun tamamını gölgesiz çekin. Yalnızca buradan indirilen şablon desteklenir. Fotoğraf cihazınızda işlenir.</p>
 <label>Ders<select id="omCourse">${names.map((n,i)=>`<option value="${i}">${E(n)} · ${max[i]} soru</option>`).join('')}</select></label>
 <button id="omSheet">Boş formu indir · PNG</button>
 <label>Cevap anahtarı<input id="omKey" autocomplete="off" placeholder="ABCD…"></label>
 <label>Form fotoğrafı<input id="omFile" type="file" accept="image/jpeg,image/png,image/webp"></label>
 <p id="omStatus" role="status"></p><canvas hidden id="omImage" style="width:100%;max-width:660px;cursor:crosshair"></canvas>
 <button id="omReset" hidden>Köşeleri yeniden seç</button><div id="omReview"></div>`;
 const cv=$('omImage'),ctx=cv.getContext('2d',{willReadFrequently:true}),letters=mode==='LGS'?'ABCD':'ABCDE';
 const course=()=>+$('omCourse').value,loc=(i,j)=>[115+320*Math.floor(i/20)+48*j,90+(i%20)*44];
 let points=[],version=0;
 const status=t=>$('omStatus').textContent=t;
 $('omSheet').onclick=()=>{
  const c=document.createElement('canvas');c.width=1520;c.height=2160;
  const g=c.getContext('2d');g.scale(2,2);g.fillStyle='white';g.fillRect(0,0,760,1080);g.fillStyle='#111';g.font='bold 18px sans-serif';
  g.fillText('KapsaRota    /    '+name(mode)+'    /    '+names[course()]+'    ·    '+max[course()]+' soru',60,41);g.translate(60,70);
  for(let x of [0,640])for(let y of [0,940])g.fillRect(x-9,y-9,18,18);
  g.textAlign='center';g.font='16px sans-serif';
  for(let i=0;i<max[course()];i++){
   let [x,y]=loc(i,0);g.fillText(String(i+1),x-51,y+5);
   [...letters].forEach((l,j)=>{const [u,v]=loc(i,j);if(i%20===0)g.fillText(l,u,49);g.beginPath();g.arc(u,v,15,0,Math.PI*2);g.stroke();});
  }
  g.fillText('Her soruda yalnız bir daireyi tamamen doldurun. Dört kareyi boşta bırakın.',320,984);
  const link=document.createElement('a');link.href=c.toDataURL();link.download='KapsaRota-'+mode+'-'+names[course()]+'.png';link.click();
 };
 const hint=()=>status(['Sol üst','Sağ üst','Sağ alt','Sol alt'][points.length]+' siyah karenin merkezine dokunun.');
 function reset(){points=[];$('omReview').replaceChildren();if(!cv.hidden)hint();}
 $('omReset').onclick=reset;
 $('omCourse').onchange=()=>{version++;cv.hidden=$('omReset').hidden=true;$('omKey').value=$('omFile').value='';status('');reset();};
 $('omFile').onchange=async e=>{
  const f=e.target.files[0],n=++version;cv.hidden=$('omReset').hidden=true;reset();
  try{
   if(!f||f.size>15000000||!/^image\/(jpeg|png|webp)$/.test(f.type))throw Error();
   const img=await createImageBitmap(f);
   if(n!==version){img.close();return;}
   const scale=Math.min(1,2000/Math.max(img.width,img.height));cv.width=img.width*scale;cv.height=img.height*scale;
   ctx.drawImage(img,0,0,cv.width,cv.height);img.close();cv.hidden=$('omReset').hidden=false;hint();
  }catch{status('Görsel açılamadı. En fazla 15 MB PNG, JPEG veya WebP kullanın.');}
 };
 cv.onclick=e=>{
  if(points.length>=4)return;
  const r=cv.getBoundingClientRect();points.push([(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]);
  if(points.length<4)return hint();
  const [a,b,c,d]=points;
  const sub=(p,q)=>p.map((x,i)=>x-q[i]),cross=(p,q)=>p[0]*q[1]-p[1]*q[0];
  if(points.some((p,i)=>cross(sub(points[(i+1)%4],p),sub(points[(i+3)%4],p))<80000)){reset();return status('Form çok küçük veya sıralama hatalı. Sol üst köşeden saat yönünde tekrar başlayın.');}
  const u=sub(b,c),v=sub(d,c),w=sub(sub(a,b),sub(d,c)),g=cross(w,v)/cross(u,v),h=cross(u,w)/cross(u,v);
  function dark(x,y){
   x/=640;y/=940;
   const [i,j]=a.map((z,k)=>Math.round((z*(1-x-y)+b[k]*(1+g)*x+d[k]*(1+h)*y)/(1+g*x+h*y)));
   const rgb=ctx.getImageData(i,j,1,1).data;return (rgb[0]+rgb[1]+rgb[2])/3;
  }
  const answers=Array.from({length:max[course()]},(_,i)=>{
   const values=[...letters].map((_,j)=>{
    const [x,y]=loc(i,j);let sum=0;
    for(let p of [-6,0,6])for(let q of [-6,0,6])sum+=dark(x+p,y+q);
    return sum/9;
   });
   const hits=values.filter(t=>t<145);
   return values.some(t=>t>=145&&t<185)||hits.length>1?'?':hits.length?letters[values.indexOf(hits[0])]:'-';
  });
  status('Her cevabı form ile karşılaştırın. Belirsiz okumaları (?) düzeltin. Boş için - kullanın.');
  const rev=$('omReview');rev.innerHTML='<label>Okunan yanıtlar<input id="omAnswers" autocomplete="off"></label>';$('omAnswers').value=answers.join('');
  rev.append(btn('Kontrol ettim · Tabloya aktar',()=>{
   const read=id=>$(id).value.toUpperCase().replace(/\s/g,''),k=read('omKey'),z=read('omAnswers'),i=course();
   if([k,z].some(t=>t.length!==max[i])||[...k].some(t=>!letters.includes(t))||[...z].some(t=>!(letters+'-').includes(t)))return status('Anahtar ve yanıtlar '+max[i]+' karakter olmalı. Seçenekler '+letters+'. Yanıtlarda boş için - girin.');
   const ok=[...k].filter((t,j)=>t===z[j]).length,blank=[...z].filter(t=>t==='-').length;
   if(!confirm(names[i]+' · '+ok+' doğru, '+(k.length-ok-blank)+' yanlış, '+blank+' boş. Bu dersin satırı güncellensin mi?'))return;
   [ok,k.length-ok-blank,blank].forEach((v,j)=>input(i,j).value=v);calc();status('Tabloya aktarıldı. Kaydetmeden önce netleri kontrol edin.');
  }));
 };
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
 optical(form,names,max,input,calc,m);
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
  for(let f of s.findings.filter(f=>a.same(f,s)))x.append(btn((f.closed?'✓ Tekrar aç · ':'○ Tekrarı tamamla · ')+f.subject+' · '+f.topic,()=>{f.closed=!f.closed;f.lastReview=null;if(!f.closed){f.reviewLevel=0;f.retry=a.today()}a.update('Konu güncellendi.');}));
 }
 if(tab===3){
  const x=box(p,'<h3>Renkli haftalık çizelge</h3>');
  x.append(btn('A4 / PDF',()=>printPlan(a)),btn('Word',()=>printPlan(a,true)));
  window.KRShare.controls(a,p);
 }
}
return {seed,dashboard,draw,compute};
})();
