// KapsaRota Koçluk Pro: Aktarılan Öğrenci Karnesi, Yükselen/Düşen Ders Analizi,
// 360° PDR Köprüsü ve Öğrenciye/Veliye Özel Dinamik Çalışma Programı
(() => {
  'use strict';
  const STORE_KEY = 'kr_kocluk_karne_v1';
  const SUBJECTS = ['Türkçe', 'Matematik', 'Fen Bilimleri', 'İnkılap Tarihi', 'Din Kültürü', 'İngilizce'];
  const MAX_Q = { 'Türkçe': 20, 'Matematik': 20, 'Fen Bilimleri': 20, 'İnkılap Tarihi': 10, 'Din Kültürü': 10, 'İngilizce': 10 };

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const round = n => Math.round(n * 100) / 100;

  function loadAll() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY) || '{}'); } catch { return {}; }
  }
  function saveAll(db) {
    localStorage.setItem(STORE_KEY, JSON.stringify(db));
    if(localStorage.getItem(STORE_KEY)!==JSON.stringify(db))throw Error('Karne kaydı doğrulanamadı.');
  }

  function analyzeStudent(rec) {
    const exams = Array.isArray(rec.exams) ? rec.exams.slice().filter(e=>e&&typeof e.date==='string'&&Number.isFinite(e.net)).sort((a,b)=>a.date.localeCompare(b.date)) : [];
    const grades = Array.isArray(rec.grades) ? rec.grades : [];
    const last = exams.at(-1) || null;
    const prev = exams.length >= 2 ? exams.at(-2) : null;

    const rising = [], falling = [], needsWork = [], subjectStats = [];
    for (const s of SUBJECTS) {
      const lPart = last?.parts?.find(p => p.subject === s);
      const pPart = prev?.parts?.find(p => p.subject === s);
      const gRow = grades.find(g => g.subject === s);
      const gVals = (gRow?.values || []).filter(x => typeof x === 'number' && Number.isFinite(x)).map(Number);
      const gAvg = gVals.length ? round(gVals.reduce((a, b) => a + b, 0) / gVals.length) : null;
      const lastNet = Number.isFinite(lPart?.net) ? lPart.net : null;
      const diff = (lastNet !== null && Number.isFinite(pPart?.net)) ? round(lastNet - pPart.net) : null;
      const pct = lastNet !== null ? Math.round((lastNet / MAX_Q[s]) * 100) : null;

      if (diff !== null && diff > 0.33) rising.push({ s, diff, lastNet });
      if (diff !== null && diff < -0.33) falling.push({ s, diff, lastNet });
      if ((pct !== null && pct < 75) || (gAvg !== null && gAvg < 70)) {
        needsWork.push({ s, pct, gAvg, lastNet });
      }
      subjectStats.push({ s, lastNet, diff, pct, gAvg, max: MAX_Q[s] });
    }

    const allGrades = grades.flatMap(g => (g.values || []).filter(x => typeof x === 'number' && Number.isFinite(x)).map(Number));
    const yaziliOrt = allGrades.length ? round(allGrades.reduce((a, b) => a + b, 0) / allGrades.length) : null;
    const bestNet = exams.length ? Math.max(...exams.map(e => Number(e.net) || 0)) : null;

    return { last, prev, rising, falling, needsWork, subjectStats, yaziliOrt, bestNet };
  }

  function buildDynamicPlanHtml(rec, an) {
    const priority = an.needsWork.length ? an.needsWork.map(x => x.s) : ['Matematik', 'Fen Bilimleri', 'Türkçe'];
    const p1 = priority[0] || 'Matematik';
    const p2 = priority[1] || 'Fen Bilimleri';
    const p3 = priority[2] || 'Türkçe';
    const risingTxt = an.rising.length ? an.rising.map(x => `${x.s} (+${x.diff} net)`).join(', ') : 'henüz yeterli karşılaştırma yok';
    const fallingTxt = an.falling.length ? an.falling.map(x => `${x.s} (${x.diff} net)`).join(', ') : '';
    const needTxt = an.needsWork.length ? an.needsWork.map(x => x.s).join(', ') : 'tüm derslerde hız ve dikkat';
    const targetTxt = rec.target ? `${esc(rec.target)}${rec.goal ? ' (' + rec.goal + ' puan)' : ''}` : (rec.goal ? rec.goal + ' puan hedefi' : 'nitelikli lise hedefi');
    const dailyMin = rec.minutes ? `${rec.minutes} dk` : '120–150 dk';

    const hedefRes = window.KRLiseHedef ? window.KRLiseHedef.analyze(rec.target, an.last ? an.last.net : null, an.yaziliOrt, rec.wantsNitelikli !== false) : null;
    const hedefBox = hedefRes ? `<div style="background:#fefce8;border-left:4px solid #eab308;padding:10px 12px;border-radius:10px;font-size:.9rem;margin-bottom:12px"><strong>${esc(hedefRes.message)}</strong></div>` : '';

    const studentNote = `Sevgili ${esc(rec.code)}, ${targetTxt} yolunda ${risingTxt} göstergesiyle gelişimini birlikte izleyelim. `
      + (hedefRes && hedefRes.diffNet > 0 ? `Hedef okulun için en az <strong>+${hedefRes.diffNet} net</strong> daha artırman gerekiyor; düzenli soru çözümüyle bunu başarabilirsin! ` : (hedefRes && hedefRes.status === 'safe' ? `Şu an hedef okulunun net bandındasın, bu tempoyu koruman harika olacak! ` : ''))
      + (fallingTxt ? `Son denemede ${fallingTxt} tarafında küçük bir dalgalanma var; bunu moral bozucu değil, eksik konuyu gösteren bir harita olarak gör. ` : '')
      + `Bu hafta özellikle <strong>${esc(needTxt)}</strong> derslerine günlük ${dailyMin} odaklı bloklarla öncelik vererek netlerini hızla yukarı taşıyacağız.`;

    const parentNote = `Sayın Veli, öğrencimizin (${esc(rec.cls)} · ${esc(rec.code)}) son değerlendirmesinde <strong>${esc(risingTxt)}</strong> bilgisine göre gelişim değerlendirilebilir. `
      + (hedefRes ? `${esc(hedefRes.message)} ` : '')
      + (an.needsWork.length ? `<strong>${esc(needTxt)}</strong> derslerinde destek ve düzenli tekrar ihtiyacı bulunmaktadır. ` : '')
      + (an.yaziliOrt !== null ? `Girilen yazılıların aritmetik ortalaması <strong>${an.yaziliOrt}</strong> düzeyindedir; resmî OBP değildir. ` : '')
      + `Bu dönemde sonuç odaklı baskı yerine günlük çalışma rutininin (${dailyMin}) sakin bir ortamda sürdürülmesi ve uyku düzeninin korunması başarısını doğrudan artıracaktır.`;

    const days = [
      ['Pazartesi', `${p1} Konu Tekrarı + 25 Soru`, 'Türkçe 20 Paragraf', `${p2} Eksik Kazanım + 20 Soru`],
      ['Salı', `${p2} Konu + 25 Soru`, 'İnkılap Tarihi 15 Soru', `${p1} Yanlış Soru Defteri (15 Soru)`],
      ['Çarşamba', `${p3} Konu + 25 Soru`, 'İngilizce Kelime + 15 Soru', `${p1} Süreli Test (20 Soru)`],
      ['Perşembe', `${p1} Yeni Nesil 25 Soru`, 'Din Kültürü 15 Soru', `${p2} Deneme Yanlışları Analizi`],
      ['Cuma', `${p2} Yeni Nesil 25 Soru`, 'Türkçe 20 Paragraf + Dil Bilgisi', 'Haftalık Yazılı / Konu Tekrarı'],
      ['Cumartesi', 'Tam LGS Denemesi (90 Soru)', 'Yanlış Dedektifi (Hata Analizi)', `${p1} + ${p2} Telafi Bloğu`],
      ['Pazar', 'Hafif Tekrar & Eksik Kapatma', 'Dinlenme & Aile Zamanı', 'Gelecek Hafta Hedef Kontrolü']
    ];

    return `
      <div style="border:1px solid #cbd5e1;border-radius:14px;padding:16px;background:#fff;color:#0f172a;margin-top:14px">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;border-bottom:2px solid #0f172a;padding-bottom:8px;margin-bottom:12px">
          <div><strong style="font-size:1.1rem">📅 Kişiye Özel 7 Günlük LGS Çalışma Programı</strong><div style="font-size:.85rem;color:#475569">${esc(rec.cls)} · Öğrenci Kodu: ${esc(rec.code)} · Hedef: ${targetTxt}</div></div>
          <button type="button" id="kr-kk-print" style="padding:8px 14px;border-radius:10px;border:none;background:#0f172a;color:#fff;font-weight:700;cursor:pointer">🖨️ Programı &amp; Karneyi Yazdır / PDF</button>
        </div>
        ${hedefBox}
        <div style="overflow-x:auto">
          <table style="width:100%;border-collapse:collapse;font-size:.88rem;margin-bottom:14px">
            <thead><tr style="background:#f1f5f9"><th style="padding:8px;border:1px solid #cbd5e1;text-align:left">Gün</th><th style="padding:8px;border:1px solid #cbd5e1;text-align:left">1. Odak Bloğu</th><th style="padding:8px;border:1px solid #cbd5e1;text-align:left">2. Destek Bloğu</th><th style="padding:8px;border:1px solid #cbd5e1;text-align:left">3. Pekiştirme</th></tr></thead>
            <tbody>${days.map(d => `<tr><td style="padding:7px;border:1px solid #cbd5e1;font-weight:700">${d[0]}</td><td style="padding:7px;border:1px solid #cbd5e1">${esc(d[1])}</td><td style="padding:7px;border:1px solid #cbd5e1">${esc(d[2])}</td><td style="padding:7px;border:1px solid #cbd5e1">${esc(d[3])}</td></tr>`).join('')}</tbody>
          </table>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px">
          <div style="background:#f0f9ff;border-left:4px solid #0284c7;padding:12px;border-radius:10px;font-size:.9rem"><strong>🌟 Öğrenciye Özel Not:</strong><p style="margin:6px 0 0">${studentNote}</p></div>
          <div style="background:#f0fdf4;border-left:4px solid #16a34a;padding:12px;border-radius:10px;font-size:.9rem"><strong>👨‍👩‍👧 Veliye Özel Bilgilendirme Notu:</strong><p style="margin:6px 0 0">${parentNote}</p></div>
        </div>
      </div>`;
  }

  async function syncTo360Pdr(rec, an, statusEl) {
    try {
      if (!window.KapsaPdrStore || typeof window.KapsaPdrStore.upsertStudents !== 'function') {
        statusEl.textContent = '⚠️ 360° PDR deposu bu sayfada hazır değil.';
        return;
      }
      const store=window.KapsaPdrStore;
      const code=window.KRStudentCode.read(rec.code);
      if(!code)throw Error('Geçerli bir öğrenci kodu gerekli.');
      const className=store.normalizeClass(rec.cls||'Genel');
      const matches=(await store.load()).students.filter(s=>window.KRStudentCode.read(s.name)===code);
      if(matches.length>1||(matches.length===1&&store.normalizeClass(matches[0].className)!==className))throw Error('Kod farklı sınıf veya birden fazla dosyayla eşleşiyor. Önce öğrenci kaydını doğrulayın.');
      if(!confirm(code+' kodlu öğrencinin yalnızca akademik ölçümleri 360° PDR’ye aktarılsın mı? Mevcut görüşme, risk ve kimlik kayıtları korunur.'))return;
      const prior=matches[0];
      const map=new Map((prior?.academicScores||[]).map(r=>[r.subject,r]));
      for(const s of an.subjectStats){
        const value={...map.get(s.s),subject:s.s};
        if(s.gAvg!==null)value.grade=s.gAvg;
        if(s.lastNet!==null){value.net=s.lastNet;value.total=s.max;}
        if(s.gAvg!==null||s.lastNet!==null)map.set(s.s,value);
      }
      const payload={name:code,className,academicScores:[...map.values()],writtenAvg:an.yaziliOrt??prior?.writtenAvg??null,examNet:an.last?.net??prior?.examNet??null};
      if(prior)payload.id=prior.id;
      const result=await store.upsertStudents([payload],{updateAcademic:true,preserveStudyPlan:true});
      if(result.added+result.updated!==1)throw Error('Öğrenci kaydı doğrulanamadı.');
      statusEl.innerHTML = '✅ <strong>360° PDR\'ye aktarıldı!</strong> Ders bazlı akademik ölçümler güncellendi; risk ve görüşme kayıtları korundu. <a href="pdr-ogrenci-merkezi.html" style="font-weight:800;color:#0284c7">360° PDR\'de Aç →</a>';
    } catch (e) {
      statusEl.textContent = '⚠️ 360° PDR aktarımı sırasında hata oluştu: ' + (e?.message || 'Bilinmeyen hata');
    }
  }

  function mountUI() {
    const anchor = document.getElementById('veli-kayitlari') || document.getElementById('kr-veli');
    if (!anchor || document.getElementById('kr-karne-sekmesi')) return;

    const sec = document.createElement('details');
    sec.id = 'kr-karne-sekmesi';
    sec.style.cssText = 'margin:16px 0;padding:14px 16px;border:2px solid #0284c7;border-radius:16px;background:#f8fafc;color:#0f172a';
    sec.innerHTML = `
      <summary style="font-weight:800;font-size:1.05rem;cursor:pointer;color:#0369a1">📊 Aktarılan Öğrenci Karnesi · Yükselen/Düşen Dersler · 360° PDR Köprüsü &amp; Özel Program</summary>
      <div id="kr-kk-body" style="margin-top:12px"></div>`;
    anchor.after(sec);
    renderPanel();
  }

  function renderPanel(selectedCode = null) {
    const body = document.getElementById('kr-kk-body');
    if (!body) return;
    const db = loadAll();
    const list = Object.values(db).sort((a, b) => (a.cls || '').localeCompare(b.cls || '', 'tr', { numeric: true }) || (a.code || '').localeCompare(b.code || '', 'tr'));
    if (!list.length) {
      body.innerHTML = '<p style="margin:0;color:#475569">Henüz Koçluk Pro\'ya aktarılan öğrenci yok. Yukarıdaki <strong>Veli kayıtları</strong> bölümünden bir öğrenci seçip <strong>"Kodla Koçluk Pro’ya aktar ve aç"</strong> butonuna bastığınızda karnesi, yükselen/düşen ders analizi, 360° PDR köprüsü ve kişiye özel programı burada otomatik açılır.</p>';
      return;
    }

    const active = list.find(x => x.code === selectedCode) || list[0];
    const an = analyzeStudent(active);

    const pills = list.map(x => `<button type="button" class="kr-kk-stu" data-code="${esc(x.code)}" style="padding:7px 12px;border-radius:999px;border:1.5px solid ${x.code === active.code ? '#0284c7' : '#cbd5e1'};background:${x.code === active.code ? '#0284c7' : '#fff'};color:${x.code === active.code ? '#fff' : '#0f172a'};font-weight:700;cursor:pointer;font-size:.86rem">${esc(x.cls)} · ${esc(x.code)}</button>`).join('');

    const risingHtml = an.rising.length ? an.rising.map(x => `<span style="display:inline-block;background:#dcfce7;color:#166534;padding:4px 10px;border-radius:999px;font-weight:700;font-size:.84rem;margin:2px">▲ ${esc(x.s)} (+${x.diff})</span>`).join('') : '<span style="color:#64748b;font-size:.85rem">En az 2 deneme girildiğinde görünür</span>';
    const fallingHtml = an.falling.length ? an.falling.map(x => `<span style="display:inline-block;background:#fee2e2;color:#991b1b;padding:4px 10px;border-radius:999px;font-weight:700;font-size:.84rem;margin:2px">▼ ${esc(x.s)} (${x.diff})</span>`).join('') : '<span style="color:#16a34a;font-size:.85rem">En az iki karşılaştırılabilir ölçüm gerekir; girilenlerde düşüş yok.</span>';
    const needHtml = an.needsWork.length ? an.needsWork.map(x => `<span style="display:inline-block;background:#fef9c3;color:#854d0e;padding:4px 10px;border-radius:999px;font-weight:700;font-size:.84rem;margin:2px">⚡ ${esc(x.s)}${x.pct !== null ? ' (%' + x.pct + ')' : ''}</span>`).join('') : '<span style="color:#16a34a;font-size:.85rem">Girilen ölçümlerde öncelik uyarısı yok; eksik dersler değerlendirilmedi.</span>';

    const history = (active.exams||[]).filter(e=>Number.isFinite(e?.net)).slice().sort((a,b)=>a.date.localeCompare(b.date));
    const historyHtml=history.length?history.map(e=>'<div style="display:grid;grid-template-columns:100px 1fr 70px;gap:8px;align-items:center;margin:7px 0"><span>'+esc(e.date)+'</span><div style="height:10px;background:#e2e8f0;border-radius:10px"><div style="height:100%;width:'+Math.max(0,Math.min(100,e.net/90*100))+'%;background:#0284c7;border-radius:10px"></div></div><strong>'+esc(e.net)+' net</strong></div>').join(''):'<p>Henüz deneme kaydı yok.</p>';
    const barsHtml = an.subjectStats.map(s => {
      const w = s.pct !== null ? Math.max(0, Math.min(100, s.pct)) : 0;
      return `<div style="margin-bottom:8px"><div style="display:flex;justify-content:space-between;font-size:.85rem"><span><strong>${esc(s.s)}</strong> ${s.gAvg !== null ? `(Yazılı Ort: ${s.gAvg})` : ''}</span><span>${s.lastNet !== null ? `${s.lastNet} / ${s.max} net (%${w})` : 'Deneme yok'}</span></div><div style="height:8px;background:#e2e8f0;border-radius:999px;overflow:hidden"><div style="height:100%;width:${w}%;background:${w >= 75 ? '#16a34a' : (w >= 55 ? '#f59e0b' : '#dc2626')}"></div></div></div>`;
    }).join('');

    if (window.KRLiseHedef) window.KRLiseHedef.ensureDatalist();
    const wantsNit = active.wantsNitelikli !== false;
    const initHedef = window.KRLiseHedef ? window.KRLiseHedef.analyze(active.target, an.last ? an.last.net : null, an.yaziliOrt, wantsNit) : null;

    body.innerHTML = `
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">${pills}</div>
      <div style="background:#fff;border:1px solid #cbd5e1;border-radius:12px;padding:12px;margin-bottom:14px">
        <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin-bottom:8px">
          <label style="display:inline-flex;align-items:center;gap:6px;font-weight:800;font-size:.9rem;cursor:pointer;margin:0"><input type="checkbox" id="kr-kk-nit" ${wantsNit ? 'checked' : ''} style="width:auto"> 🎯 Nitelikli Lise İstiyorum</label>
          <input type="text" id="kr-kk-target" list="kr-lise-datalist" value="${esc(active.target || '')}" placeholder="Hedef okul ara (Örn: Kamil Miras, İzmir Fen…)" style="flex:1;min-width:220px;padding:8px 12px;border:1px solid #94a3b8;border-radius:10px;font-size:.9rem">
        </div>
        <div id="kr-kk-hedef-msg" style="background:#fefce8;border-left:4px solid #eab308;padding:9px 12px;border-radius:8px;font-size:.88rem;font-weight:700;color:#0f172a">${initHedef ? esc(initHedef.message) : ''}</div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:14px">
        <div style="background:#fff;border:1px solid #cbd5e1;border-radius:12px;padding:10px;text-align:center"><small style="color:#64748b;display:block">Sınıf / Kod</small><strong>${esc(active.cls)} · ${esc(active.code)}</strong></div>
        <div style="background:#fff;border:1px solid #cbd5e1;border-radius:12px;padding:10px;text-align:center"><small style="color:#64748b;display:block">Son Deneme Neti</small><strong style="color:#0284c7">${an.last ? an.last.net + ' net' : '—'}</strong></div>
        <div style="background:#fff;border:1px solid #cbd5e1;border-radius:12px;padding:10px;text-align:center"><small style="color:#64748b;display:block">En Yüksek Net</small><strong style="color:#16a34a">${an.bestNet !== null ? an.bestNet + ' net' : '—'}</strong></div>
        <div style="background:#fff;border:1px solid #cbd5e1;border-radius:12px;padding:10px;text-align:center"><small style="color:#64748b;display:block">Girilen Yazılıların Ort.</small><strong>${an.yaziliOrt ?? '—'}</strong></div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-bottom:14px">
        <div style="background:#fff;border:1px solid #cbd5e1;border-radius:12px;padding:10px"><div style="font-weight:800;font-size:.86rem;margin-bottom:6px">🟢 Yükselen Dersler</div>${risingHtml}</div>
        <div style="background:#fff;border:1px solid #cbd5e1;border-radius:12px;padding:10px"><div style="font-weight:800;font-size:.86rem;margin-bottom:6px">🔴 Düşen Dersler</div>${fallingHtml}</div>
        <div style="background:#fff;border:1px solid #cbd5e1;border-radius:12px;padding:10px"><div style="font-weight:800;font-size:.86rem;margin-bottom:6px">🟡 Gelişmesi Gerekenler</div>${needHtml}</div>
      </div>
      <div style="background:#fff;border:1px solid #cbd5e1;border-radius:12px;padding:12px;margin-bottom:14px">
        <div style="font-weight:800;font-size:.92rem;margin-bottom:8px">Ders Bazlı Performans Karnesi</div>
        ${barsHtml}
      </div>
      <div style="background:white;border:1px solid #cbd5e1;border-radius:12px;padding:12px;margin-bottom:14px"><strong>Deneme gelişim çizelgesi</strong><p style="font-size:.85rem;color:#475569">Tarih sırasıyla 90 soru üzerinden net. Denemelerin zorluk düzeyi farklı olabilir; resmî yüzdelik dilim değildir.</p>${historyHtml}</div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
        <button type="button" id="kr-kk-print-report">Karneyi yazdır / PDF</button>
        <button type="button" id="kr-kk-share">Koçluk dosyası · öğrenci/veli paylaşımı</button>
        <a href="ogrenci-arsivi.html#academicSync">Şifreli akademik arşiv</a>
        <button type="button" id="kr-kk-pdr" style="padding:10px 16px;border-radius:12px;border:none;background:#0284c7;color:#fff;font-weight:800;cursor:pointer">🔗 360° PDR'ye Aktar (Köprü)</button>
        <button type="button" id="kr-kk-plan-btn" style="padding:10px 16px;border-radius:12px;border:none;background:#16a34a;color:#fff;font-weight:800;cursor:pointer">📅 Öğrenciye &amp; Veliye Özel Program Oluştur</button>
        <a href="pdr-ogrenci-merkezi.html" style="padding:10px 14px;border-radius:12px;border:1px solid #0284c7;color:#0284c7;font-weight:700;text-decoration:none">360° PDR'yi Aç →</a>
      </div>
      <div id="kr-kk-pdr-msg" style="margin-top:8px;font-size:.88rem;color:#0f172a"></div>
      <div id="kr-kk-plan-area"></div>`;

    const updateTarget = () => {
      active.wantsNitelikli = document.getElementById('kr-kk-nit').checked;
      active.target = document.getElementById('kr-kk-target').value.trim();
      const dbNow = loadAll(); dbNow[active.code] = active; saveAll(dbNow);
      if (window.KRLiseHedef) {
        const res = window.KRLiseHedef.analyze(active.target, an.last ? an.last.net : null, an.yaziliOrt, active.wantsNitelikli);
        document.getElementById('kr-kk-hedef-msg').textContent = res.message;
      }
    };
    document.getElementById('kr-kk-nit').onchange = updateTarget;
    document.getElementById('kr-kk-target').oninput = updateTarget;

    body.querySelectorAll('.kr-kk-stu').forEach(b => {
      b.onclick = () => renderPanel(b.dataset.code);
    });
    document.getElementById('kr-kk-print-report').onclick=()=>{
      const w=window.open('', '_blank', 'width=900,height=700');
      if(!w){document.getElementById('kr-kk-pdr-msg').textContent='Yazdırma penceresi engellendi. Tarayıcınızda açılır pencereye izin verin.';return;}
      w.document.write(`<!doctype html><html lang="tr"><meta charset="utf-8"><title>Akademik gelişim karnesi</title><style>body{font-family:system-ui,sans-serif;padding:24px;color:#0f172a}h3{margin-top:20px}@media print{body{print-color-adjust:exact;-webkit-print-color-adjust:exact}}</style><body><h1>Akademik gelişim ve değerlendirme karnesi</h1><p>${esc(active.cls)} · ${esc(active.code)} · ${new Date().toLocaleDateString('tr-TR')}</p><p>Son net: ${an.last?.net??'—'} · En iyi net: ${an.bestNet??'—'} · Girilen yazılıların ortalaması: ${an.yaziliOrt??'—'}</p><h3>Ders bazlı ölçümler</h3>${barsHtml}<h3>Deneme gelişimi</h3>${historyHtml}<h3>Yükselen dersler</h3>${risingHtml}<h3>Düşüş</h3>${fallingHtml}<h3>Destek önerisi</h3>${needHtml}<p>Akademik çalışma özeti; resmî karne, OBP veya yüzdelik dilim değildir.</p></body></html>`);
      w.document.close();w.focus();w.print();
    };
    document.getElementById('kr-kk-share').onclick=()=>{
      const desk=window.krAcademicDesk;
      if(!desk?.list().some(r=>r.code===active.code)){document.getElementById('kr-kk-pdr-msg').textContent='Önce veli kayıtlarından bu kodu Koçluk Pro’ya aktarın.';return;}
      desk.open(active.code,active.cls);desk.go(3);
    };
    document.getElementById('kr-kk-pdr').onclick = () => syncTo360Pdr(active, an, document.getElementById('kr-kk-pdr-msg'));
    document.getElementById('kr-kk-plan-btn').onclick = () => {
      const area = document.getElementById('kr-kk-plan-area');
      area.innerHTML = buildDynamicPlanHtml(active, an);
      const prBtn = document.getElementById('kr-kk-print');
      if (prBtn) prBtn.onclick = () => {
        const w = window.open('', '_blank', 'width=900,height=700');
        w.document.write(`<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>KapsaRota Karne & Program - ${esc(active.code)}</title><style>body{font-family:system-ui,sans-serif;padding:20px;color:#0f172a}button{display:none!important}</style></head><body><h2>KapsaRota Öğrenci Karnesi &amp; Kişiye Özel Program</h2>${area.innerHTML}</body></html>`);
        w.document.close(); w.focus(); w.print();
      };
    };
  }

  function hookImport() {
    const orig = window.KRVeliImport;
    if (typeof orig !== 'function' || orig._krKarneHooked) return;
    const wrapped = (code, v, invite) => {
      const accepted=orig(code, v, invite);
      if(accepted!==true)return accepted;
      try {
        const db = loadAll();
        db[code] = {
          code,
          cls: v.cls || '8. Sınıf',
          target: v.target || db[code]?.target || '',
          wantsNitelikli: db[code]?.wantsNitelikli,
          goal: v.goal ?? null,
          minutes: v.minutes ?? null,
          exams: v.exams || [],
          grades: v.grades || [],
          updatedAt: new Date().toISOString()
        };
        saveAll(db);
        mountUI();
        renderPanel(code);
        const sec = document.getElementById('kr-karne-sekmesi');
        if (sec) { sec.open = true; sec.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      } catch (e) { alert('Koçluk dosyası aktarıldı, ancak karne güncellenemedi: '+e.message); }
      return accepted;
    };
    wrapped._krKarneHooked = true;
    window.KRVeliImport = wrapped;
  }

  window.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => { mountUI(); hookImport(); }, 400);
    setTimeout(() => { mountUI(); hookImport(); }, 1500);
  });
})();

