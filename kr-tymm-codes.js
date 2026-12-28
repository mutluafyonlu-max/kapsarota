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
  {"grade":"5","course":"Matematik","topic":"7–9 basamaklı sayıları milyonlar-binler-birler bölüğüne ayırıp okuma","code":"MAT.5.1.1","url":"https://tymm.meb.gov.tr/ortaokul-matematik-dersi/unite/447","checked":"2026-12-13"},
  {"grade":"5","course":"Matematik","topic":"Çok adımlı günlük yaşam problemlerini çözme","code":"MAT.5.1.2","url":"https://tymm.meb.gov.tr/ortaokul-matematik-dersi/unite/447","checked":"2026-12-13"},
  {"grade":"5","course":"Matematik","topic":"Birim, denk ve bileşik kesirleri modelleme","code":"MAT.5.1.3","url":"https://tymm.meb.gov.tr/ortaokul-matematik-dersi/unite/449","checked":"2026-12-13"},
  {"grade":"5","course":"Matematik","topic":"Ondalık gösterim ve temel yüzde (%10, %25, %50)","code":"MAT.5.1.3","url":"https://tymm.meb.gov.tr/ortaokul-matematik-dersi/unite/449","checked":"2026-12-13"},
  {"grade":"5","course":"Matematik","topic":"Paydası 10, 20, 25, 50, 100 olan kesirleri ondalık ve yüzdeyle eşleştirme","code":"MAT.5.1.3","url":"https://tymm.meb.gov.tr/ortaokul-matematik-dersi/unite/449","checked":"2026-12-13"},
  {"grade":"5","course":"Matematik","topic":"Parantez içeren 2 adımlı doğal sayı işlemlerini sırasıyla çözme","code":"MAT.5.2.2","url":"https://tymm.meb.gov.tr/ortaokul-matematik-dersi/unite/450","checked":"2026-12-13"},
  {"grade":"5","course":"Matematik","topic":"Sayı ve şekil örüntüsünün kuralını bulup devam ettirme","code":"MAT.5.2.3","url":"https://tymm.meb.gov.tr/ortaokul-matematik-dersi/unite/450","checked":"2026-12-13"},
  {"grade":"5","course":"Matematik","topic":"Açı türleri, üçgen-dörtgen özellikleri ve çevre/alan","code":"MAT.5.3.2","url":"https://tymm.meb.gov.tr/ortaokul-matematik-dersi/unite/448","checked":"2026-12-13"},
  {"grade":"5","course":"Türkçe","topic":"120–140 kelimelik metni noktalama vurgusuyla akıcı okuma","code":"T.O.5.2","url":"https://tymm.meb.gov.tr/ortaokul-turkce-dersi/unite/54","checked":"2026-12-13"},
  {"grade":"5","course":"Türkçe","topic":"Bağlamdan sözcük, deyim ve atasözü anlamı çıkarma","code":"T.Y.5.13","url":"https://tymm.meb.gov.tr/ortaokul-turkce-dersi/unite/54","checked":"2026-12-13"},
  {"grade":"5","course":"Türkçe","topic":"Dinlediği metinden 3 anahtar not çıkarıp sunma","code":"T.K.5.1","url":"https://tymm.meb.gov.tr/ortaokul-turkce-dersi/unite/54","checked":"2026-12-13"},
  {"grade":"5","course":"Türkçe","topic":"Planlı giriş-gelişme-sonuç paragrafı yazma","code":"T.Y.5.1","url":"https://tymm.meb.gov.tr/ortaokul-turkce-dersi/unite/54","checked":"2026-12-13"},
  {"grade":"1","course":"Matematik","topic":"0–10 arası rakamları okuma, yazma ve nesneyle eşleştirme","code":"MAT.1.1.1","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=20","checked":"2026-12-28","relation":"related","scope":"Yerel hedefle ilişkili öğrenme çıktısı"},
  {"grade":"1","course":"Matematik","topic":"1–20 arası doğal sayıları okuma, yazma ve sıralama","code":"MAT.1.1.1","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=20","checked":"2026-12-28","relation":"related","scope":"Nicelik ve sayı gösterimi"},
  {"grade":"1","course":"Matematik","topic":"20 içinde az-çok, büyük-küçük ve sayı sıralama","code":"MAT.1.1.4","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=20","checked":"2026-12-28","relation":"related","scope":"Yerel hedefle ilişkili öğrenme çıktısı"},
  {"grade":"1","course":"Matematik","topic":"Küp, silindir, küre modelleri ve 3'lü şekil örüntüsü kurma","code":"MAT.1.1.6","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=20","checked":"2026-12-28","relation":"related","scope":"Şekil örüntüsü"},
  {"grade":"1","course":"Matematik","topic":"Standart olmayan birimlerle (karış, adım) ölçme","code":"MAT.1.1.8","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=26","checked":"2026-12-28","relation":"related","scope":"Yerel hedefle ilişkili öğrenme çıktısı"},
  {"grade":"1","course":"Matematik","topic":"1, 5, 10 ve 20 TL banknot/madeni paraları tanıma","code":"MAT.1.1.9","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=31","checked":"2026-12-28","relation":"related","scope":"Yerel hedefle ilişkili öğrenme çıktısı"},
  {"grade":"1","course":"Matematik","topic":"Toplamı 20'yi geçmeyen eldesiz toplama","code":"MAT.1.2.1","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=34","checked":"2026-12-28","relation":"related","scope":"Yerel hedefle ilişkili öğrenme çıktısı"},
  {"grade":"1","course":"Matematik","topic":"20 içinde onluk bozmadan çıkarma","code":"MAT.1.2.1","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=34","checked":"2026-12-28","relation":"related","scope":"Yerel hedefle ilişkili öğrenme çıktısı"},
  {"grade":"1","course":"Matematik","topic":"20 içinde somut görselle tek adımlı toplama/çıkarma problemi","code":"MAT.1.2.1","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=34","checked":"2026-12-28","relation":"related","scope":"Yerel hedefle ilişkili öğrenme çıktısı"},
  {"grade":"1","course":"Matematik","topic":"10 içinde somut nesneyle verilmeyen toplananı bulma","code":"MAT.1.2.4","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=34","checked":"2026-12-28","relation":"related","scope":"Yerel hedefle ilişkili öğrenme çıktısı"},
  {"grade":"1","course":"Matematik","topic":"Aynı 3 sayıyla (ör. 3, 5, 8) toplama ve çıkarma bağı kurma","code":"MAT.1.2.4","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=34","checked":"2026-12-28","relation":"related","scope":"Yerel hedefle ilişkili öğrenme çıktısı"},
  {"grade":"5","course":"Fen Bilimleri","topic":"Güneş, Dünya ve Ay'ın temel özellikleri ve Ay'ın evreleri","code":"FB.5.1.1","url":"https://tymm.meb.gov.tr/fen-bilimleri-dersi/unite/367","checked":"2026-12-13"},
  {"grade":"5","course":"Fen Bilimleri","topic":"Güneş, Dünya ve Ay'ı büyüklük sıralaması ve dönme/dolanma yönüyle modelleme","code":"FB.5.1.1","url":"https://tymm.meb.gov.tr/fen-bilimleri-dersi/unite/367","checked":"2026-12-13"},
  {"grade":"5","course":"Fen Bilimleri","topic":"Dinamometre ile kuvvet ölçme ve sürtünme kuvveti","code":"FB.5.2.1","url":"https://tymm.meb.gov.tr/fen-bilimleri-dersi/unite/368","checked":"2026-12-13"},
  {"grade":"5","course":"Fen Bilimleri","topic":"Günlük yaşamda sürtünmeyi artıran ve azaltan 8 uygulamayı sınıflandırma","code":"FB.5.2.1","url":"https://tymm.meb.gov.tr/fen-bilimleri-dersi/unite/368","checked":"2026-12-13"},
  {"grade":"5","course":"Fen Bilimleri","topic":"Işığın doğrusal yayılması, saydam-opak madde ve tam gölge","code":"FB.5.4.1","url":"https://tymm.meb.gov.tr/fen-bilimleri-dersi/unite/399","checked":"2026-12-13"},
  {"grade":"5","course":"Fen Bilimleri","topic":"Işık kaynağı ve cisim mesafesi değişince gölge boyunun nasıl değiştiğini belirleme","code":"FB.5.4.1","url":"https://tymm.meb.gov.tr/fen-bilimleri-dersi/unite/399","checked":"2026-12-13"},
  {"grade":"5","course":"Sosyal Bilgiler","topic":"Gruplar, roller ve hak-sorumluluk dengesi","code":"SB.5.1.1","url":"https://tymm.meb.gov.tr/sosyal-bilgiler-dersi/unite/379","checked":"2026-12-13"},
  {"grade":"5","course":"Sosyal Bilgiler","topic":"Yakın çevrenin göreceli konumu, yer şekilleri ve iklim","code":"SB.5.2.1","url":"https://tymm.meb.gov.tr/sosyal-bilgiler-dersi/unite/383","checked":"2026-12-13"},
  {"grade":"5","course":"Sosyal Bilgiler","topic":"Doğal afetler ve dayanışma kurumları (AFAD/Kızılay)","code":"SB.5.2.1","url":"https://tymm.meb.gov.tr/sosyal-bilgiler-dersi/unite/383","checked":"2026-12-13"},
  {"grade":"5","course":"Sosyal Bilgiler","topic":"Anadolu ve Mezopotamya'nın temel uygarlıkları","code":"SB.5.3.1","url":"https://tymm.meb.gov.tr/sosyal-bilgiler-dersi/unite/389","checked":"2026-12-13"},
  {"grade":"5","course":"Sosyal Bilgiler","topic":"Yaşadığı bölgedeki ve Anadolu'daki 6 kültürel mirası (yemek, mimari, el sanatı) tanıma","code":"SB.5.3.1","url":"https://tymm.meb.gov.tr/sosyal-bilgiler-dersi/unite/389","checked":"2026-12-13"},
  {"grade":"2","course":"Matematik","topic":"İki basamaklı sayıları onluk-birlik olarak çözümleme","code":"MAT.2.1.2","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=51","checked":"2026-12-28","relation":"related","scope":"Yerel hedefle ilişkili öğrenme çıktısı"},
  {"grade":"2","course":"Matematik","topic":"Verilen 3 kategorili çetele tablosundan 4 soruyu yanıtlama","code":"MAT.2.4.1","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=80","checked":"2026-12-28","relation":"related","scope":"Yerel hedefle ilişkili öğrenme çıktısı"},
  {"grade":"2","course":"Matematik","topic":"Basit şekillerde simetri doğrusu ve örüntü","code":"MAT.2.3.7","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=76","checked":"2026-12-28","relation":"related","scope":"Simetrik şekli ayırt etme"},
  {"grade":"2","course":"Matematik","topic":"Santimetre/metre ile uzunluk ve kilogram ile tartma","code":"MAT.2.1.10","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=57","checked":"2026-12-28","relation":"related","scope":"Yerel hedefle ilişkili öğrenme çıktısı"},
  {"grade":"2","course":"Matematik","topic":"Kuruş-TL temel hesabı ve çeyrek saat okuma","code":"MAT.2.1.8","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=57","checked":"2026-12-28","relation":"related","scope":"Para değerleri"},
  {"grade":"2","course":"Matematik","topic":"Bütün, yarım ve çeyrek ilişkisini modelleme","code":"MAT.2.1.7","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=57","checked":"2026-12-28","relation":"related","scope":"Yerel hedefle ilişkili öğrenme çıktısı"},
  {"grade":"6","course":"Matematik","topic":"2–3 basamaklı sayılarda 4, 6, 9 bölünebilme ve iki sayının ortak katlarını bulma","code":"MAT.6.1.2","url":"https://tymm.meb.gov.tr/ortaokul-matematik-dersi/unite/456","checked":"2026-12-13"},
  {"grade":"6","course":"Matematik","topic":"Asal sayılar, çarpan ağacı ve 2-3-5-10 bölünebilme","code":"MAT.6.1.3","url":"https://tymm.meb.gov.tr/ortaokul-matematik-dersi/unite/456","checked":"2026-12-13"},
  {"grade":"6","course":"Matematik","topic":"Basit oran ve sözel ifadeyi cebirsel yazma","code":"MAT.6.2.1","url":"https://tymm.meb.gov.tr/ortaokul-matematik-dersi/unite/458","checked":"2026-12-13"},
  {"grade":"6","course":"Matematik","topic":"x = 3 veya a = 5 verildiğinde '2x + 4' biçimindeki cebirsel ifadelerin değerini bulma","code":"MAT.6.2.1","url":"https://tymm.meb.gov.tr/ortaokul-matematik-dersi/unite/458","checked":"2026-12-13"},
  {"grade":"6","course":"Matematik","topic":"Tümler, bütünler ve ters açıları hesaplama","code":"MAT.6.3.4","url":"https://tymm.meb.gov.tr/ortaokul-matematik-dersi/unite/459","checked":"2026-12-13"},
  {"grade":"6","course":"Matematik","topic":"Üçgen ve paralelkenar alanı, çember çevresi","code":"MAT.6.3.4","url":"https://tymm.meb.gov.tr/ortaokul-matematik-dersi/unite/459","checked":"2026-12-13"},
  {"grade":"6","course":"Fen Bilimleri","topic":"Gezegenlerin sırası, iç/dış gezegen ve Güneş-Ay tutulması","code":"FB.6.1.1","url":"https://tymm.meb.gov.tr/fen-bilimleri-dersi/unite/409","checked":"2026-12-13"},
  {"grade":"6","course":"Fen Bilimleri","topic":"Asteroit, meteor ve gök taşı farkını görsel süreç üzerinde ayırt etme","code":"FB.6.1.4","url":"https://tymm.meb.gov.tr/fen-bilimleri-dersi/unite/409","checked":"2026-12-13"},
  {"grade":"6","course":"Fen Bilimleri","topic":"Bileşke kuvvet (dengelenmiş/dengelenmemiş) ve sürat hesabı","code":"FB.6.2.1","url":"https://tymm.meb.gov.tr/fen-bilimleri-dersi/unite/410","checked":"2026-12-13"},
  {"grade":"6","course":"Fen Bilimleri","topic":"Sabit süratli hareketin yol–zaman ve sürat–zaman grafiğinden veri okuma","code":"FB.6.2.3","url":"https://tymm.meb.gov.tr/fen-bilimleri-dersi/unite/410","checked":"2026-12-13"},
  {"grade":"6","course":"Fen Bilimleri","topic":"Sinir sistemi, duyu organları ve sistem sağlığı","code":"FB.6.3.1","url":"https://tymm.meb.gov.tr/fen-bilimleri-dersi/unite/411","checked":"2026-12-13"},
  {"grade":"9","course":"Matematik","topic":"Gerçek sayılar, üslü ve köklü temel özellikler","code":"MAT.9.1.1","url":"https://tymm.meb.gov.tr/matematik-dersi/unite/21","checked":"2026-12-13"},
  {"grade":"9","course":"Matematik","topic":"Gerçek sayı aralıklarını sayı doğrusunda gösterme ve |x − a| = b denklemini çözme","code":"MAT.9.1.2","url":"https://tymm.meb.gov.tr/matematik-dersi/unite/21","checked":"2026-12-13"},
  {"grade":"9","course":"Matematik","topic":"Doğrusal ilişki ve grafik yorumlama","code":"MAT.9.2.1","url":"https://tymm.meb.gov.tr/matematik-dersi/unite/23","checked":"2026-12-13"},
  {"grade":"9","course":"Matematik","topic":"Birinci dereceden denklem ve eşitsizlik çözme","code":"MAT.9.2.3","url":"https://tymm.meb.gov.tr/matematik-dersi/unite/23","checked":"2026-12-13"},
  {"grade":"9","course":"Matematik","topic":"2x + y = 10 ve x − y = 2 biçimindeki basit iki bilinmeyenli sistemleri yok etme yöntemiyle çözme","code":"MAT.9.2.3","url":"https://tymm.meb.gov.tr/matematik-dersi/unite/23","checked":"2026-12-13"},
  {"grade":"9","course":"Matematik","topic":"9. sınıf düzeyinde tek değişkenli 6 günlük yaşam (sayı, yaş, etiket yüzde) problemini denkleme dökme","code":"MAT.9.2.3","url":"https://tymm.meb.gov.tr/matematik-dersi/unite/23","checked":"2026-12-13"},
  {"grade":"3","course":"Matematik","topic":"Üç basamaklı doğal sayıları okuma, yazma ve yuvarlama","code":"MAT.3.1.1","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=84","checked":"2026-12-28","relation":"related","scope":"Sayıları okuma ve yazma"},
  {"grade":"3","course":"Matematik","topic":"Üç basamaklı sayıda yüzler, onlar ve birler basamağı değerini bulma","code":"MAT.3.1.2","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=84","checked":"2026-12-28","relation":"related","scope":"Yerel hedefle ilişkili öğrenme çıktısı"},
  {"grade":"3","course":"Matematik","topic":"Üç basamaklı tek-çift sayıları ayırma ve 1–20 Romen rakamlarını okuma","code":"MAT.3.1.5","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=84","checked":"2026-12-28","relation":"related","scope":"Tek ve çift sayılar"},
  {"grade":"3","course":"Matematik","topic":"Saat-dakika dönüşümü ve basit süre hesaplama","code":"MAT.3.1.13","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=91","checked":"2026-12-28","relation":"related","scope":"Zaman birimleri"},
  {"grade":"3","course":"Matematik","topic":"Üç basamaklı eldeli toplama ve onluk bozarak çıkarma","code":"MAT.3.2.2","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=99","checked":"2026-12-28","relation":"related","scope":"Yerel hedefle ilişkili öğrenme çıktısı"},
  {"grade":"3","course":"Matematik","topic":"Toplama-çıkarma veya çarpma-toplama içeren 2 adımlı problem çözme","code":"MAT.3.2.6","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=99","checked":"2026-12-28","relation":"related","scope":"Yerel hedefle ilişkili öğrenme çıktısı"},
  {"grade":"3","course":"Matematik","topic":"Küp, prizma, silindir ve koninin temel özellikleri","code":"MAT.3.3.1","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=107","checked":"2026-12-28","relation":"related","scope":"Yerel hedefle ilişkili öğrenme çıktısı"},
  {"grade":"3","course":"Matematik","topic":"Metre-santimetre dönüşümü ve çevre uzunluğu","code":"MAT.3.3.4","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=107","checked":"2026-12-28","relation":"related","scope":"Uzunluk ölçümü"},
  {"grade":"3","course":"Matematik","topic":"Litre-yarım litre ve kilogram-gram temel ilişkisi","code":"MAT.3.3.5","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=107","checked":"2026-12-28","relation":"related","scope":"Sıvı ölçümü"},
  {"grade":"7","course":"Matematik","topic":"Tam sayılarla toplama, çıkarma, çarpma ve bölme","code":"MAT.7.1.1","url":"https://tymm.meb.gov.tr/ortaokul-matematik-dersi/unite/463","checked":"2026-12-13"},
  {"grade":"7","course":"Matematik","topic":"Devirli/sonlu ondalık gösterim ve iki adımlı rasyonel sayı işlemlerini çözme","code":"MAT.7.1.2","url":"https://tymm.meb.gov.tr/ortaokul-matematik-dersi/unite/463","checked":"2026-12-13"},
  {"grade":"7","course":"Matematik","topic":"Rasyonel sayıları sıralama ve temel işlemler","code":"MAT.7.1.3","url":"https://tymm.meb.gov.tr/ortaokul-matematik-dersi/unite/463","checked":"2026-12-13"},
  {"grade":"7","course":"Matematik","topic":"Benzer terimleri birleştirme ve bir doğal sayıyı cebirsel ifadeyle çarpma","code":"MAT.7.2.1","url":"https://tymm.meb.gov.tr/ortaokul-matematik-dersi/unite/465","checked":"2026-12-13"},
  {"grade":"7","course":"Matematik","topic":"Birinci dereceden bir bilinmeyenli denklem çözme","code":"MAT.7.2.2","url":"https://tymm.meb.gov.tr/ortaokul-matematik-dersi/unite/465","checked":"2026-12-13"},
  {"grade":"7","course":"Matematik","topic":"'Bir sayının 3 katının 5 fazlası 26'dır' türünden sözel problemleri denkleme dönüştürme","code":"MAT.7.2.2","url":"https://tymm.meb.gov.tr/ortaokul-matematik-dersi/unite/465","checked":"2026-12-13"},
  {"grade":"7","course":"Matematik","topic":"Sayı örüntüsünün kuralını n ile ifade etme","code":"MAT.7.2.3","url":"https://tymm.meb.gov.tr/ortaokul-matematik-dersi/unite/465","checked":"2026-12-13"},
  {"grade":"7","course":"Fen Bilimleri","topic":"Uzay teknolojileri, yıldız yaşamı, galaksi ve ışık yılı","code":"FB.7.1.1","url":"https://tymm.meb.gov.tr/fen-bilimleri-dersi/unite/416","checked":"2026-12-13"},
  {"grade":"7","course":"Fen Bilimleri","topic":"Yapay uydu işlevlerini (haberleşme/gözlem) ve uzay kirliliğine karşı önlemleri eşleştirme","code":"FB.7.1.3","url":"https://tymm.meb.gov.tr/fen-bilimleri-dersi/unite/416","checked":"2026-12-13"},
  {"grade":"7","course":"Fen Bilimleri","topic":"Kütle-ağırlık farkı, fiziksel iş, kinetik ve potansiyel enerji","code":"FB.7.2.1","url":"https://tymm.meb.gov.tr/fen-bilimleri-dersi/unite/429","checked":"2026-12-13"},
  {"grade":"7","course":"Fen Bilimleri","topic":"Sarkaç veya kaykay rampasında potansiyel–kinetik enerji dönüşümünü ve sürtünmenin ısı etkisini yorumlama","code":"FB.7.2.1","url":"https://tymm.meb.gov.tr/fen-bilimleri-dersi/unite/429","checked":"2026-12-13"},
  {"grade":"4","course":"Matematik","topic":"Kesir modellerini basit, bileşik ve tam sayılı kesir olarak ayırma","code":"MAT.4.1.6","url":"https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/299","checked":"2026-12-13"},
  {"grade":"4","course":"Matematik","topic":"Payı veya paydası eşit kesirleri sıralama","code":"MAT.4.1.9","url":"https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/299","checked":"2026-12-13"},
  {"grade":"4","course":"Matematik","topic":"Verilen sayının basit kesir kadarını (ör. 24'ün 3/4'ü) hesaplama","code":"MAT.4.1.10","url":"https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/299","checked":"2026-12-13"},
  {"grade":"4","course":"Matematik","topic":"Paydaları eşit kesirlerde toplama ve çıkarma","code":"MAT.4.1.11","url":"https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/299","checked":"2026-12-13"},
  {"grade":"4","course":"Matematik","topic":"Saat-dakika, metre-cm, kg-g ve litre-mL dönüşümleri","code":"MAT.4.1.13","url":"https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/299","checked":"2026-12-13"},
  {"grade":"4","course":"Matematik","topic":"4 basamaklı doğal sayılarda eldeli toplama ve onluk bozarak çıkarma","code":"MAT.4.2.1","url":"https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/300","checked":"2026-12-13"},
  {"grade":"4","course":"Matematik","topic":"Üç basamaklı sayılarla çarpma ve iki basamaklıya bölme","code":"MAT.4.2.1","url":"https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/300","checked":"2026-12-13"},
  {"grade":"4","course":"Matematik","topic":"Doğal sayıları 10, 100 ve 1000 ile kısa yoldan çarpma ve bölme","code":"MAT.4.2.1","url":"https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/300","checked":"2026-12-13"},
  {"grade":"4","course":"Matematik","topic":"İki işlemli günlük yaşam problemlerini çözme","code":"MAT.4.2.1","url":"https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/300","checked":"2026-12-13"},
  {"grade":"8","course":"Matematik","topic":"EBOB-EKOK temeli ve temel üslü ifade kuralları","code":"MAT.8.1.1","url":"https://tymm.meb.gov.tr/ortaokul-matematik-dersi/unite/472","checked":"2026-12-13"},
  {"grade":"8","course":"Matematik","topic":"Aynı tabanlı/üslü ifadelerde çarpma-bölme ve a⁻ⁿ = 1/aⁿ kuralını uygulama","code":"MAT.8.1.1","url":"https://tymm.meb.gov.tr/ortaokul-matematik-dersi/unite/472","checked":"2026-12-13"},
  {"grade":"8","course":"Matematik","topic":"Tam kare sayılar ve temel kareköklü işlemler","code":"MAT.8.1.2","url":"https://tymm.meb.gov.tr/ortaokul-matematik-dersi/unite/472","checked":"2026-12-13"},
  {"grade":"8","course":"Matematik","topic":"Koordinat düzleminde (x, y) noktası işaretleme ve x=0, y=0 vererek doğru grafiği çizme","code":"MAT.8.2.1","url":"https://tymm.meb.gov.tr/ortaokul-matematik-dersi/unite/473","checked":"2026-12-13"},
  {"grade":"8","course":"Matematik","topic":"Birinci dereceden denklem, eğim ve grafik","code":"MAT.8.2.1","url":"https://tymm.meb.gov.tr/ortaokul-matematik-dersi/unite/473","checked":"2026-12-13"},
  {"grade":"8","course":"Fen Bilimleri","topic":"Eksen eğikliği, mevsim oluşumu ve iklim-hava olayı farkı","code":"FB.8.1.2","url":"https://tymm.meb.gov.tr/fen-bilimleri-dersi/unite/435","checked":"2026-12-13"},
  {"grade":"8","course":"Fen Bilimleri","topic":"21 Haziran, 21 Aralık, 21 Mart ve 23 Eylül tarihlerinde yarım küre mevsimlerini eşleştirme","code":"FB.8.1.2","url":"https://tymm.meb.gov.tr/fen-bilimleri-dersi/unite/435","checked":"2026-12-13"},
  {"grade":"8","course":"Fen Bilimleri","topic":"Kaldıraç, makara ve eğik düzlemde kuvvet kazancı","code":"FB.8.2.1","url":"https://tymm.meb.gov.tr/fen-bilimleri-dersi/unite/436","checked":"2026-12-13"},
  {"grade":"8","course":"Fen Bilimleri","topic":"DNA, gen, kromozom, çaprazlama, mutasyon ve adaptasyon","code":"FB.8.3.8","url":"https://tymm.meb.gov.tr/fen-bilimleri-dersi/unite/437","checked":"2026-12-13"},
  {"grade":"6","course":"Sosyal Bilgiler","topic":"Ortak kültürel değerler ve önyargıdan kaçınma","code":"SB.6.1.2","url":"https://tymm.meb.gov.tr/sosyal-bilgiler-dersi/unite/417","checked":"2026-12-13"},
  {"grade":"6","course":"Sosyal Bilgiler","topic":"Paralel-meridyen, Türkiye'nin mutlak konumu ve iklim tipleri","code":"SB.6.2.1","url":"https://tymm.meb.gov.tr/sosyal-bilgiler-dersi/unite/418","checked":"2026-12-13"},
  {"grade":"6","course":"Sosyal Bilgiler","topic":"Türk Cumhuriyetleri ve komşularla kültürel-ekonomik bağ","code":"SB.6.2.3","url":"https://tymm.meb.gov.tr/sosyal-bilgiler-dersi/unite/418","checked":"2026-12-13"},
  {"grade":"6","course":"Sosyal Bilgiler","topic":"İlk Türk devletleri ve İslamiyet'in kabulü","code":"SB.6.3.1","url":"https://tymm.meb.gov.tr/sosyal-bilgiler-dersi/unite/419","checked":"2026-12-13"},
  {"grade":"6","course":"Sosyal Bilgiler","topic":"Malazgirt (1071) ve Miryokefalon (1176) ile İpek Yolu'nun kültürel etkisini sıralama","code":"SB.6.3.2","url":"https://tymm.meb.gov.tr/sosyal-bilgiler-dersi/unite/419","checked":"2026-12-13"},
  {"grade":"7","course":"Sosyal Bilgiler","topic":"Etkili iletişim, Ben dili ve kitle iletişim özgürlüğü","code":"SB.7.1.1","url":"https://tymm.meb.gov.tr/sosyal-bilgiler-dersi/unite/423","checked":"2026-12-13"},
  {"grade":"7","course":"Sosyal Bilgiler","topic":"Yargılama, emir verme, alay etme gibi iletişim engellerini ve tekzip/özel hayat hakkını tanıma","code":"SB.7.1.1","url":"https://tymm.meb.gov.tr/sosyal-bilgiler-dersi/unite/423","checked":"2026-12-13"},
  {"grade":"7","course":"Sosyal Bilgiler","topic":"İklim değişikliği, açlık ve uluslararası kuruluşlar (BM/UNESCO)","code":"SB.7.2.1","url":"https://tymm.meb.gov.tr/sosyal-bilgiler-dersi/unite/424","checked":"2026-12-13"},
  {"grade":"7","course":"Sosyal Bilgiler","topic":"Osmanlı kuruluş, yükselme, fetihler ve ıslahatlar","code":"SB.7.3.1","url":"https://tymm.meb.gov.tr/sosyal-bilgiler-dersi/unite/425","checked":"2026-12-13"},
  {"grade":"7","course":"Sosyal Bilgiler","topic":"Osmanlı'nın Balkanlarda kalıcılığını sağlayan iskân/istimalet politikasını ve 1453 fethinin sonuçlarını ayırma","code":"SB.7.3.1","url":"https://tymm.meb.gov.tr/sosyal-bilgiler-dersi/unite/425","checked":"2026-12-13"},
  {"grade":"6","course":"Türkçe","topic":"Aynı sözcüğün 4 farklı cümledeki yan ve mecaz anlamlarını eşleştirme","code":"T.O.6.5","url":"https://tymm.meb.gov.tr/ortaokul-turkce-dersi/unite/104","checked":"2026-12-13"},
  {"grade":"6","course":"Türkçe","topic":"Benzetme, kişileştirme ve konuşturma sanatları","code":"T.O.6.20","url":"https://tymm.meb.gov.tr/ortaokul-turkce-dersi/unite/278","checked":"2026-12-13"},
  {"grade":"6","course":"Türkçe","topic":"Kısa metin ve dizelerde abartma ve karşıtlık söz sanatlarını ayırt etme","code":"T.O.6.20","url":"https://tymm.meb.gov.tr/ortaokul-turkce-dersi/unite/278","checked":"2026-12-13"},
  {"grade":"6","course":"Türkçe","topic":"Metindeki düşünceyi geliştirme yollarını fark etme","code":"T.O.6.19","url":"https://tymm.meb.gov.tr/ortaokul-turkce-dersi/unite/124","checked":"2026-12-13"},
  {"grade":"6","course":"Türkçe","topic":"Paragrafta giriş, gelişme ve sonuç cümlesi sıralama","code":"T.O.6.17","url":"https://tymm.meb.gov.tr/ortaokul-turkce-dersi/unite/124","checked":"2026-12-13"},
  {"grade":"6","course":"Türkçe","topic":"İnfografik ve karikatürden ana ileti çıkarma","code":"T.O.6.7","url":"https://tymm.meb.gov.tr/ortaokul-turkce-dersi/unite/124","checked":"2026-12-13"},
  {"grade":"6","course":"Türkçe","topic":"Dinlediği kısa belgesel/sunumdan 4 maddelik özet","code":"T.D.6.21","url":"https://tymm.meb.gov.tr/ortaokul-turkce-dersi/unite/124","checked":"2026-12-13"},
  {"grade":"6","course":"Türkçe","topic":"Sayıların, bağlaç olan de/ki'nin ve tarihlerin yazımındaki hataları düzeltme","code":"T.Y.6.21","url":"https://tymm.meb.gov.tr/ortaokul-turkce-dersi/unite/278","checked":"2026-12-13"},
  {"grade":"6","course":"Türkçe","topic":"Bilgilendirici veya hikâye edici kısa metin yazma","code":"T.Y.6.1","url":"https://tymm.meb.gov.tr/ortaokul-turkce-dersi/unite/278","checked":"2026-12-13"},
  {"grade":"7","course":"Türkçe","topic":"İki kısa metnin konu ve bakış açısını karşılaştırma","code":"T.O.7.10","url":"https://tymm.meb.gov.tr/ortaokul-turkce-dersi/unite/293","checked":"2026-12-13"},
  {"grade":"7","course":"Türkçe","topic":"Öyküleme, betimleme ve açıklamayı tanıma","code":"T.O.7.18","url":"https://tymm.meb.gov.tr/ortaokul-turkce-dersi/unite/291","checked":"2026-12-13"},
  {"grade":"7","course":"Türkçe","topic":"Görüşünü 2 gerekçeyle destekleyen paragraf yazma","code":"T.Y.7.11","url":"https://tymm.meb.gov.tr/ortaokul-turkce-dersi/unite/309","checked":"2026-12-13"},
  {"grade":"7","course":"Türkçe","topic":"Güncel bir konuda 3 paragraflık deneme/düşünce yazısı","code":"T.Y.7.11","url":"https://tymm.meb.gov.tr/ortaokul-turkce-dersi/unite/309","checked":"2026-12-13"},
  {"grade":"7","course":"Türkçe","topic":"Noktalı virgül, iki nokta ve tırnak işaretinin işlevsel kullanımını uygulama","code":"T.Y.7.21","url":"https://tymm.meb.gov.tr/ortaokul-turkce-dersi/unite/312","checked":"2026-12-13"},
  {"grade":"7","course":"Türkçe","topic":"Kısa araştırma konusunu 3 dakikalık sunumla aktarma","code":"T.K.7.10","url":"https://tymm.meb.gov.tr/ortaokul-turkce-dersi/unite/312","checked":"2026-12-13"},
  {"grade":"8","course":"Türkçe","topic":"Harita, tablo ve metin içeren çoklu bilgi kaynağından 4 çıkarım sorusunu çözme","code":"T.O.8.6","url":"https://tymm.meb.gov.tr/ortaokul-turkce-dersi/unite/323","checked":"2026-12-13"},
  {"grade":"8","course":"Türkçe","topic":"Sık karıştırılan yazım kuralları ve noktalama","code":"T.Y.8.21","url":"https://tymm.meb.gov.tr/ortaokul-turkce-dersi/unite/350","checked":"2026-12-13"},
  {"grade":"8","course":"Türkçe","topic":"Okuduğu metinle ilgili değerlendirme paragrafı","code":"T.Y.8.13","url":"https://tymm.meb.gov.tr/ortaokul-turkce-dersi/unite/345","checked":"2026-12-13"},
  {"grade":"9","course":"Fizik","topic":"Temel-türetilmiş ve skaler-vektörel büyüklükler","code":"FİZ.9.1.1","url":"https://tymm.meb.gov.tr/fizik-dersi/unite/43","checked":"2026-12-13"},
  {"grade":"9","course":"Fizik","topic":"7 temel büyüklüğü (KISA MUZ) SI birimi ve ölçüm aracıyla eşleştirme","code":"FİZ.9.2.1","url":"https://tymm.meb.gov.tr/fizik-dersi/unite/57","checked":"2026-12-13"},
  {"grade":"9","course":"Fizik","topic":"Konum, yer değiştirme, sürat, hız ve ivme kavramları","code":"FİZ.9.2.1","url":"https://tymm.meb.gov.tr/fizik-dersi/unite/57","checked":"2026-12-13"},
  {"grade":"9","course":"Kimya","topic":"Kimya alt disiplinleri, ilk 20 element ve yaygın bileşikler","code":"KİM.9.1.1","url":"https://tymm.meb.gov.tr/kimya-dersi/unite/92","checked":"2026-12-13"},
  {"grade":"9","course":"Kimya","topic":"Laboratuvar güvenlik sembolleri ve temel cam malzemeler","code":"KİM.9.1.2","url":"https://tymm.meb.gov.tr/kimya-dersi/unite/92","checked":"2026-12-13"},
  {"grade":"9","course":"Kimya","topic":"Basit iyonik ve kovalent bileşiklerin (NaCl, MgO, H₂O, CO₂) formülünü adıyla eşleştirme","code":"KİM.9.2.1","url":"https://tymm.meb.gov.tr/kimya-dersi/unite/121","checked":"2026-12-13"},
  {"grade":"9","course":"Kimya","topic":"İyonik, kovalent ve metalik bağ temel ayrımı","code":"KİM.9.2.1","url":"https://tymm.meb.gov.tr/kimya-dersi/unite/121","checked":"2026-12-13"},
  {"grade":"9","course":"Kimya","topic":"Sıvılarda viskozite (bal–su) ve sıcaklığın akışkanlığa etkisini günlük örneklerle yorumlama","code":"KİM.9.2.12","url":"https://tymm.meb.gov.tr/kimya-dersi/unite/121","checked":"2026-12-13"},
  {"grade":"9","course":"Kimya","topic":"Hidrojen bağı ve fiziksel-kimyasal değişim farkı","code":"KİM.9.2.12","url":"https://tymm.meb.gov.tr/kimya-dersi/unite/121","checked":"2026-12-13"},
  {"grade":"9","course":"Biyoloji","topic":"Gözlem, hipotez, kontrollü deney ve sonuç basamakları","code":"BİY.9.1.1","url":"https://tymm.meb.gov.tr/biyoloji-dersi/unite/2","checked":"2026-12-13"},
  {"grade":"9","course":"Biyoloji","topic":"Hücresel yapı, metabolizma, homeostazi ve adaptasyon","code":"BİY.9.1.3","url":"https://tymm.meb.gov.tr/biyoloji-dersi/unite/2","checked":"2026-12-13"},
  {"grade":"9","course":"Biyoloji","topic":"Virüslerin canlı/cansız ara özelliklerini, antibiyotiğin virüse etki etmediğini ve aşı korumasını açıklama","code":"BİY.9.1.3","url":"https://tymm.meb.gov.tr/biyoloji-dersi/unite/2","checked":"2026-12-13"},
  {"grade":"9","course":"Biyoloji","topic":"Su, mineraller, asit-baz ve tuzların canlıdaki görevi","code":"BİY.9.1.4","url":"https://tymm.meb.gov.tr/biyoloji-dersi/unite/2","checked":"2026-12-13"},
  {"grade":"9","course":"Biyoloji","topic":"Karbonhidrat, yağ, protein, enzim ve vitaminler","code":"BİY.9.1.4","url":"https://tymm.meb.gov.tr/biyoloji-dersi/unite/2","checked":"2026-12-13"},
  {"grade":"9","course":"Biyoloji","topic":"Prokaryot-ökaryot farkı ve temel organel görevleri","code":"BİY.9.2.1","url":"https://tymm.meb.gov.tr/biyoloji-dersi/unite/3","checked":"2026-12-13"},
  {"grade":"9","course":"Biyoloji","topic":"Difüzyon, osmoz, aktif taşıma, endositoz ve ekzositoz","code":"BİY.9.2.1","url":"https://tymm.meb.gov.tr/biyoloji-dersi/unite/3","checked":"2026-12-13"},
  {"grade":"9","course":"Tarih","topic":"Tarihin konusu, kaynak türleri (birincil/ikincil) ve takvimler","code":"TAR.9.1.2","url":"https://tymm.meb.gov.tr/tarih-dersi/unite/26","checked":"2026-12-13"},
  {"grade":"9","course":"Tarih","topic":"Kısa tarihî metinden neden-sonuç ilişkisi çıkarma","code":"TAR.9.1.3","url":"https://tymm.meb.gov.tr/tarih-dersi/unite/26","checked":"2026-12-13"},
  {"grade":"9","course":"Coğrafya","topic":"Coğrafyanın bölümleri (fiziki/beşerî) ve doğa-insan etkileşimi","code":"COĞ.9.1.1","url":"https://tymm.meb.gov.tr/cografya-dersi/unite/28","checked":"2026-12-13"},
  {"grade":"9","course":"Türk Dili ve Edebiyatı","topic":"Şiir ve hikâyede tema, yapı ve bakış açısı","code":"TDE2.2","url":"https://tymm.meb.gov.tr/turk-dili-ve-edebiyati-dersi/unite/101","checked":"2026-12-13"},
  {"grade":"9","course":"Türk Dili ve Edebiyatı","topic":"Olay örgüsü, mekân, zaman ve kişi kadrosu analizi","code":"TDE2.3","url":"https://tymm.meb.gov.tr/turk-dili-ve-edebiyati-dersi/unite/106","checked":"2026-12-13"},
  {"grade":"9","course":"Türk Dili ve Edebiyatı","topic":"Anlatım biçimleri ve düşünceyi geliştirme yolları","code":"TDE2.2","url":"https://tymm.meb.gov.tr/turk-dili-ve-edebiyati-dersi/unite/112","checked":"2026-12-13"},
  {"grade":"9","course":"Türk Dili ve Edebiyatı","topic":"Giriş, iki gerekçe ve sonuçlu görüş yazısı","code":"TDE4.1","url":"https://tymm.meb.gov.tr/turk-dili-ve-edebiyati-dersi/unite/76","checked":"2026-12-13"},
  {"grade":"9","course":"Türk Dili ve Edebiyatı","topic":"Hazırlıklı 2–3 dakikalık akademik sunum","code":"TDE3.1","url":"https://tymm.meb.gov.tr/turk-dili-ve-edebiyati-dersi/unite/76","checked":"2026-12-13"},
  {"grade":"10","course":"Türk Dili ve Edebiyatı","topic":"Destan, halk hikâyesi ve mesnevi temel özellikleri","code":"TDE2.2","url":"https://tymm.meb.gov.tr/turk-dili-ve-edebiyati-dersi/unite/256","checked":"2026-12-13"},
  {"grade":"10","course":"Türk Dili ve Edebiyatı","topic":"Dede Korkut Hikâyeleri'nin nazım-nesir karışık yapısını ve destandan halk hikâyesine geçişi tanıma","code":"TDE2.3","url":"https://tymm.meb.gov.tr/turk-dili-ve-edebiyati-dersi/unite/261","checked":"2026-12-13"},
  {"grade":"10","course":"Türk Dili ve Edebiyatı","topic":"Koşuk, sagu, gazel ve kaside temel özellikleri","code":"TDE2.3","url":"https://tymm.meb.gov.tr/turk-dili-ve-edebiyati-dersi/unite/242","checked":"2026-12-13"},
  {"grade":"10","course":"Fizik","topic":"Elektrik enerjisi (E = P·t, kWh) hesabını ve sigorta/topraklama güvenliğini günlük örnekle çözme","code":"FİZ.10.3.7","url":"https://tymm.meb.gov.tr/fizik-dersi/unite/111","checked":"2026-12-13"},
  {"grade":"10","course":"Fizik","topic":"Dalga boyu, frekans, periyot ve ses/deprem dalgaları","code":"FİZ.10.4.2","url":"https://tymm.meb.gov.tr/fizik-dersi/unite/122","checked":"2026-12-13"},
  {"grade":"10","course":"Fizik","topic":"Mekanik/elektromanyetik ve enine/boyuna dalgaları sınıflandırıp sabit/serbest uç yansımasını çizme","code":"FİZ.10.4.3","url":"https://tymm.meb.gov.tr/fizik-dersi/unite/122","checked":"2026-12-13"},
  {"grade":"10","course":"Kimya","topic":"Mol, Avogadro sayısı ve mol kütlesi (n=m/MA) temeli","code":"KİM.10.1.4","url":"https://tymm.meb.gov.tr/kimya-dersi/unite/138","checked":"2026-12-13"},
  {"grade":"10","course":"Kimya","topic":"Basit 6 kimyasal tepkime denklemini katsayılarla denkleştirip katsayı-mol oranını okuma","code":"KİM.10.1.6","url":"https://tymm.meb.gov.tr/kimya-dersi/unite/138","checked":"2026-12-13"},
  {"grade":"10","course":"Kimya","topic":"Yanma, sentez, analiz ve asit-baz tepkime türleri","code":"KİM.10.1.3","url":"https://tymm.meb.gov.tr/kimya-dersi/unite/138","checked":"2026-12-13"},
  {"grade":"10","course":"Tarih","topic":"Malazgirt, ilk beylikler, Haçlı Seferleri ve kervansaraylar","code":"TAR.10.1.1","url":"https://tymm.meb.gov.tr/tarih-dersi/unite/36","checked":"2026-12-13"},
  {"grade":"10","course":"Tarih","topic":"Osmanlı'nın kısa sürede büyüme nedenleri ve iskan politikası","code":"TAR.10.2.4","url":"https://tymm.meb.gov.tr/tarih-dersi/unite/39","checked":"2026-12-13"},
  {"grade":"10","course":"Tarih","topic":"İstanbul'un Fethi (1453), Yavuz ve Kanuni dönemi","code":"TAR.10.3.1","url":"https://tymm.meb.gov.tr/tarih-dersi/unite/48","checked":"2026-12-13"},
  {"grade":"10","course":"Tarih","topic":"Keşiflerin ve Rönesans'ın Osmanlı'ya ekonomik etkileri","code":"TAR.10.3.3","url":"https://tymm.meb.gov.tr/tarih-dersi/unite/48","checked":"2026-12-13"},
  {"grade":"10","course":"Coğrafya","topic":"Levha tektoniği, orojenez, volkanizma ve deprem kuşakları","code":"COĞ.10.3.1","url":"https://tymm.meb.gov.tr/cografya-dersi/unite/63","checked":"2026-12-13"},
  {"grade":"10","course":"Coğrafya","topic":"Birincil, ikincil ve üçüncül ekonomik faaliyet ayrımı","code":"COĞ.10.5.1","url":"https://tymm.meb.gov.tr/cografya-dersi/unite/89","checked":"2026-12-13"},
  {"grade":"10","course":"Coğrafya","topic":"Tarım, sanayi ve hizmet sektörü çalışan yüzdelerine bakarak 4 ülkenin gelişmişliğini karşılaştırma","code":"COĞ.10.5.2","url":"https://tymm.meb.gov.tr/cografya-dersi/unite/89","checked":"2026-12-13"},
  {"grade":"10","course":"Matematik","topic":"Temel sayma ilkesi ve basit olasılık hesabı","code":"MAT.10.5.1","url":"https://tymm.meb.gov.tr/matematik-dersi/unite/251","checked":"2026-12-13"},
  {"grade":"10","course":"Matematik","topic":"Fonksiyon kavramı, değer bulma ve grafik okuma","code":"MAT.10.4.1","url":"https://tymm.meb.gov.tr/matematik-dersi/unite/250","checked":"2026-12-13"},
  {"grade":"10","course":"Matematik","topic":"f(x) = ax + b biçimindeki basit doğrusal fonksiyonların tersini ve (f∘g)(x) değerini bulma","code":"MAT.10.4.5","url":"https://tymm.meb.gov.tr/matematik-dersi/unite/250","checked":"2026-12-13"},
  {"grade":"8","course":"T.C. İnkılap Tarihi ve Atatürkçülük","topic":"Mustafa Kemal'in okuduğu 4 temel okul ve fikrini etkileyen şehir/olayları kronolojik eşleştirme","code":"İTA.8.1.2","url":"https://tymm.meb.gov.tr/tc-inkilap-tarihi-ve-ataturkculuk-dersi/unite/372","checked":"2026-12-13"},
  {"grade":"8","course":"T.C. İnkılap Tarihi ve Atatürkçülük","topic":"1. Dünya Savaşı, Mondros ve yararlı-zararlı cemiyetler","code":"İTA.8.3.1","url":"https://tymm.meb.gov.tr/tc-inkilap-tarihi-ve-ataturkculuk-dersi/unite/384","checked":"2026-12-13"},
  {"grade":"8","course":"T.C. İnkılap Tarihi ve Atatürkçülük","topic":"Millî Mücadele temel kronolojisini sıralama","code":"İTA.8.3.2","url":"https://tymm.meb.gov.tr/tc-inkilap-tarihi-ve-ataturkculuk-dersi/unite/384","checked":"2026-12-13"},
  {"grade":"8","course":"T.C. İnkılap Tarihi ve Atatürkçülük","topic":"Kongreler ve cephelerde neden-sonuç ilişkisi","code":"İTA.8.3.3","url":"https://tymm.meb.gov.tr/tc-inkilap-tarihi-ve-ataturkculuk-dersi/unite/384","checked":"2026-12-13"},
  {"grade":"8","course":"T.C. İnkılap Tarihi ve Atatürkçülük","topic":"Temel ilkeleri günlük/tarihî örneklerle eşleştirme","code":"İTA.8.4.3","url":"https://tymm.meb.gov.tr/tc-inkilap-tarihi-ve-ataturkculuk-dersi/unite/386","checked":"2026-12-13"},
  {"grade":"8","course":"T.C. İnkılap Tarihi ve Atatürkçülük","topic":"Siyasi, hukuk, eğitim ve ekonomik alandaki inkılaplar","code":"İTA.8.4.2","url":"https://tymm.meb.gov.tr/tc-inkilap-tarihi-ve-ataturkculuk-dersi/unite/386","checked":"2026-12-13"},
  {"grade":"4","course":"Din Kültürü ve Ahlak Bilgisi","topic":"Besmele, şükür, hamd ve dua ifadelerini uygun 5 günlük durumla eşleştirme","code":"DKAB.4.2.3","url":"https://tymm.meb.gov.tr/din-kulturu-ve-ahlak-bilgisi-dersi/unite/6","checked":"2026-12-13"},
  {"grade":"4","course":"Din Kültürü ve Ahlak Bilgisi","topic":"İslam'ın temel inanç ve ibadet kavramlarını (namaz, oruç, zekât, hac) tanıma","code":"DKAB.4.2.4","url":"https://tymm.meb.gov.tr/din-kulturu-ve-ahlak-bilgisi-dersi/unite/6","checked":"2026-12-13"},
  {"grade":"4","course":"Din Kültürü ve Ahlak Bilgisi","topic":"İhtiyaç sahibine yardım ve paylaşma davranışlarını 5 senaryoda belirleme","code":"DKAB.4.4.3","url":"https://tymm.meb.gov.tr/din-kulturu-ve-ahlak-bilgisi-dersi/unite/44","checked":"2026-12-13"},
  {"grade":"4","course":"Din Kültürü ve Ahlak Bilgisi","topic":"Canlılara ve doğaya karşı merhamet","code":"DKAB.4.2.2","url":"https://tymm.meb.gov.tr/din-kulturu-ve-ahlak-bilgisi-dersi/unite/6","checked":"2026-12-13"},
  {"grade":"6","course":"Din Kültürü ve Ahlak Bilgisi","topic":"Millî birlik, şehitlik-gazilik saygısı ve ortak değerleri 5 örnekle ilişkilendirme","code":"DKAB.6.3.4","url":"https://tymm.meb.gov.tr/din-kulturu-ve-ahlak-bilgisi-dersi/unite/79","checked":"2026-12-13"},
  {"grade":"6","course":"Din Kültürü ve Ahlak Bilgisi","topic":"Adalet, empati, sorumluluk ve yardımlaşma","code":"DKAB.6.3.1","url":"https://tymm.meb.gov.tr/din-kulturu-ve-ahlak-bilgisi-dersi/unite/79","checked":"2026-12-13"},
  {"grade":"8","course":"Din Kültürü ve Ahlak Bilgisi","topic":"Hz. Muhammed'in hakkı gözetme, danışma (istişare) ve kararlılık örneklerini metinden çıkarma","code":"DKAB.8.4.3","url":"https://tymm.meb.gov.tr/din-kulturu-ve-ahlak-bilgisi-dersi/unite/135","checked":"2026-12-13"},
  {"grade":"8","course":"Din Kültürü ve Ahlak Bilgisi","topic":"Kur'an'ın ana konularını (inanç, ibadet, ahlak, sosyal hayat, kıssalar) ve akla/bilime önemini ayırma","code":"DKAB.8.4.2","url":"https://tymm.meb.gov.tr/din-kulturu-ve-ahlak-bilgisi-dersi/unite/135","checked":"2026-12-13"},
  {"grade":"5","course":"Din Kültürü ve Ahlak Bilgisi","topic":"Cami bölümleri (mihrap, minber, minare, şadırvan) ve kültürel mirası tanıma","code":"DKAB.5.5.2","url":"https://tymm.meb.gov.tr/din-kulturu-ve-ahlak-bilgisi-dersi/unite/71","checked":"2026-12-13"},
  {"grade":"5","course":"Din Kültürü ve Ahlak Bilgisi","topic":"Temel ibadet ve kültürel gelenekleri tanıma","code":"DKAB.5.2.1","url":"https://tymm.meb.gov.tr/din-kulturu-ve-ahlak-bilgisi-dersi/unite/59","checked":"2026-12-13"},
  {"grade":"7","course":"Din Kültürü ve Ahlak Bilgisi","topic":"Dört büyük meleğin görevini ve ahiret aşamaları (kıyamet, ba's, mizan) kavramlarını eşleştirme","code":"DKAB.7.1.1","url":"https://tymm.meb.gov.tr/din-kulturu-ve-ahlak-bilgisi-dersi/unite/119","checked":"2026-12-13"},
  {"grade":"4","course":"Sosyal Bilgiler","topic":"Atatürk ve Millî Mücadele'nin 4 temel dönüm noktasını (19 Mayıs–29 Ekim) sıralama","code":"SB.4.4.1","url":"https://tymm.meb.gov.tr/sosyal-bilgiler-dersi/unite/349","checked":"2026-12-13"},
  {"grade":"4","course":"Sosyal Bilgiler","topic":"Ana yönler ve basit kroki okuma","code":"SB.4.2.1","url":"https://tymm.meb.gov.tr/sosyal-bilgiler-dersi/unite/343","checked":"2026-12-13"},
  {"grade":"4","course":"Sosyal Bilgiler","topic":"Deprem, sel ve yangın öncesi/sırası/sonrası önlemler","code":"SB.4.2.3","url":"https://tymm.meb.gov.tr/sosyal-bilgiler-dersi/unite/343","checked":"2026-12-13"},
  {"grade":"4","course":"Sosyal Bilgiler","topic":"Sınıf içi kurallar ve ortak karar alma","code":"SB.4.4.3","url":"https://tymm.meb.gov.tr/sosyal-bilgiler-dersi/unite/349","checked":"2026-12-13"},
  {"grade":"10","course":"Felsefe","topic":"Felsefi sorunun günlük sorudan farkını ayırt etme","code":"FEL.10.1.1","url":"https://tymm.meb.gov.tr/felsefe-dersi/unite/30","checked":"2026-12-13"},
  {"grade":"10","course":"Felsefe","topic":"Tümdengelim, tümevarım ve tutarlılık kavramları","code":"FEL.10.2.1","url":"https://tymm.meb.gov.tr/felsefe-dersi/unite/32","checked":"2026-12-13"},
  {"grade":"10","course":"Felsefe","topic":"Bilgi, varlık, ahlak ve sanat felsefesi temel soruları","code":"FEL.10.3.1","url":"https://tymm.meb.gov.tr/felsefe-dersi/unite/35","checked":"2026-12-13"},
  {"grade":"10","course":"Felsefe","topic":"Doğru bilginin kaynağında akılcılık (rasyonalizm) ile deneycilik (empirizm) farkını 5 örnekte ayırma","code":"FEL.10.4.1","url":"https://tymm.meb.gov.tr/felsefe-dersi/unite/38","checked":"2026-12-13"},
  {"grade":"10","course":"Felsefe","topic":"İdealizm (düşünce) ve materyalizm (madde) yaklaşımlarını 4 sade örnekle karşılaştırma","code":"FEL.10.3.1","url":"https://tymm.meb.gov.tr/felsefe-dersi/unite/35","checked":"2026-12-13"},
  {"grade":"10","course":"Felsefe","topic":"İyi-kötü, vicdan, ödev ve özgürlük-sorumluluk bağını 5 etik ikilemde tartışma","code":"FEL.10.5.1","url":"https://tymm.meb.gov.tr/felsefe-dersi/unite/41","checked":"2026-12-13"},
  {"grade":"10","course":"Felsefe","topic":"Estetik yargı ile beğeni farkını ve siyaset felsefesinde hak, adalet, hukuk devleti kavramlarını ayırma","code":"FEL.10.6.1","url":"https://tymm.meb.gov.tr/felsefe-dersi/unite/46","checked":"2026-12-13"},
  {"grade":"11","course":"Fizik","topic":"Eğik düzlem ve sürtünmeli yüzeyde temel kuvvetler","code":"FİZ.11.1.4","url":"https://tymm.meb.gov.tr/fizik-dersi/unite/243","checked":"2026-12-13"},
  {"grade":"11","course":"Kimya","topic":"Endotermik ve ekzotermik tepkime grafiği yorumlama","code":"KİM.11.1.1","url":"https://tymm.meb.gov.tr/kimya-dersi/unite/161","checked":"2026-12-13"},
  {"grade":"11","course":"Kimya","topic":"Sıcaklık, derişim, temas yüzeyi ve katalizörün hıza etkisi","code":"KİM.11.1.7","url":"https://tymm.meb.gov.tr/kimya-dersi/unite/161","checked":"2026-12-13"},
  {"grade":"11","course":"Kimya","topic":"Asit-baz nötralleşmesinde tam eşdeğerlik noktasını (n_H⁺ = n_OH⁻) ve az çözünen tuzun denge ifadesini tanıma","code":"KİM.11.2.10","url":"https://tymm.meb.gov.tr/kimya-dersi/unite/162","checked":"2026-12-13"},
  {"grade":"11","course":"Biyoloji","topic":"Kemik, kıkırdak ve kas çeşitlerinin temel görevleri","code":"BİY.11.1.9","url":"https://tymm.meb.gov.tr/biyoloji-dersi/unite/13","checked":"2026-12-13"},
  {"grade":"11","course":"Biyoloji","topic":"Kalp, damar türleri, kan hücreleri ve aşı-serum farkı","code":"BİY.11.1.11","url":"https://tymm.meb.gov.tr/biyoloji-dersi/unite/13","checked":"2026-12-13"},
  {"grade":"11","course":"Biyoloji","topic":"Alveol gaz değişimi ve böbrek (nefron) temel görevi","code":"BİY.11.2.1","url":"https://tymm.meb.gov.tr/biyoloji-dersi/unite/16","checked":"2026-12-13"},
  {"grade":"11","course":"Tarih","topic":"17. ve 18. yüzyılda Osmanlı-Avrupa ilişkileri ve Karlofça","code":"TAR.11.1.1","url":"https://tymm.meb.gov.tr/tarih-dersi/unite/68","checked":"2026-12-13"},
  {"grade":"11","course":"Tarih","topic":"Aydınlanma Çağı, Sanayi İnkılabı ve Fransız İhtilali","code":"TAR.11.2.1","url":"https://tymm.meb.gov.tr/tarih-dersi/unite/72","checked":"2026-12-13"},
  {"grade":"11","course":"Tarih","topic":"Lale Devri, Nizam-ı Cedid ve II. Mahmut yenilikleri","code":"TAR.11.1.2","url":"https://tymm.meb.gov.tr/tarih-dersi/unite/68","checked":"2026-12-13"},
  {"grade":"11","course":"Tarih","topic":"Tanzimat, Islahat Fermanı ve Kanun-ı Esasi'nin anlamı","code":"TAR.11.2.2","url":"https://tymm.meb.gov.tr/tarih-dersi/unite/72","checked":"2026-12-13"},
  {"grade":"11","course":"Tarih","topic":"Kırım, 93 Harbi, Trablusgarp ve Balkan Savaşları","code":"TAR.11.3.1","url":"https://tymm.meb.gov.tr/tarih-dersi/unite/80","checked":"2026-12-13"},
  {"grade":"11","course":"Türk Dili ve Edebiyatı","topic":"Cumhuriyet dönemi hikâye/roman eğilimleri","code":"TDE2.2","url":"https://tymm.meb.gov.tr/turk-dili-ve-edebiyati-dersi/unite/322","checked":"2026-12-13"},
  {"grade":"11","course":"Türk Dili ve Edebiyatı","topic":"Öğretici metinlerde üslup ve düşünce akışı","code":"TDE2.3","url":"https://tymm.meb.gov.tr/turk-dili-ve-edebiyati-dersi/unite/267","checked":"2026-12-13"},
  {"grade":"12","course":"Fizik","topic":"Buz patencisinin kollarını kapatınca dönüş hızının artmasını I·ω = sabit bağıntısıyla açıklama","code":"FİZ.12.1.6","url":"https://tymm.meb.gov.tr/fizik-dersi/unite/266","checked":"2026-12-13"},
  {"grade":"12","course":"Kimya","topic":"Yükseltgenme basamağı bulma ve indirgenme-yükseltgenme","code":"KİM.12.1.1","url":"https://tymm.meb.gov.tr/kimya-dersi/unite/167","checked":"2026-12-13"},
  {"grade":"12","course":"Kimya","topic":"Verilen basit redoks tepkimesinde elektron veren (yükseltgenen) ve alan (indirgenen) maddeyi belirleme","code":"KİM.12.1.1","url":"https://tymm.meb.gov.tr/kimya-dersi/unite/167","checked":"2026-12-13"},
  {"grade":"12","course":"Biyoloji","topic":"DNA ve RNA yapısı, baz eşleşmesi (A-T, G-S) ve farkları","code":"BİY.12.1.2","url":"https://tymm.meb.gov.tr/biyoloji-dersi/unite/19","checked":"2026-12-13"},
  {"grade":"12","course":"Biyoloji","topic":"DNA'nın kendini yarı korunumlu eşleme aşamalarını (helikaz açma, DNA polimeraz eşleme) ve tamamlayıcı zincir yazımını uygulama","code":"BİY.12.2.2","url":"https://tymm.meb.gov.tr/biyoloji-dersi/unite/22","checked":"2026-12-13"},
  {"grade":"12","course":"Biyoloji","topic":"Genetik mühendisliği, aşı, insülin üretimi ve etik","code":"BİY.12.2.9","url":"https://tymm.meb.gov.tr/biyoloji-dersi/unite/22","checked":"2026-12-13"},
  {"grade":"12","course":"Biyoloji","topic":"Tozlaşma, tohum oluşumu ve çimlenme için gerekli 3 koşulu (su, oksijen, uygun sıcaklık — ışık gerekmez) ayırt etme","code":"BİY.12.1.9","url":"https://tymm.meb.gov.tr/biyoloji-dersi/unite/19","checked":"2026-12-13"},
  {"grade":"12","course":"Türk Dili ve Edebiyatı","topic":"Paragrafta yapı, ana düşünce ve çıkarım soruları","code":"TDE2.2","url":"https://tymm.meb.gov.tr/turk-dili-ve-edebiyati-dersi/unite/351","checked":"2026-12-13"},
  {"grade":"12","course":"Türk Dili ve Edebiyatı","topic":"Deneme, söylev (nutuk) ve inceleme türleri","code":"TDE2.3","url":"https://tymm.meb.gov.tr/turk-dili-ve-edebiyati-dersi/unite/335","checked":"2026-12-13"},
  {"grade":"0","course":"Dil ve Erken Okuryazarlık","topic":"İhtiyaç ve duygusunu 2–3 kelimelik cümleyle ifade etme","code":"TAKB.1.a","url":"https://tymm.meb.gov.tr/okul-oncesi/unite/482","checked":"2026-12-13"},
  {"grade":"0","course":"Dil ve Erken Okuryazarlık","topic":"Kısa öyküyü dinleyip görsel eşleştirme","code":"TADB.1.b","url":"https://tymm.meb.gov.tr/okul-oncesi/unite/446","checked":"2026-12-13"},
  {"grade":"0","course":"Dil ve Erken Okuryazarlık","topic":"Dinlediği kısa öyküdeki 'Kim?' ve 'Nerede?' sorularını yanıtlama","code":"TADB.2.c","url":"https://tymm.meb.gov.tr/okul-oncesi/unite/446","checked":"2026-12-13"},
  {"grade":"0","course":"Erken Matematik ve Kavramlar","topic":"1–10 arası ritmik sayma ve nesne eşleştirme","code":"MAB.1.a","url":"https://tymm.meb.gov.tr/okul-oncesi/unite/483","checked":"2026-12-13"},
  {"grade":"3","course":"İngilizce","topic":"Temel selamlaşma ve sınıf içi yönergeler","code":"ENG.3.1.L2","url":"https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/765","checked":"2026-12-13"},
  {"grade":"3","course":"İngilizce","topic":"Adını, yaşını ve duygusunu kısa kalıpla söyleme","code":"ENG.3.1.S6","url":"https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/765","checked":"2026-12-13"},
  {"grade":"5","course":"İngilizce","topic":"Kısa diyalogda zaman, yer ve kişi bilgisini yakalama","code":"ENG.5.3.L2","url":"https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/724","checked":"2026-12-13"},
  {"grade":"6","course":"İngilizce","topic":"Kısa diyalogda zaman, yer ve kişi bilgisini yakalama","code":"ENG.6.4.L2","url":"https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/759","checked":"2026-12-13"},
  {"grade":"8","course":"İngilizce","topic":"Kısa diyalogda zaman, yer ve kişi bilgisini yakalama","code":"ENG.8.2.L1","url":"https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/715","checked":"2026-12-13"},
  {"grade":"8","course":"İngilizce","topic":"Günlük rutinler, müzik/kitap tercihleri ('prefer ... to ... / be fond of / can't stand') ifadelerini çözme","code":"ENG.8.2.S5","url":"https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/715","checked":"2026-12-13"},
  {"grade":"9","course":"Din Kültürü ve Ahlak Bilgisi","topic":"Ünite temel inanç, ibadet ve ahlak kavramları","code":"DKAB.9.5.1","url":"https://tymm.meb.gov.tr/din-kulturu-ve-ahlak-bilgisi-dersi-2/unite/143","checked":"2026-12-13"},
  {"grade":"10","course":"Din Kültürü ve Ahlak Bilgisi","topic":"Aile bağları, akraba ziyareti (sıla-i rahim), komşu hakkı ve çevre ahlakını 6 örnekle eşleştirme","code":"DKAB.10.4.1","url":"https://tymm.meb.gov.tr/din-kulturu-ve-ahlak-bilgisi-dersi-2/unite/147","checked":"2026-12-13"},
  {"grade":"11","course":"Din Kültürü ve Ahlak Bilgisi","topic":"Bilim, sanat ve medeniyet katkılarını tanıma","code":"DKAB.11.2.2","url":"https://tymm.meb.gov.tr/din-kulturu-ve-ahlak-bilgisi-dersi-2/unite/150","checked":"2026-12-13"},
  {"grade":"11","course":"Din Kültürü ve Ahlak Bilgisi","topic":"Ünite temel inanç, ibadet ve ahlak kavramları","code":"DKAB.11.2.1","url":"https://tymm.meb.gov.tr/din-kulturu-ve-ahlak-bilgisi-dersi-2/unite/150","checked":"2026-12-13"},
  {"grade":"12","course":"Din Kültürü ve Ahlak Bilgisi","topic":"İnsan hakları, adalet ve toplumsal sorumluluk","code":"DKAB.12.2.3","url":"https://tymm.meb.gov.tr/din-kulturu-ve-ahlak-bilgisi-dersi-2/unite/155","checked":"2026-12-13"},
  {"grade":"2","course":"İngilizce","topic":"Temel selamlaşma ve sınıf içi yönergeler","code":"ENG.2.1.S5","url":"https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/629","checked":"2026-12-13"},
  {"grade":"2","course":"İngilizce","topic":"Adını, yaşını ve duygusunu kısa kalıpla söyleme","code":"ENG.2.1.S6","url":"https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/629","checked":"2026-12-13"},
  {"grade":"4","course":"İngilizce","topic":"Temel selamlaşma ve sınıf içi yönergeler","code":"ENG.4.2.L2","url":"https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/639","checked":"2026-12-13"},
  {"grade":"4","course":"İngilizce","topic":"'I can / I can't' kalıbıyla 6 temel beceriyi ('swim, ride a bike, sing' vb.) ifade etme","code":"ENG.4.3.L2","url":"https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/648","checked":"2026-12-13"},
  {"grade":"7","course":"İngilizce","topic":"Kısa diyalogda zaman, yer ve kişi bilgisini yakalama","code":"ENG.7.4.P1","url":"https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/745","checked":"2026-12-13"},
  {"grade":"10","course":"İngilizce","topic":"100–120 kelimelik metinde ana fikir ve 2 detay","code":"ENG.10.1.L3","url":"https://tymm.meb.gov.tr/ingilizce-dersi-hazirlik-12/unite/509","checked":"2026-12-13"},
  {"grade":"10","course":"İngilizce","topic":"'used to' geçmiş alışkanlık kalıbı ve seyahat/rezervasyon ifadelerini kullanma","code":"ENG.10.1.S5","url":"https://tymm.meb.gov.tr/ingilizce-dersi-hazirlik-12/unite/509","checked":"2026-12-13"},
  {"grade":"11","course":"İngilizce","topic":"100–120 kelimelik metinde ana fikir ve 2 detay","code":"ENG.11.8.L3","url":"https://tymm.meb.gov.tr/ingilizce-dersi-hazirlik-12/unite/524","checked":"2026-12-13"},
  {"grade":"11","course":"İngilizce","topic":"Gerçek (If + present, will) ve hayali (If + past, would) koşul cümlelerini günlük 6 durumda ayırma","code":"ENG.11.8.S5","url":"https://tymm.meb.gov.tr/ingilizce-dersi-hazirlik-12/unite/524","checked":"2026-12-13"},
  {"grade":"9","course":"Görsel Sanatlar / Müzik","topic":"Çizim veya fotoğrafta odak noktasını üçler kuralı kesişimine yerleştirme","code":"GS.9.1.3","url":"https://tymm.meb.gov.tr/gorsel-sanatlar-dersi/unite/567","checked":"2026-12-13"},
  {"grade":"9","course":"Görsel Sanatlar / Müzik","topic":"Farklı boya/çizim tekniklerini güvenli kullanma","code":"GS.9.1.2","url":"https://tymm.meb.gov.tr/gorsel-sanatlar-dersi/unite/567","checked":"2026-12-13"},
  {"grade":"9","course":"Beden Eğitimi ve Spor","topic":"Kendi düzeyine uygun ısınma ve esnetme rutini","code":"BES.9.1.2","url":"https://tymm.meb.gov.tr/beden-egitimi-ve-spor-dersi/unite/601","checked":"2026-12-13"},
  {"grade":"9","course":"Beden Eğitimi ve Spor","topic":"Esneklik, denge ve mekik/plank gibi 3 temel fiziksel uygunluk ölçütünü kendi gelişimiyle izleme","code":"BES.9.1.1","url":"https://tymm.meb.gov.tr/beden-egitimi-ve-spor-dersi/unite/601","checked":"2026-12-13"},
  {"grade":"10","course":"Beden Eğitimi ve Spor","topic":"Haftalık egzersiz programında kardiyo, temel kuvvet ve esnetme günlerini dengeli planlama","code":"BES.10.1.1","url":"https://tymm.meb.gov.tr/beden-egitimi-ve-spor-dersi/unite/604","checked":"2026-12-13"},
  {"grade":"4","course":"Görsel Sanatlar","topic":"Basit bir küre veya silindir çiziminde ışık yönüne göre gölgeleme yapma","code":"GS.4.1.1","url":"https://tymm.meb.gov.tr/gorsel-sanatlar-dersi-temel-egitim/unite/888","checked":"2026-12-13"},
  {"grade":"4","course":"Görsel Sanatlar","topic":"Temel renk ve çizgilerle duygu/düşünce ifade etme","code":"GS.4.1.2","url":"https://tymm.meb.gov.tr/gorsel-sanatlar-dersi-temel-egitim/unite/888","checked":"2026-12-13"},
  {"grade":"5","course":"Görsel Sanatlar","topic":"Farklı boya/çizim tekniklerini güvenli kullanma","code":"GS.5.4.1","url":"https://tymm.meb.gov.tr/gorsel-sanatlar-dersi-temel-egitim/unite/898","checked":"2026-12-13"},
  {"grade":"7","course":"Görsel Sanatlar","topic":"Oran, perspektif veya renk uyumunu çalışmada uygulama","code":"GS.7.1.1","url":"https://tymm.meb.gov.tr/gorsel-sanatlar-dersi-temel-egitim/unite/909","checked":"2026-12-13"},
  {"grade":"8","course":"Görsel Sanatlar","topic":"Oran, perspektif veya renk uyumunu çalışmada uygulama","code":"GS.8.1.1","url":"https://tymm.meb.gov.tr/gorsel-sanatlar-dersi-temel-egitim/unite/916","checked":"2026-12-13"},
  {"grade":"6","course":"Müzik","topic":"İstiklâl Marşı ve temel marş/şarkıları doğru söyleme","code":"MÜZ.6.1.1","url":"https://tymm.meb.gov.tr/muzik-dersi-temel-egitim/unite/661","checked":"2026-12-13"},
  {"grade":"6","course":"Müzik","topic":"Temel nota değerleri ve dinamik işaretleri tanıma","code":"MÜZ.6.1.6","url":"https://tymm.meb.gov.tr/muzik-dersi-temel-egitim/unite/661","checked":"2026-12-13"},
  {"grade":"4","course":"Beden Eğitimi ve Oyun","topic":"Koşma, sıçrama, denge ve yön değiştirmeyi tek parkurda tamamlama","code":"BEO.4.4.2","url":"https://tymm.meb.gov.tr/beden-egitimi-ve-oyun-dersi/unite/731","checked":"2026-12-13"},
  {"grade":"5","course":"Beden Eğitimi ve Spor","topic":"Kendi düzeyine uygun ısınma ve esnetme rutini","code":"BES.5.1.1","url":"https://tymm.meb.gov.tr/beden-egitimi-ve-spor-temel-egitim/unite/696","checked":"2026-12-13"},
  {"grade":"6","course":"Beden Eğitimi ve Spor","topic":"5 dakikalık tempolu yürüyüş-hafif koşu döngüsünde kendi nefes hızını ayarlama","code":"BES.6.1.1","url":"https://tymm.meb.gov.tr/beden-egitimi-ve-spor-temel-egitim/unite/704","checked":"2026-12-13"},
  {"grade":"8","course":"Beden Eğitimi ve Spor","topic":"Kendi vücut ağırlığıyla 4 temel egzersizi (duvar şınavı, plank, squat, esneme) doğru formda uygulama","code":"BES.8.1.1","url":"https://tymm.meb.gov.tr/beden-egitimi-ve-spor-temel-egitim/unite/719","checked":"2026-12-13"},
  {"grade":"2","course":"Görsel Sanatlar","topic":"Sıcak (kırmızı-sarı-turuncu) ve soğuk (mavi-yeşil-mor) renkleri ayırma","code":"GS.2.1.1","url":"https://tymm.meb.gov.tr/gorsel-sanatlar-dersi-temel-egitim/unite/829","checked":"2026-12-13"},
  {"grade":"3","course":"Görsel Sanatlar","topic":"Temel renk ve çizgilerle duygu/düşünce ifade etme","code":"GS.3.1.1","url":"https://tymm.meb.gov.tr/gorsel-sanatlar-dersi-temel-egitim/unite/836","checked":"2026-12-13"},
  {"grade":"2","course":"Müzik","topic":"Şarkı söylerken bağırmadan, nefes yerlerine uyarak söyleme","code":"MÜZ.2.1.5","url":"https://tymm.meb.gov.tr/muzik-dersi-temel-egitim/unite/636","checked":"2026-12-13"},
  {"grade":"2","course":"Müzik","topic":"İki ve dört vuruşlu basit ritmi alkışla tekrarlama","code":"MÜZ.2.1.6","url":"https://tymm.meb.gov.tr/muzik-dersi-temel-egitim/unite/636","checked":"2026-12-13"},
  {"grade":"3","course":"Müzik","topic":"Ses kaynaklarını (doğal/yapay, ince/kalın) ayırt etme","code":"MÜZ.3.1.2","url":"https://tymm.meb.gov.tr/muzik-dersi-temel-egitim/unite/640","checked":"2026-12-13"},
  {"grade":"3","course":"Müzik","topic":"İki ve dört vuruşlu basit ritmi alkışla tekrarlama","code":"MÜZ.3.1.6","url":"https://tymm.meb.gov.tr/muzik-dersi-temel-egitim/unite/640","checked":"2026-12-13"},
  {"grade":"1","course":"Beden Eğitimi ve Oyun","topic":"İşaretli alanda çarpışmadan yürüme, yavaş koşma ve durma","code":"BEO.1.1.1","url":"https://tymm.meb.gov.tr/beden-egitimi-ve-oyun-dersi/unite/613","checked":"2026-12-13"},
  {"grade":"1","course":"Beden Eğitimi ve Oyun","topic":"Çizgi üzerinde yürüme, sıçrama ve tek ayak denge","code":"BEO.1.1.4","url":"https://tymm.meb.gov.tr/beden-egitimi-ve-oyun-dersi/unite/613","checked":"2026-12-13"},
  {"grade":"2","course":"Beden Eğitimi ve Oyun","topic":"Çizgi üzerinde yürüme, sıçrama ve tek ayak denge","code":"BEO.2.1.1","url":"https://tymm.meb.gov.tr/beden-egitimi-ve-oyun-dersi/unite/619","checked":"2026-12-13"},
  {"grade":"3","course":"Beden Eğitimi ve Oyun","topic":"Çizgi üzerinde yürüme, sıçrama ve tek ayak denge","code":"BEO.3.1.2","url":"https://tymm.meb.gov.tr/beden-egitimi-ve-oyun-dersi/unite/625","checked":"2026-12-13"},
  {"grade":"5","course":"Bilişim Teknolojileri ve Yazılım","topic":"Temel donanım/yazılım ve dosya klasör düzeni","code":"BTY.5.1.6","url":"https://tymm.meb.gov.tr/bilisim-teknolojileri-ve-yazilim-dersi/unite/674","checked":"2026-12-13"},
  {"grade":"5","course":"Bilişim Teknolojileri ve Yazılım","topic":"Klasör oluşturma, dosya adlandırma ve temel klavye kısayollarını (Ctrl+C/V/Z/S) kullanma","code":"BTY.5.1.6","url":"https://tymm.meb.gov.tr/bilisim-teknolojileri-ve-yazilim-dersi/unite/674","checked":"2026-12-13"},
  {"grade":"5","course":"Bilişim Teknolojileri ve Yazılım","topic":"İnternet etiği ve kaynak gösterme bilinci","code":"BTY.5.4.1","url":"https://tymm.meb.gov.tr/bilisim-teknolojileri-ve-yazilim-dersi/unite/677","checked":"2026-12-13"},
  {"grade":"6","course":"Bilişim Teknolojileri ve Yazılım","topic":"Güçlü parola, kişisel veri ve siber zorbalıktan korunma","code":"BTY.6.4.1","url":"https://tymm.meb.gov.tr/bilisim-teknolojileri-ve-yazilim-dersi/unite/685","checked":"2026-12-13"},
  {"grade":"6","course":"Bilişim Teknolojileri ve Yazılım","topic":"Sahte çekiliş/şifre sıfırlama bağlantısı ile gerçek site adresini ayırt etme","code":"BTY.6.4.3","url":"https://tymm.meb.gov.tr/bilisim-teknolojileri-ve-yazilim-dersi/unite/685","checked":"2026-12-13"},
  {"grade":"6","course":"Bilişim Teknolojileri ve Yazılım","topic":"İnternet etiği ve kaynak gösterme bilinci","code":"BTY.6.4.2","url":"https://tymm.meb.gov.tr/bilisim-teknolojileri-ve-yazilim-dersi/unite/685","checked":"2026-12-13"},
  {"grade":"7","course":"Teknoloji ve Tasarım","topic":"Günlük yaşamda bir tasarım ihtiyacını belirleme","code":"TT.7.3.1","url":"https://tymm.meb.gov.tr/teknoloji-tasarim-dersi/unite/1439","checked":"2026-12-13"},
  {"grade":"7","course":"Teknoloji ve Tasarım","topic":"Doğadaki bir canlı/yapı özelliğinden (ör. dulavrat otu → cırt cırt) tasarım fikri geliştirme","code":"TT.7.6.1","url":"https://tymm.meb.gov.tr/teknoloji-tasarim-dersi/unite/1442","checked":"2026-12-13"},
  {"grade":"8","course":"Teknoloji ve Tasarım","topic":"Günlük yaşamda bir tasarım ihtiyacını belirleme","code":"TT.8.7.1","url":"https://tymm.meb.gov.tr/teknoloji-tasarim-dersi/unite/1452","checked":"2026-12-13"},
  {"grade":"8","course":"Teknoloji ve Tasarım","topic":"Engelli erişimine uygun (rampa eğimi, geniş kapı, dokunsal zemin) 1 sınıf/park krokisi çizme","code":"TT.8.7.1","url":"https://tymm.meb.gov.tr/teknoloji-tasarim-dersi/unite/1452","checked":"2026-12-13"},
  {"grade":"8","course":"Teknoloji ve Tasarım","topic":"Ürüne uygun ve geri dönüştürülebilir malzeme seçimi","code":"TT.8.7.2","url":"https://tymm.meb.gov.tr/teknoloji-tasarim-dersi/unite/1452","checked":"2026-12-13"},
  {"grade":"1","course":"Matematik","topic":"11–20 arası sayıları 1 onluk ve birlikler olarak modelleme","code":"MAT.1.1.1","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=20","checked":"2026-12-28","relation":"related","scope":"Nesne grubunu sayıyla gösterme"},
  {"grade":"1","course":"Matematik","topic":"100'e kadar 1'er, 5'er ve 10'ar ritmik sayma","code":"MAT.1.1.5","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=20","checked":"2026-12-28","relation":"related","scope":"Yerel hedefle ilişkili öğrenme çıktısı"},
  {"grade":"1","course":"Matematik","topic":"20'ye kadar 2'şer ileri ve 10'dan geriye 1'er ritmik sayma","code":"MAT.1.1.5","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=20","checked":"2026-12-28","relation":"related","scope":"Yerel hedefle ilişkili öğrenme çıktısı"},
  {"grade":"1","course":"Matematik","topic":"Toplamı 10 eden sayı ikililerini somut materyalle bulma","code":"MAT.1.2.1","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=34","checked":"2026-12-28","relation":"related","scope":"Toplama işlemi"},
  {"grade":"1","course":"Matematik","topic":"Temel geometrik şekilleri köşe/kenarıyla tanıma","code":"MAT.1.3.4","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=43","checked":"2026-12-28","relation":"related","scope":"Yerel hedefle ilişkili öğrenme çıktısı"},
  {"grade":"1","course":"Matematik","topic":"Nesne grafiği ve basit çetele tablosu okuma","code":"MAT.1.4.1","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=47","checked":"2026-12-28","relation":"related","scope":"Yerel hedefle ilişkili öğrenme çıktısı"},
  {"grade":"1","course":"Matematik","topic":"Şekil ve renk örüntülerinde eksik öğeyi bulma","code":"MAT.1.1.6","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=20","checked":"2026-12-28","relation":"related","scope":"Artan ve azalan örüntüler"},
  {"grade":"2","course":"Matematik","topic":"100 içinde 2'şer, 3'er, 4'er ve 5'er ritmik sayma","code":"MAT.2.1.4","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=51","checked":"2026-12-28","relation":"related","scope":"Sayma sınırları için programı inceleyin"},
  {"grade":"2","course":"Matematik","topic":"İki basamaklı eldeli toplama işlemi","code":"MAT.2.2.1","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=65","checked":"2026-12-28","relation":"related","scope":"Problem çözmede toplama"},
  {"grade":"2","course":"Matematik","topic":"İki basamaklı sayıya 10'un katlarını (10, 20, 30) zihinden ekleme","code":"MAT.2.2.2","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=65","checked":"2026-12-28","relation":"related","scope":"Yerel hedefle ilişkili öğrenme çıktısı"},
  {"grade":"2","course":"Matematik","topic":"İki basamaklı onluk bozarak çıkarma","code":"MAT.2.2.1","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=65","checked":"2026-12-28","relation":"related","scope":"Problem çözmede çıkarma"},
  {"grade":"2","course":"Matematik","topic":"50 içinde basit toplama ve çıkarma işleminde verilmeyeni bulma","code":"MAT.2.2.3","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=65","checked":"2026-12-28","relation":"related","scope":"Yerel hedefle ilişkili öğrenme çıktısı"},
  {"grade":"2","course":"Matematik","topic":"Tekrarlı toplama olarak 2, 3, 4 ve 5'lerle çarpma","code":"MAT.2.2.4","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=65","checked":"2026-12-28","relation":"related","scope":"Yerel hedefle ilişkili öğrenme çıktısı"},
  {"grade":"2","course":"Matematik","topic":"0 ve 1 ile çarpmanın etkisini somut gruplarla gösterme","code":"MAT.2.2.5","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=65","checked":"2026-12-28","relation":"related","scope":"Yerel hedefle ilişkili öğrenme çıktısı"},
  {"grade":"2","course":"Matematik","topic":"Eşit paylaştırma ve gruplama olarak bölme","code":"MAT.2.2.4","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=65","checked":"2026-12-28","relation":"related","scope":"Yerel hedefle ilişkili öğrenme çıktısı"},
  {"grade":"2","course":"Matematik","topic":"Tek işlemli toplama-çıkarma günlük problemi","code":"MAT.2.2.1","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=65","checked":"2026-12-28","relation":"related","scope":"Yerel hedefle ilişkili öğrenme çıktısı"},
  {"grade":"2","course":"Matematik","topic":"2, 3, 4 ve 5'lerle tek adımlı çarpma veya paylaştırma problemi","code":"MAT.2.2.5","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=65","checked":"2026-12-28","relation":"related","scope":"Yerel hedefle ilişkili öğrenme çıktısı"},
  {"grade":"2","course":"Matematik","topic":"Küp, prizma, silindir, koni ve küreyi yuvarlanma/yüzeyine göre ayırma","code":"MAT.2.3.1","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=71","checked":"2026-12-28","relation":"related","scope":"Yerel hedefle ilişkili öğrenme çıktısı"},
  {"grade":"3","course":"Matematik","topic":"100'ün katlarıyla zihinden toplama/çıkarma ve sonucu tahmin etme","code":"MAT.3.2.1","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=99","checked":"2026-12-28","relation":"related","scope":"Yerel hedefle ilişkili öğrenme çıktısı"},
  {"grade":"3","course":"Matematik","topic":"6, 7, 8 ve 9'larla temel çarpımları parçalama/tablo stratejisiyle bulma","code":"MAT.3.2.3","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=99","checked":"2026-12-28","relation":"related","scope":"Yerel hedefle ilişkili öğrenme çıktısı"},
  {"grade":"3","course":"Matematik","topic":"İki basamaklı ile bir basamaklı çarpma işlemi","code":"MAT.3.2.4","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=99","checked":"2026-12-28","relation":"related","scope":"Yerel hedefle ilişkili öğrenme çıktısı"},
  {"grade":"3","course":"Matematik","topic":"Bir ve iki basamaklı sayıları 10 ve 100 ile kısa yoldan çarpma","code":"MAT.3.2.3","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=99","checked":"2026-12-28","relation":"related","scope":"Yerel hedefle ilişkili öğrenme çıktısı"},
  {"grade":"3","course":"Matematik","topic":"İki basamaklıyı bir basamaklıya bölme (kalansız/kalanlı)","code":"MAT.3.2.4","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=99","checked":"2026-12-28","relation":"related","scope":"Yerel hedefle ilişkili öğrenme çıktısı"},
  {"grade":"3","course":"Matematik","topic":"Bütün, yarım, çeyrek ve birim kesri modelleme","code":"MAT.3.1.9","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=91","checked":"2026-12-28","relation":"related","scope":"Bütün, yarım ve çeyrek"},
  {"grade":"3","course":"Matematik","topic":"Modellenmiş şeklin kesir ifadesini yazma ve birim kesri gösterme","code":"MAT.3.1.10","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=91","checked":"2026-12-28","relation":"related","scope":"Yerel hedefle ilişkili öğrenme çıktısı"},
  {"grade":"3","course":"Matematik","topic":"Çetele/sıklık tablosu ve basit sütun grafiği okuma","code":"MAT.3.4.1","url":"https://tymm.meb.gov.tr/upload/program/2024programmat1234Onayli.pdf#page=117","checked":"2026-12-28","relation":"related","scope":"Çetele ve sıklık tablosu"},
  {"grade":"1","course":"Türkçe","topic":"Tek ve iki basamaklı sınıf yönergesini uygulama","code":"T.D.1.1","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=42","checked":"2026-12-28","relation":"related","scope":"Dinlenen yönergeyi izleme"},
  {"grade":"1","course":"Türkçe","topic":"Verilen sözcükte hedef sesin yerini (baş-orta-son) belirleme","code":"T.D.1.3","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=42","checked":"2026-12-28","relation":"related","scope":"Sözcükte sesi ayırt etme"},
  {"grade":"1","course":"Türkçe","topic":"Sesleri tanıma ve harf-ses eşleştirme","code":"T.O.1.1","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=208","checked":"2026-12-28","relation":"related","scope":"Ses ve harfi okuma"},
  {"grade":"1","course":"Türkçe","topic":"Öğretilen harflerin büyük ve küçük biçimlerini eşleştirme","code":"T.Y.1.1","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=46","checked":"2026-12-28","relation":"related","scope":"Harf yazma"},
  {"grade":"1","course":"Türkçe","topic":"Açık ve kapalı heceleri birleştirip okuma","code":"T.O.1.1","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=208","checked":"2026-12-28","relation":"related","scope":"Heceleri birleştirerek okuma"},
  {"grade":"1","course":"Türkçe","topic":"İki ve üç heceli 10 temel sözcüğü birleştirerek okuma","code":"T.O.1.1","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=208","checked":"2026-12-28","relation":"related","scope":"Sözcük okuma"},
  {"grade":"1","course":"Türkçe","topic":"3–4 sözcüklü basit cümleleri anlamlı biçimde okuma","code":"T.O.1.1","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=208","checked":"2026-12-28","relation":"related","scope":"Cümle okuma"},
  {"grade":"1","course":"Türkçe","topic":"Kısa 20–30 kelimelik metni okuma","code":"T.O.1.1","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=208","checked":"2026-12-28","relation":"related","scope":"Kısa metin okuma"},
  {"grade":"1","course":"Türkçe","topic":"Dinlediği 3 cümlelik öykünün olaylarını sıraya dizme","code":"T.D.1.3","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=42","checked":"2026-12-28","relation":"related","scope":"Dinlenen olayları sıralama"},
  {"grade":"1","course":"Türkçe","topic":"Resimden hareketle öykü konusunu tahmin etme","code":"T.D.1.2","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=42","checked":"2026-12-28","relation":"related","scope":"Görsele dayalı tahmin"},
  {"grade":"1","course":"Türkçe","topic":"Kısa metinde Kim/Ne/Nerede sorularını yanıtlama","code":"T.O.1.2","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=46","checked":"2026-12-28","relation":"related","scope":"Okunan metinden bilgi çıkarma"},
  {"grade":"1","course":"Türkçe","topic":"Kısa cümleyi uygun resimli kartla eşleştirme","code":"T.O.1.2","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=46","checked":"2026-12-28","relation":"related","scope":"Okunan cümleyi görselle ilişkilendirme"},
  {"grade":"1","course":"Türkçe","topic":"Cümle yazarken sözcükler arasında bir parmak boşluk bırakma","code":"T.Y.1.3","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=46","checked":"2026-12-28","relation":"related","scope":"Sözcükler arası boşluk"},
  {"grade":"1","course":"Türkçe","topic":"Kılavuz çizgili deftere kısa cümle yazma","code":"T.Y.1.1","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=46","checked":"2026-12-28","relation":"related","scope":"Yazılı anlatıma hazırlık"},
  {"grade":"1","course":"Türkçe","topic":"Söylenen 8 iki heceli sözcüğü bakmadan yazma","code":"T.Y.1.1","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=46","checked":"2026-12-28","relation":"related","scope":"Sözcük yazma"},
  {"grade":"1","course":"Türkçe","topic":"Cümle başında büyük harf ve sonunda nokta kullanımı","code":"T.Y.1.3","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=46","checked":"2026-12-28","relation":"related","scope":"Büyük harf ve noktalama"},
  {"grade":"1","course":"Türkçe","topic":"Sınıf içi konuşmada söz alarak dinleme kuralına uyma","code":"T.K.1.1","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=46","checked":"2026-12-28","relation":"related","scope":"Konuşma sırasını yönetme"},
  {"grade":"1","course":"Türkçe","topic":"Görsel destekli kısa metinlerde ana olayı belirleme","code":"T.O.1.3","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=46","checked":"2026-12-28","relation":"related","scope":"Olayı belirleme"},
  {"grade":"1","course":"Hayat Bilgisi","topic":"Adını, soyadını, sınıfını ve sevdiği 2 etkinliği ifade etme","code":"HB.1.1.1","url":"https://tymm.meb.gov.tr/upload/program/2024programhay123Onayli.pdf#page=15","checked":"2026-12-28","relation":"related","scope":"Kendini tanıtma"},
  {"grade":"1","course":"Hayat Bilgisi","topic":"Okul bölümlerini ve çalışanlarını tanıma","code":"HB.1.1.2","url":"https://tymm.meb.gov.tr/upload/program/2024programhay123Onayli.pdf#page=15","checked":"2026-12-28","relation":"related","scope":"Okulu tanıma"},
  {"grade":"1","course":"Hayat Bilgisi","topic":"Temel sınıf ve teneffüs kurallarına uyma","code":"HB.1.1.3","url":"https://tymm.meb.gov.tr/upload/program/2024programhay123Onayli.pdf#page=15","checked":"2026-12-28","relation":"related","scope":"Okul kurallarına uyma"},
  {"grade":"1","course":"Hayat Bilgisi","topic":"Aile bireylerini ve ev içi temel görevlerini tanıma","code":"HB.1.3.3","url":"https://tymm.meb.gov.tr/upload/program/2024programhay123Onayli.pdf#page=23","checked":"2026-12-28","relation":"related","scope":"Ailede sorumluluklar"},
  {"grade":"1","course":"Hayat Bilgisi","topic":"Acil durumda aile bireyinin adını ve iletişim kartını kullanma","code":"HB.1.2.4","url":"https://tymm.meb.gov.tr/upload/program/2024programhay123Onayli.pdf#page=19","checked":"2026-12-28","relation":"related","scope":"Acil durumda bilgi verme"},
  {"grade":"1","course":"Hayat Bilgisi","topic":"El yıkama, diş fırçalama ve düzenli kahvaltı","code":"HB.1.2.1","url":"https://tymm.meb.gov.tr/upload/program/2024programhay123Onayli.pdf#page=19","checked":"2026-12-28","relation":"related","scope":"Kişisel bakım ve beslenme"},
  {"grade":"1","course":"Hayat Bilgisi","topic":"Sağlıklı ve paketli/şekerli atıştırmalıkları ayırt etme","code":"HB.1.2.1","url":"https://tymm.meb.gov.tr/upload/program/2024programhay123Onayli.pdf#page=19","checked":"2026-12-28","relation":"related","scope":"Beslenme alışkanlıkları"},
  {"grade":"1","course":"Hayat Bilgisi","topic":"Trafik ışıkları ve yabancılara karşı temel güvenlik","code":"HB.1.2.3","url":"https://tymm.meb.gov.tr/upload/program/2024programhay123Onayli.pdf#page=19","checked":"2026-12-28","relation":"related","scope":"Trafik kuralları"},
  {"grade":"1","course":"Hayat Bilgisi","topic":"Bayrağımız, İstiklâl Marşı ve Atatürk'ü tanıma","code":"HB.1.4.2","url":"https://tymm.meb.gov.tr/upload/program/2024programhay123Onayli.pdf#page=26","checked":"2026-12-28","relation":"related","scope":"Bayrak ve millî marş"},
  {"grade":"1","course":"Hayat Bilgisi","topic":"Okul bahçesindeki 4 bitki ve hayvanı tanıyıp zarar vermeme","code":"HB.1.5.1","url":"https://tymm.meb.gov.tr/upload/program/2024programhay123Onayli.pdf#page=30","checked":"2026-12-28","relation":"related","scope":"Yakın çevredeki canlılar"},
  {"grade":"1","course":"Hayat Bilgisi","topic":"Su, elektrik ve okul araçlarını özenli kullanma","code":"HB.1.1.3","url":"https://tymm.meb.gov.tr/upload/program/2024programhay123Onayli.pdf#page=15","checked":"2026-12-28","relation":"related","scope":"Okul araçlarıyla ilgili kurallar"},
  {"grade":"2","course":"Türkçe","topic":"15 yüksek frekanslı sözcüğü tek bakışta doğru okuma","code":"T.O.2.1","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=211","checked":"2026-12-28","relation":"related","scope":"Sözcük okuma"},
  {"grade":"2","course":"Türkçe","topic":"40–60 kelimelik metni noktalama işaretleriyle okuma","code":"T.O.2.1","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=211","checked":"2026-12-28","relation":"related","scope":"Noktalamayı izleyerek okuma"},
  {"grade":"2","course":"Türkçe","topic":"45–60 kelimelik öyküyü dakikada en az 45 kelime ve %90 doğrulukla okuma","code":"T.O.2.1","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=211","checked":"2026-12-28","relation":"related","scope":"Akıcı sesli okuma"},
  {"grade":"2","course":"Türkçe","topic":"Metnin başlığı ve görselinden olay tahmini yapma","code":"T.O.2.2","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=211","checked":"2026-12-28","relation":"related","scope":"Başlık ve görsellerle tahmin"},
  {"grade":"2","course":"Türkçe","topic":"5N1K sorularıyla açık bilgiyi bulma","code":"T.O.2.2","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=211","checked":"2026-12-28","relation":"related","scope":"Metinden açık bilgi çıkarma"},
  {"grade":"2","course":"Türkçe","topic":"Metindeki olayları oluş sırasına koyma","code":"T.O.2.3","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=211","checked":"2026-12-28","relation":"related","scope":"Olayları sıralama"},
  {"grade":"2","course":"Türkçe","topic":"Okuduğu kısa öyküde yer, zaman, kişi ve ana olayı belirleme","code":"T.O.2.3","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=211","checked":"2026-12-28","relation":"related","scope":"Hikâye unsurları"},
  {"grade":"2","course":"Türkçe","topic":"Dinlediği metni kendi cümlesiyle 2 cümlede özetleme","code":"T.K.2.2","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=87","checked":"2026-12-28","relation":"related","scope":"Dinleneni sözlü aktarma"},
  {"grade":"2","course":"Türkçe","topic":"Metinde geçen 4 yeni sözcüğün anlamını resim ve cümleden tahmin etme","code":"T.O.2.2","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=211","checked":"2026-12-28","relation":"related","scope":"Bağlamdan anlam çıkarma"},
  {"grade":"2","course":"Türkçe","topic":"Satıra sığmayan 2–3 heceli sözcükleri kısa çizgiyle doğru bölme","code":"T.Y.2.3","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=98","checked":"2026-12-28","relation":"related","scope":"Satır sonu yazımı"},
  {"grade":"2","course":"Türkçe","topic":"Özel adların yazımı ve hece bölme kuralı","code":"T.Y.2.3","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=98","checked":"2026-12-28","relation":"related","scope":"Özel adların yazımı"},
  {"grade":"2","course":"Türkçe","topic":"Soru işareti, ünlem ve kesme işaretini doğru kullanma","code":"T.Y.2.3","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=98","checked":"2026-12-28","relation":"related","scope":"Noktalama"},
  {"grade":"2","course":"Türkçe","topic":"Büyük harf ve nokta kullanarak 3 cümle yazma","code":"T.Y.2.3","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=98","checked":"2026-12-28","relation":"related","scope":"Büyük harf ve noktalama"},
  {"grade":"2","course":"Türkçe","topic":"Verilen şablona uygun 3 maddelik kısa kutlama/davetiye notu yazma","code":"T.Y.2.2","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=70","checked":"2026-12-28","relation":"related","scope":"Kısa ileti oluşturma"},
  {"grade":"2","course":"Türkçe","topic":"Verilen 3 sıralı görselle kısa hikâye oluşturma","code":"T.Y.2.2","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=70","checked":"2026-12-28","relation":"related","scope":"Görsellerle hikâye yazma"},
  {"grade":"2","course":"Hayat Bilgisi","topic":"Kendinin ve arkadaşlarının güçlü yönlerini fark etme","code":"HB.2.1.2","url":"https://tymm.meb.gov.tr/upload/program/2024programhay123Onayli.pdf#page=37","checked":"2026-12-28","relation":"related","scope":"Kendi güçlü yönlerini belirleme"},
  {"grade":"2","course":"Hayat Bilgisi","topic":"Sınıf içi oylama ve ortak karar süreçlerine kuralına uygun katılma","code":"HB.2.1.4","url":"https://tymm.meb.gov.tr/upload/program/2024programhay123Onayli.pdf#page=37","checked":"2026-12-28","relation":"related","scope":"Ortak karara katılma"},
  {"grade":"2","course":"Hayat Bilgisi","topic":"Günlük uyku, oyun, ders ve dinlenme planı","code":"HB.2.2.1","url":"https://tymm.meb.gov.tr/upload/program/2024programhay123Onayli.pdf#page=41","checked":"2026-12-28","relation":"related","scope":"Uyku ve dinlenme alışkanlıkları"},
  {"grade":"2","course":"Hayat Bilgisi","topic":"Aile içi nezaket, yardımlaşma ve bütçe bilinci","code":"HB.2.3.2","url":"https://tymm.meb.gov.tr/upload/program/2024programhay123Onayli.pdf#page=45","checked":"2026-12-28","relation":"related","scope":"Nezaket kuralları"},
  {"grade":"2","course":"Hayat Bilgisi","topic":"Mevsiminde beslenme ve dengeli öğün seçimi","code":"HB.2.2.1","url":"https://tymm.meb.gov.tr/upload/program/2024programhay123Onayli.pdf#page=41","checked":"2026-12-28","relation":"related","scope":"Beslenme alışkanlıkları"},
  {"grade":"2","course":"Hayat Bilgisi","topic":"112 Acil numarasını ve ev/okul güvenliğini bilme","code":"HB.2.2.4","url":"https://tymm.meb.gov.tr/upload/program/2024programhay123Onayli.pdf#page=41","checked":"2026-12-28","relation":"related","scope":"Acil durumda yetkililerle iletişim"},
  {"grade":"2","course":"Hayat Bilgisi","topic":"Millî ve dinî bayramların anlam ve coşkusu","code":"HB.2.4.4","url":"https://tymm.meb.gov.tr/upload/program/2024programhay123Onayli.pdf#page=48","checked":"2026-12-28","relation":"related","scope":"Millî bayramların önemi"},
  {"grade":"2","course":"Hayat Bilgisi","topic":"Güneşe göre basit yön bulma ve doğal afet önlemi","code":"HB.2.5.2","url":"https://tymm.meb.gov.tr/upload/program/2024programhay123Onayli.pdf#page=52","checked":"2026-12-28","relation":"related","scope":"Doğadan yön bulma"},
  {"grade":"3","course":"Türkçe","topic":"70–90 kelimelik metni anlamlı vurgulama ile okuma","code":"T.O.3.1","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=152","checked":"2026-12-28","relation":"related","scope":"Vurgulu okuma"},
  {"grade":"3","course":"Türkçe","topic":"80 kelimelik metni dudak oynatmadan okuyup 4 temel soruyu yanıtlama","code":"T.O.3.1","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=152","checked":"2026-12-28","relation":"related","scope":"Sessiz okuma"},
  {"grade":"3","course":"Türkçe","topic":"İlk iki harfi aynı 5 sözcüğü alfabetik sıralayıp sözlükten 3 sözcük bulma","code":"T.Y.3.3","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=119","checked":"2026-12-28","relation":"related","scope":"Sözcük anlamını kaynaktan araştırma"},
  {"grade":"3","course":"Türkçe","topic":"Eş sesli sözcükleri ve temel deyimleri cümlede kullanma","code":"T.Y.3.3","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=119","checked":"2026-12-28","relation":"related","scope":"Sözcükleri yazıda bağlama uygun kullanma"},
  {"grade":"3","course":"Türkçe","topic":"Metindeki gerçek ve hayal ürünü 6 ifadeyi ayırt etme","code":"T.O.3.3","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=152","checked":"2026-12-28","relation":"related","scope":"Metindeki ögeleri ayırt etme"},
  {"grade":"3","course":"Türkçe","topic":"Kısa metnin konusunu ve ana fikrini belirleme","code":"T.O.3.3","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=152","checked":"2026-12-28","relation":"related","scope":"Metnin konusunu belirleme"},
  {"grade":"3","course":"Türkçe","topic":"Metindeki ana karakterin 2 özelliğini metin kanıtıyla söyleme","code":"T.O.3.3","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=152","checked":"2026-12-28","relation":"related","scope":"Metindeki karakteri inceleme"},
  {"grade":"3","course":"Türkçe","topic":"Metindeki neden-sonuç ilişkilerini bulma","code":"T.O.3.3","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=152","checked":"2026-12-28","relation":"related","scope":"Olaylar arasındaki bağlantı"},
  {"grade":"3","course":"Türkçe","topic":"Metinde 'gibi, göre, daha, fakat' ile kurulan 4 karşılaştırmayı bulma","code":"T.O.3.2","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=152","checked":"2026-12-28","relation":"related","scope":"Metindeki bilgileri karşılaştırma"},
  {"grade":"3","course":"Türkçe","topic":"Basit afiş, karikatür veya krokiyi yorumlama","code":"T.O.3.2","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=152","checked":"2026-12-28","relation":"related","scope":"Görselden anlam çıkarma"},
  {"grade":"3","course":"Türkçe","topic":"Noktalama işaretleri ve hece/satır sonu bölme","code":"T.Y.3.3","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=119","checked":"2026-12-28","relation":"related","scope":"Noktalama"},
  {"grade":"3","course":"Türkçe","topic":"Özel adlar, tarihler ve temel kısaltmaları (Dr., Cad., TL) doğru yazma","code":"T.Y.3.3","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=119","checked":"2026-12-28","relation":"related","scope":"Büyük harflerin kullanımı"},
  {"grade":"3","course":"Türkçe","topic":"Giriş-gelişme-sonuçlu 4–5 cümlelik paragraf yazma","code":"T.Y.3.2","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=119","checked":"2026-12-28","relation":"related","scope":"Paragraf oluşturma"},
  {"grade":"3","course":"Türkçe","topic":"Seçtiği bir hayvan veya meslek hakkında 4 cümlelik bilgi kartı yazma","code":"T.Y.3.2","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=119","checked":"2026-12-28","relation":"related","scope":"Bilgilendirici yazı oluşturma"},
  {"grade":"3","course":"Türkçe","topic":"Okuduğu kısa kitabı 4 soruluk kartla tanıtma","code":"T.O.3.3","url":"https://tymm.meb.gov.tr/upload/program/2024programtur1234Onayli.pdf#page=152","checked":"2026-12-28","relation":"related","scope":"Okunan metni çözümleme"},
  {"grade":"3","course":"Hayat Bilgisi","topic":"Güçlü ve geliştirmek istediği 2 yönü belirleyip haftalık plan yapma","code":"HB.3.1.1","url":"https://tymm.meb.gov.tr/upload/program/2024programhay123Onayli.pdf#page=60","checked":"2026-12-28","relation":"related","scope":"Kişisel gelişim hedefi seçme"},
  {"grade":"3","course":"Hayat Bilgisi","topic":"Okulun ve sınıfın basit krokisini çizme/okuma","code":"HB.3.5.2","url":"https://tymm.meb.gov.tr/upload/program/2024programhay123Onayli.pdf#page=75","checked":"2026-12-28","relation":"related","scope":"Kroki üzerinden konum bulma"},
  {"grade":"3","course":"Hayat Bilgisi","topic":"Çevresindeki 8 mesleği topluma katkısı ve çalışma alanıyla eşleştirme","code":"HB.3.3.3","url":"https://tymm.meb.gov.tr/upload/program/2024programhay123Onayli.pdf#page=68","checked":"2026-12-28","relation":"related","scope":"Mesleklerin topluma katkısı"},
  {"grade":"3","course":"Hayat Bilgisi","topic":"Ortak alan temizliği ve bulaşıcı hastalıktan korunma","code":"HB.3.2.1","url":"https://tymm.meb.gov.tr/upload/program/2024programhay123Onayli.pdf#page=64","checked":"2026-12-28","relation":"related","scope":"Sağlığı koruyucu davranışlar"},
  {"grade":"3","course":"Hayat Bilgisi","topic":"İnternet ve oyun kullanımında 4 temel güvenlik ve süre kuralını uygulama","code":"HB.3.2.2","url":"https://tymm.meb.gov.tr/upload/program/2024programhay123Onayli.pdf#page=64","checked":"2026-12-28","relation":"related","scope":"Güvenliği tehdit eden durumlar"},
  {"grade":"3","course":"Hayat Bilgisi","topic":"Trafik levhaları ve acil durum çantası hazırlama","code":"HB.3.2.3","url":"https://tymm.meb.gov.tr/upload/program/2024programhay123Onayli.pdf#page=64","checked":"2026-12-28","relation":"related","scope":"Trafik kurallarının önemi"},
  {"grade":"3","course":"Hayat Bilgisi","topic":"Yaşadığı il ve ülkemizdeki 4 tarihî/doğal mekânı tanıma","code":"HB.3.4.1","url":"https://tymm.meb.gov.tr/upload/program/2024programhay123Onayli.pdf#page=71","checked":"2026-12-28","relation":"related","scope":"Yakın çevrede tarihî ve doğal yerler"},
  {"grade":"3","course":"Hayat Bilgisi","topic":"Cumhuriyet yönetiminin temel hak ve eşitlik katkısını 3 örnekle eşleştirme","code":"HB.3.4.2","url":"https://tymm.meb.gov.tr/upload/program/2024programhay123Onayli.pdf#page=71","checked":"2026-12-28","relation":"related","scope":"Yönetim biçimiyle ilgili bilgi edinme"},
  {"grade":"3","course":"Hayat Bilgisi","topic":"Evde ve okulda su, enerji ve gıda israfını önleme","code":"HB.3.5.4","url":"https://tymm.meb.gov.tr/upload/program/2024programhay123Onayli.pdf#page=75","checked":"2026-12-28","relation":"related","scope":"Kaynak tasarrufuyla ilgili bilgi toplama"},
  {"grade":"3","course":"Hayat Bilgisi","topic":"Kâğıt, plastik, cam, metal ve pil atıklarını 5 doğru kutuya ayırma","code":"HB.3.5.4","url":"https://tymm.meb.gov.tr/upload/program/2024programhay123Onayli.pdf#page=75","checked":"2026-12-28","relation":"related","scope":"Atık yönetimi hakkında bilgi toplama"},
  {"grade":"3","course":"Fen Bilimleri","topic":"Duyu organlarının temel görevleri ve sağlığı","code":"FB.3.2.2","url":"https://tymm.meb.gov.tr/upload/program/2024programfen345678Onayli.pdf#page=23","checked":"2026-12-28","relation":"related","scope":"Çevrenin duyularla algılanması"},
  {"grade":"3","course":"Fen Bilimleri","topic":"Hızlanma, yavaşlama, dönme, sallanma ve yön değiştirme hareketlerini ayırma","code":"FB.3.5.1","url":"https://tymm.meb.gov.tr/upload/program/2024programfen345678Onayli.pdf#page=36","checked":"2026-12-28","relation":"related","scope":"Hareket türleri"},
  {"grade":"3","course":"Fen Bilimleri","topic":"İtme-çekme kuvveti ve hareketli cisimlerin tehlikeleri","code":"FB.3.5.2","url":"https://tymm.meb.gov.tr/upload/program/2024programfen345678Onayli.pdf#page=36","checked":"2026-12-28","relation":"related","scope":"Kuvvetin hareket üzerindeki etkisi"},
  {"grade":"3","course":"Fen Bilimleri","topic":"Katı, sıvı, gaz örneklerini ayırma ve tehlikeli maddelere dokunmama","code":"FB.3.4.1","url":"https://tymm.meb.gov.tr/upload/program/2024programfen345678Onayli.pdf#page=31","checked":"2026-12-28","relation":"related","scope":"Maddelerin hâlleri"},
  {"grade":"3","course":"Fen Bilimleri","topic":"Canlı-cansız ayrımı ve bitkinin yaşam döngüsü","code":"FB.3.2.3","url":"https://tymm.meb.gov.tr/upload/program/2024programfen345678Onayli.pdf#page=23","checked":"2026-12-28","relation":"related","scope":"Bitkinin yaşam döngüsü"},
  {"grade":"3","course":"Fen Bilimleri","topic":"Fasulye çimlendirme deneyinde 4 büyüme aşamasını sırayla kaydetme","code":"FB.3.2.3","url":"https://tymm.meb.gov.tr/upload/program/2024programfen345678Onayli.pdf#page=23","checked":"2026-12-28","relation":"related","scope":"Bitkinin gelişim aşamalarını izleme"},
  {"grade":"3","course":"Fen Bilimleri","topic":"Şehir elektriği, pil ve batarya ile çalışan araçlar","code":"FB.3.6.1","url":"https://tymm.meb.gov.tr/upload/program/2024programfen345678Onayli.pdf#page=39","checked":"2026-12-28","relation":"related","scope":"Elektrikli araçları tanıma"},
  {"grade":"3","course":"Fen Bilimleri","topic":"Priz, yıpranmış kablo ve ıslak zemin risklerinde güvenli davranışı seçme","code":"FB.3.6.2","url":"https://tymm.meb.gov.tr/upload/program/2024programfen345678Onayli.pdf#page=39","checked":"2026-12-28","relation":"related","scope":"Elektrikli araçların güvenli kullanımı"},
  {"grade":"3","course":"Fen Bilimleri","topic":"Doğal ve yapay çevre farkı, çevre temizliği","code":"FB.3.8.3","url":"https://tymm.meb.gov.tr/upload/program/2024programfen345678Onayli.pdf#page=48","checked":"2026-12-28","relation":"related","scope":"Yaşam alanlarının korunması"},
  {"grade":"4","course":"Türkçe","topic":"100–120 kelimelik metni anlayarak okuma","code":"T.4.3.18","url":"https://mufredat.meb.gov.tr/Dosyalar/20195716392253-02-T%C3%BCrk%C3%A7e%20%C3%96%C4%9Fretim%20Program%C4%B1%202019.pdf#page=33","checked":"2026-12-28","relation":"related","scope":"Metinle ilgili soruları yanıtlama"},
  {"grade":"4","course":"Türkçe","topic":"120 kelimelik metni sessiz okuyup 3 cümlelik özet çıkarma","code":"T.4.3.15","url":"https://mufredat.meb.gov.tr/Dosyalar/20195716392253-02-T%C3%BCrk%C3%A7e%20%C3%96%C4%9Fretim%20Program%C4%B1%202019.pdf#page=33","checked":"2026-12-28","relation":"related","scope":"Ana hatlarıyla anlatma"},
  {"grade":"4","course":"Türkçe","topic":"Çok anlamlı bir sözcüğün cümledeki anlamını sözlükten bulma","code":"T.4.3.35","url":"https://mufredat.meb.gov.tr/Dosyalar/20195716392253-02-T%C3%BCrk%C3%A7e%20%C3%96%C4%9Fretim%20Program%C4%B1%202019.pdf#page=34","checked":"2026-12-28","relation":"related","scope":"Sözlük kullanımı"},
  {"grade":"4","course":"Türkçe","topic":"Gerçek-mecaz anlam ve temel deyimleri tanıma","code":"T.4.3.10","url":"https://mufredat.meb.gov.tr/Dosyalar/20195716392253-02-T%C3%BCrk%C3%A7e%20%C3%96%C4%9Fretim%20Program%C4%B1%202019.pdf#page=33","checked":"2026-12-28","relation":"related","scope":"Gerçek ve mecaz anlam"},
  {"grade":"4","course":"Türkçe","topic":"Sık kullanılan 6 atasözünü günlük durum örneğiyle eşleştirme","code":"T.4.3.11","url":"https://mufredat.meb.gov.tr/Dosyalar/20195716392253-02-T%C3%BCrk%C3%A7e%20%C3%96%C4%9Fretim%20Program%C4%B1%202019.pdf#page=33","checked":"2026-12-28","relation":"related","scope":"Atasözünün anlama katkısı"},
  {"grade":"4","course":"Türkçe","topic":"Hikâye edici ve bilgilendirici metni ayırt etme","code":"T.4.3.23","url":"https://mufredat.meb.gov.tr/Dosyalar/20195716392253-02-T%C3%BCrk%C3%A7e%20%C3%96%C4%9Fretim%20Program%C4%B1%202019.pdf#page=34","checked":"2026-12-28","relation":"related","scope":"Metin türlerini ayırma"},
  {"grade":"4","course":"Türkçe","topic":"Paragrafta ana düşünceyi ayırt etme","code":"T.4.3.17","url":"https://mufredat.meb.gov.tr/Dosyalar/20195716392253-02-T%C3%BCrk%C3%A7e%20%C3%96%C4%9Fretim%20Program%C4%B1%202019.pdf#page=33","checked":"2026-12-28","relation":"related","scope":"Ana düşünce"},
  {"grade":"4","course":"Türkçe","topic":"Metindeki örtük duygu ve karakter özelliklerini bulma","code":"T.4.3.28","url":"https://mufredat.meb.gov.tr/Dosyalar/20195716392253-02-T%C3%BCrk%C3%A7e%20%C3%96%C4%9Fretim%20Program%C4%B1%202019.pdf#page=34","checked":"2026-12-28","relation":"related","scope":"Karakterle ilgili çıkarım"},
  {"grade":"4","course":"Türkçe","topic":"Metindeki neden-sonuç ve amaç-sonuç cümlelerini ayırt etme","code":"T.4.3.28","url":"https://mufredat.meb.gov.tr/Dosyalar/20195716392253-02-T%C3%BCrk%C3%A7e%20%C3%96%C4%9Fretim%20Program%C4%B1%202019.pdf#page=34","checked":"2026-12-28","relation":"related","scope":"Neden ve amaç ilişkilerinden çıkarım"},
  {"grade":"4","course":"Türkçe","topic":"Basit afiş, davetiye ve grafikten bilgi çıkarma","code":"T.4.3.34","url":"https://mufredat.meb.gov.tr/Dosyalar/20195716392253-02-T%C3%BCrk%C3%A7e%20%C3%96%C4%9Fretim%20Program%C4%B1%202019.pdf#page=34","checked":"2026-12-28","relation":"related","scope":"Grafikten bilgi çıkarma"},
  {"grade":"4","course":"Türkçe","topic":"Diyalog metninde iki nokta, konuşma çizgisi ve tırnak işareti kullanma","code":"T.4.4.10","url":"https://mufredat.meb.gov.tr/Dosyalar/20195716392253-02-T%C3%BCrk%C3%A7e%20%C3%96%C4%9Fretim%20Program%C4%B1%202019.pdf#page=35","checked":"2026-12-28","relation":"related","scope":"Noktalama işaretleri"},
  {"grade":"4","course":"Türkçe","topic":"Planlı kısa öykü veya bilgilendirici paragraf","code":"T.4.4.3","url":"https://mufredat.meb.gov.tr/Dosyalar/20195716392253-02-T%C3%BCrk%C3%A7e%20%C3%96%C4%9Fretim%20Program%C4%B1%202019.pdf#page=35","checked":"2026-12-28","relation":"related","scope":"Hikâye edici metin yazma"},
  {"grade":"4","course":"Türkçe","topic":"Araştırdığı konuda 2 paragraflık kısa bilgi notu","code":"T.4.4.4","url":"https://mufredat.meb.gov.tr/Dosyalar/20195716392253-02-T%C3%BCrk%C3%A7e%20%C3%96%C4%9Fretim%20Program%C4%B1%202019.pdf#page=35","checked":"2026-12-28","relation":"related","scope":"Bilgilendirici yazı oluşturma"},
  {"grade":"4","course":"Türkçe","topic":"Hazırladığı bilgi notunu 2 dakika boyunca akıcı biçimde sunma","code":"T.4.2.3","url":"https://mufredat.meb.gov.tr/Dosyalar/20195716392253-02-T%C3%BCrk%C3%A7e%20%C3%96%C4%9Fretim%20Program%C4%B1%202019.pdf#page=32","checked":"2026-12-28","relation":"related","scope":"Hazırlıklı konuşma"},
  {"grade":"4","course":"Türkçe","topic":"Metindeki neden-sonuç ve karşılaştırma ilişkilerini ayırt etme","code":"T.4.3.28","url":"https://mufredat.meb.gov.tr/Dosyalar/20195716392253-02-T%C3%BCrk%C3%A7e%20%C3%96%C4%9Fretim%20Program%C4%B1%202019.pdf#page=34","checked":"2026-12-28","relation":"related","scope":"Metindeki ilişkilerden çıkarım"},
  {"grade":"4","course":"Fen Bilimleri","topic":"Kayaç, maden, fosil ve Dünya'nın dönme/dolanma hareketi","code":"F.4.1.1.2","url":"https://mufredat.meb.gov.tr/Dosyalar/201812312311937-FEN%20B%C4%B0L%C4%B0MLER%C4%B0%20%C3%96%C4%9ERET%C4%B0M%20PROGRAMI2018.pdf#page=22","checked":"2026-12-28","relation":"related","scope":"Kayaç ve maden ilişkisi"},
  {"grade":"4","course":"Fen Bilimleri","topic":"Dünya'nın kendi ekseni ve Güneş etrafındaki hareketinin sonucunu ayırma","code":"F.4.1.2.2","url":"https://mufredat.meb.gov.tr/Dosyalar/201812312311937-FEN%20B%C4%B0L%C4%B0MLER%C4%B0%20%C3%96%C4%9ERET%C4%B0M%20PROGRAMI2018.pdf#page=22","checked":"2026-12-28","relation":"related","scope":"Dünya hareketlerinin sonuçları"},
  {"grade":"4","course":"Fen Bilimleri","topic":"Besin içerikleri (karbonhidrat, protein, yağ, vitamin) ve sağlık","code":"F.4.2.1.1","url":"https://mufredat.meb.gov.tr/Dosyalar/201812312311937-FEN%20B%C4%B0L%C4%B0MLER%C4%B0%20%C3%96%C4%9ERET%C4%B0M%20PROGRAMI2018.pdf#page=23","checked":"2026-12-28","relation":"related","scope":"Besin içerikleri ve yaşam"},
  {"grade":"4","course":"Fen Bilimleri","topic":"Sigara/alkolün zararlarını ve pasif içicilikten korunma yollarını belirleme","code":"F.4.2.1.5","url":"https://mufredat.meb.gov.tr/Dosyalar/201812312311937-FEN%20B%C4%B0L%C4%B0MLER%C4%B0%20%C3%96%C4%9ERET%C4%B0M%20PROGRAMI2018.pdf#page=23","checked":"2026-12-28","relation":"related","scope":"Sigara ve alkolün zararları"},
  {"grade":"4","course":"Fen Bilimleri","topic":"Kuvvetin hızlandırma, yavaşlatma, yön ve şekil değiştirme etkisini gösterme","code":"F.4.3.1.1","url":"https://mufredat.meb.gov.tr/Dosyalar/201812312311937-FEN%20B%C4%B0L%C4%B0MLER%C4%B0%20%C3%96%C4%9ERET%C4%B0M%20PROGRAMI2018.pdf#page=23","checked":"2026-12-28","relation":"related","scope":"Kuvvetin etkileri"},
  {"grade":"4","course":"Fen Bilimleri","topic":"Mıknatısın kutupları ve çektiği/çekmediği maddeler","code":"F.4.3.2.2","url":"https://mufredat.meb.gov.tr/Dosyalar/201812312311937-FEN%20B%C4%B0L%C4%B0MLER%C4%B0%20%C3%96%C4%9ERET%C4%B0M%20PROGRAMI2018.pdf#page=23","checked":"2026-12-28","relation":"related","scope":"Mıknatıstan etkilenen maddeler"},
  {"grade":"4","course":"Fen Bilimleri","topic":"Kütle (g/kg), hacim (mL/L) ve suda yüzen/batan maddeler","code":"F.4.4.2.1","url":"https://mufredat.meb.gov.tr/Dosyalar/201812312311937-FEN%20B%C4%B0L%C4%B0MLER%C4%B0%20%C3%96%C4%9ERET%C4%B0M%20PROGRAMI2018.pdf#page=24","checked":"2026-12-28","relation":"related","scope":"Kütle ve hacim ölçümü"},
  {"grade":"4","course":"Fen Bilimleri","topic":"Erime, donma ve buharlaşma olaylarını günlük örneklerle eşleştirme","code":"F.4.4.4.2","url":"https://mufredat.meb.gov.tr/Dosyalar/201812312311937-FEN%20B%C4%B0L%C4%B0MLER%C4%B0%20%C3%96%C4%9ERET%C4%B0M%20PROGRAMI2018.pdf#page=24","checked":"2026-12-28","relation":"related","scope":"Isıyla hâl değişimi"},
  {"grade":"4","course":"Fen Bilimleri","topic":"Saf madde-karışım ayrımı ve süzme/eleme/mıknatısla ayırma","code":"F.4.4.5.2","url":"https://mufredat.meb.gov.tr/Dosyalar/201812312311937-FEN%20B%C4%B0L%C4%B0MLER%C4%B0%20%C3%96%C4%9ERET%C4%B0M%20PROGRAMI2018.pdf#page=24","checked":"2026-12-28","relation":"related","scope":"Karışım ayırma yöntemleri"},
  {"grade":"4","course":"Fen Bilimleri","topic":"Uygun aydınlatma, ışık ve ses kirliliğini önleme","code":"F.4.5.2.1","url":"https://mufredat.meb.gov.tr/Dosyalar/201812312311937-FEN%20B%C4%B0L%C4%B0MLER%C4%B0%20%C3%96%C4%9ERET%C4%B0M%20PROGRAMI2018.pdf#page=25","checked":"2026-12-28","relation":"related","scope":"Uygun aydınlatma"},
  {"grade":"4","course":"Fen Bilimleri","topic":"Sesin şiddetini artıran araçları tanıma ve yüksek sesten korunma","code":"F.4.5.4.2","url":"https://mufredat.meb.gov.tr/Dosyalar/201812312311937-FEN%20B%C4%B0L%C4%B0MLER%C4%B0%20%C3%96%C4%9ERET%C4%B0M%20PROGRAMI2018.pdf#page=25","checked":"2026-12-28","relation":"related","scope":"Şiddetli sesin etkileri"},
  {"grade":"4","course":"Fen Bilimleri","topic":"Pil, ampul, anahtar ve kablo ile basit devre kurma","code":"F.4.7.1.2","url":"https://mufredat.meb.gov.tr/Dosyalar/201812312311937-FEN%20B%C4%B0L%C4%B0MLER%C4%B0%20%C3%96%C4%9ERET%C4%B0M%20PROGRAMI2018.pdf#page=26","checked":"2026-12-28","relation":"related","scope":"Çalışan devre kurma"},
  {"grade":"4","course":"Fen Bilimleri","topic":"Yanmayan basit elektrik devresindeki 4 temel hatayı (açık anahtar, kopuk kablo vb.) bulma","code":"F.4.7.1.1","url":"https://mufredat.meb.gov.tr/Dosyalar/201812312311937-FEN%20B%C4%B0L%C4%B0MLER%C4%B0%20%C3%96%C4%9ERET%C4%B0M%20PROGRAMI2018.pdf#page=26","checked":"2026-12-28","relation":"related","scope":"Devre elemanlarının işlevleri"},
  {"grade":"4","course":"Fen Bilimleri","topic":"Su, elektrik ve besin tasarrufu ile geri dönüşüm","code":"F.4.6.1.1","url":"https://mufredat.meb.gov.tr/Dosyalar/201812312311937-FEN%20B%C4%B0L%C4%B0MLER%C4%B0%20%C3%96%C4%9ERET%C4%B0M%20PROGRAMI2018.pdf#page=26","checked":"2026-12-28","relation":"related","scope":"Kaynak tasarrufu"}
];

function courseUrl(g, course){
  const gs = String(g || '');
  const c = norm(course);
  if(gs === '0') return 'https://tymm.meb.gov.tr/ogretim-programlari/okul-oncesi';
  if(gs.startsWith('oe')) return 'https://orgm.meb.gov.tr/';
  if(gs.startsWith('mtal')) return 'https://meslek.eba.gov.tr/';
  const n = Number(gs);
  if(n===4 && c==='türkçe') return 'https://mufredat.meb.gov.tr/Dosyalar/20195716392253-02-T%C3%BCrk%C3%A7e%20%C3%96%C4%9Fretim%20Program%C4%B1%202019.pdf';
  if(n===4 && c==='fen bilimleri') return 'https://mufredat.meb.gov.tr/Dosyalar/201812312311937-FEN%20B%C4%B0L%C4%B0MLER%C4%B0%20%C3%96%C4%9ERET%C4%B0M%20PROGRAMI2018.pdf';
  if(n >= 1 && n <= 4){
    if(c.includes('türkçe')) return 'https://tymm.meb.gov.tr/ogretim-programlari/ders/ilkokul-turkce-dersi';
    if(c.includes('matematik')) return 'https://tymm.meb.gov.tr/ogretim-programlari/ders/ilkokul-matematik-dersi';
    if(c.includes('hayat')) return 'https://tymm.meb.gov.tr/ogretim-programlari/ders/hayat-bilgisi-dersi';
    if(c.includes('fen')) return 'https://tymm.meb.gov.tr/ogretim-programlari/ders/fen-bilimleri-dersi';
    return 'https://tymm.meb.gov.tr/ogretim-programlari/temel-egitim';
  }
  if(n >= 5 && n <= 8){
    if(c.includes('türkçe')) return 'https://tymm.meb.gov.tr/ogretim-programlari/ders/ortaokul-turkce-dersi';
    if(c.includes('matematik')) return 'https://tymm.meb.gov.tr/ogretim-programlari/ders/ortaokul-matematik-dersi';
    if(c.includes('fen')) return 'https://tymm.meb.gov.tr/ogretim-programlari/ders/fen-bilimleri-dersi';
    if(c.includes('sosyal')) return 'https://tymm.meb.gov.tr/ogretim-programlari/ders/sosyal-bilgiler-dersi';
    return 'https://tymm.meb.gov.tr/ogretim-programlari/temel-egitim';
  }
  if(n >= 9 && n <= 12) return 'https://tymm.meb.gov.tr/ogretim-programlari/ortaogretim';
  return 'https://tymm.meb.gov.tr/';
}

if(typeof fetch === 'function'){
  fetch('data/bep-meb-dogrulama.json?v=ilk-20261228').then(r=>r.ok?r.json():null).then(j=>{
    if(!j || !Array.isArray(j.verified)) return;
    j.verified.forEach(v=>{
      if(!reviewed.some(x=>x.grade===String(v.grade)&&x.course===v.course&&x.topic===v.topic)){
        reviewed.push(v);
      }
    });
  }).catch(()=>{});
}

function reference(g, course, topic){
  const item=reviewed.find(x=>x.grade===String(g)&&x.course===course&&x.topic===topic);
  return item ? {...item,url:item.url||courseUrl(g,course),checked:item.checked||'2026-12-13'} : null;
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
  code: makeCode, reference, courseUrl,
  weekDetail: weekDetail,
  gradeTag: gradeTag
};
})(typeof window !== 'undefined' ? window : globalThis);
