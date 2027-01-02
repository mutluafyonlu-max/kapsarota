/* KapsaRota — Tek Öğrenci Dosyası Köprüsü (BEP -> Sınav -> Tutanak -> Dönem Sonu) & Otomatik Teftiş/Mevzuat Denetleyicisi (Compliance Lint) */
(function () {
  if (window.__krBepTekDosyaLoaded) return;
  window.__krBepTekDosyaLoaded = true;

  const FILE_KEY = 'kr_bep_active_file_v1';
  const ALT_KEY = 'kr_bep_alt_kazanim_v1';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function loadActive() { try { return JSON.parse(localStorage.getItem(FILE_KEY) || 'null'); } catch { return null; } }
  function saveActive(obj) { try { localStorage.setItem(FILE_KEY, JSON.stringify(obj)); return true; } catch { return false; } }
  function loadAlt() { try { return JSON.parse(localStorage.getItem(ALT_KEY) || '[]'); } catch { return []; } }

  function collectBepSnapshot() {
    var getVal = function (ids) {
      for (var i = 0; i < ids.length; i++) {
        var el = document.getElementById(ids[i]);
        if (el && el.value) return el.value.trim();
      }
      return '';
    };
    var student = getVal(['bepStudent', 'bepCode', 'stName', 'ogrenciAdi', 'studentCode']) || 'Aktif BEP Öğrencisi';
    var grade = getVal(['bepGrade', 'gradeSelect', 'sinif']) || '';
    var course = getVal(['bepArea', 'bepCourse', 'courseSelect', 'ders']) || '';
    var diag = getVal(['bepDiag', 'diagSelect', 'tani']) || '';
    var kdas = [];
    // The main form re-renders only search matches. Read all selected rows, then restore the view.
    var filter = document.getElementById('skillSearch');
    var query = filter && filter.value;
    function setFilter(value) {
      filter.value = value;
      filter.dispatchEvent(new Event('input'));
    }
    try {
      if (query) setFilter('');
      document.querySelectorAll('.skill-row .kr-decision input[type="checkbox"]:checked').forEach(function (chk) {
        if (chk.disabled) return;
        var row = chk.closest('.skill-row');
        var title = row.querySelector('.skill-text strong');
        var outcome = row.querySelector('.skill-text strong + span');
        var name = title && title.textContent.trim().replace(/^\d+\.\s*/, '');
        var desc = outcome && outcome.textContent.trim();
        if (name) kdas.push(name + (desc && desc !== name ? ' — ' + desc : ''));
      });
    } finally {
      if (query) setFilter(query);
    }
    loadAlt().forEach(function (x) {
      kdas.push('[' + (x.grade === '0' ? 'Okul Öncesi' : x.grade + '. Sınıf') + ' · ' + x.course + '] ' + x.topic + (x.kda ? ' — ' + x.kda : ''));
    });
    var uniq = Array.from(new Set(kdas));
    return { student: student, grade: grade, course: course, diag: diag, kdas: uniq, updatedAt: new Date().toISOString() };
  }

  function runComplianceLint() {
    var path = window.location.pathname;
    var issues = [];
    var ok = [];

    /* 1) DEO %40 Yasal Üst Sınır Kontrolü (ÖEHY Md. 25) */
    if (/destek-egitim-odasi/i.test(path)) {
      var totEl = document.getElementById('deoTotalHours') || document.getElementById('totalHours') || document.querySelector('input[id*="Hours"]');
      var deoEl = document.getElementById('deoHours') || document.getElementById('supportHours');
      var tot = totEl ? Number(totEl.value) : 0;
      var deo = deoEl ? Number(deoEl.value) : 0;
      if (tot > 0) {
        var maxAllowed = Math.floor(tot * 0.40);
        if (deo > maxAllowed) {
          issues.push('❌ ÖEHY Md. 25 İhlali: Haftalık ' + tot + ' saat için Destek Eğitim Odası en fazla ' + maxAllowed + ' saat (%40) olabilir (girilen: ' + deo + ' saat).');
        } else {
          ok.push('✅ DEO %40 yasal üst sınırı uyumlu (' + deo + '/' + maxAllowed + ' saat).');
        }
      } else {
        ok.push('✅ DEO %40 denetleyicisi aktif (ÖEHY Md. 25).');
      }
    }

    /* 2) 5395 Danışmanlık Tedbiri Süre & Aralık Kontrolü (24.04.2026 Tebliği) */
    if (/danismanlik-tedbiri/i.test(path)) {
      var notifyEl = document.getElementById('tNotifyDate');
      var startEl = document.getElementById('p3Start');
      var intEl = document.getElementById('p3Interval');
      var cntEl = document.getElementById('p3Count');
      if (intEl && Number(intEl.value) > 15) issues.push('⚠️ 24.04.2026 Tebliği: Oturum sıklığı 15 günü aşmamalıdır (girilen: ' + intEl.value + ' gün).');
      else if (intEl) ok.push('✅ Oturum sıklığı 15 gün kuralına uygun.');
      if (cntEl && Number(cntEl.value) < 8) issues.push('⚠️ 24.04.2026 Tebliği: Asgari 8 oturum planlanmalıdır (girilen: ' + cntEl.value + ').');
      else if (cntEl) ok.push('✅ Asgari 8 oturum şartı sağlanıyor.');
      if (notifyEl && startEl && notifyEl.value && startEl.value && startEl.value < notifyEl.value) {
        issues.push('⚠️ İlk oturum tarihi kararın tebliğ tarihinden önce görünüyor.');
      }
      ok.push('ℹ️ Md. 9 sürelerini ayrıca kontrol edin. Kurumun personel görevlendirmesi en geç 5 iş günü, personelin süreci başlatması kendisine tebliğden itibaren en geç 3 iş günü içinde yapılır. Plan, çocuk ve aile ile ilk görüşmeden sonra en geç 5 iş günü içinde mahkemeye sunulur.');
    }

    /* 3) Tatil & Hafta Sonu Çakışması Kontrolü (Tüm tarih inputlarında) */
    document.querySelectorAll('input[type="date"]').forEach(function (inp) {
      if (!inp.value) return;
      var d = new Date(inp.value + 'T12:00:00');
      var day = d.getDay();
      if (day === 0 || day === 6) {
        issues.push('⚠️ Hafta sonu çakışması: ' + inp.value + ' tarihi Cumartesi/Pazar gününe denk geliyor.');
      }
      if (inp.value >= '2027-01-25' && inp.value <= '2027-02-05') {
        issues.push('⚠️ Yarıyıl tatili çakışması: ' + inp.value + ' tarihi 2026–2027 yarıyıl tatiline denk geliyor.');
      } else if ((inp.value >= '2026-11-16' && inp.value <= '2026-11-20') ||
                 (inp.value >= '2027-03-08' && inp.value <= '2027-03-12')) {
        issues.push('⚠️ Ara tatil çakışması: ' + inp.value);
      } else if (inp.value === '2026-10-28') {
        issues.push('⚠️ 28 Ekim saat 13.00’ten itibaren tatildir.');
      } else if (['2026-10-29', '2027-01-01', '2027-04-23', '2027-05-01'].includes(inp.value) ||
                 (inp.value >= '2027-05-16' && inp.value <= '2027-05-19')) {
        issues.push('⚠️ Resmî tatil çakışması: ' + inp.value);
      }
    });

    /* 4) BEP Eksik Alan & İmza Hatırlatması */
    if (/otomatik-bep-olusturucu|bep-sinavi|bep-toplanti|bep-donem-sonu/i.test(path)) {
      ok.push('✅ BEP Geliştirme Birimi imza bloğu ve okul müdürü onayı indirme öncesi kontrol edilmelidir.');
    }

    return { issues: issues, ok: ok };
  }

  function init() {
    var main = document.querySelector('main') || document.body;
    if (!main || document.getElementById('krTekDosyaBar')) return;
    var path = window.location.pathname;
    var isBepMain = /otomatik-bep-olusturucu/i.test(path);
    var isBepSub = /bep-sinavi-hazirlama|bep-toplanti-tutanaklari|bep-donem-sonu-paketi/i.test(path);

    var bar = document.createElement('section');
    bar.id = 'krTekDosyaBar';
    bar.style.cssText = 'margin:14px auto;max-width:1120px;padding:12px 16px;border-radius:14px;background:#fff;border:1.5px solid #d9b8cb;box-shadow:0 4px 14px rgba(72,19,50,.05);font-family:inherit;';

    var active = loadActive();
    var bridgeHtml = '';
    if (isBepMain) {
      bridgeHtml =
        '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">' +
          '<strong style="font-size:13.5px;color:#481332;">🔗 Tek Öğrenci Dosyası (BEP → Sınav → Tutanak → Dönem Sonu)</strong>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
            '<button type="button" id="krSaveTekDosyaBtn" style="padding:6px 11px;border-radius:8px;border:none;background:#761c4c;color:#fff;font-size:12px;font-weight:700;cursor:pointer;">💾 KDA\'ları Tek Dosyaya Aktar</button>' +
            '<a href="ortak-bep-masasi.html" style="padding:6px 10px;border-radius:8px;background:#faf5f8;border:1px solid #d9c3d1;color:#481332;font-size:12px;font-weight:700;text-decoration:none;">🤝 Ortak BEP Masası →</a>' +
            '<a href="bep-sinavi-hazirlama.html" style="padding:6px 10px;border-radius:8px;background:#faf5f8;border:1px solid #d9c3d1;color:#481332;font-size:12px;font-weight:700;text-decoration:none;">📝 BEP Sınavı →</a>' +
            '<a href="bep-toplanti-tutanaklari.html" style="padding:6px 10px;border-radius:8px;background:#faf5f8;border:1px solid #d9c3d1;color:#481332;font-size:12px;font-weight:700;text-decoration:none;">📋 Toplantı Tutanağı →</a>' +
            '<a href="bep-donem-sonu-paketi.html" style="padding:6px 10px;border-radius:8px;background:#faf5f8;border:1px solid #d9c3d1;color:#481332;font-size:12px;font-weight:700;text-decoration:none;">🎓 Dönem Sonu →</a>' +
          '</div>' +
        '</div>' +
        '<div id="krTekDosyaMsg" style="font-size:12px;color:#166534;margin-bottom:6px;">' +
          (active ? 'Aktif dosya: ' + esc(active.student) + ' (' + (active.kdas ? active.kdas.length : 0) + ' KDA hazır)' : 'BEP kazanımlarını seçip "KDA\'ları Tek Dosyaya Aktar"a bastığınızda diğer modüllerde Getir düğmesiyle erişebilirsiniz.') +
        '</div>';
    } else if (isBepSub) {
      bridgeHtml =
        '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">' +
          '<strong style="font-size:13.5px;color:#481332;">🔗 Tek Öğrenci Dosyası Köprüsü</strong>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">' +
            (active
              ? '<button type="button" id="krPullTekDosyaBtn" style="padding:6px 11px;border-radius:8px;border:none;background:#761c4c;color:#fff;font-size:12px;font-weight:700;cursor:pointer;">📥 Aktif BEP\'ten KDA\'ları Getir (' + esc(active.student) + ' · ' + (active.kdas ? active.kdas.length : 0) + ' KDA)</button>'
              : '<span style="font-size:12px;color:#6d5b73;">Henüz aktif BEP dosyası yok.</span>') +
            '<a href="otomatik-bep-olusturucu.html" style="padding:6px 10px;border-radius:8px;background:#faf5f8;border:1px solid #d9c3d1;color:#481332;font-size:12px;font-weight:700;text-decoration:none;">← Otomatik BEP\'e Dön</a>' +
          '</div>' +
        '</div>' +
        '<div id="krTekDosyaMsg" style="font-size:12px;color:#166534;margin-bottom:6px;"></div>';
    }

    if (isBepMain) bridgeHtml = '<details class="krCompact no-print"><summary>Öğrenci dosyası · Hedefleri aktar ve belgelere geç</summary>' + bridgeHtml + '</details>';
    bar.innerHTML = bridgeHtml +
      '<div id="krLintBox" style="padding:8px 10px;border-radius:9px;background:#fcfafc;border:1px solid #ece3ea;font-size:12.5px;color:#3d2b3f;"></div>';

    main.prepend(bar);

    function renderLint() {
      var res = runComplianceLint();
      var box = document.getElementById('krLintBox');
      if (!box) return;
      var html = '<strong style="color:#481332;">🛡️ Otomatik Teftiş &amp; Mevzuat Denetleyicisi:</strong> ';
      if (res.issues.length) {
        html += '<span style="color:#b91c1c;font-weight:700;">' + res.issues.length + ' uyarı tespit edildi</span><ul style="margin:4px 0 0;padding-left:18px;color:#991b1b;">' +
          res.issues.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul>';
      } else {
        html += '<span style="color:#166534;font-weight:700;">Kontrol edilen alanlarda uyarı yok. Bu kontrol mevzuata uygunluk onayı vermez.</span>';
      }
      if (res.ok.length) {
        html += '<div style="margin-top:4px;font-size:11.5px;color:#5c5161;">' + res.ok.map(esc).join(' · ') + '</div>';
      }
      box.innerHTML = html;
    }

    renderLint();
    document.addEventListener('change', function (e) {
      if (e.target && (e.target.type === 'date' || e.target.type === 'number' || e.target.tagName === 'SELECT')) renderLint();
    });

    var saveBtn = document.getElementById('krSaveTekDosyaBtn');
    if (saveBtn) {
      saveBtn.addEventListener('click', function () {
        var snap = collectBepSnapshot();
        var msg = document.getElementById('krTekDosyaMsg');
        if (!snap.kdas.length) { msg.textContent = 'Önce ölçülmüş bir beceriyi hedef olarak seçin. Önceki kayıt değişmedi.'; return; }
        if (!saveActive(snap)) { msg.textContent = 'Tarayıcıya kaydedilemedi. Depolama iznini ve boş alanı kontrol edin.'; return; }
        document.getElementById('krTekDosyaMsg').textContent = '✅ Tek Öğrenci Dosyası güncellendi: ' + snap.student + ' · ' + snap.kdas.length + ' KDA (Sınav, Tutanak ve Dönem Sonu sayfalarında hazır).';
      });
    }

    var pullBtn = document.getElementById('krPullTekDosyaBtn');
    if (pullBtn && active) {
      pullBtn.addEventListener('click', function () {
        var msg = document.getElementById('krTekDosyaMsg');
        var targets = Array.isArray(active.kdas) ? active.kdas.filter(function (k) { return k && k !== 'Hedef olarak ekle'; }) : [];
        if (!targets.length) { msg.textContent = 'Hedefleri Otomatik BEP ekranından yeniden aktarın.'; return; }
        var list = targets.map(function (k, i) { return (i + 1) + '. ' + k; }).join(' • ');
        var course = active.course || '';
        var exam = document.getElementById('exKda');
        var note = document.getElementById('btNote');
        if (!exam && !note) {
          msg.textContent = 'BEP hedefleri (' + course + ') — Dönem sonu değerlendirme tablosu değişmedi. İlgili ders ve hedefleri kontrol edin. ' + list;
          return;
        }
        var subject = document.getElementById('exSubject');
        if (exam && subject) {
          var option = Array.from(subject.options).find(function (o) {
            return o.text.split(' (')[0].split(' / ').includes(course);
          });
          if (!option) { msg.textContent = 'Sınav dersleriyle eşleşme yok. Form değişmedi. ' + course + ' · ' + list; return; }
          subject.value = option.value;
        }
        var student = document.getElementById(exam ? 'exStudent' : 'btStudent');
        if (student && active.student) student.value = active.student;
        var field = exam || note;
        if (exam) field.value = list;
        else {
          var extra = 'Görüşülecek BEP hedefleri (' + course + ') — ' + list;
          if (!field.value.includes(extra)) field.value = [field.value, extra].filter(Boolean).join(' · ');
        }
        field.dispatchEvent(new Event('input', { bubbles: true }));
        msg.textContent = course + ' · ' + targets.length + ' hedef aktarıldı. Önizlemeyi kontrol edin.';
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
