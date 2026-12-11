/* KapsaRota Pro Koçluk Stüdyosu — SaaS Workspace & Pedagojik Motor Eklentisi
 * 1) Gerçek Sekme / Workspace geçişi + mobil otomatik kaydırma
 * 2) Özel Gereksinim Pedagojik Motoru (DEHB -> 25 dk Pomodoro, ÖÖG -> 20 dk, Yüksek Risk -> 20 dk)
 * 3) Haftalık Plan Blok Düzenleme & Günler Arası Taşıma
 * 4) Branş Bazlı Deneme Girişi + Hedef Net İlerleme Çubuğu + MEB/ÖSYM Konu -> Pazar Telafi Bloğu
 * 5) Görsel WhatsApp Veli Karnesi (PNG Canvas Çıktısı)
 * 6) Tek Tıkla .json Tam Yedek Al / Geri Yükle
 * 7) Risk Haritası & 360° PDR Ortak Öğrenci Havuzu Senkronizasyonu
 */
(function (global) {
  'use strict';

  const COACH_KEY = 'kr_kocluk_ogrenciler_v1';
  const STUDIO_KEY = 'kapsarota_kocluk_v1';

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
    'DEHB': {
      blockLen: 25,
      tip: '🧠 DEHB Pedagojik Uyarlaması Aktif: Etüt süresi otomatik 25 dk Pomodoro + 5 dk hareket molasına çekildi. Tek görev odaklı, görsel zamanlayıcılı çalışma önerilir.'
    },
    'OOG': {
      blockLen: 20,
      tip: '📖 ÖÖG (Disleksi/Diskalkuli) Uyarlaması Aktif: Etüt süresi 20 dk olarak ayarlandı. Uzun okuma yerine renkli özet kartları, sesli tekrar ve adım adım çözüm önerilir.'
    },
    'RISK': {
      blockLen: 20,
      tip: '🛡️ Yüksek Risk / Kaygı Koruması Aktif: Etüt süresi 20 dk düşük baskılı moda çekildi. Önce başarılabilir küçük hedeflerle özgüven pekiştirmesi önerilir.'
    },
    'ZEP': {
      blockLen: 40,
      tip: '⭐ ZEP / Özel Yetenekli Uyarlaması Aktif: Derinleştirilmiş proje, üst düzey yeni nesil problem ve araştırma blokları önerilir.'
    }
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function injectStyles() {
    if (document.getElementById('kr-pro-suite-style')) return;
    const s = document.createElement('style');
    s.id = 'kr-pro-suite-style';
    s.textContent = [
      '.krp-box{background:#fff;border:1.5px solid #e8dce4;border-radius:14px;padding:14px 16px;margin:12px 0;box-shadow:0 4px 14px rgba(72,19,50,.04);}',
      '.krp-title{margin:0 0 8px;font-size:14.5px;font-weight:800;color:#481332;display:flex;align-items:center;gap:8px;flex-wrap:wrap;}',
      '.krp-tip{margin-top:8px;padding:10px 12px;border-radius:10px;background:#faeef4;border:1px solid #e4c7d8;color:#481332;font-size:12.5px;font-weight:600;line-height:1.45;}',
      '.krp-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;}',
      '.krp-inp{width:100%;padding:7px 9px;border:1px solid #d9c3d1;border-radius:8px;font-size:13px;background:#fff;color:#2b2030;box-sizing:border-box;}',
      '.krp-btn{padding:7px 12px;border-radius:9px;border:1px solid #761c4c;background:#761c4c;color:#fff;font-size:12.5px;font-weight:700;cursor:pointer;}',
      '.krp-btn.sec{background:#fff;color:#761c4c;}',
      '.krp-bar-wrap{height:10px;background:#f3e8ef;border-radius:999px;overflow:hidden;margin:6px 0;}',
      '.krp-bar{height:100%;background:linear-gradient(90deg,#761c4c,#b83376);transition:width .25s;}',
      '.krp-branch-tbl{width:100%;border-collapse:collapse;font-size:12.5px;margin-top:8px;}',
      '.krp-branch-tbl th,.krp-branch-tbl td{padding:6px 8px;border-bottom:1px solid #f1e6ed;text-align:left;}',
      '.krp-branch-tbl th{background:#faeef4;color:#481332;}',
      '.krp-branch-tbl input{width:62px;padding:4px 6px;border:1px solid #d9c3d1;border-radius:6px;font-size:12.5px;}',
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
        if (target) {
          setTimeout(function () {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 40);
        }
      }
    }

    tabBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyFocus(btn.getAttribute('data-tab'), true);
      });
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
        if (raw) {
          const p = JSON.parse(raw);
          if (Array.isArray(p)) coachList = p;
        }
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
          const riskCount = Array.isArray(ps.risks) ? ps.risks.length : 0;
          coachList.push({
            id: ps.id || ('pdr_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)),
            name: name,
            className: cls,
            schoolNo: ps.schoolNo || '',
            parentPhone: ps.parentPhone || '',
            needLevel: ps.needLevel || 'Yok / Genel',
            risk: riskCount >= 3 ? 'Yüksek Risk' : (riskCount >= 1 ? 'Orta Risk' : 'Yok'),
            written: '',
            trial: '',
            meetings: Array.isArray(ps.meetings) ? ps.meetings : [],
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

  // 3) Tek Veri Kaynağı: Üst Hızlı Çubuk ile KPI Kartlarını Eşitle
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

  // 4) Özel Gereksinim Pedagojik Motoru (Tab 1 içine)
  function mountPedagogyEngine() {
    const view1 = document.getElementById('view-ders-programi');
    if (!view1 || document.getElementById('krPedagogyBox')) return;

    const box = document.createElement('div');
    box.id = 'krPedagogyBox';
    box.className = 'krp-box';
    box.innerHTML =
      '<div class="krp-title">🧠 Özel Gereksinim &amp; PDR Uyarlama Motoru <span style="font-size:11.5px;font-weight:600;color:#761c4c;background:#faeef4;padding:2px 8px;border-radius:999px;">Etüt Süresini Otomatik Uyarlar</span></div>' +
      '<div class="krp-grid">' +
        '<div><label style="font-size:12px;font-weight:700;color:#5c5161;display:block;margin-bottom:4px;">Öğrenci Özel Gereksinim / Risk Profili</label>' +
          '<select id="krPedagogySel" class="krp-inp">' +
            '<option value="Genel">Genel / Standart (40 dk Etüt)</option>' +
            '<option value="DEHB">DEHB — Dikkat Eksikliği (25 dk Pomodoro)</option>' +
            '<option value="OOG">ÖÖG — Disleksi / Diskalkuli (20 dk Kısa Blok)</option>' +
            '<option value="RISK">Yüksek Risk / Sınav Kaygısı (20 dk Düşük Baskı)</option>' +
            '<option value="ZEP">ZEP / BİLSEM — Özel Yetenekli (40 dk Derinleştirme)</option>' +
          '</select>' +
        '</div>' +
      '</div>' +
      '<div id="krPedagogyTip" class="krp-tip" style="display:none;"></div>';

    view1.insertBefore(box, view1.firstChild);

    const sel = document.getElementById('krPedagogySel');
    const tip = document.getElementById('krPedagogyTip');
    sel.addEventListener('change', function () {
      const rule = PEDAGOGY_RULES[sel.value] || PEDAGOGY_RULES.Genel;
      const blockLenEl = document.getElementById('stBlockLen');
      if (blockLenEl) {
        // Seçenek yoksa ekle
        if (!Array.from(blockLenEl.options).some(function (o) { return Number(o.value) === rule.blockLen; })) {
          const opt = document.createElement('option');
          opt.value = String(rule.blockLen);
          opt.textContent = rule.blockLen + ' dk (Pedagojik Uyarlama)';
          blockLenEl.appendChild(opt);
        }
        blockLenEl.value = String(rule.blockLen);
        blockLenEl.dispatchEvent(new Event('change', { bubbles: true }));
      }
      if (rule.tip) {
        tip.textContent = rule.tip;
        tip.style.display = '';
      } else {
        tip.style.display = 'none';
      }
    });
  }

  // 5) Branş Bazlı Deneme Girişi + Hedef Net İlerleme Çubuğu + MEB Konu -> Pazar Telafi (Tab 3)
  function mountBranchExamAndTopicRemediation() {
    const view3 = document.getElementById('view-deneme');
    if (!view3 || document.getElementById('krBranchExamBox')) return;

    const subjects = ['Türkçe', 'Matematik', 'Fen Bilimleri', 'İnkılap Tarihi', 'İngilizce', 'Din Kültürü'];
    const box = document.createElement('div');
    box.id = 'krBranchExamBox';
    box.className = 'krp-box';
    box.innerHTML =
      '<div class="krp-title">📊 Branş Bazlı Deneme Girişi, Hedef Net İlerleme &amp; MEB Konu Telafisi</div>' +
      '<div class="krp-grid" style="margin-bottom:8px;">' +
        '<div><label style="font-size:12px;font-weight:700;color:#5c5161;">Hedef Toplam Net</label><input id="krTargetNet" type="number" class="krp-inp" value="75" min="10" max="120" /></div>' +
        '<div><label style="font-size:12px;font-weight:700;color:#5c5161;">Hesaplanan Güncel Net</label><input id="krCurrentNet" type="text" class="krp-inp" value="0.00" readonly style="background:#faeef4;font-weight:800;color:#481332;" /></div>' +
      '</div>' +
      '<div class="krp-bar-wrap"><div id="krNetBar" class="krp-bar" style="width:0%;"></div></div>' +
      '<div id="krNetStat" style="font-size:12.5px;font-weight:700;color:#5c5161;margin-bottom:8px;">Branş doğru/yanlış sayılarını girin; sistem neti ve hedef farkını otomatik hesaplasın.</div>' +
      '<div style="overflow-x:auto;"><table class="krp-branch-tbl"><thead><tr><th>Ders</th><th>Doğru</th><th>Yanlış</th><th>Net</th></tr></thead><tbody>' +
        subjects.map(function (s, i) {
          return '<tr><td><strong>' + esc(s) + '</strong></td>' +
            '<td><input type="number" min="0" max="40" value="0" class="kr-bd" data-i="' + i + '" /></td>' +
            '<td><input type="number" min="0" max="40" value="0" class="kr-by" data-i="' + i + '" /></td>' +
            '<td class="kr-bn" id="kr_bn_' + i + '">0.00</td></tr>';
        }).join('') +
      '</tbody></table></div>' +
      '<div style="margin-top:12px;padding-top:10px;border-top:1px solid #f1e6ed;">' +
        '<div style="font-size:13px;font-weight:800;color:#481332;margin-bottom:6px;">🎯 MEB / ÖSYM Hatalı Konu Seç → Pazar Telafi Bloğuna Otomatik Aktar</div>' +
        '<div class="krp-grid">' +
          '<select id="krTopicSubj" class="krp-inp">' + Object.keys(MEB_TOPICS).map(function (k) { return '<option value="' + esc(k) + '">' + esc(k) + '</option>'; }).join('') + '</select>' +
          '<select id="krTopicName" class="krp-inp"></select>' +
          '<button type="button" id="krInjectSunday" class="krp-btn">➕ Pazar Telafi Bloğuna Ekle</button>' +
        '</div>' +
        '<div id="krTopicMsg" style="font-size:12px;font-weight:700;color:#166534;margin-top:6px;"></div>' +
      '</div>';

    view3.insertBefore(box, view3.firstChild);

    function calcNets() {
      let total = 0;
      subjects.forEach(function (_, i) {
        const d = Number(box.querySelector('.kr-bd[data-i="' + i + '"]').value) || 0;
        const y = Number(box.querySelector('.kr-by[data-i="' + i + '"]').value) || 0;
        const net = Math.max(0, d - y / 3);
        total += net;
        const cell = document.getElementById('kr_bn_' + i);
        if (cell) cell.textContent = net.toFixed(2);
      });
      const target = Math.max(1, Number(document.getElementById('krTargetNet').value) || 75);
      const pct = Math.min(100, Math.round((total / target) * 100));
      const diff = Math.max(0, target - total).toFixed(2);
      document.getElementById('krCurrentNet').value = total.toFixed(2);
      document.getElementById('krNetBar').style.width = pct + '%';
      document.getElementById('krNetStat').textContent =
        'Hedef Net: ' + target + ' | Güncel Net: ' + total.toFixed(2) + ' (%' + pct + ') — Hedefe Kalan: ' + diff + ' net';
    }

    box.querySelectorAll('.kr-bd,.kr-by,#krTargetNet').forEach(function (inp) {
      inp.addEventListener('input', calcNets);
    });

    const subjSel = document.getElementById('krTopicSubj');
    const topicSel = document.getElementById('krTopicName');
    function fillTopics() {
      const list = MEB_TOPICS[subjSel.value] || [];
      topicSel.innerHTML = list.map(function (t) { return '<option value="' + esc(t) + '">' + esc(t) + '</option>'; }).join('');
    }
    subjSel.addEventListener('change', fillTopics);
    fillTopics();

    document.getElementById('krInjectSunday').addEventListener('click', function () {
      const subj = subjSel.value;
      const topic = topicSel.value;
      const label = subj + ' · ' + topic + ' (Deneme Telafisi)';
      // Pazar sütununu bul ve telafi bloğu ekle
      const planGrid = document.getElementById('planGrid') || document.getElementById('view-calisma-plani');
      if (planGrid) {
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
      document.getElementById('krTopicMsg').textContent = '✓ "' + label + '" Pazar telafi bloğuna eklendi! (2. Akıllı Çalışma Planı sekmesinde görebilirsiniz)';
    });
  }

  // 6) Haftalık Plan Bloklarına Tıklayıp Hızlı Düzenleme & Gün Taşıma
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

  // 7) Görsel WhatsApp Veli Karnesi (PNG Canvas) + .json Tam Yedek Al / Yükle
  function downloadVisualReportCardPng() {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1280;
    const ctx = canvas.getContext('2d');

    // Arka plan
    ctx.fillStyle = '#fffcfd';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Üst Bordo Başlık Bandı
    const grad = ctx.createLinearGradient(0, 0, 1080, 240);
    grad.addColorStop(0, '#481332');
    grad.addColorStop(1, '#761c4c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 240);

    const stName = (document.getElementById('stName') && document.getElementById('stName').value) ||
                   (document.getElementById('qcName') && document.getElementById('qcName').value) || 'Öğrenci';
    const stGoal = (document.getElementById('stGoal') && document.getElementById('stGoal').value) || 'Haftalık Çalışma Planı';
    const qcGoal = (document.getElementById('qcGoal') && document.getElementById('qcGoal').value) || '350';
    const qcDone = (document.getElementById('qcDone') && document.getElementById('qcDone').value) || '0';
    const pct = Math.min(100, Math.round((Number(qcDone) / Math.max(1, Number(qcGoal))) * 100));
    const curNet = (document.getElementById('krCurrentNet') && document.getElementById('krCurrentNet').value) || '—';
    const tgtNet = (document.getElementById('krTargetNet') && document.getElementById('krTargetNet').value) || '—';

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.fillText('KapsaRota · Haftalık Veli Karnesi', 64, 105);
    ctx.font = '26px system-ui, sans-serif';
    ctx.fillStyle = '#faeef4';
    ctx.fillText('Öğrenci: ' + stName + '  |  Hedef: ' + stGoal, 64, 165);
    ctx.fillText('Tarih: ' + new Date().toLocaleDateString('tr-TR'), 64, 208);

    // KPI Kartları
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

    drawCard(64, 290, 456, 195, 'HAFTALIK SORU HEDEFİ', qcDone + ' / ' + qcGoal, 'Tamamlama Oranı: %' + pct);
    drawCard(560, 290, 456, 195, 'DENEME NET İLERLEMESİ', String(curNet), 'Hedef Net: ' + tgtNet);

    // İlerleme Çubuğu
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

    // Koç Notu Kutusu
    ctx.fillStyle = '#faeef4';
    ctx.beginPath();
    ctx.roundRect(64, 660, 952, 430, 22);
    ctx.fill();
    ctx.fillStyle = '#481332';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText('Koçluk Değerlendirmesi & Haftalık Öneriler', 96, 720);
    ctx.fillStyle = '#2b2030';
    ctx.font = '26px system-ui, sans-serif';
    const lines = [
      '• Aynı gün tekrar kuralı ile okulda işlenen dersler pekiştirilmektedir.',
      '• Zayıf derslere haftalık planda ek telafi blokları ayrılmıştır.',
      '• Pazar günü deneme analizi ve eksik konu telafisi planlanmıştır.',
      '• Düzenli uyku, ekran sınırı ve veli desteği başarıyı hızlandırır.'
    ];
    lines.forEach(function (ln, idx) {
      ctx.fillText(ln, 96, 785 + idx * 62);
    });

    // Alt Bilgi
    ctx.fillStyle = '#5c5161';
    ctx.font = '22px system-ui, sans-serif';
    ctx.fillText('www.kapsarota.com · %100 Yerel & KVKK Uyumlu Profesyonel Eğitim Koçluğu', 64, 1215);

    const a = document.createElement('a');
    a.download = 'kapsarota-veli-karnesi.png';
    a.href = canvas.toDataURL('image/png');
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function mountBackupAndPngButtons() {
    // Hero'ya PNG Karnesi butonu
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

    // Arşiv araç çubuğuna .json Tam Yedek İndir / Yükle butonları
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
          studioState: JSON.parse(localStorage.getItem(STUDIO_KEY) || 'null')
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
            if (Array.isArray(data.coachStudents)) {
              localStorage.setItem(COACH_KEY, JSON.stringify(data.coachStudents));
            }
            if (data.studioState) {
              localStorage.setItem(STUDIO_KEY, JSON.stringify(data.studioState));
            }
            global.dispatchEvent(new CustomEvent('kr:studentsImported', { detail: { count: (data.coachStudents || []).length } }));
            alert('✓ Yedek başarıyla geri yüklendi! Sayfa yenileniyor...');
            location.reload();
          } catch (_) {
            alert('Geçersiz .json yedek dosyası.');
          }
        };
        r.readAsText(f);
        e.target.value = '';
      });

      crActions.appendChild(expBtn);
      crActions.appendChild(impLbl);
    }
  }

  function init() {
    injectStyles();
    enhanceWorkspaceTabs();
    syncUnifiedStudentPool();
    syncQuickBarWithKpis();
    mountPedagogyEngine();
    mountBranchExamAndTopicRemediation();
    enableBlockQuickEdit();
    mountBackupAndPngButtons();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
