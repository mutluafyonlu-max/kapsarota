/* KapsaRota Post-Action CRO & Akademi Contextual Bridge (non-intrusive) */
(function () {
  'use strict';
  if (window.__KR_CRO_BRIDGE__) return;
  window.__KR_CRO_BRIDGE__ = true;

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
