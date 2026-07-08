/* NC//UI v2.5 CHROME — interactions */
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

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

/* ---------- Scroll reveal ---------- */
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in'); revealObs.unobserve(en.target); }
  });
}, { threshold: .12, rootMargin: '0px 0px -36px' });
$$('.reveal').forEach(el => revealObs.observe(el));

/* ---------- Toasts ---------- */
const toastStack = $('#toast-stack');
window.toast = function (type, title, msg, action) {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<span class="t-bar"></span><div><div class="t-title">${title}</div><div class="t-msg">${msg}</div></div>`;
  const dismiss = () => {
    el.classList.add('leaving');
    el.addEventListener('animationend', () => el.remove(), { once: true });
  };
  if (action) {
    const btn = document.createElement('button');
    btn.className = 't-act';
    btn.textContent = action.label;
    btn.addEventListener('click', () => { dismiss(); action.fn(); });
    el.appendChild(btn);
  }
  toastStack.appendChild(el);
  setTimeout(dismiss, action ? 6500 : 4000);
};

/* ---------- Swatch copy ---------- */
$$('.swatch').forEach(sw => {
  sw.addEventListener('click', async () => {
    const v = sw.dataset.var;
    const val = getComputedStyle(root).getPropertyValue(v).trim();
    try { await navigator.clipboard.writeText(`var(${v}) /* ${val} */`); } catch {}
    toast('net', 'TOKEN COPIED', `var(${v}) → ${val}`);
  });
});

/* ---------- Loading button ---------- */
const loadBtn = $('#btn-loading-demo');
loadBtn.addEventListener('click', () => {
  if (loadBtn.disabled) return;
  const orig = loadBtn.innerHTML;
  loadBtn.disabled = true;
  loadBtn.innerHTML = '<span class="spinner"></span>Breaching…';
  setTimeout(() => {
    loadBtn.disabled = false;
    loadBtn.innerHTML = orig;
    toast('success', 'BREACH COMPLETE', 'Root access acquired in 2.0s.');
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

/* ---------- Tabs with glider ---------- */
const glider = $('.tab-glider');
function moveGlider(btn, instant = false) {
  if (!btn) return;
  if (instant) glider.style.transition = 'none';
  glider.style.left = btn.offsetLeft + 'px';
  glider.style.top = btn.offsetTop + 'px';
  glider.style.width = btn.offsetWidth + 'px';
  glider.style.height = btn.offsetHeight + 'px';
  if (instant) requestAnimationFrame(() => (glider.style.transition = ''));
}
$$('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    $$('.tab-btn').forEach(b => b.setAttribute('aria-selected', 'false'));
    $$('.tab-panel').forEach(p => p.hidden = true);
    btn.setAttribute('aria-selected', 'true');
    $('#' + btn.dataset.tab).hidden = false;
    moveGlider(btn);
  });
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
$('#modal-close').addEventListener('click', closeModal);
$('#modal-cancel').addEventListener('click', closeModal);
$('#modal-confirm').addEventListener('click', () => {
  closeModal();
  toast('success', 'DISCONNECTED', 'Trace severed at 67%. Clean exit.');
});
backdrop.addEventListener('click', e => { if (e.target === backdrop) closeModal(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && backdrop.classList.contains('show')) closeModal();
});

/* ---------- Gauges ---------- */
const gaugeObs = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    const g = en.target, val = +g.dataset.val;
    const circ = 2 * Math.PI * 53;
    g.querySelector('.fill').style.strokeDashoffset = circ * (1 - val / 100);
    const num = g.querySelector('.gv');
    if (reduceMotion) num.textContent = val + '%';
    else {
      const t0 = performance.now();
      (function tick(t) {
        const p = Math.min((t - t0) / 1000, 1);
        num.textContent = Math.round(val * (1 - Math.pow(1 - p, 3))) + '%';
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    }
    gaugeObs.unobserve(g);
  });
}, { threshold: .4 });
$$('.gauge').forEach(g => gaugeObs.observe(g));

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
  const color = s => s === 'EXTREME' ? 'var(--danger)' : s === 'HIGH' ? 'var(--primary)' : 'var(--text-dim)';
  tbody.innerHTML = rows.map(r => `
    <tr>
      <td>${r.name}</td><td>${r.gang}</td>
      <td style="color:${color(r.threat)}">${r.threat}</td>
      <td class="num" style="color:var(--primary)">${r.bounty.toLocaleString()}</td>
      <td style="color:${r.status === 'NEUTRALIZED' ? 'var(--success)' : r.status === 'PROTECTED' ? 'var(--accent)' : 'var(--text-dim)'}">${r.status}</td>
    </tr>`).join('');
}
$$('#bounty-table th').forEach(th => {
  th.addEventListener('click', () => {
    const k = th.dataset.k;
    sortDir = k === sortKey ? -sortDir : 1;
    sortKey = k;
    $$('#bounty-table th').forEach(h => h.setAttribute('aria-sort',
      h === th ? (sortDir === 1 ? 'ascending' : 'descending') : 'none'));
    renderTable();
  });
});
renderTable();

/* ---------- Hero holo monitor (live) ---------- */
const holoBars = $('#holo-bars');
const BAR_N = 22;
const barVals = Array.from({ length: BAR_N }, () => 15 + Math.random() * 80);
barVals.forEach(v => {
  const bar = document.createElement('i');
  bar.style.height = v + '%';
  holoBars.appendChild(bar);
});
const t0 = Date.now();
setInterval(() => {
  const s = Math.floor((Date.now() - t0) / 1000);
  const pad = n => String(n).padStart(2, '0');
  $('#holo-uptime').textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
}, 1000);
setInterval(() => {
  barVals.shift();
  barVals.push(15 + Math.random() * 80);
  [...holoBars.children].forEach((b, i) => (b.style.height = barVals[i] + '%'));
  $('#holo-tp').textContent = (1.8 + Math.random() * 1.4).toFixed(2) + ' MB/s';
  const trace = Math.floor(Math.random() * 9) + 1;
  const tEl = $('#holo-trace');
  tEl.textContent = trace + '%';
  tEl.style.color = trace > 6 ? 'var(--primary)' : 'var(--success)';
}, 1500);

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
    ['  help · whoami · scan · hack <target> · status · theme · clear', ''],
  ],
  whoami: () => [
    ['UID: netrunner-77 // handle "V" — street cred 50', ''],
    ['WARRANTS: 3 active (NCPD), 1 corporate (ARASAKA)', 'ln-warn'],
  ],
  scan: () => [
    ['scanning subnet 192.168.77.0/24 ...', 'ln-sys'],
    ['  .10  vending-unit     ICE: none', ''],
    ['  .23  kiroshi-optics   ICE: weak', ''],
    ['  .42  arasaka-gateway  ICE: BLACK ▲', 'ln-err'],
    ['  .99  ripperdoc-term   ICE: none', ''],
    ['4 nodes found · 1 hostile ICE detected', 'ln-warn'],
  ],
  status: () => [
    ['DECK: Netdriver MK.5 · RAM 10/16 · TEMP 41°C · TRACE 12%', 'ln-ok'],
  ],
  theme: () => {
    setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    return [[`theme switched to ${root.dataset.theme.toUpperCase()}`, 'ln-sys']];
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
      ? [['probing ARASAKA gateway ...', 'ln-sys'], ['BLACK ICE ENGAGED — counter-intrusion active', 'ln-err'],
         ['deploying Icepick daemon ...', ''], ['ICE integrity 23% ... 7% ... 0%', 'ln-warn'],
         ['ACCESS GRANTED. Welcome to the crystal palace.', 'ln-ok']]
      : [[`probing ${target} ...`, 'ln-sys'], ['ICE: weak — bypassed in 0.4s', ''], ['ACCESS GRANTED.', 'ln-ok']];
    steps.forEach(([t, c], i) => setTimeout(() => {
      termPrint(t, c);
      if (i === steps.length - 1) toast('success', 'HACK COMPLETE', `Root on ${target}.`);
    }, 430 * (i + 1)));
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
[['CHROME-SHELL v2.5 — hard structure, fluid motion', 'ln-sys'],
 ['connection established via subnet-7 [ENCRYPTED]', 'ln-sys'],
 ["type 'help' to list commands", 'ln-warn']].forEach(([t, c]) => termPrint(t, c));

/* ============================================================
   EXTENDED KIT — network, charts, wayfinding, feeds, states
   ============================================================ */

/* ---------- 2D Topology ---------- */
(function () {
  const svg = $('#topo2d');
  if (!svg) return;
  const NS = 'http://www.w3.org/2000/svg';
  const nodes = [
    { id: 'GATEWAY',  x: 400, y: 200, hub: true },
    { id: 'RELAY-01', x: 190, y: 110 }, { id: 'RELAY-02', x: 610, y: 110 },
    { id: 'RELAY-03', x: 190, y: 300 }, { id: 'RELAY-04', x: 610, y: 300 },
    { id: 'CAM-07',   x: 80,  y: 60  }, { id: 'TURRET-2', x: 300, y: 55  },
    { id: 'VENDING',  x: 80,  y: 350 }, { id: 'DOOR-CTL', x: 300, y: 350 },
    { id: 'ARASAKA',  x: 720, y: 60, hot: true },
    { id: 'NETWATCH', x: 500, y: 350 }, { id: 'RIPPER',   x: 720, y: 350 },
  ];
  const edges = [
    [0,1],[0,2],[0,3],[0,4],[1,5],[1,6],[3,7],[3,8],[2,9],[4,10],[4,11],[1,2],[3,4],[2,4],
  ];
  const mk = (tag, attrs) => {
    const el = document.createElementNS(NS, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  };
  const edgeEls = edges.map(([a, b]) => {
    const l = mk('line', { class: 't-edge' });
    svg.appendChild(l);
    return { a, b, el: l };
  });
  const pktEls = Array.from({ length: 6 }, (_, i) => {
    const r = mk('rect', { class: 't-pkt', width: 4, height: 4 });
    svg.appendChild(r);
    return { el: r, edge: i * 2 % edges.length, t: Math.random(), speed: .004 + Math.random() * .006, dir: 1 };
  });
  const nodeEls = nodes.map((n, i) => {
    const g = mk('g', { class: 't-node' + (n.hub ? ' hub' : '') + (n.hot ? ' hot' : '') });
    const size = n.hub ? 18 : 13;
    g.appendChild(mk('rect', { width: size, height: size, x: -size / 2, y: -size / 2 }));
    const label = mk('text', { y: size / 2 + 13 });
    label.textContent = n.id;
    g.appendChild(label);
    svg.appendChild(g);
    g.dataset.i = i;
    return g;
  });
  const neighbors = i => new Set(edges.flatMap(([a, b]) => a === i ? [b] : b === i ? [a] : []));
  function layout() {
    nodes.forEach((n, i) => nodeEls[i].setAttribute('transform', `translate(${n.x},${n.y})`));
    edgeEls.forEach(e => {
      const A = nodes[e.a], B = nodes[e.b];
      e.el.setAttribute('x1', A.x); e.el.setAttribute('y1', A.y);
      e.el.setAttribute('x2', B.x); e.el.setAttribute('y2', B.y);
      e.el.classList.toggle('hot', !!(A.hot || B.hot));
    });
  }
  layout();
  // packets
  function stepPkts() {
    pktEls.forEach(p => {
      p.t += p.speed;
      if (p.t >= 1) { p.t = 0; p.edge = Math.floor(Math.random() * edges.length); }
      const [a, b] = edges[p.edge];
      const A = nodes[a], B = nodes[b];
      p.el.setAttribute('x', A.x + (B.x - A.x) * p.t - 2);
      p.el.setAttribute('y', A.y + (B.y - A.y) * p.t - 2);
      p.el.classList.toggle('hot', !!(A.hot || B.hot));
    });
    if (!reduceMotion) requestAnimationFrame(stepPkts);
  }
  stepPkts();
  // hover highlight
  nodeEls.forEach((g, i) => {
    g.addEventListener('pointerenter', () => {
      const nb = neighbors(i);
      nodeEls.forEach((el, j) => el.classList.toggle('dim', j !== i && !nb.has(j)));
      edgeEls.forEach(e => {
        const on = e.a === i || e.b === i;
        e.el.classList.toggle('hi', on);
        e.el.classList.toggle('dim', !on);
      });
    });
    g.addEventListener('pointerleave', () => {
      nodeEls.forEach(el => el.classList.remove('dim'));
      edgeEls.forEach(e => { e.el.classList.remove('hi', 'dim'); });
    });
  });
  // drag + click
  let drag = null;
  const svgPt = e => {
    const pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  };
  nodeEls.forEach((g, i) => {
    g.addEventListener('pointerdown', e => {
      drag = { i, moved: 0, off: svgPt(e), start: { ...nodes[i] } };
      g.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
  });
  svg.addEventListener('pointermove', e => {
    if (!drag) return;
    const p = svgPt(e);
    const n = nodes[drag.i];
    n.x = Math.max(20, Math.min(780, drag.start.x + p.x - drag.off.x));
    n.y = Math.max(20, Math.min(380, drag.start.y + p.y - drag.off.y));
    drag.moved += Math.abs(e.movementX) + Math.abs(e.movementY);
    layout();
  });
  svg.addEventListener('pointerup', () => {
    if (drag && drag.moved < 5) {
      const n = nodes[drag.i];
      if (!n.hub) {
        n.hot = !n.hot;
        nodeEls[drag.i].classList.toggle('hot', n.hot);
        layout();
        toast(n.hot ? 'error' : 'success',
          n.hot ? 'NODE COMPROMISED' : 'NODE RESTORED',
          `${n.id} ${n.hot ? 'flagged hostile on subnet map.' : 'back under your control.'}`);
      }
    }
    drag = null;
  });
})();

/* ---------- 3D Topology ---------- */
(function () {
  const cv = $('#topo3d');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const N = 26, R = 1;
  // fibonacci sphere distribution
  const pts = Array.from({ length: N }, (_, i) => {
    const y = 1 - (i / (N - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = i * 2.399963;
    return { x: Math.cos(th) * r * R, y: y * R, z: Math.sin(th) * r * R };
  });
  // edges: 3 nearest neighbors, deduped
  const eset = new Set();
  pts.forEach((p, i) => {
    const near = pts.map((q, j) => ({ j, d: (p.x-q.x)**2 + (p.y-q.y)**2 + (p.z-q.z)**2 }))
      .filter(o => o.j !== i).sort((a, b) => a.d - b.d).slice(0, 3);
    near.forEach(o => eset.add(i < o.j ? i + '-' + o.j : o.j + '-' + i));
  });
  const e3 = [...eset].map(s => s.split('-').map(Number));
  const HOT = 7; // arasaka gateway node
  let ax = -.4, ay = 0, vy = .004, dragging = null;
  let pal = {}, palTheme = '';
  function palette() {
    if (palTheme === root.dataset.theme) return pal;
    const cs = getComputedStyle(root);
    palTheme = root.dataset.theme;
    pal = {
      text: cs.getPropertyValue('--text').trim(),
      faint: cs.getPropertyValue('--text-faint').trim(),
      danger: cs.getPropertyValue('--danger').trim(),
    };
    return pal;
  }
  function resize() {
    const dpr = devicePixelRatio || 1;
    const w = cv.clientWidth, h = 340;
    cv.width = w * dpr; cv.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  addEventListener('resize', () => { resize(); if (reduceMotion) draw(); });
  function draw() {
    const P = palette();
    const w = cv.clientWidth, h = 340;
    ctx.clearRect(0, 0, w, h);
    const cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
    const proj = pts.map(p => {
      let x = p.x * cy + p.z * sy, z = -p.x * sy + p.z * cy, y = p.y;
      const y2 = y * cx - z * sx, z2 = y * sx + z * cx;
      const f = 2.6 / (2.6 + z2);
      return { sx: w / 2 + x * f * (Math.min(w, 460) / 3.1), sy: h / 2 + y2 * f * 105, z: z2, f };
    });
    // edges
    e3.forEach(([a, b]) => {
      const A = proj[a], B = proj[b];
      const depth = 1 - ((A.z + B.z) / 2 + 1) / 2; // 0 far → 1 near
      const hot = a === HOT || b === HOT;
      ctx.strokeStyle = hot ? P.danger : P.text;
      ctx.globalAlpha = hot ? .25 + depth * .45 : .06 + depth * .3;
      ctx.beginPath();
      ctx.moveTo(A.sx, A.sy); ctx.lineTo(B.sx, B.sy);
      ctx.stroke();
    });
    // nodes (far first)
    proj.map((p, i) => ({ p, i })).sort((a, b) => a.p.z - b.p.z).forEach(({ p, i }) => {
      const depth = 1 - (p.z + 1) / 2;
      const s = 2.5 + depth * 4.5;
      ctx.globalAlpha = .35 + depth * .65;
      ctx.fillStyle = i === HOT ? P.danger : P.text;
      ctx.fillRect(p.sx - s / 2, p.sy - s / 2, s, s);
      if (i === HOT) {
        ctx.globalAlpha = .9;
        ctx.font = '9px JetBrains Mono, monospace';
        ctx.fillText('ARASAKA-GW', p.sx + s + 4, p.sy + 3);
      }
    });
    ctx.globalAlpha = 1;
    const meta = $('#t3d-meta');
    if (meta) meta.textContent =
      `NODES ${N} · EDGES ${e3.length} · θ ${((ay * 180 / Math.PI) % 360).toFixed(1)}°`;
  }
  function loop() {
    if (!dragging) ay += vy;
    draw();
    if (!reduceMotion) requestAnimationFrame(loop);
  }
  loop();
  if (reduceMotion) draw();
  cv.addEventListener('pointerdown', e => {
    dragging = { x: e.clientX, y: e.clientY };
    cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener('pointermove', e => {
    if (!dragging) return;
    ay += (e.clientX - dragging.x) * .008;
    ax += (e.clientY - dragging.y) * .008;
    ax = Math.max(-1.4, Math.min(1.4, ax));
    dragging = { x: e.clientX, y: e.clientY };
    if (reduceMotion) draw();
  });
  cv.addEventListener('pointerup', () => (dragging = null));
})();

/* ---------- Radar blips ---------- */
(function () {
  const box = $('#radar-blips');
  if (!box) return;
  function place() {
    box.innerHTML = '';
    const n = 3 + Math.floor(Math.random() * 3);
    const hotIdx = Math.floor(Math.random() * n);
    for (let i = 0; i < n; i++) {
      const b = document.createElement('i');
      b.className = 'blip' + (i === hotIdx ? ' hot' : '');
      const ang = Math.random() * Math.PI * 2, r = 12 + Math.random() * 36;
      b.style.left = 50 + Math.cos(ang) * r + '%';
      b.style.top = 50 + Math.sin(ang) * r + '%';
      b.style.animationDelay = (Math.random() * 2) + 's';
      box.appendChild(b);
    }
    const read = $('#radar-read');
    if (read) read.firstElementChild.innerHTML =
      `CONTACTS: <span style="color:var(--text)">${n}</span> · HOSTILE: <span style="color:var(--danger)">1</span>`;
  }
  place();
  if (!reduceMotion) setInterval(place, 8000);
})();

/* ---------- KPI sparklines ---------- */
(function () {
  const T = {
    up:   [4, 8, 6, 11, 10, 14, 13, 18, 16, 21, 19, 25],
    up2:  [3, 6, 9, 7, 12, 11, 15, 14, 13, 17, 20, 23],
    down: [24, 20, 21, 17, 18, 14, 15, 11, 12, 8, 7, 5],
    flat: [14, 15, 14, 16, 15, 14, 15, 16, 15, 14, 15, 15],
  };
  $$('svg.k-spark').forEach(svg => {
    const d = T[svg.dataset.trend] || T.flat;
    const W = 100, H = 28, mx = Math.max(...d), mn = Math.min(...d);
    const pts = d.map((v, i) => [
      (i / (d.length - 1)) * W,
      H - 3 - ((v - mn) / (mx - mn || 1)) * (H - 6),
    ]);
    const path = 'M ' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L ');
    svg.innerHTML =
      `<path class="area" d="${path} L ${W} ${H} L 0 ${H} Z"/><path d="${path}"/>`;
  });
})();

/* ---------- Line chart ---------- */
(function () {
  const svg = $('#linechart');
  if (!svg) return;
  const data = [42, 45, 44, 50, 48, 55, 61, 58, 66, 71, 69, 75, 72, 64, 68, 74, 80, 78, 85, 82, 76, 70, 65, 62];
  const W = 520, H = 200, L = 34, R = 8, T = 12, B = 24;
  const mx = 100, mn = 0;
  const X = i => L + (i / (data.length - 1)) * (W - L - R);
  const Y = v => T + (1 - (v - mn) / (mx - mn)) * (H - T - B);
  let inner = '';
  for (let g = 0; g <= 4; g++) {
    const y = T + (g / 4) * (H - T - B);
    inner += `<line class="ch-grid" x1="${L}" y1="${y}" x2="${W - R}" y2="${y}"/>`;
    inner += `<text class="ch-axis" x="${L - 6}" y="${y + 3}" text-anchor="end">${100 - g * 25}</text>`;
  }
  [0, 6, 12, 18, 23].forEach(i => {
    inner += `<text class="ch-axis" x="${X(i)}" y="${H - 8}" text-anchor="middle">${String(i).padStart(2, '0')}:00</text>`;
  });
  const line = data.map((v, i) => `${i ? 'L' : 'M'} ${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join(' ');
  inner += `<path class="ch-area" d="${line} L ${X(data.length - 1)} ${H - B} L ${L} ${H - B} Z"/>`;
  inner += `<path class="ch-line" d="${line}"/>`;
  inner += `<line class="ch-cross" id="lc-cross" x1="0" y1="${T}" x2="0" y2="${H - B}" style="display:none"/>`;
  inner += `<rect id="lc-dot" class="ch-dot" width="5" height="5" style="display:none"/>`;
  svg.innerHTML = inner;
  const cross = svg.querySelector('#lc-cross'), dot = svg.querySelector('#lc-dot'), read = $('#line-read');
  svg.addEventListener('mousemove', e => {
    const r = svg.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width * W;
    const i = Math.max(0, Math.min(data.length - 1, Math.round((px - L) / (W - L - R) * (data.length - 1))));
    cross.style.display = dot.style.display = '';
    cross.setAttribute('x1', X(i)); cross.setAttribute('x2', X(i));
    dot.setAttribute('x', X(i) - 2.5); dot.setAttribute('y', Y(data[i]) - 2.5);
    read.textContent = `${String(i).padStart(2, '0')}:00 — ${data[i]}%`;
  });
  svg.addEventListener('mouseleave', () => {
    cross.style.display = dot.style.display = 'none';
    read.textContent = '— hover to inspect';
  });
})();

/* ---------- Bar chart ---------- */
(function () {
  const svg = $('#barchart');
  if (!svg) return;
  const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  const data = [34, 52, 41, 68, 47, 81, 29];
  const hotDay = 5; // anomaly
  const W = 520, H = 200, L = 34, R = 8, T = 12, B = 26;
  const mx = 100;
  let inner = '';
  for (let g = 0; g <= 4; g++) {
    const y = T + (g / 4) * (H - T - B);
    inner += `<line class="ch-grid" x1="${L}" y1="${y}" x2="${W - R}" y2="${y}"/>`;
    inner += `<text class="ch-axis" x="${L - 6}" y="${y + 3}" text-anchor="end">${100 - g * 25}</text>`;
  }
  const bw = (W - L - R) / days.length;
  data.forEach((v, i) => {
    const h = (v / mx) * (H - T - B);
    inner += `<rect class="ch-bar${i === hotDay ? ' hot' : ''}" data-i="${i}"
      x="${(L + i * bw + bw * .22).toFixed(1)}" y="${(H - B - h).toFixed(1)}"
      width="${(bw * .56).toFixed(1)}" height="${h.toFixed(1)}"/>`;
    inner += `<text class="ch-axis" x="${L + i * bw + bw / 2}" y="${H - 8}" text-anchor="middle">${days[i]}</text>`;
  });
  svg.innerHTML = inner;
  const read = $('#bar-read');
  svg.querySelectorAll('.ch-bar').forEach(b => {
    b.addEventListener('mouseenter', () => {
      const i = +b.dataset.i;
      read.textContent = `${days[i]} — ${data[i]} uploads${i === hotDay ? ' ▲ anomaly' : ''}`;
    });
    b.addEventListener('mouseleave', () => (read.textContent = '— hover to inspect'));
  });
})();

/* ---------- Radar (hexagon) chart ---------- */
(function () {
  const svg = $('#radarchart');
  if (!svg) return;
  const stats = [['BODY', 12], ['REF', 17], ['TECH', 9], ['INT', 20], ['COOL', 14], ['EDGE', 16]];
  const MAX = 20, CX = 130, CY = 122, RD = 86;
  const pt = (i, r) => {
    const a = -Math.PI / 2 + (i / stats.length) * Math.PI * 2;
    return [CX + Math.cos(a) * r, CY + Math.sin(a) * r];
  };
  let inner = '';
  for (let lv = 1; lv <= 4; lv++) {
    const poly = stats.map((_, i) => pt(i, RD * lv / 4).map(n => n.toFixed(1)).join(',')).join(' ');
    inner += `<polygon class="rc-grid" points="${poly}"/>`;
  }
  stats.forEach((_, i) => {
    const [x, y] = pt(i, RD);
    inner += `<line class="rc-axis" x1="${CX}" y1="${CY}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`;
  });
  const valPoly = stats.map(([_, v], i) => pt(i, RD * v / MAX).map(n => n.toFixed(1)).join(',')).join(' ');
  inner += `<polygon class="rc-poly" points="${valPoly}"/>`;
  stats.forEach(([name, v], i) => {
    const [x, y] = pt(i, RD * v / MAX);
    inner += `<rect class="rc-pt" x="${(x - 2.5).toFixed(1)}" y="${(y - 2.5).toFixed(1)}" width="5" height="5"/>`;
    const [lx, ly] = pt(i, RD + 16);
    inner += `<text x="${lx.toFixed(1)}" y="${(ly + 3).toFixed(1)}" text-anchor="middle">${name} ${v}</text>`;
  });
  svg.innerHTML = inner;
})();

/* ---------- Donut ---------- */
(function () {
  const donut = $('#donut');
  if (!donut) return;
  const target = 68;
  new IntersectionObserver((ens, obs) => ens.forEach(en => {
    if (!en.isIntersecting) return;
    obs.unobserve(donut);
    if (reduceMotion) {
      donut.style.setProperty('--p', target);
      $('#donut-val').textContent = target + '%';
      return;
    }
    const t0 = performance.now();
    (function tick(t) {
      const p = Math.min((t - t0) / 1100, 1);
      const v = Math.round(target * (1 - Math.pow(1 - p, 3)));
      donut.style.setProperty('--p', v);
      $('#donut-val').textContent = v + '%';
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }), { threshold: .4 }).observe(donut);
})();

/* ---------- Heatmap ---------- */
(function () {
  const hm = $('#heatmap');
  if (!hm) return;
  const read = $('#hm-read');
  const WEEKS = 16, DAYS = 7;
  let seed = 77;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const hots = new Set([37, 88]);
  for (let i = 0; i < WEEKS * DAYS; i++) {
    const cell = document.createElement('i');
    const v = Math.pow(rnd(), 1.6);
    cell.style.opacity = (0.06 + v * 0.94).toFixed(2);
    if (hots.has(i)) cell.classList.add('hot');
    const week = Math.floor(i / DAYS) + 1, day = (i % DAYS) + 1;
    const count = Math.round(v * 14);
    cell.addEventListener('mouseenter', () => {
      read.textContent = `W${week}·D${day} — ${hots.has(i) ? 'FLAGGED' : count + ' breaches'}`;
    });
    cell.addEventListener('mouseleave', () => (read.textContent = ''));
    hm.appendChild(cell);
  }
})();

/* ---------- Steps ---------- */
(function () {
  const steps = $$('#steps .step');
  if (!steps.length) return;
  let cur = 1;
  function render() {
    steps.forEach((s, i) => {
      s.classList.toggle('done', i < cur);
      s.classList.toggle('current', i === cur);
      s.querySelector('i').textContent = i < cur ? '✓' : i + 1;
    });
  }
  $('#step-next').addEventListener('click', () => {
    if (cur < steps.length - 1) { cur++; render(); }
    else toast('success', 'OP COMPLETE', 'All four phases executed. Ghost out.');
  });
  $('#step-prev').addEventListener('click', () => { if (cur > 0) { cur--; render(); } });
  render();
})();

/* ---------- Pagination ---------- */
(function () {
  const pager = $('#pager');
  if (!pager) return;
  pager.addEventListener('click', e => {
    const b = e.target.closest('.pg');
    if (!b || b.dataset.pg) return;
    $$('.pg', pager).forEach(x => x.classList.remove('on'));
    b.classList.add('on');
  });
})();

/* ---------- Segmented control ---------- */
(function () {
  const seg = $('#segctl');
  if (!seg) return;
  seg.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    $$('button', seg).forEach(x => x.classList.remove('on'));
    b.classList.add('on');
  });
})();

/* ---------- Command palette ---------- */
(function () {
  const bd = $('#cmdk-backdrop'), input = $('#cmdk-input'), list = $('#cmdk-list');
  if (!bd) return;
  const CMDS = [
    { n: 'Toggle NIGHT / DAY theme', h: 'THEME', run: () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark') },
    { n: 'Go to Network Topology', h: 'NAV', run: () => $('#network').scrollIntoView() },
    { n: 'Go to Charts', h: 'NAV', run: () => $('#charts').scrollIntoView() },
    { n: 'Open HARDLINE variant', h: 'HUB', run: () => (location.href = 'index.html') },
    { n: 'Open AURORA variant', h: 'HUB', run: () => (location.href = 'glass.html') },
    { n: 'Return to Hub', h: 'HUB', run: () => (location.href = 'hub.html') },
    { n: 'Run breach daemon', h: 'EXEC', run: () => toast('success', 'DAEMON', 'ICEbreaker deployed on subnet-7.') },
    { n: 'Sever all connections', h: 'EXEC', run: () => toast('error', 'DISCONNECTED', 'All relays dropped. Dark mode: literal.') },
    { n: 'Copy primary token', h: 'TOKEN', run: async () => {
      const v = getComputedStyle(root).getPropertyValue('--primary').trim();
      try { await navigator.clipboard.writeText(`var(--primary) /* ${v} */`); } catch {}
      toast('net', 'TOKEN COPIED', `--primary → ${v}`);
    } },
  ];
  let sel = 0, view = CMDS;
  function renderList() {
    list.innerHTML = view.length
      ? view.map((c, i) => `<li class="${i === sel ? 'sel' : ''}" data-i="${i}"><span>${c.n}</span><span class="hint">${c.h}</span></li>`).join('')
      : '<li class="none">NO MATCHES — 0 RESULTS</li>';
  }
  function open() {
    bd.classList.add('show'); bd.setAttribute('aria-hidden', 'false');
    input.value = ''; view = CMDS; sel = 0; renderList();
    setTimeout(() => input.focus(), 30);
  }
  function close() {
    bd.classList.remove('show'); bd.setAttribute('aria-hidden', 'true');
  }
  function exec() { if (view[sel]) { close(); view[sel].run(); } }
  $('#cmdk-open').addEventListener('click', open);
  bd.addEventListener('click', e => { if (e.target === bd) close(); });
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); bd.classList.contains('show') ? close() : open(); }
    if (!bd.classList.contains('show')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(view.length - 1, sel + 1); renderList(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); renderList(); }
    else if (e.key === 'Enter') exec();
  });
  input.addEventListener('input', () => {
    const q = input.value.toLowerCase();
    view = CMDS.filter(c => c.n.toLowerCase().includes(q));
    sel = 0; renderList();
  });
  list.addEventListener('click', e => {
    const li = e.target.closest('li[data-i]');
    if (li) { sel = +li.dataset.i; exec(); }
  });
})();

/* ---------- Tag input ---------- */
(function () {
  const box = $('#tags'), input = $('#tag-input');
  if (!box) return;
  const addTag = txt => {
    const t = document.createElement('span');
    t.className = 'tag';
    t.innerHTML = `${txt}<button aria-label="Remove ${txt}">✕</button>`;
    t.querySelector('button').addEventListener('click', () => t.remove());
    box.insertBefore(t, input);
  };
  ['ICEPICK', 'DATAMINE', 'STEALTH'].forEach(addTag);
  box.addEventListener('click', () => input.focus());
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && input.value.trim()) {
      addTag(input.value.trim().toUpperCase());
      input.value = '';
      e.preventDefault();
    } else if (e.key === 'Backspace' && !input.value) {
      const last = box.querySelector('.tag:nth-last-of-type(1)');
      last?.remove();
    }
  });
})();

/* ---------- Number stepper ---------- */
(function () {
  const out = $('#num-val');
  if (!out) return;
  let v = 8;
  const render = () => (out.textContent = v);
  $('#num-dec').addEventListener('click', () => { if (v > 0) { v--; render(); } });
  $('#num-inc').addEventListener('click', () => { if (v < 16) { v++; render(); } });
})();

/* ---------- OTP ---------- */
(function () {
  const inputs = $$('.otp-i');
  if (!inputs.length) return;
  inputs.forEach((el, i) => {
    el.addEventListener('input', () => {
      el.value = el.value.replace(/\D/g, '').slice(-1);
      el.classList.toggle('full', !!el.value);
      if (el.value && i < inputs.length - 1) inputs[i + 1].focus();
      if (inputs.every(x => x.value)) {
        toast('success', 'ACCESS CODE VALID', `Sequence ${inputs.map(x => x.value).join('')} accepted.`);
      }
    });
    el.addEventListener('keydown', e => {
      if (e.key === 'Backspace' && !el.value && i > 0) inputs[i - 1].focus();
    });
  });
})();

/* ---------- File tree ---------- */
(function () {
  $$('.tree .dir > button').forEach(btn => {
    btn.addEventListener('click', () => {
      const li = btn.parentElement;
      li.classList.toggle('open');
      btn.textContent = (li.classList.contains('open') ? '▾ ' : '▸ ') + btn.textContent.slice(2);
    });
    const li = btn.parentElement;
    btn.textContent = (li.classList.contains('open') ? '▾ ' : '▸ ') + btn.textContent.slice(2);
  });
})();

/* ---------- Log stream ---------- */
(function () {
  const box = $('#logstream');
  if (!box) return;
  const POOL = [
    ['inf', 'packet burst @ subnet-7 :: 2.4 MB/s'],
    ['ok',  'daemon heartbeat OK :: DATAMINE_V3'],
    ['inf', 'route refresh via kabuki relay'],
    ['wrn', 'RAM pressure 81% — queue may stall'],
    ['ok',  'shard checksum verified (sha-512)'],
    ['err', 'ICE probe detected :: arasaka-gw'],
    ['inf', 'NCPD scanner ping — signature masked'],
    ['ok',  'trace attempt deflected :: netwatch'],
    ['wrn', 'thermal 63°C on deck slot 2'],
    ['inf', 'defrag complete :: +2 RAM units'],
  ];
  const LV = { inf: 'INF', ok: 'OK', wrn: 'WRN', err: 'ERR' };
  function push() {
    if (box.matches(':hover')) return; // pause on hover
    const [lv, msg] = POOL[Math.floor(Math.random() * POOL.length)];
    const row = document.createElement('div');
    row.className = 'lg ' + lv;
    row.innerHTML = `<time>${new Date().toLocaleTimeString('en-GB')}</time><span class="lv">${LV[lv]}</span><span class="msg">${msg}</span>`;
    box.appendChild(row);
    while (box.children.length > 40) box.firstElementChild.remove();
    box.scrollTop = box.scrollHeight;
  }
  for (let i = 0; i < 12; i++) push();
  setInterval(push, 1400);
})();

/* ---------- Notifications ---------- */
(function () {
  const list = $('#notif-list');
  if (!list) return;
  list.addEventListener('click', e => {
    const n = e.target.closest('.notif');
    if (n) n.classList.remove('unread', 'hot');
  });
  $('#notif-all').addEventListener('click', () => {
    $$('.notif', list).forEach(n => n.classList.remove('unread', 'hot'));
    toast('net', 'INBOX ZERO', 'All notifications marked read.');
  });
})();

/* ---------- Dropzone ---------- */
(function () {
  const dz = $('#dropzone'), file = $('#dz-file'), fill = $('#dz-fill');
  if (!dz) return;
  let busy = false;
  function upload(name) {
    if (busy) return;
    busy = true;
    let p = 0;
    const iv = setInterval(() => {
      p = Math.min(100, p + 6 + Math.random() * 14);
      fill.style.width = p + '%';
      if (p >= 100) {
        clearInterval(iv);
        toast('success', 'SHARD UPLOADED', `${name} — checksum verified.`);
        setTimeout(() => { fill.style.width = '0'; busy = false; }, 900);
      }
    }, 110);
  }
  dz.addEventListener('click', () => file.click());
  dz.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); file.click(); } });
  file.addEventListener('change', () => upload(file.files[0]?.name || 'shard.bin'));
  ['dragover', 'dragenter'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.remove('over'); }));
  dz.addEventListener('drop', e => upload(e.dataTransfer.files[0]?.name || 'shard.bin'));
})();

/* ---------- Menu engine (nested submenus, check/radio items) ---------- */
function wireMenu(menu, onClose) {
  menu.addEventListener('click', e => {
    const b = e.target.closest('.mi');
    if (!b || b.disabled) return;
    e.stopPropagation();
    if (b.classList.contains('has-sub')) {           // touch: click toggles submenu
      b.parentElement.classList.toggle('open');
      return;
    }
    if (b.classList.contains('chk')) {               // checkbox item — stays open
      const on = b.classList.toggle('on');
      b.setAttribute('aria-checked', String(on));
      return;
    }
    if (b.classList.contains('rdo')) {               // radio item — stays open
      $$(`.rdo[data-rgroup="${b.dataset.rgroup}"]`, menu).forEach(r => {
        r.classList.toggle('on', r === b);
        r.setAttribute('aria-checked', String(r === b));
      });
      return;
    }
    onClose();                                       // plain action — execute & close
    const label = b.querySelector('span').textContent;
    toast(b.classList.contains('hot') ? 'error' : 'net', 'EXEC', `${label} — done.`);
  });
}
/* flip submenus that would overflow the right viewport edge */
function flipSubmenus(menu) {
  $$('.mi-sub', menu).forEach(s => {
    s.classList.remove('flip');
    const sub = s.querySelector('.sub');
    const r = s.getBoundingClientRect();
    if (r.right + 200 > innerWidth) s.classList.add('flip');
  });
}

/* ---------- Context menu (nested) ---------- */
(function () {
  const area = $('#ctx-area'), menu = $('#ctx-menu');
  if (!area) return;
  function hide() {
    menu.classList.remove('show');
    menu.setAttribute('aria-hidden', 'true');
    $$('.mi-sub.open', menu).forEach(s => s.classList.remove('open'));
  }
  area.addEventListener('contextmenu', e => {
    e.preventDefault();
    menu.classList.add('show');
    menu.setAttribute('aria-hidden', 'false');
    const mw = menu.offsetWidth, mh = menu.offsetHeight;
    menu.style.left = Math.min(e.clientX, innerWidth - mw - 8) + 'px';
    menu.style.top = Math.min(e.clientY, innerHeight - mh - 8) + 'px';
    flipSubmenus(menu);
  });
  document.addEventListener('click', e => { if (!menu.contains(e.target)) hide(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
  addEventListener('scroll', hide, { passive: true });
  wireMenu(menu, hide);
})();

/* ============================================================
   EXTENDED KIT II — menus, overlays, pickers, workbench
   ============================================================ */

/* ---------- Dropdown menu ---------- */
(function () {
  const dd = $('#dd'), btn = $('#dd-btn'), menu = dd?.querySelector('.dd-menu');
  if (!dd) return;
  function close() {
    dd.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
    $$('.mi-sub.open', menu).forEach(s => s.classList.remove('open'));
  }
  btn.addEventListener('click', e => {
    e.stopPropagation();
    const open = dd.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
    if (open) flipSubmenus(menu);
  });
  document.addEventListener('click', e => { if (!dd.contains(e.target)) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  wireMenu(menu, close);
})();

/* ---------- Popover ---------- */
(function () {
  const pop = $('#pop'), btn = $('#pop-btn');
  if (!pop) return;
  btn.addEventListener('click', e => {
    e.stopPropagation();
    const open = pop.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', e => { if (!pop.contains(e.target)) { pop.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { pop.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });
})();

/* ---------- Banner ---------- */
(function () {
  const banner = $('#banner');
  if (!banner) return;
  $('#banner-x').addEventListener('click', () => {
    banner.classList.add('leaving');
    setTimeout(() => banner.remove(), 260);
  });
})();

/* ---------- Drawer ---------- */
(function () {
  const bd = $('#drawer-backdrop');
  if (!bd) return;
  let lastF = null;
  const open = () => {
    lastF = document.activeElement;
    bd.classList.add('show'); bd.setAttribute('aria-hidden', 'false');
    $('#drawer-close').focus();
  };
  const close = () => {
    bd.classList.remove('show'); bd.setAttribute('aria-hidden', 'true');
    lastF?.focus();
  };
  $('#drawer-open').addEventListener('click', open);
  $('#drawer-close').addEventListener('click', close);
  $('#drawer-close2').addEventListener('click', close);
  bd.addEventListener('click', e => { if (e.target === bd) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && bd.classList.contains('show')) close(); });
})();

/* ---------- Undo toast ---------- */
(function () {
  const btn = $('#undo-btn');
  if (!btn) return;
  btn.addEventListener('click', () => {
    btn.disabled = true;
    toast('error', 'SHARD DELETED', 'militech_intel.shard removed from deck.', {
      label: 'UNDO',
      fn: () => { btn.disabled = false; toast('success', 'RESTORED', 'Shard recovered from buffer.'); },
    });
    setTimeout(() => (btn.disabled = false), 7000);
  });
})();

/* ---------- Hold to confirm ---------- */
(function () {
  const btn = $('#hold-btn');
  if (!btn) return;
  let timer = null;
  const start = e => {
    e.preventDefault();
    btn.classList.add('holding');
    timer = setTimeout(() => {
      btn.classList.remove('holding');
      toast('error', 'DECK PURGED', 'All daemons wiped. Fresh slate, choom.');
      timer = null;
    }, 1200);
  };
  const cancel = () => {
    if (timer) { clearTimeout(timer); timer = null; }
    btn.classList.remove('holding');
  };
  btn.addEventListener('pointerdown', start);
  btn.addEventListener('pointerup', cancel);
  btn.addEventListener('pointerleave', cancel);
  btn.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') start(e); });
  btn.addEventListener('keyup', cancel);
})();

/* ---------- Combobox ---------- */
(function () {
  const input = $('#combo-input'), list = $('#combo-list');
  if (!input) return;
  const OPTS = [
    ['ARASAKA-GW', 'BLACK ICE'], ['RELAY-01 KABUKI', 'ONLINE'], ['RELAY-02 JAPANTOWN', 'ONLINE'],
    ['NETWATCH-PROBE', 'HOSTILE'], ['RIPPERDOC-TERM', 'OPEN'], ['VENDING-UNIT-3', 'OPEN'],
    ['TURRET-CTL-2', 'LOCKED'], ['DOOR-CTL-WEST', 'LOCKED'], ['CAM-07-ALLEY', 'ONLINE'],
  ];
  let view = [], sel = 0;
  function render() {
    list.innerHTML = view.length
      ? view.map(([n, s], i) => `<li class="${i === sel ? 'sel' : ''}" data-i="${i}"><span>${n}</span><em>${s}</em></li>`).join('')
      : '<li class="none">NO NODES MATCH</li>';
  }
  function openList() {
    const q = input.value.toLowerCase();
    view = OPTS.filter(([n]) => n.toLowerCase().includes(q));
    sel = 0; render();
    list.classList.add('show');
    input.setAttribute('aria-expanded', 'true');
  }
  function closeList() {
    list.classList.remove('show');
    input.setAttribute('aria-expanded', 'false');
  }
  function pick(i) {
    if (!view[i]) return;
    input.value = view[i][0];
    closeList();
    toast('net', 'TARGET LOCKED', `${view[i][0]} selected.`);
  }
  input.addEventListener('input', openList);
  input.addEventListener('focus', openList);
  input.addEventListener('keydown', e => {
    if (!list.classList.contains('show')) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(view.length - 1, sel + 1); render(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); render(); }
    else if (e.key === 'Enter') { e.preventDefault(); pick(sel); }
    else if (e.key === 'Escape') closeList();
  });
  list.addEventListener('mousedown', e => {
    const li = e.target.closest('li[data-i]');
    if (li) { e.preventDefault(); pick(+li.dataset.i); }
  });
  document.addEventListener('click', e => {
    if (!input.contains(e.target) && !list.contains(e.target)) closeList();
  });
})();

/* ---------- Calendar ---------- */
(function () {
  const grid = $('#cal-grid'), title = $('#cal-title'), out = $('#cal-out');
  if (!grid) return;
  const MON = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
  const today = new Date();
  let ym = { y: today.getFullYear(), m: today.getMonth() };
  let selected = null;
  const marks = new Set([11, 23]); // op days
  function render() {
    title.textContent = `${MON[ym.m]} ${ym.y}`;
    const first = new Date(ym.y, ym.m, 1).getDay();       // 0 = sun
    const days = new Date(ym.y, ym.m + 1, 0).getDate();
    let html = ['SU','MO','TU','WE','TH','FR','SA'].map(d => `<span class="dow">${d}</span>`).join('');
    for (let i = 0; i < first; i++) html += '<button disabled></button>';
    for (let d = 1; d <= days; d++) {
      const isToday = d === today.getDate() && ym.m === today.getMonth() && ym.y === today.getFullYear();
      const isSel = selected && selected.d === d && selected.m === ym.m && selected.y === ym.y;
      html += `<button data-d="${d}" class="${isToday ? 'today ' : ''}${marks.has(d) ? 'mark ' : ''}${isSel ? 'sel' : ''}">${d}</button>`;
    }
    grid.innerHTML = html;
  }
  grid.addEventListener('click', e => {
    const b = e.target.closest('button[data-d]');
    if (!b) return;
    selected = { d: +b.dataset.d, m: ym.m, y: ym.y };
    out.textContent = `— ${String(selected.d).padStart(2, '0')} ${MON[ym.m]} ${ym.y}`;
    render();
  });
  $('#cal-prev').addEventListener('click', () => { ym.m--; if (ym.m < 0) { ym.m = 11; ym.y--; } render(); });
  $('#cal-next').addEventListener('click', () => { ym.m++; if (ym.m > 11) { ym.m = 0; ym.y++; } render(); });
  render();
})();

/* ---------- Dual range ---------- */
(function () {
  const lo = $('#dr-lo'), hi = $('#dr-hi'), out = $('#dr-out'), wrap = $('#dr');
  if (!lo) return;
  function render() {
    let a = +lo.value, b = +hi.value;
    if (a > b) [a, b] = [b, a];
    wrap.style.setProperty('--lo', a + '%');
    wrap.style.setProperty('--hi', b + '%');
    out.textContent = `${a}% – ${b}%`;
  }
  lo.addEventListener('input', render);
  hi.addEventListener('input', render);
  render();
})();

/* ---------- Inline edit ---------- */
(function () {
  const el = $('#inline-edit');
  if (!el) return;
  function beginEdit() {
    if (el.querySelector('input')) return;
    const span = el.querySelector('span');
    const old = span.textContent;
    el.innerHTML = '';
    const input = document.createElement('input');
    input.value = old;
    input.setAttribute('aria-label', 'Callsign');
    el.appendChild(input);
    input.focus(); input.select();
    const commit = save => {
      const val = save && input.value.trim() ? input.value.trim().toUpperCase() : old;
      el.innerHTML = `<span>${val}</span><i>✎</i>`;
      if (save && val !== old) toast('success', 'CALLSIGN UPDATED', `Now broadcasting as ${val}.`);
    };
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter') commit(true);
      else if (e.key === 'Escape') commit(false);
    });
    input.addEventListener('blur', () => commit(true));
  }
  el.addEventListener('click', beginEdit);
  el.addEventListener('keydown', e => { if (e.key === 'Enter') beginEdit(); });
})();

/* ---------- API key field ---------- */
(function () {
  const input = $('#ik-input'), eye = $('#ik-eye'), copy = $('#ik-copy');
  if (!input) return;
  eye.addEventListener('click', () => {
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    eye.classList.toggle('on', show);
    eye.setAttribute('aria-label', show ? 'Hide key' : 'Reveal key');
  });
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(input.value); } catch {}
    copy.classList.add('on');
    setTimeout(() => copy.classList.remove('on'), 900);
    toast('net', 'KEY COPIED', 'API key in clipboard — handle with care.');
  });
})();

/* ---------- Password strength ---------- */
(function () {
  const pw = $('#pw'), meter = $('#pw-meter'), label = $('#pw-label');
  if (!pw) return;
  const NAMES = ['—', 'WEAK', 'PASSABLE', 'SOLID', 'ICED'];
  pw.addEventListener('input', () => {
    const v = pw.value;
    let s = 0;
    if (v.length >= 8) s++;
    if (v.length >= 14) s++;
    if (/[0-9]/.test(v) && /[a-zA-Z]/.test(v)) s++;
    if (/[^a-zA-Z0-9]/.test(v)) s++;
    if (!v) s = 0;
    meter.className = 'pw-meter' + (s ? ' s' + s : '');
    label.textContent = 'STRENGTH: ' + NAMES[s];
  });
})();

/* ---------- Rating ---------- */
(function () {
  const rate = $('#rate');
  if (!rate) return;
  const btns = $$('button', rate);
  let val = 3;
  const render = hover => btns.forEach((b, i) => {
    b.classList.toggle('on', i < val);
    b.classList.toggle('pre', hover != null && i <= hover && i >= val);
  });
  btns.forEach((b, i) => {
    b.addEventListener('click', () => {
      val = i + 1;
      $('#rate-out').textContent = `${val}/5`;
      render(null);
    });
    b.addEventListener('mouseenter', () => render(i));
    b.addEventListener('mouseleave', () => render(null));
  });
  render(null);
})();

/* ---------- Permission matrix ---------- */
(function () {
  const perm = $('#perm');
  if (!perm) return;
  perm.addEventListener('click', e => {
    const b = e.target.closest('.pm');
    if (!b || b.disabled) return;
    b.classList.toggle('on');
  });
})();

/* ---------- Ticker ---------- */
(function () {
  const tk = $('#tk');
  if (!tk) return;
  const ITEMS = [
    ['ARASAKA', '+2.4%', 'up'], ['MILITECH', '-1.1%', 'dn'], ['KANG TAO', '+0.8%', 'up'],
    ['BIOTECHNICA', '-3.7%', 'dn'], ['ZETATECH', '+5.2%', 'up'], ['PETROCHEM', '+0.3%', 'up'],
    ['NIGHT CORP', '-0.9%', 'dn'], ['EDDIES/USD', '1:0.61', ''], ['TRAUMA TEAM', '+1.6%', 'up'],
  ];
  const half = ITEMS.map(([n, v, c]) =>
    `<span><b>${n}</b> <span class="${c}">${v}</span></span>`).join('');
  tk.innerHTML = half + half; // duplicate for seamless loop
})();

/* ---------- Kanban ---------- */
(function () {
  const board = $('#kanban');
  if (!board) return;
  let dragging = null;
  board.addEventListener('dragstart', e => {
    const card = e.target.closest('.kb-card');
    if (!card) return;
    dragging = card;
    card.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
  });
  board.addEventListener('dragend', () => {
    dragging?.classList.remove('dragging');
    dragging = null;
    $$('.kb-col', board).forEach(c => c.classList.remove('over'));
    counts();
  });
  $$('.kb-col', board).forEach(col => {
    col.addEventListener('dragover', e => {
      e.preventDefault();
      col.classList.add('over');
      if (!dragging) return;
      const after = [...col.querySelectorAll('.kb-card:not(.dragging)')]
        .find(c => e.clientY < c.getBoundingClientRect().top + c.offsetHeight / 2);
      after ? col.insertBefore(dragging, after) : col.appendChild(dragging);
    });
    col.addEventListener('dragleave', () => col.classList.remove('over'));
    col.addEventListener('drop', e => e.preventDefault());
  });
  function counts() {
    $$('.kb-col', board).forEach(col =>
      (col.querySelector('.kb-n').textContent = col.querySelectorAll('.kb-card').length));
  }
})();

/* ---------- Sortable list ---------- */
(function () {
  const list = $('#sortlist');
  if (!list) return;
  let dragging = null;
  list.addEventListener('dragstart', e => {
    dragging = e.target.closest('.sort-item');
    dragging?.classList.add('dragging');
  });
  list.addEventListener('dragend', () => {
    dragging?.classList.remove('dragging');
    dragging = null;
    renumber();
  });
  list.addEventListener('dragover', e => {
    e.preventDefault();
    if (!dragging) return;
    const after = [...list.querySelectorAll('.sort-item:not(.dragging)')]
      .find(el => e.clientY < el.getBoundingClientRect().top + el.offsetHeight / 2);
    after ? list.insertBefore(dragging, after) : list.appendChild(dragging);
  });
  function renumber() {
    $$('.sort-item b', list).forEach((b, i) => {
      b.textContent = String(i + 1).padStart(2, '0') + b.textContent.slice(2);
    });
  }
})();

/* ---------- Split pane ---------- */
(function () {
  const split = $('#split'), div = $('#sp-div');
  if (!split) return;
  let active = false;
  const move = e => {
    if (!active) return;
    const r = split.getBoundingClientRect();
    const pct = Math.max(20, Math.min(80, ((e.clientX - r.left) / r.width) * 100));
    split.style.setProperty('--sp', pct + '%');
  };
  div.addEventListener('pointerdown', e => {
    active = true;
    div.classList.add('active');
    div.setPointerCapture(e.pointerId);
  });
  div.addEventListener('pointermove', move);
  div.addEventListener('pointerup', () => { active = false; div.classList.remove('active'); });
  div.addEventListener('keydown', e => {
    const cur = parseFloat(getComputedStyle(split).getPropertyValue('--sp')) || 45;
    if (e.key === 'ArrowLeft') split.style.setProperty('--sp', Math.max(20, cur - 4) + '%');
    if (e.key === 'ArrowRight') split.style.setProperty('--sp', Math.min(80, cur + 4) + '%');
  });
})();

/* ---------- Chat ---------- */
(function () {
  const log = $('#chat-log'), input = $('#chat-input'), send = $('#chat-send');
  if (!log) return;
  const REPLIES = [
    'Copy that. Keep your optics peeled.',
    'Roger. Wire transfer on completion.',
    'Negative — hold position until my signal.',
    'The net around you just got quieter. Too quiet.',
    'Understood. Burning this channel in 60.',
  ];
  function add(cls, who, text) {
    const div = document.createElement('div');
    div.className = 'msg ' + cls;
    div.innerHTML = `<b>${who}</b>${text}`;
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
    return div;
  }
  function submit() {
    const v = input.value.trim();
    if (!v) return;
    add('me', 'V', v.replace(/</g, '&lt;'));
    input.value = '';
    const typing = add('them typing', 'ROGUE', '● ● ●');
    setTimeout(() => {
      typing.remove();
      add('them', 'ROGUE', REPLIES[Math.floor(Math.random() * REPLIES.length)]);
    }, 1100);
  }
  send.addEventListener('click', submit);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') submit(); });
})();

/* ---------- Audio deck ---------- */
(function () {
  const box = $('.audio'), play = $('#au-play'), fill = $('#au-fill'),
    tEl = $('#au-t'), prog = $('#au-prog'), vol = $('#au-vol');
  if (!box) return;
  const DUR = 227; // 3:47
  let t = 0, playing = false, iv = null;
  const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  function render() {
    fill.style.width = (t / DUR) * 100 + '%';
    tEl.textContent = fmt(t);
  }
  function setPlaying(p) {
    playing = p;
    box.classList.toggle('playing', p);
    play.querySelector('span').textContent = p ? '❚❚' : '▶';
    play.setAttribute('aria-label', p ? 'Pause' : 'Play');
    clearInterval(iv);
    if (p) iv = setInterval(() => {
      t += .25;
      if (t >= DUR) { t = 0; setPlaying(false); }
      render();
    }, 250);
  }
  play.addEventListener('click', () => setPlaying(!playing));
  prog.addEventListener('click', e => {
    const r = prog.getBoundingClientRect();
    t = ((e.clientX - r.left) / r.width) * DUR;
    render();
  });
  vol.addEventListener('input', () => {
    vol.closest('.range-wrap').querySelector('output').textContent = vol.value + '%';
  });
  render();
})();

/* ---------- Compare slider ---------- */
(function () {
  const cmp = $('#cmp'), range = $('#cmp-range');
  if (!cmp) return;
  const render = () => cmp.style.setProperty('--x', range.value + '%');
  range.addEventListener('input', render);
  render();
})();

/* ---------- Countdown ---------- */
(function () {
  const ring = $('.cd-ring'), fill = $('#cd-fill'), tEl = $('#cd-time');
  if (!ring) return;
  const TOTAL = 60, CIRC = 339.3;
  let left = TOTAL, iv = null;
  function render() {
    tEl.textContent = left.toFixed(1);
    fill.style.strokeDashoffset = CIRC * (1 - left / TOTAL);
    ring.classList.toggle('low', left <= 10);
  }
  $('#cd-start').addEventListener('click', function () {
    if (iv) { clearInterval(iv); iv = null; this.textContent = 'Resume'; return; }
    this.textContent = 'Pause';
    iv = setInterval(() => {
      left = Math.max(0, left - .1);
      render();
      if (left <= 0) {
        clearInterval(iv); iv = null;
        $('#cd-start').textContent = 'Start';
        toast('error', 'TRACE LOCKED', 'Netwatch has your coordinates. Run.');
        left = TOTAL;
        setTimeout(render, 1200);
      }
    }, 100);
  });
  $('#cd-reset').addEventListener('click', () => {
    clearInterval(iv); iv = null;
    left = TOTAL;
    $('#cd-start').textContent = 'Start';
    render();
  });
  render();
})();

/* ---------- Service health board ---------- */
(function () {
  const board = $('#sboard');
  if (!board) return;
  const SVCS = [
    ['KABUKI RELAY', .98], ['AFTERLIFE NODE', .96], ['BADLANDS UPLINK', .82], ['DEEP NET GATE', .99],
  ];
  let seed = 42;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  board.innerHTML = SVCS.map(([name, up]) => {
    let ticks = '', downs = 0;
    for (let i = 0; i < 30; i++) {
      const r = rnd();
      const cls = r > up ? (r > up + .08 ? 'down' : 'warn') : '';
      if (cls === 'down') downs++;
      ticks += `<i class="${cls}" title="sweep ${i + 1}"></i>`;
    }
    const state = downs > 1 ? ['DEGRADED', 'var(--danger)'] : ['OPERATIONAL', 'var(--success)'];
    return `<div class="sb-row">
      <span class="sb-name">${name}</span>
      <span class="sb-ticks">${ticks}</span>
      <span class="badge" style="color:${state[1]}"><span class="dot"></span>${state[0]}</span>
    </div>`;
  }).join('');
})();

/* ============================================================
   EXTENDED KIT III — data grid, wizard, transfer, gantt,
   settings, mini sidebar, carousel + lightbox, knob, qr, kbd
   ============================================================ */

/* ---------- Data grid ---------- */
(function () {
  const body = $('#dg-body'), table = $('#dg-table');
  if (!body) return;
  const DATA = [
    { name: 'V', role: 'Solo', cred: 50, status: 'ONLINE', bounty: 0, note: 'Merc · Afterlife regular · engram passenger' },
    { name: 'JUDY ALVAREZ', role: 'Techie', cred: 42, status: 'ONLINE', bounty: 0, note: 'Braindance editor · Mox affiliate' },
    { name: 'PANAM PALMER', role: 'Nomad', cred: 38, status: 'OFFLINE', bounty: 0, note: 'Aldecaldos · Badlands convoy lead' },
    { name: 'ADAM SMASHER', role: 'Full-borg', cred: 90, status: 'HOSTILE', bounty: 250000, note: 'Arasaka enforcer · threat level MAX' },
    { name: 'ROYCE', role: 'Gonk', cred: 31, status: 'HOSTILE', bounty: 32000, note: 'Maelstrom boss · Militech grudge' },
    { name: 'PLACIDE', role: 'Netrunner', cred: 47, status: 'HOSTILE', bounty: 41000, note: 'Voodoo Boys · Pacifica net' },
    { name: 'TAKEMURA', role: 'Solo', cred: 61, status: 'ONLINE', bounty: 0, note: 'Ex-Arasaka bodyguard · loyal to Saburo' },
    { name: 'DUM DUM', role: 'Gonk', cred: 22, status: 'OFFLINE', bounty: 9800, note: 'Maelstrom · chrome-happy' },
    { name: 'ROGUE', role: 'Fixer', cred: 78, status: 'ONLINE', bounty: 0, note: 'Queen of the Afterlife' },
    { name: 'BRICK', role: 'Techie', cred: 35, status: 'OFFLINE', bounty: 0, note: 'Ex-Maelstrom · demolitions' },
    { name: 'GORO', role: 'Solo', cred: 55, status: 'ONLINE', bounty: 0, note: 'Corpo-trained · katana' },
    { name: 'MAIKO', role: 'Fixer', cred: 44, status: 'HOSTILE', bounty: 15000, note: 'Tyger Claws · Clouds manager' },
  ];
  let filtered = DATA.slice(), sortKey = null, sortDir = 1, page = 0, per = 5;
  const sel = new Set(), open = new Set();
  const statusColor = s => s === 'HOSTILE' ? 'var(--danger)' : s === 'ONLINE' ? 'var(--success)' : 'var(--text-faint)';

  function apply() {
    const q = $('#dg-search').value.toLowerCase();
    filtered = DATA.filter(d => (d.name + d.role + d.status).toLowerCase().includes(q));
    if (sortKey) filtered.sort((a, b) => {
      const va = a[sortKey], vb = b[sortKey];
      return (typeof va === 'number' ? va - vb : String(va).localeCompare(vb)) * sortDir;
    });
    page = Math.min(page, Math.max(0, Math.ceil(filtered.length / per) - 1));
    render();
  }
  function render() {
    const start = page * per, pageRows = filtered.slice(start, start + per);
    body.innerHTML = pageRows.map((d, i) => {
      const idx = DATA.indexOf(d);
      const isSel = sel.has(idx), isOpen = open.has(idx);
      return `<tr class="data ${isSel ? 'sel' : ''} ${isOpen ? 'open' : ''}" data-i="${idx}">
        <td><button class="pm ${isSel ? 'on' : ''}" data-act="sel" aria-label="Select ${d.name}"></button></td>
        <td><button class="expander" data-act="exp" aria-label="Expand">▸</button></td>
        <td><span class="nm">${d.name}</span></td>
        <td data-col="role">${d.role}</td>
        <td data-col="cred" class="num">${d.cred}</td>
        <td data-col="status"><span style="color:${statusColor(d.status)}">${d.status}</span></td>
        <td data-col="bounty" class="num">${d.bounty ? d.bounty.toLocaleString() : '—'}</td>
      </tr>${isOpen ? `<tr class="detail" data-detail="${idx}"><td colspan="7"><div class="detail-in">
        <div><span>DOSSIER</span>${d.note}</div>
        <div><span>ROLE</span>${d.role}</div>
        <div><span>STREET CRED</span>${d.cred} / 100</div>
        <div><span>BOUNTY</span>€$ ${d.bounty.toLocaleString()}</div>
      </div></td></tr>` : ''}`;
    }).join('') || `<tr><td colspan="7" style="text-align:center;color:var(--text-faint);padding:26px">NO OPERATIVES MATCH FILTER</td></tr>`;
    applyColVis();
    // footer
    $('#dg-info').textContent = filtered.length
      ? `${start + 1}–${Math.min(start + per, filtered.length)} OF ${filtered.length}`
      : '0 RESULTS';
    const allOnPage = pageRows.every(d => sel.has(DATA.indexOf(d))) && pageRows.length;
    $('#dg-all').classList.toggle('on', !!allOnPage);
    // bulk bar
    const bulk = $('#dg-bulk');
    bulk.hidden = sel.size === 0;
    $('#dg-count').textContent = sel.size;
    // pager
    const pages = Math.max(1, Math.ceil(filtered.length / per));
    let pg = '<button class="pg" data-pg="prev" aria-label="Prev">◂</button>';
    for (let i = 0; i < pages; i++) pg += `<button class="pg ${i === page ? 'on' : ''}" data-pg="${i}">${i + 1}</button>`;
    pg += '<button class="pg" data-pg="next" aria-label="Next">▸</button>';
    $('#dg-pager').innerHTML = pg;
  }
  function applyColVis() {
    $$('.mi.chk', $('#dg-cols')).forEach(mi => {
      const on = mi.classList.contains('on');
      $$(`[data-col="${mi.dataset.col}"]`, table).forEach(el => el.style.display = on ? '' : 'none');
    });
  }
  body.addEventListener('click', e => {
    const tr = e.target.closest('tr.data'); if (!tr) return;
    const idx = +tr.dataset.i;
    if (e.target.closest('[data-act="sel"]')) { sel.has(idx) ? sel.delete(idx) : sel.add(idx); render(); }
    else if (e.target.closest('[data-act="exp"]')) { open.has(idx) ? open.delete(idx) : open.add(idx); render(); }
  });
  $('#dg-all').addEventListener('click', () => {
    const start = page * per, pageRows = filtered.slice(start, start + per).map(d => DATA.indexOf(d));
    const allOn = pageRows.every(i => sel.has(i));
    pageRows.forEach(i => allOn ? sel.delete(i) : sel.add(i));
    render();
  });
  $('#dg-clear').addEventListener('click', () => { sel.clear(); render(); });
  $$('#dg-table thead th[data-k]').forEach(th => th.addEventListener('click', () => {
    const k = th.dataset.k;
    sortDir = k === sortKey ? -sortDir : 1; sortKey = k;
    $$('#dg-table thead th').forEach(h => h.removeAttribute('aria-sort'));
    th.setAttribute('aria-sort', sortDir === 1 ? 'ascending' : 'descending');
    apply();
  }));
  $('#dg-search').addEventListener('input', () => { page = 0; apply(); });
  $('#dg-pager').addEventListener('click', e => {
    const b = e.target.closest('.pg'); if (!b) return;
    const pages = Math.ceil(filtered.length / per);
    if (b.dataset.pg === 'prev') page = Math.max(0, page - 1);
    else if (b.dataset.pg === 'next') page = Math.min(pages - 1, page + 1);
    else page = +b.dataset.pg;
    render();
  });
  $('#dg-len').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', $('#dg-len')).forEach(x => x.classList.remove('on')); b.classList.add('on');
    per = +b.dataset.n; page = 0; apply();
  });
  $('#dg-density').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', $('#dg-density')).forEach(x => x.classList.remove('on')); b.classList.add('on');
    table.classList.toggle('compact', b.dataset.d === 'compact');
  });
  // column menu (dropdown)
  (function () {
    const dd = $('#dg-cols'), btn = $('#dg-cols-btn'), menu = dd.querySelector('.dd-menu');
    btn.addEventListener('click', e => { e.stopPropagation(); const o = dd.classList.toggle('open'); btn.setAttribute('aria-expanded', String(o)); });
    document.addEventListener('click', e => { if (!dd.contains(e.target)) { dd.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });
    menu.addEventListener('click', e => {
      const mi = e.target.closest('.mi.chk'); if (!mi) return;
      e.stopPropagation();
      mi.classList.toggle('on'); applyColVis();
    });
  })();
  $('#dg-export').addEventListener('click', () => {
    const rows = sel.size ? [...sel].map(i => DATA[i]) : filtered;
    toast('net', 'EXPORTED', `${rows.length} rows written to bounty_${Date.now()}.csv`);
  });
  apply();
})();

/* ---------- Wizard ---------- */
(function () {
  const steps = $$('#wiz-steps .ws'), panes = $$('.wiz-pane'), next = $('#wz-next'), back = $('#wz-back');
  if (!steps.length) return;
  let cur = 0;
  const chips = $$('#wz-chips .chipopt');
  chips.forEach(c => c.addEventListener('click', () => { c.classList.toggle('on'); $('#wz-chip-err').style.display = 'none'; }));
  function show() {
    panes.forEach(p => p.hidden = +p.dataset.step !== cur);
    steps.forEach((s, i) => { s.classList.toggle('on', i === cur); s.classList.toggle('done', i < cur); s.querySelector('i').textContent = i < cur ? '✓' : i + 1; });
    back.disabled = cur === 0;
    next.textContent = cur === 2 ? 'Deploy ▸' : 'Next ▸';
    if (cur === 2) {
      const daemons = chips.filter(c => c.classList.contains('on')).map(c => c.textContent).join(', ') || '—';
      $('#wz-review').innerHTML =
        `<div class="wr"><span>CALLSIGN</span><b>${($('#wz-name').value || '—').toUpperCase()}</b></div>
         <div class="wr"><span>FIXER</span><b>${$('#wz-fixer').value}</b></div>
         <div class="wr"><span>DAEMONS</span><b>${daemons}</b></div>
         <div class="wr"><span>STATUS</span><b style="color:var(--success)">READY TO DEPLOY</b></div>`;
    }
  }
  function validate() {
    if (cur === 0 && !$('#wz-name').value.trim()) { $('#wz-name-err').style.display = 'block'; $('#wz-name').focus(); return false; }
    if (cur === 1 && !chips.some(c => c.classList.contains('on'))) { $('#wz-chip-err').style.display = 'block'; return false; }
    return true;
  }
  next.addEventListener('click', () => {
    if (!validate()) return;
    if (cur < 2) { cur++; show(); }
    else toast('success', 'CONTRACT DEPLOYED', 'Operative briefed. Good luck out there, choom.');
  });
  back.addEventListener('click', () => { if (cur > 0) { cur--; show(); } });
  $('#wz-name').addEventListener('input', () => $('#wz-name-err').style.display = 'none');
  show();
})();

/* ---------- Transfer list ---------- */
(function () {
  const avail = $('#tf-avail'), selBox = $('#tf-sel');
  if (!avail) return;
  let A = ['ICEPICK', 'DATAMINE_V3', 'MASS VULNERABILITY', 'TURRET SHUTDOWN', 'MEMORY WIPE', 'CONTAGION'];
  let S = [];
  let pick = { list: 'a', val: null };
  function render() {
    const row = (v, list) => `<li data-v="${v}" class="${pick.list === list && pick.val === v ? 'sel' : ''}">${v}</li>`;
    avail.innerHTML = A.map(v => row(v, 'a')).join('');
    selBox.innerHTML = S.map(v => row(v, 's')).join('');
    $('#tf-a-n').textContent = A.length;
    $('#tf-s-n').textContent = S.length;
  }
  function move(from, to, fromArr, toArr) {
    if (pick.list !== from || pick.val == null) return;
    const i = fromArr.indexOf(pick.val);
    if (i < 0) return;
    toArr.push(fromArr.splice(i, 1)[0]);
    pick = { list: 'a', val: null };
    render();
  }
  avail.addEventListener('click', e => { const li = e.target.closest('li'); if (li) { pick = { list: 'a', val: li.dataset.v }; render(); } });
  selBox.addEventListener('click', e => { const li = e.target.closest('li'); if (li) { pick = { list: 's', val: li.dataset.v }; render(); } });
  avail.addEventListener('dblclick', e => { const li = e.target.closest('li'); if (li) { pick = { list: 'a', val: li.dataset.v }; move('a', 's', A, S); } });
  selBox.addEventListener('dblclick', e => { const li = e.target.closest('li'); if (li) { pick = { list: 's', val: li.dataset.v }; move('s', 'a', S, A); } });
  $('#tf-add').addEventListener('click', () => move('a', 's', A, S));
  $('#tf-rm').addEventListener('click', () => move('s', 'a', S, A));
  render();
})();

/* ---------- Gantt ---------- */
(function () {
  const gantt = $('#gantt'), axis = $('#gantt-axis');
  if (!gantt) return;
  // 12-hour window (0..12)
  const tasks = [
    ['RECON', 0, 2, ''], ['INFILTRATE', 1.5, 2.5, ''], ['BREACH ICE', 3.5, 2, 'hot'],
    ['DATAMINE', 5, 3, ''], ['EXFIL', 8, 1.5, ''], ['LAY LOW', 9.5, 2.5, 'ghost'],
  ];
  const SPAN = 12;
  gantt.innerHTML = tasks.map(([name, start, dur, cls]) =>
    `<div class="g-row"><span class="g-name">${name}</span>
      <div class="g-track"><div class="g-bar ${cls}" data-name="${name}" data-t="${start}:00 (+${dur}h)"
        style="left:${(start / SPAN) * 100}%;width:${(dur / SPAN) * 100}%"></div></div></div>`).join('');
  axis.innerHTML = ['00:00', '03:00', '06:00', '09:00', '12:00'].map(t => `<span>${t}</span>`).join('');
  gantt.addEventListener('mouseover', e => {
    const bar = e.target.closest('.g-bar');
    if (bar) $('#gantt-read').textContent = `${bar.dataset.name} — ${bar.dataset.t}`;
  });
  gantt.addEventListener('mouseleave', () => ($('#gantt-read').textContent = ''));
})();

/* ---------- Settings tabs ---------- */
(function () {
  const nav = $('#set-nav');
  if (!nav) return;
  nav.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', nav).forEach(x => x.classList.remove('on')); b.classList.add('on');
    $$('.set-pane').forEach(p => p.hidden = p.dataset.s !== b.dataset.s);
  });
})();

/* ---------- Mini sidebar ---------- */
(function () {
  const rail = $('#mn-rail'), toggle = $('#mn-toggle');
  if (!rail) return;
  toggle.addEventListener('click', () => {
    const c = rail.classList.toggle('collapsed');
    toggle.setAttribute('aria-expanded', String(!c));
    toggle.querySelector('.mn-tx').textContent = c ? 'EXPAND' : 'COLLAPSE';
  });
  rail.querySelectorAll('.mn-item').forEach(it => it.addEventListener('click', () => {
    rail.querySelectorAll('.mn-item').forEach(x => x.classList.remove('on'));
    it.classList.add('on');
  }));
})();

/* ---------- Carousel + lightbox ---------- */
(function () {
  const track = $('#cr-track'), dots = $('#cr-dots');
  if (!track) return;
  const SLIDES = [
    ['KABUKI MARKET', 'WATSON · 04:12', 'repeating-linear-gradient(135deg, color-mix(in srgb,var(--text) 7%,transparent) 0 12px, transparent 12px 24px)'],
    ['ARASAKA TOWER', 'CITY CENTER · FL.120', 'repeating-linear-gradient(90deg, color-mix(in srgb,var(--text) 6%,transparent) 0 2px, transparent 2px 16px)'],
    ['BADLANDS', 'ROUTE 7 · DUSK', 'radial-gradient(circle at 30% 40%, color-mix(in srgb,var(--text) 10%,transparent), transparent 60%)'],
    ['AFTERLIFE', 'BAR · NEON', 'repeating-linear-gradient(45deg, color-mix(in srgb,var(--danger) 8%,transparent) 0 8px, transparent 8px 20px)'],
  ];
  let idx = 0;
  track.innerHTML = SLIDES.map(([t, s, bg], i) =>
    `<div class="cr-slide" data-i="${i}" style="background:${bg}"><b>${t}</b><span>${s}</span></div>`).join('');
  dots.innerHTML = SLIDES.map((_, i) => `<i data-i="${i}" class="${i === 0 ? 'on' : ''}"></i>`).join('');
  function go(i) {
    idx = (i + SLIDES.length) % SLIDES.length;
    track.style.transform = `translateX(-${idx * 100}%)`;
    $$('#cr-dots i').forEach((d, di) => d.classList.toggle('on', di === idx));
  }
  $('#cr-prev').addEventListener('click', () => go(idx - 1));
  $('#cr-next').addEventListener('click', () => go(idx + 1));
  dots.addEventListener('click', e => { const d = e.target.closest('i'); if (d) go(+d.dataset.i); });
  // lightbox
  const lb = $('#lightbox'), stage = $('#lb-stage'), cap = $('#lb-cap');
  let lbi = 0;
  function openLb(i) {
    lbi = i;
    const [t, s, bg] = SLIDES[i];
    stage.style.background = bg;
    stage.innerHTML = `<b>${t}</b><span>${s}</span>`;
    cap.textContent = `${i + 1} / ${SLIDES.length} — CLICK OUTSIDE OR ESC TO CLOSE`;
    lb.classList.add('show'); lb.setAttribute('aria-hidden', 'false');
  }
  function closeLb() { lb.classList.remove('show'); lb.setAttribute('aria-hidden', 'true'); }
  track.addEventListener('click', e => { const sl = e.target.closest('.cr-slide'); if (sl) openLb(+sl.dataset.i); });
  $('#lb-close').addEventListener('click', closeLb);
  $('#lb-prev').addEventListener('click', () => openLb((lbi - 1 + SLIDES.length) % SLIDES.length));
  $('#lb-next').addEventListener('click', () => openLb((lbi + 1) % SLIDES.length));
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('show')) return;
    if (e.key === 'Escape') closeLb();
    else if (e.key === 'ArrowLeft') openLb((lbi - 1 + SLIDES.length) % SLIDES.length);
    else if (e.key === 'ArrowRight') openLb((lbi + 1) % SLIDES.length);
  });
})();

/* ---------- Rotary knob ---------- */
(function () {
  const knob = $('#knob'), valEl = $('#knob-val');
  if (!knob) return;
  let val = 40;
  function render() {
    knob.style.setProperty('--a', (val / 100 * 270 - 135) + 'deg');
    valEl.textContent = val;
    knob.setAttribute('aria-valuenow', val);
  }
  function fromEvent(e) {
    const r = knob.getBoundingClientRect();
    const ang = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
    let deg = ang * 180 / Math.PI + 90;        // 0 at top
    if (deg > 180) deg -= 360;
    deg = Math.max(-135, Math.min(135, deg));  // clamp to 270° arc
    val = Math.round((deg + 135) / 270 * 100);
    render();
  }
  let active = false;
  knob.addEventListener('pointerdown', e => { active = true; knob.setPointerCapture(e.pointerId); fromEvent(e); });
  knob.addEventListener('pointermove', e => { if (active) fromEvent(e); });
  knob.addEventListener('pointerup', () => (active = false));
  knob.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { val = Math.min(100, val + 2); render(); e.preventDefault(); }
    if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { val = Math.max(0, val - 2); render(); e.preventDefault(); }
  });
  render();
})();

/* ---------- QR (deterministic pattern) ---------- */
(function () {
  const qr = $('#qr');
  if (!qr) return;
  const N = 21;
  let seed = 20770813;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const finder = (r, c) => {
    // 7x7 finder patterns at three corners
    const inBox = (br, bc) => r >= br && r < br + 7 && c >= bc && c < bc + 7;
    for (const [br, bc] of [[0, 0], [0, N - 7], [N - 7, 0]]) {
      if (inBox(br, bc)) {
        const rr = r - br, cc = c - bc;
        const edge = rr === 0 || rr === 6 || cc === 0 || cc === 6;
        const core = rr >= 2 && rr <= 4 && cc >= 2 && cc <= 4;
        return { fixed: true, on: edge || core };
      }
    }
    return { fixed: false };
  };
  let html = '';
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    const f = finder(r, c);
    const on = f.fixed ? f.on : rnd() > .5;
    html += `<i class="${on ? 'on' : ''}"></i>`;
  }
  qr.innerHTML = html;
})();

/* ---------- Keyboard shortcuts overlay ---------- */
(function () {
  const ov = $('#kbd-overlay');
  if (!ov) return;
  const open = () => { ov.classList.add('show'); ov.setAttribute('aria-hidden', 'false'); };
  const close = () => { ov.classList.remove('show'); ov.setAttribute('aria-hidden', 'true'); };
  $('#kbd-open').addEventListener('click', open);
  $('#kbd-close').addEventListener('click', close);
  ov.addEventListener('click', e => { if (e.target === ov) close(); });
  document.addEventListener('keydown', e => {
    const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName) || e.target.isContentEditable;
    if (e.key === '?' && !typing) { e.preventDefault(); ov.classList.contains('show') ? close() : open(); }
    else if (e.key === 'Escape' && ov.classList.contains('show')) close();
    // Ctrl+J theme toggle (advertised in the overlay)
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'j') { e.preventDefault(); setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'); }
  });
})();

/* ============================================================
   NETWAR KIT — war room, battle map, engagement console
   ============================================================ */

/* ---------- DEFCON + war clock ---------- */
(function () {
  const bar = $('.warbar');
  if (!bar) return;
  const defcon = $('#defcon');
  defcon.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', defcon).forEach(x => x.classList.remove('on')); b.classList.add('on');
    bar.dataset.defcon = b.dataset.l;
    const L = b.dataset.l;
    const msg = { 5: 'Peacetime posture — passive monitoring.', 4: 'Elevated — increased net surveillance.',
      3: 'Standard combat readiness.', 2: 'High alert — active countermeasures armed.',
      1: 'MAXIMUM — total netwar. All daemons hot.' }[L];
    toast(L <= '2' ? 'error' : 'net', `DEFCON ${L}`, msg);
  });
  const t0 = Date.now();
  setInterval(() => {
    const s = Math.floor((Date.now() - t0) / 1000);
    $('#wb-clock').textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }, 1000);
})();

/* ---------- Battle map ---------- */
(function () {
  const svg = $('#warmap');
  if (!svg) return;
  const NS = 'http://www.w3.org/2000/svg';
  // state: 'held' | 'hostile' | 'neutral' | 'contested'
  const nodes = [
    { id: 'YOUR-CORE', x: 70, y: 210, state: 'held', base: true },
    { id: 'RELAY-A', x: 210, y: 110, state: 'held' },
    { id: 'RELAY-B', x: 210, y: 310, state: 'held' },
    { id: 'JUNCTION', x: 360, y: 210, state: 'contested' },
    { id: 'DATA-VAULT', x: 410, y: 90, state: 'neutral' },
    { id: 'SUBSTATION', x: 410, y: 330, state: 'held' },
    { id: 'FIREWALL', x: 560, y: 130, state: 'hostile' },
    { id: 'PROXY', x: 560, y: 300, state: 'contested' },
    { id: 'ICE-WALL', x: 690, y: 210, state: 'hostile' },
    { id: 'ARASAKA-CORE', x: 760, y: 210, state: 'hostile', base: true },
  ];
  const links = [[0,1],[0,2],[1,3],[2,3],[3,4],[3,5],[4,6],[5,7],[6,8],[7,8],[8,9],[1,4],[2,5],[3,7]];
  const mk = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };

  const linkEls = links.map(([a, b]) => { const l = mk('line', { class: 'wm-link' }); svg.appendChild(l); return { a, b, el: l }; });
  // attack arcs (curved) — a few persistent lanes
  const lanes = [[0,3,'atk'],[3,8,'def'],[5,7,'atk'],[6,3,'def'],[9,8,'def'],[1,3,'atk']];
  const arcEls = lanes.map(([a, b, dir]) => {
    const path = mk('path', { class: `wm-arc ${dir}` });
    svg.appendChild(path);
    const pkt = mk('rect', { class: `wm-pkt ${dir}`, width: 4, height: 4 });
    svg.appendChild(pkt);
    return { a, b, dir, path, pkt, t: Math.random(), sp: .003 + Math.random() * .005 };
  });
  const nodeEls = nodes.map((n, i) => {
    const g = mk('g', { class: 'wm-node ' + n.state + (n.base ? ' base' : '') });
    const s = n.base ? 20 : 14;
    g.appendChild(mk('rect', { width: s, height: s, x: -s / 2, y: -s / 2 }));
    const label = mk('text', { y: s / 2 + 13 }); label.textContent = n.id; g.appendChild(label);
    g.setAttribute('transform', `translate(${n.x},${n.y})`);
    g.dataset.i = i;
    svg.appendChild(g);
    return g;
  });
  function arcPath(A, B) {
    const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
    const dx = B.x - A.x, dy = B.y - A.y;
    const nx = -dy, ny = dx, len = Math.hypot(nx, ny) || 1;
    const bow = 34;
    return `M ${A.x} ${A.y} Q ${mx + nx / len * bow} ${my + ny / len * bow} ${B.x} ${B.y}`;
  }
  function quad(A, C, B, t) {
    const u = 1 - t;
    return {
      x: u * u * A.x + 2 * u * t * C.x + t * t * B.x,
      y: u * u * A.y + 2 * u * t * C.y + t * t * B.y,
    };
  }
  function layout() {
    linkEls.forEach(e => {
      const A = nodes[e.a], B = nodes[e.b];
      e.el.setAttribute('x1', A.x); e.el.setAttribute('y1', A.y);
      e.el.setAttribute('x2', B.x); e.el.setAttribute('y2', B.y);
      e.el.classList.toggle('contested', A.state === 'contested' || B.state === 'contested');
    });
    arcEls.forEach(a => a.path.setAttribute('d', arcPath(nodes[a.a], nodes[a.b])));
    counts();
  }
  function counts() {
    const held = nodes.filter(n => n.state === 'held').length;
    const hostile = nodes.filter(n => n.state === 'hostile').length;
    const contested = nodes.filter(n => n.state === 'contested').length;
    $('#wb-held').textContent = held;
    $('#wb-hostile').textContent = hostile;
    $('#wb-incoming').textContent = contested;
  }
  function ctrlPoint(A, B) {
    const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
    const dx = B.x - A.x, dy = B.y - A.y, nx = -dy, ny = dx, len = Math.hypot(nx, ny) || 1, bow = 34;
    return { x: mx + nx / len * bow, y: my + ny / len * bow };
  }
  function step() {
    arcEls.forEach(a => {
      a.t += a.sp; if (a.t > 1) a.t = 0;
      const A = nodes[a.a], B = nodes[a.b], C = ctrlPoint(A, B);
      const p = quad(A, C, B, a.t);
      a.pkt.setAttribute('x', p.x - 2); a.pkt.setAttribute('y', p.y - 2);
    });
    if (!reduceMotion) requestAnimationFrame(step);
  }
  // click to storm/abandon
  nodeEls.forEach((g, i) => g.addEventListener('click', () => {
    const n = nodes[i];
    if (n.base) { $('#map-read').textContent = `${n.id} — core base, cannot change hands`; return; }
    if (n.state === 'held') { n.state = 'neutral'; }
    else if (n.state === 'hostile') { n.state = 'contested'; }
    else if (n.state === 'contested') { n.state = 'held'; toast('success', 'NODE SEIZED', `${n.id} is under your control.`); }
    else { n.state = 'held'; toast('success', 'NODE CLAIMED', `${n.id} secured.`); }
    g.setAttribute('class', 'wm-node ' + n.state);
    $('#map-read').textContent = `${n.id} — now ${n.state.toUpperCase()}`;
    layout();
  }));
  layout(); step();
  // ambient contest flips
  if (!reduceMotion) setInterval(() => {
    const pool = nodes.filter(n => !n.base && (n.state === 'held' || n.state === 'hostile'));
    if (!pool.length) return;
    const n = pool[Math.floor(Math.random() * pool.length)];
    const wasHeld = n.state === 'held';
    n.state = 'contested';
    nodeEls[nodes.indexOf(n)].setAttribute('class', 'wm-node contested');
    layout();
    setTimeout(() => {
      n.state = wasHeld ? 'held' : 'hostile';
      nodeEls[nodes.indexOf(n)].setAttribute('class', 'wm-node ' + n.state);
      layout();
    }, 3500);
  }, 6000);
})();

/* ---------- Trace race ---------- */
(function () {
  const fill = $('#trace-fill');
  if (!fill) return;
  let you = 50, auto = true, ended = false;
  function render() {
    fill.style.width = you + '%';
    $('#trace-you').textContent = Math.round(you) + '%';
    $('#trace-them').textContent = Math.round(100 - you) + '%';
    const st = $('#trace-status');
    if (you >= 100) { st.textContent = '// SOURCE TRACED — enemy runner located & flatlined'; st.className = 'trace-status win'; ended = true; }
    else if (you <= 0) { st.textContent = '// YOU ARE TRACED — Netwatch inbound, disconnect NOW'; st.className = 'trace-status lose'; ended = true; }
    else { st.textContent = '// both sides probing — hold the line'; st.className = 'trace-status'; }
  }
  $('#trace-push').addEventListener('click', () => {
    if (ended) { you = 50; ended = false; }
    you = Math.min(100, you + 8); render();
    if (you >= 100) toast('success', 'TRACE COMPLETE', 'Enemy runner located. Sending them a gift.');
  });
  $('#trace-auto').addEventListener('click', function () {
    auto = !auto; this.textContent = 'Auto: ' + (auto ? 'ON' : 'OFF');
  });
  setInterval(() => {
    if (!auto || ended) return;
    you += (Math.random() - 0.52) * 3;      // enemy has slight edge — keep pushing
    you = Math.max(0, Math.min(100, you));
    render();
    if (you <= 0) toast('error', 'TRACED', 'Netwatch has your location. Bail out.');
  }, 700);
  render();
})();

/* ---------- ICE defense stack ---------- */
(function () {
  const stack = $('#icestack');
  if (!stack) return;
  const LAYERS = [
    ['WISP', 'TIER 1 · SENSOR'], ['HELLHOUND', 'TIER 2 · TRACER'],
    ['KILLER', 'TIER 3 · ATTACK'], ['RAVEN', 'TIER 3 · ATTACK'],
    ['BLACK ICE', 'TIER 4 · LETHAL'],
  ];
  let downCount = 0;
  function render() {
    stack.innerHTML = LAYERS.map((l, i) =>
      `<div class="ice-layer ${i < downCount ? 'down' : ''}" data-i="${i}">
        <span class="il-name">${l[0]}</span><span class="il-tier">${l[1]}</span></div>`).join('');
    const integrity = Math.round((1 - downCount / LAYERS.length) * 100);
    $('#ice-int').textContent = integrity + '%';
    $('#ice-int-bar').style.width = integrity + '%';
  }
  $('#ice-breach').addEventListener('click', () => {
    if (downCount >= LAYERS.length) { toast('success', 'WALL DOWN', 'ICE fully breached — vault is open.'); return; }
    const target = stack.querySelector(`.ice-layer[data-i="${LAYERS.length - 1 - downCount}"]`);
    target?.classList.add('breaching');
    setTimeout(() => {
      downCount++; render();
      if (downCount >= LAYERS.length) toast('success', 'WALL DOWN', 'All ICE layers breached. You are in.');
      else if (LAYERS.length - downCount === 1) toast('warning', 'BLACK ICE', 'One layer left — this one bites back.');
    }, 400);
  });
  $('#ice-reset').addEventListener('click', () => { downCount = 0; render(); });
  render();
})();

/* ---------- Quickhack console ---------- */
(function () {
  const grid = $('#qhgrid');
  if (!grid) return;
  const HACKS = [
    ['PING', 1, 2, ''], ['OVERHEAT', 3, 5, 'hot'], ['SHORT CIRCUIT', 4, 6, 'hot'],
    ['CONTAGION', 5, 8, 'hot'], ['REBOOT OPTICS', 3, 5, ''], ['SYSTEM RESET', 6, 12, 'hot'],
  ];
  let ram = 16;
  const MAX = 16;
  function renderRam() {
    $('#ram-cur').textContent = ram;
    const pct = (ram / MAX) * 100;
    const bar = $('#ram-bar');
    bar.style.width = pct + '%';
    bar.classList.toggle('rose', ram <= 4);
    grid.querySelectorAll('.qh').forEach((el, i) => {
      if (!el.classList.contains('cooling')) el.disabled = HACKS[i][1] > ram;
    });
  }
  grid.innerHTML = HACKS.map(([n, cost, cd, cls], i) =>
    `<button class="qh ${cls}" data-i="${i}"><span class="qh-name">${n}</span><span class="qh-cost">${cost} RAM · ${cd}s CD</span><span class="qh-cd">0</span></button>`).join('');
  grid.addEventListener('click', e => {
    const b = e.target.closest('.qh'); if (!b || b.disabled) return;
    const i = +b.dataset.i, [name, cost, cd, cls] = HACKS[i];
    if (ram < cost) return;
    ram -= cost; renderRam();
    $('#qh-hint').textContent = `// ${name} deployed — target ${cls ? 'taking damage' : 'affected'}`;
    $('#qh-hint').classList.toggle('hot', !!cls);
    if (window.combatPush) window.combatPush(cls ? 'atk' : 'sys', `Deployed <b>${name}</b> on target`);
    // cooldown
    b.classList.add('cooling'); b.disabled = true;
    const cdEl = b.querySelector('.qh-cd');
    let left = cd;
    const t0 = performance.now();
    (function tick(t) {
      const el = (t - t0) / 1000;
      left = Math.max(0, cd - el);
      cdEl.textContent = left.toFixed(1);
      b.style.setProperty('--cd', left / cd);
      if (left > 0) requestAnimationFrame(tick);
      else { b.classList.remove('cooling'); renderRam(); }
    })(t0);
    // slow RAM regen
  });
  setInterval(() => { if (ram < MAX) { ram = Math.min(MAX, ram + 1); renderRam(); } }, 1500);
  renderRam();
})();

/* ---------- Kill chain ---------- */
(function () {
  const kc = $('#killchain');
  if (!kc) return;
  const PHASES = ['RECON', 'WEAPONIZE', 'DELIVER', 'EXPLOIT', 'INSTALL', 'C2', 'ACTIONS'];
  let cur = 0;
  function render() {
    kc.innerHTML = PHASES.map((p, i) =>
      `<div class="kc-node ${i < cur ? 'done' : ''} ${i === cur ? 'on' : ''}"><span class="kc-dot"></span><span>${p}</span></div>`).join('');
    $('#kc-now').textContent = `PHASE ${Math.min(cur + 1, 7)} / 7 — ${PHASES[Math.min(cur, 6)]}`;
  }
  $('#kc-adv').addEventListener('click', () => {
    if (cur < PHASES.length - 1) { cur++; render(); }
    else { toast('success', 'OBJECTIVE MET', 'Full kill chain executed — payload delivered.'); }
    if (window.combatPush) window.combatPush('atk', `Kill chain → <b>${PHASES[Math.min(cur, 6)]}</b>`);
  });
  $('#kc-reset').addEventListener('click', () => { cur = 0; render(); });
  render();
})();

/* ---------- EW spectrum ---------- */
(function () {
  const spec = $('#spectrum');
  if (!spec) return;
  const N = 40;
  spec.innerHTML = Array.from({ length: N }, () => '<i></i>').join('');
  const bars = [...spec.children];
  let jammed = false;
  function frame() {
    bars.forEach((b, i) => {
      let h;
      if (jammed) h = 60 + Math.random() * 40;                    // noise floor high
      else h = 10 + Math.abs(Math.sin(i * .4 + Date.now() / 400)) * 45 + Math.random() * 15;
      b.style.height = h + '%';
    });
    if (!reduceMotion) requestAnimationFrame(frame);
  }
  frame();
  $('#jam-btn').addEventListener('click', function () {
    jammed = !jammed;
    spec.classList.toggle('jammed', jammed);
    this.textContent = jammed ? 'Disengage Jammer' : 'Engage Jammer';
    $('#spec-read').textContent = jammed ? 'JAMMING ACTIVE · ALL BANDS FLOODED' : 'BANDS CLEAR · 12 SIGNALS DETECTED';
    $('#spec-read').style.color = jammed ? 'var(--danger)' : '';
    if (window.combatPush) window.combatPush(jammed ? 'def' : 'sys', jammed ? 'EW jammer engaged — spectrum flooded' : 'Jammer disengaged');
  });
})();

/* ---------- Combat log ---------- */
(function () {
  const box = $('#combatlog');
  if (!box) return;
  const IC = { atk: '▸', def: '◂', crit: '✸', sys: '·' };
  window.combatPush = function (type, msg) {
    const row = document.createElement('div');
    row.className = 'cl ' + type;
    row.innerHTML = `<time>${new Date().toLocaleTimeString('en-GB')}</time><span class="ic">${IC[type]}</span><span class="m">${msg}</span>`;
    box.appendChild(row);
    while (box.children.length > 60) box.firstElementChild.remove();
    box.scrollTop = box.scrollHeight;
  };
  const AUTO = [
    ['atk', 'ICEPICK chips <b>BLACK ICE</b> for 14'],
    ['def', 'Enemy <b>KILLER</b> pings your position'],
    ['crit', 'CRITICAL — MASS VULN cascades across 3 nodes'],
    ['atk', 'RELAY-B reinforced · +20 integrity'],
    ['def', 'Netwatch trace +6% on your subnet'],
    ['sys', 'RAM defrag complete · +2 units'],
    ['atk', 'DATAMINE exfiltrates 1,204 eddies'],
    ['def', '<b>HELLHOUND</b> locks onto RELAY-A'],
    ['crit', 'CRITICAL — Black ICE feedback, fireteam takes damage'],
    ['sys', 'Proxy rerouted via Afterlife node'],
  ];
  ['sys', 'atk', 'def'].forEach((t, i) => combatPush(t, AUTO[i][1]));
  setInterval(() => {
    if (box.matches(':hover')) return;
    const [t, m] = AUTO[Math.floor(Math.random() * AUTO.length)];
    combatPush(t, m);
  }, 1800);
})();

/* ---------- Fireteam ---------- */
(function () {
  const ft = $('#fireteam');
  if (!ft) return;
  const TEAM = [
    ['V', 'NETRUNNER · LEAD', 88, 'ok'],
    ['RG', 'FIXER · OVERWATCH', 100, 'ok'],
    ['JD', 'TECHIE · SUPPORT', 54, 'hurt'],
    ['GO', 'SOLO · BREACH', 12, 'crit'],
  ];
  function render() {
    ft.innerHTML = TEAM.map(([av, role, hp, st]) =>
      `<div class="ft-unit ${st} ${hp <= 0 ? 'down' : ''}">
        <div class="ft-av">${av}</div>
        <div class="ft-info"><b>${role}</b><div class="ft-hp"><i style="width:${Math.max(0, hp)}%"></i></div></div>
        <div class="ft-badge">${hp <= 0 ? 'DOWN' : hp + '%'}</div>
      </div>`).join('');
  }
  render();
  // live HP drift
  setInterval(() => {
    TEAM.forEach(u => {
      u[2] = Math.max(0, Math.min(100, u[2] + (Math.random() - 0.45) * 10));
      u[3] = u[2] <= 0 ? 'down' : u[2] < 30 ? 'crit' : u[2] < 60 ? 'hurt' : 'ok';
    });
    render();
  }, 2200);
})();

/* ---------- Scoreboard ---------- */
(function () {
  const atkEl = $('#sc-atk'), defEl = $('#sc-def');
  if (!atkEl) return;
  let atk = 0, def = 0, round = 1, secs = 120;
  function render() {
    atkEl.textContent = atk; defEl.textContent = def;
    $('#sc-round').textContent = 'ROUND ' + round;
    $('#sc-timer').textContent = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
    const total = atk + def || 1;
    $('#sc-bar-fill').style.width = (atk / total) * 100 + '%';
  }
  setInterval(() => {
    secs--;
    if (Math.random() > .7) atk += Math.floor(Math.random() * 3);
    if (Math.random() > .72) def += Math.floor(Math.random() * 3);
    if (secs <= 0) { round++; secs = 120; toast('net', 'ROUND ' + round, `Score ${atk} – ${def}. New round begins.`); }
    render();
  }, 1000);
  render();
})();

/* ============================================================
   RED TEAM CO-OP KIT — shared operator model drives roster,
   claim board, cursors, voice, objectives, handoff, feed
   ============================================================ */
(function () {
  const oplist = $('#oplist');
  if (!oplist) return;

  // shared operator model
  const OPS = [
    { id: 'V',  name: 'V',        role: 'NETRUNNER · LEAD', you: true,  state: 'active', ping: 8,  target: 'FIREWALL' },
    { id: 'RG', name: 'ROGUE',    role: 'OVERWATCH',        you: false, state: 'active', ping: 22, target: '—' },
    { id: 'JD', name: 'JUDY',     role: 'ACCESS',           you: false, state: 'combat', ping: 41, target: 'ICE-WALL' },
    { id: 'PA', name: 'PANAM',    role: 'EXFIL',            you: false, state: 'idle',   ping: 33, target: '—' },
    { id: 'TK', name: 'TAKEMURA', role: 'BREACH',           you: false, state: 'active', ping: 17, target: 'PROXY' },
    { id: 'KW', name: 'KIWI',     role: 'RECON',            you: false, state: 'offline',ping: 0,  target: '—' },
  ];
  const byId = id => OPS.find(o => o.id === id);
  const teammates = () => OPS.filter(o => !o.you && o.state !== 'offline');

  /* ---- feed helper (defined early, used everywhere) ---- */
  const feed = $('#teamfeed');
  function teamPush(opId, action, crit) {
    const op = byId(opId);
    const row = document.createElement('div');
    row.className = 'tf ' + (op.you ? 'you ' : '') + (crit ? 'crit' : '');
    row.innerHTML = `<time>${new Date().toLocaleTimeString('en-GB')}</time><span class="who">${op.id}</span><span class="act">${action}</span>`;
    feed.appendChild(row);
    while (feed.children.length > 50) feed.firstElementChild.remove();
    feed.scrollTop = feed.scrollHeight;
  }

  /* ---- roster ---- */
  function renderRoster() {
    oplist.innerHTML = OPS.map(o => {
      const stateTxt = { active: 'ACTIVE', combat: 'IN COMBAT', idle: 'IDLE', offline: 'OFFLINE' }[o.state];
      return `<div class="op ${o.state} ${o.you ? 'you' : ''}" data-id="${o.id}">
        <div class="op-av">${o.id}<span class="pres"></span></div>
        <div class="op-info">
          <b>${o.name}</b>
          <div class="op-role">${o.role}</div>
          <div class="op-tgt">TGT: <b>${o.target}</b></div>
        </div>
        <div class="op-meta">
          <div class="op-state">${stateTxt}</div>
          <div class="op-ping ${o.ping > 35 ? 'hi' : ''}">${o.state === 'offline' ? '--' : o.ping + 'ms'}</div>
        </div>
      </div>`;
    }).join('');
    $('#rt-online').textContent = OPS.filter(o => o.state !== 'offline').length;
  }
  oplist.addEventListener('click', e => {
    const el = e.target.closest('.op'); if (!el) return;
    const o = byId(el.dataset.id);
    $('#claim-read').textContent = `${o.name} — ${o.role} · ${o.target !== '—' ? 'on ' + o.target : 'unassigned'}`;
  });
  renderRoster();
  // live ping + state drift
  setInterval(() => {
    OPS.forEach(o => {
      if (o.state === 'offline') return;
      o.ping = Math.max(5, Math.min(60, o.ping + Math.round((Math.random() - 0.5) * 10)));
    });
    renderRoster();
  }, 2600);
  // occasional presence changes
  setInterval(() => {
    const kiwi = byId('KW');
    if (Math.random() > .6) {
      kiwi.state = kiwi.state === 'offline' ? 'active' : 'offline';
      teamPush('KW', kiwi.state === 'offline' ? 'disconnected from the op' : 'joined the operation');
      renderRoster();
      updateHandoffOptions();
    }
  }, 12000);

  /* ---- shared objectives ---- */
  const objlist = $('#objlist');
  const OBJS = [
    { name: 'EXTRACT ARASAKA LEDGER', pct: 62, who: ['V', 'JD'] },
    { name: 'DISABLE ICE-WALL', pct: 34, who: ['TK', 'RG'] },
    { name: 'SECURE EXFIL ROUTE', pct: 88, who: ['PA'] },
  ];
  function renderObjs() {
    objlist.innerHTML = OBJS.map(o => `
      <div class="obj-item ${o.pct >= 100 ? 'done' : ''}">
        <div class="obj-top">
          <span class="obj-name">${o.name}</span>
          <span class="obj-contrib">${o.who.map(w => `<span>${w}</span>`).join('')}</span>
        </div>
        <div class="obj-track"><i style="width:${Math.min(100, o.pct)}%"></i></div>
        <div style="display:flex;justify-content:flex-end"><span class="obj-pct">${Math.min(100, Math.round(o.pct))}%</span></div>
      </div>`).join('');
  }
  renderObjs();
  setInterval(() => {
    const o = OBJS[Math.floor(Math.random() * OBJS.length)];
    if (o.pct < 100) {
      o.pct = Math.min(100, o.pct + Math.random() * 6);
      renderObjs();
      if (o.pct >= 100) teamPush(o.who[0], `completed objective <b>${o.name}</b>`, true);
    }
  }, 3000);

  /* ---- claim board ---- */
  const board = $('#claimboard');
  const TARGETS = ['FIREWALL', 'ICE-WALL', 'DATA-VAULT', 'PROXY', 'SUBSTATION', 'RELAY-A', 'RELAY-B', 'JUNCTION'];
  // owner: null | 'V' (you) | other id ; contested flag
  const claims = {};
  TARGETS.forEach((t, i) => claims[t] = { owner: i === 0 ? 'JD' : i === 3 ? 'TK' : null, contested: false });
  let pendingConflict = null;
  function renderBoard() {
    board.innerHTML = TARGETS.map(t => {
      const c = claims[t];
      const mine = c.owner === 'V';
      const cls = c.contested ? 'contested' : mine ? 'mine claimed' : c.owner ? 'theirs claimed' : '';
      const status = c.contested ? 'CONTESTED' : mine ? 'CLAIMED — YOU' : c.owner ? 'CLAIMED — ' + byId(c.owner).name : 'UNCLAIMED';
      return `<button class="claim ${cls}" data-t="${t}">
        <span class="cl-name">${t}</span>
        <span class="cl-status">${status}</span>
        ${c.owner ? `<span class="cl-owner">${c.owner}</span>` : ''}
      </button>`;
    }).join('');
  }
  board.addEventListener('click', e => {
    const b = e.target.closest('.claim'); if (!b) return;
    const t = b.dataset.t, c = claims[t];
    if (c.owner === 'V') {                       // release own claim
      c.owner = null; c.contested = false;
      teamPush('V', `released <b>${t}</b>`);
      byId('V').target = OPS.filter(o => o.you)[0].target === t ? '—' : byId('V').target;
    } else if (c.owner && c.owner !== 'V') {      // conflict — teammate holds it
      pendingConflict = t;
      $('#conflict-msg').textContent = `${byId(c.owner).name} already holds ${t}`;
      $('#claim-conflict').hidden = false;
      return;
    } else {                                      // claim free target
      c.owner = 'V'; c.contested = false;
      byId('V').target = t;
      teamPush('V', `claimed <b>${t}</b>`);
    }
    renderBoard(); renderRoster();
  });
  $('#conflict-override').addEventListener('click', () => {
    const t = pendingConflict; if (!t) return;
    claims[t].contested = true;
    teamPush('V', `disputes <b>${t}</b> — CONTESTED`, true);
    $('#claim-conflict').hidden = true;
    renderBoard();
    setTimeout(() => {                            // resolve contest
      claims[t].owner = 'V'; claims[t].contested = false;
      byId('V').target = t;
      teamPush('V', `won contest for <b>${t}</b>`);
      renderBoard(); renderRoster();
    }, 2600);
    pendingConflict = null;
  });
  $('#conflict-cancel').addEventListener('click', () => { $('#claim-conflict').hidden = true; pendingConflict = null; });
  renderBoard();
  // teammates claim/release on their own
  setInterval(() => {
    const free = TARGETS.filter(t => !claims[t].owner);
    const theirs = TARGETS.filter(t => claims[t].owner && claims[t].owner !== 'V');
    if (Math.random() > .5 && free.length) {
      const t = free[Math.floor(Math.random() * free.length)];
      const op = teammates()[Math.floor(Math.random() * teammates().length)];
      claims[t].owner = op.id; op.target = t;
      teamPush(op.id, `claimed <b>${t}</b>`);
    } else if (theirs.length) {
      const t = theirs[Math.floor(Math.random() * theirs.length)];
      const owner = claims[t].owner;
      claims[t].owner = null;
      const op = byId(owner); if (op) op.target = '—';
      teamPush(owner, `released <b>${t}</b>`);
    }
    renderBoard(); renderRoster();
  }, 4500);

  /* ---- tactical canvas: shared cursors + markers ---- */
  const canvas = $('#cocanvas'), cursorsBox = $('#cc-cursors'), markersBox = $('#cc-markers');
  const CURSOR_SVG = '<svg width="14" height="14" viewBox="0 0 14 14" fill="var(--text)"><path d="M0 0 L0 11 L3 8 L5.5 13 L7.5 12 L5 7 L9 7 Z"/></svg>';
  // self cursor
  const selfCur = document.createElement('div');
  selfCur.className = 'cc-cursor self';
  selfCur.innerHTML = CURSOR_SVG.replace('var(--text)', 'var(--danger)') + '<span class="cc-tag">V · YOU</span>';
  cursorsBox.appendChild(selfCur);
  canvas.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect();
    selfCur.style.transform = `translate(${e.clientX - r.left}px, ${e.clientY - r.top}px)`;
  });
  canvas.addEventListener('dblclick', e => {
    const r = canvas.getBoundingClientRect();
    dropMarker((e.clientX - r.left), (e.clientY - r.top), 'V');
    teamPush('V', 'dropped a marker on the shared canvas');
  });
  function dropMarker(x, y, who) {
    const m = document.createElement('div');
    m.className = 'cc-marker';
    m.style.left = x + 'px'; m.style.top = y + 'px';
    m.innerHTML = `<span class="mk-tag">${who}</span>`;
    markersBox.appendChild(m);
    setTimeout(() => m.remove(), 5000);
  }
  // simulated teammate cursors
  const simCursors = teammates().slice(0, 4).map(op => {
    const el = document.createElement('div');
    el.className = 'cc-cursor';
    el.innerHTML = CURSOR_SVG + `<span class="cc-tag">${op.id}</span>`;
    cursorsBox.appendChild(el);
    const w = canvas.clientWidth || 400, h = canvas.clientHeight || 300;
    return { el, op, x: Math.random() * w, y: Math.random() * h, tx: Math.random() * w, ty: Math.random() * h };
  });
  function animCursors() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    simCursors.forEach(c => {
      c.x += (c.tx - c.x) * .04; c.y += (c.ty - c.y) * .04;
      if (Math.hypot(c.tx - c.x, c.ty - c.y) < 8) { c.tx = Math.random() * w; c.ty = Math.random() * h; }
      c.el.style.transform = `translate(${c.x}px, ${c.y}px)`;
    });
    if (!reduceMotion) requestAnimationFrame(animCursors);
  }
  animCursors();
  $('#cc-hint').textContent = `◆ SHARED VIEW · ${simCursors.length} TEAMMATES CONNECTED`;
  // teammates drop markers occasionally
  setInterval(() => {
    if (!simCursors.length) return;
    const c = simCursors[Math.floor(Math.random() * simCursors.length)];
    dropMarker(c.x, c.y, c.op.id);
  }, 5000);

  /* ---- voice comms ---- */
  const vgrid = $('#voicegrid');
  let mutedAll = false;
  function renderVoice() {
    vgrid.innerHTML = OPS.filter(o => o.state !== 'offline').map(o => `
      <div class="vtile ${o.you ? 'you' : ''}" data-id="${o.id}">
        <div class="vt-av">${o.id}</div>
        <div class="vt-name">${o.name}</div>
        <div class="vt-bars"><i></i><i></i><i></i><i></i></div>
      </div>`).join('');
  }
  renderVoice();
  vgrid.addEventListener('click', e => {
    const tile = e.target.closest('.vtile'); if (!tile) return;
    if (tile.classList.contains('you')) return;
    tile.classList.toggle('muted');
  });
  // random teammates speak
  setInterval(() => {
    if (mutedAll) return;
    $$('.vtile:not(.you):not(.muted)', vgrid).forEach(t => {
      if (Math.random() > .78) t.classList.add('speaking');
      else if (Math.random() > .5) t.classList.remove('speaking');
    });
  }, 900);
  // push to talk
  const ptt = $('#ptt-btn'), youTile = () => $('.vtile.you', vgrid);
  const talkOn = () => youTile()?.classList.add('speaking');
  const talkOff = () => youTile()?.classList.remove('speaking');
  ptt.addEventListener('pointerdown', talkOn);
  ptt.addEventListener('pointerup', talkOff);
  ptt.addEventListener('pointerleave', talkOff);
  document.addEventListener('keydown', e => {
    if (e.code === 'Space' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) { e.preventDefault(); talkOn(); }
  });
  document.addEventListener('keyup', e => { if (e.code === 'Space') talkOff(); });
  $('#mute-all').addEventListener('change', e => {
    mutedAll = e.target.checked;
    $$('.vtile:not(.you)', vgrid).forEach(t => t.classList.toggle('muted', mutedAll));
    if (mutedAll) $$('.vtile', vgrid).forEach(t => t.classList.remove('speaking'));
  });

  /* ---- session handoff ---- */
  const sel = $('#handoff-sel');
  function updateHandoffOptions() {
    sel.innerHTML = OPS.filter(o => !o.you && o.state !== 'offline')
      .map(o => `<option value="${o.id}">${o.name} — ${o.role}</option>`).join('');
  }
  updateHandoffOptions();
  $('#handoff-btn').addEventListener('click', () => {
    const op = byId(sel.value); if (!op) return;
    teamPush('V', `handed off active session to <b>${op.name}</b>`, true);
    toast('warning', 'SESSION HANDED OFF', `${op.name} now controls your daemons and target lock.`);
  });

  /* ---- ambient team activity ---- */
  const ACTS = [
    ['RG', 'pinging perimeter nodes for weak ICE'],
    ['JD', 'uploading MASS VULN to <b>ICE-WALL</b>', true],
    ['TK', 'breaching <b>PROXY</b> — 2 layers down'],
    ['PA', 'staging exfil route via badlands relay'],
    ['RG', 'flags Netwatch probe on subnet-7', true],
    ['JD', 'extracted a shard — 4.2K eddies'],
    ['TK', 'requesting overwatch on <b>JUNCTION</b>'],
  ];
  teamPush('RG', 'joined · overwatch established');
  teamPush('V', 'operation started — 5 operators synced');
  setInterval(() => {
    if (feed.matches(':hover')) return;
    const [id, act, crit] = ACTS[Math.floor(Math.random() * ACTS.length)];
    if (byId(id).state !== 'offline') teamPush(id, act, crit);
  }, 2400);
})();
