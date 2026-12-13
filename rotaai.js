(() => {
'use strict';

const LIB = {
  "BEP Akademi": [
    ["Okuduğunu anlama", "Kısa metindeki açık bilgileri ve ana düşünceyi belirleme", "Model okuma, sesli düşünme, satır kılavuzu, işaretleme ve kademeli ipucuyla soru yanıtlama", "Düzeye uygun kısa metin, satır kılavuzu, görsel sıralama kartı", "5 sorudan en az 4 doğru; iki ardışık haftalık yoklamada"],
    ["Temel matematik", "Somut nesnelerle sayı ve işlem ilişkisini kurma, eldeli işlem ve tek işlemli problem çözme", "Somut–görsel–sembolik basamakları izleyerek renkli basamak tablosuyla işlem çözme", "Onluk bloklar, sayı doğrusu, renkli basamak tablosu", "10 örnekten en az 8 doğru; bağımsızlık düzeyi kaydedilir"],
    ["Bağımsız çalışma", "Bir görevi başlangıçtan bitişe uygun sırayla yürütme", "Görev analizi, görsel kontrol listesi, zamanlayıcı ve ipucunu azaltma", "Üç adımlı görev kartı ve kontrol çizelgesi", "4 adımlı görevin en az 3 adımını bağımsız tamamlar"],
    ["İletişim becerileri", "İhtiyacını erişilebilir bir iletişim biçimiyle ifade etme", "Seçim sunma, model olma ve doğal ortamda iletişim fırsatları oluşturma", "Seçim kartı, uygun alternatif iletişim araçları", "5 doğal fırsattan 4’ünde işlevsel iletişim"],
    ["DEHB odak ve görev takibi", "10–15 dakikalık odak bloklarında dikkati sürdürerek görevi tamamlama", "Görevi mini parçalara bölme, 90 sn yapılandırılmış hareket molası ve anında somut geri bildirim", "Görsel zamanlayıcı, 3 maddelik görev şeridi", "Haftalık 5 oturumun en az 4’ünde görevi bağımsız tamamlar"],
    ["Otizm (OSB) geçiş ve yardım isteme", "Ders ve etkinlik geçişlerini görsel çizelgeyle tamamlama ve zorlandığında yardım kartı kullanma", "2 dakika önceden sakin geçiş uyarısı, görsel günlük çizelge ve yardım/mola kartı modellemesi", "Görsel günlük akış şeridi, yardım isteme kartı", "Günlük 5 geçişin en az 4’ünü iki ardışık haftada bağımsız tamamlar"],
    ["Özel yetenekliler (ZEP) zenginleştirme", "Temel kazanım sonrası derinleştirme, araştırma ve üst düzey problem çözme", "Disiplinler arası proje seçimi, açık uçlu araştırma görevi ve ürün/portfolyo sunumu", "Araştırma rehberi, proje değerlendirme rubriği", "Seçilen zenginleştirme ürününü belirlenen ölçütlerle sunar"]
  ],
  "Danışmanlık tedbiri": [
    ["Sınav kaygısı", "Sınav öncesi zorlanmayı fark etme ve uygulanabilir baş etme yolları seçme", "Kaygı döngüsünü tanıtma, işlevsel düşünceyi deneme, turlama provası ve çalışma planı", "Duygu termometresi, düşünce–duygu–davranış çizelgesi", "Öğrenci örnek durumda iki baş etme stratejisi seçer ve prova eder"],
    ["Akran ilişkileri ve zorbalığı önleme", "Saygılı iletişim, sınır koyma ve güvenli yardım isteme becerileri geliştirme", "Ben dili, sıra alma, reddetme ve yardım isteme rol oyunları", "Örnek olay kartları, iletişim senaryoları", "Üç rol oyunundan ikisinde güvenli iletişim seçeneği"],
    ["Öfke yönetimi ve dürtü kontrolü", "Öfkenin bedensel sinyallerini fark edip fiziksel tepki vermeden sakinleşme becerisi kullanma", "Öfke haritası (ABC), Dur-Düşün-Seç adımları, 4-4-4 nefes ve soğuma kartı provası", "Öfke termometresi, sakinleşme seçenekleri kartı", "4 haftalık izlemede fiziksel çatışmanın sıfıra inmesi ve sakinleşme tekniği kullanımı"],
    ["Aile içi iletişim ve güvenli rutin", "Bakım verenlerle şiddetsiz iletişim ve çocuk için öngörülebilir günlük rutin oluşturma", "Olumlu ebeveynlik müşavirliği, günde 15 dk ekransız ortak zaman ve akşam rutini planı", "Haftalık aile rutin takvimi, duygu paylaşım kartı", "Haftada en az 4 gün olumlu ortak rutin ve 8/10 güvenlik öz-değerlendirmesi"],
    ["Akran baskısına hayır diyebilme", "Riskli durumlarda sonuçları değerlendirip güvenli hayır deme ve ortamdan ayrılma", "Karar terazisi analizi, 3 hayır deme cümlesi provası ve aileyle şeffaf saat anlaşması", "Karar terazisi formu, senaryo kartları", "Haftalık aile anlaşmasına en az 6/7 gün uyum ve karar öz-güveni artışı"],
    ["Duygu düzenleme", "Duyguları tanıma ve sakinleşme seçeneklerini kullanma", "Duygu adlandırma, beden işaretlerini fark etme, mola ve nefes çalışmasını gönüllü deneme", "Duygu kartları, sakinleşme seçenekleri listesi", "İki örnek durumda duygu ve güvenli baş etme seçeneğini eşleştirir"],
    ["Okula uyum", "Okul rutinlerini tanıma ve destek kaynaklarını kullanma", "Okul haritası, güvenilir yetişkin belirleme, günlük rutin ve küçük hedefler", "Görsel rutin çizelgesi, destek haritası", "Kurgusal durumda iki destek kaynağı ve bir rutin adımı belirler"]
  ],
  "Eğitim tedbiri": [
    ["Kronik devamsızlık ve okula erişim", "Okula devam engellerini belirleyip haftalık düzenli devam (%90+) sağlama", "Sabah sıcak karşılama, aileyle ulaşım/rutin planı ve aynı gün destekleyici devam takibi", "e-Okul devam izleme çizelgesi, sabah rutin kartı", "Haftalık devamın 4/5 ve 5/5 güne ulaşması"],
    ["Akademik beceri ve İYEP telafisi", "Devamsızlık sonrası oluşan ön koşul öğrenme boşluklarını kapatma", "Kısa başlangıç ölçümü, en temel 4 kazanımın seçimi, İYEP/DYK yönlendirmesi ve geri bildirim", "Seviyelendirilmiş çalışma sayfaları, konu takip çizelgesi", "Başlangıç ve 4. hafta ölçümünde belirlenen 4 temel konunun tamamlanması"],
    ["Okul terki riski ve mesleki yönlendirme", "Örgün veya mesleki eğitim (MESEM/kurs) yolunda kesintisiz eğitime devam etme", "İlgi-yetenek görüşmesi, 3 eğitim seçeneğini karşılaştırma ve kurum destek başvuruları", "Kariyer seçenek tablosu, bireysel eylem planı", "Eğitim yolunun netleşmesi ve 4 hafta %90+ düzenli katılım"],
    ["Eğitime yeniden katılım", "Eğitim rutinine aşamalı ve güvenli katılımı planlama", "İlgili okul birimleriyle koordinasyon, ulaşılabilir haftalık hedef ve engel çözme", "Haftalık geçiş planı, görev çizelgesi", "Belirlenen hedefler haftalık olarak gözden geçirilir"]
  ],
  "Psikolojik danışma": [
    ["Problem çözme", "Bir güçlüğü tanımlama, seçenek üretme ve sonucu değerlendirme", "Kurgusal problem üzerinde seçenek–sonuç tablosu, modelleme ve prova", "Problem çözme basamak kartı", "Örnek bir sorun için iki seçenek ve gerekçe üretir"],
    ["Kendini ifade etme", "Düşünce, duygu ve ihtiyaçlarını saygılı biçimde ifade etme", "Gönüllü paylaşım, ben dili ve dinleme rol oyunu", "İletişim kartları, kısa örnek senaryolar", "Bir örnek durumda ben dili kullanır"],
    ["Güçlü yönleri fark etme", "İlgi alanı, beceri ve destek kaynaklarını fark etme", "Güçlü yön envanteri, somut örnek oluşturma, küçük ulaşılabilir hedef", "Güçlü yön kartı ve hedef çizelgesi", "İki güçlü yön ve bir uygulanabilir hedef belirler"]
  ],
  "Eğitim koçluğu": [
    ["LGS hazırlık", "Ders bazlı eksikleri önceliklendirerek düzenli çalışma rutini oluşturma", "Deneme analizi, konu eksiği listesi, kısa konu tekrarı ve aralıklı soru çözümü", "Haftalık çizelge, yanlış soru defteri", "Haftalık net eğilimi, tamamlanan görevler ve tekrar edilen yanlışlar"],
    ["YKS hazırlık", "TYT/AYT çalışma dengesini mevcut düzeye göre düzenleme", "Temel konu taraması, hedefe göre ders dağılımı, zamanlı soru denemesi", "Konu takip tablosu ve deneme çizelgesi", "Ders bazında net ve süre eğilimleri karşılaştırılır"],
    ["KPSS hazırlık", "Sürdürülebilir konu tekrar ve soru çözüm planı geliştirme", "Konu haritası, aralıklı tekrar, süreli soru setleri ve hata sınıflandırması", "Haftalık plan ve hata günlüğü", "Plan uyumu ve deneme sonuçlarındaki eğilim değerlendirilir"],
    ["Çalışma alışkanlığı ve erteleme", "Küçük ve sürdürülebilir 25 dakikalık odak bloklarıyla çalışma rutini oluşturma", "Mükemmeliyetçi düşünceyi esnetme, 2×25 dk odak bloku ve tek satırlık hata günlüğü", "Zamanlayıcı ve çalışma günlüğü", "Haftalık 10 blokun en az 8’inin tamamlanması"]
  ],
  "Evrak robotu": [
    ["Faaliyet planı", "Planlanan mesleki faaliyeti amaç, görev ve zaman açısından tanımlama", "Faaliyet başlığı, hedef grup, sorumlular, hazırlık ve değerlendirme alanlarını doldurma", "Plan şablonu ve kontrol listesi", "Tarih, sorumlu ve değerlendirme ölçütü doğrulanır"],
    ["Toplantı tutanağı", "Gerçekte yapılan toplantının kararlarını doğrulanabilir biçimde kaydetme", "Gündem, katılımcı, görüşülen konular ve alınan kararları gerçek kayıtla karşılaştırma", "Boş tutanak şablonu ve imza alanları", "Gerçekleşen kararlar, görev ve süreler teyit edilir"],
    ["Faaliyet raporu", "Gerçekleşen çalışmaları kanıta dayalı biçimde raporlama", "Planlanan ve gerçekleşen faaliyetleri ayırma, kaynakları ve sonucu belirtme", "Rapor şablonu, faaliyet kanıt listesi", "Gerçek veri ve sayılar kontrol edilir; eksikler boş bırakılır"]
  ],
  "Veli akademisi": [
    ["Dijital denge ve ekran süresi", "Aile içinde ekran kullanımı hakkında ortak ve uygulanabilir rutinler geliştirme", "Yargılamadan görüşme, ortak kurallar, yatmadan 45 dk önce ekransız alan ve yetişkin modelleme", "Aile medya planı ve örnek rutin", "Aile bir ortak kural ve bir ekran dışı etkinlik belirler"],
    ["Olumlu iletişim", "Dinleme ve açık iletişimi destekleyen aile davranışları geliştirme", "Etkin dinleme, duyguyu adlandırma, somut takdir ve ortak problem çözme", "Örnek diyalog kartları", "Veli bir etkin dinleme ve bir yapıcı geri bildirim örneği üretir"],
    ["Sınav dönemi desteği", "Sonuç baskısı yerine çaba ve düzeni destekleyen iletişim kurma", "Gerçekçi beklenti, dinlenme, süreç odaklı geri bildirim ve destek kaynakları", "Haftalık aile destek planı", "Veli uygulanabilir iki destek davranışı belirler"],
    ["BEP ve RAM sürecini anlama", "RAM değerlendirmesi ve BEP’in etiket değil yasal destek hakkı olduğunu kavrama", "Süreci sade dille anlatma, soru-cevap ve okul-aile ortak hedef belirleme", "BEP aile bilgilendirme özeti", "Veli süreç adımlarını ve okul içi destek haklarını netleştirir"],
    ["Akran zorbalığında veli iş birliği", "Suçlayıcı dil yerine çocuğun güvenliğini ve sağlıklı iletişimini destekleyen okul-aile adımları", "Empatik dinleme, okul bildirim kanallarını netleştirme ve evde destekleyici sohbet", "Okul-aile görüşme özet formu", "Okul ve ev için karşılıklı 2 somut güvenlik adımı belirlenir"]
  ],
  "Mesleki gelişim": [
    ["Kaynaştırma ve uyarlama", "Ders etkinliklerine erişimi artıran öğretim ve sınav uyarlamaları planlama", "Öğrenme hedefini koruyarak materyal, sunum, yanıt biçimi ve süreyi uyarlama", "Ders planı ve uyarlama kontrol listesi", "Uyarlama ile hedef arasındaki uyum ekipçe incelenir"],
    ["Sınıf yönetimi", "Öngörülebilir ve olumlu sınıf rutinleri geliştirme", "Açık kural öğretimi, olumlu geri bildirim, önleyici çevre düzenlemesi", "Görsel rutin ve davranış gözlem formu", "Rutin uygulama ve katılım göstergeleri izlenir"],
    ["Meslektaş iş birliği", "Ortak eğitim hedeflerini ve sorumlulukları netleştirme", "Ortak planlama, vaka dışı örnek paylaşımı ve düzenli kısa değerlendirme", "Görev dağılımı ve toplantı gündemi", "Sorumluluk ve izleme tarihi yazılı olarak belirlenir"]
  ],
  "Kariyer planlama": [
    ["Mesleki ilgi", "İlgi, beceri ve değerlerini mesleki seçeneklerle ilişkilendirme", "İlgi alanı kartları, meslek araştırması, artı–eksi karşılaştırması", "Meslek araştırma formu", "Üç meslek seçeneği için birer araştırma sorusu oluşturur"],
    ["Lise alan seçimi", "Eğitim yolu seçeneklerini kendi hedefleriyle karşılaştırma", "Alanların dersleri ve öğrenme koşullarını araştırma, seçenek tablosu", "Karşılaştırma çizelgesi ve güncel resmî kaynaklar", "İki seçeneğin gerekçeli karşılaştırmasını yapar"],
    ["Üniversite tercihi", "Tercih öncesi bilgi toplama ve gerçekçi seçenek oluşturma", "İlgi, koşul, bütçe ve program içeriklerini karşılaştırma; güncel kılavuz kontrolü", "Tercih çalışma tablosu", "Her seçenek için koşul ve kaynak doğrulanır"]
  ],
  "Sınıf rehberliği": [
    ["Akran nezaketi", "Sınıfta saygılı ve kapsayıcı iletişimi güçlendirme", "Kısa örnek olay, iş birliği oyunu ve ortak sınıf ilkeleri", "Senaryo kartları ve sınıf afişi", "Öğrenciler iki nezaket davranışını örnekler"],
    ["Güvenli yardım isteme", "Güvenilir yetişkin ve yardım yollarını tanıma", "Kurgusal güvenli/güvensiz durum kartları, destek haritası ve yardım isteme provası", "Destek haritası ve rol kartı", "Kurgusal durumda güvenilir bir yetişkin ve yardım yolu belirler"],
    ["Zaman yönetimi", "Günlük sorumlulukları planlayıp önceliklendirme", "Örnek haftalık çizelge, öncelik sıralama ve küçük hedefler", "Plan şablonu ve görev kartları", "Öğrenci örnek bir gün için üç öncelik belirler"]
  ]
};

const M = Object.keys(LIB);
const QUICK_PICKS = [
  { label: "BEP Okuma", mod: "BEP Akademi", idx: 0 },
  { label: "DEHB / Odak", mod: "BEP Akademi", idx: 4 },
  { label: "Özel Yetenek (ZEP)", mod: "BEP Akademi", idx: 6 },
  { label: "Öfke Yönetimi", mod: "Danışmanlık tedbiri", idx: 2 },
  { label: "Devamsızlık", mod: "Eğitim tedbiri", idx: 0 },
  { label: "Veli & RAM", mod: "Veli akademisi", idx: 3 }
];

const STAGES = [
  ['Tanışma ve çerçeve', 'Gönüllü katılımı, çalışma amacını ve sınırlarını yaşa uygun biçimde açıklayın. Önceki bilgiyi açık uçlu ve yargılamayan sorularla yoklayın.'],
  ['Başlangıç değerlendirmesi', 'Bir örnek durumla başlangıç becerisini gözlemlemek üzere ölçüt belirleyin. Gerçek sonuç yoksa alanı boş bırakın.'],
  ['Bilgilendirme ve model', 'Hedef beceriyi kısa, anlaşılır bir model ve örnekle tanıtın. Katılımcının modeli kendi sözüyle özetlemesine fırsat verin.'],
  ['Yönlendirmeli uygulama', 'Örnek etkinliği küçük adımlara ayırın; ihtiyaç halinde görsel veya sözel destek sunup zamanla azaltın.'],
  ['Alternatif stratejiler', 'Farklı bir kurgusal durum üzerinden iki uygulanabilir seçenek üretin ve sonuçlarını karşılaştırın.'],
  ['Bağımsız prova', 'Katılımcının seçtiği stratejiyi güvenli bir örnek senaryoda denemesine olanak verin; yardım isteme seçeneğini hatırlatın.'],
  ['Genelleme', 'Öğrenilen beceriyi ikinci bir örnek ortama uyarlayın. Ev veya okul için küçük, gerçekçi bir izleme görevi planlayın.'],
  ['Ara izleme', 'Başlangıç ölçütünü yeniden ele alın. İlerleme varsa somut gözlemle, yoksa gerekli uyarlamayla kaydedilmesini planlayın.'],
  ['Güçlükleri ele alma', 'Örnek uygulamada zorlayıcı olabilecek engelleri belirleyin; görevi basitleştirme, destek veya mola seçeneklerini tartışın.'],
  ['İş birliği', 'Gerekli ve yetkili paydaşlarla iş birliği için görev ve iletişim sınırlarını tasarlayın; hassas veri paylaşmayın.'],
  ['Pekiştirme', 'Kazanılan beceriyi kısa tekrar ve farklı bir uygulama ile pekiştirin; sürece yönelik geri bildirim tasarlayın.'],
  ['Sürdürülebilirlik', 'Bağımsız uygulama için kısa kontrol listesi ve takip aralığı oluşturun.'],
  ['Transfer provası', 'Yeni bir örnek ortamda kazanımın nasıl kullanılacağını canlandırın; gerekli desteği belirleyin.'],
  ['Öz değerlendirme', 'Katılımcının neyi öğrendiğini, hangi desteğe ihtiyaç duyduğunu ve bir sonraki küçük hedefini belirlemesini destekleyin.'],
  ['Son izleme hazırlığı', 'Başlangıç ve izleme ölçütlerinin tutarlılığını gözden geçirin; yapılmamış gözlem veya sonuç yazmayın.'],
  ['Kapanış ve takip', 'Kazanımları planlanan ölçütle değerlendirmeye hazırlanın; sürdürme hedefleri, destek kaynakları ve takip tarihini tasarlayın.']
];

const gradeText = {
  'Okul öncesi': 'Görsel, oyun temelli ve kısa yönergeler kullanın.',
  'İlkokul': 'Somut örnekler, kısa yönergeler ve modelleme kullanın.',
  'Ortaokul': 'Yaşa uygun örnekler ve basamaklandırılmış uygulamalar kullanın.',
  'Lise': 'Seçim yapma, bağımsız düşünme ve gerçekçi hedefleri destekleyin.',
  'Yetişkin / öğretmen / veli': 'Gündelik yaşam veya mesleki örnekler ve iş birliği odaklı uygulamalar kullanın.'
};

function generate(module, idx, grade, detail, count) {
  if (!Object.hasOwn(LIB, module) || !LIB[module][idx] || !Object.hasOwn(gradeText, grade) || !['Kısa', 'Ayrıntılı'].includes(detail) || ![8, 12, 16].includes(count)) {
    throw Error('Geçersiz seçim');
  }
  const [topic, goal, action, materials, measure] = LIB[module][idx];
  const lines = [
    `KAPSAROTA ŞABLON BULUCU · ${module.toLocaleUpperCase('tr-TR')}`,
    `Konu: ${topic}`,
    `Düzey: ${grade}`,
    'Kurgusal örnek / düzenlenebilir taslak — gerçekleşmiş çalışma kaydı değildir.',
    '',
    `GENEL AMAÇ\n${goal}.`,
    `YÖNTEM VE MATERYAL\n${action}. Materyal: ${materials}.`,
    `UYARLAMA\n${gradeText[grade]}`,
    `İZLEME ÖLÇÜTÜ\n${measure}.`
  ];
  if (detail === 'Ayrıntılı') {
    lines.push('', 'BAŞLANGIÇ VE PLANLAMA\nBaşlangıç düzeyini [tarih] tarihinde uygun yöntemle belirlemek üzere plan yapın. Hedefi, kişinin ihtiyaçlarına, erişilebilirlik koşullarına ve ilgili ekip kararlarına göre uyarlayın. Süre ve sorumluları [süre] ve [sorumlu] alanlarına yazın.');
    if (module === 'BEP Akademi') {
      lines.push(`UZUN DÖNEMLİ AMAÇ\nBelirlenen eğitim dönemi içinde ${goal.toLocaleLowerCase('tr-TR')}.\n\nKISA DÖNEMLİ AMAÇLAR\n1. Model sunulduğunda hedef becerinin ilk adımını gerçekleştirir.\n2. Azaltılmış ipucu ile beceriyi örnek etkinlikte uygular.\n3. Farklı bir örnekte belirlenen ölçüte uygun bağımsız performans gösterir.\n\nÖĞRETİM VE VERİ TOPLAMA\n${action}. ${measure}. Gerçek başlangıç performansı ve dönem süresi ekipçe belirlenir.`);
    } else if (module === 'Danışmanlık tedbiri' || module === 'Eğitim tedbiri' || module === 'Psikolojik danışma') {
      const ids = count === 8 ? [0, 1, 2, 3, 5, 6, 7, 15] : count === 12 ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 15] : STAGES.map((_, i) => i);
      lines.push(`${count} OTURUMLUK ÖRNEK AKIŞ`);
      ids.forEach((id, i) => {
        const [title, body] = STAGES[id];
        const task = id === 0 ? `Konu: ${topic}.` : (id === 1 || id === 7 || id === 14 || id === 15) ? `İzleme: ${measure}.` : id === 9 ? 'Sorumlular ve iletişim: [yetkili paydaşlar].' : (id === 11 || id === 13) ? `Hedef: ${goal}.` : `Konuya özgü çalışma: ${action}.`;
        lines.push(`${i + 1}. oturum — ${title}\n${body} ${task}\nMateryal: ${materials}. Süre: [uygun süre]. Gözlem/sonuç: [uygulama sonrası doldurun].`);
      });
    } else if (module === 'Eğitim koçluğu') {
      lines.push('ÖRNEK HAFTALIK PLAN\nPazartesi: Öncelikli konu taraması ve kısa çalışma bloğu.\nSalı: Konu çalışması ve düzeye uygun soru seti.\nÇarşamba: Önceki hataların sınıflandırılması ve tekrar.\nPerşembe: İkinci öncelikli konu ve uygulama.\nCuma: Zamanlı mini deneme ve değerlendirme.\nCumartesi: Eksik konu tamamlama, uygun kapsamda deneme.\nPazar: Dinlenme, kısa haftalık değerlendirme ve yeni hedef.');
    } else if (module === 'Evrak robotu') {
      lines.push('BELGE TASLAĞI\nKurum: [kurum]\nTarih ve sayı: [gerçek tarih / sayı]\nKonu: ' + topic + '\nAmaç: ' + goal + '\nPlanlanan / gerçekleşen çalışma: [gerçek bilgileri ayrı ayrı belirtin]\nKatılımcı ve sorumlular: [doğrulanmış kayıt]\nDeğerlendirme ve kararlar: [gerçekleşen sonuçlar]\nOnay / imza: [yetkili kişi].');
    } else {
      lines.push(`UYGULAMA AKIŞI\n1. Hazırlık: ${materials}.\n2. Giriş: Hedefi açıklayın; güvenli ve gönüllü katılım sağlayın.\n3. Uygulama: ${action}.\n4. Pekiştirme: Bir farklı örnekte öğrenilen beceriyi prova edin.\n5. Değerlendirme: ${measure}.\n6. Takip: [tarih] için uygulanabilir küçük hedef ve sorumlu belirleyin.`);
    }
    lines.push('DEĞERLENDİRME VE TAKİP\nPlanlanan ölçüt: ' + measure + '.\nGerçek gözlem: [uygulamadan sonra doldurun].\nGerekli uyarlama: [değerlendirme sonrası].\nTakip tarihi: [tarih].');
  }
  if (['Danışmanlık tedbiri', 'Eğitim tedbiri', 'Psikolojik danışma'].includes(module)) {
    lines.push('Mesleki sınır: Bu, kişiye özel klinik karar veya resmî tedbir raporu değildir. Gerçek riskte ilgili koruma ve bildirim prosedürleri uygulanır; güncel resmî program ve yetkili uzman değerlendirmesi esas alınır.');
  }
  lines.push('KapsaRota · Hızlı Taslak Kütüphanesi | By MYS');
  return lines.join('\n\n');
}

function findBestMatch(query) {
  const q = query.trim().toLocaleLowerCase('tr');
  if (!q) return null;
  const words = q.split(/\s+/).filter(Boolean);
  let best = null, bestScore = 0;
  M.forEach(mod => {
    LIB[mod].forEach((entry, idx) => {
      const hay = (mod + ' ' + entry.join(' ')).toLocaleLowerCase('tr');
      let score = 0;
      if (hay.includes(q)) score += 6;
      words.forEach(w => { if (w.length > 1 && hay.includes(w)) score += 2; });
      if (score > bestScore) { bestScore = score; best = { mod, idx, topic: entry[0] }; }
    });
  });
  return bestScore > 0 ? best : null;
}

const css = `:host{all:initial;font:15px/1.5 system-ui,-apple-system,sans-serif;color:#2b2030;--wine:#781c50;--plum:#481332;--line:#eadfe7;--bg:#faf7fa}
*{box-sizing:border-box}
button,select,input,textarea{font:inherit}
button{cursor:pointer;border:1px solid var(--line);background:#fff;color:var(--wine);padding:9px 12px;border-radius:10px;font-weight:650}
button:focus-visible,a:focus-visible,select:focus-visible,input:focus-visible,textarea:focus-visible{outline:3px solid #be7ba6;outline-offset:2px}
button.primary{background:var(--wine);color:#fff;border-color:var(--wine)}
button.primary:hover{background:var(--plum)}
button[disabled]{opacity:.45;cursor:default}
a{color:var(--wine)}
.fab-wrap{position:fixed;right:18px;bottom:18px;z-index:2147482000;display:flex;flex-direction:column;align-items:flex-end;gap:10px}
.greet{position:relative;max-width:270px;background:#fff;color:#2b2030;border:1.5px solid #e0c4d5;border-radius:16px 16px 4px 16px;padding:11px 30px 11px 14px;box-shadow:0 10px 28px #48133229;font-size:13.5px;line-height:1.4;cursor:pointer;animation:kr-pop .35s ease-out}
.greet strong{color:var(--wine);display:block;font-size:13.5px;margin-bottom:2px}
.greet-close{position:absolute;top:5px;right:6px;border:0;background:transparent;color:#7a687c;padding:2px 6px;font-size:16px;line-height:1;border-radius:6px}
.greet-close:hover{background:#f6edf3;color:var(--wine)}
.launcher{display:inline-flex;align-items:center;justify-content:center;gap:0;width:52px;height:52px;box-shadow:0 6px 20px #4813324d;background:linear-gradient(135deg,#5a133b,#8c1d59);color:#fff;border-radius:50%;padding:0;border:2px solid #fff;font-weight:750;font-size:13.5px;transition:width .2s,border-radius .2s,padding .2s}.launcher .fab-label{display:none;white-space:nowrap;margin-left:7px}@media(hover:hover){.launcher:hover{width:auto;border-radius:999px;padding:6px 14px 6px 7px}.launcher:hover .fab-label{display:inline}}
.launcher:hover{filter:brightness(1.06)}
.robot{display:inline-grid;place-items:center;width:38px;height:38px;background:#fff0f7;border-radius:14px;flex:none}
.robot svg{width:32px;height:32px}
.launcher .robot{animation:kr-float 3s ease-in-out infinite}
@keyframes kr-float{50%{transform:translateY(-3px)}}
@keyframes kr-pop{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.panel{position:fixed;z-index:2147482001;right:18px;bottom:84px;width:min(460px,calc(100vw - 28px));max-height:min(760px,calc(100dvh - 104px));overflow:auto;border:1px solid var(--line);background:var(--bg);border-radius:18px;box-shadow:0 14px 48px #48133240}
.panel[hidden],.fab-wrap[hidden],.greet[hidden],.output-wrap[hidden],label[hidden]{display:none!important}
.top{position:sticky;top:0;display:flex;align-items:center;gap:10px;background:linear-gradient(135deg,#481332,#781c50);color:#fff;padding:13px 15px;z-index:2}
.top h1{font-size:18px;margin:0;line-height:1.2}
.top small{font-size:12px;color:#f6dae9}
.top button{margin-left:auto;padding:4px 10px;background:#ffffff24;color:#fff;border-color:#ffffff44}
.body{padding:15px}
.intro{margin:0 0 10px;color:#4a3b4f;font-size:14px}
.info{font-size:12px;color:#675969;background:#fff;border:1px solid var(--line);padding:8px 10px;border-radius:9px;margin:0 0 12px}
.search-row{display:flex;gap:6px;margin-bottom:8px}
.search-row input{flex:1;min-width:0;padding:9px 11px;border:1px solid #d5c1ce;border-radius:9px;background:#fff;color:#2b2030;font-size:14px}
.quick-chips{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}
.quick-chips button{padding:5px 10px;font-size:12px;border-radius:999px;background:#fff;border:1px solid #dfc8d7;color:var(--wine)}
.quick-chips button:hover{background:#faeef4}
.fields{display:grid;gap:9px;grid-template-columns:1fr 1fr}
label{display:grid;gap:4px;font-size:13px;font-weight:650;min-width:0}
label.wide{grid-column:1/-1}
select{width:100%;min-width:0;color:#2b2030;background:#fff;border:1px solid #d9cbd5;border-radius:8px;padding:8px 9px}
.primary.wide{width:100%;margin-top:11px}
.status{font-size:13px;min-height:1.4em;color:#5a465c;margin:7px 0 4px;font-weight:600}
.output-wrap{margin-top:8px}
.edit-hint{font-size:12px;color:#675969;margin:0 0 5px}
.output{width:100%;min-height:240px;padding:11px;background:#fff;border:1px solid #d9c5d3;border-radius:10px;font:13.5px/1.55 system-ui,sans-serif;color:#2b2030;resize:vertical}
.actions{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 4px}
.actions a{display:inline-flex;align-items:center;padding:8px 11px;font-size:13.5px;font-weight:650}
.foot{font-size:12px;color:#675969;margin-top:10px}
.full .panel{position:relative;inset:auto;width:min(780px,100%);max-height:none;margin:auto;box-shadow:none}
.full .top{position:static}
.full .fab-wrap,.full .close{display:none!important}
.full .body{padding:20px}
.full .output{min-height:320px;font-size:14.5px}
@media(max-width:440px){.fab-wrap{right:10px;bottom:12px}.greet{max-width:230px;font-size:12.5px}.panel{right:8px;width:calc(100vw - 16px);bottom:74px}.fields{grid-template-columns:1fr}}

.kvkk-box{border:1px solid #e5cddd;background:#fff6fa;border-radius:10px;padding:7px 10px;font-size:12.5px;margin-bottom:8px}
.kvkk-box summary{cursor:pointer;font-weight:700;color:#781c50;list-style:none;display:flex;justify-content:space-between;align-items:center}
.kvkk-box summary::-webkit-details-marker{display:none}
.kvkk-box p{margin:6px 0 0;color:#4a3946;line-height:1.45}
.limit-banner{background:#fef3c7;border:1px solid #f59e0b;color:#78350f;border-radius:10px;padding:9px 11px;font-size:13px;margin-bottom:8px;line-height:1.45}
.limit-banner a{display:inline-block;margin-top:6px;background:#781c50;color:#fff;padding:5px 10px;border-radius:7px;text-decoration:none;font-weight:700;font-size:12.5px}
.chat-wrap{border:1px solid #e5d8e2;border-radius:10px;background:#fffcfd;padding:8px;max-height:210px;overflow-y:auto;margin:8px 0;display:grid;gap:7px}
.chat-msg{padding:8px 10px;border-radius:9px;font-size:13.2px;line-height:1.48;white-space:pre-wrap;overflow-wrap:anywhere}
.chat-msg.user{background:#f3e8ef;color:#2b2030;justify-self:end;max-width:92%}
.chat-msg.model{background:#fff;border:1px solid #e9dce6;color:#231b26;justify-self:start;max-width:96%}
.chat-tools{display:flex;justify-content:space-between;align-items:center;font-size:12px;color:#6b5c6e;margin-bottom:4px}
.chat-tools button{background:none;border:0;color:#781c50;cursor:pointer;font:600 12px inherit;text-decoration:underline;padding:0}

@keyframes visneWave{0%,100%{transform:rotate(0deg)}15%{transform:rotate(-26deg)}30%{transform:rotate(14deg)}45%{transform:rotate(-24deg)}60%{transform:rotate(12deg)}75%{transform:rotate(-16deg)}}
.visne-wave{transform-origin:54px 35px;animation:visneWave 1.5s ease-in-out 0.3s 3}
.launcher:hover .visne-wave{animation:visneWave 1.1s ease-in-out infinite}
@media(prefers-reduced-motion:reduce){.launcher .robot,.greet,.visne-wave{animation:none}}
@media print{.full .top{background:#fff;color:#000}.full .fields,.full .intro,.full .info,.full .search-row,.full .quick-chips,.full .actions,.full .primary,.full .foot,.full .status,.full .edit-hint{display:none!important}.full .panel,.full .output{border:0;margin:0;padding:0}.fab-wrap,.panel:not(.full .panel){display:none!important}}`;

/* KapsaRota Assistant Icon SVG */
const robot = `<svg viewBox="0 0 64 64" aria-hidden="true">
  <path d="M32 16 C32 9 38 6 43 7" fill="none" stroke="#2d7a47" stroke-width="3.2" stroke-linecap="round"/>
  <ellipse cx="44" cy="9" rx="6" ry="3.5" transform="rotate(-18 44 9)" fill="#3b9b59"/>
  <rect x="10" y="16" width="44" height="36" rx="16" fill="#8c1d59"/>
  <rect x="16" y="24" width="32" height="19" rx="9" fill="#481332"/>
  <circle cx="25" cy="33" r="3.2" fill="#fff"/>
  <circle cx="39" cy="33" r="3.2" fill="#fff"/>
  <path d="M27 38.5 Q32 42.5 37 38.5" fill="none" stroke="#ffd6ea" stroke-width="2.2" stroke-linecap="round"/>
  <circle cx="19" cy="21" r="2.2" fill="#ffffff66"/>
  <path d="M5 29 V38" stroke="#a13d72" stroke-width="4" stroke-linecap="round"/><g class="visne-wave"><path d="M54 35 Q59 28 60 20" fill="none" stroke="#a13d72" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="18" r="3.4" fill="#d94f8a"/></g>
</svg>`;

function downloadWordDoc(title, plainText) {
  const safeTitle = title.replace(/[<>&"]/g, '');
  const htmlBody = plainText
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .split(/\n\n+/).map(p => '<p>' + p.replace(/\n/g, '<br>') + '</p>').join('');
  const doc = `<!doctype html><html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="tr"><head><meta charset="utf-8"><title>${safeTitle}</title><style>body{font-family:Calibri,Arial,sans-serif;font-size:11pt;line-height:1.5;color:#111}h1{font-size:14pt;color:#481332;border-bottom:1.5pt solid #781c50;padding-bottom:4pt}p{margin:0 0 8pt}table{width:100%;border-collapse:collapse;margin-top:18pt}th,td{border:1pt solid #888;padding:6pt;text-align:left}th{background:#f3e8ef}</style></head><body><h1>${safeTitle}</h1>${htmlBody}<table><tr><th>Hazırlayan / Uygulayıcı</th><th>Veli Bilgilendirme</th><th>Okul Yönetimi</th></tr><tr><td style="height:44pt">Ad Soyad / İmza</td><td>Ad Soyad / İmza</td><td>Ad Soyad / İmza</td></tr></table></body></html>`;
  const url = URL.createObjectURL(new Blob(['\ufeff', doc], { type: 'application/msword;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'KapsaRota-Taslak.doc';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function mount() {
  if (document.getElementById('kr-rotaai-host')) return;
  const full = !!document.querySelector('[data-rotaai-full]');
  const host = document.createElement('div');
  host.id = 'kr-rotaai-host';
  const shadow = host.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = css;
  shadow.append(style);
  const wrap = document.createElement('div');
  if (full) wrap.className = 'full';
  shadow.append(wrap);

  wrap.innerHTML = `
    <div class="fab-wrap">
      <div class="greet" id="greetBubble" role="button" tabindex="0" aria-label="Karşılama mesajı">
        <button type="button" class="greet-close" id="greetClose" aria-label="Mesajı kapat">×</button>
        <strong>Hoş geldiniz! 👋</strong>
        Nasıl yardımcı olabilirim?
      </div>
      <button class="launcher" type="button" aria-expanded="false" aria-controls="rota-panel" aria-label="KapsaRota Asistanı aç">
        <span class="robot">${robot}</span>
        <span class="fab-label">Asistan</span>
      </button>
    </div>
    <section class="panel" id="rota-panel" aria-label="KapsaRota Hızlı Taslak Seçici" hidden>
      <header class="top">
        <span class="robot">${robot}</span>
        <div><h1>KapsaRota Asistan</h1><small>Hızlı Taslak ve Şablon Seçici</small></div>
        <button type="button" class="close" aria-label="Asistanı kapat">×</button>
      </header>
      <div class="body">
        <details class="kvkk-box" id="kvkkBox">
          <summary><span>🔒 KVKK ve Gizlilik Uyarısı (Okumak için tıklayın)</span><span>▾</span></summary>
          <p>Gerçek öğrenci adı-soyadı, T.C. kimlik numarası, telefon veya sağlık raporu girmeyin; yalnızca anonim kod (ör. OGR-01) kullanın. Hazır şablonlar tarayıcınızda çalışır; serbest yapay zekâ soruları anonim olarak sunucu üzerinden yapay zekâ servisine iletilir. <a href="veri-guvenligi.html" target="_blank" rel="noopener">Ayrıntılı KVKK ve Veri Güvenliği →</a></p>
        </details>
        <div class="limit-banner" id="limitBanner" hidden>
          <strong>Ücretsiz 2 deneme hakkınız doldu.</strong> Sorduğunuz sohbet kayıtlı kalır; <b>ücretsiz üyelikle sormaya devam edebilirsiniz</b>.<br>
          <a href="panel.html?v=53">Ücretsiz Üye Ol / Giriş Yap →</a>
        </div>
        <div id="chatArea" hidden>
          <div class="chat-tools">
            <span id="quotaInfo"></span>
            <button type="button" id="clearChat">Sohbeti temizle</button>
          </div>
          <div class="chat-wrap" id="chatLog" aria-live="polite"></div>
        </div>
        <p class="intro">Hoş geldiniz! İhtiyacınızı veya sorunuzu yazın; hazır şablon ya da canlı asistanla hemen yardımcı olayım.</p>
        <div class="search-row">
          <input type="search" id="smartSearch" placeholder="Soru sorun veya konu yazın (ör. BEP, DEHB, okul fobisi...)" aria-label="Soru sor veya konu ara">
          <button type="button" id="smartGo">Sor / Bul</button>
        </div>
        <div class="quick-chips" id="quickChips"></div>
        <div class="fields">
          <label class="wide">Çalışma alanı<select id="module"></select></label>
          <label class="wide">Konu<select id="topic"></select></label>
          <label>Düzey<select id="grade"></select></label>
          <label>Uzunluk<select id="detail"><option>Kısa</option><option selected>Ayrıntılı</option></select></label>
          <label class="wide" id="count-label">Oturum sayısı<select id="count"><option>8</option><option>12</option><option>16</option></select></label>
        </div>
        <button type="button" id="generate" class="primary wide">Örneği hazırla</button>
        <p class="status" role="status" aria-live="polite"></p>
        <div class="output-wrap" hidden>
          <p class="edit-hint">Metni doğrudan aşağıdan düzenleyebilir, ardından Word veya TXT olarak indirebilirsiniz:</p>
          <textarea class="output" id="outputBox" aria-label="Düzenlenebilir taslak metni"></textarea>
        </div>
        <div class="actions">
          <button type="button" id="copy" disabled>Kopyala</button>
          <button type="button" id="downloadDoc" disabled>Word (.doc)</button>
          <button type="button" id="downloadTxt" disabled>TXT</button>
          ${full ? '<button type="button" id="print" disabled>Yazdır / PDF</button>' : '<a href="rotaai.html" target="_blank" rel="noopener">Tam ekran ↗</a>'}
        </div>
        <p class="foot">Resmî belge yerine geçmez; kurum formatına göre uyarlayın. <a href="veri-guvenligi.html" target="_blank" rel="noopener">Veri güvenliği</a></p>
      </div>
    </section>`;

  const q = s => shadow.querySelector(s);
  const moduleEl = q('#module'), topicEl = q('#topic'), gradeEl = q('#grade'), countEl = q('#count'), detailEl = q('#detail');
  const panel = q('.panel'), launcher = q('.launcher'), status = q('.status'), outWrap = q('.output-wrap'), outBox = q('#outputBox');
  const greet = q('#greetBubble'), greetClose = q('#greetClose'), searchIn = q('#smartSearch'), quickWrap = q('#quickChips');

  function options(el, values) {
    el.replaceChildren();
    values.forEach((v, i) => {
      const o = document.createElement('option');
      o.value = typeof v === 'string' ? v : String(i);
      o.textContent = typeof v === 'string' ? v : v[0];
      el.append(o);
    });
  }

  options(moduleEl, M);
  options(gradeEl, Object.keys(gradeText));
  gradeEl.value = 'Ortaokul';

  const file = location.pathname.split('/').pop();
  const param = new URLSearchParams(location.search).get('modul');
  const context = { 'tedbir.html': 'Danışmanlık tedbiri', 'tedbir-v13.html': 'Danışmanlık tedbiri', 'egitim-tedbiri.html': 'Eğitim tedbiri', 'evrak.html': 'Evrak robotu', 'kocluk.html': 'Eğitim koçluğu', 'desimal.html': 'Evrak robotu' };
  const general = { bep: 'BEP Akademi', rehberlik: 'Sınıf rehberliği', pdr: 'Psikolojik danışma', kocluk: 'Eğitim koçluğu', tercih: 'Kariyer planlama', mesleki: 'Mesleki gelişim' };
  moduleEl.value = context[file] || general[param] || M[0];

  function updateTopics() {
    options(topicEl, LIB[moduleEl.value]);
    q('#count-label').hidden = !['Danışmanlık tedbiri', 'Eğitim tedbiri', 'Psikolojik danışma'].includes(moduleEl.value);
  }

  function runGenerate() {
    try {
      const txt = generate(moduleEl.value, Number(topicEl.value), gradeEl.value, detailEl.value, Number(countEl.value));
      outBox.value = txt;
      outWrap.hidden = false;
      q('#copy').disabled = false;
      q('#downloadDoc').disabled = false;
      q('#downloadTxt').disabled = false;
      if (full) q('#print').disabled = false;
      status.textContent = 'Taslak hazır! İsterseniz kutuda düzenleyip Word olarak indirebilirsiniz.';
    } catch (_) {
      status.textContent = 'Örnek hazırlanamadı. Seçimleri kontrol edin.';
    }
  }

  QUICK_PICKS.forEach(p => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = p.label;
    b.addEventListener('click', () => {
      moduleEl.value = p.mod;
      updateTopics();
      topicEl.value = String(p.idx);
      runGenerate();
    });
    quickWrap.append(b);
  });

  const CHAT_KEY = 'kapsarota_ai_chat_v1';
  const GUEST_KEY = 'kapsarota_ai_guest_used_v1';
  const EDGE_URL = 'https://oaslfkjyhtbxnewcdacv.supabase.co/functions/v1/rota-chat';
  const chatArea = q('#chatArea'), chatLog = q('#chatLog'), limitBanner = q('#limitBanner'), quotaInfo = q('#quotaInfo');
  let chatHistory = [];

  function getMemberToken() {
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i) || '';
        if (k.startsWith('sb-') && k.endsWith('-auth-token')) {
          const parsed = JSON.parse(localStorage.getItem(k) || '{}');
          const tok = parsed?.access_token || parsed?.currentSession?.access_token;
          if (tok) return tok;
        }
      }
    } catch (_) {}
    return '';
  }

  function getGuestUsed() {
    try { return parseInt(localStorage.getItem(GUEST_KEY) || '0', 10) || 0; } catch (_) { return 0; }
  }
  function setGuestUsed(n) {
    try { localStorage.setItem(GUEST_KEY, String(n)); } catch (_) {}
  }

  function saveChat() {
    try { localStorage.setItem(CHAT_KEY, JSON.stringify(chatHistory.slice(-20))); } catch (_) {}
  }

  function renderChat() {
    const isMember = !!getMemberToken();
    const used = getGuestUsed();
    limitBanner.hidden = isMember || used < 2;
    if (chatHistory.length === 0) {
      chatArea.hidden = true;
      return;
    }
    chatArea.hidden = false;
    quotaInfo.textContent = isMember
      ? 'Üye oturumu aktif · Sohbetiniz tarayıcıda saklanır'
      : `Üyeliksiz deneme hakkı: ${Math.max(0, 2 - used)} / 2 kalan`;
    chatLog.replaceChildren();
    chatHistory.forEach(m => {
      const div = document.createElement('div');
      div.className = 'chat-msg ' + (m.role === 'model' ? 'model' : 'user');
      div.textContent = m.text;
      chatLog.append(div);
    });
    chatLog.scrollTop = chatLog.scrollHeight;
  }

  try {
    const saved = JSON.parse(localStorage.getItem(CHAT_KEY) || '[]');
    if (Array.isArray(saved)) chatHistory = saved;
  } catch (_) {}
  renderChat();

  q('#clearChat').addEventListener('click', () => {
    chatHistory = [];
    saveChat();
    renderChat();
  });

  function showFallbackDraft(rawQ, reasonText) {
    const g = gradeEl.value || 'Ortaokul';
    const customDraft = [
      `KAPSAROTA · ÖZEL KONU ÇALIŞMA TASLAĞI (${g.toLocaleUpperCase('tr-TR')})`,
      `Konu: ${rawQ}`,
      '',
      '1. MEVCUT DURUM VE GÖZLEM NOTU',
      `- Öğrenci Kodu (Anonim): [OGR-2026-__] · Kademe: ${g}`,
      `- "${rawQ}" konusuna ilişkin sınıf içi gözlem, sıklık ve tetikleyici durumlar kısaca kaydedilir.`,
      '',
      '2. HEDEF VE UYGULAMA ADIMLARI',
      `- Kısa Vadeli Hedef: Öğrencinin "${rawQ}" alanındaki ihtiyacına yönelik 2–4 haftalık ölçülebilir beceri/uyum adımı belirlenir.`,
      '- Okul-Aile İş Birliği: Veli ile ortak dil belirlenir; evde uygulanabilecek 2–3 basit adım yazılı olarak paylaşılır.',
      '',
      '3. İZLEME, SEVK VE MEVZUAT NOTU',
      '- Gelişim gözlenmezse BEP Geliştirme Birimi / RAM / Sağlık Kuruluşu yönlendirmesi değerlendirilir.',
      '- Risk, ihmal veya istismar şüphesi varsa gizlilik istisnası ve TCK Md. 279 / 5395 bildirim adımları önceliklendirilir.'
    ].join('\n');
    outBox.value = customDraft;
    outWrap.hidden = false;
    q('#copy').disabled = false;
    q('#downloadDoc').disabled = false;
    q('#downloadTxt').disabled = false;
    if (full) q('#print').disabled = false;
    status.textContent = reasonText;
  }

  async function runSmartSearch() {
    const rawQ = (searchIn.value || '').trim();
    if (!rawQ) {
      status.textContent = 'Bir soru yazın veya yukarıdaki hızlı etiketlerden seçin.';
      return;
    }

    // Temel KVKK kontrolü (11 haneli T.C. kimlik no)
    if (/\b[1-9][0-9]{10}\b/.test(rawQ)) {
      status.textContent = 'KVKK uyarısı: Lütfen T.C. kimlik numarası girmeden anonim kodla yazın.';
      q('#kvkkBox').open = true;
      return;
    }

    // 1. Önce yerel şablon kütüphanesinde kısa konu eşleşmesi varsa (soru işareti yoksa) anında aç
    const isFreeQuestion = rawQ.includes('?') || rawQ.split(/\s+/).length >= 4;
    const hit = !isFreeQuestion ? findBestMatch(rawQ) : null;
    if (hit) {
      moduleEl.value = hit.mod;
      updateTopics();
      topicEl.value = String(hit.idx);
      runGenerate();
      status.textContent = `“${hit.mod} → ${hit.topic}” hazır şablonu açıldı (kotanızdan düşülmedi).`;
      return;
    }

    // 2. Serbest soru -> Canlı AI (üye değilse 2 ücretsiz hak kontrolü)
    const token = getMemberToken();
    const isMember = !!token;
    const used = getGuestUsed();
    if (!isMember && used >= 2) {
      limitBanner.hidden = false;
      renderChat();
      status.textContent = 'Ücretsiz 2 deneme hakkınız doldu. Sohbetiniz saklandı; ücretsiz üyelikle devam edebilirsiniz.';
      return;
    }

    // Sohbet geçmişine ekle ve sakla
    chatHistory.push({ role: 'user', text: rawQ });
    saveChat();
    renderChat();
    searchIn.value = '';
    status.textContent = 'Yanıt hazırlanıyor…';
    q('#smartGo').disabled = true;

    try {
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = 'Bearer ' + token;
      const res = await fetch(EDGE_URL, {
        method: 'POST',
        headers,
        body: JSON.stringify({ message: rawQ, history: chatHistory.slice(-7, -1) })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.reply) {
        if (!isMember) setGuestUsed(used + 1);
        chatHistory.push({ role: 'model', text: data.reply });
        saveChat();
        renderChat();
        outBox.value = data.reply;
        outWrap.hidden = false;
        q('#copy').disabled = false;
        q('#downloadDoc').disabled = false;
        q('#downloadTxt').disabled = false;
        if (full) q('#print').disabled = false;
        status.textContent = 'Yanıt hazır! Aşağıdaki kutudan kopyalayabilir veya Word olarak indirebilirsiniz.';
      } else if (data.code === 'GUEST_LIMIT') {
        setGuestUsed(2);
        chatHistory.pop();
        saveChat();
        renderChat();
        status.textContent = data.error || 'Ücretsiz 2 deneme hakkınız doldu; ücretsiz üyelikle devam edebilirsiniz.';
      } else {
        showFallbackDraft(rawQ, data.error || 'Canlı asistan şu an yanıt veremedi; başlangıç taslağı oluşturuldu.');
      }
    } catch (_) {
      showFallbackDraft(rawQ, 'Canlı asistan bağlantısı henüz kurulmamış olabilir; düzenlenebilir başlangıç taslağı oluşturuldu.');
    } finally {
      q('#smartGo').disabled = false;
    }
  }

  q('#smartGo').addEventListener('click', runSmartSearch);
  searchIn.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); runSmartSearch(); } });

  function stale() { if (outBox.value) status.textContent = 'Seçimler değişti. Yeni örnek hazırlayabilirsiniz.'; }
  updateTopics();
  moduleEl.addEventListener('change', () => { updateTopics(); stale(); });
  [topicEl, gradeEl, countEl, detailEl].forEach(el => el.addEventListener('change', stale));

  const GREET_KEY = 'kr_visne_greet_closed';
  try { if (sessionStorage.getItem(GREET_KEY) === '1') greet.hidden = true; } catch (_) {}
  // Keep the assistant reachable without covering an action or the virtual keyboard.
  const homeRole=document.getElementById('rolePick');
  greet.hidden=!homeRole||greet.hidden;
  if(homeRole&&!full){
    const picker=homeRole.cloneNode(true);
    picker.removeAttribute('id');picker.setAttribute('aria-label','Asistandan rol seç');
    picker.style.cssText='width:100%;padding:9px;border-radius:9px;background:white;color:#143957;border:1px solid #9ebacb;font-size:16px';
    const box=document.createElement('div'),note=document.createElement('p');
    box.style.cssText='margin:8px 0;padding:10px;background:#f1f7fb;border-radius:12px';
    note.style.cssText='margin:6px 0 0;font-size:14px';
    box.append(picker,note);q('.body').prepend(box);
    const hello=document.createElement('strong'),msg=document.createElement('span');
    greet.replaceChildren(greetClose,hello,msg);greet.setAttribute('aria-live','polite');
    const syncRole=()=>{
      picker.value=homeRole.value;
      const title=document.querySelector('#hub h1').textContent;
      hello.textContent='Hoş geldiniz! 👋';
      msg.textContent=picker.value?title+' hazır. Size nasıl yardımcı olabilirim?':'Ben Rota. Rolünüzü seçin, size uygun araçları göstereyim.';
      greet.setAttribute('aria-label',hello.textContent+' '+msg.textContent);
      note.textContent=document.getElementById('roleTip')?.textContent||'Rol seçtiğinizde ana sayfanız otomatik düzenlenir.';
    };
    syncRole();
    homeRole.addEventListener('change',()=>{syncRole();greet.hidden=true});
    picker.onchange=()=>{
      homeRole.value=picker.value;homeRole.dispatchEvent(new Event('change',{bubbles:true}));
      closePanel();homeRole.focus({preventScroll:true});document.querySelector('#hub .welcome').scrollIntoView({block:'start'});
    };
    window.addEventListener('scroll',()=>{if(scrollY>60)greet.hidden=true},{passive:true});
    greetClose.addEventListener('keydown',e=>e.stopPropagation());
  }
  if(!full){
    const fab=q('.fab-wrap');
    let queued=false,helloTimer;
    const layout=()=>{
      queued=false;
      if(!panel.hidden)return;
      const editing=document.activeElement!==homeRole&&document.activeElement?.matches('input,select,textarea,[contenteditable="true"]');
      if(editing||document.querySelector('dialog[open],.kr-cookie:not([hidden]),.modal.open')){fab.style.visibility='hidden';return;}
      fab.style.visibility='visible';
      const b=launcher.getBoundingClientRect();
      const actions=Array.from(document.querySelectorAll('button,a,input,textarea,select,summary,[role="button"]')).filter(el=>el.getClientRects().length).map(el=>el.getBoundingClientRect());
      for(const dy of [0,68,136]){
        if(b.bottom+Number(fab.dataset.dy||0)-dy<100)break;
        const y=b.top+Number(fab.dataset.dy||0)-dy;
        if(actions.every(r=>r.right<b.left-4||r.left>b.right+4||r.bottom<y-4||r.top>y+b.height+4)){
          fab.style.transform='translateY(-'+dy+'px)';fab.dataset.dy=dy;if(!greet.hidden&&!helloTimer)helloTimer=setTimeout(()=>{if(!greet.matches(':focus-within,:hover'))greet.hidden=true},8500);return;
        }
      }
      fab.style.visibility='hidden';
    };
    const refresh=()=>{if(!queued){queued=true;(window.requestAnimationFrame||window.setTimeout)(layout);}};
    ['scroll','resize','focusin','focusout','click','load'].forEach(ev=>window.addEventListener(ev,refresh,{passive:true}));
    refresh();
  }
  function dismissGreet(e) {
    if (e) e.stopPropagation();
    greet.hidden = true;
    try { sessionStorage.setItem(GREET_KEY, '1'); } catch (_) {}
  }

  function openPanel() {
    panel.hidden = false;
    panel.style.maxHeight='min(65dvh,620px)';
    panel.style.overflowY='auto';
    greet.hidden = true;
    launcher.setAttribute('aria-expanded', 'true');
    if(homeRole&&!homeRole.value)q('[aria-label="Asistandan rol seç"]').focus();else searchIn.focus();
  }
  function closePanel() {
    if (full) return;
    panel.hidden = true;
    launcher.setAttribute('aria-expanded', 'false');
    launcher.focus();
  }

  if(!full){
    const dock=document.createElement('button');
    dock.type='button';dock.textContent='Diğer tarafa taşı';dock.style.cssText='display:block;margin:6px auto;padding:7px 14px;border:1px solid #ccc;border-radius:20px;cursor:pointer';
    dock.onclick=()=>{const left=!panel.style.left;panel.style.left=left?'10px':'';panel.style.right=left?'auto':'';panel.style.bottom=left?'auto':'';panel.style.top=left?'10px':''};
    panel.prepend(dock);
    document.addEventListener('focusin',e=>{if(!panel.hidden&&!e.composedPath().includes(panel)&&e.target.matches('input,select,textarea,button'))panel.hidden=true});
  }
  greetClose.addEventListener('click', dismissGreet);
  greet.addEventListener('click', openPanel);
  greet.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openPanel(); } });
  launcher.addEventListener('click', () => panel.hidden ? openPanel() : closePanel());
  q('.close').addEventListener('click', closePanel);
  shadow.addEventListener('keydown', e => { if (e.key === 'Escape') closePanel(); });
  if (full) { panel.hidden = false; q('.fab-wrap').hidden = true; }

  q('#generate').addEventListener('click', runGenerate);

  q('#copy').addEventListener('click', async () => {
    const val = outBox.value;
    if (!val) return;
    try {
      await navigator.clipboard.writeText(val);
      status.textContent = 'Düzenlenmiş metin panoya kopyalandı.';
    } catch (_) {
      outBox.select();
      try { document.execCommand('copy'); status.textContent = 'Metin kopyalandı.'; }
      catch (_) { status.textContent = 'Metin seçildi; Ctrl+C ile kopyalayabilirsiniz.'; }
    }
  });

  q('#downloadDoc').addEventListener('click', () => {
    const val = outBox.value;
    if (!val) return;
    const topicName = LIB[moduleEl.value][Number(topicEl.value)][0];
    downloadWordDoc(`KapsaRota · ${moduleEl.value} — ${topicName}`, val);
    status.textContent = 'Word (.doc) dosyası indirildi.';
  });

  q('#downloadTxt').addEventListener('click', () => {
    const val = outBox.value;
    if (!val) return;
    const url = URL.createObjectURL(new Blob([val], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'KapsaRota-Rota-Visne-Adam.txt';
    wrap.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    status.textContent = 'TXT dosyası indirildi.';
  });

  if (full) q('#print').addEventListener('click', () => { if (outBox.value) window.print(); });

  (document.querySelector('[data-rotaai-full]') || document.body).append(host);
}

if (typeof module === 'object' && module.exports) { module.exports = { LIB, generate }; return; }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
else mount();
})();
