
(() => {
  "use strict";
  const readings = [["pdr","Kitap · MEB ÖRGM","Sınıf Rehberlik Etkinlikleri (2. cilt)","https://orgm.meb.gov.tr/www/tum-sinif-seviyelerinde-kullanilmak-uzere-sinif-rehberlik-etkinliklerinin-ikinci-ciltleri-hazirlandi/icerik/2110","Sınıf düzeyi ve kazanıma göre akademik, kariyer ve sosyal-duygusal etkinlikleri seçmek için."],["pdr","Araştırma · Buca Eğitim Fakültesi Dergisi","Okul Psikolojik Danışmanlarının Akran Zorbalığına İlişkin Deneyimleri","https://dergipark.org.tr/tr/pub/deubefd/article/1474880","Okulda akran zorbalığını önleme ve okul-aile iş birliği üzerine saha deneyimleri."],["pdr","Araştırma · MAKÜ Eğitim Fakültesi Dergisi","Ortaokul ve Lise Öğrencilerinin Psikolojik Danışma ve Rehberlik İhtiyaçları","https://dergipark.org.tr/tr/pub/maeuefd/article/397273","Öğrencilerin eğitsel, mesleki ve kişisel rehberlik ihtiyaçlarını karşılaştıran bir saha araştırması."],["pdr","Araştırma · 21. Yüzyılda Eğitim ve Toplum","Sınıf Öğretmenlerinin Okul Psikolojik Danışmanlarına Yönelik Algıları","https://dergipark.org.tr/tr/pub/egitimvetoplum/article/1298462","Sınıf öğretmeniyle rehberlik servisi arasındaki beklentileri ve iş birliğini düşünmek için."],["ozel","Kılavuz · MEB ÖRGM","Bireyselleştirilmiş Eğitim Programı: Tüm Öğretmenler İçin Yol Haritası","https://orgm.meb.gov.tr/www/bireysellestirilmis-egitim-programi/icerik/3129/tr","BEP hazırlama, uygulama ve izleme sürecini farklı kademelerden örneklerle inceleyin."],["ozel","Kitap dizisi · MEB OGM","Farklılaştırılmış Öğretim Etkinlikleri","https://ogmmateryal.eba.gov.tr/farklilastirma","Dersi ve sınıf içi etkinliği öğrencinin ihtiyacına göre uyarlamaya yönelik örnekler."],["ozel","Kitap · Tohum Otizm Vakfı","Öğretmenler ve Anne-Babalar İçin Güvenlik Becerileri Öğretimi","https://tohumotizm.org.tr/otizm-nedir/otizm-kaynaklari/","Günlük yaşamda yardım isteme ve güvenlik becerileri üzerine yayıncının kaynak seçkisi."],["ozel","Araştırma · Ankara Üniversitesi EBF Özel Eğitim Dergisi","Bireyselleştirilmiş Eğitim Programı: Sınıf ve Rehberlik Öğretmenlerinin Deneyimleri","https://dergipark.org.tr/tr/pub/ozelegitimdergisi/article/664973","İlkokulda BEP hazırlama ve izleme çalışmalarına iki öğretmen grubunun bakışı."]];
  function render() {
    const parts = new Intl.DateTimeFormat("en-GB", {timeZone:"Europe/Istanbul",year:"numeric",month:"numeric",day:"numeric"}).formatToParts(new Date());
    const nums=Object.fromEntries(parts.filter(({type})=>["year","month","day"].includes(type)).map(({type,value})=>[type,+value]));
    const day=Math.floor(Date.UTC(nums.year, nums.month-1, nums.day)/86400000);
    for (const [j,kind] of ["pdr","ozel"].entries()) {
      const card=document.querySelector('[data-reading="'+kind+'"]');
      if(!card)continue;
      const choices=readings.filter(x=>x[0]===kind);
      const [,type,title,url,desc]=choices[((day+j)%choices.length+choices.length)%choices.length];
      card.querySelector("[data-read-type]").textContent=type;
      card.querySelector("[data-read-title]").textContent=title;
      card.querySelector("[data-read-summary]").textContent=desc;
      card.querySelector("[data-read-url]").href=url;
    }
  }
  render();
})();
