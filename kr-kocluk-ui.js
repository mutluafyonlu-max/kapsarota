/* KapsaRota Öğrenci Koçluk Paneli — Modüler Kokpit, Program, Web Tarayıcı, Sınav & A4 Rapor Arayüzü */
(function (global) {
  'use strict';

  const C = global.KR_KOCLUK_CORE;
  const W = global.KR_KOCLUK_WEB;
  const $ = id => document.getElementById(id);

  let SEED = null;
  let STATE = null;
  let activeTab = 'kokpit';
  let selectedDayIdx = C.todayWeekdayIdx();
  let bulkPage = 1;
  let demoMode = false;
  let previousLocal = null;
  let pendingBulk = null;
  let bulkGeneration = 0;
  const demoId = id => /^(stu_demo_|stu_600_)/.test(id || '');
  const validAcademicCode = code => /^(?=.*[A-Z])[A-Z0-9][A-Z0-9_-]{1,27}$/.test(code) && !/\d{11}/.test(code);
  function renderDemoState() {
    $('advancedDemoBanner').hidden = !demoMode;
    $('exitAdvancedDemo').hidden = !previousLocal;
  }
  function startLocalFromDemo() {
    if (!demoMode) return;
    const clean = previousLocal || {
      ...STATE, students: [], activeStudentId: '', schedulesByStudent: {}, studyLogsByStudent: {},
      coachingNotesByStudent: {}, lastExamResultByStudent: {}, customOutcomes: [], customQuestions: [], webResources: []
    };
    STATE = clean;
    demoMode = false;
    previousLocal = null;
    renderDemoState();
  }
  const BULK_PAGE_SIZE = 50;

  // Exam runner transient state
  let activeExam = null;
  let examAnswers = {};
  let examTimeSec = {};
  let examQStart = 0;
  let examCurrentIdx = 0;
  let examTimerHandle = null;
  let examSecondsLeft = 0;

  // Pomodoro / stopwatch state
  let pomoMode = 'pomo'; // 'pomo' (25m) | 'stopwatch'
  let pomoRunning = false;
  let pomoSecs = 25 * 60;
  let pomoElapsed = 0;
  let pomoHandle = null;

  // Last web scan results
  let lastWebScan = null;
  let editingDraft = null;
  let activeA4Mode = 'schedule'; // 'schedule' | 'diagnostic' | 'test'

  function toast(msg) {
    const el = $('krToast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { el.hidden = true; }, 3200);
  }

  function getActiveStudent() {
    return STATE.students.find(s => s.id === STATE.activeStudentId) || STATE.students[0];
  }

  function getAllOutcomes() {
    return [...(SEED.outcomes || []), ...(STATE.customOutcomes || [])];
  }

  function getAllQuestions() {
    return [...(SEED.questions || []), ...(STATE.customQuestions || [])];
  }

  function getStudentSchedule(stu) {
    if (!STATE.schedulesByStudent[stu.id]) {
      const preset = (SEED.schedulePresets && (SEED.schedulePresets[stu.grade] || SEED.schedulePresets['8'])) || [];
      STATE.schedulesByStudent[stu.id] = preset.map((x, i) => ({ id: 'sl_' + stu.id + '_' + (i + 1), ...x }));
    }
    return STATE.schedulesByStudent[stu.id];
  }

  function getStudentLogs(stu) {
    if (!STATE.studyLogsByStudent[stu.id]) STATE.studyLogsByStudent[stu.id] = [];
    return STATE.studyLogsByStudent[stu.id];
  }

  function getStudentNotes(stu) {
    if (!STATE.coachingNotesByStudent[stu.id]) STATE.coachingNotesByStudent[stu.id] = [];
    return STATE.coachingNotesByStudent[stu.id];
  }

  function persist() {
    if (!demoMode) C.saveState(STATE);
  }

  // === TOP BAR & STUDENT SWITCHER ===
  function renderStudentSwitcher() {
    const stu = getActiveStudent();
    const q = C.normTr($('stuQuickFilter')?.value || '').trim();
    const sel = $('activeStudentSelect');
    if (!sel) return;
    let pool = STATE.students;
    if (q) {
      pool = pool.filter(s => C.normTr(s.code + ' ' + s.branch + ' ' + s.target).includes(q));
    }
    const limited = pool.slice(0, 120);
    if (stu && !limited.some(x => x.id === stu.id)) limited.unshift(stu);
    sel.innerHTML = limited.map(s => {
      const tag = C.isIlkokul(s.grade) ? 'İlkokul' : C.isAraSinif(s.grade) ? 'Ara Sınıf' : (s.grade === '8' ? 'LGS' : 'YKS');
      return `<option value="${C.escHtml(s.id)}"${s.id === stu.id ? ' selected' : ''}>[${tag}] ${C.escHtml(s.code)} (${C.escHtml(s.branch)}) · ${C.escHtml(s.target)}</option>`;
    }).join('');
    if ($('stuPoolBadge')) {
      $('stuPoolBadge').textContent = `${STATE.students.length} Öğrenci Havuzda`;
    }
    if ($('metaSchool')) {
      $('metaSchool').value = STATE.meta.school || '';
      $('metaCoach').value = STATE.meta.coach || '';
      $('metaYear').value = STATE.meta.year || '2026–2027';
    }
  }

  function switchTab(tabId) {
    activeTab = tabId;
    document.querySelectorAll('.k-tab-btn').forEach(b => {
      const on = b.dataset.tab === tabId;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    document.querySelectorAll('.k-pane').forEach(p => {
      p.hidden = p.id !== 'pane_' + tabId;
    });
    renderActiveTab();
  }

  function renderActiveTab() {
    renderStudentSwitcher();
    if (activeTab === 'kokpit') renderKokpit();
    else if (activeTab === 'program') renderScheduleTab();
    else if (activeTab === 'tarayici') renderWebScannerTab();
    else if (activeTab === 'sinav') renderExamTab();
    else if (activeTab === 'toplu') renderBulkTab();
    else if (activeTab === 'rapor') renderA4ReportTab();
  }

  // === TAB 1: KOKPİT & ANALİTİK ===
  function renderKokpit() {
    const stu = getActiveStudent();
    const ara = C.isAraSinif(stu.grade);
    const ilkokul = C.isIlkokul(stu.grade);
    const outcomes = getAllOutcomes();
    const sched = getStudentSchedule(stu);
    const logs = getStudentLogs(stu);
    const notes = getStudentNotes(stu);
    const subjProg = C.computeSubjectProgress(stu, outcomes);

    // KPI computations
    const totalTasksWeek = Math.max(1, sched.length);
    const logCompliance = Math.min(100, Math.round(((logs.length * 2 + 4) / Math.max(6, totalTasksWeek)) * 100));
    const hist = stu.trialHistory || [];
    const lastNet = hist.length ? hist[hist.length - 1].net : 0;
    const prevNet = hist.length > 1 ? hist[hist.length - 2].net : lastNet;
    const delta = Number((lastNet - prevNet).toFixed(1));
    const masteredCnt = Object.values(stu.outcomeMastery || {}).filter(v => v >= 80).length;
    const totalGradeOut = outcomes.filter(o => o.grade === stu.grade).length || 1;
    const openErrors = (stu.errorBook || []).filter(e => !e.resolved).length;

    $('kpiCompliance').textContent = `%${logCompliance}`;
    $('kpiComplianceSub').textContent = `${sched.length} haftalık slot · ${logs.length} check-in`;
    if ($('kpiLastNetLabel')) {
      $('kpiLastNetLabel').textContent = ara ? 'Son Yazılı / Tarama Ort.' : 'Son Deneme Neti';
    }
    $('kpiLastNet').textContent = ara ? `${lastNet.toFixed(1)}` : lastNet.toFixed(1);
    $('kpiNetDelta').textContent = ara
      ? `${delta >= 0 ? '+' : ''}${delta} puan değişim · ${hist.length} yazılı/tarama`
      : `${delta >= 0 ? '+' : ''}${delta} net değişim · ${hist.length} deneme`;
    $('kpiMastery').textContent = `${masteredCnt} / ${totalGradeOut}`;
    $('kpiMasterySub').textContent = `Uzmanlaşılan kazanım (≥%80)`;
    $('kpiErrors').textContent = openErrors;
    $('kpiErrorsSub').textContent = `${(stu.spiralQueue || []).length} sarmal tekrar kuyruğunda`;

    if ($('chartTrendTitle')) {
      $('chartTrendTitle').textContent = ara ? 'Yazılı & Okul Başarısı Gelişim Grafiği (0–100)' : 'Net Artış Trendi Grafiği';
      $('chartTrendSub').textContent = ara
        ? 'Ara sınıf yazılı notları, ünite taramaları ve kazanım testlerinden otomatik güncellenir.'
        : 'Kurum toplu denemeleri ve bireysel sınavlardan otomatik güncellenir.';
    }

    // Countdown (Ara sınıflarda MEB Ortak Yazılı & Karne; 8/12'de LGS & YKS)
    const now = new Date();
    const lgsDate = new Date('2027-06-13T09:30:00');
    const yksDate = new Date('2027-06-19T10:15:00');
    const yaziliDate = new Date('2026-12-28T09:00:00');
    const karneDate = new Date('2027-01-15T10:00:00');
    const daysTo = d => Math.max(0, Math.ceil((d - now) / 86400000));
    $('countdownStrip').innerHTML = ara
      ? `
        <div class="cd-pill"><strong>MEB 1. Dönem 2. Ortak Yazılılar</strong><span>${daysTo(yaziliDate)} gün kaldı</span></div>
        <div class="cd-pill"><strong>1. Dönem Karne Günü</strong><span>${daysTo(karneDate)} gün kaldı</span></div>
        <div class="cd-pill target"><strong>${ilkokul ? 'İlkokul Ara Sınıf Odağı' : 'Ara Sınıf Okul Başarısı Odağı'}</strong><span>${C.escHtml(stu.code)} (${C.escHtml(stu.branch)}) · ${C.escHtml(stu.target)}</span></div>
      `
      : `
        <div class="cd-pill"><strong>LGS 2027</strong><span>${daysTo(lgsDate)} gün kaldı</span></div>
        <div class="cd-pill"><strong>YKS (TYT–AYT) 2027</strong><span>${daysTo(yksDate)} gün kaldı</span></div>
        <div class="cd-pill target"><strong>Aktif Öğrenci Hedefi</strong><span>${C.escHtml(stu.code)} (${C.escHtml(stu.branch)}) · ${C.escHtml(stu.target)}</span></div>
      `;

    // SVG Net / Yazılı Trend Line Chart
    const pts = hist.length ? hist : [{ label: 'Başlangıç', net: 0 }];
    const maxNet = ara ? 100 : Math.max(85, ...pts.map(p => p.net + 8));
    const W_SVG = 460, H_SVG = 190, padL = 42, padR = 20, padT = 22, padB = 34;
    const plotW = W_SVG - padL - padR, plotH = H_SVG - padT - padB;
    const coords = pts.map((p, i) => {
      const x = padL + (pts.length === 1 ? plotW / 2 : (i / (pts.length - 1)) * plotW);
      const y = padT + plotH - (Math.max(0, p.net) / maxNet) * plotH;
      return { x, y, ...p };
    });
    const poly = coords.map(c => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
    $('chartNetTrend').innerHTML = `
      <svg viewBox="0 0 ${W_SVG} ${H_SVG}" role="img" aria-label="Öğrenci net artış grafiği">
        ${[0, 0.25, 0.5, 0.75, 1].map(fr => {
          const y = padT + plotH * (1 - fr);
          const val = Math.round(maxNet * fr);
          return `<line x1="${padL}" y1="${y}" x2="${W_SVG - padR}" y2="${y}" stroke="#efe4ec" stroke-width="1"/>
                  <text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="#6b5c72">${val}</text>`;
        }).join('')}
        ${coords.length > 1 ? `<polyline fill="none" stroke="#761c4c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="${poly}"/>` : ''}
        ${coords.map(c => `
          <circle cx="${c.x}" cy="${c.y}" r="5.5" fill="#761c4c" stroke="#fff" stroke-width="2"/>
          <text x="${c.x}" y="${c.y - 10}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#481332">${c.net}</text>
          <text x="${c.x}" y="${H_SVG - 10}" text-anchor="middle" font-size="11" font-weight="700" fill="#5c5161">${C.escHtml(c.label.slice(0, 12))}</text>
        `).join('')}
      </svg>
    `;

    // Outcome Mastery Heatmap
    const gradeOutcomes = outcomes.filter(o => o.grade === stu.grade);
    const hmTarget = gradeOutcomes.length ? gradeOutcomes : outcomes.slice(0, 9);
    $('heatmapGrid').innerHTML = hmTarget.map(o => {
      const hasPct = stu.outcomeMastery && Object.prototype.hasOwnProperty.call(stu.outcomeMastery, o.code);
      const pct = hasPct ? stu.outcomeMastery[o.code] : null;
      const st = C.classifyMastery(pct);
      return `<div class="hm-cell ${st.cls}" title="${C.escHtml(o.title)}">
        <div class="hm-top"><strong>${C.escHtml(o.code)}</strong><span>${hasPct ? '%' + pct : '—'}</span></div>
        <div class="hm-unit">${C.escHtml(o.subject)} · ${C.escHtml(o.unit)}</div>
        <div class="hm-st">${C.escHtml(st.label)}</div>
      </div>`;
    }).join('');

    // Curriculum vs Student Progress Bars (Kokpit preview)
    $('kokpitProgressList').innerHTML = renderProgressBarsHtml(subjProg);

    // Coaching Notes / Meeting Calendar
    $('coachNotesList').innerHTML = notes.length
      ? notes.map(n => `
        <div class="note-card">
          <div class="note-card-head">
            <strong>Görüşme: ${C.escHtml(n.date)}</strong>
            <span class="pill-mini">Sonraki: ${C.escHtml(n.nextMeeting || 'Belirtilmedi')}</span>
          </div>
          <p><strong>Alınan Karar:</strong> ${C.escHtml(n.decision)}</p>
          ${n.parentNote ? `<p class="muted-sm"><strong>Veli / Öğrenci Notu:</strong> ${C.escHtml(n.parentNote)}</p>` : ''}
        </div>`).join('')
      : '<p class="muted-sm">Henüz koçluk görüşme kaydı yok. Yukarıdan ilk kararınızı ekleyin.</p>';
  }

  function renderProgressBarsHtml(subjProg) {
    if (!subjProg.length) return '<p class="muted-sm">Bu sınıf düzeyi için kazanım verisi bulunamadı.</p>';
    return subjProg.map(sp => {
      const gapText = sp.behindCount > 0
        ? `<span class="gap-warn">${sp.behindCount} Kazanım Geride</span>`
        : `<span class="gap-ok">Müfredatla Uyumlu</span>`;
      return `<div class="prog-row">
        <div class="prog-head">
          <strong>${C.escHtml(sp.subject)}</strong>
          <span>Okul Müfredatı: <b>%${sp.schoolPct}</b> | Öğrenci Tamamlama: <b>%${sp.studentPct}</b> — ${gapText}</span>
        </div>
        <div class="dual-bar">
          <div class="bar-school" style="width:${sp.schoolPct}%" title="Okul Müfredatı %${sp.schoolPct}"></div>
          <div class="bar-stu" style="width:${sp.studentPct}%" title="Öğrenci Tamamlama %${sp.studentPct}"></div>
        </div>
      </div>`;
    }).join('');
  }

  // === TAB 2: HAFTALIK DERS PROGRAMI & GÜNLÜK RİTİM ===
  function renderScheduleTab() {
    const stu = getActiveStudent();
    const outcomes = getAllOutcomes();
    const sched = getStudentSchedule(stu);
    const logs = getStudentLogs(stu);

    // Day selector pills for Daily Rhythm
    $('rhythmDayPills').innerHTML = C.DAYS.map((d, i) =>
      `<button type="button" class="day-pill${i === selectedDayIdx ? ' active' : ''}" data-day="${i}">${d.slice(0, 3)}</button>`
    ).join('');
    $('rhythmDayPills').querySelectorAll('.day-pill').forEach(b => {
      b.addEventListener('click', () => {
        selectedDayIdx = Number(b.dataset.day);
        renderScheduleTab();
      });
    });

    // Daily Auto Rhythm Flow
    const rhythm = C.buildDailyRhythm(sched, stu, outcomes, selectedDayIdx);
    $('dailyRhythmTitle').textContent = `${rhythm.dayName} — Ders Programına Bağlı Günlük Koçluk Akışı (${stu.code})`;
    $('dailyTasksList').innerHTML = rhythm.tasks.length
      ? rhythm.tasks.map(t => `
        <div class="task-card">
          <span class="pill-mini">${C.escHtml(t.kind)} · ${t.mins} dk</span>
          <strong>${C.escHtml(t.title)}</strong>
          <small>${C.escHtml(t.detail)}</small>
          ${t.outcomeCode ? `<div style="margin-top:6px"><button type="button" class="mini-btn quick-test-btn" data-oc="${C.escHtml(t.outcomeCode)}">Bu Kazanımla Hızlı Test Başlat →</button></div>` : ''}
        </div>`).join('')
      : '<p class="muted-sm">Bu gün için tanımlı ders veya çalışma bloğu yok. Aşağıdaki haftalık programdan ders ekleyebilirsiniz.</p>';

    $('dailyTasksList').querySelectorAll('.quick-test-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        startQuickExamForOutcomes([btn.dataset.oc], `${btn.dataset.oc} Hızlı Kazanım Testi`);
      });
    });

    // Populate Outcome select in Add Slot form
    const relOutcomes = outcomes.filter(o => o.grade === stu.grade);
    const ocList = relOutcomes.length ? relOutcomes : outcomes;
    $('slotOutcome').innerHTML = '<option value="">(İsteğe bağlı kazanım bağla)</option>' +
      ocList.map(o => `<option value="${C.escHtml(o.code)}">${C.escHtml(o.code)} · ${C.escHtml(o.subject)} — ${C.escHtml(o.unit)}</option>`).join('');

    // Weekly Timetable Columns (Drag-and-drop between days!)
    $('weeklyGrid').innerHTML = C.DAYS.map((day, dIdx) => {
      const slots = sched.filter(s => Number(s.day) === dIdx).sort((a, b) => String(a.time).localeCompare(String(b.time)));
      return `<div class="wk-col" data-drop-day="${dIdx}">
        <div class="wk-col-head"><strong>${day}</strong><span>${slots.length} blok</span></div>
        <div class="wk-slots">
          ${slots.length ? slots.map(sl => `
            <div class="wk-slot st-${C.escHtml(sl.slotType || 'okul')}" draggable="true" data-slot-id="${C.escHtml(sl.id)}">
              <div class="wk-slot-top">
                <span class="wk-time">${C.escHtml(sl.time)}</span>
                <span class="wk-badge">${sl.slotType === 'etut' ? 'Etüt' : (sl.slotType === 'bireysel' ? 'Bireysel' : 'Okul')}</span>
              </div>
              <strong>${C.escHtml(sl.subject)}</strong>
              <small>${C.escHtml(sl.unit)}${sl.outcomeCode ? ' · ' + C.escHtml(sl.outcomeCode) : ''}</small>
              <button type="button" class="wk-del" data-del-slot="${C.escHtml(sl.id)}" title="Sil" aria-label="Bloqu sil">×</button>
            </div>`).join('') : '<div class="wk-empty">Boş / Dinlenme</div>'}
        </div>
      </div>`;
    }).join('');

    // Wire drag-and-drop & delete
    let dragSlotId = null;
    $('weeklyGrid').querySelectorAll('.wk-slot').forEach(el => {
      el.addEventListener('dragstart', () => { dragSlotId = el.dataset.slotId; el.style.opacity = '0.5'; });
      el.addEventListener('dragend', () => { el.style.opacity = '1'; dragSlotId = null; });
    });
    $('weeklyGrid').querySelectorAll('.wk-col').forEach(col => {
      col.addEventListener('dragover', e => { e.preventDefault(); col.classList.add('dragover'); });
      col.addEventListener('dragleave', () => col.classList.remove('dragover'));
      col.addEventListener('drop', e => {
        e.preventDefault();
        col.classList.remove('dragover');
        if (!dragSlotId) return;
        const targetDay = Number(col.dataset.dropDay);
        const found = sched.find(x => x.id === dragSlotId);
        if (found) {
          found.day = targetDay;
          persist();
          renderScheduleTab();
          toast(`Blok ${C.DAYS[targetDay]} gününe taşındı.`);
        }
      });
    });
    $('weeklyGrid').querySelectorAll('[data-del-slot]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sid = btn.dataset.delSlot;
        STATE.schedulesByStudent[stu.id] = sched.filter(x => x.id !== sid);
        persist();
        renderScheduleTab();
      });
    });

    // Subject progress bars inside Schedule tab
    $('schedProgressList').innerHTML = renderProgressBarsHtml(C.computeSubjectProgress(stu, outcomes));

    // Recent Check-in Study Logs
    $('studyLogsList').innerHTML = logs.length
      ? logs.slice().reverse().slice(0, 8).map(l => `
        <div class="log-row">
          <div>
            <strong>${C.escHtml(l.date)} · ${C.escHtml(l.subject)}</strong>
            <span class="pill-mini">${l.questions} Soru (D:${l.correct} Y:${l.wrong} B:${l.blank}) · ${l.mins} dk</span>
          </div>
          ${l.note ? `<small>${C.escHtml(l.note)}</small>` : ''}
        </div>`).join('')
      : '<p class="muted-sm">Henüz günlük check-in kaydı girilmedi.</p>';

    updatePomoDisplay();
  }

  function updatePomoDisplay() {
    const el = $('pomoClock');
    if (!el) return;
    const s = pomoMode === 'pomo' ? pomoSecs : pomoElapsed;
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    el.textContent = `${mm}:${ss}`;
  }

  // === TAB 3: İNTERNET DESTEKLİ KAZANIM & KAYNAK TARAYICI ===
  function renderWebScannerTab() {
    const stu = getActiveStudent();
    const sched = getStudentSchedule(stu);
    if ($('webGrade') && !$('webGrade').dataset.inited) {
      $('webGrade').value = stu.grade;
      $('webGrade').dataset.inited = '1';
    }
    // Active weekly schedule quick-topic pills
    const activeTopics = [...new Set(sched.map(s => `${s.subject}: ${s.unit}`))].slice(0, 6);
    $('webQuickTopics').innerHTML = activeTopics.map(t => {
      const [subj, unit] = t.split(': ');
      return `<button type="button" class="mini-btn web-topic-chip" data-subj="${C.escHtml(subj)}" data-unit="${C.escHtml(unit)}">🔍 ${C.escHtml(t)}</button>`;
    }).join('');
    $('webQuickTopics').querySelectorAll('.web-topic-chip').forEach(b => {
      b.addEventListener('click', () => {
        $('webSubject').value = b.dataset.subj;
        $('webQuery').value = b.dataset.unit;
        runWebScan();
      });
    });

    // Saved Coach/Institution Pool count
    $('poolSummaryText').textContent = `Kurum / Koç Havuzunda Onaylı İçerik: ${STATE.customOutcomes.length} kazanım · ${STATE.customQuestions.length} ek soru · ${STATE.webResources.length} kayıtlı web kaynağı.`;

    // Render last scan results
    if (lastWebScan) {
      $('webScanNotice').className = 'status-banner ' + (lastWebScan.onlineOk ? 'ok' : 'warn');
      $('webScanNotice').textContent = lastWebScan.notice;
      $('webScanNotice').hidden = false;

      $('webResultsGrid').innerHTML = lastWebScan.results.map((r, idx) => `
        <article class="web-res-card">
          <div class="web-res-top">
            <span class="pill-mini ${r.live ? 'live' : ''}">${r.live ? '🌐 Canlı Web' : '📘 MEB TYMM / ODSGM'}</span>
            <span class="muted-sm">Güncelleme: ${C.escHtml(r.updatedAt)}</span>
          </div>
          <h4>${C.escHtml(r.title)}</h4>
          <p>${C.escHtml(r.snippet)}</p>
          <div class="web-res-meta">
            <span><strong>Kaynak:</strong> <a href="${C.escHtml(r.sourceUrl)}" target="_blank" rel="noopener noreferrer">${C.escHtml(r.sourceName)} ↗</a></span>
          </div>
          <div class="btn-row" style="margin-top:8px">
            <button type="button" class="mini-btn edit-approve-btn" data-idx="${idx}">✏️ Önizle, Düzenle &amp; Havuza Onayla</button>
          </div>
        </article>`).join('');

      $('webResultsGrid').querySelectorAll('.edit-approve-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = lastWebScan.results[Number(btn.dataset.idx)];
          openApprovalEditor(item);
        });
      });
    }

    // Render approved custom pool list
    $('approvedPoolList').innerHTML = STATE.customQuestions.length
      ? STATE.customQuestions.slice().reverse().slice(0, 6).map(q => `
        <div class="log-row">
          <div><strong>[${C.escHtml(q.outcomeCode)}] ${C.escHtml(q.subject)} (${C.escHtml(q.difficulty)})</strong> · <span class="muted-sm">${C.escHtml(q.sourceName)}</span></div>
          <small>${C.escHtml(q.stem.slice(0, 140))}</small>
        </div>`).join('')
      : '<p class="muted-sm">Henüz koç onaylı özel soru eklenmedi. Yukarıdan tarama yapıp onaylayabilirsiniz.</p>';
  }

  async function runWebScan() {
    $('webScanBtn').disabled = true;
    $('webScanBtn').textContent = 'Taranıyor…';
    $('webScanNotice').className = 'status-banner ok';
    $('webScanNotice').textContent = 'İnternet ve güncel MEB TYMM/ODSGM kataloğu taranıyor…';
    $('webScanNotice').hidden = false;
    try {
      lastWebScan = await W.scanCurriculumAndResources({
        grade: $('webGrade').value,
        subject: $('webSubject').value.trim(),
        query: $('webQuery').value.trim()
      }, SEED);
    } finally {
      $('webScanBtn').disabled = false;
      $('webScanBtn').textContent = '🌐 İnternette & MEB Kataloğunda Tara';
      renderWebScannerTab();
    }
  }

  function openApprovalEditor(item) {
    editingDraft = item;
    const dq = item.draftQuestion;
    $('approveModal').hidden = false;
    $('apCode').value = dq.outcomeCode || item.outcomeCode || 'MAT.8.1.2';
    $('apSubject').value = dq.subject || item.subject || 'Matematik';
    $('apDifficulty').value = dq.difficulty || 'Orta';
    $('apStem').value = dq.stem || '';
    $('apOptA').value = (dq.options && dq.options[0]) || 'A) ';
    $('apOptB').value = (dq.options && dq.options[1]) || 'B) ';
    $('apOptC').value = (dq.options && dq.options[2]) || 'C) ';
    $('apOptD').value = (dq.options && dq.options[3]) || 'D) ';
    $('apAnswer').value = String(dq.answer ?? 0);
    $('apExplanation').value = dq.explanation || '';
    $('apSourceMeta').textContent = `Kaynak: ${item.sourceName} · URL: ${item.sourceUrl} · Tarih: ${item.updatedAt}`;
    $('approveModal').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // === TAB 4: KONU & KAZANIM BAZLI SINAV MOTORU + TANISAL KARNE ===
  function renderExamTab() {
    const stu = getActiveStudent();
    const outcomes = getAllOutcomes();
    const relOutcomes = outcomes.filter(o => o.grade === stu.grade);
    const list = relOutcomes.length ? relOutcomes : outcomes;

    // Render outcome checkboxes
    const schedCodes = new Set(getStudentSchedule(stu).map(s => s.outcomeCode).filter(Boolean));
    $('examOutcomeChecks').innerHTML = list.map(o => {
      const mPct = stu.outcomeMastery?.[o.code];
      const inWeek = schedCodes.has(o.code);
      return `<label class="oc-check">
        <input type="checkbox" value="${C.escHtml(o.code)}"${inWeek ? ' checked' : ''}>
        <span><strong>${C.escHtml(o.code)}</strong> (${C.escHtml(o.subject)} · ${C.escHtml(o.unit)}) ${inWeek ? '<em class="tag-wk">Bu Hafta</em>' : ''} ${mPct !== undefined && mPct < 60 ? '<em class="tag-weak">Eksik %' + mPct + '</em>' : ''}</span>
      </label>`;
    }).join('');

    // Render active exam runner if running
    renderActiveExamRunner();

    // Render last diagnostic exam result if available
    const lastRes = STATE.lastExamResultByStudent[stu.id];
    renderDiagnosticCard(lastRes);

    // Render Hata Defteri
    const errs = stu.errorBook || [];
    $('errorBookList').innerHTML = errs.length
      ? errs.map((e, idx) => `
        <div class="err-card${e.resolved ? ' resolved' : ''}">
          <div class="err-head">
            <strong>[${C.escHtml(e.outcomeCode)}] ${C.escHtml(e.subject)} · ${C.escHtml(e.date)}</strong>
            <button type="button" class="mini-btn toggle-err-btn" data-eidx="${idx}">${e.resolved ? '✓ Çözüldü' : 'Tekrar Çözüldü İşaretle'}</button>
          </div>
          <p>${C.escHtml(e.stem)}</p>
          <small><strong>Verilen:</strong> ${C.escHtml(e.wrongChoice)} · <strong>Doğru:</strong> ${C.escHtml(e.correctChoice)}<br><strong>Çözüm:</strong> ${C.escHtml(e.explanation)}</small>
        </div>`).join('')
      : '<p class="muted-sm">Hata Defteri temiz! Sınavda yanlış veya boş bırakılan sorular buraya ve sonraki haftanın tekrar kuyruğuna otomatik eklenir.</p>';

    $('errorBookList').querySelectorAll('.toggle-err-btn').forEach(b => {
      b.addEventListener('click', () => {
        const it = stu.errorBook[Number(b.dataset.eidx)];
        if (it) { it.resolved = !it.resolved; persist(); renderExamTab(); }
      });
    });
  }

  function startQuickExamForOutcomes(codes, title) {
    const stu = getActiveStudent();
    activeExam = C.buildTargetedExam(getAllQuestions(), {
      grade: stu.grade,
      outcomeCodes: codes,
      difficultyMix: 'karma',
      count: 6,
      durationMins: 12,
      title
    });
    examAnswers = {};
    examTimeSec = {};
    examCurrentIdx = 0;
    examQStart = Date.now();
    examSecondsLeft = activeExam.durationMins * 60;
    startExamClock();
    switchTab('sinav');
    toast(`"${activeExam.title}" başlatıldı (${activeExam.questions.length} soru).`);
  }

  function startExamClock() {
    clearInterval(examTimerHandle);
    examTimerHandle = setInterval(() => {
      if (!activeExam) { clearInterval(examTimerHandle); return; }
      examSecondsLeft = Math.max(0, examSecondsLeft - 1);
      const el = $('examClock');
      if (el) {
        const mm = String(Math.floor(examSecondsLeft / 60)).padStart(2, '0');
        const ss = String(examSecondsLeft % 60).padStart(2, '0');
        el.textContent = `${mm}:${ss}`;
      }
      if (examSecondsLeft === 0) finishActiveExam();
    }, 1000);
  }

  function recordCurrentQuestionTime() {
    if (!activeExam) return;
    const q = activeExam.questions[examCurrentIdx];
    if (!q) return;
    const dt = Math.max(1, Math.round((Date.now() - examQStart) / 1000));
    examTimeSec[q.id] = (examTimeSec[q.id] || 0) + dt;
    examQStart = Date.now();
  }

  function renderActiveExamRunner() {
    const box = $('examRunnerBox');
    if (!activeExam) {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    const q = activeExam.questions[examCurrentIdx];
    const sel = examAnswers[q.id];
    const mm = String(Math.floor(examSecondsLeft / 60)).padStart(2, '0');
    const ss = String(examSecondsLeft % 60).padStart(2, '0');

    box.innerHTML = `
      <div class="exam-run-head">
        <div>
          <strong>${C.escHtml(activeExam.title)}</strong>
          <span class="pill-mini">Soru ${examCurrentIdx + 1} / ${activeExam.questions.length} · ${C.escHtml(q.outcomeCode)} · ${C.escHtml(q.difficulty)}</span>
        </div>
        <div class="exam-clock-wrap">⏱ <strong id="examClock">${mm}:${ss}</strong></div>
      </div>
      <div class="exam-q-stem">${examCurrentIdx + 1}. ${C.escHtml(q.stem)}</div>
      <div class="exam-opts">
        ${q.options.map((opt, idx) => `
          <label class="exam-opt${sel === idx ? ' chosen' : ''}">
            <input type="radio" name="exOpt" value="${idx}"${sel === idx ? ' checked' : ''}>
            <span>${C.escHtml(opt)}</span>
          </label>`).join('')}
      </div>
      <div class="btn-row" style="margin-top:12px;justify-content:space-between">
        <div class="btn-row">
          <button type="button" class="btn-sec" id="exPrevBtn"${examCurrentIdx === 0 ? ' disabled' : ''}>← Önceki</button>
          <button type="button" class="btn-sec" id="exNextBtn"${examCurrentIdx >= activeExam.questions.length - 1 ? ' disabled' : ''}>Sonraki →</button>
        </div>
        <div class="btn-row">
          <button type="button" class="btn-sec" id="exCancelBtn">İptal</button>
          <button type="button" class="btn-pri" id="exFinishBtn">✓ Sınavı Bitir &amp; Tanısal Karneyi Üret</button>
        </div>
      </div>
    `;

    box.querySelectorAll('input[name="exOpt"]').forEach(r => {
      r.addEventListener('change', () => {
        examAnswers[q.id] = Number(r.value);
        renderActiveExamRunner();
      });
    });
    const prev = $('exPrevBtn');
    if (prev) prev.addEventListener('click', () => { recordCurrentQuestionTime(); examCurrentIdx--; renderActiveExamRunner(); });
    const next = $('exNextBtn');
    if (next) next.addEventListener('click', () => { recordCurrentQuestionTime(); examCurrentIdx++; renderActiveExamRunner(); });
    $('exCancelBtn').addEventListener('click', () => { clearInterval(examTimerHandle); activeExam = null; renderActiveExamRunner(); });
    $('exFinishBtn').addEventListener('click', finishActiveExam);
  }

  function finishActiveExam() {
    if (!activeExam) return;
    recordCurrentQuestionTime();
    clearInterval(examTimerHandle);

    const stu = getActiveStudent();
    const res = C.evaluateExam(activeExam, examAnswers, examTimeSec, getAllOutcomes());

    // Update student mastery, Error Book, Spiral Queue, and Trial History!
    res.outcomeReport.forEach(r => {
      stu.outcomeMastery[r.code] = r.pct;
    });
    if (!Array.isArray(stu.errorBook)) stu.errorBook = [];
    res.wrongItems.forEach(wi => {
      if (!stu.errorBook.some(x => x.questionId === wi.questionId && !x.resolved)) {
        stu.errorBook.unshift(wi);
      }
    });
    if (!Array.isArray(stu.spiralQueue)) stu.spiralQueue = [];
    res.spiralToAdd.forEach(code => {
      if (!stu.spiralQueue.includes(code)) stu.spiralQueue.unshift(code);
    });
    stu.spiralQueue = stu.spiralQueue.slice(0, 8);

    STATE.lastExamResultByStudent[stu.id] = res;
    activeExam = null;
    persist();
    renderExamTab();
    toast(`Tanısal karne üretildi: %${res.overallPct} başarı · ${res.wrongItems.length} soru Hata Defterine ve sarmal tekrara aktarıldı!`);
  }

  function renderDiagnosticCard(res) {
    const box = $('diagnosticResultBox');
    if (!res) {
      box.innerHTML = '<p class="muted-sm">Henüz tamamlanmış bir kazanım sınavı yok. Yukarıdan hedef sınav oluşturup çözün; her kazanım için başarı oranı, süre ve durum etiketi burada üretilir.</p>';
      return;
    }
    box.innerHTML = `
      <div class="diag-head">
        <div>
          <strong>${C.escHtml(res.title)}</strong>
          <div class="muted-sm">${C.escHtml(res.date)} · Doğru: ${res.correct} | Yanlış: ${res.wrong} | Boş: ${res.blank} | Net: <b>${res.net}</b> | Ort. Hız: <b>${res.avgSec} sn/soru</b></div>
        </div>
        <span class="pill-big">%${res.overallPct} Başarı</span>
      </div>
      <div class="table-wrap" style="margin-top:10px">
        <table class="k-tbl">
          <thead><tr><th>Kazanım Kodu</th><th>Ders &amp; Ünite</th><th>D / Y / B</th><th>Başarı</th><th>Ort. Süre</th><th>Durum &amp; Otomatik Aksiyon</th></tr></thead>
          <tbody>
            ${res.outcomeReport.map(r => `
              <tr>
                <td><strong>${C.escHtml(r.code)}</strong></td>
                <td>${C.escHtml(r.subject)} · ${C.escHtml(r.unit)}<br><small>${C.escHtml(r.title)}</small></td>
                <td>${r.correct} / ${r.wrong} / ${r.blank}</td>
                <td><strong>%${r.pct}</strong></td>
                <td>${r.avgSec} sn</td>
                <td><span class="st-pill ${r.status.cls}">${C.escHtml(r.status.label)}</span>${r.pct < 80 ? '<br><small>→ Sarmal tekrara eklendi</small>' : ''}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  // === TAB 5: TOPLU DENEME YÜKLEME (500-600+ ÖĞRENCİ) ===
  function renderBulkTab() {
    const q = C.normTr($('bulkSearch')?.value || '').trim();
    const br = $('bulkBranchFilter')?.value || 'all';

    // Populate branch dropdown cleanly
    const branches = [...new Set(STATE.students.map(s => s.branch))].sort((a, b) => a.localeCompare(b, 'tr'));
    const sel = $('bulkBranchFilter');
    if (sel) {
      sel.innerHTML = '<option value="all">Tüm Şubeler (' + branches.length + ')</option>' +
        branches.map(b => `<option value="${C.escHtml(b)}"${b === br ? ' selected' : ''}>${C.escHtml(b)}</option>`).join('');
    }

    const filtered = STATE.students.filter(s => {
      if (br !== 'all' && s.branch !== br) return false;
      if (q && !C.normTr(s.code + ' ' + s.branch + ' ' + s.target).includes(q)) return false;
      return true;
    }).sort((a, b) => {
      const na = a.trialHistory?.length ? a.trialHistory[a.trialHistory.length - 1].net : 0;
      const nb = b.trialHistory?.length ? b.trialHistory[b.trialHistory.length - 1].net : 0;
      return na - nb; // En çok destek gereken düşük netliler üstte
    });

    const totalPages = Math.max(1, Math.ceil(filtered.length / BULK_PAGE_SIZE));
    if (bulkPage > totalPages) bulkPage = totalPages;
    const start = (bulkPage - 1) * BULK_PAGE_SIZE;
    const slice = filtered.slice(start, start + BULK_PAGE_SIZE);

    $('bulkStatLine').textContent = `Toplam ${STATE.students.length} öğrenci · Filtrelenen: ${filtered.length} · Sayfa ${bulkPage}/${totalPages} (50 kayıt/sayfa yüksek hızlı görünüm)`;
    $('bulkPageInfo').textContent = `Sayfa ${bulkPage} / ${totalPages}`;
    $('bulkPrevBtn').disabled = bulkPage <= 1;
    $('bulkNextBtn').disabled = bulkPage >= totalPages;

    $('bulkTableBody').innerHTML = slice.map((s, idx) => {
      const h = s.trialHistory || [];
      const last = h.length ? h[h.length - 1] : null;
      const prev = h.length > 1 ? h[h.length - 2] : last;
      const delta = last && prev ? Number((last.net - prev.net).toFixed(1)) : 0;
      const weak = (s.spiralQueue && s.spiralQueue[0]) || '—';
      return `<tr${s.id === STATE.activeStudentId ? ' class="active-row"' : ''}>
        <td>${start + idx + 1}</td>
        <td><strong>${C.escHtml(s.code)}</strong></td>
        <td>${C.escHtml(s.branch)}</td>
        <td>${C.escHtml(s.target)}</td>
        <td><strong>${last ? last.net : '—'}</strong></td>
        <td style="color:${delta >= 0 ? '#15803d' : '#b91c1c'};font-weight:750">${delta >= 0 ? '+' : ''}${delta}</td>
        <td><span class="pill-mini">${C.escHtml(weak)}</span></td>
        <td><button type="button" class="mini-btn open-stu-btn" data-sid="${C.escHtml(s.id)}">Kokpitte Aç →</button></td>
      </tr>`;
    }).join('');

    $('bulkTableBody').querySelectorAll('.open-stu-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.activeStudentId = btn.dataset.sid;
        persist();
        switchTab('kokpit');
        toast(`Aktif öğrenci değiştirildi: ${getActiveStudent().code}`);
      });
    });
  }

  // === TAB 6: PRINT-READY A4 KURUMSAL RAPORLAR ===
  function buildA4Html(mode) {
    const stu = getActiveStudent();
    const m = STATE.meta;
    const outcomes = getAllOutcomes();
    const sched = getStudentSchedule(stu);
    const notes = getStudentNotes(stu);
    const header = (title) => `
      <div style="text-align:center;border-bottom:2px solid #481332;padding-bottom:8px;margin-bottom:12px">
        <p style="margin:0;font-weight:700">${C.escHtml(m.gov)}</p>
        <p style="margin:2px 0;font-weight:700">${C.escHtml(m.school)}</p>
        <h1 style="margin:6px 0 2px;font-size:14pt;color:#481332">${C.escHtml(title)}</h1>
        <p style="margin:0;font-size:9.5pt;color:#555">${C.escHtml(m.year)} · Öğrenci: <strong>${C.escHtml(stu.code)} (${C.escHtml(stu.branch)})</strong> · Hedef: ${C.escHtml(stu.target)} · Tarih: ${C.todayIso()}</p>
      </div>`;

    const signTable = `
      <table style="margin-top:16px">
        <tr>
          <td style="text-align:center;width:33%"><strong>Eğitim Koçu / PDR Uzmanı</strong><br><br>${C.escHtml(m.coach)}<br>İmza</td>
          <td style="text-align:center;width:33%"><strong>Öğrenci Onayı</strong><br><br>${C.escHtml(stu.code)}<br>İmza</td>
          <td style="text-align:center;width:34%"><strong>Veli Bilgilendirme</strong><br><br>............................<br>İmza</td>
        </tr>
      </table>`;

    if (mode === 'schedule') {
      const rows = C.DAYS.map((day, dIdx) => {
        const list = sched.filter(s => Number(s.day) === dIdx);
        const text = list.length
          ? list.map(s => `${s.time} [${s.slotType.toUpperCase()}] ${s.subject}: ${s.unit}${s.outcomeCode ? ' (' + s.outcomeCode + ')' : ''}`).join('<br>')
          : 'Dinlenme / Serbest Tekrar';
        const rhy = C.buildDailyRhythm(sched, stu, outcomes, dIdx);
        const act = rhy.tasks.map(t => '• ' + t.title).join('<br>') || '• 20 dk kitap okuma & uyku düzeni';
        return `<tr><td><strong>${day}</strong></td><td>${text}</td><td>${act}</td><td style="text-align:center">☐</td></tr>`;
      }).join('');
      const lastNote = notes[0] ? `<p><strong>Koçluk Kararı (${C.escHtml(notes[0].date)}):</strong> ${C.escHtml(notes[0].decision)}</p>` : '';
      return header('HAFTALIK DERS PROGRAMI VE AKILLI ÇALIŞMA ÇİZELGESİ') +
        `<table><thead><tr><th style="width:12%">Gün</th><th style="width:40%">Okul / Etüt / Bireysel Ders Programı</th><th style="width:42%">Günlük Akıllı Tekrar &amp; Sarmal Görev</th><th style="width:6%">✓</th></tr></thead><tbody>${rows}</tbody></table>` +
        lastNote + signTable;
    }

    if (mode === 'diagnostic') {
      const res = STATE.lastExamResultByStudent[stu.id];
      const sp = C.computeSubjectProgress(stu, outcomes);
      const diagRows = res
        ? res.outcomeReport.map(r => `<tr><td><strong>${C.escHtml(r.code)}</strong></td><td>${C.escHtml(r.subject)} · ${C.escHtml(r.unit)}</td><td>${r.correct}/${r.wrong}/${r.blank}</td><td><strong>%${r.pct}</strong></td><td>${r.avgSec} sn</td><td><strong>${C.escHtml(r.status.label)}</strong></td></tr>`).join('')
        : sp.flatMap(s => s.outcomes).map(o => `<tr><td><strong>${C.escHtml(o.code)}</strong></td><td>${C.escHtml(o.subject)} · ${C.escHtml(o.unit)}</td><td>—</td><td><strong>%${o.studentPct}</strong></td><td>—</td><td><strong>${C.escHtml(o.status.label)}</strong></td></tr>`).join('');
      const errRows = (stu.errorBook || []).slice(0, 6).map((e, i) => `<tr><td>${i + 1}</td><td>${C.escHtml(e.outcomeCode)}</td><td>${C.escHtml(e.stem)}</td><td>${C.escHtml(e.correctChoice)} — ${C.escHtml(e.explanation)}</td></tr>`).join('');
      return header('KAZANIM BAZLI TANISAL SINAV ANALİZ KARNESİ VE HATA DEFTERİ') +
        `<h2>1. Kazanım Bazlı Performans Tablosu</h2><table><thead><tr><th>Kazanım</th><th>Ders &amp; Ünite</th><th>D/Y/B</th><th>Başarı</th><th>Süre</th><th>Durum</th></tr></thead><tbody>${diagRows}</tbody></table>` +
        `<h2>2. Hata Defteri &amp; Sarmal Tekrar Öncelikleri</h2>` +
        (errRows ? `<table><thead><tr><th>#</th><th>Kazanım</th><th>Soru Kökü</th><th>Doğru Çözüm</th></tr></thead><tbody>${errRows}</tbody></table>` : '<p>Açık hata defteri kaydı bulunmamaktadır.</p>') +
        `<p><strong>Sonraki Haftaya Aktarılan Sarmal Tekrar Kazanımları:</strong> ${C.escHtml((stu.spiralQueue || []).join(', ') || 'Yok')}</p>` +
        signTable;
    }

    // mode === 'test' — Printable Personalized Outcome Test + Optical Answer Grid
    const targetCodes = stu.spiralQueue && stu.spiralQueue.length ? stu.spiralQueue : [];
    const examObj = C.buildTargetedExam(getAllQuestions(), {
      grade: stu.grade,
      outcomeCodes: targetCodes,
      count: 8,
      title: `${stu.code} Kişiye Özel Kazanım Tarama Testi`
    });
    const qHtml = examObj.questions.map((q, i) => `
      <div style="margin-bottom:10px;page-break-inside:avoid">
        <p style="margin:0 0 3px"><strong>${i + 1}.</strong> <em>[${C.escHtml(q.outcomeCode)} · ${C.escHtml(q.difficulty)}]</em> ${C.escHtml(q.stem)}</p>
        <p style="margin:0 0 0 14px">${q.options.map(o => C.escHtml(o)).join(' &nbsp;&nbsp; ')}</p>
      </div>`).join('');
    const optGrid = examObj.questions.map((q, i) => `<tr><td><strong>${i + 1}</strong></td><td>${C.escHtml(q.outcomeCode)}</td><td>(A) &nbsp; (B) &nbsp; (C) &nbsp; (D)</td><td>${C.escHtml(q.options[q.answer].slice(0, 1))}</td></tr>`).join('');
    return header(`KİŞİYE ÖZEL KAZANIM TESTİ VE OPTİK CEVAP FORMU (${examObj.questions.length} SORU)`) +
      qHtml +
      `<h2>Optik Cevap Formu &amp; Koç Cevap Anahtarı</h2><table><thead><tr><th>Soru</th><th>Kazanım Kodu</th><th>Öğrenci İşaretleme Alanı</th><th>Anahtar</th></tr></thead><tbody>${optGrid}</tbody></table>`;
  }

  function renderA4ReportTab() {
    document.querySelectorAll('.a4-mode-btn').forEach(b => b.classList.toggle('active', b.dataset.a4 === activeA4Mode));
    $('a4PreviewStage').innerHTML = buildA4Html(activeA4Mode);
  }

  // === INITIALIZE & BIND EVENTS ===
  async function init() {
    try {
      const res = await fetch('kocluk-data.json');
      if (!res.ok) throw new Error('HTTP ' + res.status);
      SEED = await res.json();
    } catch (err) {
      $('pane_kokpit').innerHTML = '<div class="status-banner warn">kocluk-data.json yüklenemedi: ' + C.escHtml(err.message) + '</div>';
      return;
    }

    STATE = C.loadState(SEED);
    demoMode = STATE.students.every(s=>demoId(s.id));
    renderDemoState();

    // Tab buttons
    document.querySelectorAll('.k-tab-btn').forEach(b => {
      b.addEventListener('click', () => switchTab(b.dataset.tab));
    });

    // Top student switcher & filter
    $('activeStudentSelect').addEventListener('change', e => {
      STATE.activeStudentId = e.target.value;
      persist();
      renderActiveTab();
    });
    $('stuQuickFilter').addEventListener('input', renderStudentSwitcher);

    // Institution meta inputs
    ['metaSchool', 'metaCoach', 'metaYear'].forEach(id => {
      const el = $(id);
      if (!el) return;
      el.addEventListener('input', () => {
        STATE.meta.school = $('metaSchool').value;
        STATE.meta.coach = $('metaCoach').value;
        STATE.meta.year = $('metaYear').value;
        persist();
        if (activeTab === 'rapor') renderA4ReportTab();
      });
    });

    // Coaching Note form
    $('addCoachNoteBtn').addEventListener('click', () => {
      const dec = C.maskTcKimlik($('cnDecision').value.trim());
      if (!dec) { toast('Lütfen alınan koçluk kararını yazın.'); return; }
      const stu = getActiveStudent();
      getStudentNotes(stu).unshift({
        id: 'cn_' + Date.now(),
        date: C.todayIso(),
        nextMeeting: $('cnNextDate').value || '',
        decision: dec,
        parentNote: C.maskTcKimlik($('cnParentNote').value.trim())
      });
      $('cnDecision').value = '';
      $('cnParentNote').value = '';
      persist();
      renderKokpit();
      toast('Koçluk görüşme kararı kaydedildi.');
    });

    // Add schedule slot
    $('addSlotBtn').addEventListener('click', () => {
      const stu = getActiveStudent();
      const subj = $('slotSubject').value.trim();
      const unit = $('slotUnit').value.trim();
      if (!subj || !unit) { toast('Ders adı ve ünite/konu bilgisi gereklidir.'); return; }
      getStudentSchedule(stu).push({
        id: 'sl_' + Date.now(),
        day: Number($('slotDay').value),
        time: $('slotTime').value.trim() || '17:00–18:00',
        subject: C.maskTcKimlik(subj),
        unit: C.maskTcKimlik(unit),
        outcomeCode: $('slotOutcome').value || '',
        slotType: $('slotType').value
      });
      $('slotUnit').value = '';
      persist();
      renderScheduleTab();
      toast('Ders programına yeni blok eklendi.');
    });

    // Load preset schedule
    $('loadPresetSchedBtn').addEventListener('click', () => {
      const stu = getActiveStudent();
      const pr = SEED.schedulePresets[stu.grade] || SEED.schedulePresets['8'];
      STATE.schedulesByStudent[stu.id] = pr.map((x, i) => ({ id: 'sl_' + Date.now() + '_' + i, ...x }));
      persist();
      renderScheduleTab();
      toast(`${stu.grade}. sınıf örnek ders programı yüklendi.`);
    });

    // Schedule CSV/Excel import
    $('schedImportFile').addEventListener('change', async e => {
      const f = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!f) return;
      try {
        const rows = await C.parseAnyTableFile(f);
        if (rows.length < 2) throw new Error('Geçerli ders programı satırı bulunamadı.');
        const stu = getActiveStudent();
        const dayMap = { pazartesi: 0, sali: 1, carsamba: 2, persembe: 3, cuma: 4, cumartesi: 5, pazar: 6 };
        const parsedSlots = [];
        for (let i = 1; i < rows.length; i++) {
          const r = rows[i];
          const dKey = C.normTr(r[0] || '');
          const dIdx = dayMap[dKey] !== undefined ? dayMap[dKey] : ((i - 1) % 5);
          parsedSlots.push({
            id: 'imp_' + Date.now() + '_' + i,
            day: dIdx,
            time: r[1] || '09:00–10:00',
            subject: r[2] || 'Matematik',
            unit: r[3] || 'Haftalık Konu',
            outcomeCode: r[4] || '',
            slotType: /etut/i.test(C.normTr(r[5] || '')) ? 'etut' : (/bireysel/i.test(C.normTr(r[5] || '')) ? 'bireysel' : 'okul')
          });
        }
        STATE.schedulesByStudent[stu.id] = parsedSlots;
        persist();
        renderScheduleTab();
        toast(`✓ ${parsedSlots.length} ders bloğu dosyadan içe aktarıldı.`);
      } catch (err) {
        toast('Program içe aktarma hatası: ' + err.message);
      }
    });

    // Schedule Excel export
    $('schedExportXlsxBtn').addEventListener('click', () => {
      if (!global.KR_XLSX) return;
      const stu = getActiveStudent();
      const rows = [['Gün', 'Saat', 'Ders', 'Ünite / Konu', 'Kazanım Kodu', 'Tür']];
      getStudentSchedule(stu).forEach(s => {
        rows.push([C.DAYS[s.day] || 'Pazartesi', s.time, s.subject, s.unit, s.outcomeCode || '', s.slotType]);
      });
      global.KR_XLSX.downloadWorkbook(`KapsaRota-Ders-Programi-${stu.code}.xlsx`, [{ name: 'Haftalik_Program', rows }]);
      toast('Haftalık ders programı Excel (.xlsx) olarak indirildi.');
    });

    // Daily Check-in + Pomodoro
    $('pomoModeSel').addEventListener('change', e => {
      clearInterval(pomoHandle); pomoRunning = false;
      pomoMode = e.target.value;
      pomoSecs = 25 * 60; pomoElapsed = 0;
      $('pomoStartBtn').textContent = '▶ Başlat';
      updatePomoDisplay();
    });
    $('pomoStartBtn').addEventListener('click', () => {
      if (pomoRunning) {
        clearInterval(pomoHandle); pomoRunning = false;
        $('pomoStartBtn').textContent = '▶ Devam';
        return;
      }
      pomoRunning = true;
      $('pomoStartBtn').textContent = '⏸ Duraklat';
      pomoHandle = setInterval(() => {
        if (pomoMode === 'pomo') {
          pomoSecs = Math.max(0, pomoSecs - 1);
          pomoElapsed++;
          if (pomoSecs === 0) { clearInterval(pomoHandle); pomoRunning = false; toast('Pomodoro tamamlandı! 5 dk mola ver.'); }
        } else {
          pomoElapsed++;
        }
        updatePomoDisplay();
      }, 1000);
    });
    $('pomoResetBtn').addEventListener('click', () => {
      clearInterval(pomoHandle); pomoRunning = false;
      pomoSecs = 25 * 60; pomoElapsed = 0;
      $('pomoStartBtn').textContent = '▶ Başlat';
      updatePomoDisplay();
    });
    $('saveCheckinBtn').addEventListener('click', () => {
      const stu = getActiveStudent();
      const d = Number($('ciCorrect').value) || 0;
      const y = Number($('ciWrong').value) || 0;
      const b = Number($('ciBlank').value) || 0;
      const mins = Number($('ciMins').value) || Math.max(15, Math.round(pomoElapsed / 60));
      getStudentLogs(stu).push({
        id: 'log_' + Date.now(),
        date: C.todayIso(),
        subject: $('ciSubject').value.trim() || 'Matematik',
        questions: d + y + b,
        correct: d, wrong: y, blank: b,
        mins,
        note: C.maskTcKimlik($('ciNote').value.trim())
      });
      $('ciNote').value = '';
      persist();
      renderScheduleTab();
      toast('Günlük check-in kaydedildi!');
    });

    // Tab 3: Web Scanner & Coach Approval
    $('webScanBtn').addEventListener('click', runWebScan);
    $('apCancelBtn').addEventListener('click', () => { $('approveModal').hidden = true; editingDraft = null; });
    $('apSavePoolBtn').addEventListener('click', () => {
      if (!editingDraft) return;
      const code = $('apCode').value.trim() || 'GEN.8.1.1';
      const subj = $('apSubject').value.trim() || 'Matematik';
      const diff = $('apDifficulty').value;
      const stem = C.maskTcKimlik($('apStem').value.trim());
      if (!stem) { toast('Soru kökü boş olamaz.'); return; }
      const newQ = {
        id: 'cq_' + Date.now(),
        grade: $('webGrade').value === 'all' ? getActiveStudent().grade : $('webGrade').value,
        subject: subj,
        outcomeCode: code,
        difficulty: diff,
        stem,
        options: [$('apOptA').value.trim(), $('apOptB').value.trim(), $('apOptC').value.trim(), $('apOptD').value.trim()],
        answer: Number($('apAnswer').value),
        explanation: C.maskTcKimlik($('apExplanation').value.trim()),
        sourceName: editingDraft.sourceName,
        sourceUrl: editingDraft.sourceUrl
      };
      STATE.customQuestions.push(newQ);
      if (!getAllOutcomes().some(o => o.code === code)) {
        STATE.customOutcomes.push({
          code, grade: newQ.grade, subject: subj, unit: editingDraft.unit || editingDraft.title,
          title: editingDraft.snippet.slice(0, 140), schoolWeek: 8, schoolProgress: 65,
          sourceUrl: editingDraft.sourceUrl, updatedAt: editingDraft.updatedAt, summary: editingDraft.snippet
        });
      }
      STATE.webResources.unshift({
        title: editingDraft.title, sourceName: editingDraft.sourceName,
        sourceUrl: editingDraft.sourceUrl, updatedAt: editingDraft.updatedAt, outcomeCode: code
      });
      $('approveModal').hidden = true;
      editingDraft = null;
      persist();
      renderWebScannerTab();
      toast(`✓ Onaylandı ve Kurum Havuzuna eklendi (${code} · ${diff}). Artık Sınav Motorunda kullanılabilir!`);
    });

    // Tab 4: Exam Builder
    $('buildExamBtn').addEventListener('click', () => {
      const stu = getActiveStudent();
      const checked = Array.from($('examOutcomeChecks').querySelectorAll('input:checked')).map(i => i.value);
      activeExam = C.buildTargetedExam(getAllQuestions(), {
        grade: stu.grade,
        outcomeCodes: checked,
        difficultyMix: $('examDiffMix').value,
        count: Number($('examQCount').value) || 6,
        durationMins: Number($('examDurMins').value) || 12,
        title: `${stu.code} (${stu.branch}) — Kazanım Bazlı Tanısal Sınav`
      });
      examAnswers = {};
      examTimeSec = {};
      examCurrentIdx = 0;
      examQStart = Date.now();
      examSecondsLeft = activeExam.durationMins * 60;
      startExamClock();
      renderActiveExamRunner();
      $('examRunnerBox').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    $('printExamBtn').addEventListener('click', () => {
      activeA4Mode = 'test';
      switchTab('rapor');
    });

    // Tab 5: Bulk 600-Student Import
    const showBulk = (message, ok) => {
      $('bulkUploadStatus').className = 'status-banner ' + (ok ? 'ok' : 'warn');
      $('bulkUploadStatus').textContent = message;
      $('bulkUploadStatus').hidden = false;
    };
    const clearBulkPreview = () => {
      pendingBulk = null; bulkGeneration++;
      $('bulkPreview').hidden=true;
      $('bulkPreviewNote').textContent='';
      $('bulkPreviewSample').textContent='';
    };
    $('load600Btn').addEventListener('click', () => {
      clearBulkPreview();
      if (!demoMode) previousLocal=STATE;
      const list = C.generateBulk600SchoolStudents(getAllOutcomes());
      STATE = {...STATE, students:list, activeStudentId:list[0].id, schedulesByStudent:{},
        studyLogsByStudent:{}, coachingNotesByStudent:{}, lastExamResultByStudent:{},
        customOutcomes:[], customQuestions:[], webResources:[]};
      demoMode=true; renderDemoState(); bulkPage=1; activeExam=null;
      renderActiveTab();
      showBulk('600 kurgusal kayıt açıldı. Yerel öğrenci dosyaları değiştirilmedi ve örnek kayıtlar kaydedilmiyor.', true);
    });
    $('exitAdvancedDemo').addEventListener('click', () => {
      if (!previousLocal) return;
      clearBulkPreview(); startLocalFromDemo(); bulkPage=1; activeExam=null;
      renderActiveTab();
      showBulk('Yerel öğrenci kayıtları yeniden açıldı.', true);
    });
    $('bulkFileInput').addEventListener('change', async e => {
      const f=e.target.files?.[0]; e.target.value='';
      clearBulkPreview();
      const generation=bulkGeneration;
      if (!f) return;
      try {
        if (f.size>12*1024*1024) throw new Error('12 MB altında kimliksiz bir dosya seçin.');
        const rows=await C.parseAnyTableFile(f);
        if (generation!==bulkGeneration) return;
        const columns=[
          ['Öğrenci Kodu', /^(ogrenci kodu|kod|rumuz|ogrenci kod|student code)$/],
          ['Şube', /^(sube|sinif|sinif sube|sinif\/sube)$/],
          ['Net', /^(net|toplam net|genel net)$/],
          ['Puan', /^(puan|skor|toplam puan)$/],
          ['Matematik', /^mat(ematik)?( net)?$/],
          ['Türkçe', /^turkce( net)?$/],
          ['Fen', /^fen( bilimleri)?( net)?$/],
          ['İnkılap', /^(inkilap|sosyal)( tarihi| bilgiler)?( net)?$/]
        ];
        const headers=(rows[0]||[]).map(h=>C.normTr(h).trim());
        const selected=columns.map(([label,pattern])=>[label,headers.findIndex(h=>pattern.test(h))]).filter(([,i])=>i>=0);
        if (!selected.some(([l])=>l==='Öğrenci Kodu')||!selected.some(([l])=>!['Öğrenci Kodu','Şube','Puan'].includes(l))) {
          throw new Error('Dosyada ayrı Öğrenci Kodu ve Net veya en az bir ders neti sütunu bulunmalı. Ad veya okul numarası kod olarak kullanılmaz.');
        }
        if (rows.length>1501) throw new Error('Bir seferde en fazla 1.500 veri satırı aktarılabilir.');
        const clean=rows.slice(1).filter(row=>row.some(Boolean)).map(row=>selected.map(([label,i])=>{
          const v=String(row[i] ?? '').trim();
          if (label==='Öğrenci Kodu') return validAcademicCode(v.toUpperCase()) ? v.toUpperCase() : '';
          if (label==='Şube') return /^(?:[1-9]|1[0-2])[/ -]?[a-zA-Z]?$/.test(v) ? v.toUpperCase() : '';
          if (!/^-?\d{1,3}(?:[.,]\d{1,2})?$/.test(v)) return '';
          const val=Number(v.replace(',','.'));
          return val>=-50&&val<=(label==='Puan'?500:180)?String(val):'';
        })).filter(row=>row[0]&&row.some((v,i)=>i>0&&selected[i][0]!=='Şube'&&selected[i][0]!=='Puan'&&v!==''));
        if (!clean.length) throw new Error('Geçerli kod ve akademik ölçüm bulunan satır yok.');
        pendingBulk=[selected.map(x=>x[0]),...clean];
        const omitted=headers.length-selected.length;
        $('bulkPreviewNote').textContent=`${clean.length} geçerli satır. ${omitted} sütun aktarılmayacak (örn. ad, kimlik, telefon). Aşağıda yalnız izin verilen alanlar var.`;
        $('bulkPreviewSample').textContent=pendingBulk.slice(0,4).map(row=>row.join('  |  ')).join('\n');
        $('bulkPreview').hidden=false;
        showBulk('Dosya önizlendi. Henüz kayıt oluşturulmadı.',true);
      } catch(err) { if(generation===bulkGeneration) showBulk('Dosya önizleme uyarısı: '+err.message,false); }
    });
    $('bulkCancelBtn').addEventListener('click',()=>{clearBulkPreview();showBulk('Aktarım iptal edildi.',true);});
    $('bulkConfirmBtn').addEventListener('click',()=>{
      if(!pendingBulk) return;
      const [headers,...rows]=pendingBulk;
      const netIndex=headers.indexOf('Net');
      const subjectIndices=headers.map((label,i)=>['Matematik','Türkçe','Fen','İnkılap'].includes(label)?i:-1).filter(i=>i>=0);
      const safeHeaders=netIndex<0 ? [...headers,'Net'] : headers;
      const measuredRows=rows.map(row=>{
        const result=row.slice();
        const index=netIndex<0?headers.length:netIndex;
        if(!result[index]) result[index]=String(subjectIndices.reduce((sum,i)=>sum+Number(row[i]||0),0));
        return result;
      });
      const {imported}=C.mapRowsToBulkExam([safeHeaders,...measuredRows],'Kurum Denemesi');
      if(!imported.length){clearBulkPreview();showBulk('Geçerli satır eşleştirilemedi.',false);return;}
      startLocalFromDemo();
      imported.forEach((item,idx)=>{
        let existing=STATE.students.find(stu=>stu.code===item.code);
        if (!existing) {
          existing={id:'imp_stu_'+Date.now()+'_'+idx,code:item.code,branch:item.branch,grade:item.grade,
            target:C.defaultTargetForGrade(item.grade),trialHistory:[],outcomeMastery:{},errorBook:[],spiralQueue:[]};
          STATE.students.push(existing);
        }
        existing.trialHistory.push(item.trial);
      });
      STATE.activeStudentId=STATE.students[STATE.students.length-1].id;
      bulkPage=1; activeExam=null; persist(); clearBulkPreview(); renderActiveTab();
      showBulk(`${imported.length} akademik satır bu tarayıcıya aktarıldı.`,true);
    });

    $('bulkSearch').addEventListener('input', () => { bulkPage = 1; renderBulkTab(); });
    $('bulkBranchFilter').addEventListener('change', () => { bulkPage = 1; renderBulkTab(); });
    $('bulkPrevBtn').addEventListener('click', () => { if (bulkPage > 1) { bulkPage--; renderBulkTab(); } });
    $('bulkNextBtn').addEventListener('click', () => { bulkPage++; renderBulkTab(); });

    // Yeni Öğrenci / Ara Sınıf Ekleme Çekmecesi
    const toggleNewDrawer = show => {
      const dr = $('newStuDrawer');
      if (!dr) return;
      dr.hidden = typeof show === 'boolean' ? !show : !dr.hidden;
    };
    if ($('toggleNewStuBtn')) $('toggleNewStuBtn').addEventListener('click', () => toggleNewDrawer());
    if ($('closeNewStuBtn')) $('closeNewStuBtn').addEventListener('click', () => toggleNewDrawer(false));
    if ($('nsGrade')) {
      $('nsGrade').addEventListener('change', () => {
        const g = $('nsGrade').value;
        const cnt = STATE.students.filter(s => s.grade === g).length + 1;
        if ($('nsCode')) $('nsCode').value = `OGR-${g}A-${String(cnt).padStart(2, '0')}`;
        if ($('nsBranch')) $('nsBranch').value = `${g}/A`;
        if ($('nsTarget')) $('nsTarget').value = C.defaultTargetForGrade(g);
      });
    }
    if ($('nsCreateBtn')) {
      $('nsCreateBtn').addEventListener('click', () => {
        const g = ($('nsGrade')?.value || '5').trim();
        const code=String($('nsCode')?.value||'').trim().toUpperCase();
        if(!validAcademicCode(code)){toast('OGR-8A-01 gibi bir öğrenci kodu kullanın; kimlik veya ad girmeyin.');return;}
        startLocalFromDemo();
        if(STATE.students.some(stu=>stu.code===code)){toast('Bu öğrenci kodu zaten kayıtlı.');return;}
        const branch = C.maskTcKimlik(($('nsBranch')?.value || `${g}/A`).trim()) || `${g}/A`;
        const target = C.maskTcKimlik(($('nsTarget')?.value || C.defaultTargetForGrade(g)).trim()) || C.defaultTargetForGrade(g);
        const ara = C.isAraSinif(g);
        const id = 'stu_new_' + Date.now();

        const newStu = {
          id,
          code,
          branch,
          grade: g,
          target,
          trialHistory: [],
          outcomeMastery: {},
          errorBook: [],
          spiralQueue: []
        };
        STATE.students.unshift(newStu);
        STATE.activeStudentId = id;
        const preset = (SEED.schedulePresets && (SEED.schedulePresets[g] || SEED.schedulePresets['8'])) || [];
        STATE.schedulesByStudent[id] = preset.map((s, i) => ({ id: `${id}_sl_${i + 1}`, ...s }));
        STATE.studyLogsByStudent[id] = [];
        STATE.coachingNotesByStudent[id] = [];
        persist();
        toggleNewDrawer(false);
        activeExam = null;
        renderActiveTab();
        toast(`${code} (${g}. sınıf${ara ? ' · Ara Sınıf' : ''}) hazır haftalık programıyla eklendi.`);
      });
    }

    // Tab 6: A4 Reports
    document.querySelectorAll('.a4-mode-btn').forEach(b => {
      b.addEventListener('click', () => { activeA4Mode = b.dataset.a4; renderA4ReportTab(); });
    });
    $('dlA4DocxBtn').addEventListener('click', () => {
      const stu = getActiveStudent();
      const map = {
        schedule: [`KapsaRota-Haftalik-Program-${stu.code}.docx`, 'Haftalık Ders Programı ve Çalışma Çizelgesi'],
        diagnostic: [`KapsaRota-Kazanim-Karnesi-${stu.code}.docx`, 'Kazanım Bazlı Sınav Analiz Karnesi'],
        test: [`KapsaRota-Kazanim-Testi-${stu.code}.docx`, 'Kişiye Özel Kazanım Testi ve Optik Form']
      };
      const [fn, title] = map[activeA4Mode];
      if (global.KR_DOCX && typeof global.KR_DOCX.downloadHtmlAsDocx === 'function') {
        global.KR_DOCX.downloadHtmlAsDocx(fn, title, buildA4Html(activeA4Mode));
        toast(`${title} A4 Word (.docx) olarak indirildi.`);
      }
    });
    $('printA4Btn').addEventListener('click', () => {
      const html = buildA4Html(activeA4Mode);
      if (global.KR_DOCX && typeof global.KR_DOCX.exportPdf === 'function') {
        global.KR_DOCX.exportPdf('KapsaRota A4 Koçluk Raporu', html);
      } else {
        window.print();
      }
    });

    // Reset all local state
    $('resetAllKoclukBtn').addEventListener('click', () => {
      try { localStorage.removeItem(C.STORE_KEY); } catch (_) {}
      STATE = C.createDefaultState(SEED);
      activeExam = null;
      lastWebScan = null;
      renderActiveTab();
      toast('Koçluk paneli örnek öğrenci durumuna sıfırlandı.');
    });

    // Initial render
    renderActiveTab();
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
