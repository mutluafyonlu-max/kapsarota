// Arama metni bu sayfada kalır. Dizin için her zaman aynı statik adres kullanılır.
(() => {
  'use strict';
  const input = document.getElementById('kr-find');
  if (!input) return;
  const results = document.getElementById('kr-hits');
  const status = document.getElementById('kr-found');
  const clean = s => s.toLocaleLowerCase('tr').replace(/ı/g,'i')
    .normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  const catalog = new Map();
  function add(href, label, detail = '', synonyms = '') {
    const url = new URL(href, location.href);
    if (url.origin !== location.origin || !/^\/(?:[\w./-]+\.(?:html|pdf))?$/i.test(url.pathname)) return;
    const old = catalog.get(url.href);
    if (old) {old.key += ' '+clean(label+' '+detail+' '+synonyms); return;}
    catalog.set(url.href, {href:url.href, label, detail, title:clean(label),
      key:clean([label, detail, synonyms, url.pathname].join(' '))});
  }
  [
    ["pdr-ogrenci-merkezi.html#krDesk","360° PDR · Günlük iş merkezim","Görüşmeler, BEP ve rapor tarihleri","bugün takip izleme günlük iş merkezi tedbir hatırlatma"],
    ["bilsem-yeni-nesil-studyo.html#krIsles","Üç Ada Macerası","BİLSEM · Hafıza, dikkat ve kodlama","robot postacı yankı feneri zeka oyunları ışık koyu işitsel hafıza"],
    ["profesyonel-egitim-koclugu.html","Eğitim koçluğu","Rapor ve karne · Başarı ve müdahale analizi","destek değerlendirmesi kalıcılık kontrolü deneme yazılı"],
    ["otomatik-bep-olusturucu.html?type=zep","ZEP hazırla","Zenginleştirilmiş eğitim programı","zep oluşturucu özel yetenek proje"],
    ["otomatik-bep-olusturucu.html","Ücretsiz BEP hazırlama","BEP ve ZEP · Word ve PDF","Otomatik BEP ZEP oluşturucu planı bireyselleştirilmiş eğitim programı kazanımlar ve hedefler"],
    ["rehber-pdr-dokumanlari.html","Rehberlik evrakları","10 Word formu ve PDR takvimi","okul PDR belgeleri görüşme gözlem RAM yönlendirme evrak formlar"],
    ["bilsem-atolyesi.html","BİLSEM hazırlık","1, 2 ve 3. sınıf · Tablet alıştırmaları","bilsem zeka yetenek görsel mantık alıştırmaları çözümlü sorular"],
    ["deneme-analizi-araci.html","LGS deneme analizi","İki denemeyi karşılaştır · Excel, PDF ve Word","sınav analiz raporu deneme karşılaştırma net okul öğrenci gelişim"],
    ['veli-giris.html','Veli girişi','Öğrenci takibi','veli giriş'],
    ['danismanlik-tedbiri-formlari.html#ara','Danışmanlık tedbiri ara raporu','Ara değerlendirme · Word','ara rapor süreç dönem içi 5395'],
    ['danismanlik-tedbiri-formlari.html#udr','3 aylık süreç raporu','Danışmanlık tedbiri · UDR','üç aylık rapor dönemlik 5395'],
    ['danismanlik-tedbiri-formlari.html#plan3','Danışmanlık tedbiri uygulama planı','Plan-3 · Oturumlar','5395 plan3'],
    ['standart-dosya-kodlari-160.html#ssdpBaslik','160 dosya kodları','Rehberlik evrakları · Kod ara','desimal ssdp ebys'],
    ['standart-dosya-kodlari-160.html#arsiv-sablonlari','Klasör sırtlığı indir','160 · Word şablonları','etiket arşiv'],
    ['bep-pro.html','BEP PRO gelişim karnesi','Ölçüm grafiği ve veli özeti','bep karne rapor aile dört belge hedef materyal çalışma kağıdı'],
    ['donem-sonu-asistani.html','Dönem sonu asistanı','Öğretmenler için kontrol listesi','karne sene sonu'],
    ['rehberlik-ve-egitim-atolyeleri.html#lgs','LGS deneme analizi','Net grafiği ve 7 günlük plan','gelişim takip yanlış hata konu hedef lise'],
    ['rehberlik-ve-egitim-atolyeleri.html#duygu','5. sınıf duygu düzenleme','Etkinlik ve veli mesajı','öfke rehberlik'],
    ['rehberlik-ve-egitim-atolyeleri.html#deneme-seti','8. sınıf deneme yanlışları','Sunum, pano, veli broşürü ve mesaj','lgs rehberlik'],
    ['rehberlik-ve-egitim-atolyeleri.html#arkadaslik','5. sınıf arkadaşlık','Sunum, pano, veli broşürü ve mesaj','oyun teneffüs rehberlik'],
    ['sinav-kaygisi-veli-brosuru.html','Sınav kaygısı veli broşürü','Aileler için öneriler','stres endişe'],
    ['ram-ogrenci-yonlendirme-sureci.html#ram-kontrol','RAM yönlendirme kontrol listesi','Örnek gözlem ve form','eğitsel değerlendirme sevk']
  ].forEach(row => add(...row));
  let loading = false, loaded = false, failed = false;
  async function directory() {
    if (loaded || loading) return;
    loading = true;
    try {
      const res = await fetch('site-haritasi.html');
      if (!res.ok) throw Error();
      const page = new DOMParser().parseFromString(await res.text(), 'text/html');
      const links = page.querySelectorAll('li[data-search] a[href],li[data-topic] a[href]');
      if (!links.length) throw Error();
      links.forEach(a => add(a.getAttribute('href'), (a.querySelector('span') || a).textContent.trim(),
        a.querySelector('small')?.textContent.trim() || '', a.closest('li').dataset.search || a.closest('li').dataset.topic));
      loaded = true;
    } catch { failed = true; }
    loading = false;
    show();
  }
  function show() {
    const q = clean(input.value).replace(/\buc aylik\b/g,'3 aylik');
    status.textContent = '';
    results.replaceChildren();
    results.hidden = true;
    if (!q) return;
    const words = q.split(' ');
    function score(row) {
      return (row.title === q ? 100 : row.title.startsWith(q) ? 40 : row.title.includes(q) ? 25 : 0)
        + (row.key.includes(q) ? 14 : 0) + words.reduce((n,w)=> n + ((' '+row.title).includes(' '+w) ? 5 : 0), 0);
    }
    const hits = Array.from(catalog.values()).filter(row => words.every(w => (' '+row.key).includes(' '+w)))
      .sort((a,b) => score(b)-score(a));
    hits.slice(0,6).forEach(row => {
      const a = document.createElement('a');
      const small = document.createElement('small');
      a.href = row.href;
      a.textContent = row.label;
      small.textContent = row.detail;
      a.append(small);
      results.append(a);
    });
    status.textContent = hits.length ? (hits.length>6 ? 'İlk 6 sonuç gösteriliyor. Daha fazla kelimeyle daraltabilirsiniz.' : hits.length+' sonuç bulundu.')
      : loading ? 'Dizin açılıyor…' : 'Eşleşme bulunamadı. Daha kısa bir kelime deneyin.';
    if (failed && !loaded) status.textContent += ' Tam dizine erişilemedi. Hızlı bağlantılarda arama yapılıyor.';
    results.hidden = !hits.length;
  }
  input.addEventListener('focus',directory);
  input.addEventListener('input',()=>{directory();show();});
  document.getElementById('kr-search').addEventListener('keydown',e => {
    if (e.isComposing) return;
    const row = e.target.closest('#kr-hits a');
    if(e.key==='Escape'){input.value='';show();input.focus();}
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      const target = e.key==='ArrowUp' ? row?.previousElementSibling || input : row ? row.nextElementSibling : results.firstElementChild;
      if (target) {e.preventDefault();target.focus();}
    }
    if(e.key==='Enter' && e.target===input && results.firstElementChild){
      e.preventDefault();results.firstElementChild.click();
    }
  });
})();
