/* KapsaRota Profesyonel BEP + BÖP + Kademeli (+/-) Kaba Değerlendirme & Gelişim Karnesi Süiti */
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

    const KDF_BANKS = {
      ilkokul: [
        { area: 'Türkçe', text: 'Harfleri ve heceleri doğru birleştirerek kısa metinleri akıcı okur.' },
        { area: 'Türkçe', text: 'Okuduğu/dinlediği metinle ilgili 5N1K sorularını doğru yanıtlar.' },
        { area: 'Türkçe', text: 'Cümle başında büyük harf, sonunda nokta/soru işareti kullanır.' },
        { area: 'Matematik', text: 'Doğal sayılarla eldeli toplama ve onluk bozarak çıkarma yapar.' },
        { area: 'Matematik', text: 'Çarpım tablosunu kullanarak temel çarpma ve bölme işlemlerini yapar.' },
        { area: 'Matematik', text: 'Tek ve iki adımlı günlük yaşam problemlerini çözer.' },
        { area: 'Hayat/Fen', text: 'Saat, para, gün-ay-mevsim ve temel güvenlik kurallarını uygular.' },
        { area: 'Dikkat & Uyum', text: 'Verilen yönergeyi en az 15 dakika dikkati dağılmadan sürdürür.' },
        { area: 'Sosyal-İletişim', text: 'Sınıf kurallarına uyar, sıra bekler ve akranlarıyla olumlu iletişim kurar.' }
      ],
      ortaokul: [
        { area: 'Türkçe', text: 'Paragrafta ana düşünceyi ve yardımcı düşünceleri belirler.' },
        { area: 'Türkçe', text: 'Yazım ve noktalama kurallarına uyarak en az iki paragraflık metin yazar.' },
        { area: 'Matematik', text: 'Kesirler, ondalık gösterimler ve temel yüzdelerle işlem yapar.' },
        { area: 'Matematik', text: 'Birinci dereceden basit denklemleri ve oran-orantı problemlerini çözer.' },
        { area: 'Fen Bilimleri', text: 'Görsel/grafik verilerini yorumlayarak temel fen kavramlarını açıklar.' },
        { area: 'Sosyal/İnkılap', text: 'Harita, kronoloji ve temel vatandaşlık/tarih kavramlarını ilişkilendirir.' },
        { area: 'Dikkat & Çalışma', text: 'Sınav/etkinlik süresini planlar, soru kökündeki olumsuz ifadeleri fark eder.' },
        { area: 'Sosyal-Duygusal', text: 'Grup çalışmalarında sorumluluk alır ve duygu düzenleme becerisi gösterir.' }
      ],
      lise: [
        { area: 'Edebiyat', text: 'Okuduğu edebî/bilgilendirici metnin ana fikrini ve yapı unsurlarını çözümler.' },
        { area: 'Edebiyat', text: 'Dil bilgisi ve yazım kurallarına uygun özet/dilekçe/kompozisyon yazar.' },
        { area: 'Matematik', text: 'Denklem, eşitsizlik ve temel fonksiyon/grafik sorularını çözer.' },
        { area: 'Matematik', text: 'Günlük yaşam ve yüzde/oran problemlerinde uygun çözüm stratejisi seçer.' },
        { area: 'Fen (Fiz-Kim-Biy)', text: 'Temel bilimsel kavramları günlük yaşam örnekleriyle ilişkilendirir.' },
        { area: 'Tarih/Coğrafya', text: 'Tarihsel neden-sonuç ilişkilerini ve harita/grafik verilerini yorumlar.' },
        { area: 'Kariyer & Bağımsızlık', text: 'Ders/sınav sorumluluğunu bağımsız planlar ve mesleki hedeflerini ifade eder.' }
      ],
      ozelegitim: [
        { area: 'Özbakım', text: 'El yıkama, giyinme ve kişisel bakım basamaklarını bağımsız uygular.' },
        { area: 'İletişim & Dil', text: 'İstek ve ihtiyaçlarını sözel ifade veya görsel iletişim kartlarıyla bildirir.' },
        { area: 'Bilişsel & Dikkat', text: 'Renk, şekil, boyut ve nesne eşleştirme görevlerini yönergeyle tamamlar.' },
        { area: 'Psikomotor', text: 'Kalem tutma, çizgi tamamlama ve makasla kesme etkinliklerini yapar.' },
        { area: 'Akademik Hazırlık', text: '1–20 arası nesneleri ritmik sayar ve rakam-miktar eşleştirmesi yapar.' },
        { area: 'Akademik Hazırlık', text: 'Adını-soyadını ve sık kullanılan 10 işlevsel sözcüğü tanır/yazar.' },
        { area: 'Toplumsal Uyum', text: 'Göz teması kurar, selamlaşır, sıra bekler ve problem davranış göstermeden geçiş yapar.' }
      ],
      okuloncesi: [
        { area: 'Dil Gelişimi', text: 'Dinlediği kısa hikâyedeki olayları sırasıyla anlatır.' },
        { area: 'Bilişsel', text: 'Nesneleri renk, şekil ve büyüklüğüne göre gruplar ve örüntü tamamlar.' },
        { area: 'Motor Gelişim', text: 'Kalem/boya tutar, temel çizgi ve kesme-yapıştırma çalışmalarını yapar.' },
        { area: 'Özbakım', text: 'Yemek yeme, tuvalet ve eşyalarını toplama rutinlerini bağımsız yapar.' },
        { area: 'Sosyal-Duygusal', text: 'Arkadaşlarıyla oyuncak paylaşır, oyun kurallarına uyar ve duygularını ifade eder.' }
      ]
    };

    const wrap = document.createElement('section');
    wrap.id = 'krBepKalitePanel';
    wrap.style.cssText = 'max-width:1120px;margin:18px auto;padding:20px 22px;background:#fff;border:2px solid #562041;border-radius:18px;box-shadow:0 8px 24px rgba(86,32,65,.09);font-family:system-ui,-apple-system,sans-serif;';
    wrap.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px">
        <div>
          <span style="display:inline-block;background:#fdf2f8;color:#562041;padding:3px 10px;border-radius:999px;font-size:.75rem;font-weight:800">✨ PROFESYONEL BEP + BÖP + KDF SÜİTİ · YEREL HEDEF ÖRNEKLERİ</span>
          <h2 style="margin:4px 0 0;font-size:1.15rem;color:#562041">Kademeli Kaba Değerlendirme (KDF), Hızlı BEP, BÖP &amp; Gelişim Karnesi</h2>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" id="krBtnRunAudit" style="padding:9px 14px;border-radius:10px;border:0;background:#562041;color:#fff;font-weight:800;font-size:.83rem;cursor:pointer">🔍 Kalite &amp; Canlı Grafik</button>
          <button type="button" id="krBtnDlKarne" style="padding:9px 14px;border-radius:10px;border:1.5px solid #562041;background:#fdf2f8;color:#562041;font-weight:800;font-size:.83rem;cursor:pointer">📥 Resmi Gelişim Karnesi (.doc)</button>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px;margin-bottom:12px;background:#fdf7fa;padding:12px;border-radius:12px;border:1px solid #f3d6e4;font-size:.82rem">
        <label><b>Okul Adı</b><input id="krProSchool" placeholder="Örn: Atatürk Ortaokulu" style="width:100%;padding:7px 9px;border:1px solid #cbd5e1;border-radius:8px;margin-top:2px"></label>
        <label><b>Öğrenci Adı Soyadı / Kodu</b><input id="krProStudent" placeholder="Örn: A. Y. (5/A)" style="width:100%;padding:7px 9px;border:1px solid #cbd5e1;border-radius:8px;margin-top:2px"></label>
        <label><b>Kademe (KDF &amp; BEP)</b>
          <select id="krProLevel" style="width:100%;padding:7px 9px;border:1px solid #cbd5e1;border-radius:8px;margin-top:2px">
            <option value="okuloncesi">Okul Öncesi</option>
            <option value="ilkokul">İlkokul (1–4. Sınıf)</option>
            <option value="ortaokul" selected>Ortaokul (5–8. Sınıf)</option>
            <option value="lise">Lise (9–12. Sınıf)</option>
            <option value="ozelegitim">Özel Eğitim (Zihin / Otizm / ÖÖG)</option>
          </select>
        </label>
        <label><b>Yetersizlik / Destek Alanı</b><input id="krProDiag" value="Özel Öğrenme Güçlüğü / Kaynaştırma" style="width:100%;padding:7px 9px;border:1px solid #cbd5e1;border-radius:8px;margin-top:2px"></label>
      </div>

      <div id="krAuditOut" style="font-size:.86rem;color:#334155"></div>
      <div id="krChartOut" style="margin-top:10px"></div>

      <details open style="margin-top:14px;border:1.5px solid #e2e8f0;border-radius:12px;padding:12px 14px;background:#fcfcfd">
        <summary style="cursor:pointer;font-weight:800;color:#562041;font-size:.94rem">⚡ 1. Dijital (+ / ± / −) Kaba Değerlendirme Formu (KDF) → Tek Tıkla Hızlı BEP</summary>
        <p style="margin:6px 0 8px;font-size:.82rem;color:#475569">Her madde için <strong>+ (Bağımsız)</strong>, <strong>± (İpucuyla)</strong> veya <strong>− (Yapamıyor)</strong> seçin. Yalnızca <strong>− ve ±</strong> maddeler otomatik olarak Hızlı BEP'e aktarılır.</p>
        <div id="krKdfList"></div>
        <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">
          <input id="krCustomKdf" placeholder="+ Özel KDF maddesi ekle (ör. 3 basamaklı sayıları okur)..." style="flex:1;min-width:220px;padding:7px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:.83rem">
          <button type="button" id="krBtnAddKdf" style="padding:7px 12px;border-radius:8px;border:1px solid #562041;background:#fff;color:#562041;font-weight:800;font-size:.82rem;cursor:pointer">+ Madde Ekle</button>
        </div>
        <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" id="krBtnDlKdf" style="padding:9px 14px;border-radius:10px;border:1.5px solid #0369a1;background:#f0f9ff;color:#0369a1;font-weight:800;font-size:.83rem;cursor:pointer">📄 Resmi KDF Çıktısı İndir (.doc)</button>
          <button type="button" id="krBtnFastBep" style="padding:9px 14px;border-radius:10px;border:0;background:#16a34a;color:#fff;font-weight:800;font-size:.83rem;cursor:pointer">⚡ Eksik (− / ±) Amaçlardan Hızlı BEP İndir (.doc)</button>
        </div>
      </details>

      <details style="margin-top:10px;border:1.5px solid #e2e8f0;border-radius:12px;padding:12px 14px;background:#fcfcfd">
        <summary style="cursor:pointer;font-weight:800;color:#562041;font-size:.94rem">📋 2. Profesyonel BÖP (Bireyselleştirilmiş Öğretim Planı) &amp; 10 Denemelik Kayıt Çizelgesi (.doc)</summary>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-top:10px;font-size:.83rem">
          <label><b>Ders / Beceri Alanı</b><input id="krBopDers" value="Türkçe / Okuduğunu Anlama" style="width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:8px;margin-top:3px"></label>
          <label><b>Bilimsel Dayanaklı Öğretim Yöntemi</b>
            <select id="krBopMethod" style="width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:8px;margin-top:3px">
              <option>Doğrudan Öğretim Yöntemi</option>
              <option>Eş Zamanlı İpucuyla Öğretim</option>
              <option>Sabit Bekleme Süreli Öğretim</option>
              <option>Yanlışsız Öğretim (İpucunun Giderek Azaltılması)</option>
              <option>Basamaklandırılmış Öğretim</option>
              <option>Model Olma ve Rehberli Uygulama</option>
            </select>
          </label>
          <label><b>Pekiştireç Tarifesi</b><input id="krBopReinf" value="Sürekli → Değişken oranlı sosyal pekiştireç + etkinlik" style="width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:8px;margin-top:3px"></label>
          <label><b>Ölçüt &amp; Süre</b><input id="krBopCrit" value="%80 bağımsız başarı (5 denemede 4 doğru) · 4 Hafta" style="width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:8px;margin-top:3px"></label>
        </div>
        <label style="display:block;margin-top:8px;font-size:.83rem"><b>BÖP Öğretimsel Amaç (Kısa Dönemli Hedef)</b>
          <input id="krBopGoal" value="Öğrenci, görselle desteklenmiş metni okur ve metne ilişkin 5N1K sorularından en az 4/5'ini bağımsız olarak doğru yanıtlar." style="width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:8px;margin-top:3px">
        </label>
        <label style="display:block;margin-top:8px;font-size:.83rem"><b>Ortam Düzenlemesi &amp; Materyaller</b>
          <input id="krBopMat" value="Çeldiricisiz ön sıra/destek odası, büyük puntolu görsel çalışma kartları, renkli işaretleme kalemleri, zamanlayıcı." style="width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:8px;margin-top:3px">
        </label>
        <button type="button" id="krBtnDlBop" style="margin-top:10px;padding:9px 14px;border-radius:10px;border:0;background:#0369a1;color:#fff;font-weight:800;font-size:.83rem;cursor:pointer">📥 Resmi BÖP + 10 Denemelik Kayıt Çizelgesi İndir (.doc)</button>
      </details>
    `;
    anchor.appendChild(wrap);

    let currentItems = [];
    let kdfState = [];

    function loadLevel(lvl) {
      currentItems = (KDF_BANKS[lvl] || KDF_BANKS.ortaokul).map(x => ({ ...x }));
      kdfState = currentItems.map(() => '');
      renderKdf();
      runAudit();
    }

    function renderKdf() {
      document.getElementById('krKdfList').innerHTML = currentItems.map((it, i) => `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-bottom:1px dashed #e2e8f0;font-size:.83rem;flex-wrap:wrap">
          <span><strong>[${it.area}]</strong> ${it.text}</span>
          <div style="display:flex;gap:5px">
            <button type="button" data-ki="${i}" data-v="+" style="padding:4px 9px;border-radius:7px;border:1px solid #16a34a;cursor:pointer;font-weight:800;background:${kdfState[i]==='+'?'#16a34a':'#fff'};color:${kdfState[i]==='+'?'#fff':'#166534'}">+ Bağımsız</button>
            <button type="button" data-ki="${i}" data-v="±" style="padding:4px 9px;border-radius:7px;border:1px solid #d97706;cursor:pointer;font-weight:800;background:${kdfState[i]==='±'?'#d97706':'#fff'};color:${kdfState[i]==='±'?'#fff':'#92400e'}">± İpucuyla</button>
            <button type="button" data-ki="${i}" data-v="-" style="padding:4px 9px;border-radius:7px;border:1px solid #dc2626;cursor:pointer;font-weight:800;background:${kdfState[i]==='-'?'#dc2626':'#fff'};color:${kdfState[i]==='-'?'#fff':'#991b1b'}">− Yapamıyor</button>
          </div>
        </div>`).join('');
      document.querySelectorAll('#krKdfList button[data-ki]').forEach(b => {
        b.onclick = () => { kdfState[Number(b.dataset.ki)] = b.dataset.v; renderKdf(); runAudit(); };
      });
    }

    function getMeta() {
      return {
        school: (document.getElementById('krProSchool').value || 'Okul Müdürlüğü').trim(),
        student: (document.getElementById('krProStudent').value || 'Öğrenci').trim(),
        levelText: document.getElementById('krProLevel').selectedOptions[0].textContent,
        diag: (document.getElementById('krProDiag').value || 'Kaynaştırma / Özel Eğitim').trim(),
        tarih: new Date().toLocaleDateString('tr-TR'),
        mebCount: currentItems.length
      };
    }

    function calcAreaStats() {
      if (kdfState.some(x => !x)) return [];
      const map = new Map();
      currentItems.forEach((it, i) => {
        if (!map.has(it.area)) map.set(it.area, { tot: 0, pts: 0 });
        const o = map.get(it.area);
        o.tot += 100;
        o.pts += (kdfState[i] === '+' ? 100 : (kdfState[i] === '±' ? 50 : 0));
      });
      return [...map.entries()].map(([name, o]) => {
        const start = Math.round((o.pts / o.tot) * 100);
        return { name, start, target: Math.min(100, Math.max(80, start + 25)) };
      });
    }

    function runAudit() {
      const m = getMeta();
      const plus = kdfState.filter(x => x === '+').length;
      const mid = kdfState.filter(x => x === '±').length;
      const minus = kdfState.filter(x => x === '-').length;
      const needBep = mid + minus;
      const assessed = plus + mid + minus;
      const areas = calcAreaStats();

      document.getElementById('krAuditOut').innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px">
          <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:10px"><div style="font-size:.75rem;color:#166534;font-weight:700">Değerlendirilen madde</div><strong style="font-size:1.2rem;color:#166534">${assessed} / ${currentItems.length}</strong></div>
          <div style="background:#fdf2f8;border:1px solid #f3d6e4;border-radius:12px;padding:10px"><div style="font-size:.75rem;color:#562041;font-weight:700">KDF madde havuzu</div><strong style="font-size:1.2rem;color:#562041">${m.mebCount.toLocaleString('tr-TR')} madde</strong></div>
          <div style="background:#fffbeb;border:1px solid #fcd34d;border-radius:12px;padding:10px"><div style="font-size:.75rem;color:#92400e;font-weight:700">🔍 KDF ↔ BEP Tutarlılığı</div><strong style="font-size:.95rem;color:#92400e">+${plus} Bağımsız · ±${mid} · −${minus} (${needBep} BEP hedefi)</strong></div>
        </div>`;

      if (kdfState.some(x => !x)) { document.getElementById('krChartOut').textContent = 'Grafik için tüm maddeleri değerlendirin.'; return; }
      const rows = areas.map((a, i) => {
        const y = 18 + i * 38;
        return `<text x="8" y="${y + 12}" font-size="11.5" font-weight="700" fill="#1e293b">${a.name}</text>
          <rect x="175" y="${y}" width="330" height="9" rx="4" fill="#e2e8f0"/><rect x="175" y="${y}" width="${Math.round(a.start*3.3)}" height="9" rx="4" fill="#94a3b8"/>
          <rect x="175" y="${y+12}" width="330" height="9" rx="4" fill="#f1f5f9"/><rect x="175" y="${y+12}" width="${Math.round(a.target*3.3)}" height="9" rx="4" fill="#562041"/>
          <text x="514" y="${y+17}" font-size="11" font-weight="800" fill="#562041">%${a.start} → %${a.target}</text>`;
      }).join('');
      document.getElementById('krChartOut').innerHTML = `<div style="overflow-x:auto;background:#fcfcfd;border:1px solid #e2e8f0;border-radius:12px;padding:10px"><div style="font-size:.8rem;font-weight:800;color:#562041;margin-bottom:4px">📊 Canlı KDF Performans &amp; BEP Hedef Grafiği (Gri: Mevcut KDF · Bordo: Dönem Sonu Hedefi)</div><svg width="600" height="${22 + areas.length * 38}" viewBox="0 0 600 ${22 + areas.length * 38}">${rows}</svg></div>`;
    }

    function sigBlock() {
      return `<table style="border:0;margin-top:24px"><tr>
        <td style="border:0;text-align:center;width:25%"><b>BEP Birimi Başkanı</b><br><br>İmza: ............</td>
        <td style="border:0;text-align:center;width:25%"><b>Sınıf / Branş Öğrt.</b><br><br>İmza: ............</td>
        <td style="border:0;text-align:center;width:25%"><b>Rehber Öğretmen</b><br><br>İmza: ............</td>
        <td style="border:0;text-align:center;width:25%"><b>Öğrenci Velisi</b><br><br>İmza: ............</td>
      </tr></table>`;
    }

    function dlDoc(filename, bodyHtml) {
      const doc = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="tr"><head><meta charset="utf-8"><style>body{font-family:"Times New Roman",serif;font-size:11.5pt;line-height:1.45;color:#111}table{width:100%;border-collapse:collapse;margin:10px 0}th,td{border:1px solid #222;padding:6px 8px;vertical-align:top}th{background:#f3e8ee;color:#562041}</style></head><body>${bodyHtml}${sigBlock()}<p style="margin-top:14px;font-size:9.5pt;color:#562041"><b>KapsaRota BEP &amp; BÖP Sistemi</b> · www.kapsarota.com</p></body></html>`;
      const blob = new Blob(['\uFEFF' + doc], { type: 'application/msword;charset=utf-8' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; a.click();
    }

    document.getElementById('krProLevel').onchange = e => loadLevel(e.target.value);
    document.getElementById('krBtnRunAudit').onclick = runAudit;
    document.getElementById('krBtnAddKdf').onclick = () => {
      const val = document.getElementById('krCustomKdf').value.trim();
      if (!val) return;
      currentItems.push({ area: 'Özel Hedef', text: val });
      kdfState.push('');
      document.getElementById('krCustomKdf').value = '';
      renderKdf(); runAudit();
    };

    document.getElementById('krBtnDlKdf').onclick = () => {
      if (kdfState.some(x => !x)) { alert('Önce tüm maddeleri değerlendirin.'); return; }
      const m = getMeta();
      const rows = currentItems.map((it, i) => `<tr><td style="text-align:center">${i+1}</td><td><b>${it.area}</b></td><td>${it.text}</td><td style="text-align:center"><b>${kdfState[i]==='+'?'+ Bağımsız':(kdfState[i]==='±'?'± İpucuyla':'− Yapamıyor')}</b></td></tr>`).join('');
      dlDoc('KapsaRota-Resmi-Kaba-Degerlendirme-Formu.doc', `<h2 style="text-align:center;color:#562041">${m.school.toUpperCase()}<br>KABA DEĞERLENDİRME FORMU (KDF)</h2><table><tr><th>Öğrenci</th><td>${m.student}</td><th>Kademe</th><td>${m.levelText}</td></tr><tr><th>Destek Alanı</th><td>${m.diag}</td><th>Tarih</th><td>${m.tarih}</td></tr></table><table><tr><th>No</th><th>Alan</th><th>Performans / Değerlendirme Maddesi</th><th>Düzey (+ / ± / −)</th></tr>${rows}</table>`);
    };

    document.getElementById('krBtnFastBep').onclick = () => {
      const m = getMeta();
      if (kdfState.some(x => !x)) { alert('Önce tüm maddeleri değerlendirin.'); return; }
      const needs = currentItems.map((it, i) => ({ ...it, st: kdfState[i] })).filter(x => x.st !== '+');
      if (!needs.length) { alert('Tüm maddeler + (Bağımsız) işaretli. Hızlı BEP için en az bir maddeyi − veya ± seçin.'); return; }
      const rows = needs.map((it, idx) => `<tr><td style="text-align:center">${idx+1}</td><td><b>${it.area}</b><br><small>(KDF: ${it.st})</small></td><td>${it.text}</td><td>1) Model olma ile uygulama<br>2) İpucuyla bağımsız tekrar<br>3) %80 ölçüt ile bağımsız sergileme</td><td>Doğrudan Öğretim · Görsel Kartlar</td><td>Gözlem + Kontrol Listesi</td></tr>`).join('');
      dlDoc('KapsaRota-KDF-Hizli-BEP-Plani.doc', `<h2 style="text-align:center;color:#562041">${m.school.toUpperCase()}<br>KABA DEĞERLENDİRME TABANLI HIZLI BEP PLANI</h2><table><tr><th>Öğrenci</th><td>${m.student}</td><th>Kademe</th><td>${m.levelText}</td></tr><tr><th>Destek Alanı</th><td>${m.diag}</td><th>Tarih / Hedef</th><td>${m.tarih} · ${needs.length} UDA</td></tr></table><table><tr><th>No</th><th>Alan</th><th>Uzun Dönemli Amaç (UDA)</th><th>Kısa Dönemli Amaçlar (3 Basamak)</th><th>Yöntem &amp; Materyal</th><th>Ölçme</th></tr>${rows}</table>`);
    };

    document.getElementById('krBtnDlKarne').onclick = () => {
      if (kdfState.some(x => !x)) { alert('Önce tüm maddeleri değerlendirin.'); return; }
      const m = getMeta();
      const areas = calcAreaStats();
      const rows = areas.map(a => `<tr><td><b>${a.name}</b></td><td style="text-align:center">%${a.start}</td><td style="text-align:center"><b>%${a.target}</b></td><td style="text-align:center">+${a.target - a.start} puan</td></tr>`).join('');
      dlDoc('KapsaRota-BEP-Gelisim-Karnesi.doc', `<h2 style="text-align:center;color:#562041">${m.school.toUpperCase()}<br>BEP ÖĞRENCİ GELİŞİM KARNESİ VE KALİTE RAPORU</h2><table><tr><th>Öğrenci</th><td>${m.student}</td><th>Kademe</th><td>${m.levelText}</td></tr><tr><th>Destek Alanı</th><td>${m.diag}</td><th>Tarih</th><td>${m.tarih}</td></tr></table><table><tr><th>Alan</th><th>Mevcut KDF (%)</th><th>Dönem Sonu Hedefi (%)</th><th>Hedef Artış</th></tr>${rows}</table>`);
    };

    document.getElementById('krBtnDlBop').onclick = () => {
      const m = getMeta();
      const ders = document.getElementById('krBopDers').value;
      const met = document.getElementById('krBopMethod').value;
      const reinf = document.getElementById('krBopReinf').value;
      const crit = document.getElementById('krBopCrit').value;
      const goal = document.getElementById('krBopGoal').value;
      const mat = document.getElementById('krBopMat').value;
      const trials = Array.from({ length: 10 }, (_, i) => `<th style="text-align:center">${i + 1}</th>`).join('');
      const blanks = Array.from({ length: 10 }, () => `<td style="text-align:center">&nbsp;</td>`).join('');
      dlDoc('KapsaRota-Resmi-BOP-Plani.doc', `
        <h2 style="text-align:center;color:#562041">${m.school.toUpperCase()}<br>BİREYSELLEŞTİRİLMİŞ ÖĞRETİM PLANI (BÖP)</h2>
        <table>
          <tr><th>Öğrenci</th><td>${m.student}</td><th>Kademe / Ders</th><td>${m.levelText} · ${ders}</td></tr>
          <tr><th>Öğretim Yöntemi</th><td>${met}</td><th>Tarih</th><td>${m.tarih}</td></tr>
          <tr><th>Pekiştireç Tarifesi</th><td>${reinf}</td><th>Ölçüt &amp; Süre</th><td>${crit}</td></tr>
          <tr><th>Ortam &amp; Materyal</th><td colspan="3">${mat}</td></tr>
        </table>
        <p><b>Öğretimsel Amaç (Kısa Dönemli Hedef):</b> ${goal}</p>
        <h3>1. Öğretim Süreci (5 Aşamalı Ders İşlenişi)</h3>
        <table>
          <tr><th style="width:24%">Aşama</th><th>Uygulama Basamakları</th></tr>
          <tr><td><b>1. Dikkat Çekme &amp; Hazırlık</b></td><td>Çeldiricisiz ortam hazırlanır, materyaller yerleştirilir ve öğrencinin hazırbulunuşluğu sağlanır.</td></tr>
          <tr><td><b>2. Güdüleme &amp; Hedef Paylaşımı</b></td><td>Becerinin günlük yaşamdaki işlevi kısaca açıklanır ve kazanılacak pekiştireç hatırlatılır.</td></tr>
          <tr><td><b>3. Model Olma (Sunu)</b></td><td>${met} ilkelerine göre öğretmen beceriyi adım adım sesli düşünerek modeller.</td></tr>
          <tr><td><b>4. Rehberli Uygulama</b></td><td>İpucu hiyerarşisiyle (sözel/görsel/fiziksel) öğrenciye deneme fırsatı verilir; doğru tepkiler anında pekiştirilir.</td></tr>
          <tr><td><b>5. Bağımsız Uygulama &amp; Değerlendirme</b></td><td>İpuçları silikleştirilerek öğrencinin bağımsız performansı aşağıdaki 10 denemelik çizelgeye işlenir.</td></tr>
        </table>
        <h3>2. BÖP Performans Kayıt Çizelgesi (+: Bağımsız · İ: İpucuyla · −: Yanlış/Tepkisiz)</h3>
        <table><tr><th>Değerlendirme Tarih / Oturum</th>${trials}</tr><tr><td>1. Hafta</td>${blanks}</tr><tr><td>2. Hafta</td>${blanks}</tr><tr><td>3. Hafta</td>${blanks}</tr><tr><td>4. Hafta</td>${blanks}</tr></table>`);
    };

    loadLevel('ortaokul');
  });
})();
