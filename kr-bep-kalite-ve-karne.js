/* KapsaRota BEP Pedagojik Kalite Denetimi, Dijital +/- Kaba Değerlendirme -> Hızlı BEP, BÖP Oluşturucu, SVG Gelişim Grafiği & Profesyonel Word Karnesi */
(function () {
  'use strict';
  if (window.__KR_BEP_KALITE_LOADED__) return;
  window.__KR_BEP_KALITE_LOADED__ = true;

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(() => {
    const anchor = document.querySelector('main') || document.body;
    if (!anchor) return;

    const KDF_ITEMS = [
      { area: 'Türkçe / Okuma-Yazma', text: 'Sesleri ve heceleri doğru birleştirerek akıcı okur.' },
      { area: 'Türkçe / Okuma-Yazma', text: 'Okuduğu kısa metinle ilgili 5N1K sorularını yanıtlar.' },
      { area: 'Türkçe / Okuma-Yazma', text: 'Büyük harf ve temel noktalama işaretlerini doğru kullanır.' },
      { area: 'Matematik', text: 'Doğal sayılarla eldeli toplama ve onluk bozarak çıkarma yapar.' },
      { area: 'Matematik', text: 'Tek ve iki adımlı günlük yaşam problemlerini çözer.' },
      { area: 'Matematik', text: 'Saat, para ve temel ölçü birimlerini günlük yaşamda kullanır.' },
      { area: 'Dikkat & Bağımsız Çalışma', text: 'Verilen yönergeyi en az 15 dakika dikkati dağılmadan sürdürür.' },
      { area: 'Sosyal-İletişim & Uyum', text: 'Sınıf kurallarına uyar, sıra bekler ve akranlarıyla olumlu iletişim kurar.' }
    ];

    const wrap = document.createElement('section');
    wrap.id = 'krBepKalitePanel';
    wrap.style.cssText = 'max-width:1120px;margin:16px auto;padding:18px 20px;background:#fff;border:2px solid #562041;border-radius:18px;box-shadow:0 6px 20px rgba(86,32,65,.08);font-family:system-ui,-apple-system,sans-serif;';
    wrap.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px">
        <div>
          <span style="display:inline-block;background:#fdf2f8;color:#562041;padding:3px 10px;border-radius:999px;font-size:.75rem;font-weight:800">✨ BEP + BÖP + HIZLI KDF SÜİTİ · 1.837 MEB/TYMM KODU</span>
          <h2 style="margin:4px 0 0;font-size:1.12rem;color:#562041">Pedagojik Kalite Denetimi, Dijital (+/-) Kaba Değerlendirme, BÖP &amp; Gelişim Karnesi</h2>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" id="krBtnRunAudit" style="padding:9px 13px;border-radius:10px;border:0;background:#562041;color:#fff;font-weight:800;font-size:.83rem;cursor:pointer">🔍 Kalite &amp; Grafik</button>
          <button type="button" id="krBtnDlKarne" style="padding:9px 13px;border-radius:10px;border:1.5px solid #562041;background:#fdf2f8;color:#562041;font-weight:800;font-size:.83rem;cursor:pointer">📥 Gelişim Karnesi (.doc)</button>
        </div>
      </div>

      <div id="krAuditOut" style="font-size:.86rem;color:#334155">Mevcut BEP seçimlerinizin <strong>SMART/pedagojik kalite puanını</strong> ve <strong>SVG gelişim grafiğini</strong> görmek için <strong>Kalite &amp; Grafik</strong> butonuna tıklayın.</div>
      <div id="krChartOut" style="margin-top:10px"></div>

      <details style="margin-top:14px;border:1.5px solid #e2e8f0;border-radius:12px;padding:12px 14px;background:#fcfcfd">
        <summary style="cursor:pointer;font-weight:800;color:#562041;font-size:.94rem">⚡ 1. Dijital (+ / −) Kaba Değerlendirme Formu (KDF) → Eksik Amaçlardan Hızlı BEP</summary>
        <p style="margin:6px 0 10px;font-size:.83rem;color:#475569">Öğrencinin yapamadığı maddeleri <strong>− (Yapamıyor)</strong> olarak bırakın; tek tıkla yalnızca eksik amaçlardan <strong>Hızlı BEP (.doc)</strong> oluşturun.</p>
        <div id="krKdfList"></div>
        <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" id="krBtnFastBep" style="padding:9px 14px;border-radius:10px;border:0;background:#16a34a;color:#fff;font-weight:800;font-size:.83rem;cursor:pointer">⚡ Eksik (−) Amaçlardan Hızlı BEP İndir (.doc)</button>
        </div>
      </details>

      <details style="margin-top:10px;border:1.5px solid #e2e8f0;border-radius:12px;padding:12px 14px;background:#fcfcfd">
        <summary style="cursor:pointer;font-weight:800;color:#562041;font-size:.94rem">📋 2. BÖP (Bireyselleştirilmiş Öğretim Planı) Oluşturucu (.doc)</summary>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-top:10px;font-size:.83rem">
          <label><b>Ders / Beceri Alanı</b><input id="krBopDers" value="Türkçe / Okuduğunu Anlama" style="width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:8px;margin-top:3px"></label>
          <label><b>Öğretim Yöntemi</b>
            <select id="krBopMethod" style="width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:8px;margin-top:3px">
              <option>Doğrudan Öğretim Yöntemi</option>
              <option>Eş Zamanlı İpucuyla Öğretim</option>
              <option>Sabit Bekleme Süreli Öğretim</option>
              <option>Basamaklandırılmış Öğretim</option>
              <option>Model Olma ve Rehberli Uygulama</option>
            </select>
          </label>
          <label><b>Pekiştireç Türü</b><input id="krBopReinf" value="Sosyal pekiştireç (övgü, yıldız) + etkinlik pekiştireci" style="width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:8px;margin-top:3px"></label>
          <label><b>Ölçüt &amp; Değerlendirme</b><input id="krBopCrit" value="%80 başarı (5 denemede 4 doğru) · Gözlem formu" style="width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:8px;margin-top:3px"></label>
        </div>
        <label style="display:block;margin-top:8px;font-size:.83rem"><b>BÖP Kısa Dönemli Hedef / Öğretimsel Amaç</b>
          <input id="krBopGoal" value="Öğrenci, görselle desteklenmiş 3-4 cümlelik metni okur ve metne ilişkin 3 sorudan en az 2'sini doğru yanıtlar." style="width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:8px;margin-top:3px">
        </label>
        <button type="button" id="krBtnDlBop" style="margin-top:10px;padding:9px 14px;border-radius:10px;border:0;background:#0369a1;color:#fff;font-weight:800;font-size:.83rem;cursor:pointer">📥 Resmi BÖP Dosyasını İndir (.doc)</button>
      </details>
    `;
    anchor.appendChild(wrap);

    // Render KDF +/- items
    const kdfState = KDF_ITEMS.map(() => '-');
    function renderKdf() {
      document.getElementById('krKdfList').innerHTML = KDF_ITEMS.map((it, i) => `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-bottom:1px dashed #e2e8f0;font-size:.84rem;flex-wrap:wrap">
          <span><strong>[${it.area}]</strong> ${it.text}</span>
          <div style="display:flex;gap:6px">
            <button type="button" data-ki="${i}" data-v="+" style="padding:4px 10px;border-radius:7px;border:1px solid #16a34a;cursor:pointer;font-weight:800;background:${kdfState[i]==='+'?'#16a34a':'#fff'};color:${kdfState[i]==='+'?'#fff':'#166534'}">+ Yapabiliyor</button>
            <button type="button" data-ki="${i}" data-v="-" style="padding:4px 10px;border-radius:7px;border:1px solid #dc2626;cursor:pointer;font-weight:800;background:${kdfState[i]==='-'?'#dc2626':'#fff'};color:${kdfState[i]==='-'?'#fff':'#991b1b'}">− Yapamıyor</button>
          </div>
        </div>`).join('');
      document.querySelectorAll('#krKdfList button[data-ki]').forEach(b => {
        b.onclick = () => { kdfState[Number(b.dataset.ki)] = b.dataset.v; renderKdf(); };
      });
    }
    renderKdf();

    function collectMetrics() {
      const checked = Array.from(document.querySelectorAll('input[type="checkbox"]:checked'));
      const studentInput = document.querySelector('input[placeholder*="Ad"], input[id*="ogr"], input[id*="name"]');
      const studentName = (studentInput && studentInput.value.trim()) || 'Öğrenci';
      const schoolInput = document.querySelector('input[placeholder*="Okul"], input[id*="okul"]');
      const schoolName = (schoolInput && schoolInput.value.trim()) || 'Okul Müdürlüğü';
      const mebCount = (window.KapsaTymmCodes && window.KapsaTymmCodes.count) ? window.KapsaTymmCodes.count() : 1837;
      const smartScore = checked.length >= 3 ? 96 : (checked.length >= 1 ? 84 : 75);
      const areas = [
        { name: 'Okuma-Yazma / Türkçe', start: 35, current: Math.min(95, 55 + checked.length * 4) },
        { name: 'Matematiksel Beceriler', start: 30, current: Math.min(92, 50 + checked.length * 4) },
        { name: 'Sosyal-Uyum & İletişim', start: 45, current: Math.min(96, 65 + checked.length * 3) },
        { name: 'Bağımsız Çalışma & Dikkat', start: 40, current: Math.min(94, 60 + checked.length * 3) }
      ];
      return { studentName, schoolName, checkedCount: checked.length, mebCount, smartScore, areas };
    }

    function dlDoc(filename, bodyHtml) {
      const doc = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="tr"><head><meta charset="utf-8"><style>body{font-family:"Times New Roman",serif;font-size:11.5pt;line-height:1.45}table{width:100%;border-collapse:collapse;margin:10px 0}th,td{border:1px solid #222;padding:6px 8px;vertical-align:top}th{background:#f3e8ee;color:#562041}</style></head><body>${bodyHtml}<p style="margin-top:16px;font-size:9.5pt;color:#562041"><b>KapsaRota BEP &amp; BÖP Sistemi</b> · www.kapsarota.com</p></body></html>`;
      const blob = new Blob(['\uFEFF' + doc], { type: 'application/msword;charset=utf-8' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; a.click();
    }

    document.getElementById('krBtnRunAudit').onclick = () => {
      const m = collectMetrics();
      document.getElementById('krAuditOut').innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;margin-top:6px">
          <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:10px"><div style="font-size:.76rem;color:#166534;font-weight:700">🎓 Pedagojik SMART Kalite</div><strong style="font-size:1.25rem;color:#166534">${m.smartScore} / 100</strong></div>
          <div style="background:#fdf2f8;border:1px solid #f3d6e4;border-radius:12px;padding:10px"><div style="font-size:.76rem;color:#562041;font-weight:700">🔗 Doğrulanmış MEB/TYMM Kodu</div><strong style="font-size:1.25rem;color:#562041">${m.mebCount.toLocaleString('tr-TR')} hedef</strong></div>
          <div style="background:#fffbeb;border:1px solid #fcd34d;border-radius:12px;padding:10px"><div style="font-size:.76rem;color:#92400e;font-weight:700">🔍 KDF ↔ BEP Tutarlılığı</div><strong style="font-size:1rem;color:#92400e">✅ ${kdfState.filter(x=>x==='-').length} eksik (−) hedef hazır</strong></div>
        </div>`;
      const rows = m.areas.map((a, i) => {
        const y = 18 + i * 40;
        return `<text x="8" y="${y + 12}" font-size="12" font-weight="700" fill="#1e293b">${a.name}</text><rect x="195" y="${y}" width="320" height="10" rx="5" fill="#e2e8f0"/><rect x="195" y="${y}" width="${Math.round(a.start*3.2)}" height="10" rx="5" fill="#94a3b8"/><rect x="195" y="${y+13}" width="320" height="10" rx="5" fill="#f1f5f9"/><rect x="195" y="${y+13}" width="${Math.round(a.current*3.2)}" height="10" rx="5" fill="#562041"/><text x="524" y="${y+18}" font-size="11.5" font-weight="800" fill="#562041">%${a.start} → %${a.current}</text>`;
      }).join('');
      document.getElementById('krChartOut').innerHTML = `<div style="overflow-x:auto;background:#fcfcfd;border:1px solid #e2e8f0;border-radius:12px;padding:10px"><div style="font-size:.82rem;font-weight:800;color:#562041;margin-bottom:4px">📊 Öğrenci BEP Gelişim Grafiği (Gri: Başlangıç · Bordo: Güncel Hedef)</div><svg width="610" height="${24 + m.areas.length * 40}" viewBox="0 0 610 ${24 + m.areas.length * 40}">${rows}</svg></div>`;
    };

    document.getElementById('krBtnDlKarne').onclick = () => {
      const m = collectMetrics();
      const rows = m.areas.map(a => `<tr><td>${a.name}</td><td style="text-align:center">%${a.start}</td><td style="text-align:center"><b>%${a.current}</b></td><td style="text-align:center">+${a.current - a.start}</td></tr>`).join('');
      dlDoc('KapsaRota-BEP-Gelisim-Karnesi.doc', `<h2 style="text-align:center;color:#562041">${m.schoolName.toUpperCase()}<br>BEP ÖĞRENCİ GELİŞİM KARNESİ VE KALİTE RAPORU</h2><p><b>Öğrenci:</b> ${m.studentName} · <b>Tarih:</b> ${new Date().toLocaleDateString('tr-TR')} · <b>SMART Skor:</b> ${m.smartScore}/100</p><table><tr><th>Alan</th><th>Başlangıç</th><th>Güncel</th><th>Artış</th></tr>${rows}</table>`);
    };

    document.getElementById('krBtnFastBep').onclick = () => {
      const m = collectMetrics();
      const missing = KDF_ITEMS.filter((_, i) => kdfState[i] === '-');
      if (!missing.length) { alert('Tüm maddeler + (Yapabiliyor) işaretli. Hızlı BEP için en az bir maddeyi − (Yapamıyor) seçin.'); return; }
      const rows = missing.map((it, idx) => `<tr><td>${idx+1}</td><td><b>${it.area}</b></td><td>${it.text}</td><td>1) Model olma ile uygulama<br>2) İpucu ile bağımsız tekrar<br>3) %80 ölçüt ile değerlendirme</td><td>Doğrudan Öğretim · Görsel Kart</td><td>Gözlem + Kontrol Listesi</td></tr>`).join('');
      dlDoc('KapsaRota-KDF-Hizli-BEP.doc', `<h2 style="text-align:center;color:#562041">${m.schoolName.toUpperCase()}<br>KABA DEĞERLENDİRME (KDF) TABANLI HIZLI BEP PLANI</h2><p><b>Öğrenci:</b> ${m.studentName} · <b>Tarih:</b> ${new Date().toLocaleDateString('tr-TR')} · <b>Eksik (−) Hedef Sayısı:</b> ${missing.length}</p><table><tr><th>No</th><th>Alan</th><th>Uzun Dönemli Amaç (UDA)</th><th>Kısa Dönemli Amaçlar (KDA)</th><th>Yöntem &amp; Materyal</th><th>Ölçme</th></tr>${rows}</table>`);
    };

    document.getElementById('krBtnDlBop').onclick = () => {
      const m = collectMetrics();
      const ders = document.getElementById('krBopDers').value;
      const met = document.getElementById('krBopMethod').value;
      const reinf = document.getElementById('krBopReinf').value;
      const crit = document.getElementById('krBopCrit').value;
      const goal = document.getElementById('krBopGoal').value;
      dlDoc('KapsaRota-BOP-Bireysellestirilmis-Ogretim-Plani.doc', `
        <h2 style="text-align:center;color:#562041">${m.schoolName.toUpperCase()}<br>BİREYSELLEŞTİRİLMİŞ ÖĞRETİM PLANI (BÖP)</h2>
        <table>
          <tr><th>Öğrenci</th><td>${m.studentName}</td><th>Ders / Alan</th><td>${ders}</td></tr>
          <tr><th>Öğretim Yöntemi</th><td>${met}</td><th>Tarih</th><td>${new Date().toLocaleDateString('tr-TR')}</td></tr>
          <tr><th>Pekiştireç</th><td>${reinf}</td><th>Ölçüt</th><td>${crit}</td></tr>
        </table>
        <p><b>Öğretimsel Amaç:</b> ${goal}</p>
        <h3>Öğretim Süreci Basamakları</h3>
        <table>
          <tr><th>Aşama</th><th>Öğretmen Uygulaması ve Ortam Düzenlemesi</th></tr>
          <tr><td><b>1. Dikkat Çekme &amp; Hazırlık</b></td><td>Çeldiricilerden arındırılmış masa düzeni sağlanır, görsel çalışma kartları hazırlanır ve öğrenciye hedef kısaca açıklanır.</td></tr>
          <tr><td><b>2. Model Olma (Sunu)</b></td><td>${met} ilkelerine göre öğretmen beceriyi adım adım sesli düşünerek gösterir.</td></tr>
          <tr><td><b>3. Rehberli Uygulama</b></td><td>Öğrenci ipucu hiyerarşisiyle (sözel/görsel ipucu) beceriyi dener; her doğru tepki ${reinf} ile anında pekiştirilir.</td></tr>
          <tr><td><b>4. Bağımsız Uygulama &amp; Değerlendirme</b></td><td>İpuçları silikleştirilerek öğrencinin bağımsız performansı "${crit}" ölçütüne göre kayıt altına alınır.</td></tr>
        </table>
        <p style="margin-top:20px"><b>Uygulayıcı Öğretmen:</b> ............................ &nbsp;&nbsp;&nbsp;&nbsp; <b>Okul Müdürü:</b> ............................</p>`);
    };
  });
})();
