/* KapsaRota Pro Koçluk Stüdyosu — Akademik Gelişim, Erken Uyarı & SaaS Workspace Motoru
 * 1) Gerçek Sekme / Workspace geçişi + mobil otomatik kaydırma
 * 2) Hazırlık Aşamasında Yüklü Listeden Öğrenci Seçme + Hızlı Manuel Ekleme
 * 3) Özel Gereksinim Pedagojik Motoru (DEHB -> 25 dk Pomodoro, ÖÖG -> 20 dk, Yüksek Risk -> 20 dk)
 * 4) Branş Bazlı Deneme Girişi, Deneme Gelişim Grafiği & Akademik Düşüş Erken Uyarısı
 * 5) Ders & Konu Bazında Başarı Takibi + Otomatik Çalışma Planı Revizyonu
 * 6) Öğrenci Öz Değerlendirmesi, Hedef-Gerçekleşen Karşılaştırması & Haftalık/Aylık Veli Raporu (PNG + Metin)
 * 7) Tek Tıkla .json Tam Yedek Al / Geri Yükle + Risk Haritası & 360° PDR Ortak Havuz Senkronizasyonu
 */
(function (global) {
  'use strict';

  const COACH_KEY = 'kr_kocluk_ogrenciler_v1';
  const STUDIO_KEY = 'kapsarota_kocluk_studyo_v1';
  const TRACK_KEY = 'kr_akademik_gelisim_v1';
  const AGENDA_KEY_GLOBAL = 'kr_kocluk_ajanda_v1';

  const EXAM_BRANCHES = {
    'LGS': ['Türkçe', 'Matematik', 'Fen Bilimleri', 'İnkılap Tarihi', 'İngilizce', 'Din Kültürü'],
    'YKS': ['TYT Türkçe', 'TYT Matematik', 'TYT Sosyal', 'TYT Fen', 'AYT Matematik / Edebiyat', 'AYT Fen / Sosyal'],
    'KPSS': ['Genel Yetenek (Türkçe)', 'Genel Yetenek (Matematik)', 'Genel Kültür (Tarih)', 'Genel Kültür (Coğ./Vat.)', 'Eğitim Bilimleri', 'ÖABT / Alan']
  };

  function showProToast(msg) {
    let t = document.getElementById('krProToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'krProToast';
      t.style.cssText = 'position:fixed;bottom:20px;right:20px;z-index:9999;background:#481332;color:#fff;padding:10px 16px;border-radius:10px;font-size:13px;font-weight:700;box-shadow:0 8px 24px rgba(0,0,0,.22);opacity:0;transition:opacity .2s;pointer-events:none;max-width:340px;';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.opacity = '1';
    clearTimeout(t._tm);
    t._tm = setTimeout(function () { t.style.opacity = '0'; }, 3000);
  }

  const MEB_TOPICS = {
    'Matematik': ['Çarpanlar ve Katlar (EBOB-EKOK)', 'Üslü İfadeler', 'Kareköklü İfadeler', 'Veri Analizi ve Olasılık', 'Cebirsel İfadeler ve Özdeşlikler', 'Doğrusal Denklemler ve Eğim', 'Üçgenler ve Pisagor', 'Fonksiyonlar', 'Trigonometri', 'Limit - Türev - İntegral'],
    'Türkçe': ['Fiilimsiler', 'Cümlenin Ögeleri', 'Paragrafta Ana Düşünce', 'Sözel Mantık ve Görsel Okuma', 'Yazım ve Noktalama Kuralları', 'Fiilde Çatı ve Cümle Türleri', 'Anlatım Bozuklukları'],
    'Fen Bilimleri': ['Mevsimler ve İklim', 'DNA ve Genetik Kod', 'Basınç (Katı-Sıvı-Gaz)', 'Madde ve Endüstri (Asit-Baz)', 'Basit Makineler', 'Enerji Dönüşümleri', 'Elektrik Yükleri'],
    'İnkılap Tarihi': ['Bir Kahraman Doğuyor', 'Millî Uyanış ve Cepheler', 'Atatürk İlkeleri ve İnkılaplar', 'Lozan ve Dış Politika'],
    'İngilizce': ['Friendship & Teen Life', 'In the Kitchen & On the Phone', 'The Internet & Adventures', 'Science & Natural Forces'],
    'Fizik': ['Kuvvet ve Hareket', 'İş, Güç ve Enerji', 'Elektrik ve Manyetizma', 'Optik ve Dalgalar', 'Çembersel Hareket'],
    'Kimya': ['Atom ve Periyodik Sistem', 'Kimyasal Türler Arası Etkileşimler', 'Mol Kavramı ve Gazlar', 'Asitler, Bazlar ve Denge', 'Organik Kimya'],
    'Biyoloji': ['Hücre ve Organeller', 'Mitoz - Mayoz ve Kalıtım', 'İnsan Fizyolojisi', 'Genden Proteine ve Fotosentez']
  };

  const PEDAGOGY_RULES = {
    'Genel': { blockLen: 40, tip: '' },
    'DEHB': { blockLen: 25, tip: '🧠 DEHB Pedagojik Uyarlaması Aktif: Etüt süresi otomatik 25 dk Pomodoro + 5 dk hareket molasına çekildi.' },
    'OOG': { blockLen: 20, tip: '📖 ÖÖG (Disleksi/Diskalkuli) Uyarlaması Aktif: Etüt süresi 20 dk olarak ayarlandı. Görsel kartlar ve sesli tekrar önerilir.' },
    'RISK': { blockLen: 20, tip: '🛡️ Yüksek Risk / Kaygı Koruması Aktif: Etüt süresi 20 dk düşük baskılı moda çekildi.' },
    'ZEP': { blockLen: 40, tip: '⭐ ZEP / Özel Yetenekli Uyarlaması Aktif: Derinleştirilmiş proje ve üst düzey yeni nesil problem blokları önerilir.' }
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function loadTrackAll() {
    try { return JSON.parse(localStorage.getItem(TRACK_KEY) || '{}') || {}; } catch (_) { return {}; }
  }
  function saveTrackAll(obj) {
    try { localStorage.setItem(TRACK_KEY, JSON.stringify(obj)); } catch (_) {}
  }
  function getActiveStudentKey() {
    const n = (document.getElementById('stName') && document.getElementById('stName').value.trim()) ||
              (document.getElementById('qcName') && document.getElementById('qcName').value.trim()) || 'Genel Öğrenci';
    return n.toLowerCase();
  }
  function getStudentTrack() {
    const all = loadTrackAll();
    const k = getActiveStudentKey();
    if (!all[k]) {
      all[k] = { trials: [], topics: {}, selfEvals: [], targetNet: 75, targetHours: 14, actualHours: 10 };
    }
    return all[k];
  }
  function saveStudentTrack(rec) {
    const all = loadTrackAll();
    all[getActiveStudentKey()] = rec;
    saveTrackAll(all);
  }

  function injectStyles() {
    if (document.getElementById('kr-pro-suite-style')) return;
    const s = document.createElement('style');
    s.id = 'kr-pro-suite-style';
    s.textContent = [
      '.krp-box{background:#fff;border:1.5px solid #e8dce4;border-radius:14px;padding:14px 16px;margin:12px 0;box-shadow:0 4px 14px rgba(72,19,50,.04);}',
      '.krp-title{margin:0 0 8px;font-size:14.5px;font-weight:800;color:#481332;display:flex;align-items:center;gap:8px;flex-wrap:wrap;}',
      '.krp-tip{margin-top:8px;padding:10px 12px;border-radius:10px;background:#faeef4;border:1px solid #e4c7d8;color:#481332;font-size:12.5px;font-weight:600;line-height:1.45;}',
      '.krp-warn{margin-top:10px;padding:12px 14px;border-radius:12px;background:#fef2f2;border:1.5px solid #fca5a5;color:#991b1b;font-size:13px;font-weight:600;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;}',
      '.krp-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;}',
      '.krp-inp{width:100%;padding:7px 9px;border:1px solid #d9c3d1;border-radius:8px;font-size:13px;background:#fff;color:#2b2030;box-sizing:border-box;}',
      '.krp-btn{padding:7px 12px;border-radius:9px;border:1px solid #761c4c;background:#761c4c;color:#fff;font-size:12.5px;font-weight:700;cursor:pointer;}',
      '.krp-btn.sec{background:#fff;color:#761c4c;}',
      '.krp-btn.danger{background:#b91c1c;border-color:#b91c1c;color:#fff;}',
      '.krp-bar-wrap{height:10px;background:#f3e8ef;border-radius:999px;overflow:hidden;margin:6px 0;}',
      '.krp-bar{height:100%;background:linear-gradient(90deg,#761c4c,#b83376);transition:width .25s;}',
      '.krp-branch-tbl{width:100%;border-collapse:collapse;font-size:12.5px;margin-top:8px;}',
      '.krp-branch-tbl th,.krp-branch-tbl td{padding:6px 8px;border-bottom:1px solid #f1e6ed;text-align:left;}',
      '.krp-branch-tbl th{background:#faeef4;color:#481332;}',
      '.krp-branch-tbl input{width:60px;padding:4px 6px;border:1px solid #d9c3d1;border-radius:6px;font-size:12.5px;}',
      '.krp-topic-row{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 8px;border-bottom:1px solid #f5ebf1;font-size:12.5px;}',
      '.krp-pill-st{padding:3px 9px;border-radius:999px;font-size:11.5px;font-weight:700;border:1px solid #d9c3d1;background:#fff;cursor:pointer;}',
      '.krp-pill-st.s0{color:#64748b;} .krp-pill-st.s1{background:#fef3c7;border-color:#f59e0b;color:#92400e;} .krp-pill-st.s2{background:#dcfce7;border-color:#22c55e;color:#166534;}',
      '.krp-kpi-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;margin:10px 0;}',
      '.krp-kpi{background:#fffcfd;border:1px solid #e8dce4;border-radius:12px;padding:10px 12px;}',
      '.krp-modal-bg{position:fixed;inset:0;background:rgba(43,32,48,.5);z-index:9998;display:none;align-items:center;justify-content:center;padding:16px;}',
      '.krp-modal-bg.open{display:flex;}',
      '.krp-modal{background:#fff;border-radius:16px;max-width:420px;width:100%;padding:18px;box-shadow:0 20px 50px rgba(0,0,0,.22);}'
    ].join('');
    document.head.appendChild(s);
  }

  // 1) Workspace Sekme Odaklama & Mobil Otomatik Kaydırma
  function enhanceWorkspaceTabs() {
    const tabBtns = document.querySelectorAll('.kr-tab-btn');
    const regPanel = document.getElementById('krCoachRegPanel');
    const impPanel = document.getElementById('krCoachListImporter');

    function applyFocus(tabId, shouldScroll) {
      const isProfile = tabId === 'ders-programi';
      if (regPanel) regPanel.style.display = isProfile ? '' : 'none';
      if (impPanel) impPanel.style.display = isProfile ? '' : 'none';
      if (shouldScroll) {
        const target = document.getElementById('view-' + tabId);
        if (target) setTimeout(function () { target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 40);
      }
    }

    tabBtns.forEach(function (btn) {
      btn.addEventListener('click', function () { applyFocus(btn.getAttribute('data-tab'), true); });
    });
  }

  // 2) Risk Haritası & 360° PDR Ortak Öğrenci Havuzunu Otomatik Senkronize Et
  async function syncUnifiedStudentPool() {
    if (!global.KRPDRStore || typeof global.KRPDRStore.getAll !== 'function') return;
    try {
      const pdrList = await global.KRPDRStore.getAll();
      if (!Array.isArray(pdrList) || !pdrList.length) return;
      let coachList = [];
      try {
        const raw = localStorage.getItem(COACH_KEY);
        if (raw) { const p = JSON.parse(raw); if (Array.isArray(p)) coachList = p; }
      } catch (_) {}

      let added = 0;
      pdrList.forEach(function (ps) {
        const name = String(ps.name || '').trim();
        const cls = String(ps.className || 'GENEL').trim().toUpperCase();
        if (!name) return;
        const exists = coachList.some(function (cs) {
          return String(cs.name || '').trim().toLowerCase() === name.toLowerCase() &&
                 String(cs.className || '').trim().toUpperCase() === cls;
        });
        if (!exists) {
          // Gizlilik Sınırı: Hassas PDR / 5395 / Risk detayları ve görüşme notları koçluk ekranına AKTARILMAZ.
          coachList.push({
            id: ps.id || ('pdr_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)),
            name: name, className: cls, schoolNo: ps.schoolNo || '', parentPhone: '',
            needLevel: 'Yok / Genel',
            risk: 'Yok',
            written: '', trial: '', meetings: [],
            updatedAt: new Date().toISOString()
          });
          added++;
        }
      });

      if (added > 0) {
        localStorage.setItem(COACH_KEY, JSON.stringify(coachList));
        global.dispatchEvent(new CustomEvent('kr:studentsImported', { detail: { count: added } }));
      }
    } catch (_) {}
  }

  // 3) Hazırlık Aşamasında Yüklü Listeden Öğrenci Seçme + Hızlı Manuel Ekleme + Pedagoji Motoru (Tab 1)
  function mountPrepStudentPickerAndPedagogy() {
    const view1 = document.getElementById('view-ders-programi');
    if (!view1 || document.getElementById('krPrepPickerBox')) return;

    const box = document.createElement('div');
    box.id = 'krPrepPickerBox';
    box.className = 'krp-box';
    box.innerHTML =
      '<div class="krp-title">🎓 Hazırlık: Yüklü Listeden Öğrenci Seç veya Manuel Ekle &amp; Pedagojik Uyarlama</div>' +
      '<div class="krp-grid" style="margin-bottom:8px;">' +
        '<div><label style="font-size:12px;font-weight:700;color:#5c5161;display:block;margin-bottom:3px;">Yüklü Sınıf/Öğrenci Listesinden Seç</label>' +
          '<select id="krPrepStudentSel" class="krp-inp"><option value="">-- Listeden öğrenci seçin --</option></select>' +
        '</div>' +
        '<div><label style="font-size:12px;font-weight:700;color:#5c5161;display:block;margin-bottom:3px;">Özel Gereksinim / PDR Uyarlaması</label>' +
          '<select id="krPedagogySel" class="krp-inp">' +
            '<option value="Genel">Genel / Standart (40 dk Etüt)</option>' +
            '<option value="DEHB">DEHB — Dikkat Eksikliği (25 dk Pomodoro)</option>' +
            '<option value="OOG">ÖÖG — Disleksi / Diskalkuli (20 dk Kısa Blok)</option>' +
            '<option value="RISK">Yüksek Risk / Sınav Kaygısı (20 dk Düşük Baskı)</option>' +
            '<option value="ZEP">ZEP / BİLSEM — Özel Yetenekli (40 dk Derinleştirme)</option>' +
          '</select>' +
        '</div>' +
      '</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding-top:8px;border-top:1px solid #f3e8ef;">' +
        '<input id="krQuickAddCls" class="krp-inp" style="width:90px;" placeholder="Şube (8/A)" value="8/A" />' +
        '<input id="krQuickAddName" class="krp-inp" style="flex:1;min-width:170px;" placeholder="Manuel yeni öğrenci adı soyadı..." />' +
        '<button type="button" id="krQuickAddBtn" class="krp-btn">+ Manuel Ekle &amp; Seç</button>' +
      '</div>' +
      '<div id="krPedagogyTip" class="krp-tip" style="display:none;"></div>';

    view1.insertBefore(box, view1.firstChild);

    function refreshPicker() {
      const sel = document.getElementById('krPrepStudentSel');
      if (!sel) return;
      let list = [];
      try { list = JSON.parse(localStorage.getItem(COACH_KEY) || '[]'); } catch (_) {}
      if (!Array.isArray(list)) list = [];
      sel.innerHTML = '<option value="">-- Yüklü listeden öğrenci seçin (' + list.length + ' kayıt) --</option>' +
        list.map(function (s, idx) {
          return '<option value="' + idx + '">' + esc((s.className || 'GENEL') + ' · ' + s.name + (s.risk && s.risk !== 'Yok' ? ' [' + s.risk + ']' : '')) + '</option>';
        }).join('');
    }
    refreshPicker();
    global.addEventListener('kr:studentsImported', refreshPicker);

    document.getElementById('krPrepStudentSel').addEventListener('change', function (e) {
      let list = [];
      try { list = JSON.parse(localStorage.getItem(COACH_KEY) || '[]'); } catch (_) {}
      const st = list[Number(e.target.value)];
      if (!st) return;
      const label = st.name + (st.className ? ' (' + st.className + ')' : '');
      const stName = document.getElementById('stName');
      const qcName = document.getElementById('qcName');
      if (stName) { stName.value = label; stName.dispatchEvent(new Event('change', { bubbles: true })); }
      if (qcName) qcName.value = label;
      const ped = document.getElementById('krPedagogySel');
      if (ped) {
        if (/DEHB/i.test(st.needLevel || '')) ped.value = 'DEHB';
        else if (/ÖÖG|Disleksi/i.test(st.needLevel || '')) ped.value = 'OOG';
        else if (/Yüksek/i.test(st.risk || '')) ped.value = 'RISK';
        else if (/ZEP|BİLSEM/i.test(st.needLevel || '')) ped.value = 'ZEP';
        else ped.value = 'Genel';
        ped.dispatchEvent(new Event('change'));
      }
      global.dispatchEvent(new CustomEvent('kr:activeStudentChanged'));
    });

    document.getElementById('krQuickAddBtn').addEventListener('click', function () {
      const name = (document.getElementById('krQuickAddName').value || '').trim();
      const cls = (document.getElementById('krQuickAddCls').value || '8/A').trim().toUpperCase();
      if (!name) return;
      let list = [];
      try { list = JSON.parse(localStorage.getItem(COACH_KEY) || '[]'); } catch (_) {}
      if (!Array.isArray(list)) list = [];
      list.push({
        id: 'man_' + Date.now(), name: name, className: cls, schoolNo: '', parentPhone: '',
        needLevel: 'Yok / Genel', risk: 'Yok', written: '', trial: '', meetings: [], updatedAt: new Date().toISOString()
      });
      localStorage.setItem(COACH_KEY, JSON.stringify(list));
      document.getElementById('krQuickAddName').value = '';
      global.dispatchEvent(new CustomEvent('kr:studentsImported', { detail: { count: 1 } }));
      const sel = document.getElementById('krPrepStudentSel');
      sel.value = String(list.length - 1);
      sel.dispatchEvent(new Event('change'));
    });

    const pedSel = document.getElementById('krPedagogySel');
    const pedTip = document.getElementById('krPedagogyTip');
    pedSel.addEventListener('change', function () {
      const rule = PEDAGOGY_RULES[pedSel.value] || PEDAGOGY_RULES.Genel;
      const blockLenEl = document.getElementById('stBlockLen');
      if (blockLenEl) {
        if (!Array.from(blockLenEl.options).some(function (o) { return Number(o.value) === rule.blockLen; })) {
          const opt = document.createElement('option');
          opt.value = String(rule.blockLen);
          opt.textContent = rule.blockLen + ' dk (Pedagojik Uyarlama)';
          blockLenEl.appendChild(opt);
        }
        blockLenEl.value = String(rule.blockLen);
        blockLenEl.dispatchEvent(new Event('change', { bubbles: true }));
      }
      if (rule.tip) { pedTip.textContent = rule.tip; pedTip.style.display = ''; }
      else pedTip.style.display = 'none';
    });
  }

  // 4) Tek Veri Kaynağı: Üst Hızlı Çubuk ile KPI Kartlarını Eşitle
  function syncQuickBarWithKpis() {
    const kpiQ = document.getElementById('kpiQuestionTarget') || document.getElementById('kpiWeeklyQuestions');
    const kpiDone = document.getElementById('kpiCompletion') || document.getElementById('kpiPlanCompletion');
    const qcGoal = document.getElementById('qcGoal');
    const qcDone = document.getElementById('qcDone');
    const qcBar = document.getElementById('qcBar');
    const qcStat = document.getElementById('qcStat');
    if (!qcGoal || !qcDone || !qcBar || !qcStat) return;

    function sync() {
      const qNum = kpiQ ? Number(String(kpiQ.textContent || '').replace(/\D/g, '')) : 0;
      const pctMatch = kpiDone ? String(kpiDone.textContent || '').match(/(\d+)\s*%/) : null;
      if (qNum > 0) {
        qcGoal.value = qNum;
        const pct = pctMatch ? Number(pctMatch[1]) : 0;
        const doneQ = Math.round((qNum * pct) / 100);
        qcDone.value = doneQ;
        qcBar.style.width = pct + '%';
        qcStat.textContent = 'Haftalık hedef tamamlama: %' + pct + ' (' + doneQ + ' / ' + qNum + ' soru)';
      }
    }
    setTimeout(sync, 350);
    document.addEventListener('change', function (e) {
      if (e.target && (e.target.id === 'stBlockLen' || e.target.id === 'stDailyBlocks' || e.target.id === 'stTrack' || e.target.type === 'checkbox')) {
        setTimeout(sync, 120);
      }
    });
  }

  // 5) Otomatik Çalışma Planı Revizyonu Yardımcı Fonksiyonu
  function injectRemediationBlock(label) {
    const planGrid = document.getElementById('planGrid') || document.getElementById('view-calisma-plani');
    if (!planGrid) return;
    const sunCard = Array.from(planGrid.querySelectorAll('.day-col, .day-card, [data-day]')).find(function (el) {
      return /pazar/i.test(el.textContent || '') && !/pazartesi/i.test((el.querySelector('h3,h4,strong,.day-head') || el).textContent || '');
    });
    if (sunCard) {
      const item = document.createElement('div');
      item.className = 'plan-block kr-custom-remediation';
      item.style.cssText = 'margin-top:6px;padding:8px 10px;border-radius:10px;background:#faeef4;border:1.5px solid #761c4c;font-size:12.5px;color:#481332;font-weight:700;';
      item.innerHTML = '🎯 ' + esc(label);
      sunCard.appendChild(item);
    }
  }

  // 6) Tab 3: Branş Bazlı Deneme Girişi, Gelişim Grafiği, Akademik Düşüş Erken Uyarısı & Konu Başarı Takibi
  function mountAcademicTrackingSuite() {
    const view3 = document.getElementById('view-deneme');
    if (!view3 || document.getElementById('krBranchExamBox')) return;

    const subjects = ['Türkçe', 'Matematik', 'Fen Bilimleri', 'İnkılap Tarihi', 'İngilizce', 'Din Kültürü'];
    const box = document.createElement('div');
    box.id = 'krBranchExamBox';
    box.className = 'krp-box';
    box.innerHTML =
      '<div class="krp-title">📊 Akademik Gelişim: Branş Bazlı Deneme, Gelişim Grafiği &amp; Erken Uyarı Sistemi</div>' +
      '<div class="krp-grid" style="margin-bottom:8px;">' +
        '<div><label style="font-size:12px;font-weight:700;color:#5c5161;">Sınav / Hedef Modu</label><select id="krExamModeSel" class="krp-inp"><option value="LGS">LGS (Liseler)</option><option value="YKS">YKS / Lise Ara Sınıf (Üniversiteler)</option><option value="KPSS">KPSS (Atama Puanları)</option></select></div>' +
        '<div><label style="font-size:12px;font-weight:700;color:#5c5161;">Deneme Adı</label><input id="krTrialName" type="text" class="krp-inp" placeholder="Örn: 3. Kurumsal Deneme" /></div>' +
        '<div><label style="font-size:12px;font-weight:700;color:#5c5161;">Hedef Toplam Net</label><input id="krTargetNet" type="number" class="krp-inp" value="75" min="10" max="120" /></div>' +
        '<div><label style="font-size:12px;font-weight:700;color:#5c5161;">Hesaplanan Net</label><input id="krCurrentNet" type="text" class="krp-inp" value="0.00" readonly style="background:#faeef4;font-weight:800;color:#481332;" /></div>' +
      '</div>' +
      '<div class="krp-bar-wrap"><div id="krNetBar" class="krp-bar" style="width:0%;"></div></div>' +
      '<div id="krNetStat" style="font-size:12.5px;font-weight:700;color:#5c5161;margin-bottom:8px;">Branş doğru/yanlışlarını girip "Denemeyi Kaydet" butonuna basın.</div>' +
      '<div style="overflow-x:auto;"><table class="krp-branch-tbl"><thead><tr><th>Ders</th><th>Doğru</th><th>Yanlış</th><th>Boş</th><th>Net</th></tr></thead><tbody>' +
        subjects.map(function (s, i) {
          return '<tr><td><strong>' + esc(s) + '</strong></td>' +
            '<td><input type="number" min="0" max="40" value="0" class="kr-bd" data-i="' + i + '" /></td>' +
            '<td><input type="number" min="0" max="40" value="0" class="kr-by" data-i="' + i + '" /></td>' +
            '<td><input type="number" min="0" max="40" value="0" class="kr-bb" data-i="' + i + '" /></td>' +
            '<td class="kr-bn" id="kr_bn_' + i + '">0.00</td></tr>';
        }).join('') +
      '</tbody></table></div>' +
      '<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">' +
        '<button type="button" id="krSaveTrialBtn" class="krp-btn">📈 Denemeyi Kaydet &amp; Gelişim Grafiğine Ekle</button>' +
        '<span style="font-size:11.5px;color:#5c5161;">(Tek bir sınav sonucundan kesin yargı çıkarılmaz; süreklilik izlenir.)</span>' +
      '</div>' +
      '<div id="krEarlyWarnBox" class="krp-warn" style="display:none;"></div>' +
      '<div style="margin-top:8px;padding:10px 12px;background:#fffcfd;border:1px solid #e8dce4;border-radius:10px;">' +
        '<div style="font-size:12px;font-weight:800;color:#481332;margin-bottom:6px;">🔍 Akademik Düşüş / Hata Nedenlerini Ayır (Çoklu Seçim)</div>' +
        '<div id="krCauseChecks" style="display:flex;flex-wrap:wrap;gap:8px;font-size:12px;color:#2b2030;">' +
          ['Konu eksiği', 'Dikkat hatası', 'Süre problemi', 'İşlem hatası', 'Çalışma planına uyamama', 'Motivasyon sorunu', 'Devamsızlık / okul uyum sorunu'].map(function (c) {
            return '<label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer;"><input type="checkbox" value="' + esc(c) + '" /> ' + esc(c) + '</label>';
          }).join('') +
        '</div>' +
      '</div>' +
      '<div id="krTrialChartWrap" style="margin-top:12px;"></div>' +
      '<div style="margin-top:14px;padding-top:12px;border-top:1px solid #f1e6ed;">' +
        '<div class="krp-title">📚 Ders &amp; Konu Bazında Başarı Takibi + Otomatik Plan Revizyonu (Yığma Yapmadan)</div>' +
        '<div class="krp-grid" style="margin-bottom:8px;">' +
          '<select id="krTopicSubj" class="krp-inp">' + Object.keys(MEB_TOPICS).map(function (k) { return '<option value="' + esc(k) + '">' + esc(k) + '</option>'; }).join('') + '</select>' +
          '<input id="krStudentOwnGoal" class="krp-inp" placeholder="Öğrencinin kendi yeni hafta hedefi (katılım)..." />' +
          '<button type="button" id="krAutoReviseBtn" class="krp-btn sec">🔄 Gerçek Performansa Göre Revize Et</button>' +
        '</div>' +
        '<div id="krTopicProgress" style="font-size:12px;font-weight:700;color:#481332;margin-bottom:6px;"></div>' +
        '<div id="krTopicList" style="max-height:210px;overflow:auto;border:1px solid #f1e6ed;border-radius:10px;"></div>' +
        '<div id="krTopicMsg" style="font-size:12px;font-weight:700;color:#166534;margin-top:6px;"></div>' +
      '</div>';

    view3.insertBefore(box, view3.firstChild);

    function getModeSubjects() {
      const m = (document.getElementById('krExamModeSel') && document.getElementById('krExamModeSel').value) || 'LGS';
      return EXAM_BRANCHES[m] || EXAM_BRANCHES.LGS;
    }

    function renderBranchRows() {
      const tbody = box.querySelector('.krp-branch-tbl tbody');
      if (!tbody) return;
      const subs = getModeSubjects();
      tbody.innerHTML = subs.map(function (s, i) {
        return '<tr><td><strong>' + esc(s) + '</strong></td>' +
          '<td><input type="number" min="0" max="40" value="0" class="kr-bd" data-i="' + i + '" /></td>' +
          '<td><input type="number" min="0" max="40" value="0" class="kr-by" data-i="' + i + '" /></td>' +
          '<td><input type="number" min="0" max="40" value="0" class="kr-bb" data-i="' + i + '" /></td>' +
          '<td class="kr-bn" id="kr_bn_' + i + '">0.00</td></tr>';
      }).join('');
      tbody.querySelectorAll('.kr-bd,.kr-by,.kr-bb').forEach(function (inp) { inp.addEventListener('input', calcNets); });
      calcNets();
    }

    function calcNets() {
      const modeEl = document.getElementById('krExamModeSel');
      const mode = modeEl ? modeEl.value : 'LGS';
      const wrongAnswerDivisor = mode === 'YKS' ? 4 : 3;
      let total = 0;
      const branches = {};
      const subs = getModeSubjects();
      subs.forEach(function (s, i) {
        const dEl = box.querySelector('.kr-bd[data-i="' + i + '"]');
        const yEl = box.querySelector('.kr-by[data-i="' + i + '"]');
        const bEl = box.querySelector('.kr-bb[data-i="' + i + '"]');
        const d = Number(dEl && dEl.value) || 0;
        const y = Number(yEl && yEl.value) || 0;
        const b = Number(bEl && bEl.value) || 0;
        const net = Math.max(0, d - y / wrongAnswerDivisor);
        branches[s] = { d: d, y: y, b: b, net: Number(net.toFixed(2)) };
        total += net;
        const cell = document.getElementById('kr_bn_' + i);
        if (cell) cell.textContent = net.toFixed(2);
      });
      const target = Math.max(1, Number(document.getElementById('krTargetNet').value) || 75);
      const pct = Math.min(100, Math.round((total / target) * 100));
      const diff = Math.max(0, target - total).toFixed(2);
      let estHtml = '';
      if (total > 0) {
        if (mode === 'LGS') {
          const wNet = ((branches['Türkçe'] ? branches['Türkçe'].net : 0) * 4) +
                       ((branches['Matematik'] ? branches['Matematik'].net : 0) * 4) +
                       ((branches['Fen Bilimleri'] ? branches['Fen Bilimleri'].net : 0) * 4) +
                       ((branches['İnkılap Tarihi'] ? branches['İnkılap Tarihi'].net : 0) * 1) +
                       ((branches['İngilizce'] ? branches['İngilizce'].net : 0) * 1) +
                       ((branches['Din Kültürü'] ? branches['Din Kültürü'].net : 0) * 1);
          const lgsEst = Math.min(500, Math.max(190, 190 + (wNet / 270) * 310));
          let band = 'Temel güçlendirme & OBP destekli yerleştirme bandı';
          if (lgsEst >= 465) band = 'Afyonkarahisar Süleyman Demirel Fen Lisesi bandı';
          else if (lgsEst >= 435) band = 'Kamil Miras AL bandı (Fen Lisesi için +' + (465 - lgsEst).toFixed(1) + ' puan)';
          else if (lgsEst >= 405) band = 'Osman Gazi AL bandı (Kamil Miras için +' + (435 - lgsEst).toFixed(1) + ' puan)';
          else if (lgsEst >= 375) band = 'Recep Tayyip Erdoğan AL / Proje AİHL bandı';
          estHtml = '<br><span style="color:#761c4c;">🏫 Tahmini LGS Puanı: <strong>' + lgsEst.toFixed(1) + ' / 500</strong> · ' + band + ' <em style="color:#5c5161;font-weight:500;">(yaklaşık)</em></span>';
        } else if (mode === 'YKS') {
          const yksEst = Math.min(500, Math.max(180, 180 + (total / 120) * 320));
          let uni = 'Ön Lisans / Temel Lisans geliştirme bandı';
          if (yksEst >= 475) uni = 'Tıp / Diş Hekimliği / ODTÜ-İTÜ-Boğaziçi Mühendislik bandı';
          else if (yksEst >= 425) uni = 'Bilgisayar-Elektrik Müh. / Hukuk / Psikoloji bandı';
          else if (yksEst >= 375) uni = 'PDR / Öğretmenlikler / Mimarlık / İşletme-İktisat bandı';
          else if (yksEst >= 325) uni = 'Devlet Üniversitesi Lisans (İİBF / Fen-Edebiyat) bandı';
          estHtml = '<br><span style="color:#761c4c;">🎓 Tahmini YKS (TYT/AYT) Bandı: <strong>' + yksEst.toFixed(1) + ' / 500</strong> · ' + uni + ' <em style="color:#5c5161;font-weight:500;">(OBP hariç yaklaşık)</em></span>';
        } else {
          const kpssEst = Math.min(100, Math.max(50, 50 + (total / 120) * 50));
          let atama = 'Atama eşiği altı — temel konu & hız artırımı gerekli';
          if (kpssEst >= 86) atama = 'B Grubu Memurluk (86+) · PDR (81+) · Sınıf (78+) · Özel Eğitim (74+) atama bandı';
          else if (kpssEst >= 81) atama = 'PDR (81+) · Sınıf Öğrt. (78+) · Özel Eğitim (74+) · Hemşirelik (76+) bandı';
          else if (kpssEst >= 74) atama = 'Özel Eğitim Öğretmenliği (74+) / Sağlık Teknikerliği referans bandı';
          estHtml = '<br><span style="color:#761c4c;">🏛️ Tahmini KPSS (P3/P10) Bandı: <strong>' + kpssEst.toFixed(1) + ' / 100</strong> · ' + atama + ' <em style="color:#5c5161;font-weight:500;">(referans aralığı)</em></span>';
        }
      }
      document.getElementById('krCurrentNet').value = total.toFixed(2);
      document.getElementById('krNetBar').style.width = pct + '%';
      document.getElementById('krNetStat').innerHTML =
        'Hedef Net: <strong>' + target + '</strong> | Güncel Net: <strong>' + total.toFixed(2) + '</strong> (%' + pct + ') — Hedefe Kalan: <strong>' + diff + ' net</strong>' + estHtml;
      return { total: Number(total.toFixed(2)), target: target, mode: mode, branches: branches };
    }
    box.querySelectorAll('.kr-bd,.kr-by,.kr-bb,#krTargetNet').forEach(function (inp) { inp.addEventListener('input', calcNets); });
    const modeSelEl = document.getElementById('krExamModeSel');
    if (modeSelEl) modeSelEl.addEventListener('change', renderBranchRows);

    function getBranchNet(trial, subj) {
      if (!trial || !trial.branches || trial.branches[subj] == null) return 0;
      return typeof trial.branches[subj] === 'object' ? Number(trial.branches[subj].net || 0) : Number(trial.branches[subj] || 0);
    }

    function renderTrialChartAndWarning() {
      const rec = getStudentTrack();
      const trials = rec.trials || [];
      const wrap = document.getElementById('krTrialChartWrap');
      const warn = document.getElementById('krEarlyWarnBox');
      if (!trials.length) {
        wrap.innerHTML = '<div style="font-size:12px;color:#5c5161;">Henüz kayıtlı deneme yok. İlk denemeyi kaydedince gelişim grafiği burada oluşur.</div>';
        warn.style.display = 'none';
        return;
      }
      const w = 520, h = 160, pad = 28;
      const maxVal = Math.max(rec.targetNet || 75, Math.max.apply(null, trials.map(function (t) { return t.total; })), 20);
      const pts = trials.map(function (t, idx) {
        const x = trials.length === 1 ? w / 2 : pad + (idx * (w - pad * 2)) / (trials.length - 1);
        const y = h - pad - (t.total / maxVal) * (h - pad * 2);
        return { x: Math.round(x), y: Math.round(y), t: t };
      });
      const targetY = Math.round(h - pad - ((rec.targetNet || 75) / maxVal) * (h - pad * 2));
      const poly = pts.map(function (p) { return p.x + ',' + p.y; }).join(' ');

      wrap.innerHTML =
        '<div style="font-size:12.5px;font-weight:800;color:#481332;margin-bottom:4px;">📈 Deneme Sınavları Gelişim Grafiği (' + trials.length + ' Deneme)</div>' +
        '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;max-width:560px;height:auto;background:#fffcfd;border:1px solid #e8dce4;border-radius:10px;">' +
          '<line x1="' + pad + '" y1="' + targetY + '" x2="' + (w - pad) + '" y2="' + targetY + '" stroke="#16a34a" stroke-dasharray="5,4" stroke-width="1.5" />' +
          '<text x="' + (w - pad - 65) + '" y="' + (targetY - 4) + '" font-size="10" fill="#166534" font-weight="700">Hedef: ' + (rec.targetNet || 75) + '</text>' +
          (pts.length > 1 ? '<polyline fill="none" stroke="#761c4c" stroke-width="2.5" points="' + poly + '" />' : '') +
          pts.map(function (p) {
            return '<circle cx="' + p.x + '" cy="' + p.y + '" r="4.5" fill="#761c4c" />' +
              '<text x="' + p.x + '" y="' + (p.y - 8) + '" text-anchor="middle" font-size="10.5" fill="#481332" font-weight="700">' + p.t.total + '</text>' +
              '<text x="' + p.x + '" y="' + (h - 8) + '" text-anchor="middle" font-size="9.5" fill="#5c5161">' + esc(p.t.name.slice(0, 10)) + '</text>';
          }).join('') +
        '</svg>';

      // 4.2 Akademik Düşüş Erken Uyarısı: Tek sınavdan kesin yargı çıkarma; süreklilik kontrolü yap
      if (trials.length >= 3) {
        const t1 = trials[trials.length - 3];
        const t2 = trials[trials.length - 2];
        const t3 = trials[trials.length - 1];
        const sustainedDrop = (t2.total < t1.total) && (t3.total < t2.total) && ((t1.total - t3.total) >= 3);
        const droppedSubjs = subjects.filter(function (s) {
          return getBranchNet(t2, s) < getBranchNet(t1, s) && getBranchNet(t3, s) < getBranchNet(t2, s);
        });
        if (sustainedDrop || droppedSubjs.length) {
          const causes = Array.from(box.querySelectorAll('#krCauseChecks input:checked')).map(function (c) { return c.value; });
          warn.style.display = 'flex';
          warn.style.background = '#fef2f2';
          warn.style.borderColor = '#fca5a5';
          warn.style.color = '#991b1b';
          warn.innerHTML =
            '<div><strong>⚠️ Süreklilik Gösteren Akademik Düşüş Uyarısı (3 Deneme Trendi):</strong> ' +
            t1.total + ' → ' + t2.total + ' → <strong>' + t3.total + ' net</strong>' +
            (droppedSubjs.length ? ' · Sürekli düşen dersler: <strong>' + esc(droppedSubjs.join(', ')) + '</strong>' : '') +
            (causes.length ? ' · Seçili nedenler: <em>' + esc(causes.join(', ')) + '</em>' : ' · Yukarıdan düşüş nedenini işaretleyin.') + '</div>' +
            '<button type="button" id="krWarnReviseBtn" class="krp-btn danger">🔄 Planı Gerçek Performansa Göre Revize Et</button>';
          document.getElementById('krWarnReviseBtn').addEventListener('click', function () {
            const targetSubj = droppedSubjs.length ? droppedSubjs[0] : 'Matematik';
            injectRemediationBlock(targetSubj + ' · Sürekli Düşüş Telafisi (Yığma Yapmadan · Dinlenme Korundu)');
            document.getElementById('krTopicMsg').textContent = '✓ ' + targetSubj + ' için dinlenme/tekrar süreleri korunarak revizyon bloğu eklendi!';
          });
          return;
        }
      }
      if (trials.length === 2 && (trials[1].total - trials[0].total) <= -3) {
        warn.style.display = 'flex';
        warn.style.background = '#fffbeb';
        warn.style.borderColor = '#fcd34d';
        warn.style.color = '#92400e';
        warn.innerHTML = '<div><strong>ℹ️ İzleme Notu (Tek Sınav Düşüşü):</strong> Son denemede düşüş gözlendi (' + trials[0].total + ' → ' + trials[1].total + '). <em>Tek bir sınav sonucundan kesin yargı çıkarılmaz</em>; bir sonraki deneme ile süreklilik doğrulanmalıdır.</div>';
      } else {
        warn.style.display = 'none';
      }
    }

    document.getElementById('krSaveTrialBtn').addEventListener('click', function () {
      const calc = calcNets();
      const rec = getStudentTrack();
      rec.targetNet = calc.target;
      const name = (document.getElementById('krTrialName').value || '').trim() || ('Deneme #' + (rec.trials.length + 1));
      rec.trials.push({ name: name, date: new Date().toLocaleDateString('tr-TR'), total: calc.total, branches: calc.branches });
      saveStudentTrack(rec);
      document.getElementById('krTrialName').value = '';
      renderTrialChartAndWarning();
      global.dispatchEvent(new CustomEvent('kr:trackUpdated'));
    });

    // Ders & Konu Başarı Takibi
    const subjSel = document.getElementById('krTopicSubj');
    const topicListEl = document.getElementById('krTopicList');
    const topicProgEl = document.getElementById('krTopicProgress');

    function renderTopics() {
      const subj = subjSel.value;
      const list = MEB_TOPICS[subj] || [];
      const rec = getStudentTrack();
      const stMap = rec.topics || {};
      let done = 0;
      topicListEl.innerHTML = list.map(function (t) {
        const key = subj + '::' + t;
        const val = stMap[key] || 0; // 0: Başlanmadı, 1: Geliştiriliyor, 2: Tamamlandı
        if (val === 2) done++;
        const lbl = val === 2 ? '✅ Tamamlandı' : (val === 1 ? '🟡 Geliştiriliyor' : '⚪ Başlanmadı');
        return '<div class="krp-topic-row"><span>' + esc(t) + '</span>' +
          '<button type="button" class="krp-pill-st s' + val + '" data-tkey="' + esc(key) + '">' + lbl + '</button></div>';
      }).join('');
      const pct = list.length ? Math.round((done / list.length) * 100) : 0;
      topicProgEl.textContent = subj + ' Konu Hakimiyeti: %' + pct + ' (' + done + ' / ' + list.length + ' konu tamamlandı)';

      topicListEl.querySelectorAll('.krp-pill-st').forEach(function (b) {
        b.addEventListener('click', function () {
          const k = b.getAttribute('data-tkey');
          const r = getStudentTrack();
          r.topics = r.topics || {};
          r.topics[k] = ((r.topics[k] || 0) + 1) % 3;
          saveStudentTrack(r);
          renderTopics();
          global.dispatchEvent(new CustomEvent('kr:trackUpdated'));
        });
      });
    }
    subjSel.addEventListener('change', renderTopics);

    document.getElementById('krAutoReviseBtn').addEventListener('click', function () {
      const subj = subjSel.value;
      const list = MEB_TOPICS[subj] || [];
      const rec = getStudentTrack();
      const weak = list.filter(function (t) { return (rec.topics && rec.topics[subj + '::' + t] || 0) < 2; }).slice(0, 2);
      if (!weak.length) {
        document.getElementById('krTopicMsg').textContent = '✓ Bu dersteki tüm konular tamamlanmış görünüyor!';
        return;
      }
      weak.forEach(function (t) { injectRemediationBlock(subj + ' · ' + t + ' (Otomatik Revizyon)'); });
      document.getElementById('krTopicMsg').textContent = '✓ ' + weak.length + ' eksik konu Pazar telafi bloğuna otomatik eklendi!';
    });

    renderTrialChartAndWarning();
    renderTopics();
    global.addEventListener('kr:activeStudentChanged', function () {
      renderTrialChartAndWarning();
      renderTopics();
    });
  }

  // 7) Tab 4: Hedef-Gerçekleşen Karşılaştırması, Öğrenci Öz Değerlendirmesi & Haftalık/Aylık Veli Raporu
  function mountParentReportAndSelfEval() {
    const view4 = document.getElementById('view-gorusme');
    if (!view4 || document.getElementById('krSelfEvalBox')) return;

    const box = document.createElement('div');
    box.id = 'krSelfEvalBox';
    box.className = 'krp-box';
    box.innerHTML =
      '<div class="krp-title">🧭 Hedef–Gerçekleşen Karşılaştırması, Öğrenci Öz Değerlendirmesi &amp; Haftalık/Aylık Veli Raporu</div>' +
      '<div id="krGoalCompare" class="krp-kpi-row"></div>' +
      '<div style="margin-top:10px;padding-top:10px;border-top:1px solid #f1e6ed;">' +
        '<div style="font-size:13px;font-weight:800;color:#481332;margin-bottom:6px;">🪞 Öğrenci Öz Değerlendirmesi (1–5 Puan)</div>' +
        '<div class="krp-grid">' +
          '<div><label style="font-size:11.5px;font-weight:700;color:#5c5161;">Odaklanma (1-5)</label><input id="krSeFocus" type="number" min="1" max="5" value="4" class="krp-inp" /></div>' +
          '<div><label style="font-size:11.5px;font-weight:700;color:#5c5161;">Plan Uyumu (1-5)</label><input id="krSePlan" type="number" min="1" max="5" value="4" class="krp-inp" /></div>' +
          '<div><label style="font-size:11.5px;font-weight:700;color:#5c5161;">Kaygı Kontrolü (1-5)</label><input id="krSeCalm" type="number" min="1" max="5" value="3" class="krp-inp" /></div>' +
          '<div><label style="font-size:11.5px;font-weight:700;color:#5c5161;">Uyku &amp; Düzen (1-5)</label><input id="krSeSleep" type="number" min="1" max="5" value="4" class="krp-inp" /></div>' +
        '</div>' +
        '<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;">' +
          '<input id="krSeNote" class="krp-inp" style="flex:1;min-width:200px;" placeholder="Öğrencinin kendine notu (ör. Matematik yeni nesil sorularda süreyi iyi yönetemedim)..." />' +
          '<button type="button" id="krSaveSeBtn" class="krp-btn">Kaydet</button>' +
        '</div>' +
      '</div>' +
      '<div style="margin-top:12px;padding-top:10px;border-top:1px solid #f1e6ed;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">' +
          '<strong style="color:#481332;font-size:13.5px;">📩 Haftalık / Aylık Veli Raporu</strong>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            '<select id="krReportPeriod" class="krp-inp" style="width:auto;"><option value="haftalik">Haftalık Veli Raporu</option><option value="aylik">Aylık Gelişim Veli Raporu</option></select>' +
            '<button type="button" id="krCopyReportBtn" class="krp-btn">📋 Raporu Kopyala</button>' +
            '<button type="button" id="krPngReportBtn" class="krp-btn sec">🖼️ Görsel Karne (PNG)</button>' +
          '</div>' +
        '</div>' +
        '<textarea id="krReportPreview" class="krp-inp" rows="6" readonly style="background:#fffcfd;font-size:12.5px;line-height:1.5;"></textarea>' +
      '</div>';

    view4.insertBefore(box, view4.firstChild);

    function renderComparisonAndReport() {
      const rec = getStudentTrack();
      const qGoal = Number((document.getElementById('qcGoal') && document.getElementById('qcGoal').value) || 350);
      const qDone = Number((document.getElementById('qcDone') && document.getElementById('qcDone').value) || 0);
      const qPct = Math.min(100, Math.round((qDone / Math.max(1, qGoal)) * 100));
      const lastTrial = rec.trials && rec.trials.length ? rec.trials[rec.trials.length - 1] : null;
      const curNet = lastTrial ? lastTrial.total : 0;
      const tgtNet = rec.targetNet || 75;
      const netPct = Math.min(100, Math.round((curNet / Math.max(1, tgtNet)) * 100));
      const doneTopics = Object.values(rec.topics || {}).filter(function (v) { return v === 2; }).length;
      const lastSe = rec.selfEvals && rec.selfEvals.length ? rec.selfEvals[rec.selfEvals.length - 1] : null;

      document.getElementById('krGoalCompare').innerHTML =
        '<div class="krp-kpi"><div style="font-size:11.5px;color:#5c5161;font-weight:700;">SORU HEDEFİ vs GERÇEKLEŞEN</div>' +
          '<div style="font-size:18px;font-weight:800;color:#481332;">' + qDone + ' / ' + qGoal + ' (%' + qPct + ')</div>' +
          '<div class="krp-bar-wrap"><div class="krp-bar" style="width:' + qPct + '%;"></div></div></div>' +
        '<div class="krp-kpi"><div style="font-size:11.5px;color:#5c5161;font-weight:700;">NET HEDEFİ vs SON DENEME</div>' +
          '<div style="font-size:18px;font-weight:800;color:#481332;">' + curNet + ' / ' + tgtNet + ' (%' + netPct + ')</div>' +
          '<div class="krp-bar-wrap"><div class="krp-bar" style="width:' + netPct + '%;"></div></div></div>' +
        '<div class="krp-kpi"><div style="font-size:11.5px;color:#5c5161;font-weight:700;">TAMAMLANAN KONU &amp; ÖZ DEĞERLENDİRME</div>' +
          '<div style="font-size:18px;font-weight:800;color:#481332;">' + doneTopics + ' Konu · ' + (lastSe ? ('Ort. ' + lastSe.avg + '/5') : 'Bekliyor') + '</div></div>';

      const stName = (document.getElementById('stName') && document.getElementById('stName').value) || 'Öğrencimiz';
      const period = document.getElementById('krReportPeriod').value === 'aylik' ? 'AYLIK GELİŞİM VELİ RAPORU' : 'HAFTALIK KOÇLUK VELİ RAPORU';
      const prevTrial = rec.trials && rec.trials.length >= 2 ? rec.trials[rec.trials.length - 2] : null;
      const diffTxt = (lastTrial && prevTrial)
        ? ((lastTrial.total - prevTrial.total >= 0 ? '+' : '') + (lastTrial.total - prevTrial.total).toFixed(2) + ' net (' + prevTrial.total + ' → ' + lastTrial.total + ')')
        : (lastTrial ? (lastTrial.total + ' net (ilk kayıt)') : 'Henüz deneme kaydı girilmedi.');
      let strongSubj = 'Belirleniyor', supportSubj = 'Belirleniyor';
      if (lastTrial && lastTrial.branches) {
        const entries = Object.keys(lastTrial.branches).map(function (k) {
          const v = lastTrial.branches[k];
          return { k: k, n: typeof v === 'object' ? Number(v.net || 0) : Number(v || 0) };
        }).sort(function (a, b) { return b.n - a.n; });
        if (entries.length) {
          strongSubj = entries.slice(0, 2).map(function (e) { return e.k + ' (' + e.n + ' net)'; }).join(', ');
          supportSubj = entries.slice(-2).map(function (e) { return e.k + ' (' + e.n + ' net)'; }).join(', ');
        }
      }
      const ownGoal = (document.getElementById('krStudentOwnGoal') && document.getElementById('krStudentOwnGoal').value.trim()) || ('Hedef Net: ' + tgtNet + ' · Dinlenme/tekrar dengeli yeni hafta planı');
      const seText = lastSe ? ('Odaklanma: ' + lastSe.focus + '/5, Plan Uyumu: ' + lastSe.plan + '/5, Kaygı Kontrolü: ' + lastSe.calm + '/5' + (lastSe.note ? ' ("' + lastSe.note + '")' : '')) : 'Henüz girilmedi.';

      document.getElementById('krReportPreview').value =
        '📌 KapsaRota · ' + period + ' (' + new Date().toLocaleDateString('tr-TR') + ')\n' +
        'Sayın Veli, ' + stName + ' için güncel akademik gelişim özeti:\n' +
        '1. Önceki Döneme Göre Gelişim: ' + diffTxt + '\n' +
        '2. Başarılı Olunan Dersler: ' + strongSubj + '\n' +
        '3. Destek Gereken Alanlar: ' + supportSubj + '\n' +
        '4. Gerçekleşen Çalışma: ' + qDone + ' / ' + qGoal + ' soru (%' + qPct + ') · Tamamlanan Konu: ' + doneTopics + '\n' +
        '5. Yeni Dönem Hedefleri (Öğrenci Katılımıyla): ' + ownGoal + '\n' +
        '6. Öğrenci Öz Değerlendirmesi: ' + seText + '\n' +
        'Düzenli takip ve desteğiniz için teşekkür ederiz.';
    }

    document.getElementById('krSaveSeBtn').addEventListener('click', function () {
      const f = Number(document.getElementById('krSeFocus').value) || 3;
      const p = Number(document.getElementById('krSePlan').value) || 3;
      const c = Number(document.getElementById('krSeCalm').value) || 3;
      const s = Number(document.getElementById('krSeSleep').value) || 3;
      const note = (document.getElementById('krSeNote').value || '').trim();
      const rec = getStudentTrack();
      rec.selfEvals = rec.selfEvals || [];
      rec.selfEvals.push({ date: new Date().toLocaleDateString('tr-TR'), focus: f, plan: p, calm: c, sleep: s, avg: ((f + p + c + s) / 4).toFixed(1), note: note });
      saveStudentTrack(rec);
      document.getElementById('krSeNote').value = '';
      renderComparisonAndReport();
    });

    document.getElementById('krReportPeriod').addEventListener('change', renderComparisonAndReport);
    document.getElementById('krCopyReportBtn').addEventListener('click', function () {
      navigator.clipboard && navigator.clipboard.writeText(document.getElementById('krReportPreview').value);
      alert('✓ Veli raporu panoya kopyalandı!');
    });
    document.getElementById('krPngReportBtn').addEventListener('click', downloadVisualReportCardPng);

    renderComparisonAndReport();
    global.addEventListener('kr:trackUpdated', renderComparisonAndReport);
    global.addEventListener('kr:activeStudentChanged', renderComparisonAndReport);
  }

  // 8) Haftalık Plan Bloklarına Çift Tıklayıp Hızlı Düzenleme
  function enableBlockQuickEdit() {
    const view2 = document.getElementById('view-calisma-plani');
    if (!view2 || document.getElementById('krBlockEditModal')) return;

    const modal = document.createElement('div');
    modal.id = 'krBlockEditModal';
    modal.className = 'krp-modal-bg';
    modal.innerHTML =
      '<div class="krp-modal">' +
        '<h3 style="margin:0 0 10px;color:#481332;font-size:16px;">✏️ Çalışma Bloğunu Düzenle</h3>' +
        '<label style="font-size:12px;font-weight:700;color:#5c5161;">Ders / Konu Başlığı</label>' +
        '<input id="krEditTitle" class="krp-inp" style="margin:4px 0 10px;" />' +
        '<label style="font-size:12px;font-weight:700;color:#5c5161;">Saat / Süre Notu</label>' +
        '<input id="krEditMeta" class="krp-inp" style="margin:4px 0 14px;" />' +
        '<div style="display:flex;justify-content:flex-end;gap:8px;">' +
          '<button type="button" id="krEditCancel" class="krp-btn sec">İptal</button>' +
          '<button type="button" id="krEditSave" class="krp-btn">Kaydet</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modal);

    let activeBlock = null;
    view2.addEventListener('dblclick', function (e) {
      const blk = e.target.closest('.plan-block, .slot-item, .block-card');
      if (!blk) return;
      activeBlock = blk;
      const titleEl = blk.querySelector('strong, .block-title, .slot-title') || blk;
      const metaEl = blk.querySelector('small, .block-meta, .slot-time');
      document.getElementById('krEditTitle').value = (titleEl.textContent || '').trim();
      document.getElementById('krEditMeta').value = metaEl ? (metaEl.textContent || '').trim() : '';
      modal.classList.add('open');
    });

    document.getElementById('krEditCancel').addEventListener('click', function () { modal.classList.remove('open'); });
    document.getElementById('krEditSave').addEventListener('click', function () {
      if (activeBlock) {
        const titleEl = activeBlock.querySelector('strong, .block-title, .slot-title') || activeBlock;
        const metaEl = activeBlock.querySelector('small, .block-meta, .slot-time');
        titleEl.textContent = document.getElementById('krEditTitle').value.trim();
        if (metaEl) metaEl.textContent = document.getElementById('krEditMeta').value.trim();
      }
      modal.classList.remove('open');
    });
  }

  // 9) Görsel WhatsApp Veli Karnesi (PNG Canvas) + .json Tam Yedek Al / Yükle
  function downloadVisualReportCardPng() {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1280;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#fffcfd';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const grad = ctx.createLinearGradient(0, 0, 1080, 240);
    grad.addColorStop(0, '#481332');
    grad.addColorStop(1, '#761c4c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 240);

    const stName = (document.getElementById('stName') && document.getElementById('stName').value) ||
                   (document.getElementById('qcName') && document.getElementById('qcName').value) || 'Öğrenci';
    const stGoal = (document.getElementById('stGoal') && document.getElementById('stGoal').value) || 'Akademik Gelişim Planı';
    const qcGoal = (document.getElementById('qcGoal') && document.getElementById('qcGoal').value) || '350';
    const qcDone = (document.getElementById('qcDone') && document.getElementById('qcDone').value) || '0';
    const pct = Math.min(100, Math.round((Number(qcDone) / Math.max(1, Number(qcGoal))) * 100));
    const rec = getStudentTrack();
    const lastTrial = rec.trials && rec.trials.length ? rec.trials[rec.trials.length - 1] : null;
    const curNet = lastTrial ? String(lastTrial.total) : ((document.getElementById('krCurrentNet') && document.getElementById('krCurrentNet').value) || '—');
    const tgtNet = String(rec.targetNet || 75);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.fillText('KapsaRota · Akademik Veli Karnesi', 64, 105);
    ctx.font = '26px system-ui, sans-serif';
    ctx.fillStyle = '#faeef4';
    ctx.fillText('Öğrenci: ' + stName + '  |  Hedef: ' + stGoal, 64, 165);
    ctx.fillText('Tarih: ' + new Date().toLocaleDateString('tr-TR'), 64, 208);

    function drawCard(x, y, w, h, title, val, sub) {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#e4c7d8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 20);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#5c5161';
      ctx.font = 'bold 24px system-ui, sans-serif';
      ctx.fillText(title, x + 28, y + 50);
      ctx.fillStyle = '#761c4c';
      ctx.font = 'bold 54px system-ui, sans-serif';
      ctx.fillText(val, x + 28, y + 120);
      ctx.fillStyle = '#5c5161';
      ctx.font = '22px system-ui, sans-serif';
      ctx.fillText(sub, x + 28, y + 162);
    }

    drawCard(64, 290, 456, 195, 'SORU HEDEFİ / GERÇEKLEŞEN', qcDone + ' / ' + qcGoal, 'Tamamlama Oranı: %' + pct);
    drawCard(560, 290, 456, 195, 'SON DENEME NETİ', curNet, 'Hedef Net: ' + tgtNet);

    ctx.fillStyle = '#481332';
    ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.fillText('Haftalık Plan Tamamlama İlerlemesi (%' + pct + ')', 64, 555);
    ctx.fillStyle = '#f3e8ef';
    ctx.beginPath();
    ctx.roundRect(64, 578, 952, 34, 17);
    ctx.fill();
    ctx.fillStyle = '#761c4c';
    ctx.beginPath();
    ctx.roundRect(64, 578, Math.max(34, Math.round(952 * (pct / 100))), 34, 17);
    ctx.fill();

    ctx.fillStyle = '#faeef4';
    ctx.beginPath();
    ctx.roundRect(64, 660, 952, 430, 22);
    ctx.fill();
    ctx.fillStyle = '#481332';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText('Akademik Değerlendirme & Haftalık Öneriler', 96, 720);
    ctx.fillStyle = '#2b2030';
    ctx.font = '26px system-ui, sans-serif';
    [
      '• Deneme netleri ve konu hakimiyeti düzenli olarak takip edilmektedir.',
      '• Zayıf konular Pazar telafi bloğuna otomatik olarak yerleştirilmektedir.',
      '• Öğrenci öz değerlendirmesiyle odak ve kaygı yönetimi desteklenmektedir.',
      '• Düzenli uyku, ekran sınırı ve veli desteği başarıyı hızlandırır.'
    ].forEach(function (ln, idx) { ctx.fillText(ln, 96, 785 + idx * 62); });

    ctx.fillStyle = '#5c5161';
    ctx.font = '22px system-ui, sans-serif';
    ctx.fillText('www.kapsarota.com · %100 Yerel & KVKK Uyumlu Akademik Gelişim Takip Sistemi', 64, 1215);

    const a = document.createElement('a');
    a.download = 'kapsarota-veli-karnesi.png';
    a.href = canvas.toDataURL('image/png');
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function mountBackupAndPngButtons() {
    const heroBtns = document.querySelector('.hero-btns');
    if (heroBtns && !document.getElementById('btnExportPngCard')) {
      const b = document.createElement('button');
      b.type = 'button';
      b.id = 'btnExportPngCard';
      b.className = 'btn secondary';
      b.textContent = '🖼️ Görsel WhatsApp Karnesi (PNG)';
      b.addEventListener('click', downloadVisualReportCardPng);
      heroBtns.appendChild(b);
    }

    const crActions = document.querySelector('#krCoachRegPanel .cr-actions');
    if (crActions && !document.getElementById('krJsonExportBtn')) {
      const expBtn = document.createElement('button');
      expBtn.type = 'button';
      expBtn.id = 'krJsonExportBtn';
      expBtn.className = 'cr-pill-btn';
      expBtn.textContent = '💾 .json Yedek İndir';
      expBtn.addEventListener('click', function () {
        const payload = {
          exportedAt: new Date().toISOString(),
          coachStudents: JSON.parse(localStorage.getItem(COACH_KEY) || '[]'),
          studioState: JSON.parse(localStorage.getItem(STUDIO_KEY) || 'null'),
          academicTracking: loadTrackAll()
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'kapsarota-kocluk-yedek-' + new Date().toISOString().slice(0, 10) + '.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      });

      const impLbl = document.createElement('label');
      impLbl.className = 'cr-pill-btn';
      impLbl.style.cursor = 'pointer';
      impLbl.innerHTML = '📂 .json Yedek Yükle <input type="file" accept=".json" style="display:none;" />';
      impLbl.querySelector('input').addEventListener('change', function (e) {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const r = new FileReader();
        r.onload = function () {
          try {
            const data = JSON.parse(r.result);
            if (Array.isArray(data.coachStudents)) localStorage.setItem(COACH_KEY, JSON.stringify(data.coachStudents));
            if (data.studioState) localStorage.setItem(STUDIO_KEY, JSON.stringify(data.studioState));
            if (data.academicTracking) saveTrackAll(data.academicTracking);
            global.dispatchEvent(new CustomEvent('kr:studentsImported', { detail: { count: (data.coachStudents || []).length } }));
            alert('✓ Tüm öğrenciler ve akademik takip kayıtları geri yüklendi! Sayfa yenileniyor...');
            location.reload();
          } catch (_) { alert('Geçersiz .json yedek dosyası.'); }
        };
        r.readAsText(f);
        e.target.value = '';
      });

      crActions.appendChild(expBtn);
      crActions.appendChild(impLbl);
    }
  }

  // 10) Dönemsel Hazır Strateji Şablonları (Tab 1) + Haftalık 1-1 Sözleşme & 7 Günlük Check-In (Tab 4)
  function mountCoachingProcessAndPresets() {
    // A) Dönemsel Hazır Strateji Şablonları (Tab 1)
    const prepBox = document.getElementById('krPrepPickerBox');
    if (prepBox && !document.getElementById('krPresetBar')) {
      const pDiv = document.createElement('div');
      pDiv.id = 'krPresetBar';
      pDiv.style.cssText = 'margin-top:10px;padding-top:10px;border-top:1px solid #f3e8ef;';
      pDiv.innerHTML =
        '<div style="font-size:12px;font-weight:800;color:#481332;margin-bottom:6px;">🗓️ Dönemsel Hazır Koçluk Strateji Şablonları (Tek Tıkla Uygula)</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
          '<button type="button" class="krp-btn sec" data-preset="yazili">📝 Yazılı Haftası Modu</button>' +
          '<button type="button" class="krp-btn sec" data-preset="tatil">🏕️ Ara Tatil / 15 Tatil Kampı</button>' +
          '<button type="button" class="krp-btn sec" data-preset="sonay">🚀 LGS / YKS Son Ay Yoğunlaştırma</button>' +
        '</div>' +
        '<div id="krPresetMsg" style="font-size:12px;font-weight:700;color:#166534;margin-top:5px;"></div>';
      prepBox.appendChild(pDiv);

      const PRESETS = {
        yazili: { blocks: 3, len: 30, goal: 'Yazılı Haftası Tekrar & Özet Kampı', msg: '✓ Yazılı Haftası Modu uygulandı: 30 dk kısa tekrar blokları + dinlenme koruması.' },
        tatil: { blocks: 5, len: 35, goal: 'Ara Tatil Eksik Konu Kapatma Kampı', msg: '✓ Ara Tatil Kampı uygulandı: Günde 5 blok eksik konu + yeni nesil soru dengesi.' },
        sonay: { blocks: 5, len: 40, goal: 'LGS/YKS Son Ay Seri Deneme & Hata Analizi', msg: '✓ Son Ay Yoğunlaştırma uygulandı: Seri deneme + hata defteri + uyku/kaygı dengesi.' }
      };
      pDiv.querySelectorAll('button[data-preset]').forEach(function (b) {
        b.addEventListener('click', function () {
          const pr = PRESETS[b.getAttribute('data-preset')];
          if (!pr) return;
          const bLen = document.getElementById('stBlockLen');
          const dBlk = document.getElementById('stDailyBlocks');
          const gEl = document.getElementById('stGoal');
          if (bLen) { bLen.value = String(pr.len); bLen.dispatchEvent(new Event('change', { bubbles: true })); }
          if (dBlk) { dBlk.value = String(pr.blocks); dBlk.dispatchEvent(new Event('change', { bubbles: true })); }
          if (gEl) { gEl.value = pr.goal; gEl.dispatchEvent(new Event('change', { bubbles: true })); }
          document.getElementById('krPresetMsg').textContent = pr.msg;
          if (global.KRActivityLog) {
            const st = (document.getElementById('stName') && document.getElementById('stName').value) || 'Öğrenci';
            global.KRActivityLog.record({ module: 'Pro Koçluk', icon: '🗓️', student: st, summary: st + ' için ' + pr.goal + ' uygulandı', href: 'profesyonel-egitim-koclugu.html' });
          }
        });
      });
    }

    // B) Haftalık 1-1 Görüşme, Hedef Sözleşmesi & 7 Günlük Check-In (Tab 4)
    const view4 = document.getElementById('view-gorusme');
    if (view4 && !document.getElementById('krCheckinBox')) {
      const cBox = document.createElement('div');
      cBox.id = 'krCheckinBox';
      cBox.className = 'krp-box';
      const days = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
      cBox.innerHTML =
        '<div class="krp-title">🤝 Haftalık 1-1 Koçluk Görüşmesi, Hedef Sözleşmesi &amp; 7 Günlük Check-In</div>' +
        '<div style="margin-bottom:10px;">' +
          '<div style="font-size:12px;font-weight:800;color:#481332;margin-bottom:6px;">🔥 7 Günlük Görev Check-In (Alışkanlık Serisi) <span id="krStreakBadge" style="margin-left:6px;padding:2px 8px;border-radius:999px;background:#faeef4;color:#761c4c;font-size:11.5px;">0/7 Gün</span></div>' +
          '<div id="krCheckinDays" style="display:flex;flex-wrap:wrap;gap:6px;">' +
            days.map(function (d, i) {
              return '<label style="display:inline-flex;align-items:center;gap:4px;padding:5px 10px;border:1px solid #d9c3d1;border-radius:999px;font-size:12px;font-weight:700;cursor:pointer;background:#fff;"><input type="checkbox" class="kr-ci-day" data-di="' + i + '" /> ' + d + '</label>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div class="krp-grid" style="margin-bottom:8px;">' +
          '<div><label style="font-size:11.5px;font-weight:700;color:#5c5161;">Haftalık Hedef Sözleşmesi</label><input id="krContractGoal" class="krp-inp" placeholder="Örn: Her gün 25 dk Matematik tekrarı + 20 soru" /></div>' +
          '<div><label style="font-size:11.5px;font-weight:700;color:#5c5161;">Küçük Kazanım Kutlaması 🏆</label><input id="krSmallWin" class="krp-inp" placeholder="Örn: Bu hafta 4 gün üst üste plana uydu!" /></div>' +
          '<div><label style="font-size:11.5px;font-weight:700;color:#5c5161;">Sonraki 1-1 Görüşme Tarihi</label><input id="krNextMeetDate" type="date" class="krp-inp" /></div>' +
        '</div>' +
        '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' +
          '<button type="button" id="krSaveCheckinBtn" class="krp-btn">💾 1-1 Sözleşme &amp; Check-In Kaydet</button>' +
          '<span id="krCheckinMsg" style="font-size:12px;font-weight:700;color:#166534;"></span>' +
        '</div>';
      view4.insertBefore(cBox, view4.firstChild);

      function loadCheckin() {
        const rec = getStudentTrack();
        const ci = rec.checkin || { days: [false, false, false, false, false, false, false], contract: '', win: '', nextDate: '' };
        cBox.querySelectorAll('.kr-ci-day').forEach(function (cb) {
          cb.checked = !!ci.days[Number(cb.getAttribute('data-di'))];
        });
        document.getElementById('krContractGoal').value = ci.contract || '';
        document.getElementById('krSmallWin').value = ci.win || '';
        document.getElementById('krNextMeetDate').value = ci.nextDate || '';
        const cnt = ci.days.filter(Boolean).length;
        document.getElementById('krStreakBadge').textContent = cnt + '/7 Gün' + (cnt >= 5 ? ' · 🏆 Harika Seri!' : '');
      }

      document.getElementById('krSaveCheckinBtn').addEventListener('click', function () {
        const rec = getStudentTrack();
        const dArr = Array.from(cBox.querySelectorAll('.kr-ci-day')).map(function (cb) { return cb.checked; });
        rec.checkin = {
          days: dArr,
          contract: document.getElementById('krContractGoal').value.trim(),
          win: document.getElementById('krSmallWin').value.trim(),
          nextDate: document.getElementById('krNextMeetDate').value
        };
        saveStudentTrack(rec);
        loadCheckin();
        document.getElementById('krCheckinMsg').textContent = '✓ Haftalık 1-1 görüşme sözleşmesi ve check-in kaydedildi!';
        if (global.KRActivityLog) {
          const st = (document.getElementById('stName') && document.getElementById('stName').value) || 'Öğrenci';
          global.KRActivityLog.record({ module: 'Pro Koçluk (1-1)', icon: '🤝', student: st, summary: st + ' · 1-1 sözleşme & ' + dArr.filter(Boolean).length + '/7 gün check-in kaydedildi', href: 'profesyonel-egitim-koclugu.html' });
        }
      });

      loadCheckin();
      global.addEventListener('kr:activeStudentChanged', loadCheckin);
    }
  }

  // 11) Hızlı Öğrenci Seçici (#qcStudentSel) içine Risk Haritası Öğrencileri + Manuel Ekle Seçeneği
  async function enhanceQuickStudentSelector() {
    const sel = document.getElementById('qcStudentSel');
    if (!sel) return;

    async function populate() {
      let coachList = [];
      try { coachList = JSON.parse(localStorage.getItem(COACH_KEY) || '[]'); } catch (_) {}
      if (!Array.isArray(coachList)) coachList = [];

      let pdrList = [];
      try {
        if (global.KRPDRStore && typeof global.KRPDRStore.getAll === 'function') {
          pdrList = await global.KRPDRStore.getAll();
        }
      } catch (_) {}
      if (!Array.isArray(pdrList)) pdrList = [];

      // Risk haritası kaynaklı öğrenciler (KRPDRStore'da riski olanlar)
      const riskStudents = pdrList.filter(function (s) {
        return (Array.isArray(s.risks) && s.risks.length > 0) || (s.risk && s.risk !== 'Yok');
      });

      const opts = ['<option value="">Öğrenci Listesi Seç (Risk Haritası / 360° / Manuel)...</option>'];
      opts.push('<option value="__MANUAL__">➕ Manuel Yeni Öğrenci Ekle...</option>');
      opts.push('<option value="__OPEN_RISK__">🧭 Risk Haritası Sayfasına Git / Tara →</option>');

      if (riskStudents.length) {
        opts.push('<optgroup label="⚠️ Risk Haritası Öğrencileri (' + riskStudents.length + ')">');
        riskStudents.forEach(function (s) {
          const val = 'RISK::' + encodeURIComponent(s.name) + '::' + encodeURIComponent(s.className || '');
          opts.push('<option value="' + val + '">' + esc((s.className || 'GENEL') + ' · ' + s.name + ' (Destek Öncelikli)') + '</option>');
        });
        opts.push('</optgroup>');
      }

      if (coachList.length) {
        opts.push('<optgroup label="📚 Kayıtlı Sınıf & Öğrenci Listesi (' + coachList.length + ')">');
        coachList.forEach(function (s) {
          const val = 'STU::' + encodeURIComponent(s.name) + '::' + encodeURIComponent(s.className || '');
          opts.push('<option value="' + val + '">' + esc((s.className || 'GENEL') + ' · ' + s.name) + '</option>');
        });
        opts.push('</optgroup>');
      }

      sel.innerHTML = opts.join('');
    }

    sel.addEventListener('change', function () {
      const v = sel.value;
      if (v === '__OPEN_RISK__') {
        location.href = 'risk-haritasi.html';
        return;
      }
      if (v === '__MANUAL__') {
        const name = prompt('Yeni öğrenci Adı Soyadı:');
        if (!name || !name.trim()) { sel.value = ''; return; }
        const cls = prompt('Şubesi (ör. 8/A, 6/B):', '8/A') || '8/A';
        let list = [];
        try { list = JSON.parse(localStorage.getItem(COACH_KEY) || '[]'); } catch (_) {}
        if (!Array.isArray(list)) list = [];
        list.push({
          id: 'man_' + Date.now(), name: name.trim(), className: cls.trim().toUpperCase(),
          schoolNo: '', parentPhone: '', needLevel: 'Yok / Genel', risk: 'Yok',
          written: '', trial: '', meetings: [], updatedAt: new Date().toISOString()
        });
        localStorage.setItem(COACH_KEY, JSON.stringify(list));
        global.dispatchEvent(new CustomEvent('kr:studentsImported', { detail: { count: 1 } }));
        const full = name.trim() + ' (' + cls.trim().toUpperCase() + ')';
        const qcName = document.getElementById('qcName');
        const stName = document.getElementById('stName');
        if (qcName) qcName.value = full;
        if (stName) { stName.value = full; stName.dispatchEvent(new Event('change', { bubbles: true })); }
        populate();
        return;
      }
      if (v.startsWith('RISK::') || v.startsWith('STU::')) {
        const parts = v.split('::');
        const n = decodeURIComponent(parts[1] || '');
        const c = decodeURIComponent(parts[2] || '');
        const full = n + (c ? ' (' + c + ')' : '');
        const qcName = document.getElementById('qcName');
        const stName = document.getElementById('stName');
        if (qcName) qcName.value = full;
        if (stName) { stName.value = full; stName.dispatchEvent(new Event('change', { bubbles: true })); }
        global.dispatchEvent(new CustomEvent('kr:activeStudentChanged'));
      }
    });

    await populate();
    global.addEventListener('kr:studentsImported', populate);

    // Açılır Pencere (Modal) Öğrenci Listesi: Risk Haritası / 360° Okul Öğrencileri / Manuel Ekle
    const quickBar = document.getElementById('krCoachQuickBar');
    if (quickBar && !document.getElementById('krOpenStuModalBtn')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'krOpenStuModalBtn';
      btn.className = 'krp-btn';
      btn.style.marginBottom = '8px';
      btn.textContent = '📋 Öğrenci Listesi Penceresini Aç (Risk Haritası / 360° / Manuel)';
      sel.parentNode.insertBefore(btn, sel);

      const modal = document.createElement('div');
      modal.id = 'krStuPickerModal';
      modal.className = 'krp-modal-bg';
      modal.innerHTML =
        '<div class="krp-modal" style="max-width:560px;max-height:85vh;display:flex;flex-direction:column;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
            '<h3 style="margin:0;color:#481332;font-size:16px;">📋 Öğrenci Listesi Seç &amp; Manuel Ekle</h3>' +
            '<button type="button" id="krCloseStuModal" style="border:none;background:none;font-size:18px;cursor:pointer;color:#5c5161;">✕</button>' +
          '</div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">' +
            '<button type="button" class="krp-btn" data-mtab="school">🏫 360° Okul Öğrencileri</button>' +
            '<button type="button" class="krp-btn sec" data-mtab="risk">⚠️ Risk Haritası</button>' +
            '<button type="button" class="krp-btn sec" data-mtab="manual">➕ Manuel Ekle</button>' +
          '</div>' +
          '<div id="krStuModalBody" style="overflow:auto;flex:1;min-height:180px;"></div>' +
        '</div>';
      document.body.appendChild(modal);

      let activeMTab = 'school';
      async function renderModalBody() {
        const body = document.getElementById('krStuModalBody');
        modal.querySelectorAll('button[data-mtab]').forEach(function (b) {
          b.className = b.getAttribute('data-mtab') === activeMTab ? 'krp-btn' : 'krp-btn sec';
        });
        if (activeMTab === 'manual') {
          body.innerHTML =
            '<div class="krp-grid" style="margin-bottom:8px;">' +
              '<input id="krMAddCls" class="krp-inp" placeholder="Şube (ör. 8/A)" value="8/A" />' +
              '<input id="krMAddNo" class="krp-inp" placeholder="Okul No (opsiyonel)" />' +
              '<input id="krMAddName" class="krp-inp" placeholder="Öğrenci Adı Soyadı" />' +
            '</div>' +
            '<button type="button" id="krMAddSave" class="krp-btn">✅ Kaydet ve Öğrenciyi Seç</button>';
          document.getElementById('krMAddSave').addEventListener('click', function () {
            const n = (document.getElementById('krMAddName').value || '').trim();
            const c = (document.getElementById('krMAddCls').value || '8/A').trim().toUpperCase();
            if (!n) return;
            let list = [];
            try { list = JSON.parse(localStorage.getItem(COACH_KEY) || '[]'); } catch (_) {}
            if (!Array.isArray(list)) list = [];
            list.push({ id: 'man_' + Date.now(), name: n, className: c, schoolNo: (document.getElementById('krMAddNo').value || '').trim(), parentPhone: '', needLevel: 'Yok / Genel', risk: 'Yok', written: '', trial: '', meetings: [], updatedAt: new Date().toISOString() });
            localStorage.setItem(COACH_KEY, JSON.stringify(list));
            global.dispatchEvent(new CustomEvent('kr:studentsImported', { detail: { count: 1 } }));
            selectStudent(n, c);
          });
          return;
        }
        let items = [];
        if (activeMTab === 'risk') {
          let pdr = [];
          try { if (global.KRPDRStore && global.KRPDRStore.getAll) pdr = await global.KRPDRStore.getAll(); } catch (_) {}
          items = (pdr || []).filter(function (s) { return (Array.isArray(s.risks) && s.risks.length > 0) || (s.risk && s.risk !== 'Yok'); });
        } else {
          try { items = JSON.parse(localStorage.getItem(COACH_KEY) || '[]'); } catch (_) {}
        }
        if (!items.length) {
          body.innerHTML = '<div style="font-size:13px;color:#5c5161;padding:12px 0;">Bu listede henüz kayıtlı öğrenci yok. <strong>PDF / Excel / Tarama</strong> yükleyebilir veya <strong>Manuel Ekle</strong> sekmesini kullanabilirsiniz.</div>';
          return;
        }
        body.innerHTML = items.map(function (s, idx) {
          return '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border-bottom:1px solid #f1e6ed;">' +
            '<div><strong style="color:#2b2030;font-size:13px;">' + esc(s.name) + '</strong> <span style="font-size:11.5px;color:#761c4c;background:#faeef4;padding:2px 7px;border-radius:999px;font-weight:700;">' + esc(s.className || 'GENEL') + '</span></div>' +
            '<button type="button" class="krp-btn sec kr-pick-st" data-n="' + esc(s.name) + '" data-c="' + esc(s.className || '') + '" style="padding:4px 10px;font-size:12px;">Seç</button>' +
          '</div>';
        }).join('');
        body.querySelectorAll('.kr-pick-st').forEach(function (pb) {
          pb.addEventListener('click', function () {
            selectStudent(pb.getAttribute('data-n'), pb.getAttribute('data-c'));
          });
        });
      }

      function selectStudent(n, c) {
        const full = n + (c ? ' (' + c + ')' : '');
        const qcName = document.getElementById('qcName');
        const stName = document.getElementById('stName');
        if (qcName) qcName.value = full;
        if (stName) { stName.value = full; stName.dispatchEvent(new Event('change', { bubbles: true })); }
        modal.classList.remove('open');
        global.dispatchEvent(new CustomEvent('kr:activeStudentChanged'));
      }

      btn.addEventListener('click', function () { modal.classList.add('open'); renderModalBody(); });
      document.getElementById('krCloseStuModal').addEventListener('click', function () { modal.classList.remove('open'); });
      modal.addEventListener('click', function (e) { if (e.target === modal) modal.classList.remove('open'); });
      modal.querySelectorAll('button[data-mtab]').forEach(function (b) {
        b.addEventListener('click', function () { activeMTab = b.getAttribute('data-mtab'); renderModalBody(); });
      });
    }
  }

  // 12) Çalışma Planı Altı: Kurumsal Öğrenci & Veli Bilgilendirmesi + Motivasyon Sözü + Gözden Geçir & Yazdır
  function mountCorporatePlanFooter() {
    const view2 = document.getElementById('view-calisma-plani');
    if (!view2 || document.getElementById('krCorpPlanFooter')) return;

    const QUOTES = [
      '“Büyük başarılar, her gün küçük ama kararlı adımlarla tekrarlanan alışkanlıkların sonucudur.”',
      '“Planlı çalışan öğrenci zamanı yönetir; zamanı yöneten öğrenci sınav kaygısını yener.”',
      '“Hata yapmak öğrenmenin en değerli parçasıdır; önemli olan her yanlışı bir sonraki doğruya dönüştürmektir.”',
      '“Başarı bir yarış değil, dünkü kendinden bir adım ileriye gitme yolculuğudur.”'
    ];
    let qIdx = 0;

    const foot = document.createElement('div');
    foot.id = 'krCorpPlanFooter';
    foot.className = 'krp-box';
    foot.style.cssText = 'margin-top:16px;background:linear-gradient(180deg,#fffcfd 0%,#faeef4 100%);border:1.5px solid #d9b6ca;';
    foot.innerHTML =
      '<div class="krp-title" style="justify-content:space-between;">' +
        '<span>🏛️ Kurumsal Öğrenci &amp; Veli Bilgilendirmesi</span>' +
        '<span style="font-size:11px;font-weight:700;color:#761c4c;">KapsaRota Eğitim Koçluğu</span>' +
      '</div>' +
      '<div class="krp-grid" style="margin-bottom:10px;">' +
        '<div style="background:#fff;border:1px solid #e8dce4;border-radius:10px;padding:10px 12px;font-size:12.5px;line-height:1.55;color:#2b2030;">' +
          '<strong style="color:#481332;display:block;margin-bottom:4px;">🎓 Öğrenciye Not</strong>' +
          'Okulda işlediğin dersi aynı gün kısa bir tekrarla pekiştirmek, sınav öncesi yükünü yarı yarıya azaltır. Her tamamlanan bloğu işaretleyerek kendi ilerlemeni gör.' +
        '</div>' +
        '<div style="background:#fff;border:1px solid #e8dce4;border-radius:10px;padding:10px 12px;font-size:12.5px;line-height:1.55;color:#2b2030;">' +
          '<strong style="color:#481332;display:block;margin-bottom:4px;">👨‍👩‍👧 Veli Bilgilendirmesi</strong>' +
          'Bu program öğrencimizin okul saatleri ve dinlenme ihtiyacı gözetilerek hazırlanmıştır. Kıyaslama yapmadan çabayı takdir etmeniz, uyku ve ekran düzenini desteklemeniz en güçlü katkıdır.' +
        '</div>' +
      '</div>' +
      '<div style="background:#481332;color:#fff;border-radius:12px;padding:12px 14px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">' +
        '<div style="font-size:13px;font-weight:600;line-height:1.45;" id="krMotivQuote">✨ ' + QUOTES[0] + '</div>' +
        '<button type="button" id="krNextQuoteBtn" style="background:rgba(255,255,255,.16);color:#fff;border:1px solid rgba(255,255,255,.35);border-radius:8px;padding:5px 10px;font-size:11.5px;font-weight:700;cursor:pointer;">Sözü Değiştir ↻</button>' +
      '</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;align-items:center;">' +
        '<span style="font-size:12px;font-weight:700;color:#5c5161;">Planı kontrol ettikten sonra çıktı alabilirsiniz:</span>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
          '<button type="button" id="krBottomReviewBtn" class="krp-btn sec">👁️ Planı Gözden Geçir (Yukarı Çık)</button>' +
          '<button type="button" id="krBottomWordBtn" class="krp-btn sec">📄 Word (.docx) İndir</button>' +
          '<button type="button" id="krBottomPrintBtn" class="krp-btn">🖨️ Planı Yazdır / PDF</button>' +
        '</div>' +
      '</div>';

    view2.appendChild(foot);

    document.getElementById('krNextQuoteBtn').addEventListener('click', function () {
      qIdx = (qIdx + 1) % QUOTES.length;
      document.getElementById('krMotivQuote').textContent = '✨ ' + QUOTES[qIdx];
    });
    document.getElementById('krBottomReviewBtn').addEventListener('click', function () {
      view2.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    document.getElementById('krBottomWordBtn').addEventListener('click', function () {
      const btn = document.getElementById('btnExportWord');
      if (btn) btn.click();
    });
    document.getElementById('krBottomPrintBtn').addEventListener('click', function () {
      window.print();
    });
  }

  // 13) Koçluk Seans & Randevu Ajandası (Tab 4 — Bugün Görüşülecekler + Yaklaşan Randevular)
  function mountCoachingAgenda() {
    const view4 = document.getElementById('view-gorusme');
    if (!view4 || document.getElementById('krAgendaBox')) return;
    const AGENDA_KEY = 'kr_kocluk_ajanda_v1';

    function loadAg() {
      try { const a = JSON.parse(localStorage.getItem(AGENDA_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (_) { return []; }
    }
    function saveAg(a) { try { localStorage.setItem(AGENDA_KEY, JSON.stringify(a)); } catch (_) {} }

    const box = document.createElement('div');
    box.id = 'krAgendaBox';
    box.className = 'krp-box';
    box.innerHTML =
      '<div class="krp-title" style="justify-content:space-between;">' +
        '<span>🗓️ Koçluk Seans &amp; Randevu Ajandası (Tüm Öğrenciler)</span>' +
        '<span id="krTodayBadge" style="font-size:11.5px;font-weight:700;padding:3px 9px;border-radius:999px;background:#faeef4;color:#761c4c;">Bugün: 0</span>' +
      '</div>' +
      '<div class="krp-grid" style="margin-bottom:8px;">' +
        '<input id="krAgStu" class="krp-inp" placeholder="Öğrenci kodu (örn. OGR-8A-01)" />' +
        '<input id="krAgDate" type="date" class="krp-inp" />' +
        '<input id="krAgTime" type="time" class="krp-inp" value="14:30" />' +
        '<input id="krAgNote" class="krp-inp" placeholder="Görüşme konusu (ör. Deneme analizi)" />' +
      '</div>' +
      '<button type="button" id="krAgAddBtn" class="krp-btn" style="margin-bottom:10px;">+ Randevu Ekle</button>' +
      '<div id="krAgList" style="border-top:1px solid #f1e6ed;padding-top:8px;"></div>';

    view4.insertBefore(box, view4.firstChild);
    document.getElementById('krAgDate').value = new Date().toISOString().slice(0, 10);

    function renderAg() {
      const todayIso = new Date().toISOString().slice(0, 10);
      const list = loadAg().sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); });
      const todayCnt = list.filter(function (x) { return !x.done && x.date === todayIso; }).length;
      const badge = document.getElementById('krTodayBadge');
      badge.textContent = todayCnt ? ('🔔 Bugün Görüşülecek: ' + todayCnt) : 'Bugün: 0 randevu';
      badge.style.background = todayCnt ? '#fee2e2' : '#faeef4';
      badge.style.color = todayCnt ? '#991b1b' : '#761c4c';

      const wrap = document.getElementById('krAgList');
      if (!list.length) {
        wrap.innerHTML = '<div style="font-size:12.5px;color:#5c5161;">Henüz planlanmış koçluk randevusu yok. Yukarıdan yeni seans ekleyebilirsiniz.</div>';
        return;
      }
      wrap.innerHTML = list.map(function (it, idx) {
        const isToday = it.date === todayIso && !it.done;
        return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:7px 9px;border-bottom:1px solid #f5ebf1;background:' + (isToday ? '#fff8fc' : '#fff') + ';border-radius:8px;">' +
          '<div style="font-size:12.5px;' + (it.done ? 'text-decoration:line-through;color:#94a3b8;' : 'color:#2b2030;') + '">' +
            '<strong>' + esc(it.date) + ' ' + esc(it.time || '') + '</strong> · <strong>' + esc(it.student) + '</strong>' +
            (it.note ? ' — ' + esc(it.note) : '') +
            (isToday ? ' <span style="font-size:11px;font-weight:700;color:#b91c1c;">[BUGÜN]</span>' : '') +
          '</div>' +
          '<div style="display:flex;gap:5px;">' +
            '<button type="button" class="krp-btn sec kr-ag-done" data-i="' + idx + '" style="padding:3px 8px;font-size:11.5px;">' + (it.done ? 'Geri Al' : '✅ Yapıldı') + '</button>' +
            '<button type="button" class="krp-btn sec kr-ag-del" data-i="' + idx + '" style="padding:3px 8px;font-size:11.5px;color:#b91c1c;border-color:#fca5a5;">✕</button>' +
          '</div>' +
        '</div>';
      }).join('');

      wrap.querySelectorAll('.kr-ag-done').forEach(function (b) {
        b.addEventListener('click', function () {
          const arr = loadAg();
          const item = arr[Number(b.getAttribute('data-i'))];
          if (item) {
            item.done = !item.done;
            saveAg(arr);
            if (item.done && global.KRActivityLog) {
              global.KRActivityLog.record({ module: 'Koçluk Ajandası', icon: '🗓️', student: item.student, summary: item.student + ' ile 1-1 koçluk seansı tamamlandı', href: 'profesyonel-egitim-koclugu.html' });
            }
            renderAg();
          }
        });
      });
      wrap.querySelectorAll('.kr-ag-del').forEach(function (b) {
        b.addEventListener('click', function () {
          const arr = loadAg();
          arr.splice(Number(b.getAttribute('data-i')), 1);
          saveAg(arr);
          renderAg();
        });
      });
    }

    document.getElementById('krAgAddBtn').addEventListener('click', function () {
      const stu = (document.getElementById('krAgStu').value || '').trim() ||
                  (document.getElementById('stName') && document.getElementById('stName').value.trim()) || 'Öğrenci';
      if (document.body.dataset.academicCoaching && (!/^(?=.*[a-zA-Z])[a-zA-Z0-9_-]{2,28}$/.test(stu) || /\d{11}/.test(stu))) { showProToast('Gerçek ad yerine OGR-8A-01 gibi bir öğrenci kodu kullanın.'); return; }
      const date = document.getElementById('krAgDate').value || new Date().toISOString().slice(0, 10);
      const time = document.getElementById('krAgTime').value || '14:30';
      const note = (document.getElementById('krAgNote').value || '').trim();
      const arr = loadAg();
      arr.push({ student: stu, date: date, time: time, note: note, done: false });
      saveAg(arr);
      document.getElementById('krAgNote').value = '';
      renderAg();
    });

    renderAg();
  }

  // 14) Üye Ol / Giriş Yap Butonu + Sayfa En Altında "Ders Çalışma Programı Oluştur" Çubuğu
  function mountBottomPlanCtaAndAuthLink() {
    const quickBar = document.getElementById('krCoachQuickBar');
    if (quickBar && !document.getElementById('krQuickSignupBtn')) {
      const a = document.createElement('a');
      a.id = 'krQuickSignupBtn';
      a.href = 'panel.html';
      a.className = 'krp-btn sec';
      a.style.cssText = 'text-decoration:none;display:inline-flex;align-items:center;gap:5px;margin-left:6px;margin-bottom:8px;';
      a.textContent = '👤 Üye Ol / Giriş Yap (PDF·Word·Excel Arşiv)';
      const modalBtn = document.getElementById('krOpenStuModalBtn');
      if (modalBtn && modalBtn.parentNode) modalBtn.parentNode.insertBefore(a, modalBtn.nextSibling);
    }

    const mainWrap = document.querySelector('main.kr-wrap');
    if (mainWrap && !document.getElementById('krBottomCreatePlanBar')) {
      const bar = document.createElement('div');
      bar.id = 'krBottomCreatePlanBar';
      bar.style.cssText = 'margin:20px 0 12px;padding:16px 18px;border-radius:16px;background:linear-gradient(135deg,#481332,#761c4c);color:#fff;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;';
      bar.innerHTML =
        '<div><strong style="font-size:15.5px;display:block;">📅 Kişiye Özel Ders Çalışma Programını Oluştur</strong><span style="font-size:12.5px;opacity:.92;">Seçili öğrenci, yazılı notları ve sınav hedefine (LGS / YKS / KPSS) göre planı anında oluşturup ön-arka A4 çıktı alın.</span></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          '<button type="button" id="krBottomGoPlanBtn" style="padding:9px 16px;border-radius:10px;border:none;background:#fff;color:#481332;font-size:13px;font-weight:800;cursor:pointer;">📅 Ders Çalışma Programı Oluştur →</button>' +
          '<button type="button" id="krBottomDuplexBtn" style="padding:9px 14px;border-radius:10px;border:1px solid rgba(255,255,255,.5);background:rgba(255,255,255,.14);color:#fff;font-size:13px;font-weight:700;cursor:pointer;">🖨️ Ön-Arka Kurumsal Çıktı</button>' +
        '</div>';
      mainWrap.appendChild(bar);
      document.getElementById('krBottomGoPlanBtn').addEventListener('click', function () {
        const tab2 = document.querySelector('.kr-tab-btn[data-tab="calisma-plani"]');
        if (tab2) tab2.click();
      });
      document.getElementById('krBottomDuplexBtn').addEventListener('click', function () {
        if (global.KRKurumsalPlanCikti) global.KRKurumsalPlanCikti.openPrintPreview();
      });
    }
  }

  // 15) Afyonkarahisar Tüm Liseler & Bölümler + Hedef Okul/Üniversite "Kaç Net & Kaç Saat Daha?" Motoru
  function mountAfyonTargetGapEngine() {
    const view1 = document.getElementById('view-ders-programi');
    if (!view1 || document.getElementById('krTargetGapBox')) return;

    const TARGETS = [
      { label: 'Afyonkarahisar Süleyman Demirel Fen Lisesi (Merkez)', net: 82, info: 'Fen Lisesi · Sayısal & Fen-Matematik yoğunluklu' },
      { label: 'Afyonkarahisar Kamil Miras Anadolu Lisesi (Merkez)', net: 75, info: 'Anadolu Lisesi · Sınavlı (LGS)' },
      { label: 'Afyonkarahisar Osman Gazi Anadolu Lisesi (Merkez)', net: 68, info: 'Anadolu Lisesi · Sınavlı (LGS)' },
      { label: 'Afyonkarahisar Recep Tayyip Erdoğan Anadolu Lisesi (Merkez)', net: 63, info: 'Anadolu Lisesi · Sınavlı (LGS)' },
      { label: 'Afyonkarahisar TOBB Kız AİHL (Fen & Sosyal Bilimler)', net: 60, info: 'Proje AİHL · Sınavlı (LGS)' },
      { label: 'Sandıklı / Bolvadin / Dinar / Emirdağ Fen Liseleri', net: 64, info: 'İlçe Fen Liseleri · Sınavlı (LGS)' },
      { label: 'Afyonkarahisar MTAL — Bilişim / Elektrik-Elektronik / Makine', net: 45, info: 'Mesleki ve Teknik Anadolu Lisesi (Sınavlı/OBP)' },
      { label: 'Afyonkarahisar Emir Murat Özdilek MTAL — Turizm / Aşçılık', net: 42, info: 'Turizm & Otelcilik · Uygulamalı Eğitim' },
      { label: 'Afyonkarahisar Güzel Sanatlar / Spor Lisesi', net: 45, info: 'Özel Yetenek Sınavı + OBP' },
      { label: 'YKS Hedef: Tıp / Diş Hekimliği / Üst Mühendislik', net: 95, info: 'TYT 95+ Net & AYT 65+ Net' },
      { label: 'YKS Hedef: Bilgisayar-Elektrik Müh. / Hukuk / Psikoloji', net: 80, info: 'TYT 80+ Net & AYT 50+ Net' },
      { label: 'YKS Hedef: PDR / Öğretmenlikler / İİBF', net: 65, info: 'TYT 65+ Net & AYT 38+ Net' }
    ];

    const box = document.createElement('div');
    box.id = 'krTargetGapBox';
    box.className = 'krp-box';
    box.innerHTML =
      '<div class="krp-title">🎯 Hedef Lise (Afyonkarahisar Tüm Liseler &amp; Bölümler) / Hedef Üniversite &amp; Net Farkı Motoru</div>' +
      '<div class="krp-grid" style="margin-bottom:8px;">' +
        '<div style="grid-column:span 2;"><label style="font-size:12px;font-weight:700;color:#5c5161;">Hedef Okul / Bölüm Seçin</label>' +
          '<select id="krTargetSchoolSel" class="krp-inp">' +
            TARGETS.map(function (t, i) { return '<option value="' + i + '">' + esc(t.label + ' (~' + t.net + ' Net)') + '</option>'; }).join('') +
          '</select>' +
        '</div>' +
        '<div><label style="font-size:12px;font-weight:700;color:#5c5161;">Mevcut Deneme Neti</label><input id="krMyCurNet" type="number" min="0" max="120" value="55" class="krp-inp" /></div>' +
      '</div>' +
      '<div id="krTargetGapResult" class="krp-tip"></div>';

    const prep = document.getElementById('krPrepPickerBox');
    if (prep && prep.nextSibling) view1.insertBefore(box, prep.nextSibling);
    else view1.insertBefore(box, view1.firstChild);

    function updateGap() {
      const t = TARGETS[Number(document.getElementById('krTargetSchoolSel').value)] || TARGETS[0];
      const cur = Number(document.getElementById('krMyCurNet').value) || 0;
      const gap = Math.max(0, t.net - cur);
      const extraMin = gap > 0 ? Math.min(90, Math.max(20, Math.round(gap * 2.5))) : 0;
      const extraQ = gap > 0 ? Math.min(80, Math.max(15, Math.round(gap * 2))) : 0;
      const summary = gap > 0
        ? ('🎯 Hedef: ' + t.label + ' (' + t.info + ') | Mevcut: ' + cur + ' Net → Hedef: ' + t.net + ' Net (+' + gap + ' net daha gerekli · Günde +' + extraMin + ' dk odak etüt ve +' + extraQ + ' soru önerilir)')
        : ('🏆 Tebrikler! Mevcut netiniz (' + cur + ') ' + t.label + ' hedef bandında (~' + t.net + ' net). Düzenli deneme ve tekrar ile bu seviyeyi koruyun!');
      document.getElementById('krTargetGapResult').textContent = summary;
      try { localStorage.setItem('kr_active_target_gap_v1', summary); } catch (_) {}
      const tgtNetEl = document.getElementById('krTargetNet');
      if (tgtNetEl) { tgtNetEl.value = String(t.net); }
    }

    document.getElementById('krTargetSchoolSel').addEventListener('change', updateGap);
    document.getElementById('krMyCurNet').addEventListener('input', updateGap);
    updateGap();
  }

  // 16) Üstte Sabit Aktif Öğrenci Özet Şeridi (4 sekmede de görünür)
  function mountStickyStudentSummaryBar() {
    const mainWrap = document.querySelector('main.kr-wrap');
    if (!mainWrap || document.getElementById('krStickySummaryBar')) return;
    const bar = document.createElement('div');
    bar.id = 'krStickySummaryBar';
    bar.style.cssText = 'position:sticky;top:6px;z-index:30;background:rgba(255,252,253,.96);backdrop-filter:blur(6px);border:1.5px solid #e4c7d8;border-radius:12px;padding:8px 14px;margin:0 0 12px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;box-shadow:0 4px 14px rgba(72,19,50,.08);font-size:12.5px;';
    mainWrap.insertBefore(bar, mainWrap.firstChild);

    function refresh() {
      const stName = (document.getElementById('stName') && document.getElementById('stName').value.trim()) ||
                     (document.getElementById('qcName') && document.getElementById('qcName').value.trim()) || 'OGR-8A-01';
      const rec = getStudentTrack();
      const lastT = rec.trials && rec.trials.length ? rec.trials[rec.trials.length - 1] : null;
      const ciCnt = rec.checkin && Array.isArray(rec.checkin.days) ? rec.checkin.days.filter(Boolean).length : 0;
      const tgt = rec.targetNet || 75;
      bar.innerHTML =
        '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">' +
          '<strong style="color:#481332;">🎓 ' + esc(stName) + '</strong>' +
          '<span style="color:#5c5161;">🎯 Hedef: <strong>' + esc(tgt) + ' net</strong></span>' +
          '<span style="color:#5c5161;">📊 Son Deneme: <strong>' + (lastT ? (lastT.total + ' net') : 'Henüz yok') + '</strong></span>' +
          '<span style="color:#761c4c;font-weight:700;">🔥 Check-In: ' + ciCnt + '/7</span>' +
        '</div>' +
        '<span style="font-size:11px;color:#5c5161;">1. Profil → 2. Plan → 3. Deneme → 4. Karne</span>';
    }
    refresh();
    global.addEventListener('kr:activeStudentChanged', refresh);
    global.addEventListener('kr:trackUpdated', refresh);
    const stEl = document.getElementById('stName');
    if (stEl) stEl.addEventListener('change', refresh);
  }

  function init() {
    injectStyles();
    enhanceWorkspaceTabs();
    const isolated = document.body.dataset.academicCoaching === 'true';
    // Hassas PDR senkronizasyonu yalnizca isolated=false iken calisir; akademik kocluk araclari her zaman aktiftir.
    if (!isolated) {
      syncUnifiedStudentPool();
      syncQuickBarWithKpis();
      enhanceQuickStudentSelector();
    }
    mountStickyStudentSummaryBar();
    mountPrepStudentPickerAndPedagogy();
    mountAfyonTargetGapEngine();
    mountAcademicTrackingSuite();
    mountParentReportAndSelfEval();
    mountCoachingProcessAndPresets();
    mountCoachingAgenda();
    mountCorporatePlanFooter();
    mountBottomPlanCtaAndAuthLink();
    enableBlockQuickEdit();
    mountBackupAndPngButtons();
    if (global.KRActivityLog) {
      global.KRActivityLog.mountBar('main.kr-wrap', 4);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
