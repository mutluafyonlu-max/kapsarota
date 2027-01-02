// Same date window and active course in the teacher workspace and the PDR summary.
window.krWeeklyQueue=function(records,today){
 if(!Array.isArray(records))throw new TypeError('Koçluk listesi okunamadı');
 const from=new Date(Date.parse(today)-14*86400000).toISOString().slice(0,10);
 const rows=[];
 for(const r of records){
  if(!r||!Array.isArray(r.tasks))continue;
  const pending=r.tasks.filter(t=>t&&!t.done&&(t.track||r.firstTrack||'LGS')===(r.track||'LGS')&&
    typeof t.date==='string'&&t.date>=from&&t.date<today&&/^\d{4}-\d{2}-\d{2}$/.test(t.date)&&Number.isFinite(Date.parse(t.date))&&new Date(t.date).toISOString().slice(0,10)===t.date);
  if(pending.length)rows.push({r,n:pending.length,first:pending.map(t=>t.date).sort()[0]});
 }
 return rows.sort((a,b)=>b.n-a.n||a.first.localeCompare(b.first));
};