/* KapsaRota Renkli, Kademe Bazlı (Okul Öncesi · İlkokul · Ortaokul · Lise) MEB ÖRGM Modüler PDR Pano Üreticisi
 * - MEB ÖRGM RPD Hedef Listesi (Sosyal-Duygusal, Akademik, Kariyer) konularından anında renkli A4 okul panosu üretir.
 * - Her kademe için yaşa uygun dil, öğrenci aksiyon kutusu, aile/öğretmen notu, pano sözü ve tek tıkla A4 Renkli Yazdır/PDF sunar.
 */
(function (global) {
  'use strict';

  const THEMES = {
    'plum': { name: 'Bordo · Gül', grad: 'linear-gradient(135deg,#481332,#761c4c,#b83376)', soft: '#faeef4', accent: '#761c4c', border: '#e4c7d8' },
    'ocean': { name: 'Okyanus Mavisi', grad: 'linear-gradient(135deg,#1e3a8a,#2563eb,#0ea5e9)', soft: '#eff6ff', accent: '#1d4ed8', border: '#bfdbfe' },
    'emerald': { name: 'Zümrüt Yeşili', grad: 'linear-gradient(135deg,#065f46,#059669,#14b8a6)', soft: '#ecfdf5', accent: '#047857', border: '#a7f3d0' },
    'sunset': { name: 'Güneş Mercanı', grad: 'linear-gradient(135deg,#7c2d12,#ea580c,#f59e0b)', soft: '#fff7ed', accent: '#c2410c', border: '#fed7aa' }
  };

  const GRADE_TONE = {
    'okul_oncesi': { label: 'Okul Öncesi (36–72 Ay)', badge: '🎈 Okul Öncesi', tip: 'Kısa, görsel, oyun ve hikâye temelli anlatım; ebeveyn/öğretmen modellemesi ön plandadır.' },
    'ilkokul': { label: 'İlkokul (1–4. Sınıf)', badge: '🎒 İlkokul', tip: 'Somut kurallar, renkli rutin çizelgeleri ve olumlu pekiştirme ile alışkanlık kazandırılır.' },
    'ortaokul': { label: 'Ortaokul (5–8. Sınıf)', badge: '📘 Ortaokul', tip: 'Akran ilişkileri, öz denetim, sınav/hedef bilinci ve sağlıklı sınır koyma ön plandadır.' },
    'lise': { label: 'Lise (9–12. Sınıf)', badge: '🎓 Lise', tip: 'Özerklik, kariyer planlama, stres yönetimi, zaman kullanımı ve geleceğe hazırlık odaklıdır.' }
  };

  const TOPICS = [
    { area: 'Sosyal-Duygusal Gelişim', icon: '🤝', title: 'Aile İçi İletişim & Selamlaşma', why: 'Güne sıcak bir "Günaydın" ve göz temasıyla başlamak, evde ve okulda güven bağını güçlendirir.', steps: ['Sabah sınıfa girerken arkadaşlarına ve öğretmenine gülümseyerek selam ver.', 'Biri konuşurken sözünü kesmeden göz teması kurarak dinle.', 'Duygunu suçlamadan "Ben dili" ile ifade et.', 'Günde en az 15 dakika ekransız aile sohbetine katıl.'], family: 'Eve dönüşte ilk soru yalnızca notlar değil, "Bugün seni en çok ne mutlu etti?" olsun.', quote: '“İyi bir iletişim, kalpten kalbe kurulan en güçlü köprüdür.”' },
    { area: 'Sosyal-Duygusal Gelişim', icon: '🧠', title: 'Otokontrol, Öz Denetim ve Duygu Düzenleme', why: 'Öfke veya heyecan anında durup düşünebilmek, hem arkadaşlıkları hem başarıyı korur.', steps: ['Öfkelendiğinde hemen tepki verme: 4 saniye nefes al, 4 saniye tut, 4 saniye ver.', 'Duygunu adlandır: "Şu an hayal kırıklığına uğradım / kızdım."', 'Seçeneklerini düşün: Bu tepki sorunu çözer mi, büyütür mü?', 'Sakinleştikten sonra çözümünü saygılı bir dille söyle.'], family: 'Kriz anında uzun nasihat yerine önce çocuğun sakinleşmesine alan tanıyın.', quote: '“Gerçek güç, başkalarını değil kendi tepkilerini yönetebilmektir.”' },
    { area: 'Sosyal-Duygusal Gelişim', icon: '🛡️', title: 'Akran Zorbalığını Önleme & Atılganlık', why: 'Her öğrencinin okulda kendini güvende hissetme hakkı vardır; zorbalık şaka değildir.', steps: ['Sınırın aşıldığında net ve sakin bir sesle "Bundan hoşlanmıyorum, dur!" de.', 'Zorbalığa tanık olduğunda seyirci kalma; zarar gören arkadaşının yanında dur.', 'Siber zorbalıkta ekran görüntüsü al, yanıt verme ve hemen bir yetişkine bildir.', 'Yardım istemek ispiyonculuk değil, güvenlik sorumluluğudur.'], family: 'Çocuğunuz zorbalık anlattığında "Sen de karşılık verseydin" demeden dinleyip okulla iş birliği yapın.', quote: '“Saygı sınırla başlar; zorbalığa karşı sessiz kalma!”' },
    { area: 'Sosyal-Duygusal Gelişim', icon: '💪', title: 'Psikolojik Sağlamlık & Stresle Baş Etme', why: 'Zorluklar karşısında esnek kalabilmek ve yeniden ayağa kalkabilmek öğrenilebilir bir beceridir.', steps: ['Hata yaptığında "Yapamıyorum" yerine "Henüz öğreniyorum" de.', 'Büyük bir sorunu 3 küçük adıma böl ve en kolayından başla.', 'Uyku, su içme ve günlük 20 dk hareketle bedenini stresten koru.', 'Zorlandığında rehber öğretmeninden veya güvendiğin bir yetişkinden destek iste.'], family: 'Çocuğunuzun tüm engellerini onun yerine çözmeyin; yanında durup çözüm üretmesine rehberlik edin.', quote: '“Rüzgâr ne kadar sert eserse essin, kökü sağlam ağaç yeniden doğrulur.”' },
    { area: 'Sosyal-Duygusal Gelişim', icon: '🌟', title: 'Özgüven, Özsaygı ve Sınır Koyma', why: 'Kendini tanıyan ve sağlıklı sınır koyabilen öğrenci hem akademik hem sosyal yaşamda dengededir.', steps: ['Her gün kendinde beğendiğin 1 çabayı veya güçlü yönünü fark et.', 'İstemediğin veya sana zarar verecek bir teklife saygıyla "Hayır" diyebil.', 'Kendini başkalarıyla değil, dünkü kendinle kıyasla.', 'Küçük sorumluluklarını zamanında yerine getirerek kendine güvenini büyüt.'], family: 'Sonucu değil çabayı ve süreci takdir etmek kalıcı özgüven inşa eder.', quote: '“Kendine inanan öğrenci, yolun yarısını çoktan geçmiştir.”' },
    { area: 'Akademik Gelişim', icon: '⏰', title: 'Verimli Ders Çalışma & Zaman Yönetimi', why: 'Çok uzun saatler değil, planlı ve aynı gün tekrarlı çalışmak kalıcı öğrenme sağlar.', steps: ['Okulda işlenen dersleri aynı gün 20–30 dk kısa tekrarla pekiştir.', 'Çalışma masasında telefonu odanın dışında tut; 25–40 dk blok + mola uygula.', 'Önce zorlandığın dersten başla, sonra sevdiğin dersle dengele.', 'Yanlış yaptığın soruları "Hata Defteri"ne alıp hafta sonu tekrar çöz.'], family: 'Çalışma saatinde ev içi ekran/gürültü düzenini korumak en büyük akademik destektir.', quote: '“Zamanı yöneten öğrenci, sınav kaygısını yener.”' },
    { area: 'Akademik Gelişim', icon: '🎯', title: 'Sınav Kaygısı, Motivasyon & Hedef Belirleme', why: 'Orta düzey heyecan dikkatimizi artırır; aşırı kaygı ise planlı çalışmayla yönetilebilir.', steps: ['Büyük sınav hedefini bu haftanın ulaşılabilir küçük hedeflerine böl.', 'Sınav anında takıldığın soruda 1 dakikadan fazla oyalanma, turlama tekniğini kullan.', '"Ya yapamazsam?" yerine "Elimden gelen en iyi hazırlığı yapıyorum" de.', 'Sınav öncesi gece geç saatlere kadar değil, düzenli uykuyla zihnini dinlendir.'], family: 'Sınav sonucunu sevgi koşulu yapmayın; çocuğunuza "Sonuç ne olursa olsun yanındayız" güvenini verin.', quote: '“Hedefi belli olan gemiye her rüzgâr yardım eder.”' },
    { area: 'Kariyer Gelişimi', icon: '🧭', title: 'Kariyer Planlama, Meslek Seçimi & Üst Öğrenim', why: 'Doğru meslek ve lise/üniversite tercihi; ilgi, yetenek ve değerlerin kesişiminde bulunur.', steps: ['Hangi derslerde ve etkinliklerde zamanın nasıl geçtiğini anlamadığını not et.', 'Fen, Anadolu, Proje AİHL, MTAL, Güzel Sanatlar ve Spor Liselerini yakından tanı.', 'OBP (Okul Başarı Puanı) önemini bil; tüm yazılı notlarını düzenli yüksek tut.', 'İlgi duyduğun meslekleri yapan kişilerle sohbet et veya okul PDR servisinden bilgi al.'], family: 'Kendi hayallerinizi değil, çocuğunuzun yetenek ve ilgilerini merkeze alan rehberlik sunun.', quote: '“Geleceğini tesadüfe bırakma; ilgini keşfet, hedefini planla!”' },
    { area: 'Sosyal-Duygusal Gelişim', icon: '📵', title: 'Bilinçli Teknoloji & Bağımlılıkla Mücadele', why: 'Teknoloji doğru kullanıldığında güçlü bir öğrenme aracı, sınırsız kullanıldığında dikkat hırsızıdır.', steps: ['Günlük ekran süreni önceden belirle ve uyku saatinden 1 saat önce ekranı kapat.', 'Ders çalışırken bildirimleri sessize al, sosyal medya uygulamalarını kapat.', 'Ekran dışı en az 1 spor, sanat veya kitap okuma alışkanlığı edin.', 'İnternette tanımadığın kişilerle kişisel bilgilerini ve fotoğrafını asla paylaşma.'], family: 'Evde "ekransız yemek saati" ve ortak şarj noktası kuralını tüm aile birlikte uygulayın.', quote: '“Teknolojiyi sen yönet; onun seni yönetmesine izin verme!”' }
  ];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function buildPosterHtml(topic, gradeKey, themeKey, schoolName) {
    const th = THEMES[themeKey] || THEMES.plum;
    const gr = GRADE_TONE[gradeKey] || GRADE_TONE.ortaokul;
    return '<div style="background:#fff;border:2px solid ' + th.border + ';border-radius:18px;overflow:hidden;box-shadow:0 12px 30px rgba(15,23,42,.10);font-family:system-ui,-apple-system,sans-serif;">' +
      '<div style="background:' + th.grad + ';color:#fff;padding:22px 24px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">' +
          '<span style="background:rgba(255,255,255,.2);padding:4px 12px;border-radius:999px;font-size:12px;font-weight:800;">' + esc(gr.badge) + ' · ' + esc(topic.area) + '</span>' +
          '<span style="font-size:12px;font-weight:700;opacity:.92;">' + esc(schoolName || 'Okul Rehberlik ve Psikolojik Danışma Servisi') + '</span>' +
        '</div>' +
        '<h3 style="margin:0;font-size:26px;line-height:1.25;font-weight:900;">' + topic.icon + ' ' + esc(topic.title) + '</h3>' +
      '</div>' +
      '<div style="padding:20px 24px;display:grid;gap:14px;">' +
        '<div style="background:' + th.soft + ';border-left:5px solid ' + th.accent + ';border-radius:10px;padding:12px 14px;">' +
          '<strong style="color:' + th.accent + ';font-size:13.5px;display:block;margin-bottom:3px;">💡 Neden Önemli?</strong>' +
          '<div style="font-size:14px;color:#1e293b;line-height:1.5;">' + esc(topic.why) + '</div>' +
        '</div>' +
        '<div>' +
          '<strong style="color:' + th.accent + ';font-size:14px;display:block;margin-bottom:8px;">✅ Bugün Ne Yapabilirim? (4 Somut Adım)</strong>' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;">' +
            topic.steps.map(function (st, i) {
              return '<div style="background:#fff;border:1.5px solid ' + th.border + ';border-radius:12px;padding:10px 12px;display:flex;gap:10px;align-items:flex-start;">' +
                '<span style="flex:0 0 26px;height:26px;border-radius:999px;background:' + th.accent + ';color:#fff;font-weight:800;font-size:13px;display:inline-flex;align-items:center;justify-content:center;">' + (i + 1) + '</span>' +
                '<span style="font-size:13.5px;color:#1e293b;line-height:1.45;">' + esc(st) + '</span>' +
              '</div>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;">' +
          '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px 14px;">' +
            '<strong style="color:#0f172a;font-size:13px;display:block;margin-bottom:4px;">👨‍👩‍👧 Aileye &amp; Öğretmene Not</strong>' +
            '<div style="font-size:13px;color:#334155;line-height:1.45;">' + esc(topic.family) + '</div>' +
          '</div>' +
          '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px 14px;">' +
            '<strong style="color:#0f172a;font-size:13px;display:block;margin-bottom:4px;">🎯 Kademe Yaklaşımı (' + esc(gr.label) + ')</strong>' +
            '<div style="font-size:13px;color:#334155;line-height:1.45;">' + esc(gr.tip) + '</div>' +
          '</div>' +
        '</div>' +
        '<div style="background:' + th.grad + ';color:#fff;border-radius:12px;padding:12px 16px;text-align:center;font-size:15px;font-weight:800;">✨ ' + esc(topic.quote) + '</div>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;font-size:11.5px;color:#64748b;border-top:1px solid #e2e8f0;padding-top:8px;">' +
          '<span>💬 Destek veya görüşme için Okul Rehberlik Servisine her zaman başvurabilirsiniz.</span>' +
          '<strong>KapsaRota · MEB ÖRGM Modüler PDR Panosu</strong>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function mount() {
    const sec = document.getElementById('moduler-pano');
    if (!sec || document.getElementById('krModulerPanoPro')) return;

    const wrap = document.createElement('div');
    wrap.id = 'krModulerPanoPro';
    wrap.style.cssText = 'background:#fffcfd;border:1.5px solid #e4c7d8;border-radius:16px;padding:16px 18px;margin:14px 0;';
    wrap.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">' +
        '<strong style="font-size:16px;color:#481332;">🎨 Renkli, Kademe Bazlı MEB ÖRGM Modüler PDR Pano Üreticisi (A4 Baskıya Hazır)</strong>' +
        '<button type="button" id="krPanoPrintBtn" style="padding:8px 14px;border-radius:9px;border:none;background:#761c4c;color:#fff;font-size:13px;font-weight:700;cursor:pointer;">🖨️ Renkli A4 Pano Yazdır / PDF</button>' +
      '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:8px;margin-bottom:14px;">' +
        '<div><label style="font-size:11.5px;font-weight:700;color:#5c5161;display:block;margin-bottom:3px;">1. Kademe Seçin</label>' +
          '<select id="krPanoGrade" style="width:100%;padding:8px;border:1px solid #d9c3d1;border-radius:8px;font-size:13px;">' +
            Object.keys(GRADE_TONE).map(function (k) { return '<option value="' + k + '"' + (k === 'ortaokul' ? ' selected' : '') + '>' + esc(GRADE_TONE[k].label) + '</option>'; }).join('') +
          '</select>' +
        '</div>' +
        '<div><label style="font-size:11.5px;font-weight:700;color:#5c5161;display:block;margin-bottom:3px;">2. MEB ÖRGM Hedef Konusu</label>' +
          '<select id="krPanoTopic" style="width:100%;padding:8px;border:1px solid #d9c3d1;border-radius:8px;font-size:13px;">' +
            TOPICS.map(function (t, i) { return '<option value="' + i + '">' + esc(t.icon + ' ' + t.title) + '</option>'; }).join('') +
          '</select>' +
        '</div>' +
        '<div><label style="font-size:11.5px;font-weight:700;color:#5c5161;display:block;margin-bottom:3px;">3. Pano Renk Teması</label>' +
          '<select id="krPanoTheme" style="width:100%;padding:8px;border:1px solid #d9c3d1;border-radius:8px;font-size:13px;">' +
            Object.keys(THEMES).map(function (k) { return '<option value="' + k + '">' + esc(THEMES[k].name) + '</option>'; }).join('') +
          '</select>' +
        '</div>' +
        '<div><label style="font-size:11.5px;font-weight:700;color:#5c5161;display:block;margin-bottom:3px;">4. Okul Adı (Opsiyonel)</label>' +
          '<input id="krPanoSchool" type="text" placeholder="Örn: Atatürk Ortaokulu PDR Servisi" style="width:100%;padding:8px;border:1px solid #d9c3d1;border-radius:8px;font-size:13px;box-sizing:border-box;" />' +
        '</div>' +
      '</div>' +
      '<div id="krPanoPreview"></div>';

    sec.insertBefore(wrap, sec.firstChild.nextSibling || sec.firstChild);

    function render() {
      const t = TOPICS[Number(document.getElementById('krPanoTopic').value)] || TOPICS[0];
      const g = document.getElementById('krPanoGrade').value;
      const th = document.getElementById('krPanoTheme').value;
      const sc = document.getElementById('krPanoSchool').value.trim();
      document.getElementById('krPanoPreview').innerHTML = buildPosterHtml(t, g, th, sc);
    }

    ['krPanoGrade', 'krPanoTopic', 'krPanoTheme', 'krPanoSchool'].forEach(function (id) {
      document.getElementById(id).addEventListener('change', render);
      document.getElementById(id).addEventListener('input', render);
    });

    document.getElementById('krPanoPrintBtn').addEventListener('click', function () {
      const html = document.getElementById('krPanoPreview').innerHTML;
      const w = window.open('', '_blank', 'width=900,height=780');
      if (!w) { alert('Lütfen açılır pencere izni verin.'); return; }
      w.document.open();
      w.document.write('<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>KapsaRota Renkli PDR Panosu</title><style>@page{size:A4;margin:10mm;}body{margin:0;padding:8px;-webkit-print-color-adjust:exact;print-color-adjust:exact;}</style></head><body>' + html + '</body></html>');
      w.document.close();
      setTimeout(function () { w.focus(); w.print(); }, 250);
    });

    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})(window);
