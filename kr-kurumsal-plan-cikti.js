(function (global) {
  'use strict';

  const SUBJECT_TIPS = {
    'Matematik': 'Her gün 15 dk temel kavram tekrarı + çözümlü örnek inceleme + 15–20 kademeli soru (kolaydan zora) önerilir. Yapılamayan sorular mutlaka "Hata Defteri"ne alınmalıdır.',
    'Türkçe': 'Paragraf ve okuduğunu anlama hızını artırmak için günde 15–20 paragraf sorusu ve 20 dk sesli/sessiz kitap okuma rutini kurulmalıdır. Dil bilgisi kuralları kısa özet kartlarıyla tekrar edilmelidir.',
    'Fen Bilimleri': 'Konular görsel/deney temelli olduğundan ünite kavram haritası çıkarılmalı, şekilli ve grafikli yeni nesil sorularda önce soru kökü okunmalıdır.',
    'İngilizce': 'Her ünitenin temel kelimeleri günde 10 kelime kartıyla tekrar edilmeli; diyalog ve okuma parçalarında anahtar kelimelerin altı çizilmelidir.',
    'İnkılap Tarihi': 'Olaylar neden-sonuç ve kronoloji şeridiyle çalışılmalı; kavram ve ilkeler günlük 10 dk özet tekrarla pekiştirilmelidir.',
    'Sosyal Bilgiler': 'Harita, grafik ve kavram eşleştirmeleri üzerinden kısa özetlerle çalışılmalı; yazılı öncesi ünite sonu değerlendirme soruları çözülmelidir.',
    'Din Kültürü': 'Temel kavramlar, ayet/sure mesajları ve ünite özetleri haftada 2 kısa tekrar bloğuyla pekiştirilmelidir.'
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function detectLowSubjects(ctx) {
    const low = [];
    if (ctx && Array.isArray(ctx.lowSubjects) && ctx.lowSubjects.length) return ctx.lowSubjects;
    // Uzman Studio yazılı notları varsa oku
    const map = [
      ['uzGMat', 'Matematik'], ['uzGTur', 'Türkçe'], ['uzGFen', 'Fen Bilimleri'],
      ['uzGSos', 'Sosyal Bilgiler'], ['uzGIng', 'İngilizce'], ['uzGDin', 'Din Kültürü']
    ];
    map.forEach(function (pair) {
      const el = document.getElementById(pair[0]);
      if (el && el.value !== '' && Number(el.value) < 60) {
        low.push({ subject: pair[1], score: Number(el.value) });
      }
    });
    if (global.krCurrentAssessments && global.KR_CALISMA_UYARILARI) {
      const rows = global.krCurrentAssessments();
      const data = global.KR_CALISMA_UYARILARI.analyze(rows);
      return data.alerts.map(a => ({subject:a.subject, reason:a.cause, advice:a.action}));
    }
    return low;
  }

  function buildHtmlDocument(ctx) {
    ctx = ctx || {};
    const student = ctx.student ||
      (document.getElementById('stName') && document.getElementById('stName').value) ||
      (document.getElementById('qcName') && document.getElementById('qcName').value) ||
      (document.getElementById('uzName') && document.getElementById('uzName').value) || 'Öğrenci';
    const goal = ctx.goal ||
      (document.getElementById('stGoal') && document.getElementById('stGoal').value) ||
      (document.getElementById('uzGoal') && document.getElementById('uzGoal').value) || 'Dönem Akademik Başarı & Sınav Hazırlığı';
    const planRows = Array.from(document.querySelectorAll('#planGrid .plan-day-card')).map(day => {
      const name = day.querySelector('.plan-day-head strong')?.textContent || '';
      const jobs = Array.from(day.querySelectorAll('.study-block')).map(block => {
        const time = block.querySelector('.sb-time')?.textContent || '';
        const task = block.querySelector('.sb-title')?.textContent || '';
        return esc(time+' '+task);
      });
      return '<tr><td>'+esc(name)+'</td><td>'+jobs.join(' · ')+'</td></tr>';
    });
    const written = document.getElementById('uzPlanText')?.value || '';
    const planHtml = ctx.planHtml || (planRows.length
      ? '<table><thead><tr><th>Gün</th><th>Saat ve çalışma</th></tr></thead><tbody>'+planRows.join('')+'</tbody></table>'
      : (written.trim() ? '<p>'+esc(written).replace(/\n/g,'<br>')+'</p>' : '<p>Bu öğrenci için henüz çalışma planı oluşturulmadı.</p>'));
    const lowSubjects = detectLowSubjects(ctx);
    const today = new Date().toLocaleDateString('tr-TR');

    const lowAdviceHtml = lowSubjects.map(function (item) {
      const tip = item.advice || SUBJECT_TIPS[item.subject] || 'Kısa günlük tekrarlar, çözümlü örnek inceleme ve düzenli soru pratiği ile yazılı performansı kademeli olarak yükseltilmelidir.';
      const scoreBadge = item.reason ? ' · '+esc(item.reason) : item.score != null ? ' <strong>(Yazılı '+esc(item.score)+')</strong>' : '';
      return '<li style="margin-bottom:6px;"><strong>' + esc(item.subject) + '</strong>' + scoreBadge + ': ' + esc(tip) + '</li>';
    }).join('');

    const gap = document.getElementById('krTargetGapResult')?.textContent || '';
    return '<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>KapsaRota Kurumsal Çalışma Planı — ' + esc(student) + '</title>' +
      '<style>' +
        '@page{size:A4;margin:14mm;}' +
        'body{font:12.5px/1.55 "Segoe UI",system-ui,sans-serif;color:#2b2030;margin:0;background:#fff;}' +
        '.page{max-width:780px;margin:0 auto;padding:8px 0;}' +
        '.page-break{page-break-before:always;break-before:page;}' +
        '.antet{border-bottom:2.5px solid #761c4c;padding-bottom:8px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;}' +
        '.antet h1{margin:0;font-size:17px;color:#481332;}' +
        '.antet small{display:block;font-size:11px;color:#5c5161;}' +
        '.meta{display:grid;grid-template-columns:1fr 1fr;gap:6px 14px;background:#faeef4;border:1px solid #e4c7d8;border-radius:8px;padding:8px 12px;margin-bottom:12px;font-size:12px;}' +
        '.box{border:1px solid #e4c7d8;border-radius:8px;padding:10px 12px;margin-bottom:10px;}' +
        '.box h2{margin:0 0 6px;font-size:13.5px;color:#481332;}' +
        '.quote{background:#481332;color:#fff;border-radius:8px;padding:10px 14px;font-weight:600;font-size:12.5px;margin-top:10px;}' +
        '.signs{display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;margin-top:18px;text-align:center;font-size:11.5px;}' +
        '.signs div{border-top:1px solid #5c5161;padding-top:5px;}' +
        'table{width:100%;border-collapse:collapse;font-size:11.5px;}' +
        'td{border:1px solid #e4c7d8;padding:5px;overflow-wrap:anywhere}tr{break-inside:avoid}th{background:#faeef4;color:#481332;text-align:left;padding:6px 8px;border:1px solid #e4c7d8;}' +
      '</style></head><body>' +
      /* ÖN YÜZ */
      '<div class="page">' +
        '<div class="antet">' +
          '<div><h1>KapsaRota · Kişiye Özel Haftalık Çalışma Programı</h1><small>Okul Rehberlik / Eğitim Koçluğu Kurumsal Çıktısı · Ön Yüz</small></div>' +
          '<div style="text-align:right;font-size:11.5px;color:#5c5161;"><strong>Tarih:</strong> ' + esc(today) + '<br>www.kapsarota.com</div>' +
        '</div>' +
        '<div class="meta">' +
          '<div><strong>Öğrenci:</strong> ' + esc(student) + '</div>' +
          '<div><strong>Dönem Hedefi:</strong> ' + esc(goal) + '</div>' +
        '</div>' +
        (gap ? '<p>' + esc(gap) + '</p>' : '') +
        '<div class="box"><h2>📅 Haftalık Çalışma Planı</h2>' + planHtml + '</div>' +
        '<div class="box"><h2>🎯 Yazılı ve deneme sonuçlarına göre çalışma önerileri</h2><ul style="margin:0;padding-left:18px;">' + (lowAdviceHtml || '<li>Karşılaştırılabilir sonuçlardan ek çalışma önceliği çıkarılmadı.</li>') + '</ul></div>' +
        '<div class="signs"><div><strong>Öğrenci İmza</strong></div><div><strong>Veli İmza</strong></div><div><strong>Koç / Rehber Öğretmen</strong></div></div>' +
      '</div>' +
      /* ARKA YÜZ — KİŞİYE ÖZEL DİNAMİK VELİ/ÖĞRENCİ BİLGİLENDİRME & SINAV REHBERİ */
      '<div class="page page-break"><p style="page-break-before:always">Öğrenci ve veli için haftalık değerlendirme</p>' +
        '<div class="antet">' +
          '<div><h1>KapsaRota · Kişiye Özel Öğrenci &amp; Veli Bilgilendirme Rehberi</h1><small>Kurumsal Antetli Arka Yüz · ' + esc(student) + ' İçin Özelleştirildi</small></div>' +
          '<div style="text-align:right;font-size:11.5px;color:#5c5161;"><strong>Öğrenci:</strong> ' + esc(student) + '<br>' + esc(today) + '</div>' +
        '</div>' +
        (function () {
          const mode = ctx.mode || document.getElementById('krExamModeSel')?.value || '';
          const resources = {
            LGS: 'Tercih öncesinde okulun öğrenci alma biçimini ve güncel kontenjanını MEB tercih kılavuzundan kontrol edin. Yerel ve merkezî yerleştirmeyi ayrı değerlendirin.',
            YKS: 'Hedef bölümün puan türünü ve özel koşullarını ÖSYM kılavuzundan kontrol edin. TYT ve AYT sonuçlarını kendi testleri içinde izleyin.',
            KPSS: 'Başvurulacak kadronun puan türü ve nitelik koşullarını ilgili ilandan kontrol edin.'
          };
          const chosen = lowSubjects.map(x=>x.subject).join(', ');
          return '<div class="box"><h2>Bu hafta birlikte deneyin</h2><p>' +
            (chosen ? 'Çalışma önceliği verilen dersler '+esc(chosen)+'. Bu derslerden birini seçin.' : 'Öğrenciyle birlikte geliştirmek istediği bir dersi belirleyin.')+
            '</p><ol><li>Öğrenci son denemeden bir soru seçsin ve hangi adımda zorlandığını anlatsın.</li>' +
            '<li>Benzer bir soru için iki kısa çalışma zamanı belirleyin. Süreyi birlikte kararlaştırın.</li>' +
            '<li>Hafta sonunda doğru yanıt sayısını ve gereken yardım düzeyini karşılaştırın. Sonraki hafta için tek bir değişiklik seçin.</li></ol></div>' +
            '<div class="box"><h2>Veli görüşmesi</h2><p>Bu hafta hangi çalışma sana yardımcı oldu? Gelecek hafta hangi konuda destek istersin?</p>' +
            '<p>Öğrencinin seçtiği adım ……………………………</p><p>Yeniden görüşme tarihi ……………………………</p></div>' +
            '<div class="box"><h2>Hedefi nasıl yorumlamalı?</h2><p>' + esc(resources[mode]||'Hedefleri öğrenciyle birlikte belirleyin.') +
            ' Planlama eşikleri ve kişisel hedefler, yerleştirme puanı veya kabul garantisi vermez.</p></div>';
        })() +
      '</div>' +
      '</body></html>';
  }

  function openPrintPreview(ctx) {
    const html = buildHtmlDocument(ctx);
    const w = window.open('', '_blank', 'width=900,height=780');
    if (!w) { alert('Lütfen açılır pencere (pop-up) izni verin.'); return; }
    w.document.open();
    w.document.write(html);
    w.document.close();
    setTimeout(function () { w.focus(); w.print(); }, 300);
  }

  function downloadWordDocx(ctx) {
    const html = buildHtmlDocument(ctx);
    if (!global.KR_DOCX) {alert('Word bileşeni yüklenemedi. Yazdır seçeneğini kullanabilirsiniz.');return;}
    global.KR_DOCX.downloadHtmlAsDocx('kapsarota-kurumsal-calisma-plani.docx','Haftalık çalışma planı',html);
  }

  function injectButtons() {
    // 1) Pro Koçluk alt çubuğu
    const foot = document.getElementById('krCorpPlanFooter');
    if (foot && !document.getElementById('krDuplexPrintBtn')) {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'margin-top:10px;padding-top:10px;border-top:1px dashed #d9b6ca;display:flex;flex-wrap:wrap;gap:8px;align-items:center;';
      wrap.innerHTML =
        '<strong style="font-size:12px;color:#481332;">🏛️ Çift Yüzlü Kurumsal Çıktı (Çalışma planı ve haftalık değerlendirme):</strong>' +
        '<button type="button" id="krDuplexPrintBtn" class="krp-btn">🖨️ Ön-Arka A4 Yazdır / PDF</button>' +
        '<button type="button" id="krDuplexDocxBtn" class="krp-btn sec">📄 Ön-Arka Word (.docx) İndir</button>';
      foot.appendChild(wrap);
      document.getElementById('krDuplexPrintBtn').addEventListener('click', function () { openPrintPreview(); });
      document.getElementById('krDuplexDocxBtn').addEventListener('click', function () { downloadWordDocx(); });
    }

    // 2) Uzman Koçluk Stüdyosu (ogrenci-kocluk-paneli.html)
    const uzStudio = document.getElementById('krUzmanStudio');
    if (uzStudio && !document.getElementById('krUzDuplexBtn')) {
      const bar = document.createElement('div');
      bar.style.cssText = 'margin-top:12px;padding:12px 14px;background:#faeef4;border:1.5px solid #e4c7d8;border-radius:12px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;';
      bar.innerHTML =
        '<strong style="font-size:13px;color:#481332;">🏛️ Kurumsal Ön-Arka A4 Plan Çıktısı (Çalışma planı ve haftalık değerlendirme)</strong>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          '<button type="button" id="krUzDuplexBtn" style="padding:7px 12px;border-radius:9px;border:none;background:#761c4c;color:#fff;font-size:12.5px;font-weight:700;cursor:pointer;">🖨️ Ön-Arka A4 Yazdır / PDF</button>' +
          '<button type="button" id="krUzDuplexDocx" style="padding:7px 12px;border-radius:9px;border:1px solid #761c4c;background:#fff;color:#761c4c;font-size:12.5px;font-weight:700;cursor:pointer;">📄 Word (.docx) İndir</button>' +
        '</div>';
      uzStudio.appendChild(bar);
      document.getElementById('krUzDuplexBtn').addEventListener('click', function () { openPrintPreview(); });
      document.getElementById('krUzDuplexDocx').addEventListener('click', function () { downloadWordDocx(); });
    }
  }

  global.KRKurumsalPlanCikti = {
    openPrintPreview: openPrintPreview,
    downloadWordDocx: downloadWordDocx
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(injectButtons, 250); });
  } else {
    setTimeout(injectButtons, 250);
  }
})(window);
