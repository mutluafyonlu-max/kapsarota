/* KapsaRota Ortak Toplu Sınıf & Öğrenci İçe Aktarma Modülü (%100 Tarayıcı İçi / KVKK Uyumlu)
 * Desteklenen formatlar: PDF (pdf.js), Tarama/Fotoğraf OCR (Tesseract.js), Word (.docx - mammoth.js), Excel/CSV (SheetJS), Manuel Ekleme
 * Hem kr-pdr-store.js (360° PDR) hem kr_kocluk_ogrenciler_v1 (Pro Koçluk) depolarına otomatik senkronize eder.
 */
(function (global) {
  'use strict';

  const COACH_KEY = 'kr_kocluk_ogrenciler_v1';

  const CDN = {
    pdfjs: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
    pdfWorker: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js',
    tesseract: 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js',
    mammoth: 'https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.8.0/mammoth.browser.min.js',
    xlsx: 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'
  };

  const loadedScripts = {};
  function loadScript(url) {
    if (loadedScripts[url]) return loadedScripts[url];
    loadedScripts[url] = new Promise(function (resolve, reject) {
      const s = document.createElement('script');
      s.src = url;
      s.async = true;
      s.onload = resolve;
      s.onerror = function () { reject(new Error('Kütüphane yüklenemedi: ' + url)); };
      document.head.appendChild(s);
    });
    return loadedScripts[url];
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function normClass(raw) {
    const t = String(raw || '').trim().toUpperCase();
    const m = t.match(/\b(1[0-2]|[1-9])\s*[\/\-\.\s]\s*([A-ZÇĞİÖŞÜ])\b/) || t.match(/^(1[0-2]|[1-9])([A-ZÇĞİÖŞÜ])$/);
    if (m) return m[1] + '/' + m[2];
    const m2 = t.match(/\b(1[0-2]|[1-9])\.\s*SINIF\s*([A-ZÇĞİÖŞÜ])?/i);
    if (m2) return m2[2] ? (m2[1] + '/' + m2[2]) : (m2[1] + '/A');
    return t || 'GENEL';
  }

  function extractGrade(cls) {
    const m = String(cls || '').match(/(1[0-2]|[1-9])/);
    return m ? Number(m[1]) : 8;
  }

  function cleanName(raw) {
    return String(raw || '')
      .replace(/^[\d\.\)\-\s]+/, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function isLikelyHeaderOrNoise(line) {
    const up = line.toUpperCase();
    if (line.length < 4 || line.length > 90) return true;
    if (/^(S\.?NO|SIRA|OKUL\s*NO|AD\s*SOYAD|ADI\s*SOYADI|ÖĞRENCİ|CİNSİYET|T\.?C\.?|İMZA|AÇIKLAMA|TOPLAM|MÜDÜR|REHBER|TARİH|SAYFA|E-OKUL|T\.C\.|MİLLİ EĞİTİM)/i.test(up)) return true;
    if (/^\d+$/.test(line.replace(/\s/g, ''))) return true;
    return false;
  }

  function parseTextToStudents(text, fallbackClass) {
    const lines = String(text || '').split(/\r?\n/).map(function (l) { return l.replace(/\s+/g, ' ').trim(); }).filter(Boolean);
    let currentClass = normClass(fallbackClass || '8/A');
    const results = [];
    const seen = new Set();

    lines.forEach(function (line) {
      const alias=line.match(/^(?:(1[0-2]|[1-9])[\/-]([A-Z])(?:\s+-\s+|[;,\s]+))?(?:(\d{1,5})(?:\s+-\s+|[;,\s]+))?([A-ZÖĞİÜŞÇ][A-ZÖĞİÜŞÇ0-9_-]*-\d{1,6})$/i);
      if(alias){
        const cls=alias[1]?alias[1]+'/'+alias[2].toUpperCase():currentClass;
        const key=(cls+'|'+alias[4]).toLowerCase();
        if(!seen.has(key))results.push({className:cls,grade:extractGrade(cls),name:alias[4],schoolNo:alias[3]||''});
        seen.add(key);return;
      }
      // Satırda belirgin şube başlığı var mı? (örn: "8/A SINIFI", "Sınıf: 6/B", "10-C")
      const clsHeader = line.match(/(?:SINIF|ŞUBE|SUBE)?\s*:?\s*\b(1[0-2]|[1-9])\s*[\/\-\.]\s*([A-ZÇĞİÖŞÜ])\b/i);
      if (clsHeader && line.length <= 42 && !/[a-zçğıöşü]{3,}\s+[a-zçğıöşü]{3,}/.test(line.replace(/sınıf|şube|listesi|öğrenci|risk/gi, ''))) {
        currentClass = clsHeader[1] + '/' + clsHeader[2].toUpperCase();
        return;
      }

      if (isLikelyHeaderOrNoise(line)) return;

      // Satır içi şube + no + ad soyad ayrıştırma
      let rowClass = currentClass;
      let rest = line;
      const inlineCls = rest.match(/\b(1[0-2]|[1-9])\s*[\/\-\.]\s*([A-ZÇĞİÖŞÜ])\b/);
      if (inlineCls) {
        rowClass = inlineCls[1] + '/' + inlineCls[2].toUpperCase();
        rest = rest.replace(inlineCls[0], ' ').trim();
      }

      let schoolNo = '';
      const noMatch = rest.match(/(?:^|\s)(\d{1,5})(?:\s*[\-\.\)\t\|]\s*|\s+)/);
      if (noMatch) {
        schoolNo = noMatch[1];
        rest = rest.replace(noMatch[0], ' ').trim();
      }

      // Tire, tab veya dikey çizgiyle ayrılmış ad soyad
      rest = rest.replace(/[\|\t;]+/g, ' ').replace(/\s*-\s*/g, ' ').trim();
      // Sondaki cinsiyet/puan/risk kelimelerini temizle
      rest = rest.replace(/\b(ERKEK|KIZ|E|K|YÜKSEK|ORTA|DÜŞÜK)\b$/i, '').trim();
      const name = cleanName(rest);

      // En az 2 kelime ve harf içermeli
      const words = name.split(' ').filter(function (w) { return /[A-Za-zÇĞİÖŞÜçğıöşü]{2,}/.test(w); });
      if (words.length < 2) return;

      const finalName = words.slice(0, 4).join(' ');
      const key = (rowClass + '|' + finalName).toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);

      results.push({
        className: rowClass,
        grade: extractGrade(rowClass),
        schoolNo: schoolNo,
        name: finalName
      });
    });

    return results;
  }

  async function parsePDF(file, fallbackClass, onStatus) {
    onStatus('PDF motoru yükleniyor...');
    if (!global.pdfjsLib) {
      await loadScript(CDN.pdfjs);
      global.pdfjsLib.GlobalWorkerOptions.workerSrc = CDN.pdfWorker;
    }
    const buf = await file.arrayBuffer();
    const pdf = await global.pdfjsLib.getDocument({ data: buf }).promise;
    let fullText = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      onStatus('PDF okunuyor: Sayfa ' + i + ' / ' + pdf.numPages + '...');
      const page = await pdf.getPage(i);
      const tc = await page.getTextContent();
      // Y koordinatına göre satırları birleştir
      const rows = {};
      tc.items.forEach(function (it) {
        const y = Math.round((it.transform && it.transform[5]) || 0);
        const bucket = Math.round(y / 6) * 6;
        if (!rows[bucket]) rows[bucket] = [];
        rows[bucket].push({ x: (it.transform && it.transform[4]) || 0, str: it.str || '' });
      });
      const sortedYs = Object.keys(rows).map(Number).sort(function (a, b) { return b - a; });
      sortedYs.forEach(function (y) {
        const line = rows[y].sort(function (a, b) { return a.x - b.x; }).map(function (r) { return r.str; }).join(' ').trim();
        if (line) fullText += line + '\n';
      });
    }
    return parseTextToStudents(fullText, fallbackClass);
  }

  async function parseImageOCR(file, fallbackClass, onStatus) {
    onStatus('Türkçe OCR motoru hazırlanıyor (ilk seferde birkaç saniye sürebilir)...');
    if (!global.Tesseract) {
      await loadScript(CDN.tesseract);
    }
    const res = await global.Tesseract.recognize(file, 'tur', {
      logger: function (m) {
        if (m && m.status === 'recognizing text') {
          onStatus('Tarama / fotoğraf okunuyor: %' + Math.round((m.progress || 0) * 100));
        }
      }
    });
    const text = (res && res.data && res.data.text) ? res.data.text : '';
    return parseTextToStudents(text, fallbackClass);
  }

  async function parseDocx(file, fallbackClass, onStatus) {
    onStatus('Word (.docx) dosyası okunuyor...');
    if (!global.mammoth) {
      await loadScript(CDN.mammoth);
    }
    const buf = await file.arrayBuffer();
    const res = await global.mammoth.extractRawText({ arrayBuffer: buf });
    return parseTextToStudents(res && res.value ? res.value : '', fallbackClass);
  }

  async function parseExcel(file, fallbackClass, onStatus) {
    onStatus('Excel / CSV dosyası okunuyor...');
    if (!global.XLSX) {
      await loadScript(CDN.xlsx);
    }
    const buf = await file.arrayBuffer();
    const wb = global.XLSX.read(buf, { type: 'array' });
    const list = [];
    const seen = new Set();
    wb.SheetNames.forEach(function (sheetName) {
      const ws = wb.Sheets[sheetName];
      const rows = global.XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
      let sheetClass = normClass(sheetName);
      if (sheetClass === 'GENEL' || /^SAYFA|^SHEET/i.test(sheetName)) sheetClass = normClass(fallbackClass || '8/A');
      rows.forEach(function (r) {
        const cells = r.map(function (c) { return String(c == null ? '' : c).trim(); }).filter(Boolean);
        if (!cells.length) return;
        const joined = cells.join(' | ');
        const parsed = parseTextToStudents(joined, sheetClass);
        parsed.forEach(function (st) {
          const k = (st.className + '|' + st.name).toLowerCase();
          if (!seen.has(k)) { seen.add(k); list.push(st); }
        });
      });
    });
    return list;
  }

  async function saveToAllStores(students) {
    if (!students || !students.length) return 0;

    // 1) Pro Koçluk deposu (kr_kocluk_ogrenciler_v1)
    try {
      let existing = [];
      try {
        const raw = localStorage.getItem(COACH_KEY);
        if (raw) {
          const p = JSON.parse(raw);
          if (Array.isArray(p)) existing = p;
        }
      } catch (_) {}

      students.forEach(function (st) {
        const keyName = st.name.toLowerCase();
        const keyCls = normClass(st.className);
        const found = existing.find(function (x) {
          return String(x.name || '').toLowerCase() === keyName && normClass(x.className) === keyCls;
        });
        if (!found) {
          existing.push({
            id: 'imp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
            name: st.name,
            className: keyCls,
            schoolNo: st.schoolNo || '',
            parentPhone: '',
            needLevel: 'Yok / Genel',
            risk: 'Yok',
            written: '',
            trial: '',
            meetings: [],
            updatedAt: new Date().toISOString()
          });
        }
      });
      localStorage.setItem(COACH_KEY, JSON.stringify(existing));
    } catch (err) {throw err;}

    // Only an explicit, local copy of class and synthetic code. Never transfer notes.
    if(global.KapsaPdrStore&&confirm('Kurgusal kod ve şubeleri bu tarayıcının 360° listesine de eklemek ister misiniz?')){
      await global.KapsaPdrStore.upsertStudents(students.map(st=>({className:normClass(st.className),name:st.name})));
    }

    const classes = Array.from(new Set(students.map(function (s) { return s.className; }))).sort();
    global.dispatchEvent(new CustomEvent('kr:studentsImported', {
      detail: { count: students.length, classes: classes, students: students }
    }));
    return students.length;
  }

  function injectStyles() {
    if (document.getElementById('kr-importer-style')) return;
    const st = document.createElement('style');
    st.id = 'kr-importer-style';
    st.textContent = [
      '.kri-card{background:#fffcfd;border:1.5px solid #e4c7d8;border-radius:16px;padding:16px 18px;margin:14px 0;box-shadow:0 4px 16px rgba(72,19,50,.05);}',
      '.kri-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;}',
      '.kri-title{margin:0;font-size:16px;font-weight:800;color:#481332;display:flex;align-items:center;gap:8px;}',
      '.kri-badge{font-size:11.5px;font-weight:700;padding:3px 9px;border-radius:999px;background:#faeef4;color:#761c4c;border:1px solid #e4c7d8;}',
      '.kri-tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;}',
      '.kri-tab{padding:7px 12px;border-radius:999px;border:1px solid #d9c3d1;background:#fff;color:#481332;font-size:12.5px;font-weight:700;cursor:pointer;transition:.15s;}',
      '.kri-tab.active{background:#761c4c;color:#fff;border-color:#761c4c;}',
      '.kri-drop{border:2px dashed #d3b3c6;border-radius:12px;padding:16px;text-align:center;background:#fff;cursor:pointer;transition:.15s;}',
      '.kri-drop:hover{border-color:#761c4c;background:#fdf7fa;}',
      '.kri-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin-bottom:8px;}',
      '.kri-inp{width:100%;padding:8px 10px;border:1px solid #d9c3d1;border-radius:8px;font-size:13px;background:#fff;color:#2b2030;box-sizing:border-box;}',
      '.kri-btn{padding:8px 14px;border-radius:9px;border:1px solid #761c4c;background:#761c4c;color:#fff;font-size:13px;font-weight:700;cursor:pointer;}',
      '.kri-btn.sec{background:#fff;color:#761c4c;}',
      '.kri-btn:hover{opacity:.92;}',
      '.kri-status{font-size:12.5px;font-weight:600;color:#5c5161;margin-top:8px;min-height:18px;}',
      '.kri-preview{margin-top:12px;border-top:1px solid #e8dce4;padding-top:12px;}',
      '.kri-table-wrap{max-height:240px;overflow:auto;border:1px solid #e8dce4;border-radius:10px;background:#fff;}',
      '.kri-table{width:100%;border-collapse:collapse;font-size:12.5px;}',
      '.kri-table th,.kri-table td{padding:6px 8px;border-bottom:1px solid #f1e6ed;text-align:left;}',
      '.kri-table th{background:#faeef4;color:#481332;position:sticky;top:0;}',
      '.kri-roster{margin-top:14px;border-top:1px solid #e8dce4;padding-top:12px;}',
      '.kri-pills{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;}',
      '.kri-pill{padding:5px 10px;border-radius:999px;border:1px solid #d9c3d1;background:#fff;color:#481332;font-size:12px;font-weight:700;cursor:pointer;}',
      '.kri-pill.active{background:#481332;color:#fff;border-color:#481332;}',
      '.kri-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:8px;}',
      '.kri-st{background:#fff;border:1px solid #e8dce4;border-radius:10px;padding:10px;display:flex;flex-direction:column;gap:6px;}',
      '.kri-st-acts{display:flex;flex-wrap:wrap;gap:5px;}',
      '.kri-st-acts a{font-size:11.5px;font-weight:700;padding:4px 8px;border-radius:7px;text-decoration:none;border:1px solid #e4c7d8;background:#faeef4;color:#481332;}',
      '.kri-st-acts a.primary{background:#761c4c;color:#fff;border-color:#761c4c;}'
    ].join('');
    document.head.appendChild(st);
  }

  function mount(containerId, opts) {
    const root = document.getElementById(containerId);
    if (!root) return;
    injectStyles();
    opts = opts || {};
    const showRoster = opts.showRoster !== false;
    const uid = 'kri_' + Math.random().toString(36).slice(2, 7);

    root.innerHTML =
      '<div class="kri-card">' +
        '<div class="kri-head">' +
          '<h3 class="kri-title">📥 ' + esc(opts.title || 'Toplu Sınıf & Öğrenci Listesi Yükle (PDF / Tarama / Word / Manuel)') + '</h3>' +
          '<span class="kri-badge">🔒 %100 Tarayıcı İçi (KVKK)</span>' +
        '</div>' +
        '<div class="kri-tabs">' +
          '<button type="button" class="kri-tab active" data-tab="file">📄 PDF / Tarama (OCR) / Word (.docx) / Excel</button>' +
          '<button type="button" class="kri-tab" data-tab="manual">✍️ Manuel / Toplu Yapıştır</button>' +
        '</div>' +
        '<div id="' + uid + '_tab_file">' +
          '<div class="kri-row" style="margin-bottom:10px;">' +
            '<div><label style="font-size:11.5px;font-weight:700;color:#5c5161;display:block;margin-bottom:3px;">Varsayılan Şube (dosyada şube yoksa)</label>' +
            '<input id="' + uid + '_defCls" class="kri-inp" value="8/A" placeholder="Örn: 8/A, 6/B, 10/C" /></div>' +
            '<div style="grid-column:span 2;display:flex;align-items:flex-end;">' +
              '<label class="kri-drop" style="width:100%;padding:10px 14px;display:block;">' +
                '<input id="' + uid + '_file" type="file" accept=".pdf,.docx,.xlsx,.xls,.csv,image/*" style="display:none;" />' +
                '<strong style="color:#761c4c;font-size:13px;">📂 Dosya Seçin (PDF, Taranmış Fotoğraf JPG/PNG, Word .docx, Excel .xlsx)</strong>' +
                '<div style="font-size:11.5px;color:#5c5161;margin-top:2px;">Yalnızca kurgusal liste kullanın. Gerçek e-Okul kayıtlarını yüklemeyin. Önizlemede ad yerine OGR-01 gibi örnek kodlar girin.</div>' +
              '</label>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div id="' + uid + '_tab_manual" style="display:none;">' +
          '<div class="kri-row">' +
            '<input id="' + uid + '_mCls" class="kri-inp" placeholder="Şube (örn. 8/A)" value="8/A" />' +
            '<input id="' + uid + '_mNo" class="kri-inp" placeholder="Örnek numara" />' +
            '<input id="' + uid + '_mName" class="kri-inp" placeholder="Kurgusal kod (OGR-01)" />' +
            '<button type="button" id="' + uid + '_mAddOne" class="kri-btn">+ Tek Ekle</button>' +
          '</div>' +
          '<textarea id="' + uid + '_mBulk" class="kri-inp" rows="3" placeholder="Toplu yapıştır (her satıra bir öğrenci — örn:&#10;8/A - 104 - OGR-01&#10;8/A - 112 - OGR-02&#10;8/B - 205 - OGR-03)"></textarea>' +
          '<div style="margin-top:6px;display:flex;gap:8px;flex-wrap:wrap;">' +
            '<button type="button" id="' + uid + '_mParseBulk" class="kri-btn sec">📋 Yapıştırılan Listeyi Ayrıştır</button>' +
          '</div>' +
        '</div>' +
        '<div id="' + uid + '_status" class="kri-status"></div>' +
        '<div id="' + uid + '_preview" class="kri-preview" style="display:none;">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">' +
            '<strong id="' + uid + '_prevTitle" style="color:#481332;font-size:13.5px;"></strong>' +
            '<div style="display:flex;gap:6px;">' +
              '<button type="button" id="' + uid + '_clearPrev" class="kri-btn sec">Temizle</button>' +
              '<button type="button" id="' + uid + '_saveAll" class="kri-btn">✅ Tüm Sınıfları Kaydet &amp; Listeye Aktar</button>' +
            '</div>' +
          '</div>' +
          '<div class="kri-table-wrap"><table class="kri-table"><thead><tr><th>Şube</th><th>No</th><th>Kurgusal kod</th><th></th></tr></thead><tbody id="' + uid + '_tbody"></tbody></table></div>' +
        '</div>' +
        (showRoster ? '<div id="' + uid + '_roster" class="kri-roster" style="display:none;"></div>' : '') +
      '</div>';

    let staged = [];
    let activeRosterCls = 'ALL';

    const $ = function (s) { return document.getElementById(uid + '_' + s); };
    const setStatus = function (msg, isErr) {
      const el = $('status');
      if (!el) return;
      el.style.color = isErr ? '#b91c1c' : '#5c5161';
      el.textContent = msg;
    };

    // Sekme geçişi
    root.querySelectorAll('.kri-tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        root.querySelectorAll('.kri-tab').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        const t = btn.getAttribute('data-tab');
        $('tab_file').style.display = t === 'file' ? '' : 'none';
        $('tab_manual').style.display = t === 'manual' ? '' : 'none';
      });
    });

    function renderPreview() {
      const box = $('preview');
      if (!staged.length) {
        box.style.display = 'none';
        return;
      }
      box.style.display = '';
      const clsCount = new Set(staged.map(function (s) { return s.className; })).size;
      $('prevTitle').textContent = 'Önizleme: ' + staged.length + ' öğrenci (' + clsCount + ' şube) tespit edildi';
      $('tbody').innerHTML = staged.map(function (s, idx) {
        return '<tr>' +
          '<td><input class="kri-inp" data-idx="' + idx + '" data-f="className" value="' + esc(s.className) + '" style="padding:3px 6px;width:72px;" /></td>' +
          '<td><input class="kri-inp" data-idx="' + idx + '" data-f="schoolNo" value="' + esc(s.schoolNo || '') + '" style="padding:3px 6px;width:64px;" /></td>' +
          '<td><input class="kri-inp" data-idx="' + idx + '" data-f="name" value="' + esc(s.name) + '" style="padding:3px 6px;" /></td>' +
          '<td><button type="button" data-del="' + idx + '" style="border:none;background:none;color:#b91c1c;cursor:pointer;font-weight:700;">✕</button></td>' +
        '</tr>';
      }).join('');

      $('tbody').querySelectorAll('input').forEach(function (inp) {
        inp.addEventListener('change', function () {
          const i = Number(inp.getAttribute('data-idx'));
          const f = inp.getAttribute('data-f');
          if (staged[i]) staged[i][f] = f === 'className' ? normClass(inp.value) : inp.value.trim();
        });
      });
      $('tbody').querySelectorAll('button[data-del]').forEach(function (b) {
        b.addEventListener('click', function () {
          staged.splice(Number(b.getAttribute('data-del')), 1);
          renderPreview();
        });
      });
    }

    // Dosya seçimi
    $('file').addEventListener('change', async function (e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const fallbackCls = $('defCls').value || '8/A';
      const ext = (file.name.split('.').pop() || '').toLowerCase();
      try {
        let parsed = [];
        if (ext === 'pdf') {
          parsed = await parsePDF(file, fallbackCls, setStatus);
        } else if (ext === 'docx') {
          parsed = await parseDocx(file, fallbackCls, setStatus);
        } else if (ext === 'xlsx' || ext === 'xls' || ext === 'csv') {
          parsed = await parseExcel(file, fallbackCls, setStatus);
        } else if (/^(jpg|jpeg|png|webp|bmp|gif)$/.test(ext) || (file.type && file.type.startsWith('image/'))) {
          parsed = await parseImageOCR(file, fallbackCls, setStatus);
        } else {
          setStatus('Desteklenmeyen dosya türü. PDF, JPG/PNG, Word (.docx) veya Excel (.xlsx) seçin.', true);
          return;
        }
        if (!parsed.length) {
          setStatus('Dosyadan öğrenci adı ayrıştırılamadı. Görüntü netliğini kontrol edin veya "Manuel / Toplu Yapıştır" sekmesini kullanın.', true);
        } else {
          staged = staged.concat(parsed);
          setStatus('✓ ' + parsed.length + ' öğrenci başarıyla okundu. Aşağıdan kontrol edip "Tüm Sınıfları Kaydet" butonuna basın.');
          renderPreview();
        }
      } catch (err) {
        setStatus('Okuma hatası: ' + (err && err.message ? err.message : String(err)), true);
      }
      e.target.value = '';
    });

    // Manuel tek ekle
    $('mAddOne').addEventListener('click', function () {
      const name = $('mName').value.trim();
      if (!name) { setStatus('Kurgusal öğrenci kodunu yazın.', true); return; }
      const cls = normClass($('mCls').value || '8/A');
      staged.push({ className: cls, grade: extractGrade(cls), schoolNo: $('mNo').value.trim(), name: name });
      $('mName').value = '';
      $('mNo').value = '';
      setStatus('✓ ' + name + ' (' + cls + ') önizlemeye eklendi.');
      renderPreview();
    });

    // Toplu yapıştır
    $('mParseBulk').addEventListener('click', function () {
      const raw = $('mBulk').value;
      const parsed = parseTextToStudents(raw, $('mCls').value || '8/A');
      if (!parsed.length) { setStatus('Ayrıştırılacak geçerli öğrenci satırı bulunamadı.', true); return; }
      staged = staged.concat(parsed);
      $('mBulk').value = '';
      setStatus('✓ ' + parsed.length + ' öğrenci ayrıştırıldı. Kaydetmek için aşağıdaki butona basın.');
      renderPreview();
    });

    $('clearPrev').addEventListener('click', function () {
      staged = [];
      renderPreview();
      setStatus('Önizleme temizlendi.');
    });

    $('saveAll').addEventListener('click', async function () {
      if (!staged.length) return;
      if(staged.some(s=>!(/^(?=.*[A-Za-zÖĞİÇÜŞöğiçüş])(?=.*\d)[A-Za-zÖĞİÇÜŞöğiçüş0-9_-]{2,32}$/.test(s.name))||/\d{10}/.test(s.name))){
        setStatus('Önizlemede gerçek ad yerine OGR-01 biçiminde kurgusal kod kullanın.');return;
      }
      let n;
      try{n=await saveToAllStores(staged);}catch(_){setStatus('Yerel listeye yazılamadı. Tarayıcı depolamasını kontrol edin.',true);return;}
      staged = [];
      renderPreview();
      setStatus(n+' örnek kayıt yerel listeye eklendi.');
      if (showRoster) renderRoster();
    });

    function renderRoster() {
      const box = $('roster');
      if (!box) return;
      let list = [];
      try {
        const raw = localStorage.getItem(COACH_KEY);
        if (raw) {
          const p = JSON.parse(raw);
          if (Array.isArray(p)) list = p;
        }
      } catch (_) {}

      if (!list.length) {
        box.style.display = 'none';
        return;
      }
      box.style.display = '';
      const classes = Array.from(new Set(list.map(function (s) { return normClass(s.className); }))).sort();
      const filtered = activeRosterCls === 'ALL' ? list : list.filter(function (s) { return normClass(s.className) === activeRosterCls; });

      box.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px;">' +
          '<strong style="color:#481332;font-size:13.5px;">📚 Kayıtlı Sınıf &amp; Öğrenci Listesi (' + list.length + ' öğrenci)</strong>' +
          '<a href="pdr-ogrenci-merkezi.html" style="font-size:12px;font-weight:700;color:#761c4c;">360° PDR Merkezinde Yönet →</a>' +
        '</div>' +
        '<div class="kri-pills">' +
          '<button type="button" class="kri-pill' + (activeRosterCls === 'ALL' ? ' active' : '') + '" data-cls="ALL">Tümü (' + list.length + ')</button>' +
          classes.map(function (c) {
            const cnt = list.filter(function (s) { return normClass(s.className) === c; }).length;
            return '<button type="button" class="kri-pill' + (activeRosterCls === c ? ' active' : '') + '" data-cls="' + esc(c) + '">' + esc(c) + ' (' + cnt + ')</button>';
          }).join('') +
        '</div>' +
        '<div class="kri-grid">' +
          filtered.slice(0, 24).map(function (s) {
            return '<div class="kri-st">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
                '<strong style="font-size:13px;color:#2b2030;">' + esc(s.name) + '</strong>' +
                '<span class="kri-badge">' + esc(normClass(s.className)) + '</span>' +
              '</div>' +
              '<div class="kri-st-acts">' +
                '<a class="primary" href="profesyonel-egitim-koclugu.html">📅 Koçluk &amp; Program</a>' +
                '<a href="pdr-ogrenci-merkezi.html">🗂️ Görüşme / 360°</a>' +
                '<a href="otomatik-bep-olusturucu.html">🧩 BEP</a>' +
              '</div>' +
            '</div>';
          }).join('') +
        '</div>' +
        (filtered.length > 24 ? '<div style="font-size:12px;color:#5c5161;margin-top:8px;">+' + (filtered.length - 24) + ' öğrenci daha var. Tam liste için 360° PDR Merkezi veya Pro Koçluk ekranını açın.</div>' : '');

      box.querySelectorAll('.kri-pill').forEach(function (b) {
        b.addEventListener('click', function () {
          activeRosterCls = b.getAttribute('data-cls');
          renderRoster();
        });
      });
    }

    if (showRoster) {
      renderRoster();
      global.addEventListener('kr:studentsImported', renderRoster);
    }
  }

  global.KRListImporter = {
    readAcademicRows: async function(file,onStatus) {
      onStatus('Excel / CSV okunuyor...');
      if(/\.csv$/i.test(file.name)){
        const input=new TextDecoder().decode(await file.arrayBuffer()).replace(/^\uFEFF/,'');
        const first=input.split(/\r?\n/,1)[0];
        const sep=first.includes(';')?';':first.includes('\t')?'\t':',';
        const rows=[];let row=[],field='',quoted=false;
        for(let i=0;i<input.length;i++){
          const ch=input[i];
          if(ch==='"'){
            if(quoted&&input[i+1]==='"'){field+='"';i++;}
            else quoted=!quoted;
          }else if(!quoted&&ch===sep){row.push(field);field='';}
          else if(!quoted&&(ch==='\n'||ch==='\r')){
            if(ch==='\r'&&input[i+1]==='\n')i++;
            row.push(field);if(row.some(x=>x.trim()))rows.push(row);row=[];field='';
          }else field+=ch;
        }
        if(quoted)throw Error('CSV dosyasında kapanmamış tırnak var.');
        row.push(field);if(row.some(x=>x.trim()))rows.push(row);
        return rows;
      }
      if (!global.XLSX) await loadScript(CDN.xlsx);
      const wb=global.XLSX.read(await file.arrayBuffer(),{type:'array',raw:true});
      const result=[];
      for(const name of wb.SheetNames){
        const rows=global.XLSX.utils.sheet_to_json(wb.Sheets[name],{header:1,defval:'',raw:false});
        if(!rows.length)continue;
        if(result.length && JSON.stringify(result[0])!==JSON.stringify(rows[0]))throw Error('Excel sayfalarında aynı sütun başlıklarını kullanın.');
        result.push(...(result.length?rows.slice(1):rows));
      }
      return result;
    },
    readAcademicList: async function(file,group,onStatus) {
      if(/\.pdf$/i.test(file.name)) {
        const rows=await parsePDF(file,group,onStatus);
        if(!rows.length)throw Error('PDF metni okunamadı. Taranmış sayfaları fotoğraf olarak yükleyin.');
        return rows;
      }
      if(/\.docx$/i.test(file.name))return parseDocx(file,group,onStatus);
      if(/^image\/(jpeg|png|webp)$/.test(file.type))return parseImageOCR(file,group,onStatus);
      throw Error('Desteklenen dosya: PDF, DOCX, Excel, CSV veya fotoğraf.');
    },
    mount: mount,
    parseTextToStudents: parseTextToStudents,
    saveToAllStores: saveToAllStores
  };
})(window);
