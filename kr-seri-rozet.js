/* KapsaRota Öğrenci Günlük Çalışma Serisi (Streak) & Başarı Rozeti Modülü (KVKK Uyumlu Yerel Takip) */
(function () {
  'use strict';
  if (window.__KR_STREAK_LOADED__) return;
  window.__KR_STREAK_LOADED__ = true;

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(() => {
    try {
      const KEY = 'kr_student_streak_v1';
      const today = new Date().toISOString().slice(0, 10);
      const yest = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      let st = JSON.parse(localStorage.getItem(KEY) || '{"days":0,"last":""}');
      if (st.last !== today) {
        st.days = (st.last === yest) ? (st.days + 1) : 1;
        st.last = today;
        localStorage.setItem(KEY, JSON.stringify(st));
      }

      const d = st.days || 1;
      const badge = d >= 15 ? '👑 Sınav Ustası (15+ Gün)'
        : (d >= 7 ? '🏆 Haftalık Şampiyon (7+ Gün)'
        : (d >= 3 ? '🔥 3 Günlük İstikrar Rozeti' : '🌱 Başlangıç Kaşifi'));

      const main = document.querySelector('main');
      if (!main || document.getElementById('krStreakBar')) return;

      const bar = document.createElement('div');
      bar.id = 'krStreakBar';
      bar.style.cssText = 'max-width:1100px;margin:0 auto 14px;padding:10px 14px;background:linear-gradient(90deg,#fffbeb,#fdf2f8);border:1.5px solid #fcd34d;border-radius:14px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;font-family:system-ui,-apple-system,sans-serif;font-size:13px;';
      bar.innerHTML = `
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
          <strong style="color:#92400e">🔥 Çalışma Serin: ${d} Gün Üst Üste</strong>
          <span style="background:#562041;color:#fde68a;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800">${badge}</span>
        </div>
        <button type="button" id="krShareStreak" style="padding:6px 11px;border-radius:9px;border:0;background:#16a34a;color:#fff;font-weight:800;font-size:12px;cursor:pointer">📲 Serimi Paylaş</button>`;
      main.insertBefore(bar, main.firstChild);

      document.getElementById('krShareStreak').onclick = () => {
        const txt = `🔥 KapsaRota’da ${d} gündür üst üste çalışıyorum! (${badge})\n👉 Ücretsiz BİLSEM, Bursluluk ve Sömestr araçları: https://www.kapsarota.com/sinav-ve-tercih-merkezi.html`;
        window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank', 'noopener');
      };
    } catch (_) {}
  });
})();
