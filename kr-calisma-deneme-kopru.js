// KapsaRota Çalışma Programı: Son LGS Deneme Sonuçları (Otomatik Geliştirmeli/Kritik Analizi)
// ve Veli Kayıtlarından Öğrenci Seç & Düzenle Köprüsü
(() => {
  'use strict';
  const STORE_KEY = 'kr_kocluk_karne_v1';
  const SUBJS = [
    { name: 'Matematik', max: 20, sample: 11.5 },
    { name: 'Türkçe', max: 20, sample: 16.5 },
    { name: 'Fen Bilimleri', max: 20, sample: 15.0 },
    { name: 'İnkılap Tarihi', max: 10, sample: 8.5 },
    { name: 'Din Kültürü', max: 10, sample: 9.0 },
    { name: 'İngilizce', max: 10, sample: 7.5 }
  ];

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const byId = id => document.getElementById(id);
  function loadDb() {
    const db = JSON.parse(localStorage.getItem(STORE_KEY) ?? '{}');
    if (!db || typeof db !== 'object' || Array.isArray(db)) throw Error();
    return db;
  }
  const minNet = max => Math.round(-max * 100 / 3) / 100;
  function readNumber(input, min, max) {
    if (input.validity?.badInput) return NaN;
    if (input.value === '') return null;
    const n = Number(input.value);
    return Number.isFinite(n) && n >= min && n <= max ? n : NaN;
  }

  function badgeFor(val, max) {
    if (val === null || !Number.isFinite(val)) return { txt: 'Net girilmedi', bg: '#f1f5f9', col: '#64748b' };
    const pct = (val / max) * 100;
    if (pct < 55) return { txt: `Kritik Öncelik (%${Math.round(pct)})`, bg: '#fee2e2', col: '#991b1b' };
    if (pct < 75) return { txt: `Geliştirmeli (%${Math.round(pct)})`, bg: '#fef9c3', col: '#854d0e' };
    if (pct < 85) return { txt: `Destekle / Hızlan (%${Math.round(pct)})`, bg: '#e0f2fe', col: '#075985' };
    return { txt: `Koruma / Zirve (%${Math.round(pct)})`, bg: '#dcfce7', col: '#166534' };
  }

  function getGradeInputFor(subjName) {
    const grid = document.getElementById('gradesGrid');
    if (!grid) return null;
    const cards = Array.from(grid.children);
    for (const card of cards) {
      const inp = card.querySelector('input');
      if ((inp?.dataset?.subj ?? card.textContent) === subjName) return inp;
    }
    return null;
  }

  function updateDenemeSummary() {
    let totalNet = 0, filled = 0;
    const gelistirmeli = [], kritik = [], invalid = [];
    SUBJS.forEach((s, i) => {
      const inp = document.getElementById('kr-dn-' + i);
      const bdg = document.getElementById('kr-dn-b-' + i);
      if (!inp || !bdg) return;
      const val = readNumber(inp, minNet(s.max), s.max);
      if (Number.isNaN(val)) {
        invalid.push(s.name);
        bdg.textContent = 'Geçerli aralık ' + minNet(s.max) + ' … ' + s.max;
        bdg.style.background = '#fee2e2';
        bdg.style.color = '#991b1b';
        return;
      }
      const b = badgeFor(val, s.max);
      bdg.textContent = b.txt;
      bdg.style.background = b.bg;
      bdg.style.color = b.col;
      if (val !== null && Number.isFinite(val)) {
        totalNet += val;
        filled++;
        const pct = (val / s.max) * 100;
        if (pct < 55) kritik.push(`${s.name} (${val}/${s.max})`);
        else if (pct < 75) gelistirmeli.push(`${s.name} (${val}/${s.max})`);
      }
    });
    const sumEl = document.getElementById('kr-deneme-summary');
    if (!sumEl) return;
    if (invalid.length) {
      sumEl.textContent = 'Geçersiz net girildi. Kontrol edin — ' + invalid.join(', ');
      return;
    }
    if (!filled) {
      sumEl.textContent = 'Deneme netlerini girdiğinizde toplam net, tahmini LGS yüzdelik dilimi ve geliştirmeli dersler otomatik hesaplanır.';
      return;
    }
    const netR = Math.round(totalNet * 100) / 100;
    const pctEst = filled === SUBJS.length && window.KRLiseHedef?.estimatePercentile ? window.KRLiseHedef.estimatePercentile(netR) : null;
    const parts = [`Toplam Deneme Neti: ${netR} / 90`];
    if (pctEst !== null) parts.push(`Tahmini LGS Dilimi: ~%${pctEst}`);
    if (kritik.length) parts.push(`Kritik: ${kritik.join(', ')}`);
    if (gelistirmeli.length) parts.push(`Geliştirmeli: ${gelistirmeli.join(', ')}`);
    if (filled < SUBJS.length) parts.push(filled + '/6 ders girildi');
    else if (!kritik.length && !gelistirmeli.length) parts.push('Tüm dersler güçlü bantta (Koruma / Hızlanma)');
    sumEl.textContent = parts.join(' · ');
  }

  function mountPanels() {
    const yaziliPanel = document.getElementById('yazili-panel');
    if (!yaziliPanel || document.getElementById('kr-deneme-panel')) return;

    // 1. Veli Kayıtlarından Öğrenci Seç & Düzenle Köprüsü
    const bridge = document.createElement('div');
    bridge.className = 'smart-panel';
    bridge.id = 'kr-veli-bridge-panel';
    bridge.style.borderColor = '#0284c7';
    bridge.innerHTML = `
      <div class="smart-panel-head">
        <h3>🔗 Veli Kayıtlarından Öğrenci Seç &amp; Notları Düzenle</h3>
        <div class="mini-actions">
          <button type="button" class="mini-btn" id="kr-vb-save" style="background:#0284c7;color:#fff;border-color:#0284c7">✏️ Değişiklikleri Kaydet</button>
          <a href="profesyonel-egitim-koclugu.html#veli-kayitlari" class="mini-btn" style="text-decoration:none">Veli Kayıtlarını Aç →</a>
        </div>
      </div>
      <p class="smart-panel-sub">Koçluk Pro'ya aktardığınız veli kayıtlarından öğrenci seçtiğinizde <strong>yazılı notları ve son deneme netleri</strong> otomatik dolar; düzenleyip kaydedebilirsiniz.</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
        <select id="kr-vb-select" style="flex:1;min-width:240px;padding:9px 12px;border-radius:10px;border:1px solid #94a3b8;font-size:.94rem"></select>
        <span id="kr-vb-msg" role="status" style="font-size:.86rem;font-weight:700;color:#0369a1"></span>
      </div>`;
    yaziliPanel.before(bridge);

    // 2. Son LGS Deneme Sonuçları Paneli
    const dPanel = document.createElement('div');
    dPanel.className = 'smart-panel';
    dPanel.id = 'kr-deneme-panel';
    dPanel.innerHTML = `
      <div class="smart-panel-head">
        <h3>📝 Son LGS Deneme Sonuçları (Net) — Otomatik Geliştirmeli / Kritik Analizi</h3>
        <div class="mini-actions">
          <button type="button" class="mini-btn" id="kr-dn-sample">Örnek Deneme Doldur</button>
          <button type="button" class="mini-btn" id="kr-dn-clear">Denemeyi Temizle</button>
        </div>
      </div>
      <p class="smart-panel-sub">Ders bazlı netleri girin: <strong>&lt;%55 Kritik</strong>, <strong>%55–74 Geliştirmeli</strong>, <strong>%75–84 Destekle</strong>, <strong>%85+ Koruma</strong> olarak otomatik etiketlenir.</p>
      <div class="grades-grid">${SUBJS.map((s, i) => `
        <div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:10px">
          <label for="kr-dn-${i}" style="display:block;font-weight:700;font-size:.86rem;margin-bottom:5px">${s.name} <small style="color:#64748b">(Max ${s.max})</small></label>
          <input id="kr-dn-${i}" type="number" step="any" min="${minNet(s.max)}" max="${s.max}" placeholder="${minNet(s.max)} … ${s.max}" style="width:100%;padding:7px 9px;border:1px solid #cbd5e1;border-radius:8px;font-size:.94rem">
          <div id="kr-dn-b-${i}" style="margin-top:6px;padding:3px 8px;border-radius:999px;font-size:.76rem;font-weight:700;display:inline-block">Net girilmedi</div>
        </div>`).join('')}
      </div>
      <p id="kr-deneme-summary" style="margin:10px 0 0;font-size:12.8px;font-weight:700;color:#481332;max-width:none"></p>`;
    yaziliPanel.after(dPanel);

    // Populate student selector
    function refreshSelect(keepCode = '') {
      const sel = document.getElementById('kr-vb-select');
      let db;
      try { db = loadDb(); } catch { msg.textContent = '⚠️ Kayıtlar okunamadı.'; return; }
      const list = Object.values(db).filter(x => typeof x?.code === 'string').sort((a, b) => String(a.cls || '').localeCompare(b.cls || '', 'tr', { numeric: true }) || (a.code || '').localeCompare(b.code || '', 'tr'));
      sel.innerHTML = `<option value="">— Listeden Öğrenci Seç (${list.length} aktarılan öğrenci) —</option>`
        + list.map(x => `<option value="${esc(x.code)}" ${x.code === keepCode ? 'selected' : ''}>${esc(x.cls)} · ${esc(x.code)}${x.target ? ' · ' + esc(x.target) : ''}</option>`).join('');
    }
    const sel = byId('kr-vb-select'), msg = byId('kr-vb-msg');
    const exam = byId('cExam'), student = byId('cStudent');
    const controlled = ['kr-dn-sample', 'kr-dn-clear', 'fillSampleGradesBtn','clearGradesBtn', 'cExam','cStudent','cBranch'];
    let active = null;
    refreshSelect();

    const scope=window.krPlanScope||'';
    const netKey=scope?'kr_study_v2_nets:'+scope:'kapsarota_draft_nets';
    function saveNets(){
      localStorage.setItem(netKey,JSON.stringify(SUBJS.map((_,i)=>byId('kr-dn-'+i).value)));
    }
    sel.onchange = () => {
      if(sel.value&&localStorage.getItem('kr_study_v2_plan:'+sel.value.toUpperCase())&&sessionStorage.getItem('kr.plan.source')===null&&!confirm('Bu öğrencinin planındaki notlar veli kaydıyla değiştirilsin mi?')){sel.value=active?.code||'';return}
      if(window.krSwitchPlan&&sel.value.toUpperCase()!==scope)return window.krSwitchPlan(sel.value,sel.value);
      if(!sel.value)return;
      const code = sel.value;
      active = null;
      msg.textContent = '';
      let rec;
      if (code) {
        try { rec = loadDb()[code]; } catch {}
        if (rec?.code !== code || (exam && exam.value !== 'LGS')) {
          msg.textContent = '⚠️ LGS planını ve öğrenci kaydını kontrol edin.';
          sel.value = '';
          if (exam && exam.value !== 'LGS') return;
          rec = null;
        }
      }
      controlled.forEach(id => { if (byId(id)) byId(id).disabled = !!rec; });
      if (student) student.value = rec?.code || '';
      if (byId('cBranch')) byId('cBranch').value = rec?.cls || '';
      const last = rec?.exams?.at?.(-1);
      const fields = SUBJS.map((s, i) => {
        const grade = getGradeInputFor(s.name), net = byId('kr-dn-' + i);
        const row = rec?.grades?.find?.(g => g?.subject === s.name);
        const vals = Array.isArray(row?.values) ? row.values.filter(x => x != null && x !== '').map(Number) : [];
        const multi = vals.length > 1;
        const avg = multi ? Math.round(vals.reduce((a,b) => a+b,0)/vals.length) : vals[0] ?? '';
        if (grade) {
          grade.value = avg;
          grade.readOnly = multi;
          grade.title = multi ? 'Yazılı ortalaması yalnızca okunabilir.' : '';
          grade.dispatchEvent(new Event('input', { bubbles: true }));
        }
        const part = last?.parts?.find?.(p => p?.subject === s.name);
        net.value = part?.net ?? '';
        net.readOnly = !!last && (!last.parts?.length || last.parts.some(p => p?.d != null || p?.y != null || p?.b != null));
        net.title = net.readOnly ? 'Ayrıntılı veya yalnız toplam içeren denemeyi veli kaydında düzenleyin.' : '';
        return { grade, net, multi, oldGrade: String(avg), oldNet: String(net.value) };
      });
      if (student) student.dispatchEvent(new Event('input', { bubbles: true }));
      updateDenemeSummary();
      if (!rec) return;
      saveNets();
      active = { code, fields, snapshot: JSON.stringify(rec) };
      msg.textContent = code + ' yüklendi. Plan türünü değiştirmek için öğrenci seçimini kaldırın.';
      if (fields.some(f => f.multi || f.net.readOnly)) {
        msg.textContent += ' Yazılı ortalamaları ve ayrıntılı deneme sonuçları salt okunur.';
      }
    };

    byId('kr-vb-save').onclick = () => {
      const warn = text => { msg.textContent = '⚠️ ' + text; };
      const code = sel.value;
      if (!code || active?.code !== code || (student && student.value !== code) || (exam && exam.value !== 'LGS')) {
        return warn('LGS planında öğrenciyi yeniden seçin.');
      }
      try {
        const db = loadDb(), rec = db[code];
        if (JSON.stringify(rec) !== active.snapshot) return warn('Kayıt değişti. Öğrenciyi yeniden seçin.');
        let changed = false, netsChanged = false;
        let last = rec.exams?.at(-1);
        for (const [i, s] of SUBJS.entries()) {
          const f = active.fields[i];
          if (!f.grade || f.grade !== getGradeInputFor(s.name)) return warn('Plan değişti. Öğrenciyi yeniden seçin.');
          const grade = readNumber(f.grade, 0, 100), net = readNumber(f.net, minNet(s.max), s.max);
          if (Number.isNaN(grade) || Number.isNaN(net)) return warn(s.name + ' için not veya net geçersiz.');
          if (String(f.grade.value) !== f.oldGrade) {
            if (f.multi || grade === null) return warn('Ortalama değişikliği veya silme için veli kaydını açın.');
            rec.grades ??= [];
            let row = rec.grades.find(g => g.subject === s.name);
            if (!row) {
              row = { subject: s.name, values: Array(6).fill(null) };
              rec.grades.push(row);
            }
            if (!Array.isArray(row.values)) throw Error();
            const index = row.values.findIndex(v => v != null && v !== '');
            row.values[Math.max(0, index)] = grade;
            changed = true;
          }
          if (String(f.net.value) !== f.oldNet) {
            if (f.net.readOnly || net === null) return warn('Deneme ayrıntılarını değiştirmek veya silmek için veli kaydını açın.');
            if (!last) {
              last = { name: 'Düzenlenen Deneme', date: new Date().toISOString().slice(0,10), parts: [] };
              (rec.exams ??= []).push(last);
            }
            const part = last.parts.find(p => p.subject === s.name);
            if (part) part.net = net;
            else last.parts.push({ subject: s.name, net, total: s.max });
            netsChanged = true;
          }
        }
        if (!changed && !netsChanged) { msg.textContent = 'Değişiklik yok.'; return; }
        if (netsChanged) {
          if (new Set(last.parts.map(p => p.subject)).size !== last.parts.length ||
              last.parts.some(p => !SUBJS.some(s => s.name === p.subject && Number.isFinite(p.net) && p.net >= minNet(s.max) && p.net <= s.max))) {
            return warn('Deneme derslerini veli kaydında kontrol edin.');
          }
          last.net = Math.round(last.parts.reduce((sum,p) => sum + p.net, 0)*100)/100;
        }
        rec.updatedAt = new Date().toISOString();
        const text = JSON.stringify(db);
        localStorage.setItem(STORE_KEY, text);
        if (localStorage.getItem(STORE_KEY) !== text) throw Error();
        active.snapshot = JSON.stringify(rec);
        active.fields.forEach(f => { f.oldGrade = String(f.grade.value); f.oldNet = String(f.net.value); });
        msg.textContent = code + ' için değişiklikler kaydedildi.';
      } catch {
        warn('Kayıt doğrulanamadı. Tarayıcı depolamasını ve veli kaydını kontrol edin.');
      }
    };

    SUBJS.forEach((_, i) => {
      document.getElementById('kr-dn-' + i).addEventListener('input', ()=>{saveNets();updateDenemeSummary()});
    });
    document.getElementById('kr-dn-sample').onclick = () => {
      SUBJS.forEach((s, i) => { document.getElementById('kr-dn-' + i).value = s.sample; });
      saveNets();updateDenemeSummary();
    };
    document.getElementById('kr-dn-clear').onclick = () => {
      SUBJS.forEach((_, i) => { document.getElementById('kr-dn-' + i).value = ''; });
      saveNets();updateDenemeSummary();
    };

    const nets=JSON.parse(localStorage.getItem(netKey)||'[]');
    SUBJS.forEach((_,i)=>byId('kr-dn-'+i).value=nets[i]??'');
    const source=sessionStorage.getItem('kr.plan.source');
    if(source&&source.toUpperCase()===scope){sel.value=source;if(sel.value)sel.onchange()}
    sessionStorage.removeItem('kr.plan.source');
    const marks=JSON.parse(localStorage.getItem('kr_study_v2_marks:'+scope)||'null');
    if(scope&&marks?.code===scope){
      const btn=document.createElement('button');btn.type='button';btn.className='mini-btn';
      btn.textContent='Koçluk Pro · '+scope+' yazılı ve netlerini al';
      bridge.prepend(btn);
      btn.onclick=()=>{
        if(active||exam.value!=='LGS'||student.value!==scope||byId('cBranch').value!==marks.className)return msg.textContent='Önce veli seçimini kaldırın, şube ve LGS planını kontrol edin.';
        if(!confirm(scope+' için plan notları ve netleri Koçluk Pro kaydıyla değiştirilsin mi?'))return;
        SUBJS.forEach((s,i)=>{
          const m=marks.marks.find(a=>a[0]===s.name),input=getGradeInputFor(s.name);
          if(!m||!input)return;
          input.value=m[1];input.dispatchEvent(new Event('input',{bubbles:true}));
          byId('kr-dn-'+i).value=m[2];
        });
        saveNets();updateDenemeSummary();msg.textContent='Koçluk Pro notları plana aktarıldı.';
      };
    }
    function showLgs(){byId('kr-deneme-panel').hidden=exam.value!=='LGS';bridge.hidden=exam.value!=='LGS'}
    exam.addEventListener('change',showLgs);showLgs();
    updateDenemeSummary();
  }

  window.addEventListener('DOMContentLoaded', () => {
    setTimeout(mountPanels, 300);
    setTimeout(mountPanels, 1200);
  });
})();
