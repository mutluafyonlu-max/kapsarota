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
})();
