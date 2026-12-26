/* Academic-only portable snapshot for the existing encrypted archive.
   Never copy parent link keys, names, contact data, messages, risk notes or meetings. */
(function(root){
 'use strict';
 const COACH='kr_academic_coaching_v1', REPORT='kr_kocluk_karne_v1';
 const tracks=new Set(['LGS','YKS_SAY','YKS_EA','YKS_SOZ','ARA','KPSS']);
 const subjects=new Set(['Türkçe','Türk Dili ve Edebiyatı','Matematik','Geometri','Fen Bilimleri','Fizik','Kimya','Biyoloji','Sosyal / İnkılap','Sosyal Bilgiler','Tarih','İnkılap Tarihi','T.C. İnkılap Tarihi ve Atatürkçülük','Coğrafya','Felsefe','İngilizce','Yabancı Dil','Din Kültürü','Din Kültürü ve Ahlak Bilgisi','Beden Eğitimi','Beden Eğitimi ve Spor','Rehberlik ve Kariyer Planlama','Görsel Sanatlar','Müzik','Teknoloji ve Tasarım','Bilişim Teknolojileri']);
 const numeric=(n,min,max)=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max?n:null;
 const day=s=>typeof s==='string'&&/^20\d\d-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
 const stamp=s=>typeof s==='string'&&Number.isFinite(Date.parse(s))?new Date(s).toISOString():null;
 const code=x=>root.KRStudentCode.read(x);
 const cls=x=>typeof x==='string'&&/^(?:[1-9]|1[012])(?:\/[A-ZÇĞİÖŞÜ0-9]{1,4})?$/.test(x)?x:'Genel';
 const list=(x,max)=>Array.isArray(x)?x.slice(0,max):[];
 const score=r=>{
   if(!r||!subjects.has(r.subject))return null;
   const grade=numeric(r.grade,0,100),total=numeric(r.total,1,180),net=numeric(r.net,-180,180),goal=numeric(r.goal,0,180);
   if(grade===null&&net===null)return null;
   return {subject:r.subject,grade,net,total,goal};
 };
 function report(r,c){
   if(!r||!code(c))return null;
   const exams=list(r.exams,100).flatMap(e=>{
     if(!e||!day(e.date))return [];
     const net=numeric(e.net,-30,90);if(net===null)return [];
     const parts=list(e.parts,6).filter(p=>p&&subjects.has(p.subject)&&numeric(p.net,-20,20)!==null)
       .map(p=>({subject:p.subject,net:p.net,total:numeric(p.total,1,20)}));
     return [{date:e.date,net,parts, ...(numeric(e.denemeRank,1,99999999)!==null?{denemeRank:e.denemeRank}:{}), ...(numeric(e.denemeParticipants,1,99999999)!==null?{denemeParticipants:e.denemeParticipants}:{})}];
   }).sort((a,b)=>a.date.localeCompare(b.date));
   const grades=list(r.grades,40).filter(g=>g&&subjects.has(g.subject)).map(g=>({subject:g.subject,values:list(g.values,6).map(n=>numeric(n,0,100))}));
   return {code:c,cls:cls(r.cls),goal:numeric(r.goal,0,500),minutes:numeric(r.minutes,0,1440),exams,grades,updatedAt:stamp(r.updatedAt)};
 }
 function coach(r){
   const c=code(r?.code);if(!c)return null;
   const scoreHistory=list(r.scoreHistory,160).flatMap(h=>{const v=score(h);return v&&tracks.has(h.track)&&day(h.date)?[{...v,track:h.track,date:h.date}]:[];});
   return {code:c,className:cls(r.className),track:tracks.has(r.track)?r.track:'LGS',assessments:list(r.assessments,40).map(score).filter(Boolean),scoreHistory};
 }
 function normalize(s){
   if(!s||s.version!==1||!Array.isArray(s.coach)||!Array.isArray(s.reports)||s.coach.length>500||s.reports.length>500)throw Error('Akademik yedek geçersiz veya kapasiteyi aşıyor.');
   const savedAt=stamp(s.savedAt);if(!savedAt)throw Error('Yedek tarihi geçersiz.');
   const dedupe=(rows,fn)=>{const seen=new Set();return rows.map(fn).filter(r=>{if(!r||seen.has(r.code))throw Error('Geçersiz veya tekrarlanan öğrenci kodu.');seen.add(r.code);return true;});};
   return {version:1,savedAt,coach:dedupe(s.coach,coach),reports:dedupe(s.reports,r=>report(r,code(r?.code)))};
 }
 function read(store){
   const raw=JSON.parse(store.getItem(COACH)||'[]'),db=JSON.parse(store.getItem(REPORT)||'{}');
   if(!Array.isArray(raw)||!db||typeof db!=='object'||Array.isArray(db))throw Error('Yerel kayıtlar okunamadı.');
   const filtered=raw.filter(r=>code(r?.code));
   const reports=Object.entries(db).filter(([c])=>code(c)).map(([c,r])=>({...r,code:c}));
   return normalize({version:1,savedAt:new Date().toISOString(),coach:filtered,reports});
 }
 // Capture across devices without dropping codes that exist only in the vault.
 // Only a teacher-confirmed capture replaces the academic portion of a matching code.
 function merge(old,next){
   next=normalize(next);if(!old)return next;old=normalize(old);
   function join(a,b,field){
     const m=new Map(a.map(r=>[r.code,r]));
     for(const r of b){const prev=m.get(r.code);if(prev&&(prev[field]!==r[field]||(field==='className'&&prev.track!==r.track)))throw Error('Aynı kod farklı sınıf veya sınav grubunda: '+r.code);if(field==='cls'&&prev?.updatedAt&&(!r.updatedAt||prev.updatedAt>r.updatedAt))continue;m.set(r.code,r);}
     return [...m.values()];
   }
   return normalize({version:1,savedAt:next.savedAt,coach:join(old.coach,next.coach,'className'),reports:join(old.reports,next.reports,'cls')});
 }
 function restore(store,s,makeId,replace=false){
   s=normalize(s);
   const oldCoach=store.getItem(COACH),oldReport=store.getItem(REPORT);
   const local=JSON.parse(oldCoach||'[]'),db=JSON.parse(oldReport||'{}');
   if(!Array.isArray(local)||!db||typeof db!=='object'||Array.isArray(db))throw Error('Yerel kayıtlar okunamadı.');
   let added=0,updated=0,skipped=0;
   for(const row of s.coach){
     const matches=local.filter(r=>code(r.code)===row.code);
     if(matches.length){
       const r=matches[0];
       if(!replace||matches.length!==1||cls(r.className)!==row.className||(r.track||'LGS')!==row.track){skipped++;continue;}
       // Preserve local teacher-entered results; fill only missing subjects.
       const current=Array.isArray(r.assessments)?r.assessments:[];
       const seen=new Set(current.map(x=>x.subject));
       const extra=row.assessments.filter(x=>!seen.has(x.subject));
       const history=Array.isArray(r.scoreHistory)?r.scoreHistory:[];
       const identity=h=>[h.track,h.subject,h.date].join('|');
       const seenHistory=new Set(history.map(identity));
       const extraHistory=row.scoreHistory.filter(h=>!seenHistory.has(identity(h)));
       if(extra.length||extraHistory.length){r.assessments=current.concat(extra);r.scoreHistory=history.concat(extraHistory).sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,160);updated++;}else skipped++;
     }else{
       local.push({id:makeId(),...row,tasks:[],findings:[],meetings:[]});added++;
     }
   }
   for(const row of s.reports){
     const existing=Object.keys(db).filter(c=>code(c)===row.code);
     if(existing.length){
       const prev=db[existing[0]];
       if(!replace||existing.length!==1||cls(prev.cls)!==row.cls||!row.updatedAt||!stamp(prev.updatedAt)||row.updatedAt<=stamp(prev.updatedAt)){skipped++;continue;}
       // Retain this device's target-school preference; do not import private text.
       db[existing[0]]={...row,target:prev.target||'',wantsNitelikli:prev.wantsNitelikli};updated++;
     }else{db[row.code]=row;added++;}
   }
   try{
     store.setItem(COACH,JSON.stringify(local));store.setItem(REPORT,JSON.stringify(db));
     if(store.getItem(COACH)!==JSON.stringify(local)||store.getItem(REPORT)!==JSON.stringify(db))throw Error();
   }catch(e){
     try{for(const [k,v] of [[COACH,oldCoach],[REPORT,oldReport]])if(v===null)store.removeItem(k);else store.setItem(k,v);}catch{}
     throw Error('Cihaz kaydı tamamlanamadı; mevcut verileri kontrol edin.');
   }
   return {added,updated,skipped};
 }
 root.KRAcademicArchive={read,normalize,merge,restore};
})(window);
