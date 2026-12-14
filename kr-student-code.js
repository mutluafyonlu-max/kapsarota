/* Shared fictional student codes. Existing records are not migrated on read. */
(function (global) {
  'use strict';
  const normalize = v => typeof v === 'string' ? v.trim().normalize('NFC').replace(/i\u0307/g,'İ').toUpperCase() : '';
  const valid = v => {
    if(typeof v !== 'string' || !/^[A-Za-zÇÖÜĞİŞçöüğış0-9_-]+$/.test(v.trim().normalize('NFC').replace(/i\u0307/g,'İ')))return false;
    const c=normalize(v);
    return c.length>=2 && c.length<=32 && /[A-ZÇÖÜĞİŞ]/.test(c) && /\d/.test(c) && !/\d{10}/.test(c) && !/^ORNEK-/.test(c);
  };
  const read = v => valid(v) ? normalize(v) : '';
  const message='2–32 karakterlik kurgusal kod kullanın. En az bir harf ve bir rakam girin. Türkçe harfler, tire ve alt çizgi kullanılabilir. Gerçek ad, kimlik numarası ve ORNEK- öneki kullanmayın.';
  global.KRStudentCode = Object.freeze({valid, normalize, read, message});
})(window);
