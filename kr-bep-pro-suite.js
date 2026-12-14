/* Öğretmen seçimine dayalı altı ek belge taslağı. */
(function (global) {
  'use strict';

  const GOAL_BANK = {
    'Okuma-Yazma & Türkçe': [
      { code: 'KR-TR-01', uda: 'Sesleri ve heceleri ayırt ederek düzeyine uygun metinleri akıcı okur.', kda: 'Verilen 10 temel hece/kelime kartından en az 8’ini doğru seslendirir.', olcut: '8/10 doğru tepki (2 ardışık gözlem)', yontem: 'Doğrudan öğretim, renkli hece kartları', materyal: 'Hece kartları, büyük puntolu metin' },
      { code: 'KR-TR-02', uda: 'Okuduğu/dinlediği kısa metinle ilgili 5N1K sorularını yanıtlar.', kda: '50–80 kelimelik metinde kim, ne, nerede sorularını sözel/yazılı yanıtlar.', olcut: '4/5 doğru yanıt', yontem: 'Görsel ipucu, model olma', materyal: 'Resimli öykü kartları, 5N1K şeması' },
      { code: 'KR-TR-03', uda: 'Yazım ve temel noktalama kurallarına uygun anlamlı cümleler yazar.', kda: 'Verilen görsel veya konuya ilişkin en az 3 kurallı cümle yazar.', olcut: '3/3 kurallı cümle (sözel ipucuyla)', yontem: 'Kademeli ipucu azaltma, kılavuz çizgi', materyal: 'Kılavuz çizgili defter, kontrol listesi' }
    ],
    'Matematik & Problem Çözme': [
      { code: 'KR-MAT-01', uda: 'Düzeyine uygun doğal sayıları okur, yazar ve basamak değerini belirler.', kda: 'Onluk taban bloklarıyla gösterilen 10 sayının en az 8’ini doğru yazar.', olcut: '8/10 doğru tepki', yontem: 'Somut-yarı somut-soyut (CRA) yaklaşımı', materyal: 'Onluk taban blokları, basamak tablosu' },
      { code: 'KR-MAT-02', uda: 'Günlük yaşamla ilişkili dört işlem problemlerini adım adım çözer.', kda: 'Verilen-istenen tablosu kullanarak tek/iki adımlı 5 problemden 4’ünü çözer.', olcut: '4/5 doğru çözüm', yontem: 'Şematik problem çözme, renkli vurgu', materyal: 'Problem çözüm şablonu, sayı doğrusu' },
      { code: 'KR-MAT-03', uda: 'Zaman, para ve temel ölçü birimlerini günlük yaşamda kullanır.', kda: 'Tam/yarım saatleri okur ve basit alışveriş tutarını hesaplar.', olcut: '4/5 doğru uygulama', yontem: 'Rol oynama, gerçekçi materyal', materyal: 'Eğitim saati, oyun paraları' }
    ],
    'Dikkat, Öz Düzenleme & DEHB': [
      { code: 'KR-DEHB-01', uda: 'Verilen sınıf içi göreve başlar ve belirli süre dikkatini sürdürür.', kda: 'Görsel zamanlayıcı ile 15–20 dakikalık etkinliği en fazla 1 sözel hatırlatmayla tamamlar.', olcut: '4/5 oturumda görev tamamlama', yontem: 'Pomodoro / görev parçalama, anlık pekiştirme', materyal: 'Görsel zamanlayıcı, adım kontrol listesi' },
      { code: 'KR-DEHB-02', uda: 'Sınıf kurallarına uyarak söz alma ve sıra bekleme becerisi sergiler.', kda: 'Ders içinde parmak kaldırarak söz alma davranışını %80 tutarlılıkla gösterir.', olcut: '4/5 ders saati', yontem: 'Olumlu davranış desteği, görsel hatırlatıcı kart', materyal: 'Masa üstü kural kartı, yıldız çizelgesi' }
    ],
    'Sosyal Beceri, İletişim & Öz Bakım (OSB/Zihinsel)': [
      { code: 'KR-SB-01', uda: 'Akranları ve yetişkinlerle işlevsel iletişim başlatır ve sürdürür.', kda: 'Selamlaşma, yardım isteme ve izin alma ifadelerini uygun bağlamda kullanır.', olcut: '4/5 doğal ortam fırsatı', yontem: 'Sosyal öykü, video model, rol oynama', materyal: 'Sosyal öykü kartları, iletişim panosu' },
      { code: 'KR-SB-02', uda: 'Günlük öz bakım ve bağımsız yaşam becerilerini yerine getirir.', kda: 'Ders araç-gereçlerini hazırlama ve kişisel eşyalarını düzenleme adımlarını uygular.', olcut: '4/5 gün bağımsız uygulama', yontem: 'Beceri analizi, ileri/geri zincirleme', materyal: 'Görsel rutin çizelgesi' }
    ],
    'ZEP / Özel Yetenekli (BİLSEM) Zenginleştirme': [
      { code: 'KR-ZEP-01', uda: 'Disiplinler arası bir araştırma problemi tanımlar ve özgün ürün geliştirir.', kda: 'Seçtiği alanda bilimsel basamaklara uygun proje raporu ve sunum hazırlar.', olcut: 'Proje rubriğinden en az 85/100', yontem: 'Proje tabanlı öğrenme, SCAMPER, mentorluk', materyal: 'Araştırma günlüğü, dijital sunum araçları' },
      { code: 'KR-ZEP-02', uda: 'Üst düzey analitik ve eleştirel düşünme gerektiren problemleri çözer.', kda: 'Açık uçlu/olimpiyat tipi problemlerde en az iki farklı çözüm yolu üretir.', olcut: '4/5 problemde çoklu çözüm', yontem: 'Sokratik sorgulama, derinleştirme', materyal: 'Zenginleştirilmiş problem setleri' }
    ]
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function injectStyles() {
    if (document.getElementById('kr-bep-pro-style')) return;
    const s = document.createElement('style');
    s.id = 'kr-bep-pro-style';
    s.textContent = [
      '.kbp-card,.kbp-card *{min-width:0;max-width:100%;box-sizing:border-box;overflow-wrap:anywhere}.kbp-card{background:#fffcfd;border:1.5px solid #e4c7d8;border-radius:16px;padding:16px 18px;margin:16px 0;box-shadow:0 4px 16px rgba(72,19,50,.05);}',
      '.kbp-title{margin:0 0 8px;font-size:16px;font-weight:800;color:#481332;display:flex;align-items:center;gap:8px;flex-wrap:wrap;}',
      '.kbp-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(175px,100%),1fr));gap:8px;margin-bottom:10px;}',
      '.kbp-inp{width:100%;padding:7px 9px;border:1px solid #d9c3d1;border-radius:8px;font-size:13px;background:#fff;color:#2b2030;box-sizing:border-box;}',
      '.kbp-btn{padding:8px 13px;border-radius:9px;border:1px solid #761c4c;background:#761c4c;color:#fff;font-size:12.5px;font-weight:700;cursor:pointer;}',
      '.kbp-btn.sec{background:#fff;color:#761c4c;}',
      '.kbp-goal-item{background:#fff;border:1px solid #e8dce4;border-radius:10px;padding:9px 11px;margin-bottom:7px;font-size:12.5px;}',
      '.kbp-badge{font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;background:#faeef4;color:#761c4c;border:1px solid #e4c7d8;}'
    ].join('');
    document.head.appendChild(s);
  }

  function buildPacketHtml(docType, selectedGoals) {
    const field = id => document.getElementById(id);
    const read = id => field(id).value.trim();
    const code = read('bepCode');
    const grade = field('bepGrade').selectedOptions[0]?.text || '—';
    const diag = field('bepDiag').selectedOptions[0]?.text || '—';
    const env = read('bepEnv') || '—';
    const supType = read('kbpSupType');
    const room = supType === 'Destek Eğitim Odası';
    const weekly = Number(read('kbpWeeklyHours'));
    const ceiling = Number.isInteger(weekly) && weekly >= 10 && weekly <= 45 ? Math.floor(weekly * 0.4) : 0;
    const supHours = read('kbpActualHours');
    const supPerson = read('kbpSupPerson') || '—';
    const supMethod = read('kbpSupMethod') || '—';
    const stuView = read('kbpStuView') || '—';
    const startD = read('kbpStartDate');
    const endD = read('kbpEndDate');
    const error = (id, msg) => {
      field('kbpMessage').textContent = msg;
      field(id).focus();
      return null;
    };
    field('kbpMessage').textContent = '';
    if (!window.KRStudentCode.valid(code)) return error('bepCode', 'Gerçek ad yerine yalnızca öğrenci kodu girin.');
    if (startD && endD && endD < startD) return error('kbpEndDate', 'Bitiş tarihi başlangıçtan önce olamaz.');
    if (docType === 'destek' && !room) return error('kbpSupType', 'Oda planı için destek hizmeti türünü açıkça seçin.');
    if (room && !ceiling) return error('kbpWeeklyHours', 'Haftalık toplam ders saatini kontrol edin.');
    if (room && !field('kbpConfirmed').checked) return error('kbpConfirmed', 'Destek odası uygunluğunu ve saati doğrulayın.');
    if (supHours && !supType) return error('kbpSupType', 'Süreyi kullanmak için destek türünü seçin.');
    if ((room || supHours) && (!Number.isInteger(+supHours) || +supHours < 1 || +supHours > (room ? ceiling : 45))) return error('kbpActualHours', 'Planlanan tam saati girin. Üst sınır ' + (room ? ceiling : 45) + ' saattir.');
    const support = supType ? supType + (supHours ? ' · Planlanan ' + supHours + ' saat/hafta' : '') + (room ? ' · Üst sınır ' + ceiling + ' saat (' + weekly + ' ders üzerinden)' : '') : 'Belirtilmedi';
    const today = new Date().toLocaleDateString('tr-TR');

    const corr = (document.getElementById('bepCorrectCount') && document.getElementById('bepCorrectCount').value) || '—';
    const tri = (document.getElementById('bepTrialCount') && document.getElementById('bepTrialCount').value) || '—';
    const indep = (document.getElementById('bepIndepLevel') && document.getElementById('bepIndepLevel').value) || '—';
    const promptNeed = (document.getElementById('bepPromptNeed') && document.getElementById('bepPromptNeed').value) || '—';
    const gen = (document.getElementById('bepGeneralization') && document.getElementById('bepGeneralization').value) || '—';
    const ret = (document.getElementById('bepRetention') && document.getElementById('bepRetention').value) || '—';

    if ((corr !== '—' || tri !== '—') && (!Number.isInteger(+corr) || !Number.isInteger(+tri) || +tri < 1 || +corr < 0 || +corr > +tri)) return error('bepCorrectCount', 'Doğru tepki ve toplam deneme sayılarını birlikte kontrol edin.');
    const goalsRows = selectedGoals.map(function (g, i) {
      return '<tr><td>' + (i + 1) + '</td><td>' + esc(g.code) + '</td><td><strong>' + esc(g.uda) + '</strong><br><em>KDA:</em> ' + esc(g.kda) + '</td><td>' + esc(g.olcut) + '</td><td>' + esc(g.yontem) + ' / ' + esc(g.materyal) + '</td><td>' + esc(startD || '—') + ' / ' + esc(endD || '—') + '</td></tr>';
    }).join('') || '<tr><td colspan="6">Bu taslak için amaç seçilmedi.</td></tr>';

    const titles = {
      'bep': 'BİREYSELLEŞTİRİLMİŞ EĞİTİM PROGRAMI (BEP)',
      'bop': 'BİREYSELLEŞTİRİLMİŞ ÖĞRETİM PLANI (BÖP) — ADIM ADIM DERS PLANI',
      'kdf': 'KABA DEĞERLENDİRME FORMU (KDF) — GÖZLEM KAYDI',
      'sinav': 'BEP SINAV VE ÖLÇME-DEĞERLENDİRME UYARLAMA TUTANAĞI',
      'birim': 'BEP GELİŞTİRME BİRİMİ TOPLANTI TUTANAĞI & KARAR FORMU',
      'destek': 'DESTEK EĞİTİM ODASI PLANI (ÖEHY MD. 25/1-a · %40 ÜST SINIR)'
    };

    let extraBody = '';
    if (docType === 'bop') {
      extraBody = '<h3>Örnek BÖP öğretim basamakları</h3><ol><li><strong>Ön Koşul &amp; Dikkat Çekme:</strong> Materyaller hazırlanır, öğrenciye hedef davranış görsel kartla sunulur.</li><li><strong>Model Olma:</strong> Öğretmen hedef beceriyi sesli düşünerek 2 kez uygular.</li><li><strong>Rehberli Uygulama:</strong> Sözel/görsel ipucuyla öğrenciyle birlikte 3 deneme yapılır.</li><li><strong>Bağımsız Uygulama &amp; Ölçüm:</strong> Öğrencinin doğru tepki / toplam deneme oranı kaydedilir.</li><li><strong>Genelleme &amp; Kalıcılık:</strong> Farklı materyal ve ortamda pekiştirme ödevi verilir.</li></ol>';
    } else if (docType === 'sinav') {
      extraBody = '<h3>Ölçme ve Değerlendirme Uyarlamaları (ÖEHY Md. 24)</h3><ul><li>[ ] Ek sınav süresi verilmesi (süre ve dayanak ………………)</li><li>[ ] Tek kişilik veya az mevcutlu sessiz sınav ortamı</li><li>[ ] Büyük puntolu, sadeleştirilmiş ve görsel destekli soru kâğıdı</li><li>[ ] Okuyucu / kodlayıcı veya sözlü sınav desteği</li><li>[ ] BEP amaçlarına uygun uyarlanmış yazılı sınav soruları</li></ul>';
    } else if (docType === 'birim') {
      extraBody = '<h3>BEP Geliştirme Birimi Kararları (ÖEHY Md. 47)</h3><ul><li>İncelenen veriler ……………… · Karar ve gerekçesi ……………… · Yeniden değerlendirme tarihi ………………</li><li>Destek Hizmeti (ÖEHY Md. 20): <strong>' + esc(support) + '</strong> · Uygulayıcı: <strong>' + esc(supPerson) + '</strong> · Yöntem: <strong>' + esc(supMethod) + '</strong>.</li><li>Öğrenci Görüşü ve Katılımı (ÖEHY Md. 47): <em>' + esc(stuView) + '</em></li></ul>';
    }

    return '<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>' + esc(titles[docType] || titles.bep) + '</title>' +
      '<style>@page{size:A4;margin:14mm;}body{font:12px/1.5 "Segoe UI",system-ui,sans-serif;color:#1e293b;margin:0;}h1{font-size:15px;color:#481332;border-bottom:2px solid #761c4c;padding-bottom:6px;margin:0 0 10px;}h3{font-size:13px;color:#481332;margin:12px 0 6px;}table{width:100%;border-collapse:collapse;margin:8px 0;font-size:11.5px;}th,td{border:1px solid #cbd5e1;padding:6px 7px;text-align:left;vertical-align:top;}th{background:#faeef4;color:#481332;}.meta{display:grid;grid-template-columns:1fr 1fr;gap:5px 12px;background:#f8fafc;border:1px solid #e2e8f0;padding:8px 10px;border-radius:6px;margin-bottom:10px;font-size:11.5px;}.signs{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:22px;text-align:center;font-size:11px;}.signs div{border-top:1px solid #475569;padding-top:4px;}</style></head><body>' +
      '<h1>' + esc(titles[docType] || titles.bep) + '</h1>' +
      '<p><strong>TASLAK</strong> · Birim kararı yerine geçmez. KR kodları yerel amaç örnekleridir.</p>' +
      '<p>Uygulama dönemi ' + esc(startD || '—') + ' / ' + esc(endD || '—') + '</p>' +
      '<div class="meta">' +
        '<div><strong>Öğrenci Kodu:</strong> ' + esc(code) + '</div>' +
        '<div><strong>Taslak oluşturma tarihi</strong> ' + esc(today) + '</div>' +
        '<div><strong>Sınıf / Kademe:</strong> ' + esc(grade) + '</div>' +
        '<div><strong>Eğitsel Gereksinim:</strong> ' + esc(diag) + '</div>' +
        '<div><strong>Eğitim Ortamı:</strong> ' + esc(env) + '</div>' +
        '<div><strong>Destek Hizmeti (Md. 20):</strong> ' + esc(support) + '</div>' +
        '<div><strong>Sorumlu ve yöntem</strong> ' + esc(supPerson) + ' · ' + esc(supMethod) + '</div>' +
      '</div>' +
      '<h3>Öğretmenin girdiği performans ve gözlem verileri</h3>' +
      '<table><thead><tr><th>Doğru Tepki / Deneme</th><th>Bağımsızlık Düzeyi</th><th>İpucu İhtiyacı</th><th>Genelleme</th><th>Kalıcılık</th></tr></thead>' +
      '<tbody><tr><td>' + esc(corr) + ' / ' + esc(tri) + '</td><td>' + esc(indep) + '</td><td>' + esc(promptNeed) + '</td><td>' + esc(gen) + '</td><td>' + esc(ret) + '</td></tr></tbody></table>' +
      '<h3>Seçili UDA / KDA, Ölçüt, Yöntem ve Materyal Tablosu</h3>' +
      '<table><thead><tr><th>#</th><th>Kod</th><th>UDA &amp; KDA</th><th>Başarı Ölçütü</th><th>Yöntem / Materyal</th><th>Tarih Aralığı</th></tr></thead><tbody>' + goalsRows + '</tbody></table>' +
      extraBody +
      '<div style="margin-top:10px;font-size:11px;color:#475569;"><strong>Öğrenci Katılımı (ÖEHY Md. 47):</strong> ' + esc(stuView) + '</div>' +
      '<div class="signs"><div><strong>Okul Müdürü<br>(Birim Başkanı)</strong></div><div><strong>Rehber Öğretmen /<br>PDR</strong></div><div><strong>Sınıf / Branş<br>Öğretmeni</strong></div><div><strong>Öğrenci Velisi</strong></div></div>' +
      '</body></html>';
  }

  function mount() {
    const target = document.getElementById('krBepSchoolHub') || document.querySelector('main');
    if (!target || document.getElementById('krBepProSuite')) return;
    injectStyles();

    const sec = document.createElement('section');
    sec.id = 'krBepProSuite';
    sec.className = 'kbp-card';
    sec.innerHTML =
      '<div class="kbp-title">Ek belge taslakları · Altı form ve örnek amaçlar</div>' +
      '<p>Bu bölüm ana BEP formundaki öğrenci kodunu, sınıfı, gereksinimi, ortamı ve gözlemi kullanır. Ek amaçlar ile destek kararını ayrıca seçin. KR kodları yerel örnektir.</p>' +
      '<div class="kbp-grid">' +
        '<div><label style="font-size:11.5px;font-weight:700;color:#5c5161;">Haftalık Toplam Ders Saati (%40 Hesabı)</label><input id="kbpWeeklyHours" type="number" min="10" max="45" class="kbp-inp" placeholder="Örn: 30, 32, 35, 40" /></div>' +
        '<div><label style="font-size:11.5px;font-weight:700;color:#5c5161;">Destek Odası Üst Sınırı (ÖEHY Md. 25/1-a)</label><input id="kbpSupHours" type="text" class="kbp-inp" readonly placeholder="Geçerli saat girin..." style="background:#faeef4;font-weight:800;color:#481332;" /></div>' +
        '<div><label style="font-size:11.5px;font-weight:700;color:#5c5161;">Destek Hizmeti Türü (ÖEHY Md. 20)</label><select id="kbpSupType" class="kbp-inp"><option value="">Belirtilmedi</option><option value="Destek Eğitim Odası">Destek Eğitim Odası</option><option value="Sınıf İçi Uyarlama">Sınıf İçi Uyarlama</option><option value="Özel Eğitim Danışmanlığı">Özel Eğitim Danışmanlığı</option><option value="ZEP Zenginleştirme">ZEP Zenginleştirme</option></select></div>' +
        '<div><label style="font-size:11.5px;font-weight:700;color:#5c5161;">Planlanan saat / hafta</label><input id="kbpActualHours" class="kbp-inp" type="number" min="1" max="45" /></div>' +
        '<label><input type="checkbox" id="kbpConfirmed"> Oda uygunluğunu ve planlanan süreyi doğruladım.</label>' +
        '<div><label style="font-size:11.5px;font-weight:700;color:#5c5161;">Uygulayıcı &amp; Sorumlu Kişi</label><input id="kbpSupPerson" class="kbp-inp" placeholder="Örn: Sınıf / Matematik Öğretmeni" /></div>' +
        '<div><label style="font-size:11.5px;font-weight:700;color:#5c5161;">Başlangıç Tarihi</label><input id="kbpStartDate" type="date" class="kbp-inp" /></div>' +
        '<div><label style="font-size:11.5px;font-weight:700;color:#5c5161;">Bitiş Tarihi</label><input id="kbpEndDate" type="date" class="kbp-inp" /></div>' +
      '</div>' +
      '<div class="kbp-grid">' +
        '<div><label style="font-size:11.5px;font-weight:700;color:#5c5161;">Uygulama Yöntemi (ÖEHY Md. 20)</label><input id="kbpSupMethod" class="kbp-inp" placeholder="Örn. doğrudan öğretim" /></div>' +
        '<div style="grid-column:1/-1;"><label style="font-size:11.5px;font-weight:700;color:#5c5161;">Öğrenci Görüşü ve Katılımı (ÖEHY Md. 47)</label><input id="kbpStuView" class="kbp-inp" placeholder="Öğrencinin ilgi alanları, tercihleri ve süreç hakkındaki görüşü..." /></div>' +
      '</div>' +
      '<div style="margin:10px 0;padding-top:10px;border-top:1px solid #f1e6ed;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">' +
          '<strong style="font-size:13.5px;color:#481332;">📚 Ölçülebilir UDA / KDA / Ölçüt Hedef Bankası (Seçip Çıktıya Ekle)</strong>' +
          '<select id="kbpAreaSel" class="kbp-inp" style="width:auto;">' + Object.keys(GOAL_BANK).map(function (k) { return '<option value="' + esc(k) + '">' + esc(k) + '</option>'; }).join('') + '</select>' +
        '</div>' +
        '<div id="kbpGoalList"></div>' +
      '</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding-top:10px;border-top:1px solid #f1e6ed;">' +
        '<select id="kbpDocType" class="kbp-inp" style="width:auto;font-weight:700;">' +
          '<option value="bep">1. BEP taslağı (UDA/KDA)</option>' +
          '<option value="bop">2. BÖP (Bireyselleştirilmiş Öğretim Planı)</option>' +
          '<option value="kdf">3. Kaba Değerlendirme Formu (KDF)</option>' +
          '<option value="birim">4. BEP Geliştirme Birimi Tutanağı (Md. 47)</option>' +
          '<option value="sinav">5. Sınav &amp; Ölçme Uyarlama Tutanağı (Md. 24)</option>' +
          '<option value="destek">6. Destek Eğitim Odası Planı (%40)</option>' +
        '</select>' +
        '<button type="button" id="kbpExportDocx" class="kbp-btn">📄 Seçili Evrakı Word (.docx) İndir</button>' +
        '<button type="button" id="kbpPrintBtn" class="kbp-btn sec">🖨️ A4 Yazdır / PDF</button>' +
      '</div><p role="alert" id="kbpMessage" style="color:#9a183f"></p>';
    sec.querySelectorAll('label + input, label + select').forEach(el => el.previousElementSibling.htmlFor = el.id);
    const details = document.createElement('details');
    details.innerHTML = '<summary style="cursor:pointer;font-weight:700;padding:.9rem;color:#61153f">Ek belge hazırlayın · KDF, BÖP, BEP, tutanak, sınav ve destek odası</summary>';
    details.appendChild(sec);
    target.parentNode.insertBefore(details, target.nextSibling);

    // %40 Destek Eğitim Odası Hesabı (geçersiz/0/boş girişte hesap üretmez; tam saat aşağı yuvarlar)
    const wkInp = document.getElementById('kbpWeeklyHours');
    const supOut = document.getElementById('kbpSupHours');
    wkInp.addEventListener('input', function () {
      const v = Number(wkInp.value);
      document.getElementById('kbpConfirmed').checked = false;
      if (!Number.isInteger(v) || v < 10 || v > 45) {
        supOut.value = '';
        return;
      }
      supOut.value = Math.floor(v * 0.4) + ' saat (en fazla %40)';
    });

    const selected = [];
    const areaSel = document.getElementById('kbpAreaSel');
    const listEl = document.getElementById('kbpGoalList');

    ['kbpSupType','kbpActualHours'].forEach(id => document.getElementById(id).addEventListener('input', () => document.getElementById('kbpConfirmed').checked = false));
    const resetExtras = () => {
      selected.length = 0;
      sec.querySelectorAll('input:not([type=checkbox])').forEach(el => el.value = '');
      document.getElementById('kbpSupType').value = '';
      document.getElementById('kbpConfirmed').checked = false;
      document.getElementById('kbpMessage').textContent = '';
      renderGoals();
    };
    document.getElementById('bepCode').addEventListener('input', resetExtras);
    global.addEventListener('kr:bepRecordChanged', resetExtras);
    function renderGoals() {
      const arr = GOAL_BANK[areaSel.value] || [];
      listEl.innerHTML = arr.map(function (g) {
        const isSel = selected.some(function (x) { return x.code === g.code; });
        return '<div class="kbp-goal-item">' +
          '<label style="display:flex;gap:8px;align-items:flex-start;cursor:pointer;">' +
            '<input type="checkbox" class="kbp-gcb" data-code="' + esc(g.code) + '"' + (isSel ? ' checked' : '') + ' style="margin-top:3px;" />' +
            '<div><span class="kbp-badge">' + esc(g.code) + '</span> <strong>' + esc(g.uda) + '</strong><br>' +
              '<span style="color:#5c5161;"><em>KDA:</em> ' + esc(g.kda) + ' · <em>Ölçüt:</em> ' + esc(g.olcut) + '</span></div>' +
          '</label></div>';
      }).join('');

      listEl.querySelectorAll('.kbp-gcb').forEach(function (cb) {
        cb.addEventListener('change', function () {
          const code = cb.getAttribute('data-code');
          const obj = arr.find(function (x) { return x.code === code; });
          const idx = selected.findIndex(function (x) { return x.code === code; });
          if (cb.checked && obj && idx === -1) selected.push(obj);
          if (!cb.checked && idx !== -1) selected.splice(idx, 1);
        });
      });
    }
    areaSel.addEventListener('change', renderGoals);
    renderGoals();

    document.getElementById('kbpExportDocx').addEventListener('click', function () {
      const dt = document.getElementById('kbpDocType').value;
      const html = buildPacketHtml(dt, selected);
      if (!html) return;
      if (!global.KR_DOCX) { document.getElementById('kbpMessage').textContent = 'Word bileşeni yüklenemedi. A4 yazdır seçeneğini kullanabilirsiniz.'; return; }
      global.KR_DOCX.downloadHtmlAsDocx('kapsarota-' + dt + '-taslak.docx', 'KapsaRota · Belge taslağı', html);
    });

    document.getElementById('kbpPrintBtn').addEventListener('click', function () {
      const dt = document.getElementById('kbpDocType').value;
      const html = buildPacketHtml(dt, selected);
      if (!html) return;
      const w = window.open('', '_blank', 'width=900,height=780');
      if (!w) { alert('Lütfen açılır pencere izni verin.'); return; }
      w.document.open();
      w.document.write(html);
      w.document.close();
      setTimeout(function () { w.focus(); w.print(); }, 250);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})(window);
