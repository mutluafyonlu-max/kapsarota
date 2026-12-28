/* KapsaRota Post-Action CRO Bridge, Vertical Hub Footer Cluster, Mobile Google Play Banner & A4 Print Polish */
(function () {
  'use strict';
  if (window.__KR_CRO_BRIDGE__) return;
  window.__KR_CRO_BRIDGE__ = true;

  const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.bepakademi.app';
  const PAGE_MAP = {
    'otomatik-bep-olusturucu.html': {
      course: '540 Saat Özel Eğitim & BEP Uzmanlığı (36 Eğitim)',
      msg: 'BEP / BÖP belgeniz hazır! Planlarınızı bulutta saklamak veya 540 Saat Özel Eğitim ders kitapçıklarına göz atmak ister misiniz?'
    },
    'ogretmen-kurul-ve-plan-merkezi.html': {
      course: 'KapsaRota Akademi — 36 Mesleki Eğitim',
      msg: 'Resmî evrakınız indirildi! Ücretsiz üye olarak tüm öğretmen araçlarına ve 36 mesleki eğitime tek panelden ulaşabilirsiniz.'
    },
    'bursluluk-turkiye-geneli.html': {
      course: 'Profesyonel Öğrenci Koçluğu & Sınav Kaygısı',
      msg: 'Bursluluk çalışmanız harika gidiyor! 15 Günlük Sömestr Kampı ve LGS/YKS Koçluk araçlarını da ücretsiz deneyin.'
    },
    'somestr-ve-ara-tatil-programi.html': {
      course: 'Sınav Kaygısı & Dikkat Yönetimi Atölyesi',
      msg: 'Sömestr programınız hazır! Sınav kaygısı ve dikkat yönetimi için Akademik Gelişim Merkezine de göz atabilirsiniz.'
    },
    'tercih-danismanligi-merkezi.html': {
      course: 'Profesyonel Öğrenci ve Eğitim Koçluğu (120 Saat)',
      msg: 'Tercih raporunuz hazır! KapsaRota Akademi eğitimleri ve ücretsiz üyelik paneliyle tüm danışan süreçlerinizi yönetin.'
    }
  };

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(() => {
    // 1. Standard A4 print margin polish
    if (!document.getElementById('krA4PrintStyle')) {
      const st = document.createElement('style');
      st.id = 'krA4PrintStyle';
      st.textContent = '@media print{@page{size:A4;margin:14mm}#krHubFooter,#krPlayBar,#krCroToast{display:none!important}}';
      document.head.appendChild(st);
    }

    // 2. Vertical Hub Footer Cluster (cross-linking across all sub-pages)
    const file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (file !== 'index.html' && file !== '' && !document.getElementById('krHubFooter')) {
      const target = document.querySelector('main') || document.body;
      const foot = document.createElement('nav');
      foot.id = 'krHubFooter';
      foot.setAttribute('aria-label', 'KapsaRota Dikey Merkezler');
      foot.style.cssText = 'max-width:1100px;margin:28px auto 0;padding:14px 16px;background:#fdf7fa;border:1.5px solid #e8dce4;border-radius:16px;font-family:system-ui,-apple-system,sans-serif;font-size:13px;';
      foot.innerHTML = `
        <div style="font-weight:800;color:#562041;margin-bottom:8px">🧭 KapsaRota Ana Merkezler &amp; Resmî Kaynaklar</div>
        <div style="display:flex;flex-wrap:wrap;gap:8px">
          <a href="bep-ve-ozel-egitim-merkezi.html" style="padding:6px 11px;border-radius:9px;background:#fff;border:1px solid #d9b8cc;color:#562041;font-weight:700;text-decoration:none">🧩 BEP &amp; Özel Eğitim</a>
          <a href="okul-pdr-ve-5395-merkezi.html" style="padding:6px 11px;border-radius:9px;background:#fff;border:1px solid #d9b8cc;color:#562041;font-weight:700;text-decoration:none">🏛️ Okul PDR &amp; 5395</a>
          <a href="sinav-ve-tercih-merkezi.html" style="padding:6px 11px;border-radius:9px;background:#fff;border:1px solid #d9b8cc;color:#562041;font-weight:700;text-decoration:none">🚀 Sınav &amp; Tercih</a>
          <a href="kapsarota-akademi.html" style="padding:6px 11px;border-radius:9px;background:#fef3c7;border:1px solid #f59e0b;color:#92400e;font-weight:700;text-decoration:none">🎓 Akademi (36 Eğitim)</a>
          <a href="uzman-kurulu-ve-mevzuat.html" style="padding:6px 11px;border-radius:9px;background:#fff;border:1px solid #cbd5e1;color:#334155;font-weight:700;text-decoration:none">🛡️ Uzman Kurulu &amp; Mevzuat</a>
        </div>`;
      target.appendChild(foot);
    }

    // 3. Mobile Google Play App Banner (shown once until dismissed)
    try {
      if (window.innerWidth <= 768 && !localStorage.getItem('kr_play_bar_closed') && !document.getElementById('krPlayBar')) {
        const bar = document.createElement('div');
        bar.id = 'krPlayBar';
        bar.style.cssText = 'position:fixed;left:10px;right:10px;bottom:10px;z-index:9990;background:linear-gradient(135deg,#562041,#311026);color:#fff;border:1.5px solid #fbbf24;border-radius:14px;padding:10px 12px;display:flex;align-items:center;justify-content:space-between;gap:8px;box-shadow:0 8px 24px rgba(0,0,0,.28);font-family:system-ui,-apple-system,sans-serif;font-size:12.5px;';
        bar.innerHTML = `
          <div><strong style="color:#fde68a">📱 KapsaRota Android</strong><div style="opacity:.9">Google Play’den ücretsiz indirin</div></div>
          <div style="display:flex;align-items:center;gap:6px">
            <a href="${PLAY_URL}" target="_blank" rel="noopener" style="padding:7px 11px;border-radius:9px;background:#fbbf24;color:#311026;font-weight:900;text-decoration:none;white-space:nowrap">İndir</a>
            <button type="button" id="krPlayClose" aria-label="Kapat" style="border:0;background:rgba(255,255,255,.18);color:#fff;width:26px;height:26px;border-radius:999px;font-weight:900;cursor:pointer">✕</button>
          </div>`;
        document.body.appendChild(bar);
        document.getElementById('krPlayClose').onclick = () => {
          localStorage.setItem('kr_play_bar_closed', '1');
          bar.remove();
        };
      }
    } catch (_) {}
  });

  function showToast() {
    if (document.getElementById('krCroToast')) return;
    const file = (location.pathname.split('/').pop() || '').toLowerCase();
    const info = PAGE_MAP[file] || {
      course: 'KapsaRota Akademi (36 Eğitim)',
      msg: 'Dosyanız hazır! KapsaRota’nın tüm ücretsiz araçlarına ve 36 mesleki eğitime tek tıkla ulaşabilirsiniz.'
    };
    const box = document.createElement('div');
    box.id = 'krCroToast';
    box.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:9999;max-width:360px;background:#fff;border:2px solid #562041;border-radius:16px;padding:14px 16px;box-shadow:0 12px 32px rgba(49,16,38,.22);font-family:system-ui,-apple-system,sans-serif;color:#0f172a;font-size:13.5px;line-height:1.45;';
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px">
        <strong style="color:#562041">✅ İşleminiz Tamamlandı!</strong>
        <button type="button" id="krCroClose" aria-label="Kapat" style="border:0;background:#f1f5f9;width:26px;height:26px;border-radius:999px;font-weight:900;cursor:pointer">✕</button>
      </div>
      <p style="margin:0 0 10px;color:#475569;font-size:12.8px">${info.msg}</p>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        <a href="kapsarota-akademi.html" style="padding:7px 11px;border-radius:9px;background:#562041;color:#fff;font-weight:800;font-size:12px;text-decoration:none">🎓 ${info.course}</a>
        <a href="panel.html" style="padding:7px 11px;border-radius:9px;background:#fdf2f8;color:#562041;border:1px solid #d9b8cc;font-weight:800;font-size:12px;text-decoration:none">✨ Ücretsiz Üyelik</a>
      </div>`;
    document.body.appendChild(box);
    document.getElementById('krCroClose').onclick = () => box.remove();
    setTimeout(() => { if (box.parentNode) box.remove(); }, 18000);
  }

  document.addEventListener('click', (e) => {
    const btn = e.target && e.target.closest ? e.target.closest('button') : null;
    if (!btn) return;
    const t = (btn.textContent || '').toLowerCase();
    if (t.includes('indir') || t.includes('.doc') || t.includes('bitir') || t.includes('excel')) {
      setTimeout(showToast, 700);
    }
  });
})();
