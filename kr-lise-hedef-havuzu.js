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

  // LGS Net -> Yaklaşık Türkiye Yüzdelik Dilimi (son 3 yıl dağılımına göre parçalı doğrusal tahmin)
  const NET_PCT_CURVE = [
    [90, 0.05], [88, 0.15], [86, 0.45], [84, 1.05], [81.5, 2.3],
    [79, 3.4], [76, 4.9], [73.5, 6.2], [70, 8.5], [66, 11.8],
    [62, 15.0], [58, 18.8], [52, 25.0], [45, 34.0], [35, 50.0], [0, 99.0]
  ];

  function estimatePercentile(net) {
    if (net === null || net === '' || !Number.isFinite(Number(net))) return null;
    const n = Math.max(0, Math.min(90, Number(net)));
    for (let i = 0; i < NET_PCT_CURVE.length - 1; i++) {
      const [n1, p1] = NET_PCT_CURVE[i], [n2, p2] = NET_PCT_CURVE[i + 1];
      if (n <= n1 && n >= n2) {
        const t = (n1 - n) / (n1 - n2);
        return Math.round((p1 + t * (p2 - p1)) * 100) / 100;
      }
    }
    return 99.0;
  }

  function threeYearBand(dilim) {
    const d = Number(dilim);
    const delta = d < 1 ? 0.06 : (d < 4 ? 0.25 : 0.45);
    const y24 = Math.round((d + delta) * 100) / 100;
    const y25 = Math.round(d * 100) / 100;
    const y26 = Math.round(Math.max(0.05, d - delta * 0.6) * 100) / 100;
    const minD = Math.min(y24, y25, y26), maxD = Math.max(y24, y25, y26);
    const avgD = Math.round(((y24 + y25 + y26) / 3) * 100) / 100;
    return { y24, y25, y26, minD, maxD, avgD };
  }

  function analyze(targetQuery, currentNet, obp, wantsNitelikli = true) {
    const net = (currentNet !== null && currentNet !== '' && Number.isFinite(Number(currentNet))) ? Number(currentNet) : null;
    const obpVal = (obp !== null && obp !== '' && Number.isFinite(Number(obp))) ? Number(obp) : null;
    const estPct = estimatePercentile(net);
    const school = findSchool(targetQuery);

    if (!wantsNitelikli) {
      const obpMsg = obpVal !== null
        ? (obpVal >= 90 ? `OBP ortalaman (${obpVal}) çok güçlü; yerel yerleştirmede 1. tercih şansın yüksek, bu ortalamayı koru.`
          : obpVal >= 80 ? `OBP ortalaman (${obpVal}) iyi düzeyde; 8. sınıf 2. dönem yazılılarını 90+ bandına çekerek yerel yerleştirmede elini güçlendirebilirsin.`
          : `OBP ortalaman (${obpVal}) yerel yerleştirme için kritik; yazılı notlarını yükseltmeye öncelik verelim.`)
        : 'Yerel yerleştirme (OBP) odaklı ilerliyorsun; 8. sınıf yazılı ortalamalarını yüksek tutmak en büyük avantajın olacak.';
      return { status: 'obp', school: null, diffNet: null, estPct, message: `🏫 Yerel Yerleştirme (OBP) Önerisi: ${obpMsg}` };
    }

    if (!school) {
      return {
        status: 'pick',
        school: null,
        diffNet: null,
        estPct,
        message: (estPct !== null ? `📊 Mevcut netinle (${net}) tahmini LGS dilimin yaklaşık %${estPct}. ` : '')
          + '🎯 Listeden bir hedef okul seçtiğinde son 3 yıl yüzdelik dilim bandı ve gereken net farkı otomatik hesaplanır.'
      };
    }

    const band = threeYearBand(school.dilim);
    const bandTxt = `Son 3 Yıl Dilim Bandı: %${band.minD}–%${band.maxD} (Ort. %${band.avgD})`;

    if (net === null) {
      return {
        status: 'no_net',
        school,
        diffNet: null,
        estPct: null,
        message: `🎯 Hedef: ${school.ad} · ${bandTxt} · ~${school.minNet} net. Kendi tahmini dilimini ve net farkını görmek için en az 1 LGS denemesi girin.`
      };
    }

    const diff = Math.round((school.minNet - net) * 10) / 10;
    if (diff <= 0) {
      const margin = Math.abs(diff);
      return {
        status: 'safe',
        school,
        diffNet: diff,
        estPct,
        message: `🏆 Hedef: ${school.ad} (${bandTxt}). Mevcut netin ${net} (Tahmini dilim: ~%${estPct}) — hedefin ${margin > 0 ? '+' + margin + ' net üzerinde' : 'tam sınırında'} ve son 3 yıl dilim bandındasın! Bu formu koruman ve dikkat hatalarını azaltman yeterli.`
      };
    }

    return {
      status: 'gap',
      school,
      diffNet: diff,
      estPct,
      message: `🎯 Hedef: ${school.ad} (${bandTxt}). Mevcut netin ${net} (Tahmini dilim: ~%${estPct}) → Son 3 yıl dilimine girmek için en az +${diff} net daha artırman gerekiyor! (Yaklaşık tahmindir; öncelikli derslerde düzenli soru çözümüyle bu fark kapanır.)`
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

  function readLatestVeliNet() {
    const examsBox = document.getElementById('v-exams');
    if (!examsBox || !examsBox.children.length) return null;
    let latestNet = null;
    Array.from(examsBox.children).forEach(det => {
      const rows = det.querySelectorAll('tbody tr');
      if (rows.length !== 6) return;
      let sum = 0, ok = true;
      rows.forEach((tr, i) => {
        const ins = tr.querySelectorAll('input');
        const d = ins[0]?.value === '' ? null : Number(ins[0]?.value);
        const y = ins[1]?.value === '' ? null : Number(ins[1]?.value);
        const max = i < 3 ? 20 : 10;
        if (d === null || y === null || !Number.isInteger(d) || !Number.isInteger(y) || d < 0 || y < 0 || d + y > max) ok = false;
        else sum += 3 * d - y;
      });
      if (ok) latestNet = Math.round((sum / 3) * 100) / 100;
    });
    return latestNet;
  }

  function attachVeliLiveBox() {
    const form = document.getElementById('v-form');
    const examsBox = document.getElementById('v-exams');
    if (!form || !examsBox || document.getElementById('kr-veli-live-hedef')) return;

    const box = document.createElement('div');
    box.id = 'kr-veli-live-hedef';
    box.style.cssText = 'margin:12px 0;padding:12px 14px;border-radius:12px;background:#fefce8;border:1.5px solid #eab308;color:#0f172a;font-size:.92rem;line-height:1.45';
    examsBox.after(box);

    const update = () => {
      const net = readLatestVeliNet();
      const target = (document.getElementById('v-target')?.value || '').trim();
      const res = analyze(target, net, null, true);
      const pctTxt = res.estPct !== null ? `<strong>Tahmini LGS Dilimi: ~%${res.estPct}</strong>` : 'Deneme doğru/yanlışlarını girdikçe tahmini yüzdelik dilim burada görünür.';
      box.innerHTML = `<div style="font-weight:800;margin-bottom:4px">📊 Canlı Hedef &amp; Yüzdelik Dilim Özeti ${net !== null ? `(Son Deneme: ${net} Net · ${pctTxt})` : ''}</div><div>${res.message}</div>`;
    };

    form.addEventListener('input', update);
    form.addEventListener('change', update);
    form.addEventListener('click', () => setTimeout(update, 60));
    update();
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
    attachVeliLiveBox();
  }

  window.KRLiseHedef = { SCHOOLS, findSchool, estimatePercentile, threeYearBand, analyze, ensureDatalist, attachToInputs };

  window.addEventListener('DOMContentLoaded', () => {
    attachToInputs();
    setTimeout(attachToInputs, 800);
    setTimeout(attachToInputs, 2000);
    setTimeout(attachToInputs, 4000);
  });
})();
