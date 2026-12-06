/* KapsaRota · Resmî MEB BEP Dosyası Ek Evrak Şablon Motoru (v1)
 * MEB Özel Eğitim Hizmetleri Yönetmeliği (Md. 20, 25, 47) uyumlu 6 ek evrak + 7 evraklık Tam BEP Dosyası birleştiricisi.
 * Tüm işlemler yalnızca tarayıcıda yürütülür; sunucuya veri gönderilmez.
 */
(function (global) {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function defaultHoursByGrade(g) {
    const s = String(g || '5');
    if (s === '0' || s === '1' || s === '2' || s === '3' || s === '4' || s === 'oe1') return 30;
    if (s === '5' || s === '6' || s === '7' || s === '8' || s === 'oe2') return 35;
    return 40;
  }

  const EXAM_ITEMS = [
    { key: 'ek_sure', label: 'Ek Sınav Süresi (%25 – %50)', desc: 'Sınav süresine BEP Birimi kararıyla ek süre (en az +15–20 dk) eklenir.' },
    { key: 'buyuk_punto', label: 'Büyük Punto (16–18 pt) ve Yüksek Kontrastlı Mat Kâğıt', desc: 'Parlamayan kâğıtta geniş satır aralıklı, okunaklı ve sade sayfa düzeni kullanılır.' },
    { key: 'braille_kabartma', label: 'Braille Alfabesi / Kabartma Şekil / Ekran Okuyucu Uyarlaması', desc: 'Sorular Braille, kabartma grafik veya erişilebilir dijital metin olarak sunulur.' },
    { key: 'okuyucu_kodlayici', label: 'Okuyucu / Kodlayıcı Öğretmen Desteği', desc: 'Soruların sesli okunması ve/veya optik form/kâğıt işaretlemesinde görevli desteği sağlanır.' },
    { key: 'sadelestirme', label: 'Sadeleştirilmiş Soru Kökü ve Azaltılmış Seçenek (3 Şık)', desc: 'Kısa, doğrudan ve mecazsız soru kökleri; görsel destek ve 3 seçenekli sorular hazırlanır.' },
    { key: 'bireysel_salon', label: 'Bireysel / Sessiz Sınav Salonu ve Duyusal Düzenleme', desc: 'Dikkat dağıtıcılardan arındırılmış sakin oda, gerekirse kulaklık veya görsel zamanlayıcı sağlanır.' },
    { key: 'bolunmus_oturum', label: 'Bölünmüş Sınav Oturumu ve Planlı Kısa Mola', desc: 'Uzun sınavlar 15–20 dakikalık parçalara bölünerek ara dinlenme/hareket molası tanınır.' },
    { key: 'sozlu_dijital', label: 'Sözlü Değerlendirme / Boşluk Doldurma / Dijital-Klavye Yanıtı', desc: 'Yazma yükünü azaltmak için sözlü yanıt, eşleştirme, tablet/klavye veya sesle yazma kabul edilir.' },
    { key: 'arac_destegi', label: 'Yardımcı Araç, Somut Şema veya Hesap Makinesi Desteği', desc: 'BEP kararıyla basamak tablosu, formül/adım kartı, büyüteç, FM cihazı veya hesap makinesi kullanılır.' },
    { key: 'zenginlestirme', label: 'Üst Düzey Açık Uçlu / Proje / Portfolyo Değerlendirmesi (ZEP)', desc: 'Tekrarlayıcı test yerine analitik problem çözme, araştırma ürünü ve rubrikli portfolyo uygulanır.' }
  ];

  const DIAG_EXAM_MATRIX = {
    disleksi: {
      checked: ['ek_sure', 'buyuk_punto', 'okuyucu_kodlayici', 'sadelestirme', 'sozlu_dijital'],
      note: 'Okuma hızına ve imla hatalarına bağlı puan kırılmaz; uzun metinler kısa paragraflara bölünür ve renkli satır kılavuzu kullanılabilir.'
    },
    disgrafi: {
      checked: ['ek_sure', 'sozlu_dijital', 'okuyucu_kodlayici', 'bolunmus_oturum'],
      note: 'El yazısı hızı/estetiği yerine bilgi içeriği puanlanır; kısa yazılı yanıt, eşleştirme, sözlü sınav veya klavye/sesle yazma önceliklendirilir.'
    },
    diskalkuli: {
      checked: ['ek_sure', 'sadelestirme', 'arac_destegi', 'bolunmus_oturum'],
      note: 'Geniş kareli/renkli basamak kâğıdı, adım şeması ve BEP Birimi kararıyla temel dört işlem referans kartı/hesap makinesi sağlanır.'
    },
    dehb: {
      checked: ['ek_sure', 'bireysel_salon', 'bolunmus_oturum', 'sadelestirme'],
      note: 'Soru kökündeki olumsuz ifadeler kalın vurgulanır; sınav kısa bölümlere ayrılır, görsel zamanlayıcı ve kısa hareket molası tanınır.'
    },
    osb: {
      checked: ['ek_sure', 'sadelestirme', 'bireysel_salon', 'bolunmus_oturum', 'sozlu_dijital'],
      note: 'Mecaz ve dolaylı ifadeler yerine açık, doğrudan soru kökleri kullanılır; sınav düzeni önceden görsel çizelgeyle duyurulur, yardım/mola kartı tanınır.'
    },
    zihin_hafif: {
      checked: ['ek_sure', 'sadelestirme', 'okuyucu_kodlayici', 'arac_destegi'],
      note: 'Sınav yalnız öğrencinin BEP hedefleriyle sınırlı hazırlanır; şık sayısı 3’e indirilir, somut görsel ipucu ve ek süre sağlanır.'
    },
    zihin_orta: {
      checked: ['ek_sure', 'sadelestirme', 'bireysel_salon', 'sozlu_dijital', 'arac_destegi'],
      note: 'Yazılı sınav yerine performans temelli uygulamalı değerlendirme, görsel/nesnel seçim ve birebir gözlem rubriği esas alınır.'
    },
    zihin_agir: {
      checked: ['bireysel_salon', 'sozlu_dijital', 'arac_destegi'],
      note: 'Standart yazılı sınav uygulanmaz; birebir gözlem, tercih/iletişim sinyalleri, taktil/switch tepkileri ve kontrol listeleriyle değerlendirme yapılır.'
    },
    gorme_az: {
      checked: ['ek_sure', 'buyuk_punto', 'arac_destegi', 'okuyucu_kodlayici'],
      note: '16–18 punto kalın ve mat kâğıt baskı, optik büyüteç/ekran büyütücü ve parlamasız aydınlatmalı oturma düzeni sağlanır.'
    },
    gorme_total: {
      checked: ['ek_sure', 'braille_kabartma', 'okuyucu_kodlayici', 'bireysel_salon', 'sozlu_dijital'],
      note: 'Sorular Braille veya ekran okuyucu uyumlu dijital formatta sunulur; görsel grafik/harita soruları betimlenir veya kabartma uyarlanır.'
    },
    isitme: {
      checked: ['ek_sure', 'sadelestirme', 'arac_destegi', 'bireysel_salon'],
      note: 'Tüm sınav yönergeleri yazılı ve görsel destekle verilir; dinleme/dikte bölümleri yazılı anlama veya görsel görevle uyarlanır, FM/cihaz kontrol edilir.'
    },
    dil_konusma: {
      checked: ['ek_sure', 'sozlu_dijital', 'bireysel_salon', 'sadelestirme'],
      note: 'Sözlü sınavlarda acele edilmez ve sesletim/akıcılık farklılığından puan kırılmaz; yazılı, işaretlemeli veya alternatif yanıt hakkı tanınır.'
    },
    bedensel: {
      checked: ['ek_sure', 'okuyucu_kodlayici', 'sozlu_dijital', 'bolunmus_oturum', 'arac_destegi'],
      note: 'Erişilebilir masa/oturma ergonomisi, uyarlanmış klavye/switch/sesle yazma veya kodlayıcı öğretmen desteği ve yorgunluk molası sağlanır.'
    },
    suregen: {
      checked: ['ek_sure', 'bolunmus_oturum', 'bireysel_salon', 'sozlu_dijital'],
      note: 'Tedavi/sağlık takvimine göre esnek telafi sınavı, bölünmüş kısa oturumlar veya Evde/Hastanede Eğitim kapsamında uyarlanmış ölçme uygulanır.'
    },
    coklu: {
      checked: ['bireysel_salon', 'bolunmus_oturum', 'sozlu_dijital', 'arac_destegi'],
      note: 'Öğrencinin baskın iletişim ve erişim kanalına (taktil, AAC, switch, birebir performans gözlemi) uygun çok disiplinli ölçme aracı kullanılır.'
    },
    duygusal: {
      checked: ['ek_sure', 'bireysel_salon', 'bolunmus_oturum'],
      note: 'Sınav kaygısı veya kriz tetikleyicilerini azaltan sakin salon, önceden bilgilendirme ve kısa nefes/sakinleşme molası hakkı tanınır.'
    },
    zep: {
      checked: ['zenginlestirme', 'sozlu_dijital'],
      note: 'TYMM Zenginleştirme yaklaşımıyla üst düzey düşünme, açık uçlu problem çözme, araştırma raporu, ürün prototipi ve rubrikli portfolyo değerlendirmesi yapılır.'
    }
  };

  function docHeader(ctx, docTitle, subTitle) {
    return (
      '<div style="text-align:center;border-bottom:2px solid #481332;padding-bottom:8px;margin-bottom:12px">' +
        '<div style="font-size:12px;font-weight:800;letter-spacing:.06em;color:#481332">' + esc(ctx.schoolVal) + '</div>' +
        '<h2 style="margin:4px 0 2px;font-size:16px;color:#2b2030">' + esc(docTitle) + '</h2>' +
        '<div style="font-size:12.5px;color:#5d4e63">' + esc(subTitle) + '</div>' +
      '</div>'
    );
  }

  function metaStrip(ctx) {
    return (
      '<div class="table-scroll"><table><tbody>' +
        '<tr><th style="width:22%">Öğrenci Kodu (Anonim)</th><td style="width:28%"><strong>' + esc(ctx.code) + '</strong></td><th style="width:22%">Eğitim-Öğretim Yılı</th><td style="width:28%">' + esc(ctx.year) + '</td></tr>' +
        '<tr><th>Sınıf / Kademe</th><td>' + esc(ctx.gradeText) + '</td><th>Program Türü</th><td>' + esc(ctx.pType) + ' · ' + esc(ctx.diffLabel) + '</td></tr>' +
        '<tr><th>Tanı / İhtiyaç Profili</th><td>' + esc(ctx.diagLabel) + '</td><th>Ders / Gelişim Alanı</th><td>' + esc(ctx.areaLabel) + '</td></tr>' +
        '<tr><th>Eğitim Ortamı</th><td>' + esc(ctx.envVal) + '</td><th>Dönem / Tarih Aralığı</th><td>' + esc(ctx.dateRange) + '</td></tr>' +
      '</tbody></table></div>'
    );
  }

  function boardSignatureTable(includeParent) {
    const cols = [
      'BEP Birimi Başkanı<br><small>(Okul Müdürü / Md. Yrd.)</small>',
      'Rehber Öğretmen /<br><small>Psikolojik Danışman</small>',
      'Sınıf / Branş<br><small>Öğretmeni</small>',
      'Özel Eğitim<br><small>Öğretmeni (Varsa)</small>'
    ];
    if (includeParent !== false) cols.push('Veli / Yasal<br><small>Temsilci</small>');
    return (
      '<div class="table-scroll"><table style="page-break-inside:avoid;margin-top:12px"><thead><tr>' +
        cols.map(c => '<th style="text-align:center;font-size:12px">' + c + '</th>').join('') +
      '</tr></thead><tbody><tr>' +
        cols.map(() => '<td style="height:48px;text-align:center;vertical-align:bottom;font-size:11.5px;color:#5d4e63">Ad Soyad / İmza</td>').join('') +
      '</tr></tbody></table></div>'
    );
  }

  function legalDisclaimer() {
    return '<p style="font-size:11.5px;color:#6b1d3d;border:1px solid #e2c8d8;background:#fdf6fa;padding:7px 10px;border-radius:8px;margin-top:10px"><strong>Resmî Uyarı:</strong> Bu belge KapsaRota üzerinden MEB Özel Eğitim Hizmetleri Yönetmeliği (Md. 20, 25, 47) doğrultusunda hazırlanmış <em>çalışma taslağıdır</em>; BEP Geliştirme Birimi incelemesi ve okul müdürü onayı ile resmîleştirilir. Gerçek kimlik/TCKN bilgilerini yalnızca çevrimdışı Word belgesinde kurum arşivinizde doldurunuz.</p>';
  }

  // 1. BEP Dosya Kapağı ve İçindekiler Kontrol Listesi
  function buildCover(ctx) {
    const checklist = [
      ['1', 'BEP Dosya Kapağı ve İçindekiler Kontrol Listesi', 'Hazır (Bu belge)', '[✓]'],
      ['2', 'RAM Eğitsel Değerlendirme ve Tanılama Raporu (Kurum Arşivi)', 'Okul dosyasına eklenecek', '[ ]'],
      ['3', 'Kaba Değerlendirme Formu (KDF) ve Başlangıç Performansı Kaydı', 'KDF aracı / BEP 1. Bölüm', '[✓]'],
      ['4', 'Bireyselleştirilmiş Eğitim Programı (BEP / ZEP) Planı (UDA–KDA)', 'Hazır (Ana Plan)', '[✓]'],
      ['5', 'BEP Geliştirme Birimi Toplantı Tutanakları (Sene Başı / Dönem / Yıl Sonu)', 'Hazır (Ek Evrak 2)', '[✓]'],
      ['6', 'Veli Bilgilendirme, Görüş ve Onam Formu', 'Hazır (Ek Evrak 3)', '[✓]'],
      ['7', 'BEP İzleme ve Dönem Sonu Değerlendirme Formu', 'Hazır (Ek Evrak 4)', '[✓]'],
      ['8', 'Destek Eğitim Odası (DEO) Haftalık Programı ve Takip Çizelgesi (%40)', 'Hazır (Ek Evrak 5)', '[✓]'],
      ['9', 'BEP Sınav Uyarlama Karar Tutanağı (17 Tanıya Özel Matris)', 'Hazır (Ek Evrak 6)', '[✓]'],
      ['10', 'Öğrenciye Özel BEP Yazılı Sınav Kâğıdı ve Puanlama Anahtarı (100 Puan)', 'Hazır (Ek Evrak 7)', '[✓]'],
      ['11', 'Varsa Bireyselleştirilmiş Öğretim Planı (BÖP) ve Öğrenci Ürün Dosyası', 'Süreç içinde eklenecek', '[ ]']
    ];

    return (
      docHeader(ctx, ctx.year + ' EĞİTİM-ÖĞRETİM YILI ' + ctx.pType + ' DOSYA KAPAĞI', 'MEB Özel Eğitim Hizmetleri Yönetmeliği (Md. 20, 25, 47) Kapsamında Resmî Dosya Düzeni') +
      '<div style="border:2px solid #781c50;border-radius:12px;padding:14px 16px;background:#fdf8fb;margin:10px 0 14px">' +
        '<div style="font-size:12px;font-weight:800;color:#781c50;letter-spacing:.08em;text-transform:uppercase">DOSYA KİMLİK BİLGİLERİ</div>' +
        metaStrip(ctx) +
        '<p style="margin:6px 0 0;font-size:13px"><strong>Müfredat Çerçevesi:</strong> ' + esc(ctx.curLabel) + ' · <strong>Sorumlu Birim:</strong> ' + esc(ctx.respVal) + '<br><strong>Öncelikli Hedef Sayısı:</strong> ' + ctx.targets.length + ' Kısa Dönemli Amaç · <strong>Güçlü Yan Sayısı:</strong> ' + ctx.strengths.length + ' Beceri</p>' +
      '</div>' +
      '<h3>1. BEP Geliştirme Birimi Üyeleri</h3>' +
      '<div class="table-scroll"><table><thead><tr><th>Görev / Rol</th><th>Adı Soyadı</th><th>İletişim / Branş</th><th>İmza</th></tr></thead><tbody>' +
        '<tr><td>Birim Başkanı (Okul Müdürü / Md. Yrd.)</td><td></td><td>Yönetim</td><td></td></tr>' +
        '<tr><td>Rehber Öğretmen / Psikolojik Danışman</td><td></td><td>PDR Servisi</td><td></td></tr>' +
        '<tr><td>Sınıf / İlgili Ders Öğretmeni</td><td></td><td>' + esc(ctx.areaLabel) + '</td><td></td></tr>' +
        '<tr><td>Özel Eğitim Öğretmeni (Varsa)</td><td></td><td>Özel Eğitim / DEO</td><td></td></tr>' +
        '<tr><td>Öğrencinin Velisi / Yasal Temsilcisi</td><td></td><td>Veli</td><td></td></tr>' +
      '</tbody></table></div>' +
      '<h3>2. BEP Dosyası İçindekiler ve MEB Denetim Kontrol Listesi</h3>' +
      '<div class="table-scroll"><table><thead><tr><th style="width:6%">No</th><th>Evrak Adı</th><th style="width:28%">Kaynak / Açıklama</th><th style="width:10%;text-align:center">Durum</th></tr></thead><tbody>' +
        checklist.map(r => '<tr><td>' + r[0] + '</td><td><strong>' + esc(r[1]) + '</strong></td><td>' + esc(r[2]) + '</td><td style="text-align:center;font-weight:700">' + r[3] + '</td></tr>').join('') +
      '</tbody></table></div>' +
      legalDisclaimer()
    );
  }

  // 2. BEP Geliştirme Birimi Toplantı Tutanağı (senebasi | donem1 | yilsonu)
  function buildMeeting(ctx, meetingType) {
    const mType = meetingType || 'senebasi';
    const meta = {
      senebasi: {
        title: 'BEP GELİŞTİRME BİRİMİ SENE BAŞI HAZIRLAMA TOPLANTI TUTANAĞI',
        sub: 'MEB Özel Eğitim Hizmetleri Yönetmeliği Md. 47 · Plan Hazırlama ve Görev Dağılımı',
        no: 'Toplantı No: 01 (Sene Başı)',
        agenda: [
          'Açılış, yoklama ve BEP Geliştirme Birimi üyelerinin görev paylaşımının belirlenmesi.',
          'Öğrencinin RAM raporu ve kaba değerlendirme (KDF) sonuçlarına göre başlangıç performans düzeyinin incelenmesi.',
          ctx.areaLabel + ' alanında öncelikli ' + ctx.targets.length + ' kısa dönemli amacın (KDA), öğretim yöntemlerinin ve başarı ölçütlerinin kararlaştırılması.',
          'Sınıf içi, sınav uyarlama ve olumlu davranış desteği kararlarının (MEB Md. 20) belirlenmesi.',
          'Destek Eğitim Odası (DEO) haftalık saat planlaması (%40 üst sınırı gözetilerek) ve sorumlu öğretmen görevlendirmesi.',
          'Veli görüşlerinin alınması, evde desteklenecek becerilerin paylaşılması ve ara değerlendirme tarihinin belirlenmesi.'
        ],
        decisions: [
          ['Öğrencinin ' + ctx.areaLabel + ' alanında belirlenen ' + ctx.targets.length + ' öncelikli KDA’sı (' + ctx.targets.slice(0, 3).map(t => t.tag).join(', ') + (ctx.targets.length > 3 ? ' vb.' : '') + ') iki ardışık yoklamada en az %80 bağımsız ölçütüyle uygulanacaktır.', ctx.respVal, ctx.dateRange],
          ['Sınıf içi ve sınav uyarlamaları: ' + ctx.adaptText, 'İlgili Ders Öğretmenleri', 'Tüm Dönem Boyunca'],
          ['Destek Eğitim Hizmeti: ' + ctx.supportSvc, 'Okul Yönetimi / DEO Öğretmeni', 'Haftalık Program'],
          ['Olumlu Davranış Desteği: ' + ctx.behavTxt, 'Sınıf Öğretmeni & PDR Servisi', 'Sürekli İzleme'],
          ['4 haftalık izleme çizelgeleri düzenli tutulacak; veliye süreç hakkında bilgilendirme ve onam formu imzalatılacaktır.', 'BEP Birimi & Veli', ctx.startFormatted + ' – ' + ctx.endFormatted]
        ]
      },
      donem1: {
        title: 'BEP GELİŞTİRME BİRİMİ 1. DÖNEM SONU DEĞERLENDİRME TOPLANTI TUTANAĞI',
        sub: 'MEB Özel Eğitim Hizmetleri Yönetmeliği Md. 47 · Ara Değerlendirme ve 2. Dönem Revizyonu',
        no: 'Toplantı No: 02 (1. Dönem Sonu)',
        agenda: [
          'Açılış, yoklama ve 1. dönem uygulama kayıtları ile 4 haftalık izleme çizelgelerinin incelenmesi.',
          ctx.areaLabel + ' alanında çalışılan ' + ctx.targets.length + ' hedefte erişilen, gelişmekte olan ve sürdürülecek becerilerin değerlendirilmesi.',
          'Uygulanan sınıf içi ve sınav uyarlamalarının etkililiğinin gözden geçirilmesi.',
          'Destek Eğitim Odası (DEO) devam durumu ve 2. dönem ders saati dağılımının güncellenmesi.',
          '2. dönem için yeni hedeflerin, genelleme çalışmalarının ve veli iş birliği adımlarının kararlaştırılması.'
        ],
        decisions: [
          ['1. dönemde ölçütü (%80 bağımsız) karşılanan hedefler için farklı ortam ve materyallerde genelleme çalışması planlanacaktır.', ctx.respVal, '2. Dönem Başlangıcı'],
          ['Gelişmekte olan hedefler için ipucu türü ve öğretim materyali gözden geçirilerek 2. dönemde destekli uygulama sürdürülecektir.', 'İlgili Ders Öğretmeni', '2. Dönem İlk 6 Hafta'],
          ['Sınav uyarlama ve destek odası düzenlemeleri (' + ctx.supportSvc + ') 2. dönem ders programına göre güncellenerek sürdürülecektir.', 'BEP Geliştirme Birimi', '2. Dönem Boyunca'],
          ['Veliye 1. dönem gelişim özeti sunulacak ve 2. dönem hedefleri hakkında yazılı görüşü alınacaktır.', 'Rehber Öğretmen & Sınıf Öğretmeni', 'Dönem Başı Görüşmesi']
        ]
      },
      yilsonu: {
        title: 'BEP GELİŞTİRME BİRİMİ YIL SONU DEĞERLENDİRME VE DEVİR TOPLANTI TUTANAĞI',
        sub: 'MEB Özel Eğitim Hizmetleri Yönetmeliği Md. 47 · Yıl Sonu Kazanım Analizi ve Gelecek Yıl Önerileri',
        no: 'Toplantı No: 03 (Yıl Sonu)',
        agenda: [
          'Açılış, yoklama ve ' + ctx.year + ' eğitim-öğretim yılı başlangıç–yıl sonu performans karşılaştırması.',
          ctx.areaLabel + ' alanında tüm kısa dönemli amaçların (Erişildi / Gelişiyor / Sürdürülecek) kanıta dayalı değerlendirilmesi.',
          'Öğrenci açısından en etkili bulunan öğretim yöntemlerinin, materyallerin ve sınav uyarlamalarının kayıt altına alınması.',
          'Bir sonraki eğitim-öğretim yılı ve üst sınıf kademesi için öncelikli beceri, destek odası ve ortam önerilerinin belirlenmesi.',
          'Veli bilgilendirmesi, yaz dönemi aile destek önerileri ve BEP dosyasının kurum arşivine teslimi.'
        ],
        decisions: [
          ['Yıl boyunca erişilen beceriler yıl sonu değerlendirme formuna işlenecek; kısmen kazanılan hedefler bir sonraki yıl BEP başlangıç performansına devredilecektir.', 'BEP Geliştirme Birimi', 'Yıl Sonu Dosya Kapanışı'],
          ['Etkili olduğu gözlenen uyarlamalar (' + ctx.adaptText.slice(0, 120) + '...) gelecek yıl görev alacak öğretmenlere devir notu olarak iletilecektir.', 'Rehber Öğretmen / PDR', 'Yeni Dönem Başı'],
          ['Veliye yaz döneminde günlük yaşamda sürdürülebilecek 2–3 doğal genelleme etkinliği önerilecek ve yıl sonu dosyası imzalanarak okul arşivinde saklanacaktır.', 'Sınıf Öğretmeni & Veli', 'Haziran Sonu']
        ]
      }
    }[mType] || null;

    const m = meta;
    return (
      docHeader(ctx, m.title, m.sub) +
      '<div class="table-scroll"><table><tbody>' +
        '<tr><th>Toplantı Bilgisi</th><td><strong>' + esc(m.no) + '</strong></td><th>Tarih / Saat / Yer</th><td>____ / ____ / 202__ · Saat: __:__ · Toplantı Odası</td></tr>' +
        '<tr><th>Öğrenci Kodu / Kademe</th><td><strong>' + esc(ctx.code) + '</strong> · ' + esc(ctx.gradeText) + '</td><th>Profil &amp; Alan</th><td>' + esc(ctx.diagLabel) + ' · ' + esc(ctx.areaLabel) + '</td></tr>' +
      '</tbody></table></div>' +
      '<h3>Gündem Maddeleri</h3>' +
      '<ol style="margin:6px 0 12px;padding-left:20px">' + m.agenda.map(a => '<li style="margin:4px 0">' + esc(a) + '</li>').join('') + '</ol>' +
      '<h3>Görüşme Özeti ve Başlangıç/Mevcut Durum</h3>' +
      '<p>' + esc(ctx.perfText) + '</p>' +
      '<h3>Alınan Kararlar</h3>' +
      '<div class="table-scroll"><table><thead><tr><th style="width:6%">No</th><th>Karar / Yapılacak İşlem</th><th style="width:24%">Sorumlu Kişi / Birim</th><th style="width:18%">Uygulama Takvimi</th></tr></thead><tbody>' +
        m.decisions.map((d, i) => '<tr><td>' + (i + 1) + '</td><td>' + esc(d[0]) + '</td><td>' + esc(d[1]) + '</td><td>' + esc(d[2]) + '</td></tr>').join('') +
      '</tbody></table></div>' +
      '<h3>BEP Geliştirme Birimi Katılım ve İmza Çizelgesi</h3>' +
      boardSignatureTable(true) +
      legalDisclaimer()
    );
  }

  // 3. Veli Bilgilendirme, Görüş ve Onam Formu
  function buildParentConsent(ctx) {
    const homeTips = ctx.targets.slice(0, 4).map((t, i) =>
      '<tr><td>' + (i + 1) + '</td><td><strong>' + esc(t.name) + '</strong><br><small>' + esc(t.desc) + '</small></td><td>Evde kısa ve baskısız tekrarlarla destekleyin; kullanılan materyal/yöntem: <em>' + esc(t.mat) + '</em>.</td></tr>'
    ).join('');

    return (
      docHeader(ctx, 'VELİ BİLGİLENDİRME, GÖRÜŞ VE ' + ctx.pType + ' ONAM FORMU', 'MEB Özel Eğitim Hizmetleri Yönetmeliği Md. 47 · Aile Katılımı ve Bilgilendirme') +
      metaStrip(ctx) +
      '<h3>1. Sayın Veliye Bilgilendirme</h3>' +
      '<p>Öğrencimizin (' + esc(ctx.code) + ') eğitim gereksinimlerini en üst düzeyde desteklemek amacıyla <strong>' + esc(ctx.year) + '</strong> eğitim-öğretim yılı <strong>' + esc(ctx.areaLabel) + '</strong> alanında ' + esc(ctx.pType) + ' taslağı hazırlanmıştır. Bu plan çocuğunuzun güçlü yönlerini temel alır ve ölçülebilir, küçük adımlarla ilerlemesini hedefler.</p>' +
      '<p><strong>Planlanan Destek Eğitim Hizmeti:</strong> ' + esc(ctx.supportSvc) + '<br><strong>Sınıf İçi &amp; Sınav Desteği:</strong> ' + esc(ctx.adaptText) + '</p>' +
      '<h3>2. Öncelikli Hedefler ve Evde Destek Önerileri</h3>' +
      '<div class="table-scroll"><table><thead><tr><th style="width:6%">#</th><th>Okulda Çalışılacak Öncelikli Beceri</th><th style="width:36%">Evde Destekleme Önerisi</th></tr></thead><tbody>' + homeTips + '</tbody></table></div>' +
      '<h3>3. Veli Görüş, Beklenti ve Önerileri</h3>' +
      '<div class="table-scroll"><table><tbody>' +
        '<tr><th style="width:34%">Çocuğunuzun evde güçlü bulduğunuz yönleri ve ilgi alanları:</th><td style="height:44px"></td></tr>' +
        '<tr><th>Bu dönemde öncelikle gelişmesini beklediğiniz beceriler:</th><td style="height:44px"></td></tr>' +
        '<tr><th>Okul ekibiyle paylaşmak istediğiniz ek bilgi / hassasiyetler:</th><td style="height:44px"></td></tr>' +
      '</tbody></table></div>' +
      '<h3>4. Bilgilendirme ve Katılım Onamı</h3>' +
      '<p style="font-size:13.5px">Yukarıda özetlenen ' + esc(ctx.pType) + ' hedefleri, öğretim ve sınav uyarlamaları ile destek eğitim hizmetleri hakkında BEP Geliştirme Birimi tarafından bilgilendirildim; görüşlerimi paylaştım ve planın uygulanması sürecinde okul ile iş birliği yapmayı kabul ediyorum.</p>' +
      '<div class="table-scroll"><table style="page-break-inside:avoid"><thead><tr><th>Veli / Yasal Temsilci</th><th>Bilgilendiren Öğretmen / PDR</th><th>BEP Birimi Başkanı</th></tr></thead><tbody>' +
        '<tr><td style="height:54px;vertical-align:bottom;font-size:12px">Ad Soyad / İmza / Tarih: __.__.202__</td><td style="height:54px;vertical-align:bottom;font-size:12px">Ad Soyad / İmza</td><td style="height:54px;vertical-align:bottom;font-size:12px">Ad Soyad / İmza / Mühür</td></tr>' +
      '</tbody></table></div>' +
      legalDisclaimer()
    );
  }

  // 4. BEP İzleme ve Dönem Sonu Değerlendirme Formu
  function buildMonitoring(ctx) {
    const rows = ctx.targets.map((t, i) =>
      '<tr>' +
        '<td>' + (i + 1) + '</td>' +
        '<td><small style="color:#781c50;font-weight:700">' + esc(t.tag) + '</small><br><strong>' + esc(t.name) + '</strong><br><small>Ölçüt: ' + esc(t.desc) + '</small></td>' +
        '<td style="text-align:center"><strong>' + t.score + '/5</strong></td>' +
        '<td style="text-align:center">___</td>' +
        '<td style="text-align:center">___</td>' +
        '<td style="text-align:center">___</td>' +
        '<td style="text-align:center">___</td>' +
        '<td style="font-size:12px">[ ] Erişildi (%80+)<br>[ ] Gelişiyor<br>[ ] Devam Ediyor</td>' +
        '<td style="font-size:12px">[ ] Genelleme<br>[ ] Hedefi Koru<br>[ ] Revize Et</td>' +
      '</tr>'
    ).join('');

    return (
      docHeader(ctx, ctx.pType + ' İZLEME VE DÖNEM SONU DEĞERLENDİRME FORMU', 'MEB Özel Eğitim Hizmetleri Yönetmeliği Md. 20 · KDA Bazlı Ölçme ve Karar Kaydı') +
      metaStrip(ctx) +
      '<h3>1. Başlangıçta Güçlü Gözlenen Beceriler (4–5 Puan)</h3>' +
      '<p>' + (ctx.strengths.length ? esc(ctx.strengths.join('; ')) : 'Bu alanda tüm beceriler öncelikli öğretim hedeflerine alınmıştır.') + '</p>' +
      '<h3>2. Seçilen Kısa Dönemli Amaçlar (KDA) İzleme ve Dönem Sonu Değerlendirme Tablosu</h3>' +
      '<p style="font-size:12.5px;color:#5d4e63"><em>Yoklama Kodu:</em> <strong>B</strong> = Bağımsız · <strong>S</strong> = Sözel İpucu · <strong>G</strong> = Görsel/Model · <strong>F</strong> = Fiziksel Yardım · <strong>(−)</strong> = Gerçekleşmedi</p>' +
      '<div class="table-scroll"><table><thead><tr>' +
        '<th style="width:4%">#</th><th>Kısa Dönemli Amaç (KDA) ve Ölçüt</th><th style="width:8%">Başl.</th><th style="width:7%">1. Yok.</th><th style="width:7%">2. Yok.</th><th style="width:7%">3. Yok.</th><th style="width:7%">4. Yok.</th><th style="width:15%">Dönem Sonu Durum</th><th style="width:14%">Sonraki Karar</th>' +
      '</tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<h3>3. Dönem Sonu Genel Değerlendirme ve Öneriler</h3>' +
      '<div class="table-scroll"><table><tbody>' +
        '<tr><th style="width:32%">Etkili Bulunan Yöntem ve Materyaller</th><td style="height:38px"></td></tr>' +
        '<tr><th>Sonraki Dönem / Yıl İçin Öncelikli Öneri</th><td style="height:38px"></td></tr>' +
      '</tbody></table></div>' +
      boardSignatureTable(true) +
      legalDisclaimer()
    );
  }

  // 5. Destek Eğitim Odası (DEO) Haftalık Program ve Takip Çizelgesi
  function buildDeoSchedule(ctx) {
    const h = Math.max(10, Math.min(45, Number(ctx.weeklyHours) || defaultHoursByGrade(ctx.gradeVal)));
    const maxD = Math.floor(h * 0.4);
    const days = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma'];
    const baseH = Math.floor(maxD / 5);
    const remH = maxD % 5;

    const weekRows = days.map((day, idx) => {
      const dh = baseH + (idx < remH ? 1 : 0);
      const t = ctx.targets[idx % ctx.targets.length];
      const focus = dh > 0
        ? (idx === 4 ? 'Haftalık Yoklama ve Genelleme (' + esc(t.tag) + ')' : esc(t.name))
        : 'Planlanmadı';
      return '<tr><th>' + day + '</th><td style="text-align:center"><strong>' + dh + ' Saat</strong></td><td>[__. – __. Ders]</td><td>' + focus + '</td><td>[Görevli Öğretmen]</td></tr>';
    }).join('');

    const trackRows = Array.from({ length: 8 }, (_, i) =>
      '<tr><td style="text-align:center">' + (i + 1) + '</td><td>__.__.202__</td><td></td><td>[ ] Katıldı · [ ] Mazeretli</td><td>[ ] B · [ ] İpucu · [ ] Destek</td><td></td></tr>'
    ).join('');

    return (
      docHeader(ctx, 'DESTEK EĞİTİM ODASI (DEO) HAFTALIK PROGRAM VE TAKİP ÇİZELGESİ', 'MEB Özel Eğitim Hizmetleri Yönetmeliği Md. 25/1 (%40 Üst Sınır · Bire Bir / En Fazla 3 Öğrenci)') +
      metaStrip(ctx) +
      '<div style="border-left:4px solid #125870;background:#eef6f8;padding:10px 14px;border-radius:0 10px 10px 0;margin:10px 0;font-size:13.5px;color:#123f50">' +
        '<strong>MEB Md. 25/1 (%40 Yasal Üst Sınır Hesabı):</strong> Öğrencinin haftalık toplam ders saati <strong>' + h + ' saat</strong> üzerinden destek eğitim odasında alabileceği azami süre <strong>en fazla ' + maxD + ' saat</strong>tir (%' + Math.round((maxD / h) * 100) + '). <em>%40 zorunlu kota değil üst sınırdır; kesin saat dağılımı BEP Geliştirme Birimi kararıyla belirlenir.</em>' +
      '</div>' +
      '<h3>1. Haftalık Destek Eğitim Odası Planı</h3>' +
      '<div class="table-scroll"><table><thead><tr><th style="width:14%">Gün</th><th style="width:12%">Önerilen Süre</th><th style="width:16%">Ders Saati Aralığı</th><th>Çalışılacak Öncelikli KDA</th><th style="width:20%">Görevli Öğretmen</th></tr></thead><tbody>' +
        weekRows +
        '<tr><th>Toplam Üst Sınır</th><td style="text-align:center"><strong>' + maxD + ' / ' + h + ' Saat</strong></td><td colspan="3"><strong>Kayıtlı Destek Planı:</strong> ' + esc(ctx.supportSvc) + '</td></tr>' +
      '</tbody></table></div>' +
      '<h3>2. Aylık Oturum Devam ve Uygulama Takip Çizelgesi</h3>' +
      '<div class="table-scroll"><table><thead><tr><th style="width:6%">No</th><th style="width:14%">Tarih</th><th>İşlenen Hedef / Materyal Notu</th><th style="width:20%">Katılım</th><th style="width:20%">Performans</th><th style="width:14%">Öğretmen İmza</th></tr></thead><tbody>' +
        trackRows +
      '</tbody></table></div>' +
      boardSignatureTable(false) +
      legalDisclaimer()
    );
  }

  // 6. BEP Sınav Uyarlama Karar Tutanağı
  function buildExamDecision(ctx) {
    const profile = DIAG_EXAM_MATRIX[ctx.diagVal] || DIAG_EXAM_MATRIX.disleksi;
    const checkedSet = new Set(profile.checked);

    const matrixRows = EXAM_ITEMS.map((item, idx) => {
      const isOn = checkedSet.has(item.key);
      return (
        '<tr' + (isOn ? ' style="background:#fdf5f9"' : '') + '>' +
          '<td style="text-align:center">' + (idx + 1) + '</td>' +
          '<td><strong>' + esc(item.label) + '</strong><br><small style="color:#5d4e63">' + esc(item.desc) + '</small></td>' +
          '<td style="text-align:center;font-weight:800;color:' + (isOn ? '#761c4c' : '#6c6170') + '">' + (isOn ? '[✓] Uygulanır' : '[ ] Gerekirse') + '</td>' +
        '</tr>'
      );
    }).join('');

    const goalExamRows = ctx.targets.slice(0, 6).map((t, i) =>
      '<tr><td>' + (i + 1) + '</td><td><strong>' + esc(t.name) + '</strong></td><td>' + esc(t.mat) + '</td><td>' + esc(t.desc) + '</td></tr>'
    ).join('');

    return (
      docHeader(ctx, 'BEP SINAV UYARLAMA VE ÖLÇME-DEĞERLENDİRME KARAR TUTANAĞI', 'MEB Özel Eğitim Hizmetleri Yönetmeliği Md. 20 & Ölçme ve Değerlendirme Yönetmeliği') +
      metaStrip(ctx) +
      '<h3>1. Tanı Profiline Özel Sınav Uyarlama Karar Matrisi</h3>' +
      '<p style="font-size:13.5px"><strong>Profil Özel Notu (' + esc(ctx.diagLabel) + '):</strong> ' + esc(profile.note) + '</p>' +
      '<div class="table-scroll"><table><thead><tr><th style="width:6%">#</th><th>Sınav / Ölçme Uyarlaması</th><th style="width:18%;text-align:center">Kurul Kararı</th></tr></thead><tbody>' +
        matrixRows +
      '</tbody></table></div>' +
      '<h3>2. Genel Sınıf İçi ve Sınav Düzenleme İlkesi</h3>' +
      '<p>' + esc(ctx.adaptText) + '</p>' +
      '<h3>3. ' + esc(ctx.areaLabel) + ' İçin Ölçülecek Öncelikli Hedefler ve Araçlar</h3>' +
      '<div class="table-scroll"><table><thead><tr><th style="width:6%">#</th><th>Ölçülecek BEP Hedefi</th><th style="width:30%">Önerilen Ölçme Aracı / Materyal</th><th style="width:34%">Başarı Ölçütü</th></tr></thead><tbody>' +
        goalExamRows +
      '</tbody></table></div>' +
      '<h3>4. Kurul Onayı</h3>' +
      '<p style="font-size:13px">Öğrencinin ' + esc(ctx.year) + ' eğitim-öğretim yılı yazılı, uygulamalı ve ortak sınavlarında yukarıda işaretlenen uyarlamaların uygulanmasına BEP Geliştirme Birimi tarafından oy birliği ile karar verilmiştir.</p>' +
      boardSignatureTable(true) +
      legalDisclaimer()
    );
  }

  // 7 (8. Evrak). Öğrenciye Özel BEP Yazılı Sınav Kâğıdı ve Puanlama Anahtarı (100 Puan)
  function distributePoints(n) {
    if (n <= 1) return [100];
    if (n === 2) return [50, 50];
    if (n === 3) return [35, 35, 30];
    if (n === 4) return [25, 25, 25, 25];
    if (n === 5) return [20, 20, 20, 20, 20];
    if (n === 6) return [20, 20, 15, 15, 15, 15];
    const base = Math.floor(100 / n), rem = 100 % n;
    return Array.from({ length: n }, (_, i) => base + (i < rem ? 1 : 0));
  }

  function getExamPaperProfile(diagVal) {
    if (diagVal === 'disleksi' || diagVal === 'gorme_az') {
      return {
        mode: 'large_3opt',
        badge: '16 pt Ferah Satır Aralığı · 3 Şıklı Sade Yapı · Ek Süre',
        wrapStyle: 'font-size:16px;line-height:1.85;letter-spacing:.015em',
        duration: '40 dk + 15 dk Ek Süre (55 dk)',
        studentNote: 'Soruları acele etmeden oku. Her soruda 3 seçenek vardır; doğru bulduğun tek seçeneği yuvarlak içine al veya kısa yanıt çizgisine yaz.'
      };
    }
    if (diagVal === 'gorme_total') {
      return {
        mode: 'accessible_tactile',
        badge: 'Braille / Ekran Okuyucu Doğrusal Düzen · Okuyucu-Kodlayıcı',
        wrapStyle: 'font-size:14.5px;line-height:1.75',
        duration: '40 dk + 20 dk Ek Süre (60 dk)',
        studentNote: 'Bu kâğıt Braille baskı, ekran okuyucu veya okuyucu/kodlayıcı öğretmen desteğiyle doğrusal sırayla uygulanmak üzere düzenlenmiştir.'
      };
    }
    if (diagVal === 'osb' || diagVal === 'zihin_hafif' || diagVal === 'zihin_orta' || diagVal === 'zihin_agir' || diagVal === 'coklu') {
      return {
        mode: 'structured_match',
        badge: 'Eşleştirme & Kısa Yanıt Blokları · Açık Doğrudan Yönerge',
        wrapStyle: 'font-size:15px;line-height:1.75',
        duration: '30–40 dk (Gerekirse Ara Mola + Ek Süre)',
        studentNote: 'Her kutuda yalnızca 1 görev vardır. Bitirdiğin kutunun yanındaki [ ] işaretini koyabilir veya öğretmenine göstererek yanıtlayabilirsin.'
      };
    }
    if (diagVal === 'zep') {
      return {
        mode: 'zep_analytic',
        badge: 'Açık Uçlu Analitik Görev · Problem Çözme & Rubrik (ZEP)',
        wrapStyle: 'font-size:14px;line-height:1.6',
        duration: '40–50 dk (Açık Uçlu / Ürün Temelli)',
        studentNote: 'Yanıtlarında yalnızca sonucu değil; gerekçeni, alternatif çözüm yollarını ve kanıt/veri dayanağını açıkça ortaya koy.'
      };
    }
    return {
      mode: 'short_modular',
      badge: 'Parçalı Modüler Yapı · Vurgulu Soru Kökü · Esnek Yanıt',
      wrapStyle: 'font-size:14.5px;line-height:1.7',
      duration: '40 dk + 15 dk Ek Süre (Bölünmüş Oturum Uygulanabilir)',
      studentNote: 'Soruları bölüm bölüm yanıtla. Gerekirse yazılı yerine kısa işaretleme, dijital klavye veya sözlü yanıt seçeneğini kullanabilirsin.'
    };
  }

  function renderQuestionBlock(t, idx, pts, prof) {
    const num = idx + 1;
    const head = '<div style="border:1px solid #d7c3d0;border-radius:10px;padding:11px 13px;margin:9px 0;background:#fff;page-break-inside:avoid">';
    const titleLine = '<p style="margin:0 0 6px"><strong>Soru ' + num + ' (' + pts + ' Puan) · [' + esc(t.tag) + ']:</strong> ' + esc(t.name) + '</p>';
    const scaffold = '<p style="margin:0 0 8px;color:#3d2e42"><em>Görev / Ölçüt Odaklı Soru:</em> ' + esc(t.desc) + ' <small style="color:#6c6170">(Öğretmen ders içi metin/işlem/görsel örneğini bu alana ekleyebilir.)</small></p>';

    if (prof.mode === 'large_3opt') {
      return head + titleLine + scaffold +
        '<div style="margin:6px 0 4px;padding-left:8px">' +
          '<div><strong>A)</strong> ________________________________________________</div>' +
          '<div><strong>B)</strong> ________________________________________________</div>' +
          '<div><strong>C)</strong> ________________________________________________</div>' +
        '</div>' +
        '<p style="margin:6px 0 0;font-size:13px;color:#5d4e63">Kısa Açıklama / İşlem Alanı: ____________________________________________</p>' +
      '</div>';
    }
    if (prof.mode === 'structured_match') {
      const isMatch = idx % 2 === 0;
      const body = isMatch
        ? '<table style="margin:6px 0"><thead><tr><th style="width:45%">Verilen Örnek / İpucu</th><th style="width:10%;text-align:center">Eşle</th><th style="width:45%">Doğru Kavram / Sonuç</th></tr></thead><tbody><tr><td>1) _______________________</td><td style="text-align:center">( __ )</td><td>a) _______________________</td></tr><tr><td>2) _______________________</td><td style="text-align:center">( __ )</td><td>b) _______________________</td></tr></tbody></table>'
        : '<p style="margin:6px 0"><strong>Kısa Yanıt / Uygulama:</strong> ________________________________________________</p><p style="margin:4px 0 0;font-size:13px;color:#5d4e63">Durum: [ ] Bağımsız Yaptı &nbsp; [ ] Görsel/Model İpucuyla Yaptı &nbsp; [ ] Tamamlandı</p>';
      return head + titleLine + scaffold + body + '</div>';
    }
    if (prof.mode === 'zep_analytic') {
      return head + titleLine + scaffold +
        '<p style="margin:4px 0 6px;font-size:13px"><strong>Analiz &amp; Gerekçelendirme:</strong> (1) Temel hipotez/yaklaşımını yaz, (2) En az 2 kanıt veya alternatif çözümle savun.</p>' +
        '<div style="border:1px dashed #b99bb0;border-radius:8px;min-height:66px;padding:6px 8px;color:#7b6b7e;font-size:12px">Açık uçlu çözüm, diyagram veya sentez alanı...</div>' +
      '</div>';
    }
    if (prof.mode === 'accessible_tactile') {
      return head + titleLine + scaffold +
        '<p style="margin:6px 0 0"><strong>Yanıt Alanı (Braille / Sözlü / Dijital):</strong> ________________________________________________</p>' +
      '</div>';
    }
    return head +
      (idx === 2 ? '<div style="font-size:12px;font-weight:700;color:#781c50;margin-bottom:5px">--- 2. Bölüm (İsteğe Bağlı 2 Dakika Kısa Mola) ---</div>' : '') +
      titleLine + scaffold +
      '<p style="margin:6px 0"><strong>Yanıt / Boşluk Doldurma:</strong> ________________________________________________</p>' +
      '<p style="margin:4px 0 0;font-size:12.5px;color:#5d4e63">Yanıt Biçimi: [ ] Yazılı &nbsp; [ ] Sözlü &nbsp; [ ] Dijital/Klavye</p>' +
    '</div>';
  }

  function buildExamPaper(ctx) {
    const prof = getExamPaperProfile(ctx.diagVal);
    const chosen = (ctx.targets && ctx.targets.length ? ctx.targets : []).slice(0, 6);
    const pts = distributePoints(chosen.length);
    const totalPts = pts.reduce((a, b) => a + b, 0);

    const qBlocks = chosen.map((t, i) => renderQuestionBlock(t, i, pts[i], prof)).join('');
    const keyRows = chosen.map((t, i) =>
      '<tr>' +
        '<td style="text-align:center"><strong>Soru ' + (i + 1) + '</strong></td>' +
        '<td><small style="color:#781c50;font-weight:700">' + esc(t.tag) + '</small><br><strong>' + esc(t.name) + '</strong></td>' +
        '<td>' + esc(t.desc) + '</td>' +
        '<td>' + esc(t.mat) + '</td>' +
        '<td style="text-align:center"><strong>' + pts[i] + '</strong></td>' +
      '</tr>'
    ).join('');

    const zepRubric = prof.mode === 'zep_analytic'
      ? '<h3>ZEP Analitik Değerlendirme Rubriği</h3>' +
        '<div class="table-scroll"><table><thead><tr><th>Düzey</th><th>Puan Aralığı</th><th>Performans Göstergesi</th></tr></thead><tbody>' +
          '<tr><td><strong>4 · İleri Özgün</strong></td><td>%85 – %100</td><td>Özgün sentez, çoklu kanıt/veri dayanağı ve yaratıcı alternatif çözüm sunar.</td></tr>' +
          '<tr><td><strong>3 · Yetkin</strong></td><td>%70 – %84</td><td>Kavramları doğru ilişkilendirir, gerekçeli ve tutarlı analitik yanıt verir.</td></tr>' +
          '<tr><td><strong>2 · Gelişen</strong></td><td>%50 – %69</td><td>Temel adımları doğru kurar ancak kanıt veya derinleştirme eksiktir.</td></tr>' +
          '<tr><td><strong>1 · Başlangıç</strong></td><td>%0 – %49</td><td>Yönlendirici soru veya mentor ipucu desteğiyle yapılandırılması gerekir.</td></tr>' +
        '</tbody></table></div>'
      : '';

    return (
      '<div style="' + prof.wrapStyle + '">' +
        docHeader(ctx, ctx.year + ' ' + ctx.gradeText.toUpperCase() + ' ' + ctx.areaLabel.toUpperCase() + ' — UYARLANMIŞ ' + ctx.pType + ' YAZILI SINAV KÂĞIDI', 'Öğrenciye Özel Biçimlendirme: ' + prof.badge) +
        '<div class="table-scroll"><table><tbody>' +
          '<tr><th style="width:20%">Öğrenci Kodu</th><td style="width:30%"><strong>' + esc(ctx.code) + '</strong></td><th style="width:20%">Sınav Tarihi / Süre</th><td style="width:30%">__.__.202__ · ' + esc(prof.duration) + '</td></tr>' +
          '<tr><th>Profil / Uyarlama</th><td>' + esc(ctx.diagLabel) + '</td><th>Alınan Puan</th><td><strong>_______ / ' + totalPts + '</strong></td></tr>' +
        '</tbody></table></div>' +
        '<div style="border-left:4px solid #781c50;background:#faf5f8;padding:8px 12px;border-radius:0 9px 9px 0;margin:8px 0 12px;font-size:13.5px"><strong>Öğrenci Yönergesi:</strong> ' + esc(prof.studentNote) + '</div>' +
        qBlocks +
      '</div>' +
      '<hr style="margin:16px 0 12px;border:0;border-top:2px dashed #b99bb0">' +
      '<h3>Öğretmen İçin Kazanım–Puan Eşleştirmeli Puanlama Anahtarı (' + totalPts + ' Puan)</h3>' +
      '<p style="font-size:12.5px;color:#5d4e63"><strong>Uyarlama İlkesi:</strong> ' + esc(ctx.adaptText) + '</p>' +
      '<div class="table-scroll"><table><thead><tr><th style="width:10%;text-align:center">Soru</th><th>İlgili ' + esc(ctx.pType) + ' Kazanımı (KDA)</th><th>Tam Puan Ölçütü</th><th style="width:22%">Ölçme Aracı / Materyal</th><th style="width:10%;text-align:center">Puan</th></tr></thead><tbody>' +
        keyRows +
        '<tr><th colspan="4" style="text-align:right">TOPLAM PUAN</th><th style="text-align:center">' + totalPts + '</th></tr>' +
      '</tbody></table></div>' +
      zepRubric +
      '<div class="table-scroll"><table style="page-break-inside:avoid;margin-top:10px"><thead><tr><th>Sınavı Hazırlayan Ders Öğretmeni</th><th>BEP Birimi İnceleme / Rehber Öğretmen</th><th>Okul Müdürü Onayı</th></tr></thead><tbody>' +
        '<tr><td style="height:46px;vertical-align:bottom;font-size:12px;text-align:center">Ad Soyad / İmza</td><td style="height:46px;vertical-align:bottom;font-size:12px;text-align:center">Ad Soyad / İmza</td><td style="height:46px;vertical-align:bottom;font-size:12px;text-align:center">Ad Soyad / İmza / Mühür</td></tr>' +
      '</tbody></table></div>' +
      legalDisclaimer()
    );
  }

  const PAGE_BREAK = '<br clear="all" style="page-break-before:always;mso-break-type:section-break">';

  function buildFullDossierHtml(ctx, mainBepHtml, meetingType) {
    return [
      buildCover(ctx),
      mainBepHtml,
      buildMeeting(ctx, meetingType),
      buildParentConsent(ctx),
      buildMonitoring(ctx),
      buildDeoSchedule(ctx),
      buildExamDecision(ctx),
      buildExamPaper(ctx)
    ].join(PAGE_BREAK);
  }

  function wrapWordDoc(title, bodyHtml) {
    return (
      '<!doctype html><html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="tr">' +
      '<head><meta charset="utf-8"><title>' + esc(title) + '</title>' +
      '<style>' +
        '@page{size:A4;margin:1.8cm}' +
        'body{font-family:Calibri,Arial,sans-serif;font-size:10.5pt;line-height:1.45;color:#231b26}' +
        'h2{font-size:13.5pt;color:#481332;margin:4pt 0}' +
        'h3{font-size:11pt;color:#481332;margin:11pt 0 5pt}' +
        'p{margin:0 0 6pt}' +
        '.meta-grid{border:1pt solid #999;background:#faf5f8;padding:6pt;margin:6pt 0;font-size:9.5pt}' +
        'table{width:100%;border-collapse:collapse;margin:7pt 0}' +
        'th,td{border:1pt solid #666;padding:4.5pt 5.5pt;text-align:left;vertical-align:top;font-size:9.5pt}' +
        'th{background:#f3e8ef;color:#481332}' +
      '</style></head><body>' + bodyHtml + '</body></html>'
    );
  }

  const DOC_CATALOG = [
    { id: 'main', label: 'Ana BEP / ZEP Planı', short: 'Ana BEP Planı', fileSuffix: 'Ana-Plan' },
    { id: 'cover', label: '1. Dosya Kapağı & Kontrol Listesi', short: 'Kapak & Liste', fileSuffix: '01-Kapak-ve-Kontrol-Listesi' },
    { id: 'meeting', label: '2. BEP Birimi Toplantı Tutanağı', short: 'Toplantı Tutanağı', fileSuffix: '02-Toplanti-Tutanagi' },
    { id: 'parent', label: '3. Veli Bilgilendirme & Onam Formu', short: 'Veli Onam Formu', fileSuffix: '03-Veli-Bilgilendirme-Onam' },
    { id: 'monitoring', label: '4. İzleme & Dönem Sonu Değerlendirme', short: 'Dönem Sonu İzleme', fileSuffix: '04-Izleme-Donem-Sonu' },
    { id: 'deo', label: '5. DEO Haftalık Program (%40)', short: 'DEO Programı (%40)', fileSuffix: '05-DEO-Haftalik-Program' },
    { id: 'exam', label: '6. Sınav Uyarlama Karar Tutanağı', short: 'Sınav Uyarlama', fileSuffix: '06-Sinav-Uyarlama-Tutanagi' },
    { id: 'exam_paper', label: '7. BEP Yazılı Sınav Kâğıdı & Puanlama', short: 'Yazılı Sınav Kâğıdı', fileSuffix: '07-Yazili-Sinav-Kagidi-Puanlama' }
  ];

  function renderDocById(docId, ctx, mainBepHtml, meetingType) {
    if (docId === 'cover') return buildCover(ctx);
    if (docId === 'meeting') return buildMeeting(ctx, meetingType);
    if (docId === 'parent') return buildParentConsent(ctx);
    if (docId === 'monitoring') return buildMonitoring(ctx);
    if (docId === 'deo') return buildDeoSchedule(ctx);
    if (docId === 'exam') return buildExamDecision(ctx);
    if (docId === 'exam_paper') return buildExamPaper(ctx);
    return mainBepHtml;
  }

  global.KAPSA_BEP_DOSSIER = {
    DOC_CATALOG: DOC_CATALOG,
    EXAM_ITEMS: EXAM_ITEMS,
    DIAG_EXAM_MATRIX: DIAG_EXAM_MATRIX,
    buildCover: buildCover,
    buildMeeting: buildMeeting,
    buildParentConsent: buildParentConsent,
    buildMonitoring: buildMonitoring,
    buildDeoSchedule: buildDeoSchedule,
    buildExamDecision: buildExamDecision,
    buildExamPaper: buildExamPaper,
    buildFullDossierHtml: buildFullDossierHtml,
    renderDocById: renderDocById,
    wrapWordDoc: wrapWordDoc
  };
})(window);
