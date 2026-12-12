/* KapsaRota Belgeler & Araçlar — Tüm Kademeler İçin Renkli Öğrenci Sunumları, Sınıf İçi Etkinlikler, Okul Bülteni/Gazetesi & Video Önerileri
 * - MEB ÖRGM RPD Hedef Listesi (Selamlaşma, Duygu Düzenleme, Otokontrol, Zorbalık, Verimli Çalışma, Kariyer, Dijital Güvenlik)
 * - 4 Kademe (Okul Öncesi, İlkokul, Ortaokul, Lise) uyumlu renkli tam ekran öğrenci sunumu
 * - Derste hemen uygulanacak adım adım sınıf içi etkinlik yönergeleri
 * - A4 Yazdırılabilir & Word (.docx) Öğrenci / Öğretmen Okul Bülteni & Gazetesi Üreticisi
 * - Kademeye göre derste izletilebilecek pedagojik kısa film / video önerileri + tartışma soruları
 */
(function (global) {
  'use strict';

  const PALETTES = [
    'linear-gradient(135deg,#481332 0%,#761c4c 55%,#b83376 100%)',
    'linear-gradient(135deg,#1e3a8a 0%,#2563eb 55%,#0ea5e9 100%)',
    'linear-gradient(135deg,#065f46 0%,#059669 55%,#14b8a6 100%)',
    'linear-gradient(135deg,#7c2d12 0%,#ea580c 55%,#f59e0b 100%)',
    'linear-gradient(135deg,#4c1d95 0%,#7c3aed 55%,#c026d3 100%)'
  ];

  const MODULES = [
    {
      id: 'selamlasma',
      icon: '🤝',
      title: 'Selamlaşma, Nezaket ve Etkili İletişim',
      area: 'Sosyal-Duygusal Gelişim',
      slides: [
        { k: 'SLAYT 1 · BAŞLANGIÇ', t: 'Bir “Günaydın” Neleri Değiştirir?', b: ['Gülümseyerek ve göz teması kurarak selam vermek, karşımızdaki kişiye “Seni fark ediyorum ve değer veriyorum” mesajı verir.', 'Selamlaşma, sınıfta güven ve arkadaşlık bağını kuran ilk anahtardır.', 'Bugün kaç kişiye içten bir selam verdin?'] },
        { k: 'SLAYT 2 · NEZAKET SÖZLERİ', t: 'Sınıfın 4 Sihirli İfadesi', b: ['1) Günaydın / Merhaba (Bağ kurar)', '2) Lütfen / Rica etsem (Saygı gösterir)', '3) Teşekkür ederim (Emeği fark eder)', '4) Özür dilerim / Kusura bakma (İlişkiyi onarır)'] },
        { k: 'SLAYT 3 · ETKİN DİNLEME', t: 'Sadece Duymak Değil, Dinlemek', b: ['Arkadaşın konuşurken sözünü kesmeden yüzüne bak.', 'Telefon/kalemle oynamayı bırakıp onu anladığını başınla onayla.', '“Ben dili” kullan: “Sözüm kesilince üzülüyorum” de, suçlama!'] },
        { k: 'SLAYT 4 · GÜNLÜK GÖREV', t: 'Bu Haftanın Selamlaşma Meydan Okuması', b: ['Her sabah sınıfa girerken en az 5 arkadaşına adıyla selam ver.', 'Okul çalışanlarına (hizmetli, güvenlik, kantin) “Kolay gelsin” de.', 'Hafta sonunda sınıfça “En Güzel Selamlaşma Anı”nı paylaşın!'] }
      ],
      activity: {
        name: 'Günaydın Halkası & Göz Teması Oyunu',
        duration: '20 Dakika',
        materials: 'Yumuşak top veya kâğıt top',
        steps: [
          'Öğrenciler çember oluşturur. Topu alan öğrenci bir arkadaşının gözüne bakarak adıyla selam verir ve ona güzel bir dilek söyler (ör. “Günaydın Mert, bugün harika bir gün olsun!”).',
          'Topu alan öğrenci “Teşekkür ederim” diyerek başka bir arkadaşına atar.',
          '2. turda öğrenciler “Sınıfta en çok hangi nezaket sözünü duymak hoşuma gidiyor?” sorusunu yanıtlar.'
        ]
      },
      video: { title: 'Snack Attack (Kısa Animasyon · 4 dk) — Ön Yargı, Nezaket ve Empati', q: 'Yaşlı teyze başta ne düşündü? Gerçeği öğrenince ne hissetti? Biz günlük hayatta ne zaman acele yargılıyoruz?' }
    },
    {
      id: 'duygu_duzenleme',
      icon: '🧠',
      title: 'Duygu Düzenleme, Otokontrol ve Öz Denetim',
      area: 'Sosyal-Duygusal Gelişim',
      slides: [
        { k: 'SLAYT 1 · DUYGULARI TANI', t: 'Her Duygu Normaldir, Davranış Seçimimizdir!', b: ['Öfke, üzüntü, heyecan, korku ve sevinç hepimizde vardır.', 'Duygu hissetmek yanlış değildir; önemli olan o duyguyla kırmadan, zarar vermeden baş edebilmektir.', 'Bedenin sana sinyal verir: Kalp hızlanması, yumruk sıkma, yüz kızarması.'] },
        { k: 'SLAYT 2 · 4-4-4 NEFES', t: 'Sakinleşme Kalkanı: Kutu Nefesi', b: ['1) 4 saniye boyunca burnundan derin nefes al.', '2) 4 saniye nefesini tut.', '3) 4 saniye boyunca ağzından yavaşça ver.', 'Bunu 3 kez tekrarladığında beynin “Güvendeyim” sinyali alır!'] },
        { k: 'SLAYT 3 · DUR-DÜŞÜN-SEÇ', t: 'Otokontrolün 3 Altın Adımı', b: ['🛑 DUR: Öfkeliyken hemen söz söyleme veya tepki verme.', '💭 DÜŞÜN: Şu an ne hissediyorum? Bu tepki sorunu çözer mi, büyütür mü?', '✅ SEÇ: Sakinleştikten sonra kendini kırıcı olmadan ifade et.'] },
        { k: 'SLAYT 4 · ÖZ DENETİM', t: 'Kendi Kaptanı Olmak', b: ['Zor bir görevde “5 dakika daha deneyeyim” diyebilmek öz denetimdir.', 'Küçük sabır egzersizleri beynin odaklanma kasını güçlendirir.', 'Zorlandığında öğretmeninden veya PDR servisinden destek istemek güçlülüktür.'] }
      ],
      activity: {
        name: 'Duygu Termometresi & Kendi Sakinleşme Kartım',
        duration: '30 Dakika',
        materials: 'Renkli kalemler, 1/4 A4 karton kâğıt',
        steps: [
          'Tahtaya 1’den 10’a kadar bir “Duygu Termometresi” çizilir (1–3 Yeşil: Sakin, 4–6 Sarı: Gergin, 7–10 Kırmızı: Çok Öfkeli).',
          'Her öğrenci kendi kartına “Sarı veya Kırmızı alana geçtiğimde beni sakinleştiren 3 şey” yazar (ör. su içmek, 4-4-4 nefes, 10’dan geriye saymak, rehber öğretmene gitmek).',
          'Kartlar sıranın köşesine veya defter kapağına yapıştırılır.'
        ]
      },
      video: { title: 'Ters Yüz (Inside Out) — Duyguların Görevi Kısa Klipleri (3–5 dk)', q: 'Üzüntü veya öfke duygusu olmasaydı ne olurdu? Hangi duygu kontrolü ele aldığında zorlanıyorsun?' }
    },
    {
      id: 'zorbalik',
      icon: '🛡️',
      title: 'Akran Zorbalığını Önleme ve Atılganlık',
      area: 'Sosyal-Duygusal Gelişim',
      slides: [
        { k: 'SLAYT 1 · FARKI BİL', t: 'Şaka mı, Zorbalık mı?', b: ['Şakada iki taraf da güler; zorbalıkta bir taraf üzülür, korkar veya incinir.', 'Zorbalık kasıtlı, tekrarlayıcı ve güç dengesizliği içeren bir davranıştır.', 'Alay etmek, lakap takmak, dışlamak ve siber hakaret zorbalıktır.'] },
        { k: 'SLAYT 2 · ATILGANLIK', t: 'Güvenli ve Net “Hayır” Demek', b: ['Saldırgan olma (kırma) · Pasif kalma (susma) · Atılgan ol (sınırını koru!).', 'Dik dur, göz teması kur ve net söyle: “Bundan hoşlanmıyorum, dur!”', 'Sınırını korumak senin en doğal hakkındır.'] },
        { k: 'SLAYT 3 · SEYİRCİ KALMA', t: 'Güçlü Seyirci Ol, Destek Ver', b: ['Zorbalığa gülmek veya sessiz kalmak zorbalığı büyütür.', 'Zarar gören arkadaşının yanına git: “Gel birlikte buradan uzaklaşalım.”', 'Bir yetişkine haber vermek ispiyonculuk değil, arkadaşını korumaktır!'] }
      ],
      activity: {
        name: '“Böyle Bir Durumda Ne Dersin?” Rol Oynama İstasyonu',
        duration: '25 Dakika',
        materials: '3 senaryo kartı',
        steps: [
          'Sınıf 3 gruba ayrılır: (1) Lakap takma, (2) Oyuna/gruba almama, (3) WhatsApp grubunda alay etme.',
          'Her grup 5 dakika hazırlanıp “Atılgan Tepki” ve “Güçlü Seyirci Desteği”ni canlandırır.',
          'Sınıfça en etkili cümleler tahtaya yazılır.'
        ]
      },
      video: { title: 'For the Birds (Pixar · 3 dk) — Dışlama ve Akran Zorbalığı', q: 'Küçük kuşlar büyük kuşa neden güldü? Sonunda ne oldu? Farklı olan bir arkadaşımızı gruba nasıl dâhil edebiliriz?' }
    },
    {
      id: 'verimli_calisma',
      icon: '⏰',
      title: 'Verimli Ders Çalışma, Dikkat ve Zaman Yönetimi',
      area: 'Akademik Gelişim',
      slides: [
        { k: 'SLAYT 1 · AYNI GÜN TEKRAR', t: 'Unutma Eğrisini Kır!', b: ['Okulda öğrendiğin konuyu aynı gün 20 dakika tekrar edersen kalıcılık %80’e çıkar.', 'Sınav gecesi sabahlamak yerine her gün küçük adımlar atmak çok daha kolaydır.', 'Masa başında telefon odanın dışında olmalı!'] },
        { k: 'SLAYT 2 · POMODORO', t: '25 Dakika Odak + 5 Dakika Mola', b: ['Beyin aralıksız saatlerce değil, kısa odak bloklarıyla en iyi öğrenir.', '25 dk sadece tek bir derse odaklan, 5 dk ayağa kalkıp su iç/esne.', 'Bitirdiğin her bloğa tik atarak ilerlemeni gör!'] },
        { k: 'SLAYT 3 · HATA DEFTERİ', t: 'Yanlış Sorular En Değerli Öğretmenindir', b: ['Çözemediğin soruyu geçip gitme; fotoğrafını çek veya kesip Hata Defterine yapıştır.', 'Hafta sonu o soruları tekrar çözerek gerçek net artışı sağla.'] }
      ],
      activity: {
        name: '24 Saatlik Zaman Pastam & Dikkat Hırsızlarını Yakala',
        duration: '25 Dakika',
        materials: 'Boş A4 kâğıt, renkli kalemler',
        steps: [
          'Öğrenciler kâğıda büyük bir daire (24 saat) çizer: Uyku, okul, ekran, oyun ve ders dilimlerini boyar.',
          'Kendi “En Büyük 2 Dikkat Hırsızı”nı (ör. telefon bildirimi, dağınık masa) ve bunlara karşı 1 önlemini yazar.'
        ]
      },
      video: { title: 'Piper (Pixar · 6 dk) — Korkuyu Aşmak, Denemek ve Öğrenmek', q: 'Küçük kuş ilk denemede başarısız olunca ne yaptı? Biz zor bir derste takılınca nasıl yeni bir yol deneyebiliriz?' }
    }
  ];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function mount() {
    const main = document.querySelector('main.wrap');
    if (!main || document.getElementById('krStudentHub')) return;

    let activeModIdx = 0;
    let slideIdx = 0;

    const hub = document.createElement('section');
    hub.id = 'krStudentHub';
    hub.style.cssText = 'background:#fff;border:1.5px solid #e4c7d8;border-radius:18px;padding:18px 20px;margin-bottom:22px;box-shadow:0 6px 22px rgba(72,19,50,.06);';
    hub.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">' +
        '<div>' +
          '<h2 style="margin:0;color:#481332;font-size:20px;">🎓 Öğrenci Sunumları, Sınıf İçi Etkinlikler, Okul Bülteni &amp; Video Önerileri</h2>' +
          '<div style="font-size:13px;color:#5c5161;">MEB ÖRGM Hedef Listesi (Selamlaşma · Duygu Düzenleme · Zorbalık · Verimli Çalışma) — Tüm kademeler için akıllı tahtaya hazır!</div>' +
        '</div>' +
        '<select id="krStuGradeSel" style="padding:7px 11px;border:1.5px solid #d9c3d1;border-radius:10px;font-size:13px;font-weight:700;color:#481332;">' +
          '<option value="Okul Öncesi">🎈 Okul Öncesi</option>' +
          '<option value="İlkokul">🎒 İlkokul (1–4)</option>' +
          '<option value="Ortaokul" selected>📘 Ortaokul (5–8)</option>' +
          '<option value="Lise">🎓 Lise (9–12)</option>' +
        '</select>' +
      '</div>' +
      '<div id="krModTabs" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px;">' +
        MODULES.map(function (m, i) {
          return '<button type="button" class="pill' + (i === 0 ? ' active' : '') + '" data-mi="' + i + '">' + m.icon + ' ' + esc(m.title) + '</button>';
        }).join('') +
      '</div>' +
      /* RENKLİ SLAYT SAHNESİ */
      '<div id="krStuStage" style="border-radius:16px;padding:24px;color:#fff;margin-bottom:12px;box-shadow:0 12px 30px rgba(15,23,42,.15);"></div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:16px;">' +
        '<div style="display:flex;gap:8px;">' +
          '<button type="button" id="krPrevSl" class="btn sec" style="cursor:pointer;">← Önceki Slayt</button>' +
          '<button type="button" id="krNextSl" class="btn" style="cursor:pointer;">Sonraki Slayt →</button>' +
        '</div>' +
        '<button type="button" id="krFullSl" class="btn sec" style="cursor:pointer;">🖥️ Akıllı Tahta Tam Ekran</button>' +
      '</div>' +
      /* SINIF İÇİ ETKİNLİK + VİDEO ÖNERİSİ */
      '<div id="krActVidGrid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:12px;margin-bottom:16px;"></div>' +
      /* ÖĞRENCİ & ÖĞRETMEN OKUL BÜLTENİ / GAZETESİ ÜRETİCİSİ */
      '<div style="background:#faeef4;border:1.5px solid #e4c7d8;border-radius:14px;padding:14px 16px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">' +
          '<strong style="color:#481332;font-size:15px;">📰 Öğrenci &amp; Öğretmen Okul Bülteni / Gazetesi Üreticisi (A4 &amp; Word .docx)</strong>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<input id="krBulSchool" placeholder="Okul Adı (ör. Atatürk Ortaokulu)" style="padding:6px 10px;border:1px solid #d9c3d1;border-radius:8px;font-size:12.5px;" />' +
            '<button type="button" id="krBulPrint" class="btn" style="cursor:pointer;padding:6px 12px;font-size:12.5px;">🖨️ A4 Gazete / Bülten Yazdır</button>' +
            '<button type="button" id="krBulDocx" class="btn sec" style="cursor:pointer;padding:6px 12px;font-size:12.5px;">📄 Word (.docx) İndir</button>' +
          '</div>' +
        '</div>' +
        '<div style="font-size:12.5px;color:#5c5161;">Seçili konu, kademe, sınıf içi etkinlik ve video tartışma sorularını tek tıkla <strong>renkli A4 Okul PDR Bülteni / Gazetesi</strong> olarak basabilirsiniz.</div>' +
      '</div>';

    main.insertBefore(hub, main.firstChild);

    function renderModule() {
      const m = MODULES[activeModIdx];
      const grade = document.getElementById('krStuGradeSel').value;
      slideIdx = (slideIdx + m.slides.length) % m.slides.length;
      const sl = m.slides[slideIdx];
      const bg = PALETTES[(activeModIdx + slideIdx) % PALETTES.length];
      const pct = Math.round(((slideIdx + 1) / m.slides.length) * 100);

      const stage = document.getElementById('krStuStage');
      stage.style.background = bg;
      stage.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">' +
          '<span style="background:rgba(255,255,255,.2);padding:4px 12px;border-radius:999px;font-size:12px;font-weight:800;">' + m.icon + ' ' + esc(sl.k) + ' · ' + esc(grade) + '</span>' +
          '<span style="font-size:12px;font-weight:700;opacity:.9;">Slayt ' + (slideIdx + 1) + ' / ' + m.slides.length + '</span>' +
        '</div>' +
        '<h3 style="margin:0 0 14px;font-size:23px;line-height:1.3;font-weight:900;">' + esc(sl.t) + '</h3>' +
        '<div style="display:grid;gap:9px;margin-bottom:14px;">' +
          sl.b.map(function (pt, idx) {
            return '<div style="display:flex;gap:10px;align-items:flex-start;background:rgba(255,255,255,.15);border:1px solid rgba(255,255,255,.25);border-radius:11px;padding:10px 13px;font-size:14.5px;line-height:1.5;">' +
              '<span style="flex:0 0 24px;height:24px;border-radius:999px;background:#fff;color:#481332;font-weight:900;font-size:12.5px;display:inline-flex;align-items:center;justify-content:center;">' + (idx + 1) + '</span>' +
              '<span>' + esc(pt) + '</span></div>';
          }).join('') +
        '</div>' +
        '<div style="height:6px;background:rgba(255,255,255,.24);border-radius:999px;overflow:hidden;"><div style="height:100%;width:' + pct + '%;background:#ffdca8;"></div></div>';

      document.getElementById('krActVidGrid').innerHTML =
        '<div style="background:#fffcfd;border:1.5px solid #e8dce4;border-top:4px solid #761c4c;border-radius:12px;padding:14px;">' +
          '<strong style="color:#481332;font-size:14.5px;display:block;margin-bottom:6px;">🎲 Derste Uygulanacak Sınıf İçi Etkinlik: ' + esc(m.activity.name) + '</strong>' +
          '<div style="font-size:12px;color:#761c4c;font-weight:700;margin-bottom:6px;">⏱️ Süre: ' + esc(m.activity.duration) + ' · 🧰 Materyal: ' + esc(m.activity.materials) + '</div>' +
          '<ol style="margin:0;padding-left:18px;font-size:13px;color:#334155;">' + m.activity.steps.map(function (st) { return '<li style="margin-bottom:4px;">' + esc(st) + '</li>'; }).join('') + '</ol>' +
        '</div>' +
        '<div style="background:#fffcfd;border:1.5px solid #e8dce4;border-top:4px solid #2563eb;border-radius:12px;padding:14px;">' +
          '<strong style="color:#1e3a8a;font-size:14.5px;display:block;margin-bottom:6px;">🎬 Derste İzletilebilecek Video / Kısa Film Önerisi</strong>' +
          '<div style="font-size:13.5px;font-weight:700;color:#0f172a;margin-bottom:6px;">' + esc(m.video.title) + '</div>' +
          '<div style="font-size:13px;color:#334155;background:#eff6ff;border-radius:8px;padding:9px 11px;"><strong>Sınıf İçi Tartışma Soruları:</strong> ' + esc(m.video.q) + '</div>' +
        '</div>';
    }

    hub.querySelectorAll('#krModTabs button').forEach(function (b) {
      b.addEventListener('click', function () {
        hub.querySelectorAll('#krModTabs button').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        activeModIdx = Number(b.getAttribute('data-mi'));
        slideIdx = 0;
        renderModule();
      });
    });
    document.getElementById('krStuGradeSel').addEventListener('change', renderModule);
    document.getElementById('krPrevSl').addEventListener('click', function () { slideIdx--; renderModule(); });
    document.getElementById('krNextSl').addEventListener('click', function () { slideIdx++; renderModule(); });
    document.getElementById('krFullSl').addEventListener('click', function () {
      const st = document.getElementById('krStuStage');
      if (document.fullscreenElement) document.exitFullscreen();
      else if (st && st.requestFullscreen) st.requestFullscreen();
    });

    function buildBulletinHtml() {
      const m = MODULES[activeModIdx];
      const grade = document.getElementById('krStuGradeSel').value;
      const sc = (document.getElementById('krBulSchool').value || '').trim() || 'Okul Rehberlik ve Psikolojik Danışma Servisi';
      return '<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>Okul PDR Bülteni & Gazetesi</title>' +
        '<style>@page{size:A4;margin:12mm;}body{font:12.5px/1.55 "Segoe UI",system-ui,sans-serif;color:#1e293b;margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact;}.head{background:linear-gradient(135deg,#481332,#761c4c);color:#fff;padding:16px 20px;border-radius:12px;margin-bottom:12px;}.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;}.box{border:1.5px solid #e4c7d8;border-radius:10px;padding:12px;background:#fffcfd;}</style></head><body>' +
        '<div class="head"><div style="font-size:11px;font-weight:700;opacity:.9;">' + esc(sc) + ' · ' + esc(grade) + ' · ' + new Date().toLocaleDateString('tr-TR') + '</div><h1 style="margin:4px 0 0;font-size:20px;">📰 OKUL PDR BÜLTENİ &amp; GAZETESİ: ' + esc(m.title) + '</h1></div>' +
        '<div class="grid">' +
          '<div class="box"><h2 style="margin:0 0 6px;font-size:14px;color:#481332;">🎓 Öğrenci Köşesi · Temel Mesajlar</h2><ul>' + m.slides.map(function (s) { return '<li><strong>' + esc(s.t) + ':</strong> ' + esc(s.b[0]) + '</li>'; }).join('') + '</ul></div>' +
          '<div class="box"><h2 style="margin:0 0 6px;font-size:14px;color:#481332;">🎲 Öğretmen Köşesi · Sınıf İçi Etkinlik</h2><p style="margin:0 0 6px;"><strong>' + esc(m.activity.name) + '</strong> (' + esc(m.activity.duration) + ')</p><ol style="margin:0;padding-left:18px;">' + m.activity.steps.map(function (st) { return '<li>' + esc(st) + '</li>'; }).join('') + '</ol></div>' +
        '</div>' +
        '<div class="box" style="margin-top:12px;"><h2 style="margin:0 0 4px;font-size:14px;color:#1e3a8a;">🎬 Önerilen Kısa Film / Video &amp; Tartışma</h2><p style="margin:0;"><strong>' + esc(m.video.title) + '</strong> — ' + esc(m.video.q) + '</p></div>' +
        '<div style="text-align:center;font-size:11px;color:#64748b;margin-top:12px;">KapsaRota · MEB ÖRGM Rehberlik Hedefleri Öğrenci &amp; Öğretmen Bülteni</div>' +
        '</body></html>';
    }

    document.getElementById('krBulPrint').addEventListener('click', function () {
      const w = window.open('', '_blank', 'width=900,height=780');
      if (!w) return;
      w.document.open(); w.document.write(buildBulletinHtml()); w.document.close();
      setTimeout(function () { w.focus(); w.print(); }, 250);
    });
    document.getElementById('krBulDocx').addEventListener('click', function () {
      const blob = new Blob(['\ufeff' + buildBulletinHtml()], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
      const u = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = u; a.download = 'kapsarota-okul-pdr-bulteni-gazete.docx'; a.click(); URL.revokeObjectURL(u);
    });

    renderModule();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})(window);
