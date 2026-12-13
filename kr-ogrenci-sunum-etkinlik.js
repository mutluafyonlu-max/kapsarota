/* KapsaRota Belgeler & Araçlar — Tüm Kademeler İçin 30 Slaytlık Renkli Öğrenci Sunumları, Sınıf İçi Etkinlikler, Okul Bülteni & Video Önerileri
 * - MEB ÖRGM RPD Hedef Listesi (10 Ana Tema × 30 Slayt = 300 Etkileşimli Öğrenci Slaydı)
 * - Mini Quiz, "Sen Olsan Ne Yapardın?" senaryoları, 30 sn dikkat molası, 8 canlı renk paleti, 1–30 hızlı slayt seçici ve Tam Ekran Akıllı Tahta modu
 */
(function (global) {
  'use strict';

  const PALETTES = [
    'linear-gradient(135deg,#481332 0%,#761c4c 55%,#b83376 100%)',
    'linear-gradient(135deg,#1e3a8a 0%,#2563eb 55%,#0ea5e9 100%)',
    'linear-gradient(135deg,#065f46 0%,#059669 55%,#14b8a6 100%)',
    'linear-gradient(135deg,#7c2d12 0%,#ea580c 55%,#f59e0b 100%)',
    'linear-gradient(135deg,#4c1d95 0%,#7c3aed 55%,#c026d3 100%)',
    'linear-gradient(135deg,#0f172a 0%,#334155 55%,#0284c7 100%)',
    'linear-gradient(135deg,#831843 0%,#db2777 55%,#fb7185 100%)',
    'linear-gradient(135deg,#14532d 0%,#16a34a 55%,#84cc16 100%)'
  ];

  const THEMES = [
    {
      id: 'selamlasma', icon: '🤝', title: 'Selamlaşma, Nezaket ve Etkili İletişim', area: 'Sosyal-Duygusal Gelişim',
      hook: 'Bir “Günaydın” ve sıcak bir gülümseme sınıfın havasını 3 saniyede nasıl değiştirir?',
      core: ['Göz teması kurarak adıyla selam vermek karşımızdakine değer verdiğimizi gösterir.', 'Günaydın, Lütfen, Teşekkür ederim ve Özür dilerim iletişimin 4 sihirli anahtarıdır.', 'Etkin dinlemek: Söz kesmeden yüzüne bakmak ve anladığını hissettirmektir.'],
      scenario: 'Sınıfa yeni gelen bir arkadaşın teneffüste tek başına oturuyor. Sen olsan yanına gidip ilk hangi cümleyi kurarsın?',
      quizQ: 'Hangisi “Ben Dili” örneğidir?', quizA: '“Sözüm kesilince kendimi değersiz hissediyorum, bitirmemi bekler misin?”',
      activity: { name: 'Günaydın Halkası & Göz Teması Oyunu', duration: '20 Dakika', materials: 'Yumuşak top', steps: ['Çember olunur; topu alan kişi bir arkadaşının gözüne bakıp adıyla selam verir ve güzel bir dilek söyler.', 'Topu alan “Teşekkür ederim” diyerek başka arkadaşına atar.', '2. turda en sevilen nezaket cümleleri tahtaya yazılır.'] },
      video: { title: 'Snack Attack (4 dk) — Ön Yargı, Nezaket ve Empati', q: 'Yaşlı teyze başta ne düşündü? Gerçeği öğrenince ne hissetti?' }
    },
    {
      id: 'duygu_duzenleme', icon: '🧠', title: 'Duygu Düzenleme, Otokontrol ve Öz Denetim', area: 'Sosyal-Duygusal Gelişim',
      hook: 'Öfkelendiğinde kontrol direksiyonu sende mi, yoksa öfkende mi?',
      core: ['Her duygu normaldir; davranış bizim seçimimizdir.', '4-4-4 Kutu Nefesi: 4 sn al, 4 sn tut, 4 sn ver — beynin alarmını susturur.', 'Dur – Düşün – Seç kuralı seni sonradan pişman olacağın tepkilerden korur.'],
      scenario: 'Oyun sırasında bir arkadaşın kuralı bozdu ve çok sinirlendin. Bağırmak yerine uygulayabileceğin 2 sakinleşme adımı nedir?',
      quizQ: 'Öfke anında ilk yapmamız gereken adım hangisidir?', quizA: 'Tepki vermeden önce durup 3 derin nefes almak ve duyguyu adlandırmak.',
      activity: { name: 'Duygu Termometresi & Sakinleşme Kartım', duration: '30 Dakika', materials: 'Renkli kalem, karton', steps: ['Tahtaya 1–10 Duygu Termometresi çizilir.', 'Her öğrenci kendi kartına “Sarı/Kırmızı alana geçince beni sakinleştiren 3 yöntem” yazar.', 'Kartlar sıranın köşesine yapıştırılır.'] },
      video: { title: 'Ters Yüz / Inside Out — Duyguların Görevi (4 dk)', q: 'Üzüntü veya öfke olmasaydı ne olurdu? Hangi duyguyu yönetmekte zorlanıyorsun?' }
    },
    {
      id: 'zorbalik', icon: '🛡️', title: 'Akran Zorbalığını Önleme ve Atılganlık', area: 'Sosyal-Duygusal Gelişim',
      hook: 'Şaka ile zorbalık arasındaki görünmez çizgi nereden geçer?',
      core: ['Şakada iki taraf da güler; zorbalıkta bir taraf üzülür, korkar veya incinir.', 'Atılganlık: Kırmadan ama net bir sesle “Bundan hoşlanmıyorum, dur!” diyebilmektir.', 'Seyirci kalma: Zarar gören arkadaşının yanında durmak ve yetişkine bildirmek cesarettir.'],
      scenario: 'Sınıf WhatsApp grubunda bir arkadaşının fotoğrafıyla dalga geçiliyor. Güçlü bir seyirci olarak ne yaparsın?',
      quizQ: 'Siber zorbalıkla karşılaşınca ilk 4 adım nedir?', quizA: 'Ekran görüntüsü al – Yanıt verme – Engelle – Güvendiğin bir yetişkine bildir.',
      activity: { name: 'Atılganlık Rol Oynama İstasyonu', duration: '25 Dakika', materials: '3 senaryo kartı', steps: ['Sınıf 3 gruba ayrılır: Lakap takma, dışlama, siber alay.', 'Gruplar atılgan tepki ve güçlü seyirci desteğini canlandırır.', 'En etkili cümleler sınıf panosuna asılır.'] },
      video: { title: 'For the Birds (Pixar · 3 dk) — Dışlama ve Zorbalık', q: 'Küçük kuşlar büyük kuşa neden güldü? Farklı olan arkadaşımızı gruba nasıl dâhil ederiz?' }
    },
    {
      id: 'psikolojik_saglamlik', icon: '💪', title: 'Psikolojik Sağlamlık ve Stresle Baş Etme', area: 'Sosyal-Duygusal Gelişim',
      hook: 'Düştüğünde hemen vazgeçen mi, yoksa yeniden ayağa kalkan mı kazanır?',
      core: ['Hata yapmak başarısızlık değil, beynin büyüme ve öğrenme sinyalidir.', '“Yapamıyorum” yerine “Henüz yapamıyorum” demek gelişim zihniyetidir.', 'Uyku, hareket ve güvenilir destek ağı stresin en güçlü panzehiridir.'],
      scenario: 'Çok çalıştığın bir yazılıdan beklediğinden düşük not aldın. Kendine söyleyeceğin en yapıcı cümle ne olur?',
      quizQ: 'Stres anında bedeni hızla rahatlatan en pratik teknik nedir?', quizA: 'Yavaş nefes egzersizi, kısa yürüyüş ve sorunu küçük adımlara bölmek.',
      activity: { name: 'Güçlü Yanlarım Kalkanı', duration: '25 Dakika', materials: 'A4 kâğıt, boya kalemi', steps: ['Kâğıda bir kalkan çizilir ve 4 bölüme ayrılır: Güçlü yönüm, Aştığım zorluk, Destekçilerim, Motivasyon sözüm.', 'Gönüllü öğrenciler kalkanlarını paylaşır.'] },
      video: { title: 'Piper (Pixar · 6 dk) — Korkuyu Aşmak ve Öğrenmek', q: 'Küçük kuş ilk denemede korkunca ne yaptı? Biz zorlanınca nasıl yeni bir yol deneriz?' }
    },
    {
      id: 'ozguven_sinir', icon: '🌟', title: 'Özgüven, Özsaygı ve Sağlıklı Sınır Koyma', area: 'Sosyal-Duygusal Gelişim',
      hook: 'Kendini başkalarıyla kıyaslamayı bıraktığında neler değişir?',
      core: ['Gerçek özgüven “Her şeyi bilirim” değil, “Hata yapsam da öğrenebilirim” demektir.', 'Sağlıklı sınır: İstemediğin veya sana zarar verecek tekliflere saygıyla “Hayır” diyebilmektir.', 'Kendini sadece dünkü kendinle kıyasla!'],
      scenario: 'Arkadaşın ödevini senden kopya çekmek istiyor ama sen bunu doğru bulmuyorsun. Kırmadan nasıl “Hayır” dersin?',
      quizQ: 'Özgüveni en çok besleyen alışkanlık hangisidir?', quizA: 'Küçük sorumluluklar alıp tamamlamak ve kendi çabasını fark etmek.',
      activity: { name: 'Sınır Çizgim & 3 Güçlü Yönüm', duration: '20 Dakika', materials: 'Not kartları', steps: ['Her öğrenci kendine ait 3 güçlü yönünü ve 1 sağlıklı sınır cümlesini yazar.', 'Eşli çalışmayla “Hayır” deme provası yapılır.'] },
      video: { title: 'The Present (4 dk) — Farklılıklara Saygı ve Kabul', q: 'Çocuk köpeği ilk gördüğünde neden tepki verdi? Sonra fikri neden değişti?' }
    },
    {
      id: 'catisma_cozme', icon: '⚖️', title: 'Çatışma Çözme ve Problem Çözme Becerileri', area: 'Sosyal-Duygusal Gelişim',
      hook: 'Her tartışmanın bir kazananı ve kaybedeni olmak zorunda mı?',
      core: ['Kazan–Kazan yaklaşımı: İki tarafın da ihtiyacını dinleyerek ortak çözüm üretmektir.', 'Problem çözme 4 adımı: Sorunu tanımla → Seçenek üret → En iyisini seç → Dene ve değerlendir.', 'Suçlamak yerine çözüme odaklanmak arkadaşlığı korur.'],
      scenario: 'İki arkadaş aynı anda aynı spor/masa alanını kullanmak istiyor. Kazan–Kazan çözümü nasıl kurulur?',
      quizQ: 'Kazan–Kazan çözümünün temel şartı nedir?', quizA: 'Her iki tarafın da dinlenmesi ve ortak kabul edilebilir bir kural belirlenmesi.',
      activity: { name: 'Barış Masası (4 Adımda Çözüm)', duration: '25 Dakika', materials: '4 adımlı kart', steps: ['Sınıfta bir “Barış Masası” köşesi tanıtılır.', 'İki öğrenci örnek bir anlaşmazlığı 4 adımı izleyerek çözer.'] },
      video: { title: 'Bridge (2 dk) — İnatlaşma vs. İş Birliği', q: 'Büyük hayvanlar neden köprüden geçemedi? Küçük hayvanlar nasıl başardı?' }
    },
    {
      id: 'verimli_calisma', icon: '⏰', title: 'Verimli Ders Çalışma, Dikkat ve Zaman Yönetimi', area: 'Akademik Gelişim',
      hook: 'Günde 5 saat masada oturup hiçbir şey anlamamak mı, 90 dakika odaklanıp bitirmek mi?',
      core: ['Aynı gün 20 dk tekrar, unutma eğrisini kırar ve kalıcılığı %80’e çıkarır.', '25 dk odak + 5 dk mola (Pomodoro) beynin dikkatini taze tutar.', 'Hata Defteri: Yapamadığın her soru, sınavda kazanacağın +1 nettir.'],
      scenario: 'Ders çalışırken telefonuna sürekli bildirim geliyor ve 10 dakikada bir bakıyorsun. Bu dikkat hırsızını nasıl durdurursun?',
      quizQ: 'Öğrenilen bir konuyu en kalıcı yapan yöntem hangisidir?', quizA: 'Aynı gün kısa tekrar + kendi cümlelerinle özetleme + çözümlü soru pratiği.',
      activity: { name: '24 Saatlik Zaman Pastam', duration: '25 Dakika', materials: 'A4 kâğıt, renkli kalem', steps: ['24 saatlik daire çizilip uyku, okul, ekran ve ders saatleri boyanır.', 'Ekran süresinden 30 dk ayırıp aynı gün tekrar bloğu planlanır.'] },
      video: { title: 'Zaman Yönetimi & Kavanoz Hikâyesi (3 dk)', q: 'Kavanoza önce büyük taşları koymazsak ne olur? Senin hayatındaki “büyük taşlar” neler?' }
    },
    {
      id: 'motivasyon_hedef', icon: '🎯', title: 'Akademik Özyeterlik, Motivasyon ve Hedef Belirleme', area: 'Akademik Gelişim',
      hook: 'Hedefi olmayan gemiye hiçbir rüzgâr yardım edemez — senin rotan neresi?',
      core: ['Büyük hedefleri küçük, ölçülebilir haftalık adımlara böl (SMART hedef).', 'Başlamak için motivasyon bekleme; 5 dakika başla, motivasyon arkadan gelir!', 'Her gün tamamladığın küçük görevi işaretlemek beyninde başarı hissi üretir.'],
      scenario: 'Matematikten 45 aldın ve “Ben zaten yapamıyorum” demeye başladın. 2 haftalık küçük ve gerçekçi ilk hedefin ne olur?',
      quizQ: 'Ertelemeyi yenmenin en kolay kuralı nedir?', quizA: '5 Dakika Kuralı: Göreve sadece 5 dakika başla ve ilk küçük adımı tamamla.',
      activity: { name: 'Hedef Merdivenim (3 Basamak)', duration: '20 Dakika', materials: 'A4 çalışma kâğıdı', steps: ['En üst basamağa dönem sonu hedefi yazılır.', 'Alt 3 basamağa bu hafta yapılacak somut 3 küçük adım eklenir.'] },
      video: { title: 'Soar (6 dk) — Hayal Et, Dene, Pes Etme', q: 'Kahramanımız planı bozulduğunda neden pes etmedi?' }
    },
    {
      id: 'kariyer_meslek', icon: '🧭', title: 'Kariyer Planlama, Meslek Seçimi ve Üst Öğrenim', area: 'Kariyer Gelişimi',
      hook: '10 yıl sonra sabahları heyecanla uyanacağın meslek hangisi?',
      core: ['Doğru meslek; İlgi + Yetenek + Değerler kesişiminde bulunur.', 'Fen, Anadolu, Proje AİHL, MTAL, Güzel Sanatlar ve Spor Liselerini yakından tanı.', 'OBP (Okul Başarı Puanı) hem LGS yerel yerleştirmede hem YKS’de (+30/+60 puan) çok değerlidir.'],
      scenario: 'Ailen senin doktor olmanı istiyor ama sen yazılım/tasarım alanında çok yeteneklisin. Ailenle bu konuyu nasıl sağlıklı konuşursun?',
      quizQ: 'Meslek seçerken en önemli 3 kriter nedir?', quizA: 'Kendi ilgilerin, güçlü yeteneklerin ve yaşam değerlerin.',
      activity: { name: 'Geleceğin Meslek Kartları & İlgi Haritası', duration: '30 Dakika', materials: 'Meslek kartları / tahta', steps: ['Öğrenciler “Zaman nasıl geçiyor anlamıyorum” dedikleri 3 etkinliği yazar.', 'Bu etkinliklerle eşleşen meslekler ve lise/üniversite yolları birlikte keşfedilir.'] },
      video: { title: 'MEB / EBA Meslek Tanıtım Kısa Videoları (4 dk)', q: 'İzlediğin meslekte seni en çok şaşırtan detay ne oldu?' }
    },
    {
      id: 'teknoloji_bagimlilik', icon: '📵', title: 'Bilinçli Teknoloji, 15 Yaş Sosyal Medya & Dijital Güvenlik', area: 'Sosyal-Duygusal Gelişim',
      hook: 'Telefonu sen mi yönetiyorsun, yoksa o mu seni yönetiyor?',
      core: ['10.10.2026 Yönetmeliği ve 2026/15 Genelgesi: 15 yaş altı sosyal ağ kısıtlaması çocukları dijital risklerden korumak içindir.', 'Beğeni ve takipçi sayısı senin insan olarak değerini asla ölçmez!', 'Uyku saatinden 1 saat önce ekranı kapatmak hafızayı ve dikkati güçlendirir.'],
      scenario: 'İnternette tanımadığın biri oyun içi ödül karşılığında fotoğrafını veya okul adını istiyor. Ne yaparsın?',
      quizQ: 'Dijital dünyada asla paylaşılmaması gereken 3 bilgi nedir?', quizA: 'Ev/okul adresi, şifreler ve özel fotoğraflar.',
      activity: { name: 'Dijital Denge Sözleşmem & Ekran Detoksu', duration: '25 Dakika', materials: 'Sözleşme kartı', steps: ['Öğrenciler günlük ekran sürelerini tahmin edip gerçek süreyle karşılaştırır.', 'Ekran dışı 3 keyifli aktivite (spor, sanat, arkadaş oyunu) seçilir.'] },
      video: { title: 'Dijital Ayak İzi & Güvenli İnternet Animasyonu (3 dk)', q: 'İnternete yüklenen bir içerik neden tamamen silinmeyebilir?' }
    }
  ];

  function generate30Slides(t) {
    return [
      { k: 'SLAYT 1 · KAPAK', t: t.icon + ' ' + t.title, b: [t.hook, 'MEB ÖRGM ' + t.area + ' Öğrenci Sunumu (30 Slayt)', 'Hazırsan bugün birlikte keşfedelim!'] },
      { k: 'SLAYT 2 · MERAK SORUSU', t: 'İlk Soru Senin!', b: [t.hook, 'Sınıfta 30 saniye düşün ve yanındaki arkadaşınla fikrini paylaş.', 'Doğru ya da yanlış cevap yok — önemli olan düşünmek!'] },
      { k: 'SLAYT 3 · TEMEL KAVRAM 1', t: 'Neden Bu Konu Çok Önemli?', b: [t.core[0], 'Bu beceri hem okulda hem arkadaşlıklarında seni bir adım öne taşır.'] },
      { k: 'SLAYT 4 · TEMEL KAVRAM 2', t: 'Altın Kuralı Keşfet', b: [t.core[1], 'Küçük alışkanlıklar her gün tekrarlandığında süper güce dönüşür.'] },
      { k: 'SLAYT 5 · TEMEL KAVRAM 3', t: 'Üçüncü Güçlü Adım', b: [t.core[2], 'Unutma: Bilgi tek başına yetmez, davranışa dönüşünce değer kazanır.'] },
      { k: 'SLAYT 6 · MİNİ QUIZ #1', t: '❓ Sence Hangisi Doğru?', b: [t.quizQ, 'A) Tepkisel ve acele davranmak', 'B) ' + t.quizA, 'C) Hiçbir şey yapmadan beklemek'] },
      { k: 'SLAYT 7 · QUIZ CEVABI', t: '✅ Doğru Cevap: B Şıkkı!', b: [t.quizA, 'Harika! Doğru bilenler alkış — bilmeyenler ise yeni bir şey kazandı!'] },
      { k: 'SLAYT 8 · GERÇEK HAYAT', t: 'Okulda Her Gün Karşılaştığımız Anlar', b: ['Teneffüste, koridorda, derste veya mesajlaşırken bu konuyla her gün karşılaşırız.', 'Farkında olan öğrenci, olayları daha sakin ve akıllıca yönetir.'] },
      { k: 'SLAYT 9 · SEN OLSAN NE YAPARDIN?', t: '🎭 Canlandırma Senaryosu', b: [t.scenario, 'Sınıftan 2 gönüllü seçelim ve çözümü birlikte deneyelim!'] },
      { k: 'SLAYT 10 · BEYNİMİZ NASIL ÇALIŞIR?', t: 'Bilimsel İpucu', b: ['Beynimiz yeni bir alışkanlığı ortalama 21–30 gün düzenli tekrarla otomatikleştirir.', 'İlk günlerde zorlanmak tamamen normaldir; pratik yaptıkça kolaylaşır.'] },
      { k: 'SLAYT 11 · YAPILACAKLAR #1', t: '✅ Güçlü Öğrencinin 1. Alışkanlığı', b: ['Kendini ve duygularını dürüstçe fark et.', 'Küçük bir adım bile hiç adım atmamaktan iyidir.'] },
      { k: 'SLAYT 12 · YAPILACAKLAR #2', t: '✅ Güçlü Öğrencinin 2. Alışkanlığı', b: ['Başkalarının sınırlarına saygı göster, kendi sınırlarını da nazikçe koru.', 'İletişimde suçlamak yerine “Ben dili” kullan.'] },
      { k: 'SLAYT 13 · YAPILACAKLAR #3', t: '✅ Güçlü Öğrencinin 3. Alışkanlığı', b: ['Zorlandığın anlarda içine kapanmak yerine öğretmeninden veya PDR servisinden destek iste.', 'Yardım istemek zayıflık değil, akıllı bir stratejidir.'] },
      { k: 'SLAYT 14 · KAÇINILACAKLAR', t: '⚠️ Dikkat! Bu 3 Tuzağa Düşme', b: ['1) Kendini sürekli başkalarıyla kıyaslamak.', '2) “Ben zaten yapamam” diyerek baştan vazgeçmek.', '3) Öfke veya heyecan anında düşünmeden tepki vermek.'] },
      { k: 'SLAYT 15 · 30 SANİYE MOLA!', t: '🌬️ Mini Nefes & Esneme Molası', b: ['Herkes dik otursun! Omuzlarını geriye doğru 3 kez çevir.', '4 saniye derin nefes al → 4 saniye tut → 4 saniye ver.', 'Harika! Şimdi ikinci yarıya daha zinde devam ediyoruz!'] },
      { k: 'SLAYT 16 · AİLE VE EV', t: '🏠 Evde Nasıl Uygulayabilirsin?', b: ['Bugün öğrendiğin en az 1 kuralı akşam ailene anlat.', 'Evde ekransız 15 dakikalık sohbet bağları güçlendirir.'] },
      { k: 'SLAYT 17 · ARKADAŞLIK', t: '👥 Arkadaş İlişkilerinde Fark Yarat', b: ['İyi bir arkadaş sadece eğlenirken değil, zor günde de yanında durandır.', 'Saygı, dinleme ve dürüstlük gerçek dostluğun temelidir.'] },
      { k: 'SLAYT 18 · DİJİTAL DÜNYA', t: '📱 Ekran Başında da Aynı Kurallar Geçerli', b: ['Yüz yüze söyleyemeyeceğin bir sözü mesajla veya yorumla da yazma.', 'Beğeni sayısı senin gerçek değerini asla belirlemez.'] },
      { k: 'SLAYT 19 · MİNİ QUIZ #2', t: '❓ Doğru mu, Yanlış mı?', b: ['“Hata yapmak başarısız olduğum anlamına gelir.” — Doğru mu, Yanlış mı?', 'Cevap: YANLIŞ! Hata, doğruya giden yolda en değerli ipucudur.'] },
      { k: 'SLAYT 20 · KENDİNİ TEST ET', t: '🪞 1–5 Arası Kendine Puan Ver', b: ['Bu konuda şu an kendini 1 (yeni başlıyorum) ile 5 (çok iyiyim) arasında nerede görüyorsun?', 'Bir ay sonra bu puanı +1 artırmak için ne yapacaksın?'] },
      { k: 'SLAYT 21 · SINIF ETKİNLİĞİ', t: '🎲 Derste Uygulama Zamanı: ' + t.activity.name, b: ['Süre: ' + t.activity.duration + ' · Materyal: ' + t.activity.materials, t.activity.steps[0]] },
      { k: 'SLAYT 22 · ETKİNLİK ADIMLARI', t: '📋 Nasıl Oynuyoruz?', b: t.activity.steps },
      { k: 'SLAYT 23 · VİDEO ZAMANI', t: '🎬 Kısa Film / Video Önerisi', b: [t.video.title, 'İzlerken şu soruyu aklında tut: ' + t.video.q] },
      { k: 'SLAYT 24 · FİLM TARTIŞMASI', t: '💬 Film Bitti — Şimdi Konuşalım!', b: [t.video.q, 'Kahramanın yerinde sen olsaydın farklı ne yapardın?'] },
      { k: 'SLAYT 25 · 7 GÜNLÜK MEYDAN OKUMA', t: '🔥 Haftalık Görev Kartı', b: ['Pazartesi–Pazar her gün bu konuda 1 küçük davranış uygula.', 'Her akşam defterine küçük bir ✅ işareti koy!'] },
      { k: 'SLAYT 26 · GÜÇLÜ CÜMLELER', t: '💬 Aklında Tutacağın 3 Güçlü Cümle', b: ['“Henüz öğreniyorum, pratik yaptıkça gelişeceğim.”', '“Duygumu fark ediyorum ve sakin tepkiyi seçiyorum.”', '“Sınırlarıma ve arkadaşlarıma saygı duyuyorum.”'] },
      { k: 'SLAYT 27 · KİMDEN DESTEK ALABİLİRSİN?', t: '🆘 Yalnız Değilsin!', b: ['Sınıf / Branş Öğretmenin', 'Okul Rehberlik ve Psikolojik Danışma (PDR) Servisi', 'Ailen ve güvendiğin yetişkinler'] },
      { k: 'SLAYT 28 · ÖZET TABLO', t: '📌 Bugünün 3 Ana Mesajı', b: t.core },
      { k: 'SLAYT 29 · KENDİNE SÖZ VER', t: '✍️ Tek Cümlelik Sözüm', b: ['Bugünden itibaren uygulayacağın TEK bir küçük adımı seç ve içinden tekrarla.', 'Küçük adımlar büyük başarıların başlangıcıdır!'] },
      { k: 'SLAYT 30 · KAPANIŞ & ROZET', t: '🏆 Tebrikler! 30 Slaytı Tamamladın!', b: ['Bu sunumun özeti ve etkinlikleri için Okul PDR Bültenini inceleyebilirsin.', 'KapsaRota · Okul PDR Servisi · Harika bir gün dileriz!'] }
    ];
  }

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
          '<h2 style="margin:0;color:#481332;font-size:20px;">🎓 30 Slaytlık Renkli Öğrenci Sunumları, Sınıf İçi Etkinlikler, Okul Bülteni &amp; Videolar</h2>' +
          '<div style="font-size:13px;color:#5c5161;">MEB ÖRGM Hedef Listesi (10 Tema × 30 Slayt = 300 Etkileşimli Slayt) — Quiz, senaryo, nefes molası ve tam ekran!</div>' +
        '</div>' +
        '<select id="krStuGradeSel" style="padding:7px 11px;border:1.5px solid #d9c3d1;border-radius:10px;font-size:13px;font-weight:700;color:#481332;">' +
          '<option value="Okul Öncesi">🎈 Okul Öncesi</option>' +
          '<option value="İlkokul">🎒 İlkokul (1–4)</option>' +
          '<option value="Ortaokul" selected>📘 Ortaokul (5–8)</option>' +
          '<option value="Lise">🎓 Lise (9–12)</option>' +
        '</select>' +
      '</div>' +
      '<div id="krModTabs" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px;">' +
        THEMES.map(function (m, i) {
          return '<button type="button" class="pill' + (i === 0 ? ' active' : '') + '" data-mi="' + i + '">' + m.icon + ' ' + esc(m.title) + ' (30)</button>';
        }).join('') +
      '</div>' +
      '<div id="krStuStage" style="border-radius:16px;padding:24px;color:#fff;margin-bottom:10px;box-shadow:0 12px 30px rgba(15,23,42,.16);"></div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">' +
        '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' +
          '<button type="button" id="krPrevSl" class="btn sec" style="cursor:pointer;">← Önceki</button>' +
          '<button type="button" id="krNextSl" class="btn" style="cursor:pointer;">Sonraki →</button>' +
          '<select id="krJumpSl" style="padding:7px 9px;border:1px solid #d9c3d1;border-radius:8px;font-size:12.5px;font-weight:700;color:#481332;"></select>' +
        '</div>' +
        '<button type="button" id="krFullSl" class="btn sec" style="cursor:pointer;">🖥️ Akıllı Tahta Tam Ekran</button>' +
      '</div>' +
      '<div id="krActVidGrid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:12px;margin-bottom:16px;"></div>' +
      '<div style="background:#faeef4;border:1.5px solid #e4c7d8;border-radius:14px;padding:14px 16px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:6px;">' +
          '<strong style="color:#481332;font-size:15px;">📰 Öğrenci &amp; Öğretmen Okul Bülteni / Gazetesi Üreticisi (A4 &amp; Word .docx)</strong>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<input id="krBulSchool" placeholder="Okul Adı (ör. Atatürk Ortaokulu)" style="padding:6px 10px;border:1px solid #d9c3d1;border-radius:8px;font-size:12.5px;" />' +
            '<button type="button" id="krBulPrint" class="btn" style="cursor:pointer;padding:6px 12px;font-size:12.5px;">🖨️ A4 Gazete / Bülten Yazdır</button>' +
            '<button type="button" id="krBulDocx" class="btn sec" style="cursor:pointer;padding:6px 12px;font-size:12.5px;">📄 Word (.docx) İndir</button>' +
          '</div>' +
        '</div>' +
        '<div style="font-size:12.5px;color:#5c5161;">Seçili konu, kademe, sınıf içi etkinlik ve video tartışma sorularını tek tıkla renkli A4 Okul PDR Bülteni / Gazetesi olarak basabilirsiniz.</div>' +
      '</div>';

    main.insertBefore(hub, main.firstChild);

    function renderModule() {
      const m = THEMES[activeModIdx];
      const slides = generate30Slides(m);
      const grade = document.getElementById('krStuGradeSel').value;
      slideIdx = (slideIdx + slides.length) % slides.length;
      const sl = slides[slideIdx];
      const bg = PALETTES[(activeModIdx + slideIdx) % PALETTES.length];
      const pct = Math.round(((slideIdx + 1) / slides.length) * 100);

      const jump = document.getElementById('krJumpSl');
      if (jump.options.length !== slides.length) {
        jump.innerHTML = slides.map(function (s, i) { return '<option value="' + i + '">Slayt ' + (i + 1) + ' / ' + slides.length + '</option>'; }).join('');
      }
      jump.value = String(slideIdx);

      const stage = document.getElementById('krStuStage');
      stage.style.background = bg;
      stage.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">' +
          '<span style="background:rgba(255,255,255,.22);padding:4px 12px;border-radius:999px;font-size:12px;font-weight:800;">' + m.icon + ' ' + esc(sl.k) + ' · ' + esc(grade) + '</span>' +
          '<span style="font-size:12.5px;font-weight:800;opacity:.92;">Slayt ' + (slideIdx + 1) + ' / ' + slides.length + '</span>' +
        '</div>' +
        '<h3 style="margin:0 0 14px;font-size:24px;line-height:1.3;font-weight:900;text-shadow:0 2px 8px rgba(0,0,0,.18);">' + esc(sl.t) + '</h3>' +
        '<div style="display:grid;gap:9px;margin-bottom:14px;">' +
          sl.b.map(function (pt, idx) {
            return '<div style="display:flex;gap:10px;align-items:flex-start;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.28);border-radius:11px;padding:11px 14px;font-size:15px;line-height:1.5;">' +
              '<span style="flex:0 0 26px;height:26px;border-radius:999px;background:#fff;color:#481332;font-weight:900;font-size:13px;display:inline-flex;align-items:center;justify-content:center;">' + (idx + 1) + '</span>' +
              '<span>' + esc(pt) + '</span></div>';
          }).join('') +
        '</div>' +
        '<div style="height:7px;background:rgba(255,255,255,.24);border-radius:999px;overflow:hidden;"><div style="height:100%;width:' + pct + '%;background:#ffdca8;transition:width .2s;"></div></div>';

      document.getElementById('krActVidGrid').innerHTML =
        '<div style="background:#fffcfd;border:1.5px solid #e8dce4;border-top:4px solid #761c4c;border-radius:12px;padding:14px;">' +
          '<strong style="color:#481332;font-size:14.5px;display:block;margin-bottom:6px;">🎲 Sınıf İçi Etkinlik: ' + esc(m.activity.name) + '</strong>' +
          '<div style="font-size:12px;color:#761c4c;font-weight:700;margin-bottom:6px;">⏱️ ' + esc(m.activity.duration) + ' · 🧰 ' + esc(m.activity.materials) + '</div>' +
          '<ol style="margin:0;padding-left:18px;font-size:13px;color:#334155;">' + m.activity.steps.map(function (st) { return '<li style="margin-bottom:4px;">' + esc(st) + '</li>'; }).join('') + '</ol>' +
        '</div>' +
        '<div style="background:#fffcfd;border:1.5px solid #e8dce4;border-top:4px solid #2563eb;border-radius:12px;padding:14px;">' +
          '<strong style="color:#1e3a8a;font-size:14.5px;display:block;margin-bottom:6px;">🎬 Derste İzletilebilecek Video / Kısa Film</strong>' +
          '<div style="font-size:13.5px;font-weight:700;color:#0f172a;margin-bottom:6px;">' + esc(m.video.title) + '</div>' +
          '<div style="font-size:13px;color:#334155;background:#eff6ff;border-radius:8px;padding:9px 11px;"><strong>Tartışma Sorusu:</strong> ' + esc(m.video.q) + '</div>' +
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
    document.getElementById('krJumpSl').addEventListener('change', function (e) { slideIdx = Number(e.target.value) || 0; renderModule(); });
    document.getElementById('krFullSl').addEventListener('click', function () {
      const st = document.getElementById('krStuStage');
      if (document.fullscreenElement) document.exitFullscreen();
      else if (st && st.requestFullscreen) st.requestFullscreen();
    });

    function buildBulletinHtml() {
      const m = THEMES[activeModIdx];
      const grade = document.getElementById('krStuGradeSel').value;
      const sc = (document.getElementById('krBulSchool').value || '').trim() || 'Okul Rehberlik ve Psikolojik Danışma Servisi';
      return '<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>Okul PDR Bülteni & Gazetesi</title>' +
        '<style>@page{size:A4;margin:12mm;}body{font:12.5px/1.55 "Segoe UI",system-ui,sans-serif;color:#1e293b;margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact;}.head{background:linear-gradient(135deg,#481332,#761c4c);color:#fff;padding:16px 20px;border-radius:12px;margin-bottom:12px;}.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;}.box{border:1.5px solid #e4c7d8;border-radius:10px;padding:12px;background:#fffcfd;}</style></head><body>' +
        '<div class="head"><div style="font-size:11px;font-weight:700;opacity:.9;">' + esc(sc) + ' · ' + esc(grade) + ' · ' + new Date().toLocaleDateString('tr-TR') + '</div><h1 style="margin:4px 0 0;font-size:20px;">📰 OKUL PDR BÜLTENİ &amp; GAZETESİ: ' + esc(m.title) + '</h1></div>' +
        '<div class="grid">' +
          '<div class="box"><h2 style="margin:0 0 6px;font-size:14px;color:#481332;">🎓 Öğrenci Köşesi · Temel Mesajlar</h2><ul>' + m.core.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul></div>' +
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
