(() => {
"use strict";
const readings=[["pdr","Kitap · MEB ÖRGM","Sınıf Rehberlik Etkinlikleri (2. cilt)","https://orgm.meb.gov.tr/www/tum-sinif-seviyelerinde-kullanilmak-uzere-sinif-rehberlik-etkinliklerinin-ikinci-ciltleri-hazirlandi/icerik/2110","Sınıf düzeyi ve kazanıma göre akademik, kariyer ve sosyal-duygusal etkinlikleri seçmek için."],["ozel","Rehber kitap · MEB ÖRGM","Bireyselleştirilmiş Eğitim Programı: Tüm Öğretmenler İçin Yol Haritası","https://orgm.meb.gov.tr/www/bireysellestirilmis-egitim-programi/icerik/3129/tr","BEP hazırlama, uygulama ve izleme sürecini farklı kademelerden örneklerle inceleyin."],["pdr","Araştırma · Buca Eğitim Fakültesi Dergisi","Okul Psikolojik Danışmanlarının Akran Zorbalığına İlişkin Deneyimleri","https://dergipark.org.tr/tr/pub/deubefd/article/1474880","Okulda akran zorbalığını önleme ve okul-aile iş birliği üzerine saha deneyimleri."],["ozel","Kitap · Tohum Otizm Vakfı","Öğretmenler ve Anne-Babalar İçin Güvenlik Becerileri Öğretimi","https://tohumotizm.org.tr/otizm-nedir/otizm-kaynaklari/","Günlük yaşamda yardım isteme ve güvenlik becerileri üzerine yayıncının kaynak seçkisi."],["pdr","Araştırma · MAKÜ Eğitim Fakültesi Dergisi","Ortaokul ve Lise Öğrencilerinin Psikolojik Danışma ve Rehberlik İhtiyaçları","https://dergipark.org.tr/tr/pub/maeuefd/article/397273","Öğrencilerin eğitsel, mesleki ve kişisel rehberlik ihtiyaçlarını karşılaştıran bir saha araştırması."],["ozel","Araştırma · Ankara Üniversitesi EBF Özel Eğitim Dergisi","Bireyselleştirilmiş Eğitim Programı: Sınıf ve Rehberlik Öğretmenlerinin Deneyimleri","https://dergipark.org.tr/tr/pub/ozelegitimdergisi/article/664973","İlkokulda BEP hazırlama ve izleme çalışmalarına iki öğretmen grubunun bakışı."],["pdr","Araştırma · 21. Yüzyılda Eğitim ve Toplum","Sınıf Öğretmenlerinin Okul Psikolojik Danışmanlarına Yönelik Algıları","https://dergipark.org.tr/tr/pub/egitimvetoplum/article/1298462","Sınıf öğretmeniyle rehberlik servisi arasındaki beklentileri ve iş birliğini düşünmek için."]];
const events={"01-04":["Dünya Braille Günü","https://www.un.org/en/observances/list-days-weeks"],"03-03":["Dünya İşitme Günü","https://www.who.int/campaigns/world-hearing-day"],"03-21":["Dünya Down Sendromu Günü","https://www.un.org/en/observances/list-days-weeks"],"04-02":["Dünya Otizm Farkındalık Günü","https://www.un.org/en/observances/list-days-weeks"],"09-23":["Uluslararası İşaret Dilleri Günü","https://www.un.org/en/observances/list-days-weeks"],"10-10":["Dünya Ruh Sağlığı Günü","https://www.who.int/campaigns/world-mental-health-day"],"12-03":["Dünya Engelliler Günü","https://www.un.org/en/observances/day-of-persons-with-disabilities"]};
const zone="Europe/Istanbul";
const ymd=new Intl.DateTimeFormat("en-CA",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit"});
const label=new Intl.DateTimeFormat("tr-TR",{timeZone:zone,year:"numeric",month:"long",day:"numeric",weekday:"long"});
const setTime=(el,iso,now)=>{el.dateTime=iso;el.textContent=label.format(now);el.hidden=false;};
let last="";
function render(){
  const now=new Date();
  const values=Object.fromEntries(ymd.formatToParts(now).map(({type,value})=>[type,value]));
  const {year,month,day}=values, iso=year+"-"+month+"-"+day;
  if(iso===last)return;
  last=iso;
  const count=Math.floor(Date.UTC(+year,+month-1,+day)/86400000);
  const card=document.querySelector('[data-reading="today"]');
  if(card){
    const [kind,type,title,url,desc]=readings[((count%readings.length)+readings.length)%readings.length];
    card.querySelector("[data-read-type]").textContent=(kind==="pdr"?"PDR":"Özel eğitim")+" · "+type;
    card.querySelector("[data-read-title]").textContent=title;
    card.querySelector("[data-read-summary]").textContent=desc;
    card.querySelector("[data-read-url]").href=url;
    const stamp=document.querySelector("[data-read-date]");if(stamp)setTime(stamp,iso,now);
  }
  const box=document.getElementById("kr-ozel-gun");
  if(box){
    const event=events[month+"-"+day];box.hidden=!event;
    box.classList.toggle("kr-glow",Boolean(event));
    if(event){setTime(box.querySelector("[data-day-date]"),iso,now);box.querySelector("[data-day-name]").textContent=event[0];box.querySelector("[data-day-source]").href=event[1];}
  }
}
render();
setInterval(render,30000);
})();