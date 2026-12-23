(() => {
  'use strict';
  const CAT_LIBRARY = {
    terapi: {
      icebreakers: [
        'Buz Kırıcı — "Duygu Termometresi": Katılımcılardan 1–10 arası şu anki stres/enerji puanlarını söylemeleri ve bu puanı 1 puan iyileştirecek tek bir kaynağı paylaşmaları istenir (5 dk).',
        'Uygulamalı Drama — "İki Sandalye Diyaloğu": Danışanın içindeki eleştirel ses ile şefkatli/gerçekçi ses iki ayrı sandalyede canlandırılır; tonlama ve beden duruşu gözlemlenir (10 dk).',
        'Buz Kırıcı — "Metafor Kartı Seçimi": Masadaki görsellerden şu anki ilişkisel döngüyü en iyi anlatan kart seçilir ve 2 cümleyle açıklanır (7 dk).',
        'Rol Oynama — "İlk 5 Dakika Karşılama": İkili gruplarda biri danışan, biri danışman olur; gizlilik çerçevesi, empatik yansıtma ve açık uçlu soru pratiği yapılır (10 dk).',
        'Uygulamalı Etkinlik — "Düşünce-Duygu-Beden Haritası": Zorlayıcı bir olayda otomatik düşünce, bedensel tepki (kalp, mide, omuz) ve alternatif gerçekçi düşünce 3 sütunda yazılır (10 dk).',
        'Süpervizyon Çemberi — "Tek Cümlelik Güçlü Soru": Bir vaka özeti okunur; her katılımcı yönlendirici olmayan tek bir merak/keşif sorusu üretir (8 dk).'
      ],
      cases: [
        'Vaka Örneği: 34 yaşındaki danışan, eşiyle her tartışmada "Beni hiç dinlemiyorsun" diyerek odadan çıkma döngüsüne girdiğini belirtiyor. İlk adımda suçlayıcı "sen dili" yerine altındaki bağlanma ihtiyacını ("anlaşılmak istiyorum") görünür kılma çalışılır.',
        'Vaka Örneği: 16 yaşındaki lise öğrencisi, sosyal ortamlarda "Herkes benimle dalga geçecek" otomatik düşüncesiyle konuşmaktan kaçınıyor. Kanıt inceleme, felaketleştirme ölçeği ve kademeli maruz bırakma basamakları planlanır.',
        'Vaka Örneği: Yakın zamanda kayıp/boşanma yaşayan ailede 10 yaşındaki çocukta uyku bölünmesi ve öfke nöbetleri görülüyor. Önce ebeveyn stabilizasyonu, ardından çocuğa yaşa uygun net ve güven verici açıklama protokolü uygulanır.',
        'Vaka Örneği: Yoğun tükenmişlik ve mükemmeliyetçilik yaşayan danışanda "Hata yaparsam değersizim" ara inancı tespit edilir; davranışsal deney ile küçük bir kusurun gerçek sonuçları test edilir.',
        'Vaka Örneği: Okul rehberlik servisine başvuran öğrencide yüksek kaygı tepkisi gözlenir. 4-4-4 nefes, güvenli yer imgelemesi ve 3 oturumluk çözüm odaklı derecelendirme ölçeğiyle süreç yapılandırılır.',
        'Vaka Örneği: Süpervizyon oturumunda danışmanın kendi karşı-aktarımını fark etmesi, sınır koruma ve gerektiğinde psikiyatri/uzman yönlendirme kriterleri değerlendirilir.'
      ],
      ethics: 'Gizlilik, aydınlatılmış onam, yetkinlik sınırları içinde kalma, kendine/başkasına zarar riski durumunda yasal bildirim yükümlülüğü ve tek bir gözlemle kesin klinik tanı koymama ilkesi esastır.'
    },
    cocuk: {
      icebreakers: [
        'Buz Kırıcı — "Duygu Heykeli" (Yaratıcı Drama): Çocuklar/katılımcılar müzik durduğunda "şaşkın, gururlu, sakin, meraklı" duygularını bedenleriyle heykel gibi gösterir (5 dk).',
        'Uygulamalı Drama — "Kukla ile Tanışma": Utangaç çocuklarla doğrudan göz teması kurmak yerine el kuklası aracılığıyla "Bugün kuklamız biraz heyecanlı, ona ne iyi gelir?" diyaloğu başlatılır (8 dk).',
        'Buz Kırıcı — "Sihirli Çizgi Oyunu": Bir kişi kâğıda tek bir çizgi çizer, diğeri onu bir nesneye/hayvana dönüştürür; yaratıcı esneklik ve iş birliği ısınması (6 dk).',
        'Uygulamalı Etkinlik — "ACT Sınır Koyma Provası": (A) Duyguyu kabul et → (C) Sınırı net söyle → (T) Alternatif sun: "Çok öfkelisin, oyuncaklar fırlatılmak için değil; istersen şu yastığa vurabilirsin." (10 dk).',
        'Buz Kırıcı — "Masal Başlat-Devam Et": Her katılımcı bir cümle ekleyerek ortak bir kahraman masalı kurar; metafor ve yaratıcı akış deneyimlenir (8 dk).',
        'Uygulamalı Atölye — "Zeka Oyunu 3 Dakikalık Turnuva": İkili eşleşmelerle Mangala/Tangram mini turu oynanır, ardından çocuklara kural anlatım dili değerlendirilir (10 dk).'
      ],
      cases: [
        'Vaka Örneği: 7 yaşındaki öğrenci okulda konuşmuyor (seçici mutizm şüphesi). Baskısız oyun odası ortamında kukla ve resim aracılığıyla güvenli iletişim kanalı açılır; aile ile ortak plan kurulur.',
        'Vaka Örneği: 8 yaşındaki çocuğun "Aile Çiz" resminde kendini köşede ve çok küçük çizmesi tek başına tanı sayılmaz; öğretmen gözlemi ve veli görüşmesiyle birlikte bütüncül değerlendirilir.',
        'Vaka Örneği: 6 yaşındaki öğrencide dikkat dağınıklığı ve ince motor zorluk görülüyor. Frostig görsel algı ve Bender-Gestalt uygulama ilkeleriyle güçlü/desteklenecek alanlar raporlanır.',
        'Vaka Örneği: Akran zorbalığına maruz kalan 9 yaşındaki çocuk için iyileştirici metafor masalı seçilir; drama canlandırmasıyla "Hayır deme ve yetişkinden yardım isteme" becerisi pekiştirilir.',
        'Vaka Örneği: Okul öncesi grubunda sıra bekleme ve paylaşma güçlüğü yaşayan çocuk için 5 dakikalık kurallı kutu oyunu uyarlaması ve olumlu pekiştirme çizelgesi hazırlanır.',
        'Vaka Örneği: Veli görüşmesinde test/resim sonuçları etiketleyici dil kullanılmadan ("yetersiz" yerine "desteklendiğinde hızla gelişecek alan") somut ev etkinlikleriyle paylaşılır.'
      ],
      ethics: 'Çocuğun üstün yararı, veli yazılı onamı, gelişim düzeyine uygun dil, tek bir resim/test puanıyla etiketleme yapmama ve gerektiğinde RAM / çocuk psikiyatrisi yönlendirmesi esastır.'
    },
    pdr: {
      icebreakers: [
        'Buz Kırıcı — "Empati Gözlüğü" (Drama): Katılımcılar bir elini kullanmadan veya ters aynaya bakarak basit bir şekli çizmeye çalışır; öğrenme güçlüğü yaşayan öğrencinin deneyimi hissedilir (6 dk).',
        'Uygulamalı Etkinlik — "Kaba Değerlendirme Hızlı Tarama": Örnek bir 3. sınıf öğrencisinin okuma-yazma örneği incelenerek 2 güçlü yön + 2 öncelikli destek alanı belirlenir (10 dk).',
        'Rol Oynama — "BEP Birimi Toplantısı": Okul müdürü, sınıf öğretmeni, PDR ve veli rolleri dağıtılarak veliyi sürece katan yapıcı bir BEP toplantısı canlandırılır (12 dk).',
        'Uygulamalı Etkinlik — "ABC Davranış Analizi": Sınıf içi problem davranışta Öncül (A) → Davranış (B) → Sonuç (C) zinciri çözülüp önleyici sınıf uyarlaması yazılır (10 dk).',
        'Buz Kırıcı — "ZEP Farklılaştırma İstasyonu": Aynı matematik kazanımı için standart görev + özel yetenekli öğrenciye yönelik derinleştirme görevi 5 dakikada tasarlanır (8 dk).',
        'Vaka Çalışması — "5395 İlk Görüşme Çerçevesi": Tedbir kararıyla gelen velideki savunmacı tutumu yumuşatan, iş birliği odaklı ilk 3 cümle yazılır (8 dk).'
      ],
      cases: [
        'Vaka Örneği: 4. sınıfta okuma hızı düşük ve b/d harflerini karıştıran öğrenci için RAM yönlendirme öncesi sınıf içi müdahale, ses temelli destek ve ölçülebilir UDA/KDA yazımı uygulanır.',
        'Vaka Örneği: Otizm spektrum tanılı 2. sınıf öğrencisinin sınıf içi geçişlerde zorlanması üzerine görsel rutin çizelgesi, 2 dakika önceden geçiş uyarısı ve ipucu silikleştirme planı kurulur.',
        'Vaka Örneği: BİLSEM tanılı 5. sınıf öğrencisinin derste sıkılıp konuşması üzerine ZEP kapsamında araştırma projesi ve akran mentorluğu sorumluluğu verilir.',
        'Vaka Örneği: 5395 danışmanlık tedbiri kapsamında 3 aylık UDR hazırlanırken somut görüşme tarihleri, gözlenen olumlu değişimler ve devam/kaldırma gerekçesi resmî dille raporlanır.',
        'Vaka Örneği: Kaynaştırma öğrencisinin yazılı sınavında ek süre, büyük punto ve sadeleştirilmiş yönerge uyarlaması BEP kararına işlenir.',
        'Vaka Örneği: Veli ile "Çocuğum etiketlenir mi?" kaygısı üzerine yasal haklar, gizlilik ve destek eğitim odasının (%40) kazanımları şeffaf biçimde paylaşılır.'
      ],
      ethics: '573 sayılı KHK, MEB Özel Eğitim Hizmetleri Yönetmeliği, 5395 sayılı Çocuk Koruma Kanunu ve KVKK gereği öğrenci verilerinin gizliliği ve damgalamadan uzak kapsayıcı dil zorunludur.'
    },
    kocluk: {
      icebreakers: [
        'Buz Kırıcı — "1.440 Dakika Bütçesi": Öğrencinin bir gündeki 1.440 dakikasını uyku, okul, ekran, ders ve dinlenme arasında paylaştırması istenir; gizli zaman kaçakları görünür olur (7 dk).',
        'Uygulamalı Oyun — "Stroop Dikkat Yarışması": Renk-kelime çelişkisiyle 30 saniyelik odak testi yapılır; sınavda soru kökünü hızlı geçmenin maliyeti deneyimlenir (5 dk).',
        'Uygulamalı Etkinlik — "4-4-4 Kutu Nefesi & Topraklama": Sınav anı çarpıntısını 30 saniyede düşüren nefes ritmi tüm grupla 3 tur uygulanır (5 dk).',
        'Rol Oynama — "Sınavda Başıma Gelirse": "İlk 4 matematik sorusunu çözemedin" kartı çekilir; panik tepkisi ile turlama stratejisi karşılaştırılır (10 dk).',
        'Uygulamalı Analiz — "6 Hata Türü Dedektifliği": Örnek bir deneme karnesindeki yanlışlar Bilgi, Dikkat, İşlem, Yanlış Okuma, Zaman ve Şık Değiştirme olarak sınıflandırılır (10 dk).',
        'Koçluk Pratiği — "Güçlü Soru Kartları": "Neden çalışmıyorsun?" yerine "Bu hafta en rahat odaklandığın 25 dakika hangisiydi?" gibi çözüm odaklı koçluk soruları üretilir (8 dk).'
      ],
      cases: [
        'Vaka Örneği: 8. sınıf öğrencisi evde 18 net yaparken denemede 12 nete düşüyor. Süre tutarak turlama provası, sayfa sonu kodlama ve ilk 5 dakika ısınma rutiniyle kaygı kaynaklı kayıp azaltılır.',
        'Vaka Örneği: Günde 4 saat kısa video izleyen öğrencide paragraf kopması görülüyor. 7 günlük kademeli ekran azaltma ve 25+5 Pomodoro sprintleriyle odak süresi artırılır.',
        'Vaka Örneği: Deneme neti düşünce çalışmayı bırakan öğrenci için büyük hedef yerine 1 haftalık ulaşılabilir mikro hedefler ve "Yanlış Defteri 3 Adım Kuralı" uygulanır.',
        'Vaka Örneği: Yüksek beklentili aile baskısı altındaki öğrenciyle veli görüşmesi yapılarak sonuç yerine çaba odaklı geri bildirim dili oluşturulur.',
        'Vaka Örneği: Müsabaka öncesi eli titreyen genç sporcuda imgeleme, nefes çapası ve kontrol edebildiği/edemediği faktörler listesi çalışılır.',
        'Vaka Örneği: Aylık 360° performans karnesinde yükselen/düşen dersler grafikle incelenip bir sonraki ayın kişisel çalışma programı güncellenir.'
      ],
      ethics: 'Eğitim koçluğu psikoterapi veya tıbbi tedavi yerine geçmez; klinik kaygı/depresyon belirtilerinde mutlaka uzman psikolog/psikiyatrist yönlendirmesi yapılır.'
    },
    bilisim: {
      icebreakers: [
        'Buz Kırıcı — "Kötü Prompt vs. İyi Prompt": Aynı görev için tek cümlelik genel komut ile Rol+Bağlam+Format içeren profesyonel komutun çıktısı karşılaştırılır (6 dk).',
        'Uygulamalı Atölye — "5 Dakikada Ders Materyali": Yapay zekâ ile bir kazanıma uygun 5 soruluk çalışma kâğıdı üretilip doğruluk ve pedagojik uygunluk kontrolü yapılır (10 dk).',
        'Buz Kırıcı — "60 Saniyelik Asansör Konuşması": Katılımcılar nefes, vurgu ve göz temasına dikkat ederek kendilerini 1 dakikada etkili biçimde tanıtır (6 dk).',
        'Uygulamalı Egzersiz — "Excel Hızlı Formül Sprinti": EĞER, EĞERSAY ve ORTALAMA formülleriyle sınıf başarı tablosu 10 dakikada otomatikleştirilir (10 dk).',
        'Uygulamalı Drama — "Beden Dili Sessiz Sinema": Aynı cümle kapalı duruşla ve açık/güven veren duruşla söylenerek iletişimdeki tonlama farkı gözlemlenir (8 dk).',
        'Güvenlik Kontrolü — "KVKK & Dijital Ayak İzi": Gerçek öğrenci/kurum verilerinin yapay zekâ araçlarına neden girilmemesi gerektiği anonimleştirme örnekleriyle uygulanır (8 dk).'
      ],
      cases: [
        'Uygulama Örneği: Öğretmen, 8. sınıf LGS metinleri için yapay zekâdan taslak soru üretir; ardından MEB kazanımına ve dil bilgisi doğruluğuna göre kendisi son kontrolü yapar.',
        'Uygulama Örneği: Excel tablosunda 200 öğrencinin devamsızlık ve not ortalaması koşullu biçimlendirme ile risk gruplarına ayrılır.',
        'Uygulama Örneği: Veli toplantısında gergin bir soru sorulduğunda diksiyon, sakin ses tonu ve "ben dili" ile toplantı yönetimi sağlanır.',
        'Uygulama Örneği: Kurum içi resmî yazı ve sunumların erişilebilir, sade ve okunaklı tasarımla hazırlanması uygulanır.',
        'Uygulama Örneği: Yapay zekâ halüsinasyonlarını (uydurma kaynak/mevzuat) yakalamak için 3 adımlı resmî kaynak doğrulama protokolü kullanılır.',
        'Uygulama Örneği: Ekip içi görev paylaşımı ve zaman matrisi (Acil/Önemli) ile haftalık iş planı çıkarılır.'
      ],
      ethics: 'KVKK gereği kişisel veriler üçüncü parti yapay zekâ araçlarına girilmez; üretilen her içerik insan/uzman doğrulamasından geçirilir ve telif haklarına uyulur.'
    },
    mesleki: {
      icebreakers: [
        'Buz Kırıcı — "İlk 30 Saniye Karşılama" (Rol Oynama): Sağlık kurumuna endişeyle gelen hasta yakınına sakin, net ve empatik karşılama cümleleri prova edilir (6 dk).',
        'Uygulamalı Senaryo — "Acil Durum Sıralaması": Olay yeri güvenliği → Bilinç kontrolü → 112 arama adımları 5 dakikalık vaka kartıyla sıralanır (8 dk).',
        'Uygulamalı Kontrol — "Hijyen & Risk Avı": Örnek bir çalışma ortamı görselindeki 5 hijyen/İSG riski tespit edilip düzeltici önlem yazılır (8 dk).',
        'Rol Oynama — "Randevu ve Gizlilik Sınırı": Hasta bilgilerini telefonda üçüncü kişiye paylaşmadan nezaketle yönlendirme pratiği yapılır (8 dk).',
        'Uygulamalı Egzersiz — "Temel Tıbbi Kısaltmalar Eşleştirme": Sık kullanılan 15 tıbbi terim ve poliklinik kısaltması kartlarla eşleştirilir (8 dk).',
        'Değerlendirme — "Hasta & Yaşlı Bakımda İletişim": İşitme/hareket kısıtlılığı olan bireyle göz hizasında, sabırlı ve onur koruyucu iletişim canlandırılır (8 dk).'
      ],
      cases: [
        'Vaka Örneği: Poliklinik yoğunluğunda sırasını bekleyen öfkeli hasta yakınına savunmaya geçmeden bilgi verme ve süreci sakinleştirme adımları uygulanır.',
        'Vaka Örneği: Evde yaşlı bakımında düşme riskini azaltan ortam düzenlemesi (kaymaz halı, aydınlatma, ilaç takip kutusu) kontrol listesiyle planlanır.',
        'Vaka Örneği: Kurum mutfağı ve ortak alanlarda çapraz bulaşmayı önleyen renk kodlu hijyen ve el yıkama protokolü uygulanır.',
        'Vaka Örneği: İş yerinde ramak kala olay bildirimi ve temel İSG risk değerlendirme formu doldurulur.',
        'Vaka Örneği: HBYS üzerinde hatalı kayıt düzeltme, epikriz/arşiv gizliliği ve KVKK aydınlatma metni süreci işlenir.',
        'Vaka Örneği: Temel ilk yardım bilincinde yanlış bilinen yaygın uygulamalar (yanığa diş macunu sürmek vb.) doğrularıyla karşılaştırılır.'
      ],
      ethics: 'Hasta mahremiyeti, KVKK, mesleki yetki sınırlarını aşmama (tıbbi müdahale yalnızca yetkili sağlık personeli tarafından yapılır) ve iş güvenliği kuralları esastır.'
    }
  };

  window.KR_AKADEMI_BUILD_MOD = function(course, mod, idx) {
    const lib = CAT_LIBRARY[course.cat] || CAT_LIBRARY.pdr;
    const ice = lib.icebreakers[idx % lib.icebreakers.length];
    const cas = lib.cases[idx % lib.cases.length];
    return {
      theory: `${course.title} (${course.hours}) programı kapsamında <strong>${mod.title}</strong> modülü (${mod.hours} saat); temel kuramsal yaklaşım, güncel mesleki standartlar, yapılandırılmış uygulama basamakları ve ölçme-değerlendirme ilkelerini kapsar. ${course.lectureNote}`,
      icebreaker: ice,
      caseStudy: cas,
      material: course.practiceMaterial,
      ethics: lib.ethics
    };
  };

  const HOUR_THEMES = [
    'Kuramsal Temeller ve Tarihsel Gelişim',
    'Temel Kavramlar ve Terminoloji',
    'Değerlendirme ve İlk Görüşme Protokolü',
    'İletişim Becerileri ve Empatik Yansıtma',
    'Buz Kırıcılar ve Grup Dinamiği',
    'Uygulamalı Drama ve Rol Oynama Teknikleri',
    'Vaka Formülasyonu ve Hipotez Kurma',
    'Müdahale Planı ve Oturum Yapılandırma',
    'Direnç, Kriz ve Zorlayıcı Durum Yönetimi',
    'Aile, Öğretmen ve Kurum İş Birliği',
    'Ölçme, Raporlama ve Süreç İzleme',
    'Etik İlkeler, KVKK ve Süpervizyon'
  ];

  window.KR_AKADEMI_BUILD_MOD_DOC = function(course, mod, idx) {
    const lib = CAT_LIBRARY[course.cat] || CAT_LIBRARY.pdr;
    const totalHours = Math.max(1, Number(mod.hours) || 10);
    const totalPages = totalHours * 2;
    const today = new Date().toLocaleDateString('tr-TR');

    let pagesHtml = `
      <div style="border:4px double #562041;padding:32px;text-align:center;margin-bottom:20px">
        <p style="color:#8a6116;font-weight:bold;letter-spacing:2px;margin:0">KAPSAROTA AKADEMİ · MESLEKİ GELİŞİM VE EĞİTİM MERKEZİ</p>
        <h1 style="color:#562041;font-size:24pt;margin:14px 0 8px">${course.title}</h1>
        <h2 style="color:#0369a1;font-size:16pt;margin:0 0 14px">Modül ${idx + 1}: ${mod.title}</h2>
        <p style="font-size:12pt;color:#334155"><strong>Modül Süresi:</strong> ${totalHours} Ders Saati · <strong>Toplam Uygulama Kitapçığı:</strong> ${totalPages} Sayfa (Her Ders Saati İçin 2 Sayfa)</p>
        <p style="font-size:11pt;color:#475569"><strong>Hedef Kitle:</strong> ${course.target}</p>
        <hr style="border:1px solid #c89b3c;margin:18px 40px">
        <p style="font-size:10.5pt;text-align:left;color:#1e293b"><strong>Program Özeti:</strong> ${course.lectureNote}</p>
        <p style="font-size:10.5pt;text-align:left;color:#1e293b"><strong>Temel Uygulama Materyali:</strong> ${course.practiceMaterial}</p>
        <p style="font-size:10pt;color:#64748b;margin-top:24px">Düzenleme Tarihi: ${today} · www.kapsarota.com</p>
      </div>`;

    for (let h = 1; h <= totalHours; h++) {
      const theme = HOUR_THEMES[(h - 1) % HOUR_THEMES.length];
      const ice = lib.icebreakers[(idx + h - 1) % lib.icebreakers.length];
      const cas = lib.cases[(idx + h - 1) % lib.cases.length];
      const p1 = (h - 1) * 2 + 1;
      const p2 = p1 + 1;

      // SAYFA 1: KURAMSAL ÇERÇEVE & BUZ KIRICI / DRAMA
      pagesHtml += `
      <div style="page-break-before:always;padding-top:4px">
        <table style="width:100%;border-collapse:collapse;margin-bottom:10px;border-bottom:2px solid #562041">
          <tr>
            <td style="font-size:9pt;color:#562041;font-weight:bold;padding:4px 0">${course.title} · Modül ${idx + 1}</td>
            <td style="font-size:9pt;color:#64748b;text-align:right;padding:4px 0">Ders Saati ${h}/${totalHours} · Sayfa ${p1}/${totalPages}</td>
          </tr>
        </table>
        <h2 style="color:#562041;font-size:14pt;margin:6px 0 8px">Ders Saati ${h} (Kuram &amp; Etkinlik): ${mod.title} — ${theme}</h2>
        <h3 style="color:#0369a1;font-size:11pt;margin:8px 0 4px">1. Bu Ders Saatinin Öğrenme Kazanımları</h3>
        <ul style="margin:4px 0 10px;font-size:10pt">
          <li><strong>${mod.title}</strong> kapsamında <em>${theme.toLowerCase()}</em> boyutunu bilimsel ve güncel mevzuat çerçevesinde açıklar.</li>
          <li>Görüşme/uygulama sürecinde kullanılacak yapılandırılmış soru, gözlem ve kayıt araçlarını seçer.</li>
          <li>Buz kırıcı, yaratıcı drama veya rol oynama etkinliğini katılımcı grubunun düzeyine göre yönetir.</li>
        </ul>
        <h3 style="color:#0369a1;font-size:11pt;margin:8px 0 4px">2. Detaylı Konu Anlatımı</h3>
        <p style="font-size:10pt;margin:4px 0 8px">${course.lectureNote} Bu ders saatinde (<strong>Saat ${h}/${totalHours}</strong>) özellikle <strong>${theme}</strong> odağında; uygulama öncesi hazırlık, güvenli ilişki kurma, veri toplama ve aşamalı ilerleme ilkeleri detaylandırılır. Uygulayıcı, tek bir tekniğe bağlı kalmak yerine danışanın/öğrencinin gelişim düzeyini, kültürel bağlamını ve güçlü yönlerini merkeze alır.</p>
        <table style="width:100%;border-collapse:collapse;font-size:9.5pt;margin:8px 0">
          <tr style="background:#f1f5f9"><th style="border:1px solid #cbd5e1;padding:6px;text-align:left">Aşama</th><th style="border:1px solid #cbd5e1;padding:6px;text-align:left">Uygulayıcı Odağı</th><th style="border:1px solid #cbd5e1;padding:6px;text-align:left">Beklenen Çıktı</th></tr>
          <tr><td style="border:1px solid #cbd5e1;padding:6px"><strong>Hazırlık (10 dk)</strong></td><td style="border:1px solid #cbd5e1;padding:6px">Ortam düzeni, gizlilik çerçevesi ve ısınma</td><td style="border:1px solid #cbd5e1;padding:6px">Güvenli ve açık iletişim atmosferi</td></tr>
          <tr><td style="border:1px solid #cbd5e1;padding:6px"><strong>Uygulama (25 dk)</strong></td><td style="border:1px solid #cbd5e1;padding:6px">${theme} çalışması ve yapılandırılmış pratik</td><td style="border:1px solid #cbd5e1;padding:6px">Somut beceri ve farkındalık kazanımı</td></tr>
          <tr><td style="border:1px solid #cbd5e1;padding:6px"><strong>Kapanış (10 dk)</strong></td><td style="border:1px solid #cbd5e1;padding:6px">Özetleme, geri bildirim ve ev/saha görevi</td><td style="border:1px solid #cbd5e1;padding:6px">Kalıcı öğrenme ve sonraki saat hazırlığı</td></tr>
        </table>
        <h3 style="color:#0369a1;font-size:11pt;margin:10px 0 4px">3. Buz Kırıcı / Uygulamalı Drama &amp; Grup Etkinliği</h3>
        <div style="background:#f0f9ff;border-left:4px solid #0284c7;padding:9px 12px;font-size:10pt">
          <p style="margin:0 0 6px">${ice}</p>
          <p style="margin:0;font-size:9.5pt;color:#334155"><strong>Uygulayıcı Notu:</strong> Etkinlik sonunda "Bu çalışmada en çok neyi fark ettiniz?" ve "Bunu kendi saha uygulamanıza nasıl uyarlarsınız?" sorularıyla 3 dakikalık grup paylaşımı alın.</p>
        </div>
      </div>`;

      // SAYFA 2: SAHA UYGULAMA MATERYALİ, VAKA & ÖLÇME-DEĞERLENDİRME
      pagesHtml += `
      <div style="page-break-before:always;padding-top:4px">
        <table style="width:100%;border-collapse:collapse;margin-bottom:10px;border-bottom:2px solid #562041">
          <tr>
            <td style="font-size:9pt;color:#562041;font-weight:bold;padding:4px 0">${course.title} · Modül ${idx + 1} (Uygulama Materyali)</td>
            <td style="font-size:9pt;color:#64748b;text-align:right;padding:4px 0">Ders Saati ${h}/${totalHours} · Sayfa ${p2}/${totalPages}</td>
          </tr>
        </table>
        <h2 style="color:#562041;font-size:13.5pt;margin:6px 0 8px">Ders Saati ${h} Uygulama Materyali &amp; Vaka Çalışması</h2>
        <h3 style="color:#0369a1;font-size:11pt;margin:6px 0 4px">4. Örnek Vaka Analizi ve Müdahale Adımları</h3>
        <div style="background:#fdf7fa;border-left:4px solid #562041;padding:9px 12px;font-size:10pt;margin-bottom:10px">
          <p style="margin:0 0 6px">${cas}</p>
          <p style="margin:0;font-size:9.5pt"><strong>Kullanılacak Araç:</strong> ${course.practiceMaterial}</p>
        </div>
        <h3 style="color:#0369a1;font-size:11pt;margin:8px 0 4px">5. Saha Uygulama &amp; Gözlem Çalışma Yaprağı (Saat ${h})</h3>
        <table style="width:100%;border-collapse:collapse;font-size:9.5pt;margin-bottom:10px">
          <tr style="background:#f1f5f9"><th style="border:1px solid #cbd5e1;padding:6px;width:25%">Değerlendirme Alanı</th><th style="border:1px solid #cbd5e1;padding:6px;width:38%">Gözlem / Mevcut Durum</th><th style="border:1px solid #cbd5e1;padding:6px;width:37%">Planlanan Müdahale &amp; Hedef</th></tr>
          <tr><td style="border:1px solid #cbd5e1;padding:12px 6px"><strong>1. Güçlü Yönler</strong></td><td style="border:1px solid #cbd5e1;padding:12px 6px"></td><td style="border:1px solid #cbd5e1;padding:12px 6px"></td></tr>
          <tr><td style="border:1px solid #cbd5e1;padding:12px 6px"><strong>2. Öncelikli İhtiyaç</strong></td><td style="border:1px solid #cbd5e1;padding:12px 6px"></td><td style="border:1px solid #cbd5e1;padding:12px 6px"></td></tr>
          <tr><td style="border:1px solid #cbd5e1;padding:12px 6px"><strong>3. İş Birliği (Aile/Kurum)</strong></td><td style="border:1px solid #cbd5e1;padding:12px 6px"></td><td style="border:1px solid #cbd5e1;padding:12px 6px"></td></tr>
          <tr><td style="border:1px solid #cbd5e1;padding:12px 6px"><strong>4. İzleme &amp; Tarih</strong></td><td style="border:1px solid #cbd5e1;padding:12px 6px"></td><td style="border:1px solid #cbd5e1;padding:12px 6px"></td></tr>
        </table>
        <h3 style="color:#0369a1;font-size:11pt;margin:8px 0 4px">6. Pekiştirme Soruları &amp; Etik Hatırlatma</h3>
        <ol style="margin:4px 0 8px;font-size:9.5pt">
          <li><em>${theme}</em> aşamasında en sık yapılan uygulama hatası nedir ve nasıl önlenir?</li>
          <li>Yukarıdaki vakada danışanın/öğrencinin direncini azaltmak için kullanacağınız ilk 2 empatik cümleyi yazınız.</li>
          <li>Bu ders saatindeki çalışma yaprağını uyguladıktan sonra elde ettiğiniz 1 somut gözlemi not ediniz.</li>
        </ol>
        <div style="background:#fffbeb;border:1px solid #fcd34d;padding:7px 10px;font-size:9pt;color:#92400e">
          <strong>⚖️ Etik &amp; KVKK Hatırlatması:</strong> ${lib.ethics}
        </div>
      </div>`;
    }

    return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="tr"><head><meta charset="utf-8"><title>${course.title} - Modül ${idx + 1} (${totalPages} Sayfa)</title><style>@page{size:A4;margin:15mm}body{font-family:Calibri,Arial,sans-serif;line-height:1.45;color:#0f172a}</style></head><body>${pagesHtml}</body></html>`;
  };

})();
