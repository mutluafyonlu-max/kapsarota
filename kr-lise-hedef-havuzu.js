// KapsaRota Ortak Nitelikli Lise Hedef Havuzu ve Net/OBP Fark Analizi Motoru
(() => {
  'use strict';

  const SCHOOLS = [
    // Afyonkarahisar & Çevre
    { il: 'Afyonkarahisar', ad: 'Afyonkarahisar Süleyman Demirel Fen Lisesi', puan: 468, dilim: 2.4, minNet: 81.5 },
    { il: 'Afyonkarahisar', ad: 'Afyonkarahisar Kamil Miras Anadolu Lisesi', puan: 438, dilim: 6.2, minNet: 73.5 },
    { il: 'Afyonkarahisar', ad: 'Afyon Lisesi', puan: 422, dilim: 8.8, minNet: 69.5 },
    { il: 'Afyonkarahisar', ad: 'Afyonkarahisar TOBB Kız Anadolu İHL (Proje)', puan: 398, dilim: 13.5, minNet: 63.0 },
    { il: 'Afyonkarahisar', ad: 'Sandıklı Fen Lisesi', puan: 416, dilim: 9.8, minNet: 68.0 },
    { il: 'Afyonkarahisar', ad: 'Bolvadin Mustafa Hüsnü Gemici Fen Lisesi', puan: 410, dilim: 11.0, minNet: 66.5 },
    { il: 'Afyonkarahisar', ad: 'Dinar Fen Lisesi', puan: 404, dilim: 12.2, minNet: 65.0 },
    { il: 'Afyonkarahisar', ad: 'Emirdağ Aziziye Anadolu Lisesi (Proje)', puan: 385, dilim: 16.0, minNet: 60.0 },
    // İzmir
    { il: 'İzmir', ad: 'İzmir Fen Lisesi', puan: 491, dilim: 0.35, minNet: 87.0 },
    { il: 'İzmir', ad: 'İzmir Atatürk Lisesi', puan: 484, dilim: 0.85, minNet: 85.0 },
    { il: 'İzmir', ad: 'Bornova Anadolu Lisesi (İzmir)', puan: 478, dilim: 1.4, minNet: 83.5 },
    { il: 'İzmir', ad: 'Buca İnci-Özer Tırnaklı Fen Lisesi (İzmir)', puan: 474, dilim: 1.8, minNet: 82.5 },
    { il: 'İzmir', ad: 'İzmir Kız Lisesi', puan: 462, dilim: 3.1, minNet: 79.5 },
    { il: 'İzmir', ad: 'Karşıyaka Cihat Kora Anadolu Lisesi (İzmir)', puan: 458, dilim: 3.6, minNet: 78.5 },
    // İstanbul
    { il: 'İstanbul', ad: 'İstanbul Erkek Lisesi', puan: 496, dilim: 0.08, minNet: 88.5 },
    { il: 'İstanbul', ad: 'Galatasaray Lisesi (İstanbul)', puan: 495, dilim: 0.1, minNet: 88.3 },
    { il: 'İstanbul', ad: 'Kabataş Erkek Lisesi (İstanbul)', puan: 493, dilim: 0.2, minNet: 87.8 },
    { il: 'İstanbul', ad: 'İstanbul Atatürk Fen Lisesi', puan: 490, dilim: 0.4, minNet: 86.8 },
    { il: 'İstanbul', ad: 'Cağaloğlu Anadolu Lisesi (İstanbul)', puan: 484, dilim: 0.85, minNet: 85.0 },
    { il: 'İstanbul', ad: 'Kadıköy Anadolu Lisesi (İstanbul)', puan: 480, dilim: 1.2, minNet: 84.0 },
    // Ankara
    { il: 'Ankara', ad: 'Ankara Fen Lisesi', puan: 492, dilim: 0.25, minNet: 87.5 },
    { il: 'Ankara', ad: 'Ankara Atatürk Anadolu Lisesi', puan: 481, dilim: 1.1, minNet: 84.3 },
    { il: 'Ankara', ad: 'Ankara Pursaklar Fen Lisesi', puan: 476, dilim: 1.6, minNet: 83.0 },
    { il: 'Ankara', ad: 'Ankara Gazi Anadolu Lisesi', puan: 472, dilim: 2.0, minNet: 82.0 },
    // Diğer Büyük Şehirler & Komşu İller
    { il: 'Antalya', ad: 'Antalya Yusuf Ziya Öner Fen Lisesi', puan: 482, dilim: 1.0, minNet: 84.5 },
    { il: 'Antalya', ad: 'Antalya Anadolu Lisesi', puan: 468, dilim: 2.4, minNet: 81.5 },
    { il: 'Bursa', ad: 'Bursa Tofaş Fen Lisesi', puan: 485, dilim: 0.75, minNet: 85.3 },
    { il: 'Bursa', ad: 'Bursa Anadolu Lisesi', puan: 467, dilim: 2.5, minNet: 81.2 },
    { il: 'Eskişehir', ad: 'Eskişehir Fatih Fen Lisesi', puan: 478, dilim: 1.4, minNet: 83.5 },
    { il: 'Eskişehir', ad: 'Eskişehir Anadolu Lisesi', puan: 461, dilim: 3.2, minNet: 79.3 },
    { il: 'Konya', ad: 'Konya Meram Fen Lisesi', puan: 480, dilim: 1.2, minNet: 84.0 },
    { il: 'Denizli', ad: 'Denizli Erbakır Fen Lisesi', puan: 476, dilim: 1.6, minNet: 83.0 },
    { il: 'Isparta', ad: 'Isparta Süleyman Demirel Fen Lisesi', puan: 473, dilim: 1.9, minNet: 82.3 },
    { il: 'Kütahya', ad: 'Kütahya Nafi Güral Fen Lisesi', puan: 469, dilim: 2.3, minNet: 81.5 },
    { il: 'Uşak', ad: 'Uşak Fen Lisesi', puan: 466, dilim: 2.6, minNet: 80.8 }
  ];

  function findSchool(query) {
    if (!query) return null;
    const q = String(query).trim().toLocaleLowerCase('tr');
    if (!q) return null;
    return SCHOOLS.find(s => s.ad.toLocaleLowerCase('tr') === q)
      || SCHOOLS.find(s => s.ad.toLocaleLowerCase('tr').includes(q))
      || SCHOOLS.find(s => s.il.toLocaleLowerCase('tr') === q)
      || null;
  }

  function analyze(targetQuery, currentNet, obp, wantsNitelikli = true) {
    const net = (currentNet !== null && currentNet !== '' && Number.isFinite(Number(currentNet))) ? Number(currentNet) : null;
    const obpVal = (obp !== null && obp !== '' && Number.isFinite(Number(obp))) ? Number(obp) : null;
    const school = findSchool(targetQuery);

    if (!wantsNitelikli) {
      const obpMsg = obpVal !== null
        ? (obpVal >= 90 ? `OBP ortalaman (${obpVal}) çok güçlü; yerel yerleştirmede 1. tercih şansın yüksek, bu ortalamayı koru.`
          : obpVal >= 80 ? `OBP ortalaman (${obpVal}) iyi düzeyde; 8. sınıf 2. dönem yazılılarını 90+ bandına çekerek yerel yerleştirmede elini güçlendirebilirsin.`
          : `OBP ortalaman (${obpVal}) yerel yerleştirme için kritik; yazılı notlarını yükseltmeye öncelik verelim.`)
        : 'Yerel yerleştirme (OBP) odaklı ilerliyorsun; 8. sınıf yazılı ortalamalarını yüksek tutmak en büyük avantajın olacak.';
      return { status: 'obp', school: null, diffNet: null, message: `🏫 Yerel Yerleştirme (OBP) Önerisi: ${obpMsg}` };
    }

    if (!school) {
      return {
        status: 'pick',
        school: null,
        diffNet: null,
        message: '🎯 Nitelikli lise hedefi açık! Listeden bir hedef okul seçtiğinde gereken minimum net farkı burada otomatik hesaplanır.'
      };
    }

    if (net === null) {
      return {
        status: 'no_net',
        school,
        diffNet: null,
        message: `🎯 Hedef: ${school.ad} (Yaklaşık ~${school.minNet} net · %${school.dilim} dilim · ~${school.puan} puan). Net farkını görmek için en az 1 LGS denemesi girin.`
      };
    }

    const diff = Math.round((school.minNet - net) * 10) / 10;
    if (diff <= 0) {
      const margin = Math.abs(diff);
      return {
        status: 'safe',
        school,
        diffNet: diff,
        message: `🏆 Hedef: ${school.ad} (~${school.minNet} net / %${school.dilim} dilim). Mevcut netin (${net}) hedefin ${margin > 0 ? '+' + margin + ' net üzerinde' : 'tam sınırında'}! Bu formu koruman ve dikkat hatalarını azaltman yeterli.`
      };
    }

    return {
      status: 'gap',
      school,
      diffNet: diff,
      message: `🎯 Hedef: ${school.ad} (~${school.minNet} net / %${school.dilim} dilim). Mevcut netin ${net} → Bu okul için en az +${diff} net daha artırman gerekiyor! (Öncelikli derslerde haftalık eksik kapatma ile bu fark rahatça kapanır.)`
    };
  }

  function ensureDatalist() {
    let dl = document.getElementById('kr-lise-datalist');
    if (!dl) {
      dl = document.createElement('datalist');
      dl.id = 'kr-lise-datalist';
      SCHOOLS.forEach(s => {
        const o = document.createElement('option');
        o.value = s.ad;
        o.label = `${s.il} · ~${s.minNet} net · %${s.dilim} dilim`;
        dl.appendChild(o);
      });
      document.body.appendChild(dl);
    }
    return dl;
  }

  function attachToInputs() {
    ensureDatalist();
    const ids = ['v-target', 'pdr-target-school', 'cp-hedef-okul', 'hedef-lise'];
    ids.forEach(id => {
      const el = document.getElementById(id);
      if (el && el.tagName === 'INPUT' && !el.getAttribute('list')) {
        el.setAttribute('list', 'kr-lise-datalist');
        if (!el.placeholder) el.placeholder = 'Okul ara (Örn: Kamil Miras, İzmir Fen…)';
      }
    });
  }

  window.KRLiseHedef = { SCHOOLS, findSchool, analyze, ensureDatalist, attachToInputs };

  window.addEventListener('DOMContentLoaded', () => {
    attachToInputs();
    setTimeout(attachToInputs, 800);
    setTimeout(attachToInputs, 2000);
  });
})();
