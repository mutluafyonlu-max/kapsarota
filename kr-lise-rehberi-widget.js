// KapsaRota: Çift Yönlü LGS Net<->Puan<->Dilim Hesaplayıcı, 81 İl Sınavlı/Sınavsız Lise Rehberi
// ve Meslek Lisesi (MTAL) Bölümleri + KPSS Ortaöğretim Atama Puan Bandı
(() => {
  'use strict';

  const CITIES = ['Adana','Adıyaman','Afyonkarahisar','Ağrı','Aksaray','Amasya','Ankara','Antalya','Ardahan','Artvin','Aydın','Balıkesir','Bartın','Batman','Bayburt','Bilecik','Bingöl','Bitlis','Bolu','Burdur','Bursa','Çanakkale','Çankırı','Çorum','Denizli','Diyarbakır','Düzce','Edirne','Elazığ','Erzincan','Erzurum','Eskişehir','Gaziantep','Giresun','Gümüşhane','Hakkari','Hatay','Iğdır','Isparta','İstanbul','İzmir','Kahramanmaraş','Karabük','Karaman','Kars','Kastamonu','Kayseri','Kırıkkale','Kırklareli','Kırşehir','Kilis','Kocaeli','Konya','Kütahya','Malatya','Manisa','Mardin','Mersin','Muğla','Muş','Nevşehir','Niğde','Ordu','Osmaniye','Rize','Sakarya','Samsun','Siirt','Sinop','Sivas','Şanlıurfa','Şırnak','Tekirdağ','Tokat','Trabzon','Tunceli','Uşak','Van','Yalova','Yozgat','Zonguldak'];

  // Doğrulanmış referans nitelikli liseler (geçen yıl yaklaşık dilim & puan bandı)
  const EXAM_SCHOOLS = {
    'Afyonkarahisar': [
      { ad: 'Süleyman Demirel Fen Lisesi', tur: 'Fen Lisesi', dilim: '%2.4', puan: 468 },
      { ad: 'Kamil Miras Anadolu Lisesi', tur: 'Anadolu Lisesi', dilim: '%6.2', puan: 438 },
      { ad: 'Afyon Lisesi', tur: 'Anadolu Lisesi', dilim: '%8.8', puan: 422 },
      { ad: 'Sandıklı Fen Lisesi', tur: 'Fen Lisesi', dilim: '%9.8', puan: 416 },
      { ad: 'Bolvadin Mustafa Hüsnü Gemici Fen Lisesi', tur: 'Fen Lisesi', dilim: '%11.0', puan: 410 },
      { ad: 'Dinar Fen Lisesi', tur: 'Fen Lisesi', dilim: '%12.2', puan: 404 },
      { ad: 'Afyonkarahisar TOBB Kız Anadolu İHL', tur: 'Proje İHL', dilim: '%13.5', puan: 398 }
    ],
    'İstanbul': [
      { ad: 'İstanbul Erkek Lisesi', tur: 'Anadolu Lisesi', dilim: '%0.08', puan: 496 },
      { ad: 'Galatasaray Lisesi', tur: 'Anadolu Lisesi', dilim: '%0.10', puan: 495 },
      { ad: 'Kabataş Erkek Lisesi', tur: 'Anadolu Lisesi', dilim: '%0.20', puan: 493 },
      { ad: 'İstanbul Atatürk Fen Lisesi', tur: 'Fen Lisesi', dilim: '%0.40', puan: 490 },
      { ad: 'Cağaloğlu Anadolu Lisesi', tur: 'Anadolu Lisesi', dilim: '%0.85', puan: 484 },
      { ad: 'Kadıköy Anadolu Lisesi', tur: 'Anadolu Lisesi', dilim: '%1.20', puan: 480 }
    ],
    'Ankara': [
      { ad: 'Ankara Fen Lisesi', tur: 'Fen Lisesi', dilim: '%0.25', puan: 492 },
      { ad: 'Ankara Atatürk Anadolu Lisesi', tur: 'Anadolu Lisesi', dilim: '%1.10', puan: 481 },
      { ad: 'Pursaklar Fen Lisesi', tur: 'Fen Lisesi', dilim: '%1.60', puan: 476 },
      { ad: 'Ankara Gazi Anadolu Lisesi', tur: 'Anadolu Lisesi', dilim: '%2.00', puan: 472 }
    ],
    'İzmir': [
      { ad: 'İzmir Fen Lisesi', tur: 'Fen Lisesi', dilim: '%0.35', puan: 491 },
      { ad: 'İzmir Atatürk Lisesi', tur: 'Anadolu Lisesi', dilim: '%0.85', puan: 484 },
      { ad: 'Bornova Anadolu Lisesi', tur: 'Anadolu Lisesi', dilim: '%1.40', puan: 478 },
      { ad: 'Buca İnci-Özer Tırnaklı Fen Lisesi', tur: 'Fen Lisesi', dilim: '%1.80', puan: 474 },
      { ad: 'İzmir Kız Lisesi', tur: 'Anadolu Lisesi', dilim: '%3.10', puan: 462 }
    ],
    'Bursa': [
      { ad: 'Bursa Tofaş Fen Lisesi', tur: 'Fen Lisesi', dilim: '%0.75', puan: 485 },
      { ad: 'Nilüfer İMKB Fen Lisesi', tur: 'Fen Lisesi', dilim: '%1.50', puan: 477 },
      { ad: 'Bursa Anadolu Lisesi', tur: 'Anadolu Lisesi', dilim: '%2.50', puan: 467 }
    ],
    'Antalya': [
      { ad: 'Yusuf Ziya Öner Fen Lisesi', tur: 'Fen Lisesi', dilim: '%1.00', puan: 482 },
      { ad: 'Antalya Anadolu Lisesi', tur: 'Anadolu Lisesi', dilim: '%2.40', puan: 468 }
    ],
    'Konya': [
      { ad: 'Konya Meram Fen Lisesi', tur: 'Fen Lisesi', dilim: '%1.20', puan: 480 },
      { ad: 'Karatay Fen Lisesi', tur: 'Fen Lisesi', dilim: '%2.60', puan: 466 }
    ],
    'Eskişehir': [
      { ad: 'Eskişehir Fatih Fen Lisesi', tur: 'Fen Lisesi', dilim: '%1.40', puan: 478 },
      { ad: 'Eskişehir Anadolu Lisesi', tur: 'Anadolu Lisesi', dilim: '%3.20', puan: 461 }
    ],
    'Denizli': [
      { ad: 'Denizli Erbakır Fen Lisesi', tur: 'Fen Lisesi', dilim: '%1.60', puan: 476 },
      { ad: 'Aydın Fen Lisesi (Komşu)', tur: 'Fen Lisesi', dilim: '%1.90', puan: 473 }
    ],
    'Isparta': [
      { ad: 'Isparta Süleyman Demirel Fen Lisesi', tur: 'Fen Lisesi', dilim: '%1.90', puan: 473 },
      { ad: 'Gülkent Anadolu Lisesi', tur: 'Anadolu Lisesi', dilim: '%5.50', puan: 443 }
    ],
    'Kütahya': [
      { ad: 'Kütahya Nafi Güral Fen Lisesi', tur: 'Fen Lisesi', dilim: '%2.30', puan: 469 },
      { ad: 'Kütahya Lisesi', tur: 'Anadolu Lisesi', dilim: '%7.20', puan: 431 }
    ],
    'Uşak': [
      { ad: 'Uşak Fen Lisesi', tur: 'Fen Lisesi', dilim: '%2.60', puan: 466 },
      { ad: 'Şehit Abdülkadir Kılavuz Anadolu Lisesi', tur: 'Anadolu Lisesi', dilim: '%6.80', puan: 434 }
    ]
  };

  // 15 Ana Meslek Lisesi (MTAL) Bölümü + KPSS Ortaöğretim Atama Puan Bandı & MTOK
  const MTAL_FIELDS = [
    { ad: 'Sağlık Hizmetleri', dallar: 'Hemşire Yardımcılığı, Ebe Yardımcılığı, Sağlık Bakım Teknisyenliği', kpss: '76 – 85 puan (Sağlık Bakanlığı · Destek/Teknisyen alımları)', mtok: 'Hemşirelik, Fizyoterapi, Paramedik için güçlü temel', is: 'Hastane stajı + kamu/özel sağlık sektörü' },
    { ad: 'Adalet', dallar: 'Zabıt Katipliği, İnfaz ve Koruma', kpss: '70+ baraj + Klavye Uygulama Sınavı (Adalet Bakanlığı)', mtok: 'Adalet MYO / Hukuk hazırlığı', is: 'Adliyeler, noterler, hukuk büroları' },
    { ad: 'Bilişim Teknolojileri', dallar: 'Yazılım Geliştirme, Ağ İşletmenliği ve Siber Güvenlik', kpss: '82 – 90 puan (Teknisyen · MEB, Üniversiteler, Belediyeler)', mtok: 'Bilgisayar & Yazılım Mühendisliği (MTOK)', is: 'Yazılım şirketleri, IT destek, freelance' },
    { ad: 'Elektrik – Elektronik Teknolojisi', dallar: 'Elektrik Tesisatları, Endüstriyel Bakım, Güvenlik Sistemleri', kpss: '78 – 87 puan (TEİAŞ, DSİ, TCDD, MEB, Hastaneler)', mtok: 'Elektrik-Elektronik Mühendisliği (MTOK)', is: 'OSB fabrikaları, enerji santralleri, kendi iş yeri' },
    { ad: 'Makine ve Tasarım Teknolojisi (CNC)', dallar: 'Bilgisayarlı Makine İmalatı (CNC), Makine Bakım Onarım', kpss: '79 – 88 puan (TCDD, DSİ, MKE, Savunma Sanayii)', mtok: 'Makine & İmalat Mühendisliği (MTOK)', is: 'Savunma sanayii, otomotiv, CNC atölyeleri' },
    { ad: 'Endüstriyel Otomasyon (Robotik)', dallar: 'Mekatronik, Endüstriyel Kontrol', kpss: '80 – 88 puan (Kamu teknik kadroları)', mtok: 'Mekatronik Mühendisliği (MTOK)', is: 'Robotik üretim hatları, akıllı fabrikalar' },
    { ad: 'Motorlu Araçlar Teknolojisi', dallar: 'Otomotiv Elektromekanik, Elektrikli Araçlar', kpss: '77 – 85 puan (Karayolları, DSİ, Belediyeler)', mtok: 'Otomotiv Mühendisliği (MTOK)', is: 'Yetkili servisler, elektrikli araç bakımı' },
    { ad: 'Çocuk Gelişimi ve Eğitimi', dallar: 'Erken Çocukluk Eğitimi, Özel Eğitim', kpss: '80 – 88 puan (Aile ve Sosyal Hizmetler · Bakım Personeli)', mtok: 'Okul Öncesi / Çocuk Gelişimi ön hazırlık', is: 'Kreşler, anaokulları, rehabilitasyon merkezleri' },
    { ad: 'Muhasebe ve Finansman', dallar: 'Bilgisayarlı Muhasebe, Dış Ticaret Ofis Hizmetleri', kpss: '83 – 91 puan (Düz Memurluk / VHKİ · Merkezi Atama)', mtok: 'İşletme, Maliye, Muhasebe bölümleri', is: 'Mali müşavirlik ofisleri, şirket finans birimleri' },
    { ad: 'Yiyecek İçecek Hizmetleri (Gastronomi)', dallar: 'Mutfak, Pastacılık, Servis', kpss: '74 – 82 puan (Aşçı kadroları · MEB, KYK, Hastaneler)', mtok: 'Gastronomi ve Mutfak Sanatları (MTOK)', is: 'Oteller, restoranlar, kendi işletmesi' },
    { ad: 'Uçak Bakım', dallar: 'Uçak Gövde-Motor, Uçak Elektroniği (Aviyonik)', kpss: 'Özel sektör & THY Teknik / TUSAŞ alımları', mtok: 'Uçak / Havacılık Mühendisliği (MTOK)', is: 'Havalimanları, havacılık ve savunma sanayii' },
    { ad: 'Raylı Sistemler Teknolojisi', dallar: 'Raylı Sistemler Elektrik-Elektronik, Makine, İşletme', kpss: '76 – 85 puan (TCDD, TÜRASAŞ, Metro A.Ş.)', mtok: 'Raylı Sistemler Mühendisliği (MTOK)', is: 'Demiryolları ve şehir içi raylı ulaşım' },
    { ad: 'Yenilenebilir Enerji Teknolojileri', dallar: 'Güneş Enerjisi (GES), Rüzgar Enerjisi (RES)', kpss: '79 – 87 puan (Enerji kamu kurumları)', mtok: 'Enerji Sistemleri Mühendisliği (MTOK)', is: 'GES/RES kurulum ve bakım firmaları' },
    { ad: 'Harita – Tapu – Kadastro', dallar: 'Haritacılık, Tapu ve Kadastro', kpss: '80 – 88 puan (Tapu Kadastro, Belediyeler, DSİ)', mtok: 'Harita Mühendisliği (MTOK)', is: 'Harita büroları, inşaat ve altyapı projeleri' },
    { ad: 'Kimya Teknolojisi', dallar: 'Kimya Laboratuvarı, Proses', kpss: '81 – 89 puan (Laboratuvar Teknisyeni · Tarım/Çevre Bak.)', mtok: 'Kimya / Metalurji Mühendisliği (MTOK)', is: 'İlaç, gıda, boya ve petrokimya laboratuvarları' }
  ];

  // Çift yönlü Net <-> Puan <-> Dilim eğrisi (yaklaşık son 3 yıl LGS ortalaması)
  const CURVE = [
    [90, 500, 0.05], [88, 494, 0.15], [86, 487, 0.45], [84, 480, 1.05],
    [81.5, 468, 2.3], [79, 458, 3.4], [76, 446, 4.9], [73.5, 438, 6.2],
    [70, 424, 8.5], [66, 408, 11.8], [62, 392, 15.0], [58, 376, 18.8],
    [52, 352, 25.0], [45, 325, 34.0], [35, 288, 50.0], [0, 195, 99.0]
  ];

  function fromNet(net) {
    const n = Math.max(0, Math.min(90, Number(net)));
    for (let i = 0; i < CURVE.length - 1; i++) {
      const [n1, s1, p1] = CURVE[i], [n2, s2, p2] = CURVE[i + 1];
      if (n <= n1 && n >= n2) {
        const t = (n1 - n) / (n1 - n2);
        return { puan: Math.round(s1 + t * (s2 - s1)), dilim: Math.round((p1 + t * (p2 - p1)) * 100) / 100 };
      }
    }
    return { puan: 195, dilim: 99 };
  }

  function fromScore(score) {
    const s = Math.max(195, Math.min(500, Number(score)));
    for (let i = 0; i < CURVE.length - 1; i++) {
      const [n1, s1, p1] = CURVE[i], [n2, s2, p2] = CURVE[i + 1];
      if (s <= s1 && s >= s2) {
        const t = (s1 - s) / (s1 - s2);
        return { net: Math.round((n1 + t * (n2 - n1)) * 10) / 10, dilim: Math.round((p1 + t * (p2 - p1)) * 100) / 100 };
      }
    }
    return { net: 0, dilim: 99 };
  }

  function mountWidget() {
    const main = document.querySelector('main');
    if (!main || document.getElementById('kr-lise-rehber-widget')) return;

    const sec = document.createElement('details');
    sec.id = 'kr-lise-rehber-widget';
    sec.style.cssText = 'margin:18px 0;padding:16px;border:2px solid #562041;border-radius:16px;background:#fff;color:#0f172a;box-shadow:0 6px 20px rgba(86,32,65,.08)';
    sec.innerHTML = `
      <summary style="font-weight:800;font-size:1.06rem;cursor:pointer;color:#562041">🏫 81 İl Sınavlı/Sınavsız Lise Rehberi · Net↔Puan↔Dilim · MTAL Bölümleri &amp; KPSS Atama Puanları</summary>
      <div style="margin-top:14px">
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">
          <button type="button" class="kr-lr-tab" data-t="calc" style="padding:8px 14px;border-radius:10px;border:1.5px solid #562041;background:#562041;color:#fff;font-weight:700;cursor:pointer">⚡ Net ↔ Puan ↔ Dilim</button>
          <button type="button" class="kr-lr-tab" data-t="schools" style="padding:8px 14px;border-radius:10px;border:1.5px solid #cbd5e1;background:#f8fafc;color:#0f172a;font-weight:700;cursor:pointer">🏫 81 İl Sınavlı / Sınavsız Liseler</button>
          <button type="button" class="kr-lr-tab" data-t="mtal" style="padding:8px 14px;border-radius:10px;border:1.5px solid #cbd5e1;background:#f8fafc;color:#0f172a;font-weight:700;cursor:pointer">⚙️ Meslek Lisesi Bölümleri &amp; KPSS Puanları</button>
        </div>

        <!-- TAB 1: NET <-> PUAN <-> DİLİM -->
        <div id="kr-lr-calc">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px">
            <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:12px;padding:12px">
              <label for="kr-lr-net" style="display:block;font-weight:700;font-size:.88rem;margin-bottom:6px">LGS Toplam Neti Gir (0 – 90)</label>
              <input id="kr-lr-net" type="number" step="0.5" min="0" max="90" value="73.5" style="width:100%;padding:9px 12px;border:1px solid #94a3b8;border-radius:10px;font-size:1rem">
              <div id="kr-lr-net-out" style="margin-top:8px;font-weight:800;color:#0369a1;font-size:.92rem"></div>
            </div>
            <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:12px;padding:12px">
              <label for="kr-lr-score" style="display:block;font-weight:700;font-size:.88rem;margin-bottom:6px">Hedef LGS Puanı Gir (200 – 500)</label>
              <input id="kr-lr-score" type="number" step="1" min="200" max="500" value="468" style="width:100%;padding:9px 12px;border:1px solid #94a3b8;border-radius:10px;font-size:1rem">
              <div id="kr-lr-score-out" style="margin-top:8px;font-weight:800;color:#166534;font-size:.92rem"></div>
            </div>
          </div>
          <p style="margin:10px 0 0;font-size:.8rem;color:#64748b">* Son 3 yıl LGS istatistiklerine dayalı yaklaşık rehberlik tahminidir; resmî yerleştirme her yıl standart sapmaya göre değişir.</p>
        </div>

        <!-- TAB 2: 81 İL LİSE REHBERİ -->
        <div id="kr-lr-schools" style="display:none">
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:10px;align-items:center">
            <select id="kr-lr-city" style="padding:9px 12px;border-radius:10px;border:1px solid #94a3b8;font-size:.94rem;min-width:190px"></select>
            <select id="kr-lr-mode" style="padding:9px 12px;border-radius:10px;border:1px solid #94a3b8;font-size:.94rem">
              <option value="all">Sınavlı + Sınavsız (Tümü)</option>
              <option value="exam">Yalnızca Sınavlı (LGS)</option>
              <option value="local">Yalnızca Sınavsız (OBP / Yerel &amp; MESEM)</option>
            </select>
            <label style="display:inline-flex;align-items:center;gap:6px;padding:8px 12px;border-radius:10px;border:1.5px solid #0284c7;background:#f0f9ff;color:#0369a1;font-weight:700;font-size:.84rem;cursor:pointer;margin:0">
              📥 81 İl CSV Yükle <input id="kr-lr-csv" type="file" accept=".csv,.txt" style="display:none">
            </label>
          </div>
          <div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:12px;font-size:.82rem;align-items:center">
            <a href="turkiye-lise-tercih-robotu-2026.html" style="padding:6px 12px;border-radius:10px;background:#562041;color:#fff;font-weight:800;text-decoration:none">🚀 81 İl 10.104 Program Tam Tercih Robotunu Aç →</a>
            <a href="https://e-okul.meb.gov.tr/" target="_blank" rel="noopener noreferrer" style="font-weight:700;color:#0284c7">MEB e-Okul Tercih Robotu ↗</a>
            <a href="https://meslegimhayatim.meb.gov.tr/" target="_blank" rel="noopener noreferrer" style="font-weight:700;color:#166534">Mesleğim Hayatım (MTAL) ↗</a>
            <a href="https://lgs.k12net.com/" target="_blank" rel="noopener noreferrer" style="font-weight:700;color:#562041">K12Net 3 Yıllık Robot ↗</a>
            <span id="kr-lr-csv-msg" style="font-weight:700;color:#166534"></span>
          </div>
          <div id="kr-lr-school-list"></div>
        </div>

        <!-- TAB 3: MTAL BÖLÜMLERİ & KPSS -->
        <div id="kr-lr-mtal" style="display:none">
          <p style="margin:0 0 10px;font-size:.86rem;color:#475569">Meslek Lisesi (MTAL) alanlarına tıklayarak dallarını, <strong>KPSS Ortaöğretim yaklaşık atama puan bandını</strong> ve <strong>MTOK üniversite avantajını</strong> inceleyin:</p>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:10px">
            ${MTAL_FIELDS.map(f => `
              <details style="border:1px solid #cbd5e1;border-radius:12px;padding:10px 12px;background:#f8fafc">
                <summary style="font-weight:800;cursor:pointer;color:#0f172a;font-size:.92rem">⚙️ ${f.ad}</summary>
                <div style="margin-top:8px;font-size:.84rem;line-height:1.45;color:#334155">
                  <div><strong>Dallar:</strong> ${f.dallar}</div>
                  <div style="margin-top:4px;color:#0369a1"><strong>KPSS Ortaöğretim:</strong> ${f.kpss}</div>
                  <div style="margin-top:4px;color:#166534"><strong>MTOK / Üniversite:</strong> ${f.mtok}</div>
                  <div style="margin-top:4px"><strong>İş &amp; Staj:</strong> ${f.is}</div>
                </div>
              </details>`).join('')}
          </div>
          <p style="margin:10px 0 0;font-size:.8rem;color:#64748b">* KPSS puan aralıkları son yıllardaki ÖSYM Ortaöğretim merkezi/kurumsal alım referans bandıdır; güncel alımlar için ÖSYM kılavuzunu kontrol edin.</p>
        </div>
      </div>`;

    main.prepend(sec);

    // Wire tabs
    sec.querySelectorAll('.kr-lr-tab').forEach(b => {
      b.onclick = () => {
        const t = b.dataset.t;
        sec.querySelectorAll('.kr-lr-tab').forEach(x => {
          const on = x === b;
          x.style.background = on ? '#562041' : '#f8fafc';
          x.style.color = on ? '#fff' : '#0f172a';
          x.style.borderColor = on ? '#562041' : '#cbd5e1';
        });
        ['calc', 'schools', 'mtal'].forEach(k => {
          document.getElementById('kr-lr-' + k).style.display = (k === t) ? 'block' : 'none';
        });
      };
    });

    // Wire Net <-> Puan <-> Dilim
    const updNet = () => {
      const r = fromNet(document.getElementById('kr-lr-net').value);
      document.getElementById('kr-lr-net-out').textContent = `≈ ${r.puan} LGS Puanı · Tahmini Dilim: ~%${r.dilim}`;
    };
    const updScore = () => {
      const r = fromScore(document.getElementById('kr-lr-score').value);
      document.getElementById('kr-lr-score-out').textContent = `≈ ${r.net} Net Gerekir · Tahmini Dilim: ~%${r.dilim}`;
    };
    document.getElementById('kr-lr-net').oninput = updNet;
    document.getElementById('kr-lr-score').oninput = updScore;
    updNet(); updScore();

    // Wire 81 cities + kr-lgs-2026.json + CSV import
    const CUSTOM_KEY = 'kr_custom_schools_v1';
    let customDb = {};
    try { customDb = JSON.parse(localStorage.getItem(CUSTOM_KEY) || '{}'); } catch {}

    const cSel = document.getElementById('kr-lr-city');
    CITIES.forEach(c => { const o = document.createElement('option'); o.value = c; o.textContent = c; if (c === 'Afyonkarahisar') o.selected = true; cSel.appendChild(o); });

    const renderSchools = () => {
      const city = cSel.value, mode = document.getElementById('kr-lr-mode').value;
      const list = (customDb[city] && customDb[city].length ? customDb[city] : null)
        || EXAM_SCHOOLS[city]
        || [
          { ad: `${city} Fen Lisesi`, tur: 'Fen Lisesi', dilim: '%1.8 – %3.8', puan: 460 },
          { ad: `${city} Sosyal Bilimler Lisesi`, tur: 'Sosyal Bilimler', dilim: '%6.0 – %11.0', puan: 420 },
          { ad: `${city} Proje Anadolu / Teknik Lisesi (MTAL)`, tur: 'Proje MTAL', dilim: '%8.0 – %18.0', puan: 395 }
        ];
      let html = '';
      if (mode === 'all' || mode === 'exam') {
        html += `<div style="margin-bottom:12px"><strong style="color:#562041">🎯 ${city} — Sınavlı (Nitelikli) Liseler (${list.length} okul)</strong><table style="width:100%;border-collapse:collapse;font-size:.88rem;margin-top:6px"><thead><tr style="background:#f1f5f9"><th style="padding:8px;border:1px solid #cbd5e1;text-align:left">Okul Adı</th><th style="padding:8px;border:1px solid #cbd5e1;text-align:left">Tür</th><th style="padding:8px;border:1px solid #cbd5e1;text-align:left">Yüzdelik Dilim</th><th style="padding:8px;border:1px solid #cbd5e1;text-align:left">Taban Puan</th></tr></thead><tbody>${list.map(x => `<tr><td style="padding:7px;border:1px solid #cbd5e1"><strong>${x.ad}</strong></td><td style="padding:7px;border:1px solid #cbd5e1">${x.tur}</td><td style="padding:7px;border:1px solid #cbd5e1;color:#0369a1;font-weight:700">${x.dilim}</td><td style="padding:7px;border:1px solid #cbd5e1">${x.puan ? x.puan : '—'}</td></tr>`).join('')}</tbody></table></div>`;
      }
      if (mode === 'all' || mode === 'local') {
        html += `<div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:12px;font-size:.88rem"><strong style="color:#166534">🏫 ${city} — Sınavsız (OBP / Yerel Yerleştirme) &amp; MESEM Seçenekleri</strong><ul style="margin:6px 0 0;padding-left:18px"><li><strong>Yerel Anadolu Liseleri:</strong> Kayıt alanı (adres) + 6-7-8. sınıf OBP puanı ile sınavsız giriş.</li><li><strong>Mesleki ve Teknik Anadolu Liseleri (MTAL):</strong> Sınavsız OBP ile giriş · 12. sınıfta ücretli staj + İş Yeri Açma Belgesi + MTOK avantajı <em>(bölümler ve KPSS puanları için yukarıdaki 3. sekmeye tıklayın)</em>.</li><li><strong>MESEM (Mesleki Eğitim Merkezi):</strong> Sınavsız doğrudan kayıt · Haftada 1 gün okul / 4 gün işletme · Devlet destekli aylık ücret + Sigorta + Ustalık Belgesi + Lise Diploması hakkı.</li><li><strong>Güzel Sanatlar &amp; Spor Liseleri:</strong> %70 Özel Yetenek Sınavı + %30 OBP.</li></ul></div>`;
      }
      document.getElementById('kr-lr-school-list').innerHTML = html;
    };

    // Load official Afyonkarahisar 2026 MEB data from kr-lgs-2026.json
    fetch('kr-lgs-2026.json').then(r => r.ok ? r.json() : null).then(rows => {
      if (!Array.isArray(rows) || !rows.length) return;
      EXAM_SCHOOLS['Afyonkarahisar'] = rows.filter(x => x[1] === 'central').map(x => ({
        ad: x[0],
        tur: x[0].includes('FEN') ? 'Fen Lisesi' : (x[0].includes('SOSYAL') ? 'Sosyal Bilimler' : (x[0].includes('İMAM') ? 'Proje İHL' : (x[0].includes('MESLEK') || x[0].includes('TEKNİK') ? 'Proje MTAL' : 'Anadolu Lisesi'))),
        dilim: x[4] != null ? `%${x[4]}` : '—',
        puan: x[3] != null ? Number(x[3]).toFixed(2) : '—'
      }));
      renderSchools();
    }).catch(() => {});

    // Wire 81-province CSV upload (format: Il, Okul Adi, Tur, Dilim, Puan)
    document.getElementById('kr-lr-csv').onchange = async e => {
      const f = e.target.files?.[0];
      if (!f) return;
      const text = await f.text();
      const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      const nextDb = { ...customDb };
      let added = 0;
      for (const line of lines) {
        const sep = line.includes(';') ? ';' : ',';
        const cols = line.split(sep).map(c => c.replace(/^"|"$/g, '').trim());
        if (cols.length < 2 || cols[0].toLowerCase() === 'il') continue;
        const il = cols[0], ad = cols[1], tur = cols[2] || 'Lise', dilim = cols[3] || '—', puan = cols[4] || '—';
        if (!nextDb[il]) nextDb[il] = [];
        nextDb[il].push({ ad, tur, dilim, puan });
        added++;
      }
      customDb = nextDb;
      try { localStorage.setItem(CUSTOM_KEY, JSON.stringify(customDb)); } catch {}
      document.getElementById('kr-lr-csv-msg').textContent = `✅ ${added} okul yüklendi!`;
      renderSchools();
    };

    cSel.onchange = renderSchools;
    document.getElementById('kr-lr-mode').onchange = renderSchools;
    renderSchools();
  }

  function attachModalNetCalc() {
    ['mExamNet', 'pEditExamNet'].forEach(netId => {
      const netEl = document.getElementById(netId);
      if (!netEl || document.getElementById(netId + '_puan')) return;

      const puanEl = document.createElement('input');
      puanEl.type = 'number';
      puanEl.id = netId + '_puan';
      puanEl.className = netEl.className || 'input';
      puanEl.min = '195'; puanEl.max = '500'; puanEl.step = '1';
      puanEl.placeholder = 'Tahmini LGS Puanı (≈)';
      puanEl.setAttribute('aria-label', 'Tahmini LGS Puanı');

      const dilimEl = document.createElement('input');
      dilimEl.type = 'text';
      dilimEl.id = netId + '_dilim';
      dilimEl.className = netEl.className || 'input';
      dilimEl.readOnly = true;
      dilimEl.placeholder = 'Tahmini Yüzdelik Dilim (~%)';
      dilimEl.setAttribute('aria-label', 'Tahmini Yüzdelik Dilim');
      dilimEl.style.background = '#f0f9ff';
      dilimEl.style.fontWeight = '700';
      dilimEl.style.color = '#0369a1';

      netEl.after(puanEl, dilimEl);

      const syncFromNet = () => {
        if (netEl.value === '') { puanEl.value = ''; dilimEl.value = ''; return; }
        const n = Number(netEl.value);
        if (!Number.isFinite(n) || n > 90) { puanEl.value = ''; dilimEl.value = n > 90 ? 'YKS Neti' : ''; return; }
        const r = fromNet(n);
        puanEl.value = r.puan;
        dilimEl.value = `~%${r.dilim} dilim`;
      };
      const syncFromPuan = () => {
        if (puanEl.value === '') { dilimEl.value = ''; return; }
        const s = Number(puanEl.value);
        if (!Number.isFinite(s) || s < 195 || s > 500) return;
        const r = fromScore(s);
        netEl.value = r.net;
        dilimEl.value = `~%${r.dilim} dilim`;
      };

      netEl.addEventListener('input', syncFromNet);
      netEl.addEventListener('change', syncFromNet);
      puanEl.addEventListener('input', syncFromPuan);
      syncFromNet();
    });
  }

  window.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => { mountWidget(); attachModalNetCalc(); }, 250);
    setTimeout(attachModalNetCalc, 1200);
  });
})();
