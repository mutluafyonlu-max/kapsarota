/* KapsaRota 360° PDR & Öğrenci Takip Deposu (kr-pdr-store.js)
 * %100 Tarayıcı İçi (IndexedDB + localStorage fallback) · KVKK Uyumlu
 * Şema: kapsarota_pdr_v1
 */
(function (global) {
  'use strict';

  const DB_NAME = 'kapsarota_pdr_v1';
  const STORE_NAME = 'state';
  const RECORD_KEY = 'main';
  const LS_KEY = 'kapsarota_pdr_v1_fallback';

  function defaultState() {
    return {
      version: 1,
      updatedAt: new Date().toISOString(),
      students: []
    };
  }

  function normTr(s) {
    return String(s || '')
      .toLocaleLowerCase('tr-TR')
      .replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u')
      .replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c')
      .replace(/\s+/g, ' ').trim();
  }

  function normalizeClass(cls) {
    const raw = String(cls || '').trim().toUpperCase();
    const m = raw.match(/(1[0-2]|[1-9])\s*[\/\-\.\s]?\s*([A-ZÇĞİÖŞÜ])/);
    if (m) return m[1] + '/' + m[2];
    return raw || 'Genel';
  }

  function extractGrade(cls) {
    const m = String(cls || '').match(/(1[0-2]|[1-9])/);
    return m ? parseInt(m[1], 10) : 8;
  }

  function makeId(prefix) {
    return (prefix || 'st') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  function openDb() {
    return new Promise((resolve, reject) => {
      if (!global.indexedDB) return reject(new Error('IndexedDB desteklenmiyor'));
      const req = global.indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('IndexedDB açılamadı'));
    });
  }

  async function idbGet() {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(RECORD_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  async function idbSet(val) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(val, RECORD_KEY);
      tx.oncomplete = () => resolve(true);
      tx.onabort = () => reject(tx.error);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function load() {
    try {
      const data = await idbGet();
      if (data && Array.isArray(data.students)) return data;
    } catch (_) {}
    try {
      const raw = global.localStorage.getItem(LS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.students)) return parsed;
      }
    } catch (_) {}
    return defaultState();
  }

  async function save(data) {
    const clean = {
      version: 1,
      updatedAt: new Date().toISOString(),
      students: Array.isArray(data && data.students) ? data.students : []
    };
    try {
      if(global.indexedDB){
        await idbSet(clean);
        if((await idbGet())?.updatedAt!==clean.updatedAt)throw Error('Sürüm uyuşmazlığı');
        try { global.localStorage.removeItem(LS_KEY) } catch {}
      }else{
        const raw=JSON.stringify(clean);
        global.localStorage.setItem(LS_KEY,raw);
        if(global.localStorage.getItem(LS_KEY)!==raw)throw Error('Depolama sorunu');
      }
      global.krWritePending=false;
    }catch(err){
      global.krWritePending=true;
      global.alert('PDR kaydı doğrulanamadı. Sayfadan ayrılmadan depolamayı kontrol edip işlemi yeniden deneyin.');
      throw err;
    }
    if(global.krSyncLoaded)global.dispatchEvent(new Event('kr-sync-change'));
    return clean;
  }

  const scoreNumber = value => typeof value === 'number' && Number.isFinite(value) ? value : null;
  function normalizeAcademicScores(value) {
    const rows = Array.isArray(value) ? value :
      value && typeof value === 'object' ? Object.entries(value).map(([subject, grade]) => ({subject, grade})) : [];
    return rows.slice(0, 40).flatMap(row => {
      if (typeof row?.subject !== 'string' || !row.subject.trim()) return [];
      const out = {subject: row.subject.trim().slice(0, 80)};
      for (const key of ['grade', 'net', 'total', 'goal']) {
        const n = scoreNumber(row[key]);
        if (n !== null) out[key] = n;
      }
      return Object.keys(out).length > 1 ? [out] : [];
    });
  }

  function recordDay(st){
    const rows=normalizeAcademicScores(st.academicScores);
    const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul'}).format(new Date());
    const earlier=(st.scoreDays||[]).filter(e=>e.date!==date);
    st.scoreDays=(rows.length?[...earlier,{date,rows}]:earlier).slice(-366);
  }
  function ensureStudentShape(raw) {
    const className = normalizeClass(raw.className || raw.sinif || 'Genel');
    const grade = Number(raw.grade) || extractGrade(className);
    return {
      id: raw.id || makeId('st'),
      className,
      grade,
      schoolNo: String(raw.schoolNo || raw.okulNo || '').trim(),
      name: String(raw.name || raw.adSoyad || 'İsimsiz Öğrenci').trim(),
      riskLevel: raw.riskLevel || 'clean', // high | med | low | clean
      riskScore: 0,
      reviewedAt: String(raw.reviewedAt||''),
      urgent: raw.urgent===true, urgentAt:String(raw.urgentAt||''),
      followUp: String(raw.followUp||''),
      reportReminder: String(raw.reportReminder||''),
      riskFactors: Array.isArray(raw.riskFactors) ? raw.riskFactors : [],
      pdrNote: String(raw.pdrNote || ''),
      outcomes: raw.outcomes && typeof raw.outcomes === 'object' ? raw.outcomes : {},
      studyPlan: raw.studyPlan || null,
      academicScores: normalizeAcademicScores(raw.academicScores),
      interventions:Array.isArray(raw.interventions)?raw.interventions:[],
      scoreDays:(Array.isArray(raw.scoreDays)?raw.scoreDays:[]).filter(e=>/^20\d\d-\d\d-\d\d$/.test(e?.date)).slice(-366).map(e=>({date:e.date,rows:normalizeAcademicScores(e.rows)})),
      writtenAvg: scoreNumber(raw.writtenAvg),
      examNet: scoreNumber(raw.examNet),
      meetings: Array.isArray(raw.meetings) ? raw.meetings : [],
      createdAt: raw.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }

  function studentMatchKey(className, name) {
    return normTr(normalizeClass(className)) + '::' + (global.KRStudentCode?.read(name)||normTr(name));
  }

  async function upsertStudents(incomingList, opts) {
    const options = opts || {};
    const state = await load();
    const byKey = new Map();
    const byId = new Map();
    state.students.forEach(s => {
      byId.set(s.id, s);
      byKey.set(studentMatchKey(s.className, s.name), s);
    });

    let added = 0;
    let updated = 0;

    (incomingList || []).forEach(item => {
      const shaped = ensureStudentShape(item);
      if (!shaped.name || shaped.name === 'İsimsiz Öğrenci') return;
      const key = studentMatchKey(shaped.className, shaped.name);
      const existing = (item.id && byId.get(item.id)) || byKey.get(key);

      if (existing) {
        if (shaped.schoolNo && !existing.schoolNo) existing.schoolNo = shaped.schoolNo;
        if (options.mergeRisk || shaped.riskFactors.length) {
          const mergedFactors = Array.from(new Set([...(existing.riskFactors || []), ...shaped.riskFactors]));
          existing.riskFactors = mergedFactors;
          // Imported observations cannot assign or supersede a professional decision.
          if(shaped.reviewedAt && !existing.reviewedAt){
            existing.riskLevel=shaped.riskLevel;
            existing.reviewedAt=shaped.reviewedAt;
          }
        }
        if (shaped.pdrNote && !existing.pdrNote) existing.pdrNote = shaped.pdrNote;
        if (options.updateAcademic) {
          existing.academicScores = shaped.academicScores;
          recordDay(existing);
          existing.writtenAvg = shaped.writtenAvg;
          existing.examNet = shaped.examNet;
          if(!options.preserveStudyPlan)existing.studyPlan = null;
        }
        existing.updatedAt = new Date().toISOString();
        updated++;
      } else {
        if(shaped.academicScores.length)recordDay(shaped);
        state.students.push(shaped);
        byId.set(shaped.id, shaped);
        byKey.set(key, shaped);
        added++;
      }
    });

    await save(state);
    return { state, added, updated };
  }

  async function syncFromRiskMap(riskStudents) {
    const mapped = (riskStudents || []).map(s => {
      const factors = Array.isArray(s.factors)
        ? s.factors.map(f => typeof f === 'string' ? f : (f.label || f.id || '')).filter(Boolean)
        : (Array.isArray(s.riskFactors) ? s.riskFactors : []);
      return {
        className: s.className || s.sinif || 'Genel',
        schoolNo: s.schoolNo || '',
        name: s.name || s.adSoyad || '',
        riskLevel:'clean', riskScore:0, riskFactors:factors
      };
    });
    return upsertStudents(mapped, { mergeRisk: true });
  }

  async function updateStudent(id, patch) {
    const state = await load();
    const idx = state.students.findIndex(s => s.id === id);
    if (idx === -1) return null;
    const cur = state.students[idx];
    const next = Object.assign({}, cur, patch, { updatedAt: new Date().toISOString() });
    if (Object.hasOwn(patch, 'academicScores')) {
      next.academicScores=normalizeAcademicScores(patch.academicScores);
      if(!cur.scoreDays?.length||JSON.stringify(next.academicScores)!==JSON.stringify(cur.academicScores))recordDay(next);
    }
    if (patch.className) {
      next.className = normalizeClass(patch.className);
      next.grade = Number(patch.grade) || extractGrade(next.className);
    }
    state.students[idx] = next;
    await save(state);
    return next;
  }

  async function deleteStudent(id) {
    const state = await load();
    state.students = state.students.filter(s => s.id !== id);
    await save(state);
    return state;
  }

  async function addMeeting(studentId, meeting) {
    const state = await load();
    const st = state.students.find(s => s.id === studentId);
    if (!st) return null;
    const rec = {
      id: makeId('mt'),
      type: meeting.type || 'Veli Görüşmesi',
      date: meeting.date || new Date().toISOString().slice(0, 10),
      studentSex:['K','E'].includes(meeting.studentSex)?meeting.studentSex:'',
      adultRole:String(meeting.adultRole||'').trim(),partner:String(meeting.partner||'').trim(),
      category:String(meeting.category||'').trim(),summary:String(meeting.summary||'').trim(),
      toolsUsed:String(meeting.toolsUsed||'').trim(),referral:String(meeting.referral||'').trim(),
      requestBy:String(meeting.requestBy||'').slice(0,60),service:String(meeting.service||'').slice(0,60),
      participant: String(meeting.participant || '').trim(),
      topic: String(meeting.topic || '').trim(),
      decisions: String(meeting.decisions || '').trim(),
      nextDate: String(meeting.nextDate || '').trim(),
      createdAt: new Date().toISOString()
    };
    st.meetings = [rec, ...(st.meetings || [])];
    st.updatedAt = new Date().toISOString();
    await save(state);
    return rec;
  }

  async function deleteMeeting(studentId, meetingId) {
    const state = await load();
    const st = state.students.find(s => s.id === studentId);
    if (!st) return null;
    st.meetings = (st.meetings || []).filter(m => m.id !== meetingId);
    st.updatedAt = new Date().toISOString();
    await save(state);
    return st;
  }

  async function exportJson() {
    const state = await load();
    return JSON.stringify(state, null, 2);
  }

  async function importJson(jsonText) {
    const parsed = JSON.parse(jsonText);
    if (!parsed || !Array.isArray(parsed.students)) {
      throw new Error('Geçersiz KapsaRota PDR yedek dosyası.');
    }
    const clean = {
      version: 1,
      updatedAt: new Date().toISOString(),
      students: parsed.students.map(ensureStudentShape)
    };
    return save(clean);
  }

  async function clearAll() {
    const empty = defaultState();
    await save(empty);
    return empty;
  }

  async function syncRead(){
    let state=global.indexedDB?await idbGet():null;
    if(!state)state=JSON.parse(global.localStorage.getItem(LS_KEY)||'null');
    if(state&&!Array.isArray(state.students))throw Error('PDR kayıt biçimi okunamadı.');
    return state;
  }
  async function syncReplace(state,expected){
    if(JSON.stringify(await syncRead()||undefined)!==expected)throw Error('PDR değişti. Tekrar deneyin.');
    if(!state)throw Error('PDR dosyası boş. İşlem durduruldu.');
    if(!global.indexedDB){global.localStorage.setItem(LS_KEY,JSON.stringify(state));return}
    const database=await openDb();
    await new Promise((resolve,reject)=>{
      const tx=database.transaction(STORE_NAME,'readwrite'),store=tx.objectStore(STORE_NAME),req=store.get(RECORD_KEY);
      req.onsuccess=()=>{
        if(req.result&&JSON.stringify(req.result)!==expected){tx.abort();return}
        store.put(state,RECORD_KEY);
      };
      tx.oncomplete=resolve;tx.onabort=()=>reject(Error('PDR değişti. Tekrar deneyin.'));
    });
    global.localStorage.removeItem(LS_KEY);
  }
  global.KapsaPdrStore = {
    syncRead,syncReplace,
    DB_NAME,
    load,
    save,
    upsertStudents,
    syncFromRiskMap,
    updateStudent,
    deleteStudent,
    addMeeting,
    deleteMeeting,
    exportJson,
    importJson,
    clearAll,
    normalizeClass,
    extractGrade,
    normTr,
    normalizeAcademicScores
  };
})(window);

