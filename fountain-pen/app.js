/* How a fountain pen works — figure engine.
   One figure on screen. One thing to do. The drawing is the control. */

const FIGS = window.FIGS || [];

const $ = (s) => document.querySelector(s);
const stage = $('#stage'), rail = $('#rail'), qEl = $('#q'), sayEl = $('#say'),
      ideaEl = $('#idea'), figEl = $('#fig'), nextBtn = $('#next'), backBtn = $('#back'),
      againLink = $('#again'), closeEl = $('#close');

let at = 0, solved = false;

/* ---------- shared svg defs ---------- */
const DEFS = `
<defs>
  <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <rect width="6" height="6" fill="#F2EADA"/>
    <line x1="0" y1="0" x2="0" y2="6" class="hatchline"/>
  </pattern>
  <pattern id="hatch2" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
    <rect width="5" height="5" fill="#F2EADA"/>
    <line x1="0" y1="0" x2="0" y2="5" class="hatchline2"/>
  </pattern>
</defs>`;

/* ---------- small drawing helpers ---------- */
const svg = (inner, vb = '0 0 1000 700') =>
  `<svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet" role="img">${DEFS}${inner}</svg>`;

/* place a drawing along an axis: local (u along the pen, v across it) -> scene x,y */
function axis(cx, cy, deg) {
  const A = deg * Math.PI / 180, co = Math.cos(A), si = Math.sin(A);
  return {
    tf: `translate(${cx},${cy}) rotate(${-deg})`,
    P: (u, v = 0) => [cx + u * co + v * si, cy - u * si + v * co]
  };
}

/* a nib: tip at (x,y) pointing left, base at x+len */
function nibPath(x, y, len, halfH) {
  const s = x + len * .40;           // shoulders: full width from here back
  return `M${x},${y}
          C${x + len * .10},${y - halfH * .26} ${x + len * .26},${y - halfH * .74} ${s},${y - halfH}
          L${x + len},${y - halfH} L${x + len},${y + halfH}
          L${s},${y + halfH}
          C${x + len * .26},${y + halfH * .74} ${x + len * .10},${y + halfH * .26} ${x},${y} Z`;
}

/* comb of fins under a feed block */
function comb(x, y, w, h, teeth) {
  const bot = y + h;
  const d = `M${x},${y} L${x + w},${y} L${x + w},${bot - 3} Q${x + w * .5},${bot + 5} ${x},${bot - 3} Z`;
  let fins = '';
  const step = w / teeth;
  for (let i = 1; i < teeth; i++) {
    const tx = x + step * i;
    const yb = bot - 3 + 4 * Math.sin(Math.PI * (tx - x) / w);
    fins += `<path class="ln hair" d="M${tx},${y + 6} L${tx},${yb}"/>`;
  }
  return `<path class="ln fill-paper" d="${d}"/><path class="ln hair" d="M${x + 3},${y + 6} L${x + w - 3},${y + 6}"/>${fins}`;
}

/* leader line + dot + label */
function leader(x1, y1, x2, y2, tx, ty, text, anchor = 'start', cls = '') {
  return `<g class="lead ${cls}">
    <line class="leader" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>
    <circle class="leader-dot" cx="${x1}" cy="${y1}" r="2.2"/>
    <text class="lbl" x="${tx}" y="${ty}" text-anchor="${anchor}">${text}</text>
  </g>`;
}

/* breathing gold ring on the thing to press */
function cueRing(cx, cy, r) {
  return `<circle class="ring" cx="${cx}" cy="${cy}" r="${r}"/>` +
         `<circle class="ring r2" cx="${cx}" cy="${cy}" r="${r * 1.5}"/>`;
}

/* keep plate labels at a readable size whatever the drawing's scale */
function sizeLabels(root) {
  const el = root.querySelector('svg');
  if (!el) return;
  const box = el.getBoundingClientRect();
  const vb = el.viewBox.baseVal;
  const w = vb.width || 1000, h = vb.height || 1000;
  /* how many screen px one drawing unit becomes: preserveAspectRatio fits the
     whole viewBox inside the stage, so the smaller of the two ratios wins */
  const scale = Math.min(box.width / w, box.height / h) || 1;
  const px = window.innerWidth < 380 ? 10.5 : window.innerWidth < 620 ? 11.5 : 13;
  el.style.setProperty('--lbl', (px / scale) + 'px');
}
window.addEventListener('resize', () => {
  const el = stage.querySelector('svg');
  if (el) sizeLabels(stage);
});

/* ---------- render ---------- */
function render(i, dir = 1) {
  at = i; solved = false;
  const f = FIGS[i];
  stage.innerHTML = `<div class="scene in">${f.art()}</div>`;
  const root = stage.firstElementChild;

  if (f.vb) {
    const [,, w, h] = f.vb.split(/\s+/).map(Number);
    stage.style.aspectRatio = w + ' / ' + h;
  }
  sizeLabels(root);
  figEl.textContent = 'Fig. ' + (i + 1);
  qEl.textContent = f.q;
  sayEl.textContent = f.say;
  sayEl.classList.remove('off');
  ideaEl.classList.remove('on');
  ideaEl.textContent = '';
  closeEl.hidden = true;
  nextBtn.hidden = true;
  againLink.hidden = true;
  backBtn.hidden = i === 0;

  rail.innerHTML = FIGS.map((_, k) =>
    `<i class="${k < i ? 'done' : k === i ? 'now' : ''}"></i>`).join('');

  if (f.bind) f.bind(root, () => {
    if (solved) return;
    solved = true;
    sayEl.classList.add('off');
    ideaEl.textContent = f.idea;
    ideaEl.classList.add('on');
    if (f.ends) {
      nextBtn.hidden = true;
      againLink.hidden = false;
      closeEl.hidden = false;
    } else {
      nextBtn.textContent = 'Next figure';
      nextBtn.hidden = false;
      againLink.hidden = true;
    }
    /* the caption grows when the idea lands: re-measure the label size against
       the space the drawing actually has now */
    requestAnimationFrame(() => sizeLabels(root));
    setTimeout(() => sizeLabels(root), 260);
  });
}

nextBtn.addEventListener('click', () => { if (at < FIGS.length - 1) render(at + 1); });
againLink.addEventListener('click', () => render(0));
backBtn.addEventListener('click', () => { if (at > 0) render(at - 1); });

/* keyboard: arrows step once the step is solved */
window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' && !nextBtn.hidden) nextBtn.click();
  if (e.key === 'ArrowLeft' && !backBtn.hidden) backBtn.click();
});

/* ---------- the whole-pen anchor: the rail opens the overview from any plate ---------- */
const anchor = $('#anchor'), anchorArt = $('#anchorArt');
$('#rail').addEventListener('click', () => {
  if (!anchorArt.firstChild) {
    anchorArt.innerHTML = FIGS[FIGS.length - 1].art();
    anchorArt.querySelectorAll('.seg').forEach((s) => s.classList.add('on'));
    anchorArt.querySelectorAll('#f9-marks .m').forEach((m) => m.classList.add('on'));
    anchorArt.querySelectorAll('.ringset').forEach((g) => g.classList.remove('now'));
    anchorArt.querySelectorAll('.hit').forEach((h) => { h.style.pointerEvents = 'none'; });
  }
  anchor.hidden = false;
  $('#anchorClose').focus();
});
$('#anchorClose').addEventListener('click', () => { anchor.hidden = true; $('#rail').focus(); });
anchor.addEventListener('click', (e) => { if (e.target === anchor) anchor.hidden = true; });
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !anchor.hidden) { anchor.hidden = true; $('#rail').focus(); }
});

/* ---------- about ---------- */
const sheet = $('#sheet');
$('#aboutLink').addEventListener('click', (e) => {
  e.preventDefault(); sheet.hidden = false; $('#sheetClose').focus();
});
$('#sheetClose').addEventListener('click', () => { sheet.hidden = true; $('#aboutLink').focus(); });
sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.hidden = true; });
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !sheet.hidden) { sheet.hidden = true; $('#aboutLink').focus(); }
});

/* ---------- go ---------- */
window.addEventListener('DOMContentLoaded', () => {
  if (!FIGS.length) { stage.innerHTML = '<p style="font:16px serif">No figures loaded.</p>'; return; }
  render(0);
});
if (document.readyState !== 'loading' && FIGS.length) render(0);
