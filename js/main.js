/* NIGHT CITY // UI — interactions */
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- Theme ---------- */
const root = document.documentElement;
const themeBtns = { dark: $('#theme-dark'), light: $('#theme-light') };
function setTheme(mode) {
  root.dataset.theme = mode;
  localStorage.setItem('ncui-theme', mode);
  Object.entries(themeBtns).forEach(([k, b]) => {
    b.classList.toggle('active', k === mode);
    b.setAttribute('aria-pressed', String(k === mode));
  });
}
themeBtns.dark.addEventListener('click', () => setTheme('dark'));
themeBtns.light.addEventListener('click', () => setTheme('light'));
setTheme(localStorage.getItem('ncui-theme') || 'dark');

/* ---------- Hero count-up ---------- */
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
$$('.hero-stat .v').forEach(el => {
  const target = +el.dataset.count;
  if (reduceMotion) { el.textContent = target; return; }
  const t0 = performance.now(), dur = 1200;
  (function tick(t) {
    const p = Math.min((t - t0) / dur, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
});

/* ---------- Random glitch pulses on headings ---------- */
if (!reduceMotion) {
  setInterval(() => {
    if (document.hidden) return;
    const els = $$('.glitch');
    const el = els[Math.floor(Math.random() * els.length)];
    el.classList.add('glitching');
    setTimeout(() => el.classList.remove('glitching'), 250);
  }, 4000);
}

/* ---------- Toasts ---------- */
const toastStack = $('#toast-stack');
window.toast = function (type, title, msg) {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<div><div class="t-title">${title}</div><div class="t-msg">${msg}</div></div>`;
  toastStack.appendChild(el);
  setTimeout(() => {
    el.classList.add('leaving');
    el.addEventListener('animationend', () => el.remove(), { once: true });
  }, 4000);
};

/* ---------- Swatch copy ---------- */
$$('#swatches .swatch').forEach(sw => {
  sw.addEventListener('click', async () => {
    const v = sw.dataset.var;
    const hex = getComputedStyle(root).getPropertyValue(v).trim();
    try { await navigator.clipboard.writeText(`var(${v}) /* ${hex} */`); } catch {}
    toast('net', 'TOKEN COPIED', `var(${v}) → ${hex}`);
  });
});

/* ---------- Loading button demo ---------- */
const loadBtn = $('#btn-loading-demo');
loadBtn.addEventListener('click', () => {
  if (loadBtn.disabled) return;
  const orig = loadBtn.innerHTML;
  loadBtn.disabled = true;
  loadBtn.innerHTML = '<span class="spinner"></span>Breaching…';
  setTimeout(() => {
    loadBtn.disabled = false;
    loadBtn.innerHTML = orig;
    toast('success', 'BREACH COMPLETE', 'Root access acquired in 2.1s.');
  }, 2100);
});

/* ---------- Password toggle ---------- */
const passInput = $('#f-pass'), passToggle = $('#pass-toggle');
passToggle.addEventListener('click', () => {
  const show = passInput.type === 'password';
  passInput.type = show ? 'text' : 'password';
  passToggle.setAttribute('aria-label', show ? 'Hide passphrase' : 'Show passphrase');
  passToggle.style.color = show ? 'var(--accent)' : '';
});

/* ---------- Email field live validation ---------- */
const mailField = $('#f-mail-field'), mailInput = $('#f-mail');
mailInput.addEventListener('input', () => {
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mailInput.value);
  mailField.classList.toggle('invalid', !ok);
  mailInput.setAttribute('aria-invalid', String(!ok));
});

/* ---------- Range sliders ---------- */
$$('input.range').forEach(r => {
  const out = r.closest('.range-wrap').querySelector('output');
  const render = () => {
    const pct = ((r.value - r.min) / (r.max - r.min)) * 100;
    r.style.setProperty('--fill', pct + '%');
    out.innerHTML = r.max === '16'
      ? `${r.value}<span style="color:var(--text-faint)">/16</span>`
      : `${r.value}%`;
  };
  r.addEventListener('input', render);
  render();
});

/* ---------- Tabs (roving focus: arrows + Home/End) ---------- */
$$('.tab-list').forEach(list => {
  const tabs = $$('.tab-btn', list);
  const activate = (btn, focus = true) => {
    tabs.forEach(b => {
      const on = b === btn;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
      $('#' + b.dataset.tab).hidden = !on;
    });
    if (focus) btn.focus();
  };
  tabs.forEach((btn, i) => {
    btn.addEventListener('click', () => activate(btn, false));
    btn.addEventListener('keydown', e => {
      const j = e.key === 'ArrowRight' ? (i + 1) % tabs.length
        : e.key === 'ArrowLeft' ? (i - 1 + tabs.length) % tabs.length
        : e.key === 'Home' ? 0
        : e.key === 'End' ? tabs.length - 1 : null;
      if (j !== null) { e.preventDefault(); activate(tabs[j]); }
    });
  });
});

/* ---------- Accordion ---------- */
$$('.acc-head').forEach(head => {
  head.addEventListener('click', () => {
    const item = head.closest('.acc-item');
    const open = item.classList.toggle('open');
    head.setAttribute('aria-expanded', String(open));
  });
});

/* ---------- Modal ---------- */
const backdrop = $('#modal-backdrop');
let lastFocus = null;
function openModal() {
  lastFocus = document.activeElement;
  backdrop.classList.add('show');
  backdrop.setAttribute('aria-hidden', 'false');
  $('#modal-confirm').focus();
}
function closeModal() {
  backdrop.classList.remove('show');
  backdrop.setAttribute('aria-hidden', 'true');
  lastFocus?.focus();
}
$('#open-modal').addEventListener('click', openModal);
$('#modal-close').addEventListener('click', closeModal);
$('#modal-cancel').addEventListener('click', closeModal);
$('#modal-confirm').addEventListener('click', () => {
  closeModal();
  toast('success', 'DISCONNECTED', 'Trace severed at 67%. You got lucky, choom.');
});
backdrop.addEventListener('click', e => { if (e.target === backdrop) closeModal(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && backdrop.classList.contains('show')) closeModal();
});
/* focus trap: keep Tab / Shift+Tab inside the open modal */
backdrop.addEventListener('keydown', e => {
  if (e.key !== 'Tab' || !backdrop.classList.contains('show')) return;
  const foc = $$('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', $('.modal', backdrop))
    .filter(el => !el.disabled);
  if (!foc.length) return;
  const first = foc[0], last = foc[foc.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});

/* ---------- Code copy ---------- */
$('#code-copy-btn').addEventListener('click', async e => {
  const pre = e.target.closest('.code-block').querySelector('pre');
  try { await navigator.clipboard.writeText(pre.textContent); } catch {}
  e.target.textContent = 'COPIED ✓';
  setTimeout(() => (e.target.textContent = 'COPY'), 1500);
});

/* ---------- Stat pips ---------- */
$$('.stat-pips').forEach(row => {
  const n = +row.dataset.pips;
  for (let i = 0; i < 20; i++) {
    const pip = document.createElement('i');
    if (i < n) pip.classList.add('on');
    row.appendChild(pip);
  }
});

/* ---------- Gauges (animate when scrolled into view) ---------- */
const gaugeObserver = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    const g = en.target, val = +g.dataset.val;
    const circ = 2 * Math.PI * 52;
    g.querySelector('.fill').style.strokeDashoffset = circ * (1 - val / 100);
    const num = g.querySelector('.gv');
    if (reduceMotion) { num.textContent = val + '%'; }
    else {
      const t0 = performance.now();
      (function tick(t) {
        const p = Math.min((t - t0) / 900, 1);
        num.textContent = Math.round(val * p) + '%';
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    }
    gaugeObserver.unobserve(g);
  });
}, { threshold: .4 });
$$('.gauge').forEach(g => gaugeObserver.observe(g));

/* ---------- Sortable table ---------- */
const bounties = [
  { name: 'ROYCE', gang: 'Maelstrom', threat: 'HIGH', bounty: 32000, status: 'AT LARGE' },
  { name: 'SASQUATCH', gang: 'Animals', threat: 'HIGH', bounty: 28500, status: 'AT LARGE' },
  { name: 'ODA SANDAYU', gang: 'Arasaka', threat: 'EXTREME', bounty: 76000, status: 'PROTECTED' },
  { name: 'PLACIDE', gang: 'Voodoo Boys', threat: 'HIGH', bounty: 41000, status: 'AT LARGE' },
  { name: 'JOTARO SHOBO', gang: 'Tyger Claws', threat: 'MEDIUM', bounty: 12400, status: 'NEUTRALIZED' },
  { name: 'DUM DUM', gang: 'Maelstrom', threat: 'MEDIUM', bounty: 9800, status: 'AT LARGE' },
];
const tbody = $('#bounty-table tbody');
let sortKey = 'bounty', sortDir = -1;
function renderTable() {
  const rows = [...bounties].sort((a, b) => {
    const va = a[sortKey], vb = b[sortKey];
    return (typeof va === 'number' ? va - vb : String(va).localeCompare(vb)) * sortDir;
  });
  const color = s => s === 'EXTREME' ? 'var(--danger)' : s === 'HIGH' ? 'var(--warning)' : 'var(--text-dim)';
  tbody.innerHTML = rows.map(r => `
    <tr>
      <td>${r.name}</td><td>${r.gang}</td>
      <td style="color:${color(r.threat)}">${r.threat}</td>
      <td class="num" style="color:var(--primary)">${r.bounty.toLocaleString()}</td>
      <td style="color:${r.status === 'NEUTRALIZED' ? 'var(--success)' : r.status === 'PROTECTED' ? 'var(--accent)' : 'var(--text-dim)'}">${r.status}</td>
    </tr>`).join('');
}
function sortBy(th) {
  const k = th.dataset.k;
  sortDir = k === sortKey ? -sortDir : 1;
  sortKey = k;
  $$('#bounty-table th').forEach(h => h.setAttribute('aria-sort',
    h === th ? (sortDir === 1 ? 'ascending' : 'descending') : 'none'));
  renderTable();
}
$$('#bounty-table th').forEach(th => {
  th.addEventListener('click', () => sortBy(th));
  th.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sortBy(th); }
  });
});
renderTable();

/* ---------- Terminal ---------- */
const termBody = $('#term-body'), termInput = $('#term-input');
const history = []; let histIdx = -1;
function termPrint(text, cls = '') {
  const line = document.createElement('div');
  if (cls) line.className = cls;
  line.textContent = text;
  termBody.appendChild(line);
  termBody.scrollTop = termBody.scrollHeight;
}
const CMDS = {
  help: () => [
    ['AVAILABLE COMMANDS:', 'ln-sys'],
    ['  help          — this list', ''],
    ['  whoami        — identity check', ''],
    ['  scan          — sweep local subnet', ''],
    ['  hack <target> — run ICEbreaker  (try: hack arasaka)', ''],
    ['  status        — deck vitals', ''],
    ['  theme         — flip NIGHT/DAY mode', ''],
    ['  clear         — wipe buffer', ''],
  ],
  whoami: () => [
    ['UID: netrunner-77 // handle "V"', ''],
    ['CRED: street 50 · AFTERLIFE clearance', ''],
    ['WARRANT: 3 active (NCPD), 1 corporate (ARASAKA)', 'ln-warn'],
  ],
  scan: () => [
    ['scanning subnet 192.168.77.0/24 ...', 'ln-sys'],
    ['  192.168.77.10   vending-unit      ICE: none', ''],
    ['  192.168.77.23   kiroshi-optics    ICE: weak', ''],
    ['  192.168.77.42   arasaka-gateway   ICE: BLACK ▲', 'ln-err'],
    ['  192.168.77.99   ripperdoc-term    ICE: none', ''],
    ['4 nodes found. 1 hostile ICE detected.', 'ln-warn'],
  ],
  status: () => [
    ['DECK: Netdriver MK.5 — RAM 10/16 — TEMP 41°C', ''],
    ['BUFFER: 8 slots — DAEMONS: 4 loaded', ''],
    ['TRACE RISK: 12% — nominal', ''],
  ],
  theme: () => {
    setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    return [[`theme switched to ${root.dataset.theme.toUpperCase()} mode`, 'ln-sys']];
  },
  clear: () => { termBody.innerHTML = ''; return []; },
};
function runCmd(raw) {
  const input = raw.trim();
  termPrint(input, 'ln-cmd');
  if (!input) return;
  const [cmd, ...args] = input.toLowerCase().split(/\s+/);
  if (cmd === 'hack') {
    const target = args[0] || 'localhost';
    termPrint(`initializing ICEbreaker against [${target}] ...`, 'ln-sys');
    const steps = target.includes('arasaka')
      ? [['probing ARASAKA gateway ...', ''], ['BLACK ICE ENGAGED — counter-intrusion active', 'ln-err'],
         ['deploying Icepick daemon ...', ''], ['ICE integrity 23% ... 7% ... 0%', 'ln-warn'],
         ['ACCESS GRANTED. Welcome to the crystal palace.', '']]
      : [[`probing ${target} ...`, ''], ['ICE: weak — bypassed in 0.4s', ''], ['ACCESS GRANTED.', '']];
    steps.forEach(([t, c], i) => setTimeout(() => {
      termPrint(t, c);
      if (i === steps.length - 1) toast('success', 'HACK COMPLETE', `Root on ${target}.`);
    }, 450 * (i + 1)));
    return;
  }
  const fn = CMDS[cmd];
  if (fn) fn().forEach(([t, c]) => termPrint(t, c));
  else termPrint(`command not found: ${cmd} — type 'help'`, 'ln-err');
}
termInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    if (termInput.value.trim()) { history.push(termInput.value); histIdx = history.length; }
    runCmd(termInput.value);
    termInput.value = '';
  } else if (e.key === 'ArrowUp') {
    if (histIdx > 0) termInput.value = history[--histIdx];
    e.preventDefault();
  } else if (e.key === 'ArrowDown') {
    termInput.value = histIdx < history.length - 1 ? history[++histIdx] : (histIdx = history.length, '');
    e.preventDefault();
  }
});
$('.terminal').addEventListener('click', () => termInput.focus());
[['NIGHT CITY OS v9.1 — unauthorized access is a corporate offense', 'ln-sys'],
 ['connection established via subnet-7 [ENCRYPTED]', 'ln-sys'],
 ["type 'help' to list commands", 'ln-warn']].forEach(([t, c]) => termPrint(t, c));

/* ---------- Breach Protocol minigame ---------- */
const CODES = ['1C', '55', 'BD', 'E9', '7A'];
const GRID_N = 5;
const bGrid = $('#breach-grid'), bSeq = $('#breach-seq'), bBuffer = $('#breach-buffer');
const bStatus = $('#breach-status'), bTimerFill = $('#breach-timer-fill');
let grid = [], seq = [], picked = [], axis = 'row', axisIdx = 0, done = false, timerId = null, timeLeft = 0;

function breachInit() {
  clearInterval(timerId);
  done = false; picked = []; axis = 'row'; axisIdx = 0; timeLeft = 30;
  grid = Array.from({ length: GRID_N }, () =>
    Array.from({ length: GRID_N }, () => CODES[Math.floor(Math.random() * CODES.length)]));
  // guarantee a solvable sequence: walk row→col→row from the top row
  const c1 = Math.floor(Math.random() * GRID_N);
  const r2 = Math.floor(Math.random() * (GRID_N - 1)) + 1;
  const c3 = (c1 + 1 + Math.floor(Math.random() * (GRID_N - 1))) % GRID_N;
  seq = [grid[0][c1], grid[r2][c1], grid[r2][c3]];
  renderBreach();
  bStatus.textContent = '// awaiting input — click a cell in the highlighted row';
  bStatus.className = 'breach-status';
  bTimerFill.style.width = '100%';
  timerId = setInterval(() => {
    if (done) return clearInterval(timerId);
    timeLeft -= 0.2;
    bTimerFill.style.width = Math.max(0, (timeLeft / 30) * 100) + '%';
    if (timeLeft <= 0) breachEnd(false, 'BUFFER TIMEOUT — connection severed');
  }, 200);
}
function renderBreach() {
  bGrid.innerHTML = '';
  grid.forEach((row, r) => row.forEach((code, c) => {
    const cell = document.createElement('button');
    cell.className = 'breach-cell';
    cell.textContent = code;
    const usedHere = picked.some(p => p.r === r && p.c === c);
    const selectable = !done && !usedHere &&
      (axis === 'row' ? r === axisIdx : c === axisIdx);
    if (usedHere) cell.classList.add('used');
    else if (!selectable) cell.classList.add('locked');
    cell.disabled = !selectable;
    if (selectable) cell.addEventListener('click', () => pick(r, c));
    bGrid.appendChild(cell);
  }));
  bSeq.innerHTML = seq.map((code, i) =>
    `<span class="code ${i < matchCount() ? 'hit' : ''}">${code}</span>`).join('');
  bBuffer.innerHTML = (picked.map(p => `<span class="code hit">${grid[p.r][p.c]}</span>`).join('')
    + '<span class="code" style="opacity:.35">··</span>'.repeat(Math.max(0, 5 - picked.length)));
}
function matchCount() {
  const buf = picked.map(p => grid[p.r][p.c]);
  // longest suffix of buf matching a prefix of seq
  for (let len = Math.min(buf.length, seq.length); len > 0; len--) {
    if (buf.slice(-len).every((v, i) => v === seq[i])) return len;
  }
  return 0;
}
function pick(r, c) {
  if (done) return;
  picked.push({ r, c });
  if (axis === 'row') { axis = 'col'; axisIdx = c; } else { axis = 'row'; axisIdx = r; }
  const m = matchCount();
  if (m >= seq.length) return breachEnd(true, 'DAEMON UPLOADED — DATAMINE_V3 SUCCESS');
  if (picked.length >= 5) return breachEnd(false, 'BUFFER FULL — sequence not matched');
  bStatus.textContent = `// sequence match ${m}/${seq.length} — select from ${axis === 'row' ? 'row' : 'column'} ${axisIdx + 1}`;
  renderBreach();
}
function breachEnd(win, msg) {
  done = true; clearInterval(timerId);
  bStatus.textContent = '// ' + msg;
  bStatus.className = 'breach-status ' + (win ? 'ok' : 'fail');
  renderBreach();
  toast(win ? 'success' : 'error', win ? 'BREACH SUCCESS' : 'BREACH FAILED', msg);
}
$('#breach-reset').addEventListener('click', breachInit);
breachInit();

/* ---------- HUD: clock, ammo, live feed ---------- */
const renderClock = () => { $('#hud-clock').textContent = new Date().toLocaleTimeString('en-GB'); };
setInterval(() => {
  if (document.hidden) return;
  renderClock();
}, 1000);
/* single visibility hook: intervals skip work while hidden; refresh clock on return */
document.addEventListener('visibilitychange', () => { if (!document.hidden) renderClock(); });

let mag = 17, reserve = 124;
const magEl = $('#ammo-mag'), resEl = $('#ammo-res');
function renderAmmo() {
  magEl.textContent = String(mag).padStart(2, '0');
  resEl.textContent = reserve;
  magEl.style.color = mag <= 4 ? 'var(--danger)' : '';
  magEl.style.textShadow = mag <= 4 ? 'var(--glow-danger)' : '';
}
$('#fire-btn').addEventListener('click', () => {
  if (mag <= 0) return toast('warning', 'MAG EMPTY', 'Press reload, choom.');
  mag--; renderAmmo();
});
$('#reload-btn').addEventListener('click', () => {
  const need = 17 - mag, take = Math.min(need, reserve);
  mag += take; reserve -= take; renderAmmo();
});
document.addEventListener('keydown', e => {
  if (e.key.toLowerCase() === 'r' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName))
    $('#reload-btn').click();
});
renderAmmo();

const feedLines = [
  'packet burst @ subnet-7 :: 2.4 MB/s', 'ICE probe deflected [arasaka-gw]',
  'daemon heartbeat OK :: DATAMINE_V3', 'encrypted shard intercepted (92%)',
  'NCPD scanner ping — masked', 'signal reroute via kabuki relay',
  'trace attempt blocked :: netwatch', 'RAM defrag complete :: +2 slots',
];
const netLog = $('#net-log');
setInterval(() => {
  if (document.hidden) return;
  const div = document.createElement('div');
  div.textContent = `${new Date().toLocaleTimeString('en-GB')} ▸ ${feedLines[Math.floor(Math.random() * feedLines.length)]}`;
  netLog.appendChild(div);
  while (netLog.children.length > 8) netLog.children[1].remove();
  const sig = 40 + Math.floor(Math.random() * 60);
  $('#sig-fill').style.width = sig + '%';
  $('#sig-val').textContent = sig + '%';
}, 1800);
