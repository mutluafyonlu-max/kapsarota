/* KapsaRota Öğrenci Koçluk Paneli — Çekirdek Veri, KVKK Maskeleme, Ders Programı & Tanısal Sınav Motoru */
(function (global) {
  'use strict';

  const STORE_KEY = 'kapsarota_kocluk_kokpit_v1';
  const DAYS = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];

  /**
   * @typedef {Object} Student
   * @property {string} id
   * @property {string} code - Anonim öğrenci kodu (KVKK)
   * @property {string} branch - Sınıf / Şube (ör. 8/A)
   * @property {string} grade - Kademe (6,7,8,10,11,12)
   * @property {string} target - Hedef okul/bölüm
   * @property {Array<{date:string,label:string,net:number,score:number,bySubject:Object}>} trialHistory
   * @property {Object<string, number>} outcomeMastery - outcomeCode -> % (0-100)
   * @property {Array<{questionId:string,outcomeCode:string,subject:string,stem:string,wrongChoice:string,correctChoice:string,explanation:string,date:string,resolved:boolean}>} errorBook
   * @property {Array<string>} spiralQueue - Sonraki haftaya aktarılan tekrar kazanım kodları
   */

  // === KVKK & PII SANITIZER (Client-Side Strict Masking) ===
  function maskTcKimlik(text) {
    return String(text == null ? '' : text)
      .replace(/\b[1-9]\d{10}\b/g, '[TC-MASKELENDİ]')
      .replace(/\b0?5\d{2}[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}\b/g, '[TEL-MASKELENDİ]')
      .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[EPOSTA-MASKELENDİ]');
  }

  function sanitizeStudentCode(raw, fallbackIdx) {
    const cleaned = maskTcKimlik(raw).trim();
    if (!cleaned || cleaned.includes('[TC-MASKELENDİ]')) {
      return 'ÖĞR-' + String(fallbackIdx).padStart(3, '0');
    }
    return cleaned.slice(0, 36);
  }

  function normTr(s) {
    return String(s || '')
      .replace(/İ/g, 'i').replace(/I/g, 'i')
      .toLocaleLowerCase('tr-TR')
      .replace(/\u0307/g, '')
      .replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u')
      .replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c');
  }

  function escHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, m => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  function todayIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function todayWeekdayIdx() {
    const js = new Date().getDay(); // 0=Sun..6=Sat
    return js === 0 ? 6 : js - 1;   // 0=Mon..6=Sun
  }

  // === CLIENT-SIDE MULTI-FORMAT PARSERS (XLSX / DOCX / CSV / TSV / PDF) ===
  async function inflateBytes(u8, format) {
    const ds = new DecompressionStream(format);
    const w = ds.writable.getWriter();
    w.write(u8);
    w.close();
    return new Uint8Array(await new Response(ds.readable).arrayBuffer());
  }

  async function readZipEntries(ab) {
    const u8 = new Uint8Array(ab);
    const dv = new DataView(ab);
    let eocd = -1;
    for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65558); i--) {
      if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error('Geçerli ZIP (XLSX/DOCX) yapısı bulunamadı.');
    const cdSize = dv.getUint32(eocd + 12, true);
    const cdOff = dv.getUint32(eocd + 16, true);
    const dec = new TextDecoder('utf-8');
    const files = {};
    let ptr = cdOff;
    while (ptr < cdOff + cdSize) {
      if (dv.getUint32(ptr, true) !== 0x02014b50) break;
      const compMethod = dv.getUint16(ptr + 10, true);
      const compSize = dv.getUint32(ptr + 20, true);
      const nameLen = dv.getUint16(ptr + 28, true);
      const extraLen = dv.getUint16(ptr + 30, true);
      const commLen = dv.getUint16(ptr + 32, true);
      const lfhOff = dv.getUint32(ptr + 42, true);
      const name = dec.decode(u8.subarray(ptr + 46, ptr + 46 + nameLen));
      ptr += 46 + nameLen + extraLen + commLen;
      if (name.endsWith('/')) continue;
      const lNameLen = dv.getUint16(lfhOff + 26, true);
      const lExtraLen = dv.getUint16(lfhOff + 28, true);
      const dataStart = lfhOff + 30 + lNameLen + lExtraLen;
      files[name] = { compMethod, raw: u8.subarray(dataStart, dataStart + compSize) };
    }
    return {
      async text(path) {
        const f = files[path];
        if (!f) return null;
        const out = f.compMethod === 8 ? await inflateBytes(f.raw, 'deflate-raw') : f.raw;
        return new TextDecoder('utf-8').decode(out);
      },
      keys: () => Object.keys(files)
    };
  }

  function decodeSmartText(ab) {
    const u8 = new Uint8Array(ab);
    let txt = new TextDecoder('utf-8', { fatal: false }).decode(u8);
    if ((txt.match(/\uFFFD/g) || []).length > 0) {
      try {
        const tr = new TextDecoder('windows-1254', { fatal: false }).decode(u8);
        if ((tr.match(/\uFFFD/g) || []).length <= (txt.match(/\uFFFD/g) || []).length) txt = tr;
      } catch (_) {}
    }
    return txt.replace(/^\uFEFF/, '');
  }

  function parseDelimitedText(text) {
    const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n').map(l => l.trim()).filter(Boolean);
    if (!lines.length) return [];
    const sample = lines.slice(0, 10).join('\n');
    const c = { ';': (sample.match(/;/g) || []).length, '\t': (sample.match(/\t/g) || []).length, ',': (sample.match(/,/g) || []).length };
    const sep = c['\t'] >= c[';'] && c['\t'] > 0 ? '\t' : (c[';'] > 0 ? ';' : ',');
    return lines.map(line => line.split(sep).map(x => maskTcKimlik(x.replace(/^"|"$/g, '').trim()))).filter(r => r.length >= 2);
  }

  async function parseXlsxRows(ab) {
    const zip = await readZipEntries(ab);
    const ssXml = await zip.text('xl/sharedStrings.xml');
    const shared = [];
    if (ssXml) {
      const doc = new DOMParser().parseFromString(ssXml, 'application/xml');
      Array.from(doc.getElementsByTagName('si')).forEach(si => {
        shared.push(Array.from(si.getElementsByTagName('t')).map(t => t.textContent || '').join(''));
      });
    }
    const sheetPath = zip.keys().find(k => /^xl\/worksheets\/sheet1\.xml$/i.test(k)) || zip.keys().find(k => /^xl\/worksheets\/sheet\d+\.xml$/i.test(k));
    if (!sheetPath) throw new Error('Excel çalışma sayfası bulunamadı.');
    const shXml = await zip.text(sheetPath);
    const sdoc = new DOMParser().parseFromString(shXml, 'application/xml');
    const colToIdx = ref => {
      const m = /^([A-Z]+)/i.exec(ref || '');
      if (!m) return -1;
      let idx = 0;
      for (const ch of m[1].toUpperCase()) idx = idx * 26 + (ch.charCodeAt(0) - 64);
      return idx - 1;
    };
    const rows = [];
    Array.from(sdoc.getElementsByTagName('row')).forEach(r => {
      const arr = [];
      Array.from(r.getElementsByTagName('c')).forEach(c => {
        const idx = colToIdx(c.getAttribute('r'));
        const t = c.getAttribute('t');
        let val = '';
        if (t === 's') {
          const v = c.getElementsByTagName('v')[0];
          val = v ? (shared[Number(v.textContent)] || '') : '';
        } else if (t === 'inlineStr') {
          val = Array.from(c.getElementsByTagName('t')).map(x => x.textContent || '').join('');
        } else {
          const v = c.getElementsByTagName('v')[0];
          val = v ? v.textContent : '';
        }
        const pos = idx >= 0 ? idx : arr.length;
        arr[pos] = maskTcKimlik(String(val).trim());
      });
      if (arr.some(Boolean)) rows.push(arr);
    });
    return rows;
  }

  async function parseDocxRows(ab) {
    const zip = await readZipEntries(ab);
    const xml = await zip.text('word/document.xml');
    if (!xml) throw new Error('DOCX içeriği okunamadı.');
    const doc = new DOMParser().parseFromString(xml, 'application/xml');
    const rows = [];
    Array.from(doc.getElementsByTagNameNS('*', 'tr')).forEach(tr => {
      const cells = Array.from(tr.getElementsByTagNameNS('*', 'tc')).map(tc =>
        maskTcKimlik(Array.from(tc.getElementsByTagNameNS('*', 't')).map(t => t.textContent || '').join('').trim())
      );
      if (cells.some(Boolean)) rows.push(cells);
    });
    return rows;
  }

  async function parsePdfRows(ab) {
    const u8 = new Uint8Array(ab);
    const latin = new TextDecoder('latin1').decode(u8);
    const lines = [];
    const extract = s => {
      const re = /\(([^()\\]*(?:\\.[^()\\]*)*)\)\s*Tj/g;
      let m, cur = '';
      while ((m = re.exec(s)) !== null) {
        const tok = m[1].replace(/\\([()\\])/g, '$1');
        cur += tok + '  ';
        if (cur.length > 90) { lines.push(cur.trim()); cur = ''; }
      }
      if (cur.trim()) lines.push(cur.trim());
    };
    extract(latin);
    if (!lines.length) throw new Error('Taranmış (metin katmansız) PDF tespit edildi. Lütfen .xlsx veya .csv yükleyin.');
    return parseDelimitedText(lines.join('\n'));
  }

  async function parseAnyTableFile(file) {
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    const ab = await file.arrayBuffer();
    if (ext === 'xlsx') return parseXlsxRows(ab);
    if (ext === 'docx') return parseDocxRows(ab);
    if (ext === 'pdf') return parsePdfRows(ab);
    if (ext === 'csv' || ext === 'tsv' || ext === 'txt') return parseDelimitedText(decodeSmartText(ab));
    throw new Error(`Desteklenmeyen dosya türü (.${ext}). .xlsx, .csv, .tsv, .docx veya metin katmanlı .pdf seçin.`);
  }

  // === BULK EXAM IMPORT (MAPS TO STUDENTS + MASKS PII) ===
  function mapRowsToBulkExam(rawRows, examLabel) {
    if (!rawRows || rawRows.length < 2) return { imported: [], maskedCount: 0 };
    const headers = rawRows[0].map(normTr);
    const find = re => headers.findIndex(h => re.test(h));
    const cCode = Math.max(0, find(/(kod|no$|ogrenci|rumuz|ad)/));
    const cBranch = find(/(sube|sinif)/);
    const cMat = find(/mat/);
    const cTrk = find(/(turkce|edeb)/);
    const cFen = find(/(fen|fizik)/);
    const cSos = find(/(inkilap|sosyal|tarih)/);
    const cNet = find(/(toplam|net|genel)/);
    const cScore = find(/(puan|skor)/);
    const cTc = find(/(tc|kimlik)/);

    let maskedCount = 0;
    const imported = [];
    for (let i = 1; i < rawRows.length; i++) {
      const r = rawRows[i];
      if (!r || !r.some(Boolean)) continue;
      if (cTc >= 0 && r[cTc]) maskedCount++;
      const joinedRaw = r.join(' ');
      if (joinedRaw.includes('[TC-MASKELENDİ]')) maskedCount++;

      const code = sanitizeStudentCode(r[cCode], i);
      if (/^(toplam|ortalama|sira)/i.test(normTr(code))) continue;
      const branch = cBranch >= 0 && r[cBranch] ? String(r[cBranch]).trim() : '8/A';
      const gm = /^(\d{1,2})/.exec(branch);
      const grade = gm && ALL_GRADES.includes(gm[1]) ? gm[1] : '8';
      const num = idx => {
        if (idx < 0 || r[idx] == null || r[idx] === '') return NaN;
        const v = parseFloat(String(r[idx]).replace(',', '.').replace(/[^\d.-]/g, ''));
        return isNaN(v) ? NaN : v;
      };
      const bySubject = {};
      if (!isNaN(num(cMat))) bySubject['Matematik'] = num(cMat);
      if (!isNaN(num(cTrk))) bySubject['Türkçe'] = num(cTrk);
      if (!isNaN(num(cFen))) bySubject['Fen Bilimleri'] = num(cFen);
      if (!isNaN(num(cSos))) bySubject['İnkılap Tarihi'] = num(cSos);

      const sumSub = Object.values(bySubject).reduce((a, b) => a + b, 0);
      const net = !isNaN(num(cNet)) ? Number(num(cNet).toFixed(2)) : Number((sumSub || 58).toFixed(2));
      const score = !isNaN(num(cScore)) ? Math.round(num(cScore)) : (isAraSinif(grade) ? Math.min(100, Math.round(net)) : Math.min(500, Math.round(220 + net * 3.1)));

      imported.push({
        code,
        branch,
        grade,
        trial: {
          date: todayIso(),
          label: examLabel || (isAraSinif(grade) ? 'Toplu Okul Yazılı / Taraması' : 'Toplu Kurum Denemesi'),
          net,
          score,
          bySubject
        }
      });
    }
    return { imported, maskedCount };
  }

  const ALL_GRADES = ['3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
  function isAraSinif(grade) {
    return ['3', '4', '5', '6', '7', '9', '10', '11'].includes(String(grade || ''));
  }
  function isIlkokul(grade) {
    return ['3', '4'].includes(String(grade || ''));
  }
  function defaultTargetForGrade(grade) {
    const g = String(grade || '8');
    if (g === '3' || g === '4') return 'Okul Başarısı, Düzenli Okuma & 4 İşlem Temeli';
    if (g === '5' || g === '6') return 'Okul Başarısı, Takdir & MEB Ortak Yazılı (85+)';
    if (g === '7') return 'Okul Başarısı (90+) & LGS Temel Kazanımları';
    if (g === '8') return 'Fen Lisesi / Proje Anadolu (LGS Hedefi)';
    if (g === '9' || g === '10') return 'Okul Başarısı, Yüksek OBP (88+) & Yazılı Hazırlığı';
    if (g === '11') return 'Yüksek OBP (90+) & TYT/AYT Temeli';
    return 'YKS Hedefi (TYT–AYT İlk 50.000)';
  }

  function generateBulk600SchoolStudents(baseOutcomes) {
    const branches = ['4/A', '5/A', '6/A', '7/A', '7/B', '8/A', '8/B', '8/C', '8/D', '9/A', '10/A', '11/A', '12/A', '12/B', '8/E'];
    const targetsByGrade = {
      '4': ['İlkokul Okul Başarısı & Okuma Alışkanlığı'],
      '5': ['Ortaokul Okul Başarısı & TYMM Temeli'],
      '6': ['Takdir & MEB Ortak Yazılı (85+)'],
      '7': ['Takdir (90+) & LGS Temeli', 'Okul Başarısı & Yazılı Yükseltme'],
      '8': ['Fen Lisesi (%1–%3)', 'Proje Anadolu (%4–%10)', 'Nitelikli Anadolu'],
      '9': ['Lise Uyum, TYMM & Yüksek OBP (85+)'],
      '10': ['Okul Başarısı & OBP (88+)'],
      '11': ['Yüksek OBP (90+) & TYT Temeli'],
      '12': ['Tıp / İlk 15.000 SAY', 'Mühendislik / İlk 50.000', 'Hukuk / PDR EA']
    };
    const out = [];
    for (let i = 1; i <= 600; i++) {
      const br = branches[(i - 1) % branches.length];
      const gr = br.split('/')[0];
      const ara = isAraSinif(gr);
      const seed = (i * 37) % 100;
      const baseNet = ara
        ? Number((56 + (seed * 0.40)).toFixed(1))
        : Number((38 + (seed * 0.46)).toFixed(1));
      const t1 = Number(Math.max(ara ? 40 : 18, baseNet - 6.5 + ((i % 5) * 1.1)).toFixed(1));
      const t2 = Number(Math.max(ara ? 44 : 20, baseNet - 2.8 + ((i % 4) * 0.8)).toFixed(1));
      const t3 = baseNet;
      const matN = Number((Math.min(20, Math.max(3, t3 * 0.21 - ((i % 7) * 0.5)))).toFixed(1));
      const fenN = Number((Math.min(20, Math.max(4, t3 * 0.23))).toFixed(1));
      const trkN = Number((Math.min(20, Math.max(6, t3 * 0.25))).toFixed(1));
      const inkN = Number((Math.min(10, Math.max(2, t3 * 0.11))).toFixed(1));

      const mastery = {};
      (baseOutcomes || []).filter(o => o.grade === gr).forEach((o, idx) => {
        const m = Math.max(28, Math.min(96, Math.round(40 + ((seed + idx * 17) % 58))));
        mastery[o.code] = m;
      });

      const tList = targetsByGrade[gr] || [defaultTargetForGrade(gr)];
      out.push({
        id: 'stu_600_' + i,
        code: `${br.replace('/', '')}-${String(i).padStart(3, '0')}`,
        branch: br,
        grade: gr,
        target: tList[i % tList.length],
        trialHistory: [
          { date: '2026-10-12', label: ara ? '1. Yazılı/Tarama' : 'Deneme-1', net: t1, score: ara ? Math.round(t1) : Math.min(500, Math.round(215 + t1 * 3.1)), bySubject: { Matematik: Math.max(2, matN - 1.5), Türkçe: trkN - 1, Fen: fenN - 1 } },
          { date: '2026-11-09', label: ara ? '2. Yazılı/Tarama' : 'Deneme-2', net: t2, score: ara ? Math.round(t2) : Math.min(500, Math.round(215 + t2 * 3.1)), bySubject: { Matematik: Math.max(2, matN - 0.6), Türkçe: trkN - 0.5, Fen: fenN } },
          { date: '2026-12-04', label: ara ? '3. Tarama Ort.' : 'Deneme-3', net: t3, score: ara ? Math.round(t3) : Math.min(500, Math.round(215 + t3 * 3.1)), bySubject: { Matematik: matN, Türkçe: trkN, Fen: fenN, 'İnkılap Tarihi': inkN } }
        ],
        outcomeMastery: mastery,
        errorBook: [],
        spiralQueue: Object.entries(mastery).filter(([, v]) => v < 55).map(([k]) => k).slice(0, 3)
      });
    }
    return out;
  }

  // === SCHEDULE & DAILY RHYTHM ENGINE ===
  function buildDailyRhythm(scheduleSlots, student, outcomes, dayIdx) {
    const idx = typeof dayIdx === 'number' ? dayIdx : todayWeekdayIdx();
    const gr = String(student?.grade || '8');
    const ilkokul = isIlkokul(gr);
    const ara = isAraSinif(gr);
    const todaySlots = (scheduleSlots || []).filter(s => Number(s.day) === idx);
    const schoolSlots = todaySlots.filter(s => s.slotType === 'okul');
    const etutSlots = todaySlots.filter(s => s.slotType === 'etut');
    const selfSlots = todaySlots.filter(s => s.slotType === 'bireysel');

    const spiralCodes = (student && Array.isArray(student.spiralQueue)) ? student.spiralQueue : [];
    const spiralOutcome = outcomes.find(o => spiralCodes.includes(o.code))
      || outcomes.find(o => o.grade === gr && (student?.outcomeMastery?.[o.code] ?? 100) < 60);

    const tasks = [];
    schoolSlots.forEach(sl => {
      const oc = outcomes.find(o => o.code === sl.outcomeCode);
      const taskTitle = ilkokul
        ? `Okulda bugün ${sl.subject} (${sl.unit}) işlendi → 15 dk renkli defter özeti + 8–10 pekiştirme sorusu`
        : ara
          ? `Okulda bugün ${sl.subject} (${sl.unit}) işlendi → 20 dk defter tekrarı + 12 soruluk yazılı hazırlık testi`
          : `Okulda bugün ${sl.subject} (${sl.unit}) işlendi → 20 dk konu özeti + 15 soruluk kazanım testi`;
      tasks.push({
        id: 't_ok_' + sl.id,
        kind: ara ? 'Okul Başarısı · Aynı Gün Tekrar' : 'Aynı Gün Sıcak Tekrar',
        subject: sl.subject,
        outcomeCode: sl.outcomeCode || '',
        title: taskTitle,
        mins: ilkokul ? 25 : 35,
        detail: oc ? `${oc.code}: ${oc.title}` : sl.unit
      });
    });

    if (ilkokul) {
      tasks.push({
        id: 't_read_ilkokul',
        kind: 'Günlük Okuma Rutini (İlkokul)',
        subject: 'Türkçe',
        outcomeCode: gr === '3' ? 'T.3.3.1' : 'T.4.3.2',
        title: '20 dk sesli/sessiz kitap okuma + okuduğunu 3 cümleyle sözlü/yazılı özetleme',
        mins: 20,
        detail: 'Okuduğunu anlama ve kelime dağarcığı gelişimi tüm ders başarısının temelidir.'
      });
    }

    if (spiralOutcome) {
      tasks.push({
        id: 't_spiral_' + spiralOutcome.code,
        kind: ara ? 'Yazılı Öncesi Eksik Kapatma (Sarmal)' : 'Sarmal Tekrar (Önceki Hafta / Zayıf Kazanım)',
        subject: spiralOutcome.subject,
        outcomeCode: spiralOutcome.code,
        title: ilkokul
          ? `${spiralOutcome.subject} (${spiralOutcome.unit}) — 6 soruluk pekiştirme + yanlışları birlikte inceleme`
          : `${spiralOutcome.subject} (${spiralOutcome.unit}) — 10 soruluk sarmal tekrar + Hata Defteri kontrolü`,
        mins: ilkokul ? 15 : 25,
        detail: `${spiralOutcome.code}: ${spiralOutcome.title}`
      });
    }

    if (!tasks.length) {
      selfSlots.concat(etutSlots).forEach(sl => {
        tasks.push({
          id: 't_self_' + sl.id,
          kind: sl.slotType === 'etut' ? 'Etüt / Kurs Hazırlığı' : 'Bireysel Odak Bloğu',
          subject: sl.subject,
          outcomeCode: sl.outcomeCode || '',
          title: `${sl.subject} — ${sl.unit} (${ilkokul ? '20 dk' : '30 dk'} çalışma + yanlış analizi)`,
          mins: ilkokul ? 25 : 35,
          detail: sl.time || ''
        });
      });
    }

    return { dayName: DAYS[idx], dayIdx: idx, todaySlots, schoolSlots, etutSlots, selfSlots, tasks };
  }

  function computeSubjectProgress(student, outcomes) {
    const grade = student?.grade || '8';
    const rel = outcomes.filter(o => o.grade === grade);
    const bySubj = {};
    rel.forEach(o => {
      if (!bySubj[o.subject]) bySubj[o.subject] = { subject: o.subject, schoolSum: 0, stuSum: 0, count: 0, behindCount: 0, outcomes: [] };
      const st = bySubj[o.subject];
      const stuVal = student?.outcomeMastery?.[o.code] ?? 0;
      const schVal = o.schoolProgress ?? 65;
      st.schoolSum += schVal;
      st.stuSum += stuVal;
      st.count++;
      if (stuVal + 10 < schVal) st.behindCount++;
      const hasVal = student?.outcomeMastery && Object.prototype.hasOwnProperty.call(student.outcomeMastery, o.code);
      st.outcomes.push({ ...o, studentPct: stuVal, status: classifyMastery(hasVal ? stuVal : null) });
    });
    return Object.values(bySubj).map(s => ({
      ...s,
      schoolPct: Math.round(s.schoolSum / Math.max(1, s.count)),
      studentPct: Math.round(s.stuSum / Math.max(1, s.count))
    }));
  }

  function classifyMastery(pct) {
    if (pct === null || pct === undefined || Number.isNaN(Number(pct))) {
      return { key: 'none', label: 'Değerlendirilmedi', cls: 'st-none' };
    }
    const n = Number(pct);
    if (n >= 80) return { key: 'mastered', label: 'Uzmanlaştı', cls: 'st-ok' };
    if (n >= 55) return { key: 'practice', label: 'Pekiştirmeli', cls: 'st-mid' };
    return { key: 'critical', label: 'Kritik Eksik', cls: 'st-crit' };
  }

  // === DIAGNOSTIC EXAM ENGINE ===
  function buildTargetedExam(allQuestions, opts) {
    const { grade, outcomeCodes, difficultyMix, count } = opts;
    let pool = allQuestions.filter(q => {
      if (outcomeCodes && outcomeCodes.length && !outcomeCodes.includes(q.outcomeCode)) return false;
      if (grade && !outcomeCodes?.length && q.grade !== grade) return false;
      return true;
    });
    if (!pool.length) pool = allQuestions.filter(q => q.grade === grade);
    if (!pool.length) pool = [...allQuestions];

    if (difficultyMix && difficultyMix !== 'karma') {
      const filtered = pool.filter(q => normTr(q.difficulty) === normTr(difficultyMix));
      if (filtered.length) pool = filtered;
    }

    const desired = Math.min(Math.max(3, Number(count) || 6), pool.length);
    return {
      id: 'exam_' + Date.now(),
      title: opts.title || `${grade}. Sınıf Kazanım Bazlı Tanısal Sınav`,
      grade,
      durationMins: Math.max(5, Number(opts.durationMins) || desired * 2),
      createdAt: todayIso(),
      questions: pool.slice(0, desired)
    };
  }

  function evaluateExam(exam, answersMap, timeMapSec, outcomes) {
    const byOutcome = {};
    let correct = 0, wrong = 0, blank = 0, totalSec = 0;
    const wrongItems = [];

    exam.questions.forEach((q, idx) => {
      const sel = answersMap[q.id];
      const sec = Number(timeMapSec[q.id] || 45);
      totalSec += sec;
      if (!byOutcome[q.outcomeCode]) {
        const oc = outcomes.find(o => o.code === q.outcomeCode);
        byOutcome[q.outcomeCode] = {
          code: q.outcomeCode,
          subject: q.subject,
          unit: oc ? oc.unit : q.subject,
          title: oc ? oc.title : q.outcomeCode,
          total: 0, correct: 0, wrong: 0, blank: 0, secSum: 0
        };
      }
      const b = byOutcome[q.outcomeCode];
      b.total++;
      b.secSum += sec;

      if (sel === undefined || sel === null || sel === -1) {
        blank++;
        b.blank++;
        wrongItems.push({
          questionId: q.id, outcomeCode: q.outcomeCode, subject: q.subject,
          stem: q.stem, wrongChoice: 'Boş Bırakıldı', correctChoice: q.options[q.answer],
          explanation: q.explanation, date: todayIso(), resolved: false
        });
      } else if (Number(sel) === Number(q.answer)) {
        correct++;
        b.correct++;
      } else {
        wrong++;
        b.wrong++;
        wrongItems.push({
          questionId: q.id, outcomeCode: q.outcomeCode, subject: q.subject,
          stem: q.stem, wrongChoice: q.options[sel] || 'Hatalı', correctChoice: q.options[q.answer],
          explanation: q.explanation, date: todayIso(), resolved: false
        });
      }
    });

    const outcomeReport = Object.values(byOutcome).map(b => {
      const pct = Math.round((b.correct / Math.max(1, b.total)) * 100);
      return {
        ...b,
        pct,
        avgSec: Math.round(b.secSum / Math.max(1, b.total)),
        status: classifyMastery(pct)
      };
    }).sort((a, b) => a.pct - b.pct);

    const net = Number((correct - wrong / 3).toFixed(2));
    const overallPct = Math.round((correct / Math.max(1, exam.questions.length)) * 100);
    const spiralToAdd = outcomeReport.filter(r => r.pct < 80).map(r => r.code);

    return {
      examId: exam.id,
      title: exam.title,
      date: todayIso(),
      total: exam.questions.length,
      correct, wrong, blank, net, overallPct,
      totalSec,
      avgSec: Math.round(totalSec / Math.max(1, exam.questions.length)),
      outcomeReport,
      wrongItems,
      spiralToAdd
    };
  }

  // === INITIAL DEFAULT STATE FACTORY ===
  function createDefaultState(seedData) {
    const outcomes = seedData.outcomes || [];
    const defaultStu = {
      id: 'stu_demo_1',
      code: 'ÖĞR-8A-01',
      branch: '8/A',
      grade: '8',
      target: 'Fen Lisesi (%1–%3 Dilim)',
      trialHistory: [
        { date: '2026-10-10', label: 'LGS Deneme-1', net: 64.3, score: 418, bySubject: { Matematik: 11.3, Türkçe: 16.0, 'Fen Bilimleri': 15.0, 'İnkılap Tarihi': 8.0 } },
        { date: '2026-11-07', label: 'LGS Deneme-2', net: 69.7, score: 436, bySubject: { Matematik: 13.0, Türkçe: 17.0, 'Fen Bilimleri': 16.7, 'İnkılap Tarihi': 9.0 } },
        { date: '2026-12-01', label: 'LGS Deneme-3', net: 74.0, score: 451, bySubject: { Matematik: 14.3, Türkçe: 17.7, 'Fen Bilimleri': 17.3, 'İnkılap Tarihi': 9.3 } }
      ],
      outcomeMastery: {
        'MAT.8.1.2': 52,
        'MAT.8.1.3': 45,
        'MAT.8.2.1': 68,
        'FB.8.2.1': 84,
        'FB.8.3.1': 58,
        'T.8.3.5': 88,
        'T.8.4.2': 72,
        'ITA.8.2.3': 90,
        'ING.8.3.1': 76
      },
      errorBook: [
        {
          questionId: 'q_m8_3', outcomeCode: 'MAT.8.1.2', subject: 'Matematik',
          stem: 'Bir bakteri kültüründe her 20 dakikada bakteri sayısı 2 katına çıkmaktadır. Başlangıçta 8⁴ adet bakteri bulunan ortamda 2 saat sonunda kaç bakteri olur?',
          wrongChoice: 'A) 2¹⁶', correctChoice: 'B) 2¹⁸',
          explanation: '2 saat = 120 dk = 6 dönem → 2⁶ ile çarpılır. 8⁴ = 2¹² olduğundan 2¹² × 2⁶ = 2¹⁸.',
          date: '2026-12-03', resolved: false
        }
      ],
      spiralQueue: ['MAT.8.1.2', 'MAT.8.1.3', 'FB.8.3.1']
    };

    const presetFor = (gr, prefix) => ((seedData.schedulePresets && (seedData.schedulePresets[gr] || seedData.schedulePresets['8'])) || []).map((s, i) => ({
      id: `${prefix}_${i + 1}`,
      ...s
    }));

    const stu4 = {
      id: 'stu_demo_4',
      code: 'ÖĞR-4B-01',
      branch: '4/B',
      grade: '4',
      target: 'İlkokul Okul Başarısı, Düzenli Okuma & 4 İşlem Temeli',
      trialHistory: [
        { date: '2026-10-18', label: '1. Dönem Tarama', net: 78.0, score: 78, bySubject: { Matematik: 75, Türkçe: 82, 'Fen Bilimleri': 77 } },
        { date: '2026-11-15', label: '1. Yazılı Ort.', net: 84.5, score: 85, bySubject: { Matematik: 82, Türkçe: 88, 'Fen Bilimleri': 84 } },
        { date: '2026-12-02', label: '2. Tarama Ort.', net: 89.0, score: 89, bySubject: { Matematik: 86, Türkçe: 92, 'Fen Bilimleri': 89 } }
      ],
      outcomeMastery: { 'MAT.4.1.4': 64, 'T.4.3.2': 86, 'FB.4.2.1': 78 },
      errorBook: [],
      spiralQueue: ['MAT.4.1.4']
    };

    const stu6 = {
      id: 'stu_demo_6',
      code: 'ÖĞR-6A-01',
      branch: '6/A',
      grade: '6',
      target: 'Ortaokul Ara Sınıf · Takdir & MEB Ortak Yazılı (85+)',
      trialHistory: [
        { date: '2026-10-20', label: '1. Ortak Yazılı', net: 74.0, score: 74, bySubject: { Matematik: 68, Türkçe: 80, 'Fen Bilimleri': 74 } },
        { date: '2026-11-18', label: 'Kazanım Tarama', net: 81.0, score: 81, bySubject: { Matematik: 76, Türkçe: 85, 'Fen Bilimleri': 82 } },
        { date: '2026-12-03', label: '2. Yazılı Hazırlık', net: 86.0, score: 86, bySubject: { Matematik: 82, Türkçe: 89, 'Fen Bilimleri': 87 } }
      ],
      outcomeMastery: { 'MAT.6.1.2': 58, 'T.6.3.1': 84, 'FB.6.2.1': 76 },
      errorBook: [],
      spiralQueue: ['MAT.6.1.2']
    };

    const stu9 = {
      id: 'stu_demo_9',
      code: 'ÖĞR-9C-01',
      branch: '9/C',
      grade: '9',
      target: 'Lise Ara Sınıf · TYMM Uyum & Yüksek OBP (88+)',
      trialHistory: [
        { date: '2026-10-25', label: '1. Yazılı Ort.', net: 72.5, score: 73, bySubject: { Matematik: 66, Fizik: 70, 'Türk Dili ve Edebiyatı': 82 } },
        { date: '2026-11-22', label: 'Ünite Taraması', net: 79.0, score: 79, bySubject: { Matematik: 74, Fizik: 78, 'Türk Dili ve Edebiyatı': 85 } },
        { date: '2026-12-05', label: '2. Yazılı Provası', net: 84.0, score: 84, bySubject: { Matematik: 80, Fizik: 82, 'Türk Dili ve Edebiyatı': 90 } }
      ],
      outcomeMastery: { 'MAT.9.1.1': 62, 'EDE.9.1.1': 86, 'FIZ.9.2.1': 54 },
      errorBook: [],
      spiralQueue: ['FIZ.9.2.1', 'MAT.9.1.1']
    };

    const stu12 = {
      id: 'stu_demo_12',
      code: 'ÖĞR-12A-01',
      branch: '12/A',
      grade: '12',
      target: 'YKS Sayısal · İlk 25.000 (Mühendislik / Tıp)',
      trialHistory: [
        { date: '2026-10-14', label: 'TYT Deneme-1', net: 76.5, score: 402, bySubject: { 'TYT/AYT Matematik': 24.5, 'TYT Türkçe': 30.0, 'AYT Fizik': 9.0 } },
        { date: '2026-11-11', label: 'TYT Deneme-2', net: 83.0, score: 425, bySubject: { 'TYT/AYT Matematik': 27.5, 'TYT Türkçe': 32.0, 'AYT Fizik': 10.5 } },
        { date: '2026-12-04', label: 'TYT Deneme-3', net: 88.2, score: 444, bySubject: { 'TYT/AYT Matematik': 29.8, 'TYT Türkçe': 33.5, 'AYT Fizik': 11.4 } }
      ],
      outcomeMastery: { 'MAT.12.1.1': 68, 'TRK.12.1.1': 84, 'FIZ.12.2.1': 56 },
      errorBook: [],
      spiralQueue: ['FIZ.12.2.1']
    };

    return {
      meta: {
        gov: 'T.C. [İL / İLÇE] KAYMAKAMLIĞI',
        school: '[OKUL / KURUM ADI] MÜDÜRLÜĞÜ',
        coach: '[Eğitim Koçu / Okul Psikolojik Danışmanı]',
        year: '2026–2027'
      },
      activeStudentId: defaultStu.id,
      students: [defaultStu, stu4, stu6, stu9, stu12],
      schedulesByStudent: {
        [defaultStu.id]: presetFor('8', 'sl8'),
        [stu4.id]: presetFor('4', 'sl4'),
        [stu6.id]: presetFor('6', 'sl6'),
        [stu9.id]: presetFor('9', 'sl9'),
        [stu12.id]: presetFor('12', 'sl12')
      },
      studyLogsByStudent: {
        [defaultStu.id]: [
          { id: 'log_1', date: '2026-12-06', subject: 'Matematik', questions: 30, correct: 23, wrong: 5, blank: 2, mins: 45, note: 'Üslü ifadelerde bilimsel gösterim hızlandı; negatif üste 2 işlem hatası.' },
          { id: 'log_2', date: '2026-12-07', subject: 'Fen Bilimleri', questions: 25, correct: 21, wrong: 3, blank: 1, mins: 40, note: 'DNA eşlenmesi tamamlandı; basınç grafik soruları tekrar edilecek.' }
        ],
        [stu4.id]: [
          { id: 'log_4_1', date: '2026-12-07', subject: 'Türkçe', questions: 10, correct: 9, wrong: 1, blank: 0, mins: 25, note: '20 dk kitap okuma + 5N1K özeti veli eşliğinde tamamlandı.' }
        ],
        [stu6.id]: [
          { id: 'log_6_1', date: '2026-12-07', subject: 'Matematik', questions: 15, correct: 12, wrong: 2, blank: 1, mins: 30, note: 'Bölünebilme kuralları defter tekrarı yapıldı; 9 ile bölünebilme pekiştirilecek.' }
        ],
        [stu9.id]: [
          { id: 'log_9_1', date: '2026-12-07', subject: 'Fizik', questions: 15, correct: 11, wrong: 3, blank: 1, mins: 35, note: 'Hız-sürat farkı ve grafik yorumlama yazılı hazırlığı yapıldı.' }
        ]
      },
      coachingNotesByStudent: {
        [defaultStu.id]: [
          { id: 'cn_1', date: '2026-12-05', nextMeeting: '2026-12-12', decision: 'Matematik üslü & kareköklü ifadelerde her gün 15 yeni nesil soru + 2 dk turlama kuralı uygulanacak.', parentNote: 'Veli ile akşam 19.30–21.00 ekransız çalışma ortamı konusunda mutabık kalındı.' }
        ],
        [stu4.id]: [
          { id: 'cn_4_1', date: '2026-12-06', nextMeeting: '2026-12-13', decision: 'Her akşam 20 dk sesli/sessiz kitap okuma ve 10 kesir problemi ile düzenli çalışma alışkanlığı desteklenecek.', parentNote: 'Veli ödev sürecinde yalnızca kontrol rolünde kalacak, kıyaslama yapılmayacak.' }
        ],
        [stu6.id]: [
          { id: 'cn_6_1', date: '2026-12-06', nextMeeting: '2026-12-13', decision: 'MEB ortak yazılısı öncesi okulda işlenen dersin aynı gün 20 dk defter tekrarı yapılacak.', parentNote: 'Hafta içi 45 dk düzenli tekrar + hafta sonu 1 konu tarama testi hedefleniyor.' }
        ],
        [stu9.id]: [
          { id: 'cn_9_1', date: '2026-12-06', nextMeeting: '2026-12-13', decision: '9. sınıf OBP hedefi (88+) için Fizik ve Matematik yazılı öncesi kazanım testleri çözülecek.', parentNote: 'Lise uyum ve düzenli not tutma alışkanlığı veli ile paylaşıldı.' }
        ]
      },
      customOutcomes: [],
      customQuestions: [],
      webResources: [],
      lastExamResultByStudent: {}
    };
  }

  function loadState(seedData) {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.students) && parsed.students.length) {
          return parsed;
        }
      }
    } catch (_) {}
    return createDefaultState(seedData);
  }

  function saveState(st) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(st));
    } catch (_) {}
  }

  global.KR_KOCLUK_CORE = {
    DAYS,
    ALL_GRADES,
    STORE_KEY,
    isAraSinif,
    isIlkokul,
    defaultTargetForGrade,
    maskTcKimlik,
    sanitizeStudentCode,
    normTr,
    escHtml,
    todayIso,
    todayWeekdayIdx,
    parseAnyTableFile,
    mapRowsToBulkExam,
    generateBulk600SchoolStudents,
    buildDailyRhythm,
    computeSubjectProgress,
    classifyMastery,
    buildTargetedExam,
    evaluateExam,
    createDefaultState,
    loadState,
    saveState
  };
})(window);
