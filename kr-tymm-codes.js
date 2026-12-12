/* KapsaRota Local learning targets & 36-Week Pedagogical Progression Engine */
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

// Only explicit, reviewed relationships are shown. Local IDs never imply official alignment.
const reviewed = [
  {grade:'5',course:'Matematik',topic:'7–9 basamaklı sayıları milyonlar-binler-birler bölüğüne ayırıp okuma',code:'MAT.5.1.1'},
  {grade:'5',course:'Matematik',topic:'Çok adımlı günlük yaşam problemlerini çözme',code:'MAT.5.1.2'}
];
function reference(g, course, topic){
  const item=reviewed.find(x=>x.grade===String(g)&&x.course===course&&x.topic===topic);
  return item ? {...item,url:'https://tymm.meb.gov.tr/ortaokul-matematik-dersi/unite/447?kod=D3.3',checked:'2026-12-12'} : null;
}
function makeCode(g,course,idx,domain,topic){
  const ref=reference(g,course,topic);
  return ref ? ref.code : 'KR-'+gradeTag(g)+'-'+strHash(course+'|'+domain+'|'+topic).toString(36).toUpperCase();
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
  code: makeCode, reference,
  weekDetail: weekDetail,
  gradeTag: gradeTag
};
})(typeof window !== 'undefined' ? window : globalThis);
