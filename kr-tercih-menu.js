'use strict';
const krPreference=document.querySelector('.kr-preference');
if(krPreference){
 document.addEventListener('click',e=>{if(krPreference.open&&!krPreference.contains(e.target))krPreference.open=false});
 krPreference.addEventListener('keydown',e=>{if(e.key==='Escape'&&krPreference.open){e.stopPropagation();krPreference.open=false;krPreference.querySelector('summary').focus()}});
}
