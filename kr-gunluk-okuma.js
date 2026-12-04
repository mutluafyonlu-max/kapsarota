(() => {
"use strict";
const readings = [
  ["roman", "Roman · Pegasus Yayınları", "Mucize (Wonder) — R. J. Palacio", "https://www.kitapyurdu.com/kitap/mucize-ciltli/380090.html", "Yüzünde fiziksel farklılıkla doğan Auggie’nin okula başlama öyküsü; empati, akran nezaketi ve kapsayıcılık için."],
  ["roman", "Gençlik Romanı · Genç Timaş", "İçimdeki Müzik — Sharon M. Draper", "https://timas.com.tr/icimdeki-muzik", "Serebral palsili 11 yaşındaki Melody’nin sesini dünyaya duyurma çabası; özel eğitim ve kaynaştırma bilinci için."],
  ["roman", "Roman · İş Bankası Kültür Yay.", "Süper İyi Günler — Mark Haddon", "https://www.iskultur.com.tr/super-iyi-gunler-yada-christopher-booneun-siradisi-hayati.aspx", "Otizm spektrumundaki 15 yaşındaki Christopher’ın gözünden dünyayı, duyusal hassasiyetleri ve iletişimi anlamak için."],
  ["aile", "Aile Rehberi · Koridor Yayıncılık", "Bütün Beyinli Çocuk — Daniel J. Siegel & Tina Payne Bryson", "https://www.kitapyurdu.com/kitap/butunbeyinli-cocuk/370235.html", "Çocukların duygusal zekâsını ve duygu düzenleme becerisini günlük etkileşimlerle destekleyen 12 pratik strateji."],
  ["aile", "Aile Rehberi · Profil Kitap", "Etkili Anne Baba Eğitimi (EAE) — Thomas Gordon", "https://www.kitapyurdu.com/kitap/etkili-anne-baba-egitimi-eae/123025.html", "Ceza yerine etkin dinleme, ben dili ve ortak problem çözme ile sağlıklı aile içi iletişim kurmak için."],
  ["psikoloji", "Psikoloji · Metis Yayınları", "İnsan Olmak — Engin Geçtan", "https://www.metiskitap.com/catalog/book/4489", "İlişkiler, kaygı, sınırlar ve kendini tanıma üzerine Türkiye’nin en çok okunan psikoloji klasikleri arasında."],
  ["psikoloji", "Psikoloji · Varlık Yayınları", "Duygusal Zekâ — Daniel Goleman", "https://www.varlik.com.tr/kitap/49/duygusal-zeka", "Özbilinç, empati, dürtü kontrolü ve sosyal becerilerin yaşam ve okul başarısındaki rolünü açıklayan temel eser."],
  ["aile", "Kitap · Tohum Otizm Vakfı", "Öğretmenler ve Anne-Babalar İçin Güvenlik Becerileri Öğretimi", "https://tohumotizm.org.tr/otizm-nedir/otizm-kaynaklari/", "Özel gereksinimli çocuklara günlük yaşamda yardım isteme ve güvenlik becerileri kazandırma kaynağı."],
  ["pdr", "Kitap · MEB ÖRGM", "Sınıf Rehberlik Etkinlikleri (2. cilt)", "https://orgm.meb.gov.tr/www/tum-sinif-seviyelerinde-kullanilmak-uzere-sinif-rehberlik-etkinliklerinin-ikinci-ciltleri-hazirlandi/icerik/2110", "Sınıf düzeyi ve kazanıma göre akademik, kariyer ve sosyal-duygusal etkinlikleri seçmek için."],
  ["ozel", "Kılavuz · MEB ÖRGM", "Bireyselleştirilmiş Eğitim Programı: Tüm Öğretmenler İçin Yol Haritası", "https://orgm.meb.gov.tr/www/bireysellestirilmis-egitim-programi/icerik/3129/tr", "BEP hazırlama, uygulama ve izleme sürecini farklı kademelerden örneklerle inceleyin."],
  ["ozel", "Kitap Dizisi · MEB OGM", "Farklılaştırılmış Öğretim Etkinlikleri", "https://ogmmateryal.eba.gov.tr/farklilastirma", "Dersi ve sınıf içi etkinliği öğrencinin ihtiyacına göre uyarlamaya yönelik örnekler."],
  ["pdr", "Araştırma · Buca Eğitim Fak. Dergisi", "Okul Psikolojik Danışmanlarının Akran Zorbalığına İlişkin Deneyimleri", "https://dergipark.org.tr/tr/pub/deubefd/article/1474880", "Okulda akran zorbalığını önleme ve okul-aile iş birliği üzerine saha deneyimleri."],
  ["pdr", "Araştırma · MAKÜ Eğitim Fak. Dergisi", "Ortaokul ve Lise Öğrencilerinin PDR İhtiyaçları", "https://dergipark.org.tr/tr/pub/maeuefd/article/397273", "Öğrencilerin eğitsel, mesleki ve kişisel rehberlik ihtiyaçlarını karşılaştıran saha araştırması."],
  ["ozel", "Araştırma · AÜ EBF Özel Eğitim Dergisi", "BEP: Sınıf ve Rehberlik Öğretmenlerinin Deneyimleri", "https://dergipark.org.tr/tr/pub/ozelegitimdergisi/article/664973", "İlkokulda BEP hazırlama ve izleme çalışmalarına iki öğretmen grubunun bakışı."],
  ["pdr", "Araştırma · 21. Yüzyılda Eğitim ve Toplum", "Sınıf Öğretmenlerinin Okul Psikolojik Danışmanlarına Yönelik Algıları", "https://dergipark.org.tr/tr/pub/egitimvetoplum/article/1298462", "Sınıf öğretmeniyle rehberlik servisi arasındaki beklentileri ve iş birliğini düşünmek için."]
];

const films = [
  ["Özel Eğitim · Disleksi (2007)", "Yerdeki Yıldızlar / Her Çocuk Özeldir (Taare Zameen Par)", "https://www.kadrandergi.com.tr/?p=7968", "Disleksi yaşayan 8 yaşındaki Ishaan’ın, onu anlayan bir öğretmenle değişen okul ve yaşam öyküsü."],
  ["Kapsayıcılık · Empati (2017)", "Mucize (Wonder)", "https://tr.wikipedia.org/wiki/Mucize_(film,_2017)", "Farklılıklarla birlikte yaşama, akran zorbalığını aşma ve okul-aile dayanışması üzerine sıcak bir film."],
  ["Çocuk Psikolojisi · Animasyon (2015)", "Ters Yüz (Inside Out)", "https://www.beinconnect.com.tr/film/ters-yuz", "Neşe, Üzüntü, Öfke, Korku ve Tiksinti duygularının çocukların uyum ve büyüme sürecindeki rolünü anlatır."],
  ["Özel Eğitim · Otizm (2010)", "Temple Grandin", "https://en.wikipedia.org/wiki/Temple_Grandin_(film)", "Otizmli bilim insanı Temple Grandin’in görsel düşünme gücünü ve destekleyici eğitimin etkisini anlatan biyografi."],
  ["Psikolojik Danışma · Travma (1997)", "Can Dostum (Good Will Hunting)", "https://www.buseterim.com.tr/tr/eglence/kultur-sanat/hafizalara-kazinan-5-ogretmen-filmi", "Üstün yetenekli bir gencin psikolojik danışma sürecinde güven bağı kurarak potansiyeliyle yüzleşmesi."],
  ["Rehberlik · Öğretmenlik (1989)", "Ölü Ozanlar Derneği (Dead Poets Society)", "https://www.speakeragency.com.tr/blog/kisisel-gelisim-ve-motivasyon-icin-izlemeniz-gereken-20-film-onerisi", "Bireyin kendi sesini bulması, eleştirel düşünme ve ilham veren öğretmen rehberliği üzerine klasik yapım."],
  ["Özel Eğitim · Serebral Palsi (1989)", "Sol Ayağım (My Left Foot)", "https://kureansiklopedi.com/tr/detay/sol-ayagim-film-98834", "Serebral palsili Christy Brown’un ailesinin desteği ve kararlılığıyla sanata uzanan gerçek yaşam öyküsü."],
  ["Okul İklimi · Rehberlik (2004)", "Koro (Les Choristes)", "https://tr.wikipedia.org/wiki/Koro_(film)", "Zorlayıcı davranışlar sergileyen öğrencilerin katı disiplin yerine müzik ve güven bağıyla dönüşümü."],
  ["Özel Eğitim · Otizm (1988)", "Yağmur Adam (Rain Man)", "https://tr.wikipedia.org/wiki/Ya%C4%9Fmur_Adam", "Otizm, rutinlere bağlılık ve iki kardeşin birbirini anlama yolculuğu üzerine Oscar ödüllü klasik."]
];

const kindLabels = {
  roman: "Roman · Çocuk & Gençlik",
  aile: "Aile & Ebeveynlik",
  psikoloji: "Psikoloji",
  pdr: "PDR",
  ozel: "Özel Eğitim"
};

const events = {
  "01-04": ["Dünya Braille Günü", "https://www.un.org/en/observances/list-days-weeks"],
  "03-03": ["Dünya İşitme Günü", "https://www.who.int/campaigns/world-hearing-day"],
  "03-21": ["Dünya Down Sendromu Günü", "https://www.un.org/en/observances/list-days-weeks"],
  "04-02": ["Dünya Otizm Farkındalık Günü", "https://www.un.org/en/observances/list-days-weeks"],
  "09-23": ["Uluslararası İşaret Dilleri Günü", "https://www.un.org/en/observances/list-days-weeks"],
  "10-10": ["Dünya Ruh Sağlığı Günü", "https://www.who.int/campaigns/world-mental-health-day"],
  "12-03": ["Dünya Engelliler Günü", "https://www.un.org/en/observances/day-of-persons-with-disabilities"]
};

const zone = "Europe/Istanbul";
const ymd = new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" });
const label = new Intl.DateTimeFormat("tr-TR", { timeZone: zone, year: "numeric", month: "long", day: "numeric", weekday: "long" });
const setTime = (el, iso, now) => { el.dateTime = iso; el.textContent = label.format(now); el.hidden = false; };

let last = "";

function render() {
  const now = new Date();
  const values = Object.fromEntries(ymd.formatToParts(now).map(({ type, value }) => [type, value]));
  const { year, month, day } = values, iso = year + "-" + month + "-" + day;
  if (iso === last) return;
  last = iso;
  const count = Math.floor(Date.UTC(+year, +month - 1, +day) / 86400000);

  const bookCard = document.querySelector('[data-reading="today"]');
  if (bookCard) {
    const [kind, type, title, url, desc] = readings[((count % readings.length) + readings.length) % readings.length];
    const prefix = kindLabels[kind] || kind; bookCard.querySelector("[data-read-type]").textContent = type.toLocaleLowerCase("tr").startsWith(prefix.split(" ")[0].toLocaleLowerCase("tr")) ? "Günün Kitabı · " + type : "Günün Kitabı · " + prefix + " · " + type;
    bookCard.querySelector("[data-read-title]").textContent = title;
    bookCard.querySelector("[data-read-summary]").textContent = desc;
    bookCard.querySelector("[data-read-url]").href = url;
  }

  const filmCard = document.querySelector('[data-film="today"]');
  if (filmCard) {
    const [ftype, ftitle, furl, fdesc] = films[((count % films.length) + films.length) % films.length];
    filmCard.querySelector("[data-film-type]").textContent = "Günün Filmi · " + ftype;
    filmCard.querySelector("[data-film-title]").textContent = ftitle;
    filmCard.querySelector("[data-film-summary]").textContent = fdesc;
    filmCard.querySelector("[data-film-url]").href = furl;
  }

  const stamp = document.querySelector("[data-read-date]");
  if (stamp) setTime(stamp, iso, now);

  const box = document.getElementById("kr-ozel-gun");
  if (box) {
    const event = events[month + "-" + day];
    box.hidden = !event;
    box.classList.toggle("kr-glow", Boolean(event));
    if (event) {
      setTime(box.querySelector("[data-day-date]"), iso, now);
      box.querySelector("[data-day-name]").textContent = event[0];
      box.querySelector("[data-day-source]").href = event[1];
    }
  }
}

render();
setInterval(render, 30000);
})();
