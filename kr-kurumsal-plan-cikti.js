/* KapsaRota Kurumsal Çift Yüzlü (Ön + Arka Yüz) A4 Çalışma Planı & Veli Bilgilendirme Çıktı Motoru
 * - Ön Yüz: Kurumsal Antet, Haftalık Çalışma Programı, Düşük Yazılı Notlarına Özel Ders Bazlı Bilgilendirme, İmza Satırları
 * - Arka Yüz: Kurumsal Antet, Öğrenci & Veli Bilgilendirmesi, OBP Önemi, Afyonkarahisar Nitelikli Liseler Rehberi, Motivasyon Sözü
 * - Hem 2 Sayfa A4 Yazdır/PDF hem Word (.docx) indirimi destekler.
 */
(function (global) {
  'use strict';

  const SUBJECT_TIPS = {
    'Matematik': 'Yazılı/deneme performansı düşük olduğundan her gün 15 dk temel kavram tekrarı + çözümlü örnek inceleme + 15–20 kademeli soru (kolaydan zora) önerilir. Yapılamayan sorular mutlaka "Hata Defteri"ne alınmalıdır.',
    'Türkçe': 'Paragraf ve okuduğunu anlama hızını artırmak için günde 15–20 paragraf sorusu ve 20 dk sesli/sessiz kitap okuma rutini kurulmalıdır. Dil bilgisi kuralları kısa özet kartlarıyla tekrar edilmelidir.',
    'Fen Bilimleri': 'Konular görsel/deney temelli olduğundan ünite kavram haritası çıkarılmalı, şekilli ve grafikli yeni nesil sorularda önce soru kökü okunmalıdır.',
    'İngilizce': 'Her ünitenin temel kelimeleri günde 10 kelime kartıyla tekrar edilmeli; diyalog ve okuma parçalarında anahtar kelimelerin altı çizilmelidir.',
    'İnkılap Tarihi': 'Olaylar neden-sonuç ve kronoloji şeridiyle çalışılmalı; kavram ve ilkeler günlük 10 dk özet tekrarla pekiştirilmelidir.',
    'Sosyal Bilgiler': 'Harita, grafik ve kavram eşleştirmeleri üzerinden kısa özetlerle çalışılmalı; yazılı öncesi ünite sonu değerlendirme soruları çözülmelidir.',
    'Din Kültürü': 'Temel kavramlar, ayet/sure mesajları ve ünite özetleri haftada 2 kısa tekrar bloğuyla pekiştirilmelidir.'
  };

  const AFYON_SCHOOLS = [
    ['Afyonkarahisar Süleyman Demirel Fen Lisesi', 'Merkez', 'Fen Lisesi (Proje · Sınavlı)'],
    ['Afyonkarahisar Kamil Miras Anadolu Lisesi', 'Merkez', 'Anadolu Lisesi (Sınavlı)'],
    ['Afyonkarahisar Osman Gazi Anadolu Lisesi', 'Merkez', 'Anadolu Lisesi (Sınavlı)'],
    ['Afyonkarahisar Recep Tayyip Erdoğan Anadolu Lisesi', 'Merkez', 'Anadolu Lisesi (Sınavlı)'],
    ['Afyonkarahisar TOBB Kız Anadolu İmam Hatip Lisesi', 'Merkez', 'Fen & Sosyal Bilimler Projesi'],
    ['Afyonkarahisar Anadolu İmam Hatip Lisesi', 'Merkez', 'Fen & Sosyal Bilimler Projesi'],
    ['Sandıklı / Bolvadin / Dinar / Emirdağ Fen Liseleri', 'İlçeler', 'Fen Lisesi (Sınavlı)']
  ];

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
      if (el && el.value !== '' && Number(el.value) < 70) {
        low.push({ subject: pair[1], score: Number(el.value) });
      }
    });
    if (!low.length) {
      // Varsayılan öncelikli dersler
      low.push({ subject: 'Matematik', score: null }, { subject: 'Türkçe', score: null }, { subject: 'Fen Bilimleri', score: null });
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
    const planHtml = ctx.planHtml ||
      (document.getElementById('planGrid') && document.getElementById('planGrid').innerText.trim()
        ? '<pre style="white-space:pre-wrap;font:12px/1.55 system-ui,sans-serif;background:#fffcfd;border:1px solid #e4c7d8;border-radius:8px;padding:10px;">' + esc(document.getElementById('planGrid').innerText.trim().slice(0, 2600)) + '</pre>'
        : (document.getElementById('uzPlanText') && document.getElementById('uzPlanText').value
          ? '<pre style="white-space:pre-wrap;font:12px/1.55 system-ui,sans-serif;background:#fffcfd;border:1px solid #e4c7d8;border-radius:8px;padding:10px;">' + esc(document.getElementById('uzPlanText').value) + '</pre>'
          : '<p style="font-size:12.5px;">Hafta içi okul çıkışında aynı gün tekrar + öncelikli ders soru çözümü; hafta sonu deneme ve eksik konu telafisi uygulanır.</p>'));
    const lowSubjects = detectLowSubjects(ctx);
    const today = new Date().toLocaleDateString('tr-TR');

    const lowAdviceHtml = lowSubjects.map(function (item) {
      const tip = SUBJECT_TIPS[item.subject] || 'Kısa günlük tekrarlar, çözümlü örnek inceleme ve düzenli soru pratiği ile yazılı performansı kademeli olarak yükseltilmelidir.';
      const scoreBadge = item.score != null ? ' <strong>(Yazılı: ' + item.score + ')</strong>' : ' <strong>(Öncelikli Destek)</strong>';
      return '<li style="margin-bottom:6px;"><strong>' + esc(item.subject) + '</strong>' + scoreBadge + ': ' + esc(tip) + '</li>';
    }).join('');

    const afyonRows = AFYON_SCHOOLS.map(function (r) {
      return '<tr><td style="padding:5px 8px;border:1px solid #e4c7d8;"><strong>' + esc(r[0]) + '</strong></td>' +
        '<td style="padding:5px 8px;border:1px solid #e4c7d8;">' + esc(r[1]) + '</td>' +
        '<td style="padding:5px 8px;border:1px solid #e4c7d8;">' + esc(r[2]) + '</td></tr>';
    }).join('');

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
        'th{background:#faeef4;color:#481332;text-align:left;padding:6px 8px;border:1px solid #e4c7d8;}' +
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
        (function () {
          let gap = '';
          try { gap = localStorage.getItem('kr_active_target_gap_v1') || ''; } catch (_) {}
          return gap ? '<div style="background:#fff8fc;border:1.5px solid #761c4c;border-radius:8px;padding:8px 12px;margin-bottom:10px;font-size:12px;font-weight:700;color:#481332;">' + esc(gap) + '</div>' : '';
        })() +
        '<div class="box"><h2>📅 Haftalık Çalışma Planı</h2>' + planHtml + '</div>' +
        '<div class="box"><h2>🎯 Düşük Yazılı Notları &amp; Öncelikli Derslere Özel Çalışma Rehberi</h2><ul style="margin:0;padding-left:18px;">' + lowAdviceHtml + '</ul></div>' +
        '<div class="signs"><div><strong>Öğrenci İmza</strong></div><div><strong>Veli İmza</strong></div><div><strong>Koç / Rehber Öğretmen</strong></div></div>' +
      '</div>' +
      /* ARKA YÜZ — KİŞİYE ÖZEL DİNAMİK VELİ/ÖĞRENCİ BİLGİLENDİRME & SINAV REHBERİ */
      '<div class="page page-break">' +
        '<div class="antet">' +
          '<div><h1>KapsaRota · Kişiye Özel Öğrenci &amp; Veli Bilgilendirme Rehberi</h1><small>Kurumsal Antetli Arka Yüz · ' + esc(student) + ' İçin Özelleştirildi</small></div>' +
          '<div style="text-align:right;font-size:11.5px;color:#5c5161;"><strong>Öğrenci:</strong> ' + esc(student) + '<br>' + esc(today) + '</div>' +
        '</div>' +
        (function () {
          const modeEl = document.getElementById('krExamModeSel');
          const mode = (ctx && ctx.mode) || (modeEl && modeEl.value) || 'LGS';
          const pedEl = document.getElementById('krPedagogySel');
          const ped = (pedEl && pedEl.value) || 'Genel';
          const focusNames = lowSubjects.map(function (x) { return x.subject; }).join(', ');
          const pedNote = ped === 'DEHB'
            ? 'Dikkat süresini korumak için 25 dk Pomodoro + 5 dk hareket molası uygulanması kritik önem taşır.'
            : (ped === 'OOG'
              ? 'Uzun metinler yerine renkli özet kartları, sesli tekrar ve 20 dakikalık kısa etütler tercih edilmelidir.'
              : 'Okulda işlenen konuların aynı gün 20–40 dk tekrar edilmesi kalıcılığı en üst düzeye çıkarır.');

          let guideHtml = '';
          if (mode === 'YKS') {
            guideHtml =
              '<div class="box"><h2>🎓 YKS / Lise Ara Sınıf Hedef Üniversite &amp; Bölüm Referans Bantları</h2>' +
              '<table><thead><tr><th>Bölüm / Alan Grubu</th><th>Tahmini Puan Bandı</th><th>Önerilen Odak</th></tr></thead><tbody>' +
                '<tr><td style="padding:5px 8px;border:1px solid #e4c7d8;"><strong>Tıp / Diş Hekimliği / Üst Mühendislik</strong></td><td style="padding:5px 8px;border:1px solid #e4c7d8;">475 – 530+</td><td style="padding:5px 8px;border:1px solid #e4c7d8;">TYT 95+ net, AYT 65+ net, yüksek OBP</td></tr>' +
                '<tr><td style="padding:5px 8px;border:1px solid #e4c7d8;"><strong>Bilgisayar-Elektrik Müh. / Hukuk / Psikoloji</strong></td><td style="padding:5px 8px;border:1px solid #e4c7d8;">425 – 475</td><td style="padding:5px 8px;border:1px solid #e4c7d8;">TYT 80+ net, AYT 50+ net</td></tr>' +
                '<tr><td style="padding:5px 8px;border:1px solid #e4c7d8;"><strong>PDR / Öğretmenlikler / Mimarlık / İşletme</strong></td><td style="padding:5px 8px;border:1px solid #e4c7d8;">365 – 425</td><td style="padding:5px 8px;border:1px solid #e4c7d8;">TYT 65+ net, AYT 38+ net</td></tr>' +
                '<tr><td style="padding:5px 8px;border:1px solid #e4c7d8;"><strong>Devlet Üniversitesi Lisans (İİBF / Fen-Edb.)</strong></td><td style="padding:5px 8px;border:1px solid #e4c7d8;">310 – 365</td><td style="padding:5px 8px;border:1px solid #e4c7d8;">Düzenli TYT + temel AYT net artışı</td></tr>' +
              '</tbody></table><div style="font-size:10.5px;color:#5c5161;margin-top:5px;">* Referans aralığıdır; güncel sıralamalar YÖK Atlas ve ÖSYM YKS kılavuzuna göre değişir.</div></div>';
          } else if (mode === 'KPSS') {
            guideHtml =
              '<div class="box"><h2>🏛️ KPSS Referans Atama Puan Bantları (P3 / P10 / ÖABT)</h2>' +
              '<table><thead><tr><th>Kadro / Branş</th><th>Referans Puan Bandı</th><th>Sınav Türü</th></tr></thead><tbody>' +
                '<tr><td style="padding:5px 8px;border:1px solid #e4c7d8;"><strong>B Grubu Memurluk (Lisans)</strong></td><td style="padding:5px 8px;border:1px solid #e4c7d8;">86 – 92+</td><td style="padding:5px 8px;border:1px solid #e4c7d8;">KPSS P3 (GY–GK)</td></tr>' +
                '<tr><td style="padding:5px 8px;border:1px solid #e4c7d8;"><strong>Rehberlik / PDR Öğretmenliği</strong></td><td style="padding:5px 8px;border:1px solid #e4c7d8;">81 – 85+</td><td style="padding:5px 8px;border:1px solid #e4c7d8;">KPSS P121 (GY-GK + EB + ÖABT)</td></tr>' +
                '<tr><td style="padding:5px 8px;border:1px solid #e4c7d8;"><strong>Sınıf Öğretmenliği</strong></td><td style="padding:5px 8px;border:1px solid #e4c7d8;">78 – 82+</td><td style="padding:5px 8px;border:1px solid #e4c7d8;">KPSS P121</td></tr>' +
                '<tr><td style="padding:5px 8px;border:1px solid #e4c7d8;"><strong>Özel Eğitim Öğretmenliği</strong></td><td style="padding:5px 8px;border:1px solid #e4c7d8;">74 – 78+</td><td style="padding:5px 8px;border:1px solid #e4c7d8;">KPSS P121</td></tr>' +
                '<tr><td style="padding:5px 8px;border:1px solid #e4c7d8;"><strong>Hemşirelik / Sağlık Personeli</strong></td><td style="padding:5px 8px;border:1px solid #e4c7d8;">76 – 82+</td><td style="padding:5px 8px;border:1px solid #e4c7d8;">KPSS P3 / P93</td></tr>' +
              '</tbody></table><div style="font-size:10.5px;color:#5c5161;margin-top:5px;">* Referans aralığıdır; kesin taban puanlar ÖSYM ve MEB atama kılavuzlarına göre belirlenir.</div></div>';
          } else {
            guideHtml =
              '<div class="box"><h2>🏫 Afyonkarahisar Nitelikli (Sınavla Öğrenci Alan) Liseler Rehberi</h2>' +
              '<table><thead><tr><th>Okul Adı</th><th>İlçe</th><th>Okul Türü</th></tr></thead><tbody>' + afyonRows + '</tbody></table>' +
              '<div style="font-size:10.5px;color:#5c5161;margin-top:5px;">* Güncel kontenjan, taban puan ve yüzdelik dilimler her yıl MEB LGS Tercih ve Yerleştirme Kılavuzu ile güncellenir.</div></div>';
          }

          return '<div class="box">' +
            '<h2>👨‍👩‍👧 ' + esc(student) + ' İçin Kişiye Özel Veli &amp; Öğrenci Bilgilendirmesi</h2>' +
            '<p style="margin:0 0 6px;">Sevgili <strong>' + esc(student) + '</strong> ve sayın velimiz; bu plan özellikle <strong>' + esc(focusNames) + '</strong> alanlarındaki gelişimi hızlandırmak ve <strong>' + esc(goal) + '</strong> hedefine düzenli ilerlemek üzere hazırlanmıştır.</p>' +
            '<ul style="margin:0;padding-left:18px;">' +
              '<li><strong>Kişisel Çalışma Ritmi:</strong> ' + esc(pedNote) + '</li>' +
              '<li><strong>Veli Desteği:</strong> ' + esc(student) + ' için kıyaslama yapmadan haftalık çabayı takdir etmek, uyku ve ekran düzenini korumak en yüksek akademik katkıyı sağlar.</li>' +
            '</ul></div>' +
            '<div class="box"><h2>📌 OBP (Okul / Ortaöğretim Başarı Puanı) Neden Çok Önemlidir?</h2>' +
            '<ul style="margin:0;padding-left:18px;">' +
              '<li><strong>LGS Yerel Yerleştirme:</strong> Sınavsız Anadolu ve proje okullarına yerleştirmede <strong>6., 7. ve 8. sınıf OBP ortalaması</strong> birinci derecede belirleyicidir.</li>' +
              '<li><strong>YKS Katkısı:</strong> Lise 9–12. sınıf OBP puanı YKS yerleştirme puanına <strong>+30 ile +60 puan</strong> arası eklenir; yazılı notlarını 10 puan yükseltmek sıralamada binlerce kişi öne geçirir.</li>' +
            '</ul></div>' +
            guideHtml;
        })() +
        '<div class="quote">✨ “' + esc(student) + ', büyük başarılar her gün küçük ama kararlı adımlarla tekrarlanan alışkanlıkların sonucudur. Planına sadık kal!”</div>' +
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
    const blob = new Blob(['\ufeff' + html], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kapsarota-kurumsal-calisma-plani.docx';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function injectButtons() {
    // 1) Pro Koçluk alt çubuğu
    const foot = document.getElementById('krCorpPlanFooter');
    if (foot && !document.getElementById('krDuplexPrintBtn')) {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'margin-top:10px;padding-top:10px;border-top:1px dashed #d9b6ca;display:flex;flex-wrap:wrap;gap:8px;align-items:center;';
      wrap.innerHTML =
        '<strong style="font-size:12px;color:#481332;">🏛️ Çift Yüzlü Kurumsal Çıktı (Ön: Plan + Düşük Ders Rehberi · Arka: OBP + Afyonkarahisar Liseleri):</strong>' +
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
        '<strong style="font-size:13px;color:#481332;">🏛️ Kurumsal Ön-Arka A4 Plan Çıktısı (Düşük Yazılı Rehberi + OBP + Afyonkarahisar Liseleri)</strong>' +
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
