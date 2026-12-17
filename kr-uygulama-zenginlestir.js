(function () {
  'use strict';

  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function printHtmlDoc(title, bodyHtml) {
    const w = window.open('', '_blank', 'width=900,height=720');
    if (!w) { window.print(); return; }
    w.document.write(`<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>${esc(title)}</title>
      <style>
        body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;color:#221420;margin:28px;line-height:1.55;font-size:13.5px}
        h1{color:#761c4c;font-size:20px;border-bottom:2px solid #761c4c;padding-bottom:6px;margin-top:0}
        h2{color:#541135;font-size:15.5px;margin:16px 0 6px}
        .box{border:1px solid #e2c8d8;border-radius:10px;padding:12px 14px;margin:10px 0;background:#fdf9fb}
        ul,ol{margin:6px 0;padding-left:20px}
        table{width:100%;border-collapse:collapse;margin:10px 0}
        th,td{border:1px solid #d9bfd0;padding:6px 8px;text-align:left;font-size:12.5px}
        th{background:#f7eaf2;color:#541135}
        .ft{margin-top:20px;font-size:11.5px;color:#665161;border-top:1px solid #e2c8d8;padding-top:8px}
        @media print{body{margin:14mm}}
      </style></head><body><h1>${esc(title)}</h1>${bodyHtml}
      <div class="ft">KapsaRota · Okul Rehberlik ve PDR Uygulama Kütüphanesi · kapsarota.com</div>
      </body></html>`);
    w.document.close();
    setTimeout(() => { try { w.focus(); w.print(); } catch (_) {} }, 250);
  }

  // 1. DETAYLI 6 DERS · 66 BAŞLIKLI LGS KONU TAKİP ÇİZELGESİ
  const LGS_TOPICS = {
    'Türkçe (12 Konu)': [
      'Sözcükte Anlam ve Söz Sanatları', 'Cümlede Anlam (Neden-Sonuç, Amaç, Koşul)', 'Paragrafta Ana Düşünce ve Konu',
      'Paragrafta Yapı ve Yardımcı Düşünceler', 'Sözel Mantık ve Muhakeme', 'Görsel, Grafik ve Tablo Yorumlama',
      'Fiilimsiler (İsim-Fiil, Sıfat-Fiil, Zarf-Fiil)', 'Cümlenin Ögeleri', 'Fiilde Çatı',
      'Cümle Türleri', 'Yazım Kuralları ve Noktalama İşaretleri', 'Metin Türleri ve Anlatım Bozuklukları'
    ],
    'Matematik (12 Konu)': [
      'Çarpanlar ve Katlar (EBOB – EKOK)', 'Üslü İfadeler ve Bilimsel Gösterim', 'Kareköklü İfadeler',
      'Veri Analizi (Sütun, Çizgi, Daire Grafiği)', 'Basit Olayların Olma Olasılığı', 'Cebirsel İfadeler ve Özdeşlikler',
      'Doğrusal Denklemler ve Eğim', 'Eşitsizlikler', 'Üçgenler (Kenar-Açı, Pisagor)',
      'Eşlik ve Benzerlik', 'Dönüşüm Geometrisi (Öteleme, Yansıma)', 'Geometrik Cisimler (Prizma, Silindir, Piramit, Koni)'
    ],
    'Fen Bilimleri (12 Konu)': [
      'Mevsimler ve İklim', 'DNA ve Genetik Kod', 'Kalıtım, Mutasyon, Modifikasyon ve Adaptasyon',
      'Biyoteknoloji', 'Katı, Sıvı ve Gaz Basıncı', 'Periyodik Sistem',
      'Fiziksel ve Kimyasal Değişimler – Tepkimeler', 'Asitler ve Bazlar', 'Maddenin Isı ile Etkileşimi',
      'Basit Makineler (Kaldıraç, Makara, Eğik Düzlem)', 'Enerji Dönüşümleri ve Besin Zinciri', 'Elektrik Yükleri ve Elektrik Enerjisi'
    ],
    'T.C. İnkılap Tarihi (10 Konu)': [
      'Bir Kahraman Doğuyor (Mustafa Kemal’in Hayatı)', 'I. Dünya Savaşı ve Mondros Ateşkesi', 'Millî Mücadele’ye Hazırlık (Kongreler ve Genelgeler)',
      'TBMM’nin Açılması ve Ayaklanmalar', 'Doğu, Güney ve Batı Cepheleri', 'Sakarya Meydan Muharebesi ve Büyük Taarruz',
      'Lozan Barış Antlaşması', 'Atatürk İlkeleri', 'Siyasi, Hukuki, Eğitim ve Toplumsal İnkılaplar', 'Atatürk Dönemi Türk Dış Politikası'
    ],
    'Din Kültürü (8 Konu)': [
      'Kader ve Kaza İnancı', 'İnsanın İradesi ve Sorumluluğu', 'Zekât ve Sadaka İbadeti',
      'Hz. Şuayb ve Maun Suresi', 'Din, Birey ve Toplum', 'Dinin Temel Gayesi (5 Temel Esas)',
      'Hz. Muhammed’in Örnekliği (Doğruluk, Merhamet, İstişare)', 'Kur’an-ı Kerim ve Özellikleri'
    ],
    'İngilizce (12 Konu)': [
      'Unit 1: Friendship (Invitations & Apologies)', 'Unit 2: Teen Life (Daily Routines & Preferences)', 'Unit 3: In The Kitchen (Cooking Process)',
      'Unit 4: On The Phone (Phone Conversations)', 'Unit 5: The Internet (Online Habits & Safety)', 'Unit 6: Adventures (Extreme Sports & Comparisons)',
      'Unit 7: Tourism (Vacation & Preferences)', 'Unit 8: Chores (Obligations & Responsibilities)', 'Unit 9: Science (Inventions & Discoveries)',
      'Unit 10: Natural Forces (Disasters & Predictions)', 'Reading Comprehension & Charts', 'Dialogue Completion & Vocabulary Review'
    ]
  };

  function upgradeLgsTopics() {
    const sec = document.getElementById('lgs-konu');
    if (!sec || sec.dataset.krUpgraded) return;
    sec.dataset.krUpgraded = '1';
    const STORE = 'kr_lgs_detay_v2';
    let checked = {};
    try { checked = JSON.parse(localStorage.getItem(STORE) || '{}'); } catch (_) {}

    const wrap = document.createElement('div');
    wrap.style.cssText = 'margin-top:14px;padding:16px;border-radius:14px;background:#fdf9fb;border:1.5px solid #e4cad8;';
    sec.appendChild(wrap);

    function render() {
      let total = 0, done = 0;
      Object.entries(LGS_TOPICS).forEach(([subj, list]) => {
        list.forEach((_, idx) => {
          total++;
          if (checked[subj + '__' + idx]) done++;
        });
      });
      const pct = total ? Math.round((done / total) * 100) : 0;

      let html = `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
        <div>
          <strong style="color:#761c4c;font-size:15.5px;">📋 Detaylı 6 Ders · ${total} Başlıklı LGS Konu Takip Çizelgesi</strong>
          <div style="font-size:12.5px;color:#665161;">Genel İlerleme: <strong>${done} / ${total} (%${pct})</strong> · Tarayıcıda otomatik kaydedilir.</div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" id="krLgsPrintBtn" style="padding:7px 12px;border-radius:9px;border:none;background:#761c4c;color:#fff;font-weight:700;font-size:12.5px;cursor:pointer;">🖨️ Çizelgeyi Yazdır / PDF</button>
          <button type="button" id="krLgsResetBtn" style="padding:7px 12px;border-radius:9px;border:1px solid #d9bfd0;background:#fff;color:#541135;font-weight:700;font-size:12.5px;cursor:pointer;">Sıfırla</button>
        </div>
      </div>
      <div style="height:10px;background:#efe0ea;border-radius:999px;overflow:hidden;margin-bottom:14px;">
        <div style="height:100%;width:${pct}%;background:linear-gradient(90deg,#761c4c,#b83276);"></div>
      </div>`;

      Object.entries(LGS_TOPICS).forEach(([subj, list], sIdx) => {
        const sDone = list.filter((_, i) => checked[subj + '__' + i]).length;
        const sPct = Math.round((sDone / list.length) * 100);
        html += `<details ${sIdx === 0 ? 'open' : ''} style="margin-bottom:8px;background:#fff;border:1px solid #e4cad8;border-radius:11px;padding:10px 12px;">
          <summary style="cursor:pointer;font-weight:700;color:#541135;font-size:14px;display:flex;justify-content:space-between;align-items:center;">
            <span>${esc(subj)}</span>
            <span style="font-size:12px;color:#0f766e;">${sDone}/${list.length} (%${sPct})</span>
          </summary>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:6px;margin-top:10px;">
            ${list.map((t, i) => {
              const k = subj + '__' + i;
              const isC = !!checked[k];
              return `<label style="display:flex;align-items:flex-start;gap:7px;padding:6px 8px;border-radius:8px;background:${isC ? '#f0fdf4' : '#faf6f8'};border:1px solid ${isC ? '#bbf7d0' : '#eee0e8'};font-size:13px;cursor:pointer;">
                <input type="checkbox" data-lgs-key="${esc(k)}" ${isC ? 'checked' : ''} style="margin-top:2px;accent-color:#761c4c;" />
                <span style="${isC ? 'text-decoration:line-through;color:#15803d;' : ''}">${esc(t)}</span>
              </label>`;
            }).join('')}
          </div>
        </details>`;
      });

      wrap.innerHTML = html;
      wrap.querySelectorAll('[data-lgs-key]').forEach(cb => {
        cb.onchange = () => {
          checked[cb.dataset.lgsKey] = cb.checked;
          try { localStorage.setItem(STORE, JSON.stringify(checked)); } catch (_) {}
          render();
        };
      });
      const pBtn = document.getElementById('krLgsPrintBtn');
      if (pBtn) pBtn.onclick = () => {
        const rows = Object.entries(LGS_TOPICS).map(([subj, list]) =>
          `<h2>${esc(subj)}</h2><table><thead><tr><th style="width:75%">Konu Başlığı</th><th>Durum</th></tr></thead><tbody>` +
          list.map((t, i) => `<tr><td>${esc(t)}</td><td>${checked[subj + '__' + i] ? '✅ Tamamlandı' : '⬜ Çalışılacak'}</td></tr>`).join('') +
          '</tbody></table>'
        ).join('');
        printHtmlDoc('LGS 6 Ders Detaylı Konu Takip Çizelgesi', `<p><strong>Genel İlerleme:</strong> ${done} / ${total} (%${pct})</p>${rows}`);
      };
      const rBtn = document.getElementById('krLgsResetBtn');
      if (rBtn) rBtn.onclick = () => {
        if (!confirm('LGS konu takip işaretleri sıfırlansın mı?')) return;
        checked = {};
        try { localStorage.removeItem(STORE); } catch (_) {}
        render();
      };
    }
    render();
  }

  // 2. 12 SLAYTLI PROFESYONEL LGS VELİ SUNUMU
  const VELI_SLIDES = [
    {
      t: '1. Karşılama: LGS Bir Yarış Değil, Bir Hazırlık Sürecidir',
      bullets: [
        'LGS, çocuğun kişiliğini ve değerini ölçen bir sınav değildir; yalnızca 8. sınıf akademik kazanımlarının bir fotoğrafıdır.',
        'Bu yılın en büyük koruyucu faktörü: sakin, tutarlı ve koşulsuz destek sunan bir ev ortamıdır.'
      ],
      note: 'Velilere "Çocuğunuzun bu yıl sizden en çok duyduğu cümle ne?" sorusuyla 2 dakikalık ısınma sohbeti yapın.'
    },
    {
      t: '2. Ergenlik Dönemi ve Sınav Kaygısını Anlamak',
      bullets: [
        '8. sınıf öğrencisi aynı anda hem ergenlik değişimlerini hem de gelecek kaygısını yaşar.',
        'Huzursuzluk, içe kapanma veya ani öfke çoğu zaman "tembellik" değil, bunalmışlık işaretidir.'
      ],
      note: 'Kaygının orta düzeyde motive edici, aşırı düzeyde ise performansı kilitleyici olduğunu vurgulayın.'
    },
    {
      t: '3. Evde Sürdürülebilir Çalışma Ortamı',
      bullets: [
        'Sabit, sade ve dikkat dağıtıcılardan (telefon/TV) arındırılmış bir masa düzeni oluşturun.',
        '40 dakika çalışma + 10 dakika ekransız mola (su içme, kısa esneme) ritmi verimi artırır.'
      ],
      note: 'Mükemmel oda değil, tutarlı rutin önemlidir.'
    },
    {
      t: '4. Ekran, Telefon ve Uyku Dengesi',
      bullets: [
        'Uyku, öğrenilen bilgilerin uzun süreli belleğe aktarıldığı zamandır (günde 8–9 saat uyku kritik).',
        'Telefonu yasaklamak yerine ailece ortak "ekransız çalışma ve uyku saati" kuralı belirleyin.'
      ],
      note: 'Yasak ve çatışma yerine birlikte belirlenen kural daha kalıcıdır.'
    },
    {
      t: '5. Kıyaslama Tuzağı ve Yapıcı Veli Dili',
      bullets: [
        'Kaçının: "Komşunun çocuğu 85 net yapıyor", "Bu gidişle hiçbir yer kazanamazsın."',
        'Kullanın: "Bugün masanın başına oturup çaba göstermen çok değerli; takıldığın yerde birlikte bakalım."'
      ],
      note: 'Sonuç odaklı değil, çaba ve süreç odaklı geri bildirim özgüveni korur.'
    },
    {
      t: '6. Deneme Sınavı Sonrası Ne Demeli?',
      bullets: [
        'Deneme sınavı bir "yargılama" değil, eksik konuyu gösteren bir "röntgen"dir.',
        'Yanlış yapılan her soru, gerçek sınavda doğruya dönüşme fırsatıdır; deneme sonrası mutlaka 15 dakikalık yanlış analizi yapılmalıdır.'
      ],
      note: 'Net düştüğünde öfkelenmek öğrencinin denemeden kaçmasına yol açar.'
    },
    {
      t: '7. OBP ve Yerel Yerleştirmenin Önemi',
      bullets: [
        'LGS yalnızca sınavla alan okullardan ibaret değildir; öğrencilerin büyük bölümü OBP (yazılı notları) ve kayıt alanıyla yerleşir.',
        'Okul yazılılarına düzenli hazırlanmak hem OBP’yi yükseltir hem de LGS temellerini sağlamlaştırır.'
      ],
      note: 'KapsaRota Eğitim Koçluğu Pro’daki OBP ve lise öngörü ekranından örnek gösterebilirsiniz.'
    },
    {
      t: '8. Sınav Kaygısıyla Baş Etme (Nefes ve Beden)',
      bullets: [
        '4-4-4 nefes egzersizi (4 sn al, 4 sn tut, 4 sn ver) sınav anında kalp ritmini dengeler.',
        'Felaketleştirici düşünceler ("Ya yapamazsam?") yerine gerçekçi cümleler ("Elimden geleni yapıyorum") çalıştırın.'
      ],
      note: 'Salondaki velilerle 30 saniyelik kısa nefes egzersizi uygulatın.'
    },
    {
      t: '9. Haftalık 15 Dakikalık Aile Değerlendirme Rutini',
      bullets: [
        'Her Pazar akşamı 15 dakika: "Bu hafta ne iyi gitti?", "Hangi derste desteğe ihtiyacın var?"',
        'Haftalık planı öğrenciyle birlikte esnek biçimde güncelleyin.'
      ],
      note: 'Kontrolcü sorgulama değil, iş birliği toplantısı havasında olmalıdır.'
    },
    {
      t: '10. Beslenme, Hareket ve Sosyal Nefes Alanı',
      bullets: [
        'Haftada en az 2–3 kez 30 dakikalık yürüyüş veya sevdiği bir hobi zihinsel yorgunluğu azaltır.',
        'Çocuğun tüm sosyal hayatını sıfırlamak tükenmişliğe yol açar.'
      ],
      note: 'Dinlenme, çalışmanın düşmanı değil yakıtıdır.'
    },
    {
      t: '11. Okul Rehberlik Servisi (PDR) ile İş Birliği',
      bullets: [
        'Süreğen uyku bozukluğu, yoğun kaygı, ağlama nöbetleri veya okula gitmek istememe durumlarında PDR servisine başvurun.',
        'Öğretmen–veli–öğrenci üçgeninde ortak dil kurmak süreci kolaylaştırır.'
      ],
      note: 'Okul PDR görüşme saatlerini ve iletişim kanalını paylaşın.'
    },
    {
      t: '12. Kapanış: Aile–Öğrenci Tek Küçük Adım Sözleşmesi',
      bullets: [
        'Öğrenci bu hafta için 1 somut çalışma adımı, veli ise 1 somut destek adımı seçsin.',
        'Unutmayın: Sınav biter, ama çocuğunuzla kurduğunuz güven bağı ömür boyu kalır.'
      ],
      note: 'Katılımcılara KapsaRota A4 Veli Broşürünü dağıtarak oturumu sonlandırın.'
    }
  ];

  function upgradeLgsPresentation() {
    const sec = document.getElementById('lgs-sunum');
    if (!sec || sec.dataset.krUpgraded) return;
    sec.dataset.krUpgraded = '1';
    let idx = 0;

    const box = document.createElement('div');
    box.style.cssText = 'margin-top:14px;padding:18px;border-radius:16px;background:linear-gradient(135deg,#fff 0%,#fdf4f8 100%);border:1.5px solid #d9b8cb;';
    sec.appendChild(box);

    function renderSlide() {
      const s = VELI_SLIDES[idx];
      box.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
          <span style="font-size:12px;font-weight:800;color:#761c4c;background:#f7e8f0;padding:4px 10px;border-radius:999px;">GENİŞLETİLMİŞ LGS VELİ SUNUMU · SLAYT ${idx + 1} / ${VELI_SLIDES.length}</span>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" id="krSlPrev" style="padding:6px 12px;border-radius:8px;border:1px solid #d9bfd0;background:#fff;color:#541135;font-weight:700;cursor:pointer;">← Önceki</button>
            <button type="button" id="krSlNext" style="padding:6px 12px;border-radius:8px;border:none;background:#761c4c;color:#fff;font-weight:700;cursor:pointer;">Sonraki →</button>
            <button type="button" id="krSlPrint" style="padding:6px 12px;border-radius:8px;border:1px solid #0f766e;background:#ecfdf5;color:#0f766e;font-weight:700;cursor:pointer;">🖨️ 12 Slaytı Yazdır / PDF</button>
          </div>
        </div>
        <h3 style="margin:0 0 10px;color:#541135;font-size:19px;">${esc(s.t)}</h3>
        <ul style="margin:0 0 12px;padding-left:20px;color:#221420;font-size:14.5px;line-height:1.65;">
          ${s.bullets.map(b => `<li style="margin-bottom:6px;">${esc(b)}</li>`).join('')}
        </ul>
        <div style="padding:10px 12px;border-radius:10px;background:#fff;border:1px dashed #d9b8cb;font-size:13px;color:#665161;">
          <strong style="color:#761c4c;">🎙️ Konuşmacı Notu (PDR):</strong> ${esc(s.note)}
        </div>`;
      document.getElementById('krSlPrev').onclick = () => { idx = (idx - 1 + VELI_SLIDES.length) % VELI_SLIDES.length; renderSlide(); };
      document.getElementById('krSlNext').onclick = () => { idx = (idx + 1) % VELI_SLIDES.length; renderSlide(); };
      document.getElementById('krSlPrint').onclick = () => {
        const body = VELI_SLIDES.map((sl, i) =>
          `<div class="box"><h2>Slayt ${i + 1}: ${esc(sl.t)}</h2><ul>${sl.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul><p><strong>Konuşmacı Notu:</strong> ${esc(sl.note)}</p></div>`
        ).join('');
        printHtmlDoc('LGS Veli Sunumu — 12 Slayt ve Konuşmacı Notları', body);
      };
    }
    renderSlide();

    const pptBox = document.createElement('div');
    pptBox.style.cssText = 'margin-top:12px;padding:14px 16px;border-radius:14px;background:#fff;border:1.5px solid #d9b8cb;';
    pptBox.innerHTML = `
      <strong style="color:#761c4c;font-size:14.5px;display:block;margin-bottom:8px;">📥 Hazır PowerPoint (.pptx) LGS 2027 Sunumları (Doğrudan İndir)</strong>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <a href="assets/belgeler/LGS_2027_Eglenceli_Sinif_Sunumu.pptx" download style="padding:9px 14px;border-radius:10px;background:#761c4c;color:#fff;text-decoration:none;font-weight:700;font-size:13px;">📊 LGS 2027 Eğlenceli Sınıf Sunumu (.pptx)</a>
        <a href="assets/belgeler/LGS_2027_Stres_Motivasyon_Test_Teknikleri_Sunumu.pptx" download style="padding:9px 14px;border-radius:10px;background:#0f766e;color:#fff;text-decoration:none;font-weight:700;font-size:13px;">🎯 LGS 2027 Stres, Motivasyon &amp; Test Teknikleri (.pptx)</a>
      </div>`;
    sec.appendChild(pptBox);
  }

  // 3. YEREL HEDEFLERE YÖNELİK 8 DETAYLI UYGULAMA PAKETİ
  const LOCAL_PACKAGES = [
    { title: '1. Duygu Düzenleme (Öfke & Kaygı)', grade: 'İlkokul – Ortaokul – Lise', dur: '40 dk', student: 'Duygu termometresi (1–10) çizdirilir; tetikleyici durum, bedensel sinyal ve 3 güvenli sakinleşme adımı (nefes, mola, yardım isteme) kartına yazılır.', parent: 'Evde akşam 5 dakikalık "Bugün seni en çok ne rahatlattı / ne zorladı?" duygu sohbeti.', teacher: 'Sınıfta ortak "2 dakikalık nefes ve sakinleşme molası" rutini belirlenmesi.', monitor: 'Çıkış kartında duygu adı + seçilen baş etme stratejisinin yazılma oranı.' },
    { title: '2. Etik Davranış ve Sorumluluk', grade: 'Ortaokul – Lise', dur: '40 dk', student: '3 gerçekçi ikilem senaryosu (bulunan eşya, grup ödevinde emek, dijital doğruluk) küçük gruplarda tartışılır; gerekçeli karar tablosu oluşturulur.', parent: 'Aile içinde "dürüstlük ve sözünde durma" üzerine günlük örnek paylaşımı.', teacher: 'Sınıf sözleşmesine öğrencilerin kendi cümleleriyle 3 etik ilke eklenmesi.', monitor: 'Senaryo kartlarındaki gerekçeli seçim kalitesi.' },
    { title: '3. Öz Düzenlemeli Öğrenme', grade: 'Ortaokul – Lise', dur: '40 dk', student: 'Haftalık 1 somut öğrenme hedefi, olası 1 engel ("telefon/erteleme") ve B planı yazılır; hafta sonu öz değerlendirme yapılır.', parent: 'Notu değil, öğrencinin uyguladığı çalışma yöntemini ve çabasını sorma.', teacher: 'Ders sonunda 2 dakikalık "Bugün neyi nasıl öğrendim?" yansıtma sorusu.', monitor: '2 hafta sonunda hedef–gerçekleşme uyumunun artışı.' },
    { title: '4. Atılganlık ve Güvenli "Hayır" Diyebilme', grade: 'İlkokul – Ortaokul – Lise', dur: '40 dk', student: 'Çekingen, saldırgan ve atılgan 3 tepki türü rol oynama ile canlandırılır; "Ben dili" ile net sınır cümleleri prova edilir.', parent: 'Çocuğun evde saygılı biçimde itiraz etme ve fikrini söyleme hakkını destekleme.', teacher: 'Grup çalışmalarında her öğrencinin söz almasını sağlayan dönüşümlü konuşma kuralı.', monitor: 'Rol oynama sonrası atılgan ifade örneklerinin doğruluğu.' },
    { title: '5. Sınır Koyma ve Güvenli İlişkiler', grade: 'Tüm Kademeler', dur: '40 dk', student: 'Fiziksel, duygusal ve dijital sınır çemberi çizilir; güvenli yetişkin listesi (aile, PDR, öğretmen) oluşturulur.', parent: 'Çocuğun kişisel alanına saygı ve "rahatsız olduğunda bana anlatabilirsin" güvencesi.', teacher: 'Sınıf içi eşya/alan izni ve saygılı hitap kurallarının tutarlı uygulanması.', monitor: 'Sınır çemberi ve yardım isteme kanallarının eksiksiz doldurulması.' },
    { title: '6. Akran Zorbalığıyla Baş Etme & Seyirci Sorumluluğu', grade: 'İlkokul – Ortaokul', dur: '40 dk', student: '"Zorbalık mı, şaka mı?" ayrım kartları çalışılır; pasif seyirci yerine güvenli destekçi olma adımları listelenir.', parent: 'Çocuğun okulda dışlanma/alay belirtilerini (karın ağrısı, okula gitmek istememe) erken fark etme.', teacher: 'Bahçe, koridor ve sınıf içi kör noktalarda aktif gözlem ve anında onarıcı müdahale.', monitor: 'Sınıf iklimi anketinde kendini güvende hissetme oranı.' },
    { title: '7. Dijital Denge ve Güvenli Ekran Kullanımı', grade: 'Ortaokul – Lise', dur: '40 dk', student: 'Haftalık ekran günlüğü çıkarılır; siber zorbalık, şifre güvenliği ve "ekransız 1 saat" meydan okuması planlanır.', parent: 'Yemek masası ve yatak odasında ortak "ekransız alan" kuralı uygulama.', teacher: 'Dijital kaynakları güvenli ve etik kullanma konusunda kısa sınıf hatırlatması.', monitor: 'Öğrencinin belirlediği ekran sınırına 1 haftalık uyum oranı.' },
    { title: '8. Okul Aidiyeti ve Devam Güçlendirme', grade: 'Tüm Kademeler', dur: '40 dk', student: '"Okulumda bana iyi gelen 3 şey" haritası ve okul içi kulüp/etkinlik eşleştirmesi yapılır.', parent: 'Sabah rutinini düzenleme ve devamsızlık oluşmadan sınıf öğretmeniyle iletişim kurma.', teacher: 'Devamsızlığı başlayan öğrenciye ilk 3 günde sıcak, yargısız geri dönüş mesajı.', monitor: 'Aylık devamsızlık gün sayısında azalma trendi.' }
  ];

  // 4. VELİ & ÖĞRETMEN A4 BROŞÜR MERKEZİ (8 HAZIR BROŞÜR)
  const BROCHURES = [
    { role: 'Veli', title: 'LGS & YKS Sürecinde Evde Sürdürülebilir Destek', points: ['Kıyaslama yerine çabayı ve küçük ilerlemeleri takdir edin.', 'Sabit çalışma + 10 dk ekransız mola + 8–9 saat uyku ritmi kurun.', 'Deneme sınavlarını yargılama değil, eksik konu röntgeni olarak görün.', 'Haftada 1 kez 15 dakikalık sakin aile değerlendirme sohbeti yapın.'] },
    { role: 'Veli', title: 'Çocukta Duygu Düzenleme ve Öfkeyle Baş Etme', points: ['Öfke anında uzun nasihat vermek yerine önce sakinleşmesi için alan tanıyın.', 'Duyguyu adlandırın: "Şu an çok hayal kırıklığına uğradığını görüyorum."', 'Davranışa sınır koyarken çocuğun duygusunu kabul edin.', 'Kendi sakinleşme modeliniz çocuğun en güçlü öğretmenidir.'] },
    { role: 'Veli', title: 'Dijital Güvenlik ve Sağlıklı Ekran Sınırları', points: ['Yemek masasında ve uykudan 1 saat önce tüm aile için ekransız zaman uygulayın.', 'Yasaklamak yerine yaşa uygun günlük süre ve içerik sözleşmesi yapın.', 'Siber zorbalık belirtilerinde (ani gerginlik, ekranı saklama) yargılamadan dinleyin.', 'Çocuğunuzla çevrim içi oyun ve uygulamaları zaman zaman birlikte inceleyin.'] },
    { role: 'Veli', title: 'Okula Uyum, Devam ve Güvenli İletişim', points: ['Okul sabahlarını telaşsız başlatmak için çanta ve kıyafetleri akşamdan hazırlayın.', 'Okuldan dönünce "Kaç aldın?" yerine "Bugün seni en çok ne mutlu etti?" diye sorun.', 'Devamsızlık veya isteksizlik başladığında beklemeden sınıf öğretmeni ve PDR ile görüşün.', 'Evde tutarlı uyku ve kahvaltı düzeni okul başarısının temelidir.'] },
    { role: 'Öğretmen', title: 'Sınıf İçi Sakinleşme ve Odaklanma Rutinleri', points: ['Ders başında 60 saniyelik ortak nefes veya sessiz odaklanma rutini başlatın.', 'Gerginlik yükseldiğinde yüksek ses yerine kısa görsel işaret ve sakin ton kullanın.', 'Sınıf içi kuralları olumsuz ("Yapma") yerine olumlu ("Sırayla konuşalım") dille yazın.', 'Tekrarlayan zorlanmalarda öğrenciyi etiketlemeden PDR servisiyle eşgüdüm kurun.'] },
    { role: 'Öğretmen', title: 'Akran Zorbalığını Erken Fark Etme ve Müdahale', points: ['Tekrarlayan alay, dışlama, lakap takma ve dijital grup dışlamalarını erken kaydedin.', 'Olay anında mağdur öğrenciyi kalabalık önünde sorgulamadan güvenli alana alın.', 'Hem zarar gören hem zorbalık uygulayan öğrenci için PDR yönlendirmesi yapın.', 'Sınıfta "güvenli seyirci" sorumluluğunu güçlendiren kısa etkinlikler uygulayın.'] },
    { role: 'Öğretmen', title: 'Kriz Anında Psikolojik İlk Yardım (PİY) ve TCK 279', points: ['Önce fiziksel güvenliği sağlayın; acil durumda 112 ve okul idaresini derhâl bilgilendirin.', 'Öğrenciyi konuşmaya zorlamayın; sakin, yargısız dinleme ve temel ihtiyaçlara odaklanın.', 'İhmal/istismar şüphesinde TCK 279 gereği gecikmeden doğrudan yetkili mercilere bildirim yapılır.', 'Süreci gizlilik (KVKK) ilkesiyle yürütün; olay detaylarını üçüncü kişilerle paylaşmayın.'] },
    { role: 'Öğretmen', title: 'Veli Görüşmesinde Yapıcı ve Etkili İletişim', points: ['Görüşmeye mutlaka öğrencinin güçlü bir yönüyle başlayın (sandviç tekniği).', 'Genelleme ("Hep dikkatsiz") yerine somut gözlem ("Son 2 haftada ödev takibinde zorlandı") kullanın.', 'Veliyle ortak, ölçülebilir 1–2 ev adımı belirleyin ve 2 hafta sonra kısa geri bildirim verin.', 'Gerekli durumlarda okul PDR servisini sürece erken aşamada dâhil edin.'] }
  ];

  function upgradeLocalGoalsAndBrochures() {
    const sec = document.getElementById('yerel-hedef');
    if (!sec || sec.dataset.krUpgraded) return;
    sec.dataset.krUpgraded = '1';

    const pkgWrap = document.createElement('div');
    pkgWrap.style.cssText = 'margin-top:20px;padding:18px;border-radius:16px;background:#fdf9fb;border:1.5px solid #e4cad8;';
    pkgWrap.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
        <div>
          <strong style="color:#761c4c;font-size:17px;">🎯 Yerel Hedeflere Yönelik 8 Detaylı Uygulama Paketi (KapsaRota Uyarlaması)</strong>
          <div style="font-size:13px;color:#665161;">Öğrenci etkinliği, veli uygulaması, öğretmen sınıf rutini ve izleme göstergesiyle yazdırılabilir hazır paketler.</div>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px;">
        ${LOCAL_PACKAGES.map((p, i) => `
          <article style="background:#fff;border:1px solid #e4cad8;border-radius:13px;padding:14px;display:flex;flex-direction:column;gap:6px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <strong style="color:#541135;font-size:14.5px;">${esc(p.title)}</strong>
              <span style="font-size:11px;font-weight:700;background:#f7e8f0;color:#761c4c;padding:3px 8px;border-radius:999px;white-space:nowrap;">${esc(p.dur)}</span>
            </div>
            <div style="font-size:12px;color:#0f766e;font-weight:700;">Kademe: ${esc(p.grade)}</div>
            <div style="font-size:12.5px;color:#221420;"><strong>Öğrenci:</strong> ${esc(p.student)}</div>
            <div style="font-size:12.5px;color:#221420;"><strong>Veli:</strong> ${esc(p.parent)}</div>
            <div style="font-size:12.5px;color:#221420;"><strong>Öğretmen:</strong> ${esc(p.teacher)}</div>
            <div style="font-size:12px;color:#665161;"><strong>İzleme:</strong> ${esc(p.monitor)}</div>
            <button type="button" data-pkg-print="${i}" style="margin-top:auto;padding:7px 10px;border-radius:9px;border:1px solid #761c4c;background:#fff;color:#761c4c;font-weight:700;font-size:12.5px;cursor:pointer;">🖨️ Etkinlik Planını Yazdır / PDF</button>
          </article>`).join('')}
      </div>`;
    sec.appendChild(pkgWrap);

    pkgWrap.querySelectorAll('[data-pkg-print]').forEach(btn => {
      btn.onclick = () => {
        const p = LOCAL_PACKAGES[Number(btn.dataset.pkgPrint)];
        printHtmlDoc('Yerel Hedef Uygulama Planı — ' + p.title, `
          <div class="box">
            <p><strong>Kademe:</strong> ${esc(p.grade)} · <strong>Süre:</strong> ${esc(p.dur)}</p>
            <h2>1. Öğrenci Sınıf İçi Etkinliği</h2><p>${esc(p.student)}</p>
            <h2>2. Veli Ev Uygulaması</h2><p>${esc(p.parent)}</p>
            <h2>3. Öğretmen Sınıf Rutini</h2><p>${esc(p.teacher)}</p>
            <h2>4. İzleme ve Değerlendirme Göstergesi</h2><p>${esc(p.monitor)}</p>
          </div>`);
      };
    });

    // Veli & Öğretmen A4 Broşür Merkezi
    const brWrap = document.createElement('section');
    brWrap.id = 'veli-ogretmen-brosurleri';
    brWrap.style.cssText = 'margin-top:20px;padding:18px;border-radius:16px;background:#fff;border:1.5px solid #d9b8cb;';
    brWrap.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
        <div>
          <strong style="color:#761c4c;font-size:17px;">📄 Veli ve Öğretmen A4 Broşür Merkezi (8 Hazır Broşür · Yazdır / PDF)</strong>
          <div style="font-size:13px;color:#665161;">Seminerlerde, veli toplantılarında ve öğretmenler kurulunda dağıtılmaya hazır, sade ve profesyonel A4 broşürler.</div>
        </div>
        <div style="display:flex;gap:6px;">
          <button type="button" data-br-filter="Tümü" style="padding:6px 11px;border-radius:999px;border:none;background:#761c4c;color:#fff;font-weight:700;font-size:12.5px;cursor:pointer;">Tümü (8)</button>
          <button type="button" data-br-filter="Veli" style="padding:6px 11px;border-radius:999px;border:1px solid #d9bfd0;background:#fff;color:#541135;font-weight:700;font-size:12.5px;cursor:pointer;">Veli (4)</button>
          <button type="button" data-br-filter="Öğretmen" style="padding:6px 11px;border-radius:999px;border:1px solid #d9bfd0;background:#fff;color:#541135;font-weight:700;font-size:12.5px;cursor:pointer;">Öğretmen (4)</button>
        </div>
      </div>
      <div style="margin-bottom:12px;padding:12px 14px;border-radius:12px;background:#fdf4f8;border:1px solid #e4cad8;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
        <strong style="color:#541135;font-size:13.5px;">📥 Hazır İndirilebilir PDF Broşürler:</strong>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <a href="assets/belgeler/Duygu_Duzenleme_Veli_Brosuru.pdf" target="_blank" rel="noopener" download style="padding:6px 12px;border-radius:8px;background:#761c4c;color:#fff;text-decoration:none;font-weight:700;font-size:12.5px;">📄 Duygu Düzenleme Veli Broşürü (PDF)</a>
          <a href="assets/belgeler/Veli.pdf" target="_blank" rel="noopener" download style="padding:6px 12px;border-radius:8px;background:#761c4c;color:#fff;text-decoration:none;font-weight:700;font-size:12.5px;">📄 Veli Broşürü (PDF)</a>
          <a href="assets/belgeler/Ogretmen.pdf" target="_blank" rel="noopener" download style="padding:6px 12px;border-radius:8px;background:#0f766e;color:#fff;text-decoration:none;font-weight:700;font-size:12.5px;">📄 Öğretmen Broşürü (PDF)</a>
        </div>
      </div>
      <div id="krBrochureGrid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;"></div>`;
    sec.appendChild(brWrap);

    function renderBrochures(filter) {
      const grid = document.getElementById('krBrochureGrid');
      const items = filter === 'Tümü' ? BROCHURES : BROCHURES.filter(b => b.role === filter);
      grid.innerHTML = items.map(b => {
        const origIdx = BROCHURES.indexOf(b);
        return `<article style="background:#fdf9fb;border:1px solid #e4cad8;border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:6px;">
          <span style="align-self:flex-start;font-size:11px;font-weight:800;padding:3px 9px;border-radius:999px;background:${b.role === 'Veli' ? '#f7e8f0' : '#ecfdf5'};color:${b.role === 'Veli' ? '#761c4c' : '#0f766e'};">${esc(b.role)} Broşürü · A4</span>
          <strong style="color:#541135;font-size:14.5px;">${esc(b.title)}</strong>
          <ul style="margin:4px 0 8px;padding-left:18px;font-size:12.5px;color:#221420;line-height:1.5;">
            ${b.points.slice(0, 2).map(pt => `<li>${esc(pt)}</li>`).join('')}
          </ul>
          <button type="button" data-br-print="${origIdx}" style="margin-top:auto;padding:7px 10px;border-radius:9px;border:none;background:#761c4c;color:#fff;font-weight:700;font-size:12.5px;cursor:pointer;">🖨️ A4 Broşürü Yazdır / PDF</button>
        </article>`;
      }).join('');
      grid.querySelectorAll('[data-br-print]').forEach(btn => {
        btn.onclick = () => {
          const b = BROCHURES[Number(btn.dataset.brPrint)];
          printHtmlDoc(`${b.role} Bilgilendirme Broşürü — ${b.title}`, `
            <div class="box">
              <h2>${esc(b.title)}</h2>
              <p><strong>Hedef Kitle:</strong> ${esc(b.role)}ler · <strong>Hazırlayan:</strong> Okul Rehberlik ve Psikolojik Danışma Servisi</p>
              <ul>${b.points.map(pt => `<li style="margin-bottom:8px;">${esc(pt)}</li>`).join('')}</ul>
              <p style="margin-top:12px;"><strong>Okul PDR İletişim / Destek Notu:</strong> Bu konuda bireysel destek veya görüşme talebiniz için okul rehberlik servisimizle iletişime geçebilirsiniz.</p>
            </div>`);
        };
      });
    }
    brWrap.querySelectorAll('[data-br-filter]').forEach(btn => {
      btn.onclick = () => {
        brWrap.querySelectorAll('[data-br-filter]').forEach(x => {
          x.style.background = x === btn ? '#761c4c' : '#fff';
          x.style.color = x === btn ? '#fff' : '#541135';
          x.style.border = x === btn ? 'none' : '1px solid #d9bfd0';
        });
        renderBrochures(btn.dataset.brFilter);
      };
    });
    renderBrochures('Tümü');
  }

  function boot() {
    upgradeLgsTopics();
    upgradeLgsPresentation();
    upgradeLocalGoalsAndBrochures();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
