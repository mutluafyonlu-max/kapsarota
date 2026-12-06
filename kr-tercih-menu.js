'use strict';
(() => {
 const menus = [...document.querySelectorAll('.kr-quick-nav .kr-preference')];
 function closeOther(kept) { for (const item of menus) if (item !== kept && item.open) item.open = false; }
 document.addEventListener('click', e => { if (!menus.some(item => item.contains(e.target))) closeOther(null); });
 for (const menu of menus) {
  const trigger = menu.querySelector('summary');
  menu.addEventListener('toggle', () => { if (menu.open) closeOther(menu); });
  menu.addEventListener('keydown', e => {
   if (e.key === 'Escape' && menu.open) {
    e.preventDefault(); e.stopPropagation(); menu.open = false; if (trigger) trigger.focus();
   }
  });
 }
})();
