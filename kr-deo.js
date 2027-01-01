(()=>{
'use strict';
const today=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'});
const names=['Katıldı','Katılmadı','Ders iptal edildi','Planlandı'];
const el=(tag,t='')=>{const n=document.createElement(tag);n.textContent=t;return n};
const valid=d=>typeof d==='string'&&/^20\d\d-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
const rows=p=>(Array.isArray(p.deo)?p.deo:[]).filter(x=>x&&valid(x.date)&&Number.isInteger(x.slot)&&x.slot>0&&x.slot<=16&&Number.isInteger(x.status)&&names[x.status]&&typeof x.goal==='string');
function stats(plans,from,to){
 const all=plans.flatMap(rows).filter(x=>x.date>=from&&x.date<=to);
 const [yes,no,cancel,planned]=names.map((_,i)=>all.filter(x=>x.status===i).length);
 const pending=all.filter(x=>x.status===3&&x.date<today()).length;
 const pct=yes+no?Math.round(100*yes/(yes+no)):null;
 return {pct,text:'Katıldı '+yes+' · Katılmadı '+no+' · İptal '+cancel+' · Planlandı '+planned+' · Yoklama bekleyen geçmiş ders '+pending+' · Devam '+(pct===null?'hesaplanmadı':'%'+pct)};
}
function mount(host,p,save){
 const open=host.querySelector('details')?.open||location.hash==='#deoLog';
 host.replaceChildren();if(!p)return;
 const box=el('details');box.open=open;host.append(box);
 box.style.cssText='padding:14px;background:#fff;border:1px solid #ded0dc;border-radius:12px;margin:10px 0;overflow-wrap:anywhere';
 box.append(el('summary','Destek eğitim odası · Ders ve yoklama'),el('p','Her ders saatini ayrı kaydedin. Aynı gün ve ders saatinde tek kayıt tutulur. Bu liste resmî ek ders onayı yerine geçmez.'));
 const grid=el('div');grid.className='grid';box.append(grid);
 function field(title,type,values){
  const l=el('label',title),n=el(values?'select':'input');
  if(values)values.forEach((v,i)=>n.add(new Option(v,i)));else n.type=type;
  l.append(n);grid.append(l);return n;
 }
 const date=field('Ders günü','date'),slot=field('Ders saati',null,Array.from({length:16},(_,i)=>(i+1)+'. ders'));
 const goal=field('Hedef',null,p.goals.map(g=>g.title)),status=field('Yoklama',null,names);
 date.value=today();goal.selectedIndex=p.j;status.value='3';
 const button=el('button','Dersi kaydet'),msg=el('p'),history=el('div');button.type='button';button.id='deoSave';msg.setAttribute('role','status');
 box.append(button,msg,history);
 const link=el('a','Haftalık program ve yazdırılabilir çizelge');link.href='destek-egitim-odasi-cizelgesi.html';box.append(link);
 function commit(next){
  const prev=p.deo;p.deo=next;
  if(!save()){p.deo=prev;msg.textContent='Kaydedilemedi. Dosyayı kontrol edin.';return}
  draw();msg.textContent='Yoklama güncellendi. Bulut arşivindeyseniz ayrıca buluta kaydedin.';
 }
 button.onclick=()=>{
  const row={date:date.value,slot:+slot.value+1,goal:goal.options[goal.selectedIndex].text,status:+status.value};
  if(!valid(row.date)||(row.date>today()&&row.status<2)){msg.textContent='Gelecek günlerde yalnızca plan veya iptal kaydı girilebilir.';return}
  const list=rows(p),old=list.find(x=>x.date===row.date&&x.slot===row.slot);
  if(old&&!confirm(old.date+' · '+old.slot+'. ders kaydı güncellensin mi?'))return;
  commit([...list.filter(x=>x!==old),row]);
 };
 function draw(){
  const month=date.value.slice(0,7);
  history.replaceChildren(el('strong',month+' · '+stats([p],month+'-01',month+'-31').text));
  for(const r of rows(p).filter(x=>x.date.startsWith(month)).sort((a,b)=>a.date.localeCompare(b.date)||a.slot-b.slot)){
   const line=el('p',r.date+' · '+r.slot+'. ders · '+r.goal+' · '+names[r.status]+' ');
   const del=el('button','Sil');del.type='button';del.onclick=()=>{if(confirm('Ders kaydı silinsin mi?'))commit(rows(p).filter(x=>x.date!==r.date||x.slot!==r.slot))};
   const edit=el('button','Yoklama gir');edit.type='button';edit.onclick=()=>{
    const i=p.goals.findIndex(g=>g.title===r.goal);if(i<0){msg.textContent='Hedef değişmiş. İlgili ders saatini ve yeni hedefi seçin.';return}
    date.value=r.date;slot.value=String(r.slot-1);goal.selectedIndex=i;status.value=String(r.status);status.focus()
   };
   line.append(edit,del);history.append(line);
  }
 }
 date.onchange=draw;draw();
}
function dashboard(host,plans,month){
 const text=['Destek eğitim odası · Son 6 ay'];host.replaceChildren(el('h3',text[0]));
 for(let i=5;i>=0;i--){
  const d=new Date(month+'-01T12:00:00Z');d.setUTCMonth(d.getUTCMonth()-i);
  const m=d.toISOString().slice(0,7),s=stats(plans,m+'-01',m+'-31');
  const line=m+' · '+s.text;text.push(line);
  host.append(el('p',line));
  if(s.pct!==null){const bar=el('progress');bar.max=100;bar.value=s.pct;bar.style.width='100%';bar.setAttribute('aria-label',line);host.append(bar)}
 }
 return text.join('\n');
}
window.KRDeo={mount,stats,dashboard};
})();