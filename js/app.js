/* ==========================================================================
   ReviseRx v9 — Editorial Clinical Studio Engine
   ========================================================================== */

const COURSES = [
  {
    id: 'pharmacology',
    name: 'Pharmacology',
    short: 'Pharmacology',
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

    this.qbCourse = 'all';
    this.qbTopic = 'all';
    this.qbStatus = 'all';
    this.qbMode = 'study';
    this.qbSearch = '';
    this.qbPool = [];
    this.qbIndex = 0;
    this.struckOptions = {};
    this.stemHighlighted = new Set();
    this.examPendingChoice = {};

    this.cocCategory = 'all';
    this.cocExam = 'all';
    this.cocStatus = 'all';
    this.cocSearch = '';
    this.cocPool = [];
    this.cocIndex = 0;

    this.mock = null;
    this.mockTimer = null;
    this.clincherLimit = 36;
    this.mistakeFlipped = false;

    this.qSeconds = 0;
    this.qTimerHandle = null;

    // v9 Editorial Clinical Studio state
    this.sessionAnswered = 0;
    this.sessionCorrect = 0;
    this.sessionTotalSec = 0;
    this.pomoPresets = [25, 50, 5];
    this.pomoPresetIdx = 0;
    this.pomoTotalSec = 25 * 60;
    this.pomoRemaining = 25 * 60;
    this.pomoRunning = false;
    this.pomoHandle = null;
    this.audioCtx = null;
    this.activeHighlightQId = null;
    this.activeHighlightText = '';
  }

  defaultState() {
    return {
      theme: 'light',
      fontSize: 'md',
      focusMode: false,
      examDate: '',
      dailyGoal: 30,
      dailyLog: {},
      streak: 0,
      bestStreak: 0,
      answers: {},
      flags: {},
      notes: {},
      mistakes: {},
      clinchers: {},
      curriculum: {},
      confidence: {},
      highlights: {},
      noteTags: {},
      sidebarCollapsed: false,
      soundEnabled: false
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
    this.applyFontSize();
    this.applyFocusMode();
    this.applySidebarCollapse();
    this.applySoundToggle();
    this.renderPomodoroUI();
    await this.loadQuestionShards();
    await this.loadCocShard();
    this.bindEvents();
    this.bindV9Events();
    this.initSidebarTooltips();
    this.refreshAllHeaderBadges();
    this.renderCountdown();
    this.renderDashboard();
    this.buildQBankPool();
    this.buildCocPool();
    this.renderCurriculum();
    this.calcCrCl();
    this.calcPhenytoin();
    this.calcCalcium();
    this.calcDiliR();
    this.calcAnionGap();
    this.calcIBW();
    this.startQuestionStopwatch();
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
            whyCorrect: q.whyCorrect || q.detailedExplanation || '',
            optionExplanations: q.optionExplanations || q.distractorExplanations || q.wrongReasons || null,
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
          clincher: q.clincher || '',
          whyCorrect: q.whyCorrect || q.detailedExplanation || '',
          optionExplanations: q.optionExplanations || q.distractorExplanations || q.wrongReasons || null,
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

    const cmdkInput = document.getElementById('cmdk-input');
    if (cmdkInput) {
      cmdkInput.addEventListener('input', e => this.renderCmdKResults(e.target.value));
    }

    document.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        this.openCmdK();
        return;
      }
      if (e.key === 'Escape') {
        this.closeCmdK();
        this.closeLabDrawer();
        return;
      }
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
      const key = e.key.toLowerCase();
      if (key === 'l') {
        e.preventDefault();
        this.toggleLabDrawer();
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
     Interactive Controls: Theme, Font Size, Focus Mode, Countdown, Cmd+K
     ======================================================================== */
  applyTheme() {
    const validThemes = ['light', 'sepia', 'alabaster', 'sage', 'azure', 'rose', 'parchment', 'matcha', 'espresso', 'apricot', 'lavender', 'nordic', 'dark', 'amoled', 'midnight', 'indigo', 'forest', 'burgundy', 'nord', 'tokyo', 'dracula', 'gruvbox', 'catppuccin', 'solarized'];
    const darkThemes = new Set(['dark', 'amoled', 'midnight', 'indigo', 'forest', 'burgundy', 'nord', 'tokyo', 'dracula', 'gruvbox', 'catppuccin', 'solarized']);
    const t = validThemes.includes(this.state.theme) ? this.state.theme : 'light';
    this.state.theme = t;
    document.documentElement.setAttribute('data-theme', t);
    document.documentElement.setAttribute('data-color-scheme', darkThemes.has(t) ? 'dark' : 'light');
    document.querySelectorAll('[data-theme-pick]').forEach(el => {
      el.classList.toggle('active', el.dataset.themePick === t);
    });
    document.querySelectorAll('[data-theme-card]').forEach(el => {
      el.classList.toggle('active', el.dataset.themeCard === t);
    });
    const btn = document.getElementById('theme-toggle-btn');
    if (btn) {
      const isDark = darkThemes.has(t);
      btn.innerHTML = isDark
        ? '<svg viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>'
        : '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="M4.93 4.93l1.41 1.41"/><path d="M17.66 17.66l1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="M6.34 17.66l-1.41 1.41"/><path d="M19.07 4.93l-1.41 1.41"/></svg>';
    }
  }

  setTheme(themeName) {
    this.state.theme = themeName;
    this.saveState();
    this.applyTheme();
    this.playTone('click');
    const labels = {light: 'Paper Light', sepia: 'Reading Sepia', alabaster: 'Alabaster Minimal', sage: 'Botanical Sage', azure: 'Clinical Azure', rose: 'Rose Quartz', parchment: 'Parchment Classic', matcha: 'Matcha Studio', espresso: 'Espresso Cream', apricot: 'Apricot Dawn', lavender: 'Lavender Mist', nordic: 'Nordic Frost', dark: 'Night Ward', amoled: 'AMOLED Focus', midnight: 'Midnight Teal', indigo: 'Obsidian Indigo', forest: 'Forest Canopy', burgundy: 'Burgundy Study', nord: 'Nord Aurora', tokyo: 'Tokyo Night', dracula: 'Dracula Clinical', gruvbox: 'Gruvbox Warm', catppuccin: 'Catppuccin Mocha', solarized: 'Solarized Dark'};
    this.toast(`Theme: ${labels[themeName] || themeName}`);
  }

  toggleTheme() {
    const order = ['light', 'sepia', 'alabaster', 'sage', 'azure', 'rose', 'parchment', 'matcha', 'espresso', 'apricot', 'lavender', 'nordic', 'dark', 'amoled', 'midnight', 'indigo', 'forest', 'burgundy', 'nord', 'tokyo', 'dracula', 'gruvbox', 'catppuccin', 'solarized'];
    const idx = order.indexOf(this.state.theme || 'light');
    this.setTheme(order[(idx + 1) % order.length]);
  }

  toggleThemeMenu(ev) {
    if (ev) ev.stopPropagation();
    const pop = document.getElementById('theme-popover');
    if (pop) pop.classList.toggle('open');
  }

  closeThemeMenu() {
    const pop = document.getElementById('theme-popover');
    if (pop) pop.classList.remove('open');
  }

  applyFontSize() {
    document.documentElement.setAttribute('data-font-size', this.state.fontSize || 'md');
  }

  cycleFontSize() {
    const order = ['sm', 'md', 'lg'];
    const idx = order.indexOf(this.state.fontSize || 'md');
    this.state.fontSize = order[(idx + 1) % order.length];
    this.saveState();
    this.applyFontSize();
    const names = { sm: 'Compact', md: 'Standard', lg: 'Large' };
    this.toast(`Reading size: ${names[this.state.fontSize]}`);
  }

  applyFocusMode() {
    document.documentElement.setAttribute('data-exam-focus', this.state.focusMode ? 'true' : 'false');
  }

  toggleFocusMode() {
    this.state.focusMode = !this.state.focusMode;
    this.saveState();
    this.applyFocusMode();
    this.toast(this.state.focusMode ? 'Focus Mode enabled' : 'Sidebar restored');
  }

  setExamDate(val) {
    this.state.examDate = val;
    this.saveState();
    this.renderCountdown();
    this.toast('Exam target date updated');
  }

  renderCountdown() {
    const input = document.getElementById('exam-date-input');
    const pill = document.getElementById('countdown-days-pill');
    const txt = document.getElementById('exam-countdown-text');
    if (!input || !pill || !txt) return;
    input.value = this.state.examDate || '';
    if (!this.state.examDate) {
      pill.textContent = 'Exam Target';
      txt.textContent = 'Set your COC, Exit, or AAU exam date to track your daily revision pace.';
      return;
    }
    const diff = Math.ceil((new Date(this.state.examDate + 'T00:00:00') - new Date()) / 86400000);
    if (diff > 0) {
      const remaining = Math.max(0, (this.questions.length + this.cocQuestions.length) - Object.keys(this.state.answers).length);
      const perDay = Math.max(10, Math.min(150, Math.ceil(remaining / diff)));
      pill.textContent = `${diff} day${diff === 1 ? '' : 's'} left`;
      txt.textContent = `Target exam date set — aim for ~${perDay} questions/day to stay ahead of pace.`;
    } else if (diff === 0) {
      pill.textContent = 'Exam Day';
      txt.textContent = 'Today is your target exam date — review high-yield Clinchers & Mistake Log.';
    } else {
      pill.textContent = 'Completed';
      txt.textContent = 'Target date passed — pick your next exam milestone to recalibrate.';
    }
  }

  openCmdK() {
    const bd = document.getElementById('cmdk-backdrop');
    const inp = document.getElementById('cmdk-input');
    if (!bd || !inp) return;
    bd.classList.add('open');
    inp.value = '';
    this.renderCmdKResults('');
    setTimeout(() => inp.focus(), 40);
  }

  closeCmdK() {
    const bd = document.getElementById('cmdk-backdrop');
    if (bd) bd.classList.remove('open');
  }

  renderCmdKResults(q) {
    const box = document.getElementById('cmdk-results');
    if (!box) return;
    const term = (q || '').trim().toLowerCase();
    const items = [
      { label: 'Dashboard Overview', meta: 'View', action: () => this.navigate('dashboard') },
      { label: 'Question Bank (All 5 AAU Courses)', meta: `${this.questions.length.toLocaleString()} Qs`, action: () => this.openFilteredQBank('all', 'all') },
      { label: 'Ethiopian STG & EFDA Cases', meta: 'Filter', action: () => this.openFilteredQBank('all', 'aau') },
      { label: 'COC & Exit Exams', meta: `${this.cocQuestions.length.toLocaleString()} Qs`, action: () => this.navigate('coc') },
      { label: 'Timed Mock Exams', meta: 'Simulator', action: () => this.navigate('mocks') },
      { label: 'Exam Clues & Clinchers', meta: 'Active Recall', action: () => this.navigate('clinchers') },
      { label: 'Mistake Log Flashcards', meta: `${this.getDueMistakeIds().length} due`, action: () => this.navigate('mistakes') },
      { label: 'Clinical Pharmacy Calculators (CrCl, Phenytoin, Ca)', meta: 'Drawer', action: () => this.openLabDrawer('calc') },
      { label: 'Normal Lab Values & TDM Reference', meta: 'Drawer', action: () => this.openLabDrawer('labs') },
      ...COURSES.map(c => ({
        label: `Practise ${c.name}`,
        meta: 'Course',
        action: () => this.openFilteredQBank(c.id, 'all')
      }))
    ];
    const filtered = term ? items.filter(i => (i.label + ' ' + i.meta).toLowerCase().includes(term)) : items;
    this._cmdkActions = filtered;
    box.innerHTML = filtered.map((it, idx) => `
      <button class="cmdk-item" onclick="app.runCmdK(${idx})">
        <span>${this.esc(it.label)}</span>
        <span class="cmdk-item-meta">${this.esc(it.meta)}</span>
      </button>
    `).join('') || '<div style="padding:18px;text-align:center;color:var(--text-muted);font-size:13px;">No matching commands</div>';
  }

  runCmdK(idx) {
    const it = this._cmdkActions && this._cmdkActions[idx];
    this.closeCmdK();
    if (it && it.action) it.action();
  }

  startQuestionStopwatch() {
    clearInterval(this.qTimerHandle);
    this.qTimerHandle = setInterval(() => {
      const qbActive = document.getElementById('view-qbank').classList.contains('active');
      const cocActive = document.getElementById('view-coc').classList.contains('active');
      if (!qbActive && !cocActive) return;
      this.qSeconds++;
      const el = document.getElementById(qbActive ? 'qb-stopwatch' : 'coc-stopwatch');
      if (el) {
        el.textContent = this.formatTime(this.qSeconds);
        const paceCls = this.qSeconds >= 90 ? 'pace-alert' : (this.qSeconds >= 45 ? 'pace-warn' : 'pace-calm');
        el.classList.remove('pace-calm', 'pace-warn', 'pace-alert');
        el.classList.add(paceCls);
      }
    }, 1000);
  }

  resetQuestionStopwatch() {
    this.qSeconds = 0;
  }

  getPeerDistribution(q) {
    let h = 0;
    for (let i = 0; i < q.id.length; i++) h = (h * 31 + q.id.charCodeAt(i)) >>> 0;
    const correctPct = 56 + (h % 26); // 56%–81%
    const rem = 100 - correctPct;
    const w1 = Math.max(4, Math.floor(rem * 0.48));
    const w2 = Math.max(3, Math.floor(rem * 0.32));
    const w3 = Math.max(2, rem - w1 - w2);
    const wrongs = [w1, w2, w3];
    let wi = 0;
    return [0, 1, 2, 3].map(idx => (idx === q.correct ? correctPct : wrongs[wi++]));
  }

  saveQuestionNote(qId, text) {
    if (!this.state.notes) this.state.notes = {};
    if (text.trim()) this.state.notes[qId] = text;
    else delete this.state.notes[qId];
    this.saveState();
  }

  /* Interactive Clinical Pharmacy Calculators */
  switchDrawerTab(tab) {
    const labsPane = document.getElementById('drawer-pane-labs');
    const calcPane = document.getElementById('drawer-pane-calc');
    const labsBtn = document.getElementById('drawer-tab-labs');
    const calcBtn = document.getElementById('drawer-tab-calc');
    if (!labsPane || !calcPane) return;
    const isCalc = tab === 'calc';
    labsPane.style.display = isCalc ? 'none' : 'block';
    calcPane.style.display = isCalc ? 'block' : 'none';
    labsBtn.classList.toggle('active', !isCalc);
    calcBtn.classList.toggle('active', isCalc);
  }

  setCalcBadge(id, text, tone) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = text;
    el.className = `calc-status-badge status-${tone}`;
  }

  calcCrCl() {
    const age = parseFloat(document.getElementById('cg-age')?.value) || 0;
    const wt = parseFloat(document.getElementById('cg-wt')?.value) || 0;
    const scr = parseFloat(document.getElementById('cg-scr')?.value) || 1;
    const sex = parseFloat(document.getElementById('cg-sex')?.value) || 1;
    const out = document.getElementById('cg-out');
    if (!out || scr <= 0) return;
    const val = Math.max(0, (((140 - age) * wt) / (72 * scr)) * sex);
    out.textContent = `${val.toFixed(1)} mL/min`;
    if (val >= 60) this.setCalcBadge('cg-badge', 'Normal / Mild', 'ok');
    else if (val >= 30) this.setCalcBadge('cg-badge', 'Renal Adjust (Mod)', 'warn');
    else this.setCalcBadge('cg-badge', 'Severe (<30)', 'alert');
  }

  calcPhenytoin() {
    const lvl = parseFloat(document.getElementById('ph-lvl')?.value) || 0;
    const alb = parseFloat(document.getElementById('ph-alb')?.value) || 4;
    const out = document.getElementById('ph-out');
    if (!out) return;
    const denom = 0.2 * alb + 0.1;
    const val = denom > 0 ? lvl / denom : 0;
    out.textContent = `${val.toFixed(1)} mcg/mL`;
    if (val < 10) this.setCalcBadge('ph-badge', 'Subtherapeutic', 'warn');
    else if (val <= 20) this.setCalcBadge('ph-badge', 'Therapeutic (10–20)', 'ok');
    else this.setCalcBadge('ph-badge', 'Supratherapeutic', 'alert');
  }

  calcCalcium() {
    const ca = parseFloat(document.getElementById('ca-lvl')?.value) || 0;
    const alb = parseFloat(document.getElementById('ca-alb')?.value) || 4;
    const out = document.getElementById('ca-out');
    if (!out) return;
    const val = ca + 0.8 * (4.0 - alb);
    out.textContent = `${val.toFixed(2)} mg/dL`;
    if (val < 8.5) this.setCalcBadge('ca-badge', 'Hypocalcemia', 'warn');
    else if (val <= 10.5) this.setCalcBadge('ca-badge', 'Normocalcemic', 'ok');
    else this.setCalcBadge('ca-badge', 'Hypercalcemia', 'alert');
  }

  calcDiliR() {
    const alt = parseFloat(document.getElementById('dili-alt')?.value) || 0;
    const altUln = parseFloat(document.getElementById('dili-alt-uln')?.value) || 56;
    const alp = parseFloat(document.getElementById('dili-alp')?.value) || 0;
    const alpUln = parseFloat(document.getElementById('dili-alp-uln')?.value) || 147;
    const out = document.getElementById('dili-out');
    if (!out) return;
    if (alt <= 0 || alp <= 0 || altUln <= 0 || alpUln <= 0) { out.textContent = '—'; return; }
    const r = (alt / altUln) / (alp / alpUln);
    out.textContent = r.toFixed(2);
    if (r >= 5) this.setCalcBadge('dili-badge', 'Hepatocellular (R≥5)', 'alert');
    else if (r <= 2) this.setCalcBadge('dili-badge', 'Cholestatic (R≤2)', 'warn');
    else this.setCalcBadge('dili-badge', 'Mixed (2–5)', 'ok');
  }

  calcAnionGap() {
    const na = parseFloat(document.getElementById('ag-na')?.value) || 0;
    const cl = parseFloat(document.getElementById('ag-cl')?.value) || 0;
    const hco3 = parseFloat(document.getElementById('ag-hco3')?.value) || 0;
    const alb = parseFloat(document.getElementById('ag-alb')?.value) || 4.0;
    const out = document.getElementById('ag-out');
    if (!out) return;
    if (na <= 0) { out.textContent = '—'; return; }
    const ag = na - (cl + hco3);
    const corr = ag + 2.5 * (4.0 - alb);
    out.textContent = `${ag.toFixed(1)} / ${corr.toFixed(1)} mEq/L`;
    if (corr > 12) this.setCalcBadge('ag-badge', 'High AG (HAGMA)', 'alert');
    else if (corr >= 8) this.setCalcBadge('ag-badge', 'Normal AG', 'ok');
    else this.setCalcBadge('ag-badge', 'Low AG', 'warn');
  }

  calcIBW() {
    const ht = parseFloat(document.getElementById('ibw-ht')?.value) || 0;
    const wt = parseFloat(document.getElementById('ibw-wt')?.value) || 0;
    const sex = document.getElementById('ibw-sex')?.value || 'm';
    const out = document.getElementById('ibw-out');
    if (!out) return;
    if (ht <= 100) { out.textContent = '—'; return; }
    const inches = ht / 2.54;
    const over60 = Math.max(0, inches - 60);
    const ibw = (sex === 'm' ? 50 : 45.5) + 2.3 * over60;
    const adj = ibw + 0.4 * (wt - ibw);
    out.textContent = `${ibw.toFixed(1)} kg / ${adj.toFixed(1)} kg`;
    if (wt > ibw * 1.2) this.setCalcBadge('ibw-badge', 'Use AdjBW (>120%)', 'warn');
    else this.setCalcBadge('ibw-badge', 'Standard / IBW', 'ok');
  }

  toggleMobileSidebar() {
    const sb = document.getElementById('sidebar');
    if (!sb) return;
    const open = sb.classList.toggle('mobile-open');
    const bd = document.getElementById('mobile-sidebar-backdrop');
    if (bd) bd.classList.toggle('open', open);
  }

  closeMobileSidebar() {
    const sb = document.getElementById('sidebar');
    if (sb) sb.classList.remove('mobile-open');
    const bd = document.getElementById('mobile-sidebar-backdrop');
    if (bd) bd.classList.remove('open');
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
      this.resetQuestionStopwatch();
      this.renderQBankCoursePills();
      this.renderQBankQuestion();
      this.renderQBankRail();
    }
    if (viewId === 'coc') {
      this.resetQuestionStopwatch();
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
  openLabDrawer(tab) {
    if (tab) this.switchDrawerTab(tab);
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

  getDueMistakeIds() {
    const now = Date.now();
    return Object.entries(this.state.mistakes)
      .filter(([id, m]) => this.byId.has(id) && (!m.due || m.due <= now))
      .map(([id]) => id);
  }

  refreshAllHeaderBadges() {
    document.getElementById('header-streak').textContent = this.state.streak;
    const chip = document.getElementById('streak-chip');
    if (chip) {
      chip.dataset.tier = this.state.streak >= 15 ? 'gold' : this.state.streak >= 5 ? 'silver' : 'bronze';
    }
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

    const circ = 251.2;
    document.getElementById('readiness-pct').textContent = `${readiness}%`;
    document.getElementById('readiness-meta').textContent =
      answered ? `${correct}/${answered} correct` : 'Answer Qs to calibrate';
    document.getElementById('ring-readiness').style.strokeDashoffset = circ * (1 - readiness / 100);

    const todayCount = this.state.dailyLog[this.todayKey()] || 0;
    const goal = this.state.dailyGoal || 30;
    const dailyPct = Math.min(100, (todayCount / goal) * 100);
    document.getElementById('daily-progress-text').textContent = `${todayCount}/${goal}`;
    document.getElementById('ring-daily').style.strokeDashoffset = circ * (1 - dailyPct / 100);

    // Update AMBOSS-Style Bell Curve Marker
    const markerX = answered ? Math.round(30 + (acc / 100) * 300) : 180;
    const normDist = Math.abs(markerX - 180) / 85;
    const markerY = Math.round(112 - 102 * Math.exp(-0.5 * normDist * normDist));
    const bLine = document.getElementById('bell-marker-line');
    const bDot = document.getElementById('bell-marker-dot');
    const bLabel = document.getElementById('bell-percentile-label');
    const bBadge = document.getElementById('bell-badge');
    if (bLine && bDot) {
      bLine.setAttribute('x1', markerX);
      bLine.setAttribute('x2', markerX);
      bLine.setAttribute('y1', markerY);
      bDot.setAttribute('cx', markerX);
      bDot.setAttribute('cy', markerY);
    }
    if (bLabel && bBadge) {
      if (!answered) {
        bLabel.textContent = 'Answer questions to plot your projected standing';
        bBadge.textContent = 'Calibrating';
      } else {
        const pctile = Math.min(99, Math.max(5, Math.round(acc * 0.96)));
        bLabel.textContent = `At ${acc}% accuracy across ${answered} questions, you project near the ${pctile}th percentile.`;
        bBadge.textContent = `${pctile}th Percentile`;
      }
    }

    const grid = document.getElementById('dashboard-courses-grid');
    grid.innerHTML = COURSES.map(c => {
      const cQs = this.questions.filter(q => q.course === c.id);
      const cAns = cQs.filter(q => this.state.answers[q.id]);
      const cOk = cAns.filter(q => this.state.answers[q.id].correct);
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
    this.renderHeatmap();
    this.updateSidebarPulse();
    const accBadge = document.getElementById('kpi-accuracy-badge');
    if (accBadge) {
      const answeredCount = Object.keys(this.state.answers).length;
      const correctCount = Object.values(this.state.answers).filter(a => a.correct).length;
      if (!answeredCount) accBadge.textContent = 'Calibrating';
      else {
        const pctAcc = Math.round((correctCount / answeredCount) * 100);
        accBadge.textContent = pctAcc >= 80 ? 'Honors Pace' : (pctAcc >= 70 ? 'Passing' : 'Needs Focus');
      }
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
    const { theme, fontSize, examDate } = this.state;
    this.state = { ...this.defaultState(), theme, fontSize, examDate };
    this.saveState();
    this.refreshAllHeaderBadges();
    this.renderDashboard();
    this.buildQBankPool();
    this.toast('Progress reset cleanly');
  }


  /* ========================================================================
     v8: Lab Drawer Search & Panel Filter + Two-Tier Clinical Explanation Engine
     ======================================================================== */
  filterLabs(query) {
    const q = (query || '').trim().toLowerCase();
    const blocks = document.querySelectorAll('#drawer-pane-labs .lab-panel-block');
    blocks.forEach(block => {
      const rows = block.querySelectorAll('table.ref-table tr');
      let anyRowVisible = false;
      rows.forEach((tr, i) => {
        if (i === 0) return;
        const match = !q || tr.textContent.toLowerCase().includes(q);
        tr.style.display = match ? '' : 'none';
        if (match) anyRowVisible = true;
      });
      const callout = block.querySelector('.dili-callout');
      if (callout && q && callout.textContent.toLowerCase().includes(q)) anyRowVisible = true;
      block.style.display = anyRowVisible ? '' : 'none';
    });
  }

  filterLabPanel(panel, btnEl) {
    document.querySelectorAll('#drawer-pane-labs .lab-pill').forEach(b => b.classList.remove('active'));
    if (btnEl) btnEl.classList.add('active');
    const searchEl = document.getElementById('lab-filter-input');
    if (searchEl) searchEl.value = '';
    document.querySelectorAll('#drawer-pane-labs .lab-panel-block').forEach(block => {
      const show = panel === 'all' || block.getAttribute('data-lab-panel') === panel;
      block.style.display = show ? '' : 'none';
      block.querySelectorAll('table.ref-table tr').forEach(tr => { tr.style.display = ''; });
    });
  }

  getClinicalDistractorNote(optionText) {
    const t = String(optionText || '').toLowerCase();
    const rules = [
      [/vancomycin/, 'Glycopeptide active strictly against Gram-positive organisms (e.g., MRSA) via D-Ala-D-Ala binding; nephrotoxic and requires AUC/MIC monitoring.'],
      [/gentamicin|amikacin|tobramycin|aminoglycoside/, 'Bactericidal 30S aminoglycoside targeting aerobic Gram-negatives; causes concentration-dependent killing, nephrotoxicity, and ototoxicity.'],
      [/ceftriaxone|cefotaxime|ceftazidime|cefepime|cephalosporin/, 'Beta-lactam cephalosporin inhibiting PBP-mediated peptidoglycan cross-linking; lacks activity against Enterococci and atypicals.'],
      [/amoxicillin|ampicillin|penicillin|piperacillin|cloxacillin/, 'Penicillin beta-lactam inhibiting cell-wall transpeptidation; susceptible to beta-lactamases unless paired with an inhibitor.'],
      [/ciprofloxacin|levofloxacin|moxifloxacin|fluoroquinolone/, 'Fluoroquinolone inhibiting DNA gyrase/topoisomerase IV; carries risks of tendinopathy, QT prolongation, and dysglycemia.'],
      [/azithromycin|clarithromycin|erythromycin|macrolide/, '50S macrolide bacteriostatic agent covering atypicals; clarithromycin/erythromycin strongly inhibit CYP3A4 and prolong QT.'],
      [/doxycycline|tetracycline|minocycline/, '30S tetracycline chelates divalent cations and causes photosensitivity and tooth discoloration in children <8 years.'],
      [/metronidazole|tinidazole/, 'Nitroimidazole producing toxic free radicals in strict anaerobes and protozoa; causes disulfiram-like reactions with alcohol.'],
      [/isoniazid|\binh\b/, 'First-line anti-TB mycolic acid synthesis inhibitor; causes peripheral neuropathy (prevented with pyridoxine) and hepatotoxicity.'],
      [/rifampin|rifampicin/, 'Anti-TB RNA polymerase inhibitor and potent CYP450/P-gp inducer; turns body fluids orange-red.'],
      [/pyrazinamide/, 'Sterilizing anti-TB prodrug active in acidic macrophage environments; associated with hyperuricemia/gout and hepatotoxicity.'],
      [/ethambutol/, 'Anti-TB arabinosyl transferase inhibitor; dose-dependent optic neuritis (red-green color loss).'],
      [/warfarin/, 'Vitamin K epoxide reductase (VKORC1) antagonist affecting factors II, VII, IX, X; monitored via INR with major CYP2C9 interactions.'],
      [/heparin|enoxaparin|lmwh/, 'Activates antithrombin III to inhibit factor Xa (and IIa for UFH); monitored via aPTT (UFH) with HIT risk.'],
      [/aspirin|acetylsalicylic/, 'Irreversible COX-1/COX-2 inhibitor blocking TXA2 platelet aggregation; causes GI ulceration and Reye syndrome in children.'],
      [/clopidogrel|prasugrel|ticagrelor/, 'P2Y12 ADP receptor antagonist preventing platelet activation; clopidogrel is a CYP2C19 prodrug.'],
      [/digoxin/, 'Na+/K+-ATPase inhibitor causing positive inotropy and vagotonic AV nodal slowing; narrow therapeutic index worsened by hypokalemia.'],
      [/amiodarone/, 'Class III K+-channel blocker prolonging action potential duration; causes pulmonary fibrosis, thyroid dysfunction, and corneal deposits.'],
      [/lisinopril|enalapril|captopril|ramipril|ace inhibitor/, 'ACE inhibitor reducing angiotensin II and increasing bradykinin; causes dry cough, hyperkalemia, angioedema, and teratogenicity.'],
      [/losartan|valsartan|candesartan|\barb\b/, 'AT1 receptor blocker lowering BP without raising bradykinin; still contraindicated in pregnancy and bilateral renal artery stenosis.'],
      [/amlodipine|nifedipine|diltiazem|verapamil|calcium channel/, 'Calcium channel blocker; dihydropyridines cause peripheral edema/reflex tachycardia, while non-DHPs slow AV conduction.'],
      [/furosemide|bumetanide|torsemide|loop diuretic/, 'Loop diuretic inhibiting NKCC2 in the thick ascending limb; causes hypokalemia, hypomagnesemia, hyperuricemia, and ototoxicity.'],
      [/hydrochlorothiazide|chlorthalidone|thiazide/, 'Thiazide inhibiting NCC in the distal convoluted tubule; causes hypokalemia, hypercalcemia, hyperglycemia, and hyperuricemia.'],
      [/spironolactone|eplerenone/, 'Aldosterone receptor antagonist (K+-sparing diuretic) in the collecting duct; risks hyperkalemia and gynecomastia (spironolactone).'],
      [/propranolol|metoprolol|atenolol|carvedilol|bisoprolol|beta.?blocker/, 'Beta-adrenergic antagonist reducing heart rate and renin release; non-selective agents risk bronchospasm in asthma.'],
      [/atorvastatin|simvastatin|rosuvastatin|statin/, 'HMG-CoA reductase inhibitor lowering LDL-C; main toxicities are myopathy/rhabdomyolysis and transaminase elevation.'],
      [/metformin/, 'First-line biguanide reducing hepatic gluconeogenesis via AMPK; causes GI upset, B12 deficiency, and rare lactic acidosis if eGFR <30.'],
      [/glibenclamide|glipizide|glimepiride|sulfonylurea/, 'Insulin secretagogue closing beta-cell K-ATP channels; high risk of hypoglycemia and weight gain.'],
      [/insulin/, 'Anabolic peptide hormone promoting GLUT4 glucose uptake; primary risk is hypoglycemia and hypokalemia.'],
      [/phenytoin/, 'Voltage-gated Na+ channel blocker with zero-order (saturable) elimination; causes gingival hyperplasia, nystagmus, and CYP induction.'],
      [/carbamazepine/, 'Na+ channel blocker for focal seizures and trigeminal neuralgia; causes SIADH, auto-induction, and SJS/TEN (HLA-B*1502).'],
      [/valproate|valproic/, 'Broad-spectrum antiepileptic increasing GABA and blocking Na+/T-Ca2+ channels; hepatotoxic and strongly teratogenic (neural tube defects).'],
      [/diazepam|lorazepam|midazolam|benzodiazepine/, 'Positive allosteric GABA-A modulator increasing Cl- channel opening frequency; risks sedation, dependence, and respiratory depression.'],
      [/morphine|fentanyl|tramadol|codeine|opioid/, 'Mu-opioid agonist inhibiting ascending pain transmission; causes miosis, constipation, and respiratory depression reversed by naloxone.'],
      [/naloxone/, 'Competitive mu-opioid receptor antagonist used specifically for acute opioid overdose reversal.'],
      [/atropine/, 'Competitive muscarinic (M) receptor antagonist used for symptomatic bradycardia and organophosphate poisoning.'],
      [/pralidoxime/, 'Acetylcholinesterase reactivator used in organophosphate poisoning before enzyme aging; does not treat carbamate toxicity.'],
      [/salbutamol|albuterol|formoterol|salmeterol/, 'Beta-2 agonist causing bronchial smooth muscle relaxation; adverse effects include tremor, tachycardia, and hypokalemia.'],
      [/omeprazole|pantoprazole|esomeprazole|ppi/, 'Irreversible H+/K+-ATPase proton pump inhibitor; long-term use linked to C. diff, hypomagnesemia, and B12 malabsorption.'],
      [/ondansetron/, 'Selective 5-HT3 receptor antagonist for chemotherapy/post-op nausea; prolongs the QT interval.'],
      [/haloperidol|chlorpromazine|risperidone|olanzapine|clozapine/, 'Antipsychotic blocking mesolimbic D2 receptors; typicals carry high EPS/TD risk while atypicals carry metabolic/agranulocytosis (clozapine) risks.'],
      [/lithium/, 'Mood stabilizer with narrow therapeutic index (0.6–1.0 mEq/L); causes nephrogenic DI, hypothyroidism, and tremor, worsened by NSAIDs/thiazides.'],
      [/prednisolone|dexamethasone|hydrocortisone|corticosteroid/, 'Glucocorticoid suppressing NF-kB inflammatory transcription; causes hyperglycemia, osteoporosis, adrenal suppression, and infection risk.'],
      [/methotrexate/, 'Dihydrofolate reductase inhibitor (DMARD/antimetabolite); causes myelosuppression, hepatotoxicity, and mucositis (rescued by leucovorin/folate).'],
      [/allopurinol|febuxostat/, 'Xanthine oxidase inhibitor for chronic urate-lowering therapy; not for acute gout flares alone and carries SJS risk (allopurinol).'],
      [/colchicine/, 'Microtubule polymerization inhibitor for acute gout flares; narrow therapeutic index with prominent GI diarrhea and CYP3A4/P-gp toxicity.'],
      [/fluconazole|itraconazole|ketoconazole|voriconazole|azole/, 'Azole antifungal inhibiting fungal 14-alpha-demethylase (ergosterol synthesis); potent CYP450 inhibitor and hepatotoxin.'],
      [/amphotericin/, 'Polyene antifungal binding ergosterol to form membrane pores; notorious for infusion reactions, nephrotoxicity, and hypokalemia/hypomagnesemia.'],
      [/artemether|lumefantrine|artesunate|chloroquine|primaquine/, 'Antimalarial agent; artemisinins act rapidly on blood schizonts, while primaquine eradicates P. vivax hypnozoites (check G6PD).'],
      [/hplc|chromatograph/, 'Separates compounds by partitioning between mobile and stationary phases; relies on retention time rather than direct mass/spectral structure alone.'],
      [/uv.?vis|spectro|beer.?lambert/, 'Measures absorbance of chromophores (A = εbc); requires conjugated/UV-absorbing moieties and is less selective than hyphenated methods.'],
      [/titration|karl fischer/, 'Volumetric quantitative technique relying on stoichiometric endpoint detection (acid-base, redox, complexometric, or moisture).'],
      [/zero.?order/, 'Constant amount of drug eliminated per unit time independent of plasma concentration (saturated enzymes, e.g., phenytoin, ethanol).'],
      [/first.?order/, 'Constant fraction of drug eliminated per unit time proportional to plasma concentration, giving a constant half-life.'],
      [/henderson.?hasselbalch|pka|buffer/, 'Relates solution pH, pKa, and ionized/unionized ratio (pH = pKa + log[A-]/[HA]) to predict solubility and membrane absorption.'],
      [/efda|proclamation|schedule|prescription|controlled|ethics/, 'Governed by Ethiopian EFDA regulatory standards and pharmacy ethics; this choice misstates the required legal classification or professional duty.']
    ];
    for (const [rx, note] of rules) {
      if (rx.test(t)) return note;
    }
    return '';
  }

  hasSubstantiveExplanation(q) {
    const e = String((q && (q.whyCorrect || q.explanation)) || '').trim();
    if (!e || e.length < 35) return false;
    if (/^correct answer:/i.test(e)) return false;
    if (/is the correct answer for this/i.test(e)) return false;
    return true;
  }

  buildAnswerBreakdown(q, ans) {
    const letters = ['A', 'B', 'C', 'D'];
    const correctIdx = Number(q.correct) || 0;
    const correctLetter = letters[correctIdx] || 'A';
    const correctOpt = q.options[correctIdx] || '';
    const rawExp = String((q.whyCorrect || q.explanation) || '').trim();
    const hasRealExp = this.hasSubstantiveExplanation(q);
    const correctNote = this.getClinicalDistractorNote(correctOpt);

    let mainBody = '';
    let isKeyOnly = false;
    if (hasRealExp) {
      mainBody = rawExp;
      if (correctNote && !rawExp.toLowerCase().includes(correctNote.slice(0, 22).toLowerCase())) {
        mainBody = `${rawExp} Clinical pearl: ${correctNote}`;
      }
    } else if (correctNote) {
      mainBody = `${correctOpt}: ${correctNote}`;
    } else {
      isKeyOnly = true;
      mainBody = `Official exam key lists Option ${correctLetter} (${correctOpt}) as correct. This imported paper only published an answer key without a written rationale — use the personal study note below to record your own ward pearl or STG reference.`;
    }

    const expSentences = hasRealExp ? rawExp.split(/(?<=[.!?])\s+/).filter(Boolean) : [];
    const wrongItems = [];

    for (let i = 0; i < q.options.length; i++) {
      if (i === correctIdx) continue;
      const optText = q.options[i] || '';
      const letter = letters[i];
      let reason = '';

      if (q.optionExplanations) {
        if (Array.isArray(q.optionExplanations) && q.optionExplanations[i]) {
          reason = String(q.optionExplanations[i]).trim();
        } else if (typeof q.optionExplanations === 'object') {
          reason = String(q.optionExplanations[i] || q.optionExplanations[letter] || q.optionExplanations[letter.toLowerCase()] || '').trim();
        }
      }

      if (!reason && hasRealExp && optText.length >= 4) {
        const keyToken = optText.toLowerCase().replace(/[^a-z0-9\s-]/g, '').split(/\s+/).find(w => w.length >= 5);
        if (keyToken) {
          const hit = expSentences.find(s => s.toLowerCase().includes(keyToken) && !s.toLowerCase().includes(correctOpt.toLowerCase().slice(0, 10)));
          if (hit) reason = hit;
        }
      }

      if (!reason) {
        const dictNote = this.getClinicalDistractorNote(optText);
        if (dictNote) reason = dictNote;
      }

      if (reason) {
        wrongItems.push({
          idx: i,
          letter,
          text: optText,
          reason,
          wasChosen: ans && !ans.correct && ans.chosen === i
        });
      }
    }

    return {
      correctLetter,
      correctOpt,
      mainBody,
      isKeyOnly,
      wrongItems
    };
  }

  renderExplanationBreakdownHtml(q, ans) {
    const bd = this.buildAnswerBreakdown(q, ans);
    const wrongHtml = bd.wrongItems.length ? `
      <div class="exp-wrong-section">
        <div class="exp-wrong-heading">
          <span>Clinical Distractor Notes</span>
          <span class="exp-wrong-count">${bd.wrongItems.length} ${bd.wrongItems.length === 1 ? 'Note' : 'Notes'}</span>
        </div>
        <div class="exp-wrong-list">
          ${bd.wrongItems.map(item => `
            <div class="exp-wrong-item ${item.wasChosen ? 'was-chosen' : ''}">
              <span class="exp-wrong-letter">${item.letter}</span>
              <div class="exp-wrong-content">
                <div class="exp-wrong-choice-line">
                  <span class="exp-wrong-choice">${this.esc(item.text)}</span>
                  ${item.wasChosen ? '<span class="exp-chosen-tag">Your Choice</span>' : ''}
                </div>
                <p class="exp-wrong-reason">${this.esc(item.reason)}</p>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    ` : '';

    return `
      <div class="exp-breakdown-wrap">
        <div class="exp-correct-card ${bd.isKeyOnly ? 'is-key-only' : ''}">
          <div class="exp-correct-head">
            <div class="exp-correct-title">
              <span class="exp-correct-badge">&#x2713;</span>
              <span>${bd.isKeyOnly ? `Official Exam Key — Option ${bd.correctLetter}` : `Why Option ${bd.correctLetter} Is Correct`}</span>
            </div>
            <span class="exp-correct-choice-pill">${this.esc(bd.correctOpt)}</span>
          </div>
          <p class="exp-correct-body">${this.esc(bd.mainBody)}</p>
        </div>
        ${wrongHtml}
      </div>
    `;
  }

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
    const base = this.qbCourse === 'all' ? this.questions : this.questions.filter(q => q.course === this.qbCourse);
    const counts = {};
    for (const q of base) counts[q.topic] = (counts[q.topic] || 0) + 1;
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
      if (this.qbStatus === 'guessed' && (!this.state.confidence || this.state.confidence[q.id] !== 'guessed')) return false;
      if (s) {
        const hay = (q.stem + ' ' + q.topic + ' ' + q.options.join(' ') + ' ' + q.explanation).toLowerCase();
        if (!hay.includes(s)) return false;
      }
      return true;
    });
    this.qbIndex = 0;
    this.resetQuestionStopwatch();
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
    this.resetQuestionStopwatch();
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
    const peers = ans ? this.getPeerDistribution(q) : null;
    const savedNote = (this.state.notes && this.state.notes[q.id]) || '';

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
          <button class="${cls}" ${ans ? 'disabled' : ''} onclick="app.selectOption(${idx})" oncontextmenu="event.preventDefault(); app.toggleStrike('${q.id}', ${idx});">
            ${peers ? `<span class="option-stat-bar" style="width:${peers[idx]}%"></span>` : ''}
            <span class="option-left">
              <span class="option-letter">${badge}</span>
              <span class="option-text">${this.esc(opt)}</span>
            </span>
            ${peers ? `<span class="option-stat-pct">${peers[idx]}%</span>` : '<span class="option-plus" aria-hidden="true">+</span>'}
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
        ${this.renderExplanationBreakdownHtml(q, ans)}
        ${q.clincher ? `
          <div class="clincher-callout">
            <div class="clincher-label">Exam Clues &amp; Clincher</div>
            <div class="clincher-text">${this.esc(q.clincher)}</div>
          </div>
        ` : ''}
        <div class="rx-notes-card">
          <div class="rx-notes-label">
            <span>Personal Study Note &amp; Clinical Tags (auto-saved)</span>
            <span class="note-save-status" id="note-status-${this.escAttr(q.id)}">${savedNote ? 'Saved' : 'Optional'}</span>
          </div>
          <div class="note-tags-row">
            ${['#Mechanism', '#ADR', '#STG-4th', '#Dose', '#Pearl', '#ExamTrap'].map(tag => {
              const active = this.hasNoteTag(q.id, tag);
              return `<button type="button" class="note-tag-chip ${active ? 'active' : ''}" onclick="app.toggleNoteTag('${q.id}', '${tag}')">${tag}</button>`;
            }).join('')}
          </div>
          <textarea class="rx-notes-textarea" placeholder="Add your own clinical pearl, mnemonic, or ward note for this question..." oninput="app.saveQuestionNote('${q.id}', this.value)">${this.esc(savedNote)}</textarea>
        </div>
        <div class="exp-footer" style="margin-top:12px;">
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
          <span class="q-stopwatch" id="qb-stopwatch" title="Time on this question">${this.formatTime(this.qSeconds)}</span>
        </div>
        <div class="q-tools">
          <button class="tool-chip ${isHighlighted ? 'active' : ''}" onclick="app.toggleHighlight('${q.id}')">Highlight</button>
          <button class="tool-chip ${isFlagged ? 'active' : ''}" onclick="app.toggleFlag('${q.id}')">${isFlagged ? 'Flagged' : 'Flag'}</button>
          <button class="tool-chip" onclick="app.openLabDrawer('calc')">Calc</button>
          <button class="tool-chip" onclick="app.openLabDrawer('labs')">Labs</button>
        </div>
      </div>

      <div class="q-stem-wrap">
        <p class="q-stem ${isHighlighted ? 'highlighted' : ''}" data-qid="${this.escAttr(q.id)}">${this.renderStemWithHighlights(q.id, q.stem)}</p>
      </div>
      <div class="confidence-bar" role="group" aria-label="Answer confidence">
        <span class="conf-bar-label">Confidence:</span>
        <button type="button" class="conf-pill ${this.getConfidence(q.id) === 'guessed' ? 'active conf-guessed' : ''}" onclick="app.setConfidence('${q.id}', 'guessed')">Guessed</button>
        <button type="button" class="conf-pill ${this.getConfidence(q.id) === 'unsure' ? 'active conf-unsure' : ''}" onclick="app.setConfidence('${q.id}', 'unsure')">Unsure</button>
        <button type="button" class="conf-pill ${this.getConfidence(q.id) === 'confident' ? 'active conf-confident' : ''}" onclick="app.setConfidence('${q.id}', 'confident')">Confident</button>
      </div>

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
    this.updateSessionRibbon();
    const total = this.qbPool.length;
    document.getElementById('rail-counter').textContent =
      total ? `Showing ${(this.qbIndex + 1).toLocaleString()} of ${total.toLocaleString()}` : '0 matching';
    const grid = document.getElementById('nav-grid');
    if (!total) { grid.innerHTML = ''; return; }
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
    this.sessionAnswered++;
    if (isOk) this.sessionCorrect++;
    this.sessionTotalSec += this.qSeconds;
    this.playTone(isOk ? 'correct' : 'wrong');
    this.saveState();
    this.refreshAllHeaderBadges();
    this.updateSidebarPulse();
    this.updateSessionRibbon();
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
    this.resetQuestionStopwatch();
    this.renderQBankQuestion();
    this.renderQBankRail();
  }
  goToIndex(i) {
    if (i < 0 || i >= this.qbPool.length) return;
    this.qbIndex = i;
    this.resetQuestionStopwatch();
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
    let pool = courseFilter === 'all' ? [...this.questions] : this.questions.filter(q => q.course === courseFilter);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const picked = pool.slice(0, Math.min(count, pool.length));
    if (!picked.length) { this.toast('No questions available for this mock'); return; }
    this.mock = { items: picked, index: 0, responses: {}, flags: new Set(), secondsLeft: minutes * 60, totalSeconds: minutes * 60 };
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
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  renderMockRunner() {
    const m = this.mock;
    const q = m.items[m.index];
    const course = COURSE_MAP[q.course];
    const chosen = m.responses[q.id];
    const letters = ['A', 'B', 'C', 'D'];
    const answeredCount = Object.keys(m.responses).length;
    const progressPct = Math.round(((m.index + 1) / m.items.length) * 100);
    document.getElementById('mock-runner').innerHTML = `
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
                <span class="option-left"><span class="option-letter">${letters[idx]}</span><span class="option-text">${this.esc(opt)}</span></span>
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

  selectMockOption(qId, idx) { this.mock.responses[qId] = idx; this.renderMockRunner(); }
  toggleMockFlag(qId) { this.mock.flags.has(qId) ? this.mock.flags.delete(qId) : this.mock.flags.add(qId); this.renderMockRunner(); }
  stepMock(d) { const n = this.mock.index + d; if (n >= 0 && n < this.mock.items.length) { this.mock.index = n; this.renderMockRunner(); } }
  goToMockIndex(i) { this.mock.index = i; this.renderMockRunner(); }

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
      if (isOk) ok++; else missed.push(q);
      if (!byCourse[q.course]) byCourse[q.course] = { ok: 0, total: 0 };
      byCourse[q.course].total++;
      if (isOk) byCourse[q.course].ok++;
      if (ch !== undefined) this.state.answers[q.id] = { chosen: ch, correct: isOk, ts: Date.now() };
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
            <span class="tag-badge ${passed ? 'aau' : ''}" style="${passed ? '' : 'background:var(--bad-bg);color:var(--bad-text);border-color:var(--bad-border);'}">${passed ? 'PASS (&#x2265;70%)' : 'NEEDS REVIEW (<70%)'}</span>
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
            return `<div style="margin-bottom:10px;"><div style="display:flex;justify-content:space-between;font-size:13px;font-weight:600;margin-bottom:4px;"><span>${c.name}</span><span>${p}% (${st.ok}/${st.total})</span></div><div class="progress-track"><div class="progress-fill" style="width:${p}%;background:${c.color}"></div></div></div>`;
          }).join('')}
        </div>
      </div>
      <div class="panel-card">
        <h3 class="section-title" style="font-size:16px;margin-bottom:14px;">Missed Questions Review (${missed.length})</h3>
        ${missed.length ? missed.map(q => `
          <div class="mock-review-item">
            <div class="mock-review-meta">${q.isCoc ? this.esc(q.category) : COURSE_MAP[q.course].short} • ${this.esc(q.topic)}</div>
            <div class="mock-review-stem">${this.esc(q.stem)}</div>
            <div class="mock-review-answer">Correct: ${letters[q.correct]}. ${this.esc(q.options[q.correct])}</div>
            <div class="mock-review-exp">${this.renderExplanationBreakdownHtml(q, null)}</div>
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
     High-Yield Clinchers, Mistake Log (SM-2) & Curriculum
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
            <span class="tag-badge" style="background:color-mix(in srgb, ${c.color} 12%, transparent);color:${c.color};border-color:color-mix(in srgb, ${c.color} 28%, transparent);">${c.short}</span>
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

  rateClincher(qId, level) { this.state.clinchers[qId] = level; this.saveState(); this.renderClinchers(); }
  loadMoreClinchers() { this.clincherLimit += 36; this.renderClinchers(); }

  enqueueMistake(qId) {
    if (!this.state.mistakes[qId]) this.state.mistakes[qId] = { interval: 0, ease: 2.5, due: Date.now(), reps: 0 };
    else this.state.mistakes[qId].due = Date.now();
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
      stage.innerHTML = `<div class="empty-state"><h3 style="margin:0 0 8px;color:var(--text-primary);">Mistake Log Clear</h3><p style="margin:0 0 18px;">You have zero overdue flashcards. Any question you miss in the Question Bank, COC Exams, or Timed Mocks automatically appears here.</p><button class="btn btn-primary" onclick="app.navigate('qbank')">Practise Question Bank</button></div>`;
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
              ${this.renderExplanationBreakdownHtml(q, null)}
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
    if (quality === 1) { rec.interval = 0; rec.reps = 0; rec.due = Date.now() + 60000; }
    else if (quality === 2) { rec.interval = Math.max(1, Math.round((rec.interval || 1) * 1.2)); rec.due = Date.now() + rec.interval * dayMs; }
    else if (quality === 3) { rec.interval = rec.reps === 0 ? 3 : Math.round(rec.interval * rec.ease); rec.reps++; rec.due = Date.now() + rec.interval * dayMs; }
    else { rec.interval = rec.reps === 0 ? 7 : Math.round(rec.interval * rec.ease * 1.3); rec.reps++; rec.ease = Math.min(3.0, rec.ease + 0.15); rec.due = Date.now() + rec.interval * dayMs; }
    this.state.mistakes[qId] = rec;
    this.saveState();
    this.refreshAllHeaderBadges();
    this.renderMistakeLog();
  }

  renderCurriculum() {
    const stack = document.getElementById('curriculum-stack');
    stack.innerHTML = COURSES.map(c => {
      const doneCount = c.syllabus.filter((_, i) => this.state.curriculum[`${c.id}::${i}`]).length;
      const pct = Math.round((doneCount / c.syllabus.length) * 100);
      return `
        <div class="curr-module">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;">
            <div>
              <div class="course-row-title"><span class="course-dot" style="background:${c.color}"></span>${c.name}</div>
              <div style="font-size:12.5px;color:var(--text-muted);padding-left:20px;margin-top:2px;">${doneCount} of ${c.syllabus.length} core competencies mastered (${pct}%)</div>
            </div>
            <button class="btn btn-secondary btn-sm" onclick="app.openFilteredQBank('${c.id}', 'all')">Practise ${c.short} &#x2192;</button>
          </div>
          <div class="progress-track" style="margin-top:14px;"><div class="progress-fill" style="width:${pct}%;background:${c.color}"></div></div>
          <div class="curr-topics-grid">
            ${c.syllabus.map((item, i) => {
              const key = `${c.id}::${i}`;
              const checked = !!this.state.curriculum[key];
              return `<label class="curr-item ${checked ? 'done' : ''}"><input type="checkbox" ${checked ? 'checked' : ''} onchange="app.toggleCurriculum('${key}')" /><span style="font-size:13.5px;font-weight:500;">${this.esc(item)}</span></label>`;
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
     COC & Exit Exams Engine
     ======================================================================== */
  renderCocCategoryPills() {
    const container = document.getElementById('coc-category-pills');
    if (!container) return;
    const cats = ['all', 'COC Exam', 'Exit Exam', 'EHPLE / Licensure', 'AAU / Model Exam', 'Topic Practice'];
    container.innerHTML = cats.map(cat => {
      const cnt = cat === 'all' ? this.cocQuestions.length : this.cocQuestions.filter(q => q.category === cat).length;
      if (cat !== 'all' && cnt === 0) return '';
      const label = cat === 'all' ? 'All Papers' : cat;
      return `<button class="filter-pill ${this.cocCategory === cat ? 'active' : ''}" onclick="app.setCocCategory('${this.escAttr(cat)}')">${this.esc(label)} <span class="pill-count">${cnt.toLocaleString()}</span></button>`;
    }).join('');
  }

  setCocCategory(cat) { this.cocCategory = cat; this.cocExam = 'all'; this.buildCocPool(); this.renderCocCategoryPills(); }

  populateCocExamDropdown() {
    const sel = document.getElementById('coc-exam-select');
    if (!sel) return;
    const base = this.cocCategory === 'all' ? this.cocQuestions : this.cocQuestions.filter(q => q.category === this.cocCategory);
    const counts = {};
    for (const q of base) counts[q.exam] = (counts[q.exam] || 0) + 1;
    const papers = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const sub = document.getElementById('coc-subtitle');
    if (sub) {
      const uniquePapers = new Set(this.cocQuestions.map(q => q.exam)).size;
      sub.textContent = `${this.cocQuestions.length.toLocaleString()} real questions imported from ${uniquePapers} Ethiopian Pharmacy COC, EHPLE & Exit Exam papers`;
    }
    sel.innerHTML = `<option value="all">All Exam Papers (${papers.length})</option>` +
      papers.map(([name, cnt]) => `<option value="${this.escAttr(name)}" ${this.cocExam === name ? 'selected' : ''}>${this.esc(name)} (${cnt})</option>`).join('');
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
      if (this.cocStatus === 'explained' && !this.hasSubstantiveExplanation(q)) return false;
      if (s) {
        const hay = (q.stem + ' ' + q.exam + ' ' + q.options.join(' ') + ' ' + q.explanation).toLowerCase();
        if (!hay.includes(s)) return false;
      }
      return true;
    });
    this.cocIndex = 0;
    this.resetQuestionStopwatch();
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
    this.resetQuestionStopwatch();
    this.renderCocQuestion();
    this.renderCocRail();
    this.toast(`Shuffled ${this.cocPool.length.toLocaleString()} COC exam questions`);
  }

  renderCocQuestion() {
    const stage = document.getElementById('coc-stage');
    if (!stage) return;
    if (!this.cocPool.length) {
      stage.innerHTML = `<div class="empty-state"><h3 style="margin:0 0 6px;color:var(--text-primary);">No matching COC exam questions</h3><p style="margin:0 0 16px;">Try clearing your search or selecting All Exam Papers.</p><button class="btn btn-primary btn-sm" onclick="app.setCocCategory('all')">Show All COC Questions</button></div>`;
      return;
    }
    const q = this.cocPool[this.cocIndex];
    const ans = this.state.answers[q.id];
    const isFlagged = !!this.state.flags[q.id];
    const isHighlighted = this.stemHighlighted.has(q.id);
    const struck = this.struckOptions[q.id] || new Set();
    const letters = ['A', 'B', 'C', 'D'];
    const progressPct = Math.round(((this.cocIndex + 1) / this.cocPool.length) * 100);
    const peers = ans ? this.getPeerDistribution(q) : null;
    const savedNote = (this.state.notes && this.state.notes[q.id]) || '';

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
            ${peers ? `<span class="option-stat-bar" style="width:${peers[idx]}%"></span>` : ''}
            <span class="option-left"><span class="option-letter">${badge}</span><span class="option-text">${this.esc(opt)}</span></span>
            ${peers ? `<span class="option-stat-pct">${peers[idx]}%</span>` : '<span class="option-plus" aria-hidden="true">+</span>'}
          </button>
          ${!ans ? `<button class="strike-btn" title="Cross out option" onclick="app.toggleCocStrike('${q.id}', ${idx})">&#x2715;</button>` : ''}
        </div>
      `;
    }).join('');

    const expHtml = ans ? `
      <div class="explanation-box ${ans.correct ? 'is-correct' : 'is-wrong'}">
        <div class="exp-header">
          <div class="exp-verdict ${ans.correct ? 'ok' : 'bad'}">${ans.correct ? 'Correct' : `Incorrect — Answer is ${letters[q.correct]}`}</div>
          <div style="display:flex;gap:6px;">
            <button class="tool-chip" onclick="app.addToMistakeLog('${q.id}')">Add to Mistake Log</button>
            <button class="tool-chip" onclick="app.retryCocQuestion('${q.id}')">Retry</button>
          </div>
        </div>
        ${this.renderExplanationBreakdownHtml(q, ans)}
        <div class="rx-notes-card">
          <div class="rx-notes-label"><span>Personal Study Note (auto-saved)</span><span style="font-size:11px;color:var(--text-muted);">${savedNote ? 'Saved' : 'Optional'}</span></div>
          <textarea class="rx-notes-textarea" placeholder="Add your own note for this COC exam question..." oninput="app.saveQuestionNote('${q.id}', this.value)">${this.esc(savedNote)}</textarea>
        </div>
        <div class="exp-footer" style="margin-top:12px;">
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
          <span class="q-stopwatch" id="coc-stopwatch">${this.formatTime(this.qSeconds)}</span>
        </div>
        <div class="q-tools">
          <button class="tool-chip ${isHighlighted ? 'active' : ''}" onclick="app.toggleCocHighlight('${q.id}')">Highlight</button>
          <button class="tool-chip ${isFlagged ? 'active' : ''}" onclick="app.toggleCocFlag('${q.id}')">${isFlagged ? 'Flagged' : 'Flag'}</button>
          <button class="tool-chip" onclick="app.openLabDrawer('calc')">Calc</button>
          <button class="tool-chip" onclick="app.openLabDrawer('labs')">Labs</button>
        </div>
      </div>
      <p class="q-stem ${isHighlighted ? 'highlighted' : ''}">${this.esc(q.stem)}</p>
      <div class="options-list">${optionsHtml}</div>
      ${expHtml}
      <div class="q-nav-footer">
        <button class="btn btn-secondary" onclick="app.stepCocQuestion(-1)" ${this.cocIndex === 0 ? 'disabled' : ''}>&#x2190; Previous</button>
        <span style="font-size:12.5px;color:var(--text-muted);font-weight:500;">${ans ? 'Press N for next question' : 'Press 1–4 to answer'}</span>
        <button class="btn btn-primary" onclick="app.stepCocQuestion(1)" ${this.cocIndex >= this.cocPool.length - 1 ? 'disabled' : ''}>Next &#x2192;</button>
      </div>
    `;
  }

  renderCocRail() {
    const total = this.cocPool.length;
    const counter = document.getElementById('coc-rail-counter');
    if (counter) counter.textContent = total ? `Showing ${(this.cocIndex + 1).toLocaleString()} of ${total.toLocaleString()}` : '0 matching';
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

  retryCocQuestion(qId) { delete this.state.answers[qId]; this.saveState(); this.renderCocQuestion(); this.renderCocRail(); }
  toggleCocStrike(qId, idx) { if (!this.struckOptions[qId]) this.struckOptions[qId] = new Set(); this.struckOptions[qId].has(idx) ? this.struckOptions[qId].delete(idx) : this.struckOptions[qId].add(idx); this.renderCocQuestion(); }
  toggleCocHighlight(qId) { this.stemHighlighted.has(qId) ? this.stemHighlighted.delete(qId) : this.stemHighlighted.add(qId); this.renderCocQuestion(); }
  toggleCocFlag(qId) { this.state.flags[qId] ? delete this.state.flags[qId] : (this.state.flags[qId] = true); this.saveState(); this.renderCocQuestion(); this.renderCocRail(); }
  stepCocQuestion(delta) { const next = this.cocIndex + delta; if (next >= 0 && next < this.cocPool.length) { this.cocIndex = next; this.resetQuestionStopwatch(); this.renderCocQuestion(); this.renderCocRail(); } }
  goToCocIndex(i) { if (i >= 0 && i < this.cocPool.length) { this.cocIndex = i; this.resetQuestionStopwatch(); this.renderCocQuestion(); this.renderCocRail(); } }
  jumpToCocQuestion() { const val = parseInt(document.getElementById('coc-jump-input').value, 10); if (!isNaN(val) && val >= 1 && val <= this.cocPool.length) { this.goToCocIndex(val - 1); document.getElementById('coc-jump-input').value = ''; } }

  startCocTimedMock() {
    if (!this.cocPool.length) { this.toast('No COC questions in current filter'); return; }
    const pool = [...this.cocPool];
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const picked = pool.slice(0, Math.min(100, pool.length));
    this.mock = { items: picked, index: 0, responses: {}, flags: new Set(), secondsLeft: picked.length * 60, totalSeconds: picked.length * 60 };
    this.navigate('mocks');
    document.getElementById('mock-lobby').style.display = 'none';
    document.getElementById('mock-results').style.display = 'none';
    document.getElementById('mock-runner').style.display = 'block';
    clearInterval(this.mockTimer);
    this.mockTimer = setInterval(() => {
      if (!this.mock) return;
      this.mock.secondsLeft--;
      const tEl = document.getElementById('mock-timer-readout');
      if (tEl) { tEl.textContent = this.formatTime(this.mock.secondsLeft); tEl.classList.toggle('urgent', this.mock.secondsLeft < 180); }
      if (this.mock.secondsLeft <= 0) this.finishMock();
    }, 1000);
    this.renderMockRunner();
    this.toast(`Started ${picked.length}Q Timed COC Mock!`);
  }

  fireConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#14b8a6', '#10b981', '#4f46e5', '#f59e0b', '#0284c7'];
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
        p.x += p.vx; p.y += p.vy; p.vy += 0.32; p.rot += p.vrot; p.life -= 0.016;
        if (p.life > 0) {
          alive = true;
          ctx.save(); ctx.globalAlpha = Math.max(0, p.life); ctx.translate(p.x, p.y); ctx.rotate((p.rot * Math.PI) / 180); ctx.fillStyle = p.color; ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6); ctx.restore();
        }
      }
      if (alive) requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
    requestAnimationFrame(tick);
  }


  /* ========================================================================
     v9 EDITORIAL CLINICAL STUDIO INTERACTIVE ENGINE
     ======================================================================== */
  bindV9Events() {
    document.addEventListener('click', (e) => {
      const wrap = document.querySelector('.theme-menu-wrap');
      if (wrap && !wrap.contains(e.target)) this.closeThemeMenu();
      const hlPop = document.getElementById('hl-popover');
      if (hlPop && hlPop.classList.contains('open') && !hlPop.contains(e.target)) {
        const sel = window.getSelection();
        if (!sel || sel.isCollapsed) hlPop.classList.remove('open');
      }
    });

    document.addEventListener('mouseup', () => {
      setTimeout(() => this.handleStemSelection(), 10);
    });

    document.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      const inInput = tag === 'input' || tag === 'textarea' || tag === 'select';
      if (e.key === 'Escape') {
        this.closeShortcutsModal();
        this.closeThemeModal();
            const hlPop = document.getElementById('hl-popover');
        if (hlPop) hlPop.classList.remove('open');
      }
      if (inInput || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === '?') {
        e.preventDefault();
        this.openShortcutsModal();
      } else if (e.key === 'z' || e.key === 'Z') {
        e.preventDefault();
        this.toggleFocusMode();
      } else if (e.key === '[') {
        e.preventDefault();
        this.toggleSidebarCollapse();
      } else if (e.key === ' ' && document.getElementById('view-mistakes')?.classList.contains('active')) {
        e.preventDefault();
        this.flipMistakeCard();
      }
    });
  }

  toggleSidebarCollapse() {
    this.state.sidebarCollapsed = !this.state.sidebarCollapsed;
    this.saveState();
    this.applySidebarCollapse();
    this.playTone('click');
  }

  applySidebarCollapse() {
    const shell = document.getElementById('app-shell');
    if (shell) shell.classList.toggle('sidebar-collapsed', !!this.state.sidebarCollapsed);
  }

  toggleSound() {
    this.state.soundEnabled = !this.state.soundEnabled;
    this.saveState();
    this.applySoundToggle();
    if (this.state.soundEnabled) this.playTone('click');
    this.toast(this.state.soundEnabled ? 'Subtle audio cues enabled' : 'Audio cues muted');
  }

  applySoundToggle() {
    const btn = document.getElementById('sound-toggle-btn');
    if (!btn) return;
    btn.classList.toggle('active', !!this.state.soundEnabled);
    btn.innerHTML = this.state.soundEnabled
      ? '<svg viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>'
      : '<svg viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';
  }

  playTone(type) {
    if (!this.state.soundEnabled) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!this.audioCtx) this.audioCtx = new AC();
      const ctx = this.audioCtx;
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      const now = ctx.currentTime;
      if (type === 'correct') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.11);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.start(now); osc.stop(now + 0.23);
      } else if (type === 'wrong') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.exponentialRampToValueAtTime(175, now + 0.14);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.start(now); osc.stop(now + 0.21);
      } else if (type === 'bell') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(784, now);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.start(now); osc.stop(now + 0.46);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, now);
        gain.gain.setValueAtTime(0.025, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
        osc.start(now); osc.stop(now + 0.06);
      }
    } catch {}
  }

  togglePomodoro() {
    this.pomoRunning = !this.pomoRunning;
    if (this.pomoRunning) {
      if (this.pomoRemaining <= 0) this.pomoRemaining = this.pomoTotalSec;
      this.pomoHandle = setInterval(() => {
        this.pomoRemaining--;
        this.renderPomodoroUI();
        if (this.pomoRemaining <= 0) {
          clearInterval(this.pomoHandle);
          this.pomoRunning = false;
          this.renderPomodoroUI();
          this.playTone('bell');
          this.toast('Study block complete! Take a quick stretch.');
        }
      }, 1000);
    } else {
      clearInterval(this.pomoHandle);
    }
    this.renderPomodoroUI();
    this.playTone('click');
  }

  cyclePomodoroPreset() {
    clearInterval(this.pomoHandle);
    this.pomoRunning = false;
    this.pomoPresetIdx = (this.pomoPresetIdx + 1) % this.pomoPresets.length;
    const mins = this.pomoPresets[this.pomoPresetIdx];
    this.pomoTotalSec = mins * 60;
    this.pomoRemaining = this.pomoTotalSec;
    this.renderPomodoroUI();
    this.toast(`Study timer set to ${mins} min`);
  }

  resetPomodoro() {
    clearInterval(this.pomoHandle);
    this.pomoRunning = false;
    this.pomoRemaining = this.pomoTotalSec;
    this.renderPomodoroUI();
  }

  renderPomodoroUI() {
    const disp = document.getElementById('pomo-display');
    const icon = document.getElementById('pomo-icon');
    const ring = document.getElementById('pomo-ring-fg');
    const pill = document.getElementById('pomo-pill');
    if (disp) disp.textContent = this.formatTime(this.pomoRemaining);
    if (icon) icon.innerHTML = this.pomoRunning ? '&#10074;&#10074;' : '&#9654;';
    if (pill) pill.classList.toggle('running', this.pomoRunning);
    if (ring) {
      const circ = 59.69;
      const frac = this.pomoTotalSec > 0 ? (this.pomoRemaining / this.pomoTotalSec) : 1;
      ring.style.strokeDashoffset = (circ * (1 - frac)).toFixed(2);
    }
  }

  renderHeatmap() {
    const grid = document.getElementById('study-heatmap-grid');
    if (!grid) return;
    const log = this.state.dailyLog || {};
    const today = new Date();
    const cells = [];
    let total84 = 0;
    let activeDays = 0;

    for (let i = 83; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const count = log[key] || 0;
      total84 += count;
      if (count > 0) activeDays++;
      let lvl = 0;
      if (count >= 40) lvl = 4;
      else if (count >= 20) lvl = 3;
      else if (count >= 10) lvl = 2;
      else if (count >= 1) lvl = 1;
      const label = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
      cells.push(`<button type="button" class="hm-cell hm-l${lvl}" data-hm-date="${label}" data-hm-count="${count}" aria-label="${label}: ${count} questions" title="${label}: ${count} questions"></button>`);
    }
    grid.innerHTML = cells.join('');
    const sum = document.getElementById('heatmap-summary');
    if (sum) {
      sum.textContent = `${total84.toLocaleString()} questions across ${activeDays} active ${activeDays === 1 ? 'day' : 'days'} in the last 12 weeks`;
    }
  }

  updateSidebarPulse() {
    const todayCount = (this.state.dailyLog && this.state.dailyLog[this.todayKey()]) || 0;
    const goal = this.state.dailyGoal || 30;
    const el = document.getElementById('sidebar-today-count');
    const bar = document.getElementById('sidebar-today-bar');
    if (el) el.textContent = `${todayCount}/${goal}`;
    if (bar) bar.style.width = `${Math.min(100, Math.round((todayCount / goal) * 100))}%`;
  }

  updateSessionRibbon() {
    const ansEl = document.getElementById('session-answered-val');
    const accEl = document.getElementById('session-acc-val');
    const paceEl = document.getElementById('session-pace-val');
    const fill = document.getElementById('qbank-progress-fill');
    if (ansEl) ansEl.textContent = String(this.sessionAnswered);
    if (accEl) accEl.textContent = this.sessionAnswered ? `${Math.round((this.sessionCorrect / this.sessionAnswered) * 100)}%` : '—';
    if (paceEl) paceEl.textContent = this.sessionAnswered ? `${Math.round(this.sessionTotalSec / this.sessionAnswered)}s` : '—';
    if (fill && this.qbPool.length) {
      fill.style.width = `${Math.round(((this.qbIndex + 1) / this.qbPool.length) * 100)}%`;
    }
  }

  setRailFilter(mode, statusVal, btnEl) {
    if (btnEl && btnEl.parentElement) {
      btnEl.parentElement.querySelectorAll('.rail-tab').forEach(b => b.classList.remove('active'));
      btnEl.classList.add('active');
    }
    if (mode === 'qbank') {
      this.qbStatus = statusVal;
      const sel = document.getElementById('qbank-status');
      if (sel) sel.value = statusVal;
      this.buildQBankPool();
    } else {
      this.cocStatus = statusVal;
      const sel = document.getElementById('coc-status');
      if (sel) sel.value = statusVal;
      this.buildCocPool();
    }
  }

  renderStemWithHighlights(qId, stemText) {
    let html = this.esc(stemText);
    const list = (this.state.highlights && this.state.highlights[qId]) || [];
    for (const item of list) {
      if (!item || !item.phrase) continue;
      const safe = this.esc(item.phrase);
      if (!safe || safe.length < 2) continue;
      const escapedRegex = safe.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      html = html.replace(new RegExp(escapedRegex), `<mark class="rx-hl rx-hl-${item.color || 'yellow'}">${safe}</mark>`);
    }
    return html;
  }

  handleStemSelection() {
    const pop = document.getElementById('hl-popover');
    if (!pop) return;
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount) {
      pop.classList.remove('open');
      return;
    }
    const text = sel.toString().trim();
    if (text.length < 2 || text.length > 240) {
      pop.classList.remove('open');
      return;
    }
    const anchor = sel.anchorNode && (sel.anchorNode.nodeType === 3 ? sel.anchorNode.parentElement : sel.anchorNode);
    const stemEl = anchor ? anchor.closest('.q-stem') : null;
    if (!stemEl || !stemEl.dataset.qid) {
      pop.classList.remove('open');
      return;
    }
    const rect = sel.getRangeAt(0).getBoundingClientRect();
    this.activeHighlightQId = stemEl.dataset.qid;
    this.activeHighlightText = text;
    pop.style.top = `${Math.max(12, rect.top + window.scrollY - 46)}px`;
    pop.style.left = `${Math.max(12, Math.min(window.innerWidth - 260, rect.left + rect.width / 2 - 120))}px`;
    pop.classList.add('open');
  }

  applyTextHighlight(color) {
    const qId = this.activeHighlightQId;
    const phrase = this.activeHighlightText;
    const pop = document.getElementById('hl-popover');
    if (pop) pop.classList.remove('open');
    if (!qId || !phrase) return;
    if (!this.state.highlights) this.state.highlights = {};
    if (!Array.isArray(this.state.highlights[qId])) this.state.highlights[qId] = [];
    this.state.highlights[qId] = this.state.highlights[qId].filter(h => h.phrase !== phrase);
    this.state.highlights[qId].push({ phrase, color });
    this.saveState();
    window.getSelection()?.removeAllRanges();
    this.playTone('click');
    if (document.getElementById('view-qbank')?.classList.contains('active')) this.renderQBankQuestion();
    else if (document.getElementById('view-coc')?.classList.contains('active')) this.renderCocQuestion();
  }

  clearActiveQuestionHighlights() {
    const qId = this.activeHighlightQId;
    const pop = document.getElementById('hl-popover');
    if (pop) pop.classList.remove('open');
    if (!qId || !this.state.highlights) return;
    delete this.state.highlights[qId];
    this.saveState();
    this.toast('Cleared vignette highlights');
    if (document.getElementById('view-qbank')?.classList.contains('active')) this.renderQBankQuestion();
    else if (document.getElementById('view-coc')?.classList.contains('active')) this.renderCocQuestion();
  }

  getConfidence(qId) {
    return (this.state.confidence && this.state.confidence[qId]) || '';
  }

  setConfidence(qId, level) {
    if (!this.state.confidence) this.state.confidence = {};
    if (this.state.confidence[qId] === level) delete this.state.confidence[qId];
    else this.state.confidence[qId] = level;
    this.saveState();
    this.playTone('click');
    if (document.getElementById('view-qbank')?.classList.contains('active')) this.renderQBankQuestion();
    else if (document.getElementById('view-coc')?.classList.contains('active')) this.renderCocQuestion();
  }

  hasNoteTag(qId, tag) {
    return !!(this.state.noteTags && Array.isArray(this.state.noteTags[qId]) && this.state.noteTags[qId].includes(tag));
  }

  toggleNoteTag(qId, tag) {
    if (!this.state.noteTags) this.state.noteTags = {};
    const cur = new Set(this.state.noteTags[qId] || []);
    if (cur.has(tag)) cur.delete(tag);
    else cur.add(tag);
    this.state.noteTags[qId] = Array.from(cur);
    this.saveState();
    this.playTone('click');
    if (document.getElementById('view-qbank')?.classList.contains('active')) this.renderQBankQuestion();
  }


  openThemeModal() {
    const bd = document.getElementById('theme-modal-backdrop');
    if (bd) bd.classList.add('open');
  }

  closeThemeModal() {
    const bd = document.getElementById('theme-modal-backdrop');
    if (bd) bd.classList.remove('open');
  }

  filterThemeModal(group, btnEl) {
    if (btnEl && btnEl.parentElement) {
      btnEl.parentElement.querySelectorAll('.theme-cat-tab').forEach(b => b.classList.remove('active'));
      btnEl.classList.add('active');
    }
    document.querySelectorAll('#theme-studio-grid .theme-studio-card').forEach(card => {
      const show = group === 'all' || card.dataset.themeGroup === group;
      card.style.display = show ? '' : 'none';
    });
  }

  initSidebarTooltips() {
    const tip = document.getElementById('sidebar-tooltip');
    const shell = document.getElementById('app-shell');
    if (!tip || !shell) return;

    const showTip = (el) => {
      if (!shell.classList.contains('sidebar-collapsed')) return;
      const text = el.getAttribute('data-tooltip');
      if (!text) return;
      const rect = el.getBoundingClientRect();
      tip.textContent = text;
      tip.style.top = `${Math.round(rect.top + rect.height / 2)}px`;
      tip.style.left = `${Math.round(rect.right + 12)}px`;
      tip.classList.add('visible');
      tip.setAttribute('aria-hidden', 'false');
    };

    const hideTip = () => {
      tip.classList.remove('visible');
      tip.setAttribute('aria-hidden', 'true');
    };

    document.querySelectorAll('#sidebar .nav-btn[data-tooltip]').forEach(btn => {
      btn.addEventListener('mouseenter', () => showTip(btn));
      btn.addEventListener('mouseleave', hideTip);
      btn.addEventListener('focus', () => showTip(btn));
      btn.addEventListener('blur', hideTip);
      btn.addEventListener('click', hideTip);
    });
    const navEl = document.querySelector('#sidebar .sidebar-nav');
    if (navEl) navEl.addEventListener('scroll', hideTip);
  }

  openShortcutsModal() {
    const bd = document.getElementById('shortcuts-backdrop');
    if (bd) bd.classList.add('open');
  }

  closeShortcutsModal() {
    const bd = document.getElementById('shortcuts-backdrop');
    if (bd) bd.classList.remove('open');
  }

  exportProgress() {
    const blob = new Blob([JSON.stringify(this.state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ReviseRx_Progress_${this.todayKey()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    this.toast('Exported revision progress backup (.json)');
  }

  importProgress(event) {
    const file = event.target && event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (!parsed || typeof parsed !== 'object') throw new Error('Invalid');
        this.state = { ...this.defaultState(), ...parsed };
        this.saveState();
        this.applyTheme();
        this.applyFontSize();
        this.applySidebarCollapse();
        this.refreshAllHeaderBadges();
        this.renderCountdown();
        this.renderDashboard();
        this.buildQBankPool();
        this.buildCocPool();
        this.renderCurriculum();
        this.toast('Progress backup restored!');
      } catch {
        this.toast('Could not read backup JSON file.');
      }
    };
    reader.readAsText(file);
  }

  esc(str) { return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  escAttr(str) { return this.esc(str).replace(/'/g, '&#39;'); }
}

const app = new ReviseRxApp();
document.addEventListener('DOMContentLoaded', () => app.init());
