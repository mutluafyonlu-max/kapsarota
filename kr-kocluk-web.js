/* KapsaRota İnternet Destekli Güncel Kazanım, Müfredat ve Soru Kaynağı Tarayıcı Servisi */
(function (global) {
  'use strict';

  function stripHtml(html) {
    return String(html || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  }

  function sanitizeCurriculumQuery(raw) {
    // KVKK: Asla 11 haneli TC, telefon veya e-posta gibi kişisel veri dış sorguya çıkamaz
    return String(raw || '')
      .replace(/\b[1-9]\d{10}\b/g, '')
      .replace(/\b0?5\d{2}[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}\b/g, '')
      .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '')
      .replace(/[^\p{L}\p{N}\s.\-\/]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 90);
  }

  async function fetchWithTimeout(url, ms) {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), ms || 4500) : null;
    try {
      const res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function searchTurkishWikipedia(query) {
    const cleanQ = sanitizeCurriculumQuery(query);
    if (!cleanQ) return [];
    const url = 'https://tr.wikipedia.org/w/api.php?action=query&list=search&srlimit=4&srprop=snippet|timestamp&utf8=1&format=json&origin=*&srsearch=' + encodeURIComponent(cleanQ);
    const data = await fetchWithTimeout(url, 4200);
    const hits = (data && data.query && Array.isArray(data.query.search)) ? data.query.search : [];
    return hits.map((h, idx) => ({
      id: 'web_wiki_' + h.pageid + '_' + idx,
      type: 'web_summary',
      title: h.title,
      snippet: stripHtml(h.snippet) + '…',
      sourceName: 'Vikipedi (TR Açık Bilgi Kaynağı)',
      sourceUrl: 'https://tr.wikipedia.org/wiki/' + encodeURIComponent(h.title.replace(/ /g, '_')),
      updatedAt: (h.timestamp || new Date().toISOString()).slice(0, 10),
      difficulty: 'Orta',
      live: true
    }));
  }

  async function fetchLocalMebBulletins() {
    try {
      const data = await fetchWithTimeout('meb-duyurular.json', 2500);
      const items = Array.isArray(data?.items) ? data.items : (Array.isArray(data) ? data : []);
      return items.slice(0, 3).map((it, i) => ({
        id: 'meb_bul_' + i,
        type: 'official_bulletin',
        title: it.title || it.baslik || 'Resmî MEB / ÖRGM Duyurusu',
        snippet: it.summary || it.aciklama || 'MEB ve TTKB güncel eğitim-öğretim duyurusu.',
        sourceName: it.source || 'MEB / ÖRGM Resmî Akış',
        sourceUrl: it.url || 'https://tymm.meb.gov.tr/',
        updatedAt: (it.date || data?.updatedAt || new Date().toISOString().slice(0, 10)).slice(0, 10),
        difficulty: 'Bilgi',
        live: true
      }));
    } catch (_) {
      return [];
    }
  }

  /**
   * İnternet destekli + MEB TYMM/ODSGM hibrit kazanım, özet ve soru taslağı taraması.
   * Ağ erişimi kısıtlıysa (MEB ağı / çevrimdışı) güvenli yerel katalog fallback'i döner.
   */
  async function scanCurriculumAndResources(opts, seedData) {
    const grade = String(opts.grade || '8');
    const subject = String(opts.subject || '').trim();
    const rawQuery = sanitizeCurriculumQuery(opts.query || '');
    const core = global.KR_KOCLUK_CORE;
    const norm = core ? core.normTr : (s => String(s || '').toLowerCase());

    const outcomes = (seedData && Array.isArray(seedData.outcomes)) ? seedData.outcomes : [];
    const sources = (seedData && Array.isArray(seedData.officialSources)) ? seedData.officialSources : [];
    const srcById = {};
    sources.forEach(s => { srcById[s.id] = s; });

    // 1. Curated MEB TYMM / ODSGM / EBA / ÖSYM outcome matches
    const qNorm = norm(rawQuery);
    const subjNorm = norm(subject);
    const localOutcomes = outcomes.filter(o => {
      if (grade !== 'all' && o.grade !== grade) return false;
      if (subjNorm && !norm(o.subject).includes(subjNorm)) return false;
      if (qNorm) {
        const hay = norm([o.code, o.unit, o.title, o.summary, o.subject].join(' '));
        return qNorm.split(/\s+/).some(tok => tok.length >= 2 && hay.includes(tok));
      }
      return true;
    }).map(o => {
      const src = srcById[o.sourceId] || { name: 'MEB TYMM / ODSGM', url: o.sourceUrl || 'https://tymm.meb.gov.tr/', updatedAt: o.updatedAt };
      return {
        id: 'cur_' + o.code,
        type: 'curriculum_outcome',
        outcomeCode: o.code,
        grade: o.grade,
        subject: o.subject,
        unit: o.unit,
        title: `${o.code} — ${o.unit}`,
        snippet: `${o.title} | Özet: ${o.summary}`,
        sourceName: src.name,
        sourceUrl: o.sourceUrl || src.url,
        updatedAt: o.updatedAt || src.updatedAt || '2026-12-08',
        difficulty: 'Orta',
        live: false,
        draftQuestion: {
          grade: o.grade,
          subject: o.subject,
          outcomeCode: o.code,
          difficulty: 'Orta',
          stem: `${o.unit} (${o.code}) kazanımına yönelik örnek soru: ${o.title} kapsamında aşağıdakilerden hangisi doğrudur?`,
          options: [
            `A) ${o.summary.split('.')[0]}.`,
            'B) Konu yalnızca ezbere dayalı olup değişken ilişkisi içermez.',
            'C) Verilen kural tüm durumlarda ters yönde işler.',
            'D) Yukarıdaki yargıların hiçbiri geçerli değildir.'
          ],
          answer: 0,
          explanation: `${o.code} (${o.unit}): ${o.summary}`,
          sourceName: src.name,
          sourceUrl: o.sourceUrl || src.url
        }
      };
    });

    // 2. Live Web Search (Wikipedia TR + local MEB bulletins)
    const searchPhrase = rawQuery || (localOutcomes[0] ? `${localOutcomes[0].unit} ${localOutcomes[0].subject}` : `${subject || 'Matematik'} konu özeti`);
    let webHits = [];
    let onlineOk = false;
    let fallbackReason = '';

    try {
      const [wikiRes, mebRes] = await Promise.all([
        searchTurkishWikipedia(searchPhrase),
        fetchLocalMebBulletins()
      ]);
      webHits = [...wikiRes, ...mebRes];
      onlineOk = wikiRes.length > 0;
      if (!onlineOk) {
        fallbackReason = 'Canlı web sorgusunda eşleşen madde dönmedi; yerel MEB TYMM & ODSGM güncel kazanım kataloğu listelendi.';
      }
    } catch (err) {
      onlineOk = false;
      fallbackReason = 'İnternet/ağ erişimi kısıtlı veya zaman aşımına uğradı (' + (err && err.name === 'AbortError' ? 'zaman aşımı' : 'çevrimdışı/güvenlik duvarı') + '). Güvenli fallback devrede: yerel 2026–2027 MEB TYMM & ODSGM kataloğu gösteriliyor.';
    }

    // Attach editable draft questions to live web hits too so coach can approve them into the pool
    const defaultCode = (localOutcomes[0] && localOutcomes[0].outcomeCode) || `${(subject || 'GEN').slice(0, 3).toUpperCase()}.${grade}.1.1`;
    const enrichedWeb = webHits.map(item => ({
      ...item,
      grade: grade === 'all' ? '8' : grade,
      subject: subject || (localOutcomes[0]?.subject || 'Matematik'),
      unit: item.title,
      outcomeCode: defaultCode,
      draftQuestion: {
        grade: grade === 'all' ? '8' : grade,
        subject: subject || (localOutcomes[0]?.subject || 'Matematik'),
        outcomeCode: defaultCode,
        difficulty: 'Orta',
        stem: `[${item.title}] konusunda aşağıdaki temel kavram/açıklamalardan hangisi doğrudur?`,
        options: [
          'A) ' + item.snippet.slice(0, 120),
          'B) Kavram ilgili müfredat ünitesiyle ilişkili değildir.',
          'C) Yalnızca istisnai tek bir örnek için geçerlidir.',
          'D) Ölçme değerlendirme kapsamında yer almaz.'
        ],
        answer: 0,
        explanation: `Kaynak (${item.sourceName}): ${item.snippet}`,
        sourceName: item.sourceName,
        sourceUrl: item.sourceUrl
      }
    }));

    return {
      queryUsed: searchPhrase,
      onlineOk,
      mode: onlineOk ? 'online' : 'fallback',
      notice: onlineOk
        ? `🌐 Çevrimiçi tarama başarılı: ${enrichedWeb.length} canlı web/MEB kaynağı ve ${localOutcomes.length} TYMM/ODSGM kazanımı getirildi (KVKK: sorguya kişisel veri gönderilmedi).`
        : `⚠️ ${fallbackReason}`,
      results: [...localOutcomes, ...enrichedWeb]
    };
  }

  global.KR_KOCLUK_WEB = {
    sanitizeCurriculumQuery,
    scanCurriculumAndResources
  };
})(window);
