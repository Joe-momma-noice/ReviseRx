/* ==========================================================================
   ReviseRx — Application Engine (4,000+ MCQs, Zero-Lag Filtering, SM-2, Mocks)
   ========================================================================== */

const COURSES = [
  {
    id: 'pharmacology',
    name: 'Pharmacology',
    short: 'Pharmacology',
    icon: '&#x1F48A;',
    color: '#4f46e5',
    desc: 'ANS, CNS, CV, antimicrobials, endocrine, autacoids, toxicology & receptor kinetics.',
    syllabus: [
      'Pharmacokinetics & Pharmacodynamics (ADME, Vd, CL, t1/2, receptors)',
      'Autonomic Nervous System (Cholinergics, Adrenergics, Blockers)',
      'Cardiovascular & Renal Pharmacology (Antihypertensives, Antiarrhythmics, Diuretics)',
      'Antimicrobial & Antiviral Chemotherapy (Beta-lactams, TB, HIV/ART, Malaria)',
      'CNS Pharmacology (Anesthetics, Antiepileptics, Opioids, Psychotropics)',
      'Endocrine, Immunopharmacology & Clinical Toxicology (Antidotes)'
    ]
  },
  {
    id: 'therapeutics',
    name: 'Integrated Therapeutics',
    short: 'Therapeutics',
    icon: '&#x1FA7A;',
    color: '#059669',
    desc: 'AAU clinical cases, Ethiopian STG, heart failure, diabetes, ID, pediatrics & ward care.',
    syllabus: [
      'Cardiovascular Therapeutics (HTN, HFrEF, ACS, Atrial Fibrillation, VTE)',
      'Infectious Diseases & Ethiopian STG (CAP, Sepsis, TB, HIV/ART, Malaria)',
      'Endocrinology (T1DM/T2DM, DKA/HHS, Thyroid Disorders)',
      'Respiratory & GI Therapeutics (Asthma, COPD, PUD, Cirrhosis, IBD)',
      'Renal, Electrolytes & Fluid Management (AKI, CKD, Hyperkalemia)',
      'Pediatrics, Geriatrics & Obstetrics Clinical Pharmacy'
    ]
  },
  {
    id: 'ipp',
    name: 'Integrated Physical Pharmacy & Pharmaceutics (IPP)',
    short: 'IPP',
    icon: '&#x2697;&#xFE0F;',
    color: '#0284c7',
    desc: 'pKa/Henderson-Hasselbalch, rheology, colloids, stability (Zone IV), dissolution & dosage forms.',
    syllabus: [
      'Ionic Equilibria, pKa, Buffers & Isotonicity Calculations',
      'Solubility, Partition Coefficient & Noyes-Whitney Dissolution',
      'Interfacial Phenomena, Surfactants, Emulsions & Suspensions (HLB, Stokes)',
      'Rheology, Micromeritics & Powder Flow (Hausner Ratio, Carr Index)',
      'Chemical Kinetics & ICH Climatic Zone IV Stability (30°C / 75% RH)',
      'Solid, Liquid, Sterile & Controlled-Release Dosage Forms'
    ]
  },
  {
    id: 'analysis',
    name: 'Pharmaceutical Analysis',
    short: 'Pharm. Analysis',
    icon: '&#x1F52C;',
    color: '#7c3aed',
    desc: 'HPLC, UV-Vis Beer-Lambert, IR/NMR/MS, titrimetry, Karl Fischer & ICH Q2 validation.',
    syllabus: [
      'Acid-Base, Non-Aqueous, Redox & Complexometric (EDTA) Titrimetry',
      'UV-Visible Spectrophotometry & Beer-Lambert Law Calculations',
      'Chromatography: HPLC, RP-HPLC, GC, TLC & Van Deemter Efficiency',
      'IR, NMR & Mass Spectrometry Structural Elucidation',
      'Moisture & Compendial Assays (Karl Fischer, Loss on Drying, Dissolution)',
      'Analytical Method Validation (ICH Q2: Accuracy, Precision, LOD, LOQ, Linearity)'
    ]
  },
  {
    id: 'law_ethics',
    name: 'Pharmacy Law & Ethics',
    short: 'Law & Ethics',
    icon: '&#x2696;&#xFE0F;',
    color: '#d97706',
    desc: 'Ethiopian EFDA Proclamation 1112/2019, controlled substances, bioethics & patient safety.',
    syllabus: [
      'EFDA Proclamation No. 1112/2019 & Ethiopian Medicines Regulatory Framework',
      'Licensing, Registration, Good Pharmacy Practice (GPP) & Pharmacovigilance',
      'Narcotic Drugs & Psychotropic Substances (NDPS) Control & Recordkeeping',
      'Biomedical Ethics (Autonomy, Beneficence, Non-Maleficence, Justice)',
      'Informed Consent, Patient Confidentiality & Professional Malpractice',
      'Prescription Validity, Generic Substitution & Dispensing Standards'
    ]
  }
];

const COURSE_MAP = Object.fromEntries(COURSES.map(c => [c.id, c]));

const STORAGE_KEY = 'reviserx_state_v3';

class ReviseRxApp {
  constructor() {
    this.questions = [];
    this.cocQuestions = [];
    this.byId = new Map();
    this.state = this.loadState();

    // Q-Bank runtime state
    this.qbCourse = 'all';
    this.qbTopic = 'all';
    this.qbStatus = 'all';
    this.qbMode = 'study';
    this.qbSearch = '';
    this.qbPool = [];
    this.qbIndex = 0;
    this.struckOptions = {}; // qId -> Set of option indices
    this.stemHighlighted = new Set();
    this.examPendingChoice = {}; // qId -> idx (when in exam mode)

    // COC Exams runtime state
    this.cocCategory = 'all';
    this.cocExam = 'all';
    this.cocStatus = 'all';
    this.cocSearch = '';
    this.cocPool = [];
    this.cocIndex = 0;

    // Mock runtime state
    this.mock = null;
    this.mockTimer = null;

    // Clinchers pagination
    this.clincherLimit = 36;

    // Mistake Log card state
    this.mistakeFlipped = false;
  }

  defaultState() {
    return {
      theme: 'light',
      dailyGoal: 30,
      dailyLog: {}, // YYYY-MM-DD -> count
      streak: 0,
      bestStreak: 0,
      answers: {}, // qId -> { chosen, correct, ts }
      flags: {}, // qId -> true
      mistakes: {}, // qId -> { interval, ease, due, reps }
      clinchers: {}, // qId -> 'learn' | 'shaky' | 'master'
      curriculum: {} // "courseId::idx" -> true
    };
  }

  loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return this.defaultState();
      return { ...this.defaultState(), ...JSON.parse(raw) };
    } catch {
      return this.defaultState();
    }
  }

  saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (e) {
      console.warn('Could not persist state:', e);
    }
  }

  todayKey() {
    return new Date().toISOString().slice(0, 10);
  }

  async init() {
    this.applyTheme();
    await this.loadQuestionShards();
    await this.loadCocShard();
    this.bindEvents();
    this.refreshAllHeaderBadges();
    this.renderDashboard();
    this.buildQBankPool();
    this.buildCocPool();
    this.renderCurriculum();
  }

  async loadQuestionShards() {
    const shards = window.REVISERX_SHARDS || {};
    const collected = [];

    for (const course of COURSES) {
      let arr = shards[course.id];
      if (!Array.isArray(arr) || !arr.length) {
        try {
          const res = await fetch(`data/${course.id}.json`);
          if (res.ok) arr = await res.json();
        } catch {
          arr = [];
        }
      }
      if (Array.isArray(arr)) {
        for (const q of arr) {
          if (!q || !q.stem || !Array.isArray(q.options) || q.options.length < 4) continue;
          const norm = {
            id: String(q.id),
            course: course.id,
            topic: q.topic || course.short,
            type: q.type || 'Single Best Answer',
            stem: q.stem,
            options: q.options.slice(0, 4),
            correct: Number(q.correct) || 0,
            explanation: q.explanation || `Correct answer: ${q.options[q.correct] || ''}.`,
            clincher: q.clincher || (q.explanation ? q.explanation.split('.')[0] + '.' : ''),
            source_title: q.source_title || 'Open Clinical Pharmacy Bank',
            source_url: q.source_url || '',
            isAAU: String(q.id).startsWith('seed_') || String(q.id).startsWith('afri_') || /efda|ethiopi|aau|proclamation|zone iv/i.test(q.stem + ' ' + (q.source_title || ''))
          };
          collected.push(norm);
          this.byId.set(norm.id, norm);
        }
      }
    }
    this.questions = collected;
  }

  async loadCocShard() {
    let arr = window.REVISERX_COC;
    if (!Array.isArray(arr) || !arr.length) {
      try {
        const res = await fetch('data/coc_exams.json');
        if (res.ok) arr = await res.json();
      } catch {
        arr = [];
      }
    }
    const collected = [];
    if (Array.isArray(arr)) {
      for (const q of arr) {
        if (!q || !q.stem || !Array.isArray(q.options) || q.options.length < 4) continue;
        const norm = {
          id: String(q.id),
          course: 'therapeutics',
          exam: q.exam || 'Ethiopian Pharmacy COC Exam',
          category: q.category || 'COC Exam',
          topic: q.exam || 'COC Exam',
          stem: q.stem,
          options: q.options.slice(0, 4),
          correct: Number(q.correct) || 0,
          explanation: q.explanation || `Correct answer: ${q.options[q.correct] || ''}.`,
          isCoc: true
        };
        collected.push(norm);
        this.byId.set(norm.id, norm);
      }
    }
    this.cocQuestions = collected;
  }

  bindEvents() {
    const searchEl = document.getElementById('qbank-search');
    let debounceTimer = null;
    searchEl.addEventListener('input', e => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        this.qbSearch = e.target.value.trim().toLowerCase();
        this.buildQBankPool();
      }, 180);
    });

    document.getElementById('qbank-topic').addEventListener('change', e => {
      this.qbTopic = e.target.value;
      this.buildQBankPool();
    });

    document.getElementById('qbank-status').addEventListener('change', e => {
      this.qbStatus = e.target.value;
      this.buildQBankPool();
    });

    document.getElementById('qbank-mode').addEventListener('change', e => {
      this.qbMode = e.target.value;
      this.renderQBankQuestion();
    });

    document.getElementById('jump-input').addEventListener('keydown', e => {
      if (e.key === 'Enter') this.jumpToQuestion();
    });

    // COC Exams filter listeners
    const cocSearchEl = document.getElementById('coc-search');
    if (cocSearchEl) {
      let cocTimer = null;
      cocSearchEl.addEventListener('input', e => {
        clearTimeout(cocTimer);
        cocTimer = setTimeout(() => {
          this.cocSearch = e.target.value.trim().toLowerCase();
          this.buildCocPool();
        }, 180);
      });
      document.getElementById('coc-exam-select').addEventListener('change', e => {
        this.cocExam = e.target.value;
        this.buildCocPool();
      });
      document.getElementById('coc-status').addEventListener('change', e => {
        this.cocStatus = e.target.value;
        this.buildCocPool();
      });
      document.getElementById('coc-jump-input').addEventListener('keydown', e => {
        if (e.key === 'Enter') this.jumpToCocQuestion();
      });
    }

    document.addEventListener('keydown', e => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
      const key = e.key.toLowerCase();
      if (key === 'l') {
        e.preventDefault();
        this.toggleLabDrawer();
        return;
      }
      if (key === 'escape') {
        this.closeLabDrawer();
        return;
      }
      const qbankActive = document.getElementById('view-qbank').classList.contains('active');
      const cocActive = document.getElementById('view-coc') && document.getElementById('view-coc').classList.contains('active');

      if (qbankActive && this.qbPool.length) {
        if (['1', '2', '3', '4'].includes(key)) this.selectOption(Number(key) - 1);
        else if (key === 'n' || e.key === 'ArrowRight') this.stepQuestion(1);
        else if (key === 'p' || e.key === 'ArrowLeft') this.stepQuestion(-1);
        else if (key === 'f') this.toggleFlag(this.qbPool[this.qbIndex].id);
      } else if (cocActive && this.cocPool.length) {
        if (['1', '2', '3', '4'].includes(key)) this.selectCocOption(Number(key) - 1);
        else if (key === 'n' || e.key === 'ArrowRight') this.stepCocQuestion(1);
        else if (key === 'p' || e.key === 'ArrowLeft') this.stepCocQuestion(-1);
        else if (key === 'f') this.toggleCocFlag(this.cocPool[this.cocIndex].id);
      }
    });
  }

  /* ========================================================================
     Theme & Navigation
     ======================================================================== */
  applyTheme() {
    document.documentElement.setAttribute('data-theme', this.state.theme);
    const btn = document.getElementById('theme-toggle-btn');
    if (btn) {
      btn.innerHTML = this.state.theme === 'dark'
        ? '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>'
        : '<svg viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    }
  }

  toggleTheme() {
    this.state.theme = this.state.theme === 'dark' ? 'light' : 'dark';
    this.saveState();
    this.applyTheme();
  }

  toggleMobileSidebar() {
    const sb = document.getElementById('sidebar');
    if (sb) sb.classList.toggle('mobile-open');
  }

  navigate(viewId) {
    document.querySelectorAll('.view-section').forEach(s => s.classList.remove('active'));
    const target = document.getElementById(`view-${viewId}`);
    if (target) target.classList.add('active');

    document.querySelectorAll('.nav-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.view === viewId);
    });

    const titles = {
      dashboard: 'Dashboard',
      qbank: 'Question Bank',
      coc: 'COC Exams',
      mocks: 'Timed Mocks',
      clinchers: 'Clinchers',
      mistakes: 'Mistake Log',
      curriculum: 'Curriculum'
    };
    const topTitle = document.getElementById('topbar-title');
    if (topTitle) topTitle.textContent = titles[viewId] || 'ReviseRx';

    const sb = document.getElementById('sidebar');
    if (sb) sb.classList.remove('mobile-open');

    if (viewId === 'dashboard') this.renderDashboard();
    if (viewId === 'qbank') {
      this.renderQBankCoursePills();
      this.renderQBankQuestion();
      this.renderQBankRail();
    }
    if (viewId === 'coc') {
      this.renderCocCategoryPills();
      this.renderCocQuestion();
      this.renderCocRail();
    }
    if (viewId === 'clinchers') this.renderClinchers();
    if (viewId === 'mistakes') this.renderMistakeLog();
    if (viewId === 'curriculum') this.renderCurriculum();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  toggleLabDrawer() {
    const drawer = document.getElementById('lab-drawer');
    if (drawer.classList.contains('open')) this.closeLabDrawer();
    else this.openLabDrawer();
  }
  openLabDrawer() {
    document.getElementById('lab-drawer').classList.add('open');
    document.getElementById('drawer-backdrop').classList.add('open');
  }
  closeLabDrawer() {
    document.getElementById('lab-drawer').classList.remove('open');
    document.getElementById('drawer-backdrop').classList.remove('open');
  }

  toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  /* ========================================================================
     Dashboard (Command Centre)
     ======================================================================== */
  getDueMistakeIds() {
    const now = Date.now();
    return Object.entries(this.state.mistakes)
      .filter(([id, m]) => this.byId.has(id) && (!m.due || m.due <= now))
      .map(([id]) => id);
  }

  refreshAllHeaderBadges() {
    document.getElementById('header-streak').textContent = this.state.streak;
    const due = this.getDueMistakeIds().length;
    const badge = document.getElementById('mistake-nav-badge');
    if (badge) {
      badge.textContent = due;
      badge.classList.toggle('zero', due === 0);
      badge.classList.toggle('alert', due > 0);
    }
    const qbBadge = document.getElementById('qbank-nav-badge');
    if (qbBadge) qbBadge.textContent = this.questions.length.toLocaleString();
    const cocBadge = document.getElementById('coc-nav-badge');
    if (cocBadge) cocBadge.textContent = this.cocQuestions.length.toLocaleString();
  }

  renderDashboard() {
    const bankTotal = this.questions.length;
    const cocTotal = this.cocQuestions.length;
    const combinedTotal = bankTotal + cocTotal;
    const uniqueCocPapers = new Set(this.cocQuestions.map(q => q.exam)).size;
    const ansEntries = Object.values(this.state.answers);
    const answered = ansEntries.length;
    const correct = ansEntries.filter(a => a.correct).length;
    const acc = answered ? Math.round((correct / answered) * 100) : 0;

    const coveragePct = combinedTotal ? Math.min(100, (answered / Math.min(combinedTotal, 500)) * 100) : 0;
    const readiness = answered ? Math.round(acc * 0.72 + coveragePct * 0.28) : 0;

    document.getElementById('hero-bank-count').textContent =
      `${combinedTotal.toLocaleString()} Verified Questions • 5 AAU Courses + ${uniqueCocPapers} COC Papers`;
    document.getElementById('kpi-total').textContent = combinedTotal.toLocaleString();
    document.getElementById('kpi-accuracy').textContent = answered ? `${acc}%` : '—';
    document.getElementById('kpi-mistakes').textContent = this.getDueMistakeIds().length;
    document.getElementById('kpi-best-streak').textContent = this.state.bestStreak;

    // Readiness Ring
    const circ = 251.2;
    document.getElementById('readiness-pct').textContent = `${readiness}%`;
    document.getElementById('readiness-meta').textContent =
      answered ? `${correct}/${answered} correct` : 'Answer Qs to calibrate';
    document.getElementById('ring-readiness').style.strokeDashoffset = circ * (1 - readiness / 100);

    // Daily Goal Ring
    const todayCount = this.state.dailyLog[this.todayKey()] || 0;
    const goal = this.state.dailyGoal || 30;
    const dailyPct = Math.min(100, (todayCount / goal) * 100);
    document.getElementById('daily-progress-text').textContent = `${todayCount}/${goal}`;
    document.getElementById('ring-daily').style.strokeDashoffset = circ * (1 - dailyPct / 100);

    // 5 Core Course Mastery Rows (Revise MSRA / Segmented Progress Style)
    const grid = document.getElementById('dashboard-courses-grid');
    grid.innerHTML = COURSES.map(c => {
      const cQs = this.questions.filter(q => q.course === c.id);
      const cAns = cQs.filter(q => this.state.answers[q.id]);
      const cOk = cAns.filter(q => this.state.answers[q.id].correct);
      const cBad = cAns.length - cOk.length;
      const pct = cQs.length ? Math.round((cAns.length / cQs.length) * 100) : 0;
      const cAcc = cAns.length ? Math.round((cOk.length / cAns.length) * 100) : null;

      const totalSegs = 20;
      const filledSegs = cQs.length ? Math.min(totalSegs, Math.round((cAns.length / cQs.length) * totalSegs)) : 0;
      const minVisible = cAns.length > 0 && filledSegs === 0 ? 1 : filledSegs;
      const okSegs = cAns.length ? Math.round((cOk.length / cAns.length) * minVisible) : 0;
      const badSegs = minVisible - okSegs;
      let ticksHtml = '';
      for (let i = 0; i < totalSegs; i++) {
        let tCls = 'seg-tick';
        if (i < okSegs) tCls += ' ok';
        else if (i < okSegs + badSegs) tCls += ' bad';
        ticksHtml += `<span class="${tCls}"></span>`;
      }

      return `
        <div class="course-row" onclick="app.openFilteredQBank('${c.id}', 'all')">
          <div>
            <div class="course-row-title">
              <span class="course-dot" style="background:${c.color}"></span>
              ${c.name}
            </div>
            <div class="course-row-sub">${c.desc}</div>
          </div>
          <div>
            <div class="seg-bar" aria-label="Course mastery progress">${ticksHtml}</div>
            <div class="seg-meta">
              <span>${cAns.length.toLocaleString()} / ${cQs.length.toLocaleString()} done (${pct}%)</span>
              <span>${cAcc !== null ? cAcc + '% accuracy' : 'Not started'}</span>
            </div>
          </div>
          <div>
            <button class="btn btn-secondary btn-sm" onclick="event.stopPropagation(); app.openFilteredQBank('${c.id}', 'all')">Practise &#x2192;</button>
          </div>
        </div>
      `;
    }).join('');

    // Weak Topics Radar
    const topicStats = {};
    for (const [id, rec] of Object.entries(this.state.answers)) {
      const q = this.byId.get(id);
      if (!q) continue;
      const cInfo = COURSE_MAP[q.course];
      const key = q.isCoc ? `COC: ${q.exam}` : `${cInfo ? cInfo.short : 'Course'}: ${q.topic}`;
      if (!topicStats[key]) topicStats[key] = { ok: 0, total: 0 };
      topicStats[key].total++;
      if (rec.correct) topicStats[key].ok++;
    }
    const sorted = Object.entries(topicStats)
      .sort((a, b) => (a[1].ok / a[1].total) - (b[1].ok / b[1].total))
      .slice(0, 5);

    const weakEl = document.getElementById('weak-topics-list');
    if (!sorted.length) {
      weakEl.innerHTML = `<div style="padding:16px;border-radius:10px;background:var(--bg-canvas);border:1px solid var(--border);font-size:13px;color:var(--text-muted);">Answer a few questions to unlock your live topic performance radar.</div>`;
    } else {
      weakEl.innerHTML = sorted.map(([label, st]) => {
        const pct = Math.round((st.ok / st.total) * 100);
        const col = pct < 60 ? '#ef4444' : pct < 80 ? '#f59e0b' : '#10b981';
        return `
          <div style="margin-bottom:12px;">
            <div style="display:flex;justify-content:space-between;font-size:12.5px;font-weight:600;margin-bottom:5px;">
              <span>${this.esc(label)}</span>
              <span style="color:${col}">${pct}% (${st.ok}/${st.total})</span>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%;background:${col}"></div></div>
          </div>
        `;
      }).join('');
    }
  }

  cycleDailyGoal() {
    const goals = [20, 30, 50, 75, 100];
    const idx = goals.indexOf(this.state.dailyGoal);
    this.state.dailyGoal = goals[(idx + 1) % goals.length];
    this.saveState();
    this.renderDashboard();
    this.toast(`Daily goal updated to ${this.state.dailyGoal} questions`);
  }

  startSmartPractice() {
    this.openFilteredQBank('all', 'unseen');
  }

  openFilteredQBank(courseId, status) {
    this.qbCourse = courseId;
    this.qbTopic = 'all';
    this.qbStatus = status;
    this.qbSearch = '';
    document.getElementById('qbank-search').value = '';
    document.getElementById('qbank-status').value = status;
    this.buildQBankPool();
    this.navigate('qbank');
  }

  resetProgressPrompt() {
    if (!confirm('Reset all your answered questions, streaks, mistake log, and checklist progress?')) return;
    const theme = this.state.theme;
    this.state = { ...this.defaultState(), theme };
    this.saveState();
    this.refreshAllHeaderBadges();
    this.renderDashboard();
    this.buildQBankPool();
    this.toast('Progress reset cleanly');
  }

  /* ========================================================================
     Question Bank Engine
     ======================================================================== */
  renderQBankCoursePills() {
    const container = document.getElementById('qbank-course-pills');
    const allBtn = `
      <button class="filter-pill ${this.qbCourse === 'all' ? 'active' : ''}" onclick="app.setQBankCourse('all')">
        All 5 Courses <span class="pill-count">${this.questions.length.toLocaleString()}</span>
      </button>
    `;
    const courseBtns = COURSES.map(c => {
      const cnt = this.questions.filter(q => q.course === c.id).length;
      return `
        <button class="filter-pill ${this.qbCourse === c.id ? 'active' : ''}" onclick="app.setQBankCourse('${c.id}')">
          ${c.short} <span class="pill-count">${cnt.toLocaleString()}</span>
        </button>
      `;
    }).join('');
    container.innerHTML = allBtn + courseBtns;
  }

  setQBankCourse(courseId) {
    this.qbCourse = courseId;
    this.qbTopic = 'all';
    this.buildQBankPool();
    this.renderQBankCoursePills();
  }

  populateTopicDropdown() {
    const base = this.qbCourse === 'all'
      ? this.questions
      : this.questions.filter(q => q.course === this.qbCourse);
    const counts = {};
    for (const q of base) {
      counts[q.topic] = (counts[q.topic] || 0) + 1;
    }
    const topics = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 60);
    const sel = document.getElementById('qbank-topic');
    sel.innerHTML = `<option value="all">All Topics (${Object.keys(counts).length})</option>` +
      topics.map(([t, cnt]) => `<option value="${this.escAttr(t)}" ${this.qbTopic === t ? 'selected' : ''}>${this.esc(t)} (${cnt})</option>`).join('');
  }

  buildQBankPool() {
    this.populateTopicDropdown();
    const s = this.qbSearch;
    this.qbPool = this.questions.filter(q => {
      if (this.qbCourse !== 'all' && q.course !== this.qbCourse) return false;
      if (this.qbTopic !== 'all' && q.topic !== this.qbTopic) return false;
      if (this.qbStatus === 'unseen' && this.state.answers[q.id]) return false;
      if (this.qbStatus === 'incorrect' && (!this.state.answers[q.id] || this.state.answers[q.id].correct)) return false;
      if (this.qbStatus === 'flagged' && !this.state.flags[q.id]) return false;
      if (this.qbStatus === 'aau' && !q.isAAU) return false;
      if (s) {
        const hay = (q.stem + ' ' + q.topic + ' ' + q.options.join(' ') + ' ' + q.explanation).toLowerCase();
        if (!hay.includes(s)) return false;
      }
      return true;
    });
    this.qbIndex = 0;
    this.renderQBankCoursePills();
    this.renderQBankQuestion();
    this.renderQBankRail();
  }

  shuffleCurrentPool() {
    for (let i = this.qbPool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.qbPool[i], this.qbPool[j]] = [this.qbPool[j], this.qbPool[i]];
    }
    this.qbIndex = 0;
    this.renderQBankQuestion();
    this.renderQBankRail();
    this.toast(`Shuffled ${this.qbPool.length.toLocaleString()} questions`);
  }

  renderQBankQuestion() {
    const stage = document.getElementById('qbank-stage');
    if (!this.qbPool.length) {
      stage.innerHTML = `
        <div class="empty-state">
          <h3 style="margin:0 0 6px;color:var(--text-primary);">No matching questions</h3>
          <p style="margin:0 0 16px;">Try clearing your search or switching the status filter back to All.</p>
          <button class="btn btn-primary btn-sm" onclick="app.openFilteredQBank('all', 'all')">Show All Questions</button>
        </div>
      `;
      return;
    }

    const q = this.qbPool[this.qbIndex];
    const course = COURSE_MAP[q.course];
    const ans = this.state.answers[q.id];
    const isFlagged = !!this.state.flags[q.id];
    const isHighlighted = this.stemHighlighted.has(q.id);
    const struck = this.struckOptions[q.id] || new Set();
    const pending = this.examPendingChoice[q.id];
    const progressPct = Math.round(((this.qbIndex + 1) / this.qbPool.length) * 100);

    const letters = ['A', 'B', 'C', 'D'];
    const optionsHtml = q.options.map((opt, idx) => {
      let cls = 'option-btn';
      let badge = letters[idx];
      if (ans) {
        if (idx === q.correct) { cls += ' correct'; badge = '&#x2713;'; }
        else if (idx === ans.chosen) { cls += ' wrong'; badge = '&#x2715;'; }
      } else if (this.qbMode === 'exam' && pending === idx) {
        cls += ' selected';
      }
      if (struck.has(idx) && !ans) cls += ' struck';

      return `
        <div class="option-row">
          <button class="${cls}" ${ans ? 'disabled' : ''} onclick="app.selectOption(${idx})">
            <span class="option-left">
              <span class="option-letter">${badge}</span>
              <span class="option-text">${this.esc(opt)}</span>
            </span>
            ${!ans ? '<span class="option-plus" aria-hidden="true">+</span>' : ''}
          </button>
          ${!ans ? `<button class="strike-btn" title="Cross out option" onclick="app.toggleStrike('${q.id}', ${idx})">&#x2715;</button>` : ''}
        </div>
      `;
    }).join('');

    const examSubmitBar = (!ans && this.qbMode === 'exam' && pending !== undefined)
      ? `<div style="margin-top:16px;"><button class="btn btn-primary" onclick="app.commitAnswer(${pending})">Submit Answer</button></div>`
      : '';

    const expHtml = ans ? `
      <div class="explanation-box ${ans.correct ? 'is-correct' : 'is-wrong'}">
        <div class="exp-header">
          <div class="exp-verdict ${ans.correct ? 'ok' : 'bad'}">
            ${ans.correct ? 'Correct' : `Incorrect — Answer is ${letters[q.correct]}`}
          </div>
          <div style="display:flex;gap:6px;">
            <button class="tool-chip" onclick="app.addToMistakeLog('${q.id}')">Add to Mistake Log</button>
            <button class="tool-chip" onclick="app.retryQuestion('${q.id}')">Retry</button>
          </div>
        </div>
        <p class="exp-body">${this.esc(q.explanation)}</p>
        ${q.clincher ? `
          <div class="clincher-callout">
            <div class="clincher-label">Exam Clues &amp; Clincher</div>
            <div class="clincher-text">${this.esc(q.clincher)}</div>
          </div>
        ` : ''}
        <div class="exp-footer">
          <span>Source: ${q.source_url ? `<a href="${this.escAttr(q.source_url)}" target="_blank" rel="noopener">${this.esc(q.source_title)} &#x2197;</a>` : this.esc(q.source_title)}</span>
          <span>ID: ${this.esc(q.id)}</span>
        </div>
      </div>
    ` : '';

    stage.innerHTML = `
      <div class="q-progress-bar"><div class="q-progress-fill" style="width:${progressPct}%"></div></div>
      <div class="q-meta-bar">
        <div class="q-badges">
          <span class="tag-badge" style="background:color-mix(in srgb, ${course.color} 12%, transparent);color:${course.color};border-color:color-mix(in srgb, ${course.color} 28%, transparent);">${course.short}</span>
          <span class="tag-badge neutral">${this.esc(q.topic)}</span>
          ${q.isAAU ? '<span class="tag-badge aau">Ethiopian STG / EFDA</span>' : ''}
          <span class="tag-badge neutral">Q ${(this.qbIndex + 1).toLocaleString()} / ${this.qbPool.length.toLocaleString()}</span>
        </div>
        <div class="q-tools">
          <button class="tool-chip ${isHighlighted ? 'active' : ''}" onclick="app.toggleHighlight('${q.id}')" title="Highlight question stem">Highlight</button>
          <button class="tool-chip ${isFlagged ? 'active' : ''}" onclick="app.toggleFlag('${q.id}')" title="Flag for review (F)">${isFlagged ? 'Flagged' : 'Flag'}</button>
          <button class="tool-chip" onclick="app.openLabDrawer()" title="Lab values & TDM (L)">Labs</button>
        </div>
      </div>

      <p class="q-stem ${isHighlighted ? 'highlighted' : ''}">${this.esc(q.stem)}</p>

      <div class="options-list">${optionsHtml}</div>
      ${examSubmitBar}
      ${expHtml}

      <div class="q-nav-footer">
        <button class="btn btn-secondary" onclick="app.stepQuestion(-1)" ${this.qbIndex === 0 ? 'disabled' : ''}>&#x2190; Previous</button>
        <span style="font-size:12.5px;color:var(--text-muted);font-weight:500;">
          ${ans ? 'Press N for next question' : 'Press 1–4 to answer'}
        </span>
        <button class="btn btn-primary" onclick="app.stepQuestion(1)" ${this.qbIndex >= this.qbPool.length - 1 ? 'disabled' : ''}>Next &#x2192;</button>
      </div>
    `;
  }

  renderQBankRail() {
    const total = this.qbPool.length;
    document.getElementById('rail-counter').textContent =
      total ? `Showing ${(this.qbIndex + 1).toLocaleString()} of ${total.toLocaleString()}` : '0 matching';

    const grid = document.getElementById('nav-grid');
    if (!total) { grid.innerHTML = ''; return; }

    // 35-item sliding window around current index for zero-lag performance across 4,500+ Qs
    const win = 35;
    let start = Math.max(0, this.qbIndex - Math.floor(win / 2));
    let end = Math.min(total, start + win);
    if (end - start < win) start = Math.max(0, end - win);

    let html = '';
    for (let i = start; i < end; i++) {
      const q = this.qbPool[i];
      const ans = this.state.answers[q.id];
      let cls = 'nav-dot';
      if (i === this.qbIndex) cls += ' current';
      else if (ans) cls += ans.correct ? ' ok' : ' bad';
      if (this.state.flags[q.id]) cls += ' flagged';
      html += `<button class="${cls}" onclick="app.goToIndex(${i})">${i + 1}</button>`;
    }
    grid.innerHTML = html;
  }

  selectOption(idx) {
    const q = this.qbPool[this.qbIndex];
    if (!q || this.state.answers[q.id]) return;
    if (this.qbMode === 'exam') {
      this.examPendingChoice[q.id] = idx;
      this.renderQBankQuestion();
    } else {
      this.commitAnswer(idx);
    }
  }

  commitAnswer(idx) {
    const q = this.qbPool[this.qbIndex];
    if (!q) return;
    const isOk = idx === q.correct;
    this.state.answers[q.id] = { chosen: idx, correct: isOk, ts: Date.now() };
    delete this.examPendingChoice[q.id];

    const today = this.todayKey();
    this.state.dailyLog[today] = (this.state.dailyLog[today] || 0) + 1;

    if (isOk) {
      this.state.streak++;
      if (this.state.streak > this.state.bestStreak) this.state.bestStreak = this.state.streak;
      if (this.state.streak > 0 && this.state.streak % 5 === 0) {
        this.fireConfetti();
        this.toast(`${this.state.streak} in a row — keep rolling!`);
      }
    } else {
      this.state.streak = 0;
      this.enqueueMistake(q.id);
    }

    this.saveState();
    this.refreshAllHeaderBadges();
    this.renderQBankQuestion();
    this.renderQBankRail();
  }

  retryQuestion(qId) {
    delete this.state.answers[qId];
    this.saveState();
    this.renderQBankQuestion();
    this.renderQBankRail();
  }

  toggleStrike(qId, idx) {
    if (!this.struckOptions[qId]) this.struckOptions[qId] = new Set();
    if (this.struckOptions[qId].has(idx)) this.struckOptions[qId].delete(idx);
    else this.struckOptions[qId].add(idx);
    this.renderQBankQuestion();
  }

  toggleHighlight(qId) {
    if (this.stemHighlighted.has(qId)) this.stemHighlighted.delete(qId);
    else this.stemHighlighted.add(qId);
    this.renderQBankQuestion();
  }

  toggleFlag(qId) {
    if (this.state.flags[qId]) delete this.state.flags[qId];
    else this.state.flags[qId] = true;
    this.saveState();
    this.renderQBankQuestion();
    this.renderQBankRail();
  }

  stepQuestion(delta) {
    const next = this.qbIndex + delta;
    if (next < 0 || next >= this.qbPool.length) return;
    this.qbIndex = next;
    this.renderQBankQuestion();
    this.renderQBankRail();
  }

  goToIndex(i) {
    if (i < 0 || i >= this.qbPool.length) return;
    this.qbIndex = i;
    this.renderQBankQuestion();
    this.renderQBankRail();
  }

  jumpToQuestion() {
    const val = parseInt(document.getElementById('jump-input').value, 10);
    if (!isNaN(val) && val >= 1 && val <= this.qbPool.length) {
      this.goToIndex(val - 1);
      document.getElementById('jump-input').value = '';
    }
  }

  /* ========================================================================
     Timed Mocks
     ======================================================================== */
  startCustomMock() {
    const c = document.getElementById('custom-mock-course').value;
    const n = parseInt(document.getElementById('custom-mock-count').value, 10) || 40;
    this.startMock(n, n, c);
  }

  startMock(count, minutes, courseFilter) {
    let pool = courseFilter === 'all'
      ? [...this.questions]
      : this.questions.filter(q => q.course === courseFilter);

    // Shuffle pool
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const picked = pool.slice(0, Math.min(count, pool.length));
    if (!picked.length) {
      this.toast('No questions available for this mock');
      return;
    }

    this.mock = {
      items: picked,
      index: 0,
      responses: {},
      flags: new Set(),
      secondsLeft: minutes * 60,
      totalSeconds: minutes * 60
    };

    document.getElementById('mock-lobby').style.display = 'none';
    document.getElementById('mock-results').style.display = 'none';
    document.getElementById('mock-runner').style.display = 'block';

    clearInterval(this.mockTimer);
    this.mockTimer = setInterval(() => {
      if (!this.mock) return;
      this.mock.secondsLeft--;
      const tEl = document.getElementById('mock-timer-readout');
      if (tEl) {
        tEl.textContent = this.formatTime(this.mock.secondsLeft);
        tEl.classList.toggle('urgent', this.mock.secondsLeft < 180);
      }
      if (this.mock.secondsLeft <= 0) this.finishMock();
    }, 1000);

    this.renderMockRunner();
  }

  formatTime(sec) {
    const s = Math.max(0, sec);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  renderMockRunner() {
    const m = this.mock;
    const q = m.items[m.index];
    const course = COURSE_MAP[q.course];
    const chosen = m.responses[q.id];
    const letters = ['A', 'B', 'C', 'D'];
    const answeredCount = Object.keys(m.responses).length;
    const progressPct = Math.round(((m.index + 1) / m.items.length) * 100);

    const runner = document.getElementById('mock-runner');
    runner.innerHTML = `
      <div class="mock-timer-bar">
        <div>
          <div style="font-size:11.5px;opacity:0.75;text-transform:uppercase;letter-spacing:0.05em;">Timed Mock In Progress</div>
          <div style="font-weight:700;font-size:14.5px;">Question ${m.index + 1} of ${m.items.length} • ${answeredCount} answered</div>
        </div>
        <div style="display:flex;align-items:center;gap:14px;">
          <div id="mock-timer-readout" class="timer-readout ${m.secondsLeft < 180 ? 'urgent' : ''}">${this.formatTime(m.secondsLeft)}</div>
          <button class="btn btn-emerald btn-sm" onclick="app.finishMock()">Finish &amp; Score</button>
        </div>
      </div>

      <div class="qbank-layout">
        <div class="question-stage">
          <div class="q-progress-bar"><div class="q-progress-fill" style="width:${progressPct}%"></div></div>
          <div class="q-meta-bar">
            <div class="q-badges">
              <span class="tag-badge">${q.isCoc ? this.esc(q.category) : course.short}</span>
              <span class="tag-badge neutral">${this.esc(q.topic)}</span>
            </div>
            <button class="tool-chip ${m.flags.has(q.id) ? 'active' : ''}" onclick="app.toggleMockFlag('${q.id}')">${m.flags.has(q.id) ? 'Flagged' : 'Flag'}</button>
          </div>
          <p class="q-stem">${this.esc(q.stem)}</p>
          <div class="options-list">
            ${q.options.map((opt, idx) => `
              <button class="option-btn ${chosen === idx ? 'selected' : ''}" onclick="app.selectMockOption('${q.id}', ${idx})">
                <span class="option-left">
                  <span class="option-letter">${letters[idx]}</span>
                  <span class="option-text">${this.esc(opt)}</span>
                </span>
                <span class="option-plus" aria-hidden="true">+</span>
              </button>
            `).join('')}
          </div>
          <div class="q-nav-footer">
            <button class="btn btn-secondary" onclick="app.stepMock(-1)" ${m.index === 0 ? 'disabled' : ''}>&#x2190; Previous</button>
            <button class="btn btn-primary" onclick="app.stepMock(1)" ${m.index >= m.items.length - 1 ? 'disabled' : ''}>Next &#x2192;</button>
          </div>
        </div>

        <aside class="nav-rail">
          <h3 class="rail-title">Exam Grid</h3>
          <p class="rail-sub">${answeredCount}/${m.items.length} answered</p>
          <div class="nav-grid">
            ${m.items.map((item, i) => {
              let cls = 'nav-dot';
              if (i === m.index) cls += ' current';
              else if (m.responses[item.id] !== undefined) cls += ' ok';
              if (m.flags.has(item.id)) cls += ' flagged';
              return `<button class="${cls}" onclick="app.goToMockIndex(${i})">${i + 1}</button>`;
            }).join('')}
          </div>
        </aside>
      </div>
    `;
  }

  selectMockOption(qId, idx) {
    this.mock.responses[qId] = idx;
    this.renderMockRunner();
  }
  toggleMockFlag(qId) {
    if (this.mock.flags.has(qId)) this.mock.flags.delete(qId);
    else this.mock.flags.add(qId);
    this.renderMockRunner();
  }
  stepMock(d) {
    const n = this.mock.index + d;
    if (n >= 0 && n < this.mock.items.length) {
      this.mock.index = n;
      this.renderMockRunner();
    }
  }
  goToMockIndex(i) {
    this.mock.index = i;
    this.renderMockRunner();
  }

  finishMock() {
    clearInterval(this.mockTimer);
    const m = this.mock;
    if (!m) return;

    let ok = 0;
    const missed = [];
    const byCourse = {};
    for (const q of m.items) {
      const ch = m.responses[q.id];
      const isOk = ch === q.correct;
      if (isOk) ok++;
      else missed.push(q);

      if (!byCourse[q.course]) byCourse[q.course] = { ok: 0, total: 0 };
      byCourse[q.course].total++;
      if (isOk) byCourse[q.course].ok++;

      if (ch !== undefined) {
        this.state.answers[q.id] = { chosen: ch, correct: isOk, ts: Date.now() };
      }
    }

    const today = this.todayKey();
    this.state.dailyLog[today] = (this.state.dailyLog[today] || 0) + Object.keys(m.responses).length;
    this.saveState();
    this.refreshAllHeaderBadges();

    const pct = Math.round((ok / m.items.length) * 100);
    const passed = pct >= 70;
    if (passed) this.fireConfetti();

    document.getElementById('mock-runner').style.display = 'none';
    const resEl = document.getElementById('mock-results');
    resEl.style.display = 'block';

    const letters = ['A', 'B', 'C', 'D'];
    resEl.innerHTML = `
      <div class="panel-card" style="margin-bottom:20px;">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:16px;">
          <div>
            <span class="tag-badge ${passed ? 'aau' : ''}" style="${passed ? '' : 'background:var(--bad-bg);color:var(--bad-text);border-color:var(--bad-border);'}">
              ${passed ? 'PASS (&#x2265;70%)' : 'NEEDS REVIEW (<70%)'}
            </span>
            <h2 class="section-title" style="font-size:26px;margin-top:8px;">${pct}% — ${ok} / ${m.items.length} Correct</h2>
            <p class="section-sub">Time used: ${this.formatTime(m.totalSeconds - m.secondsLeft)}</p>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            ${missed.length ? `<button class="btn btn-emerald" onclick="app.queueMockMissed()">Add ${missed.length} Missed to Mistake Log</button>` : ''}
            <button class="btn btn-secondary" onclick="app.exitMockResults()">Back to Mock Lobby</button>
          </div>
        </div>

        <div style="margin-top:22px;">
          <h3 style="margin:0 0 12px;font-size:14.5px;">Breakdown by Course</h3>
          ${Object.entries(byCourse).map(([cid, st]) => {
            const p = Math.round((st.ok / st.total) * 100);
            const c = COURSE_MAP[cid];
            return `
              <div style="margin-bottom:10px;">
                <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:600;margin-bottom:4px;">
                  <span>${c.name}</span><span>${p}% (${st.ok}/${st.total})</span>
                </div>
                <div class="progress-track"><div class="progress-fill" style="width:${p}%;background:${c.color}"></div></div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="panel-card">
        <h3 class="section-title" style="font-size:16px;margin-bottom:14px;">Missed Questions Review (${missed.length})</h3>
        ${missed.length ? missed.map(q => `
          <div style="padding:14px 0;border-bottom:1px solid var(--border);">
            <div style="font-size:12px;font-weight:700;color:var(--teal);margin-bottom:4px;">${q.isCoc ? this.esc(q.category) : COURSE_MAP[q.course].short} • ${this.esc(q.topic)}</div>
            <div style="font-weight:600;margin-bottom:6px;">${this.esc(q.stem)}</div>
            <div style="font-size:13.5px;color:var(--ok-text);font-weight:600;margin-bottom:4px;">Correct: ${letters[q.correct]}. ${this.esc(q.options[q.correct])}</div>
            <div style="font-size:13px;color:var(--text-secondary);">${this.esc(q.explanation)}</div>
          </div>
        `).join('') : '<p style="color:var(--ok-text);font-weight:600;">100% — zero missed questions.</p>'}
      </div>
    `;
    this._lastMockMissed = missed.map(q => q.id);
  }

  queueMockMissed() {
    if (!this._lastMockMissed) return;
    this._lastMockMissed.forEach(id => this.enqueueMistake(id));
    this.saveState();
    this.refreshAllHeaderBadges();
    this.toast(`Added ${this._lastMockMissed.length} missed questions to Mistake Log`);
  }

  exitMockResults() {
    this.mock = null;
    document.getElementById('mock-results').style.display = 'none';
    document.getElementById('mock-lobby').style.display = 'block';
  }

  /* ========================================================================
     High-Yield Clinchers
     ======================================================================== */
  renderClinchers() {
    const cFilter = document.getElementById('clincher-course-filter').value;
    const confFilter = document.getElementById('clincher-conf-filter').value;

    const pool = this.questions.filter(q => {
      if (!q.clincher || q.clincher.length < 25) return false;
      if (cFilter !== 'all' && q.course !== cFilter) return false;
      const rated = this.state.clinchers[q.id] || 'unrated';
      if (confFilter !== 'all' && rated !== confFilter) return false;
      return true;
    });

    const visible = pool.slice(0, this.clincherLimit);
    const grid = document.getElementById('clinchers-grid');

    if (!visible.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">No clinchers match this filter yet.</div>`;
      document.getElementById('clinchers-more-btn').style.display = 'none';
      return;
    }

    grid.innerHTML = visible.map(q => {
      const c = COURSE_MAP[q.course];
      const conf = this.state.clinchers[q.id] || '';
      return `
        <div class="clincher-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <span class="tag-badge" style="background:color-mix(in srgb, ${c.color} 14%, transparent);color:${c.color};">${c.short}</span>
            <span style="font-size:11.5px;color:var(--text-muted);font-weight:600;">${this.esc(q.topic)}</span>
          </div>
          <div style="font-size:14.5px;font-weight:600;line-height:1.55;">${this.esc(q.clincher)}</div>
          <div style="font-size:12.5px;color:var(--text-muted);">Answer: <strong>${this.esc(q.options[q.correct])}</strong></div>
          <div class="conf-btn-row">
            <button class="conf-btn ${conf === 'learn' ? 'active-learn' : ''}" onclick="app.rateClincher('${q.id}', 'learn')">Need to Learn</button>
            <button class="conf-btn ${conf === 'shaky' ? 'active-shaky' : ''}" onclick="app.rateClincher('${q.id}', 'shaky')">Shaky</button>
            <button class="conf-btn ${conf === 'master' ? 'active-master' : ''}" onclick="app.rateClincher('${q.id}', 'master')">Mastered</button>
          </div>
        </div>
      `;
    }).join('');

    const moreBtn = document.getElementById('clinchers-more-btn');
    moreBtn.style.display = pool.length > this.clincherLimit ? 'inline-flex' : 'none';
    moreBtn.textContent = `Load More (${(pool.length - this.clincherLimit).toLocaleString()} remaining)`;
  }

  rateClincher(qId, level) {
    this.state.clinchers[qId] = level;
    this.saveState();
    this.renderClinchers();
  }

  loadMoreClinchers() {
    this.clincherLimit += 36;
    this.renderClinchers();
  }

  /* ========================================================================
     Mistake Log (SM-2 Spaced Repetition)
     ======================================================================== */
  enqueueMistake(qId) {
    if (!this.state.mistakes[qId]) {
      this.state.mistakes[qId] = { interval: 0, ease: 2.5, due: Date.now(), reps: 0 };
    } else {
      this.state.mistakes[qId].due = Date.now();
    }
  }

  addToMistakeLog(qId) {
    this.enqueueMistake(qId);
    this.saveState();
    this.refreshAllHeaderBadges();
    this.toast('Added to Mistake Log flashcard queue');
  }

  renderMistakeLog() {
    const dueIds = this.getDueMistakeIds();
    const totalSaved = Object.keys(this.state.mistakes).length;
    document.getElementById('mistake-stats-pill').textContent = `${dueIds.length} due now • ${totalSaved} total`;

    const stage = document.getElementById('mistakes-stage');
    if (!dueIds.length) {
      stage.innerHTML = `
        <div class="empty-state">
          <h3 style="margin:0 0 8px;color:var(--text-primary);">Mistake Log Clear</h3>
          <p style="margin:0 0 18px;">You have zero overdue flashcards. Any question you miss in the Question Bank, COC Exams, or Timed Mocks automatically appears here.</p>
          <button class="btn btn-primary" onclick="app.navigate('qbank')">Practise Question Bank</button>
        </div>
      `;
      return;
    }

    const q = this.byId.get(dueIds[0]);
    const c = COURSE_MAP[q.course];
    const letters = ['A', 'B', 'C', 'D'];
    this.mistakeFlipped = false;

    stage.innerHTML = `
      <div class="flashcard-scene">
        <div id="mistake-card-3d" class="flashcard-3d" onclick="app.flipMistakeCard()">
          <div class="fc-face fc-front">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
                <span class="tag-badge" style="background:color-mix(in srgb, ${c.color} 12%, transparent);color:${c.color};border-color:color-mix(in srgb, ${c.color} 28%, transparent);">${q.isCoc ? this.esc(q.category) : c.short} • ${this.esc(q.topic)}</span>
                <span style="font-size:12px;color:var(--text-muted);font-weight:600;">${dueIds.length} remaining</span>
              </div>
              <p class="q-stem" style="margin-bottom:16px;">${this.esc(q.stem)}</p>
              <div style="display:grid;gap:6px;font-size:14px;color:var(--text-secondary);">
                ${q.options.map((o, i) => `<div><strong>${letters[i]}.</strong> ${this.esc(o)}</div>`).join('')}
              </div>
            </div>
            <div style="text-align:center;font-size:13px;font-weight:700;color:var(--teal);padding-top:16px;">Click card to reveal clinical answer &#x21BB;</div>
          </div>

          <div class="fc-face fc-back">
            <div>
              <div class="tag-badge aau" style="margin-bottom:12px;">Correct Answer: ${letters[q.correct]}</div>
              <h3 style="margin:0 0 14px;font-size:18px;">${this.esc(q.options[q.correct])}</h3>
              <p class="exp-body">${this.esc(q.explanation)}</p>
            </div>
            <div style="font-size:12.5px;color:var(--text-muted);">Rate your recall below to schedule next SM-2 review</div>
          </div>
        </div>
      </div>

      <div class="sm2-row">
        <button class="btn btn-secondary" style="border-color:var(--bad-border);color:var(--bad-text);" onclick="app.gradeMistake('${q.id}', 1)">Again (&lt;10m)</button>
        <button class="btn btn-secondary" style="border-color:var(--warn-border);color:var(--warn-text);" onclick="app.gradeMistake('${q.id}', 2)">Hard (1d)</button>
        <button class="btn btn-secondary" style="border-color:var(--teal-border);color:var(--teal);" onclick="app.gradeMistake('${q.id}', 3)">Good (3d)</button>
        <button class="btn btn-emerald" onclick="app.gradeMistake('${q.id}', 4)">Easy (7d)</button>
      </div>
    `;
  }

  flipMistakeCard() {
    this.mistakeFlipped = !this.mistakeFlipped;
    const el = document.getElementById('mistake-card-3d');
    if (el) el.classList.toggle('flipped', this.mistakeFlipped);
  }

  gradeMistake(qId, quality) {
    const rec = this.state.mistakes[qId] || { interval: 0, ease: 2.5, reps: 0 };
    const dayMs = 86400000;
    if (quality === 1) {
      rec.interval = 0;
      rec.reps = 0;
      rec.due = Date.now() + 60000; // 1 min later
    } else if (quality === 2) {
      rec.interval = Math.max(1, Math.round((rec.interval || 1) * 1.2));
      rec.due = Date.now() + rec.interval * dayMs;
    } else if (quality === 3) {
      rec.interval = rec.reps === 0 ? 3 : Math.round(rec.interval * rec.ease);
      rec.reps++;
      rec.due = Date.now() + rec.interval * dayMs;
    } else {
      rec.interval = rec.reps === 0 ? 7 : Math.round(rec.interval * rec.ease * 1.3);
      rec.reps++;
      rec.ease = Math.min(3.0, rec.ease + 0.15);
      rec.due = Date.now() + rec.interval * dayMs;
    }
    this.state.mistakes[qId] = rec;
    this.saveState();
    this.refreshAllHeaderBadges();
    this.renderMistakeLog();
  }

  /* ========================================================================
     Curriculum Checklist
     ======================================================================== */
  renderCurriculum() {
    const stack = document.getElementById('curriculum-stack');
    stack.innerHTML = COURSES.map(c => {
      const doneCount = c.syllabus.filter((_, i) => this.state.curriculum[`${c.id}::${i}`]).length;
      const pct = Math.round((doneCount / c.syllabus.length) * 100);
      return `
        <div class="curr-module">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;">
            <div>
              <div class="course-row-title">
                <span class="course-dot" style="background:${c.color}"></span>
                ${c.name}
              </div>
              <div style="font-size:12.5px;color:var(--text-muted);padding-left:18px;margin-top:2px;">${doneCount} of ${c.syllabus.length} core competencies mastered (${pct}%)</div>
            </div>
            <button class="btn btn-secondary btn-sm" onclick="app.openFilteredQBank('${c.id}', 'all')">Practise ${c.short} &#x2192;</button>
          </div>
          <div class="progress-track" style="margin-top:14px;">
            <div class="progress-fill" style="width:${pct}%;background:${c.color}"></div>
          </div>
          <div class="curr-topics-grid">
            ${c.syllabus.map((item, i) => {
              const key = `${c.id}::${i}`;
              const checked = !!this.state.curriculum[key];
              return `
                <label class="curr-item ${checked ? 'done' : ''}">
                  <input type="checkbox" ${checked ? 'checked' : ''} onchange="app.toggleCurriculum('${key}')" />
                  <span style="font-size:13.5px;font-weight:500;">${this.esc(item)}</span>
                </label>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }).join('');
  }

  toggleCurriculum(key) {
    if (this.state.curriculum[key]) delete this.state.curriculum[key];
    else this.state.curriculum[key] = true;
    this.saveState();
    this.renderCurriculum();
  }

  /* ========================================================================
     COC & Exit Exams Engine (Dedicated Menu)
     ======================================================================== */
  renderCocCategoryPills() {
    const container = document.getElementById('coc-category-pills');
    if (!container) return;
    const cats = ['all', 'COC Exam', 'Exit Exam', 'EHPLE / Licensure', 'AAU / Model Exam', 'Topic Practice'];
    container.innerHTML = cats.map(cat => {
      const cnt = cat === 'all'
        ? this.cocQuestions.length
        : this.cocQuestions.filter(q => q.category === cat).length;
      if (cat !== 'all' && cnt === 0) return '';
      const label = cat === 'all' ? 'All Papers' : cat;
      return `
        <button class="filter-pill ${this.cocCategory === cat ? 'active' : ''}" onclick="app.setCocCategory('${this.escAttr(cat)}')">
          ${this.esc(label)} <span class="pill-count">${cnt.toLocaleString()}</span>
        </button>
      `;
    }).join('');
  }

  setCocCategory(cat) {
    this.cocCategory = cat;
    this.cocExam = 'all';
    this.buildCocPool();
    this.renderCocCategoryPills();
  }

  populateCocExamDropdown() {
    const sel = document.getElementById('coc-exam-select');
    if (!sel) return;
    const base = this.cocCategory === 'all'
      ? this.cocQuestions
      : this.cocQuestions.filter(q => q.category === this.cocCategory);
    const counts = {};
    for (const q of base) counts[q.exam] = (counts[q.exam] || 0) + 1;
    const papers = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const sub = document.getElementById('coc-subtitle');
    if (sub) {
      const uniquePapers = new Set(this.cocQuestions.map(q => q.exam)).size;
      sub.textContent = `${this.cocQuestions.length.toLocaleString()} real questions imported from ${uniquePapers} Ethiopian Pharmacy COC, EHPLE & Exit Exam papers`;
    }
    sel.innerHTML = `<option value="all">All Exam Papers (${papers.length})</option>` +
      papers.map(([name, cnt]) =>
        `<option value="${this.escAttr(name)}" ${this.cocExam === name ? 'selected' : ''}>${this.esc(name)} (${cnt})</option>`
      ).join('');
  }

  buildCocPool() {
    this.populateCocExamDropdown();
    const s = this.cocSearch;
    this.cocPool = this.cocQuestions.filter(q => {
      if (this.cocCategory !== 'all' && q.category !== this.cocCategory) return false;
      if (this.cocExam !== 'all' && q.exam !== this.cocExam) return false;
      if (this.cocStatus === 'unseen' && this.state.answers[q.id]) return false;
      if (this.cocStatus === 'incorrect' && (!this.state.answers[q.id] || this.state.answers[q.id].correct)) return false;
      if (this.cocStatus === 'flagged' && !this.state.flags[q.id]) return false;
      if (s) {
        const hay = (q.stem + ' ' + q.exam + ' ' + q.options.join(' ') + ' ' + q.explanation).toLowerCase();
        if (!hay.includes(s)) return false;
      }
      return true;
    });
    this.cocIndex = 0;
    this.renderCocCategoryPills();
    this.renderCocQuestion();
    this.renderCocRail();
  }

  shuffleCocPool() {
    for (let i = this.cocPool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.cocPool[i], this.cocPool[j]] = [this.cocPool[j], this.cocPool[i]];
    }
    this.cocIndex = 0;
    this.renderCocQuestion();
    this.renderCocRail();
    this.toast(`Shuffled ${this.cocPool.length.toLocaleString()} COC exam questions`);
  }

  renderCocQuestion() {
    const stage = document.getElementById('coc-stage');
    if (!stage) return;
    if (!this.cocPool.length) {
      stage.innerHTML = `
        <div class="empty-state">
          <h3 style="margin:0 0 6px;color:var(--text-primary);">No matching COC exam questions</h3>
          <p style="margin:0 0 16px;">Try clearing your search or selecting All Exam Papers.</p>
          <button class="btn btn-primary btn-sm" onclick="app.setCocCategory('all')">Show All COC Questions</button>
        </div>
      `;
      return;
    }

    const q = this.cocPool[this.cocIndex];
    const ans = this.state.answers[q.id];
    const isFlagged = !!this.state.flags[q.id];
    const isHighlighted = this.stemHighlighted.has(q.id);
    const struck = this.struckOptions[q.id] || new Set();
    const letters = ['A', 'B', 'C', 'D'];
    const progressPct = Math.round(((this.cocIndex + 1) / this.cocPool.length) * 100);

    const optionsHtml = q.options.map((opt, idx) => {
      let cls = 'option-btn';
      let badge = letters[idx];
      if (ans) {
        if (idx === q.correct) { cls += ' correct'; badge = '&#x2713;'; }
        else if (idx === ans.chosen) { cls += ' wrong'; badge = '&#x2715;'; }
      }
      if (struck.has(idx) && !ans) cls += ' struck';
      return `
        <div class="option-row">
          <button class="${cls}" ${ans ? 'disabled' : ''} onclick="app.selectCocOption(${idx})">
            <span class="option-left">
              <span class="option-letter">${badge}</span>
              <span class="option-text">${this.esc(opt)}</span>
            </span>
            ${!ans ? '<span class="option-plus" aria-hidden="true">+</span>' : ''}
          </button>
          ${!ans ? `<button class="strike-btn" title="Cross out option" onclick="app.toggleCocStrike('${q.id}', ${idx})">&#x2715;</button>` : ''}
        </div>
      `;
    }).join('');

    const expHtml = ans ? `
      <div class="explanation-box ${ans.correct ? 'is-correct' : 'is-wrong'}">
        <div class="exp-header">
          <div class="exp-verdict ${ans.correct ? 'ok' : 'bad'}">
            ${ans.correct ? 'Correct' : `Incorrect — Answer is ${letters[q.correct]}`}
          </div>
          <div style="display:flex;gap:6px;">
            <button class="tool-chip" onclick="app.addToMistakeLog('${q.id}')">Add to Mistake Log</button>
            <button class="tool-chip" onclick="app.retryCocQuestion('${q.id}')">Retry</button>
          </div>
        </div>
        <p class="exp-body">${this.esc(q.explanation)}</p>
        <div class="exp-footer">
          <span>Paper: <strong>${this.esc(q.exam)}</strong></span>
          <span>${this.esc(q.category)}</span>
        </div>
      </div>
    ` : '';

    stage.innerHTML = `
      <div class="q-progress-bar"><div class="q-progress-fill" style="width:${progressPct}%"></div></div>
      <div class="q-meta-bar">
        <div class="q-badges">
          <span class="tag-badge aau">${this.esc(q.category)}</span>
          <span class="tag-badge neutral">${this.esc(q.exam)}</span>
          <span class="tag-badge neutral">Q ${(this.cocIndex + 1).toLocaleString()} / ${this.cocPool.length.toLocaleString()}</span>
        </div>
        <div class="q-tools">
          <button class="tool-chip ${isHighlighted ? 'active' : ''}" onclick="app.toggleCocHighlight('${q.id}')">Highlight</button>
          <button class="tool-chip ${isFlagged ? 'active' : ''}" onclick="app.toggleCocFlag('${q.id}')">${isFlagged ? 'Flagged' : 'Flag'}</button>
          <button class="tool-chip" onclick="app.openLabDrawer()">Labs</button>
        </div>
      </div>

      <p class="q-stem ${isHighlighted ? 'highlighted' : ''}">${this.esc(q.stem)}</p>
      <div class="options-list">${optionsHtml}</div>
      ${expHtml}

      <div class="q-nav-footer">
        <button class="btn btn-secondary" onclick="app.stepCocQuestion(-1)" ${this.cocIndex === 0 ? 'disabled' : ''}>&#x2190; Previous</button>
        <span style="font-size:12.5px;color:var(--text-muted);font-weight:500;">
          ${ans ? 'Press N for next question' : 'Press 1–4 to answer'}
        </span>
        <button class="btn btn-primary" onclick="app.stepCocQuestion(1)" ${this.cocIndex >= this.cocPool.length - 1 ? 'disabled' : ''}>Next &#x2192;</button>
      </div>
    `;
  }

  renderCocRail() {
    const total = this.cocPool.length;
    const counter = document.getElementById('coc-rail-counter');
    if (counter) {
      counter.textContent = total ? `Showing ${(this.cocIndex + 1).toLocaleString()} of ${total.toLocaleString()}` : '0 matching';
    }
    const grid = document.getElementById('coc-nav-grid');
    if (!grid) return;
    if (!total) { grid.innerHTML = ''; return; }

    const win = 35;
    let start = Math.max(0, this.cocIndex - Math.floor(win / 2));
    let end = Math.min(total, start + win);
    if (end - start < win) start = Math.max(0, end - win);

    let html = '';
    for (let i = start; i < end; i++) {
      const q = this.cocPool[i];
      const ans = this.state.answers[q.id];
      let cls = 'nav-dot';
      if (i === this.cocIndex) cls += ' current';
      else if (ans) cls += ans.correct ? ' ok' : ' bad';
      if (this.state.flags[q.id]) cls += ' flagged';
      html += `<button class="${cls}" onclick="app.goToCocIndex(${i})">${i + 1}</button>`;
    }
    grid.innerHTML = html;
  }

  selectCocOption(idx) {
    const q = this.cocPool[this.cocIndex];
    if (!q || this.state.answers[q.id]) return;
    const isOk = idx === q.correct;
    this.state.answers[q.id] = { chosen: idx, correct: isOk, ts: Date.now() };
    const today = this.todayKey();
    this.state.dailyLog[today] = (this.state.dailyLog[today] || 0) + 1;
    if (isOk) {
      this.state.streak++;
      if (this.state.streak > this.state.bestStreak) this.state.bestStreak = this.state.streak;
      if (this.state.streak > 0 && this.state.streak % 5 === 0) {
        this.fireConfetti();
        this.toast(`${this.state.streak} in a row!`);
      }
    } else {
      this.state.streak = 0;
      this.enqueueMistake(q.id);
    }
    this.saveState();
    this.refreshAllHeaderBadges();
    this.renderCocQuestion();
    this.renderCocRail();
  }

  retryCocQuestion(qId) {
    delete this.state.answers[qId];
    this.saveState();
    this.renderCocQuestion();
    this.renderCocRail();
  }
  toggleCocStrike(qId, idx) {
    if (!this.struckOptions[qId]) this.struckOptions[qId] = new Set();
    if (this.struckOptions[qId].has(idx)) this.struckOptions[qId].delete(idx);
    else this.struckOptions[qId].add(idx);
    this.renderCocQuestion();
  }
  toggleCocHighlight(qId) {
    if (this.stemHighlighted.has(qId)) this.stemHighlighted.delete(qId);
    else this.stemHighlighted.add(qId);
    this.renderCocQuestion();
  }
  toggleCocFlag(qId) {
    if (this.state.flags[qId]) delete this.state.flags[qId];
    else this.state.flags[qId] = true;
    this.saveState();
    this.renderCocQuestion();
    this.renderCocRail();
  }
  stepCocQuestion(delta) {
    const next = this.cocIndex + delta;
    if (next >= 0 && next < this.cocPool.length) {
      this.cocIndex = next;
      this.renderCocQuestion();
      this.renderCocRail();
    }
  }
  goToCocIndex(i) {
    if (i >= 0 && i < this.cocPool.length) {
      this.cocIndex = i;
      this.renderCocQuestion();
      this.renderCocRail();
    }
  }
  jumpToCocQuestion() {
    const val = parseInt(document.getElementById('coc-jump-input').value, 10);
    if (!isNaN(val) && val >= 1 && val <= this.cocPool.length) {
      this.goToCocIndex(val - 1);
      document.getElementById('coc-jump-input').value = '';
    }
  }

  startCocTimedMock() {
    if (!this.cocPool.length) {
      this.toast('No COC questions in current filter');
      return;
    }
    const pool = [...this.cocPool];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const picked = pool.slice(0, Math.min(100, pool.length));
    this.mock = {
      items: picked,
      index: 0,
      responses: {},
      flags: new Set(),
      secondsLeft: picked.length * 60,
      totalSeconds: picked.length * 60
    };
    this.navigate('mocks');
    document.getElementById('mock-lobby').style.display = 'none';
    document.getElementById('mock-results').style.display = 'none';
    document.getElementById('mock-runner').style.display = 'block';
    clearInterval(this.mockTimer);
    this.mockTimer = setInterval(() => {
      if (!this.mock) return;
      this.mock.secondsLeft--;
      const tEl = document.getElementById('mock-timer-readout');
      if (tEl) {
        tEl.textContent = this.formatTime(this.mock.secondsLeft);
        tEl.classList.toggle('urgent', this.mock.secondsLeft < 180);
      }
      if (this.mock.secondsLeft <= 0) this.finishMock();
    }, 1000);
    this.renderMockRunner();
    this.toast(`Started ${picked.length}Q Timed COC Mock!`);
  }

  /* ========================================================================
     Offline Lightweight Confetti Celebration
     ======================================================================== */
  fireConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#2563eb', '#059669', '#f59e0b', '#7c3aed', '#ec4899'];
    const particles = Array.from({ length: 75 }, () => ({
      x: canvas.width * (0.25 + Math.random() * 0.5),
      y: canvas.height * 0.35,
      vx: (Math.random() - 0.5) * 12,
      vy: -Math.random() * 10 - 3,
      size: 5 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * 360,
      vrot: (Math.random() - 0.5) * 12,
      life: 1
    }));

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.32;
        p.rot += p.vrot;
        p.life -= 0.016;
        if (p.life > 0) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rot * Math.PI) / 180);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
          ctx.restore();
        }
      }
      if (alive) requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
    requestAnimationFrame(tick);
  }

  esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
  escAttr(str) {
    return this.esc(str).replace(/'/g, '&#39;');
  }
}

const app = new ReviseRxApp();
document.addEventListener('DOMContentLoaded', () => app.init());
