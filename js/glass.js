/* NC//UI v3.0 AURORA GLASS — interactions */
'use strict';

/* flag JS availability early — .reveal only hides when .js is present */
document.documentElement.classList.add('js');

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Theme ---------- */
const root = document.documentElement;
function setTheme(mode) {
  root.dataset.theme = mode;
  localStorage.setItem('ncui-theme', mode);
}
$('#theme-toggle').addEventListener('click', () =>
  setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));
setTheme(localStorage.getItem('ncui-theme') || 'dark');

/* ---------- Scroll reveal (staggered) ---------- */
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in'); revealObs.unobserve(en.target); }
  });
}, { threshold: .12, rootMargin: '0px 0px -40px' });
$$('.reveal').forEach(el => revealObs.observe(el));

/* ---------- Toasts ---------- */
const toastStack = $('#toast-stack');
window.toast = function (type, title, msg) {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<span class="t-bar"></span><div><div class="t-title">${title}</div><div class="t-msg">${msg}</div></div>`;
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
    const val = getComputedStyle(root).getPropertyValue(v).trim();
    try { await navigator.clipboard.writeText(`var(${v}) /* ${val} */`); } catch {}
    toast('net', 'Token copied', `var(${v}) → ${val}`);
  });
});

/* ---------- Loading button ---------- */
const loadBtn = $('#btn-loading-demo');
loadBtn.addEventListener('click', () => {
  if (loadBtn.disabled) return;
  const orig = loadBtn.innerHTML;
  loadBtn.disabled = true;
  loadBtn.innerHTML = '<span class="spinner"></span>Syncing…';
  setTimeout(() => {
    loadBtn.disabled = false;
    loadBtn.innerHTML = orig;
    toast('success', 'Uplink synced', 'Latency 12ms via kabuki relay.');
  }, 2000);
});

/* ---------- Password toggle ---------- */
const passInput = $('#f-pass'), passToggle = $('#pass-toggle');
passToggle.addEventListener('click', () => {
  const show = passInput.type === 'password';
  passInput.type = show ? 'text' : 'password';
  passToggle.setAttribute('aria-label', show ? 'Hide passphrase' : 'Show passphrase');
  passToggle.style.color = show ? 'var(--accent)' : '';
});

/* ---------- Email validation ---------- */
const mailField = $('#f-mail-field'), mailInput = $('#f-mail');
mailInput.addEventListener('input', () => {
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mailInput.value);
  mailField.classList.toggle('invalid', !ok);
  mailInput.setAttribute('aria-invalid', String(!ok));
});

/* ---------- Ranges ---------- */
$$('input.range').forEach(r => {
  const out = r.closest('.range-wrap').querySelector('output');
  const render = () => {
    const pct = ((r.value - r.min) / (r.max - r.min)) * 100;
    r.style.setProperty('--fill', pct + '%');
    out.textContent = r.max === '16' ? `${r.value}/16` : `${r.value}%`;
  };
  r.addEventListener('input', render);
  render();
});

/* ---------- Tabs with gliding indicator ---------- */
const tabList = $('.tab-list'), glider = $('.tab-glider');
function moveGlider(btn, instant = false) {
  if (instant) glider.style.transition = 'none';
  glider.style.left = btn.offsetLeft + 'px';
  glider.style.top = btn.offsetTop + 'px';
  glider.style.width = btn.offsetWidth + 'px';
  glider.style.height = btn.offsetHeight + 'px';
  if (instant) requestAnimationFrame(() => (glider.style.transition = ''));
}
const tabBtns = $$('.tab-btn');
function selectTab(btn, focus = false) {
  tabBtns.forEach(b => {
    b.setAttribute('aria-selected', 'false');
    b.tabIndex = -1; // roving tabindex — only the active tab is tabbable
  });
  $$('.tab-panel').forEach(p => p.hidden = true);
  btn.setAttribute('aria-selected', 'true');
  btn.tabIndex = 0;
  $('#' + btn.dataset.tab).hidden = false;
  moveGlider(btn);
  if (focus) btn.focus();
}
tabBtns.forEach(btn => btn.addEventListener('click', () => selectTab(btn)));
tabList.addEventListener('keydown', e => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  const i = tabBtns.indexOf(document.activeElement);
  if (i === -1) return;
  const dir = e.key === 'ArrowRight' ? 1 : -1;
  selectTab(tabBtns[(i + dir + tabBtns.length) % tabBtns.length], true);
  e.preventDefault();
});
addEventListener('load', () => moveGlider($('.tab-btn[aria-selected="true"]'), true));
addEventListener('resize', () => moveGlider($('.tab-btn[aria-selected="true"]'), true));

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
$('#modal-cancel').addEventListener('click', closeModal);
$('#modal-confirm').addEventListener('click', () => {
  closeModal();
  toast('success', 'Disconnected', 'Trace severed at 67%. Smooth exit.');
});
backdrop.addEventListener('click', e => { if (e.target === backdrop) closeModal(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && backdrop.classList.contains('show')) closeModal();
});
/* focus trap — keep Tab cycling inside the dialog while it is open */
backdrop.addEventListener('keydown', e => {
  if (e.key !== 'Tab' || !backdrop.classList.contains('show')) return;
  const focusables = $$('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', backdrop)
    .filter(el => !el.disabled);
  if (!focusables.length) return;
  const first = focusables[0], last = focusables[focusables.length - 1];
  if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
  else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
});

/* ---------- Gauges ---------- */
const gaugeObs = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    const g = en.target, val = +g.dataset.val;
    const circ = 2 * Math.PI * 56;
    g.querySelector('.fill').style.strokeDashoffset = circ * (1 - val / 100);
    const num = g.querySelector('.gv');
    if (reduceMotion) num.textContent = val + '%';
    else {
      const t0 = performance.now();
      (function tick(t) {
        const p = Math.min((t - t0) / 1100, 1);
        num.textContent = Math.round(val * (1 - Math.pow(1 - p, 3))) + '%';
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    }
    gaugeObs.unobserve(g);
  });
}, { threshold: .4 });
$$('.gauge').forEach(g => gaugeObs.observe(g));

/* ---------- Sparklines (smooth bezier area) ---------- */
const TRENDS = {
  up:   [12, 18, 15, 24, 22, 30, 27, 38, 34, 44, 41, 52],
  up2:  [8, 14, 20, 16, 26, 24, 32, 30, 27, 36, 42, 48],
  down: [46, 40, 42, 34, 36, 28, 30, 22, 24, 16, 14, 10],
};
$$('svg.spark').forEach(svg => {
  const data = TRENDS[svg.dataset.trend] || TRENDS.up;
  const W = 200, H = 48, PAD = 3;
  const max = Math.max(...data), min = Math.min(...data);
  const pts = data.map((v, i) => [
    PAD + (i / (data.length - 1)) * (W - PAD * 2),
    H - PAD - ((v - min) / (max - min)) * (H - PAD * 2),
  ]);
  // smooth cubic path through points
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const cx = (x0 + x1) / 2;
    d += ` C ${cx} ${y0}, ${cx} ${y1}, ${x1} ${y1}`;
  }
  const down = svg.dataset.trend === 'down';
  const color = down ? 'var(--success)' : 'var(--accent)'; // down trace-rate is good
  const stopColor = getComputedStyle(root).getPropertyValue(down ? '--success' : '--accent').trim();
  const gid = 'sg-' + svg.dataset.trend;
  svg.innerHTML = `
    <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${stopColor}" stop-opacity=".35"/>
      <stop offset="100%" stop-color="${stopColor}" stop-opacity="0"/>
    </linearGradient></defs>
    <path d="${d} L ${W - PAD} ${H} L ${PAD} ${H} Z" fill="url(#${gid})"/>
    <path d="${d}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round"
      style="stroke-dasharray:400;stroke-dashoffset:${reduceMotion ? 0 : 400}"/>`;
  if (!reduceMotion) {
    const line = svg.querySelectorAll('path')[1];
    new IntersectionObserver((ens, obs) => ens.forEach(en => {
      if (!en.isIntersecting) return;
      line.style.transition = 'stroke-dashoffset 1.6s cubic-bezier(.22,1,.36,1)';
      line.style.strokeDashoffset = 0;
      obs.unobserve(svg);
    }), { threshold: .4 }).observe(svg);
  }
});

/* ---------- Console ---------- */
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
    ['commands: help · whoami · scan · hack <target> · status · theme · clear', 'ln-sys'],
  ],
  whoami: () => [
    ['uid: netrunner-77 · handle "V" · street cred 50', ''],
    ['warrants: 3 NCPD, 1 corporate (ARASAKA)', 'ln-err'],
  ],
  scan: () => [
    ['scanning subnet 192.168.77.0/24 …', 'ln-sys'],
    ['  .10  vending-unit     ice: none', ''],
    ['  .23  kiroshi-optics   ice: weak', ''],
    ['  .42  arasaka-gateway  ice: BLACK', 'ln-err'],
    ['  .99  ripperdoc-term   ice: none', ''],
    ['4 nodes · 1 hostile ICE', 'ln-ok'],
  ],
  status: () => [
    ['deck: Netdriver MK.5 · RAM 10/16 · temp 41°C · trace risk 12%', 'ln-ok'],
  ],
  theme: () => {
    setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    return [[`theme → ${root.dataset.theme}`, 'ln-sys']];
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
    const steps = target.includes('arasaka')
      ? [['probing arasaka gateway …', 'ln-sys'], ['BLACK ICE engaged — countermeasures live', 'ln-err'],
         ['deploying icepick …', ''], ['ice integrity 23% → 0%', ''], ['access granted. welcome to the crystal palace.', 'ln-ok']]
      : [[`probing ${target} …`, 'ln-sys'], ['ice: weak — bypassed in 0.4s', ''], ['access granted.', 'ln-ok']];
    steps.forEach(([t, c], i) => setTimeout(() => {
      termPrint(t, c);
      if (i === steps.length - 1) toast('success', 'Hack complete', `Root on ${target}.`);
    }, 420 * (i + 1)));
    return;
  }
  const fn = CMDS[cmd];
  if (fn) fn().forEach(([t, c]) => termPrint(t, c));
  else termPrint(`command not found: ${cmd} — try 'help'`, 'ln-err');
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
$('.console').addEventListener('click', () => termInput.focus());
[['aurora-shell v3.0 — soft surfaces, sharp intentions', 'ln-sys'],
 ["type 'help' to list commands", 'ln-sys']].forEach(([t, c]) => termPrint(t, c));
