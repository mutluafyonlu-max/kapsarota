/* KapsaRota BEP Pro Ekler: 1) Alt Kademeden Kazanım Al, 2) 8'li Özel Eğitim Veri Takibi (ADÖ, Beceri Analizi, Sıklık, Süre, Gecikme, Aralık, ABC, İpucu) + Grafik + Yazdır */
(function () {
  if (window.__krBepProEklerLoaded) return;
  window.__krBepProEklerLoaded = true;

  const VT_KEY = 'kr_bep_veri_takibi_v1';
  const ALT_KEY = 'kr_bep_alt_kazanim_v1';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function loadVT() { try { return JSON.parse(localStorage.getItem(VT_KEY) || '[]'); } catch { return []; } }
  function saveVT(list) { try { localStorage.setItem(VT_KEY, JSON.stringify(list)); } catch {} }

  function loadAlt() { try { return JSON.parse(localStorage.getItem(ALT_KEY) || '[]'); } catch { return []; } }
  function saveAlt(list) { try { localStorage.setItem(ALT_KEY, JSON.stringify(list)); } catch {} }

  const GRADE_FILES = {
    '0': 'bep-data-okuloncesi.json',
    '1': 'bep-data-ilkokul.json',
    '2': 'bep-data-ilkokul.json',
    '3': 'bep-data-ilkokul.json',
    '4': 'bep-data-ilkokul.json',
    '5': 'bep-data-ortaokul.json',
    '6': 'bep-data-ortaokul.json',
    '7': 'bep-data-ortaokul.json',
    '8': 'bep-data-ortaokul.json',
    '9': 'bep-data-lise.json',
    '10': 'bep-data-lise.json',
    '11': 'bep-data-lise.json',
    '12': 'bep-data-lise.json'
  };
  const fileCache = {};

  async function fetchGradeData(grade) {
    const file = GRADE_FILES[grade] || 'bep-data-ilkokul.json';
    if (!fileCache[file]) {
      const r = await fetch(file);
      if(!r.ok) throw new Error('Kazanım dosyası yüklenemedi.');
      fileCache[file] = await r.json();
    }
    return fileCache[file][grade] || {};
  }

  function init() {
    const main = document.querySelector('main') || document.body;
    if (!main || document.getElementById('krBepProEklerHub')) return;

    const style = document.createElement('style');
    style.textContent = [
      '#krBepProEklerHub{margin:24px auto;max-width:1120px;background:#fff;border:1.5px solid #e2d5e0;border-radius:16px;box-shadow:0 8px 26px rgba(72,19,50,.06);overflow:hidden;font-family:inherit;}',
      '#krBepProEklerHub .kbp-head{background:linear-gradient(135deg,#481332,#761c4c);color:#fff;padding:18px 20px;}',
      '#krBepProEklerHub .kbp-head h2{margin:0 0 4px;font-size:19px;color:#fff;}',
      '#krBepProEklerHub .kbp-head p{margin:0;font-size:13px;opacity:.92;}',
      '#krBepProEklerHub .kbp-tabs{display:flex;flex-wrap:wrap;gap:8px;padding:12px 16px;background:#faf5f8;border-bottom:1px solid #e8dce5;}',
      '#krBepProEklerHub .kbp-tab{padding:8px 14px;border-radius:10px;border:1px solid #d9c3d1;background:#fff;color:#481332;font-size:13px;font-weight:700;cursor:pointer;}',
      '#krBepProEklerHub .kbp-tab.active{background:#761c4c;color:#fff;border-color:#761c4c;}',
      '#krBepProEklerHub .kbp-body{padding:18px 20px;}',
      '#krBepProEklerHub .kbp-pane{display:none;}',
      '#krBepProEklerHub .kbp-pane.active{display:block;}',
      '#krBepProEklerHub .kbp-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:8px;margin-bottom:10px;}',
      '#krBepProEklerHub input, #krBepProEklerHub select, #krBepProEklerHub textarea{padding:7px 10px;border:1px solid #d9c3d1;border-radius:8px;font-size:13px;font-family:inherit;width:100%;box-sizing:border-box;}',
      '#krBepProEklerHub .kbp-btn{padding:8px 14px;border-radius:9px;border:none;background:#761c4c;color:#fff;font-size:13px;font-weight:700;cursor:pointer;}',
      '#krBepProEklerHub .kbp-btn.sec{background:#fff;color:#761c4c;border:1px solid #761c4c;}',
      '#krBepProEklerHub .kbp-list{max-height:260px;overflow-y:auto;border:1px solid #ece3ea;border-radius:10px;padding:8px;background:#fcfafc;margin:10px 0;}',
      '#krBepProEklerHub .kbp-item{display:flex;align-items:flex-start;gap:8px;padding:6px 8px;border-bottom:1px dashed #ebe1e8;font-size:13px;}',
      '#krBepProEklerHub .kbp-item:last-child{border-bottom:none;}',
      '#krBepProEklerHub table{width:100%;border-collapse:collapse;font-size:12.5px;margin-top:10px;}',
      '#krBepProEklerHub th, #krBepProEklerHub td{border:1px solid #e6dbe3;padding:7px 8px;text-align:left;}',
      '#krBepProEklerHub th{background:#faf5f8;color:#481332;}'
    ].join('');
    document.head.appendChild(style);

    const box = document.createElement('section');
    box.id = 'krBepProEklerHub';
    box.innerHTML =
      '<div class="kbp-head">' +
        '<h2>⭐ BEP Pro Uzman Modülleri: Alt Kademeden Kazanım Al &amp; 8\'li Veri Takibi (ABC / ADÖ)</h2>' +
        '<p>BEP öğrencinin kayıtlı olduğu sınıfa değil, yapabildiği düzeye göre yazılır. Alt kademeden kazanım ekleyin ve oturum oturum davranışsal veri + grafik raporu oluşturun.</p>' +
      '</div>' +
      '<div class="kbp-tabs">' +
        '<button type="button" class="kbp-tab active" data-kbp-tab="alt">⬇️ Alt Kademeden Kazanım Al</button>' +
        '<button type="button" class="kbp-tab" data-kbp-tab="veri">📈 8\'li Veri Takibi (ADÖ · Beceri Analizi · ABC · Grafik)</button>' +
        '<div style="margin-left:auto;display:flex;flex-wrap:wrap;gap:6px;align-items:center;">' +
          '<span id="kbpCloudState" style="font-size:11.5px;color:#5c5161;"></span>' +
          '<button type="button" class="kbp-btn" id="kbpCloudSaveBtn" style="padding:6px 10px;font-size:12px;">Kazanım listesini buluta kaydet</button>' +
          '<button type="button" class="kbp-btn sec" id="kbpCloudLoadBtn" style="padding:6px 10px;font-size:12px;">Bulut listesini yükle</button>' +
        '</div>' +
        '<small>Kazanım listesi buluta gönderilebilir. Öğrenci ve oturum verileri bu işlemle gönderilmez.</small>' +
      '</div>' +
      '<div class="kbp-body">' +

        /* TAB 1: ALT KADEMEDEN KAZANIM AL */
        '<div class="kbp-pane active" data-kbp-pane="alt">' +
          '<div class="kbp-grid">' +
            '<select id="kbpAltGrade">' +
              '<option value="0">Okul Öncesi (Hazırlık)</option>' +
              '<option value="1" selected>1. Sınıf</option>' +
              '<option value="2">2. Sınıf</option>' +
              '<option value="3">3. Sınıf</option>' +
              '<option value="4">4. Sınıf</option>' +
              '<option value="5">5. Sınıf</option>' +
              '<option value="6">6. Sınıf</option>' +
              '<option value="7">7. Sınıf</option>' +
              '<option value="8">8. Sınıf</option>' +
              '<option value="9">9. Sınıf</option>' +
              '<option value="10">10. Sınıf</option>' +
              '<option value="11">11. Sınıf</option>' +
              '<option value="12">12. Sınıf</option>' +
            '</select>' +
            '<select id="kbpAltCourse"><option value="">Ders yükleniyor...</option></select>' +
            '<input id="kbpAltSearch" placeholder="Kazanım ara (ör. toplama, okuma)..." />' +
          '</div>' +
          '<div id="kbpAltList" class="kbp-list">Ders seçin...</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">' +
            '<button type="button" class="kbp-btn" id="kbpAltCopyBtn">📋 Seçili Alt Kademe Kazanımlarını Kopyala</button>' +
            '<button type="button" class="kbp-btn sec" id="kbpAltPrintBtn">🖨️ Alt Kademe BEP Ek Listesini Yazdır</button>' +
            '<button type="button" class="kbp-btn sec" id="kbpAltClearBtn">🗑️ Seçimi Temizle</button>' +
            '<span id="kbpAltStatus" style="font-size:12.5px;color:#166534;font-weight:700;"></span>' +
          '</div>' +
          '<div id="kbpAltSelectedBox" style="margin-top:10px;font-size:12.5px;color:#3d2b3f;"></div>' +
        '</div>' +

        /* TAB 2: 8'Lİ VERİ TAKİBİ */
        '<div class="kbp-pane" data-kbp-pane="veri">' +
          '<div class="kbp-grid">' +
            '<input id="kbpVtStudent" placeholder="Öğrenci Adı / Kodu (ör. OGR-3A-01)" />' +
            '<input id="kbpVtGoal" placeholder="Hedef Davranış / Beceri (ör. Tek basamaklı toplama)" />' +
            '<select id="kbpVtType">' +
              '<option value="ADÖ (Ayrık Denemeler)">🎯 ADÖ — Ayrık Denemeler (% Bağımsız)</option>' +
              '<option value="Beceri Analizi">🪜 Beceri Analizi (% Bağımsız Basamak)</option>' +
              '<option value="Olay (Sıklık)">🔢 Olay / Sıklık Kaydı (Adet)</option>' +
              '<option value="Süre Kaydı">⏱️ Süre Kaydı (Dakika/Saniye)</option>' +
              '<option value="Gecikme Süresi">⏳ Gecikme Süresi (Saniye)</option>' +
              '<option value="Aralık Kaydı">⏲️ Aralık Kaydı (%)</option>' +
              '<option value="ABC Kaydı">🧩 ABC Kaydı (Öncül–Davranış–Sonuç)</option>' +
              '<option value="İpucu Düzeyi">🤝 İpucu Düzeyi Takibi</option>' +
            '</select>' +
            '<input id="kbpVtDate" type="date" />' +
            '<input id="kbpVtValue" type="number" step="0.1" placeholder="Ölçüm Değeri (% veya Adet/Süre)" />' +
            '<input id="kbpVtPrompt" placeholder="İpucu / Not (ör. Sözel ipucu, bağımsız)" />' +
          '</div>' +
          '<div id="kbpAbcRow" style="display:none;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px;margin-bottom:10px;">' +
            '<input id="kbpAbcA" placeholder="A · Öncül (Ne oldu / ortam?)" />' +
            '<input id="kbpAbcB" placeholder="B · Davranış (Gözlenen davranış)" />' +
            '<input id="kbpAbcC" placeholder="C · Sonuç (Hemen ardından ne oldu?)" />' +
          '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px;">' +
            '<button type="button" class="kbp-btn" id="kbpVtAddBtn">➕ Oturum Kaydı Ekle</button>' +
            '<button type="button" class="kbp-btn sec" id="kbpVtPrintBtn">🖨️ Grafikli Veri Takip Raporunu Yazdır / PDF</button>' +
            '<button type="button" class="kbp-btn sec" id="kbpVtClearBtn">🗑️ Kayıtları Temizle</button>' +
          '</div>' +
          '<div id="kbpVtChart" style="margin:10px 0;"></div>' +
          '<div id="kbpVtTableWrap" style="overflow-x:auto;"></div>' +
        '</div>' +

      '</div>';

    main.appendChild(box);

    /* Tab switching */
    box.querySelectorAll('.kbp-tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var t = btn.getAttribute('data-kbp-tab');
        box.querySelectorAll('.kbp-tab').forEach(function (b) { b.classList.toggle('active', b === btn); });
        box.querySelectorAll('.kbp-pane').forEach(function (p) { p.classList.toggle('active', p.getAttribute('data-kbp-pane') === t); });
      });
    });

    /* --- ALT KADEMEDEN KAZANIM AL --- */
    var currentCourseItems = [];
    async function loadAltCourses() {
      var gr = document.getElementById('kbpAltGrade').value;
      var courseSel = document.getElementById('kbpAltCourse');
      courseSel.innerHTML = '<option value="">Yükleniyor...</option>';
      try {
        var gObj = await fetchGradeData(gr);
        var courses = Object.keys(gObj);
        if (!courses.length) {
          courseSel.innerHTML = '<option value="">Bu kademede ders bulunamadı</option>';
          document.getElementById('kbpAltList').textContent = 'Kazanım bulunamadı.';
          return;
        }
        courseSel.innerHTML = courses.map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + ' (' + (gObj[c] || []).length + ')</option>'; }).join('');
        renderAltItems(gObj[courses[0]] || []);
      } catch (_) {
        courseSel.innerHTML = '<option value="">Veri yüklenemedi</option>';
      }
    }

    function renderAltItems(items) {
      currentCourseItems = items || [];
      var q = (document.getElementById('kbpAltSearch').value || '').trim().toLowerCase();
      var gr = document.getElementById('kbpAltGrade').value;
      var course = document.getElementById('kbpAltCourse').value;
      var selected = loadAlt();
      var selSet = new Set(selected.map(function (x) { return x.id; }));
      var filtered = currentCourseItems.filter(function (it) {
        var txt = (Array.isArray(it) ? (it[0] + ' ' + it[1] + ' ' + (it[2] || '')) : String(it)).toLowerCase();
        return !q || txt.indexOf(q) !== -1;
      });
      var listEl = document.getElementById('kbpAltList');
      if (!filtered.length) { listEl.textContent = 'Eşleşen kazanım bulunamadı.'; return; }
      listEl.innerHTML = filtered.map(function (it, idx) {
        var topic = Array.isArray(it) ? it[1] : String(it);
        var kda = Array.isArray(it) && it[2] ? it[2] : '';
        var id = gr + '|' + course + '|' + topic;
        return '<label class="kbp-item" style="cursor:pointer;">' +
          '<input type="checkbox" class="kbp-alt-chk" data-id="' + esc(id) + '" data-topic="' + esc(topic) + '" data-kda="' + esc(kda) + '"' + (selSet.has(id) ? ' checked' : '') + ' style="width:auto;margin-top:3px;" />' +
          '<span><strong>' + esc(topic) + '</strong>' + (kda ? '<br><small style="color:#5c5161;">' + esc(kda) + '</small>' : '') + '</span>' +
        '</label>';
      }).join('');

      listEl.querySelectorAll('.kbp-alt-chk').forEach(function (chk) {
        chk.addEventListener('change', function () {
          var arr = loadAlt();
          var id = chk.getAttribute('data-id');
          if (chk.checked) {
            if (!arr.some(function (x) { return x.id === id; })) {
              arr.push({ id: id, grade: gr, course: course, topic: chk.getAttribute('data-topic'), kda: chk.getAttribute('data-kda') });
            }
          } else {
            arr = arr.filter(function (x) { return x.id !== id; });
          }
          saveAlt(arr);
          renderAltSelected();
        });
      });
    }

    function renderAltSelected() {
      var arr = loadAlt();
      var el = document.getElementById('kbpAltSelectedBox');
      if (!arr.length) { el.innerHTML = '<em>Henüz alt kademe kazanımı seçilmedi.</em>'; return; }
      el.innerHTML = '<strong>Seçili Alt Kademe Kazanımları (' + arr.length + '):</strong><ul style="margin:6px 0 0;padding-left:18px;">' +
        arr.map(function (x) { return '<li>[' + esc(x.grade === '0' ? 'Okul Öncesi' : x.grade + '. Sınıf') + ' · ' + esc(x.course) + '] <strong>' + esc(x.topic) + '</strong>' + (x.kda ? ' — ' + esc(x.kda) : '') + '</li>'; }).join('') +
      '</ul>';
    }

    document.getElementById('kbpAltGrade').addEventListener('change', loadAltCourses);
    document.getElementById('kbpAltCourse').addEventListener('change', async function () {
      var gr = document.getElementById('kbpAltGrade').value;
      var c = document.getElementById('kbpAltCourse').value;
      var gObj = await fetchGradeData(gr);
      renderAltItems(gObj[c] || []);
    });
    document.getElementById('kbpAltSearch').addEventListener('input', function () { renderAltItems(currentCourseItems); });
    document.getElementById('kbpAltCopyBtn').addEventListener('click', function () {
      var arr = loadAlt();
      if (!arr.length) return alert('Önce en az bir alt kademe kazanımı seçin.');
      var txt = arr.map(function (x, i) { return (i + 1) + '. [' + (x.grade === '0' ? 'Okul Öncesi' : x.grade + '. Sınıf') + ' - ' + x.course + '] ' + x.topic + (x.kda ? ' | KDA: ' + x.kda : ''); }).join('\n');
      if (navigator.clipboard) navigator.clipboard.writeText(txt);
      document.getElementById('kbpAltStatus').textContent = '✅ ' + arr.length + ' kazanım panoya kopyalandı.';
    });
    document.getElementById('kbpAltPrintBtn').addEventListener('click', function () {
      var arr = loadAlt();
      if (!arr.length) return alert('Önce en az bir alt kademe kazanımı seçin.');
      var w = window.open('', '_blank');
      if (!w) return;
      w.document.write('<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>Alt Kademe BEP Kazanım Listesi</title><style>body{font-family:Segoe UI,Arial,sans-serif;padding:24px;color:#222;}h1{color:#481332;font-size:18px;}table{width:100%;border-collapse:collapse;font-size:12.5px;}th,td{border:1px solid #ccc;padding:7px;text-align:left;}th{background:#f7eef3;}</style></head><body><h1>KapsaRota · Alt Kademe BEP Performans &amp; Kazanım Ek Listesi</h1><table><thead><tr><th>#</th><th>Kademe / Ders</th><th>Uzun Dönemli Amaç (UDA)</th><th>Kısa Dönemli Amaç (KDA)</th></tr></thead><tbody>' +
        arr.map(function (x, i) { return '<tr><td>' + (i + 1) + '</td><td>' + esc((x.grade === '0' ? 'Okul Öncesi' : x.grade + '. Sınıf') + ' · ' + x.course) + '</td><td>' + esc(x.topic) + '</td><td>' + esc(x.kda) + '</td></tr>'; }).join('') +
      '</tbody></table><script>window.print();<\/script></body></html>');
      w.document.close();
    });
    document.getElementById('kbpAltClearBtn').addEventListener('click', function () {
      saveAlt([]);
      renderAltSelected();
      renderAltItems(currentCourseItems);
    });

    loadAltCourses();
    renderAltSelected();

    /* --- 8'Lİ VERİ TAKİBİ --- */
    document.getElementById('kbpVtDate').value = new Date().toISOString().slice(0, 10);
    document.getElementById('kbpVtType').addEventListener('change', function () {
      var isAbc = this.value === 'ABC Kaydı';
      document.getElementById('kbpAbcRow').style.display = isAbc ? 'grid' : 'none';
    });

    function renderVT() {
      var list = loadVT();
      var chartEl = document.getElementById('kbpVtChart');
      var tblEl = document.getElementById('kbpVtTableWrap');
      if (!list.length) {
        chartEl.innerHTML = '';
        tblEl.innerHTML = '<p style="font-size:13px;color:#6d5b73;">Henüz oturum verisi yok. Yukarıdan bir kayıt türü seçip ilk oturum verisini ekleyin.</p>';
        return;
      }
      /* SVG Line Chart — tek öğrenci + tek ölçüm türü (birim karışmasını önler) */
      var allNum = list.filter(function (r) { return r.type !== 'ABC Kaydı' && r.value !== '' && r.value != null && !isNaN(Number(r.value)); });
      var latestNum = allNum.length ? allNum[allNum.length - 1] : null;
      var numList = latestNum
        ? allNum.filter(function (r) { return r.student === latestNum.student && r.type === latestNum.type; }).slice(-12)
        : [];
      if (numList.length >= 2) {
        var maxV = Math.max.apply(null, numList.map(function (r) { return Number(r.value); }).concat([100]));
        var w = 640, h = 150, pad = 28;
        var pts = numList.map(function (r, idx) {
          var x = pad + (idx * (w - pad * 2)) / (numList.length - 1);
          var y = h - pad - ((Number(r.value) / (maxV || 1)) * (h - pad * 2));
          return { x: x, y: y, r: r };
        });
        var poly = pts.map(function (p) { return p.x.toFixed(1) + ',' + p.y.toFixed(1); }).join(' ');
        chartEl.innerHTML = '<div style="padding:10px;border:1px solid #e6dbe3;border-radius:10px;background:#fcfafc;"><strong style="font-size:12.5px;color:#481332;display:block;margin-bottom:6px;">📈 Oturum Gelişim Grafiği — ' + esc(latestNum.student) + ' · ' + esc(latestNum.type) + ' (Son ' + numList.length + ' Ölçüm)</strong>' +
          '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;max-width:680px;height:auto;display:block;">' +
            '<line x1="' + pad + '" y1="' + (h - pad) + '" x2="' + (w - pad) + '" y2="' + (h - pad) + '" stroke="#d9c3d1" stroke-width="1"/>' +
            '<polyline fill="none" stroke="#761c4c" stroke-width="2.5" points="' + poly + '"/>' +
            pts.map(function (p) {
              return '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="4" fill="#761c4c"/>' +
                '<text x="' + p.x.toFixed(1) + '" y="' + (p.y - 8).toFixed(1) + '" text-anchor="middle" font-size="10" fill="#481332" font-weight="700">' + esc(p.r.value) + '</text>' +
                '<text x="' + p.x.toFixed(1) + '" y="' + (h - 8) + '" text-anchor="middle" font-size="9" fill="#6d5b73">' + esc((p.r.date || '').slice(5)) + '</text>';
            }).join('') +
          '</svg></div>';
      } else {
        chartEl.innerHTML = '';
      }

      tblEl.innerHTML = '<table><thead><tr><th>Tarih</th><th>Öğrenci</th><th>Kayıt Türü</th><th>Hedef / Beceri</th><th>Değer / ABC</th><th>İpucu / Not</th></tr></thead><tbody>' +
        list.slice().reverse().map(function (r) {
          var valTxt = r.type === 'ABC Kaydı'
            ? ('A: ' + esc(r.abcA) + ' | B: ' + esc(r.abcB) + ' | C: ' + esc(r.abcC))
            : esc(r.value);
          return '<tr><td>' + esc(r.date) + '</td><td>' + esc(r.student) + '</td><td>' + esc(r.type) + '</td><td>' + esc(r.goal) + '</td><td>' + valTxt + '</td><td>' + esc(r.prompt) + '</td></tr>';
        }).join('') +
      '</tbody></table>';
    }

    document.getElementById('kbpVtAddBtn').addEventListener('click', function () {
      var student = (document.getElementById('kbpVtStudent').value || '').trim();
      var goal = (document.getElementById('kbpVtGoal').value || '').trim();
      if (!student || !goal) return alert('Öğrenci adı/kodu ve hedef davranış/beceri alanlarını doldurun.');
      var type = document.getElementById('kbpVtType').value;
      var rec = {
        date: document.getElementById('kbpVtDate').value || new Date().toISOString().slice(0, 10),
        student: student,
        goal: goal,
        type: type,
        value: document.getElementById('kbpVtValue').value,
        prompt: document.getElementById('kbpVtPrompt').value.trim(),
        abcA: document.getElementById('kbpAbcA').value.trim(),
        abcB: document.getElementById('kbpAbcB').value.trim(),
        abcC: document.getElementById('kbpAbcC').value.trim()
      };
      var list = loadVT();
      list.push(rec);
      saveVT(list);
      document.getElementById('kbpVtValue').value = '';
      document.getElementById('kbpVtPrompt').value = '';
      document.getElementById('kbpAbcA').value = '';
      document.getElementById('kbpAbcB').value = '';
      document.getElementById('kbpAbcC').value = '';
      renderVT();
    });

    document.getElementById('kbpVtPrintBtn').addEventListener('click', function () {
      var list = loadVT();
      if (!list.length) return alert('Yazdırılacak oturum verisi bulunmuyor.');
      var w = window.open('', '_blank');
      if (!w) return;
      w.document.write('<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>Özel Eğitim Veri Takip Raporu</title><style>body{font-family:Segoe UI,Arial,sans-serif;padding:24px;color:#222;}h1{color:#481332;font-size:18px;}table{width:100%;border-collapse:collapse;font-size:12px;margin-top:12px;}th,td{border:1px solid #ccc;padding:6px;text-align:left;}th{background:#f7eef3;}</style></head><body><h1>KapsaRota · Özel Eğitim 8\'li Davranışsal Veri Takip Raporu</h1>' +
        document.getElementById('kbpVtChart').innerHTML +
        document.getElementById('kbpVtTableWrap').innerHTML +
        '<script>window.print();<\/script></body></html>');
      w.document.close();
    });

    document.getElementById('kbpVtClearBtn').addEventListener('click', function () {
      if (!confirm('Tüm yerel veri takip kayıtları silinsin mi?')) return;
      saveVT([]);
      renderVT();
    });

    renderVT();

    /* --- BEP PRO BULUT SENKRONİZASYONU --- */
    async function getBepSb() {
      if (window.__krBepSb) return window.__krBepSb;
      if (!window.KAPSA_AUTH) {
        await new Promise(function (res) { var s = document.createElement('script'); s.src = 'auth-config.js'; s.onload = res; s.onerror = res; document.head.appendChild(s); });
      }
      if (!window.supabase) {
        await new Promise(function (res) { var s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'; s.onload = res; s.onerror = res; document.head.appendChild(s); });
      }
      if (!window.KAPSA_AUTH || !window.supabase) return null;
      window.__krBepSb = window.supabase.createClient(window.KAPSA_AUTH.url, window.KAPSA_AUTH.publishableKey);
      return window.__krBepSb;
    }

    // Rebuild selections from the bundled catalogue. Never upload free text or VT records.
    async function catalogueSelections(list) {
      if (!Array.isArray(list)) return [];
      var result = [], seen = new Set();
      for (var entry of list.slice(0, 100)) {
        if (!entry || !Object.prototype.hasOwnProperty.call(GRADE_FILES, entry.grade)) continue;
        var grade = String(entry.grade), data = await fetchGradeData(grade);
        if (!Object.prototype.hasOwnProperty.call(data, entry.course)) continue;
        var items = data[entry.course];
        if (!Array.isArray(items)) continue;
        var item = items.find(function (x) { return Array.isArray(x) && x[1] === entry.topic; });
        if (!item) continue;
        var id = grade + '|' + entry.course + '|' + item[1];
        if (seen.has(id)) continue;
        seen.add(id);
        result.push({ id: id, grade: grade, course: entry.course, topic: item[1], kda: item[2] || '' });
      }
      return result;
    }

    document.getElementById('kbpCloudSaveBtn').addEventListener('click', async function () {
      var st = document.getElementById('kbpCloudState');
      if (!confirm('Seçili katalog kazanımları hesabınızın bulut alanına gönderilecek. Öğrenci ve oturum kayıtları gönderilmeyecek. Devam edilsin mi?')) return;
      st.textContent = 'Kaydediliyor...';
      try {
        var alt = await catalogueSelections(loadAlt());
        if (!alt.length) { st.textContent = 'Kaydedilecek katalog kazanımı yok.'; return; }
        var sb = await getBepSb();
        if (!sb) { st.textContent = 'Bulut bağlantısı yok.'; return; }
        var uRes = await sb.auth.getUser();
        var user = uRes && uRes.data && uRes.data.user;
        if (!user) { st.textContent = 'Önce üye girişi yapın.'; return; }
        var payload = { alt: alt, updatedAt: new Date().toISOString() };
        var res = await sb.from('kapsarota_user_sync_v1').upsert({
          user_id: user.id, module: 'bep_catalog_v2', payload: payload, updated_at: payload.updatedAt
        }, { onConflict: 'user_id,module' });
        if (res.error) throw res.error;
        st.textContent = 'Katalog listesi kaydedildi (' + alt.length + ').';
      } catch (err) {
        st.textContent = 'Kayıt tamamlanamadı. Bağlantı ve hesap yetkisini kontrol edin.';
      }
    });

    document.getElementById('kbpCloudLoadBtn').addEventListener('click', async function () {
      var st = document.getElementById('kbpCloudState');
      st.textContent = 'Yükleniyor...';
      try {
        var sb = await getBepSb();
        if (!sb) { st.textContent = 'Bulut bağlantısı yok.'; return; }
        var uRes = await sb.auth.getUser();
        var user = uRes && uRes.data && uRes.data.user;
        if (!user) { st.textContent = 'Önce üye girişi yapın.'; return; }
        var res = await sb.from('kapsarota_user_sync_v1').select('payload').eq('user_id', user.id).eq('module', 'bep_catalog_v2').maybeSingle();
        if (res.error) throw res.error;
        if (!res.data || !res.data.payload) {
          if (!confirm('Eski BEP yedeği kontrol edilsin mi? Eski yedek öğrenci ve oturum verileri içerebilir.')) { st.textContent = 'Yükleme iptal edildi.'; return; }
          var old = await sb.from('kapsarota_user_sync_v1').select('payload').eq('user_id', user.id).eq('module', 'bep').maybeSingle();
          if (old.error) throw old.error;
          var legacy = old.data && old.data.payload || user.user_metadata && user.user_metadata.kr_bep_pro_sync_v1;
          if (!legacy) { st.textContent = 'Bulut yedeği bulunamadı.'; return; }
          var legacyAlt = await catalogueSelections(legacy.alt);
          if (legacyAlt.length && confirm('Yerel kazanım seçimleri eski yedekteki katalog seçimleriyle değiştirilsin mi?')) {
            saveAlt(legacyAlt); renderAltSelected(); renderAltItems(currentCourseItems);
          }
          if (Array.isArray(legacy.vt) && legacy.vt.length && confirm('Eski yedekteki oturum kayıtları mevcut yerel oturum kayıtlarının yerine yüklensin mi?')) {
            saveVT(legacy.vt); renderVT();
          }
          st.textContent = 'Eski yedek kontrol edildi.';
          return;
        }
        var alt = await catalogueSelections(res.data.payload.alt);
        if (!alt.length) { st.textContent = 'Geçerli katalog kazanımı bulunamadı.'; return; }
        if (!confirm('Yerel kazanım seçimi bulut listesiyle değiştirilsin mi? Oturum kayıtları korunur.')) { st.textContent = 'Yükleme iptal edildi.'; return; }
        saveAlt(alt); renderAltSelected(); renderAltItems(currentCourseItems);
        st.textContent = 'Katalog listesi yüklendi (' + alt.length + ').';
      } catch (err) {
        st.textContent = 'Yükleme tamamlanamadı. Bağlantı ve hesap yetkisini kontrol edin.';
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
