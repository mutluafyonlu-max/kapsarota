/* KapsaRota — 5395 Danışmanlık & Eğitim Tedbiri MEB Kılavuzuna Göre Adım Adım Saha Rehberi */
(function () {
  if (window.__krTedbirSahaLoaded) return;
  window.__krTedbirSahaLoaded = true;

  function init() {
    var main = document.querySelector('main');
    if (!main || document.getElementById('krTedbirSahaHub')) return;

    var isEgitimPage = /egitim-tedbiri/i.test(window.location.pathname);
    var defaultTab = isEgitimPage ? 'egitim' : 'danismanlik';

    var style = document.createElement('style');
    style.textContent = [
      '#krTedbirSahaHub{margin:28px 0;background:#fff;border:1.5px solid #e2d5e0;border-radius:16px;box-shadow:0 8px 28px rgba(72,19,50,.06);overflow:hidden;font-family:inherit;}',
      '#krTedbirSahaHub .kts-head{background:linear-gradient(135deg,#481332,#761c4c);color:#fff;padding:20px 22px;}',
      '#krTedbirSahaHub .kts-head h2{margin:0 0 6px;font-size:20px;color:#fff;line-height:1.3;}',
      '#krTedbirSahaHub .kts-head p{margin:0;font-size:13.5px;opacity:.92;line-height:1.5;}',
      '#krTedbirSahaHub .kts-tabs{display:flex;flex-wrap:wrap;gap:6px;padding:12px 16px;background:#faf5f8;border-bottom:1px solid #e8dce5;}',
      '#krTedbirSahaHub .kts-tab{padding:9px 14px;border-radius:10px;border:1px solid #d9c3d1;background:#fff;color:#481332;font-size:13px;font-weight:700;cursor:pointer;transition:all .15s;}',
      '#krTedbirSahaHub .kts-tab.active{background:#761c4c;color:#fff;border-color:#761c4c;box-shadow:0 2px 8px rgba(118,28,76,.22);}',
      '#krTedbirSahaHub .kts-body{padding:20px 22px;}',
      '#krTedbirSahaHub .kts-pane{display:none;}',
      '#krTedbirSahaHub .kts-pane.active{display:block;}',
      '#krTedbirSahaHub .kts-alert{background:#fff8e6;border:1.5px solid #f0c36d;border-left:5px solid #d97706;border-radius:12px;padding:14px 16px;margin:0 0 18px;color:#3d2b07;font-size:13.5px;line-height:1.6;}',
      '#krTedbirSahaHub .kts-alert strong{color:#7c2d12;}',
      '#krTedbirSahaHub .kts-steps{display:grid;gap:12px;margin:0 0 16px;}',
      '#krTedbirSahaHub .kts-step{display:grid;grid-template-columns:36px 1fr;gap:12px;padding:14px 16px;border:1px solid #ece3ea;border-radius:12px;background:#fcfafc;}',
      '#krTedbirSahaHub .kts-num{width:36px;height:36px;border-radius:10px;background:#761c4c;color:#fff;font-weight:800;font-size:15px;display:flex;align-items:center;justify-content:center;flex-shrink:0;}',
      '#krTedbirSahaHub .kts-step h3{margin:0 0 4px;font-size:15px;color:#361327;}',
      '#krTedbirSahaHub .kts-step p{margin:0;font-size:13.5px;color:#3d3340;line-height:1.55;}',
      '#krTedbirSahaHub .kts-step ul{margin:6px 0 0;padding-left:18px;font-size:13px;color:#3d3340;line-height:1.55;}',
      '#krTedbirSahaHub .kts-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px;margin-top:10px;}',
      '#krTedbirSahaHub .kts-card{border:1px solid #e6dbe3;border-radius:12px;padding:14px 16px;background:#fff;}',
      '#krTedbirSahaHub .kts-card h4{margin:0 0 6px;font-size:14.5px;color:#481332;}',
      '#krTedbirSahaHub .kts-card p{margin:0;font-size:13px;color:#473d4a;line-height:1.55;}',
      '#krTedbirSahaHub .kts-badge{display:inline-block;padding:2px 8px;border-radius:999px;font-size:11.5px;font-weight:700;background:#f3e5ee;color:#761c4c;margin-bottom:6px;}',
      '#krTedbirSahaHub .kts-links{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;padding-top:14px;border-top:1px dashed #dfcfd9;}',
      '#krTedbirSahaHub .kts-links a{display:inline-block;padding:8px 13px;border-radius:9px;background:#f7eef3;color:#481332;font-size:12.5px;font-weight:700;text-decoration:none;border:1px solid #e0c8d7;}',
      '#krTedbirSahaHub .kts-links a:hover{background:#761c4c;color:#fff;}'
    ].join('');
    document.head.appendChild(style);

    var wrap = document.createElement('section');
    wrap.id = 'krTedbirSahaHub';
    wrap.setAttribute('aria-label', '5395 Danışmanlık ve Eğitim Tedbiri MEB Adım Adım Saha Rehberi');

    wrap.innerHTML =
      '<div class="kts-head">' +
        '<h2>📘 MEB Güncel Kılavuzlarına Göre 5395 Danışmanlık &amp; Eğitim Tedbiri Saha Rehberi</h2>' +
        '<p>Sahadaki rehber öğretmen / psikolojik danışman ve okul yöneticileri için adım adım uygulama takvimi, hâkim onayı sonrası maaş değişikliği (ek ödeme) süreci, aile çalışmaları, yardımcı kuruluşlar ve hazır araçlar.</p>' +
      '</div>' +
      '<div class="kts-tabs" role="tablist">' +
        '<button type="button" class="kts-tab" data-kts-tab="danismanlik">📋 Danışmanlık Tedbiri (Adım Adım + Ek Ödeme)</button>' +
        '<button type="button" class="kts-tab" data-kts-tab="egitim">🎓 Eğitim Tedbiri (Adım Adım)</button>' +
        '<button type="button" class="kts-tab" data-kts-tab="aile">👨‍👩‍👧 Aile İçin Neler Yapılabilir?</button>' +
        '<button type="button" class="kts-tab" data-kts-tab="kurumlar">🏛️ Yardımcı Kuruluşlar &amp; Saha Araçları</button>' +
      '</div>' +
      '<div class="kts-body">' +

        /* SEKME 1: DANIŞMANLIK TEDBİRİ */
        '<div class="kts-pane" data-kts-pane="danismanlik">' +
          '<div class="kts-alert">' +
            '<strong>💰 Rehber Öğretmen / Psikolojik Danışman İçin Önemli Ek Ödeme (Maaş Değişikliği) Bilgisi:</strong><br>' +
            'Danışmanlık tedbiri görevini yürüten rehber öğretmen / psikolojik danışman, hazırladığı <strong>Uygulama Planı</strong>nı mahkemeye gönderip <strong>Hâkim Onayı</strong> geldikten sonra, bu onay yazısını <strong>maaş değişikliği / ek ödeme</strong> evrakına ek yaparak okul müdürlüğü aracılığıyla İlçe/İl Millî Eğitim Müdürlüğüne (Maaş/Tahakkuk birimine) ilettiğinde, 5395 sayılı Kanun kapsamındaki danışmanlık tedbiri görev ücreti doğrultusunda <strong>maaşında aylık yaklaşık 3.000 TL\'ye kadar artış / ek ödeme</strong> alabilir.' +
            '<br><small style="color:#6b4c17;">Not: Ödeme tutarı güncel memur maaş katsayısına ve yürütülen tedbir dosyası/mevzuat düzenlemelerine göre dönemsel olarak değişebilir. Onay yazısı + görevlendirme + üst yazının eksiksiz gönderilmesi gerekir.</small>' +
          '</div>' +
          '<div class="kts-steps">' +
            '<div class="kts-step"><div class="kts-num">1</div><div>' +
              '<h3>Kararın Tebliği, Gizli Dosya Açılışı ve Görevlendirme</h3>' +
              '<p>Mahkeme kararı DYS/resmî yazı ile okula ulaştığında <strong>gizlilik ilkesi</strong> gereği evrak genel panoya veya öğretmenler odasına açılmaz. Okul müdürü, okulda görevli rehber öğretmen/psikolojik danışmanı yazılı olarak görevlendirir; yoksa RAM üzerinden danışman atanır. Evraklar kilitli dolapta, MEB Standart Dosya Planı koduna uygun gizli dosyada saklanır.</p>' +
            '</div></div>' +
            '<div class="kts-step"><div class="kts-num">2</div><div>' +
              '<h3>Görevlendirme, ilk görüşme ve uygulama planı</h3>' +
              '<p><a href="https://www.resmigazete.gov.tr/eskiler/2026/04/20260424-5.htm">24.04.2026 tarihli Tebliğ, md. 9/1</a> uyarınca görevli kurum en geç 5 iş günü içinde personel görevlendirir. Personel görevin kendisine tebliğinden itibaren en geç 3 iş günü içinde süreci başlatır. Aile, kararın kendisine bildirilmesinden itibaren en geç 10 gün içinde kuruma başvurur. Bu sürede görüşmeye gelmezse mahkemeye bildirilir.</p><p>Görevli personel <strong>çocuk ve aile ile ilk görüşmeden sonra en geç 5 iş günü içinde</strong> uygulama planını mahkemeye sunar.</p>' +
              '<ul><li>Planda soyut ifadeler yerine <strong>ölçülebilir amaçlar</strong>, oturum sayısı (çocuk/aile ile en az 8 oturum, 15 günde bir veya ihtiyaç hâlinde daha sık), sıklık ve kullanılacak psiko-eğitim modülleri belirtilir.</li><li>Çocuğun mahremiyetini zedeleyecek ham travma ayrıntıları değil, işlevsel koruyucu hedefler yazılır.</li></ul>' +
            '</div></div>' +
            '<div class="kts-step"><div class="kts-num">3</div><div>' +
              '<h3>Hâkim Onayının Gelmesi ve Millî Eğitime Maaş Değişikliği Bildirimi</h3>' +
              '<p>Gönderilen Uygulama Planı mahkemece onaylanıp <strong>Hâkim Onay Yazısı</strong> okula ulaştığında iki işlem eş zamanlı yapılır:</p>' +
              '<ul><li><strong>Uygulama Başlangıcı:</strong> Planlanan oturum takvimi resmen yürütülür.</li><li><strong>Ek Ödeme / Maaş Değişikliği Başvurusu:</strong> (1) Mahkeme Tedbir Kararı, (2) Uygulama Planı Hâkim Onay Yazısı, (3) Görevlendirme Onayı ve (4) Okul Müdürlüğü Üst Yazısı eklenerek İlçe/İl MEM Maaş/Tahakkuk birimine gönderilir.</li></ul>' +
            '</div></div>' +
            '<div class="kts-step"><div class="kts-num">4</div><div>' +
              '<h3>Oturumların Yürütülmesi (Çocuk + Aile) ve Kayıt Tutma</h3>' +
              '<p>Her oturum yaklaşık 40 dakika yapılandırılır; güven oluşturma, duygu düzenleme, öfke/dürtü kontrolü, güvenli sınırlar, problem çözme ve aile içi iletişim becerileri çalışılır. Katılım sağlanamayan oturumlar gerekçesiyle tutanak altına alınır; yeni istismar/ihmal veya acil tehlike fark edilirse <strong>TCK 279</strong> gereği gecikmeksizin adli makamlara ve okul idaresine bildirim yapılır.</p>' +
            '</div></div>' +
            '<div class="kts-step"><div class="kts-num">5</div><div>' +
              '<h3>3\'er Aylık İzleme / Değerlendirme Raporları ve Sonlandırma</h3>' +
              '<p>Uygulama süresince <strong>her 3 ayda bir</strong> (mahkeme farklı süre belirlemediyse) gelişim ve katılım durumunu gösteren <strong>Danışmanlık Tedbiri Değerlendirme Raporu</strong> mahkemeye gönderilir. Hedeflere ulaşıldığında tedbirin <strong>kaldırılması</strong>, ek ihtiyaç doğarsa tedbirin <strong>sürdürülmesi veya başka bir tedbire (eğitim/sağlık/bakım) dönüştürülmesi</strong> gerekçeli olarak önerilir.</p>' +
            '</div></div>' +
          '</div>' +
        '</div>' +

        /* SEKME 2: EĞİTİM TEDBİRİ */
        '<div class="kts-pane" data-kts-pane="egitim">' +
          '<div class="kts-steps">' +
            '<div class="kts-step"><div class="kts-num">1</div><div>' +
              '<h3>Kararın Tebliği ve 48 Saat İçinde Eğitsel Durum Taraması</h3>' +
              '<p>Eğitim tedbiri kararı okula ulaştığında öğrencinin <strong>e-Okul kayıt durumu, devamsızlık günleri, yazılı/ders başarısı, sınıf içi uyumu ve varsa RAM/BEP geçmişi</strong> hızla incelenir. Çocuğun okula erişimini engelleyen temel nedenler (ekonomik yoksunluk, ulaşım, aile içi çatışma, akademik kopuş, akran zorbalığı, çalışma zorunluluğu) tespit edilir.</p>' +
            '</div></div>' +
            '<div class="kts-step"><div class="kts-num">2</div><div>' +
              '<h3>5 İş Günü İçinde Eğitim Tedbiri Uygulama Planı</h3>' +
              '<p>Okul müdürü başkanlığında rehber öğretmen ve sınıf rehber öğretmeni iş birliğiyle <strong>Eğitim Tedbiri Uygulama Planı</strong> hazırlanarak mahkemeye / İlçe MEM koordinasyon birimine iletilir. Planda somut devam hedefleri, akademik destek adımları ve sorumlu kişiler net olarak yazılır.</p>' +
            '</div></div>' +
            '<div class="kts-step"><div class="kts-num">3</div><div>' +
              '<h3>Akademik, Mesleki ve Sosyal Desteklerin Devreye Alınması</h3>' +
              '<ul><li><strong>Okul İçi Destek:</strong> DYK, İYEP, bireysel çalışma programı, akran desteği ve öğretmen bilgilendirmesi.</li><li><strong>Özel Eğitim İhtiyacı Varsa:</strong> RAM eğitsel değerlendirme yönlendirmesi ve BEP/Destek Eğitim Odası planlaması.</li><li><strong>Alternatif Eğitim Yolları:</strong> Yaş/koşullara göre MESEM (Mesleki Eğitim Merkezi), Açık Öğretim veya Halk Eğitimi beceri kurslarına yönlendirme.</li><li><strong>Sosyal/Ekonomik Engel Varsa:</strong> SYDV, taşımalı eğitim, burs, yemek ve kırtasiye desteği için resmî yönlendirme.</li></ul>' +
            '</div></div>' +
            '<div class="kts-step"><div class="kts-num">4</div><div>' +
              '<h3>Haftalık Devam Takibi ve Erken Müdahale</h3>' +
              '<p>Öğrencinin okula gelmediği ilk günde sınıf rehber öğretmeni ve rehberlik servisi aileyle yapıcı iletişim kurar. Gerekli hâllerde okul idaresi eşliğinde ev ziyareti planlanır; devamsızlık kronikleşirse İlçe MEM ve ilgili sosyal hizmet birimine gecikmeden bilgi verilir.</p>' +
            '</div></div>' +
            '<div class="kts-step"><div class="kts-num">5</div><div>' +
              '<h3>3\'er Aylık İzleme Raporları ve Tedbirin Kaldırılması Önerisi</h3>' +
              '<p>Her 3 ayda bir devam oranları, akademik gelişim, aile iş birliği ve risk durumunu özetleyen <strong>Eğitim Tedbiri İzleme Raporu</strong> mahkemeye sunulur. Öğrenci düzenli devam ve okul uyumu kazandığında tedbirin kaldırılması önerilir.</p>' +
            '</div></div>' +
          '</div>' +
        '</div>' +

        /* SEKME 3: AİLE İÇİN NELER YAPILABİLİR */
        '<div class="kts-pane" data-kts-pane="aile">' +
          '<div class="kts-grid">' +
            '<div class="kts-card"><span class="kts-badge">1. İletişim</span><h4>Yargısız İlk Görüşme ve Güven Kurma</h4><p>Aileler mahkeme kararından dolayı savunmaya geçebilir. "Bu süreç sizi suçlamak için değil, çocuğunuzun okulda ve hayatta güçlenmesi için size destek olmak amacıyla yürütülüyor" çerçevesiyle başlamak direnci kırar.</p></div>' +
            '<div class="kts-card"><span class="kts-badge">2. Günlük Rutin</span><h4>Ev İçi Öngörülebilir Düzen &amp; Ekran Sınırı</h4><p>Uyku, yemek, ödev ve serbest zaman saatlerini aileyle birlikte yazılı bir mini tabloya dökün. Telefon/ekranı yasaklamak yerine "ödev sonrası belirli süre + gece odada telefon yok" kuralı üzerinde uzlaşın.</p></div>' +
            '<div class="kts-card"><span class="kts-badge">3. Kriz Planı</span><h4>Öfke, Reddetme ve Evden Kaçma Anı Rehberi</h4><p>Çocuk okula gitmeyi reddettiğinde veya öfkelendiğinde velinin tartışmayı büyütmeden sakin kalması, 10 dakika mola vermesi, fiziksel/sözel şiddetten kaçınması ve okul rehberlik servisini haberdar etmesi için yazılı 3 adımlı kriz kartı verin.</p></div>' +
            '<div class="kts-card"><span class="kts-badge">4. Ebeveynlik</span><h4>Olumlu Pekiştirme ve 15 Dakika Kuralı</h4><p>Veliden her gün sadece 15 dakika eleştirmeden, ders sormadan çocuğun ilgi alanını dinlemesini isteyin. Küçük olumlu adımları (vaktinde uyanma, bir dersi tamamlama) anında takdir etmeyi öğretin.</p></div>' +
            '<div class="kts-card"><span class="kts-badge">5. Okul Köprüsü</span><h4>Haftalık Kısa Geri Bildirim Döngüsü</h4><p>Aileyle sadece sorun çıkınca değil, haftada bir 5 dakikalık olumlu gelişme paylaşımı yapın. Bu yaklaşım velinin okula ve rehberlik servisine bağlılığını ciddi ölçüde artırır.</p></div>' +
            '<div class="kts-card"><span class="kts-badge">6. Sosyal Destek</span><h4>Ekonomik / Psikososyal Yükün Hafifletilmesi</h4><p>Aile içi yoksulluk, bakım yükü, ebeveyn depresyonu veya şiddet varsa tek başına okul görüşmesi yetmez; aileyi incitmeden SHM (SED desteği), SYDV veya sağlık kuruluşlarına yönlendirin.</p></div>' +
          '</div>' +
        '</div>' +

        /* SEKME 4: YARDIMCI KURULUŞLAR VE SAHA ARAÇLARI */
        '<div class="kts-pane" data-kts-pane="kurumlar">' +
          '<div class="kts-grid">' +
            '<div class="kts-card"><span class="kts-badge">Sosyal Hizmet</span><h4>ASHB · Sosyal Hizmet Merkezleri (SHM) &amp; ALO 183</h4><p>Sosyal inceleme, SED (Sosyal ve Ekonomik Destek), aile danışmanlığı, bakım/barınma tedbiri ihtiyacı ve acil kadın/çocuk destek hattı (7/24 ücretsiz).</p></div>' +
            '<div class="kts-card"><span class="kts-badge">Eğitsel Destek</span><h4>Rehberlik ve Araştırma Merkezi (RAM)</h4><p>Özel eğitim / eğitsel değerlendirme, BEP rehberliği, zorlu danışmanlık tedbiri vakalarında mesleki süpervizyon ve okul dışı danışman görevlendirmesi.</p></div>' +
            '<div class="kts-card"><span class="kts-badge">Acil Koruma</span><h4>ÇİM · Kolluk Çocuk Şube · 112 Acil</h4><p>İstismar, ihmal veya şiddet şüphesinde çocuğa tekrarlı soru sormadan TCK 279 kapsamında gecikmeksizin adli bildirim ve güvenli koruma sevki.</p></div>' +
            '<div class="kts-card"><span class="kts-badge">Sağlık &amp; Bağımlılık</span><h4>Çocuk Psikiyatrisi · ÇEMATEM · YEDAM (115)</h4><p>Depresyon, kendine zarar verme, DEHB/davranış bozukluğu veya madde/teknoloji bağımlılığı durumlarında klinik değerlendirme ve ücretsiz danışmanlık.</p></div>' +
            '<div class="kts-card"><span class="kts-badge">Ekonomik Destek</span><h4>Kaymakamlık SYDV &amp; Belediye Sosyal Destek</h4><p>Eğitim tedbirinde devamsızlığın sebebi maddi yetersizlikse kırtasiye, giyim, ulaşım kartı, gıda ve nakdi eğitim desteği başvurusu.</p></div>' +
            '<div class="kts-card"><span class="kts-badge">Hukuki Destek</span><h4>Baro Çocuk Hakları Merkezi &amp; Adli Yardım</h4><p>Çocuğun ve ailenin hukuki haklarının korunması, ücretsiz avukat/adli yardım yönlendirmesi ve süreç bilgilendirmesi.</p></div>' +
          '</div>' +
          '<div class="kts-links">' +
            '<a href="danismanlik-tedbiri-formlari.html">📄 Danışmanlık Tedbiri Formları</a>' +
            '<a href="danismanlik-tedbiri-oturum-planlari.html">🗂️ Oturum Planları</a>' +
            '<a href="okul-risk-haritasi-degerlendirme.html">🧭 Okul Risk Haritası</a>' +
            '<a href="otomatik-bep-olusturucu.html">🧩 Otomatik BEP Oluşturucu</a>' +
            '<a href="profesyonel-egitim-koclugu.html">🎯 Eğitim Koçluğu Pro</a>' +
            '<a href="veli-brosurleri-ve-sunumlar.html">👨‍👩‍👧 Veli Seminer &amp; Broşürleri</a>' +
          '</div>' +
        '</div>' +

      '</div>';

    var firstSection = main.querySelector('section, .card, h2');
    if (firstSection && firstSection.parentNode === main) {
      if (firstSection.getAttribute('aria-labelledby') === 'modeHeading') {
        firstSection.after(wrap);
      } else {
        main.insertBefore(wrap, firstSection);
      }
    } else {
      main.prepend(wrap);
    }

    function activate(tabName) {
      wrap.querySelectorAll('.kts-tab').forEach(function (btn) {
        btn.classList.toggle('active', btn.getAttribute('data-kts-tab') === tabName);
      });
      wrap.querySelectorAll('.kts-pane').forEach(function (pane) {
        pane.classList.toggle('active', pane.getAttribute('data-kts-pane') === tabName);
      });
    }

    wrap.querySelectorAll('.kts-tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activate(btn.getAttribute('data-kts-tab'));
      });
    });

    activate(defaultTab);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
