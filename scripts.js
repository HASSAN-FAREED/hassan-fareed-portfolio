'use strict';

/* Hassan Fareed | AI Solutions Analyst
   Edit CONFIG, FUNCS, ASKS, DEAL_STEPS and DOMAINS to change the content.
   The game layer (XP, levels, achievements) is defined by QUESTS and LEVELS. */

const CONFIG = {
  name: 'Hassan Fareed',
  email: 'hassanfareed5522@gmail.com',
  linkedin: 'https://www.linkedin.com/in/hassan-fareed-d'
};

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text) node.textContent = text;
  return node;
}

/* ==========================================================================
   Game layer
   ========================================================================== */

const QUESTS = [
  { id: 'briefing', name: 'Mission briefing', hint: 'Scroll past the opening section', xp: 25 },
  { id: 'outcome', name: 'Outcome builder', hint: 'Build an outcome in the outcome builder', xp: 50 },
  { id: 'tuner', name: 'Fine tuner', hint: 'Try all three outcomes', xp: 50 },
  { id: 'fn', name: 'Map reader', hint: 'Select a function on the map', xp: 50 },
  { id: 'network', name: 'Whole network', hint: 'Select all six functions', xp: 75 },
  { id: 'core', name: 'Core uplink', hint: 'Activate the intelligence core', xp: 50 },
  { id: 'ask', name: 'Curious mind', hint: 'Ask the organisation a question', xp: 50 },
  { id: 'allq', name: 'Full picture', hint: 'Ask all three questions', xp: 50 },
  { id: 'trace', name: 'Deal tracker', hint: 'Follow a deal through every team', xp: 75 },
  { id: 'domain', name: 'Domain scout', hint: 'Open an industry domain', xp: 25 },
  { id: 'proof', name: 'Show me the proof', hint: 'Reach the selected work section', xp: 25 },
  { id: 'domains', name: 'Industry tour', hint: 'Open all six domains', xp: 50 },
  { id: 'guard', name: 'Guardian', hint: 'Read how the automations stay secure and governed', xp: 25 },
  { id: 'challenge', name: 'Automation IQ', hint: 'Finish the three-question challenge', xp: 50 },
  { id: 'perfect', name: 'Perfect run', hint: 'Score 3 out of 3 in the challenge', xp: 50 },
  { id: 'contact', name: 'Ready to talk', hint: 'Reach the contact section', xp: 25 },
  { id: 'signal', name: 'Signal sent', hint: 'Copy or open my email', xp: 25 }
];

const LEVELS = [
  { min: 0, name: 'Visitor' },
  { min: 100, name: 'Analyst' },
  { min: 225, name: 'Process designer' },
  { min: 375, name: 'Automation lead' },
  { min: 600, name: 'Transformation partner' }
];

const MAX_XP = QUESTS.reduce((sum, q) => sum + q.xp, 0);
const STORE_KEY = 'hf-portfolio-quests-v3';
const GAME_KEY = 'hf-portfolio-game-mode';
let gameOn = true;

const store = {
  load() { try { return JSON.parse(localStorage.getItem(STORE_KEY)) || []; } catch (e) { return []; } },
  save(ids) { try { localStorage.setItem(STORE_KEY, JSON.stringify(ids)); } catch (e) { /* storage blocked: progress lasts for this visit */ } }
};

const done = new Set(store.load().filter((id) => QUESTS.some((q) => q.id === id)));
const currentXp = () => QUESTS.filter((q) => done.has(q.id)).reduce((sum, q) => sum + q.xp, 0);
const levelFor = (xp) => {
  let index = 0;
  LEVELS.forEach((l, i) => { if (xp >= l.min) index = i; });
  return { number: index + 1, name: LEVELS[index].name };
};

let toastTimer = null;
function toast(html) {
  const node = $('#toast');
  if (!node) return;
  node.innerHTML = html;
  node.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.remove('is-visible'), 3600);
}

function renderHud() {
  const xp = currentXp();
  const level = levelFor(xp);
  const pct = Math.round((xp / MAX_XP) * 100) + '%';
  $('#hud-level').textContent = 'Level ' + level.number + ': ' + level.name;
  $('#hud-xp').textContent = xp + ' / ' + MAX_XP + ' XP';
  $('#hud-bar-fill').style.width = pct;
  $('#xp-fill').style.width = pct;
  $('#hud-sub').textContent = xp >= MAX_XP
    ? 'Every achievement unlocked. You have seen the full picture.'
    : done.size + ' of ' + QUESTS.length + ' unlocked. Explore the site to find the rest.';

  $$('.mission-list [data-quest]').forEach((li) => {
    const isDone = done.has(li.dataset.quest);
    li.classList.toggle('is-done', isDone);
    li.setAttribute('aria-label', li.textContent + (isDone ? ', complete' : ''));
  });

  const list = $('#quest-list');
  list.textContent = '';
  QUESTS.forEach((q) => {
    const li = document.createElement('li');
    if (done.has(q.id)) li.className = 'is-done';
    li.innerHTML = '<span class="quest-check" aria-hidden="true"></span><span><span class="quest-name"></span><span class="quest-hint"></span></span><span class="quest-xp"></span>';
    li.querySelector('.quest-name').textContent = q.name;
    li.querySelector('.quest-hint').textContent = q.hint;
    li.querySelector('.quest-xp').textContent = '+' + q.xp + ' XP';
    li.setAttribute('aria-label', q.name + ', ' + (done.has(q.id) ? 'unlocked' : 'locked') + '. ' + q.hint + '.');
    list.appendChild(li);
  });
}

function award(id) {
  if (!gameOn || done.has(id)) return;
  const quest = QUESTS.find((q) => q.id === id);
  if (!quest) return;
  const before = levelFor(currentXp());
  done.add(id);
  store.save(Array.from(done));
  renderHud();
  const xp = currentXp();
  const after = levelFor(xp);
  const fill = $('#xp-fill');
  const hudBtn = $('#hud-button');
  [fill, hudBtn].forEach((n) => {
    if (!n || reducedMotion) return;
    n.classList.remove('is-bump');
    void n.offsetWidth;
    n.classList.add('is-bump');
  });

  if (after.number > before.number && !reducedMotion) {
    const flash = $('#levelup');
    const label = $('#levelup-n');
    if (flash && label) {
      label.textContent = after.name;
      flash.classList.remove('is-on');
      void flash.offsetWidth;
      flash.classList.add('is-on');
    }
  }

  if (xp >= MAX_XP) {
    toast('<strong>All achievements unlocked.</strong> You know my work as well as I do. <a href="#contact">Let\'s talk</a>.');
  } else if (after.number > before.number) {
    toast('<strong>Level up: ' + after.name + '.</strong> ' + quest.name + ' unlocked, +' + quest.xp + ' XP.');
  } else {
    toast('<strong>Achievement unlocked:</strong> ' + quest.name + ', +' + quest.xp + ' XP.');
  }
}

function setupHud() {
  const hud = $('#hud');
  const button = $('#hud-button');
  const panel = $('#hud-panel');
  if (!hud || !button || !panel) return;
  hud.hidden = false;
  renderHud();
  const setOpen = (open) => { panel.hidden = !open; button.setAttribute('aria-expanded', String(open)); };
  button.addEventListener('click', () => setOpen(panel.hidden));
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !panel.hidden) { setOpen(false); button.focus(); } });
  $('#hud-reset').addEventListener('click', () => {
    done.clear();
    store.save([]);
    seenFns.clear();
    seenDomains.clear();
    asked.clear();
    $$('.fn').forEach((n) => n.classList.remove('is-seen'));
    $$('.domain-chip').forEach((c) => c.classList.remove('is-seen'));
    updateDomainCounter();
    renderHud();
  });
}

function setupGameSwitch() {
  const sw = $('#game-switch');
  try { gameOn = localStorage.getItem(GAME_KEY) !== 'off'; } catch (e) { gameOn = true; }
  const apply = () => {
    document.body.classList.toggle('game-off', !gameOn);
    if (sw) {
      sw.setAttribute('aria-checked', String(gameOn));
      sw.setAttribute('aria-label', 'Game mode ' + (gameOn ? 'on' : 'off'));
    }
    if (!gameOn) { const panel = $('#hud-panel'); if (panel) panel.hidden = true; }
  };
  apply();
  if (!sw) return;
  sw.hidden = false;
  sw.addEventListener('click', () => {
    gameOn = !gameOn;
    try { localStorage.setItem(GAME_KEY, gameOn ? 'on' : 'off'); } catch (e) { /* ignore */ }
    apply();
  });
}

/* ==========================================================================
   Content
   ========================================================================== */

const FUNCS = {
  sales: {
    name: 'Sales',
    rows: [
      ['Signals in', 'Leads, account signals and buying activity'],
      ['Automates', 'Morning lead digests, monthly hot-lead reports and account discovery'],
      ['Insight out', 'Which accounts are warming up, and which are not'],
      ['A person approves', 'Every message before it is sent']
    ],
    result: ['30 to 45 minutes of lead research saved per rep each morning', 'Estimate']
  },
  presales: {
    name: 'Presales',
    rows: [
      ['Signals in', 'Bid portals, bench availability and account signals'],
      ['Automates', 'Bid discovery, bench-to-job matching and signal digests'],
      ['Insight out', 'Which bids match our capability and capacity'],
      ['A person approves', 'Every submission and every outreach']
    ],
    result: ['21 search terms checked on every sweep', 'By design']
  },
  delivery: {
    name: 'Delivery',
    rows: [
      ['Signals in', 'Sprint boards and project data'],
      ['Automates', 'Sprint status, velocity and workload reports, with the slide deck and email summary'],
      ['Insight out', 'Where delivery is at risk, before it slips'],
      ['A person approves', 'The summary before it goes out']
    ],
    result: ['About 2 hours saved per sprint reporting cycle', 'Estimate']
  },
  finance: {
    name: 'Finance',
    rows: [
      ['Signals in', 'The accounting system, even one with no cloud API'],
      ['Automates', 'A 22-slide monthly finance report built straight from the books'],
      ['Insight out', 'Board-ready numbers, with the source of every figure'],
      ['A person approves', 'The final report before it is shared']
    ],
    result: ['From about 2 days to under 2 hours', 'Estimate']
  },
  operations: {
    name: 'Operations',
    rows: [
      ['Signals in', 'Invoice and project queries'],
      ['Automates', 'Status answers on request, from live data'],
      ['Insight out', 'What is happening across projects, without chasing people'],
      ['A person approves', 'Any action that changes a record']
    ]
  },
  talent: {
    name: 'Talent',
    rows: [
      ['Signals in', 'Open roles, your recruiting system and professional networks'],
      ['Automates', 'Candidate sourcing and shortlists'],
      ['Insight out', 'Where hiring must start before capacity runs out'],
      ['A person approves', 'Every message to a candidate']
    ]
  }
};

const ASKS = {
  slip: {
    q: 'Which deals might slip?',
    fns: ['sales', 'presales', 'delivery'],
    links: [0, 1],
    a: 'Pipeline stage, bid status and delivery start dates, read together, flag the deals likely to slip while there is still time to act.'
  },
  capacity: {
    q: 'Where will capacity run short?',
    fns: ['delivery', 'operations', 'talent'],
    links: [4],
    a: 'Project demand from delivery, live workload from operations and open roles from talent show a capacity gap before it delays a project.'
  },
  margin: {
    q: 'Is margin on track?',
    fns: ['sales', 'delivery', 'finance'],
    links: [2, 3],
    a: 'Sold value, delivery effort and billing together show whether margin is on track, without waiting for the month-end report.'
  }
};

const DEAL_STEPS = [
  { title: 'A lead is scored', text: 'Account signals score the lead, and a morning digest reaches the rep.', fns: ['sales'], links: [] },
  { title: 'A person approves', text: 'Nothing is sent until a person approves the exact message. This is the human approval ring.', fns: ['sales'], links: [], approve: true },
  { title: 'The deal moves to presales', text: 'The won deal reaches presales, where the bid is matched to the right capability.', fns: ['sales', 'presales'], links: [0] },
  { title: 'Scope reaches delivery', text: 'Agreed scope becomes a delivery project, and sprint status starts reporting itself.', fns: ['presales', 'delivery'], links: [1] },
  { title: 'Finance bills the milestone', text: 'Milestones are billed, and the monthly finance report builds from the accounting system.', fns: ['delivery', 'finance'], links: [2] },
  { title: 'Operations answers on request', text: 'Budget and status questions are answered from live data, without chasing people.', fns: ['finance', 'operations'], links: [3] },
  { title: 'Talent closes the gap', text: 'A capacity gap becomes a role request, and ready skills return to sales.', fns: ['operations', 'talent', 'sales'], links: [4, 5] },
  { title: 'The core sees everything', text: 'Every team now feeds one picture of the organisation. Leaders see risk early and decide with the whole story.', fns: ['sales', 'presales', 'delivery', 'finance', 'operations', 'talent'], links: [0, 1, 2, 3, 4, 5], approve: true }
];

const DOMAINS = {
  healthcare: ['Healthcare', 'Prior authorisation and insurance verification agents with privacy-aligned data handling, and a patient-facing digital platform taken through user acceptance testing.'],
  supply: ['Supply chain and procurement', 'Supplier intelligence, bid evaluation and contract intelligence agents that compare suppliers the same way every time.'],
  bfsi: ['BFSI', 'Reconciliation, KYC verification and financial intelligence, with a reviewer approving each decision and every step logged.'],
  construction: ['Construction', 'Procurement agents for construction buyers, sales analytics for a building materials business, and a construction industry mobile app.'],
  it: ['IT services', 'Presales, bench matching, sprint reporting and workload automation for delivery teams.'],
  media: ['Media', 'Requirements for a streaming app, and multi-agent content marketing with research, authoring and review.']
};

/* ==========================================================================
   Map cockpit
   ========================================================================== */

const seenFns = new Set();
const asked = new Set();
let dealIndex = -1;

function setupMap() {
  const svg = $('.opmap');
  const readout = $('#readout');
  const dealBtn = $('#deal-btn');
  if (!svg || !readout) return;
  if (reducedMotion && typeof svg.pauseAnimations === 'function') svg.pauseAnimations();

  const fnNodes = $$('.fn', svg);
  const chips = $$('.map-chip');

  const clear = () => {
    svg.classList.remove('is-focus', 'show-approve');
    $$('.is-lit, .is-active', svg).forEach((n) => n.classList.remove('is-lit', 'is-active'));
    chips.forEach((c) => c.classList.remove('is-active'));
  };

  const focus = (fns, links, approve) => {
    svg.classList.add('is-focus');
    if (approve) svg.classList.add('show-approve');
    fns.forEach((k) => $$('[data-fn="' + k + '"]', svg).forEach((n) => n.classList.add('is-lit')));
    links.forEach((i) => $$('[data-link="' + i + '"]', svg).forEach((n) => n.classList.add('is-lit')));
  };

  const write = (title, children) => {
    readout.textContent = '';
    readout.appendChild(el('h3', '', title));
    children.forEach((c) => readout.appendChild(c));
  };

  const intro = () => write('One organisation, one picture', [
    el('p', 'ro-text', 'Select a function, ask the organisation a question, or follow a deal through every team.')
  ]);

  const showFunction = (key) => {
    const data = FUNCS[key];
    if (!data) return;
    clear();
    const node = fnNodes.find((n) => n.dataset.fn === key);
    if (node) { node.classList.add('is-active', 'is-seen'); }
    focus([key], []);
    const dl = el('dl');
    const rows = data.rows.slice();
    rows.forEach(([k, v]) => {
      const row = el('div');
      row.appendChild(el('dt', '', k));
      row.appendChild(el('dd', '', v));
      dl.appendChild(row);
    });
    if (data.result) {
      const row = el('div');
      row.appendChild(el('dt', '', 'Result'));
      const dd = el('dd', '', data.result[0]);
      dd.appendChild(el('span', 'tag', data.result[1]));
      row.appendChild(dd);
      dl.appendChild(row);
    }
    write(data.name, [dl]);
    seenFns.add(key);
    dealIndex = -1;
    if (dealBtn) dealBtn.textContent = 'Follow a deal';
    award('fn');
    if (seenFns.size === fnNodes.length) award('network');
  };

  const showCore = () => {
    clear();
    focus(Object.keys(FUNCS), [0, 1, 2, 3, 4, 5], true);
    svg.classList.remove('is-focus');
    write('Intelligence core', [el('p', 'ro-text', 'Signals from all six functions meet here. Agents connect them, insight flows back out, and nothing leaves without a person approving it.')]);
    dealIndex = -1;
    if (dealBtn) dealBtn.textContent = 'Follow a deal';
    award('core');
  };

  const ask = (key) => {
    const data = ASKS[key];
    if (!data) return;
    clear();
    const chip = chips.find((c) => c.dataset.ask === key);
    if (chip) chip.classList.add('is-active');
    focus(data.fns, data.links);
    write(data.q, [el('p', 'ro-text', data.a), el('p', 'step-n', 'This is what connected intelligence can answer.')]);
    asked.add(key);
    dealIndex = -1;
    if (dealBtn) dealBtn.textContent = 'Follow a deal';
    award('ask');
    if (asked.size === Object.keys(ASKS).length) award('allq');
  };

  const showStep = () => {
    const step = DEAL_STEPS[dealIndex];
    clear();
    focus(step.fns, step.links, step.approve);
    write(step.title, [
      el('p', 'step-n', 'Step ' + (dealIndex + 1) + ' of ' + DEAL_STEPS.length),
      el('p', 'ro-text', step.text)
    ]);
    const last = dealIndex === DEAL_STEPS.length - 1;
    if (dealBtn) dealBtn.textContent = last ? 'Replay the deal' : 'Next step';
    if (last) award('trace');
  };

  fnNodes.forEach((node) => {
    node.addEventListener('click', () => showFunction(node.dataset.fn));
    node.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); showFunction(node.dataset.fn); }
    });
  });

  const core = $('.core-g', svg);
  if (core) {
    core.addEventListener('click', showCore);
    core.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); showCore(); }
    });
  }

  chips.forEach((chip) => chip.addEventListener('click', () => ask(chip.dataset.ask)));

  if (dealBtn) {
    dealBtn.addEventListener('click', () => {
      dealIndex = dealIndex >= DEAL_STEPS.length - 1 ? 0 : dealIndex + 1;
      showStep();
    });
  }

  intro();
}

/* ==========================================================================
   Domains
   ========================================================================== */

const seenDomains = new Set();

function updateDomainCounter() {
  const node = $('#domain-counter');
  if (node) node.textContent = seenDomains.size + ' of ' + Object.keys(DOMAINS).length + ' explored';
}

function setupDomains() {
  const chips = $$('.domain-chip');
  const panel = $('#domain-panel');
  if (!panel) return;
  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const data = DOMAINS[chip.dataset.domain];
      if (!data) return;
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      chip.classList.add('is-seen');
      panel.textContent = '';
      const p = el('p');
      p.appendChild(el('strong', '', data[0] + '. '));
      p.appendChild(document.createTextNode(data[1]));
      panel.appendChild(p);
      seenDomains.add(chip.dataset.domain);
      updateDomainCounter();
      award('domain');
      if (seenDomains.size === Object.keys(DOMAINS).length) award('domains');
    });
  });
  updateDomainCounter();
}

/* ==========================================================================
   Challenge
   ========================================================================== */

const QUESTIONS = [
  {
    q: 'A workflow sends client emails automatically. Where should a person step in?',
    options: ['Only when an email bounces', 'Before each email is sent, to approve the exact text', 'Once a quarter, in a review meeting'],
    answer: 1,
    why: 'Anything that leaves the organisation or changes a record waits for a person to approve the exact action. Reads and drafts can run on their own.'
  },
  {
    q: 'You are asked to automate a monthly finance report. What comes first?',
    options: ['Choose the AI model', 'Map the data sources and agree the KPIs', 'Design the slide template'],
    answer: 1,
    why: 'Data first. Without a clear source for each number and an agreed KPI baseline, the automation cannot be trusted or measured.'
  },
  {
    q: 'A team wants every automation built before anything goes live. What is the Agile answer?',
    options: ['Build everything, then launch', 'Ship the highest-value workflow first, then improve it each sprint', 'Wait for a complete requirements document'],
    answer: 1,
    why: 'Ship value early, learn from real use, and let each sprint demo and retro shape the next automation.'
  }
];

function setupChallenge() {
  const screen = $('#challenge');
  if (!screen) return;
  let index = 0;
  let score = 0;
  let results = [];

  const header = () => {
    const frag = document.createDocumentFragment();
    frag.appendChild(el('p', 'card-label', 'Automation IQ challenge'));
    const progress = el('div', 'ch-progress');
    progress.appendChild(el('span', '', index < QUESTIONS.length ? 'Question ' + (index + 1) + ' of ' + QUESTIONS.length : 'Results'));
    const dots = el('span', 'ch-dots');
    dots.setAttribute('aria-hidden', 'true');
    QUESTIONS.forEach((_, i) => {
      const d = el('span');
      if (results[i] === true) d.className = 'is-right';
      else if (results[i] === false) d.className = 'is-wrong';
      else if (i === index) d.className = 'is-now';
      dots.appendChild(d);
    });
    progress.appendChild(dots);
    frag.appendChild(progress);
    return frag;
  };

  const renderQuestion = () => {
    const item = QUESTIONS[index];
    screen.textContent = '';
    screen.appendChild(header());
    screen.appendChild(el('h3', 'quiz-q', item.q));
    const options = el('div', 'quiz-options');
    item.options.forEach((label, i) => {
      const b = el('button', 'quiz-option', label);
      b.type = 'button';
      b.addEventListener('click', () => answer(i));
      options.appendChild(b);
    });
    screen.appendChild(options);
  };

  const answer = (choice) => {
    const item = QUESTIONS[index];
    const right = choice === item.answer;
    if (right) score += 1;
    results[index] = right;
    $$('.quiz-option', screen).forEach((b, i) => {
      b.disabled = true;
      if (i === item.answer) b.classList.add('is-correct');
      if (i === choice && !right) b.classList.add('is-wrong');
    });
    screen.appendChild(el('p', 'quiz-feedback', (right ? 'Correct. ' : 'Not quite. ') + item.why));
    const last = index === QUESTIONS.length - 1;
    const next = el('button', 'ch-next', last ? 'See my score' : 'Next question');
    next.type = 'button';
    next.addEventListener('click', () => {
      index += 1;
      if (index < QUESTIONS.length) renderQuestion(); else renderResult();
    });
    screen.appendChild(next);
    next.focus();
  };

  const renderResult = () => {
    screen.textContent = '';
    screen.appendChild(header());
    screen.appendChild(el('p', 'ch-score', score + ' / ' + QUESTIONS.length));
    screen.appendChild(el('p', 'ch-text', score === QUESTIONS.length
      ? 'Perfect run. You think like an automation consultant: people approve, data comes first, and value ships early.'
      : 'Good start. The best automations keep a person in the loop, start from the data, and ship in small steps.'));
    const again = el('button', 'ch-next', 'Play again');
    again.type = 'button';
    again.addEventListener('click', () => { index = 0; score = 0; results = []; renderQuestion(); });
    screen.appendChild(again);
    again.focus();
    award('challenge');
    if (score === QUESTIONS.length) award('perfect');
  };

  renderQuestion();
}

/* ==========================================================================
   Page behaviour
   ========================================================================== */

/* A short brief, so the first email already says what matters */
function mailtoHref() {
  const lines = [
    'Hi Hassan,',
    '',
    'I would like to explore an outcome for my organisation.',
    '',
    'Industry:',
    'Company and team size:',
    'The outcome we want (for example hours returned, faster reports, fewer manual checks):',
    'The workflow it affects today:',
    'How we use AI today (not yet / experimenting / in production):',
    'Tools and systems we already use:',
    'When we would like to start:'
  ];
  const built = document.body.dataset.outcome;
  if (built) lines.push('', 'From your outcome builder: ' + built);
  lines.push('', 'Thanks,', '[Your name]', '[Role and company]');
  const subject = built ? 'Exploring an outcome: ' + built.split(':')[0] : 'Exploring an automation outcome';
  return 'mailto:' + CONFIG.email +
    '?subject=' + encodeURIComponent(subject) +
    '&body=' + encodeURIComponent(lines.join('\r\n'));
}

function applyConfig() {
  $$('[data-link="email"]').forEach((a) => {
    a.href = mailtoHref();
    if (a.textContent.indexOf('@') !== -1) a.textContent = 'Email ' + CONFIG.email;
    a.addEventListener('click', () => {
      a.href = mailtoHref();
      award('signal');
    });
  });
  $$('[data-link="linkedin"]').forEach((a) => {
    a.hidden = !CONFIG.linkedin;
    if (CONFIG.linkedin) a.href = CONFIG.linkedin;
  });
  const year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());
}

function setupNav() {
  const toggle = $('.nav-toggle');
  const nav = $('#site-nav');
  if (!toggle || !nav) return;
  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close' : 'Menu';
    nav.classList.toggle('is-open', open);
  };
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (event) => { if (event.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setOpen(false); toggle.focus(); }
  });
}

function setupSectionQuests() {
  if (!('IntersectionObserver' in window)) return;
  const quests = { outcomes: 'briefing', domains: 'briefing', work: 'proof', guardrails: 'guard', contact: 'contact' };
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => { if (entry.isIntersecting) award(quests[entry.target.id]); });
  }, { threshold: 0.25 });
  Object.keys(quests).forEach((id) => { const node = document.getElementById(id); if (node) observer.observe(node); });

  const links = $$('.site-nav a[href^="#"]');
  const active = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((a) => {
        if (a.getAttribute('href') === '#' + entry.target.id) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  ['top', 'outcomes', 'domains', 'work', 'challenge-section', 'guardrails', 'engage'].forEach((id) => { const node = document.getElementById(id); if (node) active.observe(node); });
}

function setupCopyEmail() {
  const button = $('#copy-email');
  const status = $('#copy-status');
  if (!button || !status) return;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(CONFIG.email);
      status.textContent = 'Email copied: ' + CONFIG.email;
    } catch (error) {
      status.textContent = 'Copy is blocked in this browser. The address is ' + CONFIG.email;
    }
    award('signal');
  });
}

setupGameSwitch();
applyConfig();
setupNav();
setupHud();
setupSectionQuests();
setupMap();
setupDomains();
setupChallenge();
setupCopyEmail();

/* Outcome builder: only measured figures, ranges shown honestly */
(function setupBuilder() {
  const picks = $$('.pick');
  const input = $('#b-input');
  const input2 = $('#b-input2');
  const row2 = $('#b-row2');
  if (!picks.length || !input) return;
  const OUT = {
    sales: {
      label: 'Sales reps', min: 1, max: 50, value: 10,
      metric: 'Minutes of lead research saved per rep each morning',
      basis: '30 to 45 minutes per rep per day, on 21 working days',
      approve: 'Every message before it is sent',
      phrase: (n) => n + ' sales ' + (n === 1 ? 'rep' : 'reps'),
      hours: (n) => [n * 30 * 21 / 60, n * 45 * 21 / 60]
    },
    finance: {
      label: 'Finance reports a month', min: 1, max: 12, value: 1,
      metric: 'Hours to produce the monthly finance report',
      basis: 'From about 2 working days to under 2 hours per report',
      approve: 'The final report before it is shared',
      phrase: (n) => n + ' finance ' + (n === 1 ? 'report' : 'reports') + ' a month',
      hours: (n) => [n * 12, n * 14]
    },
    delivery: {
      label: 'Projects reporting each sprint', min: 1, max: 20, value: 4,
      metric: 'Hours spent building sprint status and workload reports',
      basis: 'About 2 hours saved per project, every sprint',
      approve: 'The summary before it goes out',
      two: true,
      phrase: (n, w) => n + ' ' + (n === 1 ? 'project' : 'projects') + ' on ' + w + '-week sprints',
      hours: (n, w) => { const h = n * (4.33 / w) * 2; return [h, h]; }
    }
  };
  let key = 'sales';
  let interacted = false;
  let shown = 0;
  const tried = new Set(['sales']);
  let touched = false;

  const animate = (target) => {
    const node = $('#b-hours');
    if (reducedMotion) { node.textContent = target; shown = target; return; }
    const from = shown;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / 520);
      const e = 1 - Math.pow(1 - t, 3);
      node.textContent = Math.round(from + (target - from) * e);
      if (t < 1) requestAnimationFrame(step); else shown = target;
    };
    requestAnimationFrame(step);
  };

  const render = () => {
    const o = OUT[key];
    const n = Number(input.value);
    const w = Number(input2.value);
    $('#b-value').textContent = n;
    $('#b-value2').textContent = w;
    const [lo, hi] = o.hours(n, w);
    const mid = Math.round((lo + hi) / 2);
    animate(mid);
    const days = Math.max(1, Math.round(mid / 8));
    const range = Math.round(lo) === Math.round(hi) ? '' : ', within a range of ' + Math.round(lo) + ' to ' + Math.round(hi) + ' hours';
    $('#b-days').textContent = 'About ' + days + ' working ' + (days === 1 ? 'day' : 'days') + range;
    $('#b-metric').textContent = o.metric;
    const basis = $('#b-basis');
    basis.textContent = o.basis + ' ';
    basis.appendChild(el('span', 'tag-inline', 'Estimate'));
    $('#b-approve').textContent = o.approve;
    if (interacted) {
      const title = $('.pick[data-outcome="' + key + '"] .pick-t');
      document.body.dataset.outcome = (title ? title.textContent : key) + ': ' + o.phrase(n, w) + ', about ' + mid + ' hours a month';
    }
  };

  const choose = (k) => {
    key = k;
    interacted = true;
    const o = OUT[k];
    picks.forEach((p) => p.setAttribute('aria-checked', String(p.dataset.outcome === k)));
    $('#b-label').textContent = o.label;
    input.min = o.min; input.max = o.max; input.value = o.value;
    row2.hidden = !o.two;
    render();
    tried.add(k);
    award('outcome');
    if (tried.size === 3) award('tuner');
  };

  picks.forEach((p) => p.addEventListener('click', () => choose(p.dataset.outcome)));
  [input, input2].forEach((i) => i.addEventListener('input', () => {
    interacted = true;
    render();
    if (!touched) { touched = true; award('outcome'); }
  }));
  render();
}());

/* Header hairline appears only once the page scrolls */
(function setupHeader() {
  const header = $('.site-header');
  if (!header) return;
  const onScroll = () => header.classList.toggle('is-stuck', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}());

/* The map leans a few pixels toward the cursor */
(function setupMapTilt() {
  const card = $('.map-card');
  const svg = $('.opmap');
  if (!card || !svg || reducedMotion || !window.matchMedia('(hover: hover)').matches) return;
  let frame = null;
  card.addEventListener('pointermove', (event) => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = null;
      const box = card.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;
      const y = (event.clientY - box.top) / box.height - 0.5;
      card.classList.add('is-tracking');
      svg.style.transform = 'translate3d(' + (x * 10).toFixed(2) + 'px, ' + (y * 8).toFixed(2) + 'px, 0)';
    });
  });
  card.addEventListener('pointerleave', () => {
    card.classList.remove('is-tracking');
    svg.style.transform = '';
  });
}());

/* Reveal sections as they arrive */
(function setupReveal() {
  const items = $$('.reveal');
  if (!items.length) return;
  if (reducedMotion || !('IntersectionObserver' in window)) {
    items.forEach((n) => n.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      io.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  items.forEach((n) => io.observe(n));
}());

/* If nobody touches the map, show them it is alive */
(function setupMapHint() {
  const svg = $('.opmap');
  const readout = $('#readout');
  if (!svg || !readout || reducedMotion) return;
  let used = false;
  const stop = () => { used = true; };
  svg.addEventListener('click', stop, { once: true });
  $$('.map-chip, #deal-btn').forEach((b) => b.addEventListener('click', stop, { once: true }));
  setTimeout(() => {
    if (used) return;
    const first = $('.fn[data-fn="sales"]', svg);
    if (first) first.classList.add('is-hinted');
  }, 6000);
}());
