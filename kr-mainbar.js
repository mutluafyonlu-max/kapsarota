(()=>{
 const menu=document.querySelector('#kr-mainbar details');
 if(!menu)return;
 const close=()=>{menu.open=false};
 document.addEventListener('click',e=>{if(!menu.contains(e.target)||e.target.closest('a'))close()});
 document.addEventListener('focusin',e=>{if(!menu.contains(e.target))close()});
 document.addEventListener('keydown',e=>{if(menu.open&&e.key==='Escape'){close();menu.querySelector('summary').focus()}});
})();