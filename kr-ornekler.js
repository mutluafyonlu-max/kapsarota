(()=>{
 const pack=document.getElementById('uygulama-ornekleri');
 if(!pack)return;
 function cleanup(){document.body.classList.remove('kr-pack-print');document.getElementById('kr-copy')?.remove()}
 window.addEventListener('afterprint',cleanup);
 pack.querySelector('button').onclick=()=>{
   cleanup();
   const copy=pack.cloneNode(true);copy.id='kr-copy';
   copy.querySelectorAll('button,a,details').forEach(n=>n.remove());
   document.body.append(copy);document.body.classList.add('kr-pack-print');
   try{window.print()}catch(e){cleanup();throw e}
 };
})();