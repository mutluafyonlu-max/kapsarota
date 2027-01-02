(function(){'use strict';
const TYMM_GRADES=new Set(['0','1','2','3','5','6','7','9','10','11','mtal9','mtal10','mtal11']);
function getBand(g){
  const s=String(g||'');
  if(s.startsWith('oe')) return 'ozelegitim';
  if(s.startsWith('mtal')) return 'mtal';
  const n=Number(s);
  if(n===0) return 'okuloncesi';
  if(n<=4) return 'ilkokul';
  if(n<=8) return 'ortaokul';
  return 'lise';
}
function getLevelLabel(g){
  if(g==='oe1') return 'Özel Eğitim Uygulama I. Kademe';
  if(g==='oe2') return 'Özel Eğitim Uygulama II. Kademe';
  if(g==='oe3') return 'Özel Eğitim Uygulama III. Kademe';
  if(g==='oem') return 'Özel Eğitim Meslek Okulu';
  if(g==='mtal9') return 'MTAL 9. Sınıf (Meslek Lisesi)';
  if(g==='mtal10') return 'MTAL 10. Sınıf (Meslek Lisesi)';
  if(g==='mtal11') return 'MTAL 11. Sınıf (Meslek Lisesi)';
  if(g==='mtal12') return 'MTAL 12. Sınıf (Meslek Lisesi)';
  if(g==='0') return 'Okul Öncesi';
  const b=getBand(g);
  return b==='ilkokul'?'İlkokul':(b==='ortaokul'?'Ortaokul':'Lise');
}

const ADAPTS={
  disleksi:'Metinler kısa paragraflara bölünür, 12–14 punto okunaklı yazı tipi ve renkli satır kılavuzu kullanılır; yazılı sınavlarda BEP kararıyla sınavın kendi kuralları çerçevesinde ek süre ve gerekirse sesli okuma/okuyucu desteği sağlanır.',
  disgrafi:'Yazılı yanıt yükü azaltılır; boşluk doldurma, eşleştirme veya sözlü değerlendirme seçenekleri sunulur. Geniş satır aralıklı kâğıt, yazma şablonu ve yazım hızından bağımsız değerlendirme uygulanır.',
  diskalkuli:'İşlemler somut-yarı somut-soyut sırasıyla öğretilir; basamak değeri tablosu, renkli kareli kâğıt, adım kartları ve BEP kararıyla temel işlem referans şeması sağlanır.',
  dehb:'Öğrenci ön-orta sıraya oturtulur, görevler 10–15 dakikalık parçalara bölünür, soru kökündeki olumsuz ifadeler kalın vurgulanır, görsel zamanlayıcı ve kısa hareket molası tanınır.',
  osb:'Görsel günlük çizelge ve 2 dk önceden geçiş uyarısı kullanılır; mecaz yerine açık ve doğrudan soru kökleri, sakin ortam, yapılandırılmış görev sırası ve yardım/mola kartı desteklenir.',
  zihin_hafif:'Her derste 1–2 işlevsel öğrenme çıktısına odaklanılır, çoktan seçmeli şık sayısı 3’e indirilir, somut materyal, model olma ve ek süre sağlanır.',
  zihin_orta:'Günlük yaşam ve öz-bakım işlevselliği ön planda tutulur; görev analiziyle küçük basamaklar, fiziksel/model ipucu, görsel iletişim kartları ve birebir uygulama esas alınır.',
  zihin_agir:'Temel iletişim, duyusal uyarım, güvenli hareket ve temel öz-bakım becerileri önceliklendirilir; fiziksel yardım, taktil/işitsel uyaran ve fizyoterapist/aile iş birliğiyle bireysel rutin kurulur.',
  gorme_az:'En az 16–18 punto yüksek kontrastlı (mat kâğıt) materyaller hazırlanır; öğrenci tahtayı net görebileceği ve parlamayan ön sıraya oturtulur, büyüteç/optik araç ve ek süre sağlanır.',
  gorme_total:'Materyaller Braille alfabesi, kabartma şekiller veya ekran okuyucu uyumlu dijital metin olarak sunulur; sözlü betimleme, dokunsal model ve okuyucu/kodlayıcı desteği sağlanır.',
  isitme:'Öğrenci öğretmenin yüzünü ve dudak hareketlerini net görebileceği ön sıraya oturtulur, yönergeler yazılı ve görsel destekle verilir, dinleme bölümleri yazılı uyarlanır.',
  dil_konusma:'Sözlü yanıtlarda acele edilmez ve cümle tamamlanmaz; görsel destek kartları, alternatif yazılı/işaretli yanıt seçenekleri ve dil-konuşma terapistiyle eş güdümlü pekiştirme kullanılır.',
  bedensel:'Sınıf ve sıra ergonomisi fiziksel erişime uygun düzenlenir; ince motor/yazma güçlüğü varsa geniş tutma araçları, tablet/klavye desteği, sözlü sınav veya kodlayıcı ve ek süre sağlanır.',
  coklu:'Birden fazla gelişim alanına yönelik disiplinler arası (özel eğitim, fizyoterapi, dil-konuşma ve aile) eş güdüm sağlanır; temel iletişim, güvenli hareket ve işlevsel öz-bakım hedefleri önceliklendirilir.',
  suregen:'Tedavi/hastane takvimine göre esnek devamsızlık ve telafi planı yapılır; yorgunluk durumunda sınavlar bölünmüş oturumlarla veya MEB Evde Eğitim Kılavuzu kapsamında yürütülür.',
  duygusal:'Öngörülebilir sınıf kuralları, sakinleşme/mola kartı, olumlu davranış pekiştirmesi ve kriz öncesi erken uyarı sinyallerine yönelik rehberlik servisiyle haftalık izleme uygulanır.',
  zep:'Tekrarlayıcı alıştırma yerine TYMM Zenginleştirme yaklaşımıyla derinleştirme, açık uçlu problem çözme, portfolyo değerlendirmesi ve BİLSEM ile uyumlu destek eğitim odası planlanır.'
};

const DIAG_PRESETS={
  disleksi:{
    support:'Destek Eğitim Odası (Haftada 4 Saat · Fonolojik Farkındalık ve Akıcı Okuma Desteği)',
    behav:'Okuma kaygısını azaltan güvenli sınıf iklimi, sesli okuma zorunluluğundan muafiyet ve çaba odaklı olumlu pekiştirme'
  },
  disgrafi:{
    support:'Destek Eğitim Odası (Haftada 4 Saat · Grafomotor ve Alternatif Yazım Becerileri)',
    behav:'Yazı hızına bağlı baskıyı azaltma, kısa yazılı bölümler, sözlü/dijital yanıt hakkı ve düzenli olumlu geri bildirim'
  },
  diskalkuli:{
    support:'Destek Eğitim Odası (Haftada 4 Saat · Somut-Yarı Somut-Soyut Matematik Desteği)',
    behav:'İşlem kaygısını azaltan adım kartları, hata dostu geri bildirim, kısa başlangıç hedefleri ve olumlu pekiştirme'
  },
  dehb:{
    support:'Destek Eğitim Odası (Haftada 4 Saat · Yürütücü İşlevler, Dikkat ve Görev Takibi)',
    behav:'10–15 dk çalışma blokları, görsel zamanlayıcı, planlı hareket molası ve anında olumlu davranış pekiştirmesi'
  },
  osb:{
    support:'Destek Eğitim Odası / Özel Eğitim Sınıfı (Bire Bir Yapılandırılmış Öğretim, İletişim ve Sosyal Beceri)',
    behav:'Görsel günlük çizelge, 2 dk geçiş uyarısı, mola/kulaklık yardım kartı, sakinleşme köşesi ve Önce–Sonra pekiştirmesi'
  },
  zihin_hafif:{
    support:'Destek Eğitim Odası (Haftada 4–8 Saat · İşlevsel Akademik ve Günlük Yaşam Becerileri)',
    behav:'Kısa ve net sınıf kuralları, model olma, somut başarı çizelgesi ve sık sözel/sembolik olumlu pekiştirme'
  },
  zihin_orta:{
    support:'Özel Eğitim Sınıfı / Uygulama Okulu (Birebir Görev Analizi, Öz Bakım ve İşlevsel Yaşam Becerileri)',
    behav:'Öngörülebilir günlük rutin, görsel ipucu şeritleri, küçük basamaklı pekiştirme ve aileyle eş güdümlü davranış desteği'
  },
  zihin_agir:{
    support:'Özel Eğitim Uygulama Okulu / Birebir Yoğun Destek (Temel İletişim, Duyusal Uyarım ve Öz Bakım)',
    behav:'Sakin duyusal ortam, güvenli pozisyonlama, tercih/rahatsızlık sinyallerine anında yanıt ve aile-fizyoterapist iş birliği'
  },
  gorme_az:{
    support:'Destek Eğitim Odası (Haftada 4 Saat · Optik/Dijital Büyütme ve Bağımsız Hareket Desteği)',
    behav:'Parlamasız ön sıra düzeni, sabit sınıf yerleşimi, görsel yorgunlukta kısa göz dinlendirme molası ve olumlu geri bildirim'
  },
  gorme_total:{
    support:'Destek Eğitim Odası (Haftada 4–8 Saat · Braille Okuma-Yazma, Yönelim-Bağımsız Hareket ve Ekran Okuyucu)',
    behav:'Sınıf içi sabit eşya/sıra düzeni, mekân değişikliğinde önceden sözlü/dokunsal bilgilendirme ve bağımsız katılım pekiştirmesi'
  },
  isitme:{
    support:'Destek Eğitim Odası (Haftada 4–6 Saat · İşitsel Algı, Dil Gelişimi ve Akademik Destek)',
    behav:'Ön-yan oturma düzeni, görsel dikkat sinyali, konuşmacının yüzünü görebilme, gürültü kontrolü ve yazılı/görsel yönerge desteği'
  },
  dil_konusma:{
    support:'Destek Eğitim Odası + Dil ve Konuşma Terapisti Eş Güdümü (Haftada 2–4 Saat · Sesletim / Dil / Akıcılık)',
    behav:'Sözlü yanıtlarda acele etmeme, cümle tamamlamama, alay/kesintiyi önleyen yargısız dinleme kültürü ve güvenli söz hakkı'
  },
  bedensel:{
    support:'Destek Eğitim Odası + Fizyoterapi/Ergoterapi Eş Güdümü (Yardımcı Teknoloji ve Uyarlanmış Katılım)',
    behav:'Fiziksel erişilebilir sıra/sınıf düzeni, yorgunlukta esnek mola hakkı, alternatif yanıt araçları ve bağımsızlık pekiştirmesi'
  },
  suregen:{
    support:'Evde / Hastanede Eğitim veya Esnek Telafi Destek Odası (Tedavi Takvimine Uyarlanmış Plan)',
    behav:'Enerji düzeyine göre bölünmüş görev blokları, devamsızlık kaygısını azaltan esnek teslim ve akran bağlantısını koruma'
  },
  coklu:{
    support:'Özel Eğitim Uygulama Okulu / Disiplinler Arası Ekip (Özel Eğitim, Fizyoterapi ve Dil-Konuşma Eş Güdümü)',
    behav:'Bireysel iletişim/rahatsızlık sinyallerini tanıma, güvenli duyusal-fiziksel rutin ve aileyle tutarlı olumlu destek'
  },
  duygusal:{
    support:'Destek Eğitim Odası + Okul Rehberlik Servisi (Haftalık Duygu Düzenleme ve Sosyal Beceri İzlemi)',
    behav:'Öngörülebilir kurallar, kriz öncesi erken uyarı sinyali, sakinleşme/mola kartı ve olumlu davranış desteği (PBIS)'
  },
  zep:{
    support:'Destek Eğitim Odası (ZEP) ve BİLSEM Eş Güdümü (Haftada 2–4 Saat · Zenginleştirme ve Proje Mentorluğu)',
    behav:'Tekrarlayıcı görev yerine derinleştirme seçeneği, mükemmeliyetçilik kaygısına yapıcı geri bildirim ve özerk çalışma alanı'
  }
};

const FALLBACK_ITEMS=[
  ['Genel gözlem','Verilen yönergeyi izleme','Gözlem ve ölçütlere göre bağımsız uygulama düzeyine ulaşır.','Model olma, görsel ipucu ve kademeli azaltma','Çalışma kâğıdı, gözlem formu']
];

const dbCache={};
function krLifeGoals(g){
  const early=['0','1','2','oe1'].includes(g);
  const middle=['3','4','5','6','7','8','oe2'].includes(g);
  const group=early?[
    ['İletişim','Bir etkinliği sürdürmek veya durdurmak istediğini bildirme','Devam ve dur işaretlerini iki örnekle eşler','Oyun sırasında seçtiği işareti kullanır','Farklı bir etkinlikte kendi seçimini yeniden bildirir','İki seçenek kartı ve öğrencinin kullandığı iletişim aracı'],
    ['Sıra alma','Ortak oyunda oyun sırasını paylaşma','Sıra kartının kimde olduğunu gösterir','Kart kendisine gelince bir oyun hamlesi yapar','Hamle sonunda kartı oyun arkadaşına iletir','Sıra kartı ve eşleme oyunu'],
    ['Erken okuryazarlık','Resimli bir öykünün olaylarını düzenleme','İki resim arasından başlangıç sahnesini bulur','Üç sahneyi olay sırasına dizer','Bir sahne eksildiğinde uygun resmi seçerek diziyi tamamlar','Üç sahne kartı ve bir çeldirici'],
    ['Günlük matematik','Sofra hazırlarken bire bir eşleme yapma','Her tabak için bir kaşık ayırır','Kaşığı olmayan tabağı işaretler','Kişi sayısı değişince eksik veya fazla kaşığı düzenler','Oyuncak sofra takımı'],
    ['Bağımsızlık','Görsel listeden okul çantası hazırlama','Resimli listede ilk aracı bulur','Çantasına koyduğu araçların resmini kapatır','Listenin açık kalan resminden eksik aracı belirler','Resimli kontrol şeridi ve üç sınıf aracı']
  ]:middle?[
    ['Okuduğunu anlama','Metindeki bir düşünceyi kanıtla ilişkilendirme','Sorudaki anahtar ifadeyi işaretler','Yanıtını destekleyen cümleyi iki seçenek arasından seçer','Seçtiği cümle ile yanıt arasındaki bağı kendi anlatımıyla açıklar','Kısa metin ve kanıt kartları'],
    ['Matematik','Alışverişte bütçeye uygun iki ürün belirleme','Etiketlerden iki ürünün fiyatını bulur','Seçilen ürünlerin toplamını bütçe kartıyla karşılaştırır','Bütçe aşıldığında bir ürünü değiştirip yeni toplamı doğrular','Fiyat listesi ve temsili bütçe kartı'],
    ['Öz izleme','Deneme yanlışını düzeltip benzer soruya aktarabilme','Yanlış çözülen soruda isteneni yeniden ifade eder','Örnek çözümle kendi çözümünün ayrıldığı ilk satırı gösterir','Aynı beceriyi gerektiren farklı soruda düzelttiği adımı uygular','İki eş düzeyli soru ve örnek çözüm'],
    ['Yardım isteme','Ödevde anlaşılmayan adım için açıklama isteme','Yönergede uygulayabildiği son adımı gösterir','Bir sonraki adım için açık bir yardım sorusu kurar','Verilen açıklamadan sonra ilgili adımı kendi başına dener','Üç aşamalı ödev kartı'],
    ['Zaman yönetimi','Bir çalışma süresini tahmin edip izleme','İki kısa görevden önce başlayacağını seçer','Tahmini ve gerçekleşen süreyi aynı çizelgeye kaydeder','Aradaki farka göre sonraki görev için süreyi yeniden belirler','Görsel zamanlayıcı ve süre çizelgesi']
  ]:[
    ['Mesleki hazırlık','Örnek iş emrini teslim koşullarına göre tamamlama','İş emrindeki teslim tarihini ve istenen ürünü belirler','Uygulama adımlarını kontrol listesine dönüştürür','Teslim öncesinde eksik koşulu bulup giderir','Kurgusal iş emri ve ürün kontrol formu'],
    ['Bağımsız yaşam','Toplu taşımada varış saatine uygun sefer seçme','Örnek tarifede uygun yön sütununu bulur','İki seferin tahmini varış saatini karşılaştırır','Sefer iptalinde zaman sınırına uyan yeni bir rota önerir','Kurgusal durak haritası ve saat tablosu'],
    ['Dijital yaşam','Okul dosyasını doğru alıcıya iletmeye hazırlanma','Örnek görevde istenen belge sürümünü seçer','Deneme ekranındaki alıcıyı görev kartıyla karşılaştırır','Hatalı eki gönderimden önce doğru sürümle değiştirir','Çevrimdışı taslak ekran ve örnek dosyalar'],
    ['İletişim','Bir görev için açıklayıcı geri bildirim isteme','Teslim ölçütlerinden emin olmadığı maddeyi seçer','Ürününden bir örnek göstererek ölçüte ilişkin soru sorar','Geri bildirimden sonra değiştirdiği bölümü önceki sürümle karşılaştırır','Örnek ürün ve değerlendirme anahtarı'],
    ['Günlük matematik','İki abonelik teklifini kullanım ihtiyacına göre karşılaştırma','Örnek tekliflerde sabit ve kullanıma bağlı bedeli ayırır','Aynı kullanım için iki toplam bedeli hesaplar','Kullanım artınca uygun seçeneğin değişip değişmediğini açıklar','Kurgusal tarifeler ve hesap makinesi']
  ];
  return group.map(([tag,goal,a,b,c,material])=>[tag,goal,'İki farklı uygulamada üç adımı da öğrencinin kullandığı erişim araçlarıyla ek ipucu olmadan tamamlar.','Önce model olun. Ardından her adımı bağımsız, ipucuyla veya henüz yapamadı olarak işaretleyin.',material,[a,b,c]]);
}
function krIndependentAreas(subjects,g){
  const result={};
  const normalize=t=>t.normalize('NFC').toLocaleLowerCase('tr').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  for(const [subject,rows] of Object.entries(subjects)){
    if(!Array.isArray(rows))continue;
    const items=[],seen=new Set();
    for(const row of rows){
      const steps=row[5]||krLocalSteps[g+'|'+row[1]]||krLocalSteps['*|'+row[1]]||krSharedSteps[row[1]]||[];
      for(const [i,step] of steps.entries()){
        const key=normalize(step);
        if(!key||seen.has(key))continue;
        seen.add(key);
        const product=/tasarla|hazırla|oluştur|yaz(ar|ılı)|üretir|çizer|raporla|sunar|planlar/i.test(step);
        const criterion=product?'İki farklı çalışmada ürünü doğruluk, eksiksizlik ve bağımsızlık açısından ayrı ayrı kontrol edin. Üç koşulun da karşılandığı ürünleri saklayın.':'İki ayrı oturumun her birinde 5 fırsattan en az 4’ünde bağımsız doğru tepkiyi hedefleyin. İpucuyla yapılanları ayrı kaydedin.';
        items.push(['Basamak '+(i+1)+' · '+row[0],step,'Üst hedef · '+row[1]+'. Örnek ölçüt · '+criterion,row[3],row[4]]);
      }
    }
    if(items.length)result['Kısa amaç · '+subject]=items;
  }
  return result;
}
function krApplied(g){
  const early=['0','1','2','oe1'].includes(g),middle=['3','4','5','6','7','8','oe2'].includes(g);
  const groups=early?[
    ['İşlevsel iletişim','kalem|boya kutusu|oyun hamuru|yapboz|resimli kitap|oyuncak tren|top|kukla|çıkartma|ritim çubuğu|büyüteç|renkli kâğıt|yapı bloğu|şekil kartı|oyun minderi',
     'İki seçenekten istenen nesneyi bakış, işaret veya sözcükle seçer|Nesneye uygun resimli iletişim kartını bulur|Nesnenin bulunmadığını fark ettiğinde isteğini iletir|Yanlış nesne sunulunca kabul etmediğini bildirir|İsteği anlaşılmadığında farklı bir iletişim yolu dener|İki örnek arasından tercih ettiği özelliği belirtir|Ortak kullanımda kendi sırasını talep eder|Kullanım sırasında yardım gerektiren adımı gösterir|Etkinliği sürdürme ya da bırakma kararını iletir|Yeni bir iletişim ortağına isteğini bağımsız bildirir',
     'İki nesne ve iletişim panosu','Tercih için bekleyin. Tüm erişilebilir iletişim biçimlerini eşdeğer kabul edin.'],
    ['Görsel olay sırası','çantayı hazırlama|kitap ödünç alma|sınıf bitkisini sulama|oyuncakları toplama|masayı hazırlama|resim sergileme|ayakkabı giyme|bahçeye çıkma|oyuna katılma|okuma köşesini düzenleme|yapbozu tamamlama|sınıfa giriş|mektubu zarfa koyma|kâğıt katlama|kalem kutusunu düzenleme',
     'Fotoğraflar arasından etkinliğin başladığı sahneyi seçer|Etkinlikte gerekli bir aracı resimde gösterir|İki resimden önce gerçekleşen adımı belirler|Üç aşamayı gerçekleşme sırasına dizer|Akışa ait olmayan resmi ayırır|Eksik orta sahneyi seçeneklerden bulur|Yer değiştirmiş iki adımı düzeltir|Son sahneye bakarak etkinliğin bittiğini gösteren ipucunu belirtir|Resim desteğiyle süreci bir arkadaşına anlatır veya canlandırır|Farklı kişilerle çekilmiş yeni fotoğraflarda aynı sırayı kurar',
     'Üç aşamalı fotoğraf dizisi ve bir ilgisiz kart','Önce iki sahneyi modelleyin. Sıra ipuçlarını azaltın.'],
    ['Nesne grupları','düğme resimleri|oyuncak hayvanlar|meyve kartları|renkli bloklar|geometrik şekiller|taşıt resimleri|çiçek kartları|desenli çoraplar|yaprak resimleri|şapka kartları|bardak resimleri|deniz canlısı kartları|spor araçları|kıyafet resimleri|okul eşyaları',
     'Üç seçenek içinden örneğin aynısını seçer|Büyük ve küçük örnekleri iki gruba ayırır|Örneğin rengine uyanları toplar|İki grubun elemanlarını bire bir eşler|Eşlemeden sonra açıkta kalan parçayı gösterir|Bir gruptaki parçaları birer kez sayar|İki gruptan daha az elemanı olanı belirler|Bir ekleme ile iki grubun sayısını eşitler|Önce renk sonra boyut kuralına göre yeniden gruplar|Kendi gruplama kuralını bir örnek ekleyerek gösterir',
     'Farklı renk ve boylarda resim kartları, iki kutu','Önce üç kart kullanın. Eşitleme görevinde gruplar arasında bir fark bırakın.'],
    ['Ses ve sözcük farkındalığı','masa|kedi|balık|kalem|kapı|araba|çorap|elma|bardak|bebek|salıncak|tavşan|çiçek|kitap|sandalye',
     'Söylenen sözcüğün görselini seçer|Yavaşça söylenen sözcüğün hecelerini ritimle gösterir|Her hece için bir işaret yerleştirir|Ayrı söylenen heceleri birleştirip doğru resmi bulur|İlk heceyi iki seçenek arasından ayırt eder|Son heceyi işaretle veya sesle belirtir|Aynı sesle başlayan başka bir resim seçer|Farklı sesle başlayan sözcüğü gruptan çıkarır|İki sözcüğün hece sayılarının aynı olup olmadığını gösterir|Kısa bir cümle içinde hedef sözcüğü duyduğunda kartını kaldırır',
     'Sözcük görseli, ses örnekleri ve hece pulları','Öğrencinin işitsel erişimini kontrol edin. Sözel üretim zorunlu değildir.'],
    ['Konum ve yön','oyuncak araba|bez bebek|sarı küp|oyun topu|tahta kaşık|oyuncak uçak|mavi halka|karton yıldız|oyuncak ayı|renkli mandal|oyun taşı|kumaş balık|keçe çiçek|oyuncak tekne|resim kartı',
     'Modeldeki nesnenin konumunu iki resimden seçer|Nesneyi kutunun içine yerleştirir|Nesneyi kutunun dışına alır|Yönergeyle nesneyi kutunun üstüne koyar|Nesneyi iki kutunun arasına yerleştirir|Kutunun önündeki ve arkasındaki konumları ayırt eder|Birinci konumdan ikinci konuma iki aşamalı yönergeyle geçer|Modelden farklı yerleştirilmiş nesnenin yerini düzeltir|Nesnenin konumunu bir iletişim kartıyla bildirir|Bir arkadaşının nesneyi bulmasına yardımcı olacak konum ipucunu seçer',
     'İki kutu, nesne veya büyütülmüş sembolü','Konumu öğrencinin bakış açısından gösterin. Gerektiğinde seçimle yanıt alın.'],
    ['Sosyal katılım','ortak resim|blok kulesi|eş bulma oyunu|kukla gösterisi|ritim halkası|öykü tamamlama|sınıf posteri|oyuncak dükkânı|resimli tombala|ortak yapboz|hayvan taklidi|renk avı|sınıf maketi|kart sıralama|gölge oyunu',
     'Katılma ya da izleme tercihini belirtir|İki rolden birini seçer|Başlangıç işaretini fark ettiğini gösterir|Ortak materyali kullanmadan önce izin ister|Sıra kendisine geçtiğinde seçtiği katkıyı sunar|Sıra bittiğinde işareti arkadaşına iletir|Arkadaşı katılmak istemediğinde farklı bir seçenek önerir|İhtiyaç duyduğunda mola talep eder|İş birliği sırasında ortaya çıkan anlaşmazlık için iki çözümden birini seçer|Etkinlik sonunda arkadaşının katkısını gösterir',
     'Rol kartları, sıra ve mola sembolleri','Yapılandırılmış oyun sunun. Katılmama kararını hata saymayın.']
  ]:middle?[
    ['Bilgi metnini çözümleme','su döngüsü|geri dönüşüm|güneş sistemi|hayvan göçleri|ormanların işlevleri|mevsimler|yerel el sanatları|toprak oluşumu|depreme hazırlık|sağlıklı iletişim|ulaşım tarihi|enerji tasarrufu|kültürel miras|kütüphaneler|doğal yaşam alanları',
     'Başlık ve görselden hareketle bir okuma sorusu oluşturur|İlk paragrafta doğrudan verilen bilgiyi bulur|Bilinmeyen sözcüğün anlamını bağlamdan seçer|Bir zamirin hangi varlığa gönderme yaptığını belirler|Neden bildiren ifadeyi sonuçla eşler|Ana düşünceyi iki ayrıntıdan ayırır|Bir iddiayı destekleyen cümlenin altını çizer|Metinde yanıtı bulunmayan soruyu ayırt eder|İki paragrafı ortak bir ara başlıkla ilişkilendirir|Metnin temel iletisini iki cümleyle özetler',
     'İki paragraflık neden-sonuç içeren metin ve soru kartları','Ön öğretimde bir paragrafı birlikte işaretleyin. Yoklamada yeni metin kullanın.'],
    ['Veri okuryazarlığı','aylık kitap sayısı|günlük adım sayısı|kütüphane ziyaretleri|yağış miktarı|sınıf kitaplığı dağılımı|ulaşım tercihleri|haftalık okuma süresi|geri dönüşüm miktarı|fidan sayısı|meyve tüketimi|kulüp tercihleri|müze ziyaretleri|spor etkinliğine katılım|su kullanımı|günlük soru sayısı',
     'Grafik başlığından neyin ölçüldüğünü belirtir|Dikey eksende iki çizgi arasındaki değeri bulur|İstenen sütunu doğru kategoriyle eşler|Bir sütunun değerini birimiyle kaydeder|En yüksek ve en düşük değeri belirler|İki sütun arasındaki farkı hesaplar|İki grubun toplamını grafikten çıkarır|Tablodaki eksik hücreyi grafik yardımıyla tamamlar|Veriyle çelişen bir yorumu bulur|Grafikten elde ettiği bir sonucu iki sayıyla destekler',
     'Dört sütunlu grafik ve boş tablo','Kurgusal veriler ve okunaklı eksenler kullanın. Önce birim sonra değer okuyun.'],
    ['Problem çözme','kitap paylaşımı|kırtasiye alışverişi|sınıf gezisi bütçesi|otobüs koltukları|bahçe düzenleme|kumbara birikimi|takım oluşturma|koli paketleme|bilet satışı|meyve kasaları|haftalık harçlık|kitaplık rafları|spor malzemesi dağıtımı|su şişesi paketleri|sınıf panosu maliyeti',
     'Soruda bulması gereken niceliği kendi ifadesiyle belirtir|İşlem için gerekli sayıları işaretler|Gereksiz bir sayısal bilgiyi ayıklar|Verilenleri bir şema üzerinde gösterir|Şemaya uygun işlemi seçeneklerden seçer|İşlemden önce yaklaşık sonuç aralığı belirler|İşlemi basamakları koruyarak tamamlar|Sonucu soruda istenen birimle ifade eder|Yanlış çözümde ilk hatalı işlemi gösterir|Bir veriyi değiştirip sonucun nasıl değiştiğini açıklar',
     'Bir gereksiz bilgi içeren problem, şema ve hatalı örnek','Sayı aralığını öğrenciye göre belirleyin. İşlem ve anlamlandırmayı ayrı kaydedin.'],
    ['Yazılı anlatım','okul gezisi|sınıfta iş birliği|sevdiğim bir kitap|unutamadığım bir gün|yeni bir beceri|mahallemdeki park|bir doğa gözlemi|okulda bir değişiklik|sevdiğim oyun|bilim şenliği|kültür günü|bir yardım deneyimi|tatil anısı|sınıf kitaplığı önerisi|bir spor karşılaşması',
     'Konuyla ilgili üç anahtar sözcük seçer|Yazacağı metnin okuyucusunu belirler|Ana düşünceyi bir cümleyle yazar|Ana düşünceyi destekleyen bir örnek ekler|Üç cümleyi anlamlı sıraya koyar|İki cümleyi uygun bir bağlaçla birleştirir|Konudan uzaklaşan cümleyi çıkarır|Cümle sonlarındaki noktalama işaretlerini düzeltir|Yazısına içeriği yansıtan bir başlık verir|Geri bildirim doğrultusunda bir cümleyi daha açık biçimde yeniden yazar',
     'Anahtar sözcük kartları ve yazı kontrol listesi','Klavye veya konuşmadan metne erişim sağlayın. İçeriği el yazısından ayrı puanlayın.'],
    ['Çalışmayı yönetme','paragraf soruları|kesir problemleri|yabancı dil sözcükleri|harita okuma|geometrik şekiller|bilimsel kavramlar|yazım kuralları|tarih şeridi|oran problemleri|tablo yorumlama|sözcükte anlam|ölçme birimleri|doğal sayılar|fen deney raporu|sosyal bilgiler sunumu',
     'Çalışma için somut bir bitirme ölçütü seçer|Başlamadan önce gereken iki kaynağı hazırlar|Görevi üç küçük adıma ayırır|İlk adım için süre tahminini kaydeder|Tamamladığı adımı listede işaretler|Takıldığı noktayı örnek üzerinden gösterir|Yardım istediği adımı soru haline getirir|Örnekle kendi çalışması arasındaki farkı bulur|Düzeltmeden sonra aynı beceriyi yeni bir örnekte uygular|Ertesi gün için tekrar gerektiren bir adımı seçer',
     'Görev kartı, süre göstergesi ve izleme çizelgesi','Yapılacak işi öğrenciyle kararlaştırın. Süreyi başarı ölçütü olarak tek başına kullanmayın.'],
    ['Okulda iletişim','grup ödevi|oyun kuralı|sıra bekleme|ödünç eşya|kulüp seçimi|sunum sırası|teneffüs etkinliği|oturma düzeni|proje görevi|ortak materyal|takım kaptanlığı|sınıf içi gürültü|çalışma alanı|ortak karar|grup mesajı',
     'Örnek olayda tarafların farklı isteklerini ayırır|Olayda gözlenebilen davranışı yorumdan ayırır|Kendi ihtiyacını suçlamadan ifade eder|Karşısındakinin isteğini kendi sözcükleriyle özetler|Anlamadığı ifadeyi açıklığa kavuşturan bir soru sorar|Katılmadığı bir isteğe sınır belirten yanıt verir|İki tarafın da değerlendirebileceği bir alternatif sunar|Uzlaşma sağlanamadığında destek alacağı yetişkini seçer|Karar verilen çözümün ilk adımını canlandırır|Çözümün işe yarayıp yaramadığını gösterecek davranışı belirtir',
     'Kurgusal olay kartları ve yanıt seçenekleri','Gerçek akran isimlerini kullanmadan kısa rol çalışması yapın.']
  ]:[
    ['Günlük bütçe','ulaşım kartı|telefon paketi|kurs ücreti|okul malzemesi|öğle yemeği|spor üyeliği|kitap siparişi|internet aboneliği|kişisel bakım ürünü|atölye malzemesi|baskı hizmeti|müze gezisi|bisiklet bakımı|kargo gönderimi|şehirler arası yolculuk',
     'Örnek fiyat listesinde birim bedeli belirler|İki teklifin aynı süreyi veya miktarı kapsayıp kapsamadığını kontrol eder|İhtiyaç duyulan miktar için ara toplamı hesaplar|Ek ücretin genel toplama etkisini gösterir|İndirim tutarını verilen oranla hesaplar|Ödenecek tutarı belirlenen bütçeyle karşılaştırır|İki seçeneğin maliyet farkını birimiyle belirtir|Örnek ödeme belgesindeki hatalı kalemi bulur|Bütçe aşıldığında ihtiyaca uygun bir alternatif belirler|Seçimini fiyat ve kullanım miktarıyla gerekçelendirir',
     'İki kurgusal teklif, ek ücret ve indirim kartı','Gerçek finansal veri istemeyin. Gerektiğinde hesap makinesi kullanın.'],
    ['İş yaşamına hazırlık','dosya etiketleme|arşiv sıralama|ürün paketleme|malzeme sayımı|raf düzenleme|masa hazırlama|evrak dağıtımı|sipariş kontrolü|sergi hazırlama|ürün fotoğraflama|stok çizelgesi hazırlama|duyuru asma|kitap tasnifi|görev listesi hazırlama|etiket kontrolü',
     'Örnek iş kartında beklenen çıktıyı işaretler|Gerekli araçları gereksiz olanlardan ayırır|Göreve başlamadan önce eksik malzemeyi bildirir|İşlem kartlarını uygulama sırasına dizer|İlk işlem basamağını modele uygun tamamlar|Tamamlanan ürünleri kontrol alanına ayırır|Örnek standartla uyuşmayan ürünü belirler|Bulduğu hataya uygun düzeltmeyi uygular|Tamamladığı iş miktarını forma kaydeder|Teslim sırasında işlem sonucunu ve eksik kalan adımı bildirir',
     'Görsel iş kartı, örnek ürün ve kontrol listesi','Güvenli sınıf benzetimi yapın. Hız yerine işlemlerin doğruluğunu değerlendirin.'],
    ['Dijital belge yönetimi','öz geçmiş|staj günlüğü|ders sunumu|proje raporu|okuma listesi|haftalık çizelge|etkinlik afişi|gezi planı|ürün kataloğu|başvuru taslağı|toplantı notu|laboratuvar raporu|görev tablosu|çalışma portfolyosu|kulüp bülteni',
     'Verilen dosyalar arasında istenen belgeyi bulur|Belgenin en güncel sürümünü tarih bilgisinden seçer|Düzenleme için ayrı bir taslak kopyası oluşturur|İstenen başlığı belgede doğru bölüme yerleştirir|Örnek belgede eksik bir alanı tespit eder|Paylaşıma uygun olmayan örnek kişisel bilgiyi işaretler|Belge adını içerik ve sürüm belirtecek şekilde düzenler|İstenen dosya türünde ikinci bir kopya kaydeder|Ön izlemede taşan bir öğeyi düzeltir|Hazırlanan belgeyi hedef klasörde yeniden bulup açar',
     'Çevrimdışı örnek klasör ve kurgu belgeler','Örnek verilerle çalışın. Dışarıya belge göndermeyin.'],
    ['Kaynak değerlendirme','iklim değişikliği|enerji üretimi|ulaşım sistemleri|sosyal medya kullanımı|meslek tanıtımı|tarihî eserler|kentleşme|yapay zekâ|çevre kirliliği|kültürel etkinlikler|yenilenebilir kaynaklar|sıfır atık|doğal afetler|su kaynakları|eğitim teknolojileri',
     'İncelenen yazıda ana iddiayı belirler|Kaynakta yazar veya kurum bilgisini bulur|İki metnin yayın tarihlerini karşılaştırır|Doğrulanabilir ifadeyi kişisel görüşten ayırır|İddiayı destekleyen verinin yerini gösterir|Başlık ile metin arasındaki uyumsuzluğu belirtir|İki kaynakta ortak verilen bilgiyi seçer|Farklı sonuçlar için olası bir veri farkı gösterir|Eksik kanıtı araştırmak için bir soru oluşturur|Kısa bir sonuç yazıp kullandığı kaynağı belirtir',
     'Kaynak ve tarih bilgileri görünen iki kısa yazı','Farklı bakış açılarına sahip kısa metinler sunun. Yanıtın dayanağını ayrıca isteyin.'],
    ['Bağımsız başvuru','kütüphane üyeliği|öğrenci ulaşım kartı|meslek kursu|staj yeri|spor kulübü|atölye kaydı|okul gezisi|sergi katılımı|gönüllülük etkinliği|bilim fuarı|dil kursu|öğrenci topluluğu|yarışma kaydı|kariyer günü|sanat kursu',
     'Örnek duyuruda başvuru amacını belirtir|Katılım koşullarını örnek aday bilgileriyle karşılaştırır|Son başvuru tarihini takvimde gösterir|Gerekli belgeleri duyurudan listeye aktarır|Örnek dosyada eksik belgeyi belirler|Kurgusal başvuru formunda gerekli alanları seçer|Örnek aday bilgilerini ilgili alanlarla eşler|Kontrol sırasında tutarsız bir kaydı düzeltir|Bilgi almak için ilgili birime yönelteceği soruyu oluşturur|Başvuru sonrası sonucu izleme adımını takvime ekler',
     'Kurgusal duyuru, aday kartı ve boş form','Gerçek başvuru yapmadan örnek kayıt üzerinden çalışın.'],
    ['Zaman ve rota planlama','okula ulaşım|staj başlangıcı|kütüphane ziyareti|kurs oturumu|müze ziyareti|spor antrenmanı|sınav salonuna ulaşım|kulüp toplantısı|okul gezisi|tiyatro gösterimi|proje sunumu|atölye çalışması|mezuniyet provası|meslek tanıtım günü|sergi açılışı',
     'Etkinliğin başlangıç saatini duyurudan bulur|Başlangıç ve varış noktalarını krokide gösterir|İki olası güzergâhı renk veya sembolle ayırır|Yolculuğun iki bölümüne ait süreleri toplar|Bekleme süresini toplam süreye ekler|Zamanında varmak için en geç çıkış saatini belirler|Uygun seferi örnek tarifeden seçer|Bir sefer iptalinde alternatif güzergâhı belirler|Gecikme halinde bilgi vereceği kişiye kısa bir mesaj taslağı hazırlar|Planlanan süre ile gerçekleşen süre arasındaki farkı hesaplar',
     'Kurgusal kroki, saat çizelgesi ve değişiklik kartı','Gerçek konum veya adres kullanmadan masa başında çalışın.']
  ];
  const result={};
  for(const [area,contexts,actions,material,method] of groups){
    const topics=contexts.split('|'),steps=actions.split('|');
    for(let start=0;start<topics.length;start+=5){
      const set=topics.slice(start,start+5);
      const title='Kısa amaç · '+area+' · '+(start/5+1);
      result[title]=set.flatMap(context=>steps.map((action,i)=>{
        const criterion=/yazar|hazırlar|oluşturur|gerekçelendirir|kaydeder|düzeltir|özetler|önerir|açıklar/.test(action)?
        'İki farklı üründe hedef adımın doğruluğunu ve aldığı desteği ayrı kaydedin. Her iki üründe de ek ipucu olmadan doğru uygulamayı arayın.':
        'İki ayrı oturumda üçer uygun fırsat sunun. Her oturumda en az iki bağımsız doğru yanıtı hedefleyin. Yanıt verilmediyse nedenini gözden geçirin.';
        return [area+' · '+(i+1),context+' — '+action,'Üst hedef · '+area+' becerilerini günlük görevlerde kullanma. Örnek ölçüt · '+criterion,method,material];
      }));
    }
  }
  return result;
}
function krExtendBand(data){
  for(const [g,subjects] of Object.entries(data)){
    subjects['Yaşam ve öğrenme becerileri · Uygulama']=krLifeGoals(g);
    Object.assign(subjects,krIndependentAreas(subjects,g),krApplied(g));
  }
  return data;
}
async function loadBand(band){
  if(dbCache[band]) return dbCache[band];
  try{
    const embedded=document.getElementById('kr-pool-'+band);
    if(embedded){
      const data=JSON.parse(embedded.textContent);
      krExtendBand(data);
      return dbCache[band]=data;
    }
    const res=await fetch('bep-data-'+band+'.json?v=7');
    if(!res.ok) throw new Error('HTTP '+res.status);
    const data=await res.json();
    krExtendBand(data);
    dbCache[band]=data;
    return data;
  }catch(e){
    return null;
  }
}

let profilesCache=null;
async function loadProfiles(){
  if(profilesCache) return profilesCache;
  try{
    const embedded=document.getElementById('kr-pool-profiller');
    if(embedded)return profilesCache=JSON.parse(embedded.textContent);
    const res=await fetch('bep-data-profiller.json?v=4');
    if(!res.ok) throw new Error('HTTP '+res.status);
    profilesCache=await res.json();
    return profilesCache;
  }catch(e){
    return null;
  }
}
function getProfileModulesForDiag(profData, diagVal){
  if(!profData || !profData._map || !profData.modules) return [];
  const names=profData._map[diagVal];
  if(!Array.isArray(names)) return [];
  return names.filter(n=>Array.isArray(profData.modules[n])).map(n=>({name:n, items:profData.modules[n]}));
}
function resolveAreaItems(bandData, profData, g, areaVal){
  if(profData && profData.modules && Array.isArray(profData.modules[areaVal])) return profData.modules[areaVal];
  if(bandData && bandData[g] && Array.isArray(bandData[g][areaVal])) return bandData[g][areaVal];
  return FALLBACK_ITEMS;
}

const skillList=document.getElementById('skillList');
const areaEl=document.getElementById('bepArea');
const typeEl=document.getElementById('bepType');
const diagEl=document.getElementById('bepDiag');
const gradeEl=document.getElementById('bepGrade');
const searchEl=document.getElementById('skillSearch');
const tymmStatusEl=document.getElementById('tymmStatus');
const step2TitleEl=document.getElementById('step2Title');
const supportSvcEl=document.getElementById('bepSupportSvc');
const behavEl=document.getElementById('bepBehav');

const KNOWN_SUPPORT_DEFAULTS=new Set([supportSvcEl?supportSvcEl.value:''].concat(Object.values(DIAG_PRESETS).map(p=>p.support)));
const KNOWN_BEHAV_DEFAULTS=new Set([behavEl?behavEl.value:''].concat(Object.values(DIAG_PRESETS).map(p=>p.behav)));
function applyDiagPresets(diagVal){
  const preset=DIAG_PRESETS[diagVal];
  if(!preset) return;
  if(supportSvcEl && (KNOWN_SUPPORT_DEFAULTS.has(supportSvcEl.value.trim()) || !supportSvcEl.value.trim())){
    supportSvcEl.value='BEP geliştirme birimince belirlenecek';
  }
  if(behavEl && (KNOWN_BEHAV_DEFAULTS.has(behavEl.value.trim()) || !behavEl.value.trim())){
    behavEl.value=preset.behav;
  }
}

let currentItems=[],goalRules=[];
function customGoal(item,i,rules){
 const v=rules?.[i];
 if(!v||v.title!==item[1])return item[2];
 const criterion=String(v.criterion||'').trim().slice(0,150);
 const tool=String(v.tool||'').trim().slice(0,110);
 return [criterion?'Başarı ölçütü · '+criterion:item[2],tool?'Değerlendirme · '+tool:''].filter(Boolean).join(' · ');
}
let scores=[], selectedTargets=[],reviewWeeks=[];
const evidenceFields=['bepCorrectCount','bepTrialCount','bepIndepLevel','bepPromptNeed','bepGeneralization','bepRetention','bepObsTool','bepObsDate','bepObsNote','bepVoice','bepFamilyVoice'];
function setEvidence(data={}){
  window.dispatchEvent(new Event('kr:bepRecordChanged'));
  for(const id of evidenceFields)document.getElementById(id).value=data[id]||'';
  document.getElementById('bepEligible').checked=false;document.getElementById('bepHours').value='';
}
function readEvidence(){return Object.fromEntries(evidenceFields.map(id=>[id,document.getElementById(id).value]));}

function updateTymmStrip(subjCount, profCount){
  const g=gradeEl.value;
  const levelLabel=getLevelLabel(g);
  const isTymm=TYMM_GRADES.has(g);
  const diffMode=typeEl.value==='ZEP'?'Zenginleştirme (ZEP)':'Destekleme (BEP)';
  const planUrl=Number(g)<=8?'https://tymm.meb.gov.tr/taslak-cerceve-planlari/temel-egitim':'https://tymm.meb.gov.tr/taslak-cerceve-planlari/ortaogretim';
  const gText=String(g).startsWith('oe')?getLevelLabel(g):(g==='0'?'Okul Öncesi (36–72 Ay)':g+'. sınıf');
  const profInfo=profCount?' + <strong>'+profCount+' destek modülü</strong>':'';
  const dbInfo=subjCount?' · Bu sınıfta <strong>'+subjCount+' ders/alan</strong>'+profInfo+' yüklendi.':'';
  if(isTymm){
    tymmStatusEl.innerHTML='<span class="tymm-pill">'+(g==='0'?'TYMM Aktif · Okul Öncesi':'TYMM Aktif · '+g+'. Sınıf')+'</span><span>2026–2027 eğitim-öğretim yılında <strong>'+gText+'</strong> Türkiye Yüzyılı Maarif Modeli kapsamındadır. Taslak <strong>'+diffMode+'</strong> farklılaştırmasıyla hazırlanır'+dbInfo+' (<a href="'+planUrl+'" target="_blank" rel="noopener noreferrer">MEB Çerçeve Planı</a>)</span>';
    step2TitleEl.textContent=(g==='0'?'2. Adım · Okul Öncesi TYMM':'2. Adım · '+g+'. Sınıf TYMM')+' Beceri Örneklerini 1–5 Arası Puanlayın';
  }else{
    tymmStatusEl.innerHTML='<span class="tymm-pill alt">'+(String(g).startsWith('oe')?'Özel Eğitim Programı · '+levelLabel:'Mevcut Program · '+g+'. Sınıf')+'</span><span>2026–2027 yılında <strong>'+gText+'</strong> mevcut öğretim programı kapsamındadır; taslak <strong>'+diffMode+'</strong> uyarlamalarıyla hazırlanır'+dbInfo+'</span>';
    step2TitleEl.textContent='2. Adım · '+(String(g).startsWith('oe')?levelLabel:g+'. Sınıf')+' Kazanım / Becerilerini 1–5 Arası Puanlayın';
  }
}

let onDraftChange=()=>{};

async function syncGradeSubjects(preferZep, preferredArea, savedScores){
  const g=gradeEl.value;
  const band=getBand(g);
  skillList.innerHTML='<p style="font-size:14px;color:#5d4e63">Sınıf düzeyine ait ders ve öğrenme çıktıları yükleniyor...</p>';
  const [bandData, profData]=await Promise.all([loadBand(band), loadProfiles()]);
  const prevArea=preferredArea||areaEl.value;
  const profModules=getProfileModulesForDiag(profData, diagEl.value);
  areaEl.innerHTML='';
  if(bandData && bandData[g]){
    const allSubjects=Object.keys(bandData[g]);
    const subjects=allSubjects.filter(s=>!s.startsWith('Kısa amaç · '));
    const allValues=[];
    if(profModules.length){
      const ogProf=document.createElement('optgroup');
      ogProf.label='Seçili Tanıya Özel Destek Modülleri';
      profModules.forEach(m=>{
        const opt=document.createElement('option');
        opt.value=m.name;opt.textContent=m.name;
        ogProf.appendChild(opt);
        allValues.push(m.name);
      });
      areaEl.appendChild(ogProf);

      const ogGrade=document.createElement('optgroup');
      ogGrade.label=(String(g).startsWith('oe')?getLevelLabel(g):(g==='0'?'Okul Öncesi':g+'. Sınıf'))+' Ders / Gelişim Alanları';
      subjects.forEach(s=>{
        const opt=document.createElement('option');
        opt.value=s;opt.textContent=s;
        ogGrade.appendChild(opt);
        allValues.push(s);
      });
      areaEl.appendChild(ogGrade);
    }else{
      subjects.forEach(s=>{
        const opt=document.createElement('option');
        opt.value=s;opt.textContent=s;
        areaEl.appendChild(opt);
        allValues.push(s);
      });
    }
    const shortGroup=document.createElement('optgroup');
    shortGroup.label='Kısa dönemli amaçlar · Tek tek seç ve izle';
    for(const name of allSubjects.filter(s=>s.startsWith('Kısa amaç · '))){
      shortGroup.appendChild(new Option(name,name));allValues.push(name);
    }
    if(shortGroup.children.length)areaEl.appendChild(shortGroup);
    if(preferredArea && allValues.includes(preferredArea)){
      areaEl.value=preferredArea;
    }else if(preferZep){
      const zSubj=allValues.find(s=>s.toUpperCase().includes('ZEP'));
      if(zSubj) areaEl.value=zSubj;
    }else if(allValues.includes(prevArea)){
      areaEl.value=prevArea;
    }else if(profModules.length){
      areaEl.value=profModules[0].name;
    }else if(subjects.length){
      areaEl.value=subjects[0];
    }
    updateTymmStrip(subjects.length, profModules.length);
    loadSubjectItems(resolveAreaItems(bandData, profData, g, areaEl.value), savedScores);
    return profModules.length;
  }else{
    const opt=document.createElement('option');
    opt.value='Genel Alan';opt.textContent='Ders havuzu açılamadı · Genel gözlem örneği';
    areaEl.appendChild(opt);
    updateTymmStrip(0, 0);
    loadSubjectItems(FALLBACK_ITEMS, savedScores);
    return 0;
  }
}

function loadSubjectItems(items, savedScores){
  currentItems=items;reviewWeeks=[];goalRules=[];
  document.getElementById('bepEligible').checked=false;
  document.getElementById('bepHours').value='';
  if(Array.isArray(savedScores) && savedScores.length===items.length && savedScores.every(n=>Number.isInteger(n)&&n>=0&&n<=5)){
    scores=savedScores.slice();
  }else{
    scores=items.map(()=>0);
  }
  selectedTargets=scores.map(n=>n>0&&n<=3);
  if(searchEl) searchEl.value='';
  renderSkills();
}

function makeTymmCode(g, areaName, idx, itemTag, itemTopic){
  if(currentItems===FALLBACK_ITEMS)return 'KR-Genel-'+(idx+1);
  if(areaName?.startsWith('Kısa amaç · ')||areaName==='Yaşam ve öğrenme becerileri · Uygulama')return 'KR-Yerel-'+g+'-'+(idx+1);
  if(window.KR_TYMM && typeof window.KR_TYMM.code==='function'){
    return window.KR_TYMM.code(g, areaName, idx, itemTag, itemTopic, currentItems);
  }
  const gTag=g==='oe1'?'ÖE1':g==='oe2'?'ÖE2':g==='oe3'?'ÖE3':g==='oem'?'ÖEM':(g==='0'?'OÖ':String(g));
  return 'KR-'+gTag+'-'+(idx+1);
}

function krBatchMatch(students,records,cls){
 const norm=v=>window.KRStudentCode.read(v);
 const group=s=>String(s.className||'GENEL').trim().toUpperCase();
 const matches=[];
 const codes=students.map(s=>norm(s.name));
 const byCode=code=>records.filter(r=>r&&norm(r.code)===code);
 const add=(code,label,rec,error='')=>{
   if(rec&&!error){
     if(rec.type!=='BEP')error='BEP kaydı değil';
     else if(!rec.area||!rec.grade||!Array.isArray(rec.scores)||!Array.isArray(rec.selectedTargets))error='Hedef seçip klasöre kaydedin';
     else if(rec.batchClone)error='Kopya kaydı inceleyip yeniden kaydedin';
     else if(byCode(code).filter(v=>v.area===rec.area&&v.grade===rec.grade).length!==1)error='Aynı öğrenci ve ders için birden fazla kayıt';
     else if(codes.filter(c=>c===code).length>1)error='Öğrenci kodu listede birden fazla kullanılmış';
     else if(cls){
       const grade=label.match(/^(\d{1,2})(?:\D|$)/);
       if(grade&&/^\d+$/.test(rec.grade)&&Number(grade[1])!==Number(rec.grade))error='Sınıf düzeyi uyuşmuyor';
     }
   }
   matches.push({code,label,rec,error});
 };
 if(cls){
   for(const s of students.filter(v=>group(v)===cls)){
     const code=norm(s.name);
     if(!code){add('',cls,null,'Geçerli öğrenci kodu gerekli');continue}
     const plans=byCode(code);
     if(!plans.length)add(code,cls,null,'BEP klasöründe kayıt yok');
     for(const rec of plans)add(code,cls,rec);
   }
 }else for(const rec of records){
   const code=norm(rec?.code);add(code,'Klasör',rec,code?'':'Geçersiz kod');
 }
 return matches;
}
function krBatchTargets(rec,items){
 if(!items||items===FALLBACK_ITEMS||items.length!==rec.scores.length||items.length!==rec.selectedTargets.length)throw Error('Ders içeriğini yeniden kontrol edin');
 const targets=[];
 items.forEach((it,i)=>{
   const score=rec.scores[i];
   if(!Number.isInteger(score)||score<0||score>5||typeof rec.selectedTargets[i]!=='boolean')throw Error('Geçersiz puan veya seçim');
   if(!rec.selectedTargets[i])return;
   if(!score||rec.targetNames&&rec.targetNames[i]!==it[1])throw Error('Hedef veya puan değişmiş. Kaydı yenileyin');
   targets.push({name:it[1],tag:it[0],desc:customGoal(it,i,rec.goalRules),method:it[3],mat:it[4],score,steps:krPlanSteps(rec.grade,it,score,'BEP')});
 });
 if(!targets.length)throw Error('Ölçülmüş ve seçilmiş hedef yok');
 return targets;
}
function krBatchPlan(ctx,r,from,to){
 const lines=['Öğrenci kodu · '+r.code+'   |   '+ctx.year+'   |   '+ctx.areaLabel,
   'Düzey · '+(/^\d+$/.test(r.grade)&&+r.grade>0?r.grade+'. sınıf':getLevelLabel(r.grade)),
   'Dönem · '+from.split('-').reverse().join('.')+' – '+to.split('-').reverse().join('.'),
   'Okul · '+(r.school||'__________'),'Sorumlu · '+(r.resp||'__________'),
   'Seçili hedefler ve öğretim planı'];
 ctx.targets.forEach((t,i)=>lines.push('',(i+1)+'. '+t.name,'Başlangıç performansı · '+t.score+'/5','Hedef ve ölçüt · '+t.desc,...t.steps,'Yöntem · '+t.method,'Materyal · '+[t.mat,r.mat].filter(Boolean).join(' / ')));
 lines.push('','Destek hizmeti · '+(r.supportSvc||'__________'),'Öğretim düzenlemesi · '+(r.behav||'__________'),'BEP geliştirme birimi değerlendirmesi ve imzalar · __________________');
 return lines.join('\n');
}
function krBatchZip(prepared,kinds,from,to,D){
 const files=[];
 const titles={plan:'Bireyselleştirilmiş eğitim planı taslağı',report:'Dönem sonu değerlendirme raporu',family:'Veli gelişim karnesi'};
 const names={plan:'BEP',report:'Donem',family:'Veli'};
 for(const [index,p] of prepared.entries()){
   const {rec,ctx,code,data}=p;
   const folder=String(index+1).padStart(2,'0')+'-'+code+'/';
   for(const k of kinds){
     if(k!=='plan'&&!data.some(d=>d.rows.length))continue;
     const text=k==='plan'?krBatchPlan(ctx,rec,from,to):krPeriodText(ctx,code,data,from,to,k);
     const html='<h1>'+titles[k]+'</h1>'+text.split(/\r?\n/).map(line=>{
       const tag=/^\d+\.\s/.test(line)?'h2':'p';
       return '<'+tag+'>'+escR(line)+'</'+tag+'>';
     }).join('');
     files.push({name:folder+names[k]+'.docx',data:D.buildDocxUint8Array(titles[k],html)});
   }
 }
 if(!files.length)throw Error('Seçili belgeler için yeterli kayıt yok.');
 return {bytes:D.makeZip(files),count:files.length};
}
function krBatchSummary(list,kinds,scope,year,from,to){
 const count=arr=>new Set(arr.map(p=>p.code).filter(Boolean)).size;
 const chosen=list.filter(p=>!p.error&&p.box.checked);
 const selected=count(chosen);
 const checks=[['Kod','Ders','Durum','Hedef','Ölçülen','Ölçümsüz','ZIP belge sayısı']];
 const missing=[['Kod','Ders','Kontrol veya eksik','Yapılacak işlem']];
 const byStudent=new Map();
 let files=0,measured=0,targets=0,issues=0;
 const items=list.map(p=>{
   const name=p.rec?.area||'—',code=p.code||'Kod yok';
   if(p.error){
     checks.push([code,name,'Kullanılamıyor',null,null,null,0]);
     missing.push([code,name,p.error,'Listeyi veya BEP klasörünü düzeltip kontrolü tekrarlayın.']);
     issues++;return true;
   }
   const n=p.data.length,m=p.data.filter(d=>d.rows.length).length;
   const k=p.box.checked?kinds.filter(v=>v==='plan'||m>0).length:0;
   const legacy=!p.rec.batchYear||!p.rec.targetNames;
   checks.push([code,name,p.box.checked?'Seçildi':'Seçilmedi',n,m,n-m,k]);
   if(legacy)missing.push([code,name,'Eski kayıt','Eğitim yılını ve hedefleri teyit edip yeniden kaydedin.']);
   if(m<n)missing.push([code,name,(n-m)+' hedefte ölçüm yok',m?'Eksik hedeflerin gözlemlerini tamamlayın.':'Önce tarihli ölçüm girin. Yalnız BEP taslağı mevcut.']);
   if(p.box.checked){
     files+=k;measured+=m;targets+=n;
     const s=byStudent.get(code)||[code,0,0,0,0,0];
     s[1]++;s[2]+=n;s[3]+=m;s[4]+=n-m;s[5]+=k;byStudent.set(code,s);
   }
   for(const v of p.quality||[])missing.push([code,name,v.issue,v.fix]);
   return legacy||m<n||!!p.quality?.length;
 });
 const summary=[['Kapsam','Değer'],['Kaynak',scope],['Eğitim yılı',year],['Başlangıç',from],['Bitiş',to],
 ['Farklı geçerli kod',count(list)],['Kullanılamayan satır',issues],['Seçili öğrenci kodu',selected],['Seçili ders kaydı',chosen.length],['Seçili hedef',targets],['Ölçüm bulunan hedef',measured],['Ölçümsüz hedef',targets-measured],['Beklenen Word belgesi',files],
 ['Not','Ölçüm bulunması başarı anlamına gelmez. Kontrol sayfaları seçilmeyen kayıtları da kapsar.']];
 return {items,files,selected,issues,total:count(list),measured,targets,lessons:chosen.length,
 sheets:[{name:'Sınıf özeti',rows:summary},{name:'Seçili öğrenciler',rows:[['Kod','Ders sayısı','Hedef','Ölçülen','Ölçümsüz','Belge'],...byStudent.values()]},{name:'Tüm kayıtlar',rows:checks},{name:'Kontrol listesi',rows:missing}]};
}
function krInitBatch(){
 const panel=document.getElementById('krBatch');
 if(!panel)return;
 const get=id=>document.getElementById(id);
 const cls=get('krClass'),from=get('krFrom'),to=get('krTo'),year=get('krYear'),view=get('krMatchesBatch'),status=get('krBatchState'),save=get('krPack'),check=get('krCheck');
 const readList=()=>{const a=JSON.parse(localStorage.getItem('kr_kocluk_ogrenciler_v1')||'[]');if(!Array.isArray(a))throw Error();return a};
 let seq=0,prepared=[],snapshot='';
 const stats=get('krBatchStats'),excel=get('krBatchExcel'),filter=get('krBatchOnly');
 let checkedList=[],lines=[];
 const kindsNow=()=>['plan','report','family'].filter(k=>get('krDoc-'+k).checked);
 const report=()=>krBatchSummary(checkedList,kindsNow(),cls.value||'BEP klasörü',year.value.trim(),from.value,to.value);
 function display(){
   if(!checkedList.length)return;
   const s=report(),flagged=s.items.filter(Boolean).length;
   stats.textContent=s.total+' farklı kod · '+s.issues+' kullanılamayan satır · '+flagged+' kontrol gerektiren satır. Seçim → '+s.selected+' öğrenci, '+s.lessons+' ders kaydı, '+s.measured+'/'+s.targets+' hedefte ölçüm, '+s.files+' Word belgesi.';
   lines.forEach((nodes,i)=>nodes.forEach(node=>node.hidden=filter.checked&&!s.items[i]));
   save.disabled=!s.files;excel.disabled=false;
   if(filter.checked&&!flagged)status.textContent='Kontrol bekleyen kayıt yok.';
   else status.textContent=s.files?'Filtre yalnızca görünümü değiştirir. ZIP tüm işaretli kayıtları kapsar.':'Belge üretilebilmesi için uygun bir kayıt ve belge türü seçin.';
 }
 function stale(){
   return snapshot!==stamp()||prepared.some(p=>JSON.stringify(p.data)!==JSON.stringify(krPeriodData(p.ctx,p.code,from.value,to.value,localStorage)));
 }
 excel.onclick=()=>{
   try{
     if(!checkedList.length||stale()){reset();status.textContent='Kayıtlar değişti. Listeyi yeniden kontrol edin.';return}
     window.KR_XLSX.downloadWorkbook('BEP-Sinif-Kontrol-'+to.value+'.xlsx',report().sheets);
   }catch{status.textContent='Kontrol tablosu oluşturulamadı. Kayıtları ve Excel aracını kontrol edin.'}
 };
 filter.onchange=display;
 for(const k of ['plan','report','family'])get('krDoc-'+k).addEventListener('change',display);

 const stamp=()=>JSON.stringify([getRoster(),readList().map(s=>[s.name,s.className]),year.value,from.value,to.value,cls.value]);
 function reset(){seq++;prepared=[];checkedList=[];lines=[];stats.textContent='';filter.checked=false;excel.disabled=true;save.disabled=true;view.replaceChildren();status.textContent=''}
 function setup(){
   reset();
   try{
     const groups=[...new Set(readList().map(s=>String(s.className||'GENEL').trim().toUpperCase()))].sort((a,b)=>a.localeCompare(b,'tr',{numeric:true}));
     const prev=cls.value;cls.replaceChildren(new Option('BEP klasöründeki tüm ders kayıtları',''));
     groups.forEach(g=>cls.add(new Option('Şube · '+g,g)));cls.value=groups.includes(prev)?prev:groups[0]||'';
     from.value=get('bepStart').value;to.value=get('bepEnd').value;year.value=get('bepYear').value;
   }catch{status.textContent='Öğrenci listesi okunamadı. Depolama ayarlarınızı kontrol edin.'}
 }
 panel.ontoggle=()=>{if(panel.open)setup()};
 window.addEventListener('kr:studentsImported',()=>{if(panel.open)setup()});
 for(const field of [cls,from,to,year])field.addEventListener('input',reset);
 check.onclick=async()=>{
   reset();const ticket=seq;
   if(!year.value.trim()||!from.value||!to.value||from.value>to.value){status.textContent='Yıl ve tarih aralığını kontrol edin.';return}
   try{
    snapshot=stamp();
    const list=krBatchMatch(readList(),getRoster(),cls.value);
    if(!list.length){status.textContent='Bu seçimde kayıt bulunamadı.';return}
    status.textContent='Hedefler ve ölçümler kontrol ediliyor…';
    const bands=[...new Set(list.filter(p=>!p.error).map(p=>getBand(p.rec.grade)))];
    const values=await Promise.all(bands.map(loadBand)),profiles=await loadProfiles();
    if(ticket!==seq)return;
    if(snapshot!==stamp()){status.textContent='Kayıtlar değişti. Kontrolü tekrarlayın.';return}
    for(const p of list){
      const {rec:r,code}=p;
      const label=document.createElement('label'),box=document.createElement('input');
      label.style.cssText='display:block;padding:8px;border-bottom:1px solid #dadde1;overflow-wrap:anywhere';box.type='checkbox';box.style.width='auto';
      let detail='';
      if(!p.error)try{
        if(r.batchYear&&r.batchYear!==year.value.trim())throw Error('Eğitim yılı farklı');
        const bank=values[bands.indexOf(getBand(r.grade))];
        const items=resolveAreaItems(bank,profiles,r.grade,r.area);
        const targets=krBatchTargets(r,items);
        p.ctx={gradeVal:r.grade,areaLabel:r.area,year:year.value.trim(),targets};
        p.quality=krQuality(targets,r.evidence,from.value,to.value,year.value.trim(),new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul'}).format(new Date()));
        const blocked=p.quality.filter(v=>v.stop);
        if(blocked.length)throw Error(blocked.map(v=>v.issue+' — '+v.fix).join(' / '));
        p.data=krPeriodData(p.ctx,code,from.value,to.value,localStorage);
        const measured=p.data.filter(d=>d.rows.length).length;
        const legacy=!r.batchYear||!r.targetNames;
        detail=targets.length+' hedef · '+measured+' hedefte ölçüm'+(measured?'':' · Yalnız BEP taslağı')+(legacy?' · Eski kayıt, yıl ve hedefleri kontrol edip işaretleyin':'');
        if(p.quality.length)detail+=' · '+p.quality.length+' kalite uyarısı';
        box.checked=!legacy;p.box=box;prepared.push(p);
      }catch(e){p.error=e instanceof SyntaxError?'Ölçüm kaydı okunamadı':e.message}
      box.disabled=!!p.error;box.onchange=display;
      const lineNodes=[label];lines.push(lineNodes);
      label.append(box,document.createTextNode(' '+(code||'Kod yok')+' · '+(r?.area||p.label)+' · '+(p.error||detail)));
      if(!p.error){
        const info=document.createElement('details'),title=document.createElement('summary');title.textContent='Hedefleri ve kalite uyarılarını incele';info.append(title);
        for(const v of p.quality){const row=document.createElement('p');row.textContent=v.issue+' — '+v.fix;info.append(row)}
        for(const t of p.ctx.targets){const line=document.createElement('div');line.textContent=t.score+'/5 · '+t.name+(p.data[p.ctx.targets.indexOf(t)].rows.length?' · Ölçüm var':' · Ölçüm eksik');info.append(line)}
        lineNodes.push(info);view.append(label,info);
      }else view.append(label);
    }
    checkedList=list;display();
   }catch{reset();status.textContent='Liste veya kayıtlar okunamadı. Önce sınıf klasörünü kontrol edin.'}
 };
 save.onclick=()=>{
   const chosen=prepared.filter(p=>p.box.checked), kinds=['plan','report','family'].filter(k=>get('krDoc-'+k).checked);
   if(!chosen.length||!kinds.length){status.textContent='En az bir kayıt ve belge türü seçin.';return}
   try{
     if(stale()){
       reset();status.textContent='Kayıt veya ölçüm değişti. Önizlemeyi yenileyin.';return;
     }
     const file=krBatchZip(chosen,kinds,from.value,to.value,window.KR_DOCX);
     const url=URL.createObjectURL(new Blob([file.bytes],{type:'application/zip'})),a=document.createElement('a');
     a.href=url;a.download='BEP-Sinif-'+to.value+'.zip';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);
     status.textContent=file.count+' Word belgesi hazırlandı. Ölçümsüz derslerde karne ve dönem raporu oluşturulmadı.';
   }catch(e){status.textContent='Arşiv oluşturulamadı. '+e.message}
 };
}

const ROSTER_KEY='kapsarota_bep_roster_v1';
const MAX_ROSTER=50;
function getRoster(){try{const r=JSON.parse(localStorage.getItem(ROSTER_KEY)||'[]');return Array.isArray(r)?r:[];}catch(_){return [];}}
function setRoster(arr){
 try{
  if(arr.length>MAX_ROSTER)throw Error('Klasör sınırı aşıldı. Önce yedek alın.');
  const raw=JSON.stringify(arr);localStorage.setItem(ROSTER_KEY,raw);
  if(localStorage.getItem(ROSTER_KEY)!==raw)throw Error('Yazma doğrulanamadı.');
 }catch(e){alert('Klasör kaydedilemedi. '+e.message);throw e}
}
function escR(s){return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function renderRoster(){
  const box=document.getElementById('rosterList');
  const cnt=document.getElementById('rosterCount');
  const qEl=document.getElementById('rosterSearch');
  if(!box) return;
  const arr=getRoster();
  const host=document.getElementById('planFollow');
  if(host&&window.KRPlanFollow)KRPlanFollow.roster(host,arr,(index,row)=>{
    const fresh=getRoster();
    if(JSON.stringify(fresh)!==JSON.stringify(arr))throw Error('Klasör değişti');
    const rec=fresh[index];rec.followLog=[...(Array.isArray(rec.followLog)?rec.followLog:[]),row];
    setRoster(fresh);renderRoster();
    document.getElementById('planSaved').textContent='Gözlem kaydedildi · '+row.name;
  });
  if(cnt) cnt.textContent=arr.length+' / '+MAX_ROSTER;
  if(!arr.length){
    box.innerHTML='Henüz kayıtlı öğrenci yok — bir öğrencinin kodunu ve puanlarını ayarlayıp "Kaydet / Güncelle"ye basın (50 öğrenciye kadar yerel saklanır).';
    return;
  }
  const q=(qEl?qEl.value.trim().toLocaleLowerCase('tr'):'');
  const curCode=(document.getElementById('bepCode').value||'').trim();
  const filtered=arr.map((r,i)=>({r,i})).filter(({r})=>!q || (r.code+' '+r.gradeLabel+' '+r.area+' '+(r.diag||'')).toLocaleLowerCase('tr').includes(q));
  if(!filtered.length){
    box.innerHTML='Aramanızla eşleşen kayıtlı öğrenci bulunamadı.';
    return;
  }
  box.innerHTML=filtered.map(({r,i})=>{
    const active=(r.code===curCode && r.area===areaEl.value);
    const bg=active?'#481332':'#f6edf3';
    const fg=active?'#fff':'#481332';
    return '<span style="display:inline-flex;align-items:center;gap:5px;padding:5px 9px;border-radius:9px;background:'+bg+';border:1px solid #d8c5d2;color:'+fg+';font-weight:700">'
      +'<button type="button" data-rload="'+i+'" title="Bu öğrenciyi forma yükle" style="background:none;border:0;color:inherit;font:inherit;cursor:pointer;padding:0">'+escR(r.code)+' · '+escR(r.gradeLabel)+' · '+escR(String(r.area||'').slice(0,22))+'</button>'
      +'<button type="button" data-rclone="'+i+'" title="Kopyalayarak yeni öğrenci oluştur" aria-label="Kopyala" style="background:none;border:0;color:'+(active?'#f6dfec':'#155e38')+';cursor:pointer;font-weight:800;padding:0 3px">⧉</button>'
      +'<button type="button" data-rdel="'+i+'" title="Klasörden sil" aria-label="Sil" style="background:none;border:0;color:'+(active?'#ffd6e0':'#9a1c3c')+';cursor:pointer;font-weight:800;padding:0 2px">×</button>'
      +'</span>';
  }).join('');
  box.querySelectorAll('[data-rload]').forEach(b=>b.addEventListener('click',async()=>{
    const rec=getRoster()[Number(b.dataset.rload)]; if(!rec) return;
    document.getElementById('bepCode').value=rec.code;
    if(rec.batchYear)document.getElementById('bepYear').value=rec.batchYear;
    if(rec.school && document.getElementById('bepSchool')) document.getElementById('bepSchool').value=rec.school;
    if(rec.resp && document.getElementById('bepResp')) document.getElementById('bepResp').value=rec.resp;
    if(rec.mat!==undefined && document.getElementById('bepMat')) document.getElementById('bepMat').value=rec.mat;
    if(rec.supportSvc && document.getElementById('bepSupportSvc')) document.getElementById('bepSupportSvc').value=rec.supportSvc;
    if(rec.behav && document.getElementById('bepBehav')) document.getElementById('bepBehav').value=rec.behav;
    typeEl.value=rec.type||'BEP'; gradeEl.value=rec.grade||'5'; diagEl.value=rec.diag||'disleksi';
    await syncGradeSubjects(rec.type==='ZEP', rec.area, rec.scores);
    goalRules=Array.isArray(rec.goalRules)?rec.goalRules:[];
    if(Array.isArray(rec.selectedTargets)&&rec.selectedTargets.length===scores.length){selectedTargets=rec.selectedTargets.map((b,i)=>!!scores[i]&&b===true);renderSkills();}
    setEvidence(rec.evidence);reviewWeeks=rec.reviewWeeks||[];
    renderRoster();
    if(typeof notify==='function') notify(rec.code+' öğrencisinin BEP kaydı yüklendi.');
  }));
  box.querySelectorAll('[data-rclone]').forEach(b=>b.addEventListener('click',()=>{
    const list=getRoster(); const rec=list[Number(b.dataset.rclone)]; if(!rec) return;
    const nextCode=rec.code+'-K'+(list.length+1);
    list.unshift(Object.assign({}, rec, {code:nextCode, followLog:[],batchClone:true, savedAt:new Date().toISOString()}));
    setRoster(list); renderRoster();
    if(typeof notify==='function') notify(rec.code+' kopyalandı → '+nextCode);
  }));
  box.querySelectorAll('[data-rdel]').forEach(b=>b.addEventListener('click',()=>{
    const list=getRoster(); const removed=list.splice(Number(b.dataset.rdel),1)[0]; setRoster(list); renderRoster();
    if(removed && typeof notify==='function') notify(removed.code+' klasörden silindi.');
  }));
}
const rSave=document.getElementById('rosterSaveBtn'), rNew=document.getElementById('rosterNewBtn'), rExp=document.getElementById('rosterExportBtn'), rImp=document.getElementById('rosterImportInput'), rSrch=document.getElementById('rosterSearch');
if(rSrch) rSrch.addEventListener('input', renderRoster);
if(rNew) rNew.addEventListener('click',()=>{
  setEvidence();reviewWeeks=[];goalRules=[];
  const nextNo=String(getRoster().length+1).padStart(2,'0');
  const codeEl=document.getElementById('bepCode');
  if(codeEl){ codeEl.value='OGR-1'+crypto.randomUUID().slice(0,8).toUpperCase(); codeEl.focus(); }
  scores=currentItems.map(()=>0);selectedTargets=scores.map(n=>n>0&&n<=3);
  renderSkills(); renderRoster();
  if(typeof notify==='function') notify('Yeni öğrenci formu açıldı ('+codeEl.value+'). Puanlayıp "Kaydet / Güncelle"ye basın.');
});
if(rSave) rSave.addEventListener('click',()=>{
  const code=document.getElementById('bepCode').value.trim().toUpperCase();
  if(!window.KRStudentCode.valid(code))return alert(window.KRStudentCode.message);
  const match=x=>x.code.toUpperCase()===code&&x.grade===gradeEl.value&&x.area===areaEl.value&&(x.type||'BEP')===typeEl.value;
  const prior=getRoster().find(match);
  if(prior&&!confirm('Bu öğrencinin mevcut ders kaydı güncellensin mi?'))return;
  const list=getRoster().filter(x=>!match(x));
  list.unshift({
    followLog:Array.isArray(prior?.followLog)?prior.followLog:[],
    batchYear:document.getElementById('bepYear').value.trim(),targetNames:currentItems.map(it=>it[1]),
    code, type:typeEl.value, grade:gradeEl.value, gradeLabel:getLevelLabel(gradeEl.value),
    diag:diagEl.value, area:areaEl.value,evidence:readEvidence(),goalRules,reviewWeeks, scores:scores.slice(),selectedTargets:selectedTargets.slice(),
    school:(document.getElementById('bepSchool')||{}).value||'',
    resp:(document.getElementById('bepResp')||{}).value||'',
    mat:(document.getElementById('bepMat')||{}).value||'',
    supportSvc:(document.getElementById('bepSupportSvc')||{}).value||'',
    behav:(document.getElementById('bepBehav')||{}).value||'',
    savedAt:new Date().toISOString()
  });
  setRoster(list); renderRoster();
  if(typeof notify==='function') notify(code+' yerel BEP klasörüne kaydedildi ('+list.length+' / '+MAX_ROSTER+').');
});
if(rExp) rExp.addEventListener('click',()=>{
  const list=getRoster();
  const url=URL.createObjectURL(new Blob([JSON.stringify(list,null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='KapsaRota-BEP-Sinif-Klasoru.json';document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1200);
  if(typeof notify==='function') notify('BEP sınıf klasörü ('+list.length+' öğrenci) .json olarak indirildi.');
});
if(rImp) rImp.addEventListener('change',ev=>{
  const f=ev.target.files&&ev.target.files[0]; if(!f) return;
  const rd=new FileReader();
  rd.onload=()=>{
    try{
      const parsed=JSON.parse(String(rd.result||'[]'));
      if(!Array.isArray(parsed)) throw new Error('Geçersiz biçim');
      const existing=getRoster();
      const merged=[...parsed.filter(x=>x&&x.code&&x.area), ...existing];
      const uniq=[]; const seen=new Set();
      merged.forEach(x=>{const k=x.code+'|'+x.grade+'|'+x.area+'|'+(x.type||'BEP'); if(!seen.has(k)){seen.add(k);uniq.push(x);}});
      setRoster(uniq); renderRoster();
      if(typeof notify==='function') notify('Klasör içe aktarıldı: '+uniq.length+' öğrenci kaydı hazır.');
    }catch(_){ if(typeof notify==='function') notify('Geçerli bir KapsaRota BEP klasörü (.json) seçin.'); }
    ev.target.value='';
  };
  rd.readAsText(f,'utf-8');
});
renderRoster();

// Yerel öğretim önerileri. Dizideki puan sırası ve program kodları değişmez.
const krLocalSteps={
 "6|Metindeki neden-sonuç ve amaç-sonuç ilişkileri": [
  "Metinde açık bilgiyi işaretler",
  "İki ayrıntıyı ilişkilendirir",
  "Çıkarımına dayanak gösterir"
 ],
 "6|Metinde '-sa/-se, yeter ki, üzere' ile kurulan koşul cümlelerini bulma": [
  "Koşul bildiren sözü bulur",
  "Sonucun neye bağlı olduğunu söyler",
  "Koşulu değiştirerek yeni sonuç yazar"
 ],
 "6|Benzetme, kişileştirme ve konuşturma sanatları": [
  "Anlatılan varlığı belirler",
  "Benzetme ve kişileştirmeyi ayırır",
  "Sanatın anlatıma katkısını açıklar"
 ],
 "6|Kısa metin ve dizelerde abartma ve karşıtlık söz sanatlarını ayırt etme": [
  "Olağanı aşan ifadeyi seçer",
  "Karşıt kavramları eşler",
  "Abartma ve tezat örneklerini gerekçelendirir"
 ],
 "6|Metindeki düşünceyi geliştirme yollarını fark etme": [
  "Yazarın savını bulur",
  "Örnek ve karşılaştırmayı ayırır",
  "Düşünceyi geliştirme yolunu kanıtlar"
 ],
 "6|Paragrafta giriş, gelişme ve sonuç cümlesi sıralama": [
  "Giriş cümlesini seçer",
  "Ayrıntıları anlam sırasına dizer",
  "Paragrafı sonuç cümlesiyle tamamlar"
 ],
 "6|5 cümlelik kısa paragrafta konu dışına çıkan cümleyi bulma": [
  "Ortak konuyu belirler",
  "Konu dışı cümleyi ayırır",
  "Kalan bölümü okuyup akışı denetler"
 ],
 "6|Bir sayfalık metni 4–5 cümlede özetleme": [
  "Anahtar sözcükleri toplar",
  "Tekrarları çıkarır",
  "Ana düşünceyi koruyarak özetler"
 ],
 "6|İnfografik ve karikatürden ana ileti çıkarma": [
  "Görseldeki simgeleri okur",
  "Başlıkla görseli ilişkilendirir",
  "Yorumunu iki ayrıntıyla destekler"
 ],
 "6|Dinlediği kısa belgesel/sunumdan 4 maddelik özet": [
  "Dinlerken konu başlıklarını yazar",
  "Önemli bilgileri gruplar",
  "Kısa bir dinleme raporu sunar"
 ],
 "6|İsim, sıfat, zamir ve temel ek işlevleri": [
  "Ad ve sıfatı gösterir",
  "Zamirin karşıladığı adı bulur",
  "Ekin sözcüğe kattığı işlevi açıklar"
 ],
 "6|Metindeki belirtili/belirtisiz isim tamlaması ile sıfat tamlamasını ayırma": [
  "Tamlananı bulur",
  "Niteleme ve aitlik ilişkisini ayırır",
  "İki tamlama türüne örnek yazar"
 ],
 "6|Edat, bağlaç ve ünlemin cümledeki işlevi": [
  "Ünlemin bildirdiği duyguyu söyler",
  "Bağlacın birleştirdiği ögeleri gösterir",
  "Edatın kurduğu ilişkiyi açıklar"
 ],
 "6|Yapısına göre 9 sözcüğü basit, türemiş ve birleşik olarak sınıflandırma": [
  "Kökü işaretler",
  "Yapım ekini ayırır",
  "Sözcükleri üç yapı türüne göre sınıflar"
 ],
 "6|Sayıların, bağlaç olan de/ki'nin ve tarihlerin yazımındaki hataları düzeltme": [
  "Kısaltma ve sayı yazımını denetler",
  "Bağlaçları eklerden ayırır",
  "Metindeki de ve ki yazımını düzeltir"
 ],
 "6|Bilgilendirici veya hikâye edici kısa metin yazma": [
  "Yazının amacını seçer",
  "Bilgileri veya olayları sıralar",
  "Plana uygun kısa metin yazar"
 ],
 "6|Belirli bir okul talebi için resmî formatlı kısa dilekçe yazma": [
  "Türün muhatabını belirler",
  "Olayı veya talebi taslakta belirtir",
  "Seçilen türe uygun metni tamamlar"
 ],
 "6|Asal sayılar, çarpan ağacı ve 2-3-5-10 bölünebilme": [
  "Sayının çarpan çiftlerini listeler",
  "İlk beş pozitif katı yazar",
  "İki sayının ortak çarpanlarını gösterir"
 ],
 "6|2–3 basamaklı sayılarda 4, 6, 9 bölünebilme ve iki sayının ortak katlarını bulma": [
  "Son iki basamağı ve rakam toplamını bulur",
  "Dört, altı ve dokuzla bölünebilmeyi sınar",
  "Ortak katı bölme ile doğrular"
 ],
 "6|Küme kavramı, eleman sayısı, kesişim ve birleşim": [
  "Kümenin elemanlarını seçer",
  "Kümeyi şemada gösterir",
  "İki kümenin ortak elemanlarını işaretler"
 ],
 "6|Tam sayıları sayı doğrusunda gösterme ve karşılaştırma": [
  "Sayı doğrusunda sıfırı gösterir",
  "Negatif ve pozitif sayıları yerleştirir",
  "Tam sayıları küçükten büyüğe sıralar"
 ],
 "6|Sıcaklık, asansör katı ve borç/alacak durumlarını tam sayı ve mutlak değerle ifade etme": [
  "Günlük değişimi işaretli sayıyla yazar",
  "Sıfıra uzaklığı ölçer",
  "Zıt sayıların mutlak değerlerini karşılaştırır"
 ],
 "6|Kesirlerle dört işlem ve ondalık yuvarlama": [
  "Kesirlerde toplama ve çıkarma için payda eşitler",
  "Çarpma ve bölmeyi modeller",
  "Ondalık sonucu istenen basamağa yuvarlar"
 ],
 "6|Ondalık gösterimleri 10, 100 ile kısa yoldan ve tek basamaklı sayıyla çarpma/bölme": [
  "Ondalık basamakları gösterir",
  "Onla çarpma ve bölmeyi karşılaştırır",
  "Yüzle yapılan işlemi tersiyle sınar"
 ],
 "6|Basit oran ve sözel ifadeyi cebirsel yazma": [
  "İki miktarın oranını yazar",
  "Bilinmeyeni harfle gösterir",
  "İlişkiyi cebirsel ifadeye dönüştürür"
 ],
 "6|x = 3 veya a = 5 verildiğinde '2x + 4' biçimindeki cebirsel ifadelerin değerini bulma": [
  "Değişkeni ve katsayıyı bulur",
  "Değişken yerine verilen sayıyı koyar",
  "İşlem sırasıyla değeri hesaplar"
 ],
 "6|Tümler, bütünler ve ters açıları hesaplama": [
  "Açıların ortak noktalarını gösterir",
  "Ters açıları eşler",
  "Tümler veya bütünler eşini hesaplar"
 ],
 "6|Komşu açıları tanıma ve açıölçerle bir açıyı iki eş parçaya (açıortay) ayırma": [
  "Komşu açıların ortak kolunu bulur",
  "Açıyı eş iki parçaya böler",
  "İki ölçüyü iletkiyle doğrular"
 ],
 "6|Üçgen ve paralelkenar alanı, çember çevresi": [
  "Taban ve dik yüksekliği gösterir",
  "Üçgen ve paralelkenar alanlarını karşılaştırır",
  "Çaptan çember uzunluğunu hesaplar"
 ],
 "6|m²–cm² dönüşümü ve dönüm/dekar/hektar temel ilişkisini günlük problemde kullanma": [
  "Birim kareyi tanır",
  "Metrekareyi uygun arazi birimine çevirir",
  "Farklı birimlerdeki iki alanı karşılaştırır"
 ],
 "6|Birim küplerle hacim ve dikdörtgenler prizması hacmi": [
  "Bir kattaki küpleri sayar",
  "Kat sayısından hacmi bulur",
  "Hacmi uygun sıvı birimiyle ifade eder"
 ],
 "6|Litre–mililitre dönüşümü ve 1 L = 1 dm³ ilişkisini günlük problemlerde kullanma": [
  "Bir litrenin mililitre karşılığını söyler",
  "Litreyle desimetreküpü eşler",
  "İki kabın kapasitesini aynı birimde karşılaştırır"
 ],
 "6|Aritmetik ortalama ve açıklık hesaplama": [
  "En büyük ve küçük değeri bulur",
  "Farktan açıklığı hesaplar",
  "Toplamı veri sayısına bölüp ortalamayı yorumlar"
 ],
 "6|İki farklı veri grubunu (ör. kız-erkek veya iki hafta) ikili sütun grafiğinden yorumlama": [
  "Grafik anahtarını okur",
  "Aynı kategoride iki sütunu karşılaştırır",
  "Gruplar arasındaki en büyük farkı bulur"
 ],
 "6|Gezegenlerin sırası, iç/dış gezegen ve Güneş-Ay tutulması": [
  "Gezegenleri Güneş’e uzaklıklarına göre dizer",
  "Karasal ve gaz yapılı gezegenleri ayırır",
  "Tutulma modelinde gök cisimlerini yerleştirir"
 ],
 "6|Asteroit, meteor ve gök taşı farkını görsel süreç üzerinde ayırt etme": [
  "Asteroidi görselden seçer",
  "Meteor olayını örnekle açıklar",
  "Yere ulaşan parçayı gök taşı olarak adlandırır"
 ],
 "6|Destek-hareket, sindirim, dolaşım ve solunum organları": [
  "Organları modelde gösterir",
  "Her organı sistemiyle eşler",
  "İki sistemin ilişkisini örnekler"
 ],
 "6|Böbrek, üreter, idrar kesesi ve üretranın görevlerini ve organ bağışı bilincini tanıma": [
  "Boşaltım organlarını gösterir",
  "İdrarın izlediği yolu sıralar",
  "Organ bağışının önemini örnekle açıklar"
 ],
 "6|Bileşke kuvvet (dengelenmiş/dengelenmemiş) ve sürat hesabı": [
  "Kuvvetlerin yönünü çizer",
  "Bileşke kuvveti bulur",
  "Yol ve süreden sürati hesaplar"
 ],
 "6|Sabit süratli hareketin yol–zaman ve sürat–zaman grafiğinden veri okuma": [
  "Eksenlerin birimlerini belirtir",
  "Seçilen zamandaki yolu okur",
  "İki aralığın süratini karşılaştırır"
 ],
 "6|Maddenin tanecikli yapısı ve yoğunluk (d = m/V) kavramı": [
  "Kütle ve hacmi tablodan okur",
  "Kütleyi hacme böler",
  "Eş hacimli maddelerin yoğunluklarını sıralar"
 ],
 "6|Yoğunluğu farklı 3 sıvı ve katının (su, yağ, bal, mantar, taş) kap içi sırasını tahmin etme": [
  "Sıvı yoğunluklarını sıralar",
  "Cisimle sıvının yoğunluğunu karşılaştırır",
  "Yüzme tahminini görsel sonuçla sınar"
 ],
 "6|Isı iletkeni-yalıtkanı maddeler ve ısı yalıtımı": [
  "Isı ileten ve yalıtan malzemeleri ayırır",
  "Yalıtımın etkisini açıklar",
  "Yakıt tüketimini azaltacak öneri sunar"
 ],
 "6|Katı, sıvı, gaz yakıtlar ile yenilenebilir enerji (güneş/rüzgâr) farkını sınıflandırma": [
  "Yakıtları türlerine göre gruplar",
  "İki yakıtın çevresel etkisini karşılaştırır",
  "Seçimini veriye dayandırır"
 ],
 "6|Sesin yayılma ortamları, yansıma ve yalıtım": [
  "Titreşim kaynağını gösterir",
  "Sesin yayıldığı ortamı belirler",
  "Yansıma ve soğurmayı örnekle ayırır"
 ],
 "6|Sesin katı, sıvı ve gaz ortamlardaki yayılma hızını tanecik sıklığıyla ilişkilendirme": [
  "Ortamları tabloda bulur",
  "Eş uzaklıktaki süreleri karşılaştırır",
  "Verilen ortamlarda ses süratini sıralar"
 ],
 "6|Sinir sistemi, duyu organları ve sistem sağlığı": [
  "Duyu organını uyaranla eşler",
  "Sinir sisteminin rolünü açıklar",
  "Sistem sağlığına yönelik örnek davranışı seçer"
 ],
 "6|İletken ve yalıtkan maddeler, ampul parlaklığı (direnç)": [
  "Devre şemasında test aralığını bulur",
  "Örnek sonuçlara göre iletkenleri ayırır",
  "Yalıtkan malzeme tercihini gerekçelendirir"
 ],
 "7|Cümlede doğrudan söylenmeyen örtülü anlamı ('yine, artık, sadece, bile') belirleme": [
  "Açık yargıyı bulur",
  "Önceki duruma işaret eden sözü seçer",
  "Örtülü anlamı kanıtıyla yazar"
 ],
 "7|Öyküleme, betimleme ve açıklamayı tanıma": [
  "Olay ve betimleme cümlelerini ayırır",
  "Açıklama ile tartışmayı karşılaştırır",
  "Baskın anlatım biçimini gerekçelendirir"
 ],
 "7|Tartışmacı paragrafta yazarın savunduğu tezi ve karşı çıktığı düşünceyi bulma": [
  "Tartışılan görüşü belirler",
  "Karşı görüşü işaretler",
  "Yazarın gerekçesini kendi sözüyle aktarır"
 ],
 "7|İki kısa metnin konu ve bakış açısını karşılaştırma": [
  "Metinlerin ortak konusunu bulur",
  "Bakış açılarını tabloda karşılaştırır",
  "Farklılığı iki alıntıyla gösterir"
 ],
 "7|Basit sözel mantık ve tablo yerleştirme": [
  "Koşulları tabloya aktarır",
  "Çelişen olasılıkları eler",
  "Çözümü tüm ipuçlarıyla doğrular"
 ],
 "7|İş, oluş, durum fiilleri ve temel kip anlamları": [
  "Fiil kökünü bulur",
  "Kip ve kişiyi ayırır",
  "İsmi yüklem yapan ek fiili gösterir"
 ],
 "7|Haber ve dilek kiplerini ayırt etme ve cümledeki kip/zaman kaymasını fark etme": [
  "Fiilin kipini belirler",
  "Zaman ifadesini bulur",
  "Kiple kastedilen zaman arasındaki farkı açıklar"
 ],
 "7|İsmi yüklem yapan ve fiili birleşik zamanlı kılan ek fiil (-di/-miş/-se) görevlerini ayırma": [
  "Basit çekimi gösterir",
  "Ek fiili ayırır",
  "Birleşik zamanın anlamını örnekler"
 ],
 "7|Basit, türemiş ve birleşik (kurallı/yardımcı/deyimleşmiş) fiilleri sınıflandırma": [
  "Fiilin kökünü gösterir",
  "Türemiş fiilde yapım ekini ayırır",
  "Basit, türemiş ve birleşik fiilleri sınıflar"
 ],
 "7|Durum, zaman, yer-yön ve miktar zarflarını tanıma": [
  "Fiili belirler",
  "Fiili niteleyen sözcüğü bulur",
  "Zarfın türünü uygun soruyla doğrular"
 ],
 "7|Fiillerde anlam, kip ve temel anlatım bozuklukları": [
  "Fiilin anlam özelliğini belirtir",
  "Kipi bağlamla karşılaştırır",
  "Uyumsuz fiili değiştirerek anlatımı düzeltir"
 ],
 "7|Noktalı virgül, iki nokta ve tırnak işaretinin işlevsel kullanımını uygulama": [
  "Soru anlamını işaretler",
  "Soru ekini ayrı yazar",
  "Cümlenin gerektirdiği noktalama işaretini seçer"
 ],
 "7|Biyografi, otobiyografi, gezi yazısı ve anı türlerini ayırt etme": [
  "Metnin anlatıcısını belirler",
  "Yaşam öyküsü ve gezi izlenimini ayırır",
  "Söyleşiyi okura seslenişinden tanır"
 ],
 "7|Görüşünü 2 gerekçeyle destekleyen paragraf yazma": [
  "Görüşünü bir cümleyle yazar",
  "İki ayrı gerekçe üretir",
  "Gerekçeleri görüşüne bağlayan paragraf kurar"
 ],
 "7|Güncel bir konuda 3 paragraflık deneme/düşünce yazısı": [
  "Güncel konuya soru yöneltir",
  "Kendi görüşüne örnek seçer",
  "Üç paragraflık düşünce yazısını tamamlar"
 ],
 "7|Yazdığı düşünce metnini yazım, noktalama ve anlatım akışı açısından gözden geçirme": [
  "Taslağını kontrol listesiyle inceler",
  "Akranından somut öneri ister",
  "Yaptığı değişikliğin nedenini açıklar"
 ],
 "7|Kısa araştırma konusunu 3 dakikalık sunumla aktarma": [
  "Sunumun ana mesajını seçer",
  "Destekleyici görselleri sıralar",
  "Konuyu notlarından yararlanarak sunar"
 ],
 "7|Negatif/pozitif tam sayıların 2. ve 3. kuvvetlerini ve sıcaklık/irtifa problemlerini çözme": [
  "Tabanı parantezle gösterir",
  "Tekrarlı çarpımın işaretini bulur",
  "Problemi kuvvet kullanarak çözer"
 ],
 "7|Rasyonel sayıları sıralama ve temel işlemler": [
  "Pay ve paydayı belirler",
  "Rasyonel sayıyı sayı doğrusuna yerleştirir",
  "Ortak payda ile sıralamayı sınar"
 ],
 "7|Devirli/sonlu ondalık gösterim ve iki adımlı rasyonel sayı işlemlerini çözme": [
  "Ondalık sayıyı kesre çevirir",
  "Öncelikli işlemi seçer",
  "Çok adımlı işlemin sonucunu sadeleştirir"
 ],
 "7|Benzer terimleri birleştirme ve bir doğal sayıyı cebirsel ifadeyle çarpma": [
  "Benzer terimleri işaretler",
  "Çarpanı paranteze dağıtır",
  "Katsayıları toplayıp çıkararak ifadeyi sadeleştirir"
 ],
 "7|Sayı örüntüsünün kuralını n ile ifade etme": [
  "Ardışık terimlerin farkını bulur",
  "Sıra numarasıyla terimi ilişkilendirir",
  "Genel terimi yeni bir sırada doğrular"
 ],
 "7|Birinci dereceden bir bilinmeyenli denklem çözme": [
  "Eşitliğin iki tarafını gösterir",
  "İki tarafa aynı işlemi uygular",
  "Bilinmeyeni bulup eşitlikte dener"
 ],
 "7|'Bir sayının 3 katının 5 fazlası 26'dır' türünden sözel problemleri denkleme dönüştürme": [
  "Aranan niceliği harfle gösterir",
  "Verilen ilişkiyi denklemle yazar",
  "Çözümü problem cümlesine yerleştirir"
 ],
 "7|Doğru orantı ve indirim/artış yüzde hesabı": [
  "Oranı sadeleştirir",
  "Eş oranlardan bilinmeyeni bulur",
  "Oranı yüzdeye dönüştürüp yorumlar"
 ],
 "7|İşçi-süre gibi ters orantılı çoklukları doğru orantıdan ayırıp basit hesaplama yapma": [
  "Ters değişen nicelikleri belirler",
  "Sabit çarpımla eksik değeri bulur",
  "Ölçekten gerçek uzunluğu hesaplar"
 ],
 "7|Etiket fiyatına %10, %20, %25 indirim/zam uygulayarak yeni fiyatı hesaplama": [
  "İşlemde esas alınan tutarı seçer",
  "Kâr veya zarar yüzdesini hesaplar",
  "Örnekte verilen vergi oranıyla son fiyatı bulur"
 ],
 "7|Doğruda açılar, çokgenler ve çemberde açı/alan": [
  "Doğru üzerindeki eksik açıyı bulur",
  "Çokgenin açılarını karşılaştırır",
  "Merkez açıyla daire diliminin alanını ilişkilendirir"
 ],
 "7|İki paralel doğrunun kesenle yaptığı iç ters (Z), yöndeş (F) ve karşı durumlu (U) açıları bulma": [
  "Kesen doğruyu gösterir",
  "Yöndeş ve iç ters açıları eşler",
  "Aynı yandaki iç açıların toplamıyla bilinmeyeni bulur"
 ],
 "7|Düzgün çokgenlerde iç açı toplamı ve dörtgen özellikleri": [
  "Çokgeni kenar sayısıyla adlandırır",
  "Bir köşeden köşegenleri çizer",
  "Üçgen sayısından iç açı toplamını bulur"
 ],
 "7|Köşegenleri verilen eşkenar dörtgen ile taban-yüksekliği verilen yamuğun alanını bulma": [
  "Köşegenleri ve paralel kenarları gösterir",
  "Eşkenar dörtgenin alanını köşegenlerden bulur",
  "Yamuğun alanını tabanlar ve yükseklikle hesaplar"
 ],
 "7|Çemberde merkez açı, yay uzunluğu ve daire alanı": [
  "Çap ve yarıçapı ilişkilendirir",
  "Çember uzunluğunu hesaplar",
  "Daire alanını kare birimle ifade eder"
 ],
 "7|Çizgi ve daire grafiği yorumlama, medyan-mod": [
  "Çizgi ve daire grafiklerinden değer okur",
  "Sıralı dizide ortancayı bulur",
  "En sık tekrarlanan değeri belirler"
 ],
 "7|Birim küplerle oluşan yapıların farklı yönlerden görünümü": [
  "Bakış yönünü işaretler",
  "Önden ve yandan görünüşü çizer",
  "Üst görünüşü küp modeliyle doğrular"
 ],
 "7|Uzay teknolojileri, yıldız yaşamı, galaksi ve ışık yılı": [
  "Yıldız ve gezegeni ayırır",
  "Gök cisimlerini örneklerle eşler",
  "Güneş sisteminin galaksideki yerini gösterir"
 ],
 "7|Yapay uydu işlevlerini (haberleşme/gözlem) ve uzay kirliliğine karşı önlemleri eşleştirme": [
  "İşlevsiz uydu örneğini seçer",
  "Uzay atıklarının etkisini açıklar",
  "Teleskopları gözledikleri ışınıma göre ayırır"
 ],
 "7|Bitki-hayvan hücresi farkı ve mitoz-mayoz karşılaştırması": [
  "Hücre yapılarını modelde bulur",
  "Bölünme şemalarını sıralar",
  "Mitoz ve mayozun sonuçlarını karşılaştırır"
 ],
 "7|Hücre → Doku → Organ → Sistem → Organizma basamaklarını ve organel görevlerini eşleştirme": [
  "Aynı görevi yapan hücreleri gruplar",
  "Doku ile organı eşler",
  "Hücreden organizmaya örnek zincir kurar"
 ],
 "7|Kütle-ağırlık farkı, fiziksel iş, kinetik ve potansiyel enerji": [
  "Kuvvet ve yer değiştirmeyi gösterir",
  "İş yapılan durumları seçer",
  "Hareket ve konum enerjisini karşılaştırır"
 ],
 "7|Sarkaç veya kaykay rampasında potansiyel–kinetik enerji dönüşümünü ve sürtünmenin ısı etkisini yorumlama": [
  "Başlangıçtaki enerji türünü belirler",
  "Hareket boyunca dönüşümü çizer",
  "Sürtünmeyle ısınmayı enerji üzerinden açıklar"
 ],
 "7|Atom yapısı, ilk 18 element, bileşik ve karışım ayırma": [
  "Tek tür maddeyi modelde seçer",
  "Element ve bileşiği ayırır",
  "Karışım için ayırma yöntemi önerir"
 ],
 "7|Çözünme hızını etkileyen 3 değişkeni (sıcaklık, karıştırma, temas yüzeyi) deneyle belirleme": [
  "Karışımları görünümüne göre ayırır",
  "Çözünme süresini etkileyen değişkeni bulur",
  "Tablodan iki çözünme hızını karşılaştırır"
 ],
 "7|Işığın soğurulması, düz-çukur-tümsek aynalar ve mercekler": [
  "Gelen ve yansıyan ışını gösterir",
  "Ayna türlerini biçimlerinden ayırır",
  "Görüntü özelliğini kullanım alanıyla eşler"
 ],
 "7|Az yoğun–çok yoğun ortamda ışığın kırılmasını ve ince/kalın kenarlı mercek kullanım alanlarını ayırma": [
  "Ortam sınırını işaretler",
  "Kırılan ışının yönünü izler",
  "Merceğin etkisini kullanım örneğiyle açıklar"
 ],
 "7|Bitki ve hayvanlarda büyüme-gelişme ve başkalaşım": [
  "Bitki gelişim kartlarını sıralar",
  "Hayvanın yaşam döngüsünü çizer",
  "Başkalaşım görülen örneği gerekçelendirir"
 ],
 "7|Bölünme, tomurcuklanma, vejetatif ve rejenerasyon üremeyi örnek canlılarla eşleştirme": [
  "Üreme örneklerini listeler",
  "Eşeyli ve eşeysiz örnekleri ayırır",
  "İki türün çeşitliliğe etkisini karşılaştırır"
 ],
 "7|Seri ve paralel bağlama, akım-gerilim temel ilişkisi": [
  "Şemada dallanmayı bulur",
  "Seri ve paralel devreyi ayırır",
  "Örnek sonuçlarla ampul parlaklığını karşılaştırır"
 ],
 "7|Evsel atıkların yeniden kullanımı ve sürdürülebilirlik": [
  "Atıkları malzemelerine göre ayırır",
  "Yeniden kullanım ve dönüşümü ayırt eder",
  "Sınıf için ölçülebilir atık azaltma hedefi koyar"
 ],
 "8|8 cümlede sitem, yakınma, hayıflanma, pişmanlık ve öz eleştiri duygularını ayırt etme": [
  "Eleştirinin kime yöneldiğini belirler",
  "Yakınma ile sitemi ayırır",
  "Öz eleştiriyi cümleden kanıtla gösterir"
 ],
 "8|Uzun paragrafta ana fikir ve değinilmeyen yargı": [
  "Soru kökündeki isteği belirler",
  "Paragrafta ilgili bilgiyi işaretler",
  "Seçeneğini metindeki kanıtla savunur"
 ],
 "8|Paragrafta boş bırakılan cümleyi bağlaç ipucuyla tamamlama ve yeni konuya geçişi bulma": [
  "Geçiş ifadelerini bulur",
  "Boşluğa uygun cümleyi seçer",
  "Konu değişiminde paragrafı ikiye ayırır"
 ],
 "8|Makale, fıkra, deneme, sohbet ve eleştiri ayrımı": [
  "Yazarın amacını belirtir",
  "Kanıt, kişisel yorum ve okura seslenişi ayırır",
  "Metin türünü iki özellikle gerekçelendirir"
 ],
 "8|Tablo, grafik ve sözel mantık sorularını çözme": [
  "Koşulları tabloya yerleştirir",
  "Grafiğe uymayan seçenekleri eler",
  "Kalan seçeneği tüm koşullarla sınar"
 ],
 "8|Harita, tablo ve metin içeren çoklu bilgi kaynağından 4 çıkarım sorusunu çözme": [
  "Başlık ve göstergeyi okur",
  "İki görseldeki ortak veriyi bulur",
  "Birleşik yorumu iki veriyle destekler"
 ],
 "8|Fiilimsiler ve cümlenin temel ögeleri": [
  "Yüklemi belirler",
  "Özneyi yükleme soruyla bulur",
  "Fiilimsileri görevlerine göre işaretler"
 ],
 "8|İsim-fiil (-ma/-ış/-mak), sıfat-fiil ve zarf-fiili kalıcı isimden ('dolma, dondurma') ayırma": [
  "Ek almış fiil kökünü bulur",
  "Sözcüğün eylem anlamını sınar",
  "Kalıcı isim ile fiilimsiyi bağlamda ayırır"
 ],
 "8|Özne-yüklem sonrası belirtili/belirtisiz nesne, yer tamlayıcısı ve zarf tamlayıcısını bulma": [
  "Yükleme uygun sorular yöneltir",
  "Nesne ve yer tamlayıcısını gösterir",
  "Zarf tümlecini sözcük grubunu bölmeden işaretler"
 ],
 "8|Özne-yüklem (etken/edilgen) ve nesne-yüklem (onu getir testi) çatı özelliklerini belirleme": [
  "İşi yapanı araştırır",
  "Etken ve edilgen fiili ayırır",
  "Nesne alabilme durumuna göre geçişliliği belirler"
 ],
 "8|Yüklemin türü/yeri ve anlamına göre cümleler": [
  "Yüklemin türünü bulur",
  "Yüklemin yerini gösterir",
  "Cümleyi anlam ve yüklem özellikleriyle sınıflar"
 ],
 "8|Tek yüklemli, fiilimsili (birleşik), sıralı ve bağlı cümleleri 8 örnekte sınıflandırma": [
  "Çekimli fiilleri sayar",
  "Fiilimsileri ve bağlaçları işaretler",
  "Cümle yapısını gerekçeyle belirtir"
 ],
 "8|Özne-yüklem uyumsuzluğu, ek eksikliği ve çatı uyuşmazlığını 6 cümlede düzeltme": [
  "Uyumsuz ögeleri işaretler",
  "Eksik veya yanlış ögeyi belirler",
  "Anlamı koruyarak cümleyi yeniden kurar"
 ],
 "8|Sık karıştırılan yazım kuralları ve noktalama": [
  "Kuşkulu yazımları işaretler",
  "Yazımı kılavuzla denetler",
  "Noktalama yanlışını gerekçesiyle düzeltir"
 ],
 "8|Turlama tekniğiyle Türkçe bölüm süresini yönetme": [
  "Bölümlere süre ayırır",
  "Beklettiği soruları işaretler",
  "Kalan sürede işaretli soruları yeniden inceler"
 ],
 "8|Türkçe deneme yanlışlarını alt konuya göre kaydetme": [
  "Yanlışları soru türüne ayırır",
  "Hata nedenini çözümünde gösterir",
  "Benzer soruyla düzeltmesini kontrol eder"
 ],
 "8|Okuduğu metinle ilgili değerlendirme paragrafı": [
  "Yazarın görüşünü özetler",
  "Katıldığı veya ayrıldığı noktaya kanıt seçer",
  "Değerlendirmesini tutarlı bir paragrafta yazar"
 ],
 "8|Görsel, grafik ve metin bütünleştirerek çıkarım yapma": [
  "Kesin bilgileri listeler",
  "Olası sıralamaları oluşturur",
  "Tüm sıralamalarda geçerli yargıyı bulur"
 ],
 "8|İki sayının aralarında asal olduğunu belirleme ve bölme/birleştirme problemini ayırma": [
  "Ortak çarpanları bulur",
  "Aralarında asal olanları ayırır",
  "Problemde EBOB veya EKOK seçimini açıklar"
 ],
 "8|Aynı tabanlı/üslü ifadelerde çarpma-bölme ve a⁻ⁿ = 1/aⁿ kuralını uygulama": [
  "Negatif üssü çarpmaya göre ters ile gösterir",
  "Eş tabanlı çarpımda üsleri toplar",
  "Bölümde üsleri çıkarıp sonucu doğrular"
 ],
 "8|Çok büyük/küçük sayıları 10'un kuvvetiyle yazma": [
  "İlk sıfır olmayan basamağı bulur",
  "Katsayıyı bir ile on arasında düzenler",
  "Onun kuvvetini belirleyip başlangıç sayısını doğrular"
 ],
 "8|Tam kare sayılar ve temel kareköklü işlemler": [
  "Tam kareleri tanır",
  "Karekökü sadeleştirir",
  "Aynı köklü terimlerin katsayılarını toplar"
 ],
 "8|Tam kare olmayan bir sayının hangi iki tam sayı arasında olduğunu bulma ve a√b yazma": [
  "Komşu tam kareleri bulur",
  "Kökün bulunduğu aralığı söyler",
  "Tam kare çarpanı kök dışına çıkarır"
 ],
 "8|Doğal, tam, rasyonel ve irrasyonel (√2, π) sayıları Venn şemasına yerleştirme": [
  "Kesir biçiminde yazılanları seçer",
  "Devirli ondalıkla devirsiz sonsuz açılımı ayırır",
  "Gerçek sayıları rasyonel ve irrasyonel olarak gruplar"
 ],
 "8|Basit olayların olma olasılığı ve grafik okuma": [
  "Olası sonuçları listeler",
  "İstenen sonuçları sayar",
  "Eş olasılıklı durumda olasılığı kesirle gösterir"
 ],
 "8|Daire grafiğindeki merkez açıyı (360°) yüzde veya sayı değerine çevirip yorumlama": [
  "Kategori toplamlarını hesaplar",
  "Payları merkez açılarına çevirir",
  "Daire ve sütun grafiklerinin aynı veriyi verdiğini sınar"
 ],
 "8|Basit cebirsel çarpma ve ortak çarpan parantezi": [
  "Cebirsel ifadeyi açar",
  "Benzer terimleri toplar",
  "İki tarafı sadeleştirerek özdeşliği gösterir"
 ],
 "8|(a+b)², (a−b)² ve a²−b² özdeşliklerini alan modeliyle tanıyıp çarpanlarına ayırma": [
  "İki terimin karelerini bulur",
  "Tam kare açılımında orta terimi oluşturur",
  "İki kare farkını çarpanlara ayırır"
 ],
 "8|Birinci dereceden denklem, eğim ve grafik": [
  "Bağımsız ve bağımlı değişkeni seçer",
  "Sabit değişim miktarını bulur",
  "Doğrusal ilişkiyi denklemle yazar"
 ],
 "8|Koordinat düzleminde (x, y) noktası işaretleme ve x=0, y=0 vererek doğru grafiği çizme": [
  "Sıralı ikilileri düzlemde gösterir",
  "Denklemi sağlayan iki noktayı bulur",
  "Doğruyu çizip üçüncü noktayla sınar"
 ],
 "8|Birinci dereceden eşitsizlik çözme ve sayı doğrusu": [
  "Karşılaştırmayı eşitsizlikle yazar",
  "Negatif sayıyla bölmede yönü değiştirir",
  "Çözüm kümesini sayı doğrusunda gösterir"
 ],
 "8|Verilen 3 kenarın üçgen oluşturup oluşturmayacağını ve en uzun kenarı belirleme": [
  "İki kenarın fark ve toplamını hesaplar",
  "Üçüncü kenarın aralığını belirler",
  "Kenarlarla karşı açıları büyüklüğe göre eşler"
 ],
 "8|Dik üçgende Pisagor bağıntısı ve temel eşlik": [
  "Dik açının karşısındaki kenarı belirler",
  "Pisagor bağıntısını yazar",
  "Bilinmeyen uzunluğu bulup kareleriyle doğrular"
 ],
 "8|Benzer üçgenlerde kenar oranı hesaplama": [
  "Karşılıklı açıları eşler",
  "Karşılıklı kenar oranlarını hesaplar",
  "Şekillerin eşliğini veya benzerliğini gerekçelendirir"
 ],
 "8|Öteleme, yansıma ve dik prizma/silindir hacmi": [
  "Noktaları öteleyip eksene göre yansıtır",
  "Prizma ve silindirin taban alanlarını bulur",
  "Taban alanı ve yükseklikten hacmi hesaplar"
 ],
 "8|Uzun metinli matematik sorularını alt adımlara bölerek çözme": [
  "Metin ve görseldeki verileri ayırır",
  "Koşulları şema veya denkleme dönüştürür",
  "Çözümü her koşula göre kontrol eder"
 ],
 "8|Eksen eğikliği, mevsim oluşumu ve iklim-hava olayı farkı": [
  "Modelde eksen eğikliğini gösterir",
  "Yarım kürelerde mevsimleri eşler",
  "Hava olayı ile iklim bilgisini ayırır"
 ],
 "8|21 Haziran, 21 Aralık, 21 Mart ve 23 Eylül tarihlerinde yarım küre mevsimlerini eşleştirme": [
  "Işınların geliş açısını karşılaştırır",
  "Aynı enerjinin yayıldığı alanı gösterir",
  "Gölge uzunluğunu geliş açısıyla ilişkilendirir"
 ],
 "8|DNA, gen, kromozom, çaprazlama, mutasyon ve adaptasyon": [
  "DNA modelinde yapı birimlerini gösterir",
  "Bazları eşler",
  "Gen, DNA ve kromozom ilişkisini şemalaştırır"
 ],
 "8|Mendel tek karakter çaprazlamasında (Aa × Aa) genotip/fenotip oranını Punnett karesiyle bulma": [
  "Biyoteknoloji örneğini tanır",
  "Kurgusal tek özellik tablosunda seçenekleri eşler",
  "Tablodaki sonuçların oranını yorumlar"
 ],
 "8|Katı (P=F/S), sıvı (derinlik/yoğunluk) ve açık hava basıncı": [
  "Kuvvet ve temas alanını belirler",
  "Eş kuvvette basınçları karşılaştırır",
  "Sıvı basıncı grafiğini derinliğe göre yorumlar"
 ],
 "8|Hidrolik fren, berber koltuğu, kar ayakkabısı ve bıçak örneklerini basınç ilkesiyle eşleştirme": [
  "Kapalı sıvı modelinde pistonları gösterir",
  "Basıncın iletimini şemada izler",
  "Alan farkının kuvvete etkisini açıklar"
 ],
 "8|Periyodik sistem, fiziksel-kimyasal değişim, asitler ve bazlar": [
  "Periyodik tabloda grup ve periyodu bulur",
  "Maddeleri özellik kartlarıyla eşler",
  "Fiziksel ve kimyasal değişimi ayırır"
 ],
 "8|Tepkime denkleminde giren-ürün kütle toplamının korunduğunu ve pH ölçeğini (0–14) yorumlama": [
  "Şemada girenleri ve ürünleri gösterir",
  "İki taraftaki atom sayılarını karşılaştırır",
  "Kapalı sistemde eksik kütleyi hesaplar"
 ],
 "8|Öz ısısı küçük maddenin çabuk ısınıp soğuduğunu ve hâl değişim grafiğindeki yatay düzlüğü okuma": [
  "Grafikte sıcaklık değişimini okur",
  "Eş kütle ve eş ısı koşullarını bulur",
  "Sıcaklık farkından öz ısıları karşılaştırır"
 ],
 "8|Kaldıraç, makara ve eğik düzlemde kuvvet kazancı": [
  "Düzenekte yük ve kuvveti işaretler",
  "İki düzenekte alınan yolları karşılaştırır",
  "Kuvvet kazancını yol değişimiyle açıklar"
 ],
 "8|Besin zinciri, fotosentez, solunum ve madde döngüleri": [
  "Besin zincirinde üreticiyi gösterir",
  "Fotosentez ve solunumun girdilerini eşler",
  "Karbonun döngüde izlediği yolu çizer"
 ],
 "8|Sera etkisini artıran etkenleri ve ekolojik ayak izini küçülten 4 önlemi belirleme": [
  "İklim verisindeki eğilimi gösterir",
  "İki tüketim seçeneğini izleriyle karşılaştırır",
  "Azaltma önerisini veriyle savunur"
 ],
 "8|Elektriklenme türleri, elektroskop ve topraklama": [
  "Yük türlerini ayırır",
  "İtme ve çekmeyi modelde gösterir",
  "Gözlemden olası yük türünü çıkarır"
 ],
 "8|LGS tipi kontrollü deney sorusunda değişken analizi": [
  "Sınanan soruyu belirler",
  "Değiştirilen ve sabit tutulan koşulları ayırır",
  "Sonucu tablodaki verilerle sınırlar"
 ],
 "oe1|Adı söylendiğinde dönüp bakma ve ortak dikkat kurma": [
  "Adını duyunca tercih ettiği yolla yanıt verir",
  "Gösterilen nesneye yönelir",
  "İlgisini ses, işaret veya kartla paylaşır"
 ],
 "oe1|Tek basamaklı günlük yönergeleri (al, ver, otur, gel) uygulama": [
  "Yönergedeki nesneyi seçer",
  "Modelle tek eylemi yapar",
  "Aynı yönergeyi başka bir araçla uygular"
 ],
 "oe1|İstediği nesneyi/etkinliği sözle veya PECS kartıyla bildirme": [
  "İstediği nesneyi seçer",
  "Seçimini resim veya işaretle bildirir",
  "Yeni etkinlikte isteğini kendiliğinden iletir"
 ],
 "oe1|İstediği ve istemediği duruma uygun Evet/Hayır tepkisi": [
  "Evet ve hayır kartlarını ayırır",
  "Sunulan seçeneği kabul veya reddeder",
  "Tercihi değişince yeni kararını bildirir"
 ],
 "oe1|Günlük 10 temel eylemi fotoğraf kartından gösterme": [
  "Eylemi fotoğrafla eşler",
  "İki fotoğraftan söyleneni seçer",
  "Farklı kişilerin aynı eylemini tanır"
 ],
 "oe1|Karşılaştığında el sallama veya selamlaşma": [
  "Selam veren kişiye yönelir",
  "El sallayarak veya sözle karşılık verir",
  "Yeni bir karşılaşmada selamı başlatır"
 ],
 "oe1|Açamadığı kutu veya zorlandığı görevde yardım isteme": [
  "Zorlandığı adımı gösterir",
  "Yardım isteğini kartla veya sözle iletir",
  "Farklı görevde gereken desteği belirtir"
 ],
 "oe1|İlişkili iki basamaklı günlük yönergeyi uygulama": [
  "İki eylem kartını sıraya dizer",
  "İlk eylemden ikinciye geçer",
  "İki adımı yeni yönergeyle sırayla tamamlar"
 ],
 "oe1|PECS şeridi veya sözle iki öğeli istek cümlesi kurma": [
  "Nesne simgesini seçer",
  "Nesne ile eylemi yan yana getirir",
  "İki sözcük veya simge ile yeni istek kurar"
 ],
 "oe1|İkili iletişim ve oyunda 2–3 tur sırasını bekleme": [
  "Sıra kartını tanır",
  "Sırasında oyun hamlesini yapar",
  "Kartı arkadaşına verip yeni turu bekler"
 ],
 "oe1|'Adın ne?' ve 'Ne yapıyorsun?' sorularına yanıt verme": [
  "Ad sorusuna kendi iletişim yoluyla yanıt verir",
  "Eylem sorusuna resim seçer",
  "Karışık sıradaki iki soruya uygun yanıt verir"
 ],
 "oe1|Grup oyunlarında sıra bekleme ve kurala uyma": [
  "Oyundaki rolünü seçer",
  "Arkadaşının sırasını tamamlamasını bekler",
  "Kendi hamlesinden sonra sırayı devreder"
 ],
 "oe1|Günlük kişisel bakım adımlarını görsel çizelgeyle tamamlama": [
  "Çizelgede başlangıç kartını bulur",
  "Tamamladığı adımı işaretler",
  "Son kartta eksik adım olup olmadığını kontrol eder"
 ],
 "oe2|Konuşan kişinin sözünü kesmeden 1–2 dk dinleme": [
  "Konuşma sırasını işaretle takip eder",
  "Kısa anlatımı bölmeden dinler",
  "Anlatım bitince konuyla ilgili yanıt verir"
 ],
 "oe2|Günlük konuda 2–3 cümlelik soru-cevap sürdürme": [
  "Günlük bir konu seçer",
  "Arkadaşının sorusuna yanıt verir",
  "Aynı konuda yeni soru sorarak konuşmayı sürdürür"
 ],
 "oe2|Uygun durumlarda 'Lütfen, Teşekkür ederim, Özür dilerim' kullanma": [
  "İstek ve teşekkür kartlarını ayırır",
  "Uygun nezaket ifadesini seçer",
  "Canlandırmada özür ve telafi önerisini iletir"
 ],
 "oe2|Konuşmacının mutlu, üzgün veya kızgın tonunu ayırt etme": [
  "Ses tonundaki değişimi fark eder",
  "Yüz ifadesiyle durumu birlikte değerlendirir",
  "Duygu tahminini nazik bir soruyla kontrol eder"
 ],
 "oe2|Teneffüste veya grup etkinliğinde 1 akranla oyun/görev": [
  "Ortak etkinlik seçer",
  "Arkadaşını etkinliğe davet eder",
  "Yanıta göre ortak veya ayrı oyun seçer"
 ],
 "oe2|Akran grubuna uygun cümleyle katılma izni isteme": [
  "Akranların oynadığı oyunu belirler",
  "Katılmak istediğini bildirir",
  "Kabul edilince rolünü sorar veya alternatif seçer"
 ],
 "oe2|Yaşadığı basit bir olayı 3 cümleyle sırasıyla aktarma": [
  "Olaydaki kişiyi ve yeri belirtir",
  "İki eylemi oluş sırasına dizer",
  "Olayı başlangıç ve sonucuyla aktarır"
 ],
 "oe2|Konuşurken karşısındakiyle bir kol boyu mesafe koruma": [
  "Kendi rahat ettiği mesafeyi gösterir",
  "Yaklaşmadan önce izin ister",
  "Karşısındaki mesafe istediğinde geri çekilir"
 ],
 "oe2|Hoşlanmadığı temasa veya davranışa “Hayır / Dur” deme": [
  "Rahatsızlığını işaretle veya sözle bildirir",
  "Canlandırmada dur talebini iletir",
  "İstek dikkate alınmazsa destek ister"
 ],
 "oe2|Acil durumda kendi adını ve veli iletişim kartını gösterme": [
  "Örnek olayda yardım gereğini tanır",
  "Oyuncak telefonda kurgusal konumu bildirir",
  "Canlandırmada olayla ilgili kısa soruları yanıtlar"
 ],
 "oe2|Bir öğretmenden aldığı 1 cümlelik mesajı diğerine iletme": [
  "Mesajın alıcısını belirler",
  "Ana bilgiyi tekrar edip doğrulatır",
  "Tek cümlelik mesajı ilgili kişiye aktarır"
 ],
 "oe3|Güçlü yönlerini, ilgilerini ve destek ihtiyacını ifade etme": [
  "İlgilendiği etkinliği seçer",
  "Güçlü yönüne örnek verir",
  "Tercih ettiği biçimde kısa tanıtım yapar"
 ],
 "oe3|İhtiyaç duyduğu uyarlamayı saygılı dille isteme": [
  "Zorlandığı koşulu belirtir",
  "İşine yarayan uyarlamayı seçer",
  "Destek talebini gerekçesiyle iletir"
 ],
 "oe3|Verilen açıklamayı anladığını veya anlamadığını geri bildirme": [
  "Açıklamanın ana adımını tekrarlar",
  "Belirsiz noktayı sorar",
  "Anladığı görevi özetleyip onay alır"
 ],
 "oe3|Telefonla arama yapma ve kısa sesli/yazılı mesaj gönderme": [
  "Arama amacını belirler",
  "Örnek görüşmede kendini tanıtır",
  "Kurgusal mesajı alıcısını kontrol ederek hazırlar"
 ],
 "oe3|Arkadaş ile öğretmen/yönetici hitabını duruma göre ayırma": [
  "Alıcıya uygun hitabı seçer",
  "Aynı isteği iki farklı kişiye uyarlar",
  "Resmî ve gündelik ifadelerin farkını açıklar"
 ],
 "oe3|Grup çalışmasında görev alma ve geri bildirim dinleme": [
  "Grup görevi seçer",
  "Kendi sorumluluğunu arkadaşlarına bildirir",
  "İş bitince ekibe sonuç aktarır"
 ],
 "oe3|Seçenekler arasından gerekçeli kişisel tercih yapma": [
  "İki seçeneğin özelliklerini listeler",
  "Önceliğine uygun olanı seçer",
  "Kararını gerekçesiyle bildirir"
 ],
 "oe3|Stres ve öfke anında kendi sakinleşme planını uygulama": [
  "Gerginlik belirtisini tanır",
  "Mola veya destek talep eder",
  "Hazır olduğunda dönüş planını bildirir"
 ],
 "oe3|Anlaşmazlıkta suçlamadan 'Ben dili' kullanma": [
  "Olayı suçlamadan anlatır",
  "Kendi ihtiyacını belirtir",
  "İki tarafa uygun çözüm önerir"
 ],
 "oe3|İstismar, dolandırıcılık veya akran baskısına Hayır deme": [
  "Kurgusal istekte rahatsız edici noktayı seçer",
  "Talebi kendi iletişim yoluyla reddeder",
  "Israr durumunda görüşmeyi kesip destek ister"
 ],
 "oe3|Rahatsız edici mesaj, arama veya teklifi güvenli yetişkine bildirme": [
  "Örnek mesajda şüpheli isteği gösterir",
  "Destek isteyeceği kişiyi seçer",
  "Kişisel bilgi paylaşmadan durumu aktarır"
 ],
 "oe3|Kendi hedef ve ilgilerini 2 maddede BEP görüşmesine sunma": [
  "Geliştirmek istediği beceriyi seçer",
  "İhtiyaç duyduğu desteği örnekler",
  "Toplantı provasında hedefini ve tercihini sunar"
 ],
 "oem|İş kıyafeti, temizlik ve düzenli görünüm kuralları": [
  "Görevine uygun kıyafeti seçer",
  "Hazırlık kartlarını sıralar",
  "İşe başlamadan listesini kontrol eder"
 ],
 "oem|Yönetici, usta ve çalışma arkadaşlarıyla saygılı iletişim": [
  "İş yerindeki rolleri ayırır",
  "Uygun hitapla konuşmayı başlatır",
  "Görevle ilgili soruyu ilgili kişiye yöneltir"
 ],
 "oem|Çalışma saatinde kişisel telefonu kapalı/sessizde tutma": [
  "İş ve kişisel mesajları ayırır",
  "Görüşmeye uygun zamanı seçer",
  "Örnek iş mesajını kısa ve açık yazar"
 ],
 "oem|İkili veya 3 kişilik atölye görevinde kendi bölümünü yapma": [
  "Ekipte görevini belirler",
  "Teslim edilecek parçayı tanımlar",
  "İş bittiğinde arkadaşına haber verir"
 ],
 "oem|Montaj hattında kendi adımını bitirip ürünü arkadaşına aktarma": [
  "Önceki işlemden gelen parçayı tanır",
  "Kendi adımını tamamlar",
  "Sıradaki kişiye teslimi bildirir"
 ],
 "oem|Kendi işini erken bitirdiğinde sorumlusuna veya arkadaşına sorma": [
  "Kendi görevini denetler",
  "Arkadaşına yardım isteyip istemediğini sorar",
  "Yanıta uygun rol üstlenir"
 ],
 "oem|Servis veya karşılama alanında temel nezaket kalıpları": [
  "Misafiri selamlar",
  "Talebini dinleyip doğrular",
  "İlgili bölüme yönlendirir"
 ],
 "oem|Sabırsız bir kişi karşısında sakin kalıp sorumlusunu çağırma": [
  "Bekleyen kişinin talebini özetler",
  "Bilinen bekleme bilgisini iletir",
  "Yetkisini aşan konuda sorumluya başvurur"
 ],
 "oem|Yoğun tempoda bunaldığında kısa mola talep etme": [
  "Yoğunluğu fark edip bildirir",
  "Sorumluyla iş önceliğini netleştirir",
  "Gerektiğinde kısa mola talep eder"
 ],
 "oem|Çalışma arkadaşının veya ustanın uyarısına sakin tepki verme": [
  "Geri bildirimde değişecek adımı bulur",
  "Beklenen işlemi tekrarlar",
  "Düzeltmeyi gösterip kontrol ister"
 ],
 "oem|İş yeri araçlarını izinsiz almama ve kurallara uyma": [
  "Ortak ve izin gerektiren araçları ayırır",
  "Kullanım için sorumludan izin ister",
  "Örnek gizli bilgi talebini yetkiliye yönlendirir"
 ],
 "oem|Yemekhane ve mola odasını temiz bırakma ve sohbet sınırı": [
  "Ortak alan kurallarını belirtir",
  "Kullandığı eşyayı yerine koyar",
  "Mola bitiminde alanı kontrol edip görevine döner"
 ]
,

 "3|80 kelimelik metni dudak oynatmadan okuyup 4 temel soruyu yanıtlama": [
  "Metni sessiz okuyup her bölümde durur",
  "Sorudaki anahtar sözcüğü satırda bulur",
  "Dört yanıtın dayandığı cümleleri gösterir"
 ],
 "3|İlk iki harfi aynı 5 sözcüğü alfabetik sıralayıp sözlükten 3 sözcük bulma": [
  "Ortak iki harfin altını çizer",
  "İlk farklı harfe göre beş sözcüğü sıralar",
  "Sözlükten yerlerini bulup sırasını denetler"
 ],
 "3|Eş sesli sözcükleri ve temel deyimleri cümlede kullanma": [
  "Aynı yazılan sözcüğün iki anlamını resimle eşler",
  "Deyimi uygun bir durumla eşler",
  "Eş sesli sözcüğü ve deyimi ayrı cümlelerde kullanır"
 ],
 "3|Metindeki gerçek ve hayal ürünü 6 ifadeyi ayırt etme": [
  "Gerçekte olabilecek olayı seçer",
  "Olamayacak ayrıntıyı gösterir",
  "Altı ifadeyi gerekçesiyle iki gruba ayırır"
 ],
 "3|Şiir, hikâye ve bilgilendirici metin ayrımı": [
  "Dize ve paragraf düzenlerini ayırır",
  "Olay anlatan bölümle bilgi veren bölümü karşılaştırır",
  "Yeni üç metni türlerine göre sınıflar"
 ],
 "3|Kısa metnin konusunu ve ana fikrini belirleme": [
  "Metinde sık geçen kavramı bulur",
  "Konuyu kısa bir söz grubuyla belirtir",
  "Yazarın konuyla ilgili iletisini bir cümleyle açıklar"
 ],
 "3|Metindeki ana karakterin 2 özelliğini metin kanıtıyla söyleme": [
  "Ana karakterin iki davranışını işaretler",
  "Bir davranıştan kişilik özelliği çıkarır",
  "İki özelliği ilgili cümlelerle eşler"
 ],
 "3|Metindeki neden-sonuç ilişkilerini bulma": [
  "Metinde ne olduğunu söyler",
  "Olayı doğuran nedeni bulur",
  "İki olayı çünkü sözcüğüyle ilişkilendirir"
 ],
 "3|Metinde 'gibi, göre, daha, fakat' ile kurulan 4 karşılaştırmayı bulma": [
  "Karşılaştırılan varlıkları bulur",
  "Benzerlik ve farklılık bildiren sözü seçer",
  "Dört karşılaştırmada hangi özelliğin ele alındığını söyler"
 ],
 "3|Basit afiş, karikatür veya krokiyi yorumlama": [
  "Görseldeki simgeleri adlandırır",
  "Başlıkla ayrıntı arasında bağ kurar",
  "Görselden çıkardığı mesajı bir ayrıntıya dayandırır"
 ],
 "3|Noktalama işaretleri ve hece/satır sonu bölme": [
  "Cümlenin bitiş işaretini seçer",
  "Satıra sığmayan sözcüğü hecelerine ayırır",
  "Satır sonunda kısa çizgiyi ve cümle sonunda uygun işareti kullanır"
 ],
 "3|Soru eki (mi) ve bağlaç/ek ayrımı temeli": [
  "Soru bildiren eki bulur",
  "Yer bildiren ek ile bağlacı örneklerde ayırır",
  "Yeni cümlede soru ekini ve bağlacı ayrı yazar"
 ],
 "3|Özel adlar, tarihler ve temel kısaltmaları (Dr., Cad., TL) doğru yazma": [
  "Özel adın ilk harfini düzeltir",
  "Takvimdeki tarihi yazıya geçirir",
  "Kısa notta tarih, özel ad ve kısaltmayı denetler"
 ],
 "3|Kök sözcüğe ek getirerek 6 yeni anlamlı sözcük türetme": [
  "Sözcükte kökü gösterir",
  "Aynı köke iki farklı ek getirip anlamı karşılaştırır",
  "Altı yeni sözcük türetip uygun cümleyle eşler"
 ],
 "3|Giriş-gelişme-sonuçlu 4–5 cümlelik paragraf yazma": [
  "Paragrafın konusunu girişte belirtir",
  "İki ayrıntı ekler",
  "Dört veya beş cümleyi uygun sonuçla tamamlar"
 ],
 "3|Seçtiği bir hayvan veya meslek hakkında 4 cümlelik bilgi kartı yazma": [
  "Bir hayvan veya meslek seçer",
  "Konuyla ilgili üç özelliği listeler",
  "Tanıtım cümlesi ve üç bilgiyle metni oluşturur"
 ],
 "3|Okuduğu kısa kitabı 4 soruluk kartla tanıtma": [
  "Kitabın adını ve yazarını bulur",
  "Karttaki sorulara kısa notlar yazar",
  "Dört yanıttan yararlanarak kitabı tanıtır"
 ],
 "3|Üç basamaklı sayıda yüzler, onlar ve birler basamağı değerini bulma": [
  "Rakamları basamak tablosuna yerleştirir",
  "Bir rakamın sayı ve basamak değerini ayırır",
  "Üç basamaklı sayıyı değerlerin toplamı olarak yazar"
 ],
 "3|Üç basamaklı tek-çift sayıları ayırma ve 1–20 Romen rakamlarını okuma": [
  "Birler basamağından tek veya çift olduğunu belirtir",
  "I, V ve X simgelerini değerleriyle eşler",
  "Birden yirmiye kadar örnek sayıları Romen rakamlarıyla gösterir"
 ],
 "3|Üç basamaklı eldeli toplama ve onluk bozarak çıkarma": [
  "Basamakları alt alta hizalar",
  "Toplamada eldeyi ve çıkarmada bozulan onluğu kaydeder",
  "İki işlemi ters işlemle denetler"
 ],
 "3|100'ün katlarıyla zihinden toplama/çıkarma ve sonucu tahmin etme": [
  "Sayıdaki yüzlükleri gösterir",
  "Yüzlük ekleyip çıkarırken değişmeyen basamakları belirtir",
  "Zihinden bulduğu sonucu tahminiyle karşılaştırır"
 ],
 "3|6, 7, 8 ve 9'larla temel çarpımları parçalama/tablo stratejisiyle bulma": [
  "Bilinen beşli grubu modelde gösterir",
  "Yedi grubu beş ve iki grup olarak ayırır",
  "Altıdan dokuza kadar çarpanlarla yeni çarpımları parçalayarak bulur"
 ],
 "3|İki basamaklı ile bir basamaklı çarpma işlemi": [
  "İki basamaklı çarpanı onluk ve birliklerine ayırır",
  "Her parçayı tek basamaklı sayıyla çarpar",
  "Ara çarpımları toplayıp modeliyle karşılaştırır"
 ],
 "3|Bir ve iki basamaklı sayıları 10 ve 100 ile kısa yoldan çarpma": [
  "Bir sayının on katını tabloya yerleştirir",
  "On katının tekrar on katını alır",
  "On ve yüz ile çarpımın basamaklara etkisini açıklar"
 ],
 "3|İki basamaklıyı bir basamaklıya bölme (kalansız/kalanlı)": [
  "Nesneleri eş gruplara ayırır",
  "Grup sayısını ve artanı belirler",
  "Bölen ile bölümü çarpıp kalanı ekleyerek doğrular"
 ],
 "3|Toplama-çıkarma veya çarpma-toplama içeren 2 adımlı problem çözme": [
  "Sorudaki son isteği işaretler",
  "Gerekli ara sonucu ilk işlemle bulur",
  "Ara sonucu ikinci işlemde kullanarak yanıtı açıklar"
 ],
 "3|Bütün, yarım, çeyrek ve birim kesri modelleme": [
  "Bütünü eş parçalara ayırır",
  "Yarım ve çeyreği model üzerinde gösterir",
  "Farklı bölünmüş bütünlerde birim kesri adlandırır"
 ],
 "3|Modellenmiş şeklin kesir ifadesini yazma ve birim kesri gösterme": [
  "Eş parçaları sayıp paydayı yazar",
  "Boyanan parçaları sayıp payı yazar",
  "Modelin kesrini ve birim kesrini yan yana gösterir"
 ],
 "3|Doğru, ışın, doğru parçası ve çevredeki açı örneklerini ayırt etme": [
  "Uç noktalarını işaretler",
  "Uzama yönlerine göre doğru, ışın ve parçayı ayırır",
  "Çevresinde iki ışının oluşturduğu açıya örnek gösterir"
 ],
 "3|Küp, prizma, silindir ve koninin temel özellikleri": [
  "Düz ve eğri yüzeyleri gösterir",
  "Küp ile prizmanın köşe ve ayrıtlarını karşılaştırır",
  "Silindir ve koniyi taban ve tepe özellikleriyle ayırır"
 ],
 "3|Metre-santimetre dönüşümü ve çevre uzunluğu": [
  "Bir metreyi santimetreyle gösterir",
  "Kenarları aynı birime dönüştürür",
  "Bütün kenarları toplayıp çevreyi birimiyle yazar"
 ],
 "3|Saat-dakika dönüşümü ve basit süre hesaplama": [
  "Bir saati dakika olarak ifade eder",
  "Tam saate kalan süreyi bulur",
  "Tam saati geçen iki zaman arasındaki farkı hesaplar"
 ],
 "3|Litre-yarım litre ve kilogram-gram temel ilişkisi": [
  "Bir litreyi yarım litrelik kaplarla modeller",
  "Bir kilogramın gram karşılığını gösterir",
  "Yeni bir alışveriş örneğinde miktarları aynı birimle karşılaştırır"
 ],
 "3|Çetele/sıklık tablosu ve basit sütun grafiği okuma": [
  "Çeteleleri sayıp sıklık sütununu doldurur",
  "Sıklıkları sütun yükseklikleriyle eşler",
  "İki sütun arasındaki farkı tabloyla doğrular"
 ],
 "4|120 kelimelik metni sessiz okuyup 3 cümlelik özet çıkarma": [
  "Sessiz okurken anahtar sözcükleri işaretler",
  "Tekrar ve örnekleri ayırır",
  "Önemli bilgileri koruyan üç cümlelik özet yazar"
 ],
 "4|Çok anlamlı bir sözcüğün cümledeki anlamını sözlükten bulma": [
  "Sözcüğün sözlükteki anlamlarını bulur",
  "Her anlamı cümleye yerleştirerek dener",
  "Bağlama uygun anlamı bir ipucuyla gerekçelendirir"
 ],
 "4|Gerçek-mecaz anlam ve temel deyimleri tanıma": [
  "Sözcüğün temel anlamına örnek verir",
  "Mecaz kullanımın farkını açıklar",
  "Deyimin cümledeki anlamını kendi sözüyle aktarır"
 ],
 "4|Sık kullanılan 6 atasözünü günlük durum örneğiyle eşleştirme": [
  "Atasözünün verdiği öğüdü seçer",
  "Bir günlük durumla öğüdü eşler",
  "Altı atasözünü uygun durum kartlarıyla eşleştirir"
 ],
 "4|Hikâye edici ve bilgilendirici metni ayırt etme": [
  "Metindeki olayı veya bilgiyi belirler",
  "Kişi ve zaman ögeleriyle açıklama örneklerini ayırır",
  "İki metnin yazılış amaçlarını karşılaştırarak türlerini belirler"
 ],
 "4|Paragrafta ana düşünceyi ayırt etme": [
  "Paragrafın konusunu söyler",
  "Örnek cümleleri genel yargıdan ayırır",
  "Ana düşünceyi destekleyen iki ayrıntı gösterir"
 ],
 "4|Metindeki örtük duygu ve karakter özelliklerini bulma": [
  "Karakterin söz ve davranışlarını işaretler",
  "Açıkça söylenmeyen duyguyu tahmin eder",
  "Çıkardığı özelliği metindeki iki ipucuyla savunur"
 ],
 "4|8 cümle içinde kanıtlanabilir nesnel ve kişisel öznel yargıları ayırma": [
  "Cümlede kişisel beğeni bildiren ifadeyi seçer",
  "Doğrulanabilir iddia için kaynak önerir",
  "Sekiz cümleyi öznel ve nesnel olarak gerekçeyle ayırır"
 ],
 "4|Metindeki neden-sonuç ve amaç-sonuç cümlelerini ayırt etme": [
  "Gerçekleşmiş olayın nedenini bulur",
  "Ulaşılmak istenen amacı gösterir",
  "Yeni cümleleri neden ve amaç ilişkilerine göre gruplar"
 ],
 "4|Çoktan seçmeli soru kökündeki olumsuz ifadeyi fark etme": [
  "Soru kökündeki olumsuzluğu işaretler",
  "Aranan seçeneği kendi sözleriyle tarif eder",
  "Seçtiği yanıtı olumsuz soru köküyle yeniden okur"
 ],
 "4|Basit afiş, davetiye ve grafikten bilgi çıkarma": [
  "Afişte ana mesajı gösterir",
  "Davetiyede yer ve zamanı bulur",
  "Grafikten çıkardığı bir bilgiyi sayıyla destekler"
 ],
 "4|Ad, ön ad (sıfat) ve adıl (zamir) temel farkı": [
  "Varlık adlarını bulur",
  "Adı niteleyen sözcüğü işaretler",
  "Adın yerine kullanılan adılı bulup hangi ada karşılık geldiğini gösterir"
 ],
 "4|Bağlaç olan 'de/da' ile soru eki 'mi'yi 8 cümlede doğru yazma": [
  "Yer bildiren eki bağlaçtan ayırır",
  "Soru ekinin uygun biçimini seçer",
  "Sekiz cümlede bağlaç ve soru ekinin yazımını düzeltir"
 ],
 "4|Diyalog metninde iki nokta, konuşma çizgisi ve tırnak işareti kullanma": [
  "Konuşan kişileri ayırır",
  "Açıklamadan sonra iki nokta kullanır",
  "Konuşmaları çizgiyle veya tırnakla tutarlı biçimde aktarır"
 ],
 "4|Planlı kısa öykü veya bilgilendirici paragraf": [
  "Yazının amacını seçer",
  "Olayları veya ana bilgileri sıraya koyar",
  "Taslağına göre metni yazıp konu dışı cümleyi düzeltir"
 ],
 "4|Araştırdığı konuda 2 paragraflık kısa bilgi notu": [
  "Araştırma sorusuna uygun iki bilgi seçer",
  "Her bilgi için bir konu cümlesi yazar",
  "İki paragrafı bağlantı ifadesiyle birleştirip kaynağını belirtir"
 ],
 "4|Hazırladığı bilgi notunu 2 dakika boyunca akıcı biçimde sunma": [
  "Bilgi notunu konuşma kartlarına böler",
  "Kartlara bakarak süreli prova yapar",
  "İki dakikada temel bilgileri anlaşılır sırayla sunar"
 ],
 "4|Metindeki neden-sonuç ve karşılaştırma ilişkilerini ayırt etme": [
  "Metinde ileri sürülen nedeni gösterir",
  "Karşılaştırmanın hangi ölçüte dayandığını bulur",
  "Yazarın sonucunu destekleyen ve eksik kalan kanıtları ayırır"
 ],
 "4|4–5 basamaklı sayıları çözümleme ve en yakın onluğa/yüzlüğe yuvarlama": [
  "Sayıyı basamak değerlerine ayırır",
  "En yakın iki onluğu belirler",
  "Birler basamağına göre uygun onluğu seçip farkı hesaplar"
 ],
 "4|4 basamaklı doğal sayılarda eldeli toplama ve onluk bozarak çıkarma": [
  "Dört basamağı hizalar",
  "Elde ve onluk bozma adımlarını işaretler",
  "Çözümünü ters işlemle doğrular"
 ],
 "4|100'ün katlarıyla zihinden işlem ve sonucu yüzlüğe yuvarlayarak tahmin": [
  "Sayıları yüzlüğe yuvarlar",
  "Yüzlüklerle zihinden işlem yapar",
  "Tahmini sonuçla kesin sonuç arasındaki farkı açıklar"
 ],
 "4|Üç basamaklı sayılarla çarpma ve iki basamaklıya bölme": [
  "Çarpma işleminde ara çarpımları hizalar",
  "İki basamaklı bölen için bölüm basamağını tahmin eder",
  "Çarpım ve bölümü ters işlemle kontrol eder"
 ],
 "4|Doğal sayıları 10, 100 ve 1000 ile kısa yoldan çarpma ve bölme": [
  "On ile çarpmayı basamak tablosunda gösterir",
  "Yüz ve bin katını karşılaştırır",
  "Tam bölünen sayıları on, yüz ve bine bölüp çarparak doğrular"
 ],
 "4|Bölme işleminde kalanın bölenden küçük olduğunu kontrol edip sağlama yapma": [
  "Bölen, bölüm ve kalanı işaretler",
  "Kalanı bölenle karşılaştırıp gerekirse bölümü düzeltir",
  "Bölüneni çarpım ve kalanın toplamıyla yeniden bulur"
 ],
 "4|İki işlemli günlük yaşam problemlerini çözme": [
  "Problemin verilenlerini listeler",
  "İlk işlemle eksik bilgiyi hesaplar",
  "İkinci işlemi tamamlayıp cevabı birimiyle yazar"
 ],
 "4|Kesir modellerini basit, bileşik ve tam sayılı kesir olarak ayırma": [
  "Modelde tamları ve parçaları sayar",
  "Payı paydayla karşılaştırır",
  "Birden büyük modeli bileşik ve tam sayılı kesirle gösterir"
 ],
 "4|Payı veya paydası eşit kesirleri sıralama": [
  "Eş paydalı kesirleri paylarına göre karşılaştırır",
  "Eş paylı kesirlerde birim parçaların büyüklüğünü gösterir",
  "Her grubu küçükten büyüğe sıralayıp modelle doğrular"
 ],
 "4|Verilen sayının basit kesir kadarını (ör. 24'ün 3/4'ü) hesaplama": [
  "Çokluğu payda kadar eş gruba ayırır",
  "Bir grubun miktarını bulur",
  "Pay kadar grubun toplamını hesaplar"
 ],
 "4|Paydaları eşit kesirlerde toplama ve çıkarma": [
  "Aynı büyüklükte parçaları belirler",
  "Payları istenen işleme göre toplar veya çıkarır",
  "Paydanın neden değişmediğini modelle açıklar"
 ],
 "4|Dar, dik, geniş ve doğru açıyı gönye/iletkiyle tanıma": [
  "Köşeyi iletkinin merkezine yerleştirir",
  "Başlangıç ışınına uygun ölçeği okur",
  "Ölçüsünü dik ve doğru açıyla kıyaslayıp türünü adlandırır"
 ],
 "4|Eşkenar, ikizkenar ve çeşitkenar üçgenleri cetvelle ölçüp ayırma": [
  "Üç kenarı aynı birimle ölçer",
  "Eşit uzunlukları aynı işaretle belirtir",
  "Eş kenar sayısına göre üçgenin türünü söyler"
 ],
 "4|Doğruya göre simetri çizimi ve eş küplerle yapı": [
  "Noktaların eksene uzaklığını karelerle sayar",
  "Karşı tarafa eş uzaklıkta noktalar yerleştirir",
  "Küp dizisini yansımasına uygun biçimde tamamlar"
 ],
 "4|Kare ve dikdörtgenin çevre-alan hesabı": [
  "Kenar uzunluklarını belirler",
  "Sınırı izleyerek çevreyi hesaplar",
  "Birim karelerle alanı bulup çevre ve alan birimlerini ayırır"
 ],
 "4|Saat-dakika, metre-cm, kg-g ve litre-mL dönüşümleri": [
  "Her büyüklüğü uygun iki birimle eşler",
  "Birimler arasındaki dönüşüm sayısını belirler",
  "Süre, uzunluk, kütle ve hacim dönüşümlerini tersine çevirerek doğrular"
 ],
 "4|Sütun grafiğini yorumlama ve basit tablo oluşturma": [
  "Grafik ölçeğini okur",
  "Her sütunun değerini tabloya yazar",
  "İki kategori arasındaki farkı tablodan hesaplar"
 ],
 "4|İki aşamalı günlük yaşam problemlerini şema çizerek çözme": [
  "Verilenleri kutu veya şeritlerle gösterir",
  "Ara sonucu şemada boş yere yazar",
  "Son işlemden sonra şemayı geriye doğru izleyerek yanıtı sınar"
 ],
 "5|Bağlamdan sözcük, deyim ve atasözü anlamı çıkarma": [
  "Bilinmeyen ifadenin çevresindeki ipuçlarını bulur",
  "Sözcük veya deyimin yerine anlam önerisini koyar",
  "Atasözünün verdiği mesajı örnek durumla doğrular"
 ],
 "5|8 cümlede sözcüğün gerçek, mecaz veya terim anlamını ayırt etme": [
  "Sözcüğün temel anlamını söyler",
  "Alan terimini mecaz kullanımdan ayırır",
  "Sekiz cümlede anlam türünü bağlamla gerekçelendirir"
 ],
 "5|Metinde açık ve örtük bilgiyi ayırt etme": [
  "Metinde doğrudan verilen bilgiyi gösterir",
  "İki ipucunu birleştirerek çıkarım yapar",
  "Açık bilgiyle kendi çıkarımını ayrı cümlelerde belirtir"
 ],
 "5|Çok paragraflı metnin konusunu ve ana fikrini bulma": [
  "Her paragrafa kısa başlık verir",
  "Ortak konuyu belirler",
  "Metnin tamamını kapsayan ana fikri örneklerden ayırır"
 ],
 "5|Paragrafta 'ama, fakat, çünkü, özellikle' ifadelerinin işlevini belirleme": [
  "Geçiş ifadelerini işaretler",
  "Karşıtlık, açıklama ve vurguyu ayırır",
  "Bağlayıcı değiştiğinde anlamdaki farkı açıklar"
 ],
 "5|Çok paragraflı metindeki neden-sonuç ve karşılaştırma cümlelerini ayırma": [
  "Her paragraftaki sonuç cümlesini bulur",
  "Nedenle sonucu oklarla bağlar",
  "Karşılaştırılan durumları ortak ölçütle tabloya yerleştirir"
 ],
 "5|Masal, fabl, hikâye ve bilgilendirici metin farkı": [
  "Metinde anlatıcı ve kahramanları belirler",
  "Olağanüstü ögeleri ve ders verme amacını inceler",
  "Dört metni ayırt edici özelliklerine göre sınıflandırır"
 ],
 "5|Kısa fabl ve şiirlerde benzetme ve kişileştirme örneklerini bulma": [
  "Benzeyen ve benzetileni bulur",
  "İnsan özelliği yüklenen varlığı gösterir",
  "Yeni şiir ve fabl örneklerinde iki sanatı dayanaklarıyla ayırır"
 ],
 "5|Basit tablo ve sütun grafiği yorumlama": [
  "Tablonun başlığını ve birimini okur",
  "Bir satırın grafikteki karşılığını bulur",
  "Grafikten çıkardığı sonucu tabloyla sınar"
 ],
 "5|Dinlediği metinden 3 anahtar not çıkarıp sunma": [
  "Dinleme amacını belirler",
  "Üç anahtar bilgi için kısa not tutar",
  "Notlarını önem sırasıyla kendi cümleleriyle sunar"
 ],
 "5|Kök, yapım ve çekim eki temel ayrımı": [
  "Sözcük kökünü bulur",
  "Yeni anlam oluşturan eki ayırır",
  "Çekim ekinin cümledeki görevini örnek üzerinde gösterir"
 ],
 "5|Ünlü düşmesi ve ünsüz yumuşaması örnekleri": [
  "Sözcüğün eksiz ve ekli biçimini karşılaştırır",
  "Düşen ünlüyü veya değişen ünsüzü işaretler",
  "Yeni örnekleri ses olayına göre ayırır"
 ],
 "5|Sert ünsüzle biten 8 sözcüğe gelen ekteki benzeşmeyi doğru yazma": [
  "Kökün son sesini belirler",
  "Ekin başlangıç sesini köke göre seçer",
  "Sekiz örnekte benzeşmeye uymayan yazımı düzeltir"
 ],
 "5|Büyük harf, kısaltma ve tırnak/iki nokta kullanımı": [
  "Büyük harfle başlayan adları gösterir",
  "Kısaltmayı uygun biçimde yazar",
  "Alıntıyı iki nokta ve tırnakla aktarır"
 ],
 "5|Sıralı ögelerde virgül, kısa açıklamada yay ayraç kullanımını uygulama": [
  "Sıralı ögeleri listeler",
  "Ögeleri virgülle ayırır",
  "Ek açıklamayı yay ayraç içine alıp cümleyi denetler"
 ],
 "5|Planlı giriş-gelişme-sonuç paragrafı yazma": [
  "Ana düşünceyi tek cümlede belirtir",
  "İki destekleyici ayrıntıyı sıralar",
  "Giriş ve gelişmeyi bağlayan bir sonuç yazar"
 ],
 "5|Verilen basit tablo veya afişten 2 paragraflık bilgilendirici yazı oluşturma": [
  "Tablo veya afişteki ana bilgiyi seçer",
  "İlk paragrafta kaynağın konusunu tanıtır",
  "İkinci paragrafta iki ayrıntıya dayanan yorum yazar"
 ],
 "5|Paragrafta ana düşünce ile yardımcı düşünceleri ayırt etme": [
  "Paragraftaki genel yargıyı bulur",
  "İki yardımcı düşünceyi işaretler",
  "Yardımcı düşüncelerin ana yargıyı nasıl desteklediğini açıklar"
 ],
 "5|7–9 basamaklı sayıları milyonlar-binler-birler bölüğüne ayırıp okuma": [
  "Sayıyı sağdan üçlü gruplara ayırır",
  "Milyonlar, binler ve birler bölüklerini adlandırır",
  "Sıfırlı bölükleri de içeren yeni sayıyı okuyup yazar"
 ],
 "5|Bir doğal sayının karesi (a²) ve küpünü (a³) tekrarlı çarpımla hesaplama": [
  "Aynı çarpanları işaretler",
  "İki ve üç çarpanı üs ile gösterir",
  "Bir sayının karesini ve küpünü açarak hesaplar"
 ],
 "5|Parantez içeren 2 adımlı doğal sayı işlemlerini sırasıyla çözme": [
  "Önce yapılacak işlemi parantez içinde gösterir",
  "Ara sonucu ifadenin yerine yazar",
  "İkinci işlemi yapıp parantezsiz durumla karşılaştırır"
 ],
 "5|Sayı ve şekil örüntüsünün kuralını bulup devam ettirme": [
  "Ardışık adımların farkını gösterir",
  "Sayı ilişkisini şekil üzerinde açıklar",
  "Kuralı kullanarak sonraki iki adımı üretir"
 ],
 "5|Birim, denk ve bileşik kesirleri modelleme": [
  "Birim kesri eş parçalarda gösterir",
  "Aynı miktarı farklı bölünmüş modellerle ifade eder",
  "Bir bütünü aşan parçaları bileşik kesir olarak yazar"
 ],
 "5|Denk kesir oluşturmak için basit kesirleri 2, 3 veya 5 ile genişletme/sadeleştirme": [
  "Aynı bütünün her parçasını ikiye böler",
  "Pay ve paydayı aynı sayıyla çarpar",
  "Yeni denk kesirleri sayı doğrusunda doğrular"
 ],
 "5|Biri diğerinin katı olan paydalı kesirlerde toplama ve çıkarma yapma": [
  "Paydaların kat ilişkisini belirler",
  "Küçük paydayı eşitlemek için denk kesir kurar",
  "Toplama veya çıkarmayı yapıp modelle sınar"
 ],
 "5|Ondalık gösterim ve temel yüzde (%10, %25, %50)": [
  "Yüzlük tabloda on, yirmi beş ve elli kare boyar",
  "Boyalı alanı ondalık gösterimle yazar",
  "Üç gösterimi yüzde kartlarıyla eşler"
 ],
 "5|Ondalık gösterimlerde toplama ve çıkarma": [
  "Ondalık basamakları hizalar",
  "Boş basamakları eş değer sıfırlarla tamamlar",
  "Toplamı veya farkı ters işlemle doğrular"
 ],
 "5|Paydası 10, 20, 25, 50, 100 olan kesirleri ondalık ve yüzdeyle eşleştirme": [
  "Paydayı yüz yapmak için çarpanı bulur",
  "Kesrin denk biçimini yazar",
  "Ondalık gösterimi oluşturup basamak tablosunda doğrular"
 ],
 "5|Açı türleri, üçgen-dörtgen özellikleri ve çevre/alan": [
  "Açıları türüne göre ayırır",
  "Üçgen ve dörtgeni kenar ve açılarıyla karşılaştırır",
  "Kareli zeminde çevre ve alanı uygun birimle hesaplar"
 ],
 "5|İki açısı verilen üçgende veya üç açısı verilen dörtgende bilinmeyen açıyı bulma": [
  "Bilinen iç açıları toplar",
  "Şekle göre toplamın 180 veya 360 derece olduğunu belirtir",
  "Eksik açıyı bulup tüm açıların toplamını denetler"
 ],
 "5|Kenar uzunlukları verilen dikdörtgen ve karenin alanını ve verilmeyen kenarını bulma": [
  "Dikdörtgende satır ve sütunları sayar",
  "Kenarların çarpımıyla alanı bulur",
  "Aynı yöntemi kareye uygulayıp sonucu kare birimle yazar"
 ],
 "5|Milimetre-cm-m-km dönüşümleri ve zaman problemleri": [
  "Uzunluk birimlerini büyüklüğe göre dizer",
  "Farklı uzunlukları ortak birime çevirir",
  "Yolculuğun başlangıç ve bitişinden geçen süreyi hesaplar"
 ],
 "5|Dikdörtgenler prizmasının temel elemanları ve açınımı": [
  "Prizmanın yüz, ayrıt ve köşelerini gösterir",
  "Karşılıklı yüzleri açınımda eşler",
  "Taslak açınımı katlayarak modelini kontrol eder"
 ],
 "5|Sıklık tablosu ve sütun grafiği yorumlama": [
  "Sıklık tablosundaki toplamı bulur",
  "Grafik aralığını kullanarak sütunları okur",
  "Tablo ile grafikte uyuşmayan değeri düzeltir"
 ],
 "5|Çok adımlı günlük yaşam problemlerini çözme": [
  "Soruyu ara sorulara ayırır",
  "Ara sonuçları birimleriyle sıralar",
  "Sonucun problem koşullarına uyup uymadığını tahminle sınar"
 ],
 "5|Günlük yaşam verilerini tablo ve sütun grafiğiyle yorumlama": [
  "İsimsiz verileri kategorilere ayırır",
  "Sıklık tablosuna uygun eş aralıklı ölçek seçer",
  "Grafiği başlık ve eksen adlarıyla tamamlayıp toplamı denetler"
 ],
 "oe1|Etkinlik sonrası oyuncak ve araçları kutusuna kaldırma": [
  "Oyuncağın resmini kutu etiketinde bulur",
  "Aynı gruptaki araçları bir araya getirir",
  "Etkinlik sonunda her aracı ilgili kutuya koyar"
 ],
 "oe1|Çorap, ayakkabı veya giysileri çift olarak eşleştirme": [
  "Bir giysinin eşini iki seçenekten bulur",
  "Benzer çiftleri desen ve boyuta göre ayırır",
  "Karışık giysileri çiftleyip tek kalan parçayı gösterir"
 ],
 "oe1|Tabak, bardak ve peçeteyi masaya yerleştirme": [
  "Örnek masa kartında tabağın yerini bulur",
  "Bardağı ve peçeteyi işaretli yerlere koyar",
  "İkinci kişilik düzeni modele bakarak kurar"
 ],
 "oe1|Kullanılmış tabak ve bardağı toplama tepsisine götürme": [
  "Toplama tepsisinin yerini gösterir",
  "Boş ve kırılmaz bardağı tepsiye bırakır",
  "Kullandığı tabak ve bardağı sırayla toplar"
 ],
 "oe1|Sürahiden/sebilden bardağa taşırmadan su alma": [
  "Bardağın dolum çizgisini gösterir",
  "Hafif sürahiden bardağa su aktarır",
  "İşaretli düzeye gelince dökmeyi durdurur"
 ],
 "oe1|Klipsli beslenme kabı ve matara kapağını açıp kapama": [
  "Kapağın tutma yerini bulur",
  "Klipsi açıp kabı yeniden kapatır",
  "Matara kapağını açıp kapatarak yerleşimini kontrol eder"
 ],
 "oe1|Dökülen kırıntıyı bez veya küçük süpürgeyle silme": [
  "Kırıntı olan bölgeyi gösterir",
  "Uygun aracı seçip kırıntıları toplar",
  "Masa yüzeyini kontrol edip aracı yerine koyar"
 ],
 "oe1|Küçük havlu veya peçeteyi ikiye katlama": [
  "Havluyu düz yüzeye serer",
  "Karşılıklı köşeleri eşler",
  "İki kenarı hizalayıp kat yerini düzeltir"
 ],
 "oe1|Masadan kalkarken sandalyesini masanın altına itme": [
  "Kalkınca sandalyesinin yerini gösterir",
  "Sandalye ile masa arasındaki boşluğu kontrol eder",
  "Sandalyesini geçiş yolunu açık bırakacak biçimde yerleştirir"
 ],
 "oe1|Kâğıt ve yemek atığını doğru kutuya atma": [
  "İki kutunun simgelerini eşler",
  "Kâğıt ve yiyecek görsellerini ayırır",
  "Etkinlik atığını ilgili kutuya bırakır"
 ],
 "oe1|Ölçekli kapla sınıf saksısına su verme": [
  "Ölçekli kaptaki işareti bulur",
  "Kabı belirtilen çizgiye kadar doldurur",
  "Sıradaki saksıyı sulayıp çizelgeye işaret koyar"
 ],
 "oe1|Kuru yemiş veya meyve dilimini tabağa paylaştırma": [
  "Model meyve dilimlerini sayar",
  "Her tabağa birer dilim koyar",
  "Eşit paylaşımı kontrol edip artanı gösterir"
 ],
 "oe2|Atıkları kağıt, plastik ve organik olarak ayırma": [
  "Üç atık simgesini adlandırır",
  "Temiz örnekleri malzemesine göre gruplar",
  "Yeni örnekleri üç kutuya yerleştirip kararını gösterir"
 ],
 "oe2|Kirli-temiz giysi ayırma ve tişört katlama": [
  "Kirli ve temiz giysi kartlarını ayırır",
  "Tişörtün kollarını içe katlar",
  "Katladığı tişörtü temiz giysilerin yanına yerleştirir"
 ],
 "oe2|Yorganı düzeltme ve yastığı yerleştirerek yatağını toplama": [
  "Yatak üzerindeki eşyaları ayırır",
  "Yorganın kenarlarını hizalar",
  "Yastığı yerleştirip son düzeni örnekle karşılaştırır"
 ],
 "oe2|Masa silme, süpürme ve bulaşık yerleştirme": [
  "Temizlik araçlarını görevlerle eşler",
  "Masa ve zemin işlerini çizelgeye göre tamamlar",
  "Temiz kapları raf etiketlerine göre yerleştirir"
 ],
 "oe2|Tabaktaki artığı çöpe sıyırıp sudan geçirme": [
  "Tabaktaki artığı belirler",
  "Artığı ayrılan kutuya aktarır",
  "Tabağı durulayıp toplama alanına koyar"
 ],
 "oe2|Sandviç hazırlama veya meyve yıkayıp servis etme": [
  "Resimli karttan malzemeleri seçer",
  "Hazır malzemelerle sandviçi modele göre düzenler",
  "Servis tabağını hazırlayıp sıra kartlarını kontrol eder"
 ],
 "oe2|Güvenli biçimde ayran/meyve suyu veya ılık içecek hazırlama": [
  "Soğuk içecek kartındaki araçları seçer",
  "Örnek ölçülere göre ayran malzemelerini birleştirir",
  "İçeceği karıştırıp bardaklara paylaştırır"
 ],
 "oe2|Bozulacak gıdaları buzdolabına, kuru gıdaları dolaba yerleştirme": [
  "Örnek ambalajın saklama simgesini gösterir",
  "Kartları dolap ve buzdolabı gruplarına ayırır",
  "Yeni kartları örnek mutfak planına yerleştirir"
 ],
 "oe2|3 maddelik resimli/yazılı market listesi hazırlama": [
  "Eksik ürünleri raf görselinde bulur",
  "Üç ürünün resmini veya adını listeye ekler",
  "Örnek sepeti listeyle karşılaştırıp eksikleri gösterir"
 ],
 "oe2|Gömlek veya montu askıya geçirip dolaba asma": [
  "Giysinin yaka bölümünü gösterir",
  "Askıyı iki omuza hizalar",
  "Giysiyi belirlenen yere asıp duruşunu kontrol eder"
 ],
 "oe2|Ocak, priz ve temizlik maddelerinde güvenlik kuralları": [
  "Resimde riskli durumu işaretler",
  "Ocak, priz ve temizlik ürünü kartlarını uyarı simgeleriyle eşler",
  "Canlandırmada tehlikeye dokunmadan yetişkinden yardım ister"
 ],
 "oe2|Odadan çıkarken ışığı ve kullanılmayan cihazı kapatma": [
  "Odadaki açık ışığı gösterir",
  "Kullanılmayan cihazı örnek resimde seçer",
  "Çıkışta sınıfın kapanış listesini yetişkinle kontrol eder"
 ],
 "oe3|Oda toplama, yatak düzenleme ve elektrikli süpürge": [
  "Eşyaları ait oldukları yere kaldırır",
  "Yatağı örnek görsele göre düzenler",
  "Gözetimli etkinlikte zemin temizliğini tamamlayıp listesini kontrol eder"
 ],
 "oe3|Çamaşır ayırma, makineye yerleştirme ve katlama": [
  "Giysileri bakım etiketine göre ayırır",
  "Seçili grubu gözetim altında makineye yerleştirir",
  "Kuru parçaları katlayarak raflarına ayırır"
 ],
 "oe3|Çay/kahvaltı hazırlama ve mutfak güvenliği": [
  "Kahvaltı için gerekli araçları seçer",
  "Sıcak araç gerektiren adımları kartta ayırır",
  "Soğuk kahvaltı tabağını hazırlayıp destek gerektiren işi bildirir"
 ],
 "oe3|Makarna haşlama veya omlet gibi tek tencereli öğün hazırlama": [
  "Tek kaplı tarifin malzemelerini belirler",
  "Hazırlık ve pişirme kartlarını sıraya dizer",
  "Yetişkin gözetiminde görev paylaşımına göre öğün hazırlığına katılır"
 ],
 "oe3|Bulaşıkları makine sepetine yerleştirip programı başlatma": [
  "Kırılmaz örnek kapları sepet bölümleriyle eşler",
  "Kapları örnek yerleşime göre dizer",
  "Program seçimi ve başlatmayı eğitim panelinde gösterir"
 ],
 "oe3|Bütçeye uygun 5 kalemlik market alışverişi yapma": [
  "Beş kalemlik alışveriş listesini oluşturur",
  "Fiyatları toplayıp bütçeyle karşılaştırır",
  "Aşım varsa ürünü değiştirip yeni toplamı doğrular"
 ],
 "oe3|Haftalık temizlik ve ev işi çizelgesini takip etme": [
  "Haftalık tabloda kendi görevlerini bulur",
  "Günlük işi tamamladığında tarihini işaretler",
  "Hafta sonunda eksik görev için yeni zaman belirler"
 ],
 "oe3|Bozulmuş gıda belirtilerini ve doğru saklama koşulunu belirleme": [
  "Örnek ambalajda saklama bilgisini bulur",
  "Hasar veya bozulma şüphesi taşıyan görselleri işaretler",
  "Örnekleri uygun saklama ve yardım isteme kartlarıyla eşler"
 ],
 "oe3|Randevu takibi ve doktor/ebeveyn bilgisi paylaşma": [
  "Kurgusal randevu kartında saat ve günü bulur",
  "Takvimde ilgili zamanı işaretler",
  "Canlandırmada yetkili kişiye yalnızca gerekli örnek bilgiyi iletir"
 ],
 "oe3|Kumanda/saat pili değiştirme ve küçük arızayı bildirme": [
  "Örnek cihazda çalışmayan işlevi gösterir",
  "Pil değişimiyle ilgili resimli adımları sıraya koyar",
  "Arızayı bir yetişkine tarif edip destek ister"
 ],
 "oe3|Kapı güvenliği, doğalgaz/elektrik acil durumu": [
  "Kapı güvenliği ve ev içi tehlike kartlarını ayırır",
  "Canlandırmada yardım isteyeceği kişiyi seçer",
  "Örnek olayın yerini ve türünü iletişim aracıyla bildirir"
 ]
,
 "0|İhtiyaç ve duygusunu 2–3 kelimelik cümleyle ifade etme": [
  "İhtiyacını gösteren simgeyi seçer",
  "İsteğini iki sözcükle iletir",
  "Yeni bir durumda duygu veya ihtiyacını kısa cümleyle bildirir"
 ],
 "0|İki aşamalı sözel yönergeyi uygulama": [
  "Yönergedeki nesneyi gösterir",
  "İlk eylemi gerçekleştirir",
  "İki eylemi söylenen sırada tamamlar"
 ],
 "0|Resimli kartları temel kavram kategorilerine ayırma": [
  "Birbirine benzeyen iki kartı eşler",
  "Kartları iki kategoriye ayırır",
  "Yeni bir kartı uygun gruba ekler"
 ],
 "0|Kısa öyküyü dinleyip görsel eşleştirme": [
  "Öyküde geçen nesneyi seçer",
  "Anlatılan olayı bir resimle eşler",
  "Benzer iki sahneden dinlediğine uygun olanı gösterir"
 ],
 "0|Dinlediği kısa öyküdeki 'Kim?' ve 'Nerede?' sorularını yanıtlama": [
  "Kahramanı resimde gösterir",
  "Olayın geçtiği yeri seçer",
  "Yeni öyküde kim ve nerede sorularını yanıtlar"
 ],
 "0|Aynı sesle başlayan sözcükleri ve kafiyeyi fark etme": [
  "Başlangıç sesini tekrarlar",
  "Aynı sesle başlayan iki resmi seçer",
  "Son sesleri benzeyen sözcük çiftini gösterir"
 ],
 "0|2 ve 3 heceli tanıdık sözcükleri hecelerine ayırma": [
  "Sözcüğü öğretmenle ritim tutarak söyler",
  "İki heceli sözcüğü vuruşlarla ayırır",
  "Üç heceli sözcükte her hece için bir pul koyar"
 ],
 "0|Resimli sıralama kartlarını oluş sırasına dizme": [
  "İlk olayı gösterir",
  "İki kartı önce ve sonra olarak dizer",
  "Üçüncü kartı oluş sırasına uygun yere ekler"
 ],
 "0|Kitabı doğru tutma ve metin akış yönünü gösterme": [
  "Ön kapağı bulur",
  "Kitabı doğru yönde açar",
  "Bir satırı soldan sağa izleyip sonraki satıra geçer"
 ],
 "0|Kalem tutma ve temel çizgi çalışmaları": [
  "Uygun kalemle başlangıç noktasına iz bırakır",
  "İki noktayı düz çizgiyle birleştirir",
  "Örnek eğriyi çizgi yolundan taşmadan izler"
 ],
 "0|Kendi yazılı adını seçme ve baş harfini şablonda çizme": [
  "Ad kartını modeliyle eşler",
  "Adını iki kart arasından seçer",
  "İlk harfi şablon üzerinden çizer"
 ],
 "0|Öfke veya hayal kırıklığı anında sakinleşme stratejisi kullanma": [
  "Duygu kartıyla nasıl hissettiğini gösterir",
  "İki sakinleşme seçeneğinden birini seçer",
  "Oyun sırasında ihtiyaç duyduğunda mola ister veya seçtiği yöntemi kullanır"
 ],
 "0|Temel güvenlik kurallarını ve kişisel sınırları fark etme": [
  "Öyküde rahatsız edici durumu gösterir",
  "Söz veya işaretle sınırını bildirir",
  "Canlandırmada güvendiği bir yetişkinden yardım ister"
 ],
 "0|İki nesne grubunu bire bir karşılık gelecek biçimde eşleştirme": [
  "Bir tabağa bir kaşık koyar",
  "Her tabağa birer kaşık dağıtır",
  "Yeni eşleştirmede artan veya eksik parçayı gösterir"
 ],
 "0|Büyük-küçük, uzun-kısa, az-çok ayrımı": [
  "İki nesneden büyüğünü seçer",
  "Uçları hizalı şeritlerden kısa olanı gösterir",
  "İki grubu az ve çok olarak ayırır"
 ],
 "0|İçinde-dışında, üstünde-altında yönergelerini uygulama": [
  "Oyuncağı kutunun içine ve dışına koyar",
  "Üst ve alt konumlarını gösterir",
  "Yeni bir nesneyi söylenen konuma yerleştirir"
 ],
 "0|Nesneleri renk veya şekline göre gruplama": [
  "Aynı renkleri eşler",
  "Nesneleri biçimlerine göre ayırır",
  "Kural değişince aynı parçaları renge göre yeniden gruplar"
 ],
 "0|Daire, kare, üçgen ve dikdörtgeni tanıma": [
  "Daireyi köşeli şekillerden ayırır",
  "Üçgeni köşe sayısıyla gösterir",
  "Kareyi ve uzun kenarlı dikdörtgeni farklı yönlerde tanır"
 ],
 "0|1–10 arası ritmik sayma ve nesne eşleştirme": [
  "Birden beşe kadar sırayla sayar",
  "Sayı dizisini ona kadar sürdürür",
  "Her nesneye bir kez dokunarak toplamı söyler"
 ],
 "0|1–5 arası rakam kartına karşılık gelen sayıda nesne verme": [
  "Bir ve iki kartlarına uygun nesne verir",
  "Üç ile beş arasındaki kartı nesne grubuyla eşler",
  "Karışık seçilen karta göre istenen miktarı ayırır"
 ],
 "0|İki nesne grubunda daha çok, daha az ve eşit ayrımı yapma": [
  "İki grubun elemanlarını karşılıklı dizer",
  "Eşi olmayan nesnenin bulunduğu grubu gösterir",
  "Grupları daha az, eşit veya daha çok olarak karşılaştırır"
 ],
 "0|4 nesneyi boyuna göre kısadan uzuna sıralama": [
  "İki çubuğun uçlarını hizalar",
  "Üç çubuğu kısadan uzuna dizer",
  "Dördüncü çubuğu sırayı bozmadan yerleştirir"
 ],
 "0|İkili renk veya şekil örüntüsünü sürdürme": [
  "Tekrarlayan ikiliyi gösterir",
  "Dizideki boşluğu uygun renkle doldurur",
  "İki şekilli örüntüyü iki tekrar uzatır"
 ],
 "0|4–6 parçalı tanıdık nesne yapbozunu tamamlama": [
  "Bütün resimde ana nesneyi gösterir",
  "Birbirini tamamlayan parçaları birleştirir",
  "Dört ila altı parçayı birleştirip modelle karşılaştırır"
 ],
 "0|5'e kadar somut nesnelerle tek adımlı ekleme ve çıkarma": [
  "Başlangıç grubunu sayar",
  "Verilen nesneyi ekler veya çıkarır",
  "Yeni grubu sayıp miktarın nasıl değiştiğini gösterir"
 ],
 "1|Tek ve iki basamaklı sınıf yönergesini uygulama": [
  "Tek eylemli sınıf yönergesini uygular",
  "İki eylemin sırasını görsel kartlarla gösterir",
  "Yeni iki aşamalı yönergeyi sırasıyla uygular"
 ],
 "1|Verilen sözcükte hedef sesin yerini (baş-orta-son) belirleme": [
  "Sözcükte hedef sesi duyunca işaret verir",
  "Sesin başta veya sonda olduğunu gösterir",
  "Ortada duyduğu sesi üç bölmeli kartta işaretler"
 ],
 "1|Sesleri tanıma ve harf-ses eşleştirme": [
  "Hedef sesi diğer seslerden ayırır",
  "Duyduğu sesi ilgili harfle eşler",
  "Karışık harflerin seslerini tek tek söyler"
 ],
 "1|Öğretilen harflerin büyük ve küçük biçimlerini eşleştirme": [
  "Harf modelinin aynısını seçer",
  "Büyük harfin küçük biçimini bulur",
  "Karışık harf çiftlerini yazı tipi değiştiğinde de eşler"
 ],
 "1|Açık ve kapalı heceleri birleştirip okuma": [
  "İki sesi art arda seslendirir",
  "Ünlüyle biten heceyi birleştirir",
  "Açık ve kapalı heceleri karışık sırada okur"
 ],
 "1|İki ve üç heceli 10 temel sözcüğü birleştirerek okuma": [
  "Hece kartlarını sıraya dizer",
  "İki heceyi birleştirerek sözcüğü okur",
  "İki ve üç heceli sözcükleri karışık listeden okur"
 ],
 "1|3–4 sözcüklü basit cümleleri anlamlı biçimde okuma": [
  "Cümledeki sözcükleri sırayla gösterir",
  "Üç sözcüğü anlamlı bir bütün olarak okur",
  "Dört sözcüklü cümleyi okuyup anlamına uygun resmi seçer"
 ],
 "1|Kısa 20–30 kelimelik metni okuma": [
  "Metindeki tanıdık sözcükleri okur",
  "İki satırı yerini kaybetmeden izler",
  "Kısa metni sözcük atlamadan baştan sona okur"
 ],
 "1|Dinlediği 3 cümlelik öykünün olaylarını sıraya dizme": [
  "İlk cümlenin görselini seçer",
  "Son olayı belirler",
  "Üç olayı dinlediği sırada dizer"
 ],
 "1|Resimden hareketle öykü konusunu tahmin etme": [
  "Resimdeki kişi ve yeri gösterir",
  "Olası bir olay söyler",
  "Tahminine dayanak olan ayrıntıyı gösterir"
 ],
 "1|Kısa metinde Kim/Ne/Nerede sorularını yanıtlama": [
  "Metinde adı geçen kişiyi bulur",
  "Kişinin yaptığı işi belirtir",
  "Yeni metinde kişi, olay ve yer sorularını yanıtlar"
 ],
 "1|Kısa cümleyi uygun resimli kartla eşleştirme": [
  "Cümledeki varlığı gösterir",
  "Eyleme uygun resmi seçer",
  "Yalnız bir ayrıntısı değişen iki resimden cümleye uyanı bulur"
 ],
 "1|Cümle yazarken sözcükler arasında bir parmak boşluk bırakma": [
  "Yazı örneğinde sözcük aralarını işaretler",
  "İki sözcük arasına bir parmak boşluk koyar",
  "Cümleyi yazıp bütün sözcük aralarını denetler"
 ],
 "1|Kılavuz çizgili deftere kısa cümle yazma": [
  "Satırın başlangıcını gösterir",
  "Sözcüğü kılavuz çizgilere göre yazar",
  "Kısa cümleyi aynı satır düzenini koruyarak yazar"
 ],
 "1|Söylenen 8 iki heceli sözcüğü bakmadan yazma": [
  "Duyduğu sözcüğü iki heceye ayırır",
  "Her hecenin seslerini sırayla yazar",
  "Sekiz sözcüğü model olmadan yazıp örnekle karşılaştırır"
 ],
 "1|Cümle başında büyük harf ve sonunda nokta kullanımı": [
  "İlk sözcüğü gösterir",
  "Cümleyi büyük harfle başlatır",
  "Bildirme cümlesinin sonuna nokta ekleyip başlangıcı denetler"
 ],
 "1|Sınıf içi konuşmada söz alarak dinleme kuralına uyma": [
  "Konuşanın sözünü bitirmesini bekler",
  "Belirlenen işaretle söz ister",
  "Sırasında dinlediği konuya uygun katkıda bulunur"
 ],
 "1|Görsel destekli kısa metinlerde ana olayı belirleme": [
  "Resimdeki kişiyi bulur",
  "Metinde kişinin yaptığı işi gösterir",
  "Ana olayı anlatan görseli seçip bir cümleyle açıklar"
 ],
 "1|1–20 arası doğal sayıları okuma, yazma ve sıralama": [
  "Sayı kartlarını yirmiye kadar okur",
  "Söylenen sayıyı yazar",
  "Karışık kartları küçükten büyüğe dizer"
 ],
 "1|20 içinde az-çok, büyük-küçük ve sayı sıralama": [
  "İki nesne grubunu eşler",
  "Miktarı fazla olan grubun sayısını seçer",
  "Üç sayıyı büyüklüklerine göre sıralar"
 ],
 "1|11–20 arası sayıları 1 onluk ve birlikler olarak modelleme": [
  "On nesneyi bir demet yapar",
  "On birden on dokuza kadar sayıları demet ve birlikle kurar",
  "Yirmiyi iki onluk ve sıfır birlik olarak gösterir"
 ],
 "1|100'e kadar 1'er, 5'er ve 10'ar ritmik sayma": [
  "Verilen sayıdan başlayıp birer ilerler",
  "Beşlik grupları sayar",
  "Yüzlük tabloda beşer ve onar saymayı sürdürür"
 ],
 "1|20'ye kadar 2'şer ileri ve 10'dan geriye 1'er ritmik sayma": [
  "İkişerli grupları oluşturur",
  "İkişer sayarak yirmiye ulaşır",
  "Ondan başlayıp birer geriye sayar"
 ],
 "1|Toplamı 10 eden sayı ikililerini somut materyalle bulma": [
  "Onluk çerçeveye verilen sayıda pul koyar",
  "Boş gözleri sayar",
  "Onu tamamlayan iki sayıyı toplama olarak yazar"
 ],
 "1|Toplamı 20'yi geçmeyen eldesiz toplama": [
  "İki grubu birleştirir",
  "Birinci sayının üzerine ikinci sayı kadar sayar",
  "Toplamı yirmiyi aşmayan işlemi yazıp modelle doğrular"
 ],
 "1|10 içinde somut nesneyle verilmeyen toplananı bulma": [
  "Hedef toplamı nesnelerle kurar",
  "Bilinen toplanan kadar nesneyi ayırır",
  "Kalanı boş kutuya yazıp iki grubu yeniden toplar"
 ],
 "1|20 içinde onluk bozmadan çıkarma": [
  "Başlangıç sayısını onluk ve birliklerle gösterir",
  "İstenen birlikleri çıkarır",
  "Kalanı yazıp ekleme işlemiyle kontrol eder"
 ],
 "1|Aynı 3 sayıyla (ör. 3, 5, 8) toplama ve çıkarma bağı kurma": [
  "İki grubu birleştirip toplamı yazar",
  "Toplamdan bir grubu ayırıp kalanı bulur",
  "Aynı üç sayıyla ilişkili toplama ve çıkarma eşitlikleri kurar"
 ],
 "1|20 içinde somut görselle tek adımlı toplama/çıkarma problemi": [
  "Resimde başlangıç miktarını belirler",
  "Artma veya azalmaya göre işlem seçer",
  "İşlemi çözüp sonucu nesne adıyla açıklar"
 ],
 "1|Temel geometrik şekilleri köşe/kenarıyla tanıma": [
  "Düz ve eğri sınırları ayırır",
  "Çokgenin köşe ve kenarlarını sayar",
  "Şekli farklı yönlerde gösterildiğinde adıyla eşler"
 ],
 "1|Küp, silindir, küre modelleri ve 3'lü şekil örüntüsü kurma": [
  "Cisimleri günlük nesnelerle eşler",
  "Küp, küre ve silindiri ayırt eder",
  "Üç cisimle kurulan diziyi bir tekrar uzatır"
 ],
 "1|Standart olmayan birimlerle (karış, adım) ölçme": [
  "Ölçülecek uçları işaretler",
  "Aynı birimi aralık bırakmadan tekrarlar",
  "Sonucu birim adıyla söyleyip yeniden ölçer"
 ],
 "1|Tam ve yarım saatleri okuma": [
  "Akrep ve yelkovanı gösterir",
  "Tam saati model üzerinde kurar",
  "Yarım saati okuyup günlük etkinlikle eşler"
 ],
 "1|1, 5, 10 ve 20 TL banknot/madeni paraları tanıma": [
  "Temsili paraların değerini gösterir",
  "Aynı değerleri eşler",
  "Listelenen fiyat için uygun tek parayı seçer"
 ],
 "1|Nesne grafiği ve basit çetele tablosu okuma": [
  "Grafikte her simgenin karşılığını gösterir",
  "Bir gruptaki nesneleri çeteleye aktarır",
  "İki grubun sayısını karşılaştırır"
 ],
 "1|Şekil ve renk örüntülerinde eksik öğeyi bulma": [
  "Tekrarlayan renk ve şekil grubunu bulur",
  "Boşluktan önceki ve sonraki öğeyi karşılaştırır",
  "Eksik parçayı ekleyip kuralı yeni bir tekrarla gösterir"
 ],
 "2|40–60 kelimelik metni noktalama işaretleriyle okuma": [
  "Durak işaretlerini metinde bulur",
  "Virgül ve noktada farklı sürelerde durur",
  "Metni soru ve ünlem tonlarını da gözeterek okur"
 ],
 "2|45–60 kelimelik öyküyü dakikada en az 45 kelime ve %90 doğrulukla okuma": [
  "Zorlandığı sözcükleri okuma öncesinde çalışır",
  "Bir paragrafı okuyup hatalı sözcüklerini düzeltir",
  "Yeni öyküde doğru okuduğu sözcük sayısını ve süreyi kaydeder"
 ],
 "2|Metnin başlığı ve görselinden olay tahmini yapma": [
  "Başlıktan bir konu önerir",
  "Görselden tahminini destekleyen ayrıntı seçer",
  "Okuma sonunda tahminiyle olayı karşılaştırır"
 ],
 "2|5N1K sorularıyla açık bilgiyi bulma": [
  "Soru sözcüğünü işaretler",
  "Yanıtın bulunduğu cümleyi seçer",
  "Altı soru türüne metindeki açık bilgilerle yanıt verir"
 ],
 "2|Metindeki olayları oluş sırasına koyma": [
  "Olay bildiren cümleleri seçer",
  "Başlangıç ve bitişi gösterir",
  "Ara olayları zaman ifadelerine göre sıralar"
 ],
 "2|Okuduğu kısa öyküde yer, zaman, kişi ve ana olayı belirleme": [
  "Kişi ve yer adlarını işaretler",
  "Zamanı gösteren sözü bulur",
  "Öykü haritasında ana olayı kişi, yer ve zamanla ilişkilendirir"
 ],
 "2|Dinlediği metni kendi cümlesiyle 2 cümlede özetleme": [
  "Dinlediği metnin konusunu söyler",
  "İki önemli bilgiyi ayırır",
  "Ayrıntıları çıkartıp iki cümleyle özetler"
 ],
 "2|İlk harfi farklı 5 sözcüğü alfabetik sıraya dizme": [
  "Her sözcüğün ilk harfini işaretler",
  "Harfleri alfabe şeridinde bulur",
  "Beş sözcüğü şerit olmadan sıraya dizer"
 ],
 "2|Zıt ve eş anlamlı temel sözcükleri eşleştirme": [
  "Anlamı benzer iki sözcüğü eşler",
  "Karşıt anlamlı çifti gösterir",
  "Yeni çiftleri eş ve zıt anlamlı olarak gruplar"
 ],
 "2|Metinde geçen 4 yeni sözcüğün anlamını resim ve cümleden tahmin etme": [
  "Bilinmeyen sözcüğü cümlede bulur",
  "Görsel ve komşu sözcüklerden anlam önerir",
  "Dört tahminini sözlük veya örnek cümleyle denetler"
 ],
 "2|Satıra sığmayan 2–3 heceli sözcükleri kısa çizgiyle doğru bölme": [
  "Sözcüğü hecelerine ayırır",
  "Satıra sığan son tam heceyi belirler",
  "Tek harfi yalnız bırakmadan kısa çizgiyle alt satıra geçer"
 ],
 "2|Özel adların yazımı ve hece bölme kuralı": [
  "Özel adı tür adından ayırır",
  "Özel adı büyük harfle başlatır",
  "Satır sonunda bölünen sözcüğü hece sınırı yönünden denetler"
 ],
 "2|Soru işareti, ünlem ve kesme işaretini doğru kullanma": [
  "Soru ve duygu cümlesini ayırt eder",
  "Sona soru veya ünlem işareti koyar",
  "Kişi adına gelen çekim ekini kesmeyle ayırır"
 ],
 "2|Soru anlamı katan 'mı/mi/mu/mü' ekini sözcükten ayrı yazma": [
  "Soru bildiren bölümü gösterir",
  "Son ünlüye uygun soru ekini seçer",
  "Dört biçimi yeni cümlelerde önceki sözcükten ayrı yazar"
 ],
 "2|Büyük harf ve nokta kullanarak 3 cümle yazma": [
  "Bir düşünceyi tam cümleyle yazar",
  "İkinci cümleyi büyük harfle başlatır",
  "Üç bildirme cümlesini büyük harf ve nokta açısından denetler"
 ],
 "2|Verilen şablona uygun 3 maddelik kısa kutlama/davetiye notu yazma": [
  "Notun kime yazılacağını belirler",
  "Etkinliğin yerini ve zamanını doldurur",
  "Üç bölümü tamamlayıp daveti arkadaşına okur"
 ],
 "2|Verilen 3 sıralı görselle kısa hikâye oluşturma": [
  "Her resim için bir eylem söyler",
  "Olayları önce, sonra ve sonunda ile bağlar",
  "Üç görselle tutarlı bir öykü yazıp başlık ekler"
 ],
 "2|100 içinde iki sayıyı karşılaştırma ve en yakın onluğa yuvarlama": [
  "İki sayının önce onluklarını sonra birliklerini karşılaştırır",
  "Komşu onlukları sayı doğrusunda gösterir",
  "Birler basamağını kullanarak en yakın onluğa yuvarlar"
 ],
 "2|100 içinde 2'şer, 3'er, 4'er ve 5'er ritmik sayma": [
  "Seçilen artış kadar nesne ekler",
  "İkişer ve beşer saymadaki boşlukları doldurur",
  "Üçer ve dörder dizileri yüzü geçmeden sürdürür"
 ],
 "2|İki basamaklı eldeli toplama işlemi": [
  "Birlikleri toplayıp onluk oluşturur",
  "Yeni onluğu onluk sütununa taşır",
  "Toplamı hesaplayıp bloklarla doğrular"
 ],
 "2|İki basamaklı sayıya 10'un katlarını (10, 20, 30) zihinden ekleme": [
  "İki basamaklı sayının onluklarını belirtir",
  "Birlikleri koruyarak bir onluk ekler",
  "Yirmi ve otuz eklediğinde sonucu zihinden söyler"
 ],
 "2|İki basamaklı onluk bozarak çıkarma": [
  "Birliklerin yetmediğini modelde gösterir",
  "Bir onluğu on birliğe dönüştürür",
  "Çıkarma sonucunu toplama ile denetler"
 ],
 "2|50 içinde basit toplama ve çıkarma işleminde verilmeyeni bulma": [
  "Eşitlikte boş kutunun yerini gösterir",
  "Eksik bileşeni bulmak için ters işlemi seçer",
  "Bulduğu sayıyı kutuya yazıp eşitliği sınar"
 ],
 "2|Tekrarlı toplama olarak 2, 3, 4 ve 5'lerle çarpma": [
  "Eşit büyüklükte gruplar kurar",
  "Grupları tekrarlı toplam olarak yazar",
  "Aynı durumu çarpma eşitliğiyle gösterir"
 ],
 "2|0 ve 1 ile çarpmanın etkisini somut gruplarla gösterme": [
  "Boş gruplardaki toplamı gösterir",
  "Tek elemanlı grupların toplamını bulur",
  "Aynı sayının sıfır ve bir ile çarpımını karşılaştırır"
 ],
 "2|Eşit paylaştırma ve gruplama olarak bölme": [
  "Nesneleri kaplara eşit dağıtır",
  "Sabit sayıda nesne içeren gruplar oluşturur",
  "İki modelde bölümün neyi gösterdiğini açıklar"
 ],
 "2|Tek işlemli toplama-çıkarma günlük problemi": [
  "Verilen ve istenen miktarı işaretler",
  "Artma veya azalma durumunu çizerek işlemi seçer",
  "Sonucu hesaplayıp soruya bir cümleyle yanıt verir"
 ],
 "2|2, 3, 4 ve 5'lerle tek adımlı çarpma veya paylaştırma problemi": [
  "Eşit grup sayısını ve grup büyüklüğünü belirler",
  "Toplamı veya payı bulmak için işlem seçer",
  "Çözümü nesnelerle yeniden gösterir"
 ],
 "2|Bütün, yarım ve çeyrek ilişkisini modelleme": [
  "Bütünü iki eş parçaya böler",
  "Her yarımı yeniden iki eş parçaya ayırır",
  "İki çeyreğin bir yarıma denk olduğunu gösterir"
 ],
 "2|Küp, prizma, silindir, koni ve küreyi yuvarlanma/yüzeyine göre ayırma": [
  "Cisimlerde düz ve eğri yüzeyleri bulur",
  "Farklı konumlarda yuvarlanmayı gözler",
  "Beş cismi yüzey ve hareket özelliklerine göre ayırır"
 ],
 "2|Basit şekillerde simetri doğrusu ve örüntü": [
  "Katlandığında örtüşen yarıları belirler",
  "Kat izini simetri doğrusu olarak çizer",
  "Örüntüde eksik simetrik parçayı tamamlar"
 ],
 "2|Santimetre/metre ile uzunluk ve kilogram ile tartma": [
  "Uzunluk ve kütle için uygun aracı seçer",
  "Nesnenin uzunluğunu santimetre veya metreyle belirtir",
  "Terazide okuduğu kütleyi kilogramla kaydeder"
 ],
 "2|Kuruş-TL temel hesabı ve çeyrek saat okuma": [
  "Bir lirayı temsili kuruşlarla oluşturur",
  "Fiyatı lira ve kuruş olarak okur",
  "Alışveriş senaryosunda saati çeyrek geçe veya kala olarak belirtir"
 ],
 "2|Verilen 3 kategorili çetele tablosundan 4 soruyu yanıtlama": [
  "Üç kategorinin çetelelerini sayar",
  "En sık ve en az görülen grubu belirler",
  "Dört sorunun yanıtını tablodaki sayılarla gösterir"
 ],
 "oe1|Aynı nesne, renk ve şekilleri bire bir eşleştirme": [
  "Özdeş nesneyi iki seçenekten bulur",
  "Aynı renkli parçaları çiftler",
  "Karışık şekilleri birer eşle tamamlar"
 ],
 "oe1|Büyük-küçük, dolu-boş, açık-kapalı ayrımı": [
  "Büyük ve küçük nesneyi ayırt eder",
  "Dolu ve boş kabı gösterir",
  "Açık ve kapalı nesneyi söylenen özelliğe göre seçer"
 ],
 "oe1|Gerçek nesneyi fotoğrafı ve basit piktogramıyla eşleştirme": [
  "Nesneyi kendi fotoğrafının yanına koyar",
  "Fotoğrafla sade simgeyi eşler",
  "Simgeyi görünce ilgili nesneyi seçer"
 ],
 "oe1|1–5 arası nesneleri dokunarak sayma ve verme": [
  "Her nesneye bir kez dokunur",
  "Dokunurken sayıları sırayla söyler veya gösterir",
  "İstenen miktarı ayırıp sayarak kontrol eder"
 ],
 "oe1|1–5 arası rakamları adı söylendiğinde gösterme ve eşleştirme": [
  "Aynı rakam kartlarını eşler",
  "Adı söylenen rakamı iki seçenekten seçer",
  "Karışık beş kart arasından isteneni gösterir"
 ],
 "oe1|Kendi adını ve fotoğrafını dolap/etiketten tanıma": [
  "Kendi etiketini örnek kartla eşler",
  "İki dolap arasından kendininkini bulur",
  "Etiketlerin yeri değiştiğinde kendi kartını tanır"
 ],
 "oe1|Tuvalet, çıkış ve tehlike piktogramlarını tanıma": [
  "İki aynı levhayı eşler",
  "Tuvalet ve çıkış simgelerini örnek plana yerleştirir",
  "Tehlike simgesini gösterip yetişkinden yardım ister"
 ],
 "oe1|İçinde-dışında ve üstünde-altında yönergelerini uygulama": [
  "Nesneyi kutunun içine koyar",
  "Dışına ve üstüne koyma yönergelerini ayırır",
  "Yeni nesneyle dört konum yönergesini uygular"
 ],
 "oe1|İki renkli veya iki nesneli diziyi devam ettirme": [
  "İki nesneyi modele göre dizer",
  "Sıradaki rengi iki seçenekten bulur",
  "Diziyi iki tekrar bağımsız sürdürür"
 ],
 "oe1|6–10 arası nesneleri dokunarak sayma ve isteneni verme": [
  "Altı nesneyi dokunarak sayar",
  "Yedi ile on arasındaki grupta saydıklarını ayırır",
  "İstenen sayıda nesneyi verip tekrar sayar"
 ],
 "oe1|Kendi adının baş harfini noktalı şablonda çizme": [
  "Ad kartındaki ilk harfi gösterir",
  "Başlangıç noktasını bulur",
  "Noktaları yön sırasıyla birleştirip harfi tamamlar"
 ],
 "oe1|Kendi adını büyük puntolu modelin altına bakarak yazma": [
  "Modeldeki harfleri sırayla gösterir",
  "İlk harfi modelin altına yazar",
  "Adını tamamlayıp harf sırasını modelle denetler"
 ],
 "oe2|Çıkış, acil, girilmez, kadın/erkek, açık/kapalı levhaları okuma": [
  "Açık ve kapalı levhalarını ayırır",
  "Giriş kısıtı ve çıkış bildiren levhaları eşler",
  "Örnek bina planında istenen alanı levhasından bulur"
 ],
 "oe2|Adını çizgi içine düzenli yazma ve basit form işaretleme": [
  "Formdaki ad satırını gösterir",
  "Örnek adı çizgi içine yazar",
  "İstenen seçeneğin kutusunu işaretler"
 ],
 "oe2|Ad-soyad, okul adı ve telefon numarasını bakarak/bağımsız yazma": [
  "Kurgusal bilgi kartında ad ve soyadı gösterir",
  "Örnek okul adını doğru alana aktarır",
  "Temsili numarayı basamak sırasını koruyarak yazar"
 ],
 "oe2|Kendi ders programından o günkü dersleri ve araçları bulma": [
  "Programda bugünün sütununu bulur",
  "Dersleri sırayla gösterir",
  "Her ders için uygun aracı seçer"
 ],
 "oe2|Kantin fiyat listesinden istediği ürünü bulma": [
  "Ürünün resmini adıyla eşler",
  "Listede ürün satırını bulur",
  "Aynı satırdaki fiyatı gösterir"
 ],
 "oe2|Ürün ambalajında son kullanma tarihi ve fiyat okuma": [
  "Örnek ambalajdaki tarih alanını bulur",
  "Tarihin gün, ay ve yılını okur",
  "Fiyat etiketini tarihten ayırıp tutarı söyler"
 ],
 "oe2|Son kullanma tarihi geçmiş ürünü örnek ambalajdan ayırt etme": [
  "Örnek etikette son kullanma tarihini bulur",
  "Referans tarihle yıl, ay ve günü karşılaştırır",
  "Tarihi geçmiş örnekleri ayrı kutuya koyar"
 ],
 "oe2|2–3 kelimelik günlük not veya kısa mesaj okuma": [
  "Notun ana sözcüğünü tanır",
  "İki sözcüklü notu resimle eşler",
  "Üç sözcüklü mesajın istediği eylemi gösterir"
 ],
 "oe2|2–3 kelimelik hazır şablonla kısa bilgilendirme notu yazma": [
  "Notun amacına uygun şablonu seçer",
  "Eksik sözcüğü seçeneklerden tamamlar",
  "Yeni durum için kısa notu yazıp okur"
 ],
 "oe2|Hastane veya okul kat panosundan ilgili odayı bulma": [
  "Panoda oda adını bulur",
  "İlgili kat numarasını gösterir",
  "Örnek planda kat ve oda bilgisini eşler"
 ],
 "oe2|3–4 maddelik resimli-yazılı tarifi sırasıyla izleme": [
  "İlk işlem kartını seçer",
  "Sonraki iki görseli yazıyla eşler",
  "Canlandırmada adımları tamamladıkça işaretler"
 ],
 "oe2|Örnek fişte mağaza adı, tarih ve toplam tutarı gösterme": [
  "Fişin üstünde mağaza adını bulur",
  "Tarihi saatten ayırır",
  "Ürün fiyatları arasından genel toplamı gösterir"
 ],
 "oe2|Tüm madeni ve kâğıt paraları (5–200 TL) tanıma": [
  "Temsili madeni ve kâğıt paraları ayırır",
  "Aynı değerleri eşler",
  "İstenen parayı üzerindeki sayıya göre seçer"
 ],
 "oe2|10, 20, 50 ve 100 TL tutarlarını farklı banknotlarla oluşturma": [
  "On lirayı iki beşlik ile kurar",
  "Yirmi ve elli lira için farklı banknotları toplar",
  "Yüz lirayı iki farklı yolla oluşturur"
 ],
 "oe2|Bir ürünün fiyatına yetecek parayı verme (bir üst banknot)": [
  "Fiyatı okur",
  "Fiyatın altında kalan banknotları eler",
  "Yeterli olan en küçük banknotu seçer"
 ],
 "oe2|100 TL altındaki alışverişte hesap makinesiyle para üstü bulma": [
  "Ödenen tutarı hesap makinesine girer",
  "Fiyatı ödenen tutardan çıkarır",
  "Para üstünü fiyatla toplayıp ödemeyi doğrular"
 ],
 "oe2|Hesap makinesiyle basit toplama-çıkarma yapma": [
  "Sayı tuşlarıyla örnek tutarı girer",
  "Artış için artı, azalış için eksi tuşunu seçer",
  "İkinci tutarı girip sonucu okur"
 ],
 "oe2|İki ürün etiketinden daha ucuz ve daha pahalı olanı seçme": [
  "İki ürünün fiyat etiketlerini bulur",
  "Aynı para birimindeki tutarları karşılaştırır",
  "Daha ucuz ve pahalı ürünü farklı sırada da gösterir"
 ],
 "oe2|Dijital ve analog saatte tam ve yarım saatleri okuma": [
  "Analog saatte tam saati gösterir",
  "Yarım saati dijital gösterimle eşler",
  "İki saat türünde aynı zamanı kurar"
 ],
 "oe2|Dijital saatte 15 ve 45 dakikaları okuma ve süre tahmini": [
  "Dakika bölümünü saat bölümünden ayırır",
  "On beş ve kırk beş dakikayı okur",
  "İki örnek saat arasındaki süreyi tahmin edip kontrol eder"
 ],
 "oe2|Haftanın günleri, aylar ve bugünün tarihini bulma": [
  "Haftanın günlerini sıralar",
  "İçinde bulunulan ayı takvimde bulur",
  "Bugünün tarihini gün, ay ve yıl olarak gösterir"
 ],
 "oe2|Takvimde dünün, bugünün ve yarının gün/tarihini gösterme": [
  "Bugünü takvimde işaretler",
  "Bir önceki ve sonraki günü gösterir",
  "Hafta değişiminde dün ve yarının tarihini bulur"
 ],
 "oe2|Bardak, kaşık ve basit ağırlık (yarım/1 kg) tahmini": [
  "Bardak ve kaşıktan uygun ölçüyü seçer",
  "Yarım ve bir kilogramlık örnekleri karşılaştırır",
  "Yeni bir paketin kütlesini tahmin edip tartıyla denetler"
 ],
 "oe2|Cetvel veya mezura ile 30 cm'ye kadar nesne ölçme": [
  "Cetvelde sıfır çizgisini gösterir",
  "Nesnenin ucunu sıfıra hizalar",
  "Diğer uçtaki değeri santimetre olarak kaydeder"
 ]
,
 "0|Günlük sınıf nesnelerini işaret ederek veya sözle adlandırma": [
  "Sınıf nesnesini aynı nesneyle eşler",
  "Söylenen nesneyi iki seçenekten gösterir",
  "Farklı bir ortamda nesneyi sözle veya işaretle tanıtır"
 ],
 "0|“Neden/Nasıl?” soruları üretme ve keşif": [
  "İki nesnenin farkını gösterir",
  "Seçtiği nesne hakkında bir merak sorusu sorar",
  "Soruyu çizim veya denemeyle araştırıp sonucunu gösterir"
 ],
 "1|0–10 arası rakamları okuma, yazma ve nesneyle eşleştirme": [
  "Sıfır için boş grubu seçer",
  "Gösterilen rakam kadar nesne ayırır",
  "Yeni nesne grubunu sayıp rakamını okur ve yazar"
 ],
 "1|Merak odaklı özgün araştırma sorusu yazma": [
  "Bahçede ilgisini çeken bir canlıyı çizer",
  "Canlının gözlenebilen bir özelliğini belirtir",
  "Resmin altına gözlemle yanıtlanabilecek bir soru yazar veya yazdırır"
 ],
 "2|İki basamaklı sayıları onluk-birlik olarak çözümleme": [
  "On çubuğu tek demet yapar",
  "İki basamaklı sayıyı demet ve tek çubuklarla kurar",
  "Birliği sıfır olan sayılar dâhil yeni sayıları çözümler"
 ],
 "2|Merak odaklı özgün araştırma sorusu yazma": [
  "İki yüzeyde kayan oyuncağı gözler",
  "Değişen özelliği ve ölçülebilecek mesafeyi belirtir",
  "Yüzey ile kayma uzaklığını ilişkilendiren sorusunu yazar"
 ],
 "3|Üç basamaklı doğal sayıları okuma, yazma ve yuvarlama": [
  "Yüzlük onluk ve birlikleri modeller",
  "Modeli üç basamaklı sayı olarak yazıp okur",
  "Sayı doğrusunda en yakın onluğu seçip kararını açıklar"
 ],
 "3|Merak odaklı özgün araştırma sorusu yazma": [
  "Gölge boyunu ölçmek için birim seçer",
  "Aynı cismin iki farklı saatteki gölgesini kaydeder",
  "Saat ile gölge boyunu ilişkilendiren sorusunu ve ölçüm planını sunar"
 ],
 "4|4, 5 ve 6 basamaklı sayıları bölüklerine göre okuma": [
  "Dört basamaklı sayıyı sağdan üçlü ayırır",
  "Beş basamaklı sayıda binler ve birler bölüğünü okur",
  "İçinde sıfır bulunan altı basamaklı yeni sayıyı okur"
 ],
 "4|Merak odaklı özgün araştırma sorusu yazma": [
  "İki kâğıt köprü modeli çizer",
  "Aynı kalacak malzeme ve açıklığı tanımlar",
  "Katlama biçimi ile taşıma kapasitesini ilişkilendiren araştırma sorusunu yazar"
 ],
 "5|Çok basamaklı doğal sayılar ve dört işlem": [
  "Sayıyı sağdan üçlü bölüklere ayırıp okur",
  "Bir alışveriş probleminde gerekli işlemleri sıraya koyar",
  "Dört işlem içeren yeni problem setini çözüp tahminle kontrol eder"
 ],
 "5|Test edilebilir bilimsel soru ve hipotez kurma": [
  "Kâğıt pervanenin düşüş süresini ölçer",
  "Kanat boyu dışında sabit tutulacak koşulları listeler",
  "Kanat boyuna ilişkin sorusunu ve süre tahminini üç denemeyle sınar"
 ],
 "6|İşlem önceliği, üslü ifadeler ve bölünebilme": [
  "Tekrarlı çarpımı üslü yazar",
  "Parantez ve üs içeren ifadede işlem sırasını gösterir",
  "Sonucu hesaplar ve ikiye ya da üçe bölünebilirliğini gerekçelendirir"
 ],
 "6|Test edilebilir bilimsel soru ve hipotez kurma": [
  "Filizlenme için gözlenebilir belirti tanımlar",
  "Su miktarı değişirken diğer koşulları sabit tutan düzenek çizer",
  "Su miktarı ve filizlenme oranına ilişkin hipotezini veri tablosuyla karşılaştırır"
 ],
 "7|Tam sayılarla toplama, çıkarma, çarpma ve bölme": [
  "Sayı doğrusunda zıt işaretli sayıları toplar ve çıkarır",
  "Çarpma ve bölmede sonucun işaretini belirler",
  "Yeni tam sayı işlemlerini çözer ve ters işlemle doğrular"
 ],
 "7|Test edilebilir bilimsel soru ve hipotez kurma": [
  "Eğim ve hareket süresi için ölçü birimlerini belirler",
  "Tek değişkenli bir rampa deneyi tasarlar",
  "Hipotezini tekrarlı ölçümlerin ortalamasıyla karşılaştırıp sapmaları tartışır"
 ],
 "8|EBOB-EKOK temeli ve temel üslü ifade kuralları": [
  "İki sayıyı asal çarpanlarına ayırır",
  "Ortak ve farklı çarpanların üslerinden EBOB ve EKOK hesaplar",
  "Yeni gruplama veya zamanlama probleminde doğru yöntemi gerekçelendirir"
 ],
 "8|Test edilebilir bilimsel soru ve hipotez kurma": [
  "Farklı yalıtım malzemeleri için ısı kaybı göstergesi seçer",
  "Kontrol grubunu ve ölçüm aralıklarını tanımlar",
  "Hipotezini sıcaklık grafiğiyle sınayıp alternatif açıklama önerir"
 ],
 "9|Önerme doğruluk değeri ve temel küme işlemleri": [
  "Bir ifadenin önerme olup olmadığını ayırır",
  "Venn şemasında birleşim ve kesişimi gösterir",
  "Bir elemanın verilen kümeye üyeliğini belirten önermenin doğruluğunu açıklar"
 ],
 "9|Literatür taramasıyla özgün araştırma tasarımı": [
  "Kentte ışık kirliliği üzerine iki kaynağın araştırma sorularını çıkarır",
  "İncelenmemiş bir yer veya zaman aralığı belirler",
  "Kaynaklara atıfla yerel gözlem sorusunu ve veri toplama yolunu yazar"
 ],
 "10|Temel sayma ilkesi ve basit olasılık hesabı": [
  "Olası sonuçları ağaç şemasıyla listeler",
  "Çarpma kuralıyla sonuç sayısını doğrular",
  "Eş olasılıklı bir deneyde istenen durum sayısını tüm durumlara oranlar"
 ],
 "10|Literatür taramasıyla özgün araştırma tasarımı": [
  "Gıda israfı çalışmalarındaki ölçüm birimlerini karşılaştırır",
  "İki çalışmanın örneklem sınırlarını belirler",
  "Açık toplu verilerle sınanabilecek yeni bir araştırma problemi tasarlar"
 ],
 "11|Derece-radyan dönüşümü yapıp 360°'den büyük veya negatif açıların esas ölçüsünü bulma": [
  "Birim çemberde yön ve tam turu gösterir",
  "Dereceyi radyana ve radyanı dereceye çevirir",
  "Negatif ve bir turu aşan açıların esas ölçüsünü bulup çemberde gösterir"
 ],
 "11|Literatür taramasıyla özgün araştırma tasarımı": [
  "Yenilenebilir enerji tahminlerinde kullanılan iki yöntemi karşılaştırır",
  "Modellerin farklılaştığı bir varsayımı seçer",
  "Bu varsayımı açık veriyle sınayacak problem ve hata ölçütü önerir"
 ],
 "12|Sayı kümeleri, bölünebilme ve temel işlemler": [
  "Sayıyı ait olduğu en dar sayı kümesine yerleştirir",
  "Bir tam sayının verilen bölenlere uygunluğunu açıklar",
  "Birden çok işlem içeren soruda sonucu hesaplar ve örnekle doğrular"
 ],
 "12|Literatür taramasıyla özgün araştırma tasarımı": [
  "Bir araştırma alanında üç kaynağın bulgularını kanıt tablosunda toplar",
  "Çelişen sonuçlara olası yöntem açıklaması getirir",
  "Çelişkiyi araştıracak özgün soruyu kapsam ve sınırlılıklarıyla savunur"
 ],
 "*|Sınıf/bireysel etkinlik çizelgesinde biten etkinliğin kartını çıkarıp 'Bitti' cebine atarak sıradaki etkinliğe geçme": [
  "Çizelgede biten etkinliği gösterir",
  "Biten kartı kaldırıp sıradakini seçer",
  "Gün içinde farklı etkinliklere çizelge yardımıyla geçer"
 ],
 "*|Görsel/işitsel olarak sık karıştırılan b–d, p–b, m–n ve ü–ö harflerini çok duyulu (dokunsal-renkli) ipuçlarıyla ayırt etme": [
  "Hedef harfi aynı biçimli kartla eşler",
  "Benzer harf çiftlerinden duyduğu sesi seçer",
  "Karışık harf ve hece kartlarını seslendirir"
 ],
 "*|1–6 arası nokta/nesne düzenlerini (zar/domino kalıpları) tek tek parmakla saymadan anında tanıma ve çok/az karşılaştırması yapma": [
  "Bir ile üç noktalı düzenleri eşler",
  "Dört ile altı noktayı küçük gruplar hâlinde tanır",
  "Yeni dizilimdeki miktarı tek tek saymadan belirtir"
 ],
 "*|Ders zili çalınca 3 maddelik görsel kartla (masayı boşalt, tek defter/kalem çıkar, çantayı kapat) dikkat dağıtıcıları kaldırma": [
  "Ders kartında gerekli araçları gösterir",
  "Gereksiz araçları kaldırıp ilgili defteri açar",
  "Ders değiştiğinde hazırlık sırasını kendi kontrol eder"
 ],
 "*|Güncel bir okul veya çevre problemini Altı Şapka (veri, duygu, risk, fayda, yaratıcı fikir, süreç) perspektifleriyle sistematik analiz etme": [
  "Okul sorununa ilişkin olguları ve duyguları ayırır",
  "Riskleri ve yararları farklı bakış açılarından listeler",
  "Yeni çözümleri gerekçelendirip tartışmayı özetler"
 ],
 "*|Karmaşık bir problemi bağımsız alt modüllere ayırıp tekrar eden örüntüleri soyutlayarak adım adım sözde kod (pseudocode) yazma": [
  "Problemi girdileri ve çıktıları olan parçalara ayırır",
  "Koşul ile döngünün görevini ayrı örneklerde açıklar",
  "Parçaları akış şemasında birleştirip sınır durumla test eder"
 ],
 "*|Gözlem ve ön okumadan yola çıkarak daraltılmış, test edilebilir ve özgün 1 araştırma sorusu ile doğrulanabilir/yanlışlanabilir hipotez yazma": [
  "Ön okumadan yanıtsız bir soru çıkarır",
  "Değişkenleri ve ölçme yolunu belirler",
  "Hipotezi sınanabilirlik ve kapsam açısından yeniden yazar"
 ],
 "*|Canlı model veya natürmort üzerinde ölçüm alma, 5 basamaklı ton skalası (valör) ve ışık-gölge geçişleriyle 3 boyutlu hacim oluşturma": [
  "Nesnenin temel oranlarını eskizde gösterir",
  "Işığa göre beş tonluk bir değer skalası kurar",
  "Tonları kullanarak hacmi ve perspektifi çizimine aktarır"
 ],
 "*|Yüksek standart koyma ile 'Hata yaparsam başarısızım' felaketleştirmesi arasındaki farkı kendi 3 akademik/sanatsal durumunda tanımlama": [
  "Düşünce kartlarında katı beklentileri bulur",
  "Esnek hedefle hatasızlık beklentisini karşılaştırır",
  "İki örneği öğrenme odaklı ifadelerle yeniden yazar"
 ],
 "oe1|Günlük 15 temel nesneyi adı söylendiğinde gösterme": [
  "İki tanıdık nesne arasından adı söyleneni seçer",
  "Nesneyi kullanıldığı etkinlikle eşler",
  "Farklı görünümlü örneği yeni nesneler arasından gösterir"
 ],
 "oe2|Kantin, sınıf veya rehberlikte isteğini açık ifade etme": [
  "İhtiyacını belirten simge veya sözcüğü seçer",
  "İsteğini uygun iletişim aracıyla karşısındakine iletir",
  "Başka bir etkinlikte ihtiyacını yeni bir iletişim ortağına bildirir"
 ],
 "oe3|Yıkanan çamaşırları mandalla asma ve kuruyunca katlama": [
  "Giysiyi mandalla örnek ipe tutturur",
  "Kuruyan giysiyi mandaldan çıkarıp düz yüzeye serer",
  "Giysiyi görsel sırayı izleyerek katlar ve yerleştirir"
 ],
 "oem|İş yerindeki 10 temel İSG uyarı/yasak levhasını tanıma": [
  "Atölye krokisinde uyarı işaretlerini bulur",
  "İşaretleri okulun açıklama kartlarıyla eşler",
  "Örnek durum için ilgili işareti seçip anlamını açıklar"
 ],
 "mtal9|Günlük bir problemi sıralı adımlar ve akış şeması sembolleriyle modelleme": [
  "Günlük bir görevin başlangıç ve bitişini tanımlar",
  "Karışık işlem kartlarını sıraya dizer",
  "Sembollerle akış şeması kurup bir örnek üzerinde izler"
 ],
 "mtal10|header, nav, main, section ve footer etiketleriyle erişilebilir sayfa iskeleti": [
  "Sayfa taslağındaki bölümlerin işlevlerini belirtir",
  "Başlık ve gezinme alanlarını uygun etiketle kurar",
  "Ana içerik ve alt bilgiyi ekleyip başlık sırasını denetler"
 ],
 "mtal11|Birincil anahtar (PK), veri tipleri ve tablo ilişkileri": [
  "Kurgusal kitap tablosunda sütunlara veri tipi seçer",
  "Her kaydı ayıran anahtarı belirler",
  "Kitap ve yazar tablolarını ilişkilendirip örnek kayıtla sınar"
 ],
 "mtal12|Haftalık yapılan işleri düzenli staj defterine kaydetme": [
  "Örnek haftalık dosyada gerekli alanları belirler",
  "Kurgusal bir iş gününü görev ve ürün bilgisiyle kaydeder",
  "Haftalık kayıtlarını tarih sırasına koyup eksikleri kontrol eder"
 ]
};
// Aynı beceri farklı sınıflarda ortak basamak kullanabilir. Sınıfa özgü metin önceliklidir.
const krSharedSteps={
"Kaldırım, yaya geçidi ve trafik ışığı kuralları":["Kaldırımı gösterir","Geçidi bulur","Yaya ışığını davranışla eşler"],
"Kaldırım kenarında 'Dur – Sola Bak – Sağa Bak – Tekrar Sola Bak' kuralını uygulama":["Kenar çizgisinde durur","Görselde iki yönü tarar","Maket üzerinde geçiş sırasını gösterir"],
"Temel 10 trafik levhasının anlamını tanıma":["Levha simgesini tanır","Anlam kartını seçer","On levhayı doğru eşler"],
"Üçgen (uyarı), daire (yasak/düzenleme) ve kare (bilgi) levha şekillerini ayırma":["Şekilleri ayırır","Levhaları biçime göre dizer","Her gruba işlev örneği verir"],
"Emniyet kemeri, çocuk koltuğu ve servis kuralları":["Yolcu donanımını tanır","Koltuk örneklerini ayırır","Kemer kullanımını modelde gösterir"],
"Otobüse/servise durmadan yaklaşmama ve araç önünden geçmeme kuralı":["Durak yerini seçer","Aracın durmasını bekler","Sıralı binişi canlandırır"],
"Güvenli oyun alanı ve koruyucu ekipman seçimi":["Oyun alanlarını karşılaştırır","Etkinliğe uygun gereci seçer","Tercihini gerekçelendirir"],
"Yağmurlu/karanlık havada açık renk veya reflektörlü giysi seçme":["Karanlık sahneyi inceler","Görünür giysiyi seçer","İki hava koşulunu karşılaştırır"],
"112 Acil Çağrı Merkezi'ni doğru durumda tanıma":["Acil olayı ayırır","Çağrı numarasını gösterir","Temsili görüşmede yer ve olayı anlatır"],
"Trafikte saygı ve öncelik kurallarını fark etme":["Öncelik işaretini bulur","Geçiş sırasını makette gösterir","Saygılı davranışı canlandırır"],
"Her bireyin eşit ve değerli olduğunu fark etme":["Ortak ihtiyacı söyler","Eşit katılım örneği seçer","Herkesi kapsayan kural önerir"],
"Temel çocuk haklarını (eğitim, sağlık, oyun) tanıma":["Bir hakkı adlandırır","Hakları görsellerle eşler","Günlük yaşamından örnek verir"],
"Çocuk haklarının ihlal edildiği 5 örnek durumu tanıyıp başvuru kanalını söyleme":["Sorunlu davranışı gösterir","Etkilenen hakkı belirtir","Beş olayda destek yolu önerir"],
"Hakların yanında sorumlulukların geldiğini kavrama":["Bir hak seçer","İlgili sorumluluğu söyler","Sınıfta uygulamasını gösterir"],
"Kendi özgürlüğünün başkasının hakkının başladığı yerde bittiğini 5 olayda gösterme":["Kendi isteğini söyler","Diğer kişinin hakkını belirtir","İkisini gözeten sınır önerir"],
"Adil paylaşım ve kurala uyma davranışları":["Paylaşım ölçütü seçer","Araçları kurala göre dağıtır","Dağılımı kontrol eder"],
"Cinsiyet, engel veya görünüş temelli önyargılı 6 ifadeyi ayırt etme":["Dışlayıcı ifadeyi bulur","Etkisini açıklar","Kapsayıcı bir ifade kurar"],
"Anlaşmazlıklarda barışçıl çözüm yolları bulma":["Tarafları dinler","Ortak ihtiyacı belirler","Uzlaşma önerir"],
"Sınıf temsilcisi seçiminde aday dinleme, gizli oy ve sonuca saygı kuralını uygulama":["Adayları dinler","Tercihini oyla belirtir","Sayım sonucunu açıklar"],
"Ortak yaşam alanlarını koruma bilinci":["Ortak alanı tanır","Bakım görevi seçer","Kullanım sonrasında düzenler"],
"Temel donanım/yazılım ve dosya klasör düzeni":["Donanımı gösterir","Yazılım örneği seçer","Dosyayı klasörden ayırır"],
"Klasör oluşturma, dosya adlandırma ve temel klavye kısayollarını (Ctrl+C/V/Z/S) kullanma":["Klasör açar","Dosyaya anlamlı ad verir","Taşıdığı dosyayı bulur"],
"Güçlü parola, kişisel veri ve siber zorbalıktan korunma":["Özel bilgiyi seçer","Parola talebini reddeder","Zorbalık örneğinde destek ister"],
"Arama motorunda anahtar sözcükle güvenli arama yapıp bilgiyi doğrulama":["Anahtar sözcük seçer","Arama sonucunu tarar","İki kaynağı karşılaştırır"],
"İnternet etiği ve kaynak gösterme bilinci":["Alıntıyı belirler","Yazarı bulur","Kaynak bilgisini ekler"],
"Metin belgesi veya basit sunu hazırlama":["Belge türünü seçer","Başlık ve metin ekler","Dosyayı kaydeder"],
"3 slaytlık sunuda başlık, kısa madde ve 1 telifsiz görsel düzenleme":["Üç başlık yazar","Kısa maddeleri yerleştirir","Görselleri sunuda denetler"],
"Günlük bir işi adım adım akış şemasına dökme":["İşi adımlara böler","Akış simgelerini seçer","Adımları oklarla bağlar"],
"4–6 adımlı hatalı bir algoritmadaki yanlış sırayı bulup düzeltme":["Adımları izler","Sıra hatasını bulur","Düzeltilmiş akışı dener"],
"Blok tabanlı ortamda basit döngü ve hareket komutu":["Tekrarı bulur","Döngü bloğunu ekler","Çıktıyı sayar"],
"Blok tabanlı ortamda (Scratch vb.) karakteri yön tuşlarıyla hareket ettirme":["Başlatma olayını seçer","Hareket bloklarını dizer","Karakterin yolunu sınar"],
"Blok tabanlı oyunda 'Eğer kenara/renge değerse' koşul bloğunu kullanma":["Sınır koşulunu tanır","Tepki bloğunu bağlar","İki konumda sonucu dener"],
"Sudoku (4×4 / 6×6) ve basit mantık bulmacası çözme":["Satırı tarar","Sütundaki adayları eler","Bölge kuralını denetler"],
"Toplama-çıkarma kafesli 4×4 işlem karesini tekilleştirme kuralıyla çözme":["Kafes hedefini okur","Olası ikilileri listeler","Satırla uyumlu çifti seçer"],
"Kurallı sayı-nokta birleştirme veya patika bulmacasında yol çizme":["Başlangıç noktasını bulur","Sayı sırasını izler","Şekli tamamlar"],
"Tangram ve küp tamamlama görevleri":["Parçaları ayırır","Döndürerek yerleştirir","Modelde eksik kısmı tamamlar"],
"Görsel-harf ilişkili 8 basit resfebe bulmacasını çözme":["Görseli adlandırır","Harf ipucunu yorumlar","Sekiz resfebe yanıtını açıklar"],
"Anlamlı sözcük türetme ve anagram çözme":["Harfleri dizer","Anlamlı sözcük kurar","Aynı harflerle yeni sözcük üretir"],
"Mangala, koridor veya dama gibi iki kişilik strateji oyunu":["Hamle kuralını söyler","Sırasında oynar","Rakip hamlesine yanıt seçer"],
"Mangala veya Koridor oyununda kendi hamlesine rakibin olası karşılığını söyleme":["İki hamle belirler","Rakibin yanıtını öngörür","Seçimini gerekçelendirir"],
"Zorlandığı bulmacada vazgeçmeden farklı strateji deneme":["Takıldığı yeri gösterir","Yeni yol dener","İşe yarayan yöntemi açıklar"],
"Oyun bitiminde kazananı tebrik etme ve kurallara uyma":["Sonucu belirtir","Kazananı kutlar","Oyun malzemesini toplar"],
"Geleneksel ve dijital medya araçlarını sınıflandırma":["Medya araçlarını tanır","İki gruba ayırır","Aynı mesajın sunumlarını karşılaştırır"],
"Yaş ve içerik uyarı sembollerini (Genel İzleyici, 7+, 13+, Olumsuz Örnek) tanıma":["Uyarıyı bulur","Simgeleri anlamla eşler","Uygun içerik seçer"],
"Doğru haber ile tıklama tuzağı/yanlış bilgiyi ayırt etme":["Başlık iddiasını söyler","Metinde kanıt arar","Yanıltıcı başlığı ayırır"],
"Kısa bir haber metninde Kim, Ne, Nerede, Ne zaman ve Kaynak bilgisini bulma":["Haberde kişiyi bulur","Yer ve zamanı işaretler","Olayı 5N1K ile özetler"],
"Reklamın ikna tekniklerini ve tüketim etkisini fark etme":["Ürünü tanır","İkna ifadesini bulur","İhtiyaçla reklamı karşılaştırır"],
"Video/sosyal medyada normal paylaşım ile reklam/ürün yerleştirmeyi ayırt etme":["Tanıtım etiketini bulur","Sponsorlu içeriği ayırır","Kararına kanıt gösterir"],
"Paylaşımların kalıcılığı ve mahremiyet sınırları":["Paylaşım kitlesini belirler","Kalıcı izi örnekler","Özel bilgiyi taslaktan çıkarır"],
"Başkasının fotoğrafını izinsiz paylaşmama ve ücretsiz/telifsiz görsel seçme":["Fotoğraftaki kişiyi fark eder","Paylaşım izni sorar","Ret yanıtında paylaşmaz"],
"Kendi haftalık ekran kullanımını planlama":["Günlük süreyi okur","Haftalık toplamı bulur","Bir değişiklik planlar"],
"Güvenli ve kaynakçalı 3 slaytlık bilgilendirici mini içerik":["Kaynakları seçer","Üç slaytı düzenler","Gizlilik ve kaynakçayı kontrol eder"],
"Hesap tablosunda veri girme ve TOPLA / ORTALAMA temel formülünü kullanma":["Hücrelere değer girer","Toplanacak aralığı seçer","Formül sonucunu doğrular"],
"Sahte çekiliş/şifre sıfırlama bağlantısı ile gerçek site adresini ayırt etme":["Şüpheli isteği tanır","Bağlantıya dokunmadan durur","Bilinen kanaldan teyit ister"],
"Blok tabanlı projede 'Puan' veya 'Süre' değişkeni oluşturup güncelleme":["Değişkeni tanımlar","Başlangıç değeri verir","Puan değişimini gözler"],
"'Sürekli tekrarla' içinde 'Eğer–Değilse' bloğuyla karar yapısı kurma":["Sürekli döngüyü seçer","İki koşul dalını bağlar","İki durumu sınar"],
"Verilen 3 bozuk blok kod dizisindeki mantık hatasını bulup düzeltme":["Beklenen çıktıyı söyler","Yanlış bloğu bulur","Üç diziyi düzeltip dener"],
"Kullanıcıdan girdi ('Sor ve bekle') alıp yanıta göre tepki veren 3 soruluk quiz yapma":["Soruyu oluşturur","Yanıtı saklar","Girdiye göre çıktı verir"],
"Kenar görüş sayılarına göre 1–4 katlı apartman yerleşimini kurallı çözme":["Kenar sayısını okur","Görünen kuleleri sayar","Dizilimi karşı yönden denetler"],
"5×5 nokta ızgarasında sayı ipuçlarına göre tek kapalı çit oluşturma":["İpucu sayısını bulur","Komşu çizgileri sayar","Kapalı yolu kontrol eder"],
"Birim küplerden oluşan yapıların önden, sağdan ve üstten görünümlerini eşleştirme":["Küp katmanlarını ayırır","Gizli küpleri sayar","Yapıyı yeniden kurar"],
"İki kişilik strateji oyununda köşe ve kenar üstünlüğü stratejisini uygulama":["Köşeleri gösterir","İki hamleyi kıyaslar","Alan kazandıran hamleyi savunur"],
"Doğal fotoğraf ile yapay/filtreli veya bağlamdan koparılmış görseli ayırt etme":["Görsel ayrıntıyı seçer","İki sürümü karşılaştırır","Kaynağı inceleyerek yorumlar"],
"Bir haber metninde kanıtlanabilir olgu ile yazarın kişisel yorumunu ayırma":["İddiayı işaretler","Görüşü bilgiden ayırır","Bilgiye kanıt bulur"],
"Video/sosyal medya akışının izleme geçmişine göre benzer içerik önerdiğini kavrama":["İzleme seçimini kaydeder","Öneri örüntüsünü bulur","Farklı içerik kaynakları önerir"],
"Dijital ortamda hakaret veya tehdit içeren paylaşımda 3 güvenli adımı sıralama":["Rahatsız edici iletiyi tanır","Yanıt vermeden destek ister","Bildirim seçeneğini gösterir"],
"Günlük yaşamda bir tasarım ihtiyacını belirleme":["Günlük güçlüğü anlatır","Kullanıcıyı belirler","Tasarım sorusunu yazar"],
"Bir ürünün (kalem, sandalye, çanta) insan bedenine uygunluğunu 4 ölçütle inceleme":["İşlevi açıklar","Kullanım güçlüğünü gösterir","İyileştirme ölçütü seçer"],
"Soruna yönelik 2 basit çözüm çizimi oluşturma":["İlk taslağı çizer","İkinci seçenek üretir","İki çizimi karşılaştırır"],
"Basit bir ürün taslağını cetvel kullanarak önden ve üstten görünümle ölçülendirme":["Boyutları belirler","Cetvelle görünüş çizer","Ölçüleri işaretler"],
"Doğadaki bir canlı/yapı özelliğinden (ör. dulavrat otu → cırt cırt) tasarım fikri geliştirme":["Doğal özelliği seçer","İşlevini tarif eder","Ürün çizimine uyarlar"],
"Ürüne uygun ve geri dönüştürülebilir malzeme seçimi":["Malzemeleri listeler","Geri dönüşüm olanağını inceler","Seçimini gerekçelendirir"],
"Atık malzemeyi daha işlevsel yeni bir ürüne dönüştürme planı hazırlama":["Atığı seçer","Yeni kullanım önerir","Örnek ürün oluşturur"],
"Tasarladığı ürünün basit modelini oluşturma":["Model parçalarını belirler","Taslağa göre birleştirir","Modeli çizimle karşılaştırır"],
"Modeli test edip 1 geliştirme önerisi yazma":["Test ölçütü seçer","Sonucu kaydeder","Bir değişiklik önerir"],
"Patent, faydalı model, marka ve endüstriyel tasarım kavramlarını örneklerle ayırma":["Kavram kartlarını tanır","Örneklerle eşler","İki türün farkını açıklar"],
"Prototipini en az 3 akranına test ettirip 2 iyileştirme maddesi kaydetme":["Deneme sorusu hazırlar","Üç akrandan görüş alır","Ortak öneriyi uygular"],
"Tasarımını amacı ve faydalarıyla 2 dakikada sunma":["Sorunu tanıtır","Modeli gösterir","Faydasını örnekler"],
"İpucu toplamlarına göre 1–9 rakamlarını tekrarsız yerleştirerek 4×4 Kakuro çözme":["İpucu toplamını okur","Sayı grupları oluşturur","Kesişimleri denetler"],
"Komşu sayı ipuçlarına göre 6×6 ızgarada güvenli ve hedef kareleri çıkarma":["İpucunun komşularını sayar","Kesinleşen kareleri işaretler","Hedef ve güvenli kareleri ipuçlarıyla doğrular"],
"Taş koruma, çatal veya tek hamlede mat/kazanç içeren 6 taktik diyagramı çözme":["Tehdit altındaki taşı gösterir","Hamle seçeneklerini dizer","Taşı koruyan hamleyi seçer"],
"Şüpheli bir haberi paylaşmadan önce 3 teyit adımını (kaynak, tarih, ikinci kaynak) uygulama":["Haber kaynağını bulur","İkinci kaynağı okur","Paylaşma kararını gerekçelendirir"],
"Abartılı tıklama tuzağı başlığı ile haberin gerçek içeriği arasındaki farkı belirleme":["Abartıyı işaretler","Haberi özetler","Tarafsız başlık yazar"],
"Kişisel konum, okul bilgisi ve takipçi güvenliği ayarlarını 6 senaryoda doğru seçme":["Özel alanları bulur","Konum bilgisini kaldırır","Paylaşım taslağını denetler"],
"Yapay zekâyla üretilmiş olası görsel/metin ipuçlarını ve kaynak doğrulama gereğini tanıma":["Tutarsız ayrıntıyı gösterir","İlk kaynağı araştırır","Belirsizliği belirterek yorumlar"],
"Engelli erişimine uygun (rampa eğimi, geniş kapı, dokunsal zemin) 1 sınıf/park krokisi çizme":["Erişim engelini gösterir","Kullanıcı ihtiyacını açıklar","Uyarlanmış model çizer"],
"Güneş veya rüzgâr enerjisiyle çalışan basit bir model/sistem taslağı geliştirme":["Enerji kaynağını seçer","Dönüşümü şemalaştırır","Modelde çalışmayı gösterir"],
"Tasarladığı prototipin malzeme miktarı ve tahmini birim maliyetini tabloya dökme":["Parçaları sayar","Birim maliyetleri yazar","Toplam gideri hesaplar"],
"İlk prototipteki 1 yapısal/işlevsel kusuru gidererek 2. sürümü oluşturma":["Sorunu kaydeder","Bir parçayı değiştirir","İki denemeyi karşılaştırır"],
"Tasarladığı ürün için geri dönüştürülebilir ambalaj, kullanım uyarısı ve marka adı tasarlama":["Ambalaj malzemesi seçer","Kalıp çizer","Ürüne uyumu dener"],
"Bir ürün fikrinin fikirden pazara 4 aşamasını (AR-GE, tescil, üretim, tanıtım) sıralama":["Aşamaları listeler","Geliştirme sırasını kurar","Pazara sunumu açıklar"],
"Satır, sütun ve kutu taramasıyla (tek aday stratejisi) orta düzey 6×6 veya kolay 9×9 Sudoku çözme":["Satır adaylarını bulur","Sütun ve kutuyla eler","Tek adayı yerleştirir"],
"5 kişi–2 özellik içeren LGS tipi sözel mantık sorusunu tablo kurarak çözme":["Beş kişilik tablo kurar","İki özelliği işaretler","İpuçlarıyla sonucu doğrular"],
"Nim (çubuk alma) veya son taşı bırakan kazanır oyununda kazanan örüntüyü bulma":["Alınabilecek sayıları belirtir","Kalan taşları hesaplar","Hamle sonucunu öngörür"],
"Oynadığı bir strateji maçında belirleyici 1 dönüm noktası hamlesini tespit etme":["Kritik hamleyi bulur","Alternatif hamle gösterir","Olası sonucu karşılaştırır"],
"Aynı gündem maddesini iki farklı haber kaynağından okuyup dil ve odak farkını çıkarma":["İki başlığı okur","Kaynakların vurgularını ayırır","Farkı metinle destekler"],
"Haberlerdeki '10 kişiden 9'u' gibi örneklem belirsizliğini ve yüzdelik çarpıtmayı fark etme":["Örneklem sayısını bulur","Oranı yeniden ifade eder","Genellemenin sınırını açıklar"],
"İnternette hakaret, sahte hesap ve izinsiz içerik paylaşımının hukuki sonuçlarını bilme":["İhlal türünü ayırır","Başvuru kanalını gösterir","Örnek bildirim taslağı yazar"],
"Haftalık ekran süresi raporunu okuyup verimsiz kaydırmayı (doomscrolling) sınırlandırma":["Süre raporunu açar","En uzun kullanımı belirler","Haftalık hedef seçer"],
"Temel selamlaşma, vedalaşma ve kendini tanıtma":["Selam verir","Kendini tanıtır","Uygun ifadeyle vedalaşır"],
"Sayılar, günler, aylar ve temel saat ifadeleri":["Sayıları söyler","Gün ve ayı eşler","Tarihi hedef dilde belirtir"],
"Almanca (der/die/das) veya Fransızca (le/la) 8 sınıf eşyasını renk kodlu artikeliyle tanıma":["İsmi tanır","Uygun tanımlığı seçer","İkisini cümlede kullanır"],
"Okul, aile ve günlük rutin temel 15 sözcüğü":["Aile ve okul sözcüklerini ayırır","Görselleri adlandırır","Rutinini anlatır"],
"3 temel fiili ('wohnen/kommen/heißen' veya 'habiter/parler/aimer') tekil şahıslarda çekimleme":["Üç fiilin anlamını söyler","Özneye göre biçim seçer","Her fiille cümle kurar"],
"4 temel soru sözcüğüyle ('Wie heißt du? / Woher kommst du?' vb.) ikili diyalog kurma":["Soru sözcüklerini eşler","Dört soru oluşturur","Eşiyle soru cevap çalışır"],
"40–60 kelimelik basit tanıtım metnini anlama":["Metindeki kişiyi bulur","Tanıtım bilgilerini işaretler","Metne göre yanıt verir"],
"Cümle başlatıcılarla 3–4 cümlelik kısa tanıtım":["Başlatıcı seçer","Üç cümle yazar","Tanıtımını gözden geçirir"],
"İçecek/yiyecek menüsünden 'Ich möchte... / Je voudrais...' kalıbıyla 1 sipariş isteme":["Menüyü okur","Ürün seçer","Kibarca sipariş verir"],
"Hedef dilin konuşulduğu ülkelerin temel kültürel öğeleri":["Ülkeyi haritada gösterir","Kültür ögesi seçer","Kendi çevresiyle karşılaştırır"],
"Dengeli beslenme, uyku ve kişisel hijyen alışkanlığı":["Günlük rutinleri tanır","Örnek planı inceler","Üç alışkanlığı çizelgeye işler"],
"Damlacık, temas ve su/besin yoluyla bulaşan hastalıkları 5 korunma önlemiyle eşleştirme":["Kavram kartlarını ayırır","Örnekleri kartlarla eşler","İki örneğin farkını açıklar"],
"Tütün, alkol, madde ve teknoloji bağımlılığı riskleri":["Riskli alışkanlığı tanır","Örnek olayın etkisini anlatır","Destek isteğini canlandırır"],
"Bağımlılık riskinde başvurulacak resmî destek kanallarını (YEDAM 115, ALO 171, PDR) tanıma":["Destek ihtiyacını tanımlar","Kurum kartını seçer","Örnek başvuruyu canlandırır"],
"Temel ilk yardım ilkeleri ve 112 acil arama kuralları":["Acil durumu tanır","Yardım numarasını seçer","Temsili çağrıda olayı aktarır"],
"Koruma–Bildirme–Kurtarma (KBK) sırasını, kanamada baskı ve hafif yanıkta soğuk su kuralını uygulama":["Üç kavramı adlandırır","Kartları sıraya dizer","Örnek olayı aşamalarla eşler"],
"Deprem çantası 6 temel içeriğini belirleme ve e-Devlet/AFAD toplanma alanı kavramını bilme":["Çanta listesini okur","Altı görsel seçer","Eksikleri listeyle denetler"],
"Yaya, yolcu ve sürücü sorumlulukları":["Rolleri adlandırır","Sorumlulukları eşler","Üç role örnek verir"],
"Fren mesafesinin hız ve ıslak zeminle arttığını, ağır araç kör noktalarını görselde belirleme":["Hızları karşılaştırır","Zemin türünü ayırır","Örnek grafikte mesafeyi yorumlar"],
"Kaza mahallinde reflektör/güvenli mesafe ve 112'ye konum-yaralı bilgisi verme sırasını uygulama":["Tehlikeyi görselde bulur","Uyarı işaretini tanır","Maket üzerinde güvenli alanı gösterir"],
"Stres belirtilerini tanıma ve sağlıklı baş etme":["Gerilim işaretini belirtir","Destek seçeneği söyler","Uygun yardım talebini canlandırır"],
"Sağlık okuryazarlığı ve güvenilir bilgi kaynağı":["Kaynağın yazarını bulur","Tarih ve dayanağı inceler","İki yayının güvenilirliğini değerlendirir"],
"Algı, öğrenme, bellek ve motivasyon kavramları":["Kavramları tanımlar","Günlük örnekle eşler","Bellek ve algıyı karşılaştırır"],
"Gruplama (chunking) ve anlamlandırma yöntemiyle 12 maddelik bilgiyi hatırlama":["Listeyi gruplar","Gruplara anlamlı ad verir","Hatırladıklarını karşılaştırır"],
"Stres, baş etme yöntemleri ve psikolojik dayanıklılık":["Stres kaynağını örnekler","Baş etme seçeneklerini ayırır","Destek planı yazar"],
"Sosyalleşme, statü, rol ve toplumsal normlar":["Statü ve rolü ayırır","Bir grup seçer","Gruptaki rolleri örnekler"],
"Bireyin aynı anda taşıdığı 3 toplumsal rolü (öğrenci, evlat, arkadaş) ve rol çatışmasını örnekleme":["Üç rolünü belirtir","Beklentileri listeler","Rol çatışmasını örnekler"],
"Aile, eğitim, ekonomi ve kültür kurumlarının işlevi":["Kurumları sayar","İşlevleri eşler","İki kurumun bağını açıklar"],
"Önerme, doğru-yanlış değeri ve temel çıkarım":["Önermeyi ayırır","Doğruluk değeri belirtir","Seçimini gerekçelendirir"],
"İki öncül ve bir sonuçtan oluşan 5 basit kıyasta geçerli ve geçersiz çıkarımı ayırma":["İki öncülü bulur","Sonucu ayırır","Çıkarımın geçerliliğini tartışır"],
"Kişiye saldırma, aşırı genelleme ve çoğunluğa başvurma safsatalarını 6 örnekte ayırt etme":["İddia ve kişiyi ayırır","Genellemeyi bulur","Hata türünü adlandırır"],
"Önyargı, genelleme ve kanıta dayalı akıl yürütme":["Önyargıyı işaretler","Destekleyici kanıt arar","Yargıyı kanıta göre düzeltir"],
"Saat belirterek günlük 5 rutini ('Ich stehe um 7 Uhr auf / Je me lève à 7h') sırasıyla söyleme":["Saatleri okur","Beş etkinliği sıralar","Rutinini saatlerle anlatır"],
"Hedef dilde 5 şehir mekânını ve sağ/sol/düz yön tarifini ('links, rechts, geradeaus / à gauche, à droite') anlama":["Beş mekânı adlandırır","Krokide konum gösterir","Hedef dilde yer sorar"],
"Yetenek ve zorunluluk bildiren 6 temel cümlede doğru modal fiili seçme":["Yetenek ifadesini seçer","Zorunluluk kalıbını kullanır","Altı cümleyi işleve göre ayırır"],
"Hedef dilde arkadaşını etkinliğe davet eden 3 cümlelik kısa mesaj yazma":["Etkinlik seçer","Davet cümlesi kurar","Davete uygun yanıt verir"],
"Felsefi sorunun günlük sorudan farkını ayırt etme":["Günlük soru üretir","Felsefi soruyu ayırır","Farkı gerekçelendirir"],
"Sorgulayıcılık, eleştirellik, refleksiflik, tutarlılık ve evrensellik kavramlarını 6 örnekle eşleştirme":["Sorgulama örneği verir","Varsayımı eleştirir","Kendi düşünüşünü inceler"],
"Tümdengelim, tümevarım ve tutarlılık kavramları":["Çıkarım yönünü bulur","İki yöntemi ayırır","Tutarlılığı örnekle denetler"],
"Kısa bir felsefi paragraftaki 2 öncülü (gerekçeyi) ve 1 ana sonucu ayırma":["İki öncülü işaretler","Sonucu özetler","Öncüllerle bağını açıklar"],
"Bilgi, varlık, ahlak ve sanat felsefesi temel soruları":["Sorunun konusunu bulur","İlgili alanla eşler","Dört alana soru üretir"],
"Doğru bilginin kaynağında akılcılık (rasyonalizm) ile deneycilik (empirizm) farkını 5 örnekte ayırma":["Bilgi iddiasını seçer","Akıl ve deney vurgusunu ayırır","İki yaklaşımı örnekle karşılaştırır"],
"İdealizm (düşünce) ve materyalizm (madde) yaklaşımlarını 4 sade örnekle karşılaştırma":["Varlık görüşünü özetler","Temel kabulü belirtir","İki görüşü aynı örnekte karşılaştırır"],
"İyi-kötü, vicdan, ödev ve özgürlük-sorumluluk bağını 5 etik ikilemde tartışma":["İkilemi anlatır","İlgili kavramları seçer","Özgürlük ve ödevi ilişkilendirir"],
"Estetik yargı ile beğeni farkını ve siyaset felsefesinde hak, adalet, hukuk devleti kavramlarını ayırma":["Beğeni cümlesi kurar","Estetik gerekçeyi bulur","İki yargıyı karşılaştırır"],
"Kısa felsefi metinde ana problemi belirleme":["Ana soruyu belirler","Tezi özetler","Gerekçeyi metinden gösterir"],
"Güncel bir ahlaki ikilemde gerekçeli görüş üretme":["Çatışan değerleri bulur","İki seçeneği tartar","Kararını gerekçelendirir"],
"Farklı felsefi görüşlere saygılı tartışma yürütme":["Karşı görüşü özetler","Açıklayıcı soru sorar","Gerekçeli karşılık verir"],
"Klasik/edimsel koşullanma ve model alarak öğrenme kavramlarını 6 günlük örnekle eşleştirme":["Öğrenme örneğini anlatır","Modeli veya sonucu gösterir","Örnekleri kuramlara ayırır"],
"Maddi-manevi kültür ögelerini ve teknolojik değişimin gündelik yaşama 3 etkisini sınıflandırma":["Kültür ögesi seçer","Maddi ve manevi yönleri ayırır","Değişime örnek verir"],
"Eşitlik, ayrıklık, tam girişimlilik ve eksik girişimlilik ilişkilerini 6 kavram çiftinde Venn şemasıyla gösterme":["Kavram kapsamını belirler","Ortak üyeleri gösterir","İlişkiyi şemada adlandırır"],
"Verilen 4 kısa argüman grubunda birbiriyle çelişen veya tutarlı ifadeleri tespit etme":["Argümanları ayırır","Öncülleri karşılaştırır","Dört örnekte tutarlılığı gerekçelendirir"],
"Sağa/sola dön, düz git, yakın/uzak ve toplu taşıma sözcükleriyle 4 kısa yön tarifi diyalogu tamamlama":["Yön sözcüklerini eşler","Krokide rotayı izler","Hedef dilde yol tarif eder"],
"Fiyat sorma, yiyecek-içecek sipariş etme ve teşekkür kalıplarıyla 6 satırlık karşılıklı diyalog kurma":["Fiyat sorar","Sipariş verir","Hesap istemeyi canlandırır"],
"Hedef dilde (Perfekt / Passé Composé) sık kullanılan 6 fiille geçen hafta sonu veya tatil hakkında 4 cümle kurma":["Geçmiş zaman işaretini bulur","Fiili uygun biçime getirir","Geçmiş olayı anlatır"],
"Doğum günü, okul etkinliği veya buluşma için tarih-saat-yer içeren 4–5 cümlelik kısa mesaj/kart yazma":["Davet konusunu seçer","Yer ve tarih ekler","Kısa davetiye yazar"],
"Doğa filozoflarının arkhe (ilk neden) arayışını, Sokrates'in sorgulamasını ve Platon-Aristoteles farkını tanıma":["İlk neden sorusunu açıklar","Filozofla yanıtı eşler","İki açıklamayı karşılaştırır"],
"Orta Çağ Hristiyan felsefesi ile İslam felsefesinin (Farabi, İbn Sina, Gazali, İbn Rüşd) akıl-inanç ve bilim katkılarını tanıma":["Dönem sorununu seçer","İki gelenekten görüş bulur","Ortak ve farklı yönleri açıklar"],
"Hümanizm, bilimsel yöntem (Bacon, Galileo) ve Descartes'ın 'Düşünüyorum, öyleyse varım' akılcılığını özetleme":["İnsan anlayışını betimler","Yöntem örneğini inceler","Dönüşümü metne dayandırır"],
"Aydınlanma'nın 'Aklını kullanma cesareti' (Kant), özgürlük, eşitlik ve toplumsal sözleşme fikirlerini tanıma":["Sözü kendi diliyle açıklar","Akıl kullanımına örnek verir","Güncel olayla bağ kurar"],
"Varoluşçuluk (özgürlük-sorumluluk) ve bilim felsefesinde (Popper-yanlışlanabilirlik, Kuhn-paradigma) temel 4 kavramı ayırt etme":["Bir seçim örneği bulur","Sorumluluğu açıklar","Görüşü olay üzerinden yorumlar"],
"Bir felsefi soruya (ör. 'Teknoloji insanı özgürleştirir mi?') 1 ana tez, 2 gerekçe ve 1 karşı görüş yanıtı içeren kısa metin yazma":["Soruyu sınırlar","Sav ve karşı sav yazar","Gerekçeli sonuç oluşturur"],
"Günlük alışkanlık ve öğrenme örneklerinde klasik koşullanma, edimsel koşullanma (ödül-ceza) ve gözlem yoluyla öğrenmeyi ayırma":["Alışkanlık örneği verir","Davranış değişimini gösterir","Öğrenme türünü gerekçelendirir"],
"Dikey ve yatay toplumsal hareketlilik (eğitimle meslek değişimi, şehir içi taşınma vb.) kavramlarını örneklerle ayırma":["Önceki konumu belirtir","Yeni konumla karşılaştırır","Hareketlilik türünü seçer"],
"İki kavram arasındaki eşitlik, ayrıklık, tam girişimlilik ve eksik girişimlilik ilişkisini Venn şemasıyla gösterme":["İki kavramı örnekler","Kapsamlarını çizer","İlişkiyi adlandırır"],
"İki öncül ve bir sonuçtan oluşan 4 basit kıyasta sonucun öncüllerden mantıksal olarak çıkıp çıkmadığını kontrol etme":["Öncülleri sıralar","Sonucu çıkarır","Karşı örnekle sınar"],
"Hastalık belirtisi söyleme, eczane/doktor randevusu alma ve acil yardım isteme kalıplarını 4 kısa diyalogda kullanma":["Belirti sözcüğünü seçer","İhtiyacını ifade eder","Eczane diyaloğu canlandırır"],
"Seçmek istediği mesleği ve üniversite hedefini hedef dilde 5 basit cümleyle (Ich möchte... / Je voudrais...) ifade etme":["Mesleği adlandırır","İlgili bölümü söyler","Tercih nedenini açıklar"],
"Otel/tren bileti bilgilerini (tarih, fiyat, saat, tek/çift yön) kısa bir broşür veya ilan metninden çıkarma":["Belgede tarihi bulur","Saat ve ücreti okur","Rezervasyon bilgisini teyit eder"],
"'Bence / Katılıyorum / Çünkü' kalıplarıyla güncel bir konuda (çevre veya sosyal medya) 4 cümlelik basit görüş yazma":["Görüş belirtir","Katılım düzeyini ifade eder","Gerekçe ekler"],
"Cepheler, Mondros Ateşkesi ve cemiyetlerin amaçları":["Cepheleri gösterir","Ateşkes maddesini yorumlar","Cemiyetleri amaçlarıyla eşler"],
"Havza, Amasya, Erzurum ve Sivas kararlarındaki 'millî egemenlik' ve 'tam bağımsızlık' ilkelerini ayrıştırma":["Dört yeri gösterir","Olayları sıralar","Kararları belgelerle eşler"],
"Kongreler, TBMM'nin açılışı ve cepheler kronolojisi":["Kongre kararını bulur","Meclisin açılışını sıralar","Cepheyle ilişki kurar"],
"Doğu, Güney ve Batı Cephesi muharebeleri ve Mudanya":["Cepheleri haritada ayırır","Muharebeleri eşler","Sonuçları karşılaştırır"],
"Lozan'da çözümlenen (kapitülasyonlar, azınlıklar, bağımsızlık) ve sonraya kalan (Musul, Hatay, Boğazlar) konuları ayırt etme":["Gündem maddelerini ayırır","Çözülenleri işaretler","Ertelenen konuları örnekler"],
"6 temel ilke ve inkılapların eşleştirilmesi":["İlkeleri adlandırır","İnkılapları gruplar","Altı eşleştirmeyi gerekçelendirir"],
"Hukuk, eğitim (Tevhid-i Tedrisat), ekonomi (İzmir İktisat)":["Değişim alanını belirtir","Düzenlemeyi alanla eşler","Önce ve sonrayı karşılaştırır"],
"Türk Medeni Kanunu, Harf İnkılabı, Soyadı Kanunu ve kadınlara seçme-seçilme hakkının toplumsal eşitliğe etkisini açıklama":["İnkılabı tanımlar","Amacını açıklar","Günlük etkisine örnek verir"],
"Lozan ve Cumhuriyet dönemi barışçıl dış politika":["Antlaşmayı tanır","Diplomatik çözümü gösterir","Barış ilkesiyle ilişkilendirir"],
"1930'larda Türkiye'nin 'Yurtta Sulh, Cihanda Sulh' ilkesiyle imzaladığı bölgesel paktları ve Hatay sürecini haritada gösterme":["Dönem olaylarını sıralar","İş birliği örneğini bulur","Politikayı örnekle yorumlar"],
"Tarihî konuşma veya belgeden temel fikir çıkarma":["Belgenin bağlamını bulur","Ana fikri söyler","İlgili ifadeyle destekler"],
"Cumhuriyetin kazanımları ve yurttaşlık hakları":["Bir kazanımı belirtir","Yurttaş rolüyle eşler","Günlük örnek verir"],
"2. Dünya Savaşı sonrası BM, NATO ve Soğuk Savaş temeli":["Savaş sonrası olayları sıralar","Kuruluşları ayırır","Türkiye ile ilişkilerini açıklar"],
"Yorum ve bilgi sorularında anahtar kavram eşleme":["Soru kökünü işaretler","Bilgi ve yorumu ayırır","Yanıt dayanağını gösterir"],
"Ergenlik ve genç yetişkinlik dönemindeki kimlik gelişimi, özerklik ve duygusal olgunlaşma görevlerini ayırt etme":["Gelişim alanını tanır","İki dönemi karşılaştırır","Geçişe örnek verir"],
"Teknoloji ve kentleşmenin aile yapısı, iletişim ve kültürel aktarım üzerindeki 2 olumlu ve 2 riskli etkisini analiz etme":["Kentleşme örneği bulur","Aile rollerindeki değişimi gösterir","Teknolojinin etkisini tartışır"],
"Değilleme (~p), tümel evetleme (p∧q) ve tikel evetleme (p∨q) bağlaçlarının 4 satırlık doğruluk tablosunu oluşturma":["Önerme değerini bulur","Değilini yazar","Bileşik önermeyi tabloda değerlendirir"],
"Kişiye saldırı (ad hominem), acele genelleme, yanlış ikilem ve çoğunluğa başvurma safsatalarını günlük tartışmalarda yakalama":["Hatalı ifadeyi seçer","Safsata türünü belirler","Savı yeniden düzenler"],
"Sınıfa girerken ve ayrılırken 'Günaydın / Merhaba / Hoşça kal / Görüşürüz' ifadelerinden 1'ini sözlü veya el sallayarak kullanma":["Selam işaretini tanır","Girişte selam verir","Ayrılırken vedalaşır"],
"Bir nesne aldığında 'Teşekkür ederim' (veya işaret/kart) ve bir şey isterken nazik talep ifadesi kullanma":["Verilen nesneyi alır","Teşekkür ifadesini seçer","Söz veya işaretle iletir"],
"Ortak boya veya oyun setini arkadaşıyla paylaşma veya işi bitince arkadaşına uzatma":["Ortak aracı seçer","Sırasını bekler","Aracı arkadaşına verir"],
"Aile fotoğrafındaki bireyleri (anne, baba, kardeş, dede/nine) tanıyıp aile içi sevgi ve yardımlaşma görsellerini eşleştirme":["Örnek görseli inceler","Aile üyelerini gösterir","Yakınlık adlarını eşler"],
"Sınıf çiçeğini ölçülü sulama ve hayvan/canlı görsellerinde nazik dokunma ile zarar vermeme davranışını ayırt etme":["Çiçeğin yerini bulur","Ölçülü su verir","Bakım gününü işaretler"],
"Beslenme ve etkinlik sonrası ambalaj/kâğıt artıklarını yere atmak yerine çöp kutusuna bırakma":["Ambalajı ayırır","Kutuyu bulur","Alanını temiz bırakır"],
"Su içerken, el yıkarken veya beslenme dağıtımında arkadaşının önüne geçmeden sırasını bekleme":["İhtiyacı kadar su alır","Musluğu kapatır","İsrafı önlediği durumu gösterir"],
"Ağlayan veya üzgün yüz ifadesi gösteren görsel/arkadaşı tanıyıp 'İyi misin? / Yardım edeyim' kartını seçme":["Üzgün ifadeyi tanır","İhtiyacı sorar","Destek teklif eder"],
"Yanlışlıkla arkadaşına çarptığında veya eşyasını düşürdüğünde düşen eşyayı kaldırıp 'Özür dilerim' (söz/işaret) deme":["Çarptığını fark eder","İyi olup olmadığını sorar","Özür diler"],
"Millî ve dinî bayramlara özgü temel görselleri (bayrak, bayramlaşma, ikram, büyüklerin elini öpme) tanıyıp kutlama etkinliğine katılma":["Bayram simgelerini seçer","Kutlamaları gruplar","Bir geleneği anlatır"],
"Ödünç aldığı kitap/kalemi zarar vermeden geri verme ve yaptığı bir hatayı saklamadan doğruyu söyleme":["Emaneti tanır","Özenle kullanır","Sahibine iade eder"],
"Yaşlı, engelli veya yük taşıyan kişilere kapı tutma, yer verme ve sınıf arkadaşına destek olma davranışlarını tanıyıp uygulama":["Yardım ihtiyacını fark eder","İzin ister","Yanıta uygun davranır"],
"Lavaboda musluğu açık bırakmama, sınıftan çıkarken ışığı kapatma ve tabağına yiyebileceği kadar yemek alma":["Açık musluğu gösterir","İş bitince kapatır","Ortak alanda israfı önler"],
"Temizliğin hem sağlık hem de değerler açısından önemini açıklayıp el-yüz-ağız temizliği sırasını görsel kartla dizme":["Temizlik örneği seçer","Ortak yararını açıklar","Günlük sorumluluk alır"],
"Yemek öncesi 'Afiyet olsun / Besmele', sonrası 'Elinize sağlık / Şükür' ve hastaya 'Geçmiş olsun' gibi kültürel ifadeleri eşleme":["Sofra ifadesini tanır","Uygun zamanı seçer","Tercih ettiği ifadeyi kullanır"],
"Büyükleri ve arkadaşları konuşurken göz teması kurarak dinleme, söz kesmeme ve nazik ses tonuyla konuşma":["Konuşana yönelir","Söz bitimini bekler","Sırası geldiğinde konuşur"],
"Sırasını çizmeme, ortak kitap/spor malzemesini düzgün kullanma ve zarar gören eşyayı öğretmene bildirme":["Ortak eşyayı ayırır","Zarar vermeden kullanır","Yerine kaldırır"],
"Fiziksel görünüşü, konuşması veya yeteneği farklı kişilere alay etmeden saygılı davranma ve dışlananı oyuna davet etme":["Farklılığı betimler","Alayı ayırt eder","Kapsayıcı oyun önerir"],
"Bayramlaşma, misafir karşılama, ikram kabul etme ve millî bayramlarda bayrağa saygı kurallarını rol canlandırmayla uygulama":["Misafiri selamlar","İkram teklif eder","Bayramlaşmayı canlandırır"],
"Ağaçlara/çiçeklere zarar vermeme, sokak hayvanlarına güvenli su kabı koyma ve doğayı temiz tutma sorumluluğu alma":["Canlıyı gösterir","Koruyucu davranışı seçer","Bahçede zarar vermeden gözlemler"],
"Kendi ev ve okul adresini tanıma ve haritada gösterme":["Adres bölümlerini tanır","Ev ve okul kartlarını ayırır","Örnek adresi görevliye iletmeyi canlandırır"],
"Temel başvuru veya kurs kayıt formunu doldurma":["Form başlığını okur","Zorunlu alanları seçer","Kurgusal bilgilerle formu tamamlar"],
"Kısa kullanım kılavuzu veya afiş yönergesini anlama":["Başlığı bulur","Ana yönergeyi gösterir","İstenen işlemi sıralar"],
"Temizlik/gıda etiketindeki uyarı ve saklama bilgisini okuma":["Uyarı simgesini bulur","Açıklamayı eşler","Anlamadığı uyarıyı sorar"],
"Alışveriş fişinde tarih ve toplam tutarı kontrol etme":["Fişte tarihi bulur","Toplamı gösterir","Ödeme tutarıyla karşılaştırır"],
"Elektrik/su/telefon faturasında son ödeme tarihi ve tutarı bulma":["Fatura türünü tanır","Son tarihi bulur","Ödenecek tutarı kaydeder"],
"Otobüs/metro hat numarası ve hareket saatini tablodan okuma":["Hat numarasını bulur","Yönü seçer","Hareket saatini okur"],
"Kısa bir rica veya bilgi mesajını anlaşılır biçimde yazma":["Muhatabı seçer","Kısa rica yazar","Mesajı göndermeden kontrol eder"],
"Şifre paylaşmama, bilinmeyen link ve aramaları reddetme":["Özel bilgiyi tanır","Şifre isteğini reddeder","Bilinmeyen iletiyi destek kişisine gösterir"],
"Kişisel gizlilik ayarlarını ve şifre koruma kuralını uygulama":["Gizlilik menüsünü bulur","Görünürlük seçeneklerini ayırır","Örnek hesapta tercihini gösterir"],
"Resmî duyuru ile reklam/sahte mesajı ayırt etme":["Göndereni inceler","Reklam ifadesini bulur","Duyuruyu kurum kaynağıyla karşılaştırır"],
"Dijital haritada okul veya kayıtlı adresin rotasını açma":["Örnek hedefi arar","Konum simgesini bulur","Güzergâhı haritada izler"],
"Telefonda alarm veya hatırlatıcı kurma":["Saati belirler","Hatırlatıcıya ad verir","Alarm zamanını doğrular"],
"Sabah uyanma, hazırlanma ve okula/işe varış süresi":["Sabah işlerini sıralar","Her işe süre ayırır","Hazırlık planını izler"],
"Yol süresini ekleyerek evden çıkış saatini hesaplama":["Varış saatini bulur","Yol süresini çıkarır","Çıkış saatini işaretler"],
"Haftalık ders, kurs ve dinlenme saatlerini tabloya işleme":["Etkinlikleri listeler","Günlere yerleştirir","Çakışmaları düzeltir"],
"İki benzer ürünün fiyatını karşılaştırıp uygun olanı seçme":["İki fiyatı okur","Farkı bulur","Uygun ürünü seçer"],
"10 harcama kalemini zorunlu ihtiyaç ve istek olarak ayırma":["İhtiyaç örneği seçer","İstekleri ayırır","On kalemi sınıflandırır"],
"Haftalık harçlığını ulaşım, yemek ve birikime bölme":["Harçlık tutarını yazar","Temel giderleri ayırır","Kalanı hesaplar"],
"Verilen sabit bütçeyle (ör. 250 TL) taşmadan sepet oluşturma":["Bütçeyi belirler","Ürün fiyatlarını toplar","Listeyi bütçeye uyarlar"],
"İndirim veya çoklu ürün toplamını hesap makinesiyle bulma":["Etiketi okur","Adet veya indirim hesabı yapar","Sonucu hesap makinesiyle sınar"],
"Küçük bir hedef (ör. 300 TL) için haftalık birikim süresini hesaplama":["Hedef tutarı seçer","Haftalık payı belirler","Gerekli hafta sayısını bulur"],
"Temassız/şifreli kart kullanımında şifre gizleme kuralı":["Örnek işlem tutarını okur","Gizli bilgiyi ayırır","Ödeme onayını makette denetler"],
"Alışveriş sonrası ödenen tutar ile kalan parayı karşılaştırma":["Ödemeyi belirtir","Fiş toplamını çıkarır","Para üstünü karşılaştırır"],
"İzinsiz eşya almama, sırada kaynak yapmama ve başkasının emeğine/alanına zarar vermeme ilkelerini günlük olaylarda uygulama":["Sırayı ve sahipliği tanır","Eşya için izin ister","Sırasında işlem yapar"],
"Apartmanda, toplu taşımada ve sokakta yüksek sesle gürültü yapmama, çevreye çöp atmama ve yaşlı/hamilelere öncelik verme":["Ortak alanları ayırır","Ortam kuralını seçer","Üç yerde uygun davranışı gösterir"],
"Cami ve diğer ibadethanelerde sessiz olma, temiz/uygun giyinme ve saygılı davranış kurallarını görsel örneklerle tanıma":["İbadet alanını tanır","Ses kuralını söyler","Saygılı davranışı canlandırır"],
"Okul içi kitap/giysi paylaşım kampanyası veya çevre temizliği gibi 1 toplumsal gönüllülük etkinliğinde aktif görev alma":["Kampanya amacını söyler","Uygun ürün seçer","Teslimi görevliyle planlar"],
"Verdiği küçük sözleri (ör. emaneti saatinde getirme, görevini zamanında bitirme) takip ederek güvenilir birey olma":["Verdiği sözü tekrarlar","Zamanını belirler","Sözünü yerine getirdiğini gösterir"],
"Anlaşmazlık yaşadığında hakaret, küfür veya alay yerine sakinleşip yapıcı ifadeler kullanma":["Anlaşmazlığı açıklar","Saygılı ifade seçer","Ortak çözüm sunar"],
"Sosyal medyada veya mesajlaşmada izinsiz fotoğraf paylaşmama, dedikodu/hakaret yazmama ve doğru bilgiye özen gösterme":["Kırıcı sözü ayırır","Paylaşım öncesi durur","Saygılı yanıt tasarlar"],
"Ev içi basit bir sorumluluğu (sofra toplama, çöp çıkarma, odasını düzenleme) üstlenme ve aile büyükleriyle saygılı konuşma":["Ev görevi seçer","Adımları izler","Tamamladığını kaydeder"],
"Kendi emeğiyle üretmenin, işini özenli yapmanın ve başkasının hakkına göz dikmemenin değerini örnek mesleklerde açıklama":["Emek örneği verir","Ürününü denetler","Özen gösterdiği kısmı açıklar"],
"Farklı görüş, kültür ve inançlara sahip insanlarla ortak yaşam alanlarında nezaket ve saygı içinde iletişim kurma":["Farklı görüşü dinler","Duyduğunu özetler","Saygılı karşılık verir"],
"Farklı doku, kabartma çizgi (düz, kesik, dalgalı) ve geometrik kabartma şekilleri iki elin işaret parmaklarıyla ayırt etme":["İki dokuyu ayırır","Kabartma çizgiyi izler","Şekli dokusuyla eşler"],
"Braille hücresindeki 1–2–3 (sol) ve 4–5–6 (sağ) nokta numaralarını 6'lı yumurta kolisi/pegboard modeli üzerinde gösterme":["Hücreyi yönlendirir","İki sütunu ayırır","Altı noktayı numarayla gösterir"],
"İki elin işaret parmaklarıyla soldan sağa Braille satırını kesintisiz izleyip sol elle bir sonraki satır başını bulma":["Satır başını bulur","Satırı iki elle izler","Sonraki satıra geçer"],
"İlk 10 temel harfi (a–j, 1–2–4–5. noktalar) ve Türkçe ünlü/ünsüzleri kabartma kartlarda dokunarak okuma":["Nokta örüntüsünü ayırır","Örüntüyü harfle eşler","İlk on harfi karışık okur"],
"Türkçeye özgü 6 harf (ç, ğ, ı, ö, ş, ü) ile büyük harf (4-6) işaretini kelime içinde doğru okuyup ayırt etme":["Özgün harfleri tanır","Benzer hücreleri karşılaştırır","Altı harfi sözcükte okur"],
"Açık-kapalı heceleri birleştirerek 4–6 kelimelik basit Türkçe Braille cümlelerini anlamlı okuma":["Harfleri tanır","İki hece oluşturur","Heceleri sözcükte birleştirir"],
"Braille tablete kâğıdı doğru yerleştirip sağdan sola ayna düzeniyle temel harf ve kendi adını/kodunu yazma":["Kâğıdı tablete sabitler","Model harfi yazar","Kendi kodunu okuyarak denetler"],
"Perkins/Braille daktiloda 6 tuşa parmak yerleşimini (sol: 3-2-1, sağ: 4-5-6, başparmak: boşluk) doğru uygulayıp cümle yazma":["Tuşları noktalarla eşler","Harf tuşlarına birlikte basar","Yazdığı sözcüğü kontrol eder"],
"Nokta, virgül, soru işareti, ünlem ve paragraf başı (2 hücre boşluk) kurallarını okuma ve yazmada uygulama":["Noktalama simgesini tanır","Metinde yerini bulur","İşarete göre okur"],
"Sayı işareti (3-4-5-6) ile 0–9 rakamlarını, toplama-çıkarma-çarpma-bölme ve eşittir sembollerini okuyup yazma":["Sayı işaretini bulur","Rakam hücrelerini eşler","İki basamaklı sayıyı okur"],
"MEB Türkçe Braille sistemindeki sık kullanılan 10 temel tek/iki hücreli kısaltmayı metin içinde tanıyıp okuma":["Kısaltmayı ayırır","Açılımıyla eşler","Cümlede anlamını belirtir"],
"Kabartma (taktil) sütun grafiği, koordinat düzlemi veya 2×3 tabloda eksen başlıklarını ve en büyük/en küçük değeri bulma":["Dokunsal anahtarı okur","Sütunları izler","İki değeri karşılaştırır"],
"Kabartma Türkiye/bölge haritasında lejant sembollerini (deniz, sınır, şehir noktası) bulma ve çizim tahtasında basit şekil çizme":["Harita anahtarını inceler","Sınırı takip eder","İstenen bölgeyi gösterir"],
"100–120 kelimelik sınıf düzeyi Braille metni akıcı okuyup kendi belirlediği 3 anahtar bilgiyi Braille not alma":["Satır takibini sürdürür","Metni bölümlerle okur","İçerik sorularını yanıtlar"],
"Ön-arka, sağ-sol, alt-üst, saat yönü (12-3-6-9) ve çeyrek/yarım dönüş kavramlarını kendi bedenine göre uygulama":["Beden yönlerini gösterir","Nesne konumunu belirtir","Saat yönüyle konum tarif eder"],
"Gören rehberin dirseğinin hemen üstünden C-tutuşuyla tutup yarım adım geride yürüyerek durma ve yön değişimini izleme":["Rehberden destek ister","Uzmanla tutuşu gösterir","Rehberle ritmini eşler"],
"Rehberin kolu arkaya almasıyla dar geçiş pozisyonuna geçme, kapı tutma ve merdiven iniş-çıkışında bir basamak geride ilerleme":["Dar geçit işaretini tanır","Rehberle konumunu ayarlar","Geçiş sonunu bildirir"],
"Tanımadığı kapalı alanda baş/göğüs hizasını üst koruma, bel/masa hizasını alt koruma kol pozisyonuyla güvenle koruma":["Ortam bilgisini ister","Korunma hareketini uzmanla gösterir","Kontrollü alanda destek ister"],
"El sırtıyla duvar yüzeyini takip ederek kapı bulma ve düşen nesneyi sistematik dairesel/ızgara taramayla güvenli arama":["Başlangıç yüzeyini bulur","Uzmanla yüzeyi izler","Referans noktasını tanır"],
"Zemin dokusu (fayans, halı, hissedilebilir yüzey), koku (yemekhane) ve ses yankısından okul içindeki konumunu söyleme":["Zemin örneğini inceler","Doku değişimini belirtir","Dokuyu rota işaretiyle eşler"],
"Kendi sırasını, dolabını, çöp kutusunu ve tahta/öğretmen masası yönünü bağımsız bularak eşyalarını düzenli yerleştirme":["Sabit ipucunu bulur","Kendi sırasına yönelir","Üç sınıf noktasını tarif eder"],
"Boyuna uygun beyaz bastonu işaret parmağı uzatılmış tutuşla vücudun önünü koruyacak şekilde çapraz konumda taşıma":["Baston bölümlerini tanır","Kendi tutuşunu uzmanla gösterir","Başlangıç konumunu kontrol eder"],
"Bilek hareketiyle baston ucunu omuz genişliğinde sağa-sola ritmik sallayarak karşı adım eşleştirmesiyle yürüme":["Tarama hareketini tanır","Uzmanla hareketi uygular","Adım uyumuna ilişkin dönüt verir"],
"Bastonla basamak kenarını, kot farkını ve engeli tespit edip durarak güvenli yön değiştirme veya tırabzanı bulma":["Zemin değişimini belirtir","Kenar işaretini tanır","Geçişte rehber desteğini kullanır"],
"Sınıftan lavaboya, rehberlik servisine veya bahçe çıkışına en az 2 sabit referans noktası kullanarak bağımsız gitme":["Rota işaretlerini sıralar","Rehberle rotayı izler","Hedefe varışını doğrular"],
"Gerektiğinde çevredeki kişiden net ve nazik ifadeyle yol tarifi/yardım isteme veya gereksiz fiziksel müdahaleyi kibarca reddetme":["Yardım ihtiyacını belirtir","Net yön sorusu sorar","Tarifi tekrar ederek doğrular"],
"Kendi göz yorgunluğunu azaltacak masa lambası açısını, parlamasız mat zemini ve 16–24 punto kontrast tercihini ayarlama":["Okuma ortamını tarif eder","Aydınlatma tercihini bildirir","Yorgunlukta mola talep eder"],
"Optik büyüteci uygun odak mesafesinde tutarak satır kaybetmeden 5 satırlık metin ve ürün etiketi okuma":["Büyüteci seçer","Net görüntüyü bulur","Bir satırı izler"],
"Bilgisayar veya tablette yakınlaştırma kısayollarını (Win++, Ctrl++, parmak hareketi) ve karanlık/yüksek kontrast temasını açma":["Yakınlaştırmayı açar","Büyütme düzeyini ayarlar","Hedef alanı ekranda bulur"],
"F ve J tuşlarındaki kabartma çentiklerden temel sırayı (ASDF–JKLŞ) bularak ekrana bakmadan temel harfleri yazma":["Kabartma işaretleri bulur","Parmaklarını yerleştirir","Kısa metni klavyeyle yazar"],
"NVDA / JAWS / VoiceOver ekran okuyucuyu kısayolla açıp kapatma, konuşmayı durdurma (Ctrl) ve okuma hızını ayarlama":["Ekran okuyucuyu açar","Ses hızını ayarlar","Odaktaki öğeyi bildirir"],
"Ok tuşları ve Ctrl+Ok kombinasyonlarıyla Word/PDF belgesinde harf, kelime, satır ve paragraf düzeyinde gezinme":["Karakterler arasında ilerler","Sözcükler arasında geçer","Hedef ifadeye ulaşır"],
"Shift+Ok ile metin seçme, Ctrl+C/V/X/Z ve Ctrl+S kısayollarıyla ödev belgesini düzenleyip kaydetme":["Metni seçer","Seçimi kopyalar","Yeni yere yapıştırıp dinler"],
"Tarayıcıda H (başlık), K/Tab (bağlantı) ve B (buton) tuşlarıyla MEB/EBA veya bilgi sayfasında istenen bölüme ulaşma":["Başlıkları tarar","Bağlantıyı seçer","İstenen bölüme ulaşır"],
"Sesli kitap (GETEM / erişilebilir PDF / EPUB) uygulamasında bölüm seçme, hız ayarlama ve yer imi koyma":["Sesli kitabı bulur","Bölümü açar","Kaydedilen konumdan sürdürür"],
"Akıllı telefon veya tablette kaydırma ve çift dokunma hareketleriyle mesaj okuma, saat/takvim kontrolü ve sesli not alma":["Kayıt aracını açar","Sesli not oluşturur","Kaydı adıyla bulur"],
"Basılı ders notu veya kitap sayfasını kamera tabanlı OCR uygulamasıyla taratıp sesli okutma":["Sayfayı hizalar","Metin tanımayı başlatır","Sonucu sesli denetler"],
"Kendi seçtiği erişim aracıyla (büyük punto veya ekran okuyucu) 1 sayfalık düzenli ödev hazırlayıp e-posta/dosya olarak teslim etme":["Erişim aracını seçer","Metinde bilgi arar","Yanıtını tercih ettiği biçimde sunar"],
"İşitme cihazının veya koklear implantın açma-kapama, pil/şarj kontrolü ve kulak kalıbı temizliğini sabah rutininde yapma":["Cihazını tanır","Çalışma göstergesini kontrol eder","Sorunu destek kişisine iletir"],
"Pil bittiğinde, cızırtı/ötme (feedback) olduğunda veya ses kesildiğinde 'Cihazım çalışmıyor / Pilim bitti' diyerek bildirme":["Sorun işaretini fark eder","Kesintiyi tarif eder","Yardım kartını kullanır"],
"Dudak okuma ipucu olmadan (dinleme perdesi arkasından) /a/, /u/, /i/, /ş/, /s/, /m/ Ling 6 seslerini fark edip tekrarlama":["Dinleme işaretini izler","Ses varlığını belirtir","Sesin başlangıç ve bitişini gösterir"],
"Zil, alkış, kapı tıklatma, siren, telefon ve müzik aleti gibi 8 çevresel sesi görsel eşiyle eşleştirme":["Çevre sesini fark eder","Kaynak kartını seçer","Farklı sesleri eşler"],
"Uzun-kısa (aaa vs. a), yüksek-alçak ve hızlı-yavaş ritim/ses kalıplarını beden hareketi veya çizgiyle gösterme":["Süreleri ayırır","Gürlük farkını gösterir","İki özelliği kartta belirtir"],
"1, 2 ve 3 heceli kelimeleri (ör. top, elma, kelebek) işitsel ritimden ayırıp doğru hece sayısını işaretleme":["Heceleri işaretler","Sözcükleri uzunluğa ayırır","Üç grubu karşılaştırır"],
"Önündeki 6 resimli kelime kartı arasından işitsel olarak söylenen hedef sözcüğü (ör. bal–dal, kas–taş) seçme":["İki karttan seçim yapar","Dört görseli ayırır","Altı karttan duyduğunu seçer"],
"Öğretmenin yakasına takılan FM/Roger yardımcı dinleme sistemini ders öncesi hatırlatma ve parazit/kapalı mikrofon durumunu bildirme":["Mikrofonu tanır","Duyma durumunu bildirir","Kesintide tekrar ister"],
"Hafif arka plan sınıf sesi varken 1–2 metre mesafeden verilen 4 basit tek adımlı yönergeyi doğru uygulama":["Anahtar kelimeyi seçer","Hafif ortam sesinde yönergeyi tekrarlar","Anlamadığında açıklama ister"],
"İşitsel olarak sunulan 2–3 ögeli yönergeleri ('Kırmızı kalemi al, defterin üstüne koy') sırasıyla uygulama":["İlk öğeyi gösterir","İki öğeyi sıralar","Üç öğeyi duyduğu sırada belirtir"],
"3–4 cümlelik kısa bir olayı dinleyerek 'Kim, Nerede, Ne Yaptı?' sorularını görsel ipucu azaltılarak yanıtlama":["Olay kişisini belirler","Gelişmeleri sıralar","Dinlediğini özetler"],
"Anlamadığı bir sözcüğü 'Tekrar eder misiniz? / Daha yavaş söyler misiniz? / Tahtaya yazar mısınız?' diyerek netleştirme":["Eksik sözcüğü belirtir","Tekrar ister","Anladığını teyit eder"],
"İletişim başlamadan önce omuz dokunuşu/el sallama işaretine tepki verip konuşmacının yüzüne ve ellerine bakma":["İletişim tercihini sorar","Uygun dikkat işareti verir","Yanıtı bekleyerek başlar"],
"Türk İşaret Dili (TİD) parmak alfabesiyle kendi adını, okul adını ve 5 temel özel ismi doğru el şekliyle heceleme":["Harf işaretini tanır","Kendi kodunu işaretler","Verilen sözcüğü parmak alfabesiyle aktarır"],
"Selamlaşma, teşekkür, yardım, tuvalet, su, öğretmen, kitap, anlamadım gibi 25 temel okul işaretini kullanma":["Günlük işareti tanır","İhtiyacı için işaret seçer","Kısa diyaloğa katılır"],
"TİD'de evet-hayır sorusu, soru kelimesi (ne/nerede/kim) ve olumsuzlukta yüz/kaş/baş hareketlerini işaretle birleştirme":["Soru türünü ayırır","Uygun ifadeyi modeller","İşaretle soru yöneltir"],
"1–20 sayıları, haftanın günleri, dün-bugün-yarın ve temel ders saatlerini TİD ile ifade etme ve anlama":["Sayı işaretlerini gösterir","Günleri sıralar","Örnek tarihi işaretler"],
"İyi aydınlatılmış yüz karşısında dudak hareketi belirgin /p-b-m/, /f-v/, /o-u-a-i/ seslerini içeren 8 temel kelimeyi tanıma":["Aydınlatmayı kontrol eder","Bağlamı görselden bulur","Anlamı ek ipucuyla doğrular"],
"Ders konusu (ör. market, mevsimler, sınıf kuralları) bilindiğinde kısa 3–4 kelimelik cümleleri dudak okuma + görselle anlama":["Konu kartını tanır","İlgili işaretleri seçer","Kısa konu anlatımı yapar"],
"Bir resim sırasındaki olayı (kim, ne yaptı, nerede) TİD sözdizimine uygun olarak 3–4 işaretle akıcı anlatma":["Olay kişisini gösterir","Eylemleri sıralar","Olayı işaretlerle anlatır"],
"Temel 15 TİD işaretini yazılı Türkçe kelime ve kısa cümle kartıyla çift yönlü eşleştirerek iki dilli sözlük oluşturma":["İşareti tanır","Yazılı karşılığını seçer","On beş eşleştirmeyi tamamlar"],
"U-düzeni sınıfta konuşan kişiyi gözle izleyip söz almak için el kaldırarak grup etkileşimine katılma":["Konuşanı bulur","Söz değişimini izler","Sırası gelince katkı sunar"],
"Altyazılı veya TİD tercümanlı kısa (2–3 dk) eğitim videosundan 3 anahtar bilgiyi çıkarıp not etme":["Altyazı veya çeviriyi seçer","Ana olayı izler","İçeriği özetler"],
"İşaret dili bilmeyen akran veya kamu görevlisiyle yazılı not, telefon metin ekranı veya görsel kartla etkili iletişim kurma":["İletişim aracını seçer","Görselle isteğini belirtir","Karşılıklı anlaşmayı doğrular"],
"Görsel-bağlam kartlarıyla 20 temel eylem ve sıfatı (koşmak/yürümek, ıslak/kuru, dolu/boş) cümle içinde doğru seçme":["Görseli tanır","Sözcüğü bağlamla eşler","Yirmi sözcüğü gruplar"],
"İşitme yetersizliğinde sık karıştırılan yönelme (-e), bulunma (-de) ve ayrılma (-den) eklerini görsel konumla eşleme":["Görselde hareket yönünü gösterir","Yönelme ve ayrılma eklerini ayırır","Bulunma ekini doğru konumla eşler"],
"Cümlede özneye göre kişi eklerini ('Ben okudum / Sen okudun / Biz okuduk') ve iyelik eklerini ('benim kitabım') doğru eşleme":["Özneyi bulur","Kişi ekini seçer","Yüklemi özneyle eşler"],
"Dün (-di), şimdi (-yor) ve yarın (-ecek) zaman zarflarıyla yüklem zaman ekini 3'lü zaman şeridinde uyumlu kullanma":["Zaman sözünü bulur","Uygun eki seçer","Üç zamanda cümle kurar"],
"Kim (kişi), Nerede (yer), Ne zaman (saat/gün), Neden (sebep) soru sözcüklerini doğru yanıt türüyle eşleştirme":["Soru sözcüğünü tanır","Yanıt türünü belirler","Metinde karşılığını bulur"],
"Karışık verilen 4–5 sözcüğü Türkçe kurallı cümle dizimine (Kim + Nerede + Ne + Yaptı) göre sıralayıp anlamlı cümle yazma":["Eylemi belirler","Sözcükleri sıralar","Cümlenin anlamını kontrol eder"],
"Ek bilgi (ve), zıtlık (ama) ve sebep-sonuç (çünkü) ilişkilerini ayırt ederek iki kısa cümleyi doğru bağlaçla birleştirme":["Bağlacın görevini söyler","İki ifadeyi birleştirir","Üç ilişkiyi örnekler"],
"Metin içi bağlam ipucuyla sık kullanılan 10 eş/zıt anlamlı sözcüğü ve 4 çok anlamlı kelimenin ('yüz', 'yol') doğru anlamını seçme":["İpucu sözcüğü bulur","Anlam tahmini yapar","Tahminini cümlede sınar"],
"Günlük okul metinlerinde geçen 8 yaygın deyimi ('kulak kabartmak', 'etekleri zil çalmak') gerçek anlamından ayırıp doğru yorumlama":["Deyimi metinde bulur","Gerçek anlamla mecaz anlamı karşılaştırır","Sekiz deyimi bağlama göre açıklar"],
"80–100 kelimelik sadeleştirilmiş metinde 2 açık detay sorusunu ve 1 ana fikir sorusunu metinden altını çizerek yanıtlama":["Metni bölümlere ayırır","Temel bilgiyi seçer","Ana düşünceyi ifade eder"],
"Sınav sorularındaki olumsuz kökleri ('değildir', 'yanlıştır') ve görev fiillerini ('eşleştir', 'sırala', 'nedenini yaz') doğru yorumlama":["Olumsuz eki işaretler","Sorunun istediğini söyler","Yanıtı kökle karşılaştırır"],
"Verilen 3 sıralı görsele bakarak ek ve zaman uyumunu koruyan en az 4 kurallı cümlelik kısa olay metni yazma":["Görselleri sıralar","Her sahneye cümle kurar","Üç cümleyi bağlar"],
"Burundan nefes alıp ağızdan kontrollü verme ile dudak/dil konumlarını (dil ucu yukarı, dudak yuvarlama) modelle taklit etme":["Modeli izler","Uzmanın seçtiği hareketi taklit eder","Rahatlığını bildirir"],
"Karıştırdığı hedef ses ile yerine ürettiği sesi (ör. /k/-/t/, /r/-/l/, /s/-/ş/) 10 sözcük çiftinde dinleyerek doğru ayırt etme":["İki sesi dinler","Aynı ve farklı olanı belirtir","Hedef sesi örnekte tanır"],
"Dil-konuşma terapistinin belirlediği hedef sesi (ör. /s/, /ş/, /k/, /r/, /l/) görsel-dokunsal yerleşim ipucuyla tek başına doğru çıkarma":["Uzman modelini dinler","Hedef sesi ayırt eder","Kendi hızında sesletimi dener"],
"Hedef sesi ünlü harflerle birleştirerek açık (sa-se-si), kapalı (as-es) ve orta (asa-ese) hece konumlarında doğru üretme":["Ünlüyü seçer","Hedef sesle birleştirir","Heceyi modele göre tekrarlar"],
"Hedef sesin başta bulunduğu 10 resimli günlük kelimeyi (ör. /k/ için 'kedi, kalem, kapı') doğru sesletimle adlandırma":["İlk sesi bulur","Hedef resimleri seçer","On resmi adlandırır"],
"Hedef sesi kelime ortasında ve sonunda içeren 10 resimli sözcüğü doğru söyleyerek tüm konumlara genelleme":["Sözcüğü dinler","Ortadaki sesi işaretler","Son konumdaki örnekleri ayırır"],
"Hedef sesi taşıyan kelimeleri kısa tamlama ve kalıplarda ('kırmızı kalem', 'sarı saat') doğru sesletimle kullanma":["Hedef sözcüğü seçer","Kısa ifade kurar","Sözcüğü cümlede kullanır"],
"Hedef sesi içeren 6 kısa cümleyi (5–7 kelimelik) sesli okurken veya resme bakarak kurarken doğru sesletme":["Cümleyi dinler","Hedef sözcüğü bulur","Altı cümleyi kendi hızında tekrarlar"],
"Verilen sözcükle uyaklı olanı seçme ve 8 basit kelimenin ilk ve son sesini doğru söyleme":["Son sesleri karşılaştırır","Uyaklı sözcüğü seçer","Yeni uyak örneği verir"],
"Ayrı söylenen sesleri birleştirip kelime bulma (k-a-ş → kaş) ve kelimeden ilk sesi çıkarıp kalanı söyleme (masa → asa)":["Sesleri sırayla işaretler","Sesleri birleştirir","Sözcüğü yeniden seslere ayırır"],
"Konuşma sırasında hedef sesi hatalı söylediğinde öğretmenin sessiz el işaretiyle durup sözcüğü doğru yineleme":["Modelle kendi söyleyişini karşılaştırır","Farkı belirtir","İsterse yeniden dener"],
"Seçtiği bir resim veya hafta sonu olayı hakkında 2 dakikalık doğal sohbet sırasında hedef sesi doğru kullanma":["Bir görsel seçer","Hedef sözcükleri belirler","Görseli kısa cümlelerle anlatır"],
"Konum (içinde/üstünde/yanında), miktar (az/çok) ve zaman (önce/sonra) içeren 2 adımlı yönergeleri eksiksiz uygulama":["Konum kartını seçer","Nesneyi yönergeyle yerleştirir","Konumu sözle belirtir"],
"Meyve, taşıt, meslek, giysi ve okul eşyası gibi 5 kategoriden her biri için 4'er sözcük söyleme ve kategori dışı olanı bulma":["Kategori adını seçer","Kartları beş gruba ayırır","Her gruba örnek ekler"],
"Aklına gelmeyen bir nesnenin adını hatırlamak için işlevini, rengini veya ilk sesini söyleme stratejisini kullanma":["Nesnenin grubunu belirtir","İşlevini açıklar","Ayırt edici özelliğini söyler"],
"Kısa metin veya görsel üzerinden sorulan Kim, Ne, Nerede, Ne zaman, Neden sorularını tek kelime yerine tam cümleyle yanıtlama":["Kişiyi gösterir","Olay yerini bulur","Soruyu görsel kanıtla yanıtlar"],
"Resimli eylem kartlarına bakarak özne + yer/nesne + doğru çekimli eylem içeren tam cümleler kurma":["Eylemi adlandırır","Yapan kişiyi ekler","Tam cümle oluşturur"],
"'Çünkü, bu yüzden, eğer, ama' bağlaçlarını kullanarak 2 olayı neden-sonuç veya koşul ilişkisiyle tek cümlede anlatma":["İlişkiyi tanır","Bağlacı seçer","Dört bağlaçla örnek kurar"],
"4 kareli olay kartını mantıklı sıraya dizip 'Önce, sonra, ardından, sonunda' geçiş sözcükleriyle tutarlı anlatma":["İlk kareyi bulur","Dört kareyi sıralar","Olayı bağlantılı anlatır"],
"Dinlediği veya okuduğu kısa bir öyküyü karakter, yer, sorun ve çözüm bileşenleriyle 4–5 cümlede yeniden anlatma":["Ana karakteri belirtir","Sorunu açıklar","Öyküyü sonuyla özetler"],
"Bir arkadaşının veya öğretmenin açtığı sohbet konusunda konudan sapmadan en az 3 karşılıklı konuşma turu sürdürme":["Anlatanı dinler","Anlamadığı kısmı sorar","Duyduğunu özetler"],
"Bir olayı anlatırken dinleyicinin bilmediği kişi/yer bilgisini belirsiz zamir ('o, orada') yerine açık isimle belirtme":["Dinleyicinin bilgisini yoklar","Eksik ayrıntıyı ekler","Anlaşıldığını kontrol eder"],
"Öğretmen ve akranlarıyla konuşurken duruma uygun hitap, rica ('Alabilir miyim?') ve söz kesmeden bekleme kurallarını uygulama":["Konuşma sırasını izler","Konuya uygun yanıt verir","Karşılıklı konuşmayı sürdürür"],
"3 maddelik görsel ipucu kartı desteğiyle sevdiği bir konu veya ders başlığı hakkında 1–2 dakikalık düzenli konuşma yapma":["Üç ipucu seçer","Anlatım sırasını kurar","Bir veya iki dakikalık sunum yapar"],
"Çok hızlı ve sakin-dengeli konuşma hızını işitsel örneklerde ayırt edip 4 kısa cümleyi dengeli tempoda okuma":["İki hız örneğini dinler","Farkı belirtir","Rahat ettiği hızı seçer"],
"Cümleye başlamadan önce omuzları kaldırmadan sakin karın nefesi alıp ilk heceyi gerginlik olmadan çıkarma":["Başlama zamanını seçer","Hazır olduğunu bildirir","Kendi hızında cümleye başlar"],
"Ünlü ve sürtünmeli seslerle başlayan 8 kelimenin ilk sesini sert vurgu yerine yumuşak ve akışkan sesle başlatma":["Başlangıç sesini tanır","Uzman modelini izler","Seçtiği sözcüğü rahatça dener"],
"/p, b, t, d, k, g/ gibi patlamalı seslerde dudak ve dili sıkmadan hafif dokunuşla 8 kelimeyi akıcı söyleme":["Hedef sesi dinler","Model sözcüğü seçer","Uzmanla kısa ifade dener"],
"Uzun cümleleri 3–4 sözcüklük anlamlı öbeklere bölüp slash (/) işaretlerinde 1 saniyelik doğal nefes molası verme":["Anlam gruplarını bulur","Durak yerlerini işaretler","Cümleyi bölümlerle okur"],
"Öğretmen veya akranla eş zamanlı (koro) okuma yaparken kendi temposunu uyumlu tutarak 6 satırlık metni akıcı okuma":["Bir eş seçer","Birlikte okumaya başlar","Kendi hızında devam eder"],
"Konuşma sırasında takılma hissettiğinde zorlamak/itmek yerine durup nefesini gevşeterek kelimeyi sakin biçimde tamamlama":["Zorlandığını belirtir","İhtiyaç duyduğu zamanı ister","Hazır olduğunda anlatımını sürdürür"],
"Takılma kaygısıyla soruya 'bilmiyorum' demek veya sözcük değiştirmek yerine sınıf içinde 1 gönüllü yanıt verme":["Yanıt yolunu seçer","Düşünme zamanı ister","Bildiklerini seçtiği yolla aktarır"],
"Konuşma akıcılığıyla ilgili kaygısını 1–5 ölçeğinde ifade edip 'Ne söylediğim, nasıl söylediğimden önemlidir' mesajını içselleştirme":["Kaygısını ölçekle belirtir","Destek ihtiyacını tanımlar","Tercihini öğretmenine iletir"],
"Sınıf içi okuma, ikili diyalog ve küçük grup sohbetinde seçtiği 1 akıcılık stratejisini (duraklama veya yumuşak başlangıç) kullanma":["Katılım biçimini seçer","İkili konuşmayı dener","Sınıf etkinliğine seçtiği biçimde katılır"],
"Yakın mesafeden sunulan yumuşak ışık, hafif müzik/çıngırak veya farklı dokulara baş çevirme, gülümseme veya duraksama ile tepki verme":["Uyarana tepki verir","Yönelimini gösterir","Devam veya durma işareti verir"],
"Sevdiği veya istemediği uyaran sunulduğunda tutarlı bir sinyal (bakış, ses çıkarma, el uzatma veya baş çevirme) ile tercihini belli etme":["Tercih işaretini gösterir","Uyaranı kabul veya reddeder","Tercihini ikinci sunumda bildirir"],
"Etkinlik başlamadan önce ilgili gerçek nesneyi (kaşık = yemek, havlu = el yıkama, top = oyun) dokunarak tanıyıp geçişe hazırlanma":["Etkinlik nesnesini fark eder","Nesneyi rutinle eşler","Hazır olduğunu işaretler"],
"Büyük ışıklı/sesli butona (switch) veya dokunmatik ekrana bastığında müziğin çaldığını ya da oyuncağın çalıştığını fark edip tekrarlama":["Düğmeye yönelir","Düğmeyi etkinleştirir","Sonucu yeniden başlatır"],
"Sevdiği müzik, sallanma veya dokunsal oyun 5 saniye durdurulduğunda el uzatma, ses çıkarma veya switch'e basarak 'Devam' isteme":["Etkinliğe tepki verir","Duraklamayı fark eder","Tekrar isteğini bildirir"],
"Göz hizasında 30 cm aralıkla tutulan 2 gerçek nesne veya büyük fotoğraf kartından istediğine 2 saniye bakarak ya da dokunarak seçim yapma":["İki seçeneğe yönelir","Tercihine odaklanır","Seçimini kendi işaretiyle doğrular"],
"Önceden kaydedilmiş 'Günaydın / Benim sıram / Yardım' mesajını tek tuşlu sesli iletişim butonuna basarak sınıf ortamında paylaşma":["Mesaj düğmesini bulur","Kayıtlı ifadeyi başlatır","Sınıfta sırası geldiğinde kullanır"],
"Öğretmeni veya yakını kendisine dokunsal imza (bileğe dokunuş/tanıtıcı bileklik) ve sesle yaklaştığında tanıma ve yönelme tepkisi verme":["Tanıdık kişiye tepki verir","İletişim girişimini yanıtlar","Karşılıklı etkileşimi sürdürür"],
"'Bunu ister misin?' sorusuna bireyselleştirilmiş Evet (gülümseme/el uzatma/yeşil buton) veya Hayır (baş çevirme/kırmızı buton) tepkisi verme":["Kabul işaretini gösterir","Ret işaretini kullanır","Sunulan seçeneğe yanıt verir"],
"Sözel + dokunsal/görsel ipucuyla sunulan 'Al', 'Bırak', 'Bak', 'Elini ver' gibi 4 temel tek adımlı yönergeye aktif katılım sağlama":["Yönergeyle nesneyi eşler","Al ve bırak yönergelerini uygular","Dört yönergeye uygun hareketle katılır"],
"Yetişkinle karşılıklı davul çalma, top yuvarlama veya sesli oyun aktivitesinde 2 ardışık etkileşim turunu sürdürme":["Eşinin vuruşunu izler","Kendi sırasında davula dokunur","Karşılıklı sırayı tekrarlar"],
"Acıkma, yorulma, pozisyon rahatsızlığı veya alt/kıyafet ihtiyacında belirlenen iletişim sinyaliyle (ses, buton, kart) yetişkini uyarma":["Beden sinyalini gösterir","İhtiyaç simgesini seçer","Destek kişisine iletir"],
"Fizyoterapist planına uygun oturma, yan yatış ve ayakta durma (standing frame) pozisyonlarına direnç göstermeden uyum sağlama":["Destek kişisine hazır olduğunu bildirir","Kişisel plana uygun konuma katılır","Rahatsızlığı işaret eder"],
"Yemek öncesi 90° dik/destekli oturma pozisyonuna geçme, önlük/peçete takılmasına iş birliği yapma ve ilk lokmaya sakin hazırlanma":["Öğün işaretini tanır","Kişisel destek düzenine katılır","Hazır olup olmadığını bildirir"],
"El altından destekle kaşığa uzanma, dudağını kapatarak lokmayı alma veya kesikli/pipetli bardaktan güvenli yudum alma":["Kaşığa yönelir","Tercih ettiği desteği gösterir","Kendi planına göre tutuşa katılır"],
"Ilık su ve sabunla el ıslatma, ovuşturma, durulama ve havluyla kurulama basamaklarının en az 2 adımına kısmi/bağımsız katılma":["Ellerini suya yöneltir","Destekle ovalamaya katılır","Kurulama adımını tamamlar"],
"Öğün sonrası ıslak mendil/havluyla ağız-yüz silinmesine ve yumuşak fırçayla diş fırçalama rutinine kaçınmadan iş birliği yapma":["Havluyu seçer","Yüz temizliğine katılır","Bitti işaretini verir"],
"Belirlenen saatli tuvalet/bakım rutinine (ör. 2 saatte bir) geçişi kabul etme ve pozisyon değişiminde bacak/gövde iş birliği yapma":["Bakım işaretini tanır","Mahremiyet ihtiyacını bildirir","Kendi rutinine destekle katılır"],
"Mont, hırka, çorap veya ayakkabı giydirilirken ilgili kolunu/bacağını uzatarak giyinme sürecine aktif motor katkı sağlama":["Giyeceği tanır","Giyinmeye hareketle katılır","Yardım ihtiyacını belirtir"],
"Müzik eşliğinde kol kaldırma, top itme, yumuşak minderde dönme veya destekli yürüme gibi uyarlanmış hareketlere katılma":["Hareket seçer","Modeli kendi kapasitesiyle izler","Durma tercihini bildirir"],
"Kendi dokunsal/görsel etiketli çantasını, su matarasını veya beslenme kutusunu tanıyıp kısmi destekle sepetine/dolabına koyma":["Kendi etiketini tanır","Çantasını seçer","Eşyasını çantaya yerleştirir"],
"'Dur' veya 'Sıcak / Dikkat' güçlü görsel-işitsel uyarısına elini geri çekerek ya da durarak güvenli tepki verme":["Uyarı işaretini fark eder","Eyleme ara verir","Destek kişisine yönelir"],
"Müzik, resim, bahçe veya doğum günü gibi grup etkinliklerinde en az 10 dakika ortamda sakin kalarak akranlarla paylaşım yapma":["Etkinlik tercih eder","Ortak çalışmaya katılır","Sevdiği bölümü işaretler"],
"Uyku, beslenme, nöbet/ilaç bilgisi ve gün içi olumlu anların ev-okul iletişim defteriyle düzenli takibi sayesinde tutarlı rutin kurma":["Günlük simgeyi seçer","Günün olumlu anını belirtir","Destekle iletişim defterine katkı verir"],
"Ad-soyad, ev adresi/mahalle, anne-baba adı ve en az 1 acil telefon numarasını ezbere söyleme veya kimlik kartından gösterme":["Örnek kimlik kartını tanır","Adres ve isim alanını ayırır","Yetkiliye bilgi verme provası yapar"],
"Çıkış, Acil Çıkış, Giriş Yasak, Bay/Bayan WC, Yaya Geçidi, Dikkat Kaygan Zemin, Hastane gibi 20 temel toplumsal levhayı okuma":["İşareti tanır","Anlamını eşler","Simgeye göre uygun yönü seçer"],
"Market ürünlerinin ambalajındaki son kullanma tarihini (SKT/TETT) bugünün tarihiyle karşılaştırıp fiyat etiketini okuma":["Ambalajı inceler","Tarih alanını gösterir","İki etiketi karşılaştırır"],
"Alışveriş listesine göre 2–3 ürünün toplam fiyatını hesaplayıp 100/200 TL ile ödeme yaparak para üstünü kontrol etme":["Listedeki ürünü bulur","İki fiyatı toplar","Sepeti listeyle karşılaştırır"],
"Ders başlangıç-bitiş saatlerini, servis saatini ve basit 30–60 dakikalık geçen süreyi dijital/analog saatte okuma":["Başlangıcı okur","Bitişi gösterir","Aradaki süreyi hesaplar"],
"Kütüphane üyelik formu, gezi izin kâğıdı veya kurs başvuru formundaki ad, tarih, okul ve imza kutularını doğru doldurma":["Formun amacını belirtir","Alanları tanır","Örnek bilgilerle doldurur"],
"Durak tabelası/hat numarası okuma, ulaşım kartı okutma, araç içi nezaket ve trafik ışıklı yaya geçidinden güvenli geçme":["Hat numarasını seçer","Gideceği durağı bulur","İniş zamanını makette gösterir"],
"Kantin, kafe, eczane veya kütüphanede sırasını bekleyip göz temasıyla net ve nazik biçimde ihtiyacını söyleme":["Sıra alır","İsteğini iletir","İşlemi teşekkürle tamamlar"],
"Ellerini yıkayıp 4 adımlı görsel tarifle soğuk içecek/sandviç/salata hazırlama ve kesici-sıcak araç güvenlik kurallarına uyma":["El temizliğini tamamlar","Görsel tarifte riskli araçları gösterir","Dört adımda soğuk yiyeceği gözetimle hazırlar"],
"Acil durumda veliyi arama, kısa anlaşılır mesaj yazma ve tanımadığı kişilere şifre/adres/fotoğraf paylaşmama kuralını uygulama":["Güvenilir kişiyi seçer","Temsili arama başlatır","Kısa yardım mesajı verir"],
"Hava durumu ikonuna göre uygun kıyafet seçme, günlük kişisel bakım rutinini izleme ve hastalandığında belirtisini söyleme":["Hava simgesini tanır","Giysi seçer","Seçimini hava durumuyla eşler"],
"Okul dışı serbest zamanında ekran dışı en az 2 sağlıklı hobi/spor etkinliği seçme ve ortak alan temizliğine katkıda bulunma":["Ekransız seçenek bulur","Zamanını planlar","Katıldığı etkinliği kaydeder"],
"Öfke, kaygı veya üzüntünün bedensel erken uyarı sinyallerini (kalp hızlanması, yumruk sıkma, terleme) 1–5 termometrede tanıma":["Duyguyu seçer","Bedensel işareti tanımlar","Yoğunluğunu ölçekte belirtir"],
"Duygu yoğunluğu 3. basamağa (sarı/turuncu) çıktığında bağırmadan/zarar vermeden masa üstü mola kartıyla 3 dk sakinleşme hakkı kullanma":["Sarı düzeyi gösterir","Destek kartını seçer","Mola isteğini iletir"],
"Yüksek öfke veya panik anında 4-4-4 nefes ritmi ve 5 saniye yumruk sık-bırak progresif kas gevşetme tekniğini uygulama":["Gerilimi işaretler","Bireysel destek planından yol seçer","Uygulama sonrası durumunu bildirir"],
"'Bana bilerek yaptılar / Ben başarısızım' gibi düşmanca veya yıkıcı düşünceleri 1 gerçekçi alternatif düşünceyle değiştirme":["İlk düşünceyi söyler","Farklı açıklama bulur","Dengeli cümle kurar"],
"Hakaret, itme veya küsme yerine 'Sen ... yaptığında ben ... hissediyorum, ... istiyorum' kalıbıyla duygusunu ifade etme":["Rahatsızlığını belirtir","Ben diliyle talep iletir","Çözüm teklif eder"],
"Öğretmenin düzeltici geri bildiriminde veya isteği reddedildiğinde tartışmayı büyütmeden 'Anladım / Tamam' deyip sürece devam etme":["Geri bildirimi dinler","Düzeltilecek adımı belirtir","Seçtiği düzenlemeyi dener"],
"Sabah 2 dk hedef belirleme (Check-In) ve gün sonu puan değerlendirmesiyle (Check-Out) 3 temel sınıf beklentisini takip etme":["Sabah hedef belirler","Gün içi ilerlemeyi kaydeder","Gün sonunda öğretmenle değerlendirir"],
"Akran sataşması veya alay karşısında fiziksel tepki vermeden 'Görmezden gel → Uzaklaş → Yetişkine bildir' adımlarını kullanma":["Sınırını belirtir","Güvenli alana yönelir","Güvendiği yetişkine bildirir"],
"Hatalı bir davranış sonrasında inkâr veya başkasını suçlama yerine 'Ne oldu, kim etkilendi, nasıl onarabilirim?' 3 sorusunu yanıtlama":["Davranışını betimler","Etkisini açıklar","Telafi adımı seçer"],
"2–3 kişilik grup görevinde kendi rolünü yerine getirip fikir ayrılığında oylama veya dönüşümlü kullanım çözümünü kabul etme":["Rolünü söyler","Kendi işini tamamlar","Sonucu arkadaşlarıyla paylaşır"],
"Haftada en az 2 kez başardığı somut bir davranışı veya yeteneğini 'Başarı Günlüğü'ne kaydedip kendine olumlu geri bildirim verme":["Başarısını adlandırır","Kendi katkısını belirtir","Haftalık iki örneği kaydeder"],
"Kendini bunalmış hissettiğinde başvurabileceği 2 güvenilir okul yetişkinini ve 3 sakinleşme adımını içeren kişisel güvenlik planını kullanma":["Bunaldığını fark eder","Destek kişisini seçer","Yardım talebini iletir"],
"Her ders oturumu başında enerji/ağrı düzeyini 1–5 ölçeğinde işaretleyip yüksek/orta/düşük enerjiye uygun görev yoğunluğunu seçme":["Enerjisini ölçekte gösterir","Görev yükünü seçer","Oturum sonunda yeniden değerlendirir"],
"Uzun 40 dakikalık ders yerine 15 dakikalık odak + 5 dakikalık fiziksel/göz dinlenme döngüsüyle yorulmadan ders tamamlama":["Kısa hedef seçer","On beş dakikalık bölümü izler","Molada devam tercihini bildirir"],
"Tedavi/devamsızlık sonrası tüm sayfaları yetiştirmeye çalışmak yerine öğretmenin belirlediği en kritik 3 ünite kazanımına odaklanma":["Eksik konuları listeler","Öğretmenle öncelik seçer","Telafi görevini takvime işler"],
"Evde veya hastanede eğitim sürecinde EBA, canlı ders bağlantısı ve dijital ders notlarına bağımsız/kısmi destekle erişip ödev yükleme":["Ders bağlantısını açar","Notu görüntüler","Örnek ödevi yükler"],
"Okul ortamında kendi sağlık ihtiyacını (ilaç saati, kan şekeri/nefes kontrolü, su içme, dinlenme) gizlemeden sorumlu yetişkine bildirme":["İhtiyacını tanımlar","Destek alacağı kişiyi gösterir","Mahremiyetini koruyarak talepte bulunur"],
"Uzun yazılı sınavları 2 kısa oturumda veya sözlü/dijital yanıt seçeneğiyle tamamlama stratejisini uygulama":["Sınavı iki bölüme ayırır","İlk bölüm sonrası mola ister","İkinci oturumda kaldığı yerden sürdürür"],
"'Arkadaşlarımdan geri kaldım' kaygısı yaşadığında gerçekçi telafi planını inceleyip 2 rahatlatıcı nefes/iç konuşma stratejisi kullanma":["Kaygısını ifade eder","Kendi ilerlemesini örnekler","Ulaşılabilir bir hedef seçer"],
"Evde/hastanede eğitim döneminde haftada en az 1 kez sınıf arkadaşlarıyla güvenli mesaj, video selam veya ortak proje parçasıyla bağ kurma":["İletişim yolu seçer","Kısa katkı hazırlar","Haftalık sınıf paylaşımına katılır"],
"Uzun devamsızlık sonrası okula dönerken yarım gün/kısmi dersle başlayıp 2–3 haftada tam programa uyum sağlama":["Dönüş ihtiyacını belirtir","Öğretmenle ilk günü planlar","Uyum planını geri bildirimle günceller"],
"Yorulduğunda, ek süre veya basılı/dijital özet gerektiğinde öğretmeninden sakin ve açık biçimde uyarlama talep etme":["Yorgunluğu bildirir","Uygun uyarlamayı seçer","Ek süre veya materyal ister"],

"El yıkama ve temel kişisel temizlik adımları":["Temizlik araçlarını seçer","Ellerini yıkayıp kurular","Günlük temizlik çizelgesini işaretler"],
"Teneffüste tuvalet ve lavabo rutinini hatırlatmasız tamamlama":["İhtiyacını bildirir","Lavabo rutinini tamamlar","Ders öncesinde sınıfa döner"],
"Mont fermuarı kapatma ve cırt/bağcıksız ayakkabısını giyme":["Fermuar uçlarını birleştirir","Montunu kapatır","Ayakkabısını sabitler"],
"Beslenme kabını açıp dökmeden yemek yeme ve sırasını silme":["Kabın kapağını açar","Yiyeceğini dökmeden alır","Kabını kapatıp kaldırır"],
"Sıra, çanta ve kişisel eşya düzeni":["Eşyalarını ayırır","Sırasını düzenler","Çantasını listeyle kontrol eder"],
"Ders başlangıcında kalem, silgi ve defteri sıraya hazırlama":["Ders aracını görselden seçer","Kalem ve silgisini çıkarır","İlgili defteri açar"],
"Yazı yazarken üç parmak tutuşu ve kâğıdı diğer elle sabitleme":["Modelde parmak konumunu gösterir","Kalemi üç parmakla kavrar","Kısa çizgi boyunca tutuşunu korur"],
"3–4 adımlı sınıf etkinliğini sırasıyla bitirme":["İlk adımı gösterir","İki adımı sırayla yapar","Etkinliğin kalan adımlarını tamamlar"],
"10–15 dakika görevde kalma ve mola yönetimi":["Zamanlayıcıyı başlatır","On dakika görevde kalır","Mola sonunda işe döner"],
"'Önce–Sonra' kartıyla bireysel çalışmaya 1 dk içinde başlama":["İlk görev kartını seçer","Çalışmayı tamamlar","Sonraki etkinliğe geçer"],
"Çalışmasını teslim öncesi 2 ölçüte göre kontrol etme":["İki ölçütü gösterir","Ürününü ölçütlerle karşılaştırır","Eksik kısmı teslimden önce düzeltir"],
"Günlük kısa tekrar ve okuma rutinini sürdürme":["Tekrar konusunu seçer","Kısa metni okur","Günlük çalışmasını kaydeder"],
"Teneffüs ve beslenme sonrası el-yüz temizliği ve giysi kontrolü":["Temizlik ihtiyacını fark eder","El ve yüz temizliğini yapar","Teneffüs sonunda araçlarını kaldırır"],
"Tahtadaki 1–2 satırlık ödev notunu ödev defterine kopyalama":["Tahtada ödevi bulur","Notu defterine aktarır","Yazdığını tahtayla karşılaştırır"],
"Ders değişikliğinde önceki kitabını kaldırıp yeni dersi 2 dk'da çıkarma":["Biten dersin kitabını kapatır","Kitabı çantasına koyar","Yeni dersin araçlarını çıkarır"],
"Yazılı çalışma yönergesindeki anahtar eylem sözcüğünü bulma":["Yönergeyi okur","İş bildiren sözcüğü işaretler","İstenen işlemi uygular"],
"10 dakikalık bireysel görevi süre bitmeden düzenli tamamlama":["İşi iki parçaya ayırır","Beşinci dakikada ilerlemeyi kontrol eder","On dakika sonunda ürünü teslim eder"],
"Defter sayfasına tarih atıp satır başı düzeniyle çalışma":["Tarihi ilgili yere yazar","Satır başlangıcını bulur","Yazısını satırda sürdürür"],
"Haftalık ders programına göre ertesi günün çantasını bağımsız hazırlama":["Yarının derslerini bulur","Gerekli araçları listeler","Çantasını listeyle hazırlar"],
"Teneffüs ve ders bitiş saatlerini sınıf saatinden takip etme":["Ders bitişini okur","Teneffüs süresini gösterir","Sonraki dersin başlangıcını belirler"],
"Uzun bir ödevi 3 küçük parçaya bölüp her parçayı işaretleyerek bitirme":["Ödevde üç bölümü ayırır","Her bölüme süre verir","Biten parçaları işaretler"],
"Çalışma masasında yalnızca gerekli 3 aracı bırakıp diğerlerini kaldırma":["Görev araçlarını seçer","İlgisiz eşyayı kaldırır","Çalışma alanını hazır tutar"],
"Tahtadaki kısa özet notu başlık ve maddeler hâlinde düzenli yazma":["Başlığı belirler","Özet maddelerini aktarır","Not sırasını kaynakla karşılaştırır"],
"Kısa değerlendirme kağıdında boş bıraktığı soruyu teslim öncesi fark etme":["Boş soruları bulur","Atladığı sorulara döner","Teslimden önce yanıtları kontrol eder"],
"Haftalık ödev ve sınav tarihlerini tek tabloya işleyip takip etme":["Tarihleri listeler","Ajandada uygun günü bulur","Ödev ve sınavı ayrı simgelerle kaydeder"],
"20 dakikalık bireysel çalışmayı kısa 3 dk mola ile yapılandırma":["Yirmi dakikalık hedef seçer","Ara kontrolde kalan işi belirler","Süre sonunda çalışmasını değerlendirir"],
"Kısa ders metninden 3 anahtar kavramı renkli kalemle seçip deftere yazma":["Metnin konusunu belirtir","Üç kavramı işaretler","Her kavram için kısa not yazar"],
"Test sorularında anahtar sözcükleri ve olumsuz ifadeleri yuvarlak içine alma":["Soru kökünü bulur","Anahtar sözcüğü işaretler","İstenen bilgiyi kendi sözüyle açıklar"],
"Çoktan seçmeli soruda kesin yanlış şıkkı çizerek eleme yapma":["Seçenekleri okur","Kesin yanlış seçeneği eler","Eleme nedenini belirtir"],
"Yanlış yaptığı 2 sorunun doğru çözümünü inceleyip benzerini çözme":["İki yanlışını seçer","Hatalı adımları gösterir","İki soruyu yeniden çözer"],
"Ortaokul haftalık branş ders programını okuyup 6 farklı dersin aracını hazırlama":["Branş derslerini ayırır","Araçları derslerle eşler","Ertesi günün çantasını hazırlar"],
"Haftalık ödev ve yazılı ajandası tutma":["Haftanın sayfasını açar","Teslim ve yazılı tarihlerini girer","Yaklaşan işi önceliklendirir"],
"Branş öğretmeni sınıfa girmeden 1 dk önce ilgili ders materyalini hazır etme":["Sıradaki dersi bulur","İlgili kitabı çıkarır","Öğretmen gelmeden hazırlığını kontrol eder"],
"15–20 dakika kesintisiz çalışma bloku":["Kısa bir iş seçer","On beş dakika odaklanır","Çalışma süresini kaydeder"],
"Ders kitabındaki yarım sayfalık konuyu 'Anahtar Kavram / Kısa Açıklama' tablosuna aktarma":["Başlıkları tarar","Ana düşünceyi işaretler","Yarım sayfayı kısa notla özetler"],
"Dersten 3 anahtar kavramı özet şablona yazma":["Üç kavram seçer","Şablona yerleştirir","Kavramları örneklerle açıklar"],
"1 haftalık proje/performans ödevini 3 küçük alt göreve bölüp zamanlama":["Proje ürününü tanımlar","Haftayı aşamalara böler","Teslim öncesi ürünü denetler"],
"Yazılı sınav öncesi 6 temel terim için önlü-arkalı çalışma kartı hazırlama":["Altı terimi listeler","Tanımlarını kartlara yazar","Karışık kartları eşler"],
"Yazılı öncesi 3 günlük konu tekrar planı":["Konuları gruplar","Üç güne dağıtır","Gün sonlarında tekrarını işaretler"],
"Turlama tekniğiyle zor soruda takılmama":["Zor soruyu belirler","Dönüş işareti koyar","İkinci turda yeniden dener"],
"Yanlış sorunun nedenini (bilgi/dikkat/süre) belirleme":["Hatalı adımı gösterir","Hata nedenini sınıflandırır","Nedene uygun düzeltme seçer"],
"Dikkati dağıldığında 3 saniyelik sessiz odaklanma işaretiyle derse dönme":["Dikkat kaymasını fark eder","Üç saniye durur","Kaldığı satıra döner"],
"25 dakikalık etüt bloğunda telefon/oyun uzaklaştırarak görev tamamlama":["Bildirimleri kapatır","Telefonu çalışma alanından kaldırır","Yirmi beş dakikalık etüdü kaydeder"],
"Bir ünitenin 6 temel kavramını merkezden dallara kavram haritasıyla bağlama":["Altı kavram seçer","Merkez kavramı belirler","Bağlantılara açıklama yazar"],
"2 haftalık dönem/proje ödevini 4 ara teslim tarihine bölerek yürütme":["Dört iş adımı belirler","Adımları iki haftaya yayar","Ara teslimleri tarihle kontrol eder"],
"20 soruluk çoktan seçmeli bölümde 10. soruda yarı süre kontrolü yapma":["Yirmi soruyu gruplar","Her gruba süre ayırır","Kalan süreyle boşlara döner"],
"Paragraf ve fen sorularında metin içi kanıt cümlesini bulup şık eleme":["Soruda arananı belirler","Metindeki kanıtı işaretler","Yanıtını kanıta bağlar"],
"Haftada yanlış yaptığı 4 soruyu kesip çözüm adımıyla tekrar dosyasına ekleme":["Dört yanlışı seçer","Hata türlerini kaydeder","Çözümleri yeniden deneyip karşılaştırır"],
"Sayısal ve sözel dersleri dengeli dağıtan 5 günlük ev çalışma çizelgesi hazırlama":["Dersleri iki gruba ayırır","Çalışma sürelerini hesaplar","Haftalık dağılımı dengeler"],
"Sayfayı anahtar soru, kısa not ve 2 cümlelik özet alanına bölerek ders notu alma":["Sayfayı bölümlere ayırır","Anahtar soruya not ekler","Alt bölüme özet yazar"],
"Anlamadığı üniteyi 3 alt başlığa ayırıp eksiklerini önceliklendirme":["Zorlandığı üniteyi seçer","Üç alt başlık çıkarır","Her başlığa çalışma görevi yazar"],
"30 dakikalık denemede 1. turda kolay-orta soruları bitirip 2. turda işaretlilere dönme":["İlk turda kolayları çözer","İşaretli sorulara döner","Otuz dakika sonunda süreyi değerlendirir"],
"Deneme sonrası tüm yanlışlarını Bilgi / Okuma / İşlem / Süre sütunlarına sınıflama":["Yanlışlarını listeler","Her birine neden kodu verir","Sık hata için önlem seçer"],
"Sunum öncesi 5 maddelik konuşma kartı hazırlayıp süre provası yapma":["Beş ana nokta seçer","Konuşma kartına sıralar","Kartla sunum provası yapar"],
"6 sınav dersinin 8. sınıf alt konularını 'Tamamlandı / Tekrar / Eksik' diye haftalık işaretleme":["Altı dersi listeler","Alt konuları tabloya yerleştirir","Çalışma önceliğini işaretler"],
"Sözel veya sayısal branş denemesini belirlenen resmi süreye göre bölerek tamamlama":["Branş denemesi seçer","Başlangıç ve bitişi kaydeder","Bölüm süresini hedefle karşılaştırır"],
"Her 5 soruda veya sayfa sonunda optik form numarasını kitapçıkla eşleştirme":["Soru numarasını bulur","Formdaki satırla eşler","Beş soruda bir kaymayı kontrol eder"],
"Hiç fikri olmadığı soruda rastgele işaretlemek yerine boş bırakma kararı verme":["Emin olmadığı soruyu ayırır","Kanıtla elenebilen seçenekleri bulur","Gerekirse soruyu ikinci tura bırakır"],
"Ardışık 4 denemedeki ders bazlı netlerini çizgi grafiğe işleyip eğilimi yorumlama":["Dört denemenin netlerini girer","Ders değişimini grafikte gösterir","Öncelikli konuyu gerekçelendirir"],
"Deneme/sınav haftasında ekranı yatmadan 45 dk önce kapatıp 8 saat uyku hedefleme":["Uyku saatini planlar","Ekranı kapatma zamanı seçer","Haftalık uygulamayı kaydeder"],
"Haftalık 10+ lise dersini zorluk düzeyine göre sınıflayıp günlük tekrar bloğu kurma":["Dersleri zorluğa göre sıralar","On derse zaman ayırır","Programı haftalık yükle karşılaştırır"],
"25–30 dakikalık kesintisiz çalışma bloku":["Çalışma hedefini yazar","Yirmi beş dakika görevde kalır","Mola öncesi sonucu kaydeder"],
"Yazılı, proje ve deneme takvimi yönetimi":["Üç etkinlik türünü ayırır","Tarihleri takvime işler","Çakışan hazırlıkları yeniden planlar"],
"Fizik, Kimya ve Matematik için 10 temel formülü birimli örnek kartlara özetleme":["Formülleri derse göre gruplar","On kartın arkasına kullanımını yazar","Karışık kartlarla kendini sınar"],
"Üniteyi tek sayfalık kavram haritasında özetleme":["Merkez konuyu yazar","Alt başlıkları bağlar","Haritayı tek sayfada düzenler"],
"Konuyu tekrar okumak yerine kitabı kapatıp 5 anahtar soruyu zihinden yanıtlama":["Kitabı kapatır","Hatırladıklarını yazar","Kaynakla karşılaştırıp eksikleri düzeltir"],
"Konu bazlı eksik matrisi ve telafi bloku":["Konu tablosunu oluşturur","Eksikleri işaretler","Telafi tarihlerini belirler"],
"MEB açık uçlu yazılı sorularında verilen–formül–işlem–birim sırasıyla tam yanıt yazma":["Soru fiilini belirler","Yanıtın ana noktalarını sıralar","Gerekçeli yanıtını ölçütle kontrol eder"],
"Bölüm bazlı süre dağılımı ve son 5 dk kontrol":["Bölümleri sıralar","Her bölüme süre verir","Son kontrol için zaman ayırır"],
"Tüm ders notları, yazılı fotokopileri ve özet kartlarını ders klasöründe düzenli tutma":["Belgeleri derse ayırır","Tarihe göre dosyalar","İstenen kaydı dosyada bulur"],
"Uzun ödevi 3 ara teslim hedefine bölme":["Üç ara ürün tanımlar","Teslim günlerini belirler","Her teslimin durumunu kaydeder"],
"Zorlandığı dersten bir akşam önce başlık ve görsellere 5 dk göz atıp 1 soru hazırlama":["Ertesi dersin konusunu bulur","Ön okuma yapar","Öğretmene soracağı soruyu yazar"],
"SAY, EA, SÖZ ve DİL derslerindeki yazılı ortalamalarını ve ilgisini tek tabloda karşılaştırma":["Dersleri alanlarla eşler","Alan sonuçlarını karşılaştırır","Güçlü alanını örnekle açıklar"],
"Zor bir konuyu 1. gün, 3. gün ve 7. günde 10'ar dakikalık hızlı tekrarla pekiştirme":["İlk gün çalışır","Üçüncü gün hatırlama denemesi yapar","Sonraki tekrarda eksikleri kontrol eder"],
"Ders kitabı ve öğretmenin tahta notundaki bilgileri tek düzenli özet sayfasında birleştirme":["İki kaynağın başlıklarını eşler","Farklı bilgileri işaretler","Birleşik ders notu yazar"],
"9–10. sınıf ortak TYT konularından haftada 2 gün 15'er soruluk temel pekiştirme çözme":["Ortak konuları seçer","Kısa tarama çözer","Yanlışlara göre tekrar sırası belirler"],
"Gerçek yazılıdan 2 gün önce 40 dakikalık süreli kendi kendine deneme çözme":["Yazılıdan iki gün öncesini ayırır","Kırk dakikalık prova yapar","Yanıtlarını ölçütle puanlar"],
"Test çözerken 'kesin/emin değilim/boş' için 3 farklı kenar işareti (✓ / ? / ★) kullanma":["Eminlik kodlarını tanımlar","Soruları kodlar","Eminlik ile doğruluğu karşılaştırır"],
"Okul 11. sınıf yazılı dersleri ile haftalık 3 saatlik TYT temel tekrar bloğunu çakışmadan planlama":["Yazılı tarihlerini işaretler","Sınav hazırlığına zaman ayırır","İki çalışma türünü takvimde dengeler"],
"Öğrenilen yoğun AYT konularını 1., 3., 7. ve 21. günlerde 15 dakikalık aktif hatırlama kartlarıyla tekrarlama":["Yoğun konuları seçer","Aralıklı tekrar tarihleri belirler","Hatırlama sonuçlarını karşılaştırır"],
"Deneme/testlerde boş veya yanlış yapılan soruları 'Bilgi Eksiği / İşlem Hatası / Okuma Dikkatsizliği' diye etiketleyip arşivleme":["Yanlış ve boşları ayırır","Çözülemeyen adımı gösterir","Benzer soruyla tekrar sınar"],
"Her gün 15 dakika süre tutarak 12 paragraf veya 8 TYT problem sorusu çözüp doğruluk oranını grafikleme":["Günlük soru grubunu seçer","On beş dakika süre tutar","Tamamlanan soru sayısını kaydeder"],
"120+ dakikalık denemede 45. ve 90. dakikalarda 20 saniyelik göz-omuz gevşetme mikro molasıyla odak tazeleme":["Deneme hedefini belirler","Kırk beşinci dakikada ilerlemeyi ölçer","Doksanıncı dakikada süreyi yeniden planlar"],
"Ünite çalışırken dağılmamak için en fazla 2 güvenilir kaynak (MEB kitabı + 1 soru bankası) seçip tamamlama":["Ünite hedefini sınırlar","Dikkat dağıtan konuları not eder","Hedefe dönüp kontrol yapar"],
"TYT ve AYT dersleri için gerçekçi aylık net hedefleri belirleyip deneme sonuçlarını çizgi grafikle izleme":["TYT ve AYT ihtiyaçlarını listeler","Haftalık süreleri paylaştırır","Planı gerçekleşen süreyle günceller"],
"Bir soruda 90 saniyeyi aşınca yuvarlak içine alıp geçme ve tur sonunda kalan sürede geri dönme alışkanlığı kazanma":["Doksan saniyeyi izler","Soruyu dönüş için işaretler","İkinci turda yeni yöntem dener"],
"Her 10 soruda veya sayfa sonunda soru numarası-optik satır eşleştirmesi yaparak sıfır kaydırmayla kodlama":["Optik satırını bulur","Numaraları karşılaştırır","On soruda bir eşleşmeyi denetler"],
"Hafta sonu gerçek sınav saatinde, sessiz ortamda ve telefon kapalı biçimde tam süreli 165/180 dk prova yapma":["Prova saatini takvime işler","Sınav koşullarında denemeyi tamamlar","Süre kullanımını değerlendirir"],
"Yüksek getirili temel konu ve formülleri 15 dakikalık günlük tekrar kartlarına indirgeyip yeni konu yüklemeden pekiştirme":["Temel konuları önceliklendirir","Formül kartları hazırlar","Kartları örnek soruda kullanır"],
"Sınav giriş belgesi, kimlik, su, ulaşım rotası ve sınav öncesi gece uyku rutinini 48 saat önceden hazırlama":["Güncel sınav listesini inceler","Belge ve kimliği ayırır","Hazırlığı izin verilenler listesiyle denetler"],
"Görsel duygu/duyu termometresiyle yüksek ses, parlak ışık veya kalabalık gibi 3 duyusal tetikleyiciyi işaret etme":["Duyu ölçeğinde düzey seçer","Rahatsız eden uyaranı gösterir","Üç örneği ölçekle eşler"],
"Duyusal aşırı yüklenme başlamadan önce 'Mola / Kulaklık / Sessiz Köşe' görsel kartını uzatarak yardım isteme":["Destek kartlarını ayırır","İhtiyacına uygun kartı seçer","Kartla yardım talebini iletir"],
"Zil sesi, tören veya gürültülü atölye geçişlerinde gürültü azaltıcı kulaklığı yönergeyle takıp etkinlik bitince çıkarma":["Gürültü işaretini tanır","Tercih ettiğinde kulaklığını takar","Etkinlik sonunda kutusuna koyar"],
"Sakinleşme/duyu köşesinde 3–5 dakikalık görsel kum saati eşliğinde sakinleşip süre bitince sırasına dönme":["Mola alanını seçer","Görsel saati izler","Hazır olduğunda döner veya ek süre ister"],
"Masa başı görev aralarında duvar itme, stres topu sıkma veya ağırlıklı yastık gibi 2 güvenli propriyoseptif etkinliği seçme":["Mola seçeneklerini inceler","Uygun iki hareket kartını seçer","Tercihini yetişkine bildirir"],
"Kaçındığı 3 sınıf materyaline (hamur, yapıştırıcı, sulu boya, farklı kumaş) önce araçla sonra parmak ucuyla temas etme":["Materyali uzaktan inceler","Seçtiği araçla keşfeder","Üç materyalde temas veya durma tercihini gösterir"],
"Yükselen stres anında 'Kare Nefes' veya 'Beş Parmak Nefesi' görsel kılavuzunu 3 döngü takip ederek nefes düzenleme":["Görsel yolu seçer","Bir döngüyü işaretle izler","Üç döngü sonrası durumunu belirtir"],
"Sınıf içinde amaçsız dolaşma/sallanma yerine belirlenen hareket molasında (kitap taşıma, tahta silme) enerjisini yönlendirme":["Hareket ihtiyacını bildirir","Mola görevi seçer","Görev bitiminde planına döner"],
"Sıra veya etkinlik beklerken sakinleştirici el objesi (fidget) veya sayı sayma stratejisiyle 3 dakika uygun bekleme":["Bekleme simgesini bulur","Bekleme aracı seçer","Üç dakikayı zamanlayıcıdan izler"],
"4 temel duyguyu (sakin, gergin, kızgın, yorgun) kendi bedensel işaretiyle eşleyip uygun düzenleme kartını seçme":["Beden işaretini gösterir","Dört durumdan uygun olanı seçer","Düzenleme kartıyla ihtiyacını belirtir"],
"Bireysel masa çalışması sırasında uygun oturma desteği (denge minderi/ayak dayanağı) ile 12 dakika görevde kalma":["Oturma desteğini seçer","Konforunu bildirir","Uygun destekle on iki dakika çalışır"],
"Okul ortamında (teneffüs, yemekhane, gezi) kişisel sakinleşme setini yetişkin hatırlatması olmadan taşıma ve kullanma":["Setinin yerini bulur","Geçişte yanına alır","Gerektiğinde seçtiği aracı kullanır"],
"İstediği 1 pekiştireç/nesneyi elde etmek için tek resimli kartı alıp iletişim ortağının açık avucuna bırakma":["İstediği nesneye yönelir","Nesne kartını seçer","Kartı iletişim ortağına verir"],
"İletişim kitabından hedef kartı söküp 2–3 metre uzaktaki yetişkine yürüyerek dikkat çekip kartı teslim etme":["Kitabını bulur","Hedef kartı ayırır","Kartla kişiye isteğini aktarır"],
"İletişim panosundaki 4–6 sembol arasından gerçekten istediği nesnenin kartını çeldiricilerden ayırarak seçme":["İki simgeyi ayırır","Dört simgeden seçim yapar","Genişletilmiş panoda seçimini doğrular"],
"'İstiyorum' başlatıcı kartı + nesne kartını cümle şeridine yan yana dizip şeridi uzatarak talep etme":["İstek kartını bulur","Nesne kartını yanına koyar","İki kartlı şeridi sunar"],
"Cümle şeridinde 'Büyük kırmızı top istiyorum' gibi 3 kartlı (eylem + sıfat + nesne) talepler oluşturma":["Nesneyi seçer","Renk veya boyut simgesi ekler","Şeritle belirli nesneyi ister"],
"İstemediği yiyecek, oyuncak veya etkinlikte problem davranış yerine 'İstemiyorum / Hayır / Bitti' sembolünü kullanma":["Ret simgesini tanır","İstemediğini belirtir","Farklı etkinliklerde reddini iletir"],
"Açamadığı kutu, eksik malzeme veya zor görevde 'Yardım et / Aç' sembolünü veya tablet AAC tuşunu seçme":["Engeli gösterir","Yardım simgesini bulur","Eksik araç için yardım ister"],
"Yetişkinin 'Ne istiyorsun?' sorusunu duyduktan sonra 5 saniye içinde cümle şeridiyle veya AAC ekranıyla yanıt verme":["Soruyu dinler","Tercih kartını seçer","Yanıtını şeritle iletir"],
"İstek dışındaki durumlarda 'Görüyorum / Bu bir...' başlatıcısıyla çevresindeki nesne veya görseller hakkında yorum yapma":["Yorum simgesini seçer","Gördüğü nesneyi ekler","Kendiliğinden gözlemini paylaşır"],
"Ses çıkışlı AAC tablet uygulamasında (ör. kategori → nesne) 2 adımlı gezinmeyle temel ihtiyaç ve sınıf yanıtı üretme":["İletişim sayfasını açar","Hedef simgeye ulaşır","Sesli mesajı etkinleştirir"],
"Ders sorularında 'Evet / Hayır', 'Bilmiyorum' veya çoktan seçmeli görsel/AAC yanıt tahtasıyla derse katılma":["Yanıt kartlarını ayırır","Kapalı soruya seçimle yanıt verir","Ders sorusunda uygun simgeyi kullanır"],
"Kendi PECS klasörünü veya AAC cihazını sınıf, kantin/yemekhane ve evde en az 3 farklı iletişim ortağıyla kullanma":["İletişim aracını bulur","Geçişte yanında taşıtır veya taşır","Yeni ortamda erişebileceği yere koyar"],
"Yakın mesafeden (1–2 m) adı söylendiğinde 3 saniye içinde başını çevirerek konuşan kişiye yönelme":["Adına bir işaretle yanıt verir","Sesin yönüne döner","İki mesafede yanıtını gösterir"],
"Yetişkinin işaret parmağıyla gösterdiği nesneye bakıp tekrar yetişkine dönerek dikkat paylaşma":["Yakındaki işareti izler","Gösterilen nesneyi seçer","Uzaktaki hedefi işaret eder"],
"İlgi çekici bir nesne veya olay gördüğünde işaret ederek veya nesneyi uzatarak yetişkinin dikkatini paylaşma":["İlgisini çeken olayı fark eder","Olayı işaretle gösterir","İlgisini bir başkasıyla paylaşır"],
"'Sen de yap' yönergesiyle 6 farklı tek adımlı nesneli (blok üst üste koyma, davula vurma) ve bedensel hareketi taklit etme":["Bir hareketi taklit eder","İki hareketi sırayla tekrarlar","Altı hareketi modele göre gösterir"],
"Aynı nesneleri, nesne-resim çiftlerini ve renk/kategori kartlarını soldan sağa görev sepetiyle tamamlama":["Aynı nesneleri eşler","Nesneyi resmiyle eşler","Karışık çiftleri gruplar"],
"5 farklı oyuncağı (araba sürme, bebeğe kaşık verme, telefonla konuşma, kule yapma) tekrarlayıcı sallama yerine işlevine uygun kullanma":["Oyuncağı seçer","Örnek oyunu taklit eder","Beş oyuncakla farklı oyun eylemi yapar"],
"Yetişkin veya 1 akranla top yuvarlama, blok ekleme ya da masa oyununda en az 4 tur sırasını bekleme":["Topu eşine yuvarlar","Geri gelmesini bekler","Karşılıklı oyunu sürdürür"],
"Doktorculuk, market veya mutfak temalı 3 adımlı basit oyun senaryosunu görsel senaryo şeridiyle oynama":["Rol kartını seçer","Role uygun nesneyi kullanır","İki aşamalı oyun sahnesi kurar"],
"Teneffüs, sıra bekleme, sınıfa girme veya paylaşma konulu kısa Sosyal Öykü'yü okuyup 2 davranış kuralını gösterme":["Öyküde ortamı bulur","Uygun davranışı seçer","Öyküyü sınıfta canlandırır"],
"Sınıfa girdiğinde veya teneffüste 1 akranına göz/yüz yönelterek 'Günaydın / Oynayalım mı?' (sözel veya kartla) etkileşimi başlatma":["Selam biçimini seçer","Sınıfa girerken selam verir","Teneffüste akranına selam başlatır"],
"Konuşurken veya sırada beklerken kol mesafesi kişisel alanını koruma ve izin almadan dokunmama kuralını uygulama":["Mesafe işaretini tanır","Sırada aralık bırakır","Konuşmada karşı tarafın sınırına uyar"],
"Fotoğraf/çizgi roman kartlarında 4 temel duygu ifadesini ve 4 yaygın mecaz/deyim anlamını (ör. 'gözü korkmak') ayırt etme":["Yüz ifadesini gösterir","Olayla duyguyu eşler","Sonraki kareye uygun tepki seçer"],
"Tercih etmediği kısa görev ile sevdiği etkinliği gösteren 'Önce–Sonra' kartı sunulduğunda önce görevi tamamlama":["Önce kartını gösterir","Kısa görevi tamamlar","Seçtiği etkinliğe geçer"],
"Sevdiği etkinlik (tablet, serbest oyun) bitmeden 2 dk önce verilen görsel geri sayımı kabul edip süre bitince bırakma":["Bitiş uyarısını fark eder","Aracı yerine koyar","Sonraki etkinlik kartını izler"],
"Günlük planda değişiklik olduğunda (öğretmen değişikliği, yağmur nedeniyle bahçe iptali) 'Değişiklik' kartıyla yeni plana uyum sağlama":["Değişiklik simgesini bulur","Yeni sırayı gösterir","Geçiş için gereken desteği ister"],
"Hedef davranışları sergileyerek 5 jetonluk panoyu doldurup sonunda seçtiği ödülü takas etme":["Hedefi karttan gösterir","Tamamladığı adımı işaretler","Beş işaretle seçtiği etkinliğe geçer"],
"Masa başı 3 adımlı görsel görev listesini (ör. kalem al → 4 örneği yap → dosyaya koy) tek başlatma ipucuyla tamamlama":["İlk görseli seçer","İkinci işi bitirip işaretler","Üçüncü adımdan sonra listeyi kontrol eder"],
"Dikkat çekmek veya zor görevden kaçınmak için istenmeyen davranış yerine el kaldırma / 'Zor / Yardım' kartı kullanma":["İlgilenilme veya mola ihtiyacını ayırır","Uygun isteği seçer","Söz veya simgeyle talebini iletir"],
"Sınıftan bahçeye, yemekhaneye veya atölyeye yürürken gruptan ayrılmadan ve belirlenen sınır çizgisinde yürüme":["Gidilecek yeri gösterir","Rota işaretini takip eder","Varışta yeni etkinliğe katılır"],
"Çalışmada hata yaptığında veya oyunda kaybettiğinde kâğıdı yırtmadan/öfkelenmeden 'Tekrar dene' veya 'Tebrikler' kartını kullanma":["Zorlandığını belirtir","Yardım veya mola seçer","Hazır olduğunda yeniden dener"],
"Çıkış zili öncesi 4 adımlı (defteri çantaya koy, masayı topla, montu al, sıraya geç) gün sonu rutinini tamamlama":["Çıkış listesini açar","Tamamlanan işleri işaretler","Dört adım sonunda çantasını kontrol eder"],
"Erteleme yaşadığında görevin tamamına bakmak yerine yalnızca ilk 1–2 soruyu görsel zamanlayıcıyla 2 dakika içinde başlatma":["İlk küçük adımı seçer","Kısa süreli başlangıç yapar","Başladığı parçayı tamamlar"],
"Bir görevin kaç dakika süreceğini önceden tahmin edip görsel zamanlayıcı eşliğinde 10–15 dakikalık kesintisiz çalışma bloğu tamamlama":["Süre tahmini yazar","Gerçek süreyi ölçer","Farka göre yeni tahmin yapar"],
"Sözel 3–4 adımlı yönergeyi parmak sayma veya 3 kutulu mini not kâğıdına yazarak sırasını kaybetmeden uygulama":["İşleri parmakla sayar","Üç adımı tekrar eder","Dört adımı sırayla uygular"],
"Sayı, terim veya bilgi listelerini 3'lü kümeleme (chunking) ve görsel çağrışım tekniğiyle akılda tutup geri çağırma":["Listeyi küçük kümelere ayırır","Her kümeye ipucu seçer","Bilgileri ipuçlarıyla hatırlar"],
"Söz kesme, el kaldırmadan yanıt atma veya sıradan fırlama dürtüsü geldiğinde 'Kırmızı: Dur → Sarı: Düşün → Yeşil: Seç' adımını uygulama":["Yanıt öncesinde durur","El kaldırarak sıra ister","Söz verilince yanıtlar"],
"Ders ortasında aklına gelen ilgisiz soru veya fikri yüksek sesle bölmeden masa üstündeki 'Fikir Parkı' kâğıdına yazıp teneffüste paylaşma":["İlgisiz düşünceyi fark eder","Sonra bakmak için not alır","Kaldığı işe geri döner"],
"Yerinde kıpırdanma arttığında dersi bozmak yerine öğretmenin verdiği kısa hareket görevini (fotokopi getirme, 1 dk esneme) kullanma":["Hareket ihtiyacını belirtir","Uygun mola seçer","Moladan sonra çalışmayı sürdürür"],
"Test ve yazılılarda ilk gözüne çarpan şıkkı acele işaretlemek yerine soru kökünü altını çizerek okuyup tüm şıkları tarama":["Soru kökünü okur","Tüm seçenekleri tarar","Yanıtını kontrol ederek işaretler"],
"Her ders için tek renkli dosya ('Yapılacak / Teslim Edilecek' iki cepli) ve günlük ajanda kullanarak ödev unutmayı önleme":["Dersleri renklerle eşler","Belgeleri doğru dosyaya koyar","Aradığı notu dosyadan çıkarır"],
"Haftalık proje veya yazılı hazırlığını 'Gün 1–2–3–4' 15'er dakikalık 4 mini hedefe bölüp bitirdikçe üzerini çizme":["Teslim tarihini bulur","Ara işleri günlere böler","Haftalık ilerlemeyi kaydeder"],
"Her 5 dakikada bir sessiz titreşim/görsel işarette kendine 'Şu an görevde miyim?' diye sorup öz izleme tablosuna (+/−) işaretleme":["Hatırlatıcıyı tanır","Beş dakikada bir görevini kontrol eder","Odaklandığı aralıkları kaydeder"],
"Tekerlekli sandalye veya destekli sandalyeye uygun masa yüksekliği, ekran açısı ve klavye/switch mesafesini ergonomik konumlandırma":["Çalışma aracına erişimini gösterir","İhtiyaç duyduğu ayarı bildirir","Uyarlama sonrası erişimi dener"],
"El, baş veya dirsek hareketiyle erişilebilir switch (anahtar) butonuna basarak sesli yanıt verme veya 2 seçenek arasından seçim yapma":["Uygun hareketi seçer","Anahtarı etkinleştirir","İstenen seçeneği anahtarla onaylar"],
"İstemsiz tuş basımını önleyen tuş korumalı (keyguard) veya büyük tuşlu klavyede/ekran klavyesinde temel harf ve rakamları yazma":["İstemsiz basımı fark eder","Uygun erişim ayarını seçer","Örnek metinde tekrarlı basımları karşılaştırır"],
"Standart fare yerine trackball, joystick, kafa faresi veya kalın gövdeli dokunmatik kalemle ekrandaki hedefleri seçme":["İşaretleme aracını seçer","İmleci hedefe götürür","Nesneyi seçip taşır"],
"Kalemle yazma yorgunluğu yerine mikrofonlu sesle yazma aracını açıp 4–5 cümlelik ders yanıtı/paragraf dikte etme":["Sesle yazmayı açar","Kısa cümleyi aktarır","Dört cümlelik yanıtı dikte edip denetler"],
"Dijital yazım sırasında tuş vuruş sayısını azaltmak için kelime tahmini (Word Prediction) listesinden doğru sözcüğü seçme":["Öneri listesini bulur","Uygun sözcüğü seçer","Yazımda tuş sayısını karşılaştırır"],
"Sayfa çevirme güçlüğü yerine dijital PDF/EBA ders kitabında sayfa atlama, büyütme, alt çizme ve dijital kutucuğa yanıt yazma":["Dijital kitabı açar","Sayfa komutunu kullanır","Belirlenen bölüme gider"],
"Üst ekstremite hareketi sınırlıysa ekrandaki satır-sütun taraması veya göz takibiyle 4 seçenekli ders sorularını yanıtlama":["Erişilebilir denetimi seçer","Örnek hedefe yönelir","Dört seçenekten yanıtını onaylar"],
"Tahtayı el yazısıyla yetiştirememe durumunda BEP izniyle tablet kamerasıyla tahta fotoğrafı çekip ders klasörüne kaydetme":["Paylaşılan notu açar","Ders başlığını bulur","Kendi açıklamasını ekler"],
"Yazılı sınavlarda sözlü yanıtlama, dijital işaretleme veya kodlayıcı öğretmene net soru-şık numarası ('3. soru B şıkkı') bildirme":["Yanıt seçeneklerini inceler","Uygun uyarlamayı bildirir","Örnek soruyu seçtiği yolla yanıtlar"],
"Cihaz şarjı azaldığında, switch bağlantısı koptuğunda veya yazılım donduğunda durumu açıkça ifade edip temel çözümü isteme":["Cihaz uyarısını tanır","Sorunu tarif eder","Yedek iletişim aracıyla yardım ister"],
"Yardımcı teknolojisiyle hazırladığı 1 sayfalık ödev veya 3 slaytlık sunumu öğretmenine dijital olarak (e-posta/EBA) teslim etme":["Dosyaya ad verir","Seçtiği biçimde kaydeder","Örnek teslim alanına aktarır"],
"Masa başı etkinliklerde ayak tabanları destekli, gövde dengeli oturma pozisyonunu (gerekirse destek minderi/kemerle) 15 dakika koruma":["Destek noktalarını gösterir","Rahatsızlığını ifade eder","Kişisel oturma planına göre destek ister"],
"Kalın gövdeli kalem, yaylı/halkalı makas, kaymaz altlık ve manyetik cetvel kullanarak temel kesme-boyama-çizme etkinliği yapma":["Uyarlanmış aracı seçer","Kısa görevde dener","İki aracın kullanım kolaylığını karşılaştırır"],
"Baskın olmayan elle kâğıdı/kabı sabitlerken diğer elle sayfa çevirme, kapak açma veya blok yerleştirme":["Malzemeyi konumlandırır","Eli veya destekle sabitler","Diğer eliyle işlemi tamamlar"],
"Yürüteç, kanedyen veya manuel/akülü tekerlekli sandalye ile sınıf-koridor-rampa geçişlerinde fren ve dönüş güvenliğini uygulama":["Erişilebilir güzergâhı bulur","Kendi aracıyla rotayı izler","Engelde yardım talep eder"],
"Sıradan tekerlekli sandalyeye veya tuvalet/dinlenme alanına geçişte fren kilitlemeyi kontrol edip yardımcı kişiye güvenli yönlendirme yapma":["Geçiş ihtiyacını bildirir","Yetkili destek kişisini belirler","Kişisel geçiş planında hazır olduğunu belirtir"],
"Kenarlıklı tabak, kaymaz altlık, kalın saplı kaşık veya kapaklı pipetli bardak kullanarak yemekhanede/beslenmede bağımsız yeme-içme":["Uyarlanmış gereci seçer","Masada erişilebilir konuma alır","Öğünde kendi planına göre kullanır"],
"Cırt cırtlı ayakkabı, lastikli bel, halka uçlu fermuar veya giyinme çubuğu kullanarak mont/hırka giyip çıkarma ve çanta düzenleme":["Giysi uyarlamasını seçer","Bağlantıyı açar","Giyinme sonrası bağlantıyı kapatır"],
"Fiziksel yorgunluk veya kas gerginliği (spastisite/ağrı) arttığında görevini bölme ve 3 dakikalık dinlenme/pozisyon değişikliği isteme":["Yorgunluğu ölçekle gösterir","Mola talep eder","Hazır olduğunda dönüşünü bildirir"],
"Oturarak top atma, rampa destekli Boccia, masa tenisi veya uyarlanmış hedef oyunlarına kurallara uygun ve aktif katılma":["Uyarlanmış oyunu seçer","Topu hedefe yöneltir","Sırayla takım oyununa katılır"],
"Kitap tutucu stand, sayfa çevirme aparatı veya eşli akran desteğiyle ders kitabını ve deney malzemelerini güvenle takip etme":["Kitabı standa yerleştirir","Sayfa aracını seçer","Hedef sayfaya ulaşır"],
"Okulda kapı eşiği, dar geçit, blokeli rampa veya yüksek raf gibi fiziksel engelleri fark edip okul yönetimine/öğretmene iletme":["Erişim engelini gösterir","Konumunu tarif eder","Uygun düzenlemeyi sorumluya iletir"],
"Fizyoterapistin önerdiği güvenli germe/eklem hareketi veya duruş molası rutinini okul gününe uyumlu biçimde düzenli sürdürme":["Kişisel hareket kartını seçer","Uzman eşliğinde planını izler","Konforunu bildirerek etkinliği değerlendirir"],
"Günlük bir ürün veya sistemi SCAMPER (Yer değiştir, Birleştir, Uyarla, Değiştir, Başka amaçla kullan, Çıkar, Tersine çevir) adımlarıyla yeniden tasarlama":["Ürünün işlevini tanımlar","SCAMPER sorularıyla seçenek üretir","Yeni tasarımı gerekçelendirir"],
"Tek bir açık uçlu probleme (ör. 'Su tasarrufu') 10 dakikada en az 3 farklı kategoriden 8 alternatif çözüm üretip en özgün 2'sini gerekçelendirme":["Problemin sınırlarını yazar","Farklı çözüm yolları üretir","Fikirleri özgünlük açısından gruplar"],
"Bir sorunun görünen belirtisini değil kök nedenini '5 Neden' zinciriyle bulup 'Sorunu nasıl büyütürdük?' ters sorusundan çözüme ulaşma":["Belirtiyi tarif eder","Olası nedenleri sorgular","Kök nedeni kanıtla savunur"],
"Doğadaki bir mekanizmayı (ör. dulavrat otu–cırt bant, lotus yaprağı–su iticilik, arı peteği–dayanıklılık) insan yapımı 1 soruna uyarlama":["Doğal mekanizmayı betimler","İşlevi tasarım sorunuyla eşler","Esinlendiği çözümü çizer"],
"Bir kararın (ör. şehir içi trafik veya dijitalleşme) kısa ve uzun vadeli zincirleme etkilerini geri bildirim döngüsü oklarıyla modelleme":["Karardan etkilenenleri listeler","Doğrudan sonuçları gösterir","Dolaylı etkileri şemaya ekler"],
"Bir haber, reklam veya bilimsel iddiadaki gizli 2 varsayımı, veri eksikliğini ve olası çıkar çatışmasını tespit etme":["İddiayı ayırır","Kaynağın dayanağını inceler","Karşı kanıtla güvenilirliği yorumlar"],
"3 alternatif çözümü maliyet, etki, sürdürülebilirlik ve uygulanabilirlik ölçütlerine 1–5 puan vererek nesnel biçimde karşılaştırma":["Üç çözümü sıralar","Ortak ölçütlerle puanlar","Tercihini tabloyla savunur"],
"Gerçek bir kullanıcı grubunun ihtiyacını 3 görüşme sorusuyla belirleyip hızlı kâğıt/dijital prototip üretme ve geri bildirimle 1 kez iyileştirme":["Kullanıcı ihtiyacını özetler","İlk modelini sunar","Geri bildirimle tasarımı değiştirir"],
"Kesin verisi olmayan büyük ölçekli 1 problemi (ör. okulun yıllık kâğıt tüketimi) mantıklı alt varsayımlara bölerek mertebe tahmini yapma":["Tahmin problemini parçalar","Varsayımları sayısallaştırır","Sonucun büyüklüğünü kontrol eder"],
"Tartışmalı bir konuda (ör. 'Otonom araçlar / Genetik düzenleme') hem lehte hem aleyhte 3'er kanıtlı argüman geliştirip karşı görüşü çürütme":["Karşıt görüşleri özetler","İki tarafa kanıt toplar","Kendi tezine itirazı yanıtlar"],
"Seçtiği 1 alanda (enerji, eğitim, sağlık, kent) mevcut eğilimlerden yola çıkarak iyimser, olası ve riskli 3 gelecek senaryosu kurgulama":["Bir eğilim seçer","Kritik belirsizliği açıklar","Üç gelecek senaryosunu karşılaştırır"],
"Değişken, liste/dizi ve yeniden kullanılabilir fonksiyon kullanarak etkileşimli 1 simülasyon veya araç (Python / Scratch / JS) kodlama":["Girdileri değişkenle tanımlar","Listeyi işleyen işlev yazar","Farklı girdilerde çıktıyı sınar"],
"Micro:bit, Arduino veya Deneyap Kart üzerinde en az 1 sensör (mesafe, ışık, nem) okuyup eşik değerine göre LED/buzzer/motor tetikleme":["Girdi ve çıktıyı eşler","Sanal kartta örnek proje kurar","Tepkiyi gözlem tablosuna kaydeder"],
"Belirli kısıtlar (ağırlık, bütçe, dayanıklılık) altında köprü, rüzgâr türbini veya yalıtım prototipi kurup ölçüm verisiyle 2. sürümü geliştirme":["Tasarım kısıtlarını listeler","Modeli ölçütlerle sınar","İyileştirme sonrası sonuçları karşılaştırır"],
"En az 30 satırlık açık veya kendi topladığı veri setindeki eksik/aykırı değerleri temizleyip anlamlı 2 grafik ve özet istatistik üretme":["Otuz satırlık veriyi düzenler","Uygun grafik oluşturur","Örüntüyü verilerle açıklar"],
"Salgın yayılımı, enerji tüketimi veya nüfus artışı gibi 1 olguyu değişkenli basit denklem/tablo modeliyle simüle edip parametre etkisini test etme":["Enerji tüketimi değişkenlerini seçer","Tabloda basit model kurar","Tek parametrenin etkisini karşılaştırır"],
"Görsel veya ses sınıflandırma aracıyla (ör. Teachable Machine) dengeli eğitim verisi toplayıp 3 sınıflı basit bir model eğitip test etme":["Örnekleri sınıflara ayırır","Deneme modelini yeni örnekle sınar","Hatalı sınıfları yorumlar"],
"Eksik veya dengesiz eğitim verisinin YZ kararlarında (ör. işe alım, görüntü tanıma, çeviri) nasıl önyargı ürettiğini 3 örnekle çözümleme":["Sınıf sayılarını karşılaştırır","Dengesizliği grafikte gösterir","Model hatalarıyla ilişkisini tartışır"],
"Üretken YZ araçlarına bağlam, rol, kısıt ve çıktı formatı içeren yapılandırılmış istem yazıp üretilen 5 bilgiyi güvenilir kaynakla doğrulama":["Görev bağlamını yazar","Çıktı ölçütlerini belirtir","İki yanıtı ölçütlerle değerlendirir"],
"Ödev ve projelerde YZ'yi kopyalama yerine fikir geliştirme/geri bildirim aracı olarak kullanıp şeffaf 'YZ Kullanım Beyanı' yazma":["Kendi taslağını oluşturur","Yapay zekâ önerilerini kaynakla sınar","Katkı ve değişiklikleri açıklar"],
"İki faktörlü doğrulama, oltalama (phishing) analizi, veri şifreleme mantığı ve YZ araçlarına kişisel veri girmeme kurallarını uygulama":["Şüpheli iletiyi ayırır","İkinci doğrulama örneği verir","Örnek hesap için koruma listesi hazırlar"],
"BM Sürdürülebilir Kalkınma Amaçları'ndan 1'ini (temiz su, erişilebilirlik, yenilenebilir enerji) seçip disiplinler arası 1 STEM prototip önerisi sunma":["Bir kalkınma amacı seçer","Yerel ihtiyacı kanıtla tanımlar","Ölçülebilir proje hedefi yazar"],
"DergiPark, Google Akademik veya TR Dizin üzerinden konusuyla ilgili en az 5 güvenilir akademik kaynağı tarayıp ortak/eksik noktaları sentezleme":["Anahtar sözcükleri belirler","Akademik kaynakları karşılaştırır","Araştırma boşluğunu kaynaklarla açıklar"],
"Araştırmasında bağımsız değişken, bağımlı değişken, kontrol değişkenleri ile deney/kontrol grubunu veya mühendislik test ölçütlerini tanımlama":["Bağımsız değişkeni adlandırır","Ölçülecek sonucu tanımlar","Sabit koşulları listeler"],
"İnsan/hayvan/çevre verisi içeren çalışmalarda anonimleştirme, bilgilendirilmiş gönüllü onamı ve laboratuvar güvenlik kurallarını planlama":["Etik gereksinimleri belirler","İzin gerektiren aşamaları gösterir","Örnek veri koruma planı hazırlar"],
"Ölçüm çizelgesi, deney gözlem protokolü veya 5'li Likert anket maddeleri hazırlayıp 5 kişilik pilot uygulamayla anlaşılırlığını test etme":["Ölçüm birimlerini seçer","Gözlem çizelgesi kurar","Örnek kayıtla eksikleri düzeltir"],
"Toplanan nicel/nitel verileri tablo, yüzde, ortalama, standart sapma veya tema kodlamasıyla analiz edip hipotezle karşılaştırma":["Veriyi türüne göre gruplar","Tablo veya temalar oluşturur","Bulguyu araştırma sorusuyla ilişkilendirir"],
"Proje sürecini 4–6 iş paketine bölerek haftalık Gantt şeması, sorumlu paylaşımı ve gerçekçi malzeme-maliyet bütçesi hazırlama":["Dört iş paketi tanımlar","Bağımlılıkları gösterir","Zaman çizelgesine teslimleri ekler"],
"Özet, Amaç, Giriş, Yöntem, Bulgular, Sonuç-Tartışma, Öneriler ve Kaynakça bölümlerini bilimsel dil ve biçim kurallarına uygun yazma":["Rapor başlıklarını sıralar","Bulgularla yorumu ayırır","Özeti tamamlanan raporla karşılaştırır"],
"Metin içi tüm alıntı ve şekil/tablo referanslarını APA veya IEEE standardıyla eşleştirip doğrudan kopyalamadan kendi cümlesiyle aktarma":["Alıntı yerlerini işaretler","Görsel kaynaklarını ekler","Atıfları kaynakçayla eşler"],
"Patent, faydalı model, tasarım tescili ve açık kaynak (MIT/CC) farklarını tanıyıp kendi buluş fikri için ön benzerlik taraması yapma":["Ürün özelliklerini tanımlar","Koruma türlerini örneklerle eşler","Seçiminin gerekçesini açıklar"],
"Projenin amacını, yöntem akışını, temel grafiğini ve sonucunu 2 metreden okunabilir hiyerarşik 1 bilimsel postere sığdırma":["Proje amacını tek cümleye indirir","Yöntemi akış şemasına aktarır","Bulguları poster üzerinde sunar"],
"Projeyi 5 dakikada akıcı biçimde sunup jürinin yöntem, kısıtlılık, maliyet ve ölçeklenebilirlik sorularını veriye dayanarak yanıtlama":["Sunum süresini bölümlere ayırır","Beş dakikalık prova yapar","Jüri sorusunu veriyle yanıtlar"],
"Soyut bir temayı (zaman, hafıza, ekoloji, kimlik) klişe semboller yerine özgün görsel metafor ve altın oran/denge kurgusuyla ifade etme":["Tema için çağrışımlar üretir","Görsel simgeler seçer","Tasarımla tema ilişkisini açıklar"],
"Baskı, kolaj, suluboya, mürekkep veya doku katmanlarından en az 2 farklı tekniği bilinçli estetik uyumla tek eserde birleştirme":["İki tekniği ayrı dener","Yüzey etkilerini karşılaştırır","Teknikleri özgün üründe birleştirir"],
"Dijital çizim tableti veya fotoğraf makinesi/telefonla kadraj, ışık ve renk düzenleme ilkelerini kullanarak 3 karelik görsel hikâye üretme":["Dijital taslak oluşturur","Katman veya kadrajı düzenler","İki sürümü görsel ölçütlerle karşılaştırır"],
"Farklı dönem veya kültürlerden 2 sanat eserini biçim, simge, toplumsal bağlam ve teknik yönünden karşılaştırmalı inceleme":["İki eseri bağlamına yerleştirir","Biçim ve konu farklarını gösterir","Yorumunu eser ayrıntılarıyla destekler"],
"Türk müziği ve dünya müziğindeki 5/8, 7/8, 9/8 aksak ölçüleri çözümleyip beden perküsyonu veya çalgıyla 4 ölçülük ritim üretme":["İki müzik geleneği seçer","Çalgı ve tını özelliklerini ayırır","Karşılaştırmasını dinleme notuyla sunar"],
"Dinlediği 4 ölçülük kısa ezgiyi veya majör/minör akor ile temel aralıkları (3'lü, 5'li, 8'li) işitsel olarak ayırt edip notaya/şemaya dökme":["Dinletinin vuruşlarını izler","Ölçü sınırlarını işaretler","Duyduğu yön değişimlerini şemada gösterir"],
"4–8 ölçülük özgün bir melodi veya ritim motifi oluşturup tekrar, varyasyon veya karşıt bölüm (A–B–A) tekniğiyle kısa parça besteleme":["Özgün müzikal fikir belirler","Fikri dört ölçüde geliştirir","Kendi çalışmasını dinleyip düzenler"],
"Dijital ses işleme aracında (BandLab, GarageBand, Audacity vb.) en az 3 katmanlı (ritim + armoni + melodi) temiz ses kaydı/düzenleme yapma":["Kendi kaydını içe aktarır","Ses düzeylerini dengeler","Düzenlenmiş çalışmasını dışa aktarır"],
"Seçtiği 1 eseri tempo, gürlük (p–mf–f), artikülasyon ve doğru nefes/duruşla bireysel veya 2–3 kişilik oda müziği grubunda icra etme":["Eserin temposunu tanımlar","Gürlük değişimini işaretler","Yorum tercihini gerekçelendirir"],
"Ses dalgaları–görsel desen, fraktal geometri–resim veya müzik–dijital hikâye gibi sanatla bilimi/teknolojiyi birleştiren 1 özgün proje üretme":["İki disiplin arasında bağlantı kurar","Örüntüyü görsel modele aktarır","Ürünündeki ilişkiyi açıklar"],
"Dönem boyunca ürettiği en az 5 özgün görsel/müzik çalışmasını tematik sıraya dizip sanatçı manifestosuyla okul/BİLSEM sergisinde sunma":["Beş özgün ürün seçer","Her ürüne süreç notu ekler","Gelişimini dosya üzerinden sunar"],
"Mükemmel olmayacak kaygısıyla görevi ertelemek yerine 15 dakikalık bilinçli 'Kusurlu İlk Taslak' çıkarıp ardından iyileştirme":["Küçük başlangıç hedefi koyar","İlk taslağı süre içinde bitirir","Tek iyileştirme seçip ürünü paylaşır"],
"Bilişsel hız ile duygusal/sosyal veya motor hız arasındaki eş zamansızlığı (asenkron gelişim) ve aşırı duyarlılıkları kendi profilinde tanıma":["Farklı hızlarda gelişen yönlerini örnekler","Destek ihtiyacını söyler","Kendine uygun beklenti belirler"],
"Üstün potansiyel ile eşlik eden öğrenme/dikkat/duyusal güçlüğün (2e) bir arada olabileceğini kavrayıp hem zenginleştirme hem uyarlama talep etme":["Güçlü yönünü örnekler","Zorlandığı görevi tanımlar","Gücünden yararlanan uyarlama önerir"],
"Sınıf içi grup çalışmalarında hızlı sonuca ulaştığında sabırsızlanmak veya kontrolü tek başına almak yerine akranının hızına alan açma":["Ekip arkadaşına söz verir","Farklı çalışma hızlarını dikkate alır","Görevi ortak kararla paylaşır"],
"Proje veya kulüp ekibinde emir vermek yerine her üyenin güçlü yönünü fark ederek görev dağıtan ve yapıcı geri bildirim veren liderlik uygulama":["Ekibin önerilerini toplar","Sorumlulukları uzlaşarak dağıtır","Ekipten liderlik geri bildirimi alır"],
"İklim krizi, adaletsizlik veya gelecek kaygısı gibi büyük konularda çaresizlik hissetmek yerine kendi etki alanında 1 somut mikro eylem seçme":["Kaygı duyduğu konuyu belirler","Etkileyebileceği kısmı ayırır","Uygulanabilir bir katkı planlar"],
"Aynı anda çok fazla proje, kurs ve yarışmaya girip tükenmek yerine 1 dönem için en fazla 2 ana odak + 1 dinlenme hobisi seçme":["Tüm sorumlulukları listeler","Zaman yükünü karşılaştırır","Öncelik dışı işi erteler"],
"Jüri, öğretmen veya akran eleştirisini 'Ben yetersizim' yerine 'Çalışmamı geliştirecek veri' olarak görüp savunmaya geçmeden 1 eylem çıkarma":["Eleştiriyi kendi sözüyle aktarır","Ürüne dönük öneriyi seçer","Değişikliği önceki sürümle karşılaştırır"],
"İlgi duyduğu 2 disiplinler arası alan için 1 üniversite/sektör mentoru veya güvenilir kaynak araştırıp 1 yıllık kişisel gelişim haritası oluşturma":["İki disiplinler arası alan seçer","Her alan için güvenilir kaynak bulur","Bir yıllık gelişim haritası oluşturur"],

"Elektrik atölyesinde KKD kullanımı ve enerji kesme kuralları":["Atölye uyarılarını gösterir","Göreve uygun donanımı seçer","Başlangıç kontrol kartını tamamlar"],
"Kargaburun, yan keski ve kablo soyucu ile iletken hazırlama":["Araçları görselden tanır","Her aracı işleviyle eşler","Örnek iş için araç seçer"],
"Direnç, kondansatör, diyot, LED ve anahtar sembollerini tanıma":["Elemanları adlandırır","Simgeleriyle eşler","Şemada beş elemanı bulur"],
"4 bantlı direnç değerini renk tablosuyla hesaplama":["Bant sırasını gösterir","Renk tablosundan değerleri okur","Direnç ve toleransı yazar"],
"Multimetre ile DC gerilim, direnç ve süreklilik ölçümü":["Ölçüm simgelerini ayırır","Sanal ölçü aletinde modu seçer","Sonucu birimiyle kaydeder"],
"V=I·R ilişkisini temel doğru akım devresinde hesaplama ve doğrulama":["Verilen iki büyüklüğü belirler","Bilinmeyeni formülde ayırır","Sonucu birimiyle hesaplar"],
"Breadboard üzerinde seri bağlı direnç/LED devresi kurma":["Seri yolu şemada izler","Bağlantıyı simülatörde kurar","Beklenen akımla sonucu karşılaştırır"],
"Paralel bağlı alıcıların bağlantısını kurma ve akım paylaşımını gözleme":["Ortak düğümleri gösterir","Paralel kolları çizer","Kol gerilimlerini simülasyonda karşılaştırır"],
"Havyayı güvenli tutma ve delikli plakete temiz lehim yapma":["Havya standını tanır","Soğuk modelle tutuşu gösterir","Örnek lehimi ölçütlerle değerlendirir"],
"Bir lamba bir adi anahtar tesisatını pano üzerinde kurma":["Lamba ve anahtarı tanır","Şemada akım yolunu izler","Sanal devrede iki konumu sınar"],
"Süreklilik testi ile kopuk iletken veya ters LED arızası bulma":["İletken uçlarını gösterir","Örnek süreklilik sonuçlarını okur","Kopuk hattı çizimde işaretler"],
"Atölye çalışma alanını toplama ve temrin raporunu tamamlama":["Araçları sayar","Çalışma yüzeyini düzenler","Teslim listesini doldurur"],
"İşletme türleri, varlık, kaynak ve muhasebe temel kavramları":["İşletme örneklerini gruplar","Varlık ve kaynağı ayırır","Örnek işlemi muhasebe kavramıyla eşler"],
"Fatura, e-fatura, fiş, gider pusulası ve irsaliye alanlarını okuma":["Belge başlıklarını okur","Fişle faturayı ayırır","Örnek işleme uygun belgeyi seçer"],
"%1, %10 ve %20 oranlarıyla KDV dahil/hariç tutar hesaplama":["Örnekte verilen oranı bulur","Vergi tutarını hesaplar","Dahil ve hariç tutarları karşılaştırır"],
"Dönen varlıklar (1), duran varlıklar (2) ve kaynak (3-4-5) sınıflarını ayırt etme":["Hesap kodunun ilk rakamını bulur","Varlıkları sürelerine göre ayırır","Örnek hesapları sınıfına yerleştirir"],
"Aktif = Pasif dengesini basit açılış bilançosunda kurma":["Varlıkları toplar","Kaynakları toplar","Açılış bilançosunun dengesini kontrol eder"],
"Hesapların borç ve alacak taraflarına kayıt kuralları":["T hesabının taraflarını gösterir","Hesap türünü seçer","Örnek tutarı uygun tarafa işler"],
"Madde numarası, tarih, borçlu/alacaklı hesap düzeniyle yevmiye kaydı":["Tarih ve numara yazar","İlgili hesapları sıralar","Madde toplamlarını karşılaştırır"],
"Kasadan bankaya para yatırma ve bankadan ödeme kayıtları":["İşlem yönünü belirler","Kasa ve banka hareketini gösterir","İki işlem için kayıt düzenler"],
"153 Ticari Mallar, 191 İndirilecek KDV, 600 Yurtiçi Satışlar, 391 Hesaplanan KDV":["Alış belgesini okur","Mal bedeliyle vergiyi ayırır","Örnek alış maddesini dengeler"],
"T-hesap toplamlarını aylık mizana aktarma ve denge kontrolü":["Hesap hareketlerini toplar","Toplamları mizana taşır","Bakiye sütunlarını doğrular"],
"Ticari sır, belge saklama ve KVKK sorumluluğu":["Gizli alanı gösterir","Belgeye erişecek rolü seçer","Örnek belgeyi uygun dosyada saklar"],
"Açılış bilançosundan mizana 5 işlemlik mini monografi":["Açılış hesaplarını kurar","Beş işlemi kaydeder","Mizanı kayıtlarla karşılaştırır"],
"0-6 yaş gelişim alanlarını (bilişsel, dil, motor, sosyal-duygusal) ayırt etme":["Gelişim alanlarını adlandırır","Davranışları alanlarla eşler","Örnek gözlemi alanlara göre düzenler"],
"Kaba motor ve ince motor beceri basamaklarını tanıma":["İnce hareketi gösterir","Kaba hareketi ayırır","Beceri kartlarını gelişim sırasına dizer"],
"Erken çocuklukta kavram gelişimi ve dil zenginleştirme yolları":["Kavram örneği seçer","Benzer nesneleri gruplar","Kavramı destekleyen oyun tasarlar"],
"Bağlanma, duygu tanıma ve akran paylaşımı becerileri":["Etkileşimi betimler","Karakterin duygusunu adlandırır","Paylaşmayı destekleyen yanıtı canlandırır"],
"El yıkama, giyinme ve tuvalet alışkanlığında görsel basamaklandırma":["Öz bakım rutinini seçer","Görselleri sıraya koyar","Gerekli yardımı her adımda belirtir"],
"Sınıf içi hijyen, oyuncak temizliği ve bulaşıcı hastalıktan korunma":["Ortak kullanılan yüzeyleri gösterir","Oyuncakları malzemesine göre ayırır","Temizlik takip çizelgesi oluşturur"],
"Okul öncesi dönemde 4 besin grubu ve günlük öğün düzeni":["Besin kartlarını gruplar","Dört gruba örnek verir","Örnek menüde eksik grubu gösterir"],
"Gıda alerjisi, boğulma riski taşıyan besinler ve hijyenik servis":["Örnek etikette alerjeni bulur","Riskli görseli ayırır","Sorumluya bildirim provası yapar"],
"Göz hizasında dinleme, olumlu dil ve ben dili kullanımı":["Dinleme konumunu gösterir","Olumlu bir yönerge kurar","Çocuğun yanıtına uygun karşılık verir"],
"Çocuk hakları sözleşmesi ve güvenli ortam önlemleri":["Örnek bir hakkı adlandırır","Öyküde ihlali fark eder","Güvenli destek yolunu tarif eder"],
"Kesici alet, tutkal ve boya kullanımında güvenlik":["Araç uyarılarını bulur","Yaşa uygun malzeme seçer","Gözetim gerektiren adımı belirtir"],
"Kurgusal bir çocuk için gelişim gözlem özeti hazırlama":["Kurgusal olayı betimler","Yorumla gözlemi ayırır","Gelişim formunu örnekle doldurur"],
"Bone, önlük, tırnak ve el yıkama 6 adım protokolü":["Kişisel hazırlık kartlarını seçer","Altı görseli sıralar","Uygulamayı kontrol listesinde değerlendirir"],
"Çiğ/pişmiş ürün ayrımı ve renk kodlu kesme tahtaları":["Çiğ ve pişmiş ürünü ayırır","Panoya göre kesme yüzeyini seçer","Örnek düzende karışma riskini gösterir"],
"Bıçak güvenliği, sıcak yüzey, yağ yangını ve kaymaz zemin kuralları":["Tehlikeyi görselde işaretler","Araçla uyarı kartını eşler","Yardım isteyeceği durumu canlandırır"],
"Şef bıçağı, soyucu, tencere türleri ve ölçü kapları":["Araçların adını söyler","İşlevlerine göre ayırır","Reçeteye uygun araç listesi çıkarır"],
"Dijital terazi darası alma, gram-mililitre dönüşümü":["Terazide darayı gösterir","Kütle ve hacim birimlerini ayırır","Örnek miktarı ölçü kabında okur"],
"Jülyen, brunoise ve küp doğrama ile güvenli parmak (pençe) tutuşu":["Doğrama biçimlerini tanır","Boyut farklarını gösterir","Model hamurla üç biçim oluşturur"],
"Haşlama, buharda pişirme, soteleme ve fırınlama farkları":["Yöntemleri adlandırır","Örnek yemeklerle eşler","İki tekniğin farkını açıklar"],
"Meyane yapımı ve süzme mercimek/sebze çorbası uygulaması":["Meyane malzemelerini listeler","Çorba aşamalarını sıralar","Kıvamı örnek görselle karşılaştırır"],
"Mevsim salatası sos emülsiyonu ve temel yumurta pişirme":["Mevsim ürünlerini seçer","Sos bileşenlerini eşler","Sunumu ölçütlere göre düzenler"],
"Standart kuver açma ve güvenli tepsi taşıma":["Kuver parçalarını tanır","Şablona göre yerleştirir","Boş tepsiyle servis provası yapar"],
"Gıda atığı ayrıştırma ve porsiyon kontrolü":["Artıkları sınıflandırır","Porsiyonu standartla karşılaştırır","İsrafı azaltacak düzenleme önerir"],
"Maliyet ve gramaj içeren örnek reçete kartı yazma":["Reçete miktarlarını okur","Malzeme maliyetlerini hesaplar","Porsiyon başına tutarı bulur"],
"Koruyucu gözlük, iş ayakkabısı, saç/kıyafet ve tezgâh acil stop kuralları":["Donanımı tanır","Uygunsuz kıyafeti görselde bulur","Atölye hazırlık listesini tamamlar"],
"Çelik cetvel ve 0,05 mm sürmeli kumpas ile dış/iç/derinlik ölçümü":["Cetvelde ölçüyü okur","Kumpas çiziminde çakışan çizgiyi bulur","İki ölçümün hassasiyetini karşılaştırır"],
"Kalın sürekli, kesik, eksen çizgisi ve 1:1 / 1:2 ölçek kavramı":["Çizgi türlerini ayırır","Çizgiyi işleviyle eşler","Parça görünüşünde uygun çizgiyi kullanır"],
"Basit prizmatik parçanın ön, üst ve sol yan görünüşlerini çizme":["Ön yüzü seçer","Üst görünüşü izdüşümle çizer","Yan görünüşü hizalar"],
"Ölçü çizgisi, oklar ve milimetre cinsinden ölçülendirme":["Ölçü alınacak kenarı bulur","Ölçü çizgisi ve okları çizer","Değeri milimetre cinsinden yazar"],
"Çizecek, gönye ve nokta zımbası ile sac/lama üzerine ölçü aktarma":["Markalama araçlarını eşler","Çizimde referans kenarı seçer","Model üzerinde merkezleri işaretler"],
"Mengene bağlama, el testeresiyle kesme ve düzlem eğeleme":["Bağlama noktalarını gösterir","İşlem kartlarını sıralar","Örnek yüzeyi ölçüte göre inceler"],
"Parça bağlama, devir seçimi ve güvenli delik delme":["Parça sabitleme hatasını tanır","Verilen tablodan örnek değer okur","Sanal işlem öncesi listeyi kontrol eder"],
"Civata, somun, rondela, pim ve anahtar numaralarını tanıma":["Bağlantı elemanlarını adlandırır","Araçları elemanlarla eşler","Montaj resminde yerlerini gösterir"],
"Çelik, alüminyum, bakır ve plastik malzemelerin temel özellikleri":["Malzeme örneklerini tanır","Özelliklerini tabloda karşılaştırır","Ürüne uygun malzemeyi gerekçelendirir"],
"Çalışma sonrası talaş temizliği (fırça ile) ve el aleti bakımı":["Artık türünü tanır","Temizlik aracını görselden seçer","Teslim kontrol formunu doldurur"],
"Teknik resme uygun anahtarlık/gönye benzeri bitmiş parça üretimi":["Resimde ölçüleri bulur","Üretim sırasını planlar","Örnek ürünü çizime göre değerlendirir"],
"Tıbbi atık ayrıştırma, el hijyeni ve eldiven giyme-çıkarma":["Atık görsellerini ayırır","Kurum panosunda karşılıklarını bulur","Hijyen kontrol kartını tamamlar"],
"Maske, eldiven, önlük ve gözlük takma-çıkarma sırası":["Donanım parçalarını adlandırır","Eğitim kartlarını yönergeye göre sıralar","Simülasyonda eksik adımı işaretler"],
"Sık kullanılan anatomik yön, organ ve durum terimleri":["Yön terimlerini eşler","Organı modelde gösterir","Organı ilgili sistemle ilişkilendirir"],
"Dijital termometre ile ateş ve radiyal arterden nabız ölçümü":["Ölçüm araçlarını tanır","Örnek değerleri birimle eşler","Simülasyon sonuçlarını forma geçirir"],
"Solunum sayma ve tansiyon ölçüm hazırlığı":["Gözlem kartını okur","Ölçüm hazırlıklarını listeler","Örnek kayıtta eksik alanı gösterir"],
"Kendini tanıtma, mahremiyet (paravan) ve empatik iletişim":["Kendini tanıtır","İzin istemeyi canlandırır","Mahremiyet düzenini makette gösterir"],
"Boş hasta yatağını hijyenik ve kırışıksız düzenleme":["Temiz malzemeleri seçer","Boş eğitim yatağını düzenler","Kırışıklıkları kontrol eder"],
"Fowler, supine ve yan yatış pozisyonları ve vücut mekaniği":["Pozisyon kartlarını tanır","Adları model görselleriyle eşler","Üç görsel arasındaki farkı belirtir"],
"Olay yeri güvenliği, 112 arama ve ABC değerlendirmesi":["Ortam riskini örnekte bulur","Temsili çağrıda konumu bildirir","Ders kartında değerlendirme sırasını gösterir"],
"Dış kanamada baskı uygulama ve hafif yanıkta soğutma":["Örnek olayları ayırır","Yardım çağrısını canlandırır","Eğitmenin modelinde işlem sırasını izler"],
"Hasta bilgilerinin gizliliği ve mesleki sorumluluk sınırları":["Özel bilgileri işaretler","Yetkili rolü belirler","Örnek sunumdan tanımlayıcı bilgiyi çıkarır"],
"Temel sağlık uygulamaları dönem özeti":["Uygulama başlıklarını sıralar","Her beceriye bir kanıt seçer","Dönem özetini sunar"],
"Yasaklayıcı, uyarıcı, emredici ve acil çıkış levhalarını okuma":["Levha biçimlerini ayırır","Dört türü adlandırır","Levhayla uygun davranışı eşler"],
"Yapılacak işe uygun gözlük, eldiven, kulaklık, önlük seçimi":["İş kartını okur","Gerekli donanımı seçer","Seçimini riskle ilişkilendirir"],
"Acil stop butonu, yangın söndürücü yeri ve toplanma alanı":["Acil durdurma simgesini tanır","Söndürücüyü planda gösterir","Çıkış yolunu krokide izler"],
"Görsel işlem sırası kartıyla 4-5 adımlı atölye görevi yürütme":["Başlangıç kartını bulur","Ara adımları sıralar","Beş aşamayı görselle tamamlar"],
"Kesici/sıcak aletleri güvenli taşıma ve iş sonunda yerine koyma":["Riskli aracı tanır","Taşıma görsellerini karşılaştırır","Güvenli teslimi maketle gösterir"],
"Atölyeye zamanında başlama, mola süresi ve görev teslimi":["Başlangıç saatini okur","Mola süresini izler","Zamanında işe döner"],
"Takıldığında veya güvenlik riski gördüğünde uygun dille destek isteme":["Sorunu işaretler","Sorumluyu seçer","Yardım talebini açıkça iletir"],
"Atölye istasyonunda arkadaşıyla araç paylaşma ve sıra bekleme":["Aracın sırasını belirler","Arkadaşından izin ister","Kullanım sonrası aracı teslim eder"],
"Bitirdiği işi basit kontrol listesiyle gözden geçirme":["Ürün ölçütünü gösterir","Listeye göre denetler","Eksik adımı düzeltir"],
"Usta öğretici, müşteri veya ekip arkadaşıyla saygılı iletişim":["Kişiye uygun hitap seçer","İsteğini açıklar","Yanıtı dinleyip teyit eder"],
"İşletmede devam, kıyafet, gizlilik ve güvenlik kuralları":["Devam çizelgesini okur","Kıyafet kuralını eşler","Gizlilik gerektiren durumu örnekler"],
"Kendi beceri ve ilgi alanlarını tanıyan kısa mesleki profil":["İlgi alanını belirtir","Becerisine örnek verir","Uygun görevi gerekçeyle seçer"],
"Eşdeğer direnç hesaplama ve düğüm akımı ölçümü":["Bağlantı türünü belirler","Eşdeğer direnci hesaplar","Düğümdeki akım toplamlarını karşılaştırır"],
"Kapalı çevrede gerilim toplamı ve düğümde akım dengesi":["Kapalı yolu çizer","Gerilim yönlerini işaretler","Çevre toplamını doğrular"],
"Frekans, periyot, etkin değer ve şehir şebekesi (230V/50Hz)":["Periyodu grafikte gösterir","Frekansı hesaplar","Etkin değerle tepe değerini ayırır"],
"Düşürücü trafo, köprü diyot ve filtre kondansatörü":["Devre bloklarını tanır","İşlevlerine göre sıralar","Sanal çıkış grafiklerini karşılaştırır"],
"NPN transistör ile küçük akımla LED/röle sürme":["Transistör uçlarını şemada gösterir","Kontrol girişini bulur","Sanal yükün tepkisini kaydeder"],
"Işık veya sıcaklığa duyarlı otomatik LED/uyarı devresi":["Algılanan büyüklüğü seçer","Giriş ve çıkışı eşler","Modelin iki koşuldaki tepkisini sınar"],
"İki lambalı komütatör ve iki noktadan kumandalı vaviyen devresi":["Anahtar türlerini ayırır","Lamba yollarını şemada izler","Sanal anahtar konumlarını karşılaştırır"],
"RCD (30 mA) çalışma prensibi ve sigorta seçimi":["Koruma simgelerini gösterir","İşlev kartlarını eşler","İki koruma elemanının farkını açıklar"],
"Temel gerilim-zaman ekseni okuma":["Zaman eksenini bulur","Gerilim ölçeğini okur","Seçilen andaki değeri belirtir"],
"P=V·I formülü ile cihaz gücü ve kWh tüketimi":["Gerilim ve akımı okur","Gücü watt olarak hesaplar","Verilen sürede tüketimi kilovatsaatle ifade eder"],
"Malzeme yerleşimi, lehimleme ve kısa devre kontrolü":["Yerleşim çizimini okur","Lehim örneklerini karşılaştırır","Şemada istenmeyen birleşmeyi gösterir"],
"Klemens sıkılığı, etiketleme ve temrin dosyası":["Klemens etiketini bulur","Örnek kontrol sonucunu okur","Temrin dosyasına işleyip sunar"],
"Yeni firma kartı, mali yıl ve dönem parametreleri tanımlama":["Kurgusal firma kartını açar","Mali yılı seçer","Dönem bilgilerini doğrular"],
"Stok kodu, birim, KDV oranı ve alış-satış fiyatı tanımlama":["Stok kodu oluşturur","Birim ve örnek oranı girer","Alış ve satış alanlarını kontrol eder"],
"Alıcı ve satıcı cari kartlarını vergi/TC bilgisiyle oluşturma":["Alıcıyla satıcıyı ayırır","Örnek cari kart düzenler","Kartı kurgusal belgeyle karşılaştırır"],
"Program üzerinden KDV'li alış/satış faturası kesme ve kontrol":["Fatura yönünü seçer","Örnek kalemleri girer","Vergili toplamı doğrular"],
"Tahsilat, tediye makbuzu ve havale/EFT fişleri":["Ödeme yönünü belirler","Makbuz türünü seçer","Örnek banka hareketini eşler"],
"Alınan çek girişi, bankaya tahsile verme ve vade takibi":["Çek bilgilerini okur","Tahsil aşamasını işaretler","Deneme hesabındaki durumu izler"],
"Fatura ve kasa kayıtlarının yevmiye fişine aktarımı":["Kaynak belgeyi seçer","Yevmiye taslağını oluşturur","Kasa hareketiyle kaydı karşılaştırır"],
"Brüt ücret, SGK işçi payı ve net ücret bileşenleri":["Örnek brüt ücreti bulur","Verilen kesintileri toplar","Net tutarı bordroyla karşılaştırır"],
"Elektronik belge portalı ve iptal/itiraz süreleri":["Örnek portalda belgeyi bulur","İptal ve itirazı ayırır","Durum bilgisini örnek forma yazar"],
"Programdan mizan ve cari ekstre PDF/Excel raporu alma":["Rapor dönemini seçer","Mizan ve ekstre oluşturur","Dışa aktarılan dosyayı kontrol eder"],
"Düzenli veritabanı yedekleme ve şifre güvenliği":["Yedekleme zamanını belirler","Erişim yetkisini kontrol eder","Örnek yedeğin açıldığını doğrular"],
"10 hareketlik örnek şirket dönem uygulaması":["Deneme şirketini seçer","On hareketi sırayla işler","Dönem raporuyla toplamları karşılaştırır"],
"Oyun türleri (yapı-inşa, dramatik, kurallı, hareket) ve yaş uyumu":["Oyun örneklerini adlandırır","Türlerine göre gruplar","Bir oyunu gelişim amacıyla eşler"],
"CE işareti, boğulma silindiri, keskin kenar ve boya güvenliği":["Ürün işaretini bulur","Küçük parça ve kenar riskini gösterir","Uygun olmayan görseli gerekçeyle ayırır"],
"Geri dönüştürülebilir malzemelerle renk/şekil eşleştirme materyali":["Malzemeyi seçer","Renk eşleme örneği hazırlar","Materyali oyunla dener"],
"Mandallama, bağcık, düğme ve dokunsal doku kartları":["İnce motor görevini seçer","Pano düzenini çizer","Parçaları işlevine göre yerleştirir"],
"Parmak/el kuklası yapımı ve kısa eğitsel öykü canlandırması":["Kukla karakterini tasarlar","Kuklayı tamamlar","Kısa eğitsel sahne canlandırır"],
"Basit ritim aracı yapımı ve tempo-hareket oyunu":["Malzemeyi sesle eşler","Ritim aracı modeli oluşturur","İki tempoda hareketle eşlik eder"],
"Kural uyarlamalı hareket ve grup oyunları yönetme":["Hareket kuralını açıklar","Katılım engelini belirler","Uyarlanmış oyunu grupla dener"],
"Isınma, canlandırma ve değerlendirme basamakları":["Isınma etkinliği seçer","Sahneyi canlandırır","Gruba değerlendirme sorusu yöneltir"],
"Görsel ipucu, süre ve materyal büyüklüğü uyarlamaları":["Destek gereksinimini belirler","Görsel veya süreyi uyarlar","Materyal boyutunu denemeyle değerlendirir"],
"Öğrenme merkezleri (blok, kitap, sanat, dramatik oyun) yerleşimi":["Merkezleri adlandırır","Malzemeleri merkezlerle eşler","Sınıf krokisine yerleştirir"],
"Çocuğun oyunda paylaşma, kural ve dil becerisini gözleme":["Paylaşma örneğini kaydeder","Kurala ilişkin davranışı betimler","Dil örneğini yorum eklemeden yazar"],
"Dönem boyunca üretilen materyallerin kullanım kılavuzu":["Ürünleri sınıflandırır","Kullanım kartı hazırlar","Materyal dosyasını sunar"],
"Tencere yemekleri, kavurma, buğulama ve baharat dengesi":["Yöntem kartlarını ayırır","Yemekleri yöntemle eşler","İki tekniğin sonucunu karşılaştırır"],
"Pirinç/bulgur su oranı, demlendirme ve al dente makarna":["Reçetede oranı bulur","Porsiyona göre miktarı hesaplar","Demlenme süresini plana işler"],
"Mayalı/mayasız hamur yoğurma, dinlendirme ve pişirme":["Hamur türünü belirler","Yoğurma ve dinlendirmeyi sıralar","Örnek dokuları karşılaştırır"],
"İç sıcaklık (≥74°C), marinasyon ve çapraz bulaşma önleme":["Reçetede kontrol ölçütünü bulur","Örnek sıcaklık kaydını karşılaştırır","Bulaşma riskini sorumluya bildirir"],
"Islatma, haşlama ve besin değeri koruma teknikleri":["Ürünü tanır","Hazırlık adımlarını sıralar","İki yöntemi besin kaybı açısından karşılaştırır"],
"Sütlü tatlılarda kıvam bağlama ve şerbet sıcaklığı dengesi":["Kıvam bileşenini seçer","Şeker miktarını hesaplar","Örnek kıvamı tarifle karşılaştırır"],
"Beşamel, domates sosu ve temel marinatlar":["Sos malzemelerini ayırır","Teknikleri kullanım amacıyla eşler","Yemeğe uygun sosu gerekçelendirir"],
"Sıcaklık koruma, tabak kenarı temizliği ve renk dengesi":["Servis sıcaklığı kaydını okur","Tabak kenarını kontrol eder","Sunumu ölçütle değerlendirir"],
"Glutensiz, laktozsuz veya tuzsuz yemek uyarlaması":["Özel gereksinimi kartta bulur","Etikette ilgili bileşeni gösterir","Örnek menü değişikliğini öğretmene sunar"],
"Mise en place (ön hazırlık) düzeni kurma":["İş sırasını planlar","Malzemeleri ölçer","İstasyonu kullanım sırasına dizer"],
"Basit reçete maliyeti ve sebze fire oranı":["Alınan miktarı kaydeder","Fire yüzdesini hesaplar","Kullanılabilir miktarın maliyetini bulur"],
"Çorba + ana yemek + yardımcı yemek koordineli hazırlama":["Üç yemeği seçer","Hazırlık süresini planlar","Servis sırasını çizelgede gösterir"],
"Çizgi, daire, kırpma (trim) ve katman (layer) kullanımı":["Katman açar","Çizgi ve daire oluşturur","Fazlalığı kırparak profili kapatır"],
"Ölçü stili oluşturma ve teknik resim anteti doldurma":["Ölçü stilini seçer","Görünüşe ölçü ekler","Çıktıyı teknik ölçütlerle denetler"],
"Extrude (katılaştırma), delik açma ve pah/radyüs ekleme":["Kapalı kesit çizer","Katı modele dönüştürür","Delik konumunu modelde doğrular"],
"Ayna anahtarı güvenliği, punta ayarı ve devir hesabı":["Şemada ayna ve puntayı bulur","Riskli durumu görselde gösterir","Simülasyon öncesi kontrol listesini tamamlar"],
"Kaba ve ince paso alma, kumpasla çap kontrolü":["Kaba ve ince işlemi ayırır","Örnek çapı okur","Ölçüyü çizimle karşılaştırır"],
"Mengene paralellik kontrolü ve düzlem yüzey frezeleme":["Paralellik işaretini tanır","Ölçüm sonuçlarını karşılaştırır","Modelde işlenecek düzlemi gösterir"],
"HSS/karbür uç tanıma ve doğru kesme hızı bilinci":["Uç türlerini ayırır","Malzemeyi tabloda bulur","Örnek seçimini tabloyla gerekçelendirir"],
"0,01 mm dış çap mikrometresi ile hassas ölçüm":["Ana ölçeği okur","Tambur değerini ekler","Çapı yüzde bir milimetre duyarlılıkla kaydeder"],
"Alt-üst sapma ve geçme kavramı":["Anma ölçüsünü bulur","Sınır ölçülerini hesaplar","Geçme türünü örnekle eşler"],
"X, Y, Z koordinat eksenleri ve temel G00/G01 kodları":["Üç ekseni tanır","Koordinatları okur","Sanal düzende hedef noktayı gösterir"],
"Kızak temizliği, yağ seviyesi ve kanca ile talaş uzaklaştırma":["Bakım noktalarını işaretler","Örnek seviye kaydını okur","Bakım formuna eksikliği yazar"],
"Çizimi yapılan kademeli mil/burç parçasının üretimi":["Kademeleri çizimde gösterir","Sanal işlem planı hazırlar","Son ölçüleri resimle karşılaştırır"],
"Kontaktör, termik röle, start-stop butonu ve sinyal lambası":["Kumanda elemanlarını tanır","Simgeleri işlevlerle eşler","Şemada başlatma ve durdurmayı gösterir"],
"Kontaktör mühürleme kumanda devresini pano üzerinde kurma":["Yardımcı kontağı bulur","Mühürleme yolunu çizer","Sanal devrede durum değişimini izler"],
"İleri-geri kumanda devresinde elektriksel kilitleme":["Yön komutlarını ayırır","Kilitleme kontağını işaretler","Simülasyonda çakışan komutları değerlendirir"],
"Düz ve ters zaman rölesiyle gecikmeli çalıştırma":["Zaman rölesi türünü seçer","Gecikmeyi grafikte gösterir","İki zaman çizelgesini karşılaştırır"],
"PLC besleme, dijital giriş (I) ve çıkış (Q) uçları":["Besleme bölümünü gösterir","Giriş ve çıkışı ayırır","Örnek adres tablosu oluşturur"],
"VE, VEYA, DEĞİL ve mühürleme mantığını Ladder ile yazma":["Mantık işlemlerini ayırır","Doğruluk tablosunu doldurur","Sanal mühürleme durumunu açıklar"],
"Konveyör veya paket sayma otomasyon senaryosu":["Sayılacak olayı tanımlar","Hedef sayıyı modele girer","Sanal sayaçla paket sayısını karşılaştırır"],
"Endüktif, kapasitif ve optik sensörlerin algılama ilkeleri":["Sensörleri görselden tanır","Örnek nesnelerle eşler","Seçim gerekçesini açıklar"],
"Kablo yüksüğü sıkma, ray montajı ve klemens numaralama":["Montaj parçalarını tanır","Ray yerleşimini makette gösterir","Etiketleri çizimle eşler"],
"Termik atması, gevşek klemens ve sensör arızası bulma":["Arıza belirtisini okur","Olası nedeni örnekle eşler","Bulgu kartını sorumluya iletir"],
"Aşırı akım koruması ve acil stop güvenlik devresi":["Koruma türlerini ayırır","Acil durdurmayı şemada bulur","Örnek kontrol kaydını yorumlar"],
"Pano + PLC ile çalışan otomatik sistem uygulaması":["Giriş çıkış listesini hazırlar","Sanal sistemi örnek senaryoda sınar","Sonucu proje dosyasına işler"],
"Anonim ve limited şirketlerde sermaye taahhüt ve yerine getirme":["Şirket türlerini ayırır","Örnek ortak paylarını hesaplar","Sermaye kaydını paylarla karşılaştırır"],
"Dönem net kârı ve yasal yedek ayırma temel kaydı":["Net kârı tabloda bulur","Verilen oranla yedeği hesaplar","Kalan tutarı gösterir"],
"710 Direkt İlk Madde, 720 Direkt İşçilik, 730 Genel Üretim Giderleri":["Üretim giderlerini tanır","Hesap koduyla eşler","Maliyet tablosunda gruplar"],
"İlk giren ilk çıkar ve ağırlıklı ortalama birim maliyet":["Stok girişlerini sıralar","İki yöntemle maliyet hesaplar","Sonuç farkını açıklar"],
"151 Yarı Mamuller → 152 Mamuller → 620 SMM akışı":["Üretim aşamasını belirler","Hesap geçişlerini şemaya işler","Satış maliyetini kayıttan izler"],
"Normal amortisman yöntemi ve 257 Birikmiş Amortisman":["Örnek varlık bedelini bulur","Verilen süreyle yıllık payı hesaplar","Birikmiş tutarı hesaba aktarır"],
"191 İndirilecek KDV ve 391 Hesaplanan KDV ay sonu mahsubu":["Vergi hesaplarını ayırır","Dönem toplamlarını karşılaştırır","Örnek mahsup kaydını dengeler"],
"Brüt satış kârı, faaliyet kârı ve dönem kârı hesaplama":["Satış kârını bulur","Faaliyet giderlerini ayırır","Üç kâr düzeyini karşılaştırır"],
"KDV, Muhtasar-Prim Hizmet ve Geçici Vergi dönemleri":["Beyanname adlarını tanır","Örnek belgeleri türlerle eşler","Dönemleri verilen takvimde gösterir"],
"Cari oran ve kârlılık yorumlama":["Dönen varlıkları bulur","Örnek cari oranı hesaplar","Kârlılık göstergesiyle farkını açıklar"],
"e-Defter beratı ve belge saklama (5/10 yıl) kuralları":["Berat dosyasını tanır","Örnek arşivi döneme ayırır","Saklama süresini verilen kaynaktan bulur"],
"Üretim, satış, KDV tahakkuku ve gelir tablosu bütün uygulaması":["Üretim maliyetini kaydeder","Satış ve vergi hareketlerini işler","Gelir tablosunu kayıtla karşılaştırır"],
"MEB Özel Eğitim Hizmetleri Yönetmeliği ve kapsayıcı dil":["Örnek mevzuat başlığını bulur","Destek türlerini ayırır","Senaryodaki eğitim ihtiyacıyla eşler"],
"Erken belirtiler ve sınıf içi destekleyici materyaller":["Gözlenebilir davranışı tanımlar","Katılım engelini belirtir","Sınıf içi destek önerir"],
"Kısa görev bölme, görsel zamanlayıcı ve hareket molası":["Görevi küçük adımlara böler","Görsel süre göstergesi ekler","Adım tamamlanmasını kaydeder"],
"Görsel program, geçiş uyarısı ve duyusal hassasiyet":["Günlük görsel sıra hazırlar","Geçiş işaretini gösterir","Duyusal ihtiyaca göre ortamı düzenler"],
"Bekleme süresi, doğru model olma ve alternatif iletişim (PECS)":["Yanıt için bekler","Kısa ifade modeli sunar","Örnek iletişimi sırayla sürdürür"],
"Yüz yüze konuşma, aydınlatma, büyük punto ve dokunsal ipucu":["İletişim konumunu ayarlar","Aydınlatmayı kontrol eder","Materyali erişilebilir biçime uyarlar"],
"BEP hedeflerini günlük etkinliğe entegre etme":["Plan hedefini seçer","Etkinlikte fırsatı belirler","Hedef davranışı gözlem formuna işler"],
"Öncül-davranış-sonuç (ABC) gözlemi ve pekiştirme":["Öncesindeki olayı kaydeder","Davranışı nesnel betimler","Sonrasındaki olayı ayrı yazar"],
"Farklılıklara saygı temalı hikâye ve ortak oyun":["Öyküde farklılığı bulur","Kapsayıcı söz önerir","Öyküyü grupla canlandırır"],
"Tanı koymadan nesnel gözlem paylaşımı ve gizlilik":["Gözlem ve yorumu ayırır","Davranış örneğini yazar","Aileyle paylaşımı prova eder"],
"Bireysel ihtiyaca uygun uyarlanmış öğretim materyali":["Bireysel ihtiyacı belirtir","Materyali uyarlar","Katılımı örnek ölçütle değerlendirir"],
"BEP uyumlu 2 etkinlik planı ve gözlem özeti":["İki etkinliğe hedef seçer","Destek basamaklarını planlar","Her etkinlik için gözlem kaydı düzenler"],
"Lifte alma, takozlama, egzoz tahliyesi ve akü güvenliği":["Atölye risklerini görselde bulur","Koruyucu sistemleri eşler","Modelde eksik önlemi bildirir"],
"4 zamanlı (emme, sıkıştırma, iş, egzoz) çevrim ve temel parçalar":["Dört zamanı adlandırır","Şemaları sıraya dizer","Piston hareketini modelde gösterir"],
"Motor yağı seviyesi, hava/yağ/polen filtresi değişim adımları":["Filtreleri tanır","Örnek seviye göstergesini okur","Bakım formuna sonucu yazar"],
"Radyatör, antifriz ölçümü, termostat ve kayış gerginliği":["Soğutma parçalarını gösterir","Parçaları işlevlerine bağlar","Örnek ölçüm raporunu yorumlar"],
"Multimetre ile akü durgun (12.6V) ve şarj (14.2V) gerilimi":["Akü simgesini tanır","İki örnek gerilimi okur","Değerleri servis verisiyle karşılaştırır"],
"Balata kalınlığı, disk yüzeyi ve fren hidroliği seviyesi":["Fren elemanlarını tanır","Örnek ölçüyü servis sınırıyla karşılaştırır","Bulgu raporunu düzenler"],
"Diş derinliği (≥1.6 mm), hava basıncı ve bijon torklama":["Lastik üzerindeki işaretleri okur","Örnek basınç ve derinliği kaydeder","Verilen ölçütle farkı gösterir"],
"Turuncu yüksek gerilim kabloları ve yetkisiz müdahale yasağı":["Yüksek gerilim uyarısını tanır","Görselde sınırı işaretler","Yetkiliye haber vermeyi canlandırır"],
"Teşhis cihazı bağlama ve temel P-kodlarını yorumlama":["Örnek raporda kodu bulur","Kodu açıklama tablosuyla eşler","Sonucu servis formunda belirtir"],
"Lokma/tork takımı düzeni ve atık yağ toplama kabı":["Takımları türlerine ayırır","Eksik parçayı saptar","Atık yağ alanını planda gösterir"],
"Yapılan bakım işlemlerini standart iş emrine kaydetme":["İş emri alanlarını tanır","Örnek bakım kaydını yazar","Teslim bilgilerini kontrol eder"],
"Tam bakım kontrol listesi ve ölçüm raporu":["Listeyi bölümlere ayırır","Örnek ölçümleri aktarır","Eksikleri işaretleyip raporu sunar"],
"Vergi mükellefi, matrah, tarh ve tahsil aşamaları":["Mükellef alanını bulur","Matrahı örnekte gösterir","Vergi işlemlerini verilen sıraya dizer"],
"Brüt ücret, SGK, işsizlik, damga/gelir vergisi istisnası":["Brüt ücreti okur","Örnek kesintileri gruplar","Net tutarla farkı doğrular"],
"Bildirge süreleri ve temel işten çıkış kodları":["Bildirim türünü seçer","Tarihi örnek takvimde bulur","Çıkış bildirimi alanlarını eşler"],
"Stopaj (kira/serbest meslek) ve SGK prim bildirimi":["Kesinti türlerini ayırır","Örnek tutarları ilgili alanlara yazar","Toplamı bordroyla karşılaştırır"],
"Matrah, hesaplanan KDV, indirilecek KDV ve devreden KDV":["Matrahı bulur","İki vergi tutarını ayırır","Örnek dönem farkını hesaplar"],
"Hak kazanma koşulları ve hizmet süresi hesabı":["Koşulları örnek metinde bulur","Hizmet süresini hesaplar","Kurgusal durumu ölçütlerle karşılaştırır"],
"Aylık/3 aylık berat yükleme takvimi ve yedekleme":["Yükleme dönemini belirler","Takvimde ilgili günü gösterir","Örnek alındıyı arşivle eşler"],
"Fiili sayım, kasa/stok farkı ve kapanış yevmiye kaydı":["Fiilî sayımı kaydeder","Kayıtlı miktarla karşılaştırır","Kapanış farkını raporlar"],
"Bilanço ve gelir tablosunun yönetim özetine dönüştürülmesi":["İki tabloyu ayırır","Yönetim sorusuna uygun kalemi bulur","Dönem değişimini özetler"],
"Müşteri/mükellef gizliliği ve belge teslim tutanağı":["Gizli belgeyi tanır","Paylaşım kapsamını belirler","Örnek belgeyi maskeler"],
"Yıl sonu devir ve yeni yıl açılış fişi oluşturma":["Kapanış bakiyelerini bulur","Devir tablosunu düzenler","Açılış fişiyle eşleştirir"],
"Belge, bordro, KDV ve dönem sonu özet uygulaması":["Örnek belgeleri gruplar","Bordro ve vergi toplamlarını denetler","Dönem sonu özetini sunar"],
"Kilitleme-Etiketleme (LOTO) ve enerjisiz çalışma doğrulaması":["Enerji kaynağını şemada bulur","Kilit ve etiketi tanır","Yetki sınırını örnek olayla açıklar"],
"Güç diyotu, tristör, triyak ve MOSFET temel kullanım alanları":["Dört elemanı tanır","Devre simgeleriyle eşler","İşlev farklarını tabloda belirtir"],
"Frekans dönüştürücü temel parametreleri (kalkış/duruş rampası)":["Parametre adlarını okur","Birimleri alanlarla eşler","Sanal ekran değerlerini örnekle karşılaştırır"],
"Güneş paneli, şarj kontrol cihazı ve akü bağlantısı":["Panel ve denetleyiciyi gösterir","Blokları işlevlerine göre dizer","Modelde enerji akışını açıklar"],
"Kesintisiz güç kaynağı çalışma ilkesi ve akü sağlığı testi":["Güç kaynağı bloklarını tanır","Kesinti durumunu grafikte bulur","Örnek çalışma süresini yorumlar"],
"Aktif/reaktif güç ve güç faktörü (cos φ) kavramı":["Güç türlerini ayırır","Örnek güç üçgenini okur","Güç faktörünü verilerden hesaplar"],
"İzolasyon, süreklilik ve topraklama hattı kontrolü":["Ölçüm türlerini tanır","Rapor alanlarını birimlerle eşler","Örnek sonuçları ölçütle karşılaştırır"],
"Tek hat şeması, sigorta akımı ve kablo kesiti okuma":["Tek hat simgelerini okur","Hat etiketlerini tabloyla eşler","Örnek projede tutarsızlığı işaretler"],
"Termal ısınma belirtisi, gevşek klemens ve bakım formu":["Termal görselde farkı bulur","Gözlemi olası nedenden ayırır","Bulguyu yetkiliye raporlar"],
"Arıza tanımı, yapılan ölçüm ve değişen parça kaydı":["Arızayı kısa biçimde tanımlar","Örnek ölçümleri kaydeder","Parça bilgisini forma ekler"],
"Atık akü, floresan ve elektronik kartların güvenli ayrıştırılması":["Atıkları görsellerden ayırır","Toplama simgeleriyle eşler","Yetkili teslim yerini planda gösterir"],
"Şemaya uygun kumanda/sürücü bağlantısı ve güvenli test":["Şemadaki birimleri tanır","Sanal bağlantıyı projeyle karşılaştırır","Deneme sonuçlarını raporlar"],

"UTP kablo renk standardı (T568B) ve kablo test cihazı":["Renk çiftlerini tanır","Dizilimi şablonla karşılaştırır","Örnek test sonucunu yorumlar"],
"IPv4, alt ağ maskesi, varsayılan ağ geçidi ve ping testi":["Adres alanlarını ayırır","Ağ geçidini şemada gösterir","Örnek bağlantı sonucunu açıklar"],
"WPA3/WPA2 şifreleme, misafir ağı ve yönetici parolası":["Kablosuz koruma seçeneklerini tanır","Konuk erişimini ayırır","Yönetici hesabı için koruma önerir"],
"ipconfig, ping, tracert ve nslookup ile bağlantı teşhisi":["Belirtiyi tarif eder","Örnek tanı çıktısını ilgili araçla eşler","Bağlantı sorununu destek formuna yazar"],
"2FA/MFA, parola yöneticisi ve oltalama (phishing) tespiti":["Şüpheli mesaj belirtilerini gösterir","Parola yöneticisinin işlevini açıklar","İkinci doğrulama örneğini seçer"],
"3-2-1 yedekleme kuralı ve geri yükleme testi":["Kopyaları sayar","Ortamları planda gösterir","Deneme belgesinin geri yüklenmesini doğrular"],
"Kullanıcı yetki ayrımı (standart/yönetici) ve güvenlik duvarı":["Standart hesapla yönetici hesabını ayırır","İşe uygun yetkiyi seçer","Güvenlik duvarının rolünü açıklar"],
"Kişisel veri envanteri ve log güvenliği bilinci":["Örnek kişisel veriyi ayırır","Envantere amacını yazar","Kayıt örneğinde özel bilgiyi maskeler"],
"Dosya paylaşım izinleri ve temel barındırma kavramları":["Okuma ve düzenlemeyi ayırır","Göreve uygun izni seçer","Barındırma yerini şemada gösterir"],
"Cihaz listesi, IP tablosu ve port eşleştirme şeması":["Örnek cihaz etiketlerini okur","Verilen tabloyla cihazları eşler","Şemada bağlantı noktalarını gösterir"],
"RAM/disk kontrolü, termal bakım ve servis formu":["Bellek ve depolamayı ayırır","Bakım ihtiyacını örnek raporda bulur","Servis formunu tamamlar"],
"Küçük ofis ağı kurulumu ve güvenlik raporu":["Ofis gereksinimlerini listeler","Eğitim ortamında bağlantı planını kurar","Koruma tercihlerini raporlar"],

"Nesneleri renk, doku ve sesine göre betimleme":["Nesnenin rengini seçer","Dokusunu örnekle eşler","Çıkardığı sesi tarif eder"],
"Resimli kartlarda canlı ve cansız varlıkları gruplama":["Kartta canlıyı gösterir","Cansız bir örnek bulur","Kartları iki gruba ayırır"],
"Bitki ve hayvanların temel ihtiyaçlarını fark etme":["Bitkinin su ihtiyacını gösterir","Hayvanı besinle eşler","Ortak bir ihtiyacı belirtir"],
"Günlük hava durumunu görsel panoda işaretleme":["Pencereden gökyüzünü gözler","Uygun hava simgesini seçer","Simgeyi bugünün bölümüne asar"],
"Hava durumuna uygun giysi kartını seçme":["Hava kartını tanır","İki giysiden uygun olanı seçer","Seçimini hava durumuyla ilişkilendirir"],
"Sabah, öğle ve akşam etkinliklerini sıraya dizme":["Sabah etkinliğini bulur","Öğlen kartını araya koyar","Üç zamanı sırayla anlatır"],
"Beslenme ve uyku/dinlenme rutinini tanıma":["Öğün görselini seçer","Dinlenme zamanını gösterir","İki rutini günlük plana yerleştirir"],
"Sınıf ve oyun alanında temel güvenlik kuralları":["Oyun sınırını gösterir","Güvenli davranış kartını seçer","Sınıfta ve bahçede kuralı uygular"],
"Musluğu kapatma ve çöpünü uygun kutuya atma":["Açık musluğu fark eder","Kullandıktan sonra kapatır","Atığı uygun kutuya bırakır"],
"Temel meslekleri kullandıkları araçlarla eşleştirme":["Mesleği fotoğraftan tanır","Kullanılan aracı seçer","İki mesleğin araçlarını ayırır"],
"İki nesneyi ağır-hafif ve dolu-boş olarak karşılaştırma":["Dolu kabı gösterir","İki nesnenin ağırlığını karşılaştırır","Doluluk ve ağırlığı ayrı ifade eder"],
"Batma-yüzme veya renk karışımı gözlemi":["Suya bırakılacak nesneyi seçer","Batma veya yüzme tahmini yapar","Gözlemini resimle kaydeder"],
"El yıkama ve kurulamayı adım adım yapma":["El yıkama kartlarını sıralar","Sabunlayıp durular","Ellerini kurulayarak işlemi bitirir"],
"Tuvalet ihtiyacını zamanında bildirme ve temel hijyen":["Tuvalet simgesini gösterir","İhtiyacını sözle veya kartla bildirir","Ardından el temizliğini tamamlar"],
"Kâğıt mendil kullanma ve çöpe atma":["Mendili alır","Gerektiğinde kullanır","Kullanılan mendili çöpe atar"],
"Kaşık-çatal ve bardakla bağımsız beslenme":["Uygun aracı seçer","Kaşık veya çatalla yer","Bardağından bağımsız içer"],
"Oyun bitiminde oyuncakları kutusuna toplama":["Oyunun bittiğini işaretler","Oyuncakları kutularla eşler","Kutuları rafa kaldırır"],
"Mont/ayakkabı giyme-çıkarma ve dolaba yerleştirme":["Kendi eşyasını bulur","Montunu giyip çıkarır","Mont ve ayakkabısını yerine koyar"],
"Büyük fermuar çekme ve büyük düğme ilikleme":["Fermuar ucunu kavrar","Fermuarı yukarı çeker","Büyük düğmeyi ilikten geçirir"],
"Ayna karşısında diş fırçalama basamaklarını izleme":["Görsel sırayı izler","Modelde fırçalamayı gösterir","Aynada sırayı takip eder"],
"Mandal takıp çıkarma ve kavanoz kapağı açma-kapama":["Mandalı açar","Takıp çıkarır","Kapağı çevirerek açıp kapatır"],
"Oyun hamuru, boncuk dizme ve güvenli makasla kesme":["Hamuru şekillendirir","Büyük boncukları dizer","Gözetimle güvenli makas kullanır"],
"Denge çizgisinde yürüme ve top yakalama":["Çizgide ilerler","Bitişte dengede durur","Gelen yumuşak topu yakalar"],
"Çift ayakla öne sıçrama ve merdiven inip çıkma":["İki ayakla öne sıçrar","Destekle basamak çıkar","Destekle basamak iner"],
"Geliş-gidişte dönüp bakarak selamlaşma":["Selama yönelir","Söz veya işaretle selam verir","Ayrılırken vedalaşır"],
"Mutlu, üzgün, kızgın, korkmuş yüz ifadelerini tanıma":["İki yüz ifadesini ayırır","Duyguyu kartla eşler","Dört ifadeyi karışık sırada gösterir"],
"Duygu panosundan kendi duygusunu seçip söyleme":["Panodaki yüzleri inceler","Duygusuna yakın kartı seçer","Seçimini söyler veya gösterir"],
"Etkinlikler arası geçişi sakin tamamlama":["Bitiş işaretini tanır","İlk etkinliği toplar","Sıradaki etkinliğe geçer"],
"Zorlandığında ağlamak yerine yardım/mola isteme":["Zorlandığını işaret eder","Yardım ve molayı ayırır","İhtiyacına uygun istekte bulunur"],
"Öfke/hayal kırıklığında nefes veya sakin köşe kullanma":["Rahatsızlığını belirtir","Sakinleşme yolunu seçer","Seçtiği yolu destekle dener"],
"Temel görsel sınıf kurallarına uyma":["Kural görselini bulur","Uygun davranışı taklit eder","Etkinlik sırasında uygular"],
"Oyunda sırasını bekleme ve araç paylaşma":["Sıra kartını izler","Oyuncağı arkadaşına verir","Sırası geldiğinde geri alır"],
"1 akranla aynı yapım setini 5 dakika paylaşarak oynama":["Ortak parçaları seçer","Arkadaşıyla sırayla parça ekler","Beş dakika birlikte yapı kurar"],
"Sabah çemberi ve ortak oyuna 5–8 dk katılma":["Çembere katılır","Bir oyun sırası alır","Beş dakika ortak etkinliği sürdürür"],
"Üzgün veya zorlanan karakterin duygusunu ve çözümünü söyleme":["Öyküdeki sorunu gösterir","Karakterin duygusunu seçer","Yardım yolu önerir"],
"İstediği oyuncağı izin isteyerek veya değiş-tokuşla isteme":["Oyuncağı işaret eder","İzin ister","Yanıta göre bekler veya takas önerir"],
"6 temel duyguyu (mutlu, üzgün, kızgın, korkmuş, şaşkın, sakin) tanıma":["İki duyguyu adlandırır","Dört duyguyu olayla eşler","Altı duyguyu görsellerde ayırır"],
"Ders ve etkinlik geçişlerine sakin uyum":["Geçiş işaretini tanır","Ders aracını kaldırır","Yeni etkinliğin aracını hazırlar"],
"Sınıfta konuşmak için el kaldırıp söz verilmesini bekleme":["El kaldırır","Söz verilmesini bekler","Konuyla ilgili görüşünü söyler"],
"Zorlandığında yardım veya mola kartı kullanma":["İki kartı ayırır","Uygun kartı seçer","Ders içinde kartla isteğini iletir"],
"Sabah karşılama ve teneffüste akranına selam verme":["Selamlaşma biçimi seçer","Sabah bir akranını selamlar","Teneffüste selamlaşmayı başlatır"],
"Akranla sırasını bekleme ve oyun kurallarına uyma":["Oyun sırasını belirler","Arkadaşının hamlesini bekler","Kuralına göre oynar"],
"Arkadaşının boya veya oyuncağını izin isteyerek alma":["Eşyanın sahibini belirler","Kullanmak için izin ister","İzin verilirse kullanıp iade eder"],
"Öfke/kaygı yükseldiğinde 1 sakinleşme tekniği":["Duygu düzeyini gösterir","Bir yöntem seçer","Uygulama sonrası düzeyi yeniden belirtir"],
"Yanlış yazdığında defteri yırtmadan silgiyle düzeltme":["Hatalı yeri bulur","Silgiyle düzeltir","Yeni yazımı örnekle kontrol eder"],
"Üzgün veya düşmüş arkadaşına uygun destek davranışı seçme":["Arkadaşının ihtiyacını sorar","Yardım teklif eder","Yanıta uygun destek verir"],
"Ben diliyle saygılı sınır koyma":["Rahatsız eden davranışı söyler","Kendi duygusunu açıklar","Sınırını saygılı bir cümleyle bildirir"],
"Okul içi güvenli yetişkin ağını tanıma":["Destek alacağı yetişkini gösterir","Nerede bulacağını söyler","Ulaşamazsa ikinci kişiyi seçer"],
"Öfke veya heyecan düzeyini 3 basamaklı termometrede gösterme":["Ölçekte düzeyleri ayırır","Kendi düzeyini gösterir","Olay sonrası değişimi işaretler"],
"İkili veya 4 kişilik oyunda kuralları bozmadan sırasını bekleme":["Kuralları arkadaşına anlatır","İkili oyunda sıra alır","Grup oyununda kuralı sürdürür"],
"Arkadaşı konuşurken yüzüne bakıp sözünü kesmeden dinleme":["Konuşana yönelir","Sözünü bitirmesini bekler","Duyduğunu kısaca tekrarlar"],
"İstemeden arkadaşını üzdüğünde özür dileyip telafi adımı seçme":["Davranışının etkisini belirtir","Özür diler","Uygun telafi davranışını gerçekleştirir"],
"Alay veya dışlama içeren davranışı doğru davranıştan ayırt etme":["Dışlama örneğini seçer","Kapsayıcı davranışı gösterir","Oyuna davet cümlesi kurar"],
"2 kişilik sınıf etkinliğinde kendi bölümünü tamamlayıp birleştirme":["İkili görevini belirler","Kendi bölümünü yapar","Parçaları arkadaşıyla birleştirir"],
"Öfke veya kaygı yükselirken bedenindeki 2 erken sinyali fark etme":["Duygusunu adlandırır","Bir bedensel işaret belirtir","İki erken işareti kartta gösterir"],
"Zorlandığında 2 tur 4-4-4 nefes alıp çalışmaya geri dönme":["Mola gereksinimini söyler","Rehberli nefes etkinliğine katılır","Hazır olduğunda görevine döner"],
"3–4 kişilik grup çalışmasında verilen rolü (yazıcı/sözcü/malzemeci) sürdürme":["Rol kartını seçer","Sorumluluğunu açıklar","Gruba yaptığı işi sunar"],
"Arkadaşının çalışması veya çabası hakkında 1 yapıcı cümle söyleme":["Arkadaşının çabasını fark eder","Somut örneği seçer","Destekleyici cümle kurar"],
"Alay veya dışlama karşısında 'Dur – Uzaklaş – Bildir' adımlarını uygulama":["Sınırını ifade eder","Ortamdan uzaklaşmayı canlandırır","Güvendiği yetişkine anlatır"],
"Kural ihlali sonrası bahaneye sığınmadan sorumluluğunu kabul etme":["İhlal edilen kuralı söyler","Kendi payını belirtir","Telafi için bir adım atar"],
"Yazılı veya tahtaya kalkma öncesi 2 sakinleştirici iç konuşma kullanma":["Gerginliğini işaretler","İki yöntemi prova eder","Etkinlik öncesi uygun olanı kullanır"],
"4 günlük olayda düşüncenin duyguyu ve davranışı nasıl etkilediğini gösterme":["Olayla düşünceyi ayırır","Duygu ve davranışı eşler","Dört olayın zincirini tamamlar"],
"Anlaşmazlıkta 2 tarafın da kabul edebileceği orta yol önerme":["İki isteği sıralar","Ortak noktayı bulur","Karşılıklı kabul gören çözümü seçer"],
"Çevrim içi oyun/mesajlarda kırıcı dile yanıt vermeyip yetişkine bildirme":["Kırıcı ifadeyi ayırır","Yanıt vermeden durur","Örnek mesaj için destek yolunu gösterir"],
"Güvensiz veya kural dışı arkadaş teklifini 3 farklı nazik/net yolla reddetme":["Uygunsuz teklifi tanır","Kısa bir ret cümlesi kurar","Üç senaryoda kararını sürdürür"],
"Dönemlik 1 akademik veya sosyal hedef belirleyip haftalık izleme":["Dönem hedefini yazar","İlk adımı tarihlendirir","İlerlemeyi çizelgede gösterir"],
"Yeni öğretmen ve sınıf ortamına uyum için 3 destek kaynağını belirleme":["Yeni ortamı tanıtır","Öğretmenine soru sorar","Bir akranıyla ortak etkinliğe katılır"],
"Güçlü yönlerini ve destek ihtiyacını ifade etme":["Başardığı bir işi gösterir","Zorlandığı adımı belirler","İhtiyaç duyduğu desteği söyler"],
"Gerginlik veya kaygı düzeyini 1–5 ölçeğinde fark edip 3. düzeyde mola seçme":["Ölçeğin uçlarını tanımlar","Gerginliğini puanlar","İki ölçüm arasındaki farkı açıklar"],
"Öfke/stres anında Dur–Nefes Al–Seç uygulaması":["Tepki öncesinde durur","Nefesine odaklanır","Uygun tepkiyi seçer"],
"Lakap takma veya dışlama karşısında 'Dur – Uzaklaş – Paylaş' adımlarını uygulama":["Lakap kullanımına sınır koyar","Güvenli alana geçer","Olayı yetişkine aktarır"],
"Grup çalışmasında sorumluluk paylaşımı":["Görevleri listeler","Paylaşımı grupla kararlaştırır","Kendi görevini tamamlar"],
"Grup tartışmasında katılmadığı bir görüşe kırmadan yanıt verme":["Karşı görüşü özetler","Katılmadığı noktayı söyler","Gerekçesini kişiyi kırmadan açıklar"],
"Suçlamadan Ben diliyle çözüm önerme":["Olayı yorum katmadan anlatır","Duygusunu ben diliyle aktarır","Çözüm önerir"],
"Sınav notu veya öğretmen düzeltmesi sonrası yapıcı 1 gelişim adımı seçme":["Düzeltme notunu okur","Geliştirilecek adımı seçer","İkinci denemede uygular"],
"Çevrim içi saygı ve mahremiyet kurallarına uyma":["Özel bilgiyi ayırır","Paylaşım izni sorar","Saygılı yanıt taslağı oluşturur"],
"Çevrim içi oyundan süre bitiminde tartışmasız çıkma planı oluşturma":["Bitiş alarmını kurar","Süre sonunda oyunu kapatır","Sonraki etkinliğe geçer"],
"Okul içi sosyal/kulüp etkinliğine katılım":["Kulüpleri listeler","Bir etkinliği takvime alır","Etkinlikte görev üstlenir"],
"Bedensel ve duygusal iniş çıkışları doğal karşılayıp sağlıklı baş etme yolu seçme":["Bir değişimi örnekler","Duygusunu adlandırır","Destek isteyebileceği kişiyi söyler"],
"Sınıf içi kışkırtma veya alay anında ilk 10 saniyede tepkisini erteleme":["Kışkırtıcı sözü tanır","On saniye beklemeyi prova eder","Yanıtını seçer"],
"Bir olayda iki farklı kişinin neden farklı hissettiğini 2 cümleyle açıklama":["İki karakteri ayırır","Her birinin duygusunu söyler","Farkı olayla ilişkilendirir"],
"Destekleyici arkadaşlık ile baskıcı/manipülatif arkadaşlık işaretlerini ayırma":["Destekleyici sözü gösterir","Baskı içeren davranışı ayırır","İki ilişkiyi gerekçeyle karşılaştırır"],
"Grup sohbetinde kırıcı paylaşım gördüğünde seyirci kalmayıp destek/bildirim seçme":["Kırıcı paylaşımı belirler","Mesajı yaymadan destek sunar","Uygun bildirim yolunu seçer"],
"Başarıyı başkasıyla değil kendi önceki sonucuyla karşılaştırıp 1 hedef yazma":["Önceki sonucunu bulur","Yeni sonucuyla karşılaştırır","Kendi gelişimine hedef koyar"],
"Sosyal medyadaki yapay görünüm baskısına karşı kendi 3 gerçek güçlü yönünü savunma":["Düzenlenmiş görseli inceler","Karşılaştırma baskısını açıklar","Görünüş dışı bir gücünü örnekler"],
"Akademik veya sosyal baskı hissettiğinde kendine uygun 2 sağlıklı gevşeme yolunu uygulama":["Baskının kaynağını belirtir","Kendi ihtiyacını tanımlar","İhtiyacını açıkça iletir"],
"Riskli veya değerlerine aykırı arkadaş teklifine net ve gerekçeli Hayır deme":["Değeriyle çelişen isteği bulur","Teklifi reddeder","Uygun alternatif sunar"],
"Grup içi görüş ayrılığında her iki tarafı dinleyip ortak payda özetleme":["İki tarafı dinler","Ortak beklentiyi özetler","Uzlaşma yolu önerir"],
"Sosyal medya/mesajlaşmada kalıcı dijital iz ve kişisel sınır ihlalini değerlendirme":["Dijital iz örneği verir","Paylaşımın kimlere ulaşabileceğini söyler","Örnek gönderiyi gizlilik açısından düzenler"],
"İlgi duyduğu 2 lise türü/meslek alanını araştırıp 3 soruluk keşif kartı doldurma":["İki alan seçer","Eğitim yollarını araştırır","Seçenekleri ilgisine göre karşılaştırır"],
"Felaketleştirici 4 sınav düşüncesini gerçekçi ve işlevsel düşüncelerle değiştirme":["Kesin yargıyı işaretler","Karşı kanıt bulur","Dört düşünceye gerçekçi karşılık yazar"],
"Sınavda zihni donduğunda 3 tur diyafram nefesi ve odak cümlesiyle soruya dönme":["Zorlandığı anı fark eder","Kısa mola ve nefes çalışmasını prova eder","Hazır olduğunda soruya döner"],
"Ailesiyle sınav baskısı ve çalışma ihtiyacı hakkında Ben diliyle konuşma":["Çalışma ihtiyacını belirler","Baskıyı ben diliyle anlatır","Ailesiyle destek planı oluşturur"],
"Sınavlı (LGS) ve yerel yerleştirme (OBP) seçeneklerinden oluşan 3'lü gerçekçi hedef listesi hazırlama":["İki yerleştirme yolunu adlandırır","Güncel kılavuzda ilgili başlıkları bulur","Tercih seçeneklerini ayrı listeler"],
"Sınav döneminde dikkat dağıtan bildirimleri kapatıp kıyaslama içeriklerini sınırlama":["Dikkat dağıtan uygulamaları seçer","Bildirimleri sessize alır","Planladığı çalışma süresini kaydeder"],
"BEP kapsamında hak ettiği sınav uyarlamasını (ek süre, tek kişilik salon vb.) bilip talep etme":["Örnek planda uyarlamayı bulur","Gereksinimini açıklar","Öğretmene talebini iletmeyi prova eder"],
"Yeni okulda akademik ve sosyal destek alabileceği 3 birimi/kişiyi haritalandırma":["Okul destek birimlerini bulur","İhtiyacı ilgili kişiyle eşler","Üç başvuru yolunu açıklar"],
"Sınav kaygısında nefes ve gerçekçi iç konuşma":["Kaygı düşüncesini söyler","Nefes molasını dener","Gerçekçi bir iç konuşma cümlesi kurar"],
"Anlamadığı lise dersinde kaçınmak yerine öğretmenden/akrandan spesifik destek isteme":["Anlamadığı bölümü işaretler","Soruyu somutlaştırır","Öğretmenden örnek ister"],
"Akran baskısına karşı net ve saygılı Hayır deme":["Baskı ifadesini ayırır","Saygılı biçimde hayır der","Israr karşısında kararını tekrarlar"],
"Arkadaşlık ilişkilerinde saygı, güven ve kişisel sınır ihlali belirtilerini ayırt etme":["Güven davranışını örnekler","Kişisel sınırını belirtir","Arkadaşının sınırına uygun yanıt verir"],
"Farklı görüşlere saygılı tartışma yürütme":["Görüşleri özetler","Kanıt sunar","Karşı görüşe saygılı yanıt verir"],
"Proje ekibinde görev takibi ve yapıcı geri bildirim":["Ekip görevini kaydeder","Teslim zamanını izler","Somut iyileştirme önerir"],
"Haftada 3 kez öfke/kaygı tetikleyicisini ve kullandığı baş etme yolunu kaydetme":["Tetikleyiciyi belirler","Kullandığı yöntemi yazar","Haftalık üç kaydı karşılaştırır"],
"Sosyal medya, erteleme ve plansızlık alışkanlıklarından 2'si için somut önlem geliştirme":["Erteleme nedenlerini listeler","Bir alışkanlık için önlem seçer","Uygulama günlerini kaydeder"],
"İlgi-yetenek farkındalığı ve hedef planlama":["İlgisini örnekler","Becerisiyle eşler","İlk hedefini tarihlendirir"],
"Dijital güvenlik ve toplumsal sorumluluk":["Örnek dijital riski tanır","Koruyucu seçeneği gösterir","Başkalarının haklarını gözeten paylaşım hazırlar"],
"Görsel, işitsel veya uygulamalı öğrenme tercihini 3 ders örneğiyle eşleştirme":["Üç yöntemi dener","Ürünlerini karşılaştırır","Göreve uygun tercihini gerekçelendirir"],
"İş sağlığı, güvenliği, risk analizi ve KKD kuralları":["Tehlikeyi gösterir","Olası sonucu açıklar","Göreve uygun koruyucu donanımı eşler"],
"Atölye/okul görselindeki 6 tehlike kaynağını ve doğurabileceği riski önlemiyle eşleştirme":["Riskli bölgeyi işaretler","Tehlikeyle sonucu eşler","Altı eşleştirmeyi görselde gösterir"],
"Tekrarlı hareket, uzun süre oturma ve gürültü kaynaklı risklere karşı 4 koruyucu önlem seçme":["Üç risk kaynağını tanır","İş istasyonunda örnek bulur","Önlem kartlarıyla eşler"],
"İş ahlakı, zaman yönetimi, gizlilik ve sorumluluk":["Görev süresini belirler","Gizli bilgiyi ayırır","Teslim sorumluluğunu örnekler"],
"Müşteri güveni, kaliteli üretim ve mesleki dürüstlük ilkelerini 5 iş yeri vakasında uygulama":["Kalite ölçütünü söyler","Ürün kusurunu gösterir","Müşteriye dürüst bilgilendirme yapar"],
"Mesleki işlem basamaklarını kontrol listesiyle uygulama":["İşlem kartlarını sıralar","Bitenleri işaretler","Eksik adımı tamamlar"],
"Basit bir okul/atölye iş fikrinin Güçlü-Zayıf yönlerini ve Fırsat-Tehditlerini 4 kutuya yazma":["İş fikrini tanıtır","İç etkenleri ayırır","Fırsat ve tehditleri tabloya ekler"],
"Basit iş fikri, maliyet ve ekip görev dağılımı":["Ürünü tanımlar","Giderleri hesaplar","Ekip rollerini paylaştırır"],
"Sabit gider, değişken gider ve kâr-zarar hesabını basit bir atölye bütçesinde yapma":["Sabit gideri seçer","Değişken maliyeti hesaplar","Gelirden giderleri çıkarıp sonucu yorumlar"],
"Staj veya bilgi talebi için resmî konu satırlı, saygılı bir e-posta taslağı yazma":["Konu satırını yazar","Uygun hitabı seçer","Bilgi talebini taslakta tamamlar"],
"Kısa özgeçmiş (CV) hazırlama ve mülakat provası":["Becerilerini listeler","Kısa öz geçmiş düzenler","Örnek görüşme sorusuna yanıt verir"],
"İlgi-yetenek eşleştirme ve staj/istihdam kanalları":["İlgisine uygun işi seçer","Becerilerini işle eşler","Staj arama kanalını gösterir"],
"Aile/akran beklentisi ile kendi ilgi ve yeteneğini ayırt edip gerekçeli alan tercihi ifade etme":["Başkalarının beklentisini yazar","Kendi ilgisini örnekler","Farkları karar tablosunda gösterir"],
"Sınıf önünde konuşma öncesi 3 aşamalı hazırlık (nefes, not kartı, dost göz teması) uygulama":["Konuşma öncesinde duraklar","Anahtar notunu gözden geçirir","Açılış cümlesini prova eder"],
"Arkadaşı bir sorun anlattığında hemen öğüt vermek yerine duygusunu yansıtan cümle kurma":["Arkadaşını bölmeden dinler","Duyduğunu yansıtır","Nasıl destek olabileceğini sorar"],
"Öğretmen veya akran geri bildirimini kişiliğine değil ürüne yönelik bilgi olarak değerlendirme":["İşe yönelik yorumu ayırır","Öneriyi kendi sözüyle açıklar","Bir düzeltmeyi uygular"],
"Yoğun yazılı haftasında kafein/ekran kısıtlayıp en az 7,5 saat uyku düzenini koruma":["Haftalık yükünü belirler","Ekran ve içecek alışkanlığını kaydeder","Dinlenme zamanını plana ekler"],
"Okul içi sosyal sorumluluk/kulüp etkinliğinde en az 1 somut görev üstlenip tamamlama":["Kulüp ihtiyacını belirler","Görev üstlenir","Katkısını örnekle açıklar"],
"Örnek 4 iş kazası raporunda güvensiz durum (ortam) ve güvensiz davranışı (insan) ayırt etme":["Ortama ait riski bulur","Davranış kaynaklı riski ayırır","Dört raporu iki başlıkta inceler"],
"Üretim/hizmet sürecinde kalite kontrol listesi kullanma ve hatalı ürünü ayırma ilkesini uygulama":["Kontrol ölçütlerini seçer","Örneği ölçütlerle karşılaştırır","Uygunsuzluğu kaydeder"],
"Memnuniyetsiz müşteri/hizmet alan karşısında 4 adımlı sakin çözüm protokolünü uygulama":["Şikâyeti dinler","Sorunu özetleyip çözüm önerir","Müşterinin yanıtını teyit eder"],
"Bir girişim fikri için ürün, hedef kitle, satış kanalı ve 3 temel gideri tek kanvasta özetleme":["Ürünü tanımlar","Hedef kitleyi belirler","Satış kanalını gerekçelendirir"],
"Atölye atıklarını (yağ, metal, elektronik, kâğıt) mevzuata uygun ayrıştırma kurallarını eşleştirme":["Atık görsellerini ayırır","Dört türü kutu simgeleriyle eşler","Özel toplama gerektiren örneği gösterir"],
"4857 sayılı İş Kanunu ve mesleki eğitimde sigorta, çalışma saati ve izin temel haklarını tanıma":["Örnek belgede ilgili başlığı bulur","Sigorta ve çalışma bilgilerini ayırır","Soracağı konuları danışmanına iletir"],
"Felaketleştirici sınav/sosyal düşünceleri ('Hiç yapamayacağım') kanıt temelli gerçekçi alternatifle değiştirme":["Genelleme içeren sözü bulur","Aykırı bir örnek verir","Dengeli düşünce yazar"],
"Yüksek gerilim anında tepki vermeden önce 3 aşamalı 'Dur–Nefes Al–Ben Diliyle İfade Et' protokolünü uygulama":["Gerilim işaretini belirtir","Tepkisini erteler","Seçenekleri değerlendirip yanıtlar"],
"Akran veya aile içi bir anlaşmazlıkta her iki tarafın ihtiyacını listeleyip ortak 2 çözüm seçeneği üretme":["Tarafların taleplerini söyler","Ortak ihtiyacı belirler","İki tarafa çözüm önerir"],
"Kendini akran puanlarıyla yıkıcı kıyaslamak yerine kendi önceki performansıyla kıyaslayıp gelişim odaklı 2 cümle kurma":["Kendi başlangıç puanını bulur","Değişimi hesaplar","Sonraki çalışmasına hedef koyar"],
"İlgi duyduğu 3 üniversite bölümünün ders içeriği, çalışma alanları ve YKS puan türünü güvenilir kaynaklardan (YÖK Atlas) inceleme":["Üç bölüm seçer","Ders ve çalışma alanlarını listeler","İlgisine göre karşılaştırır"],
"Ders çalışma saatlerinde bildirimleri kapatma ve uyku öncesi 45 dakika ekransız geçiş rutini uygulama":["Çalışma aralığını planlar","Bildirimleri kapatır","Uyku saatini çizelgeye ekler"],
"Gürültü, kimyasal, duruş bozukluğu ve ekran kaynaklı 6 iş yeri riski için uygun koruyucu/ergonomik önlemi seçme":["Dört risk kaynağını ayırır","Ortam örneklerini işaretler","Önlemleri ilgili risklerle eşler"],
"Staj/çalışma yaşamında çalışma süresi, sigorta (SGK), izin hakkı ve iş sözleşmesi temel maddelerini tanıma":["Örnek çizelgede süreyi bulur","Sigorta bilgisini belgede gösterir","Belirsiz noktaları soru listesine alır"],
"Seçtiği bir ürün veya hizmet fikri için Güçlü-Zayıf Yönler ile Fırsat-Tehdit (SWOT) 4'lü tablosunu doldurma":["Ürünün güçlü yanını yazar","Zayıf yanını belirler","Dış fırsat ve tehditleri karşılaştırır"],
"Yaptığı en az 3 proje, tasarım veya mesleki uygulamayı açıklama ve görselleriyle düzenli dijital/basılı portfolyoda toplama":["Üç proje seçer","Her birine görevini ekler","Ürün dosyasını sunar"],
"İş ortamında telefon/e-posta nezaketi ve sorun yaşayan müşteri/iş arkadaşıyla çözüm odaklı 4 diyalog adımı uygulama":["Uygun hitabı seçer","Sorunu kısa biçimde açıklar","Telefon ve e-posta için yanıt hazırlar"],
"Planla–Uygula–Kontrol Et–Önlem Al (PUKÖ) döngüsünü atölye veya proje görevinde 1 somut iyileştirmeye uygulama":["İşi planlayıp uygular","Sonucu hedefle karşılaştırır","Sonraki döngü için önlem yazar"],
"Deneme/sınav esnasında zihin boşalması veya kalp çarpıntısında kalemi 30 saniye bırakıp nefes ve 3-2-1 duyusal topraklanma yapma":["Zorlandığını işaretler","Kısa ara verme adımını gösterir","Duyusal odaklanma sırasını prova eder"],
"Sınav ve tercih sürecinde aileyle kaygılarını ve gerçekçi hedeflerini suçlamadan 'Ben Dili' ile paylaşma":["Kaygısını adlandırır","Hedefini ben diliyle açıklar","Ailesinden somut destek ister"],
"Aşırı yorgunluk, uyku bozukluğu ve motivasyon düşüşü sinyallerini fark edip haftada 1 yarım gün suçluluk duymadan dinlenme planlama":["Yorgunluk işaretlerini listeler","Takvimde boşluk belirler","Yarım günlük dinlenmeyi planlar"],
"Tek bir sonuca saplanmadan A, B ve C alternatif kariyer/eğitim yollarını somut adımlarla belirleyerek psikolojik esneklik kazanma":["Birincil yolu belirtir","İki alternatif üretir","Üç yol için ilk adımı yazar"],
"Kendi randevusunu alma, bütçe/harcama takibi yapma, burs-yurt başvurularını izleme gibi 5 yetişkinlik görevini planlama":["Günlük sorumlulukları listeler","Gerekli belgeleri belirler","Beş görevi takvime yerleştirir"],
"Lise döneminin kazanımlarını, zorluklarını ve destek olan kişileri bir yansıtma yazısı veya teşekkür mektubuyla anlamlandırma":["Lisede öğrendiği bir beceriyi anlatır","Destek aldığı kişiyi belirtir","Deneyimini yansıtma yazısında birleştirir"],
"İş yerinde yangın söndürme sınıflarını, acil toplanma protokolünü ve iş kazası/ramak kala bildirim adımlarını uygulama":["Yangın sınıflarını kartlarla eşler","Toplanma yerini planda bulur","Örnek olay bildirimini doldurur"],
"Brüt-net ücret, temel vergi/SGK kesintisi, fatura-fiş ve aylık gelir-gider bütçesi kalemlerini ayırt etme":["Brüt ve net alanlarını bulur","Kesintileri örnek bordroda gösterir","Belgeleri bütçe kalemlerine ayırır"],
"Hedef kitle, maliyet-gelir tahmini ve değer önerisi içeren 5 slaytlık girişim fikrini 3 dakikada sunma":["Hedef kitle ve faydayı açıklar","Gelir ve gider tahminini görselleştirir","Beş slaytı üç dakikada sunar"],
"Konu başlığı, resmi hitap, kısa niyet paragrafı ve ek (PDF CV) kurallarına uygun profesyonel başvuru e-postası yazma":["Başvuru konusunu yazar","Hitap ve niyet paragrafını düzenler","Örnek öz geçmiş ekini taslakta kontrol eder"],
"Bulut belge paylaşımı, güvenli parola ve müşteri/kişisel verilerin KVKK kapsamında korunması kurallarını uygulama":["Özel veriyi örnekte ayırır","Parola paylaşma talebini reddeder","Deneme dosyasında erişim kapsamını kontrol eder"],
"İŞKUR, Cumhurbaşkanlığı Kariyer Kapısı, meslek yüksekokulları ve sertifika programlarından 2 somut başvuru yolunu araştırma":["İki başvuru kanalı seçer","Koşulları kaynakta bulur","İki yolun işlem sırasını karşılaştırır"],
"Tam sayı, ondalıklı sayı ve metin veri tiplerini uygun değişkenlerle tanımlama":["Veri örneklerini ayırır","Uygun türü seçer","Üç türde değişken tanımlar"],
"Kullanıcıdan veri alma ve biçimlendirilmiş sonuç yazdırma":["Girdi alanını belirler","Girilen değeri saklar","Biçimlendirilmiş sonucu yazdırır"],
"Tek ve çift koşullu karar yapılarını kurma":["Koşulu ifade eder","Doğru dalını yazar","İki dalı örnek girdilerle sınar"],
"VE/VEYA operatörleriyle bileşik koşul yazma":["İki önermeyi belirler","VE ile VEYA sonuçlarını karşılaştırır","Bileşik koşulu sınar"],
"Belirli tekrar sayılı işlemleri for döngüsüyle yazma":["Tekrar sayısını belirler","Döngü gövdesini yazar","Çıktı sayısını kontrol eder"],
"Bitiş koşuluna bağlı while döngüsü ve sonsuz döngü kontrolü":["Bitiş koşulunu yazar","Sayaç değişimini izler","Döngünün sonlandığını doğrular"],
"Tek boyutlu liste oluşturma, eleman ekleme ve ortalama hesaplama":["Listeyi oluşturur","Öğe ekler","Boş olmayan listenin ortalamasını hesaplar"],
"Tekrarlanan kodu parametre alan fonksiyona dönüştürme":["Tekrarlı bölümü seçer","Değişen değeri parametre yapar","Fonksiyonu iki değerle dener"],
"Sözdizimi ve mantık hatalarını konsol mesajlarından tespit etme":["Hata satırını bulur","Beklenen sonuçla çıktıyı karşılaştırır","Hata türünü gerekçelendirir"],
"Bilişim laboratuvarında elektrik güvenliği ve ergonomik oturuş":["Görselde riski gösterir","Çalışma alanını düzenler","Oturma konumunu kontrol eder"],
"Öğrenilen yapıları birleştiren küçük uygulama geliştirme":["Uygulamanın girdisini tanımlar","Karar ve tekrar adımlarını kodlar","Örnek verilerle sonucu sınar"],
"alt metinli görsel, iç/dış bağlantı ve menü listesi oluşturma":["Görsele alternatif metin yazar","Bağlantıları menüde gruplar","İç ve dış hedefleri kontrol eder"],
"input, select, label ve required nitelikleriyle erişilebilir form":["Alanları etiketlerle eşler","Seçim kutusu oluşturur","Zorunlu alanı boş bırakarak dener"],
"margin, padding, border ve class/id seçicileriyle sayfa biçimlendirme":["Kutu katmanlarını gösterir","Seçiciyi öğeyle eşler","İç ve dış boşlukları karşılaştırır"],
"Çok sütunlu kart düzeni ve üst menü hizalama":["Kartları gruplar","Sütunlara yerleştirir","Menü hizasını kontrol eder"],
"Media query ile mobil ve masaüstü uyumlu görünüm":["Dar ekrandaki taşmayı bulur","Ekran genişliği koşulu yazar","İki genişlikte düzeni sınar"],
"getElementById ve addEventListener ile etkileşimli buton":["Öğeyi kimliğiyle seçer","Tıklama olayını bağlar","Ekran değişimini doğrular"],
"JS ile kullanıcı girdisini doğrulama ve anlık hesaplama":["Geçerli girdi koşulunu yazar","Hata metni gösterir","Doğru girdide uyarıyı kaldırır"],
"Kullanıcı tercihini veya görev listesini tarayıcıda saklama":["Saklanacak tercihi seçer","Örnek değeri yerel depoya yazar","Yenileme sonrası tercihi doğrular"],
"Güçlü parola, XSS temel farkındalığı ve lisanslı görsel kullanımı":["Parola örneklerini karşılaştırır","Kullanıcı metninin güvenli gösterimini seçer","Görsel lisansını kaydeder"],
"Console ve Elements sekmesiyle CSS/JS hatası bulma":["Konsol iletisini okur","Öğe stilini inceler","Düzeltmeyi tarayıcıda doğrular"],
"Çok sayfalı, mobil uyumlu mesleki/okul tanıtım sitesi":["Sayfa haritası çizer","Menüyle sayfaları bağlar","Telefonda gezinmeyi sınar"],
"Koşullu veri listeleme ve sıralama (ORDER BY)":["Filtre alanını seçer","Koşulu uygular","Sonuçları belirtilen sıraya dizer"],
"INSERT, UPDATE ve WHERE koşullu güvenli DELETE":["Deneme tablosuna kayıt ekler","Seçtiği satırı günceller","Silme koşulunu örnek veriyle doğrular"],
"İki tabloyu birleştirme ve özet istatistik (COUNT/SUM)":["Ortak alanı belirler","İki tabloyu eşler","Grupların kayıt sayılarını karşılaştırır"],
"Mobil ekran akışı, okunaklı buton ve gezinti çubuğu":["Ekranları sıralar","Düğmeleri adlandırır","Gezinme yolunu sınar"],
"Kullanıcı girdisi alma, listeleme ve ekranlar arası veri taşıma":["Örnek girdiyi alır","Listeye ekler","Seçilen öğeyi ikinci ekranda gösterir"],
"JSON yapısını tanıma ve yerel/örnek veriyi ekranda listeleme":["Anahtar ve değeri ayırır","Örnek veriyi okur","Alanları ekrana bağlar"],
"try-catch kullanımı ve boş/hatalı girdi testi":["Hatalı girdi örneği seçer","Hata yakalama bloğu ekler","Boş ve hatalı girdiyi sınar"],
"Commit, değişiklik kaydı ve proje yedekleme":["Değişen dosyaları belirler","Açıklayıcı kayıt oluşturur","Yedeğin açıldığını doğrular"],
"Kişisel veri maskeleme, yedekleme ve yetkilendirme":["Özel alanı maskeler","Rol izinlerini karşılaştırır","Örnek yedeği geri yükler"],
"Geliştirilen yazılım için kısa kurulum/kullanım metni":["Gereksinimleri yazar","Kurulum sırasını açıklar","Kılavuzu örnek görevle dener"],
"CRUD (Ekle-Listele-Güncelle-Sil) destekli küçük uygulama":["Deneme kaydı ekler","Listeleyip günceller","Deneme kaydını silerek sonucu kontrol eder"],
"İşletme içi acil durum, KKD ve çalışma saatlerine uyum":["Çalışma saatlerini bulur","Koruyucu donanımı işle eşler","Acil durum noktasını planda gösterir"],
"Günlük iş emrini okuma, malzeme ve araç hazırlama":["İş emrini özetler","Malzemeleri listeler","Araçları listeyle doğrular"],
"Alanın çekirdek mesleki becerisini standart sürede uygulama":["Beceri adımlarını sıralar","Örnek ürünü tamamlar","Süresini görev ölçütüyle karşılaştırır"],
"Üretilen işin ölçü/standart kontrolü ve düzeltme":["Ölçütü okur","Sapmayı işaretler","Düzeltilen ürünü yeniden ölçer"],
"İş yerinde saygılı, açık ve çözüm odaklı iletişim":["Sorunu açıklar","Karşı tarafı dinler","Çözüm önerisini iletir"],
"İşletmede kullanılan form, yazılım veya stok takibine uyum":["İlgili formu seçer","Örnek işlem kaydı girer","Stok sonucunu kontrol eder"],
"Malzeme israfını önleme ve belirlenen teslim süresine uyma":["Gerekli miktarı belirler","Artanı kaydeder","Teslimi planlanan süreyle karşılaştırır"],
"3308 sayılı Kanun, stajyer ücreti, sigorta ve izin hakları":["Örnek belgede ücret alanını bulur","Sigorta ve izin başlıklarını ayırır","Danışmanına soracağı noktaları yazar"],
"Mesleki özgeçmiş (CV) hazırlama ve mülakat provası":["Mesleki becerilerini listeler","Öz geçmişini örneklerle düzenler","Mülakatta uygulamasını anlatır"],
"Ustalık/iş yeri açma belgesi ve temel maliyet bilinci":["Belge türlerini ayırır","İşletme giderlerini listeler","Örnek maliyeti hesaplar"],
"Komisyon önünde uygulamalı beceri sınavı tamamlama":["Görev ölçütlerini okur","Uygulamayı süresinde tamamlar","Ürünü komisyona açıklar"],
"Tek tek verilen sesleri birleştirip kelime kurma ve kelimedeki ilk/son sesi değiştirerek yeni kelime üretme (kal → sal → bal)":["İlk iki sesi birleştirir","Seslerden sözcük oluşturur","Sözcüğü seslerine ayırır"],
"Ters heceleri (el, ak, or) ve çift ünsüzlü/karmaşık heceleri (tren, spor, kart, sert) harf atlamadan veya ters çevirmeden okuma":["Ses sırasını gösterir","Ters heceyi okur","Karmaşık heceyi sözcükte tanır"],
"4–6 heceli uzun sözcükleri (ör. 'kitaplığımızdaki', 'karşılaştırma') kök ve ek parçalarına ayırıp tahmin etmeden okuma":["Hece sınırlarını işaretler","Heceleri sırayla okur","Uzun sözcüğü bütün olarak tekrarlar"],
"Renkli okuma kılavuzu/penceresi kullanarak 10 satırlık metinde satır atlamadan ve geri sıçramadan kesintisiz okuma":["Pencereyi satıra hizalar","Sonraki satıra kaydırır","On satırı atlamadan izler"],
"Sınıf düzeyine uygun 80–100 kelimelik metni aynı hafta 3 kez okuyarak okuma hatasını azaltıp dakika başına doğru kelimeyi artırma":["İlk okumayı kaydeder","Aynı metni ikinci kez okur","Üçüncü okumada doğru sözcük sayısını karşılaştırır"],
"Nokta, virgül, soru ve ünlem işaretlerinde uygun duraklama ve tonlamayla 6–8 cümlelik metni akıcı okuma":["Noktalama işaretini gösterir","Duraklama yerlerini belirler","Cümleyi uygun tonla okur"],
"Bağlaç, edat ve sık geçen 30 okul sözcüğünü ('ancak, çünkü, değildir, arasında, göre') hecelemeden anında tanıma":["Sözcüğü kartta tanır","Cümlede bulur","Otuz kartı karışık sırada okur"],
"Okuduğu cümlede anlam bozulduğunda durup geri dönerek hatalı okuduğu sözcüğü bağlamdan yararlanarak kendi düzeltme":["Anlam kopunca durur","Hatalı sözcüğe döner","Cümleyi düzelterek okur"],
"Kısa bilgilendirici/öyküleyici metni 3 parçaya bölüp her parçanın 1 anahtar kelimesini ve 5N1K yanıtlarını kutulara yerleştirme":["Metni üçe böler","Her bölümün anahtar sözcüğünü bulur","Üç bölümü ayrı özetler"],
"Uzun ders metinlerini sesli okuyucu (ekran metin seslendirme / sesli kitap) eşliğinde gözle takip edip 3 anahtar bilgiyi çıkarma":["Sesli okuyucuyu başlatır","Okuma hızını ayarlar","Dinlediği bölümden bilgi bulur"],
"Çoktan seçmeli sınav sorularında önce soru kökündeki olumsuz ifadeyi yuvarlak içine alıp 3/4 şıkkı eleyerek yanıtlama":["Olumsuz ifadeyi işaretler","İstenen bilgiyi tekrarlar","Seçenekleri kökle karşılaştırır"],
"Masa-sandalye yüksekliğine uygun dik oturuş, 20–30° eğik kâğıt açısı ve üç parmak (tripod) kavrayıcıyla el yorgunluğu olmadan kalem tutma":["Oturma konumunu ayarlar","Kâğıdı örneğe göre yerleştirir","Yazarken konumunu kontrol eder"],
"Kâğıdı yırtacak aşırı baskı veya silik çizgi yerine orta basınçla düz, eğik, dalgalı ve dairesel grafomotor izleri tamamlama":["İki baskı örneğini karşılaştırır","Orta basınçla çizgi çizer","Yazı boyunca okunurluğu korur"],
"Harfleri çizim yönü gruplarına göre (düz dik: l-t-i, yuvarlak: c-a-d-g-o, eğik: v-y-z) ok yönü kılavuzuyla doğru başlangıç noktasından yazma":["Harfleri çizgi yönüne ayırır","Başlangıç noktasını gösterir","Aynı gruptaki harfleri yazar"],
"Renkli 3 bantlı satır kâğıdında harflerin gövdesini orta banta, üst (b, d, k, l) ve alt (g, p, y) uzantılarını doğru banda yerleştirme":["Orta bandı gösterir","Harf gövdesini yerleştirir","Uzantıları uygun banda taşır"],
"Cümle yazarken sözcükler arasına parmak/çubuk genişliğinde düzenli boşluk koyarak bitişik veya kopuk yazımı önleme":["Sözcük sonunu bulur","Araçla boşluk bırakır","Cümlede aralıkları kontrol eder"],
"Uzak tahtadan tek tek harf yerine masa üstü yakın model kartından 2–3 kelimelik anlamlı öbekleri kopyalama":["Yakın modelden heceyi okur","Sözcüğü bütün olarak aktarır","Yazısını modelle karşılaştırır"],
"Yavaş ve hece vurgulu söylenen 8 basit cümle/kelimeyi harf düşürmeden ve ters çevirmeden yazma":["Söyleneni heceler","Duyduğu sırayla yazar","Sekiz örnekte eksik harfleri kontrol eder"],
"Yazmaya başlamadan önce 4 kutulu grafik düzenleyicide (Konu, 2 Bilgi, Sonuç) anahtar kelimeleri kısaca not etme":["Konu kutusunu doldurur","İki ayrıntıyı ayrı yazar","Son kutuya sonuç ekler"],
"Cümle başlatıcılar ('Önce...', 'Çünkü...', 'Sonuç olarak...') desteğiyle 4–5 cümlelik anlamlı kısa metin oluşturma":["Başlatıcıyı seçer","Cümleyi tamamlar","Bağlantılı cümlelerle paragraf kurar"],
"Uzun yazılı ödevlerde bilgisayar klavyesi veya sesle yazma (Speech-to-Text) aracını kullanarak 5 cümlelik metin üretip düzenleme":["Yazım aracını seçer","Bir paragrafı aktarır","Metni kontrol edip kaydeder"],
"Yazdığı metni 'Büyük harf – Boşluk – Yazım – Noktalama' 4 maddelik kontrol listesiyle satır satır denetleme":["Büyük harfleri kontrol eder","Boşluk ve yazımı düzeltir","Noktalama kontrolünü işaretler"],
"Sınav ve derslerde boşluk doldurma, kavram haritası tamamlama veya anahtar sözcük notu alma formatlarını etkin kullanma":["Yanıt biçimini seçer","Anahtar sözcüğü bulur","Şablondaki ilgili boşluğu doldurur"],
"0–20 ve 0–100 sayı doğrusunda orta noktayı (5, 10, 50) referans alarak verilen sayıların yaklaşık konumunu işaretleme":["Uç noktaları bulur","Orta değeri gösterir","Hedef sayıyı referansa göre yerleştirir"],
"10'luk çerçeve pullarıyla 10'u oluşturan sayı ikililerini (7+3, 8+2, 6+4) ve 10'dan büyük toplamlarda 10'a tamamlamayı uygulama":["Çerçeveye pul dizer","Boş gözleri sayar","Onu oluşturan ikiliyi yazar"],
"Onluk taban blokları ve renk kodlu basamak tablosuyla 2 ve 3 basamaklı sayıları çözümleyip yazma":["Blokları gruplar","Basamaklara yerleştirir","Üç basamaklı sayıyı okur"],
"Toplama (birleştirme/artma), çıkarma (eksilme/fark), çarpma (eşit gruplar) ve bölme (eşit paylaşım) sembollerini somut durumla eşleme":["Olayı nesnelerle gösterir","İşlem türünü seçer","Seçimini işlem cümlesiyle açıklar"],
"Geniş kareli/renkli sütun kâğıdında alt alta eldeli toplama ve onluk bozmalı çıkarma işlemlerini basamak kaydırmadan yapma":["Birlikleri hizalar","Eldeyi ilgili sütuna taşır","Sonucu basamaklara göre kontrol eder"],
"Ezber yükünü azaltarak satır×sütun nokta dizisi (array) ve ritmik sayma şeridiyle temel çarpma işlemlerini anlamlandırıp hesaplama":["Eşit sıralar kurar","Ritmik sayar","Diziyi çarpma işlemiyle eşler"],
"Somut nesneleri/pulları eşit kutulara dağıtarak kalansız temel bölme işlemlerini çarpmanın tersi olarak kavrama":["Kutuları belirler","Pulları eşit dağıtır","Kutu başına miktarı bölme işlemiyle gösterir"],
"Renkli kesir şeritlerini alt alta hizalayarak 1/2, 1/4, 1/3, 2/4 kesirlerini karşılaştırma ve basit toplama yapma":["Şerit başlangıçlarını hizalar","Eş parçaları sayar","Kesirleri uzunluklarına göre sıralar"],
"Analog/dijital saatte tam-yarım-çeyrek saatleri okuma ve TL banknot/madeni paralarla basit para üstü hesaplama":["Tam ve yarım saati eşler","Çeyrek saati iki gösterimde okur","Örnek alışverişte tutarı banknotlarla gösterir"],
"Tek ve iki adımlı sözel problemlerde sayıları rastgele işleme sokmak yerine 'Bütün–Parça' kutu şeması (bar modeli) çizerek çözme":["Sorulanı işaretler","Gerekli verileri ayırır","İki işlemi sırayla yazar"],
"Bulduğu işlem sonucunun tahmini aralığa uyup uymadığını kontrol etme ve BEP izniyle çok basamaklı işlemlerde hesap makinesini doğru kullanma":["Yaklaşık sonuç söyler","Bulduğu değeri aralıkla karşılaştırır","Uyumsuzlukta işlemi yeniden kontrol eder"],

"Baş, el, ayak, göz, kulak gibi 8 beden bölümünü gösterme":["Modelde başı gösterir","El ve ayağını işaret eder","Adı verilen sekiz bölgeyi gösterir"],
"Düz çizgide yürüme ve engelden adım atarak geçme":["Çizgi başlangıcına gelir","Çizgiyi izleyerek yürür","Alçak engeli adımla geçer"],
"Destekle tek ayak üzerinde durma ve çift ayak sıçrama":["Destekle ağırlığını aktarır","Destekle bir ayağını kaldırır","İki ayakla sıçrayıp dengede kalır"],
"Büyük yumuşak topu yuvarlama ve iki elle yakalama":["Topu arkadaşına yöneltir","Gelen topu durdurur","Topu iki elle yakalar"],
"Yumuşak topu veya kum torbasını 1,5 m mesafedeki sepete atma":["Sepeti gösterir","Yakından sepete atar","Bir buçuk metreden isabet sağlar"],
"Tırabzandan tutunarak merdiven inip çıkma":["Tırabzanı kavrar","Destekle basamağa çıkar","Tırabzanı bırakmadan inip çıkar"],
"4 temel şekli uygun yuvaya yerleştirme ve büyük blok dizme":["Şekilleri yuvalarla eşler","Dört şekli yerleştirir","Blokları modele göre dizer"],
"Büyük boncuk dizme ve mandal takma-çıkarma":["Büyük boncuğu kavrar","Boncukları ipe dizer","Mandalları takıp çıkarır"],
"Oyun hamurunu yuvarlama, yassıltma ve çimdikleyerek koparma":["Hamuru yuvarlar","Avucuyla yassılaştırır","Parmak uçlarıyla parça koparır"],
"Üç parmak tutuşla karalama ve temel çizgi birleştirme":["Kalemi üç parmakla tutar","Kâğıtta iz bırakır","İki noktayı çizgiyle birleştirir"],
"Kalın kenarlı basit şeklin içini boyama":["Şeklin içini gösterir","Orta bölümü boyar","Sınıra yakın alanları taşırmadan doldurur"],
"Güvenli makasla kalın şerit kâğıdı tek hamlede kesme":["Kesim yerini gösterir","Şeridi çizgiye hizalar","Güvenli makasla gözetim altında tek kesim yapar"],
"Kalın mum boya, sünger fırça veya parmak boyayla çalışma kâğıdına güvenli temas ederek serbest renk izi bırakma":["Boya aracını seçer","Kâğıda temas ettirir","İki farklı yönde renk izi bırakır"],
"Kalın dış çizgili büyük tek nesne (elma, güneş, araba) görselini seçtiği 2 temel renkle taşmayı azaltarak boyama":["İki renk seçer","Nesnenin içini boyar","Sınırı aşan izleri önceki çalışmayla karşılaştırır"],
"Renkli kâğıtları parmak uçlarıyla şerit/parça hâlinde yırtıp büyük şablon içine stick yapıştırıcıyla yapıştırma":["Kâğıdı şeritlere ayırır","Parçaları şablona dizer","Parçaları sınır içine yapıştırır"],
"Yumuşak oyun hamurunu avuç içinde yuvarlayarak top/yılan şekli yapma ve kalıpla şekil çıkarma":["Hamuru top yapar","Uzun bir silindir oluşturur","Kalıpla şekil çıkarır"],
"Tutmaçlı sünger veya geometrik baskı kalıbını boyaya batırıp kâğıda düzenli iz bırakma":["Kalıbı seçer","Boyayla tek baskı yapar","Baskıyı aralıklarla tekrarlar"],
"Müzik çaldığında sallanma/alkışla eşlik edip müzik durduğunda 'Don!' komutuyla 3 saniye durma":["Sese hareketle katılır","Ses kesilince durur","Durma konumunu üç saniye korur"],
"Marakas, ritim çubuğu veya def kullanarak kısa 2 vuruşluk ritim kalıbına öğretmenle eş zamanlı eşlik etme":["Çalgıyı tutar","İki vuruşu tekrarlar","Öğretmenle aynı anda iki vuruş yapar"],
"Tekrarlı nakaratı olan kısa çocuk şarkısına (ör. 'Bak Postacı Geliyor', parmak oyunları) en az 2 el/beden hareketiyle katılma":["Tekrar bölümünü işaretler","İlk hareketi taklit eder","İki hareketi sırayla uygular"],
"Etkinlik başında sunulan 2 sanat/müzik seçeneğinden (ör. boyama vs. hamur; marakas vs. davul) işaret ederek tercihini seçme":["İki seçeneği inceler","Tercihini işaret eder","Seçtiği araçla etkinliğe başlar"],
"Sanat/müzik etkinliği bitince boya/çalgıyı kutusuna yerleştirip boyalı ellerini yıkama adımına geçiş yapma":["Bitiş işaretine yanıt verir","Aracı kutusuna koyar","El yıkama aşamasına geçer"],
"Etkinlik başında kolları yukarı kaldırma, öne eğilme ve yerinde yürüme gibi 4 temel ısınma hareketini modelle taklit etme":["Kol hareketini taklit eder","Yerinde yürüyüşe katılır","Dört hareketi modele göre sıralar"],
"Yere yapıştırılmış 15 cm genişliğinde renkli şerit veya alçak denge platformu üzerinde 3 metre boyunca dengeli yürüme":["Şeride adım atar","Bir metre çizgiyi izler","Üç metre boyunca şeritte kalır"],
"1–2 metre mesafedeki yetişkin veya akranla büyük hafif topu yerde karşılıklı en az 4 kez yuvarlayıp durdurma":["Gelen topu durdurur","Eşine geri yuvarlar","Dört tur karşılıklı oynar"],
"1,5 metre mesafedeki geniş sepet veya hula-hoop çemberi içine kum torbasını/topu alttan atarak isabet ettirme":["Hedefi gösterir","Alttan atış yapar","Bir buçuk metreden hedefi tutturur"],
"Halkaların içine basma, alçak engel üstünden geçme ve koni etrafından dönme içeren 3 istasyonlu parkuru tamamlama":["Halkalara basar","Alçak engeli aşar","Koniyi dönerek parkuru bitirir"],
"Hafif minder, tekerlekli oyuncak sepet veya büyük sünger küpü belirlenen çizgiye kadar iki eliyle güvenle taşıma":["Bitiş çizgisini bulur","Hafif nesneyi iki elle tutar","Çizgiye kadar taşıyıp bırakır"],
"Kaydırak, salıncak veya trambolin kullanımında diğer çocukların önünde durmadan işaretli bekleme noktasında sırasını bekleme":["Bekleme işaretini bulur","Oyun yolunun dışında bekler","Sırası gelince oyuna katılır"],
"Sünger lobut devirme veya büyük zarlı basit oyunlarda sırasını bekleyip 3 tur kurala uygun oynama":["Oyun sırasını gösterir","Kendi hamlesini yapar","Üç tur boyunca sırasını izler"],
"Serbest zaman rafındaki 4 yapılandırılmış kutudan (yapboz, blok, kitap, araba) 1'ini seçip masasında 5 dakika oynama":["Dört kutudan birini seçer","Oyunu masada başlatır","Beş dakika seçtiği oyunla ilgilenir"],
"Aktif oyun bitiminde 'Dur' düdüğüyle yavaş yürüyüşe geçip 3 derin nefes alma ve kendi matarasından su içme":["İşaretle temposunu düşürür","Üç nefes alıp verir","Kendi matarasından su içer"],
"Kalın konturlu kare, üçgen ve dalgalı şerit şablonlarını güvenli makasla çizgi boyunca kesme":["Düz kenarı izler","Köşede kâğıdı döndürür","Gözetimle dalgalı şeridi çizgiden keser"],
"Mevsimler, doğa veya ulaşım temalı 4 hazır görseli arka plan kartonuna anlamlı yer-gök düzeniyle yapıştırma":["Yer ve göğü ayırır","Dört resmi uygun bölgeye dizer","Yerleşimi koruyarak yapıştırır"],
"Fırçayı su kabında temizleyip peçetede fazlasını alarak 3 farklı rengi birbirine karıştırmadan uygulama":["Fırçayı suda temizler","Fazla suyu peçeteye alır","Üç rengi ayrı alanlara uygular"],
"Hava ile kuruyan kil veya seramik hamurunu açıp şekillendirerek basit kalemlik/tabak/magnet formu üretme":["Kili açar","Ürünün ana biçimini oluşturur","Kenarları düzelterek ürünü tamamlar"],
"Kâğıt rulo, kapak, yaprak veya düğme gibi güvenli geri dönüşüm materyalleriyle 1 dekoratif obje tasarlama":["Uygun artıkları seçer","Parçaları taslağa dizer","Parçaları birleştirip süs eşyası yapar"],
"Dinlediği 6 kısa müzik kesitinde hızlı/yavaş tempoyu ve yüksek/alçak sesi görsel kartlarla (tavşan/kaplumbağa, büyük/küçük hoparlör) gösterme":["Hızı kartla belirtir","Ses şiddetini kartla gösterir","Altı dinletide iki özelliği eşler"],
"Öğretmenin çaldığı 3–4 vuruşluk (ör. Ta–Ta–TiTi–Ta) ritim kalıbını ritim çubuğu veya ksilofonla dinleyip tekrarlama":["Vuruşları sayar","Üç vuruşu taklit eder","Dört vuruşu çalgıyla tekrarlar"],
"İstiklal Marşı ve seçilen 2 okul şarkısında ayakta saygı duruşu veya ritmik grup katılımı kurallarına uyma":["Marşı ayırt eder","Etkinliğe uygun duruşu gösterir","İki okul şarkısına grupla katılır"],
"Piyano, gitar, davul, bağlama, flüt ve keman gibi 6 temel çalgıyı sesi ve fotoğrafıyla eşleştirme":["İki çalgıyı görselden ayırır","Sesi uygun fotoğrafla eşler","Altı çalgıyı karışık sırada tanır"],
"Tamamladığı sanat çalışmasına kendi adını/kodunu yazıp sınıf panosuna asma ve çalışması hakkında 1 cümle söyleme":["Çalışmasını kodlar","Ürünü panoya asar","Ürününü bir cümleyle anlatır"],
"Spor öncesi boyun, omuz, kol, bel ve bacak esnetme hareketlerini görsel kart sırasıyla 10'ar saniye yapma":["Hareket kartlarını sıralar","Modeli kendi hareket aralığında izler","Her kart için on saniyeyi takip eder"],
"1,5 metre aralıkla dizilmiş 5 koni arasından düşmeden ve konileri devirmeden zikzak yürüyüş/hafif koşu yapma":["İlk koniyi döner","Üç koni arasında yön değiştirir","Beş koniye dokunmadan parkuru bitirir"],
"2–3 metre mesafedeki akranına topu göğüsten veya bir kez yere sektirerek 5 ardışık paslaşma yapma":["Eşine yönelir","Göğüsten veya sektirerek pas verir","Beş pası art arda tamamlar"],
"Duran topa ayak içi ile vurarak 3 metre mesafedeki 2 metrelik mini kaleye isabetli pas/şut gönderme":["Kaleyi hedefler","Duran topa ayak içiyle vurur","Üç metreden kaleye isabet sağlar"],
"Yere serili 4 çember içine çift ayakla ardışık sıçrama veya sallanan alçak ip üzerinden atlama":["İki ayakla ilk çembere sıçrar","İkinci çemberde dengesini korur","Dört çemberi sırayla geçer"],
"4'er kişilik uyarlanmış bayrak yarışı veya top aktarma oyununda başlangıç çizgisini bekleme ve oyun sonunda rakibi tebrik etme":["Çizgide işareti bekler","Bayrağı takım arkadaşına aktarır","Oyun sonunda rakibini kutlar"],
"Domino, hafıza kartı, Jenga veya basit kızma birader oyununu 1–2 akranla 10 dakika kurallara uygun oynama":["Oyun kuralını gösterir","Sırası geldiğinde hamle yapar","Akranıyla on dakika oynar"],
"Teneffüs veya okul sonrası serbest zaman için görsel listeden 2 aktif/yaratıcı hobi (yürüyüş, resim, yapboz, top) seçip planlama":["Listeden iki hobi seçer","Her hobiye zaman ayırır","Seçimlerini plana işler"],
"Beden eğitimi öncesi spor ayakkabı bağcığını/cırtını kontrol etme, kesici eşya çıkarmama ve güvenli oyun sınırlarında kalma":["Ayakkabısını kontrol eder","Riskli nesneyi yetişkine bildirir","Oyun sınırları içinde kalır"],
"Terlediğinde yüzünü/enseni havluyla kurulama, gerekiyorsa yedek tişört değiştirme ve ellerini yıkama":["Havluyla kurulanır","Gerekirse özel alanda giysisini değiştirir","Ellerini yıkar"],
"Önlük/eldiven takma ve kesici-elektrikli araç kuralları":["Koruyucu giysiyi seçer","Önlüğünü giyer","Gözetim gerektiren araçları ayırır"],
"Ürünleri renk, boyut veya etikete göre gruplama":["Ayırma ölçütünü gösterir","Aynı özelliği taşıyanları eşler","Ürünleri seçilen ölçüte göre gruplar"],
"Atölyede kullanılan 10 temel aracı işlevine göre seçme":["Aracın adını belirtir","Aracı görevle eşler","On araçtan işe uygun olanı seçer"],
"4–5 basamaklı görsel iş akış şemasını uygulama":["İlk görseli bulur","Biten adımı işaretler","Beş adımı sırayla uygular"],
"Kutu katlama, dosya dizme veya poşetleme görevini sürdürme":["Örnek ürünü inceler","İlk kutuyu katlar","Partiyi aynı sırayla tamamlar"],
"20–25 dakika kesintisiz basit üretim/montaj görevinde kalma":["Beş dakika görevde kalır","On dakikalık işi sürdürür","Yirmi dakikalık görevi tamamlar"],
"İstenen adette (5, 10 veya 15) malzemeyi şablonla sayıp ayırma":["Beş gözü doldurur","İki beşli grup oluşturur","İstenen adedi şablonla doğrular"],
"Hazırladığı ürünü 2 temel ölçüte göre kontrol etme":["Örnek ürünü seçer","Bir ölçütü kontrol eder","İki ölçütü forma kaydeder"],
"Stok azaldığında veya araç arızalandığında sorumlusuna bildirme":["Eksikliği veya arızayı gösterir","Sorun kartını seçer","Sorumluya durumu bildirir"],
"Öğretmen uyarısını sakin dinleyip hatalı adımı düzeltme":["Düzeltilecek adımı bulur","Modeli izleyerek tekrarlar","Sonucu örnekle karşılaştırır"],
"Çalışma bitiminde araçları temizleyip yerine koyma":["Araçları toplar","Uygun araçları temizler","İşaretli yerlerine kaldırır"],
"Atölye sonunda 3 maddelik öz değerlendirme kartını işaretleme":["Karttaki simgeleri tanır","İlk ölçütü işaretler","Üç ölçüte göre kendini değerlendirir"],
"Ahşap boyama, bez çanta baskısı veya keçe anahtarlık gibi 5 adımlı el işi ürününü görsel yönergeyle eksiksiz üretme":["Görselden malzeme seçer","İlk üç adımı uygular","Beş adım sonunda ürünü örnekle karşılaştırır"],
"Sıcak-soğuk renk çiftlerini veya basit geometrik örüntüyü bir pano/çerçeve süslemesinde düzenli tekrarlama":["Renk çiftini seçer","Örüntü birimini dizer","Çerçeve boyunca birimi tekrarlar"],
"Okul sergisi, geri dönüşüm veya özel gün için 1 görsel + 1 kısa başlıktan oluşan sade afiş/davetiye hazırlama":["Afişin konusunu seçer","Kısa başlık yazar","Görselle başlığı sayfada düzenler"],
"Grup müzik/ritim çalışmasında şefin başla-dur-yavaşla el işaretlerini izleyerek 2 dakikalık parçaya uyumlu eşlik etme":["Başla ve dur işaretlerini ayırır","Yavaşlama işaretine uyar","İki dakika şefi izleyerek eşlik eder"],
"Halk müziği, marş, klasik ve güncel 4 temel müzik türünü kısa dinletilerde ayırt edip kendi müzik tercihini ifade etme":["İki türü karşılaştırır","Dört dinletiyi türle eşler","Tercih nedenini ifade eder"],
"Sakinleşmek, odaklanmak veya enerji toplamak için kendine uygun 3 şarkılık kişisel dinleme listesi oluşturup kulaklıkla güvenli kullanma":["Dinleme amacını seçer","Üç parçayı listeye alır","Ses düzeyi uyarısını kontrol eder"],
"Okul sergisi veya dijital müze görselindeki 3 eseri renk, konu ve beğeni gerekçesiyle 2 cümlede değerlendirme":["Esere hâkim rengi belirtir","Konusunu açıklar","Her eser için beğenisini iki cümleyle gerekçelendirir"],
"Sıcak silikon, maket bıçağı (gözetimli), makas ve boya malzemelerini güvenlik kurallarına uyarak kullanıp temiz teslim etme":["Gözetim gerektiren aracı seçer","Öğretmenle kullanım kuralını gösterir","Malzemeyi kontrol ederek teslim eder"],
"Ürettiği el işi veya resmi şeffaf poşete/çerçeveye düzgün yerleştirip okul sergi masasına hizalı dizme":["Ürüne uygun ambalaj seçer","Ürünü kırıştırmadan yerleştirir","Sergi masasında hizalar"],
"2–3 akranla ortak duvar panosu veya sahne dekoru hazırlarken kendi bölümünü tamamlayıp arkadaşının alanına saygı gösterme":["Kendi alanını belirler","Üstlendiği bölümü tamamlar","Akranlarıyla parçaları birleştirir"],
"Okul bahçesi veya yürüyüş parkurunda kendi güvenli temposunu koruyarak 15 dakikalık tempolu yürüyüş tamamlama":["Yürüyüş rotasını seçer","Kendi temposunu beş dakika sürdürür","Uygun tempoda on beş dakikayı tamamlar"],
"Duvar şınavı, sandalyeden kalk-otur, hafif direnç bandı çekişi gibi 4 güvenli kuvvet hareketini doğru formla 8'er tekrar yapma":["Modelde başlangıç duruşunu gösterir","Uyarlanmış hareketi örneğe göre yapar","Dört harekette tekrar sayısını izler"],
"Seçtiği 1 uyarlanmış spor branşının (Boccia, masa tenisi, oturarak/ayakta voleybol) 4 temel kuralını ve vuruş/atışını uygulama":["Spor dalını seçer","Dört kuralı görselle eşler","Oyun içinde kurala uygun atış yapar"],
"Mahalle parkı, yürüyüş yolu veya belediye spor alanındaki açık hava aletlerini kullanım talimatına uygun ve güvenli kullanma":["Kullanım panosunu bulur","Uygun aracı görevliyle seçer","Talimatı gözetim altında uygular"],
"İkili veya takım müsabakasında 10'a kadar skor tahtasını çevirme, servis/atış sırasını takip etme ve sonucu sportmence kabul etme":["Atış sırasını gösterir","Skoru ona kadar günceller","Sonucu açıklayıp rakibini kutlar"],
"Hafta sonu ve okul sonrası için spor, el işi, yürüyüş, kütüphane veya aile gezisinden oluşan 3'lü haftalık serbest zaman planı yapma":["Üç etkinlik seçer","Gün ve saat belirler","Haftalık çizelgeyi tamamlar"],
"Halka açık dinlenme ve eğlence alanlarında ses tonunu ayarlama, bilet/sıra bekleme ve çevre temizliği kurallarına uyma":["Sıra noktasında bekler","Sesini ortama uyarlar","Ayrılırken alanı temiz bırakır"],
"Telefon/tablet/oyun konsolunda belirlenen 30 dakikalık süre alarmı çaldığında cihazı tartışmasız kapatıp başka etkinliğe geçme":["Otuz dakikalık alarm kurar","Alarmda cihazı kapatır","Planladığı etkinliğe geçer"],
"Aktivite sırasında baş dönmesi, göğüs/eklem ağrısı veya aşırı yorgunluk hissettiğinde hemen durup öğretmenine haber verme":["Rahatsızlık kartını tanır","Canlandırmada hemen durur","Öğretmenine belirtisini bildirir"],
"Kendi seçtiği 20 dakikalık fiziksel etkinliği 3 dk ısınma, 14 dk ana hareket ve 3 dk soğuma/esneme sırasıyla bağımsız yürütme":["Üç dakikalık ısınmayı izler","Ana etkinliği on dört dakika sürdürür","Üç dakikalık soğumayla bitirir"],
"Atölyeye uygun koruyucu donanım (önlük, eldiven, gözlük) giyme":["Donanım simgesini tanır","Göreve uygun donanımı seçer","Uygunluğunu öğretmenle kontrol eder"],
"Yürüme yollarını açık tutma ve dökülme uyarı levhası koyma":["Geçiş yolunu gösterir","Dökülmeyi sorumluya bildirir","Maket üzerinde uyarı levhasını konumlandırır"],
"El aletleri ve basit makineleri güvenlik kuralıyla kullanma":["Araçla kullanım kartını eşler","Gözetim koşulunu belirtir","Gözetim altında yönergeye uyar"],
"Temizlik maddelerini karıştırmama ve kilitli dolapta saklama":["Uyarı etiketini gösterir","Karıştırma önerisini reddeder","Kilitli saklama alanını işaretler"],
"Gıda/atölye hijyeni ve doğru yük taşıma duruşu":["Hijyen adımlarını sıralar","Modelde taşıma duruşunu seçer","Hafif kutuyla duruşu gösterir"],
"Islak elle prize dokunmama ve kabloyu fişten tutarak çekme":["Riskli görseli seçer","Maket üzerinde fişle kabloyu ayırır","Islak el senaryosunda yardım ister"],
"Yangın söndürücü yerini gösterme ve alarm butonunu tanıma":["Alarm simgesini tanır","Planda söndürücüyü bulur","Alarm noktasını yerinde gösterir"],
"Alarm anında toplanma alanına sakin biçimde çıkma":["Alarmı tanır","Görevliyle çıkış rotasını izler","Toplanma noktasında grubuna katılır"],
"İlk yardım dolabının yerini bilme ve küçük yaralanmada bildirme":["Dolap simgesini seçer","Dolabın yerini gösterir","Örnek yaralanmayı öğretmene bildirir"],
"Arıza, dökülme veya kesik durumunda ustaya/öğretmene bildirme":["Olayı kartta tanır","Sorumluyu belirler","Olayı ve yerini iletir"],
"Çalışma öncesi 5 maddelik İSG başlangıç listesini doldurma":["Listeyi bulur","Her koşulu yerinde kontrol eder","Beş maddeyi işaretleyip eksikleri bildirir"],
"Vardiya/atölye saatine ve mola süresine uyma":["Başlama saatini okur","Mola alarmını ayarlar","Süresinde işe döner"],
"Günlük 3 görevlik iş emri panosundan sıradaki işi belirleme":["Üç görevi sıralar","Tamamlananı işaretler","Sıradaki görevi seçer"],
"5 basamaklı yazılı/görsel iş talimatını bağımsız uygulama":["Talimatı sıraya dizer","İlk üç adımı uygular","Beş adımı bağımsız tamamlar"],
"30 dakikalık atölye bloğunda görevde kalma":["On dakika çalışır","Yirmi dakika görevini sürdürür","Otuz dakikalık bloğu tamamlar"],
"Verilen siparişi/görevi hedef adette eksiksiz bitirme":["Hedef adedi okur","Üretileni sayar","Eksikleri tamamlayıp sayıyı doğrular"],
"Bir görevi bitirdiğinde listedeki ikinci göreve geçme":["İlk işi tamamlar","Listede işaretler","İkinci işe başlar"],
"Malzeme bittiğinde veya takıldığında uygun dille destek isteme":["Eksik malzemeyi gösterir","Gerekli desteği adlandırır","Sorumludan yardım ister"],
"Yapıcı geri bildirimi sakin dinleyip adımı düzeltme":["Öneriyi kendi sözüyle aktarır","Hatalı adımı tekrarlar","Yeni sonucu kontrol eder"],
"Belirlenen sürede standart kalite ölçütünü koruma":["Kalite örneğini seçer","Ara kontrolde ürünü karşılaştırır","Süre sonunda ölçütü doğrular"],
"Plan dışı yeni iş verildiğinde sakin biçimde geçiş yapma":["Yeni görevi tanımlar","Önceki işin kaldığı yeri işaretler","Yeni işi yönergeye göre başlatır"],
"Günlük yapılan iş sayısını basit çizelgeye işaretleme":["Tarih satırını bulur","Her ürün için çetele tutar","Günlük toplamı kaydeder"],
"Gün sonunda tamamlanan ve kalan işi sorumlusuna raporlama":["Biten işleri sayar","Kalanları listeler","İki toplamı sorumluya iletir"],
"Çalışma tezgâhını ve ham malzemeyi sırayla hazırlama":["Tezgâhı boşaltır","Malzemeyi listeden seçer","Kullanım sırasına dizer"],
"Üretim öncesi eksik veya hasarlı ham maddeyi ayırma":["Örnek malzemeyi tanır","Hasarlı parçayı ayırır","Eksik miktarı bildirir"],
"Dijital terazi veya ölçü kabıyla istenen miktarı ayarlama":["Ölçü birimini seçer","Göstergeyi okur","Hedef miktarı doğrular"],
"Şablon kullanarak ürünleri eşit ölçüde kesme veya katlama":["Şablonu hizalar","Çizgiden katlar","Ürünlerin ölçülerini karşılaştırır"],
"Ürünü zarar vermeden kutulama ve etiket yapıştırma":["Uygun kutuyu seçer","Ürünü koruyarak yerleştirir","Etiketi işaretli alana yapıştırır"],
"Etiketteki ürün adı, tarih ve adet bilgisini doğrulama":["Ürün adını eşler","Tarihi kontrol eder","Adedi fişle karşılaştırır"],
"Hazır paketleri ezilmeyecek biçimde kolileyip bantlama":["Kutuyu boyuta göre seçer","Paketleri ezmeden dizer","Koliyi bantla kapatır"],
"Ürünleri son kullanma tarihi veya koda göre rafa dizme":["Raf kodunu okur","Ürünleri tarihe göre sıralar","Uygun rafa yerleştirir"],
"Raftaki ürün adedini sayıp azalan ürünü işaretleme":["Rafı sayar","Alt sınırla karşılaştırır","Azalan ürünü işaretler"],
"Hazırlanan ürünü düzenli biçimde teslim alan birime verme":["Teslim birimini belirler","Ürünleri listeyle eşler","Sorumluya düzenli teslim eder"],
"Kullanılan ekipmanı temizleyip kuru biçimde kaldırma":["Temizlenecek aracı seçer","Yönergeyle temizler","Kuruluğunu kontrol edip kaldırır"],
"Üretim artıklarını (karton, plastik, organik) ayrıştırıp çıkarma":["Kutu simgelerini tanır","Kartonla plastiği ayırır","Organik artığı uygun kutuya bırakır"],
"10'lu, 20'li ve 50'li gruplama ve stok sayımı":["Onarlı gruplar kurar","Yirmili ve ellili gruplar oluşturur","Artanlarla birlikte stok toplamını bulur"],
"Başlangıç, mola ve bitiş saatlerini takip etme":["Başlangıcı gösterir","Mola aralığını işaretler","Bitiş saatini izler"],
"Başlangıç ve bitiş saatine göre toplam çalışma saatini bulma":["İki saati okur","Saat çizgisinde aralığı bulur","Molayı düşüp çalışma süresini hesaplar"],
"Metre, santimetre, kilogram, gram ve litre temel okuma":["Ölçü türünü seçer","Birim simgesini okur","Beş birimi örnek ölçülerle eşler"],
"Temel malzeme ölçüsünü 2 katına çıkarma veya yarıya bölme":["Başlangıç miktarını okur","İki katını bulur","İlk miktarın yarısını hesaplar"],
"Temel satış tutarı ve hesap makinesiyle para üstü hesabı":["Satış toplamını bulur","Ödenen parayı girer","Para üstünü hesaplayıp kontrol eder"],
"Tek ürün fiyatından 2–5 adetlik toplam tutarı hesaplama":["Birim fiyatı bulur","Adetle çarpar","İki ila beş ürünün tutarını karşılaştırır"],
"100–500 TL arası ürünlerde %10 ve %50 indirimi bulma":["Etiket fiyatını okur","Yüzde on indirimi bulur","Yüzde elli indirimle karşılaştırır"],
"Haftalık üretim/katılım tablosundan toplam bulma":["Haftanın satırlarını bulur","Günlük değerleri toplar","Toplamı tabloya kaydeder"],
"Hedef siparişten mevcut stoğu çıkarıp eksiği bulma":["Sipariş sayısını okur","Mevcut stoğu belirler","Eksik adedi çıkarma işlemiyle bulur"],
"Aylık gelir, zorunlu gider ve birikim ayrımı":["Gelirleri işaretler","Zorunlu giderleri ayırır","Birikime kalan tutarı bulur"],
"Kendi maaş/staj ücret tarihini takip etme ve kart güvenliği":["Ödeme tarihini bulur","Takvime hatırlatma koyar","Şifre talebini canlandırmada reddeder"],
"Evden staj/iş yerine güvenli ulaşım planı":["Başlangıç ve varışı gösterir","Ulaşım aracını seçer","Çıkış saatini ve rotayı planlar"],
"Staj devam çizelgesi ve günlük iş kaydını takip etme":["Çizelgede günü bulur","Katılımı işaretler","Günlük işi kaydeder"],
"Hastalık veya gecikme durumunda iş yerine zamanında haber verme":["Bildirim nedenini belirtir","İlgili kişiyi seçer","Örnek gecikme mesajını zamanında hazırlar"],
"Staj gününden bir akşam önce kıyafet, kimlik ve dosyasını hazırlama":["Ertesi günün listesini açar","Giysiyi hazırlar","Kimlik ve dosyayı kontrol eder"],
"Çalışma saati, hafta tatili ve ücret bilgisini temel metinden tanıma":["Metinde saatleri bulur","Tatil gününü işaretler","Ücret bilgisini forma aktarır"],
"İzin, arıza veya sorun olduğunda kime başvuracağını bilme":["Sorunu sınıflandırır","Yetkiliyi karttan seçer","Üç durumda başvuru yolunu gösterir"],
"EKPSS, İŞKUR engelli istihdamı ve temel işçi hakları":["EKPSS ve İŞKUR başlıklarını ayırır","Örnek ihtiyacı ilgili hizmetle eşler","Hak bilgisi için başvuru kaynağı gösterir"],
"Temel eğitim, atölye becerileri ve iletişim bilgisiyle 1 sayfalık CV":["Eğitim bilgisini yazar","Atölye becerilerini örnekler","Örnek iletişim bilgileriyle tek sayfalık öz geçmiş düzenler"],
"İş görüşmesinde kendini ve yapabildiği işleri tanıtma":["Kendisini tanıtır","Yapabildiği işleri sıralar","Bir işi örnekle açıklar"],
"Yeni bir iş ortamında 3 temel uyum adımını uygulama":["Sorumluyla tanışır","Çalışma alanını bulur","İlk görevini teyit eder"],
"Kötü muamele veya haksız talebi koordinatör öğretmene bildirme":["Uygunsuz talebi tanır","Destek isteyeceği kişiyi gösterir","Örnek olayı koordinatöre aktarır"],
"Haftalık çalışma performansını 3 ölçütle gözden geçirme":["Haftalık kaydı açar","Üç ölçütü işaretler","Sonraki hafta için hedef seçer"],
"Atölyeye girmeden önce bone, önlük ve kaymaz ayakkabı giyme; takı/saat çıkarma ve 6 adımlı el yıkama rutinini tamamlama":["Kıyafet kartını inceler","Bone ve önlüğü giyer","Ayakkabısını kontrol eder"],
"Çiğ sebze-meyveyi akar suda yıkayıp çürük kısımlarını ayıklama ve renk kodlu doğrama tahtasını (yeşil: sebze, kırmızı: et) doğru seçme":["Bozuk ürünü tanır","Uygun ürünü ayırır","Akar suda yıkamayı gösterir"],
"Su bardağı, yemek kaşığı ve dijital mutfak terazisi kullanarak 100 g, 250 g veya 1 bardak temel malzemeyi doğru ölçme":["Tarifteki ölçüyü okur","Bardak ve kaşığı eşler","Terazide miktarı doğrular"],
"Parmak uçlarını içe kıvıran güvenli tutuşla (pençe tutuşu) yumuşak sebze/peynir doğrayıp 5 adımlı sandviç veya salata hazırlama":["Modelde el konumunu seçer","Araçsız tutuşu gösterir","Öğretmen gözetiminde eğitim aracıyla prova yapar"],
"Sıcak tepsi/tencereye fırın eldiveniyle yaklaşma, tencere sapını içe çevirme ve iş bitiminde ocağın kapalı olduğunu kontrol etme":["Sıcak yüzeyi tanır","Uygun eldiveni seçer","Soğuk modelle gözetimli prova yapar"],
"Şablon yerleşime göre tabak, çatal (sol), bıçak-kaşık (sağ), peçete ve bardağı doğru dizip tepsiyi dengeli taşıma":["Tabağı ortalar","Çatalı sola yerleştirir","Sağdaki gereçleri şablonla karşılaştırır"],
"Çay/su/meyve suyu siparişini bardağın 1 parmak altında doldurup sağ taraftan 'Afiyet olsun' diyerek güvenli servis etme":["İçeceği fişle eşler","Soğuk içecekle dolum yapar","Üstte bir parmak boşluğu gösterir"],
"Kiler/dolap raflarında son kullanma tarihi (SKT) yakın ürünleri öne, yeni gelenleri arkaya dizerek düzenli stok yerleşimi yapma":["Tarihleri okur","Geçerli ürünleri tarihe dizer","Yakın tarihli ürünü öne alır"],
"Kullanılan gereçleri sıyırma–yıkama–durulama–kurulama sırasıyla temizleyip organik/ambalaj atıklarını doğru kutuya ayırma":["Artıkları ayırır","Yıkayıp durular","Kurulayıp yerine kaldırır"],
"Basit resimli/yazılı sipariş fişindeki 3 kalemi okuyup hazırlık, servis ve toplama ekibinde kendi görevini aksatmadan tamamlama":["Üç kalemi okur","Ürünleri sıraya dizer","Siparişi fişle doğrular"],
"Kumaş makası, iğne, toplu iğne yastığı, tığ ve yapıştırıcıyı güvenli alanında tutup iğneleri iş bitiminde sayarak yastığa takma":["Araçları adlandırır","Her aracı işle eşler","Gözetim gerektirenleri gösterir"],
"Karton şablonu kumaş/keçe üzerine sabitleyip tebeşirle kenarını çizerek çizgi üzerinden düzgün kesme":["Şablonu hizalar","Kumaşa sabitler","Tebeşirle çevresini çizer"],
"İplik geçirici aparat yardımıyla büyük gözlü iğneye iplik geçirip ipin ucuna açılmayacak temel başlangıç düğümü atma":["İğne gözünü gösterir","İpliği aparata yerleştirir","Küt iğneye aparatla iplik geçirir"],
"İşaretli noktalar boyunca iki keçe veya kumaş parçasını eşit aralıklı teyel veya kenar dikişiyle birleştirme":["Keçeleri hizalar","İşaretleri takip eder","Eş aralıklı dikişi örnekle karşılaştırır"],
"İki veya dört delikli düğmeyi kumaş üzerinde işaretli noktaya çapraz/paralel geçirip arkadan sağlamlaştırarak dikme":["Düğme yerini bulur","Delikleri hizalar","Gözetimle düğmeyi sabitler"],
"2–3 renkli boncuk veya makrome ipiyle belirli renk/düğüm örüntüsünü takip ederek bileklik, anahtarlık veya kordon üretme":["Renkleri sıralar","Örnek birimi oluşturur","Örüntüyü üç kez tekrarlar"],
"Ahşap el dokuma çerçevesinde 'bir üstten–bir alttan' atkı geçişiyle düzenli kenarlı küçük dokuma parçası örme":["Çözgüleri gösterir","Üst ve alt geçişi dener","Atkıyı sıra boyunca geçirir"],
"Havlu, tişört veya bez çantayı katlama tahtasıyla eşit katlama ve ütü güvenlik kurallarını (sıcak taban, fiş çekme, dik bırakma) uygulama":["Ürünü tahtaya serer","Kanatları sırayla kapatır","Katlı kenarları hizalar"],
"Tamamlanan tekstil/el işi ürününde sarkan iplikleri temizleme, yapıştırıcı izi veya sökük kontrolü yaparak ürünü onarma":["Sarkan ipliği gösterir","Gözetimle fazlalığı giderir","Son görünümü kontrol eder"],
"Kalite onaylı ürünü karton/şeffaf ambalaja yerleştirip bakım/isim etiketi yapıştırma ve artan iplik/kumaşları renk kutularına ayırma":["Onay işaretini bulur","Ürünü ambalaja koyar","Bakım etiketini ekler"],
"Bahçe çalışması öncesi eldiven, şapka/bot giyme; el küreği, tırmık ve budama makasını güvenli taşıma ve temizleyip rafa asma":["Bahçe giysisini seçer","Koruyucu donanımı giyer","El küreğini yönergeyle taşır"],
"Ölçek kabıyla belirlenen oranda (ör. 2 ölçü toprak + 1 ölçü torf) ekim harcı hazırlayıp saksıyı üstten 2 cm boşluk kalacak şekilde doldurma":["Karışım oranını okur","Kapla bileşenleri ölçer","Karışımı örnek oranla doğrular"],
"Büyük tohumları (fasulye, bezelye, ayçiçeği, marul) parmak boğumu/çubuk derinlik işaretine göre toprağa yerleştirip üzerini hafifçe örtme":["Tohumu seçer","Ekim noktasına yerleştirir","Üzerini görsele göre örter"],
"Viyolden fideyi kök toprağını dağıtmadan çıkarıp açılan çukura dik yerleştirme ve çevresini hafifçe sıkıştırma":["Fide yuvasını hazırlar","Kök toprağını koruyarak çıkarır","Fideyi yuvaya yerleştirir"],
"Parmağıyla toprağın nemini kontrol edip kuru olan saksı/tarha süzgeçli sulama kabıyla yaprakları ezmeden ölçülü su verme":["Toprağın nemini kontrol eder","Kuru saksıyı seçer","Belirlenen ölçüde sular"],
"Ekili bitki ile istenmeyen yabancı otu görsel farkından ayırıp eldiven/el çapasıyla kültür bitkisine zarar vermeden temizleme":["Ekili bitkiyi görselden tanır","Yaprak biçimini karşılaştırır","Farklı otu öğretmenine gösterir"],
"Ektiği bitkinin adını ve ekim tarihini suya dayanıklı etikete yazıp haftalık boy/yaprak değişimini basit tabloya işaretleme":["Bitki adını yazar","Ekim tarihini ekler","Etiketi doğru saksıya takar"],
"Kuru yaprak, sebze/meyve kabuğu gibi kompostlanabilir organik atıkları plastik/cam atıklardan ayırıp kompost kutusuna aktarma":["Kuru yaprağı seçer","Organik kabukları ayırır","Uygun artıkları kompost kabına bırakır"],
"Olgunlaşmış sebze/meyve veya aromatik bitkiyi (nane, maydanoz, domates) renginden/boyutundan tanıyıp zedelemeden toplayıp kasalama":["Olgunluk görselini seçer","Ürünü örnekle karşılaştırır","Gözetimle hasat edip kaba koyar"],
"Sera veya sınıf bitkilerinin havalandırma, güneş ışığı yönü ve kurumuş yaprak temizliği rutinini haftalık çizelgeyle sürdürme":["Işığın yönünü gösterir","Havalandırma zamanını bulur","Bakım çizelgesini işaretler"],
"Bilgisayarı güç düğmesinden açma, doğru oturma mesafesini koruma ve çalışma bitince 'Başlat → Bilgisayarı Kapat' adımıyla güvenli kapatma":["Bilgisayarı açar","Oturma mesafesini ayarlar","Oturumu menüden kapatır"],
"Karışık verilen 8 belgeyi tarih veya renk/konu etiketine göre ayırıp delgeçle düzgün delerek telli/klasör dosyasına takma":["Etiketleri okur","Ayırma ölçütünü seçer","Sekiz belgeyi dosyalar"],
"6 farklı isim veya tarih etiketli dosyayı A'dan Z'ye ya da eskiden yeniye doğru arşiv rafında sıralama":["İlk dosyayı bulur","Etiketleri karşılaştırır","Altı dosyayı sıraya dizer"],
"Belgeyi cam yüzeye hizalı yerleştirme, kopya adedini (1–5) seçme, kopyala tuşuna basma ve orijinal belgeyi geri alma":["Örnek belgeyi hizalar","Kopya sayısını seçer","Çıktı adedini kontrol eder"],
"Word/LibreOffice programında 3 satırlık kısa bir duyuru/liste yazıp (ad, tarih, başlık) 'Farklı Kaydet' ile ilgili klasöre kaydetme":["Belgeyi açar","Üç satır metin yazar","Dosyayı belirtilen adla kaydeder"],
"Hazır şablonlu tabloda (Ürün Adı – Adet – Birim) 6 satırlık ofis sarf malzemesi verisini doğru hücrelere girme":["Sütunları tanır","İlk ürünü satıra girer","Altı satırı kaynakla karşılaştırır"],
"Dolaptaki A4 kâğıt, kalem, dosya ve zımba teli gibi 5 temel ofis malzemesini sayıp bitmek üzere olanı istek formuna işaretleme":["Malzeme adlarını eşler","Beş kalemi sayar","Stok listesini günceller"],
"Konu satırı, saygılı hitap ('Sayın ...'), 2 cümlelik net mesaj ve kapanış içeren kısa kurum içi mesaj/e-posta şablonunu doldurma":["Konu satırını yazar","Uygun hitabı seçer","İki cümlelik taslağı gözden geçirir"],
"Ofise gelen misafiri güler yüzle 'Hoş geldiniz, kime bakmıştınız?' diyerek karşılama ve arayan kişinin adı-numarasını not formuna yazma":["Misafiri selamlar","Görüşeceği kişiyi sorar","İlgili birime yönlendirir"],
"Kişisel bilgi içeren belgeleri masada açık bırakmama, ekranı kilitleme (Win+L) ve kurum şifresini başkasıyla paylaşmama kurallarını uygulama":["Özel belgeyi ayırt eder","Belgeyi kapalı alana kaldırır","Masadan ayrılırken ekranı kilitler"],
"Kırmızı, sarı ve mavi ana renkleri ayırıp ikili karışım yapma":["Üç ana rengi seçer","İki rengi karıştırır","Oluşan rengi örnekle eşler"],
"Temel renk ve çizgilerle duygu/düşünce ifade etme":["Duygusunu seçer","Bir renk ve çizgi belirler","Çizimini duygu sözcüğüyle anlatır"],
"Düz, kırık, dalgalı ve dairesel çizgilerle desen oluşturma":["Düz ve kırık çizgiyi ayırır","Dalga ve daire çizer","Dört çizgiyi desende birleştirir"],
"Kesme, yapıştırma ve kolaj çalışmasını tamamlama":["Parçaları keser","Taslağa yerleştirir","Kolajı yapıştırarak tamamlar"],
"Geometrik ve organik biçimleri resimde kullanma":["Geometrik biçim çizer","Doğadan biçim seçer","İkisini resimde birleştirir"],
"Büyük bir kompozisyonda ön-arka alanı taşmadan boyama":["Ön alanı gösterir","Arka alanı boyar","Ortak sınırı koruyarak önü renklendirir"],
"Kil/oyun hamuruyla basit üç boyutlu figür yapma":["Figürü seçer","Hamura hacim verir","Parçaları birleştirir"],
"Patates, yaprak veya süngerle ritmik baskı deseni yapma":["Kalıbı seçer","Deneme baskısı yapar","İzleri eş aralıkla sıralar"],
"Geleneksel desen veya sanat eserini inceleme":["Motifi bulur","Renkleri belirtir","Tekrar eden biçimi gösterir"],
"Etkinlik sonunda boya ve malzemelerini toplama":["Kapakları kapatır","Araçları gruplar","Malzemeleri yerine koyar"],
"Ses kaynaklarını (doğal/yapay, ince/kalın) ayırt etme":["Kaynağı gösterir","Doğal ve yapayı ayırır","İnce ve kalın sesi karşılaştırır"],
"Müzik durduğunda hareketi durdurup başladığında sürdürme":["Sesle harekete başlar","Sessizlikte durur","Yeni başlangıçta devam eder"],
"İki ve dört vuruşlu basit ritmi alkışla tekrarlama":["Vuruşları sayar","İki vuruşu alkışlar","Dört vuruşu tekrarlar"],
"Alkış, diz vurma ve ayakla 2 öğeli ritim kalıbı uygulama":["İki hareket seçer","Sırayla uygular","Aynı sırayı koruyarak tekrarlar"],
"Hızlı-yavaş ve hafif-kuvvetli müzik ayrımı":["Tempoyu gösterir","Gürlüğü ayırt eder","İki özelliği kartla belirtir"],
"Temel ritim ve okul çalgılarını tanıma":["Görselden çalgı seçer","Sesini tanır","Ritim çalgılarını gruplar"],
"Ritim çubuğu veya marakasla kısa şarkıya düzenli vuruşla eşlik":["Vuruşu eliyle gösterir","Çalgıyla eşlik eder","Bitişe kadar tempoyu korur"],
"Yaşına uygun kısa okul şarkısına eşlik etme":["Başlama işaretini izler","Grupla katılır","Bitişte grupla durur"],
"İstiklâl Marşı sırasında uygun duruş ve ilk kıtaya katılım":["Marşı tanır","Uygun duruşu gösterir","İlk kıtaya grupla katılır"],
"Müzik etkinliğinde sırasını bekleme ve dinleme":["Arkadaşını dinler","Sıra işaretini bekler","Kendi bölümünde katılır"],
"Etkinlik öncesi 3 temel ısınma hareketini yapma":["Modeli izler","İki hareketi tekrarlar","Üç hareketi sırayla yapar"],
"İşaretli alanda çarpışmadan yürüme, yavaş koşma ve durma":["Alanı gösterir","Aralık bırakarak yürür","Yavaş koşuda mesafeyi korur"],
"Çizgi üzerinde yürüme, sıçrama ve tek ayak denge":["Çizgide yürür","Yerinde sıçrar","Tek ayakta denge gösterir"],
"Alçak engelden çift ayakla atlama ve dengeyle inme":["Engelin önünde durur","İki ayakla sıçrar","İnişte dengesini korur"],
"Yumuşak topu iki elle atma ve yakalama":["Topu iki elle kavrar","Eşine atar","Gelen topu yakalar"],
"Yumuşak topu 4 metre boyunca ayak içiyle kontrol ederek sürme":["Topu ayak içiyle iter","İki metre kontrol eder","Dört metrede topu durdurur"],
"Müzik eşliğinde temel koordinasyon hareketleri":["Ritme adım atar","Kol hareketini ekler","İki hareketi eş zamanlı yapar"],
"Basit eğitsel oyun kurallarına ve sıraya uyma":["Kuralı gösterir","Sırasını bekler","Kurala uygun hamle yapar"],
"1 akranla ortak halka veya topu düşürmeden hedefe taşıma":["Eşiyle aracı kavrar","Birlikte ilerler","Düşürmeden hedefe taşır"],
"Oyunda kaybettiğinde sakin tepki verme":["Duygusunu belirtir","Kısa mola ister","Rakibini kutlayıp oyuna döner"],
"Sıcak (kırmızı-sarı-turuncu) ve soğuk (mavi-yeşil-mor) renkleri ayırma":["Sıcak rengi seçer","Soğuk renkleri gruplar","İki grubu resimde ayırır"],
"Farklı yüzey dokularını (yaprak, bozuk para, karton) kâğıda aktarma":["Yüzey seçer","Kâğıtta doku izi çıkarır","İki izi karşılaştırır"],
"Resimde yakın nesneyi büyük, uzak nesneyi küçük çizme":["Yakını gösterir","Uzağı küçük çizer","Boyut farkıyla derinlik verir"],
"Karton rulo veya kutuyla 3 parçalı basit figür/araç tasarlama":["Üç parça seçer","Figürü taslakta kurar","Parçaları sabitler"],
"Şarkı söylerken bağırmadan, nefes yerlerine uyarak söyleme":["Nefes yerini gösterir","Konuşma düzeyinde ses verir","Gruba bağırmadan eşlik eder"],
"Uzun ve kısa süreli sesleri görsel çizgilerle (— ve ·) eşleştirme":["Süreleri karşılaştırır","Kısa sesi çizgiyle gösterir","İki süreyi sırayla işaretler"],
"4 vuruşlu özgün bir alkış-sessizlik (es) ritmi oluşturup çalma":["Dört kutu çizer","Sessizlik yerini belirler","Kendi dizisini alkışla sunar"],
"Dinlediği 4 kısa ezginin neşeli, sakin veya coşkulu havasını seçme":["Duygu kartlarını ayırır","Dinletiye kart seçer","Dört seçimini gerekçelendirir"],
"4 huni arasında zikzak koşu parkurunu devirmeden tamamlama":["Başlangıcı bulur","Hunilerde yön değiştirir","Dört huniyi devirmeden geçer"],
"Yere serili 4 çember içine tek ve çift ayakla sıçrayarak ilerleme":["İlk halkaya adım atar","Tek ve çift ayak sıçrar","Dört halkayı sırayla geçer"],
"Basketbol/plastik topu yerinde 5 kez art arda sektirme":["Topu bir kez sektirir","Üç sektirmeyi bağlar","Beş kez kontrolü sürdürür"],
"Mendil kapmaca veya yağ satarım oyununda rolünü kurala uygun yapma":["Rolünü söyler","İşareti bekler","Rolüne göre oyunu tamamlar"],
"Tek rengin açık, orta ve koyu tonlarını baskı şiddetiyle oluşturma":["Orta tonu seçer","Açık ve koyu ton üretir","Üç tonu sırayla basar"],
"Katlanmış kâğıt veya kareli ızgarada simetrik motif tamamlama":["Ekseni belirler","Eş uzaklıktaki noktaları bulur","Simetrik deseni tamamlar"],
"Çevre veya kitap haftası için başlık ve görsel içeren A4 afiş yapma":["Temayı seçer","Başlık yazar","Görselle başlığı afişte düzenler"],
"Masaya konulan 2 basit nesneyi (elma ve bardak) oranına dikkat ederek çizme":["İki nesneyi karşılaştırır","Dış hatları çizer","Boyut oranını kontrol eder"],
"Dörtlük (ta), sekizlik (ti-ti) ve dörtlük sus (es) sembollerini okuma":["Simgeleri ayırır","Susu işaretler","Üç değeri süreleriyle eşler"],
"Hafif (p) ve kuvvetli (f) geçişlerini şarkı ve ritimde uygulama":["İki işareti tanır","Ses düzeyini değiştirir","Geçişleri işarete göre uygular"],
"Dinlediği 5 kısa ezginin tizleştiğini (çıkıcı) veya pesleştiğini (inici) ayırma":["İki sesi karşılaştırır","Yönü okla gösterir","Beş örneği yönüne göre ayırır"],
"2 okul marşı ve 2 çocuk türküsünü ritmine uyarak birlikte söyleme":["Marş ve türküyü ayırır","Temel vuruşu izler","Dört örneğe ritimle katılır"],
"Egzersiz öncesi ve sonrası kalp atış hızı farkını hissedip 3 esneme yapma":["İlk ölçümü kaydeder","Son ölçümü yazar","İki hızı karşılaştırır"],
"Tek başına veya sallanan uzun ipten art arda 5 kez atlama":["İpin dönüşünü izler","İki atlayışı bağlar","Beş kez art arda atlar"],
"3 metre mesafedeki arkadaşına göğüs pası verip dönen topu yakalama":["Eşine yönelir","Göğüs pası verir","Üç metreden paslaşıp yakalar"],
"4 kişilik bayrak yarışında değişim çizgisine uyup sırayı devretme":["Sırasını belirler","Çizgiye ulaşır","Bayrağı arkadaşına aktarır"],
"Ufuk çizgisi kullanarak ön, orta ve arka plan derinliği oluşturma":["Ufuk çizgisini çizer","Üç alanı ayırır","Nesneleri derinliğe göre yerleştirir"],
"Basit bir küre veya silindir çiziminde ışık yönüne göre gölgeleme yapma":["Işık yönünü gösterir","Aydınlık bölgeyi ayırır","Gölgeyle hacim verir"],
"Geleneksel Türk çini veya kilim motiflerinden 1 deseni kareli zeminde renklendirme":["Motif seçer","Ana biçimi çizer","Tekrarlı süsleme oluşturur"],
"Gösterilen bir tabloyu konu, renk ve duygu açısından 3 cümleyle yorumlama":["Konuyu söyler","Baskın rengi seçer","Duygusunu renkle ilişkilendirir"],
"Sol anahtarlı dizekte Do, Re, Mi, Fa, Sol notalarının yerini tanıma":["Sol anahtarını bulur","Çizgi ve aralıkları sayar","Beş notayı dizekte gösterir"],
"İkilik (2 vuruş), dörtlük (1 vuruş) ve sekizlik notaları ritmik okuma":["Değerleri tanır","Vuruş sürelerini eşler","Üç süreyi karşılaştırır"],
"Telli, üflemeli ve vurmalı 9 çalgıyı görsel ve sesinden gruplama":["Ses kaynağını tanır","Görselle sesi eşler","Dokuz çalgıyı üç aileye ayırır"],
"İstiklâl Marşı'nın ilk iki kıtasını ve 2 millî bayram marşını tempoyla söyleme":["Marşı ayırt eder","İki kıtaya grupla katılır","Diğer iki marşta tempoyu izler"],
"Koşma, sıçrama, denge ve yön değiştirmeyi tek parkurda tamamlama":["Parkur sırasını gösterir","Koşu ve sıçramayı bağlar","Dengeyi koruyarak yön değiştirir"],
"Hafif topu ayakla 5 m hedefe gönderme veya el içi pasla havada tutma":["Hedefi seçer","Topu yönlendirir","Beş metreden isabet sağlar"],
"Yakan top veya 3 pas oyununda açık alan seçip takım arkadaşına pas verme":["Boş alanı gösterir","Uygun konuma geçer","Takım arkadaşına pas verir"],
"Oyun içinde itiraz etmeden hakem/öğretmen kararına uyup rakibi tebrik etme":["Kararı dinler","Yeni konumuna geçer","İşaretle oyuna döner"],
"Ufuk çizgisi ve tek kaçış noktası kullanarak basit koridor veya yol çizme":["Ufku çizer","Kaçış noktasını belirler","Derinlik çizgilerini noktada birleştirir"],
"Renk çemberinde 3 zıt renk çiftini (kırmızı-yeşil, mavi-turuncu, sarı-mor) kullanma":["Renk çemberini okur","Karşı rengi seçer","Üç zıt çifti eşler"],
"Karton veya köpük tabak üzerine kazıma yaparak 2 net baskı kopyası alma":["Yüzeye desen çizer","Küt araçla iz oluşturur","Deseni baskıya aktarır"],
"Sanal müze veya katalogdan seçilen 1 Anadolu eserinin 3 özelliğini raporlama":["Eseri seçer","Katalog bilgisini bulur","Eserin özelliğini görselden açıklar"],
"Temel ölçü ve ritim kalıplarını seslendirme":["Ölçüyü tanır","Vuruşları sayar","Kalıbı seslendirir"],
"2/4 ve 4/4'lük ölçülerde güçlü-zayıf vuruşları el hareketiyle gösterme":["Ölçüleri ayırır","Güçlü vuruşu gösterir","İki ölçüde vurguyu korur"],
"Temel nota değerleri ve dinamik işaretleri tanıma":["Nota değerini okur","Gürlük simgesini seçer","Süre ve gürlüğü ayrı gösterir"],
"Sol anahtarında bir oktav içindeki 8 notanın yerini dizekte gösterme":["Başlangıç notasını bulur","Çizgi ve aralıkları izler","Sekiz notayı yerleştirir"],
"İstiklâl Marşı ve temel marş/şarkıları doğru söyleme":["Marşı tanır","Giriş işaretini izler","Grupla ses uyumunu korur"],
"Basit bir ezgiye ritim veya çalgıyla eşlik etme":["Nabzı alkışla izler","Çalgıyla katılır","Bitişte eşliği sonlandırır"],
"Sınıfta 2 gruplu basit ritim kanonunda kendi grubunun temposunu koruma":["Grubunu belirler","Giriş sırasını bekler","Diğer grupla kendi ritmini sürdürür"],
"Türk müziği ve dünya müziklerinden temel türleri tanıma":["Çalgı sesini tanır","Türleri karşılaştırır","Dinletileri türle eşler"],
"4 farklı yöreye ait halk türküsü/oyun havasını çalgısıyla eşleştirme":["Yöreleri gösterir","Dinletide ayırt edici özellik bulur","Dört örneği yöreyle eşler"],
"Müzik dinleme kültürü ve konser/etkinlik adabı":["Dinleme kuralı seçer","Sunumu kesmeden dinler","Uygun zamanda alkışlar"],
"Zemin koordinasyon merdiveninde 3 farklı ayak geçişini ritmik tamamlama":["İlk adımı gösterir","İki diziyi uygular","Üç ayak düzenini parkurda tamamlar"],
"Hafif topla 2 metre mesafede eşli 4 pas serisi oluşturma":["Eşiyle mesafe alır","İki pas yapar","İki metreden dört pası tamamlar"],
"3 huni arasında top sürerek hedefe çift elle şut/atış yapma":["Topu yönlendirir","Üç huniyi geçer","Çift elle hedefe atar"],
"Çift omuzlu çanta taşıma ve masa başı dik oturuş kurallarını uygulama":["Askıları kontrol eder","Çantayı iki omuzda taşır","Masada örnek oturuşu gösterir"],
"Temel kılavuz çizgileriyle göz, burun ve ağız yerleşimini orantılı çizme":["Yüz eksenini çizer","Göz hizasını belirler","Burun ve ağzı oranlar"],
"Tek bir rengi beyaz ve siyahla açıp koyulaştırarak en az 5 tonlu kompozisyon yapma":["Ana tonu seçer","Beyazla ton açar","Siyahla koyulaştırıp tonları dizer"],
"Okuduğu bir öykü için tipografi ve görsel uyumlu kitap kapağı tasarlama":["Öykü temasını seçer","Başlığa yazı biçimi belirler","Kapakta görsel ve yazıyı dengeler"],
"Kil veya katmanlı kartonla alçak kabartma yüzey tasarımı oluşturma":["Zemin hazırlar","Katmanları oluşturur","Kabartma yüzeyini tamamlar"],
"Noktalı ikilik (3 vuruş) ve 3/4'lük vals ritmini alkış/çalgıyla seslendirme":["Noktayı gösterir","Üç vuruşu sayar","Üç zamanlı ölçüde vurgu yapar"],
"Diyez (#) ve bemol (b) işaretlerinin sesi yarım ses incelttiğini/kalınlaştırdığını tanıma":["İşaretleri ayırır","Değişim yönünü belirtir","Yarım ses farkını gösterir"],
"5–6 notadan oluşan 4 ölçülük basit bir ezgiyi melodika/blokflütle çalma":["Nota alanını belirler","Ölçü sınırlarını işaretler","Dört ölçüyü sırayla izler"],
"İki sesli basit bir koro/ritim etkinliğinde kendi sesini grubun gürlüğüne uyarlama":["Kendi bölümünü tanır","Giriş zamanını izler","Diğer sesle bölümünü sürdürür"],
"5 dakikalık tempolu yürüyüş-hafif koşu döngüsünde kendi nefes hızını ayarlama":["Yürüyüşle başlar","İşaretle tempo değiştirir","Beş dakikalık döngüyü tamamlar"],
"3'e 3 dar alan oyununda pas verip boş alana hareketlenme":["Pas seçeneğini bulur","Pas verir","Boş alana geçer"],
"Raketle tüy top veya hafif topu 3 kez ardışık raket üzerinde/file üstünden karşılama":["Raketi dengeler","Topa yön verir","Üç ardışık vuruş yapar"],
"Haftada en az 3 gün 30 dakikalık aktif hareket planlayıp günlüğe kaydetme":["Etkinliği seçer","Üç gün belirler","Otuz dakikalık süreleri çizelgeye işler"],
"Ufuk çizgisi üzerinde 2 kaçış noktasıyla köşeden görünen basit küp/bina çizme":["İki kaçış noktası koyar","Köşe çizgisini çizer","Yüzleri iki noktaya yöneltir"],
"Tarama (çapraz/paralel) ve ton geçişiyle bir nesneye 3 boyutlu hacim verme":["Paralel tarama yapar","Çapraz tarama ekler","Ton geçişiyle hacim verir"],
"Okul kulübü veya çevre teması için sade, okunaklı ve akılda kalıcı logo tasarlama":["Temayı simgeye dönüştürür","Yazıyı sadeleştirir","Küçük boyutta okunurluğu sınar"],
"Gerçekçilik, İzlenimcilik ve Kübizm örneklerinden 6 tabloyu temel özelliğiyle eşleştirme":["Biçimleri inceler","Işık kullanımını karşılaştırır","Üç akımı örneklerle eşler"],
"Türk halk müziğindeki 9/8'lik (2+2+2+3) aksak ritmi beden perküsyonuyla hissetme":["Dokuz birimi sayar","Dört grubu ayırır","Son üçlü grubu işaretler"],
"Türk halk müziği, Türk sanat müziği ve çoksesli batı müziği örneklerini dinleyerek ayırma":["Dinletide çalgı seçer","Ses dokusunu karşılaştırır","Üç grubu örnekle ayırır"],
"Basit bir 4 ölçülük ritim döngüsünü çalgı veya ücretsiz ritim uygulamasıyla kaydetme":["Dört ölçüyü işaretler","Çalgıyla döngüyü dener","Tekrarda tempoyu korur"],
"Atatürk'ün çoksesli müzik ve halk müziği derlemelerine katkılarını 4 örnekle eşleştirme":["Derleme örneği bulur","Çokseslilik çalışmasını tanıtır","İki girişimin amacını açıklar"],
"Egzersiz öncesi ve sonrası bilek/boyundan 15 saniyelik nabzını sayıp 4 ile çarpma":["On beş saniyeyi izler","Ölçümleri kaydeder","Önce ve sonrayı karşılaştırır"],
"Alttan güvenli servis atışı yapıp 3'e 3 oyunda kendi saha bölgesini koruma":["Servis konumu alır","Alttan servis yapar","Takım düzenine geçer"],
"30 metre koşuda çıkış komutlarına uyma ve durarak uzun atlama tekniğini uygulama":["Çıkış komutunu bekler","Otuz metreyi tamamlar","Bitişte kontrollü yavaşlar"],
"Egzersiz öncesi/sonrası su ve dengeli öğün seçimini 6 senaryoda doğru belirleme":["İçecek kartını seçer","Öğün örneklerini karşılaştırır","Seçimini etkinlik zamanıyla ilişkilendirir"],
"Temel eklem çizgisiyle (çöp figürden hacme) yürüyen veya spor yapan figür çizme":["Eklem noktalarını yerleştirir","Hareket eksenini çizer","Figüre hacim ekler"],
"İklim, bağımlılık veya akran saygısı temasında yazı-görsel hiyerarşili afiş tasarlama":["Mesajı seçer","Sembol tasarlar","Afişi hedef kitleye sunar"],
"4 karelik görsel öykü panosunda kamera açısı (yakın-geniş) ve sahne akışı kurma":["Olay sırasını kurar","Bakış açılarını seçer","Dört kareyi tamamlar"],
"Dönem boyu yaptığı 3 çalışmayı seçip her biri için 2 cümlelik teknik açıklama yazma":["Üç ürün seçer","Her ürünün tekniğini belirtir","Gelişimini örnekle açıklar"],
"Karadeniz (7/8) ve türkü (5/8) aksak ölçülerindeki temel vuruş gruplarını alkışla ayırma":["Ölçüleri sayar","Vurgu gruplarını bulur","İki ölçüyü dinleyerek ayırır"],
"Dinlediği kısa bir parçada tekrar eden (A) ve değişen (B) bölümleri harflerle işaretleme":["İlk bölümü işaretler","Tekrarı tanır","Farklı bölümü harfle kodlar"],
"8. sınıf temasına uygun 4 dizelik özgün söz yazıp 4/4'lük ritimle seslendirme":["Temayı seçer","Anahtar sözcükleri sıralar","Dört özgün dize yazar"],
"Besteci, aranjör, ses mühendisi ve icracı rollerini ve dijital müzik telifini tanıma":["Meslekleri adlandırır","Görevleri karşılaştırır","Dört rolü üretim aşamalarıyla eşler"],
"Kendi vücut ağırlığıyla 4 temel egzersizi (duvar şınavı, plank, squat, esneme) doğru formda uygulama":["Dört hareketi gösterir","Modelle duruşunu karşılaştırır","Tekrarları çizelgeye kaydeder"],
"Voleybol, basketbol veya masa tenisinde 6 temel kuralı (faul, çizgi, puanlama) uygulama":["Branşı seçer","Kural kartlarını olaylarla eşler","Altı kuralı oyunda gösterir"],
"Top kaybı veya kazanımında savunma/hücum pozisyonuna 3 saniye içinde geçiş yapma":["Topun hangi takımda olduğunu belirler","Yeni rolünü seçer","Konumunu oyuna göre değiştirir"],
"Haftalık ders çalışma temposuna 3 adet 20 dakikalık stres azaltıcı egzersiz ekleme":["Ders çizelgesini açar","Üç boşluk bulur","Yirmişer dakikalık hareket molaları planlar"],
"Çizim veya fotoğrafta odak noktasını üçler kuralı kesişimine yerleştirme":["Kadrajı dokuza böler","Kesişimleri gösterir","Odağı kesişime yerleştirir"],
"Dinlediği 1 enstrümantal parçada tempo, gürlük ve baskın 2 çalgıyı tanımlama":["Tempoyu belirtir","Gürlük değişimini işaretler","Dinleme notlarını özetler"],
"Anadolu uygarlıkları ve klasik dönem sanat eserlerinden 6 örneği dönemiyle eşleştirme":["Eserlerin dönemini bulur","Malzemeyi karşılaştırır","İki dönemden kanıt gösterir"],
"Seçtiği 1 görsel teknik veya müzik parçasını 2 dakikalık mini atölye sunumunda paylaşma":["Sunum konusunu seçer","Örnek gösterir","İki dakikalık sunum yapar"],
"Egzersiz öncesi 5 büyük eklemi (omuz, kalça, diz, ayak bileği, bel) kapsayan dinamik ısınma yapma":["Eklem yerlerini gösterir","Modeli izler","Beş bölgeyi sırayla çalıştırır"],
"Esneklik, denge ve mekik/plank gibi 3 temel fiziksel uygunluk ölçütünü kendi gelişimiyle izleme":["Üç etkinliği ayırır","Kendi sonuçlarını kaydeder","Önceki ölçümleriyle karşılaştırır"],
"Basketbol/voleybol/futsal oyununda sözlü iletişim ('Bende / Boştayım') kurarak pas organizasyonu yapma":["Takım arkadaşına seslenir","Pas isteğini bildirir","Oyun içinde görev paylaşır"],
"Burkulma veya kas zorlanmasında dinlenme, buz, destek ve sağlık görevlisine bildirme sırasını bilme":["Örnek olayı tanır","Etkinliği durdurmayı canlandırır","Yetkili yetişkinden yardım ister"],
"Seçtiği bir Anadolu/Türk mimari formunun basit ölçekli karton maketini kurma":["Mimari formu seçer","Ana hatları çizer","Ayrıntıları oranlayarak ekler"],
"Rast, Hicaz ve Nihavent makamlarının duygu/tını farkını ve 2 temel usulü (Sofyan/Düyek) dinleyerek ayırma":["Dinletide tınıyı tarif eder","İki örneği karşılaştırır","Üç makam için dinleme izlenimini yazar"],
"Ücretsiz tasarım aracında veya el çiziminde dengeli renk/fontla etkinlik afişi hazırlama":["Tasarım aracını seçer","Yerleşim taslağı oluşturur","Tasarımı düzenleyip sunar"],
"Seçilen 1 resim veya müzik eserini Betimleme–Çözümleme–Yorumlama–Yargı adımlarıyla inceleme":["Eseri betimler","Ögeler arası bağı çözümler","Yorumunu kanıtla değerlendirir"],
"Haftalık egzersiz programında kardiyo, temel kuvvet ve esnetme günlerini dengeli planlama":["Etkinlik türlerini ayırır","Günlere dağıtır","Haftalık planını kontrol eder"],
"Sınıf içi turnuvada seçtiği branşın temel kurallarına göre hakemlik veya skor tutma görevi yapma":["Branş kuralını açıklar","Örnek pozisyonu değerlendirir","Turnuvada kararı bildirir"],
"Basit okul bahçesi haritasında işaretli 5 hedef noktasını sırasıyla bulma":["Harita yönünü belirler","İlk hedefe ulaşır","Beş hedefi sırayla işaretler"],
"Bilinçsiz spor takviyesi/enerji içeceği risklerini ve doğal beslenme ilkelerini 5 örnekte ayırma":["Ürün etiketini okur","Reklam iddiasını ayırır","Risk konusunda uzman desteği isteyeceği durumu açıklar"],
"Ufuk çizgisi ve iki kaçış noktası kullanarak temel geometrik kütle/bina eskizi çizme":["Ufuk çizgisini kurar","İki kaçış noktasını gösterir","Nesne kenarlarını perspektife uyarlar"],
"Empresyonizm, kübizm, sürrealizm ve soyut sanatı 1'er görsel ipucu (ışık lekesi, geometrik parçalama, düşsel kurgu) ile tanıma":["Biçim özelliklerini bulur","İki eseri karşılaştırır","Dört akımı gerekçeyle ayırır"],
"Dinlediği 4 kısa müzik parçasında tekrar eden tema (A) ve değişen bölümü (B) veya tek/çok sesli dokuyu ayırt etme":["Tekrarı gösterir","Karşıt bölümü işaretler","Dört dinletinin biçim şemasını çıkarır"],
"Okunaklı başlık, kontrast renk ve tek net sloganla bir sosyal sorumluluk (geri dönüşüm, dijital güvenlik vb.) afişi tasarlama":["Tek slogan yazar","Başlığa zıt renk seçer","Afişi uzaktan okunurluk açısından sınar"],
"Egzersiz öncesi ve sonrası nabzını 15 saniye sayıp kendi orta şiddetli hedef nabız aralığını koruma":["Ölçüm zamanını işaretler","On beş saniyelik sayımı kaydeder","Dakika karşılıklarını karşılaştırır"],
"Seçilen takım sporunda (basketbol, voleybol, futbol, hentbol) 3'e 3 oyunda temel savunma ve boş alan koşusu yapma":["Oyun rolünü seçer","Takım planını açıklar","Görevini oyun içinde uygular"],
"Kendi fiziksel durumuna uygun haftada 3 gün, 30'ar dakikalık güvenli egzersiz (yürüyüş, esneme, kuvvet) planı hazırlayıp uygulama":["Uygun etkinliği belirler","Üç gün seçer","Süreleri haftalık plana işler"],
"Egzersiz öncesi/sonrası dengeli karbonhidrat-protein-su gereksinimini ve enerji içeceği risklerini ayırt etme":["Öğün kartlarını inceler","Besin gruplarını ayırır","İki örnek öğünü karşılaştırır"],
"Seçtiği bir resim, heykel veya müzik eserini 4 aşamalı sanat eleştirisi modeliyle yazılı inceleme":["Eseri betimler","Teknik ögeleri çözümler","Yorum ve değerlendirmesini gerekçelendirir"],
"Temel dijital araçla bir fotoğraf/afiş veya kısa ses kaydını düzenleyip Creative Commons / telif kurallarına uygun kaynak belirtme":["Dosyayı açar","Seçtiği düzenlemeyi uygular","Yeni sürümü ayrı kaydeder"],
"Fiziksel veya sanal bir müze/sergi ya da konser kaydını inceleyip 3 eser hakkında kısa değerlendirme notu hazırlama":["Etkinlik seçer","Gözlem notları alır","İzlenimini örnekle sunar"],
"Lise boyunca ürettiği en az 4 görsel veya müzik çalışmasını başlık, tarih ve kısa sanatçı notuyla sergilemeye hazır hâle getirme":["Dört ürün seçer","Ürünlere açıklama ekler","Gelişim sırasıyla dosyalar"],
"Uzun ders çalışma sonrası boyun, omuz, sırt ve bel gerginliğini azaltan 5 dakikalık güvenli esneme serisini bağımsız uygulama":["Mola zamanını belirler","Modelde bölgeleri gösterir","Uyarlanmış hareketleri sırayla uygular"],
"Düzenli aerobik hareketin (yürüyüş, yüzme, bisiklet) uyku kalitesi ve sınav stresini azaltmadaki etkisini kişisel rutinle izleme":["Aerobik etkinliği tanır","Katılım süresini kaydeder","Düzenli hareketle ilgili gözlemini açıklar"],
"Okul içi mini turnuvada fikstür oluşturma, skor tutma veya temel 5 oyun kuralını tarafsız hakemlikle uygulama":["Eşleşmeleri planlar","Skorları kaydeder","Sonuç tablosunu düzenler"],
"Burkulma veya kas zorlanmasında Dinlenme–Buz–Kompresyon–Yükseltme (RICE) ilkelerini ve 112 acil çağrı koşullarını bilme":["Örnek olayda riski gösterir","Oyunu durdurup destek ister","İlk yardım kartlarını öğretmenle eşler"],

"Adını, soyadını, sınıfını ve sevdiği 2 etkinliği ifade etme":["Adını ve soyadını belirtir","Sınıfını kartta gösterir","Sevdiği iki etkinliği seçer"],
"Okul bölümlerini ve çalışanlarını tanıma":["Bölümü fotoğraftan tanır","Çalışanı görevle eşler","Yardım için gideceği yeri gösterir"],
"Temel sınıf ve teneffüs kurallarına uyma":["Sınıf kuralını seçer","Teneffüs kuralını canlandırır","İki ortamda ilgili kuralı uygular"],
"Görsel ders programına göre günlük okul araçlarını hazırlama":["Günün derslerini bulur","Araçları derslerle eşler","Çantasını programa göre kontrol eder"],
"Aile bireylerini ve ev içi temel görevlerini tanıma":["Aile üyelerini tanıtır","Ev işlerini resimlerden seçer","Kendi görevini gösterir"],
"Acil durumda aile bireyinin adını ve iletişim kartını kullanma":["Yardım kartını bulur","Yakınının adını belirtir","Canlandırmada kartı görevliye sunar"],
"El yıkama, diş fırçalama ve düzenli kahvaltı":["El yıkama adımlarını sıralar","Diş fırçalamayı modelde gösterir","Kahvaltıyı günlük çizelgede işaretler"],
"Sağlıklı ve paketli/şekerli atıştırmalıkları ayırt etme":["Ara öğün örneklerini seçer","Şeker içeriğini etikette bulur","İki seçimi gerekçesiyle karşılaştırır"],
"Trafik ışıkları ve yabancılara karşı temel güvenlik":["Yaya ışıklarını eşler","Maket geçitte beklemeyi gösterir","Yabancının çağrısını reddederek yardım ister"],
"Priz, kesici araç ve temizlik maddelerinde güvenli davranış seçme":["Resimde riskli nesneyi bulur","Uzak durmayı canlandırır","Üç durumda yetişkine haber verir"],
"Bayrağımız, İstiklâl Marşı ve Atatürk'ü tanıma":["Bayrağı görsellerden seçer","Marşı dinleyerek tanır","Atatürk fotoğrafını gösterir"],
"Okul bahçesindeki 4 bitki ve hayvanı tanıyıp zarar vermeme":["Bahçede canlıları gösterir","Dört canlıyı adlandırır","Zarar vermeden gözlem yapar"],
"Dört mevsim ve mevsime uygun giysi seçimi":["Mevsim görselini tanır","Giysiyi hava durumuyla eşler","Dört mevsim için giysi seçer"],
"Su, elektrik ve okul araçlarını özenli kullanma":["Açık musluğu fark eder","Gereksiz ışığı kapatır","Araçları koruyarak yerine koyar"],
"Kendinin ve arkadaşlarının güçlü yönlerini fark etme":["Başardığı bir işi gösterir","Arkadaşının becerisini söyler","İkisine uygun görev paylaşır"],
"Sınıf içi oylama ve ortak karar süreçlerine kuralına uygun katılma":["Seçenekleri belirtir","Sırasında oy verir","Ortak kararı oy sayısıyla açıklar"],
"Günlük uyku, oyun, ders ve dinlenme planı":["Günün bölümlerini sıralar","Dört etkinliğe zaman ayırır","Planını gün sonunda kontrol eder"],
"Sınıfının veya okul katının basit krokisinde 4 yeri bulma":["Krokide başlangıcı bulur","İşaretleri yerlerle eşler","Dört yeri krokide gösterir"],
"Aile içi nezaket, yardımlaşma ve bütçe bilinci":["Nazik bir istek belirtir","Evde yardım örneği verir","Harcamasını örnek bütçeye uyarlar"],
"8 günlük ürün kartını temel ihtiyaç ve istek olarak sınıflandırma":["İhtiyaca örnek verir","İstekle ihtiyacı karşılaştırır","Sekiz kartı gerekçesiyle gruplar"],
"Mevsiminde beslenme ve dengeli öğün seçimi":["Mevsim ürününü seçer","Farklı besin gruplarını eşler","Örnek öğün oluşturur"],
"Hastalık belirtilerini fark etme ve bilinçsiz ilaç kullanmama":["Belirtiyi görselde tanır","Yetişkine durumu anlatır","Önerilmeyen ilacı reddetmeyi canlandırır"],
"112 Acil numarasını ve ev/okul güvenliğini bilme":["Acil durumu seçer","112 kartını gösterir","Örnek olayda konumu ve durumu anlatır"],
"Kara, deniz, hava ve demir yolu araçlarını ve yolcu kurallarını eşleme":["Araçları tanır","Dört ulaşım yoluna ayırır","Her araca uygun yolcu kuralını seçer"],
"Millî ve dinî bayramların anlam ve coşkusu":["Bayramları adlandırır","Kutlamayı bayramla eşler","Bir bayramın anlamını anlatır"],
"Türkiye haritasında başkent Ankara ve kendi ilini gösterme":["Türkiye haritasını seçer","Ankara’yı gösterir","Kendi ilini haritada bulur"],
"Bitki ve hayvan bakım sorumluluğu, geri dönüşüm":["Bakım ihtiyacını seçer","Bakım görevini çizelgede izler","Bakım sonrası atıkları ayırır"],
"Güneşe göre basit yön bulma ve doğal afet önlemi":["Şemada doğuyu bulur","Karşı yönü gösterir","Afet örneğine uygun önlemi seçer"],
"Olumlu arkadaşlık özellikleri ve empati kurma":["Arkadaşının duygusunu belirtir","Duygunun olası nedenini açıklar","Destekleyici bir yanıt verir"],
"Güçlü ve geliştirmek istediği 2 yönü belirleyip haftalık plan yapma":["Güçlü yönünü örnekler","Geliştireceği iki beceriyi seçer","Her beceriye haftalık çalışma günü ayırır"],
"Okulun ve sınıfın basit krokisini çizme/okuma":["Sabit noktaları belirler","Yerleri simgelerle çizer","Çizdiği krokide rota gösterir"],
"Çevresindeki 8 mesleği topluma katkısı ve çalışma alanıyla eşleştirme":["Meslek araçlarını tanır","Meslekleri iş yerleriyle eşler","Sekiz mesleğin katkısını örnekler"],
"Son kullanma tarihi, TSE damgası ve bilinçli alışveriş":["Tarihi ambalajda bulur","TSE işaretini gösterir","Ürün tercihini etiketle açıklar"],
"Ortak alan temizliği ve bulaşıcı hastalıktan korunma":["Ortak yüzeyleri gösterir","Temizlik sırasını uygular","Ortak kullanım sonrası el temizliğini gösterir"],
"İnternet ve oyun kullanımında 4 temel güvenlik ve süre kuralını uygulama":["Özel bilgiyi ayırt eder","Oyun süresi için alarm kurar","Dört kuralı örnek olaylarda uygular"],
"Trafik levhaları ve acil durum çantası hazırlama":["Levhaları anlamlarıyla eşler","Çanta malzemelerini seçer","Çantayı listeyle kontrol eder"],
"Mahalle, ilçe ve il yöneticilerini tanıma":["Yerleşim birimlerini sıralar","Yöneticileri görevleriyle eşler","Üç örnekte ilgili yöneticiyi seçer"],
"Yaşadığı il ve ülkemizdeki 4 tarihî/doğal mekânı tanıma":["Yerel bir mekânı tanır","Doğal ve tarihî yerleri ayırır","Dört mekânı haritada gösterir"],
"Cumhuriyet yönetiminin temel hak ve eşitlik katkısını 3 örnekle eşleştirme":["Hak kavramını örnekler","Eşit katılımı gösteren olayı seçer","Üç örneği ilgili hakla eşler"],
"Evde ve okulda su, enerji ve gıda israfını önleme":["İsrafı görselde bulur","Üç kaynak için önlem önerir","Ev ve okul uygulamasını kaydeder"],
"Kâğıt, plastik, cam, metal ve pil atıklarını 5 doğru kutuya ayırma":["Kutuların simgelerini okur","Pil kartını ayrı kutuya eşler","Beş atık kartını doğru ayırır"],
"Doğada yön bulma yöntemleri ve çevre koruma":["Pusulada kuzeyi bulur","Krokide yönleri işaretler","Doğaya zarar vermeyen rotayı açıklar"],
"Dünya'nın şekli ve katmanlarını (kara, su, hava) tanıma":["Küreyi modellerden seçer","Kara ve suyu gösterir","Hava katmanını çizimde belirtir"],
"Dünya modelinde karaların mı suların mı daha fazla olduğunu gösterme":["Renk anahtarını okur","Su ve kara alanlarını karşılaştırır","Suyun daha geniş yer kapladığını gösterir"],
"Duyu organlarının temel görevleri ve sağlığı":["Duyu organlarını gösterir","Her organı göreviyle eşler","Koruyucu davranışı seçer"],
"Hızlanma, yavaşlama, dönme, sallanma ve yön değiştirme hareketlerini ayırma":["Hareketi taklit eder","Hız ve yön değişimini ayırır","Beş hareketi videoda sınıflandırır"],
"İtme-çekme kuvveti ve hareketli cisimlerin tehlikeleri":["İtmeyi oyuncakta gösterir","Çekmeyle hareketi değiştirir","Riskli hareketi görselde belirler"],
"Maddeleri sert-yumuşak, esnek-berk, pürüzlü-pürüzsüz ayırma":["Doku farkını belirtir","Esneklik ve sertliği karşılaştırır","Örnekleri üç özelliğe göre gruplar"],
"Katı, sıvı, gaz örneklerini ayırma ve tehlikeli maddelere dokunmama":["Katı ve sıvıyı ayırır","Gaz örneği verir","Uyarı etiketli maddeye dokunmadan yardım ister"],
"Doğal/yapay ışık ve ses kaynaklarını ayırt etme":["Işık kaynağını seçer","Ses kaynağını tanır","Kaynakları doğal ve yapay olarak ayırır"],
"Görmek için ışık gerektiğini ve sesin her yöne yayıldığını gözlemleme":["Aydınlıkta nesneyi tarif eder","Karanlıktaki görünümle karşılaştırır","Sesi duyduğu yönleri şemaya işler"],
"Canlı-cansız ayrımı ve bitkinin yaşam döngüsü":["Canlıyı ayırt eder","Tohum ve fideyi eşler","Bitkinin yaşam döngüsünü sıralar"],
"Fasulye çimlendirme deneyinde 4 büyüme aşamasını sırayla kaydetme":["Tohumun ilk hâlini çizer","Kök ve filiz oluşumunu tarihler","Dört evreyi gözlem defterinde sıralar"],
"Şehir elektriği, pil ve batarya ile çalışan araçlar":["Enerji kaynağını simgeden tanır","Pilli araçları seçer","Araçları besleme kaynağına göre gruplar"],
"Priz, yıpranmış kablo ve ıslak zemin risklerinde güvenli davranışı seçme":["Üç riski resimde işaretler","Uzak durma seçeneğini gösterir","Riski yetişkine tarif eder"],
"Doğal ve yapay çevre farkı, çevre temizliği":["Doğal ögeleri seçer","İnsan yapımı ögeleri ayırır","Çevre temizliği için görev üstlenir"],
"Kayaç, maden, fosil ve Dünya'nın dönme/dolanma hareketi":["Kayaç ve maden örneği verir","Fosili görselde tanır","Dönme ve dolanmayı modelde gösterir"],
"Dünya'nın kendi ekseni ve Güneş etrafındaki hareketinin sonucunu ayırma":["Ekseni modelde bulur","Dönmeyi gece ve gündüzle eşler","Dolanma süresini bir yılla eşler"],
"Besin içerikleri (karbonhidrat, protein, yağ, vitamin) ve sağlık":["Besin etiketini okur","Dört içeriğe örnek verir","Besinleri vücuttaki görevleriyle eşler"],
"Sigara/alkolün zararlarını ve pasif içicilikten korunma yollarını belirleme":["Zararlı alışkanlıkları tanır","Dumana maruz kalınan ortamı seçer","Korunma davranışını canlandırır"],
"Kuvvetin hızlandırma, yavaşlatma, yön ve şekil değiştirme etkisini gösterme":["Oyuncak aracı hızlandırıp yavaşlatır","Aracın yönünü değiştirir","Hamurda şekil değişimini gösterir"],
"Mıknatısın kutupları ve çektiği/çekmediği maddeler":["Kutupları işaretler","Çekilecek nesneleri tahmin eder","Deney sonuçlarını iki sütuna kaydeder"],
"Kütle (g/kg), hacim (mL/L) ve suda yüzen/batan maddeler":["Kütleyi uygun birimle kaydeder","Hacmi ölçekli kapta okur","Yüzme ve batma sonuçlarını tablolaştırır"],
"Erime, donma ve buharlaşma olaylarını günlük örneklerle eşleştirme":["Başlangıç hâlini söyler","Son hâliyle karşılaştırır","Üç değişimi günlük olaylara eşler"],
"Saf madde-karışım ayrımı ve süzme/eleme/mıknatısla ayırma":["Saf maddeyi karışımdan ayırır","Ayırmayı sağlayan özelliği belirler","Üç karışıma uygun yöntemi seçer"],
"Uygun aydınlatma, ışık ve ses kirliliğini önleme":["Işığın yönünü seçer","Gürültü kaynağını belirler","İki kirlilik türü için çözüm tasarlar"],
"Sesin şiddetini artıran araçları tanıma ve yüksek sesten korunma":["Ses yükselten aracı seçer","Ses düzeylerini karşılaştırır","Koruyucu davranışı örnekler"],
"Pil, ampul, anahtar ve kablo ile basit devre kurma":["Devre elemanlarını seçer","Pilli devreyi şemaya göre bağlar","Anahtarla ampulü kontrol eder"],
"Yanmayan basit elektrik devresindeki 4 temel hatayı (açık anahtar, kopuk kablo vb.) bulma":["Şemada akım yolunu izler","Kesinti noktasını işaretler","Dört hatayı düzeltme yollarıyla eşler"],
"Su, elektrik ve besin tasarrufu ile geri dönüşüm":["İsraf örneğini seçer","Üç kaynak için tasarruf planlar","Geri dönüşüm kaydını tutar"],
"Güneş, Dünya ve Ay'ın temel özellikleri ve Ay'ın evreleri":["Üç gök cismini tanır","Ay’ın ana evrelerini adlandırır","Evre kartlarını döngüye dizer"],
"Güneş, Dünya ve Ay'ı büyüklük sıralaması ve dönme/dolanma yönüyle modelleme":["Cisimleri boyutlarına göre sıralar","Dönme yönlerini oklarla gösterir","Dolanma hareketlerini modelde canlandırır"],
"Dinamometre ile kuvvet ölçme ve sürtünme kuvveti":["Ölçek aralığını bulur","Kuvveti newton cinsinden okur","İki yüzeyde ölçümleri karşılaştırır"],
"Günlük yaşamda sürtünmeyi artıran ve azaltan 8 uygulamayı sınıflandırma":["Temas yüzeyini belirler","Sürtünmedeki değişimi açıklar","Sekiz uygulamayı iki gruba ayırır"],
"Canlıları temel gruplarına (bitki, hayvan, mantar, mikroskobik) ayırma":["Ayırt edici özellikleri listeler","Mantar ve bitki örneklerini ayırır","Canlı görsellerini dört gruba yerleştirir"],
"Kök, gövde, yaprak ve çiçeğin temel görevlerini şema üzerinde eşleştirme":["Bitki bölümlerini gösterir","Su alımı ve iletimini ayırır","Dört görevi şemaya yerleştirir"],
"Işığın doğrusal yayılması, saydam-opak madde ve tam gölge":["Işık yolunu çizer","Maddeleri ışık geçirgenliğine göre ayırır","Tam gölge alanını işaretler"],
"Işık kaynağı ve cisim mesafesi değişince gölge boyunun nasıl değiştiğini belirleme":["Perde ve cismi sabitler","Kaynağı iki uzaklıkta konumlandırır","Gölge boylarını ölçüp karşılaştırır"],
"Isı etkisiyle hâl değişimi, genleşme ve büzülme":["Hâl değişimini belirler","Boyut değişimini gözlemden okur","Genleşme ve büzülmeyi karşılaştırır"],
"Isı (enerji/kalori-joule) ile sıcaklık (termometre/°C) kavramlarını 6 ifadede ayırma":["Sıcaklığı termometrede okur","Enerji birimlerini ayırır","Altı ifadeyi ısı veya sıcaklıkla eşler"],
"Devre sembolleri ve ampul parlaklığını etkileyen değişkenler":["Sembolleri elemanlarla eşler","Devre şeması çizer","Tek değişkenle parlaklığı karşılaştırır"],
"Bağımsız (pil/ampul sayısı), bağımlı (parlaklık) ve sabit değişkeni belirleme":["Değiştirilen sayıyı belirtir","Ölçülen özelliği gösterir","Sabit tutulan koşulları listeler"],
"Biyoçeşitlilik, çevre kirliliği ve yıkıcı doğa olayları":["Yerel türleri listeler","Kirlilik ve doğa olaylarını ayırır","Türler üzerindeki etkileri örnekler"],
"Basit deney tablosundan sonuç cümlesi çıkarma":["Sütun başlıklarını okur","İki ölçümü karşılaştırır","Veriye dayalı sonuç yazar"],
"Mustafa Kemal'in okuduğu 4 temel okul ve fikrini etkileyen şehir/olayları kronolojik eşleştirme":["Dört okul kartını tanır","Okulları şehirlerle eşler","Fikirlerini etkileyen olayları zaman çizgisine ekler"],
"1. Dünya Savaşı, Mondros ve yararlı-zararlı cemiyetler":["Savaşın sonucunu belirtir","Mondros maddelerini işgallerle ilişkilendirir","Cemiyetleri amaçlarına göre ayırır"],
"Millî Mücadele temel kronolojisini sıralama":["Başlangıç olayını seçer","Kongreleri tarihe göre dizer","Mücadele sürecini zaman çizgisinde gösterir"],
"Kongreler ve cephelerde neden-sonuç ilişkisi":["Kongre kararını belirler","Cephedeki sorunu tanımlar","Kararla sonucu kanıta dayanarak ilişkilendirir"],
"Sevr Antlaşması ile Lozan Barış Antlaşması'nın bağımsızlık ve kapitülasyon farklarını ayırma":["İki metinde kapitülasyon maddelerini bulur","Egemenlik açısından farkı açıklar","Farkları karşılaştırma tablosuna işler"],
"Cepheler ve sınır değişim haritalarını okuma":["Harita anahtarını okur","Cepheleri gösterir","İki haritada değişen sınırları açıklar"],
"Temel ilkeleri günlük/tarihî örneklerle eşleştirme":["İlkenin anahtar kavramını bulur","Tarihî örneği ilkeyle eşler","Günlük örneğin gerekçesini açıklar"],
"Siyasi, hukuk, eğitim ve ekonomik alandaki inkılaplar":["Düzenlemenin amacını belirtir","Değişen kurumu tanır","İnkılapları dört alana ayırır"],
"8 temel inkılabı (Saltanatın kaldırılması, Medeni Kanun, Tevhid-i Tedrisat, Kabotaj vb.) ilgili ilkeyle eşleme":["Sekiz kartta değişimi işaretler","İlgili ilkeleri seçer","Eşleştirmelerini örneklerle savunur"],
"Çok partili hayata geçiş denemeleri ve Cumhuriyet'in kazanımları":["Parti kurma girişimlerini sıralar","Katılım amaçlarını açıklar","Cumhuriyet kazanımlarını örnekler"],
"Atatürk dönemi barışçıl dış politika (Montrö, Balkan/Sadabat, Hatay)":["Dış politika sorununu tanır","Antlaşmaları ilgili bölgelerle eşler","Hatay sürecinde diplomasiye örnek verir"],
"Türkiye'nin II. Dünya Savaşı'na girmeme stratejisini ve savaş sonrası çok partili yaşamı özetleme":["Savaş dışı kalma çabasını açıklar","Savaş sonrasındaki partileri sıralar","İki dönemi zaman çizgisiyle özetler"],
"Kısa tarihî alıntıdan ana düşünce çıkarma":["Alıntının konusunu belirler","Destekleyici ifadeyi işaretler","Ana düşünceyi kendi sözüyle yazar"],
"Öncüllü (I-II-III) sorularda eleme yöntemi":["Soru kökündeki koşulu bulur","Üç öncülü ayrı ayrı sınar","Eleme gerekçesini kanıtla açıklar"],
"Oturma, bekleme ve zil sesiyle sınıfa geçme":["Oturacağı yeri bulur","Görsel işaretle bekler","Zil çalınca sınıfa geçer"],
"“Dur / Bekle” uyarılarına okul ortamında uyma":["Dur kartını tanır","İşaretle hareketini durdurur","Devam işaretine kadar bekler"],
"Etkinlik bitiminde yeni etkinliğe sakin geçme":["Bitiş kartını gösterir","Malzemeyi kaldırır","Çizelgedeki yeni etkinliğe geçer"],
"Huzursuzlandığında sakin köşede 2 dk dinlenme":["Mola ihtiyacını bildirir","Sakin köşeyi seçer","İki dakika sonunda hazır olup olmadığını belirtir"],
"Kendi eşyası ile arkadaşının eşyasını ayırt etme":["Kendi etiketini tanır","Eşyaları etiketle eşler","Arkadaşının eşyasını izin alarak kullanır"],
"Ortak oyun aracını 1 dakika arkadaşıyla paylaşma":["Sıra kartını gösterir","Oyuncağı arkadaşına verir","Bir dakikalık dönüşümlü oyuna katılır"],
"Koridorda yürüme ve yemekhanede sırada bekleme":["Koridor rotasını izler","Sıranın sonunu bulur","Sırası gelince ilerler"],
"Sınıf içinde yüksek ses yerine sakin ses tonu kullanma":["Ses düzeyi kartını seçer","Modelin sesini taklit eder","Etkinlikte uygun sesle konuşur"],
"Sırasından kalkmadan önce el kaldırma veya kart gösterme":["İzin kartını bulur","Kartı gösterir veya el kaldırır","Yanıt sonrası yerinden kalkar"],
"İstiklal Marşı veya toplu etkinlikte 3 dk yerinde durma":["Etkinlik alanını bulur","Zamanlayıcıyı takip eder","Üç dakika kendi alanında kalır"],
"Rehberlikle başka bir sınıfa/öğretmene zarf götürme":["Alıcının görselini seçer","Rehberle sınıfa gider","Zarfı ilgili öğretmene verir"],
"Öfke veya rahatsızlık anında uygun tepki kartını seçme":["Duygu kartını seçer","Mola veya yardım kartını ayırır","İhtiyacını kartla bildirir"],
"Okul içi verilen basit bir sorumluluk görevini sürdürme":["Görev görselini seçer","İşlem sırasını izler","Tamamlanan görevi işaretler"],
"Kantinde sırada bekleme, ürün isteme ve teşekkür etme":["Sıranın sonuna geçer","Ürünü söyler veya gösterir","Teslim alınca teşekkür eder"],
"Yaya geçidi, trafik lambası ve kaldırım kuralları":["Kaldırımı makette gösterir","Yaya geçidini bulur","Işık ve araç kontrolünü canlandırır"],
"Servise sırayla binme, emniyet kemeri takma ve inene dek oturma":["Sırayla servise biner","Oturarak kemerini bağlar","İniş zamanına dek oturur"],
"Kütüphane, hastane ve toplu taşımada ses/davranış kuralı":["Ortam kartını tanır","Uygun ses düzeyini seçer","Üç ortamda davranışı canlandırır"],
"Menüden seçim yapma, sipariş verme ve masada bekleme":["Menüde ürünü gösterir","Siparişini iletir","Siparişi masada bekler"],
"Tanımadığı kişilerden eşya almama ve güvenli yetişkin":["Tanımadığı kişiyi senaryoda ayırır","Teklifi reddeder","Güvendiği yetişkine bildirir"],
"Ailesinden ayrıldığında yerinde bekleme ve görevliyi tanıma":["Güvenli bekleme yerini gösterir","Görevliyi tanır","Yerinden ayrılmadan yardım ister"],
"Fotoğraf, adres ve telefon bilgisini yabancı kişilerle paylaşmama":["Özel bilgileri seçer","Paylaşım isteğini reddeder","İsteği güvendiği yetişkine iletir"],
"Öfke yükseldiğinde derin nefes ve mola isteme":["Gerginliğini ölçekte gösterir","Yavaş nefes alıp verir","Molayı sözle veya kartla ister"],
"Zararlı veya kural dışı arkadaş teklifini reddetme":["Riskli teklifi ayırır","Hayır der veya işaret eder","Ortamdan uzaklaşıp destek ister"],
"'Çök-Kapan-Tutun' ve tahliye toplanma alanına yürüme":["Tatbikat işaretini tanır","Çök-kapan-tutun hareketini canlandırır","Tahliye işaretiyle toplanma alanına yürür"],
"Toplum içinde kişisel mesafe ve uygun ses tonu":["Mesafe işaretini bulur","Sesini ortama uyarlar","Karşı tarafın mesafe isteğine uyar"],
"İlgi alanına uygun spor, sanat veya hobi etkinliği":["İlgi kartlarını sıralar","Etkinlik ve saat seçer","Seçtiği etkinliğe katılır"],
"Durak bekleme, kart basma ve ineceği durağı takip etme":["Durakta hattını bulur","Kartını okuyucuya tutar","İneceği durağı göstergeden izler"],
"Toplu taşıma kartının bakiyesini kontrol edip yükleme yapma":["Örnek bakiyeyi okur","Gerekli tutarı hesaplar","Deneme ekranında yüklemeyi kontrol eder"],
"Sağlık ocağı, eczane, PTT ve bankada sıra alma":["Kurum ve işlemi eşler","Sıra numarası alır","Numarasını ekranda izler"],
"Eczanede reçete numarası veya kimlik gösterip ilaç sorma":["Örnek reçete kartını seçer","Canlandırmada eczacıya sunar","İlacın mevcut olup olmadığını sorar"],
"Sağlık veya belediye randevusu için gerekli bilgileri hazırlama":["Hizmeti seçer","Örnek belgeleri listeler","Randevu bilgilerini listeyle kontrol eder"],
"Kütüphane/müze/sinema kurallarına uyarak bilet veya kitap alma":["Mekân kuralını seçer","Bilet veya kitap ister","İşlem sonrası belgeyi kontrol eder"],
"Park, kafe veya otobüste çöpünü saklayıp uygun kutuya atma":["Atık türünü belirler","Kutu bulana kadar atığı saklar","Uygun kutuya bırakır"],
"Kaybolduğunda güvenli görevliden (polis, güvenlik) yardım isteme":["Görevliyi simgesinden tanır","Kaybolduğunu bildirir","Yakınına ulaşmak için yardım ister"],
"Hatalı/bozuk ürünü fişiyle birlikte görevliye bildirme":["Üründeki hatayı gösterir","Fişi ürünle eşler","Görevliye çözüm talebini iletir"],
"Engelli kimlik kartı ve temel toplumsal haklarını tanıma":["Örnek kartı tanır","Hakları hizmetlerle eşler","Örnek durumda bilgi talep eder"],
 "Standart Türkçe ile ağız, argo ve jargon kullanımını 8 örnekte ayırt etme": [
  "Söyleyiş farkını bulur",
  "Dil örneklerini gruplar",
  "Lehçe, şive ve ağzı örnekler"
 ],
 "Olay örgüsü, mekân, zaman ve kişi kadrosu analizi": [
  "Olayı özetler",
  "Kişileri karşılaştırır",
  "Romanla hikâyeyi kapsam yönünden ayırır"
 ],
 "Şiir ve hikâyede tema, yapı ve bakış açısı": [
  "Temayı belirler",
  "Yapı birimlerini gösterir",
  "Bakış açısını metinle gerekçelendirir"
 ],
 "Maupassant (olay) ile Çehov (durum) hikâyesini 4 kısa metin parçasında ayırt etme": [
  "Çatışmayı bulur",
  "Sonuç bölümünü inceler",
  "Olay ve durum hikâyesini ayırır"
 ],
 "Nazım birimi, kafiye ve temel söz sanatları": [
  "Nazım birimini gösterir",
  "Ölçüyü sınar",
  "Ahenk ögelerini açıklar"
 ],
 "Dize sonlarındaki eş görevli redif ile yarım/tam/zengin kafiyeyi 6 dörtlükte ayırma": [
  "Dize sonlarını eşler",
  "Redifi ayırır",
  "Ses sayısından kafiye türünü belirler"
 ],
 "Anlatım biçimleri ve düşünceyi geliştirme yolları": [
  "Anlatım biçimini bulur",
  "Destekleyici örneği seçer",
  "Düşünceyi geliştirme yolunu açıklar"
 ],
 "İki kısa metindeki ortak ve farklı noktaları karşılaştırma": [
  "İki kaynağı özetler",
  "Ortak iddiaları eşler",
  "Bilgileri kaynak göstererek birleştirir"
 ],
 "Tiyatro metni ile biyografi/otobiyografi ayrımı": [
  "Konuşma bölümlerini bulur",
  "Yaşam öyküsünü sıralar",
  "Türleri yapılarına göre ayırır"
 ],
 "Resmî e-posta/dilekçe ile kişisel günlük/blog arasındaki dil ve yapı farkını uygulama": [
  "Muhatabı belirler",
  "Tarih ve hitabı inceler",
  "Üç türü amaçlarına göre sınıflar"
 ],
 "Sözcük türleri (isim, sıfat, zamir, zarf) işlevi": [
  "Ad ve zamiri ayırır",
  "Niteleyeni bulur",
  "Sıfatla zarfı işlevinden tanır"
 ],
 "Cümlede belirtili/belirtisiz/zincirleme isim tamlaması ile niteleme-belirtme sıfatını ayırma": [
  "Tamlananı seçer",
  "Tamlayanın türünü belirler",
  "Tamlamanın anlam katkısını açıklar"
 ],
 "Metindeki çekimli fiillerin kip, kişi ve zaman bilgisini 8 cümlede çözümleme": [
  "Fiil kökünü gösterir",
  "Kip ve kişiyi ayırır",
  "Basit ve birleşik zamanı karşılaştırır"
 ],
 "Büyük harf, kısaltma ve temel noktalama kontrolü": [
  "Özel adları bulur",
  "Yazım yanlışını düzeltir",
  "Noktalama seçimini gerekçelendirir"
 ],
 "TYT/9. sınıf düzeyinde sık karıştırılan birleşik sözcük ve üleştirme/sayı yazımını düzeltme": [
  "Birleşik sözcüğü seçer",
  "Yazımını sözlükten denetler",
  "Sayı yazımındaki hatayı düzeltir"
 ],
 "Giriş, iki gerekçe ve sonuçlu görüş yazısı": [
  "Görüşünü belirtir",
  "İki gerekçe sunar",
  "Sonuç paragrafını yazar"
 ],
 "Hazırlıklı 2–3 dakikalık akademik sunum": [
  "Konuşmayı planlar",
  "Örneklerle prova yapar",
  "Dinleyici sorusunu yanıtlar"
 ],
 "Bilgilendirici ve edebi metinlerde bakış açısı ve ana tezi belirleme": [
  "Kaynağın yazarını bulur",
  "Alıntıyla yorumu ayırır",
  "Özetine kaynak ekler"
 ],
 "Destan, halk hikâyesi ve mesnevi temel özellikleri": [
  "Destan ögelerini bulur",
  "Mesnevinin biçimini gösterir",
  "Halk hikâyesiyle farklarını açıklar"
 ],
 "Dede Korkut Hikâyeleri'nin nazım-nesir karışık yapısını ve destandan halk hikâyesine geçişi tanıma": [
  "Kahramanı tanıtır",
  "Olay dizisini çıkarır",
  "İki anlatının ortak motifini gösterir"
 ],
 "Koşuk, sagu, gazel ve kaside temel özellikleri": [
  "Sözlü gelenek izini bulur",
  "Nazım türünü seçer",
  "Şiiri dönemle ilişkilendirir"
 ],
 "Koşma, mani, türkü ile gazel, kaside ve rubaiyi nazım birimi ve tema ipucuyla ayırma": [
  "Beyit ve dörtlüğü ayırır",
  "Uyak düzenini çıkarır",
  "Nazım biçimini gerekçelendirir"
 ],
 "Tanzimat ve Servetifünun romanı temel özellikleri": [
  "Anlatıcıyı tanır",
  "Yaşanmışlık izlerini gösterir",
  "Anı ve romanı karşılaştırır"
 ],
 "Tanzimat ve Servetifünun döneminin 6 öncü romanını (Araba Sevdası, İntibah, Mai ve Siyah vb.) temasıyla eşleme": [
  "Eser adını tanır",
  "Yazarla eşler",
  "Romanı dönem çizgisine yerleştirir"
 ],
 "Karagöz, Orta Oyunu ve Meddah özelliklerini modern tiyatrodan ayırt etme": [
  "Oyun kişilerini tanır",
  "Doğaçlama izini bulur",
  "Geleneksel ve modern oyunu ayırır"
 ],
 "Gezi yazısı ve haber metninde 5N1K unsurları": [
  "Mekânı belirler",
  "Gözlemle haberi ayırır",
  "Aynı yeri iki türde anlatır"
 ],
 "Anı (hatıra) ile günlük metinlerini zaman mesafesi, tarih atma ve anlatım bakışı açısından ayırt etme": [
  "Olay zamanını bulur",
  "Yazım zamanıyla karşılaştırır",
  "Anı ve günlüğü ayırır"
 ],
 "Metindeki iddia ve destekleyici kanıtları çözümleme": [
  "Savı gösterir",
  "Kanıtı sorgular",
  "Karşı görüşe gerekçe sunar"
 ],
 "Haber metni ve dijital içerikte güvenilirlik analizi": [
  "Görsel mesajı seçer",
  "Hedef kitleyi belirler",
  "Görselle başlığın uyumunu tartışır"
 ],
 "Fiilimsiler ve temel cümle türleri": [
  "Fiilimsiyi bulur",
  "Yüklemi gösterir",
  "Cümleyi yapısına göre sınıflar"
 ],
 "Cümlede yan yargı kuran 8 fiilimsi grubunun türünü ve cümleye kattığı anlamı (zaman/durum) belirleme": [
  "Eki ayırır",
  "Bağlı sözcüğü bulur",
  "Sıfat ve zarf işlevini ayırır"
 ],
 "Virgül, noktalı virgül ve iki nokta işlevleri": [
  "Anlam duraklarını bulur",
  "İşareti seçer",
  "Yanlış kullanımı düzeltir"
 ],
 "Anlam karışıklığını önleyen düzeltme işaretini (hâlâ/hala, kâr/kar) ve alıntı sözcük yazımını uygulama": [
  "Benzer yazımları eşler",
  "Anlam farkını belirtir",
  "Düzeltme işaretini kılavuzla denetler"
 ],
 "Kısa inceleme veya kitap/metin değerlendirme yazısı": [
  "Eseri tanıtır",
  "İki kanıt seçer",
  "Değerlendirme paragrafı yazar"
 ],
 "Sınıf içi tartışmada gerekçeli görüş bildirme": [
  "Tartışma sorusunu belirler",
  "Karşı görüşü özetler",
  "Savını kanıtla savunur"
 ],
 "Klasisizm, natüralizm, parnasizm ve sembolizmi 1 ana ilke ve 1 temsilciyle ayırt etme": [
  "Akımların özelliklerini sıralar",
  "Metinleri akımlarla eşler",
  "İki akımın farkını gösterir"
 ],
 "Tanzimat'tan Cumhuriyet'e şiirde tema değişimi": [
  "İmgeyi bulur",
  "Ses düzenini inceler",
  "Modern şiirin özelliğini örnekler"
 ],
 "Millî Edebiyat dönemi hececi şiiri ile Saf Şiir (Ahmet Haşim, Yahya Kemal) anlayışını 4 ölçütle ayırma": [
  "Tema ve dili belirler",
  "Ahenk ögelerini karşılaştırır",
  "Şiir anlayışını gerekçelendirir"
 ],
 "Cumhuriyet dönemi hikâye/roman eğilimleri": [
  "Cumhuriyet dönemi metnini özetler",
  "Anlatım tekniğini bulur",
  "Eğilimi metinle ilişkilendirir"
 ],
 "1923–1960 hikâye/romanındaki toplumcu gerçekçi, modernist ve bireyin iç dünyası eğilimlerini ayırma": [
  "Çatışmayı belirler",
  "İç çözümlemeyi işaretler",
  "Toplumsal ve bireysel odağı ayırır"
 ],
 "Bilimsel makale, güncel gazete fıkrası ve sohbet metinlerini kanıtlama ve üslup bakımından ayırma": [
  "Yazarın amacını söyler",
  "Kanıt ve hitabı karşılaştırır",
  "Üç türü örneklerle ayırır"
 ],
 "Eleştiri, mülakat ve röportaj türlerini tanıma": [
  "Değerlendirme sözünü seçer",
  "Görüşme bölümünü bulur",
  "Röportaj ve eleştiriyi ayırır"
 ],
 "Öğretici metinlerde üslup ve düşünce akışı": [
  "Tezi bulur",
  "Okura seslenişi gösterir",
  "Üslup farkını açıklar"
 ],
 "Cumhuriyet dönemi Türk tiyatrosunun tema ve sahneleme özelliklerini 4 temel örnekle tanıma": [
  "Sahne yönergesini bulur",
  "Toplumsal temayı belirler",
  "İki dönem oyununu karşılaştırır"
 ],
 "Özne-yüklem uyumu ve cümle ögeleri bulma": [
  "Yüklemi gösterir",
  "Temel ögeleri ayırır",
  "Yardımcı ögeleri gruplar"
 ],
 "Cümlenin ögeleri ve temel anlatım bozuklukları": [
  "Eksik ögeyi bulur",
  "Uyumu sınar",
  "Anlamı koruyarak düzeltir"
 ],
 "Öge eksikliği, tamlama yanlışı ve çatı uyuşmazlığı içeren 8 cümleyi tespit edip düzeltme": [
  "Hatalı yapıyı seçer",
  "Kuralı açıklar",
  "Cümleyi yeniden kurar"
 ],
 "Karmaşık cümlelerde noktalı virgül, iki nokta, tırnak ve kısa çizgiyi doğru konumlandırma": [
  "Sıralı grupları gösterir",
  "Açıklama bölümünü ayırır",
  "Uygun işareti yerleştirir"
 ],
 "Uzun paragraf sorularında anahtar sözcük takibi": [
  "Soru isteğini belirler",
  "Anahtar sözcükleri izler",
  "Yanıtı ilgili satırla doğrular"
 ],
 "Tanımlama, örnekleme, tanık gösterme ve karşılaştırma yollarını paragrafta saptama": [
  "Baskın anlatımı tanır",
  "Düşünceyi destekleyen bölümü bulur",
  "Tekniğin işlevini açıklar"
 ],
 "Kaynakçalı kısa araştırma paragrafı/özet": [
  "Soru oluşturur",
  "Kaynaklı not çıkarır",
  "Atıflı paragraf yazar"
 ],
 "Bir yazar veya dönem üzerine 3 dk sunum": [
  "Sunum akışını kurar",
  "Görsel seçer",
  "Süresinde sunup soruları yanıtlar"
 ],
 "TYT tarzı 8 cümle anlamı sorusunda metinden kesin çıkarılabilecek yargıyı ve eş anlamlı ifadeyi saptama": [
  "Kesin bilgiyi ayırır",
  "Ortak anlamı bulur",
  "Yakın anlamlı cümleyi gerekçelendirir"
 ],
 "Paragrafta yapı, ana düşünce ve çıkarım soruları": [
  "Soru kökünü çözümler",
  "Ana yargıyı bulur",
  "Çeldiricileri metinle eler"
 ],
 "Konu/bakış açısı değişimini yakalayarak paragrafın akışını bozan cümleyi ve ikinci paragraf başlangıcını bulma": [
  "Konu zincirini çıkarır",
  "İlgisiz cümleyi seçer",
  "Yeni paragrafın başlangıcını gösterir"
 ],
 "'Değinilmemiştir / Çıkarılamaz' köklü 6 paragraf sorusunda önce şıklardan anahtar sözcük belirleyip metinde eşleme": [
  "Olumsuzluğu işaretler",
  "Seçenekleri metinle eşler",
  "Desteklenmeyen yargıyı bulur"
 ],
 "TYT düzeyi yazım kuralları ve noktalama": [
  "Kuralı seçer",
  "Yanlış yazımı düzeltir",
  "İşaretin görevini açıklar"
 ],
 "Ünlü düşmesi, ünsüz yumuşaması/benzeşmesi ile yapım-çekim eki ayrımını 8 TYT sorusunda uygulama": [
  "Kökü bulur",
  "Ekleri ayırır",
  "Ses değişimini adlandırır"
 ],
 "Teşbih, istiare, mecazımürsel, kinaye ve tezat sanatlarını 8 beyit/dize örneğinde belirleme": [
  "Mecazı seçer",
  "Söz sanatını belirler",
  "Ahenkle anlamı ilişkilendirir"
 ],
 "Temel şair/yazar ve tür eşleştirmeleri": [
  "Dönemi tanır",
  "Eserle yazarı eşler",
  "Eğilime iki örnek verir"
 ],
 "Garip, İkinci Yeni ve Hisar şiirinin temel özellikleri": [
  "Şiirin temasını bulur",
  "Akımın dilini tanır",
  "Şairle akımı eşler"
 ],
 "Toplumcu, mistik/metafizik ve 1980 sonrası şiir eğilimlerini 6 temsilci ve 1'er temel özellikleriyle eşleme": [
  "Şiirleri tarihlendirir",
  "İmge kullanımını karşılaştırır",
  "Dönem farkını metinle açıklar"
 ],
 "Önemli Cumhuriyet dönemi romancıları ve eserleri": [
  "Roman kişisini tanıtır",
  "Çatışmayı çözümler",
  "Temayı toplumsal bağlama yerleştirir"
 ],
 "Bilinç akışı, iç monolog, leitmotiv ve üstkurmaca tekniklerini (Oğuz Atay, Orhan Pamuk, Yusuf Atılgan) kısa kesitlerde tanıma": [
  "Zaman kırılmasını bulur",
  "Üstkurmaca izini gösterir",
  "İki tekniğin etkisini karşılaştırır"
 ],
 "Kısa ve yoğun anlamlı küçürek (minimal) hikâyelerde örtük iletiyi ve sembolik anlamı çıkarma": [
  "Öyküdeki boşluğu fark eder",
  "Örtük olayı yorumlar",
  "Kısa bir öykü yazar"
 ],
 "Deneme, söylev (nutuk) ve inceleme türleri": [
  "Muhatabı bulur",
  "İkna dilini işaretler",
  "Denemeyle söylevi karşılaştırır"
 ],
 "TYT Türkçe bölümünde turlama ve süre kontrolü": [
  "Bölümlere süre ayırır",
  "Bekleyen soruyu işaretler",
  "Süre sonunda yanıtları denetler"
 ],
 "Deneme sonrası konu bazlı eksik giderme": [
  "Yanlışı sınıflar",
  "Nedeni çözümde gösterir",
  "Benzer soruyla düzeltmeyi sınar"
 ],
 "AYT Edebiyat ve TYT Türkçe karma soru stratejisi": [
  "Soruları türe ayırır",
  "Her türe yöntem seçer",
  "Karma sette süreyi kaydeder"
 ],
 "Doğruluk tablosu kartıyla 've (∧), veya (∨), ise (⇒)' bileşik önermelerinin değerini bulma": [
  "Önermeleri ayırır",
  "Bağlacı seçer",
  "Doğruluk tablosunu tamamlar"
 ],
 "İki kümeli (ör. İngilizce–Almanca bilenler) temel Venn şeması problemlerini çözme": [
  "Kümeleri çizer",
  "Ortak bölgeyi doldurur",
  "Toplamı tekrar saymadan bulur"
 ],
 "Temel bölünebilme kuralları ve EBOB-EKOK": [
  "Bölünebilmeyi sınar",
  "Ortak bölenleri listeler",
  "EBOB değerini seçer"
 ],
 "Gerçek sayılar, üslü ve köklü temel özellikler": [
  "Sayı kümesini belirler",
  "Üs kuralını uygular",
  "Köklü ifadeyi sadeleştirir"
 ],
 "Gerçek sayı aralıklarını sayı doğrusunda gösterme ve |x − a| = b denklemini çözme": [
  "Aralığı çizer",
  "Mutlak değeri uzaklıkla gösterir",
  "Çözümleri yerine koyar"
 ],
 "Birinci dereceden denklem ve eşitsizlik çözme": [
  "Benzer terimleri toplar",
  "Bilinmeyeni yalnız bırakır",
  "Eşitsizliği sayı doğrusunda gösterir"
 ],
 "2x + y = 10 ve x − y = 2 biçimindeki basit iki bilinmeyenli sistemleri yok etme yöntemiyle çözme": [
  "Katsayıları karşılaştırır",
  "Bir değişkeni yok eder",
  "Çözüm çiftini iki denklemde sınar"
 ],
 "Doğrusal ilişki ve grafik yorumlama": [
  "Girdi ve çıktıyı ayırır",
  "Eşlemenin fonksiyonluğunu sınar",
  "Görüntüyü hesaplar"
 ],
 "Oran-orantı ve yüzde problemleri": [
  "Oranı kurar",
  "Orantıyı çözer",
  "Sonucu yüzdeyle belirtir"
 ],
 "9. sınıf düzeyinde tek değişkenli 6 günlük yaşam (sayı, yaş, etiket yüzde) problemini denkleme dökme": [
  "Bilinmeyeni seçer",
  "Verileri denklemle ilişkilendirir",
  "Çözümü koşullarla doğrular"
 ],
 "Üçgenlerde temel özellikler ve Pisagor bağıntısı": [
  "Dik açıyı bulur",
  "Hipotenüsü gösterir",
  "Eksik kenarı Pisagor ile hesaplar"
 ],
 "Kenarlarına ve açılarına göre özel dik üçgenlerde bilinmeyen kenarı bulma": [
  "Kenar oranlarını yazar",
  "Özel üçgeni tanır",
  "Eksik uzunluğu bulur"
 ],
 "Üçgende temel yardımcı elemanların tanımını ve basit oran özelliklerini (iç açıortay/ağırlık merkezi) uygulama": [
  "Orta noktayı işaretler",
  "Diklik ve açı eşliğini ayırır",
  "Üç yardımcı elemanı çizer"
 ],
 "Eşlik ve benzerlik temel oran hesaplamaları": [
  "Karşılıklı kenarları eşler",
  "Açı eşliklerini gösterir",
  "Eşlik ölçütünü seçer"
 ],
 "Taban×yükseklik/2, dik kenarlar çarpımı/2 ve benzer üçgenlerde alan oranı (k²) hesabı": [
  "Taban seçer",
  "Dik yüksekliği çizer",
  "Alanı ikinci tabanla doğrular"
 ],
 "Ortalama, ortanca ve tepe değer yorumlama": [
  "Verileri sıralar",
  "Merkez ölçüsünü hesaplar",
  "Aykırı değerin etkisini yorumlar"
 ],
 "Sütun, çizgi ve daire grafiğinden yorum çıkarma": [
  "Ölçeği okur",
  "Tabloyu grafiğe taşır",
  "Eğilimi sayılarla açıklar"
 ],
 "Gerçek yaşam durumlarını denklem ve eşitsizlikle modelleme": [
  "Değişkeni tanımlar",
  "Model kurar",
  "Modeli yeni veriyle sınar"
 ],
 "Basit sıralama ve seçme (permütasyon-kombinasyon)": [
  "Sıra önemini belirler",
  "Sayma yöntemini seçer",
  "Sonucu küçük örnekle sınar"
 ],
 "Pascal üçgeninin ilk 5 satırını oluşturup (a+b)³ ve (a+b)⁴ katsayılarını bulma": [
  "Pascal satırını tamamlar",
  "Katsayıları eşler",
  "İki terimlinin açılımını yazar"
 ],
 "Fonksiyon kavramı, değer bulma ve grafik okuma": [
  "Tanım kümesini gösterir",
  "Girdiye karşılık değeri bulur",
  "Noktayı grafikte doğrular"
 ],
 "Venn şeması ve yatay doğru testiyle fonksiyonun bire bir, örten, birim veya sabit olduğunu belirleme": [
  "Tekrarlanan görüntüleri bulur",
  "Örtme koşulunu sınar",
  "Fonksiyon türünü gerekçelendirir"
 ],
 "Doğrusal fonksiyon grafiği çizme ve okuma": [
  "Eksenleri tanır",
  "Değer tablosu kurar",
  "Noktaları grafiğe aktarır"
 ],
 "f(x) = ax + b biçimindeki basit doğrusal fonksiyonların tersini ve (f∘g)(x) değerini bulma": [
  "İç fonksiyonu uygular",
  "Bileşkeyi hesaplar",
  "Ters fonksiyonu bileşkeyle sınar"
 ],
 "Temel polinom işlemleri ve basit çarpanlara ayırma": [
  "Ortak çarpanı bulur",
  "Polinomu çarpanlara ayırır",
  "Çarparak doğrular"
 ],
 "P(1) ile katsayılar toplamını, P(0) ile sabit terimi ve polinom derecesini bulma": [
  "En büyük üssü bulur",
  "Sıfırdaki değeri hesaplar",
  "Birdeki değerden katsayı toplamını bulur"
 ],
 "Bir polinomun (x − a) ile bölümünden kalanı P(a) yazarak kısa yoldan bulma": [
  "Böleni sıfırlayan sayıyı bulur",
  "Polinomda değerini hesaplar",
  "Kalanı bölmeyle doğrular"
 ],
 "Basit ikinci dereceden denklemlerin köklerini bulma": [
  "Denklemi standart biçime getirir",
  "Çözüm yolu seçer",
  "Kökleri denklemde sınar"
 ],
 "Δ = b² − 4ac işaretine göre kök sayısını ve x₁ + x₂ = −b/a, x₁·x₂ = c/a toplam/çarpımını bulma": [
  "Katsayıları ayırır",
  "Diskriminantı hesaplar",
  "Kök toplamı ve çarpımını doğrular"
 ],
 "Düzgün çokgen iç/dış açı hesaplamaları": [
  "Kenar sayısını bulur",
  "Üçgenlere ayırır",
  "İç açı toplamını hesaplar"
 ],
 "Paralelkenar, eşkenar dörtgen ve yamuk alan/açı": [
  "Paralel kenarları gösterir",
  "Köşegenleri inceler",
  "Dörtgeni özellikleriyle sınıflar"
 ],
 "Dikdörtgen, kare ve deltoidin köşegen özellikleriyle 6 temel açı/uzunluk sorusu çözme": [
  "Eş kenarları işaretler",
  "Dik açıları bulur",
  "Üç şekli köşegenleriyle karşılaştırır"
 ],
 "Dik prizma ve piramidin alan/hacim hesabı": [
  "Tabanı gösterir",
  "Yüksekliği belirler",
  "Hacmi birimiyle hesaplar"
 ],
 "Küp ve dikdörtgenler prizmasının açınımı üzerinden yanal ve toplam yüzey alanını bulma": [
  "Karşılıklı yüzleri eşler",
  "Açınımı çizer",
  "Yüz alanlarını toplar"
 ],
 "Çok adımlı soruda verilen-istenen ayrıştırma": [
  "Verilenleri listeler",
  "İstenen niceliği belirler",
  "Ara işlemleri sıraya dizer"
 ],
 "Dik üçgende temel trigonometrik oranlar": [
  "Dik üçgende kenarları adlandırır",
  "Oranı kurar",
  "Açıya göre değeri hesaplar"
 ],
 "4 bölgede sin, cos, tan, cot işaretlerini belirleyip 180°±α ve 360°−α açıları dar açıya indirgeme": [
  "Bölgeyi bulur",
  "İşareti belirler",
  "Açıyı referans açıya indirger"
 ],
 "İki kenar ve aradaki açı verilen basit üçgende kosinüs teoremiyle üçüncü kenarı bulma": [
  "Bilinen kenar ve açıları işaretler",
  "Uygun teoremi seçer",
  "Eksik ölçüyü hesaplar"
 ],
 "İki nokta arası uzaklık ve doğrunun eğimi": [
  "Noktaları yerleştirir",
  "Koordinat farklarını bulur",
  "İki nokta arası uzaklığı hesaplar"
 ],
 "Eğimi ve bir noktası verilen doğrunun denklemini yazıp paralel (m₁=m₂) / dik (m₁·m₂=−1) koşulunu uygulama": [
  "Eğimi bulur",
  "Doğru denklemini yazar",
  "Paralellik veya dikliği sınar"
 ],
 "Grafikten artan-azalan aralık ve eksen kesimi okuma": [
  "Eksen kesimlerini işaretler",
  "Artan aralıkları seçer",
  "Azalan aralıkları belirtir"
 ],
 "Verilen grafikten f(x) > 0, f(x) < 0 aralıklarını ve [a, b] aralığındaki ortalama değişim hızını bulma": [
  "Uç değerleri okur",
  "Ortalama değişimi hesaplar",
  "Grafiğin işaret aralıklarını yazar"
 ],
 "İkinci dereceden fonksiyon grafiğinin tepe noktası": [
  "Açılma yönünü seçer",
  "Tepe noktasını bulur",
  "Simetri eksenini çizerek grafiği tamamlar"
 ],
 "Fonksiyon grafiğinde öteleme ve simetri": [
  "Referans noktalarını seçer",
  "Ötelenen noktaları çizer",
  "Yansımayı koordinatlarla doğrular"
 ],
 "İki bilinmeyenli basit denklem sistemini çözme": [
  "Denklemleri düzenler",
  "Yerine koyarak çözer",
  "Ortak çözümü sınar"
 ],
 "İşaret tablosuyla ikinci dereceden eşitsizlik çözme": [
  "Kökleri sıralar",
  "İşaret tablosunu kurar",
  "Uygun aralıkları seçer"
 ],
 "İki basit eşitsizliğin ortak çözüm aralığını çift satırlı işaret tablosunda tarayarak bulma": [
  "Her eşitsizliği çözer",
  "Kümeleri aynı eksene çizer",
  "Kesişimi aralıkla yazar"
 ],
 "Çemberde temel açı ve daire alanı hesabı": [
  "Merkez açıyı bulur",
  "Yayın payını belirler",
  "Dilim alanını hesaplar"
 ],
 "Merkezden kirişe inen dikmenin kirişi ikiye böldüğünü ve teğet-yarıçap dikliğini kullanarak uzunluk bulma": [
  "Kiriş ve teğeti ayırır",
  "Dik yarıçapı çizer",
  "Eksik uzunluğu hesaplar"
 ],
 "Silindir, koni ve kürenin hacim/alan hesapları": [
  "Cismi tanır",
  "Yarıçap ve yüksekliği ayırır",
  "Alanla hacmi uygun birimlerde bulur"
 ],
 "Koşullu olasılık temel kavramı": [
  "Örnek uzayı yazar",
  "Olumlu sonuçları sayar",
  "Eş olasılıklı durumda oranı hesaplar"
 ],
 "İki bağımsız olayın (zar-para, torbadan geri koymalı/koymasız) birlikte gerçekleşme olasılığını hesaplama": [
  "İlk olayın etkisini sorgular",
  "Koşullu olasılığı bulur",
  "Birlikte gerçekleşme olasılığını hesaplar"
 ],
 "Sayı, kesir, yüzde ve hareket problemleri": [
  "Verileri ayırır",
  "İlişkiyi denklemle kurar",
  "Sonucu tahminle sınar"
 ],
 "Tablo/daire grafiğinden oran kurarak yaş, karışım ve veri yorumlama problemleri çözme": [
  "Tablodan değer okur",
  "Yaş veya karışım ilişkisini yazar",
  "Denklem sonucunu grafikle karşılaştırır"
 ],
 "Temel logaritma kuralları ve dönüşümler": [
  "Taban ve üssü gösterir",
  "Üstel ifadeyi logaritmaya çevirir",
  "Değeri ters işlemle doğrular"
 ],
 "log_a(x) = b ⇔ x = a^b dönüşümüyle basit logaritmik denklemleri ve yarılanma/nüfus artışı örneklerini çözme": [
  "Tanım koşulunu yazar",
  "Büyüme denklemini kurar",
  "Süreyi logaritmayla hesaplar"
 ],
 "Aritmetik ve geometrik dizi genel terimi": [
  "Ardışık terimleri inceler",
  "Ortak fark veya oranı bulur",
  "Genel terimden değer hesaplar"
 ],
 "Aritmetik dizide S_n = (n/2)·(a₁ + a_n) toplamını ve indirgemeli dizilerin ilk 5 terimini bulma": [
  "İlk terimleri listeler",
  "Uygun dizinin toplamını hesaplar",
  "Fibonacci kuralıyla diziyi uzatır"
 ],
 "sin(a±b), cos(a±b) ve sin(2x) = 2·sin(x)·cos(x) temel özdeşliklerini formül kartıyla sayısal örnekte uygulama": [
  "Açıyı tanıdık parçalara ayırır",
  "Toplam veya fark bağıntısını uygular",
  "Yarım açıda işareti bölgeden seçer"
 ],
 "Grafik üzerinden sağdan-soldan limit okuma": [
  "Yaklaşım noktasını gösterir",
  "İki yönlü değer tablosu kurar",
  "Tek taraflı limitleri karşılaştırır"
 ],
 "Grafikten fonksiyonun süreksiz olduğu noktaları belirleyip basit çarpanlara ayırmayla 0/0 limitini hesaplama": [
  "Belirsizliği tanır",
  "Ortak çarpanı sadeleştirir",
  "Limitle fonksiyon değerini karşılaştırır"
 ],
 "Polinom fonksiyonlarda temel türev alma kuralları": [
  "Değişim oranını yazar",
  "Türev kuralını seçer",
  "Noktadaki türevi hesaplar"
 ],
 "f'(x₀) ile teğet eğimini bulup f'(x) = 0 işaret tablosuyla basit parabol/kübik fonksiyonun yerel maksimum-minimumunu belirleme": [
  "Teğet eğimini hesaplar",
  "Türev işaretini tabloya işler",
  "İşaret değişiminden ekstremumu belirler"
 ],
 "Belirsiz integralde temel ters türev uygulaması": [
  "İntegrali alınacak terimleri ayırır",
  "İlkel fonksiyonu bulur",
  "Türevle kontrol eder"
 ],
 "∫_a^b f(x) dx = F(b) − F(a) kuralıyla basit doğrusal/parabolik fonksiyonların x-ekseniyle sınırladığı alanı bulma": [
  "Sınırları belirler",
  "İşaret değişimlerinde aralığı böler",
  "Parça alanlarını toplar"
 ],
 "Üçgen ve çokgenlerde temel uzunluk/alan": [
  "Şekli üçgenlere ayırır",
  "Eksik uzunluğu bulur",
  "Parça alanlarını toplar"
 ],
 "Koordinat düzleminde bir noktanın x-eksenine, y-eksenine ve orijine göre simetriğini ile 90° dönmesini bulma": [
  "Dönüşüm merkezini veya eksenini gösterir",
  "Yeni koordinatları bulur",
  "Uzaklıkların korunduğunu sınar"
 ],
 "Çemberin analitik incelenmesi ve doğru ilişkisi": [
  "Merkez ve yarıçapı bulur",
  "Merkezin doğruya uzaklığını hesaplar",
  "Kesişim sayısını belirler"
 ],
 "Bölüm bazlı süre dağılımı ve seçici soru çözme": [
  "Soruları süreye göre gruplar",
  "Uzun işlemleri işaretler",
  "Kontrol süresini kaydeder"
 ],
 "Ölçüm araçlarını tanıma ve temel güvenlik kuralları": [
  "Araçları tanır",
  "Uyarı simgelerini eşler",
  "Örnek düzende hatayı gösterir"
 ],
 "Temel-türetilmiş ve skaler-vektörel büyüklükler": [
  "Alt dalı tanır",
  "Olayla eşler",
  "Uygulamayı açıklar"
 ],
 "7 temel büyüklüğü (KISA MUZ) SI birimi ve ölçüm aracıyla eşleştirme": [
  "Büyüklüğü seçer",
  "SI birimini eşler",
  "Ön ekle dönüşüm yapar"
 ],
 "Kütle, hacim, özkütle (d=m/V) ve dayanıklılık": [
  "Kütleyi okur",
  "Hacmi bulur",
  "Özkütleleri karşılaştırır"
 ],
 "Yüzey gerilimi, adezyon, kohezyon ve kılcallık olaylarını 8 günlük örnekle eşleştirme": [
  "Temas yüzeyini bulur",
  "Çekim türlerini ayırır",
  "Kılcallığı örnekler"
 ],
 "Konum, yer değiştirme, sürat, hız ve ivme kavramları": [
  "Referans seçer",
  "Yer değiştirmeyi çizer",
  "Ortalama hızı bulur"
 ],
 "Düzgün doğrusal harekete ait 4 basit konum-zaman ve hız-zaman grafiğini yorumlama": [
  "Eksenleri okur",
  "Konum eğimini hesaplar",
  "Hız grafiğinden yer değiştirmeyi bulur"
 ],
 "Newton'un eylemsizlik, temel ve etki-tepki yasaları": [
  "Kuvvetleri çizer",
  "Yönleri ayırır",
  "Bileşkeyi hesaplar"
 ],
 "Yatay düzlemde net kuvvet ve ivme (Fnet = m·a) ile statik/kinetik sürtünme farkını hesaplama": [
  "Sürtünme yönünü gösterir",
  "Net kuvveti bulur",
  "İvmeyi hesaplar"
 ],
 "İş, güç, kinetik ve potansiyel enerji dönüşümü": [
  "Enerji türünü tanır",
  "Dönüşümü gösterir",
  "Toplam enerjiyi karşılaştırır"
 ],
 "Enerji verimi (Alınan/Verilen) kavramını ve 6 enerji santralinin avantaj/sınırını değerlendirme": [
  "Girdi ve çıktıyı ayırır",
  "Verimi hesaplar",
  "Kaynakları yenilenebilirliğe göre sınıflar"
 ],
 "Sıcaklık birimleri, ısı iletimi ve genleşme": [
  "Termometreyi okur",
  "Isı akışını gösterir",
  "Denge sıcaklığını yorumlar"
 ],
 "Celsius–Kelvin dönüşümü (K = °C + 273) ve ısı iletim yollarını (iletim/konveksiyon/ışıma) ayırma": [
  "Sıcaklık farkını bulur",
  "Öz ısıyı seçer",
  "Aktarılan ısıyı hesaplar"
 ],
 "Sürtünme, dokunma ve etki ile elektriklenme": [
  "Yükleri ayırır",
  "Etkileşimi tahmin eder",
  "Kuvvet yönünü çizer"
 ],
 "Akım, potansiyel fark, direnç ve Ohm Yasası (V=I·R)": [
  "Devre sembollerini seçer",
  "Akım yönünü gösterir",
  "Gerilimden akımı hesaplar"
 ],
 "Seri ve paralel direnç, üreteç ve elektriksel güç": [
  "Düğümleri bulur",
  "Bağlantı türünü seçer",
  "Eşdeğer direnci hesaplar"
 ],
 "Elektrik enerjisi (E = P·t, kWh) hesabını ve sigorta/topraklama güvenliğini günlük örnekle çözme": [
  "Uyarıyı tanır",
  "Güç ve süreyi okur",
  "Örnek tüketim bedelini bulur"
 ],
 "Mıknatıslar, manyetik alan ve akım geçen tel": [
  "Kutupları gösterir",
  "Alan çizgilerini izler",
  "Etkileşimi açıklar"
 ],
 "Sarımlı tel ve pille elektromıknatısın çekim gücünü artıran 2 etkeni (sarım/akım) belirleme": [
  "Bobini tanır",
  "Akım yönünü okur",
  "Pusulanın yönünü tahmin eder"
 ],
 "Katı, durgun sıvı (P=h·d·g) ve açık hava basıncı": [
  "Temas alanını gösterir",
  "Birim alana kuvveti bulur",
  "Basınçları karşılaştırır"
 ],
 "Akışkan hızının arttığı yerde basıncın azaldığını (uçak kanadı, fırtınada çatı, rüzgârda şemsiye) yorumlama": [
  "Kesitleri karşılaştırır",
  "Akış hızını sıralar",
  "Yatay ideal akışta basıncı yorumlar"
 ],
 "Yüzen, askıda kalan ve batan cisimlerde kaldırma": [
  "Batan hacmi gösterir",
  "Taşan sıvı ağırlığını bulur",
  "Kaldırmayı ağırlıkla karşılaştırır"
 ],
 "Dalga boyu, frekans, periyot ve ses/deprem dalgaları": [
  "Dalga boyunu ölçer",
  "Frekansı bulur",
  "Yayılma hızını hesaplar"
 ],
 "Mekanik/elektromanyetik ve enine/boyuna dalgaları sınıflandırıp sabit/serbest uç yansımasını çizme": [
  "Titreşim yönünü çizer",
  "Dalga türünü ayırır",
  "Atmanın yansımasını gösterir"
 ],
 "Işığın yansıması, düzlem ve küresel aynalarda görüntü": [
  "Ayna türünü tanır",
  "Işınları çizer",
  "Görüntüyü niteler"
 ],
 "Işık şiddeti (candela), ışık akısı ve uzaklığın aydınlanmaya (E = I/d²) etkisini karşılaştırma": [
  "Işık kaynağını seçer",
  "Akı ile aydınlanmayı ayırır",
  "Uzaklığın etkisini yorumlar"
 ],
 "Işığın kırılması, mercekler ve temel renk oluşumu": [
  "Normali çizer",
  "Açıları gösterir",
  "Kırılma yönünü belirler"
 ],
 "Çok yoğundan az yoğuna geçişte tam yansımayı, serap olayını ve fiber optik kabloyu ilişkilendirme": [
  "Kritik açıyı bulur",
  "Tam yansımayı ayırır",
  "Fiberde ışık yolunu çizer"
 ],
 "İki boyutta vektör toplama ve bileşenlere ayırma": [
  "Yön ve büyüklüğü gösterir",
  "Bileşenleri ayırır",
  "Vektörleri toplar"
 ],
 "Tek boyutta ve nehirde temel bağıl hız": [
  "Gözlemciyi seçer",
  "Hızları yönlü yazar",
  "Bağıl hızı bulur"
 ],
 "Eğik düzlem ve sürtünmeli yüzeyde temel kuvvetler": [
  "Serbest cisim diyagramı çizer",
  "Sürtünmeyi belirler",
  "Net kuvvetten ivmeyi bulur"
 ],
 "Hız-zaman grafiği alanı ve serbest düşme temeli": [
  "İlk hızı belirler",
  "Hız değişimini hesaplar",
  "Grafikten konum değişimini bulur"
 ],
 "Yatay atışta yatay hızın sabit, düşey hareketin serbest düşme olduğunu kullanarak süre ve menzil bulma": [
  "Hızı bileşenlere ayırır",
  "Yatay ve düşey grafikleri eşler",
  "Yörüngeleri karşılaştırır"
 ],
 "Yay potansiyel enerjisi ve sürtünmeli sistemde enerji": [
  "Kuvvetin hareket doğrultusundaki bileşenini seçer",
  "İşi bulur",
  "Kinetik enerji değişimiyle karşılaştırır"
 ],
 "Kuvvet-zaman grafiği altındaki alandan itmeyi ve ΔP = m·Δv momentum değişimini hesaplama": [
  "Etki süresini okur",
  "Kuvvet grafiğinin alanını bulur",
  "İtmeyi momentum değişimiyle eşler"
 ],
 "Doğrusal momentum (P=m·v) ve temel çarpışma korunumu": [
  "Momentumları yönlü yazar",
  "Sistem toplamını bulur",
  "Korunumu sınar"
 ],
 "Kuvvetin döndürme etkisi (τ=F·d) ve basit makineler": [
  "Dönme noktasını seçer",
  "Dik uzaklığı bulur",
  "Tork dengesini kontrol eder"
 ],
 "Düzgün türdeş çubuk ve levhaların ağırlık merkezini gösterip ΣF=0 ve Στ=0 denge koşulunu uygulama": [
  "Kütleleri konumlandırır",
  "Kütle merkezini hesaplar",
  "Kuvvet ve moment dengesini sınar"
 ],
 "Elektriksel kuvvet (Coulomb), elektrik alan ve indüksiyon": [
  "Alan türünü tanır",
  "Yükün hareketini gösterir",
  "Kuvvet yönünü belirler"
 ],
 "Düzgün elektrik alanda paralel levhalar arası E = V/d alanını ve yüke etkiyen F = q·E kuvvetini bulma": [
  "Levha kutuplarını gösterir",
  "Alan yönünü çizer",
  "Gerilimle alanı ilişkilendirir"
 ],
 "Sığacın C = ε·A/d ve Q = C·V bağıntılarını yorumlayarak günlük teknoloji (flaş, defibrilatör) örneği verme": [
  "Sığayı tanımlar",
  "Yükü hesaplar",
  "Depolanan enerjiyi karşılaştırır"
 ],
 "Akım geçen düz telin manyetik alan yönünü sağ el kuralıyla gösterip transformatörün gerilim dönüştürme görevini açıklama": [
  "Akım yönünü bulur",
  "Alan yönünü gösterir",
  "Sarım oranından gerilimi hesaplar"
 ],
 "Periyot, frekans, çizgisel ve açısal hız kavramları": [
  "Periyodu okur",
  "Çizgisel hızı bulur",
  "Merkezcil ivmeyi gösterir"
 ],
 "Düzgün çembersel harekette merkezcil kuvvetin yönünü (merkeze doğru) gösterip yatay viraj güvenliğini yorumlama": [
  "Merkeze yönü çizer",
  "Merkezcil kuvveti hesaplar",
  "Dönme enerjilerini karşılaştırır"
 ],
 "Buz patencisinin kollarını kapatınca dönüş hızının artmasını I·ω = sabit bağıntısıyla açıklama": [
  "Dönme eksenini gösterir",
  "Eylemsizlik değişimini belirler",
  "Dış tork yokken hız değişimini açıklar"
 ],
 "Kepler yasaları ve genel çekim kuvveti kavramı": [
  "Kütleleri belirler",
  "Merkez uzaklığını okur",
  "Çekim kuvveti oranını bulur"
 ],
 "Yaylı ve basit sarkaçta periyot ve geri çağırıcı kuvvet": [
  "Denge noktasını gösterir",
  "Genliği ölçer",
  "Periyodu grafikten okur"
 ],
 "Harmonik harekette hızın denge noktasında maksimum, ivme ve geri çağırıcı kuvvetin uçlarda maksimum olduğunu belirleme": [
  "Uç noktaları seçer",
  "Hızları karşılaştırır",
  "İvme yönlerini işaretler"
 ],
 "Su dalgalarında kırınım, girişim ve Doppler olayı": [
  "Kaynakları gösterir",
  "Yol farkını hesaplar",
  "Girişim türünü belirler"
 ],
 "Çift yarıkta aydınlık-karanlık saçak oluşumunu ve radyo dalgasından gama ışınına elektromanyetik tayf sıralamasını tanıma": [
  "Saçakları tanır",
  "Dalga boyunun etkisini yorumlar",
  "Spektrumu frekansa göre sıralar"
 ],
 "Bohr atom modeli, uyarılma ve temel radyoaktivite": [
  "Modeli tanır",
  "Enerji düzeylerini gösterir",
  "Geçişi spektrumla eşler"
 ],
 "Kuark, lepton, proton-nötron bileşimi ve 4 temel doğa kuvvetini (güçlü, elektromanyetik, zayıf, kütle çekim) eşleme": [
  "Zaman çizgisini okur",
  "Parçacıkları sınıflar",
  "Genişleme kanıtını açıklar"
 ],
 "Fotoelektrik olay ve özel görelilik temel kavramları": [
  "Fotonu tanımlar",
  "Eşik frekansını okur",
  "Fotoelektrik grafiğini yorumlar"
 ],
 "Işığın hem dalga (kırınım/girişim) hem tanecik (fotoelektrik/Compton) özelliği gösterdiği 6 olayı sınıflandırma": [
  "Saçılmayı gösterir",
  "Işıma eğrilerini karşılaştırır",
  "Dalga ve parçacık kanıtlarını ayırır"
 ],
 "MR, röntgen, ultrason, lazer ve yarı iletkenler": [
  "Cihazı tanır",
  "Fizik ilkesini eşler",
  "Uygulamayı şemayla anlatır"
 ],
 "Fizik grafik ve öncüllü yorum sorularında eleme": [
  "Birimleri okur",
  "Eğim veya alanı hesaplar",
  "Seçeneği verilerle sınar"
 ],
 "Kimya alt disiplinleri, ilk 20 element ve yaygın bileşikler": [
  "Çalışma alanını tanır",
  "Kimya dalıyla eşler",
  "Günlük uygulamayı örnekler"
 ],
 "Laboratuvar güvenlik sembolleri ve temel cam malzemeler": [
  "Etiketi bulur",
  "Simgeleri anlamlarıyla eşler",
  "Örnek görselde uygunsuzluğu gösterir"
 ],
 "Dalton, Thomson, Rutherford ve Bohr atom modellerini temel görsel ve özelliğiyle eşleştirme": [
  "Modelleri tanır",
  "Tarihe göre dizer",
  "Değişen varsayımı açıklar"
 ],
 "Proton, nötron, elektron, atom/kütle numarası ve izotop": [
  "Parçacıkları gösterir",
  "Atom numarasını okur",
  "Nötron sayısını hesaplar"
 ],
 "İlk 20 elementin katman dizilimini (2-8-8-2) yazıp periyodik sistemdeki yerini bulma": [
  "Elektronları sayar",
  "Katmanlara dağıtır",
  "Ana grubu ve periyodu bulur"
 ],
 "Metal, ametal, yarı metal ve soygazların temel özellikleri": [
  "Elementi bulur",
  "Grup ve periyodu okur",
  "İki elementi karşılaştırır"
 ],
 "Basit iyonik ve kovalent bileşiklerin (NaCl, MgO, H₂O, CO₂) formülünü adıyla eşleştirme": [
  "Değerlik elektronlarını sayar",
  "Lewis simgesini çizer",
  "Basit bileşiği adlandırır"
 ],
 "İyonik, kovalent ve metalik bağ temel ayrımı": [
  "Atom türlerini ayırır",
  "Elektron paylaşımını gösterir",
  "Bağ türünü gerekçelendirir"
 ],
 "Hidrojen bağı ve fiziksel-kimyasal değişim farkı": [
  "Molekülün kutupluluğunu belirler",
  "Etkileşimi seçer",
  "İki molekülü karşılaştırır"
 ],
 "Molekül içi güçlü bağlar ile moleküller arası zayıf etkileşimleri (dipol/London/H-bağı) ayırma": [
  "Bağla etkileşimi ayırır",
  "Baskın etkileşimi seçer",
  "Benzer moleküllerin kaynama verisini yorumlar"
 ],
 "Katı, sıvı, gaz ve plazma özellikleri ile hâl değişimi": [
  "Tanecik düzenini tanır",
  "Hâlleri eşler",
  "Hâl değişimini adlandırır"
 ],
 "Sıvılarda viskozite (bal–su) ve sıcaklığın akışkanlığa etkisini günlük örneklerle yorumlama": [
  "Akışkanlıkları sıralar",
  "Buharlaşma verisini okur",
  "Bağıl nemle ilişki kurar"
 ],
 "Su tasarrufu, sert-yumuşak su ve çevre kirleticileri": [
  "Kirletici kaynağını bulur",
  "Çevre etkisini eşler",
  "Azaltma önerisi sunar"
 ],
 "Hava, su ve toprak kirleticilerini (SO₂, NOₓ, plastik, ağır metal) önleme yollarıyla eşleştirme": [
  "Gazları gruplar",
  "İki çevre olayını ayırır",
  "Tüketim tercihini gerekçelendirir"
 ],
 "Kütlenin korunumu ve sabit oranlar kanunu": [
  "Kütleleri okur",
  "Oranı hesaplar",
  "Veriyi uygun yasayla eşler"
 ],
 "Verilen 2 bileşik çiftinde (CO–CO₂, NO–NO₂) sabit kütledeki diğer elementlerin katlı oranını bulma": [
  "Ortak element miktarını eşitler",
  "Diğer miktarları oranlar",
  "Tam sayı ilişkisini gösterir"
 ],
 "Mol, Avogadro sayısı ve mol kütlesi (n=m/MA) temeli": [
  "Mol kütlesini bulur",
  "Kütleyi mole çevirir",
  "Tanecik sayısını hesaplar"
 ],
 "Basit 6 kimyasal tepkime denklemini katsayılarla denkleştirip katsayı-mol oranını okuma": [
  "Atomları sayar",
  "Katsayıları dengeler",
  "Mol oranını okur"
 ],
 "Yanma, sentez, analiz ve asit-baz tepkime türleri": [
  "Girenleri işaretler",
  "Ürünleri tanır",
  "Tepkime türünü seçer"
 ],
 "Homojen (çözelti) ve heterojen karışım türleri": [
  "Bileşenleri belirler",
  "Fazları sayar",
  "Karışımı sınıflar"
 ],
 "Çözünen ve çözücü kütlesi verilen 6 çözeltide kütlece yüzde derişimi hesaplama": [
  "Çözüneni belirler",
  "Toplam kütleyi bulur",
  "Kütle yüzdesini hesaplar"
 ],
 "Tuzlu suyun saf suya göre daha düşük sıcaklıkta donduğunu (kışın yollara tuzlama) ve geç kaynadığını yorumlama": [
  "Saf sıvıyı seçer",
  "Donma noktalarını karşılaştırır",
  "Kaynama farkını yorumlar"
 ],
 "Süzme, damıtma, özütleme, ayırma hunisi ve mıknatıs": [
  "Fiziksel farkı bulur",
  "Ayırma ilkesini seçer",
  "Seçimini gerekçelendirir"
 ],
 "Günlük asit-bazlar, pH ölçeği ve nötralleşme": [
  "pH ölçeğini okur",
  "Örnekleri sınıflar",
  "Asidik ve bazik değerleri karşılaştırır"
 ],
 "Asit yağmurlarının zararını ve çamaşır suyu + tuz ruhu karıştırılmaması kuralını açıklama": [
  "Uyarıları bulur",
  "Verilen tepkime örneklerini ayırır",
  "Riskli durumu resimde gösterir"
 ],
 "Yaygın tuzlar (NaCl, NaHCO3, CaCO3) ve kullanım alanları": [
  "İyonları gösterir",
  "Yük dengesini sınar",
  "Tuzu adlandırır"
 ],
 "Sabun-deterjan, polimerler, ilaç ve hazır gıdalar": [
  "Ürün etiketini okur",
  "Bileşenin görevini eşler",
  "Kullanım alanını açıklar"
 ],
 "Ambalajdaki geri dönüşüm kodlarını (PET, HDPE) ve koruyucu/pastörizasyon bilgisini okuma": [
  "Katkı adını seçer",
  "Ambalaj simgesini bulur",
  "Malzemeyi geri dönüşüm grubuyla eşler"
 ],
 "Elektron dizilimi (s, p, d) ve temel kuantum kavramı": [
  "Orbital türünü tanır",
  "Elektronları yerleştirir",
  "Dizilimi denetler"
 ],
 "Atom yarıçapı, iyonlaşma enerjisi ve elektronegatiflik": [
  "Element konumunu bulur",
  "Değişim yönünü gösterir",
  "Tablo verisiyle sıralamayı sınar"
 ],
 "Bileşik ve köklerdeki temel elementlerin (O: −2, H: +1, 1A: +1) yükseltgenme basamağını hesaplama": [
  "Bilinen basamakları yazar",
  "Toplam yükü eşitler",
  "Bilinmeyeni hesaplar"
 ],
 "Basınç-hacim-sıcaklık ilişkisi ve ideal gaz (PV=nRT) temeli": [
  "Gaz değişkenlerini seçer",
  "Birimleri düzenler",
  "Denklemde bilinmeyeni bulur"
 ],
 "P–V, V–T ve P–T grafiklerinden ters/doğru orantılı gaz değişimini ve Kelvin (K = °C + 273) dönüşümünü yapma": [
  "Sabit değişkeni bulur",
  "Grafiğin yönünü okur",
  "Eğriyi gaz yasasıyla eşler"
 ],
 "Molarite (M=n/V) ve derişik-seyreltik çözelti kavramı": [
  "Çözücü ve çözüneni ayırır",
  "Hacmi litreye çevirir",
  "Molariteyi hesaplar"
 ],
 "Tuz/şeker eklemenin suyun kaynama noktasını yükselttiğini ve donma noktasını düşürdüğünü günlük örneklerle açıklama": [
  "Tanecik miktarını karşılaştırır",
  "Sıcaklık değişimini bulur",
  "Çözeltileri kaynama noktasına göre sıralar"
 ],
 "Endotermik ve ekzotermik tepkime grafiği yorumlama": [
  "Enerji düzeylerini okur",
  "Entalpi farkını bulur",
  "Isı alışverişini yorumlar"
 ],
 "Tepkime ters çevrilince ΔH işaretinin değiştiğini ve katsayıyla çarpıldığını kullanarak 2 tepkimeyi toplama": [
  "Hedef denklemi seçer",
  "Ara denklemlerin yönünü düzenler",
  "Entalpileri toplar"
 ],
 "Sıcaklık, derişim, temas yüzeyi ve katalizörün hıza etkisi": [
  "Zaman aralığını seçer",
  "Derişim farkını okur",
  "Ortalama hızı hesaplar"
 ],
 "Potansiyel enerji–tepkime koordinatı grafiğinde ileri/geri aktifleşme enerjisi ve katalizörün Ea'yı düşürme etkisini okuma": [
  "Enerji tepesini bulur",
  "Etkinleşme enerjisini okur",
  "İki eğriyi karşılaştırır"
 ],
 "Tersinir tepkime ve Le Chatelier ilkesinin yön etkisi": [
  "Denge anını seçer",
  "İleri ve geri hızları karşılaştırır",
  "Denge ifadesini yazar"
 ],
 "Kuvvetli/zayıf asit-baz ve pH-pOH temel ilişkisi": [
  "Asit ve baz çiftini bulur",
  "Denge ifadesini kurar",
  "Verilen derişimden pH bulur"
 ],
 "Asit-baz nötralleşmesinde tam eşdeğerlik noktasını (n_H⁺ = n_OH⁻) ve az çözünen tuzun denge ifadesini tanıma": [
  "Nötralleşmeyi tanır",
  "Eşdeğerlik noktasını gösterir",
  "Çözünürlük çarpımı ifadesini yazar"
 ],
 "Yükseltgenme basamağı bulma ve indirgenme-yükseltgenme": [
  "Yükseltgenme sayılarını belirler",
  "Değişimi gösterir",
  "İndirgenen türü seçer"
 ],
 "Verilen basit redoks tepkimesinde elektron veren (yükseltgenen) ve alan (indirgenen) maddeyi belirleme": [
  "Elektron değişimini hesaplar",
  "Katsayıları eşitler",
  "Yük ve atom dengesini sınar"
 ],
 "Anot-katot ayrımı, tuz köprüsü ve elektron akış yönü": [
  "Elektrotları adlandırır",
  "Elektron yönünü çizer",
  "Pilin işlevini açıklar"
 ],
 "Verilen yükseltgenme/indirgenme potansiyellerinden anot-katotu seçip E°pil = E°anot + E°katot değerini hesaplama": [
  "Tablo değerlerini seçer",
  "Katot ve anodu belirler",
  "Potansiyel farkını hesaplar"
 ],
 "Elektroliz mantığı ve korozyondan korunma yolları": [
  "Elektroliz şemasını tanır",
  "Korozyon örneğini seçer",
  "İki süreci karşılaştırır"
 ],
 "Organik-inorganik bileşik farkı ve karbonun bağ yapısı": [
  "Karbon bağlarını sayar",
  "Zincir yapısını gösterir",
  "Organik örnekleri gruplar"
 ],
 "Karbonun tekli (sp³), ikili (sp²) ve üçlü (sp) bağlarına göre hibritleşme türünü ve sigma/pi bağ sayısını sayma": [
  "Elektron bölgelerini sayar",
  "Hibritleşmeyi eşler",
  "Uzay geometrisini çizer"
 ],
 "Alkan, alken ve alkinlerin tekli/ikili/üçlü bağ ayrımı": [
  "Bağ çokluğunu bulur",
  "Karbonları sayar",
  "Hidrokarbon sınıfını belirler"
 ],
 "1–6 karbonlu düz/tek dallı alkan, alken ve alkinleri (metan–hekzan) IUPAC kurallarıyla adlandırma ve yapı izomerisi tanıma": [
  "Ana zinciri seçer",
  "Dalları numaralandırır",
  "İzomerleri adlandırır"
 ],
 "Alkol, eter, aldehit, keton ve karboksilik asit tanıma": [
  "Karakteristik grubu işaretler",
  "Bileşik sınıfını bulur",
  "İki formülü karşılaştırır"
 ],
 "Benzen halkasını, esterlerin koku/aroma özelliğini ve sabun-polimer-ilaç örneklerini fonksiyonel gruplarla eşleme": [
  "Ester grubunu bulur",
  "Aromatik halkayı gösterir",
  "Ürünü yapı örneğiyle eşler"
 ],
 "Alkanların yanma/yer değiştirme, alkenlerin katılma/polimerleşme tepkimelerini ayırt edici ürün ipucuyla tanıma": [
  "Bağ değişimini bulur",
  "Tekrarlanan birimi gösterir",
  "Tepkimeyi sınıflar"
 ],
 "Fosil yakıtlar vs. yenilenebilir enerji (güneş, rüzgâr, hidrojen)": [
  "Kaynakları ayırır",
  "Enerji verisini okur",
  "Çevre etkisini karşılaştırır"
 ],
 "Nanoteknoloji ve yeşil kimya temel ilkeleri": [
  "Atık miktarını belirler",
  "İki seçeneği kıyaslar",
  "Ölçülebilir azaltma hedefi yazar"
 ],
 "Gözlem, hipotez, kontrollü deney ve sonuç basamakları": [
  "Gözlemi yorumdan ayırır",
  "Araştırma sorusunu bulur",
  "Sonucu kanıtla eşler"
 ],
 "Hücresel yapı, metabolizma, homeostazi ve adaptasyon": [
  "Canlı örneğini seçer",
  "Yaşam olayını adlandırır",
  "Ortak özelliği açıklar"
 ],
 "Su, mineraller, asit-baz ve tuzların canlıdaki görevi": [
  "Su ve mineralleri tanır",
  "Görevlerini eşler",
  "Örnekleri sınıflar"
 ],
 "Karbonhidrat, yağ, protein, enzim ve vitaminler": [
  "Bileşik türünü seçer",
  "Yapı taşını eşler",
  "İşlevleri karşılaştırır"
 ],
 "Sıcaklık, pH ve substrat yüzeyinin enzim hızına etkisini 4 basit grafikten okuma": [
  "Grafikte değişkeni bulur",
  "Eğrileri karşılaştırır",
  "Verinin desteklediği yargıyı seçer"
 ],
 "DNA, RNA ve ATP'nin hücredeki temel görevlerini ve yapı taşını (nükleotit) eşleştirme": [
  "DNA ve RNA simgelerini ayırır",
  "Görevlerini karşılaştırır",
  "ATP rolünü şemada gösterir"
 ],
 "Prokaryot-ökaryot farkı ve temel organel görevleri": [
  "Hücre sınırını gösterir",
  "Organelleri adlandırır",
  "Yapı ve görevi eşler"
 ],
 "Bitki ve hayvan hücresini hücre duvarı, kloroplast, sentrozom ve koful farkıyla ayırma": [
  "Görüntüde hücreyi seçer",
  "Ortak yapıları bulur",
  "İki hücreyi ayırt eder"
 ],
 "Difüzyon, osmoz, aktif taşıma, endositoz ve ekzositoz": [
  "Zarı gösterir",
  "Geçiş yönünü okur",
  "Taşıma biçimlerini ayırır"
 ],
 "Bitki/hayvan hücresinin yoğun ve seyreltik çözeltide büzülme (plazmoliz) veya şişmesini tahmin etme": [
  "Ortamları karşılaştırır",
  "Su yönünü oklarla gösterir",
  "Hacim grafiğini yorumlar"
 ],
 "Türden âleme taksonomi basamakları ve ikili adlandırma": [
  "Ortak özellikleri listeler",
  "Grupları sıralar",
  "Akrabalığı şemadan okur"
 ],
 "Bakteri, arke, protista, mantar, bitki ve hayvan âlemleri": [
  "Âlemleri tanır",
  "Özellik kartlarını eşler",
  "Seçimini gerekçelendirir"
 ],
 "Balık, kurbağa, sürüngen, kuş ve memelilerin solunum, üreme ve vücut örtüsü farklarını ayırma": [
  "Omurgalıyı seçer",
  "Ayırt edici özelliği bulur",
  "Örnekleri sınıflara ayırır"
 ],
 "Virüslerin canlı/cansız ara özelliklerini, antibiyotiğin virüse etki etmediğini ve aşı korumasını açıklama": [
  "Virüs görselini tanır",
  "Hücresel yapıdan farkını söyler",
  "Aşı konulu metni özetler"
 ],
 "İnterfaz ve mitoz bölünme evrelerinin (PMAT) sırası": [
  "Döngüyü gösterir",
  "Evre kartlarını dizer",
  "Bölünme sonucunu açıklar"
 ],
 "Hücre döngüsünde G1, S, G2 ve M evrelerinin temel görevini ve kontrolsüz bölünme riskini tanıma": [
  "Kontrol noktalarını bulur",
  "İki şemayı karşılaştırır",
  "Kontrolsüz bölünme kavramını açıklar"
 ],
 "Bölünme, tomurcuklanma, sporla ve vejetatif üreme": [
  "Tek ebeveyni gösterir",
  "Üreme örneğini tanır",
  "Görselleri türlerine ayırır"
 ],
 "Mayozun kalıtsal çeşitlilik rolü ve mitoz-mayoz farkı": [
  "Mayozu tanır",
  "Kromozom sayılarını karşılaştırır",
  "Döllenmeyle bağlantı kurar"
 ],
 "Mayozda krossing overin çeşitlilik sağladığını ve kromozom sayısının yarıya indiğini (2n → n) yorumlama": [
  "Homolog çifti gösterir",
  "Parça değişimini şemada bulur",
  "Hücrelerin kromozom sayılarını karşılaştırır"
 ],
 "Genotip, fenotip, baskın-çekinik ve Punnett karesi": [
  "Genotip simgelerini tanır",
  "Fenotiple eşler",
  "Örnek tabloyu yorumlar"
 ],
 "AB kan grubu eş baskınlığını ve renk körlüğünün X kromozomunda taşındığını temel örnekte okuma": [
  "Eş baskınlık örneğini seçer",
  "X simgesini izler",
  "Kurgusal kalıtım tablolarını ayırır"
 ],
 "A, B, AB, 0 kan grupları ve Rh faktörü kalıtımı": [
  "Grup simgelerini okur",
  "Örnek genotipleri eşler",
  "Olası fenotipleri listeler"
 ],
 "Basit soy ağacında bireylerin cinsiyet ve özellik okuma": [
  "Simgeleri tanır",
  "Kuşakları ayırır",
  "Kurgusal soy ağacındaki özelliği izler"
 ],
 "Çekinik genetik hastalıkların akraba evliliklerinde görülme olasılığının artışını soy ağacında yorumlama": [
  "Örnek şemada ortak atayı gösterir",
  "Olasılığı kesinlikten ayırır",
  "Genetik danışmanlığın amacını açıklar"
 ],
 "Üretici-tüketici-ayrıştırıcı, besin zinciri ve enerji piramidi": [
  "Canlı bileşenleri seçer",
  "Beslenme rollerini eşler",
  "Besin ağını yorumlar"
 ],
 "Besin piramidinde yukarı çıkıldıkça aktarılan enerjinin azaldığını (%10) ve zehirli maddenin arttığını okuma": [
  "Basamakları dizer",
  "Örnek enerji payını hesaplar",
  "Birikim grafiğiyle karşılaştırır"
 ],
 "Bitki, ayrıştırıcı ve bakterilerin karbon/azot döngüsündeki kilit rolünü şemada eşleştirme": [
  "Karbon ve azot simgelerini bulur",
  "Döngü oklarını izler",
  "Ortak süreçleri gösterir"
 ],
 "Küresel ısınma, ekolojik ayak izi ve biyoçeşitlilik": [
  "Sorunu tanır",
  "Neden ve etkiyi eşler",
  "Çözüm önerisini gerekçelendirir"
 ],
 "Nöron yapısı, merkezî sinir sistemi ve temel hormonlar": [
  "Sinir yolunu gösterir",
  "Hormon mesajını ayırır",
  "İki iletişim biçimini karşılaştırır"
 ],
 "Hipofiz, tiroit, pankreas ve böbrek üstü bezlerinin temel hormonlarını (insülin, adrenalin, tiroksin) görevleriyle eşleme": [
  "Bezi şemada bulur",
  "Hormonu bezle eşler",
  "Ders tablosundaki ilişkileri açıklar"
 ],
 "Göz, kulak, burun, dil ve deri reseptörleri ile kusurlar": [
  "Uyaranı seçer",
  "Organla eşler",
  "Algı yolunu gösterir"
 ],
 "Kemik, kıkırdak ve kas çeşitlerinin temel görevleri": [
  "Kemik ve eklemi ayırır",
  "Kasın konumunu bulur",
  "Hareketi modelle açıklar"
 ],
 "İstemli/istemsiz çalışma, yorulma ve bulunduğu organ ölçütlerine göre 3 kas çeşidini karşılaştırma": [
  "Kas görsellerini ayırır",
  "Bulundukları yerleri eşler",
  "Çalışma biçimlerini karşılaştırır"
 ],
 "Sindirim organları ve mekanik-kimyasal sindirim ayrımı": [
  "Organları adlandırır",
  "Besinin yolunu izler",
  "Mekanik ve kimyasal sindirimi ayırır"
 ],
 "Karbonhidrat, protein ve yağların kimyasal sindiriminin başladığı-bittiği organları ve villus emilimini eşleme": [
  "Besin türünü seçer",
  "İlgili enzimi eşler",
  "Emilim bölgesini gösterir"
 ],
 "Kalp, damar türleri, kan hücreleri ve aşı-serum farkı": [
  "Dolaşım yapılarını tanır",
  "Kan hücrelerini ayırır",
  "Savunma görevini açıklar"
 ],
 "Küçük dolaşımın (kalp–akciğer) ve büyük dolaşımın (kalp–vücut) başlangıç-bitiş odacıklarını oklarla izleme": [
  "Kalp boşluklarını bulur",
  "Akciğer yolunu çizer",
  "İki dolaşımı karşılaştırır"
 ],
 "Alveol gaz değişimi ve böbrek (nefron) temel görevi": [
  "Gaz alışverişini gösterir",
  "Boşaltım organlarını ayırır",
  "İki sistemi görevleriyle karşılaştırır"
 ],
 "Nefron şemasında süzülme, geri emilim ve salgılama basamaklarının gerçekleştiği bölümleri ve sağlıklı idrar içeriğini belirleme": [
  "Nefronu gösterir",
  "Madde yönünü izler",
  "Üç süreci ayırır"
 ],
 "İnsanda üreme sistemi ve sağlıklı gelişim ilkeleri": [
  "Üreme hücrelerini tanır",
  "Gelişim evrelerini dizer",
  "Büyüme ile farklılaşmayı ayırır"
 ],
 "Komünitede rekabet, av-avcı ilişkisi, baskın tür ve birincil/ikincil süksesyonu örneklerle ayırt etme": [
  "Türler arası ilişkiyi bulur",
  "Değişim kartlarını dizer",
  "Süksesyon örneğini yorumlar"
 ],
 "Popülasyon büyüme eğrileri (S ve J) ve simbiyoz türleri": [
  "Popülasyonu seçer",
  "Grafikte artışı bulur",
  "Sınırlayıcı etkeni tartışır"
 ],
 "DNA ve RNA yapısı, baz eşleşmesi (A-T, G-S) ve farkları": [
  "Nükleotidi gösterir",
  "Şeker türlerini ayırır",
  "DNA ve RNA yapılarını karşılaştırır"
 ],
 "DNA'nın kendini yarı korunumlu eşleme aşamalarını (helikaz açma, DNA polimeraz eşleme) ve tamamlayıcı zincir yazımını uygulama": [
  "Eski zinciri gösterir",
  "Yeni zinciri ayırır",
  "Yarı korunum kavramını açıklar"
 ],
 "Transkripsiyon (yazılım) ve translasyon (okunma) sırası": [
  "Şemadaki yapıları adlandırır",
  "Bilgi akışını izler",
  "RNA türlerinin rollerini ayırır"
 ],
 "3'lü nükleotit (kodon) mantığını, başlangıç (AUG) ile durdurma kodonlarını tanıyıp basit amino asit sayısını hesaplama": [
  "Kodon ve antikodonu gösterir",
  "Tablonun simgelerini açıklar",
  "Genetik kodun işlevini özetler"
 ],
 "Genetik mühendisliği, aşı, insülin üretimi ve etik": [
  "Uygulama alanını seçer",
  "Beklenen yararı belirtir",
  "Etik bir soruyu tartışır"
 ],
 "ATP yapısı, kloroplast, ışığa bağımlı/bağımsız evre": [
  "Enerji kaynağını bulur",
  "ATP simgesini gösterir",
  "Fotosentezin rolünü açıklar"
 ],
 "Işık şiddeti, CO₂ derişimi, sıcaklık ve ışık rengi (mor-kırmızı en yüksek, yeşil en düşük) grafiklerini yorumlama": [
  "Eksenleri adlandırır",
  "Grafiğin yataylaştığı bölümü gösterir",
  "Değişimi veriye dayandırır"
 ],
 "Oksijenli, oksijensiz solunum ve fermantasyon farkı": [
  "Girdileri seçer",
  "Ürünleri gösterir",
  "Enerji aktarımını açıklar"
 ],
 "Oksijenli solunum evrelerinin gerçekleştiği hücre kısımlarını (sitoplazma/mitokondri) ve etil alkol–laktik asit fermantasyonu ürünlerini eşleme": [
  "Evreleri adlandırır",
  "Hücre bölgeleriyle eşler",
  "Ökaryot şemasında konumları karşılaştırır"
 ],
 "Kök, gövde, yaprak dokuları ve ksilem-floem taşıma": [
  "Bitki organlarını gösterir",
  "Dokuları eşler",
  "Taşıma yolunu çizer"
 ],
 "Yaprakta gaz alışverişi ve terleme sağlayan stoma yapısını ve ksilemde tek yönlü su taşınma mekanizmasını açıklama": [
  "Stomayı bulur",
  "Açık ve kapalı hâli ayırır",
  "Terlemeyle su taşınmasını ilişkilendirir"
 ],
 "Oksin, giberellin, etilen ve bitkisel hareketler (tropizma)": [
  "Hormon adını tanır",
  "Görev kartını eşler",
  "Büyüme örneğini yorumlar"
 ],
 "Tozlaşma, tohum oluşumu ve çimlenme için gerekli 3 koşulu (su, oksijen, uygun sıcaklık — ışık gerekmez) ayırt etme": [
  "Çiçeğin bölümlerini gösterir",
  "Tozlaşma ve döllenmeyi ayırır",
  "Çimlenmeyi yaşam döngüsüne yerleştirir"
 ],
 "Doğal seçilim, varyasyon ve adaptasyon ilişkisi": [
  "Çevre etkenini seçer",
  "Canlı tepkisini gözlemden bulur",
  "İlişkiyi örnekle açıklar"
 ],
 "Tarihin konusu, kaynak türleri (birincil/ikincil) ve takvimler": [
  "Tarih bilgisini bulur",
  "Olayları sıralar",
  "Zaman çizgisi kurar"
 ],
 "Arkeoloji, epigrafi, nümizmatik ve kronoloji dallarını eşleştirip verilen 6 yılı yüzyıla çevirme": [
  "Belge türünü seçer",
  "İlgili bilimi eşler",
  "Tarihin yüzyılını bulur"
 ],
 "Tarım devrimi, yazının icadı ve İlk Çağ uygarlıkları": [
  "Buluntuyu tanır",
  "Dönemle eşler",
  "Yaşam biçimini yorumlar"
 ],
 "Hammurabi Kanunları, 12 Levha Kanunları, Sümer çivi yazısı ve Lidya parasını uygarlığıyla eşleme": [
  "Uygarlığı tanır",
  "Katkıyı sınıflar",
  "Günümüze etkisini örnekler"
 ],
 "Feodalite, Magna Carta ve ticaret yolları (İpek-Baharat)": [
  "Dönemi gösterir",
  "Toplumsal grupları ayırır",
  "Yönetim yapısını açıklar"
 ],
 "Asya Hun, Kök Türk ve Uygurların temel özellikleri": [
  "Devletleri haritada bulur",
  "Kronolojik dizer",
  "Ortak özelliklerini açıklar"
 ],
 "Kök Türk Orhun Kitabeleri'nin önemini ve Uygurların yerleşik yaşam sonuçlarını (mimari, matbaa) ayırma": [
  "Yazıtın konusunu bulur",
  "Yerleşme kanıtını seçer",
  "Yaşam değişimini yorumlar"
 ],
 "Kut anlayışı, kurultay, töre ve ordu-millet yapısı": [
  "Yönetim kavramını tanır",
  "Görevi kurumla eşler",
  "Sürekliliği örnekler"
 ],
 "Hz. Muhammed dönemi, Dört Halife, Emevi ve Abbasiler": [
  "Merkezleri gösterir",
  "Olayları sıralar",
  "Kültürel katkıyı açıklar"
 ],
 "Abbasiler döneminde tercüme faaliyetleri, Beytülhikme ve İslam bilginlerinin etkisini özetleme": [
  "Bilgini tanır",
  "Çalışmasını eşler",
  "Beytülhikmenin işlevini açıklar"
 ],
 "Karahanlı, Gazneli ve Büyük Selçuklu kültür-medeniyeti": [
  "Devletleri sıralar",
  "Önemli olayı seçer",
  "Değişimi gerekçelendirir"
 ],
 "Kutadgu Bilig, Divanü Lüğati't-Türk, İkta sistemi ve Nizamiye Medreselerini eseri/amacıyla eşleme": [
  "Eseri adlandırır",
  "İşlevini belirtir",
  "Medreselerin katkısını açıklar"
 ],
 "Kavimler Göçü veya Türk göç yolları haritasında yön, neden ve 2 sonucu okuma": [
  "Harita anahtarını okur",
  "Göç yönünü izler",
  "Sınır değişimini yorumlar"
 ],
 "Kısa tarihî metinden neden-sonuç ilişkisi çıkarma": [
  "Kaynağın yazarını bulur",
  "Olguyu yorumdan ayırır",
  "Çıkarıma kanıt gösterir"
 ],
 "Malazgirt, ilk beylikler, Haçlı Seferleri ve kervansaraylar": [
  "Merkezi gösterir",
  "Siyasi olayları sıralar",
  "Ticarete etkisini açıklar"
 ],
 "Türkiye Selçukluları döneminde kervansaray, darüşşifa ve Ahilik teşkilatının ekonomik-sosyal rolünü eşleştirme": [
  "Esnaf örgütünü tanır",
  "Vakıf hizmetini seçer",
  "Kurumların rollerini karşılaştırır"
 ],
 "Osmanlı'nın kısa sürede büyüme nedenleri ve iskan politikası": [
  "Kuruluş bölgesini gösterir",
  "Komşuları belirler",
  "Büyümeyi coğrafyayla ilişkilendirir"
 ],
 "Tımar sistemi, devşirme, yeniçeri ve millet sistemi": [
  "Askerî birimi tanır",
  "Göreviyle eşler",
  "Yönetimle ilişkisini açıklar"
 ],
 "Tımar sisteminin üretim, güvenlik, hazine yükünü azaltma ve asker yetiştirme katkılarını ayırt etme": [
  "Tımarı tanımlar",
  "Üretim ve askerliği ilişkilendirir",
  "Dört yararı gruplar"
 ],
 "İstanbul'un Fethi (1453), Yavuz ve Kanuni dönemi": [
  "Seferleri haritada bulur",
  "Dönemlerle eşler",
  "Güç alanını yorumlar"
 ],
 "Yavuz ve Kanuni dönemlerindeki 5 stratejik gelişmeyi (Ridaniye, Mohaç, Preveze, Baharat Yolu) haritada eşleştirme": [
  "İki olayı tarihlendirir",
  "Kara ve deniz etkilerini ayırır",
  "Siyasi sonuçları karşılaştırır"
 ],
 "Divan-ı Hümayun, seyfiye-ilmiye-kalemiye sınıfları": [
  "Makamları tanır",
  "Yetkileri ayırır",
  "Yönetim şemasını tamamlar"
 ],
 "Sadrazam, Kazasker, Defterdar, Nişancı ve Şeyhülislam'ın temel görevlerini günümüz bakanlıklarıyla eşleştirme": [
  "Divan üyelerini sayar",
  "Görev kartlarını eşler",
  "Örnek işi ilgili üyeye bağlar"
 ],
 "Lonca teşkilatı, vakıflar ve Osmanlı şehir hayatı": [
  "Üretici grupları tanır",
  "Ticaret yolunu bulur",
  "Ekonominin topluma etkisini açıklar"
 ],
 "Medrese, Enderun Mektebi ve Sıbyan Mektebi'nin eğitim hedefini ve yetiştirdiği kadroları ayırma": [
  "İki kurumu tanır",
  "Eğitim amaçlarını ayırır",
  "Görev alanlarını karşılaştırır"
 ],
 "Keşiflerin ve Rönesans'ın Osmanlı'ya ekonomik etkileri": [
  "Güzergâhları gösterir",
  "Nedenleri sıralar",
  "Ticari sonuçları açıklar"
 ],
 "Ticaret yollarının okyanuslara kaymasının Osmanlı gümrük gelirlerine etkisini neden-sonuç zincirinde gösterme": [
  "Rota değişimini bulur",
  "Ticari ayrıcalığı tanımlar",
  "İki gelişmeyi kaynakla ilişkilendirir"
 ],
 "Açık uçlu tarih sorusunu kanıtlı 3 maddede yanıtlama": [
  "Sorudaki dönemi seçer",
  "Kanıtları listeler",
  "Gerekçeli yanıt yazar"
 ],
 "17. ve 18. yüzyılda Osmanlı-Avrupa ilişkileri ve Karlofça": [
  "Tarafları belirler",
  "Çıkarları karşılaştırır",
  "İttifak tercihini açıklar"
 ],
 "Osmanlı'nın 17. yüzyılda değişen savaş teknolojisi, maliye sorunları ve 18. yüzyıl sonu denge politikasını açıklama": [
  "Yüzyılı gösterir",
  "Güç değişimini bulur",
  "Diplomatik kararı yorumlar"
 ],
 "Aydınlanma Çağı, Sanayi İnkılabı ve Fransız İhtilali": [
  "Avrupa’daki gelişmeleri dizer",
  "Değişen kurumu gösterir",
  "Toplumsal etkiyi açıklar"
 ],
 "Milliyetçilik ve insan hakları akımlarının çok uluslu Osmanlı Devleti'nde yarattığı 2 olumlu (demokratikleşme) ve 2 olumsuz (isyanlar) etkiyi ayırt etme": [
  "İhtilal kavramlarını bulur",
  "Milliyetçiliği tanımlar",
  "Osmanlı üzerindeki etkiyi örnekler"
 ],
 "Lale Devri, Nizam-ı Cedid ve II. Mahmut yenilikleri": [
  "Islahatı adlandırır",
  "Alanına göre gruplar",
  "Amacını sonucuyla karşılaştırır"
 ],
 "Sened-i İttifak, Vak'a-i Hayriye, nazırlıklar ve ilk resmî gazete (Takvim-i Vekayi) yeniliklerini alanıyla eşleme": [
  "Yenilenen kurumu bulur",
  "Eski görevini belirtir",
  "Yeni düzenle farkını açıklar"
 ],
 "Tanzimat, Islahat Fermanı ve Kanun-ı Esasi'nin anlamı": [
  "Belgeleri sıralar",
  "Haklarla ilgili ifadeyi seçer",
  "Yönetimdeki değişimi açıklar"
 ],
 "1876 ve 1908 Meşrutiyet süreçlerinde Mebusan Meclisi'nin açılmasını ve anayasal sınırlandırmayı özetleme": [
  "İki dönemi tarihlendirir",
  "Meclisin rolünü belirtir",
  "Parlamenter uygulamaları karşılaştırır"
 ],
 "Osmanlıcılık, İslamcılık, Türkçülük ve Batıcılık": [
  "Akımları adlandırır",
  "Temsilcileri eşler",
  "Çözüm önerilerini karşılaştırır"
 ],
 "Kapitülasyonlar, Baltalimanı ve Düyun-ı Umumiye": [
  "Üretim değişimini bulur",
  "Ticarete etkisini açıklar",
  "İki dönemi verilerle karşılaştırır"
 ],
 "Balkanlar ve Kafkasya'dan Anadolu'ya yaşanan göçlerin sosyal, ekonomik ve yerleşim etkilerini harita üzerinden okuma": [
  "Göç yönünü çizer",
  "Nüfus verisini okur",
  "Yerleşim değişimini yorumlar"
 ],
 "Kırım, 93 Harbi, Trablusgarp ve Balkan Savaşları": [
  "Savaşları sıralar",
  "Antlaşmalarla eşler",
  "Sınır değişimini gösterir"
 ],
 "1911–1913 savaşları öncesi ve sonrası Osmanlı sınır haritasını karşılaştırıp kaybedilen 3 bölgeyi belirleme": [
  "Cepheleri haritada bulur",
  "Önceki sınırı çizer",
  "İki savaşın sonuçlarını ayırır"
 ],
 "Birincil ferman/anayasa metninden 2 temel ilke çıkarma": [
  "Kaynak türünü tanır",
  "Yazarın bakışını belirler",
  "İkinci kaynakla doğrular"
 ],
 "Dönemlerin temel olaylarını zaman şeridine dizme": [
  "Tarihleri okur",
  "Öncelik ilişkisi kurar",
  "Eksik olayı çizgiye yerleştirir"
 ],
 "Mezopotamya, Anadolu, İlk Türk Devletleri ve İslam tarihinin 8 kilit dönüm noktasını kronolojik sıralama": [
  "Uygarlıkları tanır",
  "Çağlara ayırır",
  "Eş zamanlı örnekleri gösterir"
 ],
 "Tarihî olayların 2 temel nedeni ve sonucunu belirleme": [
  "Olayı belirtir",
  "Öncesindeki etkenleri ayırır",
  "Sonucu kanıtla ilişkilendirir"
 ],
 "Divan-ı Hümayun, tımar sistemi, lonca, vakıf ve devşirme kurumlarını temel işlevleriyle eşleme": [
  "Kurumları tanır",
  "İşlevlerini eşler",
  "Dönemler arası sürekliliği gösterir"
 ],
 "Birincil ve ikincil kaynak ayrımı": [
  "Belgenin tarihini bulur",
  "İddiayı gösterir",
  "Belgenin sınırını açıklar"
 ],
 "Üçlü İttifak–Üçlü İtilaf bloklaşması, sömürgecilik yarışı ve 1929 Dünya Ekonomik Bunalımı'nın temel sonuçlarını özetleme": [
  "Güç merkezlerini bulur",
  "Blokları ayırır",
  "Rekabetin etkisini yorumlar"
 ],
 "Tarihî haritalardan sınır/ticaret yolu okuma": [
  "Lejantı okur",
  "İki haritayı karşılaştırır",
  "Değişimi döneme bağlar"
 ],
 "II. Dünya Savaşı Mihver-Müttefik gruplarını ve Türkiye'nin savaş dışı kalma (aktif tarafsızlık) ile savaş ekonomisi önlemlerini tanıma": [
  "Tarafları tanır",
  "Türkiye’nin kararlarını sıralar",
  "Denge arayışını belgelerle açıklar"
 ],
 "Doğu-Batı bloğu (NATO–Varşova), SSCB'nin dağılması, Türk Cumhuriyetlerinin bağımsızlığı ve AB sürecini kronolojiyle kavrama": [
  "Dönemleri sıralar",
  "Örnek olayları eşler",
  "Uluslararası değişimi yorumlar"
 ],
 "1946–1950 çok partili demokrasiye geçiş, Kore Savaşı–NATO üyeliği ve Kıbrıs Barış Harekâtı'nın temel neden-sonuçlarını açıklama": [
  "Seçimleri tarihlendirir",
  "Dönüm noktalarını seçer",
  "Siyasal dönüşümü özetler"
 ],
 "Ünite temel tarih kavramlarını bağlamda kullanma": [
  "Terimi tanımlar",
  "Dönemle eşler",
  "Örnek olayda kullanır"
 ],
 "Verilen tarih paragrafına dayalı 6 TYT yorum sorusunda metinde geçmeyen dış bilgiyi eleyerek doğru şıkkı bulma": [
  "İstenen yargıyı belirler",
  "Paragrafın kanıtını bulur",
  "Kapsam dışı yorumu eler"
 ],
 "AYT düzeyinde 8 karma dönem sorusunda anahtar kavramdan (feodalite, ıslahat, müdafaa-i hukuk) dönemi tespit etme": [
  "Anahtar kavramı seçer",
  "Dönem ipucunu bulur",
  "Seçimi kronolojiyle denetler"
 ],
 "Açık uçlu tarih sorusunu 2–3 maddede yanıtlama": [
  "Soruları konuya ayırır",
  "Kısa yanıt planlar",
  "Yanıtı ölçütlerle denetler"
 ],
 "Coğrafyanın bölümleri (fiziki/beşerî) ve doğa-insan etkileşimi": [
  "Doğal ögeyi seçer",
  "İnsan etkisini gösterir",
  "Karşılıklı etkiyi örnekler"
 ],
 "Litosfer, atmosfer, hidrosfer ve biyosfer etkileşimlerini 8 doğa örneğinde sınıflandırma": [
  "Dört küreyi adlandırır",
  "Örnekleri kürelerle eşler",
  "İki kürenin ilişkisini açıklar"
 ],
 "Eksen eğikliği, günlük/yıllık hareket ve gece-gündüz": [
  "Dönme ve dolanmayı ayırır",
  "Süreleri eşler",
  "Sonuçları sınıflar"
 ],
 "Enlem, boylam, paralel-meridyen ve yerel saat farkı": [
  "Koordinatları okur",
  "Boylam farkını bulur",
  "Yerel saat farkını hesaplar"
 ],
 "36°–42° K ve 26°–45° D koordinatlarının Türkiye'ye getirdiği 6 sonucu ayırt etme": [
  "Türkiye’yi gösterir",
  "Koordinat sınırlarını okur",
  "Göreceli konumun etkisini açıklar"
 ],
 "Ölçek türleri, izohips (eş yükselti) ve harita lejantı": [
  "Ölçeği okur",
  "Harita uzaklığını ölçer",
  "Gerçek mesafeyi hesaplar"
 ],
 "İzohips haritasında zirve, vadi, sırt, boyun ve eğimi sık/seyrek çizgiden okuma": [
  "Yükselti aralığını bulur",
  "Eğimleri karşılaştırır",
  "Yer şeklini tanır"
 ],
 "Atmosfer katmanları, sıcaklık dağılışı ve basınç-rüzgâr": [
  "Katmanları sıralar",
  "Sıcaklık değerlerini okur",
  "Yükselti etkisini yorumlar"
 ],
 "Sıcaklık-yağış sütun/çizgi grafiğinden (Akdeniz, Karadeniz, Karasal) iklim tipini tanıma": [
  "Yağış türlerini ayırır",
  "Aylık grafiği okur",
  "Yağış rejimini açıklar"
 ],
 "Dünya ve Türkiye'deki büyük iklim tipleri ile bitki örtüsü": [
  "Sıcaklık farkını hesaplar",
  "Yağış dağılımını inceler",
  "İklim tipini gerekçelendirir"
 ],
 "Kır ve şehir yerleşmeleri, toplu-dağınık doku": [
  "Yerleşme tipini seçer",
  "Konumunu gösterir",
  "Dağılışı çevreyle ilişkilendirir"
 ],
 "Coğrafi Bilgi Sistemleri (CBS), uzaktan algılama ve GPS'in 5 kullanım alanını eşleştirme": [
  "Konum bilgisini okur",
  "Harita katmanlarını ayırır",
  "CBS ve GPS işlevlerini karşılaştırır"
 ],
 "Şekilsel (dağlık, iklim) ve işlevsel bölge ayrımı": [
  "Bölge ölçütünü bulur",
  "Sınırı haritada izler",
  "İki bölgeyi karşılaştırır"
 ],
 "Doğal (dağ/iklim) bölge sınırlarının yavaş, beşerî (AB/sanayi) sınırların hızlı değiştiğini ayırma": [
  "İki tarihli haritayı okur",
  "Değişen sınırı çizer",
  "Değişimin nedenini açıklar"
 ],
 "Levha tektoniği, orojenez, volkanizma ve deprem kuşakları": [
  "İç kuvveti adlandırır",
  "Oluşumla eşler",
  "Şekli kesitte gösterir"
 ],
 "KAF, DAF ve BAF deprem kuşaklarını Türkiye haritasında gösterip jeotermal kaynakla ilişkilendirme": [
  "Harita anahtarını bulur",
  "Fay kuşaklarını izler",
  "Üç hattı konumlarına göre ayırır"
 ],
 "Akarsu, rüzgâr, karstik ve kıyı aşınım-birikim şekilleri": [
  "Etkeni tanır",
  "Aşındırma ve birikimi ayırır",
  "Şekli süreçle eşler"
 ],
 "Püskürük (bazalt/granit), tortul (kalker) ve başkalaşım (mermer) kayaçlarını örnek yer şekliyle eşleştirme": [
  "Kayaç türünü seçer",
  "Özelliğini belirtir",
  "Yeryüzü şekliyle ilişkilendirir"
 ],
 "Okyanus-deniz, Türkiye akarsuları ve temel toprak türleri": [
  "Su kaynağını tanır",
  "Toprak özelliklerini listeler",
  "İklim etkisini açıklar"
 ],
 "Alüvyal, terra rossa ve çernezyom topraklarını tarım verimiyle eşleştirip erozyona karşı 3 önlem seçme": [
  "Toprak tipini bulur",
  "Erozyon etkenlerini ayırır",
  "Haritadan risk farkını yorumlar"
 ],
 "Türkiye'nin orman, maki ve bozkır bitki toplulukları": [
  "Bitki topluluğunu tanır",
  "Dağılımını işaretler",
  "İklimle ilişkisini açıklar"
 ],
 "Sığla ağacı, Kazdağı köknarı gibi endemik tür kavramını ve Türkiye'deki bitki çeşitliliği nedenlerini tanıma": [
  "Endemik kavramını açıklar",
  "Yayılış alanını bulur",
  "Koruma gerekçesi sunar"
 ],
 "Nüfus artışı, yoğunluk ve 3 temel nüfus piramidi yorumlama": [
  "Yaş gruplarını okur",
  "Tabanla tepeyi karşılaştırır",
  "Nüfus yapısını yorumlar"
 ],
 "Kenarları içe çökük, üçgen ve arı kovanı piramitlerinden doğum hızı ve yaşlı nüfus oranını yorumlama": [
  "İki piramidi karşılaştırır",
  "Bağımlı yaş gruplarını gösterir",
  "Çıkarımını ikinci göstergeyle sınar"
 ],
 "İç ve dış göçlerin nedenleri (ekonomik, eğitim, afet) ve sonuçları": [
  "Göç yönünü çizer",
  "İtici ve çekici nedenleri ayırır",
  "Yerleşime etkisini açıklar"
 ],
 "Birincil, ikincil ve üçüncül ekonomik faaliyet ayrımı": [
  "Mesleği belirler",
  "Sektörüyle eşler",
  "Dağılımı bölgeyle ilişkilendirir"
 ],
 "Tarım, sanayi ve hizmet sektörü çalışan yüzdelerine bakarak 4 ülkenin gelişmişliğini karşılaştırma": [
  "Grafik birimini okur",
  "Sektör paylarını sıralar",
  "Dönemsel değişimi hesaplar"
 ],
 "Önemli boğaz-kanallar (Süveyş, Panama, İstanbul) ve afet önlemi": [
  "Ulaşım ağını gösterir",
  "Afet alanıyla karşılaştırır",
  "Erişim değişimini yorumlar"
 ],
 "Biyomlar, ekosistem ve karbon-su-azot madde döngüleri": [
  "Tür çeşitliliğini tanır",
  "Habitat örneklerini ayırır",
  "Dağılım farkını açıklar"
 ],
 "Üreticiden tüketiciye doğru %10 enerji aktarımı ve biyokütle azalışını besin piramidinde gösterme": [
  "Üreticiyi gösterir",
  "Enerji yönünü çizer",
  "Basamakları karşılaştırır"
 ],
 "Nüfusu artırma, azaltma ve niteliği geliştirme politikaları": [
  "Nüfus eğilimini okur",
  "Politika amacını bulur",
  "Araçla hedefi eşler"
 ],
 "1923–1965 artırma, 1965–2005 planlama ve günümüz niteliği artırma dönemlerini 1'er gerekçeyle eşleme": [
  "Dönemleri sıralar",
  "Önlemleri sınıflar",
  "Politika değişimini veriyle yorumlar"
 ],
 "Sanayi, liman, turizm, maden ve idari şehir örnekleri": [
  "Şehirdeki işlevleri sayar",
  "Baskın faaliyeti bulur",
  "Şehri işlevine göre sınıflar"
 ],
 "New York, Londra, Tokyo, Roma ve İstanbul gibi şehirleri küresel/bölgesel etki alanıyla (finans, dinî, kültür) eşleme": [
  "Şehri haritada bulur",
  "Küresel bağlantıları gösterir",
  "Etki alanını gerekçelendirir"
 ],
 "İklime bağlı tarım ürünleri (çay, fındık, zeytin, buğday)": [
  "Ürün bölgesini bulur",
  "Yetişme koşullarını listeler",
  "Üretim farkını açıklar"
 ],
 "Büyükbaş mera (Erzurum-Kars), küçükbaş (İç Anadolu), arıcılık ve balıkçılığı coğrafi bölgelerle eşleme": [
  "Türleri ayırır",
  "Bitki örtüsüyle eşler",
  "Bölgesel dağılımı yorumlar"
 ],
 "Demir, bakır, bor, linyit ve yenilenebilir enerji kaynakları": [
  "Kaynağı tanır",
  "Çıkarım yerini gösterir",
  "Enerji kullanımıyla ilişkilendirir"
 ],
 "Sanayi kuruluş yerini etkileyen faktörler ve dış ticaret": [
  "Sanayi merkezini bulur",
  "Girdi ve çıktıyı ayırır",
  "Ticaret yönünü açıklar"
 ],
 "Kuzey Amerika, AB, Doğu Asya ticaret merkezleri ile Süveyş-Panama kanallarının ticari önemini haritada gösterme": [
  "Ticaret bölgesini belirler",
  "Koridoru izler",
  "İki güzergâhı karşılaştırır"
 ],
 "Dünya kültür bölgeleri ve Türkiye'nin UNESCO mirası": [
  "Kültürel varlığı tanır",
  "Turizm türüyle eşler",
  "Yerel etkisini açıklar"
 ],
 "Asit yağmuru, ozon seyrelmesi, ormansızlaşma ve su kirliliğinin 1'er insan kaynaklı nedenini ve çözümünü eşleme": [
  "Kaynağı belirler",
  "Kullanım etkisini gösterir",
  "Alternatif kullanım önerir"
 ],
 "Geri dönüşüm, çevre kirliliği ve sürdürülebilir arazi kullanımı": [
  "Atığı sınıflar",
  "Kaynağını belirtir",
  "Azaltma planı yazar"
 ],
 "Deprem, tsunami, kasırga, kuraklık ve kütle hareketleri": [
  "Olağan değerleri okur",
  "Uç değeri gösterir",
  "Etkisini örnekler"
 ],
 "Sera gazı artışı, buzul erimesi, çölleşme ve aşırı hava olaylarının 4 somut göstergesini ve azaltım yolunu eşleme": [
  "Uzun dönem grafiğini okur",
  "Eğilimi belirler",
  "İki göstergeyi karşılaştırır"
 ],
 "Şehirleşme, dijital ekonomi ve e-ticaretin mekânsal etkisi": [
  "Yeni sektörü tanır",
  "Değişen beceriyi belirler",
  "İstihdam senaryosu kurar"
 ],
 "GAP, DAP, DOKAP, KOP ve ZBK kalkınma projelerinin hedefleri": [
  "Proje bölgesini gösterir",
  "Hedefleri sıralar",
  "Sonucu göstergeyle değerlendirir"
 ],
 "Karayolu, demiryolu (YHT), denizyolu ve havayolu ağlarının yeryüzü şekilleriyle (doğu-batı uzanışı) ilişkisini haritada açıklama": [
  "Ulaşım türlerini ayırır",
  "Aktarma merkezini bulur",
  "Lojistik rotayı çizer"
 ],
 "Enerji koridorları, boğazlar ve bölgesel jeopolitik önem": [
  "Komşuları gösterir",
  "Geçiş yollarını bulur",
  "Konumun etkisini açıklar"
 ],
 "Hürmüz, Malakka, Babülmendep, Cebelitarık, Süveyş ve Panama su yollarının dünya enerji/ticaretindeki yerini haritada gösterme": [
  "Boğaz ve kanalı ayırır",
  "Bağlanan denizleri gösterir",
  "Rota önemini açıklar"
 ],
 "BM, NATO, AB, OECD, OPEC ve Türk Devletleri Teşkilatı": [
  "Örgüt adını tanır",
  "Amacıyla eşler",
  "Faaliyet örneğini yorumlar"
 ],
 "Doğal kaynak, teknoloji, eğitim ve nüfus piramidi ölçütleriyle gelişmiş ve gelişmekte olan ülke örneklerini karşılaştırma": [
  "Göstergeleri seçer",
  "Ortak yıl verisini okur",
  "Ülkeleri iki ölçütle karşılaştırır"
 ],
 "Turizmin ekonomik, kültürel ve çevresel etkileri": [
  "Turizm gelirini okur",
  "Çevresel etkiyi belirler",
  "İki etkiyi birlikte değerlendirir"
 ],
 "Kıyı, kültür, kış, termal ve ekoturizm merkezlerini (Kapadokya, Efes, Uludağ, Pamukkale, Ayder) haritada eşleme": [
  "Turizm türünü seçer",
  "Merkezle eşler",
  "Dağılışı coğrafyayla açıklar"
 ],
 "Kyoto, Paris İklim Anlaşması ve çevre koruma projeleri": [
  "Politika hedefini bulur",
  "Uygulama aracını seçer",
  "Başarı ölçütü önerir"
 ],
 "Koordinat, yerel saat, iklim tipleri ve iç-dış kuvvetler karma 8 TYT sorusunda görsel/harita ipucu kullanma": [
  "Kavramı tanımlar",
  "Şekille eşler",
  "Çeldiriciyi gerekçeyle eler"
 ],
 "Karma Türkiye ve Dünya haritası üzerinden hızlı yorum": [
  "Harita başlığını okur",
  "Lejantla konumu eşler",
  "Seçeneği harita kanıtıyla doğrular"
 ]
,

 "T.C. Kimlik Kartındaki temel bilgileri okuma ve kendi yaşam şeridini dizme": [
  "Örnek kartta alanları gösterir",
  "Ad ve doğum tarihi alanlarını ayırır",
  "Kurgusal karttan istenen bilgiyi bulur"
 ],
 "Kişisel özellikler, haklar ve sorumluluklar": [
  "Bir özelliğini belirtir",
  "Okuldaki hakkına örnek verir",
  "Hakkı ilgili sorumlulukla eşler"
 ],
 "Farklılıklara saygı ve hoşgörü tutumu geliştirme": [
  "Öyküde iki farklı tercihi gösterir",
  "İki kişinin duygusunu tahmin eder",
  "Farklı tercihe saygılı yanıt kurar"
 ],
 "Aile tarihi ve millî kültür öğeleri": [
  "Örnek aile albümünde olayları seçer",
  "Olayları zaman sırasına dizer",
  "Bir geleneğin değişimini anlatır"
 ],
 "Atatürk ve Millî Mücadele'nin 4 temel dönüm noktasını (19 Mayıs–29 Ekim) sıralama": [
  "Haritada olay yerini bulur",
  "Kahramanı olayla eşler",
  "Mücadeleye katkısını açıklar"
 ],
 "Ana yönler ve basit kroki okuma": [
  "Krokide kuzeyi gösterir",
  "İki yerin yönünü söyler",
  "Başlangıçtan hedefe rota tarif eder"
 ],
 "5 günlük hava durumu gözlemini sembollerle tabloya kaydedip yorumlama": [
  "Hava simgelerini eşler",
  "Beş günü çizelgeye kaydeder",
  "En sık görülen durumu grafikten okur"
 ],
 "Deprem, sel ve yangın öncesi/sırası/sonrası önlemler": [
  "Afet türünü görselden tanır",
  "Hazırlık ve müdahale kartlarını ayırır",
  "Okul planında toplanma yerini gösterir"
 ],
 "Teknolojik ürünlerin güvenli kullanımı": [
  "Ürünün işlevini söyler",
  "Kullanım simgesini açıklar",
  "Uygun kullanım örneğini gerekçelendirir"
 ],
 "İhtiyaç ve istek ayrımı, bilinçli tüketim": [
  "İhtiyaçları işaretler",
  "İstekleri ayrı listeye alır",
  "Bütçeye göre öncelik sırası kurar"
 ],
 "Alışverişte fiş, garanti belgesi, TSE ve son kullanma tarihini kontrol etme": [
  "Fişte tutarı bulur",
  "Garanti belgesini fişten ayırır",
  "Örnek soruna uygun belgeyi seçer"
 ],
 "Kendi harçlığı için basit haftalık bütçe planlama": [
  "Kurgusal harçlığı kaydeder",
  "Haftalık giderleri toplar",
  "Kalan tutarla tasarruf planlar"
 ],
 "Sınıf içi kurallar ve ortak karar alma": [
  "Ortak sorunu belirtir",
  "Bir kural önerir",
  "Grup kararına göre görevini söyler"
 ],
 "Farklı ülkelerin temel kültürel özelliklerini tanıma": [
  "İki ülkeyi haritada bulur",
  "Kültürel örnekleri eşler",
  "Ortak ve farklı bir özelliği açıklar"
 ],
 "Gruplar, roller ve hak-sorumluluk dengesi": [
  "Üyesi olduğu grubu tanımlar",
  "Rolüne bağlı hakkı belirtir",
  "Rol değiştiğinde sorumluluğu karşılaştırır"
 ],
 "Tek bir toplumsal olayın birden fazla neden ve sonucunu şemada gösterme": [
  "Olaydan etkilenenleri listeler",
  "İki olası neden gösterir",
  "Sonuçları gruplara göre karşılaştırır"
 ],
 "Yakın çevrenin göreceli konumu, yer şekilleri ve iklim": [
  "Yakındaki bir yapıyı seçer",
  "Yön ve uzaklıkla konum bildirir",
  "Yerini iki referansla tarif eder"
 ],
 "Türkiye fiziki haritasında yeşil, sarı ve kahverengi yükselti basamaklarını okuma": [
  "Harita anahtarını bulur",
  "Renkleri yükselti aralıklarıyla eşler",
  "İki merkezin yükseltisini karşılaştırır"
 ],
 "Anadolu ve Mezopotamya'nın temel uygarlıkları": [
  "İki bölgeyi haritada gösterir",
  "Uygarlıkları buluntularla eşler",
  "Ortak mirasa katkılarını karşılaştırır"
 ],
 "Yaşadığı bölgedeki ve Anadolu'daki 6 kültürel mirası (yemek, mimari, el sanatı) tanıma": [
  "Yakın çevreden eser seçer",
  "İşlevini kaynakta bulur",
  "Başka bir Anadolu eseriyle karşılaştırır"
 ],
 "Temel haklar, etkin vatandaşlık ve okul meclisi": [
  "Örnek olayda hakkı tanır",
  "Katılım yolunu seçer",
  "Önerisini sınıf meclisine sunar"
 ],
 "Belediye, kaymakamlık ve valiliğin temel 6 hizmetini doğru kurumla eşleştirme": [
  "Kuruluş adlarını tanır",
  "Hizmet kartlarını kurumlarla eşler",
  "Örnek talebi ilgili kuruma yöneltir"
 ],
 "Bilinçli tüketici hakları, bütçe ve meslekler": [
  "Fiyatları karşılaştırır",
  "Bütçeye uygun ürünü seçer",
  "Sorun durumunda başvuru gerekçesi yazar"
 ],
 "Bir ürünün (ekmek/süt/pamuk) tarladan eve 4 aşamasını sıraya koyma": [
  "Ham maddeyi belirler",
  "Üretim ve dağıtım adımlarını dizer",
  "Ürünün tüketiciye yolculuğunu çizer"
 ],
 "Dijital güvenlik, güvenilir bilgi ve kaynak gösterme": [
  "Kişisel bilgi örneğini ayırır",
  "Yayımcı ve tarihi bulur",
  "Bilgiyi ikinci kaynakla karşılaştırır"
 ],
 "İnternette .gov.tr ve .edu.tr uzantılı güvenilir kaynakları reklam/dedikodudan ayırma": [
  "Alan adı uzantısını gösterir",
  "Yayınlayan kurumu doğrular",
  "İddiayı başka bir kaynakla sınar"
 ],
 "Doğal afetler ve dayanışma kurumları (AFAD/Kızılay)": [
  "Afet sonrası ihtiyacı seçer",
  "İhtiyacı kurumla eşler",
  "Dayanışma örneğini açıklar"
 ],
 "Basit nüfus/iklim tablosu ve harita lejantı okuma": [
  "Tabloda birimi bulur",
  "İki dönemin değerini okur",
  "Değişimi sayıyla ifade eder"
 ],
 "Ortak kültürel değerler ve önyargıdan kaçınma": [
  "Ortak kültürel ögeyi seçer",
  "Ön yargılı ifadeyi bulur",
  "İfadeyi genellemeden yeniden kurar"
 ],
 "Kızılay, Yeşilay, TEMA ve LÖSEV gibi 6 sivil toplum kuruluşunun alanını eşleştirme": [
  "Kuruluşları simgeleriyle eşler",
  "Faaliyetleri sınıflar",
  "Örnek projeye uygun kuruluşu gerekçelendirir"
 ],
 "İlk Türk devletleri ve İslamiyet'in kabulü": [
  "Devletleri zaman çizgisine koyar",
  "İlgili bölgeleri gösterir",
  "Kültürel değişime örnek verir"
 ],
 "Malazgirt (1071) ve Miryokefalon (1176) ile İpek Yolu'nun kültürel etkisini sıralama": [
  "İki savaşı tarihle eşler",
  "Olayları kronolojik dizer",
  "Anadolu tarihine etkilerini ayırır"
 ],
 "Paralel-meridyen, Türkiye'nin mutlak konumu ve iklim tipleri": [
  "Paralel ve meridyeni gösterir",
  "Koordinat çiftini okur",
  "Türkiye’nin konumunu haritada belirtir"
 ],
 "Ekvatoral, kutup, çöl ve Akdeniz iklimlerinde giyim/konut uyumunu eşleştirme": [
  "Sıcaklık ve yağışı okur",
  "Grafikleri iklimlerle eşler",
  "İki iklimin yaşama etkisini karşılaştırır"
 ],
 "Bilimsel araştırma basamakları, patent ve telif hakkı": [
  "Araştırma sorusu yazar",
  "Kanıtları kaynaklarıyla kaydeder",
  "Bulgudan sonuç çıkarır"
 ],
 "Araştırma ödevinde kopyala-yapıştır yerine kaynakça yazma kuralını uygulama": [
  "Kaynak cümleyi seçer",
  "Kendi sözleriyle özetler",
  "Yararlanılan kaynağı gösterir"
 ],
 "Doğal kaynaklar, nitelikli insan gücü ve vergi bilinci": [
  "Kaynağı haritada bulur",
  "İlgili mesleği belirtir",
  "Mesleğin gerektirdiği beceriyi açıklar"
 ],
 "Kendi 2 ilgisini ve 2 yeteneğini uygun meslek alanlarıyla eşleştirme": [
  "İki ilgi alanını yazar",
  "İki becerisine örnek verir",
  "Uygun mesleği gerekçelendirir"
 ],
 "Yasama, yürütme, yargı ve temel hakların korunması": [
  "Üç devlet işlevini ayırır",
  "İşlevleri kurumlarla eşler",
  "Örnek işlemi ilgili güçle ilişkilendirir"
 ],
 "Millî egemenlik, özgürlük, eşitlik ve katılımcılık ilkelerini 6 örnekle eşleştirme": [
  "Egemenlik kavramını açıklar",
  "Özgürlük ve eşitlik örneklerini ayırır",
  "Bir sınıf kararını bu ilkelerle değerlendirir"
 ],
 "Türk Cumhuriyetleri ve komşularla kültürel-ekonomik bağ": [
  "Komşuları haritada bulur",
  "Türk cumhuriyetlerini gösterir",
  "Bir iş birliği örneği verir"
 ],
 "Kısa tarihî/coğrafi metinden 2 temel sonuç çıkarma": [
  "Yer ve zamanı işaretler",
  "Metindeki kanıtı seçer",
  "Kanıta dayalı çıkarım yazar"
 ],
 "Etkili iletişim, Ben dili ve kitle iletişim özgürlüğü": [
  "Duyguyu tanır",
  "Suçlayıcı cümleyi ayırır",
  "Ben diliyle talep iletir"
 ],
 "Yargılama, emir verme, alay etme gibi iletişim engellerini ve tekzip/özel hayat hakkını tanıma": [
  "İletişim engelini bulur",
  "Olası etkisini açıklar",
  "Cümleyi açık bir ricaya dönüştürür"
 ],
 "Osmanlı kuruluş, yükselme, fetihler ve ıslahatlar": [
  "Osmanlı’nın kuruluş yerini gösterir",
  "Fetihleri zaman çizgisine dizer",
  "Bir fethin sonucunu açıklar"
 ],
 "Osmanlı'nın Balkanlarda kalıcılığını sağlayan iskân/istimalet politikasını ve 1453 fethinin sonuçlarını ayırma": [
  "Balkanları haritada gösterir",
  "İskân uygulamasını tanımlar",
  "Kalıcılıkla bağlantısını açıklar"
 ],
 "Türkiye'de nüfus dağılışı ve göçün neden-sonuçları": [
  "Nüfus yoğunluğunu haritadan okur",
  "Göç nedenlerini sınıflar",
  "Göçün iki yerleşime etkisini karşılaştırır"
 ],
 "İklim, yer şekilleri, sanayi ve ulaşımın nüfus yoğunluğuna etkisini Türkiye haritasında okuma": [
  "Fiziki etkenleri ayırır",
  "Sanayi merkezlerini işaretler",
  "İki bölgenin nüfus farkını gerekçelendirir"
 ],
 "Türk-İslam bilginleri ve Avrupa'da bilimsel gelişmeler": [
  "Bilgini çalışma alanıyla eşler",
  "Bir buluşun tarihini bulur",
  "Bilginin aktarımına örnek verir"
 ],
 "Matbaa, pusula ve özgür düşünce ortamının bilimsel gelişmeye etkisini 5 örnekle ilişkilendirme": [
  "Buluşu işleviyle eşler",
  "Bilginin yayılma yolunu gösterir",
  "Özgür düşüncenin katkısını tartışır"
 ],
 "Toprak yönetimi, Ahilik teşkilatı ve vakıf kültürü": [
  "Üretim araçlarını tanır",
  "Ahiliğin eğitim işlevini açıklar",
  "Günümüz meslek eğitimiyle karşılaştırır"
 ],
 "Çevrim içi alışverişte güvenli ödeme, cayma hakkı ve meslek dönüşümünü kavrama": [
  "Örnek ilanda satıcıyı bulur",
  "Eksik ürün bilgisini gösterir",
  "Alışveriş kararını gerekçelendirir"
 ],
 "Demokrasinin serüveni, temel ilkeleri ve cumhuriyet": [
  "Tarihsel gelişmeleri sıralar",
  "Katılım hakkına örnek verir",
  "İki dönemin temsil biçimini karşılaştırır"
 ],
 "Ayrımcılık, şiddet ve anti-demokratik uygulamaları temel anayasal ilkelerle (laik, sosyal, hukuk devleti) ayırma": [
  "Dışlayıcı davranışı tanır",
  "İhlal edilen değeri açıklar",
  "Katılımcı çözüm önerir"
 ],
 "İklim değişikliği, açlık ve uluslararası kuruluşlar (BM/UNESCO)": [
  "Küresel sorunu tanımlar",
  "Neden ve sonucu ayırır",
  "Ortak çözüm için görev önerir"
 ],
 "Nüfus/ekonomi grafiğinden artma-azalma eğilimi okuma": [
  "Grafiğin dönemini belirler",
  "Artış ve azalışı işaretler",
  "En büyük farkı sayıyla açıklar"
 ],
 "Temel selamlaşma ve sınıf içi yönergeler": [
  "Selamı tanır",
  "İngilizce karşılık verir",
  "Sınıf yönergesine uygun hareket eder"
 ],
 "1–20 arası sayılar ve temel renkler": [
  "Duyduğu sayıyı gösterir",
  "Renkleri kartlarla eşler",
  "Nesnelerin sayı ve rengini söyler"
 ],
 "Adını, yaşını ve duygusunu kısa kalıpla söyleme": [
  "Örnek adı söyler",
  "Yaş sorusuna yanıt verir",
  "Duygusunu ekleyerek kendini tanıtır"
 ],
 "8 temel sınıf eşyasının İngilizce adını dinleyip gösterme": [
  "Nesneyi sözle eşler",
  "Sekiz sınıf aracını adlandırır",
  "İstenen aracı İngilizce ister"
 ],
 "5 temel oyun eylemini ('run, jump, dance, walk, swing') canlandırma": [
  "Hareketi resimden seçer",
  "Komutu canlandırır",
  "Beş oyun eylemini adlandırır"
 ],
 "8 temel vücut bölümünü İngilizce söylendiğinde gösterme": [
  "Söylenen bölümü modelde gösterir",
  "Kartları adlarla eşler",
  "Sekiz bölümü İngilizce söyler"
 ],
 "Temel aile üyeleri ve hayvan adlarını tanıma": [
  "Aile kartlarını tanır",
  "Hayvanları adlandırır",
  "Sözcükleri iki gruba ayırır"
 ],
 "5 evcil hayvanı ('cat, dog, bird, fish, rabbit') ve 'in/on/under' konumunu tanıma": [
  "Hayvan adını seçer",
  "Konum sözcüğünü gösterir",
  "Hayvanın yerini cümleyle söyler"
 ],
 "6 meyve adını tanıma ve 'I like / I don't like' kalıbıyla söyleme": [
  "Meyveleri resimle eşler",
  "Altı meyveyi adlandırır",
  "Beğenisini I like ile belirtir"
 ],
 "6 hayvanın adını ve 'It can jump/swim/fly' temel yeteneğini eşleme": [
  "Hayvanları yaşam alanına ayırır",
  "Eylemleri hayvanlarla eşler",
  "It can ile yetenek bildirir"
 ],
 "Büyük puntolu basit sözcükleri resimle eşleme": [
  "Sözcüğün ilk harfini bulur",
  "Sözcüğü bütün olarak okur",
  "Okuduğunu resimle eşler"
 ],
 "Temel sözcükleri bakarak doğru kopyalama": [
  "Harf sırasını izler",
  "Sözcüğü modele bakarak yazar",
  "Yazısını modelle karşılaştırır"
 ],
 "6 temel sıfatla ('tall/short, fast/slow, strong/old') görsel eşleştirme": [
  "Sıfatları görselle eşler",
  "Karşıt sıfatları ayırır",
  "Bir karakteri iki sıfatla tanıtır"
 ],
 "6 duygu sözcüğünü ('happy, sad, angry, tired, hungry, thirsty') kullanma": [
  "Duyguyu görselden seçer",
  "Altı duygu sözcüğünü söyler",
  "How are you sorusunu yanıtlar"
 ],
 "6 oyuncak adını ve 'I have got...' sahiplik kalıbını kullanma": [
  "Oyuncakları adlandırır",
  "Duyduğu oyuncağı gösterir",
  "I have got ile sahiplik bildirir"
 ],
 "5 ev odasını ('kitchen, bedroom, bathroom, living room, garden') tanıma": [
  "Oda adını seçer",
  "Eşyayı odayla eşler",
  "Eşyanın bulunduğu odayı söyler"
 ],
 "5 hava durumunu ('sunny, rainy, snowy, windy, cloudy') eşleştirme": [
  "Hava simgesini tanır",
  "Beş durumu adlandırır",
  "Günün havasını cümleyle söyler"
 ],
 "6 ulaşım aracını ('bus, car, train, plane, boat, bike') tanıma": [
  "Taşıt adını seçer",
  "Altı aracı görselle eşler",
  "Ulaşım biçimini İngilizce belirtir"
 ],
 "6 ülke ve milliyet adını ('Türkiye/Turkish, Germany, Japan' vb.) eşleştirme": [
  "Ülkeyi haritada seçer",
  "Milliyetle ülkeyi eşler",
  "Örnek kişinin ülkesini ve milliyetini söyler"
 ],
 "'I can / I can't' kalıbıyla 6 temel beceriyi ('swim, ride a bike, sing' vb.) ifade etme": [
  "Altı eylemi tanır",
  "Can ve can’t ifadelerini ayırır",
  "Yapabildiği iki etkinliği anlatır"
 ],
 "6 günlük rutini ('wake up, have breakfast, go to school' vb.) tam saatle eşleme": [
  "Günlük işleri sıralar",
  "Saatleri okur",
  "Etkinliği saatiyle söyler"
 ],
 "6 meslek adını ('teacher, doctor, chef, pilot, farmer, vet') iş yeriyle eşleştirme": [
  "Meslek adlarını tanır",
  "Mesleği görevle eşler",
  "Örnek kişinin işini açıklar"
 ],
 "6 giysi adını ('coat, t-shirt, hat, boots, gloves, sunglasses') hava durumuyla eşleme": [
  "Giysileri adlandırır",
  "Mevsime göre ayırır",
  "Havaya uygun giysiyi söyler"
 ],
 "6 yiyecek/içecek adını tanıma ve 'Would you like...?' sorusuna yanıt verme": [
  "Yiyecek ve içecekleri ayırır",
  "Tercihini belirtir",
  "Menüden kısa sipariş verir"
 ],
 "Kısa diyalogda zaman, yer ve kişi bilgisini yakalama": [
  "Konuşanları ayırır",
  "Yer ve zaman ifadelerini seçer",
  "Diyalog bilgilerini tabloya işler"
 ],
 "6 okul dersini ('Maths, Science, Art, Music, P.E., Turkish') ve 'like/dislike' kalıbını kullanma": [
  "Ders adlarını okur",
  "Günlerle dersleri eşler",
  "Sevdiği dersi belirtir"
 ],
 "6 şehir mekânını ('library, pharmacy, bakery, bank, hospital, park') ve yön tarifini tanıma": [
  "Mekânı haritada bulur",
  "Yön ifadesini izler",
  "İki yer arasında yol tarif eder"
 ],
 "6 hobiyi ('chess, origami, camping, cycling, dodgeball, fishing') ve 'can/can't' kalıbını eşleme": [
  "Hobi görsellerini eşler",
  "Altı hobiyi adlandırır",
  "Tercihini arkadaşına sorup yanıtlar"
 ],
 "Günlük 6 eylemi ('get up, brush teeth, arrive at school, do homework') saatle eşleştirme": [
  "Eylemi görselden seçer",
  "Altı işi sıraya dizer",
  "Gününü kısa cümlelerle aktarır"
 ],
 "6 sağlık sorununu ('headache, toothache, fever, cough, cold, stomachache') ve 'should' önerisini eşleme": [
  "Durum kartını seçer",
  "Şikâyeti İngilizce adlandırır",
  "Örnek diyalogda yardım ister"
 ],
 "Film türleri ve 'What is the dog doing?' şimdiki zaman (-ing) kalıbını resimle eşleştirme": [
  "Film türünü tanır",
  "Konu sorusunu ayırt eder",
  "Film hakkında kısa yanıt verir"
 ],
 "Ünite temel 12 kelimesini bağlamda kullanma": [
  "Ünite sözcüğünü işaretler",
  "Bağlamdan anlam çıkarır",
  "Yeni cümleye uygun sözcüğü yerleştirir"
 ],
 "Geniş/şimdiki/geçmiş zamanda basit cümle kurma": [
  "Zaman ifadesini bulur",
  "Fiilin uygun biçimini seçer",
  "Üç zamanda örnek cümle kurar"
 ],
 "50–70 kelimelik metinde 3 açık soruyu yanıtlama": [
  "Metindeki anahtar sözcükleri bulur",
  "Soruyla ilgili satırı seçer",
  "Üç açık bilgiyi aktarır"
 ],
 "3–4 cümlelik kısa tanıtım veya davetiye notu": [
  "Tanıtım konusunu seçer",
  "İki ayrıntı listeler",
  "Üç veya dört bağlantılı cümle yazar"
 ],
 "İkili diyalogda günlük ihtiyaç/tercih belirtme": [
  "Gereksinimi belirler",
  "Uygun rica kalıbını seçer",
  "İkili konuşmayı yanıtla tamamlar"
 ],
 "8 kahvaltılık adını tanıma ve 'It's all gone / Enjoy it / I prefer...' kalıbını kullanma": [
  "Kahvaltılıkları adlandırır",
  "Sevdiği yiyeceği belirtir",
  "Teklife uygun yanıt verir"
 ],
 "Kısa sıfatlarla ('bigger, taller, quieter, busier') iki yeri karşılaştırma": [
  "İki nesneyi seçer",
  "Sıfatın karşılaştırma biçimini kurar",
  "Nesneleri than ile karşılaştırır"
 ],
 "Hava durumu ile duyguları ('I feel moody on rainy days') bağdaştırma": [
  "Hava ifadesini tanır",
  "Uygun duygu sözcüğünü seçer",
  "Hava ve duyguyu ilişkilendirir"
 ],
 "6 meslek ve 'was / were / worked' geçmiş zaman temel kalıplarını eşleştirme": [
  "Mesleği iş yeriyle eşler",
  "Özneye uygun was veya were seçer",
  "Geçmişteki işi kısa cümleyle anlatır"
 ],
 "Basit geçmiş zaman ('went, visited, stayed') ve yer edatlarıyla ('in front of, behind, between') cümle okuma": [
  "Geçmiş zaman belirtecini bulur",
  "Fiilin geçmiş biçimini seçer",
  "Dünkü olayları sırayla aktarır"
 ],
 "'We should recycle / We shouldn't waste water' öneri kalıplarını kullanma": [
  "Çevre davranışlarını ayırır",
  "Should ile öneri verir",
  "Shouldn’t ile kaçınılacak davranışı belirtir"
 ],
 "6 fiziksel görünüş ve 6 kişilik sıfatını ('generous, punctual, honest, stubborn' vb.) ayırma": [
  "Görünüş ifadelerini seçer",
  "Kişilik sıfatlarını ayırır",
  "Bir karakteri iki yönüyle tanıtır"
 ],
 "Bireysel/takım sporlarını ve sıklık zarflarını ('always, usually, often, sometimes, never') kullanma": [
  "Sporları adlandırır",
  "Takım ve bireysel sporları ayırır",
  "Etkinlik sıklığını bildirir"
 ],
 "Düzenli/düzensiz geçmiş zaman fiilleriyle ('was born, graduated, invented, won') kısa yaşam özeti okuma": [
  "Fiilleri düzenli ve düzensiz ayırır",
  "Geçmiş biçimlerini eşler",
  "Kısa yaşam öyküsü yazar"
 ],
 "Nesli tükenen hayvanlar, yaşam alanları ve 'must / mustn't' koruma kurallarını eşleştirme": [
  "Türü yaşam alanıyla eşler",
  "Tehditleri metinde bulur",
  "Koruma önerisini İngilizce söyler"
 ],
 "'prefer ... to ...' tercih kalıbı ve parti/davetiye planlama ifadelerini ('some, any, a few, a little') kullanma": [
  "İki seçeneği tanır",
  "Tercih sırasını belirler",
  "Prefer ve to ile tercih cümlesi kurar"
 ],
 "'will / won't' gelecek tahminleri ve üstünlük sıfatlarıyla ('the largest, the closest') gezegen karşılaştırma": [
  "Tahmin ifadesini bulur",
  "Will ve won’t arasında seçim yapar",
  "Geleceğe ilişkin iki tahmin yazar"
 ],
 "Davet etme ('Would you like...?'), kabul etme ve mazeret bildirerek reddetme kalıplarını ayırt etme": [
  "Davet kalıbını seçer",
  "Kabul veya ret bildirir",
  "Gerekçeli yanıtla diyaloğu sürdürür"
 ],
 "Günlük rutinler, müzik/kitap tercihleri ('prefer ... to ... / be fond of / can't stand') ifadelerini çözme": [
  "Etkinlikleri listeler",
  "Sıklık belirtecini seçer",
  "Okuma ve müzik tercihlerini anlatır"
 ],
 "Tarif adımlarını ('First, Second, Next, Then, Finally') ve pişirme fiillerini ('boil, bake, chop, mix') sıralama": [
  "Tarif fiillerini tanır",
  "İşlemleri görsellerle sıralar",
  "Geçiş sözcükleriyle tarifi anlatır"
 ],
 "Telefon mesajı bırakma ve internet kullanım amaçlarını/güvenliğini 6 diyalogda anlama": [
  "Arama amacını belirtir",
  "Kurgusal mesajın ana bilgisini kaydeder",
  "Mesajı uygun dijital ifadeyle iletir"
 ],
 "Ekstrem spor karşılaştırmaları ('more challenging than') ve tatil tercih broşürü okuma": [
  "Sporların özelliklerini çıkarır",
  "Karşılaştırma sıfatını seçer",
  "Tercihini neden göstererek savunur"
 ],
 "Sorumluluk ('have to / must'), icatlar ve doğal afet ('earthquake, flood, drought') kelimelerini bağlamda eşleme": [
  "Görevleri listeler",
  "Zorunluluk bildiren kalıbı seçer",
  "Sorumluluklarını iki cümleyle açıklar"
 ],
 "100–120 kelimelik metinde ana fikir ve 2 detay": [
  "Paragraflara başlık verir",
  "Ana düşünceyi seçer",
  "İki ayrıntıyla seçimini destekler"
 ],
 "Kendini, okulunu ve yaşadığı yeri geniş zamanla 5 cümlede tanıtma": [
  "Tanıtım ifadelerini seçer",
  "Okulu hakkında iki bilgi verir",
  "Yaşadığı çevreyi genel hatlarıyla anlatır"
 ],
 "Oda/mahalle tanımında 'there is/are', yer edatları ve yön tarifini 6 görselde kullanma": [
  "Tekil ve çoğul ögeleri ayırır",
  "There is veya there are seçer",
  "Örnek mahalleyi konum ifadeleriyle betimler"
 ],
 "Film türleri, beğeni ifadeleri ve saat-gün planını içeren 5 sinema diyaloğunu tamamlama": [
  "Türleri örnekle eşler",
  "Beğeni kalıbını seçer",
  "Filmi gerekçesiyle önerir"
 ],
 "Doğa sporları, havaalanı/otel temel diyalogları ve şimdiki/geniş zaman ayrımını uygulama": [
  "Seyahat sözcüklerini ayırır",
  "Mekâna uygun soruyu seçer",
  "Otel veya havaalanı diyaloğunu tamamlar"
 ],
 "Basit geçmiş zamanla ('built, visited') tarihî yerleri ve temel sağlık/acil ifadelerini eşleştirme": [
  "Tarih belirten ifadeyi bulur",
  "Geçmiş fiili seçer",
  "Tarihî yapının öyküsünü kısaca anlatır"
 ],
 "Kısa parti/etkinlik davetiyesinden tarih, saat, yer ve iletişim bilgisini çıkarma": [
  "Davetin amacını yazar",
  "Tarih ve yeri ekler",
  "Yanıt isteyen davet metni oluşturur"
 ],
 "Günlük ve akademik 15 temel ifadeyi kullanma": [
  "İfadeleri bağlamla eşler",
  "Günlük ve akademik kullanımı ayırır",
  "Yeni cümlede uygun ifadeyi kullanır"
 ],
 "Alt yazılı/metin destekli kısa kaydı anlama": [
  "Dinleme konusunu tahmin eder",
  "Altyazıdan anahtar sözcükleri seçer",
  "Dinlediğini kısa notlarla özetler"
 ],
 "4–5 cümlelik kısa e-posta veya özet paragraf": [
  "Hitabı muhataba göre seçer",
  "İsteğini ve gerekçesini yazar",
  "Dört veya beş cümlelik iletiyi tamamlar"
 ],
 "İpucu kartıyla 1 dakikalık hazırlıklı konuşma": [
  "Konuşma kartına anahtar sözcükleri yazar",
  "Bir örnekle prova yapar",
  "Bir dakika boyunca konuyu anlatır"
 ],
 "Çoktan seçmeli soruda kök ve şık eleme": [
  "Soru kökündeki isteği bulur",
  "Metinde karşılığını işaretler",
  "Yanıltıcı seçeneği gerekçeyle eler"
 ],
 "'be going to' ve 'will' kalıplarıyla hafta sonu ve kariyer planı kurma": [
  "Plan ve anlık kararı ayırır",
  "Uygun gelecek kalıbını seçer",
  "İki durumu örnek konuşmada kullanır"
 ],
 "Past Simple ve Past Continuous ('when / while') ile eşzamanlı geçmiş olayları bağlama": [
  "Süren eylemi belirler",
  "Araya giren olayı ayırır",
  "İki zamanı when veya while ile bağlar"
 ],
 "'used to' geçmiş alışkanlık kalıbı ve seyahat/rezervasyon ifadelerini kullanma": [
  "Eski alışkanlığı adlandırır",
  "Used to ile geçmişi anlatır",
  "Bugünkü durumla karşılaştırır"
 ],
 "'If' 0. ve 1. tip koşul cümleleri ile 'must/have to/should' kural cümlelerini ayırt etme": [
  "Genel gerçek ile olası sonucu ayırır",
  "Koşul cümlesinde zamanı seçer",
  "İki türde birer örnek kurar"
 ],
 "Pasif yapı ('is made of / is grown in') ve 'who/which/that' ilgi zamiriyle tanımlama yapma": [
  "Ürünü ve malzemeyi eşler",
  "Edilgen fiil biçimini seçer",
  "Üretimi kısa edilgen cümleyle anlatır"
 ],
 "Sıfatların karşılaştırma (-er/more) ve üstünlük (-est/most) biçimlerini ürün kıyaslamasında kullanma": [
  "Sıfatın biçimini belirler",
  "İki örneği karşılaştırır",
  "Grup içinde en üstün özelliği belirtir"
 ],
 "'be going to' ve 'will' yapılarını kullanarak 5 kariyer/üniversite hedefi cümlesi kurma": [
  "Beş kariyer hedefi seçer",
  "Plan ve tahmine uygun yapıları ayırır",
  "Hedeflerini beş İngilizce cümleyle yazar"
 ],
 "Gerçek (If + present, will) ve hayali (If + past, would) koşul cümlelerini günlük 6 durumda ayırma": [
  "Gerçek ve varsayımsal durumu ayırır",
  "Koşul ve sonuç zamanlarını eşler",
  "Aynı durumu iki koşul türüyle yazar"
 ],
 "Simple Present/Past Passive yapılarını (is made, was built) 6 bilim/tarih cümlesinde tanıma ve tamamlama": [
  "Nesneyi yeni özne yapar",
  "Zamana uygun yardımcı fiili seçer",
  "Geniş ve geçmiş zamanda edilgen cümle kurar"
 ],
 "Sebep-sonuç ve zıtlık bildiren 6 temel bağlacı kısa metin boşluklarına doğru yerleştirme": [
  "İki cümle arasındaki anlamı belirler",
  "Neden veya karşıtlık bağlacını seçer",
  "Bağlantılı paragraf yazar"
 ],
 "Konu cümlesi, 2 gerekçe ve sonuç cümlesi kalıplarıyla (In my opinion, Firstly, To sum up) 6 cümlelik görüş paragrafı yazma": [
  "Konu cümlesini oluşturur",
  "İki destekleyici gerekçe sunar",
  "Sonuç cümlesiyle paragrafı tamamlar"
 ],
 "Seçtiği bir hobi, şehir veya teknoloji konusunda 4 slaytlık/kartlık İngilizce mini sunum yapıp 2 basit soruyu yanıtlama": [
  "Sunum için konu seçer",
  "İki ayrıntıyı görselle eşler",
  "İngilizce sunup bir soruyu yanıtlar"
 ],
 "150–180 kelimelik bilgilendirici İngilizce metinde en uygun başlığı ve yazarın tutumunu (destekleyici/eleştirel) belirleme": [
  "Metindeki ana konuyu bulur",
  "Uygun başlığı seçer",
  "Yazarın tutumunu bir ifadeyle gerekçelendirir"
 ],
 "Günlük ve sınav odaklı 12 yaygın phrasal verb (give up, look forward to, carry out, find out vb.) anlamını bağlamda kullanma": [
  "İfadeleri anlamlarıyla eşler",
  "Bağlamdaki işlevlerini ayırır",
  "Boşlukları uygun ifadelerle tamamlar"
 ],
 "Başkasının söylediği 6 basit doğrudan cümleyi 'said that / told me to' kalıplarıyla dolaylı anlatıma dönüştürme": [
  "Aktarılan sözü belirler",
  "Zamir ve zamanı bağlama göre düzenler",
  "Altı ifadeyi dolaylı anlatıma çevirir"
 ],
 "Eğitim, beceriler ve gelecek hedefini içeren sade 1 sayfalık İngilizce CV veya 6 cümlelik başvuru e-postası hazırlama": [
  "Örnek eğitim bilgilerini seçer",
  "Becerilere birer örnek verir",
  "Gelecek hedefini içeren tanıtım yazar"
 ],
 "Özne–yüklem–bağlaç eşleştirmesiyle 6 karmaşık İngilizce cümleye en yakın Türkçe çeviriyi seçme": [
  "Özne ve yüklemi eşler",
  "Bağlaçla kurulan ilişkiyi belirler",
  "Altı cümle için en yakın Türkçe karşılığı seçer"
 ],
 "İngilizce 'Tell me about yourself / What are your strengths?' türü 4 temel mülakat sorusuna 2'şer cümlelik yanıt verme": [
  "Dört görüşme sorusunun amacını belirler",
  "Yanıtına somut bir örnek seçer",
  "Her soruya iki İngilizce cümleyle yanıt verir"
 ],
 "Günlük konuşmalarda selamlaşma ve nezaket": [
  "Selamlaşma ifadesini tanır",
  "Uygun karşılığı seçer",
  "Kısa konuşmayı tamamlar"
 ],
 "Besmele, şükür, hamd ve dua ifadelerini uygun 5 günlük durumla eşleştirme": [
  "Dinî ifadeyi metinde bulur",
  "Anlamını örnekle eşler",
  "Kullanıldığı durumu açıklar"
 ],
 "İslam'ın temel inanç ve ibadet kavramlarını (namaz, oruç, zekât, hac) tanıma": [
  "İnanç kavramını tanımlar",
  "İbadet örneklerini seçer",
  "İnanç ve ibadet kartlarını gruplar"
 ],
 "Kur'an-ı Kerim'in kutsal kitabımız olduğunu, ayet ve sure kavramlarını tanıma": [
  "Kutsal kitap kavramını açıklar",
  "Ayet ve sureyi ayırır",
  "Örnek sayfada ilgili bölümü gösterir"
 ],
 "Doğruluk, dürüstlük ve paylaşma değerleri": [
  "Öyküde doğru davranışı seçer",
  "Paylaşımın etkisini söyler",
  "Dürüstlüğe yeni örnek verir"
 ],
 "İhtiyaç sahibine yardım ve paylaşma davranışlarını 5 senaryoda belirleme": [
  "İhtiyacı belirler",
  "Uygun yardımı seçer",
  "Yardımın etkisini açıklar"
 ],
 "Aile büyüklerine saygı ve sevgi davranışları": [
  "Saygılı hitabı seçer",
  "Sevgi gösteren davranışı bulur",
  "Aile içi örnek diyalog kurar"
 ],
 "Sözünde durma ve emaneti koruma": [
  "Verilen sözü bulur",
  "Emaneti koruyan davranışı seçer",
  "Sorumluluğun sonucunu anlatır"
 ],
 "Hz. Muhammed'in 'el-Emîn' (güvenilir) sıfatını ve aile sevgisini örneklerle anlatma": [
  "El-Emîn ifadesini tanır",
  "Güvenilirliği olayla eşler",
  "Günlük yaşamdan benzer örnek sunar"
 ],
 "Kişisel temizlik ve çevre temizliği bilinci": [
  "Temizlik araçlarını tanır",
  "Kişisel ve çevresel örnekleri ayırır",
  "Ortak alan için görev önerir"
 ],
 "Su, ekmek ve eşya israfını önleyen 4 somut davranışı günlük yaşamda seçme": [
  "İsrafı resimde gösterir",
  "İhtiyaç miktarını belirtir",
  "Alternatif kullanım önerir"
 ],
 "Canlılara ve doğaya karşı merhamet": [
  "Canlının ihtiyacını tanır",
  "Merhametli davranışı seçer",
  "Seçiminin etkisini açıklar"
 ],
 "Ünitedeki temel dinî ve ahlaki kavramları tanıma": [
  "Anahtar terimi okur",
  "Tanımıyla eşler",
  "Kavramı örnek olayda bulur"
 ],
 "Rahman, Rahîm, Alîm, Semî, Basîr ve Kâdir kavramlarını sade anlamıyla eşleştirme": [
  "İsimleri kartta tanır",
  "Anlamlarını eşler",
  "Metindeki örneği ilgili isimle ilişkilendirir"
 ],
 "Sahur, iftar, teravih, fitre ve mukabele kavramlarını ayırt etme": [
  "Sahur ve iftarı ayırır",
  "Teravih ile fitreyi tanımlar",
  "Ramazan kavramlarını zaman ve işleve göre gruplar"
 ],
 "Selamlaşma, konuşma, sofra ve iletişim adabına uygun davranışı seçme": [
  "Ortamı belirler",
  "Uygun nezaket ifadesini seçer",
  "Örnek konuşmayı düzenler"
 ],
 "Adalet, empati, sorumluluk ve yardımlaşma": [
  "Olaydaki tarafları belirtir",
  "Her tarafın ihtiyacını açıklar",
  "Adil çözümü gerekçelendirir"
 ],
 "Temel ibadet ve kültürel gelenekleri tanıma": [
  "İbadet örneğini tanır",
  "Gelenek örneğini seçer",
  "İki kavramın farkını açıklar"
 ],
 "Hz. Muhammed'in ailesinde sevgi, danışma (istişare) ve adalet örneklerini eşleştirme": [
  "Örnek olayda aile üyelerini bulur",
  "Sevgi ve anlayış ifadesini işaretler",
  "Benzer bir iletişim örneği kurar"
 ],
 "Cami bölümleri (mihrap, minber, minare, şadırvan) ve kültürel mirası tanıma": [
  "Cami görselinde bölümleri bulur",
  "Bölüm adlarını eşler",
  "Her bölümün işlevini anlatır"
 ],
 "Sübhaneke veya Kevser suresi temel mesajını sade cümlelerle eşleştirme": [
  "Metnin adını belirler",
  "Türkçe anlamdan anahtar söz seçer",
  "Ana mesajı kendi sözüyle aktarır"
 ],
 "Kısa ayet/hadis mealinden ana mesaj çıkarma": [
  "Metnin konusunu bulur",
  "Vurgulanan davranışı seçer",
  "Ana iletiyi örnekle açıklar"
 ],
 "Farklılıklara saygı ve toplumsal dayanışma": [
  "Farklı görüşleri ayırır",
  "Saygılı yanıtı seçer",
  "Birlikte yaşam için öneri sunar"
 ],
 "Günlük yaşamda etik karar alma": [
  "Karar seçeneklerini listeler",
  "Etkilenen kişileri belirler",
  "Seçimini değerlerle açıklar"
 ],
 "Sıdk, emanet, tebliğ, fetanet, ismet ile 4 ilahi kitabı eşleştirme": [
  "Peygamberlerin sıfatlarını tanır",
  "Sıfatları olaylarla eşler",
  "İlahi kitapları ilgili peygamberlerle eşleştirir"
 ],
 "Abdest adımlarını ve namazın temel şartlarını (farzlarını) sıraya koyma": [
  "Abdest adımlarını kartlarda tanır",
  "Sıralama yapar",
  "Namazla ilgili kavramları ayırır"
 ],
 "Sigara, alkol, kumar ve ekran bağımlılığına karşı 4 korunma yolunu belirleme": [
  "Örnek davranışı tanır",
  "Olası olumsuz sonucu açıklar",
  "Destek istenebilecek kişiyi belirtir"
 ],
 "Hicret, ensar-muhacir kardeşliği ve Mescid-i Nebi'nin işlevini özetleme": [
  "Hicretin yönünü gösterir",
  "Ensar ve muhaciri ayırır",
  "Dayanışma örneğini yorumlar"
 ],
 "Millî birlik, şehitlik-gazilik saygısı ve ortak değerleri 5 örnekle ilişkilendirme": [
  "Ortak değeri tanımlar",
  "Kavramı tarihî olayla eşler",
  "Birlik duygusuna etkisini açıklar"
 ],
 "Kopya çekmeme, eşyaya zarar vermeme ve sıraya uyma davranışlarını kul hakkıyla bağdaştırma": [
  "Davranışın sonucunu söyler",
  "Zarar gören hakkı belirler",
  "Dürüst çözüm önerir"
 ],
 "Dört büyük meleğin görevini ve ahiret aşamaları (kıyamet, ba's, mizan) kavramlarını eşleştirme": [
  "Melek adlarını tanır",
  "Görevlerle eşler",
  "Kavramları örnek metinde ayırır"
 ],
 "İhram, tavaf, sa'y, vakfe kavramları ile kurbanın toplumsal dayanışma yönünü ayırt etme": [
  "Hac kavramlarını seçer",
  "Kavramları mekânlarla eşler",
  "İbadetleri görsel üzerinde açıklar"
 ],
 "Adalet, dostluk, dürüstlük, özdenetim, sabır ve vatanseverlik değerlerini vaka ile eşleştirme": [
  "Örnek davranışı seçer",
  "İlgili değeri adlandırır",
  "İki seçeneği adalet yönünden karşılaştırır"
 ],
 "Hz. Muhammed'in merhamet, danışma ve kolaylaştırıcılık ilkelerini örnek olaylarla eşleştirme": [
  "Metindeki kararı belirler",
  "Danışmanın rolünü açıklar",
  "Merhamet örneğine kanıt gösterir"
 ],
 "İtikadi, fıkhi ve tasavvufi yorum farkını ve Yunus Emre/Mevlana/Hacı Bektaş-ı Veli mirasını tanıma": [
  "Yorum alanlarını tanır",
  "Örnekleri alanlarla eşler",
  "Yorum çeşitliliğini saygılı dille açıklar"
 ],
 "Vakıf, imaret ve zekât/sadaka geleneğinin toplumsal huzura katkısını açıklama": [
  "Vakıf ve imareti tanır",
  "Yardım biçimlerini ayırır",
  "Toplumsal katkıyı örnekler"
 ],
 "Fiziksel, biyolojik ve toplumsal yasalar ile kader–kaza–tevekkül kavramlarını örneklerle ayırma": [
  "Olayın gözlenebilir yönünü belirtir",
  "Yasa örneklerini üç gruba ayırır",
  "Gruplamayı gerekçelendirir"
 ],
 "Zekât, fitre, sadaka ve sadaka-i cariye farklarını ve paylaşmanın toplumsal etkisini belirleme": [
  "Yardım kavramlarını tanır",
  "Fitre ve zekâtı ayırır",
  "Sürekli yarar sağlayan örnek seçer"
 ],
 "Can, akıl, mal, nesil ve dinin korunması ilkelerini 5 günlük/hukuki örnekle eşleştirme": [
  "Korunan değerleri listeler",
  "Olayı değerle eşler",
  "Koruyucu davranış önerir"
 ],
 "Hz. Muhammed'in hakkı gözetme, danışma (istişare) ve kararlılık örneklerini metinden çıkarma": [
  "Olaydaki hak talebini belirler",
  "Adil davranışı gösterir",
  "Kararın etkisini açıklar"
 ],
 "Kur'an'ın ana konularını (inanç, ibadet, ahlak, sosyal hayat, kıssalar) ve akla/bilime önemini ayırma": [
  "Ana konuları sayar",
  "Kısa metne başlık verir",
  "Başlığı konu grubuyla eşler"
 ],
 "İnsanın cüzi iradesi gereği tercihlerinden sorumlu olduğunu 5 senaryoda ayırt etme": [
  "Seçilebilir davranışı belirler",
  "Kontrol dışı koşulu ayırır",
  "Karar ile sorumluluğu ilişkilendirir"
 ],
 "Ünite temel inanç, ibadet ve ahlak kavramları": [
  "İnanç terimini tanımlar",
  "İbadet ve ahlak örneklerini ayırır",
  "Kavramlar arasında bağlantı kurar"
 ],
 "İslam'da doğru bilginin 3 kaynağını (selim akıl, salim duyular, doğru haber) örneklerle eşleştirme": [
  "Bilgi kaynaklarını adlandırır",
  "Örnekleri kaynaklarla eşler",
  "Bir çıkarımın dayanağını belirtir"
 ],
 "İmanın 6 şartını temel anlamıyla sıralayıp günlük yaşama yansımasını eşleştirme": [
  "Altı esası kartlardan seçer",
  "Her esası tanımıyla eşler",
  "Örnek metinde ilgili esası bulur"
 ],
 "İhlas, niyet, gönüllülük ve sorumluluk kavramlarını ibadet ilkeleriyle ilişkilendirme": [
  "Niyet ve eylemi ayırır",
  "Samimiyet kavramını açıklar",
  "Örnek olayı gönüllülük açısından yorumlar"
 ],
 "İslam ahlakındaki 4 temel erdemi (hikmet, iffet, şecaat, adalet) gençlik örnekleriyle eşleştirme": [
  "Erdemleri adlandırır",
  "Davranış kartlarını eşler",
  "Bir erdemin etkisini örnekler"
 ],
 "Anadolu, Balkanlar, Türkistan ve Endülüs'ün ortak bilim/kültür izlerini haritada tanıma": [
  "Bölgeleri haritada gösterir",
  "Eserleri bölgelerle eşler",
  "Ortak kültür unsurunu açıklar"
 ],
 "Gıybet, iftira ve mahremiyet ihlalini dijital iletişim bağlamında değerlendirme": [
  "Gıybet ve iftirayı ayırır",
  "Mahremiyet ihlalini bulur",
  "Saygılı iletişim seçeneği üretir"
 ],
 "İnsan hakları, adalet ve toplumsal sorumluluk": [
  "Örnek hakkı belirtir",
  "Adaletle bağlantı kurar",
  "Toplumsal sorumluluk önerir"
 ],
 "Kısa metin/kaynaktan ana ilkeyi belirleme": [
  "Metnin kaynağını belirtir",
  "Temel ilkeyi işaretler",
  "Yeni olaya uygular"
 ],
 "Bilim, sanat ve medeniyet katkılarını tanıma": [
  "Eseri ve alanını tanır",
  "Katkıyı dönemiyle eşler",
  "Medeniyete etkisini açıklar"
 ],
 "Farklı görüş ve kültürlere saygılı iletişim": [
  "İki görüşü özetler",
  "Ortak noktayı belirtir",
  "Farkı yargılamadan ifade eder"
 ],
 "Kişisel sorumluluk ve gönüllülük bilinci": [
  "Gereksinimi tanımlar",
  "Gönüllü görev seçer",
  "Örnek görev planı oluşturur"
 ],
 "İnsanın Allah ile iletişim yollarını (dua, ibadet, tövbe, Kur'an okuma) kısa örneklerle eşleştirme": [
  "İletişim yollarını listeler",
  "Metinleri ilgili kavramla eşler",
  "Örnekteki amacı açıklar"
 ],
 "Asr-ı Saadet'teki genç sahabelerin (Mus'ab bin Umeyr, Hz. Ali, Hz. Aişe, Usame) sorumluluk örneklerini tanıma": [
  "Genç sahabeyi tanır",
  "Görevini olayla eşler",
  "Katkısını metne dayanarak anlatır"
 ],
 "Aile bağları, akraba ziyareti (sıla-i rahim), komşu hakkı ve çevre ahlakını 6 örnekle eşleştirme": [
  "Akrabalık bağını gösterir",
  "Dayanışma örneğini bulur",
  "İletişimin etkisini yorumlar"
 ],
 "Cömertlik, isar (başkasını kendine tercih etme), vefa ve ölçülülük kavramlarını ayırma": [
  "Cömertliği açıklar",
  "İsar örneğini seçer",
  "İki davranışı karşılaştırır"
 ],
 "Maturidilik, Eş'arilik, Hanefilik ve Şafiilik gibi yorumların zenginlik ve birlik ilkesini kavrama": [
  "Yorum ekollerini tanır",
  "İtikadi ve fıkhi örnekleri gruplar",
  "Sınıflama ölçütünü açıklar"
 ],
 "Hat, tezhip, ebru, çini ve musiki sanatlarının kültürel mirastaki yerini görsellerle tanıma": [
  "Sanat örneklerini seçer",
  "Teknikleri eserlerle eşler",
  "Bir eserin özelliklerini anlatır"
 ],
 "Berzah, ba's, haşir, mizan ve sırat kavramlarını ölüm sonrası süreç sırasıyla eşleme": [
  "Ahiret terimlerini tanır",
  "Tanımlarla eşler",
  "Süreç ilişkisini şemada gösterir"
 ],
 "Tebliğ, tebyin, teşri ve temsil görevlerini günlük hayattan 1'er somut örnekle ayırt etme": [
  "Kavramların anlamını söyler",
  "Örnekleri görevlerle eşler",
  "Tebliğ ve açıklama işlevini karşılaştırır"
 ],
 "Gençlik döneminde bilgi arayışı, dürüstlük, emanete riayet ve nezaket ilkelerini 4 örnek olayda yorumlama": [
  "Bilgi ihtiyacını belirler",
  "Kaynağın dayanağını inceler",
  "İddianın güvenilirliğini tartışır"
 ],
 "Teizm, deizm, ateizm, agnostisizm ve materyalizm kavramlarını temel 1'er tanımla objektif biçimde ayırt etme": [
  "Düşünce akımlarını adlandırır",
  "Tanımları görüşlerle eşler",
  "İki görüşü tarafsızca karşılaştırır"
 ],
 "Yahudilik ve Hristiyanlığın kutsal kitapları, ibadethaneleri ve temel ritüellerini İslam'la saygılı biçimde karşılaştırma": [
  "İki dinin kavramlarını tanır",
  "Kutsal metinleri eşler",
  "Benzerlik ve farkı kaynakla açıklar"
 ],
 "Sosyal medyada karşılaşılan dinî alıntıların güvenilir kaynakla (DİB, meal, sahih kaynak) doğrulanma adımlarını uygulama": [
  "İletinin iddiasını bulur",
  "Asıl kaynağı araştırır",
  "Bağlamla karşılaştırıp gerekçeli karar verir"
 ],
 "Harezmi, İbn Sina, Biruni, İbnü'l-Heysem ve Ali Kuşçu'nun bilim alanlarını (matematik, tıp, optik, astronomi) eşleme": [
  "Bilginleri çalışma alanlarıyla eşler",
  "Bir eseri tanıtır",
  "Bilimsel katkıyı örnekler"
 ],
 "Ahmet Yesevi, Mevlana, Yunus Emre, Hacı Bektaş-ı Veli ve Ahi Evran'ın barış, hoşgörü ve iş ahlakı ilkelerini tanıma": [
  "Düşünürleri eserleriyle eşler",
  "Metinden ortak tema çıkarır",
  "Temanın kültürel etkisini açıklar"
 ],
 "Yesevilik, Mevlevilik, Alevilik-Bektaşilik ve Kadirilik gibi tasavvufi yorumların ortak ahlak ve kardeşlik değerlerini özetleme": [
  "Gelenekleri adlandırır",
  "Kavramları ilgili gelenekle eşler",
  "Ortak değerleri ve farkları açıklar"
 ],
 "Helal kazanç, israftan kaçınma, çevre emaneti ve sağlık-organ bağışı gibi güncel konularda temel etik ilkeleri yorumlama": [
  "Kazanç biçimlerini karşılaştırır",
  "İsraf örneğini belirler",
  "Etik tercihine gerekçe sunar"
 ],
 "Hinduizm, Budizm, Konfüçyanizm ve Taoizm'in doğduğu coğrafyaları ve temel 1'er kavramını (karma, nirvana, ahlak) ayırt etme": [
  "Gelenekleri bölgeleriyle eşler",
  "Temel kavramlarını ayırır",
  "İki geleneği aynı ölçütle karşılaştırır"
 ],
 "TYT'de sık çıkan temel kavramlar (tevekkül, ihlas, takva, sırat-ı müstakim, basiret) ile 6 paragraf sorusunu çözme": [
  "Soru kökündeki kavramı bulur",
  "Metinden dayanak seçer",
  "Seçenekleri gerekçeyle eler"
 ],
 "Görsel adım kartıyla el yıkama ve kurulama": [
  "Kendi havlusunu ve sabunu seçer",
  "El ve yüz yıkama kartlarını sıralar",
  "Rutini tamamlayıp kişisel eşyasını kaldırır"
 ],
 "Tuvalet ihtiyacını bildirme ve temel hijyen adımları": [
  "İhtiyacını söz veya simgeyle bildirir",
  "Mahremiyet işaretini tanır",
  "Görsel sırayla bakımını tamamlayıp gerektiğinde destek ister"
 ],
 "Kaşık-çatal ve bardak kullanarak bağımsız yemek yeme": [
  "Mendilini bulur",
  "Mendili kullanır",
  "Atık kutusuna bırakıp el temizliğine geçer"
 ],
 "Mendil kullanma ve çöp kutusuna atma": [
  "Kendi beslenme araçlarını seçer",
  "Uygun aracı kullanır",
  "Bitirdiğini bildirip araçlarını toplar"
 ],
 "Yemek sırasında ve sonunda peçeteyle ağzını silme": [
  "Peçeteyi seçer",
  "Ağzını peçeteyle siler",
  "Kullanılmış peçeteyi uygun kutuya atar"
 ],
 "Mont, ayakkabı ve çorap giyip çıkarma": [
  "Giysinin yönünü belirler",
  "Kolları sırayla yerleştirir",
  "Giysiyi düzeltip kontrol eder"
 ],
 "Beli lastikli pantolon ve geniş yakalı tişört giyip çıkarma": [
  "Tişörtün önünü gösterir",
  "Model üzerinde giyinme sırasını kurar",
  "Gereken adımda yardım talep eder"
 ],
 "Diş fırçalama basamaklarını ayna karşısında uygulama": [
  "Kendi fırçasını seçer",
  "Görsel sırayı izler",
  "Fırçasını yerine koyar"
 ],
 "Ayna karşısında tarağı tutarak saçını tarama": [
  "Tarağını ayırt eder",
  "Saçını bölüm bölüm tarar",
  "Aynada kontrol edip tarağı kaldırır"
 ],
 "Çantasını açıp beslenme kabını sıraya çıkarma": [
  "Kendi etiketini bulur",
  "Eşyalarını ayırır",
  "Her birini ilgili bölmeye yerleştirir"
 ],
 "Islanan veya kirlenen giysisini fark edip bildirme": [
  "Lekeyi görselde gösterir",
  "Temiz ve kirli örnekleri ayırır",
  "Değiştirilmesi gereken giysiyi seçer"
 ],
 "Sıcak, kesici ve elektrikli araçlardan uzak durma": [
  "Riskli nesneyi görselde bulur",
  "Uyarı işaretini seçer",
  "Örnek olayda yetişkinden yardım ister"
 ],
 "Saç tarama, tırnak ve günlük giysi temizliği kontrolü": [
  "Bakım araçlarını amaçlarıyla eşler",
  "Kişisel bakım sırasını kurar",
  "Çizelgede tamamlanan işleri işaretler"
 ],
 "Hava durumuna uygun giysi (yağmurluk, mont, tişört) seçme": [
  "Hava simgesini okur",
  "İki giysiden uygun olanı seçer",
  "Hava değişince seçimini günceller"
 ],
 "Kişisel dolap ve okul çantasını haftalık düzenleme": [
  "Araçlarını gruplar",
  "Kullanım alanlarına yerleştirir",
  "Kontrol listesiyle eksikleri bulur"
 ],
 "Terlediğinde kıyafet değiştirme ve duş/deodorant rutinini tanıma": [
  "Günlük bakım ihtiyacını tanır",
  "Temiz yedek giysiyi seçer",
  "Mahremiyetini koruyarak destek talep eder"
 ],
 "Banyo/tuvalet kapısını kilitleme ve özel alan kuralları": [
  "Özel alanı resimde tanır",
  "İzin istemeyi canlandırır",
  "Rahatsız olduğunda sınırını bildirir"
 ],
 "Hangi davranışların yalnızca özel alanda yapıldığını ayırt etme": [
  "Ortak ve kişisel alan kartlarını ayırır",
  "Ortama uygun davranışı seçer",
  "Özel alana girmeden izin ister"
 ],
 "Sağlıklı atıştırmalık seçme ve su içme alışkanlığı": [
  "Öğün kartlarındaki besinleri adlandırır",
  "Benzer besinleri gruplar",
  "Farklı grupları içeren örnek tabak oluşturur"
 ],
 "Kendi tabağına uygun porsiyon alma ve sofra kurallarına uyma": [
  "Sofra araçlarını tanır",
  "Örnek porsiyonu modelde gösterir",
  "Sırayla servis alıp alanını toplar"
 ],
 "Çamurlu/tozlu ayakkabıyı silme ve bağcık/cırt bağlama": [
  "Ayakkabı çiftini bulur",
  "Bakım aracını seçer",
  "Temizlik sonrası çifti yerine koyar"
 ],
 "Ağrı veya rahatsızlık hissettiğinde yetişkine bildirme": [
  "Rahatsızlığını kartla veya sözle belirtir",
  "Destek isteyeceği kişiyi seçer",
  "Kurgusal durumda ihtiyacını açıkça bildirir"
 ],
 "Küçük sıyrık veya kanamada yetişkine haber verip temizleme": [
  "Örnek olayda yardım ihtiyacını fark eder",
  "Güvendiği yetişkini belirler",
  "Canlandırmada olay ve yer bilgisini iletir"
 ],
 "Yetişkin onayı olmadan hiçbir ilaç veya bilinmeyen sıvı içmeme": [
  "Örnek ilaç ambalajını ayırt eder",
  "İzin gerektiren durumu seçer",
  "Canlandırmada yetkili yetişkinden destek ister"
 ]
,

 "Nesneleri aynı anda iki özelliğine göre sınıflandırma": [
  "İki nesnenin ortak rengini gösterir",
  "Aynı renktekileri biçimine göre ayırır",
  "Yeni nesneyi hem renk hem biçime uygun kutuya koyar"
 ],
 "Üçlü/karmaşık örüntü ve sınıflandırma kurma": [
  "Tekrar eden üçlü grubu gösterir",
  "Eksik parçayı kurala göre yerleştirir",
  "Farklı nesnelerle aynı kuralı iki kez tekrarlar"
 ],
 "Olay senaryolarında olası sonuçları gerekçesiyle tahmin etme": [
  "Öyküdeki sorunu gösterir",
  "İki olası sonuçtan birini seçer",
  "Tahminini resimdeki bir ipucuyla açıklar"
 ],
 "12–24 parçalı yapboz ve tangram çözme": [
  "Kenar ve köşe parçalarını ayırır",
  "Parçaları döndürerek örnek şekle uydurur",
  "Birleşen parçaları kontrol edip boşlukları tamamlar"
 ],
 "4×4 ızgarada ok kartlarıyla hedefe ulaşan algoritma kurma": [
  "Başlangıç ve hedefi işaretler",
  "Her kareye bir yön oku koyar",
  "Oyuncağı oklara göre ilerletip hatalı oku değiştirir"
 ],
 "Sınıf verisiyle oluşturulan resimli grafiği yorumlama": [
  "Her simgenin neyi temsil ettiğini gösterir",
  "İki sütundaki simgeleri sayar",
  "Daha çok veya daha az olan grubu grafik üzerinde gösterir"
 ],
 "İki kavram arasındaki ilişkiyi başka çifte aktarma": [
  "Kaşık ile çorba arasındaki ilişkiyi gösterir",
  "Benzer ilişki kuran başka bir araç seçer",
  "Yeni bir nesne çiftini kullanım ilişkisine göre tamamlar"
 ],
 "Yarım bırakılan öyküye özgün son üretme": [
  "Son resimdeki sorunu anlatır",
  "Karakter için yeni bir eylem seçer",
  "Eylemin sonucunu çizerek veya anlatarak öyküyü bitirir"
 ],
 "Atık materyallerle özgün model/yapı kurma": [
  "Temiz malzemeleri biçimlerine göre seçer",
  "İki parçayı birleştirip modelini kurar",
  "Modelini deneyip çalışmayan bölümü değiştirir"
 ],
 "Liderlik ve paylaşım dengesini kurma": [
  "Grup oyununda bir görev önerir",
  "Arkadaşının önerisini dinleyip malzemeyi paylaşır",
  "Sırası bitince liderliği devredip yeni rolünü üstlenir"
 ],
 "Seçtiği konuda 3 görselli poster hazırlayıp 2 dk sunma": [
  "Konuya uygun üç resim seçer",
  "Resimleri anlatım sırasına dizer",
  "Her resmi açıklayarak iki dakikalık sunum yapar"
 ],
 "Nesneleri renk, şekil ve boyut olmak üzere 3 özellikle gruplama": [
  "Parçaları renklerine göre ayırır",
  "Her renk grubunu biçimine göre böler",
  "Yeni parçayı renk, biçim ve büyüklüğüne uygun alt gruba yerleştirir"
 ],
 "5×5 ızgarada engelden kaçarak hedefe giden ok kodu yazma": [
  "Engelli kareleri işaretler",
  "Güvenli bir yolu ok dizisine çevirir",
  "Arkadaşının izlediği yolu gözleyip yanlış yönleri düzeltir"
 ],
 "Yarım bırakılan resimli öyküye 2 farklı özgün son üretme": [
  "Öyküdeki dönüm noktasını belirler",
  "Kahramana iki farklı karar verdirir",
  "Her kararın sonucunu ayrı bir son resminde gösterir"
 ],
 "İki farklı ders temasını tek mini projede birleştirme": [
  "İki dersten ilişkili birer kavram seçer",
  "İki kavramın birlikte kullanılacağı bir ürün çizer",
  "Üründe her dersin katkısını örnekle açıklar"
 ],
 "Günlük okul sorununa özgün prototip geliştirme": [
  "Okulda bir günlük güçlüğü tarif eder",
  "İki çözüm çizip birini seçer",
  "Basit modelini deneyerek bir parçasını iyileştirir"
 ],
 "En az 2 güvenilir kaynaktan bilgi karşılaştırma": [
  "İki kaynağın yazarını veya yayımlayan kurumu bulur",
  "Aynı soruya verdikleri yanıtları yan yana yazar",
  "Ortak bilgiyi ve bir farkı kaynak göstererek açıklar"
 ],
 "Sınıf arkadaşlarına 1 anket sorusu sorup çetele ve grafik yapma": [
  "Kişisel bilgi istemeyen bir tercih sorusu hazırlar",
  "İsimsiz cevapları çeteleye işler",
  "Grafikteki toplamı çeteleyle karşılaştırır"
 ],
 "Çalışmasını görsel destekle 3 dk sunma": [
  "Çalışmasının ana fikrini tek cümleyle söyler",
  "İki görseli anlatım sırasına dizer",
  "Üç dakikada amacı, yaptığı işi ve sonucu sunar"
 ],
 "Hata kaygısını yönetip akranla iş birliği kurma": [
  "Denemede değiştirilebilecek bir noktayı belirler",
  "Akranından belirli bir adım için öneri ister",
  "Öneriyi deneyip ortak üründeki değişimi anlatır"
 ],
 "Artan sayı/şekil örüntüsünde kuralı bulup sonraki 3 adımı yazma": [
  "Ardışık iki adımın farkını bulur",
  "Artış kuralını çizim veya sözle açıklar",
  "Sonraki üç adımı yazıp kuralla kontrol eder"
 ],
 "Aynı matematik sonucuna (ör. 24) ulaşan 4 farklı işlem üretme": [
  "Hedef sayıyı iki sayının toplamı olarak yazar",
  "Başka bir işlemle aynı sonuca ulaşır",
  "Dört farklı eşitliği hesaplayıp doğrular"
 ],
 "Seçtiği bir hayvan veya meslek için 4 dallı zihin haritası çizme": [
  "Merkeze hayvan veya meslek adını yerleştirir",
  "Dört ayrı özellik başlığı seçer",
  "Her dala uygun bir resim veya örnek ekler"
 ],
 "Rastgele seçilen 3 sözcüğü (ör. şemsiye-kedi-tren) tek öyküde birleştirme": [
  "Üç sözcükten birine öyküde ana rol verir",
  "Diğer iki sözcüğü olayla ilişkilendirir",
  "Üç sözcüğün de anlamlı olduğu bir son yazar"
 ],
 "3 ipucundan oluşan basit mantık tablosu problemini çözme": [
  "İlk ipucuyla elenen seçeneği işaretler",
  "İkinci ipucunu kalan seçeneklerle eşler",
  "Sonucu üç ipucunun her biriyle doğrular"
 ],
 "Basit bir fen sorusunda (ör. bitki ışığı) tek değişkeni değiştirerek deney planlama": [
  "Değiştireceği tek özelliği seçer",
  "Sabit tutacağı iki koşulu yazar",
  "İki düzenekte aynı yöntemle neyi ölçeceğini açıklar"
 ],
 "Bilinen bir öyküyü farklı bir karakterin gözünden 1 paragrafta yeniden yazma": [
  "Yeni anlatıcının gördüğü olayları seçer",
  "Anlatıcının bilmediği ayrıntıları ayırır",
  "Olayı yeni anlatıcının diliyle bir paragrafta yazar"
 ],
 "Topladığı 15 veriyi sütun grafiğine döküp 3 bulgu cümlesi yazma": [
  "On beş gözlemi sınıflandırıp sayar",
  "Eşit aralıklı eksenlerle sütunları çizer",
  "Grafiğe dayalı üç karşılaştırma cümlesi yazar"
 ],
 "4×4 mantık tablosu veya şifreli sayı bulmacasını gerekçelendirerek çözme": [
  "Kesin eşleşmeleri tabloya yerleştirir",
  "Çelişen seçenekleri dayanağını söyleyerek eler",
  "Çözümü satır ve sütun koşullarıyla sınar"
 ],
 "Seçilen bir konuda (ör. okulda tablet kullanımı) 2 lehte ve 2 aleyhte kanıt üretme": [
  "İddiayı tarafsız bir soruya dönüştürür",
  "Her iki görüş için bilgi toplar",
  "İkişer kanıtı hangi görüşü neden desteklediğiyle açıklar"
 ],
 "Araştırdığı bir Fen veya Sosyal konusunu 4 kutulu infografik posterde özetleme": [
  "Ana soruyu ve üç temel bilgiyi seçer",
  "Dört kutuya başlık ve uygun görsel yerleştirir",
  "Posterde bilgi ve görsel kaynaklarını gösterir"
 ],
 "Günlük bir süreci (ör. kitap ödünç alma) 'Eğer–Değilse' dallı akış şemasıyla çizme": [
  "Sürecin ortak adımlarını sıralar",
  "Karar noktasında iki yol çizer",
  "Her yolu birer örnekle izleyip eksik adımı düzeltir"
 ],
 "Güneş Sistemi veya basit bir mekanizmayı ölçekli/işlevsel modelle tasarlama": [
  "Modelde korunacak oranı veya işlevi seçer",
  "Ölçüleri bir çizim üzerinde gösterir",
  "Modeli ölçümle veya çalıştırarak sınayıp sapmayı açıklar"
 ],
 "Aynı olay hakkındaki 2 farklı metnin bakış açısını ve veri tutarlılığını karşılaştırma": [
  "İki metindeki ortak olguları işaretler",
  "Yazarların yorumlarını sayısal verilerden ayırır",
  "Çelişen bir iddiayı kaynaklara dayanarak değerlendirir"
 ],
 "STEM / sosyal bilimler temelli ürün tasarlama": [
  "Kullanıcı ihtiyacını ve başarı ölçütünü belirler",
  "İki taslağı ölçüte göre karşılaştırır",
  "Seçilen ürünü deneyip sonucunu belgeler"
 ],
 "3 güvenilir kaynağı karşılaştırıp veri yorumlama": [
  "Üç kaynağı tarih, yazar ve yöntem açısından inceler",
  "Karşılaştırılabilir verileri aynı birime getirir",
  "Farklı sonuçlara ilişkin kanıtlı yorum yazar"
 ],
 "Gerçek okul/çevre problemine prototip veya algoritma": [
  "Sorunu gözlenebilir bir aksaklıkla tanımlar",
  "Çözümün adımlarını veya modelini çizer",
  "İki kullanım senaryosunda çözümü sınar"
 ],
 "Rutin olmayan bir matematik veya mantık problemini 2 farklı yoldan çözme": [
  "Verilenleri şema üzerinde düzenler",
  "İlk çözümden farklı bir temsil kullanarak yeniden çözer",
  "İki yolun aynı sonucu verdiğini gerekçelendirir"
 ],
 "Okul içi topladığı veriyi grafik ve 3 çözüm önerisiyle tek sayfalık rapora dökme": [
  "Toplu veriyi uygun grafik türüyle gösterir",
  "Grafikteki bir örüntüyü sayılarla açıklar",
  "Üç öneriyi grafikle birlikte bir sayfada sunar"
 ],
 "Veriye dayalı 4–5 dakikalık savunma sunumu": [
  "Savını destekleyen iki veri seçer",
  "Karşı görüşe yanıt hazırlayıp prova yapar",
  "Dört ila beş dakikada savını ve veri sınırlarını açıklar"
 ],
 "Mükemmeliyetçilik yönetimi ve akran liderliği": [
  "Ekip için tamamlanma ölçütü önerir",
  "Görevleri arkadaşlarıyla paylaşır",
  "Süre sonunda ürünü ölçütle değerlendirip gerekli düzeltmeyi seçer"
 ],
 "Günlük bir nesnenin (termos, kalem, şemsiye) 3 tasarım sorununu ve iyileştirmesini çıkarma": [
  "Nesnenin kullanıldığı üç durumu gözlemler",
  "Her durumda yaşanan bir güçlüğü çizer",
  "Üç güçlüğün her biri için bir tasarım değişikliği önerir"
 ],
 "İki farklı grubun verilerini aritmetik ortalama ve açıklıkla karşılaştırıp yorumlama": [
  "Her grubun toplamını ve eleman sayısını bulur",
  "İki grubun ortalama ve açıklığını hesaplar",
  "Ortalama ve yayılım farkını verilerle yorumlar"
 ],
 "Tarih/Coğrafya verisini harita, grafik ve kısa senaryoyla dijital/basılı dergiye dönüştürme": [
  "Verinin dönemini ve yerini belirler",
  "Aynı bulguyu harita ve grafikle gösterir",
  "Görselleri kaynaklı bir dergi metniyle bağlar"
 ],
 "Okul kantini veya kütüphane akışı için karar ağaçlı çözüm algoritması tasarlama": [
  "Sırada beklemeye yol açan noktayı belirler",
  "Olası kararları ve sonuçları dallara ayırır",
  "Yoğun ve sakin saat örneklerinde ağacı sınar"
 ],
 "Bağımsız, bağımlı ve kontrol değişkenlerini tanımlayarak 3 tekrarlı deney raporu yazma": [
  "Üç değişken türünü deneyle eşleştirir",
  "Üç tekrarın ölçümlerini ayrı satırlara kaydeder",
  "Farklılıkları ve olası nedenleri raporlar"
 ],
 "Okulun su, elektrik veya kâğıt tüketimini azaltacak ölçülebilir bir eylem projesi tasarlama": [
  "Başlangıç tüketimini ortak birimle hesaplar",
  "Tasarruf hedefini ve izleme süresini belirler",
  "Uygulama öncesi ve sonrası için karşılaştırma tablosu hazırlar"
 ],
 "Medyadaki yanıltıcı grafik (kesik eksen, eksik örneklem) örneklerini tespit etme": [
  "Eksenlerin başlangıç ve aralıklarını inceler",
  "Örneklem ve kaynak bilgisindeki eksikleri gösterir",
  "Aynı veriyi yeniden çizerek yorum farkını açıklar"
 ],
 "Araştırma sonucunu özet, yöntem, bulgu ve APA/temel kaynakçalı A3 posterde yapılandırma": [
  "Araştırma sorusunu ve yöntemi kısaltır",
  "Temel bulguyu açıklamalı grafikle gösterir",
  "A3 posterde özeti, yöntemi, bulguyu ve kaynakçayı düzenler"
 ],
 "Seçtiği bilimsel/toplumsal konuda 3 güvenilir makaleden 1 sayfalık sentez özeti yazma": [
  "Üç makalenin temel iddialarını çıkarır",
  "Ortak ve çelişen bulguları tema altında gruplar",
  "Kaynaklara atıfla bir sayfalık sentez yazar"
 ],
 "Gerçek bir okul/şehir verisini doğrusal denklem veya olasılık modeliyle analiz etme": [
  "Değişkenleri ve ölçü birimlerini tanımlar",
  "Veriye uygun model seçip parametrelerini hesaplar",
  "Yeni gözlemle tahmin farkını yorumlar"
 ],
 "Geliştirdiği teknolojik çözümün 2 olumlu katkısını ve 2 olası riskini/etik sınırını analiz etme": [
  "Çözümden etkilenen grupları belirler",
  "İki yararı örnek durumlarla açıklar",
  "İki riski ve her risk için bir önlemi tartışır"
 ],
 "Projesine yöneltilen 3 eleştirel/teknik soruya veriye dayanarak sakin ve gerekçeli yanıt verme": [
  "Üç sorunun dayandığı varsayımları belirler",
  "Her soru için uygun veri veya sınırlılığı seçer",
  "Yanıtlarını gerekçeyle sunup bilinmeyen noktaları belirtir"
 ],
 "Günlük/bilimsel bir sorundan özgün, ölçülebilir ve test edilebilir proje problemi yazma": [
  "Gözlenen güçlüğü belirli bir bağlamla sınırlar",
  "Ölçülebilir gösterge ve veri kaynağı seçer",
  "Sınanabilir problem cümlesini benzer çalışmalardan ayırır"
 ],
 "Deneysel ölçüm tablosunda tekrar ortalaması ve temel sapma/hata kaynaklarını raporlama": [
  "Tekrar ölçümlerini birimleriyle kaydeder",
  "Ortalamayı ve ölçümlerin ortalamadan farkını hesaplar",
  "Sapmaya neden olabilecek iki etkeni raporlar"
 ],
 "Farklı bilim/sanat alanlarını birleştiren model": [
  "İki alandan ilişkili kavramları seçer",
  "Bağlantıyı gösteren bir temsil oluşturur",
  "Modelin iki alanı nasıl birleştirdiğini örnekle savunur"
 ],
 "Veri toplama, analiz ve akademik etik": [
  "İzin ve veri minimizasyonu gereksinimlerini belirtir",
  "Kimlik içermeyen örnek veriyi analiz eder",
  "Kaynağı, yöntemi ve sınırlılıkları raporlar"
 ],
 "Ölçeklenebilir prototip veya politika önerisi": [
  "Çözümün küçük ölçekteki maliyetini çıkarır",
  "Kullanıcı sayısı artınca oluşacak darboğazı belirler",
  "İki ölçek için kaynak ve uygulama planını karşılaştırır"
 ],
 "Metin içi atıf ve temel APA formatlı kaynakçayı 3 farklı kaynak türünde (kitap/makale/web) yazma": [
  "Kitap, makale ve web kaynağının künyesini çıkarır",
  "Her tür için yazar ve yıl ile metin içi atıf kurar",
  "Üç atfı kaynakça girdileriyle tek tek eşler"
 ],
 "Matematiksel oran/grafik bilgisini Biyoloji veya Coğrafya verisini modellemek için kullanma": [
  "Biyoloji veya coğrafya verisinde anlamlı oran seçer",
  "Oranı eksenleri tanımlanmış grafikle gösterir",
  "Modeli yeni bir gözlemle karşılaştırır"
 ],
 "Kaynakçalı rapor ve 5 dakikalık jüri savunması": [
  "Raporun ana iddialarını kaynaklarıyla eşler",
  "Bulguları ve yöntem sınırlarını sunum sırasına koyar",
  "Beş dakikalık savunmada soruya kanıtla yanıt verir"
 ],
 "Sınav temposu ile proje/BİLSEM üretim dengesi": [
  "Haftalık zorunlu çalışma sürelerini belirler",
  "Sınav ve proje için ayrı zaman dilimleri planlar",
  "Hafta sonunda gerçekleşen sürelerle planı günceller"
 ],
 "Yönlendirici olmayan 6 soruluk anket hazırlayıp en az 25 katılımcıdan veri toplama": [
  "Altı tarafsız soru ve yanıt seçenekleri yazar",
  "Pilot yanıtlara göre belirsiz ifadeleri düzeltir",
  "Gönüllü ve isimsiz yanıtların sayısını ve dağılımını raporlar"
 ],
 "Bir değişkenin (sıcaklık, derişim, pH) optimum değerini bulmaya yönelik 4 seviyeli deney tasarlama": [
  "İncelenecek değişken için dört düzey belirler",
  "Sabit koşulları ve ölçüm tekrarlarını planlar",
  "Sonuçları grafiğe döküp denenen düzeyler arasındaki en uygun değeri seçer"
 ],
 "PhET, GeoGebra veya benzeri simülasyonla bir Fizik/Matematik varsayımını test etme": [
  "Simülasyon öncesinde ölçülebilir tahmin yazar",
  "Tek parametreyi değiştirip sonuçları kaydeder",
  "Tahmin ve çıktıları model varsayımlarıyla karşılaştırır"
 ],
 "Bir arkadaşının veya kısa bir bilim yazısının yöntem ve kanıt gücünü 4 ölçütle değerlendirme": [
  "Araştırma sorusunu ve dayanaklarını ayırır",
  "Yöntem, örneklem, kanıt ve sonuç uyumunu puanlar",
  "Her puanı metinden bir örnekle açıklar"
 ],
 "Problem durumu, hipotez, yöntem ve beklenen etki başlıklarıyla 2 sayfalık standart proje öneri taslağı hazırlama": [
  "Problemi ve hipotezi birbirine bağlar",
  "Yöntemi ve sonuç göstergesini tanımlar",
  "Beklenen etkiyi ekleyerek öneriyi iki sayfada düzenler"
 ],
 "Topladığı en az 25 veriyi elektronik tabloda ortalama, yüzde ve 2 farklı grafikle (sütun/çizgi) sunma": [
  "En az 25 gözlemi tutarlılık açısından denetler",
  "Tablo formülleriyle ortalama ve yüzde hesaplar",
  "Sütun ve çizgi grafiklerinin hangi soruları yanıtladığını açıklar"
 ],
 "Metin içi 4 atıf ve kaynakça listesini yazar-yıl (APA) düzeniyle doğru biçimlendirme ve doğrudan alıntıyı tırnakla ayırma": [
  "Dört kaynağın yazar ve yıl bilgisini çıkarır",
  "Doğrudan alıntıları tırnak ve konum bilgisiyle gösterir",
  "Dört metin içi atfı kaynakçayla karşılaştırır"
 ],
 "Projesini görsel hiyerarşisi net tek sayfalık bilimsel postere döküp 90 saniyelik özlü anlatımla sunma": [
  "Posterin ana mesajını tek cümleyle yazar",
  "Başlık ve grafikleri okuma sırasına yerleştirir",
  "Doksan saniyede problem, bulgu ve sonucu aktarır"
 ],
 "İlgi alanındaki 1 hakemli makale veya teknik raporu amaç, yöntem, kısıtlılık ve kendi yorumuyla 1 sayfada özetleme": [
  "Makalenin amacını ve yöntemini çıkarır",
  "Yöntemin bir sınırlılığını örnekle açıklar",
  "Yazarın sonucuyla kendi yorumunu ayırarak bir sayfada özetler"
 ],
 "Ürettiği prototip veya araştırmanın 3 olası kısıtlılığını/riskini belirleyip her biri için 1 iyileştirme çözümü geliştirme": [
  "Üç sınırlılığı kullanım koşullarıyla ilişkilendirir",
  "Her birinin sonuca etkisini tahmin eder",
  "Üç iyileştirmeyi sınama yollarıyla eşler"
 ],
 "Sunum sonrası gelebilecek 5 olası zorlu jüri sorusunu (yöntem, özgünlük, maliyet, etik) önceden hazırlayıp kanıtla yanıtlama": [
  "Beş olası jüri sorusunu konuya göre sınıflar",
  "Her soruya yanıt verecek kanıtı seçer",
  "Deneme oturumunda yanıtlarını sunup eksik kanıtları işaretler"
 ],
 "Lise boyunca ürettiği proje, sertifika, yarışma ve gönüllülük çıktılarını kronolojik 1 akademik özgeçmişte bütünleştirme": [
  "Akademik ürünlerini tarih ve türüne göre listeler",
  "Her etkinlikteki rolünü somut çıktıyla açıklar",
  "Kayıtları kronolojik özgeçmişte düzenleyip tarihleri doğrular"
 ],
 "Oran, perspektif veya renk uyumunu çalışmada uygulama": [
  "Örnek resimde iki nesnenin büyüklüğünü karşılaştırır",
  "Yakın ve uzak nesneleri farklı boyutlarda çizer",
  "Çizimini modelle karşılaştırıp oranı düzeltir"
 ],
 "Farklı boya/çizim tekniklerini güvenli kullanma": [
  "İki araç için sınıf kullanım kuralını gösterir",
  "Örnek yüzeyde iki farklı iz oluşturur",
  "Uygun tekniği seçip malzemeyi yerine kaldırır"
 ],
 "Sanat eseri veya tasarım ürününü 3 ölçütle inceleme": [
  "Eserde baskın rengi gösterir",
  "Biçim ve yerleşimi örneklerle açıklar",
  "Renk, biçim ve yerleşim açısından üç gözlemini aktarır"
 ],
 "Atık veya şekillendirilebilir materyalle form üretme": [
  "Amacına uygun temiz parçaları seçer",
  "Parçaları örnek forma göre birleştirir",
  "Üç boyutlu ürününü farklı açılardan kontrol eder"
 ],
 "Basit afiş veya görsel mesaj tasarlama": [
  "İletmek istediği mesajı kısa bir cümleye dönüştürür",
  "Mesaja uygun bir görsel seçer",
  "Afişi bir arkadaşına gösterip okunaklılığını iyileştirir"
 ],
 "Kendi ürününü sunma ve çalışma alanını düzenleme": [
  "Ürününde kullandığı malzemeleri tanıtır",
  "Yapım sırasını iki adımla açıklar",
  "Araçları ayırıp çalışma alanını kontrol listesine göre toplar"
 ],
 "Kendi düzeyine uygun ısınma ve esnetme rutini": [
  "Öğretmenin uyarladığı hareket kartlarını sıraya dizer",
  "Örnek hareketi kendi düzeyine uygun biçimde taklit eder",
  "Rutini görsel sırayı izleyerek tamamlar"
 ],
 "Seçilen spor dalında temel pas/atış/hareket becerisi": [
  "Hedefi ve başlangıç konumunu gösterir",
  "Öğretmen modeliyle seçilen hareketi dener",
  "Uyarlanmış oyunda aynı hareketi uygun sırada kullanır"
 ],
 "Takım oyununda kurala uyma ve sportmenlik": [
  "Oyunun bir kuralını gösterir",
  "Oyun sırasında sırasını bekler",
  "Sonuç ne olursa olsun diğer takımı uygun biçimde tebrik eder"
 ],
 "Düzenli hareket, su tüketimi ve duruş bilinci": [
  "Günlük planında hareket ve su molalarını işaretler",
  "Öğretmenle belirlenen duruş kontrolünü uygular",
  "Günün sonunda tamamladığı rutinleri çizelgeye kaydeder"
 ],
 "Spor yaralanmalarından korunma temel kuralları": [
  "Örnek oyun alanında engelleri gösterir",
  "Güvenli alan ile riskli alanı ayırır",
  "Risk gördüğünde etkinliği durdurup öğretmene bildirir"
 ],
 "Grup etkinliğinde sorumluluk ve liderlik paylaşımı": [
  "Grupta üstlendiği görevi belirtir",
  "Sırası geldiğinde gruba bir yönerge verir",
  "Görevi arkadaşına devredip yeni sorumluluğunu yerine getirir"
 ],
 "Günlük nesne ve eylem adlarını görselle eşleştirme": [
  "Adı söylenen nesneyi iki resimden seçer",
  "Eylemi gösteren resmi sözcükle eşler",
  "Yeni bir sahnede nesne ve eylem kartlarını birlikte seçer"
 ],
 "15 yüksek frekanslı sözcüğü tek bakışta doğru okuma": [
  "Beş sık kullanılan sözcüğü görsel destekle okur",
  "On sözcüğü karışık sırada ayırt eder",
  "On beş sözcüğü yeni sırada görselsiz okur"
 ],
 "70–90 kelimelik metni anlamlı vurgulama ile okuma": [
  "Cümlede anlam gruplarını işaretler",
  "Örnek okumadan sonra duraklara uyar",
  "Yeni metni anlamlı vurguyla okuyup ana olayı söyler"
 ],
 "100–120 kelimelik metni anlayarak okuma": [
  "Metindeki kişi ve yeri bulur",
  "Olayların sırasını çıkarır",
  "Beş soruyu yanıtlayıp dayanak cümlelerini gösterir"
 ],
 "120–140 kelimelik metni noktalama vurgusuyla akıcı okuma": [
  "Nokta ve virgülde durak yerlerini belirler",
  "Soru ve ünlem cümlelerine uygun ton verir",
  "Yeni paragrafı kaydedip örnek okumayla karşılaştırır"
 ],
 "Aynı sözcüğün 4 farklı cümledeki yan ve mecaz anlamlarını eşleştirme": [
  "Sözcüğün temel anlamını örnekte gösterir",
  "Yan ve mecaz anlam için bağlam ipuçlarını ayırır",
  "Dört cümleyi uygun anlam kartlarıyla eşler"
 ],
 "Metindeki öznel ve nesnel yargıları ayırt etme": [
  "Doğrulanabilir bilgiyi metinde işaretler",
  "Kişisel görüş bildiren sözleri bulur",
  "Yeni cümlelerin öznel veya nesnel olduğunu gerekçelendirir"
 ],
 "Örtülü anlam, varsayım, koşul ve aşamalı durum": [
  "Koşul bildiren sözü ve bağlı sonucu gösterir",
  "Varsayım ile örtülü anlamı iki örnekte karşılaştırır",
  "Aşamalı değişimi de içeren yeni örnekleri dört gruba ayırır"
 ],
 "Gönderici, alıcı, ileti, kanal ve bağlam ögelerini 5 diyalogda çözümleme": [
  "Konuşan ve dinleyen rollerini belirler",
  "İletiyi ve iletildiği kanalı eşler",
  "Beş diyalogda bağlamı da ekleyip iletişim tablosunu tamamlar"
 ],
 "İslamiyet Öncesi, İslamiyet Etkisi ve Batı Etkisi dönemlerini temel ölçütleriyle sıralama": [
  "Üç dönemi zaman çizgisine yerleştirir",
  "Her döneme bir ayırt edici özellik bağlar",
  "Karışık metin örneklerini gerekçeyle döneme yerleştirir"
 ],
 "Temel edebî akımları (Romantizm, Realizm vb.) tanıma": [
  "Bir metinde duygu ve gözlem ifadelerini ayırır",
  "Romantizm ve realizmi iki ölçütle karşılaştırır",
  "Yeni metni iki kanıta dayanarak bir akımla ilişkilendirir"
 ],
 "Sözcükte ve cümlede anlam ilişkileri": [
  "Cümlede anlam bağını kuran ifadeyi bulur",
  "Amaç ve koşul cümlelerini ayırır",
  "Karşılaştırma ve örtülü anlamı yeni örneklerde gerekçelendirir"
 ]
};
function krPlanSteps(grade,item,score,kind){
  const specific=item[5]||krLocalSteps[grade+'|'+item[1]]||krLocalSteps['*|'+item[1]]||krSharedSteps[item[1]];
  const z=kind==='ZEP';
  const guidance=z?
    ['','Bir örneği birlikte inceleyin.','İki örneği rehberli sorularla karşılaştırın.','İlk taslağa geri bildirim verip gerekçeli düzeltme isteyin.','Ürünü yeni bir koşula uyarlamasını isteyin.','Bağımsız ürüne alternatif bir yaklaşım geliştirmesini isteyin.']:
    ['','İlk adımı modelleyin, öğrencinin tepkisini kaydedin.','Modelden sonra aynı adımı daha az ipucuyla deneyin.','Geçici ipucunu azaltıp bağımsız tepkiyi kaydedin.','Yeni araçla bağımsız uygulamayı yoklayın.','Kalıcılığı farklı bir zamanda kontrol edin.'];
  const steps=specific?specific.map((s,i)=>'KDA '+(i+1)+' · '+s+'.'):[];
  steps.push('Başlangıç '+score+'/5 · '+(z?guidance[score]:krSupportLine(score)));
  steps.push(z?'Ürün takibi · İlk ve son çalışmada kanıt kullanımı, özgünlük ve gerekçeyi ayrı puanlayın (0 yok, 1 kısmen, 2 tam).':'İzleme · Hedefteki ölçüte göre doğru/deneme sayısını ve ipucu düzeyini kaydedin. Sonraki yoklamada materyali değiştirin.');
  return steps;
}
function krObservationOK(r){
  return r&&typeof r.date==='string'&&/^20\d\d-\d\d-\d\d$/.test(r.date)&&Number.isFinite(Date.parse(r.date))&&new Date(r.date).toISOString().slice(0,10)===r.date&&
    [r.trials,r.solo,r.help,r.limit].every(Number.isInteger)&&r.trials>=1&&r.trials<=1000&&r.solo>=0&&r.help>=0&&r.solo+r.help<=r.trials&&r.limit>=1&&r.limit<=100&&
    ['Yok','Sözel','Görsel','Model','Diğer'].includes(r.prompt)&&(r.prompt!=='Yok'||!r.help);
}
function krNextStep(history){
  if(!history.length)return 'Henüz ölçüm yok. Öğrenciye uygun karşılaştırılabilir fırsatlar belirleyin.';
  const last=history.at(-1),run=[];
  for(const r of history.slice().reverse()){
    if(r.limit!==last.limit||r.trials!==last.trials)break;
    run.push(r);
  }
  if(run.length<2)return 'Başlangıç ölçümü · Aynı ölçüt ve fırsat sayısıyla başka bir gün tekrar gözleyin.';
  const met=r=>100*r.solo>=r.limit*r.trials;
  if(run.slice(0,2).every(met))return 'Kalıcılığı kontrol edin · Son iki ölçümde bağımsız başarı ölçütü karşılandı. Bir hafta sonra yeni bir materyalle tekrar gözleyin. Tamamlama kararını ekip versin.';
  if(met(last))return 'Sürdürün · Son ölçümde ölçüt karşılandı. Başka bir gün bağımsız uygulamayı tekrar kontrol edin.';
  if(run.length>=3&&run.slice(0,3).every(r=>!met(r))&&last.solo<=run[1].solo&&run[1].solo<=run[2].solo)return 'Desteği gözden geçirin · Üç ölçümde bağımsız doğru sayısı artmadı. Ön koşulu kontrol edin, görevi küçültün ve tek bir öğretim değişikliğini deneyin.';
  if(last.help&&100*(last.solo+last.help)>=last.limit*last.trials)return 'İpucunu kademeli azaltın · Destekle ölçüte ulaşılıyor. Yanıt için bekleyin ve bağımsız denemeleri ayrı izleyin.';
  return 'Sürdürün · Henüz iki ardışık başarı yok. Hata yapılan basamağı modelleyip aynı koşullarda yeniden ölçün.';
}
function krMonitorKey(ctx,code,t){
 return 'kr-bep-monitor-v1:'+JSON.stringify([code,ctx.year,ctx.gradeVal,ctx.areaLabel,t.name,t.tag]);
}
function krPeriodData(ctx,code,from,to,store){
 if(!from||!to||from>to)throw Error('Tarih aralığını kontrol edin.');
 return ctx.targets.map(t=>{
   const raw=store.getItem(krMonitorKey(ctx,code,t));
   const rows=raw===null?[]:JSON.parse(raw);
   if(!Array.isArray(rows)||!rows.every(krObservationOK)||new Set(rows.map(r=>r.date)).size!==rows.length)throw Error('Ölçüm kayıtlarını kontrol edin.');
   return {name:t.name,score:t.score,rows:rows.filter(r=>r.date>=from&&r.date<=to).sort((a,b)=>a.date.localeCompare(b.date))};
 });
}
function krPeriodText(ctx,code,data,from,to,mode){
 const family=mode==='family',meeting=mode==='meeting';
 const pretty=d=>d.split('-').reverse().join('.');
 const fmt=r=>pretty(r.date)+' · '+r.trials+' fırsatta '+r.solo+' bağımsız doğru, '+r.help+' ipucuyla doğru';
 const tracked=data.filter(d=>d.rows.length);
 const lines=['Öğrenci kodu · '+code+'   |   '+ctx.year+'   |   '+ctx.areaLabel,'İzleme dönemi · '+pretty(from)+' – '+pretty(to)];
 if(family)lines.push('Sayın Velimiz,','Bu dönem üzerinde çalıştığımız becerileri ve son gözlemlerimizi aşağıda bulabilirsiniz. Her beceride çocuğunuzun kendi ilerlemesini izliyoruz.');
 else lines.push('Ölçüm bulunan hedef · '+tracked.length+' / '+data.length+'   |   Toplam gözlem · '+tracked.reduce((n,d)=>n+d.rows.length,0));
 if(meeting)lines.push('Toplantı tarihi ve yeri · __________________________','Katılımcılar · __________________________________','Gündem · Hedeflerdeki ilerleme, öğretim desteği ve izleme tarihleri','Aşağıdaki öneriler görüşmeye hazırlık içindir. Karar alanları toplantıda doldurulur.');
 for(const [i,d] of data.entries()){
   lines.push('',(i+1)+'. '+d.name);
   const a=d.rows[0],b=d.rows.at(-1);
   if(!a)lines.push(family?'Bu dönemde kayıtlı gözlem yok. İlerleme hakkında henüz yorum yapamıyoruz.':'Tarihli ölçüm yok. Değerlendirmeden önce başlangıç gözlemi planlayın.');
   else{
     if(!family)lines.push('Taslak performans puanı · '+d.score+'/5   |   Gözlem sayısı · '+d.rows.length);
     if(a!==b&&!meeting)lines.push('İlk gözlem · '+fmt(a));
     lines.push('Son gözlem · '+fmt(b));
     if(!family)lines.push('Son ölçüt · %'+b.limit+' bağımsız başarı   |   En yoğun ipucu · '+b.prompt);
     if(a===b)lines.push('Tek gözlemle değişim değerlendirilemez.');
     else if(d.rows.some(r=>r.limit!==a.limit||r.trials!==a.trials))lines.push('Fırsat sayısı veya ölçüt değişti. Dönem başı ve sonu doğrudan karşılaştırılmadı.');
     else{
       const diff=b.solo-a.solo;
       lines.push(diff?'İlk gözleme göre bağımsız doğru sayısı '+Math.abs(diff)+(diff>0?' arttı.':' azaldı.'):'İlk ve son gözlemde bağımsız doğru sayısı aynı.');
     }
     if(family)lines.push(b.solo*100>=b.limit*b.trials?'Evde · Benzer bir durumda kendi başına denemesine fırsat verin. Hangi adımı nasıl yaptığını sorun.':b.help?'Evde · Önce yanıt vermesini bekleyin. Gerekirse küçük bir ipucu verin ve sonraki denemede yardımı azaltın.':'Evde · Becerinin ilk adımını birlikte deneyin. Kendi başına yaptığı kısmı fark edip söyleyin.');
     else lines.push('Öğretim önerisi · '+krNextStep(d.rows));
   }
   if(meeting)lines.push('Birim kararı ve gerekçesi · ________________________','Sorumlu ve sonraki izleme tarihi · __________________');
 }
 if(family)lines.push('','Bir sonraki görüşmemiz için evde fark ettiğiniz bir örneği paylaşabilirsiniz.','Öğretmene iletmek istediğim gözlem · __________________');
 else if(meeting)lines.push('','Veli ve öğrenci görüşleri · _________________________','Sonraki toplantı · _________________________________','Katılımcı adı, görevi ve imzası','____________________    ____________________    ____________________');
 else lines.push('','Dönem değerlendirmesi','Gözlem kaydı bekleyen hedef sayısı · '+(data.length-tracked.length),'Öğrencinin güçlü yönleri ve örnek çalışmaları · __________________','Sonraki dönem öncelikleri · __________________','Değerlendiren öğretmen ve tarih · __________________');
 return lines.join('\n');
}
function krPeriodPanel(root,ctx,code,el,btn){
 const escHtml=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 const panel=el('details'),out=el('div'),note=el('p'),options=el('div');
 panel.style.cssText='padding:12px;background:white;border-radius:12px;margin:12px 0';
 const heading=el('summary','Dönem raporu, veli karnesi ve toplantı tutanağı');heading.style.cssText='cursor:pointer;font-weight:bold';
 panel.append(heading,el('p','Bu taslaktaki tüm hedefler için bu tarayıcıda kayıtlı ölçümler kullanılır. Tarih aralığını kontrol edin. Metin düzenlemeleri yalnızca çıktıya yansır. Sayfadan ayrılmadan indirin.'));
 options.style.cssText='display:flex;flex-wrap:wrap;gap:10px;align-items:center';
 const field=(title,value)=>{
   const label=el('label',title),node=el('input');node.type='date';node.value=value;node.style.maxWidth='100%';label.append(node);options.append(label);return node;
 };
 const from=field('Başlangıç',ctx.startRaw),to=field('Bitiş',ctx.endRaw);
 const doc=el('select');doc.style.maxWidth='100%';doc.setAttribute('aria-label','Belge türü');
 const titles={report:'BEP dönem sonu değerlendirme raporu',family:'Veli gelişim karnesi',meeting:'BEP geliştirme birimi toplantı tutanağı taslağı'};
 for(const [key,title] of Object.entries(titles))doc.add(new Option(title,key));
 const edit=el('textarea');edit.rows=13;edit.style.cssText='width:100%;box-sizing:border-box;font:inherit;line-height:1.5';edit.setAttribute('aria-label','Belge metnini düzenleyin');
 let snapshot='',dirty=false;
 const get=()=>krPeriodData(ctx,code,from.value,to.value,localStorage);
 const stamp=data=>JSON.stringify([doc.value,from.value,to.value,data]);
 edit.oninput=()=>{dirty=true};
 function preview(){
   if(!from.value||!to.value||from.value>to.value){note.textContent='Geçerli başlangıç ve bitiş tarihi seçin.';return}
   if(dirty&&!confirm('Yeni önizleme, metinde yaptığınız düzenlemeleri değiştirecek. Devam edilsin mi?'))return;
   try{
     const data=get(),mode=doc.value;
     edit.value=krPeriodText(ctx,code,data,from.value,to.value,mode);snapshot=stamp(data);dirty=false;
     note.textContent=(data.every(d=>!d.rows.length)?'Bu aralıkta kayıt bulunamadı. ':'')+'Metni indirmeden önce kontrol edin.';
     out.replaceChildren(el('h3',titles[mode]),edit,btn('Word indir',()=>save(false)),btn('Yazdır / PDF',()=>save(true)));
   }catch{note.textContent='Ölçümler okunamadı. Tarayıcı depolamasını ve kayıtları kontrol edin.'}
 }
 function save(print){
   try{
     if(lastCtx!==ctx||!root.isConnected||stamp(get())!==snapshot){note.textContent='Ölçüm, dönem veya belge türü değişti. Önizlemeyi yenileyin.';return}
     if(!edit.value.trim()){note.textContent='Boş belge indirilemez.';return}
     const title=titles[doc.value];
     const html='<h1>'+title+'</h1>'+edit.value.split(/\r?\n/).map(line=>{
       const tag=/^\d+\.\s/.test(line)?'h2':'p';
       return '<'+tag+'>'+escHtml(line)+'</'+tag+'>';
     }).join('');
     if(print)window.KR_DOCX.exportPdf(title,html);
     else window.KR_DOCX.downloadHtmlAsDocx('BEP-'+({family:'Veli',report:'Donem',meeting:'Toplanti'})[doc.value]+'-'+to.value+'.docx',title,html);
   }catch{note.textContent='Belge hazırlanamadı. Kayıtları ve belge aracının yüklendiğini kontrol edin.'}
 }
 note.setAttribute('role','status');
 options.append(doc,btn('Önizlemeyi hazırla',preview));panel.append(options,note,out);root.append(panel);
}
function krFollow(ctx){
 const root=document.getElementById('krFollow');
 if(!root)return;
 root.hidden=ctx.pType!=='BEP'||!ctx.targets.length;root.replaceChildren();
 if(root.hidden)return;
 const el=(tag,txt='')=>{const e=document.createElement(tag);e.textContent=txt;return e};
 const btn=(txt,fn)=>{const b=el('button',txt);b.type='button';b.className='btn';b.onclick=fn;return b};
 root.append(el('summary','Hedef izleme · Ölçüm, grafik ve dönem belgeleri'));
 const code=document.getElementById('bepCode').value.trim().toLocaleUpperCase('tr');
 if(!code){root.append(el('p','İzleme için öğrenciye özgü bir kod girip taslağı yeniden oluşturun.'));return}
 root.append(el('p',code+' · '+ctx.year+' · '+ctx.areaLabel),el('p','Yalnızca deneme sayısıyla ölçülebilen hedeflerde kullanın. Kayıtlar bu tarayıcıda kalır. Taslağı temizlemek ölçümleri silmez. Öğrenciler için ayrı kod kullanın.'));
 const select=el('select');select.setAttribute('aria-label','İzlenecek hedef');select.style.width='100%';
 ctx.targets.forEach((t,i)=>select.add(new Option((i+1)+'. '+t.name,i)));
 const desc=el('p'),form=el('div'),history=el('div'),msg=el('p'),actions=el('div');
 form.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr));gap:10px';
 actions.className='actions';msg.setAttribute('role','status');
 const field=(label,type,min,max)=>{
   const wrap=el('label',label),node=el(type==='select'?'select':'input');
   if(type!=='select'){node.type=type;node.min=min;node.max=max;node.required=true}
   node.style.cssText='width:100%;box-sizing:border-box;min-height:42px';wrap.append(node);form.append(wrap);return node;
 };
 const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul'}).format(new Date());
 const date=field('Gözlem tarihi','date','2000-01-01',today()),trials=field('Toplam fırsat','number',1,1000),solo=field('Bağımsız doğru','number',0,1000),help=field('İpucuyla doğru','number',0,1000),prompt=field('En yoğun ipucu','select'),limit=field('Bağımsız başarı ölçütü (%)','number',1,100);
 for(const v of ['Yok','Sözel','Görsel','Model','Diğer'])prompt.add(new Option(v,v));
 const target=()=>ctx.targets[+select.value];
 const key=()=>krMonitorKey(ctx,code,target());
 let rows=[],raw=null;
 const percent=r=>Math.round(1000*r.solo/r.trials)/10;
 const status=el('p');status.setAttribute('role','status');
 function refresh(){
   history.replaceChildren();status.textContent=krNextStep(rows);
   for(const r of rows.slice(-8)){
     const bar=el('progress');bar.max=r.trials;bar.value=r.solo;bar.style.width='100%';bar.setAttribute('aria-label',r.date+' bağımsız doğru');
     const line=el('div');line.style.marginBottom='8px';
     line.append(el('span',r.date.split('-').reverse().join('.')+' · '+r.solo+'/'+r.trials+' bağımsız (%'+percent(r)+') · '+r.help+' ipucuyla · '+r.prompt+' · Ölçüt %'+r.limit),bar);
     history.append(line);
   }
   if(rows.length>8)history.append(el('p','Son sekiz kayıt gösteriliyor. Excel tüm kayıtları içerir.'));
 }
 function read(){
   desc.textContent=target().desc;rows=[];msg.textContent='';
   try{
    raw=localStorage.getItem(key());
    const list=raw===null?[]:JSON.parse(raw);
    if(!Array.isArray(list)||!list.every(krObservationOK))throw Error();
    rows=list.sort((a,b)=>a.date.localeCompare(b.date));actions.hidden=false;
   }catch{raw=undefined;msg.textContent='Kayıt okunamadı. Mevcut veriler korunuyor.'}
   date.value=today();solo.value='';trials.value=rows.at(-1)?.trials||'';limit.value=rows.at(-1)?.limit||'';help.value='0';prompt.value='Yok';refresh();
 }
 function write(list){
   if(raw===undefined||!root.isConnected||ctx!==lastCtx)return false;
   try{
    if(localStorage.getItem(key())!==raw){msg.textContent='Kayıt başka bir sekmede değişti. Taslağı yeniden açın.';return false}
    const data=list.length?JSON.stringify(list):null;
    if(data===null)localStorage.removeItem(key());else localStorage.setItem(key(),data);
    if(localStorage.getItem(key())!==data)throw Error();
    raw=data;rows=list;refresh();return true;
   }catch{msg.textContent='Yerel kayıt yapılamadı. Tarayıcının depolama ayarını kontrol edin.';return false}
 }
 actions.append(btn('Ölçümü kaydet',()=>{
   const r={date:date.value,trials:trials.valueAsNumber,solo:solo.valueAsNumber,help:help.valueAsNumber,prompt:prompt.value,limit:limit.valueAsNumber};
   if(!krObservationOK(r)||r.date>today()){msg.textContent='Tarihi ve tam sayıları kontrol edin. Doğru yanıtların toplamı fırsatları aşamaz. Destekli doğru varsa ipucu seçin. Ölçüt %1–100 olmalı.';return}
   if(rows.some(v=>v.date===r.date)&&!confirm('Bu hedef için aynı günün kaydı değiştirilsin mi?'))return;
   if(write([...rows.filter(v=>v.date!==r.date),r].sort((a,b)=>a.date.localeCompare(b.date))))msg.textContent='Ölçüm kaydedildi.';
 }),btn('İzlemeyi Excel’e aktar',()=>{
   if(!rows.length||!window.KR_XLSX){msg.textContent='Ölçüm yok veya Excel aracı yüklenmedi.';return}
   window.KR_XLSX.downloadWorkbook('BEP-Hedef-Izleme.xlsx',[{name:'Hedef izleme',rows:[['Öğrenci kodu',code],['Yıl',ctx.year],['Alan',ctx.areaLabel],['Hedef',target().name],['Tarih','Fırsat','Bağımsız doğru','İpucuyla doğru','İpucu','Bağımsız %','Ölçüt %'],...rows.map(r=>[r.date,r.trials,r.solo,r.help,r.prompt,percent(r),r.limit]),['Öneri',krNextStep(rows)]]}]);
 }),btn('Bu hedefin ölçümlerini sil',()=>{
   if(rows.length&&confirm(code+' · '+target().name+' için '+rows.length+' ölçüm silinsin mi?')&&write([]))read();
 }));
 krPeriodPanel(root,ctx,code,el,btn);
 select.onchange=read;root.append(select,desc,form,actions,msg,status,history);read();
}

function krLessonSeed(t){
 const name=t.name,low=name.toLocaleLowerCase('tr-TR');
 const steps=t.steps.filter(s=>s.startsWith('KDA ')).map(s=>s.replace(/^KDA \d+ · /,''));
 const result=(type,context,tasks,cards,answer)=>({type,context,tasks:tasks.join('\n'),cards:cards.join('\n'),answer});
 if(/onluk bozmadan çıkarma|iki basamaklı onluk bozarak çıkarma/.test(low)){
   const borrow=low.includes('bozarak'),pairs=borrow?[[32,15],[41,26],[53,18]]:[[16,4],[19,7],[18,13]];
   return result('Çubuklarla çıkarma',borrow?'Onluk çubuklar ve birlik küpler kullan. Birlikler yetmediğinde bir onluğu 10 birlikle değiştir.':'Onluk ve birlikleri kur. Çıkan sayı kadar parçayı ayır ve kalanları say.',pairs.map(([a,b])=>a+' − '+b+' işlemini modelle. Kaç onluk ve kaç birlik kaldı?'),pairs.flatMap(([a,b])=>[a+' − '+b,String(a-b)]),pairs.map(([a,b])=>a+' − '+b+' = '+(a-b)).join(' • ')+'. Önce sonuç kartlarını ayırın. Çözümden sonra karıştırıp eşleştirin.');
 }
 if(/iki basamaklı sayıları onluk/.test(low))return result('Sayıyı kur','On çubuğu bir demet yap. Tek kalan çubukları demetin yanına koy.',
 ['14 sayısını oluştur. Kaç demet ve kaç tek çubuk var?','23 sayısını çizerek göster.','30 için kaç tek çubuk gerekir? Sayıyı onluk ve birlik olarak yaz.'],
 ['14','3 onluk, 0 birlik','23','1 onluk, 4 birlik','30','2 onluk, 3 birlik'],'14 = 10 + 4, 23 = 20 + 3, 30 = 30 + 0. Sıfır birliği ayrıca söylemesini veya göstermesini isteyin.');
 if(/tekrarlı toplama.*çarpma/.test(low))return result('Eşit gruplar','Her tabağı bir daireyle çiz. İçine pulları yerleştir. Her çalışmada önce toplama, sonra çarpma işlemini yaz.',
 ['3 tabağa ikişer pul koy. Toplam kaç pul var?','2 tabağa dörder pul koy. Toplamı bul.','4 tabağa beşer pul koy. Kaç pul kullandın?'],
 ['3 grup, ikişer','4 + 4','2 grup, dörder','5 + 5 + 5 + 5','4 grup, beşer','2 + 2 + 2'],'2 + 2 + 2 = 3 × 2 = 6, 4 + 4 = 2 × 4 = 8, 5 + 5 + 5 + 5 = 4 × 5 = 20. Grup sayısını ve her gruptaki pul sayısını ayrı sorun.');
 if(/eşit paylaştırma ve gruplama olarak bölme/.test(low))return result('Paylaş ve grupla','12 pul ve 4 boş kap hazırla. Her görevden sonra pulları geri topla.',
 ['12 pulu 3 kaba eşit dağıt. Her kapta kaç pul var?','12 pulu üçerli grupla. Kaç grup oldu?','8 pulu 4 kaba eşit dağıt. Her kaptaki sayıyı göster.'],
 ['12 pul, 3 kap','4 grup','12 pul, üçerli','2 pul','8 pul, 4 kap','4 pul'],'Sırayla kap başına 4 pul, 4 grup ve kap başına 2 pul. İlk iki yanıtta 4 sayısının neyi gösterdiğini açıklatın.');
 if(/büyük harf.*nokta|büyük harf.*sonunda nokta/.test(low))return result('Cümle tamircisi','Her cümleyi yeniden yaz. İlk harfi ve cümlenin sonunu kontrol et.',
 ['kuş uçtu','bugün kitap okudum','bahçede top oynadık'],
 ['kuş','kitap okudum','bugün','top oynadık','bahçede','uçtu'],'Kuş uçtu. Bugün kitap okudum. Bahçede top oynadık. Başlangıç harfi ve son noktayı ayrı kaydedin. Kartlarla farklı anlamlı cümleler de kurulabilir.');
 if(/zıt ve eş anlamlı|zıt\/eş anlamlı/.test(low))return result('Sözcük çiftleri','Kartları karıştır. Her kartı bir kez kullan. Çiftlerin benzer mi karşıt mı anlam taşıdığını söyle veya göster.',
 ['Büyük ve sıcak sözcüklerinin karşıtlarını bul.','Okul ve cevap sözcüklerinin eş anlamlılarını bul.','Seçtiğin bir çiftle iki kısa cümle kur.'],
 ['büyük','yanıt','sıcak','mektep','okul','küçük','cevap','soğuk'],'Karşıtlar büyük–küçük ve sıcak–soğuk. Eş anlamlılar okul–mektep ve cevap–yanıt. Örnek kullanım “Çay sıcak. Su soğuk.”');
 if(/şekil ve renk örüntülerinde eksik/.test(low))return result('Eksik kart hangisi?','Soru işareti yerine uygun kartı koy. Tekrar eden bölümü parmağınla göster.',
 ['● ▲ ● ? ● ▲','Mavi, sarı, sarı, mavi, ?, sarı','■ ● ▲ ■ ● ?'],
 ['▲','Mavi','●','Sarı','■','▲'],'Üçgen, sarı, üçgen. Tekrar birimleri sırayla iki, üç ve üç öğeli. Renk adlarını okuyun veya kartları birlikte boyayın.');
 if(/oyunda kuralları bozmadan sırasını bekleme|akranla sırasını bekleme ve oyun/.test(low))return result('Ortak kule','Bir arkadaşınla altı bloktan bir kule yap. Her turda yalnızca bir blok ekle. Sıra kartını elinde tutan kişi oynar.',
 ['İlk oyuncuyu birlikte seçin ve kartı ona verin.','Sıra kartı sana geldiğinde bir blok ekle ve kartı arkadaşına ver.','Kule bitene kadar sırayla devam edin. İkinci oyuna diğer kişi başlasın.'],
 ['Sıra bende','Bekliyorum','Bir blok ekle','Kartı devret','Yeni tur','Oyun bitti'],'Sırasını bekleme, tek blok ekleme ve kartı devretmeyi ayrı gözleyin. İlk oyunda model olun. İkinci oyunda yalnızca gerektiğinde sözel hatırlatma yapın.');
 if(/söz alarak dinleme/.test(low))return result('Söz sende','Bir arkadaşınla sevdiğiniz oyunlar hakkında konuşun. Söz kartı kimdeyse o anlatır.',
 ['Arkadaşın bir oyunu anlatsın. Sözünü bitirmesini bekle.','Söz iste. Kartı alınca duyduğun oyun hakkında bir soru sor.','Kendi oyununu anlat ve kartı geri ver.'],
 ['Dinliyorum','Söz istiyorum','Nasıl oynanır?','Kaç kişi oynar?','Benim oyunum','Söz sende'],'Konuşma bitene kadar beklemeyi, söz istemeyi ve konuyla ilgili soru sormayı bağımsız olarak kaydedin. İşaret veya iletişim cihazıyla katılımı kabul edin.');
 if(/6 temel duyguyu/.test(low))return result('Öyküdeki duygu','Her kısa öyküde iki kişi var. Her biri için bir duygu kartı seç ve hangi ipucunu kullandığını göster.',
 ['Ada hediyesini sevinçle açtı. Can kaybolan oyuncağı için ağladı.','Ece kulesi bozulunca öfkeyle kaşlarını çattı. Ali gök gürleyince ürktü.','Deniz kutudan beklemediği bir şey çıkınca hayretle baktı. Ela huzurla müzik dinledi.'],
 ['Sakin','Kızgın','Mutlu','Şaşkın','Üzgün','Korkmuş'],'Olası eşleştirmeler Ada–mutlu, Can–üzgün, Ece–kızgın, Ali–korkmuş, Deniz–şaşkın, Ela–sakin. Öyküleri seslendirin. Farklı yanıtın gerekçesini dinleyin. Her kişiyi ayrı değerlendirin.');
 if(["El yıkama ve kurulamayı adım adım yapma","Tuvalet sonrası ve yemek öncesi ellerini sırayla yıkama","Görsel adım kartıyla el yıkama ve kurulama"].includes(name))return result("Lavaboda adım adım","Öğretmeninle lavaboya git. Yemekten önce ve tuvaletten sonra kartları sıraya koy.",["Ellerini ıslat ve sabun al.","Avuçlarını, ellerinin üstünü ve parmak aralarını sabunla ovuştur.","Ellerini durula, suyu kapat ve ellerini kurula."],["Islat","Sabun al","Ovuştur","Durula","Suyu kapat","Kurula"],"Kartları önce lavabonun yanında gösterin. İkinci uygulamada bekleyin ve yalnızca gereken adımı işaret edin. İki farklı zamandaki desteği ayrı kaydedin.");
 if(["Oyun bitiminde oyuncakları kutusuna toplama"].includes(name))return result("Oyuncakların evi","Bir kutuya araba, diğerine blok resmi koy. İki araba ve üç blokla oyna.",["Oyun bitince bir araba al. Hangi kutuya gider?","Kalan oyuncakları resimlerine göre kutulara koy.","Oyun alanını kontrol et. Dışarıda oyuncak kaldı mı?"],["Araba","Blok","Araba kutusu","Blok kutusu","Topla","Kontrol et"],"Araba kutusunda iki araba, blok kutusunda üç blok beklenir. Kutuların yerini değiştirerek resme göre seçim yapıp yapmadığını gözleyin.");
 if(["Çanta, suluk ve ayakkabısını kendi işaretli dolabına koyma"].includes(name))return result("Dolabımı buluyorum","Dolabındaki işaretin eşini eline al. Çantanı, kapalı suluğunu ve yedek ayakkabını hazırla.",["İşaretleri karşılaştır ve dolabını bul.","Çantanı yerine koy. Suluğunu dik yerleştir. Ayakkabılarını alt rafa koy.","Üç eşya kartını tek tek kontrol et."],["Çanta","Suluk","Ayakkabı","Dolabım","Yerine koy","Kontrol et"],"Rafları sınıf düzenine uyarlayın. Kendi dolabını bulma ve üç eşyayı yerleştirme becerilerini ayrı işaretleyin.");
 if(["Çorap, ayakkabı veya giysileri çift olarak eşleştirme"].includes(name))return result("Eşini bul","İki çizgili, iki benekli ve iki düz çorabı karıştır.",["Çizgili çorabın eşini bul.","Diğer çorapları ikişerli yan yana koy.","Bir çiftin yerini değiştirip eşleri yeniden bul."],["Çizgili","Benekli","Düz","Benekli","Düz","Çizgili"],"Üç eş çift beklenir. Okuma gerektirmemek için gerçek çorap kullanın. İkinci turda bir çorabı başka bir çiftle karıştırıp düzeltmesini isteyin.");
 if(["Tabak, bardak ve peçeteyi masaya yerleştirme"].includes(name))return result("Bir kişilik sofra","Kırılmaz bir tabak, bir bardak ve bir peçete kullan.",["Tabağı oturacağın yerin önüne koy.","Bardağı tabağın sağ üstüne, peçeteyi soluna koy.","Arkadaşın için de aynı düzeni kur."],["Tabak","Önümde","Bardak","Sağ üst","Peçete","Sol"],"Örnek düzeni önce gösterin. İkinci yerde modeli kaldırın. Üç nesnenin konumunu ayrı değerlendirin.");
 if(["Küçük havlu veya peçeteyi ikiye katlama"].includes(name))return result("Köşeleri buluştur","Küçük kare bir havluyu düz bir yüzeye ser.",["Sana yakın iki köşeyi göster.","Yakın köşeleri karşı köşelerle buluştur.","Kat yerini elinle düzelt. Kenarlar üst üste geldi mi?"],["Ser","Köşeleri bul","Kaldır","Birleştir","Düzelt","Kontrol et"],"İki katın kenarlarının örtüşmesini gözleyin. Gerekirse karşılıklı köşelere aynı renk işaret koyun. Sonraki denemede işaretleri azaltın.");
 if(["Zorlandığında ağlamak yerine yardım/mola isteme","Zorlandığında veya duyusal yüklenme yaşadığında mola isteme"].includes(name))return result("Yardım mı, mola mı?","Sakin bir anda öğretmeninle prova yap. Konuşabilir, işaret edebilir veya kendi iletişim aracını kullanabilirsin.",["Bir adımı anlamadığını düşün. Nasıl yardım istersin?","Biraz ara vermek istediğinde bunu göster.","Molada ne yapmak istediğini seç veya başka bir seçenek öner."],["Yardım","Mola","Tekrar göster","Sessiz yer","Biraz daha zaman","Hazırım"],"İletilen talebe karşılık verin. Mola için öğrencinin zorlanmasını beklemeyin. Kendiliğinden ve modelden sonra gelen talepleri ayırın. Duygu ifadesini hata saymayın.");
 if(["İstediği oyuncağı izin isteyerek veya değiş-tokuşla isteme","Arkadaşının oyuncağını istemek için sözlü/işaretli izin alma"].includes(name))return result("Oyuncağı ödünç alabilir miyim?","Bir arkadaşınla iki oyuncak seç. İkiniz de oyuncağı paylaşmayı kabul edebilir veya reddedebilirsiniz.",["Arkadaşının elindeki oyuncak için izin iste.","Yanıtını bekle. Kabul ederse oyuncağı al ve sonra geri ver.","Kabul etmezse başka bir oyuncak seç veya değişim öner."],["Alabilir miyim?","Olur","Şimdi olmaz","Değişelim mi?","Bekleyebilirim","Teşekkürler"],"İki yanıtı da canlandırın. İzin istemeyi, yanıtı beklemeyi ve ret kararına saygıyı ayrı gözleyin. Değişim için de onay bekleyin.");
 if(["İstediği ve istemediği duruma uygun Evet/Hayır tepkisi"].includes(name))return result("Seçim benim","Öğretmenin sana sırayla gerçek seçenekler sunsun. Yanıtını sözle, hareketle veya kartla verebilirsin.",["Resim yapmak ister misin?","Bir yapboz denemek ister misin?","Seçtiğin etkinliğe devam etmek ister misin?"],["Evet","Hayır","Başka bir şey","Kararsızım"],"Tek doğru tercih yoktur. Hayır yanıtını kabul edin. Yanıtsızlığı hayır olarak kodlamayın. Bekleme süresini ve kullanılan iletişim biçimini kaydedin.");
 if(["3 maddelik resimli/yazılı market listesi hazırlama"].includes(name))return result("Markete gitmeden","Sandviç için ekmek, peynir ve domates gerekiyor. Evde yalnızca domates var. Ayrıca süt almak istiyorsun.",["Evde olan ürünün kartını ayır.","Alınacak üç ürünü çiz veya yaz.","Listeyi kontrol et. Eksik ya da fazladan ürün var mı?"],["Ekmek","Sabun","Domates","Süt","Peynir","Kalem"],"Ekmek, peynir ve süt beklenir. Sıra serbesttir. İkinci turda evde yalnızca peynir olduğunu söyleyin. Yeni liste ekmek, domates ve süt olur.");
 if(["Kantin fiyat listesinden istediği ürünü bulma"].includes(name))return result("Kantin panosu","Örnek listeyi incele. Ayran 15 TL, simit 20 TL, su 8 TL.",["Suyu bul ve fiyatını göster.","20 TL yazan ürünün adını söyle veya kartını seç.","Bir ürün seç. Adını ve fiyatını birlikte göster."],["Su","15 TL","Ayran","20 TL","Simit","8 TL"],"Su 8 TL, simit 20 TL. Son seçimde listedeki üç doğru eşleşmeden herhangi birini kabul edin. Fiyat kartlarının yerini değiştirerek tekrar deneyin.");
 if(["100 TL altındaki alışverişte hesap makinesiyle para üstü bulma"].includes(name))return result("Hesap makinesiyle alışveriş","Hesap makinesini her alışverişten önce temizle. Ödediğin paradan ürün fiyatını çıkar.",["18 TL için 20 TL verdin. Kalanı bul.","36 TL için 50 TL verdin. Para üstünü göster.","47 TL için 60 TL verdin. Sonucu ürün fiyatına ekleyerek kontrol et."],["20 − 18","14 TL","50 − 36","13 TL","60 − 47","2 TL"],"Sırayla 2 TL, 14 TL ve 13 TL. Son kontrol 47 + 13 = 60. Tutarları doğru sırada girme ile sonucu okuma becerilerini ayrı izleyin. Sonuç kartlarını kontrol aşamasında verin.");
 if(/para üst|para üzer|para değişimi/.test(low))return result('Sınıf dükkânı','Bir silgi 6 TL, bir defter 12 TL, bir kalem 8 TL. Ödemeleri örnek para kartlarıyla yap.',
 ['Bir silgi alıp 10 TL verdin. Kaç TL geri alırsın?','Bir defter için 20 TL verdin. Para üstünü kartlarla göster.','Bir kalem ve bir silgi için 20 TL verdin. Kalan parayı bul.'],
 ['Silgi • 6 TL','Defter • 12 TL','Kalem • 8 TL','20 TL','10 TL','5 TL','2 TL','2 TL','1 TL','1 TL'],'Sırayla 4 TL, 8 TL ve 6 TL. Para üstü ile ürün bedelinin toplamını kontrol ettirin. Kartları her görevde yeniden kullanın.');
 if(/(eldeli|eldesiz|doğal sayılarla|iki basamaklı).*toplama/.test(low)&&!/(kesir|ondalık|çıkarma)/.test(low)){
   const carry=!low.includes('eldesiz')&&low.includes('eldeli'),pairs=carry?[[18,15],[26,17],[38,24]]:[[12,15],[21,36],[42,17]];
   return result('Onluk ve birlik atölyesi','Her sayıyı onluk ve birliklerine ayır. Önce birlikleri, sonra onlukları topla.',pairs.map(([a,b])=>a+' + '+b+' işlemini yap. Birlikleri nasıl grupladığını göster.'),['Onluk','Birlik',...pairs.flat().map(String)],pairs.map(([a,b])=>a+' + '+b+' = '+(a+b)).join(' • '));
 }
 if(/(tam saat|yarım saat|tam ve yarım saat)/.test(low)&&!/(süre|dakika hesabı)/.test(low)){
   const half=low.includes('yarım'),times=half?['08.30','12.30','16.30']:['08.00','12.00','16.00'];
   return result('Günüm ve saat','Hareketli bir saat modeli kullan. Karttaki saati kur ve uygun etkinliği seç.',times.map((s,i)=>['Okula giriş','Öğle yemeği','Oyun zamanı'][i]+' • '+s+' saatini modelde göster.'),[...times,'Okula giriş','Öğle yemeği','Oyun zamanı'],half?'Yelkovan 6 üzerinde, akrep sırasıyla 8 ile 9, 12 ile 1 ve 4 ile 5 arasında olmalı.':'Yelkovan 12 üzerinde, akrep sırasıyla 8, 12 ve 4 üzerinde olmalı.');
 }
 if(/(5n1k|okuduğunu anla|metinle ilgili sorular|metindeki olay|hikâye unsurları|öykü unsurları)/.test(low))return result('Öykü dedektifi','Salı sabahı Ekin okul bahçesinde bir kitap buldu. Kitabın sahibi onu arıyor olabilir diye düşündü. Kitabı iki eliyle taşıyarak kütüphaneye götürdü. Öğretmeni kitabı kayıp eşya rafına koydu.',
 ['Kitabı kim buldu? Ne buldu?','Kitap nerede ve ne zaman bulundu?','Ekin kitabı neden kütüphaneye götürdü? Nasıl taşıdı? Metinden ipucu göster.'],
 ['Kim?','Ne?','Nerede?','Ne zaman?','Neden?','Nasıl?'],'Ekin, bir kitap, okul bahçesi, salı sabahı, sahibinin arayabileceğini düşündüğü için, iki eliyle. Her soruyu ayrı değerlendirin.');
 if(/(hece sayısı|hecelerine ayır|heceleme|hece için bir işaret)/.test(low)){
   const word=name.split(' — ')[0],parts={'masa':'ma-sa','kedi':'ke-di','balık':'ba-lık','kalem':'ka-lem','kapı':'ka-pı','araba':'a-ra-ba','çorap':'ço-rap','elma':'el-ma','bardak':'bar-dak','bebek':'be-bek','salıncak':'sa-lın-cak','tavşan':'tav-şan','çiçek':'çi-çek','kitap':'ki-tap','sandalye':'san-dal-ye'};
   const words=[...new Set([Object.hasOwn(parts,word)?word:'kalem','araba','kitap','sandalye'])].slice(0,3);
   return result('Hece ritmi','Her hece için bir pul yerleştir veya bir kez ritim tut.',words.map(w=>w+' sözcüğünü hecelerine ayır. Kaç hece var?'),[...words,'●','●','●'],words.map(w=>parts[w]).join(' • '));
 }
 if(/(yardım iste|yardım sorusu|açıklama iste)/.test(low))return result('Takıldığım adımı anlatıyorum','Bir etkinlik yönergesinin son adımı eksik. Sözle, işaretle veya iletişim kartıyla yardım iste.',
 ['Bildiğin son adımı göster.','Hangi bölüm için yardıma ihtiyacın olduğunu belirt.','Açıklamayı aldıktan sonra bir sonraki adımı dene.'],
 ['Buraya kadar yaptım.','Yardım istiyorum.','Tekrar gösterir misin?','Biraz bekleyelim.','Şimdi deneyebilirim.','Tamamladım.'],'Öğrencinin kendine uygun iletişim biçimini kabul edin. Yardım talebini ve açıklamadan sonraki denemeyi ayrı kaydedin.');
 if(/(önce.*sonra|olay sırası|olayları.*sıra|sahneyi|sahne eksildi|sahneye bakarak|sahneyi seçeneklerden)/.test(low)&&!name.includes(' — '))return result('Önce, sonra, en son','Olay kartlarını karıştır. Anlatılan işi baştan sona sırala.', ['Başlangıç kartını seç.','İki kart arasına eksik adımı koy.','Kartları kullanarak işi anlat veya canlandır.'],['Filizi gözlemledim.','Toprağa tohum ektim.','Toprağı suladım.','Önce','Sonra','En son'],'Ekim, sulama, filizin gözlenmesi. Okuma desteği gerekiyorsa kartları seslendirin veya resimleyin.');
 const action=name.includes(' — ')?name.split(' — ').slice(1).join(' — '):name;
 const topic=name.includes(' — ')?name.split(' — ')[0]:t.tag;
 return result('Hedef basamaklarından taslak','Çalışma konusu • '+topic+'\nBugünkü beceri • '+action,
   steps.length?steps:['Örnekte yapacağın adımı göster veya seç.','Şu adımı kendi yolunla dene: '+action,'Aynı beceriyi farklı bir örnekle göster.'],
   steps.length?steps.map((s,i)=>(i+1)+'. adım • '+s):['Örneği incele','Sıra bende','Yardım istiyorum','Yeniden deniyorum','Kontrol ediyorum','Tamamladım'],
   'Hedefteki davranışın hangi ürün veya tepkiyle gösterileceğini belirleyin. Öğrenciye vermeden önce örnekleri, erişim araçlarını ve başarı ölçütünü uyarlayın.');
}
const krLessonSupports=[
 ['sequence','Görsel sıra şeridi','Görev numaralarını sıraya dizin. Öğrenci bitirdiği kartı ters çevirsin. Gerekiyorsa kartlara resim ekleyin.','Sıradaki kartı göster. Bitirince kartı çevir.',['▶ Başla','✓ Bitti']],
 ['focus','Tek adımda çalışma','Diğer satırları boş bir kâğıtla kapatın. Her seferinde bir adım açın. Öğrenciye ara isteme fırsatı verin.','Bir adım seç. Bitirince kutuyu işaretle.',['Bir adım daha','Ara istiyorum']],
 ['reading','Satır satır okuma','Bir satır takip kartı kullanın. Hedef bağımsız okuma değilse isteğe göre yönergeyi seslendirin. Okuma desteğini kayda geçirin.','Kartı okuduğun satırın altına koy. İstersen tekrar oku.',['Tekrar okuyacağım','Bu satırdayım']],
 ['objects','Somut nesneyle çalışma','Hedefe uygun gerçek nesneleri hazırlayın. Farklı bir örnekle model olun. Öğrencinin kendi denemesinde modeli kaldırın.','Malzemeyi seç. Önce nesneyle göster, sonra kontrol et.',['Malzemem','Denemem']],
 ['voice','İletişim kartları','Öğrencinin kullandığı işaret veya iletişim aracını kabul edin. Önce iki kart sunun. Mola istediğinde çalışmayı durdurun.','İstersen kartı göstererek neye ihtiyacın olduğunu anlatabilirsin.',[]],
 ['pairs','Şekil ve miktar eşleme','İki aynı kartı yan yana koyarak örnek olun. Sonra bir kartı ve iki seçeneği sunun. Yerleri değiştirip yeniden deneyin.','Aynı olan iki kartı yan yana koy.',[]],
 ['syllable','Hece birleştirme','Önce tek sözcüğün iki parçasını verin. Heceleri soldan sağa yan yana getirip okuyun. Sonra kartları karıştırın. Örnek sözcükler elma, masa ve kedi.','İki parçayı birleştir. Sözcüğü oku veya anlamını göster.',[]]
];
const krPracticeLevels=['Kolay','Orta','İleri'];
function krPracticeIndex(t){return [1,2].includes(+t.score)?0:[4,5].includes(+t.score)?2:1}
function krHomePractice(seed){
 const examples={
 'Çubuklarla çıkarma':'İki basamaklı sayıları onluk şeritler ve tek karelerle kurun. İlk işlemde çıkarılacak parçaları ayırın. Çocuğunuz kalanı göstersin ve parçaları yeniden birleştirerek kontrol etsin.',
 'Onluk ve birlik atölyesi':'İlk işlemdeki sayıları kâğıda çizin. Her onluk için bir çizgi, her birlik için bir nokta kullanın. Noktaları birlikte sayın. On nokta varsa çevresini çizip bir onlukla değiştirin.',
 'Sayıyı kur':'Bir sayı kartı seçin. Onlukları uzun çizgiler, birlikleri noktalarla gösterin. Çocuğunuzdan çizime uyan kartı bulmasını isteyin. Sonra rolleri değişin.',
 'Eşit gruplar':'Üç kâğıt tabak çizin. Her birine iki elma çizin. Her tabakta eşit sayıda elma olduğunu kontrol ettirin. Toplamı çizim üzerinden bulmasını isteyin.',
 'Paylaş ve grupla':'Altı çorap resmi çizin. İki çekmece resmi arasında eşit paylaştırın. Her çekmecede kaç çorap olduğunu ve eşitliği nasıl kontrol ettiğini sorun.',
 'Sınıf dükkânı':'Ürün kartlarını masaya koyun. Biriniz satıcı, diğeriniz müşteri olsun. İlk alışverişi canlandırın. Ücretle para üstünü birleştirince başlangıçtaki para elde ediliyor mu?',
 'Günüm ve saat':'Kâğıda bir saat çizin. Kartlardan birindeki saati akrep ve yelkovanla gösterin. Çocuğunuz aynı saati bulsun. O saatte evde neler yaptığınızı konuşun.',
 'Öykü dedektifi':'Metni birlikte inceleyin. Bir soruyu seçin. Çocuğunuz yanıtını söylesin veya göstersin. Yanıtı bulmasına yardım eden sözcüğün altını çizin.',
 'Hece ritmi':'Evdeki iki eşyanın adını sırayla söyleyin. Her hecede masaya bir kez dokunun. Çocuğunuz bir eşya seçsin, bu kez ritmi siz takip edin.',
 'Cümle tamircisi':'İlk cümleyi bir kâğıda geçirin. Çocuğunuzun düzeltmek istediği yeri göstermesini bekleyin. İki biçimi yan yana okuyun.',
 'Sözcük çiftleri':'İlk sözcük kartını ortaya koyun. Yanına uygun iki seçenekten birini seçmesini isteyin. Bulduğu çiftten bir sözcüğü günlük bir cümlede kullanın.',
 'Takıldığım adımı anlatıyorum':'Birlikte çanta hazırlayın. Yardım istemek için kullanacağı sözü veya işareti önceden seçin. İstediğinde yalnızca o adımda destek olun.',
 'Önce, sonra, en son':'Sofra hazırlığından üç adımı çizin. Kartları karıştırın. Çocuğunuz sıraya koysun. Farklı bir sıranın da işe yarayıp yaramayacağını birlikte deneyin.',
 'Ortak kule':'Birlikte kutulardan kule yapın. Sırayla bir kutu koyun. Sırasını nasıl belirttiğini gözleyin.',
 'Söz sende':'Birlikte sevdiğiniz bir etkinlik hakkında konuşun. Söz sırasını bir kartla belirtin. Konuşmak ya da işaret etmek için zaman tanıyın.'
 };
 return examples[seed.type]||'Aşağıdaki görevlerden birini seçin. Evde kullanabileceğiniz bir örnek belirleyin. İlk adımı gösterin, sonra çocuğunuzun kendi yöntemiyle denemesine fırsat verin.';
}
function krPracticeDraft(t){
 const seed=krLessonSeed(t);
 const examples={
 'Lavaboda adım adım':['Öğretmeninle ilk kartı seç. Islatma hareketini birlikte yap.','Kartlara bakarak sırayı tamamla. Hangi karttan sonra durulandığını göster.','Başka bir lavaboda malzemeleri bul. Aynı sırayı uygula ve eksik malzeme varsa bildir.'],
 'Sınıf dükkânı':['Bir silgi al. 6 TL’yi 10 TL’ye tamamlamak için önce 2 TL ekle. Geriye kaç TL eklemek kaldı?','Silgi için verdiğin para ile geri aldığını iki ayrı grupta göster. Fiyatı da ekleyip kontrol et.','20 TL ile iki kalem al. Kalan parayla bir silgi daha alabilir misin? Kartlarla göster.'],
 'Öykü dedektifi':['Kitabı bulan kişiyi seç. Ekin mi, öğretmeni mi? İlk cümleyi işaretle.','Kitabın bulunduğu yer ile götürüldüğü yeri sırayla göster.','Ekin kitabı bahçede bıraksaydı ne olabilirdi? Tahminini öyküdeki bir bilgiyle destekle.'],
 'Yardım mı, mola mı?':['Öğretmenin mola kartını kullansın. İstersen kendi mola işaretini göster.','Yardım ve mola kartlarını incele. Bir yönergeyi yeniden duymak için nasıl istekte bulunursun?','Başka bir etkinlikte mola istemeyi farklı bir kişiyle prova et. Sana uygun iletişim yolunu seç.'],
 'Bir kişilik sofra':['Önce tabağı bul. Öğretmeninle birlikte önüne yerleştir.','Eksik bir parçayı bulup sofrayı tamamla.','Karşı sandalyeye geç. Sağını ve solunu yeniden bulup orada bir kişilik sofra kur.'],
 'Markete gitmeden':['Evdeki ürünü göster. Domates kartını birlikte ayır.','Listedeki her ürünün kartını bul. Listeye girmeyen bir kartı göster.','Evde yalnızca peynir olsaydı hangi üç ürünü alırdın? Yeni bir liste hazırla.'],
 'Sayıyı kur':['Bir onluk demet hazırla. Yanına dört tek çubuk koy. Çubukları birlikte say.','23 sayısının onluklarını ve birliklerini ayrı ayrı göster.','23 sayısına bir demet daha ekle. Hangi basamak değişti? Yeni sayıyı göster.'],
 'Eşini bul':['Bir çizgili çorap al. Çizgili ve düz çorap arasından eşini seç.','Karışık çoraplardan bir çift oluştur. Benzerliğini göster.','Bir çorabı ayır. Kalanları eşleştir ve eşi eksik olanı göster.'],
 'Cümle tamircisi':['İlk cümlede kuş sözcüğü için K veya k harfini seç. Cümlenin sonunu göster.','Bir cümleyi düzelt. Baş harfini ve son işaretini daire içine al.','Bugün yaptığın bir işi anlatan yeni bir cümle yaz. Baş harfini ve son işaretini denetle.']
 };
 const keys={
 'Sınıf dükkânı':['İlk 2 TL’den sonra 2 TL daha gerekir.','6 TL ve 4 TL birlikte 10 TL eder.','İki kalem 16 TL tutar. Kalan 4 TL silgiye yetmez.'],
 'Öykü dedektifi':['Ekin.','Okul bahçesi ve kütüphane.','Metne dayanan farklı tahminleri kabul edin.'],
 'Sayıyı kur':['14 çubuk.','2 onluk, 3 birlik.','33 olur. Onluk sayısı bir artar.'],
 'Markete gitmeden':['Domates.','Ekmek, peynir, süt.','Ekmek, domates, süt.']
 };
 const practice=examples[seed.type]||['İlk görevi birlikte incele. Öğretmenin bir örnek göstersin. İlk adımı sen dene.','Bir görevi seç ve dene. Bitirince yaptığını yönergeyle karşılaştır.','Öğretmeninle farklı bir örnek veya ortam seç. Aynı beceriyi orada uygula. Neyi değiştirdiğini göster.'];
 return {...seed,home:krHomePractice(seed),method:t.method||'',material:t.mat||'',criterion:t.desc||'',level:krPracticeIndex(t),practice:[...practice],notes:[...(keys[seed.type]||['Modelden sonra öğrencinin katıldığı ilk adımı kaydedin.','İlk denemede ne kadar destek gerektiğini kaydedin.','Değişen koşulu ve bağımsız yapılan adımı kaydedin.'])]};
}
function krLessonParts(t,d){
 const v=d.practice?d:krPracticeDraft(t),level=v.level,caption='Uygulama düzeyi • '+krPracticeLevels[level];
 const stage=['Birlikte deneyelim','Sıra sende','Yeni bir durumda dene'][level];
 const instruction=['Önce model olun. Bir seferde tek görev sunun. Kalan görevleri sonraki oturumlara ayırabilirsiniz.','Öğrenciye ilk deneme için zaman tanıyın. Gerekiyorsa en az ipucuyla destekleyin.','Önce tanıdık görevleri, ardından yeni uygulamayı sunun. Erişim araçlarını koruyun.'][level];
 const aids=krLessonSupports.filter(([key])=>d.supports?.[key]);
 const enabled=k=>!!d.supports?.[k];
 const lines=v=>v.split(/\r?\n/).map(l=>l.trim()).filter(Boolean);
 const tasks=lines(d.tasks),cards=lines(d.cards);
 const p=v=>'<p>'+escR(v)+'</p>',head=v=>'<h2>'+escR(v)+'</h2>';
 const table=(headers,rows)=>'<table style="border-collapse:collapse;width:100%"><tbody>'+[headers,...rows].map((r,i)=>'<tr>'+r.map(v=>'<'+(i?'td':'th')+' style="border:1px solid #61787a;padding:10px;vertical-align:top">'+escR(v)+'</'+(i?'td':'th')+'>').join('')+'</tr>').join('')+'</tbody></table>';
 const title=p('Hedef • '+t.name);
 const splitSteps=s=>(enabled('focus')||enabled('reading'))?s.split(/(?<=[.!?])(?<!\d\.)\s+(?=[A-ZÇĞİÖŞÜ0-9])/u):[s];
 const body=lines(d.context).map(p).join('');
 const guidance=aids.length?head('Seçilen destekler')+aids.map(a=>p(a[1]+' • '+a[2])).join(''):'';
 const student=aids.map(a=>p(a[3])).join('')+lines(d.context).flatMap(splitSteps).map(p).join('');
 const strip=enabled('sequence')?head('Çalışma sıram')+p(['Başla',...tasks.map((_,i)=>'□ '+(i+1)),'Bitti'].join(' → ')):'';
 const observe=aids.length?head('Destek takibi')+aids.map(a=>p(a[1]+'   □ Kullanıldı   □ Kullanılmadı')).join('')+p('Erişim aracını ve yanıt için verilen ipucunu ayrı yazın. Hangi adımda ne değişti? ____________________'):'';
 const extra=[...aids.flatMap(a=>a[4]),...[['Örneğe bak','Birlikte dene'],['Kendim deniyorum','Kontrol ediyorum'],['Yeni örnek','Ne değişti?']][level]];
 const activity=head(stage)+splitSteps(v.practice[level]).map(p).join('');
 if(enabled('sequence'))tasks.forEach((_,i)=>extra.push('Görev '+(i+1)));
 const supportCards=extra.length?head('Destek kartları')+table(['Kart','Kart'],Array.from({length:Math.ceil(extra.length/2)},(_,i)=>[extra[i*2],extra[i*2+1]||''])):'';
 const tileSet=(label,rows)=>head(label)+'<table style="width:100%;border-collapse:collapse"><tbody>'+rows.map(row=>'<tr>'+row.map(([icon,word],i)=>'<td style="width:50%;border:1px dashed #46566d;padding:14px;text-align:center;background:'+(i?'#fff3d9':'#e1f6f1')+';color:#163957"><strong style="display:block;font-size:26px;letter-spacing:2px">'+escR(icon)+'</strong><br>'+escR(word)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
 const visual=(enabled('voice')?tileSet('Ne istiyorum?',[[['Ⅱ','Mola istiyorum'],['?','Yardım istiyorum']],[['↻','Bir daha göster'],['✓','Bitirdim']]]):'')+
 (enabled('pairs')?tileSet('Eşini bul',[[['●','Bir daire'],['▲ ▲','İki üçgen']],[['■ ■ ■','Üç kare'],['●','Bir daire']],[['▲ ▲','İki üçgen'],['■ ■ ■','Üç kare']]]):'')+
 (enabled('syllable')?tileSet('Sözcüğü tamamla',[[['el',''],['di','']],[['ke',''],['sa','']],[['ma',''],['ma','']]]):'');
 const materials=Array.from({length:Math.ceil(cards.length/2)},(_,i)=>[cards[i*2],cards[i*2+1]||'']);
 const docs=[
 ['Etkinlik planı','Etkinlik',title+p('Başlangıç • '+t.score+'/5')+p(d.criterion)+head('Hazırlık')+p(d.material)+p(d.method)+guidance+head('Uygulama')+body+p(caption)+p(instruction)+(level<2?activity:'')+tasks.map((s,i)=>p((i+1)+'. '+s)).join('')+(level===2?activity:'')+head('Öğretmene özel • Kontrol notu')+p(d.answer)+p('Ek çalışma • '+v.notes[level])+p('Kapanış • Öğrencinin kendi başına yaptığı adımı belirtin. Bir sonraki deneme için tek bir değişiklik seçin.')],
 ['Öğrenci çalışma kâğıdı','Calisma',strip+student+(level<2?activity:'')+p('Yanıtını yazabilir, çizebilir, işaret edebilir veya gösterebilirsin.')+tasks.map((s,i)=>(enabled('focus')||enabled('reading')?head('Görev '+(i+1))+splitSteps(s).map(v=>p((enabled('focus')?'□ ':'')+v)).join(''):head((i+1)+'. '+s))+p('__________________________________________')+p('__________________________________________')).join('')+(level===2?activity+p('__________________________________________'):'')+head('Bugün nasıl çalıştım?')+p('□ Kendim denedim     □ Yardım aldım     □ Bir daha denemek istiyorum')],
 ['Kesme ve eşleme kartları','Kartlar',p('Kartları çizgilerden ayırın. Gerektiğinde gerçek nesne veya görselle birlikte kullanın.')+table(['Kart','Kart'],materials)+supportCards+visual],
 ['Hedef değerlendirme formu','Degerlendirme',title+p(caption)+p('Ek çalışma • '+v.practice[level])+p('Model gösterilen denemeyi bağımsız başarıya katmayın.')+p('Tarih _____________    Ortam _____________    Uygulayan _____________')+p(d.criterion)+observe+head('Gözlem kaydı')+p('Her fırsatta bir sonuç işaretleyin. Uygulanmayan satırları boş bırakın. Gerektiğinde yeni sayfa kullanın.')+table(['Fırsat','Bağımsız doğru','İpucuyla doğru','Diğer tepki','İpucu / not'],Array.from({length:5},(_,i)=>[String(i+1),'□','□','□','________']))+p('Toplam fırsat ____   Bağımsız doğru ____   İpucuyla doğru ____')+p('Ürün, süre veya sıklık ölçümü için gözlem ve birim ________________________')+p('Sonraki adım ______________________   İzleme tarihi ______________')]];
 const homeLevel=['Önce bir örnek gösterin. Sonra ilk adımı birlikte deneyin.','İlk denemede bekleyin. İhtiyaç duyarsa tek bir ipucu verin.','Aynı beceriyi farklı bir nesne veya ortamla denemesini isteyin.'][level];
 docs.push(['Aile çalışması','Aile',title+head('Evde birlikte • 5 dakika')+p(d.home?.trim()||krHomePractice(v))+p(homeLevel)+head('Bir görev seçin')+p('Kart gereken görevlerde öğretmenin verdiği kesme ve eşleme kartlarını kullanın.')+body+tasks.map((x,i)=>p((i+1)+'. '+x)).join('')+guidance+head('Çocuğunuzun seçimine yer açın')+p('Yanıtı sözle, çizerek veya işaretle verebilir. Yorulursa ara verin. “Bu adımı kendi başına yaptın.” gibi somut bir geri bildirim verin.')+head('Öğretmene kısa not')+p('Her denemede uygun kutuyu işaretleyin. Denemediğiniz satırı boş bırakın.')+table(['Tarih','Kendi yaptı','Destekle yaptı','Henüz yapmadı'],[['________','□','□','□'],['________','□','□','□']])+p('En rahat yaptığı adım __________________________')+p('İşe yarayan destek veya sorumuz __________________________')]);
 return docs.map(([title,file,content])=>({title,file,html:'<h1>'+title+'</h1>'+content}));
}
function krLessonPanel(ctx){
 const panel=document.getElementById('krLesson');
 if(!panel)return;
 panel.replaceChildren();panel.hidden=ctx.pType!=='BEP'||!ctx.targets.length;
 if(panel.hidden)return;
 const make=(tag,value='')=>{const e=document.createElement(tag);e.textContent=value;return e};
 const button=(label,fn)=>{const b=make('button',label);b.type='button';b.className='btn';b.onclick=fn;return b};
 const select=make('select'),kind=make('select'),edit=make('details'),preview=make('div'),status=make('p'),info=make('p'),actions=make('div');
 status.setAttribute('role','status');actions.className='actions';
 select.style.width=kind.style.width='100%';select.setAttribute('aria-label','Uygulama hedefi');kind.setAttribute('aria-label','Belge türü');
 ctx.targets.forEach((t,i)=>select.add(new Option((i+1)+'. '+t.name,i)));
 const drafts=new Map(),current=()=>ctx.targets[+select.value];
 function draft(){
   const t=current();if(!drafts.has(t))drafts.set(t,krPracticeDraft(t));
   return drafts.get(t);
 }
 const parts=()=>krLessonParts(current(),draft());
 parts().forEach((d,i)=>kind.add(new Option(d.title,i)));
 const fields={};
 edit.append(make('summary','İçeriği öğrenciye göre düzenle'));
 for(const [key,label] of Object.entries({home:'Aile çalışması • Evde uygulama',context:'Öğrenci yönergesi ve örnek',tasks:'Görevler • Her satıra bir görev',cards:'Kartlar • Her satıra bir kart',method:'Öğretim yöntemi',material:'Malzeme ve erişim araçları',criterion:'Hedef ve ölçüt',answer:'Öğretmen kontrol notu veya cevaplar'})){
   const wrap=make('label',label),field=make('textarea');field.rows=key==='cards'?5:3;field.maxLength=2500;field.style.cssText='width:100%;box-sizing:border-box;display:block;font:inherit;margin:4px 0 10px';
   field.oninput=()=>{draft()[key]=field.value;draw()};wrap.append(field);edit.append(wrap);fields[key]=field;
 }
 const supports=make('fieldset'),checks={};
 supports.style.cssText='display:flex;flex-wrap:wrap;gap:8px 18px;border:1px solid #b4aac9;border-radius:10px;min-width:0;margin:10px 0;padding:10px';
 supports.append(make('legend','Bu hedef için öğrenme destekleri'));
 for(const [key,label] of krLessonSupports){
   const wrap=make('label'),box=make('input');box.type='checkbox';box.style.cssText='width:auto;margin:0 7px 0 0';
   wrap.style.cssText='display:flex;align-items:center;min-height:36px;cursor:pointer';
   box.onchange=()=>{const d=draft();d.supports={...d.supports,[key]:box.checked};draw()};
   wrap.style.cssText+=';background:#edf7f6;color:#134a50;border:1px solid #9ccfc7;border-radius:10px;padding:7px 11px';wrap.append(box,make('span',label));supports.append(wrap);checks[key]=box;
 }
 const levelBox=make('label','Uygulama düzeyi'),levelSelect=make('select');
 levelSelect.style.cssText='display:block;width:100%;margin:5px 0 10px';
 krPracticeLevels.forEach((v,i)=>levelSelect.add(new Option(v,i)));
 levelBox.append(levelSelect);
 levelSelect.onchange=()=>{draft().level=Number(levelSelect.value);load()};
 const prompts={};
 for(const [key,label] of [['practice','Seçilen düzey için ek çalışma'],['notes','Ek çalışma için öğretmen notu veya cevap']]){
  const wrap=make('label',label),field=make('textarea');field.rows=3;field.maxLength=1500;field.style.cssText='width:100%;display:block;font:inherit;box-sizing:border-box';
  field.oninput=()=>{const d=draft();d[key][d.level]=field.value;draw()};wrap.append(field);edit.append(wrap);prompts[key]=field;
 }
 const chosen=()=>parts()[+kind.value];
 function draw(){preview.innerHTML=chosen().html;status.textContent=''}
 function load(){
   const d=draft();
   for(const key of Object.keys(checks))checks[key].checked=!!d.supports?.[key];
   levelSelect.value=String(d.level);
   for(const key of Object.keys(prompts))prompts[key].value=d[key][d.level];
   info.textContent=d.type+' • Başlangıç '+current().score+'/5 • Öneri: '+krPracticeLevels[krPracticeIndex(current())]+'. Düzey seçimi puanı değiştirmez. Paylaşmadan önce örnekleri ve cevapları kontrol edin. Düzenlemeler yalnızca bu taslak açıkken korunur.';
   for(const key of Object.keys(fields))fields[key].value=d[key];draw();
 }
 function output(mode){
   if(lastCtx!==ctx||!panel.isConnected)return;
   try{
    const d=chosen(),D=window.KR_DOCX;
    if(!D)throw Error('Belge aracı yüklenmedi.');
    const group=mode==='zip'?ctx.targets:[current()];
    for(const t of group){
      const v=drafts.get(t)||krPracticeDraft(t);
      if(!v.practice[v.level].trim())throw Error((ctx.targets.indexOf(t)+1)+'. hedefin ek çalışmasını doldurun.');
      if(!v.context.trim()||!v.tasks.trim()||!v.cards.trim()||(drafts.has(t)&&!v.criterion.trim()))throw Error((ctx.targets.indexOf(t)+1)+'. hedefin yönerge, görev, kart ve ölçüt alanlarını kontrol edin.');
    }
    if(mode==='print')D.exportPdf(d.title,d.html);
    else if(mode==='word')D.downloadHtmlAsDocx('Hedef-'+(1+Number(select.value))+'-'+d.file+'.docx',d.title,d.html);
    else{
      const files=[];
      ctx.targets.forEach((t,i)=>{
        const values=drafts.get(t)||krPracticeDraft(t);
        for(const part of krLessonParts(t,values))files.push({name:'Hedef-'+String(i+1).padStart(2,'0')+'/'+part.file+'.docx',data:D.buildDocxUint8Array(part.title,part.html)});
      });
      const url=URL.createObjectURL(new Blob([D.makeZip(files)],{type:'application/zip'})),a=make('a');
      a.href=url;a.download='BEP-Uygulama.zip';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);
      status.textContent=files.length+' belge hazırlandı. Aileye ev çalışmasını ve gerekiyorsa kartları verin. Öğretmen belgelerini ayrı tutun.';
    }
   }catch(e){status.textContent='Belge hazırlanamadı. '+e.message}
 }
 select.onchange=load;kind.onchange=draw;
 actions.append(button('Word indir',()=>output('word')),button('Yazdır / PDF',()=>output('print')),button('Tüm hedefleri ZIP indir',()=>output('zip')));
 preview.style.cssText='background:white;color:#203447;padding:12px;border-radius:10px;overflow:auto;max-height:400px;margin-top:10px';
 panel.append(make('summary','Akıllı Materyal Atölyesi • Hedef başına 5 belge'),select,info,levelBox,supports,edit,kind,actions,status,preview);
 load();
}
function krSupportLine(score){
  return ['',
    'İlk çalışma · Beceriyi tek adıma indirin. Modelden sonra öğrencinin katıldığı adımı ve kullandığı desteği kaydedin.',
    'İlk çalışma · Bir örneği birlikte tamamlayın. İkinci örnekte model sunmadan önce bekleyin ve gereken en az desteği kaydedin.',
    'İlk çalışma · Aynı güçlükte iki yeni örnek sunun. İlkinde ipucunu geciktirin, ikincisinde bağımsız yanıtı gözleyin.',
    'Genelleme · Alışılmış materyalle ve farklı bir materyalle birer uygulama yapın. Bağımsız tamamlanan adımları karşılaştırın.',
    'Kalıcılık · Bir hafta sonra farklı bir doğal ortamda yeniden gözleyin. Bağımsız uygulama sürüyorsa rutin izlemeye alın.'
  ][score];
}
function krMeasureOptions(score){
 const options=[
  ['Modelle katılım','2 ayrı oturumun her birinde 5 fırsatın en az 3’ünde modellenen adımı tamamlar.','Adım analizi ve model desteği kayıt çizelgesi'],
  ['İpucunu azaltma','2 ayrı oturumun her birinde 5 fırsatın en az 4’ünde en fazla bir sözel ipucuyla doğru yanıt verir.','Deneme çizelgesi ve ipucu kaydı'],
  ['Bağımsız uygulama','3 ardışık oturumun her birinde 5 fırsatın en az 4’ünde bağımsız olarak doğru uygular.','Bağımsız doğru yanıt çizelgesi'],
  ['Genelleme','2 farklı ortamın her birinde 5 fırsatın en az 4’ünde bağımsız olarak doğru uygular.','Ortam bazında doğrudan gözlem formu'],
  ['Kalıcılık','Öğretimden 7 ve 14 gün sonra yapılan iki yoklamanın her birinde 5 fırsatın en az 4’ünde bağımsız olarak doğru uygular.','Gecikmeli yoklama çizelgesi']
 ];
 return [options[score-1],...options.filter((_,i)=>i!==score-1)];
}
function krMeasurePicker(score,name,fields){
 const panel=document.createElement('details'),title=document.createElement('summary');
 const select=document.createElement('select'),preview=document.createElement('p'),apply=document.createElement('button');
 const options=krMeasureOptions(score);
 panel.style.cssText='background:#f1f8f7;color:#174843;padding:10px;border-radius:10px;margin:8px 0';
 title.textContent=score+'/5 için öneri · '+options[0][0];title.style.cursor='pointer';
 select.setAttribute('aria-label',name+' için ölçüt örneği');
 select.style.cssText='max-width:100%;width:100%;margin-top:10px;min-height:42px';
 options.forEach(([label],i)=>select.add(new Option(label,String(i))));
 preview.setAttribute('aria-live','polite');
 select.onchange=()=>{const [,criterion,tool]=options[select.selectedIndex];preview.textContent=criterion+' '+tool+'.'};
 select.onchange();
 apply.type='button';apply.className='btn';apply.textContent='Ölçütü ve yöntemi uygula';
 apply.onclick=()=>{
   const [,criterion,tool]=options[select.selectedIndex];
   if([['criterion',criterion],['tool',tool]].some(([k,v])=>fields[k].value.trim()&&fields[k].value!==v)&&!confirm('Mevcut ölçüt ve değerlendirme yöntemi değiştirilsin mi?'))return;
   fields.criterion.value=criterion;fields.tool.value=tool;
   for(const input of Object.values(fields))input.dispatchEvent(new Event('input',{bubbles:true}));
   panel.open=false;fields.criterion.focus();
 };
 panel.append(title,select,preview,apply);
 return panel;
}
function krRank(rows,points,focus){
  const result=[],used=new Set(),order=focus==='independent'?[3,2,1]:[1,2,3];
  const pool=rows.flatMap((item,i)=>{
    if(!order.includes(points[i]))return [];
    const parent=item[2]?.match(/^Üst hedef · (.*?)\. Örnek ölçüt/);
    const context=item[1].split(' — ');
    const group=context.length>1?context[0]:parent?parent[1]:item[1];
    return [{i,score:points[i],group,name:item[1]}];
  });
  pool.sort((a,b)=>order.indexOf(a.score)-order.indexOf(b.score)||a.i-b.i);
  for(const r of pool){
    if(used.has(r.group))continue;
    used.add(r.group);result.push(r);
    if(result.length===3)break;
  }
  return result;
}
function focusPlanField(field){
 field.dispatchEvent(new CustomEvent('kr:reveal-field',{bubbles:true}));
 field.focus();
}
function krQuality(targets,evidence,from,to,year,today){
 const e=evidence||{},out=[];
 const add=(field,issue,fix,stop=false)=>out.push({field,issue,fix,stop});
 const val=k=>String(e[k]??'').trim();
 const valid=d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
 if(!valid(from)||!valid(to)||from>to)add(!valid(from)?'bepStart':'bepEnd','Plan tarihleri geçersiz','Başlangıç ve bitişi girin. Bitiş başlangıçtan önce olamaz.',true);
 const years=String(year).match(/^(\d{4})\s*[-–/]\s*(\d{4})$/);
 if(years&&valid(from)&&valid(to)&&(+years[2]!==+years[1]+1||+from.slice(0,4)<+years[1]||+to.slice(0,4)>+years[2]))add('bepYear','Eğitim yılı ve plan tarihleri uyuşmayabilir','Yıl bilgisini ve tarihleri karşılaştırın.');
 const date=val('bepObsDate');
 if(!date)add('bepObsDate','Gözlem tarihi eksik','Başlangıç performansını hangi gün gözlediğinizi belirtin.');
 else if(!valid(date)||date>today)add('bepObsDate','Gözlem tarihi geçersiz veya gelecekte','Gerçekleşen gözlemin tarihini girin.',true);
 else if(valid(to)&&date>to)add('bepObsDate','Gözlem plan bitişinden sonra','Bu ölçümün hangi döneme ait olduğunu kontrol edin.');
 const a=val('bepCorrectCount'),b=val('bepTrialCount');
 if((a||b)&&(!/^\d+$/.test(a)||!/^\d+$/.test(b)||+a>+b||+b<1||!Number.isSafeInteger(+b)))add('bepCorrectCount','Doğru ve deneme sayısı tutarsız','İki alanı birlikte doldurun. Doğru sayısı 0 ile toplam deneme sayısı arasında olmalı.',true);
 const note=val('bepObsNote');
 if(!note&&!b)add('bepObsNote','Başlangıç performansı açıklanmamış','Öğrencinin hangi koşulda neyi yapabildiğini yazın. Örneğin beş sorunun üçünü görsel ipucuyla çözdü.');
 else if(/^(iyi|orta|zayıf|başarılı|yetersiz|yapamıyor|yapıyor|geliştirilmeli|destek gerekli)[.! ]*$/i.test(note.toLocaleLowerCase('tr')))add('bepObsNote','Gözlem notu genel bir yargı içeriyor','Gözlenen davranışı, bağımsız yaptığı kısmı ve ihtiyaç duyduğu desteği belirtin.');
 if(!val('bepObsTool'))add('bepObsTool','Ölçme aracı belirtilmemiş','Kullanılan gözlem veya kayıt yöntemini seçin.');
 const level=val('bepIndepLevel'),prompt=val('bepPromptNeed');
 if(!level)add('bepIndepLevel','Bağımsızlık bilgisi eksik','Öğrencinin görevi hangi destekle gerçekleştirdiğini seçin.');
 if((level==='Tam Bağımsız'&&prompt&&prompt!=='İpucu Gerektirmiyor')||(level==='Destekle Uyguluyor'&&prompt==='İpucu Gerektirmiyor'))add('bepPromptNeed','Bağımsızlık ve ipucu kayıtlarını karşılaştırın','İki alanın aynı gözlemi anlattığını kontrol edin.');
 if(!targets.length)add('skillList','Seçili hedef yok','Puan özeti oluşturabilirsiniz. BEP için ölçülen bir beceriyi hedef olarak işaretleyin.');
 const seen=new Set();
 for(const [i,t] of targets.entries()){
   const name=String(t.name||'').trim(),key=name.toLocaleLowerCase('tr').replace(/\s+/g,' ');
   const text=String(t.desc||'').split(' · Değerlendirme · ')[0].replace(/^Başarı ölçütü · /,'').split('Örnek ölçüt · ').at(-1).toLocaleLowerCase('tr');
   const title=(i+1)+'. hedef · '+name.slice(0,95);
   if(!name||!text.trim())add('skillList',title,'Hedef ve açıklamasını tamamlayın.');
   else if(!/(%\s*\d+|\d+\s*%|\d+\s*\/\s*\d+|(?:\d+|iki|üç|dört|beş)\s*(?:ayrı |farklı |ardışık )?(?:oturum|deneme|fırsat|uygulama|ürün|çalışma|dakika|saniye|gün|kez|örnek)|rubrik|başarı ölçütü|en az \d+)/u.test(text))add('skillList',title,'Açık bir başarı ölçütü saptanamadı. Süreyi, başarı oranını veya ürün değerlendirme ölçütünü kontrol edin.');
   if(seen.has(key))add('skillList',title,'Aynı hedef tekrar seçilmiş. Ayrı izlenmesi gerekip gerekmediğini kontrol edin.');
   seen.add(key);
 }
 return out;
}
function krCheckQuality(){
 const box=document.getElementById('krQualityOut');
 if(!box||typeEl.value!=='BEP')return true;
 box.replaceChildren();
 const get=id=>document.getElementById(id).value.trim();
 const targets=currentItems.flatMap((r,i)=>selectedTargets[i]&&scores[i]?[{name:r[1],desc:customGoal(r,i,goalRules)}]:[]);
 const checks=krQuality(targets,readEvidence(),get('bepStart'),get('bepEnd'),get('bepYear'),new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul'}).format(new Date()));
 const errors=checks.filter(v=>v.stop).length;
 const title=document.createElement('strong');
 title.textContent=checks.length?errors+' veri hatası · '+(checks.length-errors)+' öğretmen kontrolü':'Otomatik kontrollerde uyarı bulunmadı. Son değerlendirmeyi BEP birimi yapar.';
 box.append(title);
 for(const v of checks.sort((a,b)=>Number(b.stop)-Number(a.stop))){
  const p=document.createElement('p'),btn=document.createElement('button');
  p.style.cssText='border-left:3px solid '+(v.stop?'#b32936':'#aa690a')+';padding:7px 12px;margin:6px 0';
  p.textContent=v.issue+' — '+v.fix+' ';
  btn.type='button';btn.className='btn';btn.textContent='Alana git';
  btn.onclick=()=>{
    const node=document.getElementById(v.field);
    if(!node)return;
    node.dispatchEvent(new CustomEvent('kr:reveal-field',{bubbles:true}));
    for(let a=node;a;a=a.parentElement)if(a.tagName==='DETAILS')a.open=true;
    if(v.field==='skillList')node.tabIndex=-1;
    node.focus();node.scrollIntoView({block:'center'});
  };
  p.append(btn);box.append(p);
 }
 if(errors)box.scrollIntoView({block:'center'});
 return !errors;
}
function krClearQuality(){
 const panel=document.getElementById('krQuality');
 if(panel){panel.hidden=typeEl.value!=='BEP';document.getElementById('krQualityOut').replaceChildren()}
}
document.getElementById('krQualityRun')?.addEventListener('click',krCheckQuality);
document.getElementById('buildBepBtn').addEventListener('click',ev=>{
 if(!krCheckQuality())ev.stopImmediatePropagation();
},true);
document.addEventListener('input',e=>{
 if(evidenceFields.includes(e.target.id)||['bepStart','bepEnd','bepYear'].includes(e.target.id))krClearQuality();
});
function krAdvice(){
 const root=document.getElementById('krAdvice');
 if(!root)return;
 const out=document.getElementById('krSuggestions'),focus=document.getElementById('krFocus');
 root.hidden=typeEl.value!=='BEP';
 out.replaceChildren();
 if(root.hidden)return;
 const make=(tag,label)=>{const el=document.createElement(tag);el.textContent=label;return el};
 const button=(label,fn)=>{const b=make('button',label);b.className='btn';b.type='button';b.onclick=fn;return b};
 const measured=scores.filter(Boolean).length,maintenance=scores.filter(s=>s>=4).length;
 const picks=krRank(currentItems,scores,focus.value);
 const note=make('p',measured?'Ölçülen '+measured+' beceri · '+maintenance+' genelleme veya kalıcılık adayı · '+selectedTargets.filter(Boolean).length+' seçili hedef':'Beceri puanlarını girdikçe burada gerekçeli öneriler görünür.');
 note.setAttribute('role','status');out.append(note);
 if(!measured)return;
 if(maintenance){
   const follow=make('details','');
   follow.append(make('summary','Genelleme ve kalıcılık önerileri ('+maintenance+')'));
   scores.forEach((score,i)=>{
     if(score!==4&&score!==5)return;
     const [label,example]=krMeasureOptions(score)[0];
     follow.append(make('p',currentItems[i][1]+' · '+score+'/5 · '+label+' — '+example));
   });
   out.append(follow);
 }
 if(!picks.length){
   out.append(make('p','Ölçülen beceriler 4–5 puanda. Yeni edinim hedefi önermiyoruz. Farklı araç veya ortamda kullanımı ve bir hafta sonra kalıcılığı kontrol edin.'));return;
 }
 out.append(make('p','Seçili dersin tüm puanları kullanılır. Her üst hedef veya uygulama konusundan bir örnek seçilir. Eşit puanda liste sırası kullanılır. Önerileri gözlem ve öğrenci öncelikleriyle karşılaştırın.'));
 const list=make('div','');list.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:8px';
 const checks=[];
 for(const pick of picks){
   const card=make('div','');card.style.cssText='background:white;padding:12px;border:1px solid #d7e3e5;border-radius:10px;overflow-wrap:anywhere';
   const label=make('label',''),check=document.createElement('input');check.type='checkbox';check.checked=true;check.style.width='auto';
   label.append(check,document.createTextNode(' '+pick.name));checks.push(check);
   card.append(label,make('p',pick.score+'/5 · '+['','Yoğun destekle başlama','Model desteğini azaltma','İpucundan bağımsızlığa geçiş'][pick.score]),make('p',krSupportLine(pick.score)));
   card.append(make('p','Ölçüt örneği · '+krMeasureOptions(pick.score)[0][1]));
   list.append(card);
 }
 out.append(list);
 const actions=make('div','');actions.className='actions';
 function apply(only){
   const ids=picks.filter((r,i)=>checks[i].checked).map(r=>r.i);
   if(!ids.length){note.textContent='Önerilerden en az birini işaretleyin.';return}
   const next=scores.map((v,i)=>!!v&&(ids.includes(i)||(!only&&selectedTargets[i])));
   const removed=selectedTargets.filter((v,i)=>v&&!next[i]).length;
   if(removed&&!confirm(removed+' hedefin işareti kaldırılacak. Ölçüm puanları korunacak. Yalnızca işaretlediğiniz önerilerle devam edilsin mi?'))return;
   selectedTargets=next;renderSkills();onDraftChange(true);
   if(only)document.getElementById('buildBepBtn').click();
 }
 actions.append(button('Seçtiklerime ekle',()=>apply(false)),button('Yalnız bu önerilerle taslak oluştur',()=>apply(true)));
 out.append(actions);
}
document.getElementById('krFocus')?.addEventListener('change',krAdvice);

function renderSkills(){
  if(selectedTargets.length!==scores.length) selectedTargets=scores.map(n=>n>0&&n<=3);
  krAdvice();krClearQuality();
  document.getElementById('bepProgress').textContent=scores.filter(Boolean).length+' / '+currentItems.length+' ölçüm · '+selectedTargets.filter(Boolean).length+' hedef';
  if(document.getElementById('resultSec')) document.getElementById('resultSec').hidden=true;
  const q=(searchEl?searchEl.value.trim().toLocaleLowerCase('tr'):'');
  const gVal=gradeEl.value, aVal=areaEl.value;
  skillList.innerHTML='';
  let shown=0;
  currentItems.forEach((item,i)=>{
    const code=makeTymmCode(gVal, aVal, i, item[0], item[1]);
    const hay=(code+' '+item[0]+' '+item[1]+' '+item[2]).toLocaleLowerCase('tr');
    if(q && !hay.includes(q)) return;
    shown++;
    const row=document.createElement('div');
    row.className='skill-row';
    const sc=scores[i]||0;
    row.innerHTML='<div class="skill-text"><span class="skill-tag" style="background:#eef0ff;color:#251d5c;margin-right:6px">'+code+'</span><span class="skill-tag">'+item[0]+'</span><strong>'+(i+1)+'. '+item[1]+'</strong><span>'+item[2]+'</span></div><div class="score-btns" role="group" aria-label="'+item[1]+' puanı">'+[1,2,3,4,5].map(n=>'<button type="button" class="sc-btn" data-i="'+i+'" data-v="'+n+'" aria-pressed="'+(sc===n?'true':'false')+'">'+n+'</button>').join('')+'</div>';
    const ref=window.KR_TYMM?.reference?.(gradeEl.value,areaEl.value,item[1]);
    if(ref){
      const a=document.createElement('a');a.href=ref.url;a.target='_blank';a.rel='noopener';a.textContent='İlgili program kaynağı ↗';
      if(ref.relation==='related'){
        const note=document.createElement('small');
        note.textContent='Yerel hedef · '+ref.scope+' · Kaynak bağlantısı doğrudan kazanım eşleşmesini doğrulamaz.';
        note.style.display='block';
        row.querySelector('.skill-text').append(note);
      }
      row.querySelector('.skill-tag').replaceChildren(a);
    }
    const fallbackUrl=window.KR_TYMM?.courseUrl?.(gVal,aVal)||'https://tymm.meb.gov.tr/';
    const target=document.createElement('button');target.type='button';target.textContent='Dönem izlemi';
    target.onclick=()=>window.dispatchEvent(new CustomEvent('kr-target',{detail:{topic:gVal+' / '+aVal+' / '+item[1],ref:ref?.code||'',url:ref?.url||fallbackUrl}}));
    const text=row.querySelector('.skill-text');
    if(!ref){const source=document.createElement('a');source.href=fallbackUrl;source.target='_blank';source.rel='noopener';source.textContent='Yerel beceri · resmî eşleştirme bekliyor · MEB ('+aVal+') ↗';text.append(source)}
    text.append(target);
    const decision=document.createElement('label');
    decision.className='kr-decision';
    const box=document.createElement('input');box.type='checkbox';box.disabled=!sc;box.checked=!!sc&&!!selectedTargets[i];
    box.addEventListener('change',()=>{selectedTargets[i]=box.checked;renderSkills();onDraftChange(true);});
    decision.append(box,sc?' Hedef olarak ekle':' Ölçülmedi');
    row.querySelector('.skill-text').appendChild(decision);
    if(sc && selectedTargets[i]){
      const details=document.createElement('details');
      const title=document.createElement('summary');
      const steps=krPlanSteps(gVal,item,sc,typeEl.value);
      title.textContent=steps.length>2?'3 kısa dönemli amaç · yerel öneri':'Puanınıza göre izleme önerisi';
      title.style.cursor='pointer';
      details.append(title);
      for(const step of steps){const line=document.createElement('p');line.textContent=step;details.append(line);}
      text.append(details);
      const rule=goalRules[i]?.title===item[1]?goalRules[i]:{title:item[1]};
      const fields={};
      if(typeEl.value==='BEP')text.append(krMeasurePicker(sc,item[1],fields));
      for(const [key,label,hint] of [['criterion','Başarı ölçütü','Örn. Üç oturumda beş denemenin dördünde bağımsız'],['tool','Değerlendirme yöntemi','Örn. Doğrudan gözlem ve deneme çizelgesi']]){
       const wrap=document.createElement('label'),input=document.createElement('input');
       fields[key]=input;
       input.maxLength=key==='criterion'?150:110;input.placeholder=hint;input.value=String(rule[key]||'').slice(0,input.maxLength);
       input.style.cssText='display:block;width:100%;box-sizing:border-box;margin:4px 0 8px';
       wrap.textContent=label;wrap.append(input);text.append(wrap);
       input.oninput=()=>{rule[key]=input.value;goalRules[i]=rule;krClearQuality();document.getElementById('resultSec').hidden=true;onDraftChange(false)};
      }
    }
    skillList.appendChild(row);
  });
  if(shown===0){
    skillList.innerHTML='<p style="font-size:14px;color:#625468">Aramanızla eşleşen öğrenme çıktısı bulunamadı. Farklı bir anahtar kelime deneyin.</p>';
  }
  skillList.querySelectorAll('.sc-btn').forEach(b=>b.addEventListener('click',()=>{
    const index=Number(b.dataset.i), n=Number(b.dataset.v);
    scores[index]=scores[index]===n?0:n;
    selectedTargets[index]=scores[index]>0&&scores[index]<=3;
    renderSkills();
    onDraftChange(true);
  }));
}

gradeEl.addEventListener('change',async()=>{await syncGradeSubjects(typeEl.value==='ZEP');onDraftChange(true);});
areaEl.addEventListener('change',async()=>{
  const g=gradeEl.value, band=getBand(g);
  const [bandData, profData]=await Promise.all([loadBand(band), loadProfiles()]);
  loadSubjectItems(resolveAreaItems(bandData, profData, g, areaEl.value));
  onDraftChange(true);
});
diagEl.addEventListener('change',async()=>{
  applyDiagPresets(diagEl.value);
  const profCount=await syncGradeSubjects(typeEl.value==='ZEP');
  if(profCount>0 && typeof notify==='function'){
    notify('Seçili tanıya özel '+profCount+' destek modülü "Ders / Gelişim Alanı" listesine eklendi.');
  }
  onDraftChange(true);
});
typeEl.addEventListener('change',async()=>{
  if(typeEl.value==='ZEP'){diagEl.value='zep';applyDiagPresets('zep');await syncGradeSubjects(true);}
  else{
    const profCount=getProfileModulesForDiag(await loadProfiles(), diagEl.value).length;
    const subjCount=Math.max(0, areaEl.options.length - profCount);
    updateTymmStrip(subjCount, profCount);
  }
  onDraftChange(true);
});
if(searchEl) searchEl.addEventListener('input',renderSkills);
function krFindShort(index,term){
  const fold=v=>v.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
  const words=fold(term).trim().split(/\s+/);
  const list=[];
  for(const [g,subjects] of Object.entries(index))for(const [area,rows] of Object.entries(subjects)){
    if(!area.startsWith('Kısa amaç · '))continue;
    rows.forEach(row=>{
      const main=fold(row[1]),context=fold(area+' '+row[0]+' '+row[2].split('Örnek ölçüt')[0]);
      if(words.every(w=>main.includes(w)||context.includes(w)))list.push({g,area,row,rank:words.filter(w=>main.includes(w)).length});
    });
  }
  return list.sort((a,b)=>b.rank-a.rank);
}
function krSearchSetup(){
 const input=document.getElementById('krTerm'),results=document.getElementById('krMatches'),all=document.getElementById('krEveryGrade'),status=document.getElementById('krSearchStatus');
 if(!input)return;
 let seq=0;
 async function run(){
  const ticket=++seq,term=input.value.trim(),grade=gradeEl.value;
  results.replaceChildren();
  if(term.length<2){status.textContent='En az iki harf yazın.';return}
  status.textContent='Amaçlar aranıyor…';
  const data=await Promise.all((all.checked?['okuloncesi','ilkokul','ortaokul','lise','ozelegitim','mtal']:[getBand(grade)]).map(loadBand));
  if(ticket!==seq)return;
  const index=Object.assign({},...data.filter(Boolean));
  const matches=krFindShort(all.checked?index:index[grade]?{[grade]:index[grade]}:{},term);
  status.textContent=(data.includes(null)?'Bazı kademeler yüklenemedi. ':'')+matches.length+' eşleşme · '+(all.checked?'Tüm kademeler':getLevelLabel(grade));
  let offset=0;
  const more=document.createElement('button');more.type='button';more.textContent='Daha fazla göster';
  function page(){
   more.remove();
   for(const {g,area,row} of matches.slice(offset,offset+12)){
    const b=document.createElement('button');b.type='button';
    b.style.cssText='display:block;width:100%;text-align:left;white-space:normal;background:white;color:#2c2450;border:1px solid #dcd5ec;border-radius:10px;margin:5px 0;padding:10px;cursor:pointer';
    b.textContent=(Number(g)>0?g+'. sınıf':getLevelLabel(g))+' · '+area.replace('Kısa amaç · ','')+' — '+row[1];
    b.onclick=async()=>{
      if(g!==gradeEl.value||area!==areaEl.value){
        if((scores.some(Boolean)||reviewWeeks.length||selectedTargets.some(Boolean))&&!confirm('Ders değiştiğinde ekrandaki puanlar ve izleme verileri sıfırlanır. Kaydettiyseniz devam edin.'))return;
        gradeEl.value=g;
        await syncGradeSubjects(false,area);
        if(gradeEl.value!==g||areaEl.value!==area)return;
        onDraftChange(true);
      }
      searchEl.value=row[1];renderSkills();skillList.scrollIntoView({block:'nearest'});
    };
    results.appendChild(b);
   }
   offset+=12;if(offset<matches.length)results.appendChild(more);
  }
  more.onclick=page;page();
 }
 document.getElementById('krFind').onclick=run;
 input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();run()}});
 for(const el of [input,all,gradeEl])el.addEventListener(el===input?'input':'change',()=>{seq++;results.replaceChildren();status.textContent=''});
}
krSearchSetup();

document.getElementById('allTwo').addEventListener('click',()=>{scores=currentItems.map(()=>2);selectedTargets=scores.map(n=>n>0&&n<=3);renderSkills();onDraftChange(true);});
document.getElementById('allThree').addEventListener('click',()=>{scores=currentItems.map(()=>3);selectedTargets=scores.map(n=>n>0&&n<=3);renderSkills();onDraftChange(true);});
document.getElementById('allReset').addEventListener('click',()=>{scores=currentItems.map(()=>0);selectedTargets=scores.map(n=>n>0&&n<=3);renderSkills();onDraftChange(true);});

let lastTitle='',lastHtml='',lastPlain='';
window.addEventListener('kr-switch-bep',()=>{
  setEvidence();reviewWeeks=[];goalRules=[];scores=currentItems.map(()=>0);selectedTargets=scores.map(()=>false);
  ['bepBehav','bepMat','bepSupportSvc'].forEach(id=>{if(document.getElementById(id))document.getElementById(id).value=''});
  renderSkills();renderRoster();
});
document.getElementById('bepCode').addEventListener('input',()=>{
  document.getElementById('bepEligible').checked=false;
});
document.getElementById('buildBepBtn').addEventListener('click',()=>{
  const items=currentItems.length?currentItems:FALLBACK_ITEMS;
  const pType=typeEl.value;
  const g=gradeEl.value;
  const isTymm=TYMM_GRADES.has(g);
  const levelLabel=getLevelLabel(g);
  const gradeText=/^(oe|mtal)/.test(g)?levelLabel:(g==='0'?'Okul Öncesi (36–72 Ay)':(g+'. Sınıf ('+levelLabel+')'));
  const curLabel=isTymm?'Türkiye Yüzyılı Maarif Modeli (TYMM) — sınıf çerçevesi; hedef kodları taslak':'Mevcut MEB Öğretim Programı — sınıf çerçevesi; hedef kodları taslak';
  const diffLabel=pType==='ZEP'?'Farklılaştırma: Zenginleştirme':'Farklılaştırma: Destekleme';
  const code=document.getElementById('bepCode').value.trim()||'ÖĞR-01';
  if(!window.KRStudentCode.valid(code)){notify(window.KRStudentCode.message);return;}
  const year=document.getElementById('bepYear').value.trim()||'2026-2027';
  const startRaw=document.getElementById('bepStart').value;
  const endRaw=document.getElementById('bepEnd').value;
  const fmtDate=d=>d?d.split('-').reverse().join('.'):'—';
  const dateRange=fmtDate(startRaw)+' – '+fmtDate(endRaw);
  const envVal=document.getElementById('bepEnv').value;
  const respVal=document.getElementById('bepResp').value.trim()||'Uygulayan: sınıf/branş öğretmeni; izleyen: BEP biriminin belirlediği kişi; veli katkısı: ayrı kararla';
  const schoolVal=document.getElementById('bepSchool').value.trim()||'T.C. [İL/İLÇE] [OKUL ADI] MÜDÜRLÜĞÜ';
  const supportSvc=(document.getElementById('bepSupportSvc')&&document.getElementById('bepSupportSvc').value.trim())||'BEP Geliştirme Birimi kararıyla belirlenir';
  const behavTxt=(document.getElementById('bepBehav')&&document.getElementById('bepBehav').value.trim())||'Olumlu davranış pekiştirme ve güvenli sınıf rutini';
  const areaLabel=areaEl.value||'Genel Alan';
  const diagLabel=diagEl.options[diagEl.selectedIndex].text;
  const strengths=[], targets=[], measured=[];
  if(!scores.some(Boolean)){notify('Önce gözlemlediğiniz en az bir beceriyi puanlayın.');return;}
  items.forEach((it,i)=>{
    const sc=scores[i]||0;
    const mapped=window.KR_TYMM?.reference?.(g,areaLabel,it[1]);
    const tCode=makeTymmCode(g, areaLabel, i, it[0], it[1]);
    if(!sc) return;
    measured.push({code:tCode,name:it[1],score:sc,weeks:Number(reviewWeeks[i])||0,selected:!!selectedTargets[i]});
    if(sc===5) strengths.push('['+tCode+'] '+it[1]+' (Puan: '+sc+'/5)');
    if(selectedTargets[i]) targets.push({steps:krPlanSteps(g,it,sc,pType),code:tCode,tag:it[0],name:it[1],desc:customGoal(it,i,goalRules),method:it[3],mat:it[4],score:sc,support:sc>=4?'Genelleme ve bağımsız uygulamayı izleme':pType==='ZEP'?(sc<=2?'Rehberli derinleştirme ve mentor desteği':'Yönlendirici soru ve bağımsız proje üretimi'):(sc===1?'Tam model ve fiziksel/görsel destek':sc===2?'Model olma ve yoğun ipucu':'Sözel/görsel ipucu ve ipucu azaltma')});
  });
  lastTitle=year+' '+pType+' Taslağı — '+gradeText+' / '+areaLabel+' ('+code+')';
  const v=id=>document.getElementById(id).value.trim();
  const correct=v('bepCorrectCount'),trials=v('bepTrialCount');
  if((correct||trials)&&(!correct||!trials||!Number.isInteger(+correct)||!Number.isInteger(+trials)||+correct<0||+trials<1||+correct>+trials)){
    notify('Doğru ve deneme sayısını kontrol edin. Doğru sayısı toplam denemeyi aşamaz.');return;
  }
  const evidence=[v('bepObsDate'),v('bepObsTool'),trials?'Doğru / deneme '+correct+'/'+trials:'',...['bepIndepLevel','bepPromptNeed','bepGeneralization','bepRetention'].map(id=>v(id)?document.getElementById(id).selectedOptions[0].text:''),v('bepObsNote')].filter(Boolean).join(' · ');
  const perfText=measured.map(m=>'['+m.code+'] '+m.name+' ('+m.score+'/5, '+(m.selected?'hedef':'izlem')+(m.weeks?', gözden geçirme '+m.weeks+' hafta':'')+')').join(' · ')+'. '+(targets.length?'':'Hedef seçilmedi. ')+(evidence?'Gözlem kaydı — '+evidence+'. ':'')+'Öğrenci görüşü — '+(v('bepVoice')||'________')+' · Veli görüşü — '+(v('bepFamilyVoice')||'________');
  const escHtml=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  const col2Title=isTymm?'Taslak Hedef / UDA (MEB çıktısını teyit edin)':'Uzun Dönemli Amaç (UDA)';
  const col4Title=isTymm?'Farklılaştırma ('+(pType==='ZEP'?'Zenginleştirme':'Destekleme')+') & Ölçme Aracı':'Öğretim Yöntemi, Ölçme ve Materyal';

  const customMat=(document.getElementById('bepMat')&&document.getElementById('bepMat').value.trim())||'';
  const sDt=startRaw?new Date(startRaw+'T00:00:00'):new Date(2026,8,14);
  const eDt=endRaw?new Date(endRaw+'T00:00:00'):new Date(2027,0,15);
  const totalDays=Math.max(1,Math.round((Date.UTC(eDt.getFullYear(),eDt.getMonth(),eDt.getDate())-Date.UTC(sDt.getFullYear(),sDt.getMonth(),sDt.getDate()))/86400000)+1);
  const targetDate=offset=>new Date(sDt.getFullYear(),sDt.getMonth(),sDt.getDate()+offset);
  const fmtD=dt=>String(dt.getDate()).padStart(2,'0')+'.'+String(dt.getMonth()+1).padStart(2,'0')+'.'+dt.getFullYear();
  const rowsHtml=targets.map((t,idx)=>{
    const first=Math.floor(idx*totalDays/targets.length);
    const last=Math.max(first,Math.ceil((idx+1)*totalDays/targets.length)-1);
    const subRange=fmtD(targetDate(first))+' – '+fmtD(targetDate(last));
    const days=last-first+1;
    const matTxt=customMat?customMat+' · '+t.mat:t.mat;
    return '<tr><td>'+(idx+1)+'</td><td><small style="color:#251d5c;font-weight:800">['+escHtml(t.code)+']</small> <small style="color:#781c50;font-weight:700">'+escHtml(t.tag)+'</small><br><strong>'+escHtml(t.name)+'</strong><br><small>'+escHtml(t.desc)+' (Başlangıç: '+t.score+'/5)</small></td><td>'+t.steps.map(escHtml).join('<br>')+'</td><td>'+escHtml(t.method)+'<br><em>Ölçme &amp; Materyal:</em> '+escHtml(matTxt)+'</td><td>' +days+' takvim günü<br><small>'+escHtml(subRange)+'</small></td><td>'+escHtml(envVal)+'<br><small>'+escHtml(respVal)+'</small></td></tr>';
  }).join('');

  const trackHtml=targets.map((t,idx)=>'<tr><td>'+(idx+1)+'. ['+escHtml(t.code)+'] '+escHtml(t.name)+'</td><td>[ ]</td><td>[ ]</td><td>[ ]</td><td>[ ]</td><td></td></tr>').join('');

  const ramId = getRamIdentity();
  const ramBlockHtml = ramId.hasAny
    ? '<div class="table-scroll" style="margin-bottom:10px"><table><tbody>'
      +'<tr><th style="width:24%">Öğrenci Adı Soyadı</th><td style="width:26%">'+escHtml(ramId.name||code)+'</td><th style="width:24%">Okul No / T.C. No</th><td style="width:26%">'+escHtml(ramId.id||'—')+'</td></tr>'
      +'<tr><th>Sınıf / Şube</th><td>'+escHtml(ramId.cls||gradeText)+'</td><th>RAM Karar Tarih / Sayı</th><td>'+escHtml(ramId.ram||'—')+'</td></tr>'
      +'<tr><th>Veli / Yasal Temsilci</th><td colspan="3">'+escHtml(ramId.parent||'—')+'</td></tr>'
      +'</tbody></table></div>'
    : '';
  const veliSignCell = ramId.parent ? (escHtml(ramId.parent)+'<br><small>Veli İmza</small>') : 'Ad Soyad / İmza';

  lastHtml='<div style="text-align:center;border-bottom:2px solid #481332;padding-bottom:10px;margin-bottom:12px"><div style="font-size:12px;font-weight:800;letter-spacing:.06em;color:#481332">'+escHtml(schoolVal)+'</div><h2 style="margin:4px 0 2px">'+escHtml(lastTitle)+'</h2><div style="font-size:12.5px;color:#5d4e63">MEB Özel Eğitim Hizmetleri Yönetmeliği (Md. 20, 47) Kapsamında Çalışma Taslağı</div></div>'+ramBlockHtml+'<div class="meta-grid"><div><strong>Program / Yaklaşım:</strong> '+escHtml(pType)+' · '+escHtml(diffLabel)+'</div><div><strong>Müfredat Çerçevesi:</strong> '+escHtml(curLabel)+'</div><div><strong>Profil / Uyarlama:</strong> '+escHtml(diagLabel)+'</div><div><strong>Başlangıç – Bitiş Tarihi:</strong> '+escHtml(dateRange)+'</div><div><strong>Eğitim Ortamı:</strong> '+escHtml(envVal)+'</div><div><strong>Sorumlu Kişi / Birim:</strong> '+escHtml(respVal)+'</div></div><h3>1. Eğitsel Performans Düzeyi</h3><p>'+escHtml(perfText)+'</p><h3>2. '+(isTymm?'TYMM Çerçevesine Göre Taslak, ':'')+'Uzun ve Kısa Dönemli Amaçlar, Farklılaştırma ve Süre</h3><div class="table-scroll"><table><thead><tr><th>#</th><th>'+escHtml(col2Title)+'</th><th>Kısa Dönemli Hedefler (KDA) &amp; Ölçüt</th><th>'+escHtml(col4Title)+'</th><th>Süre &amp; Tarih</th><th>Ortam &amp; Sorumlu</th></tr></thead><tbody>'+rowsHtml+'</tbody></table></div><h3>3. Sınıf İçi, Sınav, Destek Eğitim Hizmeti ve Davranış Düzenlemeleri (MEB Md. 20)</h3><p><strong>Sınıf İçi &amp; Sınav Uyarlaması:</strong> '+escHtml(ADAPTS[diagEl.value]||'')+'</p><p><strong>Destek Eğitim Hizmetinin Türü, Süresi ve Sağlayıcısı:</strong> '+escHtml(supportSvc)+' — Sorumlu: '+escHtml(respVal)+'</p><p><strong>Davranış Problemlerini Önleyici / Olumlu Davranış Desteği:</strong> '+escHtml(behavTxt)+'</p><h3>4. Dört Haftalık İzleme Çizelgesi</h3><div class="table-scroll"><table><thead><tr><th>Hedef Beceri / Öğrenme Çıktısı</th><th>1. Hafta</th><th>2. Hafta</th><th>3. Hafta</th><th>4. Hafta</th><th>Karar / Not</th></tr></thead><tbody>'+trackHtml+'</tbody></table></div><div class="table-scroll"><table><thead><tr><th>BEP Birimi Başkanı</th><th>Rehber Öğretmen</th><th>Sınıf / Branş Öğretmeni</th><th>Veli</th></tr></thead><tbody><tr><td style="height:46px">Ad Soyad / İmza</td><td>Ad Soyad / İmza</td><td>Ad Soyad / İmza</td><td>'+veliSignCell+'</td></tr></tbody></table></div><p style="font-size:12.5px;color:#5d4e63;margin-top:10px"><strong>Dayanak:</strong> MEB Özel Eğitim Hizmetleri Yönetmeliği (Md. 20, 25, 47) ve Türkiye Yüzyılı Maarif Modeli (TYMM) Farklılaştırılmış Öğretim Çerçevesi.</p><h3>5. Kurum İçi Revizyon ve İzleme Kaydı</h3><div class="table-scroll"><table><thead><tr><th>Sürüm</th><th>Tarih</th><th>Yapılan Güncelleme / Kurul Kararı</th><th>Onay</th></tr></thead><tbody><tr><td>1.0</td><td>'+escHtml(fmtDate(startRaw))+'</td><td>İlk taslak oluşturuldu (BEP Geliştirme Birimi incelemesine sunulmak üzere).</td><td></td></tr><tr><td>1.1</td><td></td><td>Ara değerlendirme / hedef revizyonu:</td><td></td></tr></tbody></table></div><p style="font-size:12px;color:#6b1d3d;border:1px solid #e2c8d8;background:#fdf6fa;padding:8px 10px;border-radius:8px;margin-top:10px"><strong>Resmî Uyarı:</strong> Bu belge kurumunuzda yerel olarak üretilmiştir; BEP Geliştirme Birimi incelemesi ve okul müdürü onayı ile resmîleştirilir.</p>';

  lastPlain=lastTitle+'\nMüfredat: '+curLabel+'\nYaklaşım: '+diffLabel+'\nProfil: '+diagLabel+'\nTarih: '+dateRange+'\nOrtam: '+envVal+'\nSorumlu: '+respVal+'\n\n1. BAŞLANGIÇ PERFORMANSI:\n'+perfText+'\n\n2. HEDEFLER:\n'+targets.map((t,i)=>(i+1)+'. ['+t.code+' · '+t.tag+'] '+t.name+' — '+t.desc+' | '+t.steps.join(' | ')+' | Yöntem: '+t.method+' | Ölçme/Materyal: '+t.mat).join('\n')+'\n\n3. UYARLAMALAR & MEB MD. 20:\n'+ADAPTS[diagEl.value]+'\nDestek Hizmeti: '+supportSvc+'\nOlumlu Davranış Desteği: '+behavTxt;

  const weeklyHours=Number(v('bepHours'));
  const deoConfirmed=document.getElementById('bepEligible').checked;
  if((v('bepHours')||deoConfirmed)&&(!Number.isInteger(weeklyHours)||weeklyHours<10||weeklyHours>45)){
    notify('Destek odası için toplam ders saatini kontrol edin.');focusPlanField(document.getElementById('bepHours'));return;
  }
  lastCtx={
    pType, diffLabel, curLabel, code: ramId.name ? (ramId.name + (ramId.id ? ' ('+ramId.id+')' : '')) : code,
    anonCode: code, ramId, year, gradeVal:g, gradeText: ramId.cls ? (gradeText+' · '+ramId.cls) : gradeText, areaLabel,
    diagVal:diagEl.value, diagLabel, dateRange, startRaw, endRaw, startFormatted:fmtDate(startRaw), endFormatted:fmtDate(endRaw),
    envVal, respVal, schoolVal, supportSvc, behavTxt,
    adaptText:ADAPTS[diagEl.value]||'', perfText, strengths, targets, measured, weeklyHours,deoConfirmed
  };
  activeDocId='main';
  renderDossierPanel();

  const outEl=document.getElementById('bepOutput');
  outEl.innerHTML=lastHtml;
  outEl.hidden=false;
  const sec=document.getElementById('resultSec');
  const qualityLink=document.getElementById('krQualityLink'),qualityTitle=document.querySelector('#krQualityOut strong');
  if(qualityLink){
    qualityLink.hidden=pType!=='BEP'||!qualityTitle;
    qualityLink.textContent=qualityTitle?qualityTitle.textContent+' · Kontrolü gör':'';
    qualityLink.onclick=()=>document.getElementById('krQuality').scrollIntoView({block:'center'});
  }
  krFollow(lastCtx);
  krLessonPanel(lastCtx);
  sec.hidden=false;
  sec.scrollIntoView({behavior:'smooth',block:'start'});
  notify('Otomatik '+pType+' taslağı hazırlandı ('+gradeText+' · '+targets.length+' hedef).');
});

function getRamIdentity(){
  const v=id=>(document.getElementById(id)&&document.getElementById(id).value||'').trim();
  const o={name:v('ramStudentName'),id:v('ramStudentId'),cls:v('ramStudentClass'),ram:v('ramDecision'),parent:v('ramParentName')};
  o.hasAny=!!(o.name||o.id||o.cls||o.ram||o.parent);
  return o;
}
function wipeRamIdentity(silent){
  ['ramStudentName','ramStudentId','ramStudentClass','ramDecision','ramParentName'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});
  if(!silent && typeof notify==='function') notify('Geçici kimlik ve RAM alanları bellekten temizlendi.');
}
function maybeAutoWipeRam(){
  const chk=document.getElementById('ramAutoWipe');
  if(chk && chk.checked && getRamIdentity().hasAny){
    setTimeout(()=>wipeRamIdentity(true), 400);
  }
}
const ramWipeBtn=document.getElementById('ramWipeBtn');
if(ramWipeBtn) ramWipeBtn.addEventListener('click',()=>wipeRamIdentity(false));

let lastCtx=null;
document.addEventListener('input',e=>{
  if(!e.target.matches('input,select,textarea')||e.target.closest('#resultSec,#krBatch')||e.target.type==='search')return;
  document.getElementById('resultSec').hidden=true;
  lastCtx=null;lastHtml='';lastPlain='';
});
let activeDocId='main';
const dossierGridEl=document.getElementById('dossierGrid');
const dossierMeetingEl=document.getElementById('dossierMeetingType');

function downloadWordFile(fileName, title, bodyHtml){
  const D=window.KAPSA_BEP_DOSSIER;
  const doc=D?D.wrapWordDoc(title, bodyHtml):('<!doctype html><html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="tr"><head><meta charset="utf-8"><title>'+title+'</title></head><body>'+bodyHtml+'<\/body><\/html>');
  const url=URL.createObjectURL(new Blob(['\ufeff',doc],{type:'application/msword;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download=fileName;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1500);
  maybeAutoWipeRam();
}
function fileGradeSlug(){
  return String(gradeEl.value).startsWith('oe')?gradeEl.value.toUpperCase():(gradeEl.value==='0'?'OkulOncesi':gradeEl.value+'-Sinif');
}
function previewDossierDoc(docId){
  const D=window.KAPSA_BEP_DOSSIER;
  if(!lastCtx || !lastHtml) return;
  activeDocId=docId;
  const mType=dossierMeetingEl?dossierMeetingEl.value:'senebasi';
  const html=D?D.renderDocById(docId, lastCtx, lastHtml, mType):lastHtml;
  const outEl=document.getElementById('bepOutput');
  if(outEl){ outEl.innerHTML=html; outEl.hidden=false; }
  renderDossierPanel();
}
function renderDossierPanel(){
  const D=window.KAPSA_BEP_DOSSIER;
  if(!dossierGridEl || !D) return;
  dossierGridEl.innerHTML=D.DOC_CATALOG.filter(doc=>lastCtx?.targets.length||doc.id==='main').map(doc=>{
    const isAct=activeDocId===doc.id;
    return '<div class="doc-tile'+(isAct?' active':'')+'"><strong>'+doc.label+'</strong><div class="doc-tile-acts"><button type="button" class="btn'+(isAct?' primary':'')+'" data-preview-doc="'+doc.id+'">'+(isAct?'Önizleniyor':'Önizle')+'</button><button type="button" class="btn" data-dl-doc="'+doc.id+'">Word (.docx)</button></div></div>';
  }).join('');
}
if(dossierGridEl){
  dossierGridEl.addEventListener('click',ev=>{
    const prevBtn=ev.target.closest('[data-preview-doc]');
    if(prevBtn){
      previewDossierDoc(prevBtn.dataset.previewDoc);
      return;
    }
    const dlBtn=ev.target.closest('[data-dl-doc]');
    if(dlBtn && lastCtx && lastHtml){
      const D=window.KAPSA_BEP_DOSSIER;
      const docId=dlBtn.dataset.dlDoc;
      const item=D.DOC_CATALOG.find(x=>x.id===docId)||D.DOC_CATALOG[0];
      const mType=dossierMeetingEl?dossierMeetingEl.value:'senebasi';
      const bodyHtml=D.renderDocById(docId, lastCtx, lastHtml, mType);
      const mSuffix=docId==='meeting'?('-'+mType):'';
      downloadWordFile('KapsaRota-BEP-'+fileGradeSlug()+'-'+item.fileSuffix+mSuffix+'.doc', item.label+' — '+lastCtx.code, bodyHtml);
      notify(item.short+' Word (.docx) olarak indirildi.');
    }
  });
}
if(dossierMeetingEl){
  dossierMeetingEl.addEventListener('change',()=>{
    if(activeDocId==='meeting' && lastCtx && lastHtml) previewDossierDoc('meeting');
  });
}
document.getElementById('toPro').onclick=()=>{
 if(!lastCtx?.targets?.length)return notify('Önce hedef seçip plan oluşturun.');
 try{sessionStorage.setItem('kr.pro.transfer',JSON.stringify({code:lastCtx.anonCode||'Örnek',items:lastCtx.targets.map(({name,score,method,desc})=>({name,score,method,desc}))}));location.href='bep-pro.html#aktar'}catch{notify('Aktarım yapılamadı. Tarayıcı depolamasını kontrol edin.')}
};
document.getElementById('pdfAllPro').onclick=()=>{
 if(!lastCtx?.targets?.length||!lastHtml||!window.KR_DOCX||!window.KAPSA_BEP_DOSSIER)return notify('Hedef seçip plan oluşturun ve belge araçlarının yüklenmesini bekleyin.');
 window.KR_DOCX.exportPdf('Tam BEP Dosyası',window.KAPSA_BEP_DOSSIER.buildFullDossierHtml(lastCtx,lastHtml,dossierMeetingEl?.value||'senebasi'));
};
const dlFullBtn=document.getElementById('dlFullDossierDoc');
if(dlFullBtn){
  dlFullBtn.addEventListener('click',()=>{
    const D=window.KAPSA_BEP_DOSSIER;
    if(!lastCtx || !lastHtml || !D) return;
    const mType=dossierMeetingEl?dossierMeetingEl.value:'senebasi';
    if(!lastCtx.targets.length){notify('Ekler için en az bir hedef seçin. Puan özetini ana belgeden indirebilirsiniz.');return;}
    const fullHtml=D.buildFullDossierHtml(lastCtx, lastHtml, mType);
    downloadWordFile('KapsaRota-TAM-BEP-DOSYASI-'+fileGradeSlug()+'-'+(lastCtx.code||'OGR')+'.doc', 'Tam BEP Dosyası — '+lastTitle, fullHtml);
    notify('Tam BEP Dosyası (8 Evrak · Tek Word) indirildi.');
  });
}

const MEB_HOLIDAY_WEEKS_2627=[
  {start:'2026-11-16',end:'2026-11-20',label:'1. Dönem Ara Tatili (16–20 Kasım 2026 — Ders Planlanmaz)'},
  {start:'2027-01-25',end:'2027-01-29',label:'Yarıyıl Tatili · 1. Hafta (25–29 Ocak 2027 — Ders Planlanmaz)'},
  {start:'2027-02-01',end:'2027-02-05',label:'Yarıyıl Tatili · 2. Hafta (1–5 Şubat 2027 — Ders Planlanmaz)'},
  {start:'2027-03-08',end:'2027-03-12',label:'2. Dönem Ara Tatili (8–12 Mart 2027 — Ders Planlanmaz)'}
];
const MEB_SINGLE_HOLIDAYS_2627={
  '2026-10-29':'29 Ekim Cumhuriyet Bayramı (Perşembe Tatil)',
  '2027-01-01':'1 Ocak Yılbaşı Resmî Tatili (Cuma Tatil)',
  '2027-04-23':'23 Nisan Ulusal Egemenlik ve Çocuk Bayramı',
  '2027-05-01':'1 Mayıs Emek ve Dayanışma Günü',
  '2027-05-17':'Kurban Bayramı',
  '2027-05-18':'Kurban Bayramı',
  '2027-05-19':'Atatürk’ü Anma, Gençlik ve Spor Bayramı / Kurban Bayramı'
};
function buildHolidayAwareBopHtml(ctx){
  const esc=s=>String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const trd=d=>String(d.getDate()).padStart(2,'0')+'.'+String(d.getMonth()+1).padStart(2,'0')+'.'+d.getFullYear();
  const sDt=ctx.startRaw?new Date(ctx.startRaw+'T00:00:00'):new Date(2026,8,14);
  const eDt=ctx.endRaw?new Date(ctx.endRaw+'T00:00:00'):new Date(2027,0,15);
  const mon=new Date(sDt); const dow=mon.getDay(); mon.setDate(mon.getDate()-(dow===0?6:dow-1));
  const weeks=[];
  let guard=0;
  while(mon<=eDt && guard<44){
    guard++;
    const fri=new Date(mon.getTime()+4*86400000);
    const monIso=iso(mon), friIso=iso(fri);
    const holWk=MEB_HOLIDAY_WEEKS_2627.find(h=>monIso>=h.start && monIso<=h.end);
    const midNotes=[];
    for(let k=0;k<5;k++){
      const dIso=iso(new Date(mon.getTime()+k*86400000));
      if(MEB_SINGLE_HOLIDAYS_2627[dIso]) midNotes.push(MEB_SINGLE_HOLIDAYS_2627[dIso]);
    }
    weeks.push({mon:new Date(mon), fri, holWk, midNotes});
    mon.setDate(mon.getDate()+7);
  }
  const activeCount=Math.max(1, weeks.filter(w=>!w.holWk).length);
  const targets=ctx.targets;
  if(!targets.length) return '';
  let instIdx=0;
  const rows=weeks.map(w=>{
    const rng=trd(w.mon)+' – '+trd(w.fri);
    if(w.holWk){
      return '<tr style="background:#fef3c7"><td><strong>TATİL</strong></td><td>'+rng+'</td><td colspan="4"><strong>'+esc(w.holWk.label)+'</strong></td></tr>';
    }
    const t=targets[Math.min(targets.length-1, Math.floor((instIdx*targets.length)/activeCount))];
    instIdx++;
    const noteHtml=w.midNotes.length?'<br><em style="color:#9a3412">⚠ Resmî Tatil Notu: '+esc(w.midNotes.join('; '))+'</em>':'';
    return '<tr><td><strong>'+instIdx+'. Hafta</strong></td><td>'+rng+noteHtml+'</td><td><strong>['+esc(t.code||'BEP')+']</strong> '+esc(t.name)+'</td><td>'+esc(t.method)+'<br><small><em>Destek:</em> '+(t.steps||[t.support]).map(esc).join('<br>')+'</small></td><td>'+esc(t.mat)+'</td><td>[ ] Ulaşıldı<br>[ ] Tekrar</td></tr>';
  }).join('');
  return '<div style="text-align:center;border-bottom:2pt solid #481332;padding-bottom:8pt;margin-bottom:10pt"><div style="font-size:11pt;font-weight:bold">'+esc(ctx.schoolVal)+'</div><h2 style="margin:4pt 0">2026–2027 MEB TATİL ATLAYAN HAFTALIK BÖP ÇİZELGESİ</h2><div style="font-size:9.5pt;color:#444">Öğrenci Kodu: '+esc(ctx.code)+' · '+esc(ctx.gradeText)+' · '+esc(ctx.areaLabel)+' · '+esc(ctx.dateRange)+'</div></div>'
    +'<p style="font-size:9.5pt"><strong>Takvim Otomasyonu:</strong> 29 Ekim, 1. Ara Tatil (16–20 Kasım 2026), 1 Ocak, Yarıyıl Tatili (25 Ocak–5 Şubat 2027), 2. Ara Tatil (8–12 Mart 2027), 23 Nisan, 1 Mayıs, 19 Mayıs ve dini bayramlar otomatik olarak işaretlenir/atlanır; <strong>'+instIdx+' fiilî ders haftasına</strong> '+targets.length+' öncelikli TYMM/BEP hedefi dengeli dağıtılır. Kesin tatil tarihleri için güncel MEB Çalışma Takvimi esas alınır.</p>'
    +'<table><thead><tr><th style="width:9%">Hafta</th><th style="width:18%">Tarih Aralığı (Pzt–Cum)</th><th style="width:27%">Hedef kodu &amp; BÖP Hedefi</th><th style="width:21%">Öğretim Yöntemi &amp; İpucu</th><th style="width:14%">Materyal</th><th style="width:11%">Değerlendirme</th></tr></thead><tbody>'+rows+'</tbody></table>'
    +'<table style="margin-top:14pt"><tr><th>Sınıf / Branş Öğretmeni</th><th>Rehber Öğretmen (PDR)</th><th>Okul Müdürü (Onay)</th></tr><tr><td style="height:40pt">Ad Soyad / İmza</td><td>Ad Soyad / İmza</td><td>Ad Soyad / İmza · …/…/202…</td></tr></table>';
}

const dlHolBtn=document.getElementById('dlHolidayBopDoc');
if(dlHolBtn){
  dlHolBtn.addEventListener('click',()=>{
    if(!lastCtx){ notify('Önce BEP/ZEP taslağını oluşturun.'); return; }
    if(!lastCtx.targets.length){notify('BÖP için hedef seçilmedi.');return;}
    const html=buildHolidayAwareBopHtml(lastCtx);
    downloadWordFile('KapsaRota-Tatil-Atlayan-Haftalik-BOP-'+fileGradeSlug()+'-'+(lastCtx.code||'OGR')+'.doc', 'Tatil Atlayan Haftalık BÖP — '+lastCtx.code, html);
    notify('2026–2027 Tatil Atlayan Haftalık BÖP Planı (Gerçek .docx) indirildi.');
  });
}

const toast=document.getElementById('krToast');let tt;
function notify(m){toast.textContent=m;toast.hidden=false;clearTimeout(tt);tt=setTimeout(()=>{toast.hidden=true;},2600);}
document.getElementById('dlBepDoc').addEventListener('click',()=>{
  if(!lastHtml)return;
  downloadWordFile('KapsaRota-TYMM-BEP-'+fileGradeSlug()+'.doc', lastTitle, lastHtml);
  notify('Ana BEP Planı Word (.docx) olarak indirildi.');
});
const dlBepXlsxBtn=document.getElementById('dlBepXlsx');
if(dlBepXlsxBtn){
  dlBepXlsxBtn.addEventListener('click',()=>{
    if(!lastCtx || !window.KR_XLSX){ notify('Önce BEP taslağını oluşturun.'); return; }
    const sheet1=[['#','Hedef kodu (KR = yerel)','Alan / Tema','Uzun Dönemli Amaç (UDA)','Başlangıç (1-5)','KDA ve izleme önerisi','Yöntem & Materyal','1. Hafta','2. Hafta','3. Hafta','4. Hafta']];
    (lastCtx.targets||[]).forEach((t,i)=>sheet1.push([i+1, t.code, t.tag, t.name+' — '+t.desc, t.score, t.steps.join(" • "), t.method+' | '+t.mat, '', '', '', '']));
    const sheet2=[['Öğrenci kodu','Beceri kodu','Beceri','Ölçüm (1–5)','Plan kararı'],...lastCtx.measured.map(m=>[lastCtx.anonCode,m.code,m.name,m.score,m.selected?'Hedef':'İzlem'])];
    window.KR_XLSX.downloadWorkbook('KapsaRota-BEP-Izleme-'+fileGradeSlug()+'.xlsx', [
      {name:'BEP Hedef ve İzleme', rows:sheet1},
      {name:'Beceri ölçümleri', rows:sheet2}
    ]);
    maybeAutoWipeRam();
    notify('BEP İzleme ve ölçüm tablosu Excel (.xlsx) olarak indirildi.');
  });
}
document.getElementById('printBep').addEventListener('click',()=>{
  const outEl=document.getElementById('bepOutput');
  const html=(outEl&&outEl.innerHTML)||lastHtml;
  if(!html) return;
  if(window.KR_DOCX && typeof window.KR_DOCX.exportPdf==='function') window.KR_DOCX.exportPdf(lastTitle||'KapsaRota BEP Dosyası', html, {landscape:false});
  else window.print();
  maybeAutoWipeRam();
});
document.getElementById('copyBep').addEventListener('click',()=>{
  if(!lastPlain)return;
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(lastPlain).then(()=>notify('Panoya kopyalandı.')).catch(()=>fb(lastPlain));}else fb(lastPlain);
});


(function initMebFormValidation(){
  const btn=document.getElementById('buildBepBtn');
  if(!btn) return;
  btn.addEventListener('click', function(ev){
    const s=document.getElementById('bepStart');
    const e=document.getElementById('bepEnd');
    const r=document.getElementById('bepResp');
    if(!s || !e || !r) return;
    if(!s.value || !e.value){
      ev.stopImmediatePropagation();
      if(typeof notify==='function') notify('MEB 2018 formu için başlangıç ve bitiş tarihlerini eksiksiz girin.');
      focusPlanField(!s.value ? s : e);
      return;
    }
    if(e.value < s.value){
      ev.stopImmediatePropagation();
      if(typeof notify==='function') notify('Bitiş/değerlendirme tarihi başlangıç tarihinden önce olamaz.');
      focusPlanField(e);
      return;
    }
    if(!r.value.trim()){
      ev.stopImmediatePropagation();
      if(typeof notify==='function') notify('MEB 2018 formu için sorumlu kişi/birim alanını doldurun.');
      focusPlanField(r);
      return;
    }
  }, true);
})();

(function initKdfAndLocalDraft(){
  const DRAFT_KEY='kapsarota_bep_draft_v1';
  const KDF_KEY='kapsarota_kdf_transfer_v1';
  const fields=['bepType','bepGrade','bepDiag','bepArea','bepSchool','bepCode','bepYear','bepStart','bepEnd','bepEnv','bepResp','bepMat','bepSupportSvc','bepBehav',...evidenceFields];
  const DEFAULTS={};
  fields.forEach(id=>{ const el=document.getElementById(id); if(el) DEFAULTS[id]=el.value; });

  let isRestoring=true;
  let saveTimer=null;

  function snapshotDraft(){
    const obj={version:2, savedAt:new Date().toISOString(), fields:{},goalRules,reviewWeeks, scores:scores.slice(),selectedTargets:selectedTargets.slice()};
    fields.forEach(id=>{ const el=document.getElementById(id); if(el) obj.fields[id]=el.value; });
    return obj;
  }
  function saveDraftNow(){
    if(isRestoring) return;
    try{ const raw=JSON.stringify(snapshotDraft());localStorage.setItem(DRAFT_KEY,raw);window.krWritePending=localStorage.getItem(DRAFT_KEY)!==raw; }catch(_){window.krWritePending=true;const status=document.getElementById('thStatus');if(status)status.textContent='BEP taslağı kaydedilemedi. Depolamayı kontrol edip değişikliği tekrarlayın.'}
  }
  function scheduleSaveDraft(immediate){
    if(isRestoring) return;
    clearTimeout(saveTimer);window.krWritePending=true;
    if(immediate){ saveDraftNow(); return; }
    saveTimer=setTimeout(saveDraftNow, 150);
  }
  onDraftChange=scheduleSaveDraft;

  async function applyDraft(obj, persistAfter){
    if(!obj || !obj.fields) return;
    isRestoring=true;
    try{
      fields.forEach(id=>{
        if(id==='bepArea') return;
        const el=document.getElementById(id);
        const val=obj.fields[id];
        if(el && typeof val==='string'){
          if(el.tagName==='SELECT'){
            if(Array.from(el.options).some(o=>o.value===val)) el.value=val;
          }else{
            el.value=val;
          }
        }
      });
      await syncGradeSubjects(false, typeof obj.fields.bepArea==='string'?obj.fields.bepArea:undefined, obj.scores);
      goalRules=Array.isArray(obj.goalRules)?obj.goalRules:[];
      reviewWeeks=Array.isArray(obj.reviewWeeks)?obj.reviewWeeks:[];
      if(obj.version===1&&obj.scores?.length)notify('Eski taslak yüklendi. Önceki sürüm puanlarını gözlemlerinizle doğrulayın.');
    if(Array.isArray(obj.selectedTargets)&&obj.selectedTargets.length===scores.length){selectedTargets=obj.selectedTargets.map((b,i)=>!!scores[i]&&b===true);renderSkills();}
    }finally{
      isRestoring=false;
    }
    if(persistAfter) saveDraftNow();
  }

  let savedDraft=null;
  try{
    const rawDraft=localStorage.getItem(DRAFT_KEY);
    if(rawDraft){
      const parsed=JSON.parse(rawDraft);
      if(parsed && parsed.fields && typeof parsed.fields==='object') savedDraft=parsed;
    }
  }catch(_){}

  const urlParams=new URLSearchParams(window.location.search);
  const fromKdf=urlParams.get('from')==='kdf';
  const forceZep=!fromKdf && (urlParams.get('type')||'').toLowerCase()==='zep';
  const rawMod=urlParams.get('mod');
  const LEGACY_KDF_GRADE={'İlkokul':'3','Ortaokul':'5','Lise':'9'};
  const KDF_STATE_TO_SCORE={hayir:1, kismen:3, evet:5};
  let kdfData=null;
  try{
    const raw=localStorage.getItem(KDF_KEY);
    if(raw){
      kdfData=JSON.parse(raw);
      const banner=document.getElementById('krKdfBanner');
      const sum=document.getElementById('krKdfSummary');
      const list=document.getElementById('krKdfNeeds');
      if(banner && sum && list){
        banner.hidden=false;
        const gShow=kdfData.gradeLabel||kdfData.grade||'—';
        const dShow=kdfData.diagLabel?(' · Profil: '+kdfData.diagLabel):'';
        const aShow=kdfData.areaLabel||kdfData.area||'—';
        const scCount=Array.isArray(kdfData.mappedScores)?kdfData.mappedScores.length:0;
        sum.textContent=`Anonim Kod: ${kdfData.code||'—'} · Kademe: ${gShow}${dShow} · Alan: ${aShow} · Destek eğitim odası referansı: ${kdfData.deoEligibilityConfirmed===true && Number.isFinite(kdfData.maxSupport)?'En fazla '+kdfData.maxSupport+' saat ('+kdfData.hours+' ders saati üzerinden); kurul kararı değildir':'Uygunluk ve üst sınır teyit edilmedi'}${scCount?' · '+scCount+' beceri 1–5 puana eşlendi':''}.`;
        list.innerHTML='';
        (kdfData.needs||[]).slice(0,12).forEach(n=>{
          const li=document.createElement('li');
          const scTxt=n.score?(' → BEP '+n.score+'/5'):'';
          li.textContent=`[${n.status}${scTxt}] ${n.text}`;
          list.appendChild(li);
        });
      }
    }
  }catch(_){}

  (async()=>{
    if(kdfData && fromKdf){
      isRestoring=true;
      try{
        const codeEl=document.getElementById('bepCode');
        if(codeEl && kdfData.code) codeEl.value=kdfData.code;

        const mappedG=LEGACY_KDF_GRADE[kdfData.grade]||kdfData.grade;
        if(mappedG && Array.from(gradeEl.options).some(o=>o.value===mappedG)){
          gradeEl.value=mappedG;
        }
        if(kdfData.diag && Array.from(diagEl.options).some(o=>o.value===kdfData.diag)){
          diagEl.value=kdfData.diag;
        }
        const pType=(kdfData.programType==='ZEP' || diagEl.value==='zep')?'ZEP':'BEP';
        typeEl.value=pType;

        const envEl=document.getElementById('bepEnv');
        const smartEnv=kdfData.deoEligibilityConfirmed===true?'Genel Eğitim Sınıfı + Destek Eğitim Odası':'Genel Eğitim Sınıfı (Kaynaştırma / Bütünleştirme)';
        if(envEl && Array.from(envEl.options).some(o=>o.value===smartEnv)){
          envEl.value=smartEnv;
        }

        if(typeof DIAG_PRESETS!=='undefined' && DIAG_PRESETS[diagEl.value]){
          if(behavEl) behavEl.value=DIAG_PRESETS[diagEl.value].behav;
          if(supportSvcEl){
            if(kdfData.deoEligibilityConfirmed===true && Number.isFinite(kdfData.maxSupport)){
              supportSvcEl.value='BEP birimince belirlenecek. KDF üst sınır referansı: '+kdfData.maxSupport+' saat.';
            }else{
              supportSvcEl.value='BEP geliştirme birimince belirlenecek';
            }
          }
        }else if(supportSvcEl && kdfData.deoEligibilityConfirmed===true && Number.isFinite(kdfData.maxSupport)){
          supportSvcEl.value=`BEP birimince belirlenecek. KDF üst sınır referansı: ${kdfData.maxSupport} saat.`;
        }

        let kdfScores=null;
        if(Array.isArray(kdfData.mappedScores) && kdfData.mappedScores.length){
          kdfScores=kdfData.mappedScores;
        }else if(Array.isArray(kdfData.states) && kdfData.states.length){
          kdfScores=kdfData.states.map(s=>KDF_STATE_TO_SCORE[s]||0);
        }
        await syncGradeSubjects(pType==='ZEP', typeof kdfData.area==='string'?kdfData.area:undefined, kdfScores);
        setEvidence();
        if(Number.isInteger(kdfData.hours)&&kdfData.hours>=10&&kdfData.hours<=45){
          document.getElementById('bepHours').value=kdfData.hours;
          document.getElementById('bepEligible').checked=kdfData.deoEligibilityConfirmed===true;
        }
        reviewWeeks=Array.isArray(kdfData.reviewWeeks)?kdfData.reviewWeeks:[];
        if(kdfData.states?.length===scores.length){
          selectedTargets=kdfData.states.map((st,i)=>!!scores[i]&&['hayir','kismen'].includes(st));renderSkills();
        }
      }finally{
        isRestoring=false;
      }
      if(fromKdf){
        saveDraftNow();
        if(typeof notify==='function') notify('KDF verileri, profil ve 1–5 puanlar Otomatik BEP formuna aktarıldı.');
      }
    }else if(forceZep){
      isRestoring=true;
      try{
        typeEl.value='ZEP';
        diagEl.value='zep';
        const envEl=document.getElementById('bepEnv');
        if(envEl && Array.from(envEl.options).some(o=>o.value==='Bilim ve Sanat Merkezi (BİLSEM)')){
          envEl.value='Bilim ve Sanat Merkezi (BİLSEM)';
        }
        if(typeof DIAG_PRESETS!=='undefined' && DIAG_PRESETS.zep){
          if(supportSvcEl) supportSvcEl.value='BEP geliştirme birimince belirlenecek';
          if(behavEl) behavEl.value=DIAG_PRESETS.zep.behav;
        }
        let preferredZepArea=undefined;
        if(rawMod!==null && rawMod!==''){
          const profData=await loadProfiles();
          const zepMods=getProfileModulesForDiag(profData,'zep');
          const modIdx=Number(rawMod);
          if(Number.isInteger(modIdx) && modIdx>=0 && modIdx<zepMods.length){
            preferredZepArea=zepMods[modIdx].name;
          }else{
            const match=zepMods.find(m=>m.name.toLocaleLowerCase('tr').includes(rawMod.toLocaleLowerCase('tr')));
            if(match) preferredZepArea=match.name;
          }
        }
        await syncGradeSubjects(true, preferredZepArea);
      }finally{
        isRestoring=false;
      }
      if(typeof notify==='function') notify('ZEP / BİLSEM modu açıldı — 5 üst düzey BİLSEM modülü ve tüm ZEP amaçları hazır.');
    }else if(savedDraft){
      await applyDraft(savedDraft, false);
    }else{
      try{ await syncGradeSubjects(false); }finally{ isRestoring=false; }
    }
  })();

  fields.forEach(id=>{
    const el=document.getElementById(id);
    if(!el) return;
    if(el.tagName==='SELECT'){
      if(id!=='bepGrade' && id!=='bepArea' && id!=='bepType' && id!=='bepDiag'){
        el.addEventListener('change',()=>scheduleSaveDraft(true));
      }
    }else{
      el.addEventListener('input',()=>scheduleSaveDraft(false));
      el.addEventListener('change',()=>scheduleSaveDraft(true));
    }
  });

  const clearDraftBtn=document.getElementById('clearBepDraft');
  if(clearDraftBtn){
    clearDraftBtn.addEventListener('click',async()=>{
      clearTimeout(saveTimer);
      isRestoring=true;
      try{ localStorage.removeItem(DRAFT_KEY); }catch(_){}
      fields.forEach(id=>{
        if(id==='bepArea') return;
        const el=document.getElementById(id);
        if(el && Object.prototype.hasOwnProperty.call(DEFAULTS,id)) el.value=DEFAULTS[id];
      });
      if(searchEl) searchEl.value='';
      lastTitle='';lastHtml='';lastPlain='';
      const resSec=document.getElementById('resultSec'); if(resSec) resSec.hidden=true;
      try{ await syncGradeSubjects(false); }finally{ isRestoring=false; }
      if(typeof notify==='function') notify('Taslak temizlendi ve varsayılan değerlere dönüldü.');
    });
  }

  const clearBtn=document.getElementById('krClearKdf');
  if(clearBtn){
    clearBtn.addEventListener('click',()=>{
      try{ localStorage.removeItem(KDF_KEY); }catch(_){}
      const b=document.getElementById('krKdfBanner'); if(b) b.hidden=true;
    });
  }

  const saveBtn=document.getElementById('saveBepLocal');
  if(saveBtn){
    saveBtn.addEventListener('click',()=>{
      try{
        localStorage.setItem(DRAFT_KEY, JSON.stringify(snapshotDraft()));
        if(typeof notify==='function') notify('Taslak yalnızca bu tarayıcıya kaydedildi (sunucuya gönderilmez).');
      }catch(_){}
    });
  }
  const expBtn=document.getElementById('exportBepJson');
  if(expBtn){
    expBtn.addEventListener('click',()=>{
      const snap=snapshotDraft();
      const url=URL.createObjectURL(new Blob([JSON.stringify(snap,null,2)],{type:'application/json'}));
      const a=document.createElement('a');a.href=url;a.download='KapsaRota-BEP-'+(snap.fields.bepCode||'taslak')+'.json';
      document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1200);
    });
  }
  const impIn=document.getElementById('importBepJson');
  if(impIn){
    impIn.addEventListener('change',ev=>{
      const f=ev.target.files && ev.target.files[0]; if(!f) return;
      const r=new FileReader();
      r.onload=async()=>{
        try{
          await applyDraft(JSON.parse(r.result), true);
          if(typeof notify==='function') notify('Yerel JSON yedeği yüklendi.');
        }catch(_){ alert('Geçersiz JSON yedek dosyası.'); }
      };
      r.readAsText(f,'utf-8');
    });
  }
})();

krInitBatch();
function fb(t){const ta=document.createElement('textarea');ta.value=t;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy');notify('Panoya kopyalandı.');}catch(_){}document.body.removeChild(ta);}
})();
