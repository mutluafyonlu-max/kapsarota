// KapsaRota: 20 Slaytlık Eğlenceli & Profesyonel Lise Türleri, MTAL, Sağlık, Teknik & MESEM Sunumu + Kariyer Pusulası
(() => {
  'use strict';

  const SLIDES = [
    {
      tag: 'GİRİŞ · 1 / 20',
      t: 'Tek Bir Yol Yok: Senin Süper Gücün Hangi Lisede?',
      b: 'LGS puanıyla girilen okullar dışında OBP (sınavsız), yetenek sınavı ve mesleki eğitimle açılan harika kapılar var.',
      pts: ['Her öğrencinin ilgi alanı, öğrenme hızı ve güçlü yönü farklıdır.', 'Önemli olan "en yüksek puanlı" okul değil, senin mutlu ve üretken olacağın okuldur.', 'Bugün tüm lise türlerini ve MESEM fırsatlarını eğlenceli şekilde keşfedeceğiz!'],
      note: 'Öğrencilere "Sınavsız gidilebilen kaç lise türü biliyorsunuz?" diye sorarak dersi başlatın.'
    },
    {
      tag: 'CANLI OYLAMA · 2 / 20',
      t: 'Sınıf Oylaması: Sence Başarı Sadece Fen Lisesinde mi?',
      b: 'Akıllı tahtada hemen oylayalım! Aşağıdaki seçeneklerden hangisi sana daha yakın?',
      poll: ['Sadece sınavla girilen liseler iyidir', 'Meslek ve teknik liselerde de çok büyük fırsatlar var', 'Hem okuyup hem erken yaşta meslek öğrenmek isterim', 'Henüz kararsızım, hepsini tanımak istiyorum'],
      note: 'Oylama sonucunda meslek/teknik ve MESEM seçeneklerine yönelik önyargıları konuşun.'
    },
    {
      tag: 'YEREL YERLEŞTİRME · 3 / 20',
      t: 'Anadolu Liseleri (OBP ile Sınavsız Giriş)',
      b: 'LGS\'ye girmeden veya puan kullanmadan 6., 7. ve 8. sınıf yıl sonu ortalamanla (OBP) yerleşebilirsin.',
      pts: ['Genel akademik eğitim ve üniversiteye (YKS) güçlü hazırlık sunar.', 'Yabancı dil, sayısal, eşit ağırlık ve sözel alan seçimi 11. sınıfta yapılır.', 'Kayıt alanı (adres), OBP puanı ve devamsızlık belirleyicidir.'],
      note: 'OBP\'nin 6-7-8. sınıf ortalaması olduğunu ve yazılı notlarının önemini vurgulayın.'
    },
    {
      tag: 'ALTIN BİLEZİK · 4 / 20',
      t: 'Mesleki ve Teknik Anadolu Liseleri (MTAL)',
      b: '"Meslek lisesinden üniversite kazanılmaz" efsanesi tarihe karıştı! İki farklı program var:',
      pts: ['ATP (Anadolu Teknik Programı): Hem güçlü akademik dersler (YKS hazırlık) hem ileri teknik eğitim!', 'AMP (Anadolu Meslek Programı): 9. sınıftan itibaren uygulamalı atölye ve 12. sınıfta işletmede ücretli staj.', 'Mezun olunca İş Yeri Açma Belgesi + Teknisyen Unvanı!'],
      note: 'ATP ile AMP arasındaki farkı öğrencilerin anlayacağı dille özetleyin.'
    },
    {
      tag: 'SAĞLIK ALANI · 5 / 20',
      t: 'Sağlık Hizmetleri Alanı (Sağlık Meslek Liseleri)',
      b: 'İnsanlara yardım etmeyi seviyorsan, hastane ortamında gerçek deneyim kazanabilirsin.',
      pts: ['Hemşire Yardımcılığı, Ebe Yardımcılığı ve Sağlık Bakım Teknisyenliği dalları bulunur.', '11. ve 12. sınıfta hastanelerde uygulamalı staj yapılır.', 'Üniversitede Hemşirelik, Fizyoterapi, Paramedik ve Sağlık Yönetimi için güçlü temel oluşturur.'],
      note: 'Sağlık alanında iletişim, empati ve soğukkanlılığın öneminden bahsedin.'
    },
    {
      tag: 'TEKNOLOJİ & GELECEK · 6 / 20',
      t: 'Bilişim, Robotik, Elektrik-Elektronik & Savunma Sanayii',
      b: 'Kod yazmayı, tamir etmeyi, makine ve devrelerle uğraşmayı sevenler için geleceğin meslekleri!',
      pts: ['Bilişim Teknolojileri (Yazılım, Ağ, Siber Güvenlik) ve Endüstriyel Otomasyon (Robotik).', 'Uçak Bakım, Raylı Sistemler, Yenilenebilir Enerji ve CNC Makine Teknolojisi.', 'Organize Sanayi Bölgeleriyle (OSB) protokolü olan okullarda mezun olur olmaz istihdam önceliği!'],
      note: 'Teknolojiye meraklı ama teorik ezberden sıkılan öğrenciler için harika bir motivasyon kaynağıdır.'
    },
    {
      tag: 'MESEM NEDİR? · 7 / 20',
      t: 'MESEM (Mesleki Eğitim Merkezi): Haftada 1 Gün Okul, 4 Gün İşletme!',
      b: 'Sıralarda saatlerce oturmak yerine gerçek bir ustayla çalışarak meslek öğrenmek isteyenler için devlet destekli model.',
      pts: ['Haftada 1 gün okulda teorik eğitim, 4 gün seçtiğin işletmede uygulamalı ustalık eğitimi.', 'LGS puanı şartı yoktur; ortaokul mezunu her öğrenci kayıt olabilir.', 'Otomotiv, kuaförlük, aşçılık, elektrik, mobilya, bilişim, makine gibi 30+ alan ve 180+ dal!'],
      note: 'MESEM\'in klasik çıraklıktan farkının artık örgün ortaöğretim (lise) kapsamında olması olduğunu belirtin.'
    },
    {
      tag: 'MESEM AVANTAJLARI · 8 / 20',
      t: 'MESEM\'in 4 Büyük Süper Gücü',
      b: 'Hem okuyup hem kendi ayakları üzerinde durmak isteyen gençler için benzersiz avantajlar:',
      pts: ['💰 Devlet Destekli Aylık Ücret: 9, 10, 11. sınıfta asgari ücretin en az %30\'u; 12. sınıfta kalfalıkla en az %50\'si!', '🛡️ Sigorta Güvencesi: 9. sınıftan itibaren iş kazası ve meslek hastalığı sigortası devlet tarafından karşılanır.', '📜 11. sınıfta Kalfalık, 12. sınıfta Ustalık Belgesi + İş Yeri Açma Belgesi!', '🎓 Fark derslerini vererek Lise Diploması alıp Üniversite (YKS) sınavına girebilirsin!'],
      note: 'Ücret ve sigorta maddesi öğrencilerin dikkatini hemen toplar; sorumluluk bilincini de ekleyin.'
    },
    {
      tag: 'MİNİ QUİZ · 9 / 20',
      t: 'Doğru mu, Yanlış mı? (Hızlı Sınıf Testi)',
      b: 'Soru: "MESEM\'e giden bir öğrenci lise diploması alamaz ve üniversiteye gidemez."',
      quiz: {
        q: 'Bu ifade doğru mu yoksa yanlış mı?',
        opts: ['Doğru, sadece ustalık belgesi alır.', 'Yanlış! Fark derslerini vererek lise diploması alır ve YKS\'ye girebilir.'],
        ok: 1,
        exp: 'Tebrikler! MESEM öğrencileri fark derslerini tamamlayarak resmî lise diploması alır ve üniversite sınavına (YKS) girebilir.'
      },
      note: 'Cevabı tıklamadan önce sınıftan el kaldırarak tahmin alın.'
    },
    {
      tag: 'MTOK AVANTAJI · 10 / 20',
      t: 'MTOK Sürprizi: Meslek Lisesi Mezunlarına Özel Üniversite Kontenjanı!',
      b: 'Pek çok öğrencinin bilmediği gizli avantaj: MTOK (Mesleki ve Teknik Ortaöğretim Kurumları) kontenjanı!',
      pts: ['Teknoloji Fakülteleri ve bazı Mühendislik bölümlerinde sadece meslek lisesi mezunlarına ayrılan özel kontenjanlar vardır.', 'Kendi alanından mühendislik seçerken rakiplerin yalnızca kendi alanındaki meslek liseliler olur.', 'Hem uygulamalı el becerisi hem mühendislik diploması = iş dünyasında 1 adım önde!'],
      note: 'YKS Atlas üzerinden MTOK bölümlerinin puan avantajını kısaca örneklendirin.'
    },
    {
      tag: 'YETENEK LİSELERİ · 11 / 20',
      t: 'Güzel Sanatlar & Spor Liseleri (LGS Puanı Şartı Yok!)',
      b: 'Resim, müzik veya sporda özel yeteneğin varsa yolun sınavsız, doğrudan yetenek sınavıyla açılıyor!',
      pts: ['Güzel Sanatlar Liseleri: Resim, Grafik, Müzik, Türk Halk/Sanat Müziği alanları.', 'Spor Liseleri: Futbol, basketbol, voleybol, atletizm, güreş vb. branşlarda profesyonel gelişim.', 'Giriş: %70 Özel Yetenek Sınavı + %30 Ortaokul Başarı Puanı (OBP).'],
      note: 'Yetenek sınavı başvurularının Haziran ayında yapıldığını hatırlatın.'
    },
    {
      tag: 'DİĞER SEÇENEKLER · 12 / 20',
      t: 'Anadolu İmam Hatip Liseleri & Çok Programlı Anadolu Liseleri (ÇPAL)',
      b: 'İlgi ve değerlerine göre farklı program esnekliği sunan okullar:',
      pts: ['Proje İmam Hatip Liseleri: Fen ve Sosyal Bilimler programı, yoğun yabancı dil (İngilizce/Arapça/Almanca), sanat ve spor projeleri.', 'Çok Programlı Anadolu Liseleri (ÇPAL): Aynı okulda hem Anadolu Lisesi hem Meslek/İHL programları bulunur.', 'Özellikle ilçelerde öğrencinin evinden uzaklaşmadan farklı alanlara erişmesini sağlar.'],
      note: 'Bulunduğunuz ilçedeki ÇPAL ve İHL programlarını örnek verebilirsiniz.'
    },
    {
      tag: 'OBP GÜCÜ · 13 / 20',
      t: 'OBP (Ortaokul Başarı Puanı) Neden Süper Güçtür?',
      b: 'Nitelikli lise istemesen bile 8. sınıf yazılı notların hayat kurtarır!',
      pts: ['OBP = (6. Sınıf + 7. Sınıf + 8. Sınıf Yıl Sonu Ortalaması) / 3.', 'Yerel yerleştirmede istediğin Anadolu veya MTAL okuluna girmenin 1 numaralı anahtarıdır.', 'OBP eşitliğinde özürsüz devamsızlık sayısı az olan öğrenci öne geçer!'],
      note: 'Devamsızlık yapmamanın yerleştirme puanında kritik olduğunu vurgulayın.'
    },
    {
      tag: 'SENARYO 1 · 14 / 20',
      t: 'Gerçek Hayat Senaryosu: "Bilgisayar ve Tamir Seviyorum!"',
      b: 'Kerem teorik uzun paragraflardan sıkılıyor ama bilgisayar söküp takmaya, kodlamaya bayılıyor. Ne yapmalı?',
      pts: ['Yanlış Yol: Sırf herkes gidiyor diye istemediği bir okula gidip mutsuz olmak.', 'Doğru Rota: Bilişim veya Robotik alanlı bir MTAL (tercihen ATP programı)!', 'Sonuç: 12. sınıfta staj + MTOK ile Bilgisayar/Yazılım Mühendisliği veya doğrudan sektörde iş!'],
      note: 'Sınıfta benzer ilgisi olan öğrencilere söz hakkı verin.'
    },
    {
      tag: 'SENARYO 2 · 15 / 20',
      t: 'Gerçek Hayat Senaryosu: "Kendi İşimin Patronu Olmak İstiyorum!"',
      b: 'Elif gastronomi/mutfak veya kuaförlük alanında kendi dükkanını açmayı hayal ediyor.',
      pts: ['Doğru Rota: MESEM veya MTAL Yiyecek-İçecek / Güzellik Hizmetleri Alanı!', '9. sınıftan itibaren gerçek mutfakta/salonda deneyim + devlet destekli ücret.', '18 yaşında Ustalık ve İş Yeri Açma Belgesi elinde; üstelik isterse üniversitede Gastronomi okuyabilir!'],
      note: 'Erken yaşta meslek edinmenin özgüven ve ekonomik bağımsızlık kazandırdığını vurgulayın.'
    },
    {
      tag: 'SENARYO 3 · 16 / 20',
      t: 'Gerçek Hayat Senaryosu: "Sağlık ve İnsanlara Yardım!"',
      b: 'Zeynep hastane ortamını, biyolojiyi ve insanlara yardım etmeyi seviyor.',
      pts: ['Doğru Rota: Sağlık Hizmetleri Alanı (MTAL) veya OBP ile güçlü bir Anadolu Lisesi.', 'Sağlık Meslek\'te 11-12. sınıfta hastanede birebir uygulama deneyimi.', 'Üniversitede Hemşirelik, Fizyoterapi, Anestezi veya Tıp/Diş Hekimliği hedeflerine sağlam basamak!'],
      note: 'Sağlık alanındaki hem 2 yıllık hem 4 yıllık üniversite seçeneklerinden bahsedin.'
    },
    {
      tag: '5 EFSANE · 17 / 20',
      t: 'Doğru Bilinen 5 Yanlış (Hızlı Gerçekler)',
      b: 'Kulaktan dolma bilgilere değil, gerçeklere bakalım:',
      pts: ['❌ "Nitelikli lise olmazsa hayat biter" → ✅ Başarı okul binasında değil, öğrencinin emeğindedir.', '❌ "Meslek lisesi sadece notu düşüklerin yeridir" → ✅ Bugün %3-%10 dilimle alan Proje Teknik Liseler var!', '❌ "MESEM okuyan diploma alamaz" → ✅ Fark dersleriyle lise diploması + üniversite hakkı var.', '❌ "OBP önemsiz" → ✅ Yerel yerleştirmede okulunu belirleyen en büyük güçtür.'],
      note: 'Öğrencilerin duyduğu başka önyargılar varsa tahtada konuşun.'
    },
    {
      tag: 'MİNİ QUİZ 2 · 18 / 20',
      t: 'Hızlı Bilgi Yarışması: MTOK Nedir?',
      b: 'Bakalım odaklanabildik mi? MTOK hangi öğrencilere üniversitede ek kontenjan avantajı sağlar?',
      quiz: {
        q: 'MTOK kontenjanından kimler yararlanabilir?',
        opts: ['Yalnızca Fen Lisesi mezunları', 'Mesleki ve Teknik Anadolu Lisesi (MTAL) alan mezunları', 'Yalnızca Spor Lisesi mezunları'],
        ok: 1,
        exp: 'Harika! MTOK, Mesleki ve Teknik Anadolu Lisesi mezunlarına kendi alanlarındaki mühendislik/teknoloji fakültelerinde özel kontenjan avantajı sunar.'
      },
      note: 'Doğru bilen sınıfı alkışlatın, enerjiyi yüksek tutun.'
    },
    {
      tag: 'KİŞİSEL KEŞİF · 19 / 20',
      t: '2 Dakikalık Etkinlik: Benim 3 Süper Gücüm Ne?',
      b: 'Defterine veya aklına şu 3 sorunun cevabını yaz (birazdan aşağıdaki Kariyer Pusulası testini de çözeceğiz!):',
      pts: ['1) Hangi işi yaparken zamanın nasıl geçtiğini unutuyorum?', '2) Masa başında araştırmak mı, atölyede/sahada üretmek mi bana daha çok keyif veriyor?', '3) 22 yaşımda kendimi nasıl bir ortamda çalışırken hayal ediyorum?'],
      note: '2 dakika sessiz düşünme süresi verip gönüllü 2-3 öğrenciyi dinleyin.'
    },
    {
      tag: 'FİNAL · 20 / 20',
      t: '🌟 En İyi Lise, Senin Mutlu ve Güçlü Olacağın Lisedir!',
      b: 'İster Fen/Anadolu Lisesi, ister Bilişim/Sağlık/Teknik MTAL, ister MESEM, ister Sanat/Spor Lisesi…',
      pts: ['Kendi yeteneğini keşfeden her genç kendi alanında zirveye çıkar.', 'Şimdi aşağıdaki "🧭 Bana Hangi Lise Uygun?" testini çöz ve kendi rotanı gör!', 'Rehberlik servisi olarak her tercihte yanındayız.'],
      note: 'Sunum sonunda öğrencilerle birlikte aşağıdaki 6 soruluk Kariyer Pusulası testini tahtada uygulayabilirsiniz.'
    }
  ];

  const QUIZ_QS = [
    { q: '1. Hangisi seni daha çok heyecanlandırır?', opts: [['Kitap, test ve akademik araştırma', 'anadolu'], ['Bilgisayar, makine, devre veya tasarım üretmek', 'mtal'], ['İnsanlara yardım etmek, sağlık ve bakım', 'saglik'], ['Erken yaşta iş hayatına atılıp kendi paramı kazanmak', 'mesem'], ['Resim, müzik veya spor sahasında olmak', 'sanat']] },
    { q: '2. Ders işlerken nasıl daha iyi öğrenirsin?', opts: [['Dinleyerek, okuyarak ve not çıkararak', 'anadolu'], ['Atölyede deneyerek ve dokunarak', 'mtal'], ['Hastane/uygulama ortamında gözlemleyerek', 'saglik'], ['Bir ustanın yanında gerçek iş yaparak', 'mesem'], ['Çizerek, çalarak veya hareket ederek', 'sanat']] },
    { q: '3. Mezun olunca en çok hangisini istersin?', opts: [['Doğrudan üniversiteye hazırlanmak', 'anadolu'], ['Hem teknisyen unvanı hem mühendislik (MTOK) şansı', 'mtal'], ['Sağlık alanında staj deneyimiyle ilerlemek', 'saglik'], ['18 yaşında Ustalık + İş Yeri Açma Belgesi', 'mesem'], ['Konservatuvar, Güzel Sanatlar veya BESYO', 'sanat']] },
    { q: '4. Haftalık programın nasıl olsun istersin?', opts: [['5 gün okulda akademik dersler', 'anadolu'], ['Okul + modern teknoloji atölyeleri', 'mtal'], ['Okul + hastane stajı', 'saglik'], ['1 gün okul + 4 gün işletmede ücretli uygulama', 'mesem'], ['Kültür dersleri + bol sanat/spor antrenmanı', 'sanat']] }
  ];

  const ROUTES = {
    anadolu: { title: '🏫 Anadolu Lisesi (Nitelikli veya OBP ile Yerel)', desc: 'Akademik odaklı, üniversite (YKS) hazırlığı güçlü bir rota sana çok uygun! LGS netlerini artırarak nitelikli liseleri, yazılı notlarını yüksek tutarak güçlü OBP Anadolu liselerini hedefleyebilirsin.' },
    mtal: { title: '⚙️ Mesleki ve Teknik Anadolu Lisesi (MTAL – ATP/Teknik)', desc: 'Üretmeyi ve teknolojiyi seven yapın için Bilişim, Robotik, Elektrik-Elektronik veya Makine alanlı bir MTAL (özellikle ATP programı) harika! Hem altın bilezik hem de MTOK ile mühendislik avantajın olur.' },
    saglik: { title: '🩺 Sağlık Hizmetleri Alanı (Sağlık Meslek Lisesi)', desc: 'İnsanlara yardım etme ve sağlık merakın seni Sağlık Hizmetleri alanına çağırıyor! Lisede hastane stajı yaparak mesleği yerinde öğrenebilir, ardından üniversitede sağlık bölümlerine güçlü bir temelle geçebilirsin.' },
    mesem: { title: '🛠️ MESEM (Mesleki Eğitim Merkezi)', desc: 'Haftada 1 gün okul + 4 gün işletme modeliyle erken yaşta ustalık kazanmak, devlet destekli aylık ücret ve sigorta ile kendi ayakların üzerinde durmak sana çok uygun! Fark dersleriyle lise diploması ve üniversite hakkın da cebinde.' },
    sanat: { title: '🎨 Güzel Sanatlar Lisesi veya ⚽ Spor Lisesi', desc: 'LGS puanı şartı olmadan, doğrudan kendi yeteneğinle parlayabileceğin bir alan! Haziran ayındaki özel yetenek sınavlarına hazırlanarak sevdiğin alanda profesyonel lise eğitimi alabilirsin.' }
  };

  let cur = 0, showNote = false, pollVotes = {}, quizAns = {};

  function render() {
    const root = document.getElementById('mesem-deck-root');
    if (!root) return;
    const s = SLIDES[cur];
    const pct = Math.round(((cur + 1) / SLIDES.length) * 100);

    let bodyHtml = `<p style="font-size:1.05rem;color:#cbd5e1;margin:0 0 14px">${s.b}</p>`;
    if (s.pts) {
      bodyHtml += `<ul style="margin:0;padding-left:20px;display:grid;gap:8px;font-size:1rem">${s.pts.map(p => `<li>${p}</li>`).join('')}</ul>`;
    }
    if (s.poll) {
      if (!pollVotes[cur]) pollVotes[cur] = s.poll.map(() => 0);
      const tot = pollVotes[cur].reduce((a, b) => a + b, 0);
      bodyHtml += `<div style="display:grid;gap:8px;margin-top:10px">${s.poll.map((opt, i) => {
        const v = pollVotes[cur][i], p = tot ? Math.round((v / tot) * 100) : 0;
        return `<button type="button" class="ms-poll-btn" data-i="${i}" style="text-align:left;padding:10px 14px;border-radius:12px;border:1px solid #475569;background:rgba(255,255,255,.07);color:#fff;cursor:pointer;font-weight:700">${opt} <span style="float:right;color:#fbbf24">${v} oy (%${p})</span></button>`;
      }).join('')}</div>`;
    }
    if (s.quiz) {
      const picked = quizAns[cur];
      bodyHtml += `<div style="margin-top:10px;display:grid;gap:8px">${s.quiz.opts.map((opt, i) => {
        let bg = 'rgba(255,255,255,.08)', br = '#475569';
        if (picked !== undefined) {
          if (i === s.quiz.ok) { bg = 'rgba(34,197,94,.25)'; br = '#22c55e'; }
          else if (i === picked) { bg = 'rgba(239,68,68,.25)'; br = '#ef4444'; }
        }
        return `<button type="button" class="ms-quiz-btn" data-i="${i}" style="text-align:left;padding:11px 14px;border-radius:12px;border:2px solid ${br};background:${bg};color:#fff;cursor:pointer;font-weight:700">${opt}</button>`;
      }).join('')}${picked !== undefined ? `<div style="margin-top:8px;padding:10px 12px;border-radius:10px;background:rgba(56,189,248,.16);color:#e0f2fe;font-weight:700">${s.quiz.exp}</div>` : ''}</div>`;
    }

    root.innerHTML = `
      <div style="background:linear-gradient(155deg,#0f172a,#311026);color:#fff;border-radius:20px;padding:24px;box-shadow:0 16px 40px rgba(15,23,42,.25)">
        <div style="height:8px;background:rgba(255,255,255,.15);border-radius:999px;overflow:hidden;margin-bottom:14px"><div style="height:100%;width:${pct}%;background:linear-gradient(90deg,#38bdf8,#fbbf24);transition:width .2s"></div></div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px">
          <span style="background:rgba(251,191,36,.2);color:#fde68a;border:1px solid rgba(251,191,36,.4);padding:4px 12px;border-radius:999px;font-size:.8rem;font-weight:800">${s.tag}</span>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" id="ms-note-btn" style="padding:6px 12px;border-radius:10px;border:1px solid #64748b;background:transparent;color:#e2e8f0;cursor:pointer;font-size:.82rem;font-weight:700">${showNote ? '🗒️ Notu Gizle' : '🗒️ Öğretmen Notu'}</button>
            <button type="button" id="ms-print-btn" style="padding:6px 12px;border-radius:10px;border:none;background:#fbbf24;color:#0f172a;cursor:pointer;font-size:.82rem;font-weight:800">🖨️ Sunumu Yazdır / PDF</button>
          </div>
        </div>
        <h3 style="margin:0 0 12px;font-size:clamp(1.3rem,2.6vw,1.8rem);line-height:1.25">${s.t}</h3>
        ${bodyHtml}
        ${showNote ? `<div style="margin-top:14px;padding:10px 14px;border-radius:12px;background:rgba(255,255,255,.1);border-left:4px solid #fbbf24;font-size:.88rem;color:#fef3c7"><strong>Rehber Öğretmen Notu:</strong> ${s.note}</div>` : ''}
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:20px;padding-top:14px;border-top:1px solid rgba(255,255,255,.15);gap:10px;flex-wrap:wrap">
          <button type="button" id="ms-prev" ${cur === 0 ? 'disabled' : ''} style="padding:10px 18px;border-radius:12px;border:1px solid #64748b;background:rgba(255,255,255,.08);color:#fff;font-weight:800;cursor:pointer">← Önceki Slayt</button>
          <span style="font-weight:700;color:#cbd5e1">${cur + 1} / ${SLIDES.length}</span>
          <button type="button" id="ms-next" ${cur === SLIDES.length - 1 ? 'disabled' : ''} style="padding:10px 18px;border-radius:12px;border:none;background:#38bdf8;color:#0f172a;font-weight:800;cursor:pointer">Sonraki Slayt →</button>
        </div>
      </div>`;

    document.getElementById('ms-prev').onclick = () => { if (cur > 0) { cur--; render(); } };
    document.getElementById('ms-next').onclick = () => { if (cur < SLIDES.length - 1) { cur++; render(); } };
    document.getElementById('ms-note-btn').onclick = () => { showNote = !showNote; render(); };
    document.getElementById('ms-print-btn').onclick = () => {
      const w = window.open('', '_blank', 'width=900,height=700');
      w.document.write(`<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>Lise Türleri, MTAL ve MESEM Sunumu (20 Slayt)</title><style>body{font-family:system-ui,sans-serif;padding:24px;color:#0f172a}section{border:1px solid #cbd5e1;border-radius:10px;padding:14px;margin-bottom:14px;page-break-inside:avoid}</style></head><body><h1>KapsaRota · Hangi Lise Bana Göre? (Anadolu, MTAL, Sağlık, Teknik &amp; MESEM — 20 Slayt)</h1>${SLIDES.map((x, i) => `<section><h3>${i + 1}. ${x.t}</h3><p>${x.b}</p>${x.pts ? '<ul>' + x.pts.map(p => '<li>' + p + '</li>').join('') + '</ul>' : ''}<p><small><em>Öğretmen Notu: ${x.note}</em></small></p></section>`).join('')}</body></html>`);
      w.document.close(); w.focus(); w.print();
    };
    root.querySelectorAll('.ms-poll-btn').forEach(b => {
      b.onclick = () => { pollVotes[cur][Number(b.dataset.i)]++; render(); };
    });
    root.querySelectorAll('.ms-quiz-btn').forEach(b => {
      b.onclick = () => { quizAns[cur] = Number(b.dataset.i); render(); };
    });
  }

  function mountCompass() {
    const box = document.getElementById('mesem-compass-root');
    if (!box) return;
    box.innerHTML = QUIZ_QS.map((item, qi) => `
      <div style="margin-bottom:14px;padding:12px;border:1px solid #e2e8f0;border-radius:12px;background:#fff">
        <div style="font-weight:800;margin-bottom:8px">${item.q}</div>
        <div style="display:grid;gap:6px">${item.opts.map(([txt, key], oi) => `<label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:.92rem"><input type="radio" name="cq_${qi}" value="${key}" ${oi === 0 ? '' : ''}> <span>${txt}</span></label>`).join('')}</div>
      </div>`).join('') + '<button type="button" id="cq-calc" style="padding:11px 20px;border-radius:12px;border:none;background:#562041;color:#fff;font-weight:800;cursor:pointer">🧭 Bana Uygun Lise Rotasını Göster</button><div id="cq-out" style="margin-top:12px"></div>';

    document.getElementById('cq-calc').onclick = () => {
      const scores = { anadolu: 0, mtal: 0, saglik: 0, mesem: 0, sanat: 0 };
      let answered = 0;
      QUIZ_QS.forEach((_, qi) => {
        const sel = box.querySelector(`input[name="cq_${qi}"]:checked`);
        if (sel) { scores[sel.value]++; answered++; }
      });
      if (answered < QUIZ_QS.length) { alert('Lütfen tüm 4 soruyu işaretleyin.'); return; }
      const top = Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0];
      const r = ROUTES[top];
      document.getElementById('cq-out').innerHTML = `<div style="padding:14px 16px;border-radius:14px;background:#f0fdf4;border:2px solid #16a34a;color:#0f172a"><strong style="font-size:1.05rem">${r.title}</strong><p style="margin:6px 0 0">${r.desc}</p></div>`;
    };
  }

  window.addEventListener('DOMContentLoaded', () => {
    render();
    mountCompass();
  });
})();
