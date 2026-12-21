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
  const loadDb = () => { try { return JSON.parse(localStorage.getItem(STORE_KEY) || '{}'); } catch { return {}; } };
  const saveDb = db => { try { localStorage.setItem(STORE_KEY, JSON.stringify(db)); } catch {} };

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
      if ((card.textContent || '').includes(subjName)) {
        const inp = card.querySelector('input');
        if (inp) return inp;
      }
    }
    return null;
  }

  function updateDenemeSummary() {
    let totalNet = 0, filled = 0;
    const gelistirmeli = [], kritik = [];
    SUBJS.forEach((s, i) => {
      const inp = document.getElementById('kr-dn-' + i);
      const bdg = document.getElementById('kr-dn-b-' + i);
      if (!inp || !bdg) return;
      const val = inp.value === '' ? null : Math.max(0, Math.min(s.max, Number(inp.value)));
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
    if (!filled) {
      sumEl.textContent = 'Deneme netlerini girdiğinizde toplam net, tahmini LGS yüzdelik dilimi ve geliştirmeli dersler otomatik hesaplanır.';
      return;
    }
    const netR = Math.round(totalNet * 100) / 100;
    const pctEst = window.KRLiseHedef?.estimatePercentile ? window.KRLiseHedef.estimatePercentile(netR) : null;
    const parts = [`Toplam Deneme Neti: ${netR} / 90`];
    if (pctEst !== null) parts.push(`Tahmini LGS Dilimi: ~%${pctEst}`);
    if (kritik.length) parts.push(`Kritik: ${kritik.join(', ')}`);
    if (gelistirmeli.length) parts.push(`Geliştirmeli: ${gelistirmeli.join(', ')}`);
    if (!kritik.length && !gelistirmeli.length) parts.push('Tüm dersler güçlü bantta (Koruma / Hızlanma)');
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
        <span id="kr-vb-msg" style="font-size:.86rem;font-weight:700;color:#0369a1"></span>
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
          <input id="kr-dn-${i}" type="number" step="0.25" min="0" max="${s.max}" placeholder="0–${s.max}" style="width:100%;padding:7px 9px;border:1px solid #cbd5e1;border-radius:8px;font-size:.94rem">
          <div id="kr-dn-b-${i}" style="margin-top:6px;padding:3px 8px;border-radius:999px;font-size:.76rem;font-weight:700;display:inline-block">Net girilmedi</div>
        </div>`).join('')}
      </div>
      <p id="kr-deneme-summary" style="margin:10px 0 0;font-size:12.8px;font-weight:700;color:#481332;max-width:none"></p>`;
    yaziliPanel.after(dPanel);

    // Populate student selector
    function refreshSelect(keepCode = '') {
      const sel = document.getElementById('kr-vb-select');
      const db = loadDb();
      const list = Object.values(db).sort((a, b) => (a.cls || '').localeCompare(b.cls || '', 'tr', { numeric: true }) || (a.code || '').localeCompare(b.code || '', 'tr'));
      sel.innerHTML = `<option value="">— Listeden Öğrenci Seç (${list.length} aktarılan öğrenci) —</option>`
        + list.map(x => `<option value="${esc(x.code)}" ${x.code === keepCode ? 'selected' : ''}>${esc(x.cls)} · ${esc(x.code)}${x.target ? ' · ' + esc(x.target) : ''}</option>`).join('');
    }
    refreshSelect();

    document.getElementById('kr-vb-select').onchange = e => {
      const code = e.target.value;
      const msg = document.getElementById('kr-vb-msg');
      if (!code) { msg.textContent = ''; return; }
      const rec = loadDb()[code];
      if (!rec) return;

      // Fill written grades
      (rec.grades || []).forEach(g => {
        const vals = (g.values || []).filter(x => x !== null && Number.isFinite(Number(x))).map(Number);
        if (!vals.length) return;
        const avg = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
        const inp = getGradeInputFor(g.subject);
        if (inp) { inp.value = avg; inp.dispatchEvent(new Event('input', { bubbles: true })); }
      });

      // Fill latest mock exam nets
      const lastExam = (rec.exams || []).at(-1);
      SUBJS.forEach((s, i) => {
        const inp = document.getElementById('kr-dn-' + i);
        const p = lastExam?.parts?.find(x => x.subject === s.name);
        if (inp) inp.value = p ? p.net : '';
      });
      updateDenemeSummary();
      msg.textContent = `✅ ${rec.cls} · ${rec.code} yüklendi (düzenleyip kaydedebilirsiniz).`;
    };

    document.getElementById('kr-vb-save').onclick = () => {
      const code = document.getElementById('kr-vb-select').value;
      const msg = document.getElementById('kr-vb-msg');
      if (!code) { msg.textContent = '⚠️ Önce listeden bir öğrenci seçin.'; return; }
      const db = loadDb();
      const rec = db[code];
      if (!rec) return;

      // Save edited written grades
      rec.grades = SUBJS.map(s => {
        const inp = getGradeInputFor(s.name);
        const v = inp && inp.value !== '' ? Number(inp.value) : null;
        return { subject: s.name, values: [v, null, null, null, null, null] };
      }).filter(g => g.values[0] !== null);

      // Save edited mock exam nets into latest exam
      const parts = [];
      let sumNet = 0;
      SUBJS.forEach((s, i) => {
        const inp = document.getElementById('kr-dn-' + i);
        const v = inp && inp.value !== '' ? Number(inp.value) : null;
        if (v !== null && Number.isFinite(v)) {
          parts.push({ subject: s.name, net: v, total: s.max });
          sumNet += v;
        }
      });
      if (parts.length) {
        if (!Array.isArray(rec.exams)) rec.exams = [];
        const todayStr = new Date().toISOString().slice(0, 10);
        const editedExam = { name: 'Düzenlenen Deneme', date: todayStr, net: Math.round(sumNet * 100) / 100, parts };
        if (rec.exams.length) rec.exams[rec.exams.length - 1] = { ...rec.exams[rec.exams.length - 1], net: editedExam.net, parts };
        else rec.exams.push(editedExam);
      }
      rec.updatedAt = new Date().toISOString();
      db[code] = rec;
      saveDb(db);
      msg.textContent = `💾 ${rec.code} için düzenlenen yazılı ve deneme notları kaydedildi!`;
    };

    SUBJS.forEach((_, i) => {
      document.getElementById('kr-dn-' + i).addEventListener('input', updateDenemeSummary);
    });
    document.getElementById('kr-dn-sample').onclick = () => {
      SUBJS.forEach((s, i) => { document.getElementById('kr-dn-' + i).value = s.sample; });
      updateDenemeSummary();
    };
    document.getElementById('kr-dn-clear').onclick = () => {
      SUBJS.forEach((_, i) => { document.getElementById('kr-dn-' + i).value = ''; });
      updateDenemeSummary();
    };

    updateDenemeSummary();
  }

  window.addEventListener('DOMContentLoaded', () => {
    setTimeout(mountPanels, 300);
    setTimeout(mountPanels, 1200);
  });
})();
