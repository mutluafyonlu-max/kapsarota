(function (global) {
  'use strict';

  const KEY = 'kr_pdr360_academic_backup_v1';
  const SYNC_TABLE = 'kapsarota_user_sync_v1';
  const MAX_BYTES = 512 * 1024;
  const META_MAX_BYTES = 4 * 1024;
  const byteSize = value => new TextEncoder().encode(JSON.stringify(value)).length;
  const fields = ['grade', 'net', 'total', 'goal'];
  const subjects = new Set(['Türkçe', 'Türk Dili ve Edebiyatı', 'Matematik', 'Geometri',
    'Fen Bilimleri', 'Fizik', 'Kimya', 'Biyoloji', 'Sosyal / İnkılap', 'Sosyal Bilgiler',
    'Tarih', 'İnkılap Tarihi', 'T.C. İnkılap Tarihi ve Atatürkçülük', 'Coğrafya',
    'Felsefe', 'İngilizce', 'Yabancı Dil', 'Din Kültürü', 'Din Kültürü ve Ahlak Bilgisi']);
  const codeFor = name => {
    const value = global.KRStudentCode.read(name);
    return /^(?:ÖĞR|OGR|DEMO|TEST)-[0-9]{2,8}$/.test(value) ? value : '';
  };
  const number = (v, min, max) => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max ? v : null;

  function scoreRows(value) {
    const rows = Array.isArray(value) ? value :
      value && typeof value === 'object' ? Object.entries(value).map(([subject, grade]) => ({ subject, grade })) : [];
    return rows.slice(0, 40).flatMap(row => {
      if (!subjects.has(row?.subject)) return [];
      const clean = {subject: row.subject};
      for (const key of fields) {
        const n = number(row[key], key === 'net' ? -180 : 0, key === 'grade' ? 100 : 180);
        if (n !== null) clean[key] = n;
      }
      return Object.keys(clean).length > 1 ? [clean] : [];
    });
  }

  function record(raw, code) {
    return {
      code,
      grade: Number.isInteger(raw.grade) ? number(raw.grade, 1, 12) : null,
      academicScores: scoreRows(raw.academicScores),
      writtenAvg: number(raw.writtenAvg, 0, 100),
      examNet: number(raw.examNet, -120, 120)
    };
  }

  function prepare(students) {
    const byCode = new Map();
    let customSubjects = 0;
    for (const raw of students) {
      const code = codeFor(raw.name);
      if (!code) continue;
      if (byCode.has(code)) throw Error('Aynı örnek kod birden fazla kayıtta var. Buluta kaydetmeden önce kodları benzersiz yapın.');
      const rows = Array.isArray(raw.academicScores) ? raw.academicScores : Object.keys(raw.academicScores || {}).map(subject => ({subject}));
      customSubjects += rows.filter(row => row?.subject && !subjects.has(row.subject)).length;
      byCode.set(code, record(raw, code));
    }
    if (!byCode.size) throw Error('Yedeklenebilir örnek kayıt yok. Öğrenci adı alanında ÖĞR-01 gibi, gerçek öğrenciyle ilişkisiz bir kod kullanın.');
    const snapshot = {version: 1, savedAt: new Date().toISOString(), students: [...byCode.values()]};
    if (byteSize(snapshot) > MAX_BYTES) {
      throw Error('Bulut yedeği boyut sınırını aşıyor. Hiçbir kayıt gönderilmedi; yerel JSON yedeğini kullanın.');
    }
    return {snapshot, skipped: students.length - byCode.size, customSubjects};
  }

  function parseSnapshot(value) {
    if (!value) return null;
    if (value.version !== 1 || !Array.isArray(value.students) || !value.students.length ||
        typeof value.savedAt !== 'string' || Number.isNaN(Date.parse(value.savedAt))) {
      throw Error('Bulut yedeğinin biçimi doğrulanamadı.');
    }
    const seen = new Set();
    const students = value.students.map(row => {
      const code = codeFor(row?.code);
      if (!code || seen.has(code)) throw Error('Bulut yedeğinde geçersiz veya yinelenen kod var.');
      seen.add(code);
      return record(row, code);
    });
    return {version: 1, savedAt: value.savedAt, students};
  }

  function read(user) {
    return parseSnapshot(user?.user_metadata?.[KEY]);
  }

  async function readFromCloud(client, user) {
    try {
      if (client && typeof client.from === 'function' && user?.id) {
        const res = await client.from(SYNC_TABLE).select('payload').eq('user_id', user.id).eq('module', 'pdr').maybeSingle();
        if (!res?.error && res?.data?.payload) {
          return parseSnapshot(res.data.payload);
        }
      }
    } catch (_) {}
    return read(user);
  }

  async function signedInUser(client) {
    const result = await client.auth.getUser();
    const user = result?.data?.user;
    if (result?.error || !user?.id || !user.email_confirmed_at || user.is_anonymous) throw Error('Önce Çalışma Paneli’nden üye girişi yapın.');
    return user;
  }

  async function save(client, snapshot, user) {
    const current = await signedInUser(client);
    if (current.id !== user.id) throw Error('Hesap değişti. İşlemi yeniden başlatın.');
    if (typeof client.from === 'function') {
      const up = await client.from(SYNC_TABLE).upsert({
        user_id: current.id,
        module: 'pdr',
        payload: snapshot,
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id,module' });
      if (!up?.error) {
        const check = await readFromCloud(client, current);
        if (JSON.stringify(check) === JSON.stringify(snapshot)) return;
      }
    }
    if (read(current)?.savedAt !== read(user)?.savedAt) {
      throw Error('Bulut yedeği başka bir oturumda değişti. İşlemi yeniden başlatın.');
    }
    if (byteSize({...current.user_metadata, [KEY]: snapshot}) > META_MAX_BYTES) {
      throw Error('Hesabın bulut yedeği boyut sınırı aşılıyor. Hiçbir kayıt gönderilmedi; yerel yedeği kullanın.');
    }
    const result = await client.auth.updateUser({data: {[KEY]: snapshot}});
    if (result?.error) throw Error('Bulut kaydı tamamlanamadı. Bağlantıyı kontrol edip yeniden deneyin.');
    const verified = await signedInUser(client);
    if (verified.id !== user.id || JSON.stringify(read(verified)) !== JSON.stringify(snapshot)) {
      throw Error('Bulut yedeği yeniden okunarak doğrulanamadı.');
    }
  }

  async function restore(store, snapshot) {
    const state = await store.load();
    const byCode = new Map();
    state.students.forEach(s => { const c = codeFor(s.name); if (c) byCode.set(c, s); });
    const fresh = [];
    let updated = 0;
    for (const row of snapshot.students) {
      const existing = byCode.get(row.code);
      if (existing && typeof store.updateStudent === 'function') {
        const mergedScores = Object.assign({}, existing.academicScores || {}, row.academicScores || {});
        await store.updateStudent(existing.id, {
          academicScores: Object.keys(mergedScores).length ? mergedScores : existing.academicScores,
          writtenAvg: row.writtenAvg != null ? row.writtenAvg : existing.writtenAvg,
          examNet: row.examNet != null ? row.examNet : existing.examNet
        });
        updated++;
      } else if (!existing) {
        fresh.push(row);
      }
    }
    let added = 0;
    if (fresh.length) ({added} = await store.upsertStudents(fresh.map(row => ({
      name: row.code, className: row.grade ? String(row.grade) : 'Genel',
      grade: row.grade, academicScores: row.academicScores,
      writtenAvg: row.writtenAvg, examNet: row.examNet
    }))));
    return {added, updated, skipped: Math.max(0, snapshot.students.length - added - updated)};
  }

  global.KapsaPdrCloud = {KEY, prepare, read, readFromCloud, save, restore, signedInUser};
})(window);
