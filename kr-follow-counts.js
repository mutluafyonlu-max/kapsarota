// Only aggregate snapshots from successful teacher reads. No names, messages or invitation links.
(()=>{
 const prefix='kr.follow.v1.',types=['family','practice'],limit=7*86400000;
 function key(owner,type){
   if(!owner||!types.includes(type))throw Error('Invalid summary');
   return prefix+owner+'.'+type;
 }
 function read(owner,type){
   const id=key(owner,type),raw=localStorage.getItem(id);
   if(!raw)return null;
   try{
     const x=JSON.parse(raw);
     if([x.time,x.total,x.extra].every(n=>Number.isSafeInteger(n)&&n>=0)&&x.time<=Date.now()&&Date.now()-x.time<limit&&(type!=='family'||x.extra<=x.total))return x;
   }catch{}
   localStorage.removeItem(id);return null;
 }
 function write(owner,type,total,extra,partial=false){
   try{
     const id=key(owner,type);
     if(![total,extra].every(n=>Number.isSafeInteger(n)&&n>=0))return;
     localStorage.setItem(id,JSON.stringify({time:Date.now(),total,extra,partial:!!partial}));
   }catch{}
 }
 function clear(owner){
   if(!owner)return;
   try{for(const type of types)localStorage.removeItem(key(owner,type))}catch{}
 }
 window.krFollowCounts={read,write,clear,prefix};
})();