/* KapsaRota TTKB TYMM Authentic Code & 36-Week Pedagogical Progression Engine */
(function(global){
'use strict';

function norm(s){
  return String(s || '').toLocaleLowerCase('tr');
}

function gradeTag(g){
  const s = String(g || '');
  if(s === 'oe1') return 'ÖE1';
  if(s === 'oe2') return 'ÖE2';
  if(s === 'oe3') return 'ÖE3';
  if(s === 'oem') return 'ÖEM';
  if(s === '0') return 'OÖ';
  if(s.startsWith('mtal')) return s.replace('mtal', '');
  return s;
}

function classifyTurkceDomain(text){
  const t = norm(text);
  if(/yazma|yazım|imla|noktalama|paragraf oluştur|kompozisyon|metin üret|öykü yaz|dil bilgisi/.test(t)) return 'Y';
  if(/dinle|izle|işit|yönerge|sözlü anlama/.test(t)) return 'D';
  if(/konuş|sunum|anlat|telaffuz|sözlü ifade|tartış|diyalog/.test(t)) return 'K';
  return 'O';
}

function classifyTdeDomain(text){
  const t = norm(text);
  if(/dinle|izle|mülakat|söyleşi/.test(t)) return 2;
  if(/konuş|sunum|tartış|hitabet|sözlü/.test(t)) return 3;
  if(/yazma|yazım|noktalama|kompozisyon|eleştiri yaz|deneme yaz|paragraf yaz|dil bilgisi/.test(t)) return 4;
  return 1; // Anlama / Okuma
}

function classifyFenUnit(text){
  const t = norm(text);
  if(/gökyüzü|güneş|dünya|ay|uzay|yıldız|gezegen|mevsim|iklim/.test(t)) return 1;
  if(/kuvvet|hareket|sürtünme|sürat|hız|basınç|basit makine|denge/.test(t)) return 2;
  if(/canlı|hücre|sistem|sindirim|dolaşım|solunum|üreme|kalıtım|dna|duyu|bitki|hayvan/.test(t)) return 3;
  if(/ışık|ses|gölge|ayna|mercek|kırılma|yansıma/.test(t)) return 4;
  if(/madde|ısı|sıcaklık|hâl|hal değiş|karışım|çözelti|asit|baz|atom|element|periyodik|yoğunluk/.test(t)) return 5;
  if(/elektrik|devre|pil|ampul|iletken|yalıtkan|mıknatıs|enerji dönüş/.test(t)) return 6;
  return 7; // Sürdürülebilir Yaşam / Çevre / Madde Döngüsü
}

function classifyMatUnit(text){
  const t = norm(text);
  if(/veri|grafik|tablo|istatistik|aritmetik ortalama|açıklık|sütun|daire grafiği/.test(t)) return 4;
  if(/olasılık|permütasyon|kombinasyon|olay/.test(t)) return 5;
  if(/geometri|açı|üçgen|dörtgen|çember|daire|alan|çevre|hacim|prizma|simetri|koordinat|trigonometri|ölçme|uzunluk|kütle|zaman|saat|para/.test(t)) return 3;
  if(/cebir|denklem|eşitsizlik|fonksiyon|polinom|türev|integral|logaritma|dizi|oran|orantı|yüzde|örüntü|işlem/.test(t)) return 2;
  return 1; // Sayılar ve Nicelikler
}

function classifyFizikUnit(text){
  const t = norm(text);
  if(/fizik bilimi|ölçme|büyüklük|vektör|bilim araştırma/.test(t)) return 1;
  if(/kuvvet|hareket|hız|ivme|newton|tork|denge|atış|çembersel|momentum/.test(t)) return 2;
  if(/basınç|kaldırma|akışkan|madde|özkütle|dayanıklılık/.test(t)) return 3;
  if(/enerji|iş|güç|ısı|sıcaklık|genleşme|termal/.test(t)) return 4;
  if(/elektrik|akım|direnç|devre|manyetiz|indüksiyon|alternatif/.test(t)) return 5;
  return 6; // Dalgalar, Optik, Modern Fizik
}

function classifyKimyaUnit(text){
  const t = norm(text);
  if(/atom|periyodik|etkileşim|bağ|elektron|orbital|gaz/.test(t)) return 1;
  if(/karışım|çözelti|asit|baz|tuz|mol|tepkime|denge|hız|elektrokimya/.test(t)) return 2;
  return 3; // Sürdürülebilirlik, Enerji, Organik
}

function classifyBiyolojiUnit(text){
  const t = norm(text);
  if(/canlı|biyomolekül|karbonhidrat|protein|enzim|vitamin|yaşam|sınıflandırma/.test(t)) return 1;
  if(/hücre|organel|zar|mitoz|mayoz|sistem|sinir|endokrin|dolaşım|solunum|sindirim|boşaltım/.test(t)) return 2;
  return 3; // Kalıtım, Ekosistem, Biyoteknoloji, Fotosentez
}

function classifyHbUnit(text){
  const t = norm(text);
  if(/okul|sınıf|arkadaş|iletişim|kural/.test(t)) return 1;
  if(/sağlık|hijyen|beslen|güvenli|trafik|acil/.test(t)) return 2;
  if(/aile|ev|dayanışma|sorumluluk|tasarruf/.test(t)) return 3;
  if(/ülke|atatürk|bayram|yönetim|harita|yön/.test(t)) return 4;
  if(/doğa|çevre|bitki|hayvan|mevsim|geri dönüşüm/.test(t)) return 5;
  return 6;
}

function classifySbUnit(text){
  const t = norm(text);
  if(/hak|sorumluluk|iletişim|grup|rol|kültür|birlikte/.test(t)) return 1;
  if(/harita|yeryüzü|iklim|afet|coğraf|bölge/.test(t)) return 2;
  if(/tarih|uygarlık|miras|anadolu|osmanlı|cumhuriyet|inkılap/.test(t)) return 3;
  if(/demokrasi|yönetim|vatandaş|katılım|anayasa/.test(t)) return 4;
  if(/ekonomi|üretim|tüketim|meslek|bütçe|vergi/.test(t)) return 5;
  return 6; // Teknoloji ve Sosyal Bilimler
}

function detectCoursePrefix(courseName, g){
  const a = norm(courseName);
  const isMtal = String(g || '').startsWith('mtal') || a.includes('mtal');
  if(isMtal){
    if(a.includes('bilişim') || a.includes('programlama') || a.includes('web') || a.includes('veri tabanı') || a.includes('ağ')) return 'MTAL-BİL';
    if(a.includes('elektrik') || a.includes('otomasyon') || a.includes('plc') || a.includes('güç elektroniği')) return 'MTAL-ELK';
    if(a.includes('muhasebe') || a.includes('finansman') || a.includes('vergi')) return 'MTAL-MUH';
    if(a.includes('çocuk gelişim') || a.includes('oyun ve materyal') || a.includes('kaynaştırma')) return 'MTAL-ÇGE';
    if(a.includes('yiyecek') || a.includes('mutfak')) return 'MTAL-YİH';
    if(a.includes('makine') || a.includes('motor') || a.includes('cad/cam') || a.includes('imalat')) return 'MTAL-MAK';
    if(a.includes('sağlık')) return 'MTAL-SAĞ';
    if(a.includes('staj') || a.includes('işletmelerde')) return 'MTAL-STAJ';
    if(a.includes('isg')) return 'MTAL-İSG';
    return 'MTAL';
  }
  if(a.includes('türk dili')) return 'TDE';
  if(a === 'türkçe' || a.startsWith('türkçe') || a.includes('okuryazar')) return 'T';
  if(a.includes('fen bilimleri')) return 'FB';
  if(a.includes('matematik')) return 'MAT';
  if(a.includes('fizik')) return 'FİZ';
  if(a.includes('kimya')) return 'KİM';
  if(a.includes('biyoloji')) return 'BİY';
  if(a.includes('hayat bilgisi')) return 'HB';
  if(a.includes('inkılap')) return 'İTA';
  if(a.includes('sosyal bilgiler')) return 'SB';
  if(a.includes('tarih')) return 'TAR';
  if(a.includes('coğrafya')) return 'COĞ';
  if(a.includes('din kültürü')) return 'DKAB';
  if(a.includes('ingilizce') || a.includes('yabancı dil')) return 'ENG';
  if(a.includes('felsefe')) return 'FEL';
  if(a.includes('görsel')) return 'GS';
  if(a.includes('müzik')) return 'MÜZ';
  if(a.includes('beden')) return 'BES';
  if(a.includes('zep')) return 'ZEP';
  if(a.includes('sosyal-duygusal') || a.includes('sdb')) return 'SDB';
  if(a.includes('osb')) return 'MOD-OSB';
  if(a.includes('öög') || a.includes('disleksi') || a.includes('disgrafi') || a.includes('diskalkuli')) return 'MOD-ÖÖG';
  if(a.includes('dehb') || a.includes('dikkat')) return 'MOD-DEHB';
  if(a.includes('görme') || a.includes('braille')) return 'MOD-GÖR';
  if(a.includes('işitme') || a.includes('işaret')) return 'MOD-İŞT';
  if(a.includes('dil-konuşma') || a.includes('artikülasyon')) return 'MOD-DK';
  if(a.includes('bedensel') || a.includes('çoklu') || a.includes('ağır')) return 'MOD-ÖE';
  if(a.includes('öz bakım') || a.includes('günlük yaşam') || a.includes('bağımsız')) return 'ÖB';
  return 'TYMM';
}

function getBucketForItem(pfx, itemText, idx){
  if(pfx === 'T') return classifyTurkceDomain(itemText);
  if(pfx === 'TDE') return classifyTdeDomain(itemText);
  if(pfx === 'FB') return classifyFenUnit(itemText);
  if(pfx === 'MAT') return classifyMatUnit(itemText);
  if(pfx === 'FİZ') return classifyFizikUnit(itemText);
  if(pfx === 'KİM') return classifyKimyaUnit(itemText);
  if(pfx === 'BİY') return classifyBiyolojiUnit(itemText);
  if(pfx === 'HB') return classifyHbUnit(itemText);
  if(pfx === 'SB') return classifySbUnit(itemText);
  return Math.floor(idx / 3) + 1;
}

/**
 * Generates authentic TTKB TYMM outcome codes with per-domain/per-unit sequential indexing.
 */
function makeCode(g, courseName, idx, itemDomain, itemTopic, allItems){
  const pfx = detectCoursePrefix(courseName, g);
  const gTag = gradeTag(g);
  const itemText = String(itemDomain || '') + ' ' + String(itemTopic || '');
  const bucket = getBucketForItem(pfx, itemText, idx);

  // Count how many items up to idx share the same domain/unit bucket
  let seqInBucket = 1;
  if(Array.isArray(allItems) && allItems.length > idx){
    seqInBucket = 0;
    for(let i = 0; i <= idx; i++){
      const it = allItems[i] || [];
      const b = getBucketForItem(pfx, String(it[0] || '') + ' ' + String(it[1] || ''), i);
      if(b === bucket) seqInBucket++;
    }
  } else {
    seqInBucket = (idx % 4) + 1;
  }

  if(pfx === 'T'){
    return 'T.' + bucket + '.' + gTag + '.' + seqInBucket;
  }
  if(pfx === 'TDE'){
    const gn = Number(g);
    if(gn >= 9 && gn <= 11){
      return 'TDE' + bucket + '.' + seqInBucket;
    }
    return 'TDE.' + gTag + '.' + bucket + '.' + seqInBucket;
  }
  if(pfx === 'FB'){
    const subUnit = Math.ceil(seqInBucket / 2);
    const outNo = ((seqInBucket - 1) % 2) + 1;
    return 'FB.' + gTag + '.' + bucket + '.' + subUnit + '.' + outNo;
  }
  return pfx + '.' + gTag + '.' + bucket + '.' + seqInBucket;
}

const STAGE_META = [
  {
    phase: 'Kavram Girişi & Ön Öğrenme Köprüsü',
    focusPrefix: 'Ön bilgi yoklama ve temel kavram inşası:',
    activityAdd: 'Kısa ön yoklama, somut günlük yaşam/atölye örneğiyle köprü kurma ve sesli düşünerek öğretmen modellemesi.',
    bridgeNote: 'Önceki üniteden temel kavramlar 2 kısa soruyla hatırlatılır.'
  },
  {
    phase: 'Rehberli Uygulama & Bağlamsal Transfer',
    focusPrefix: 'Çoklu örneklerle rehberli uygulama ve transfer:',
    activityAdd: 'İkili/küçük grup istasyonu, yarı yapılandırılmış görev kartları ve anında düzeltici geri bildirim.',
    bridgeNote: 'Geçen hafta kurulan kavram şeması yeni problem durumlarına aktarılır.'
  },
  {
    phase: 'Derinleştirme, Ürün & Süreç Ölçme',
    focusPrefix: 'Bağımsız uygulama, hata analizi ve süreç kontrolü:',
    activityAdd: 'Bağımsız uygulama görevi, sık yapılan hata noktalarının sınıfça analizi ve özet kavram haritası.',
    bridgeNote: 'Hafta içi üretilen çalışma örnekleri üzerinden kalıcılık ve transfer kontrol edilir.'
  }
];

const SUPPORT_STRATEGIES = [
  'Konu akışını 3 maddelik görsel adım kartına bölme ve renkli anahtar sözcük vurgulama.',
  'Çözümlü/tamamlanmış örnek model üzerinden ilk adımı birlikte yapıp ipucunu kademeli azaltma.',
  'Uzun metin veya problem yönergelerini kısa, tek eylemli maddelere ayırarak sunma.',
  'Somut materyal, tablo şablonu veya görsel eşleştirme kartlarıyla çoklu duyusal destek sağlama.',
  'Sınıf içi etkinlikte %25 ek süre tanıma ve gürültüsüz ön sıra/yakın gözetim düzenlemesi yapma.',
  'Yazılı anlatım yükünü azaltıp sözlü açıklama, eşleştirme veya boşluk doldurma seçeneği sunma.',
  'Ön öğretim (pre-teaching) olarak 5 temel terimi ders başında görselli sözlük kartıyla tanıtma.',
  'Görev tamamlama kontrol listesi (yapılacaklar kutusu) ile adım adım öz izleme yaptırma.',
  'Akran eşleşmesiyle güvenli tekrar ve her tamamlanan adımda anında somut geri bildirim verme.',
  'Hesaplama/işlem aşamalarında formül veya kural referans kartı kullanımına izin verme.',
  'Atölye/deney uygulamalarında güvenlik ve işlem sırasını piktogram şemasıyla tezgâhta görünür tutma.',
  'Değerlendirmede soru sayısını temel ölçütü koruyacak biçimde sadeleştirip puntoları büyütme (14 pt).'
];

const ENRICH_STRATEGIES = [
  'Konuyu farklı bir disiplinle ilişkilendiren açık uçlu mini araştırma ve 2 dakikalık sınıf paylaşımı.',
  'Verilen kural veya olguyu tersine çeviren (ör. "Bu koşul değişseydi ne olurdu?") üst düzey analiz görevi.',
  'Sınıf arkadaşları için 2 özgün problem/örnek olay tasarlama ve çözüm anahtarı hazırlama.',
  'Gerçek yaşam verisi veya güncel bir haber/vaka üzerinden kanıta dayalı karşılaştırma tablosu üretme.',
  'Konuyu özetleyen tek sayfalık infografik, kavram haritası veya dijital sunum kartı tasarlama.',
  'İki farklı çözüm stratejisini verimlilik, süre ve hata riski açısından karşılaştırıp savunma.',
  'Atölye/laboratuvar görevinde alternatif malzeme veya tasarım optimizasyonu önerisi geliştirme.',
  'Sık yapılan 3 kavram yanılgısını tespit edip akranlarına açıklayan kısa rehber notu yazma.',
  'Kısa bir vaka senaryosunda eksik veriyi saptama ve bilimsel/mesleki gerekçeyle tamamlama.',
  'Konunun etik, çevre veya toplumsal sürdürülebilirlik boyutunu ele alan 1 paragraflık değerlendirme.',
  'Ölçüm/deney sonuçlarını grafikleştirip eğilim tahmini (ekstrapolasyon) yürütme görevi.',
  'Dönem içi mini portfolyo için özgün bir uygulama ürünü ve öz eleştiri raporu hazırlama.'
];

const ASSESS_INSTRUMENTS = [
  'Tanılayıcı dallanmış ağaç (3 basamaklı ön/son yoklama)',
  '3-2-1 çıkış kartı (3 öğrenilen, 2 örnek, 1 soru)',
  'Kavram karikatürü ile yanılgı tespiti ve sözlü tartışma',
  'Yapılandırılmış grid (9 kutulu kavram eşleştirme)',
  'Analitik dereceli puanlama anahtarı (rubrik) ile uygulama',
  'Süreç gözlem kontrol listesi ve anlık dönüt',
  'Açık uçlu 2 kısa soru ve sınıf içi hata analizi',
  'İkili akran değerlendirme formu ve geliştirme önerisi',
  'Uygulamalı performans görevi (ürün/deney/temrin kontrolü)',
  'Kavram haritası tamamlama ve ilişki puanlama',
  'Ürün dosyası (portfolyo) kontrolü ve öz değerlendirme',
  'Ortak yazılı / beceri sınavı hazırlık yoklaması ve telafi notu'
];

function strHash(s){
  let h = 0;
  const str = String(s || '');
  for(let i = 0; i < str.length; i++){
    h = ((h << 5) - h + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

/**
 * Generates non-repeating weekly detail for a 36-week TYMM annual plan.
 */
function weekDetail(item, slotIdx, slotTotal, weekNo, courseName, grade){
  const unit = item[0] || 'Temel Tema';
  const topic = item[1] || 'Konu Çerçevesi';
  const outcome = item[2] || 'Öğrenme çıktısını bağlamsal olarak uygular.';
  const method = item[3] || 'Aktif öğrenme ve rehberli uygulama';
  const mat = item[4] || 'Ders kitabı, EBA/MEBİ, çalışma yaprağı';

  const stageIdx = slotTotal <= 1 ? (weekNo % 3) : Math.min(2, slotIdx);
  const st = STAGE_META[stageIdx];
  const baseOff = strHash(courseName) % 12;

  // Coprime strides (12 vs 11, lcm=132 > 36) guarantee 0 consecutive repeats and 36 unique differentiation pairs
  const support = SUPPORT_STRATEGIES[(weekNo - 1 + baseOff) % SUPPORT_STRATEGIES.length];
  const enrich = ENRICH_STRATEGIES[((weekNo - 1) % (ENRICH_STRATEGIES.length - 1) + (baseOff % 5)) % ENRICH_STRATEGIES.length];
  const assess = ASSESS_INSTRUMENTS[(weekNo - 1) % ASSESS_INSTRUMENTS.length];

  let subOutcome = outcome;
  if(slotTotal === 2){
    subOutcome = slotIdx === 0
      ? 'Temel düzey: ' + outcome
      : 'Uygulama ve transfer: ' + unit + ' kapsamında edinilen beceriyi yeni örnek/problem durumlarında bağımsız uygular.';
  } else if(slotTotal >= 3){
    if(slotIdx === 0){
      subOutcome = '1. Aşama (Kavram & Modelleme): ' + topic + ' ile ilgili temel kavramları tanır ve öğretmen modellemesiyle adım sırasını kavrar.';
    } else if(slotIdx === 1){
      subOutcome = '2. Aşama (Rehberli Uygulama): ' + outcome;
    } else {
      subOutcome = '3. Aşama (Pekiştirme & Transfer): ' + unit + ' bağlamında bağımsız uygulama/ürün ortaya koyar, hata analiziyle kalıcılığı doğrular.';
    }
  }

  return {
    phase: st.phase,
    focusLine: st.focusPrefix + ' ' + topic,
    subOutcome: subOutcome,
    activity: method + '. ' + st.activityAdd,
    bridgeNote: st.bridgeNote,
    mat: mat,
    support: support,
    enrich: enrich,
    assess: assess
  };
}

global.KR_TYMM = {
  code: makeCode,
  weekDetail: weekDetail,
  gradeTag: gradeTag
};
})(typeof window !== 'undefined' ? window : globalThis);
