window.FIGS = window.FIGS || [];

/* Fig. 6 — what pulls the ink out. Drag the point across the paper: a line follows,
   and a lens opens on the paper's fibres drinking the ink up. */
(function () {
  window.FIGS.push({
    vb: '0 0 720 860',
    q: 'What pulls the ink out of the pen?',
    say: 'Draw a line.',
    idea: 'Paper is a mat of fibres. The ink clings to them and pulls itself along, and the pen only has to keep up.',

    art() {
      return svg(`
<style>
  #f6-lens{opacity:0;transition:opacity 560ms var(--ease) 260ms}
  #f6-lens.on{opacity:1}
  #f6-line{stroke:var(--ink-soft);stroke-width:6;stroke-linecap:round}
  #f6-wick{stroke:var(--ink-soft);stroke-width:8;stroke-linecap:round;fill:none;
          stroke-dasharray:260;stroke-dashoffset:260;transition:stroke-dashoffset 1200ms var(--ease) 420ms}
  #f6-lens.on #f6-wick{stroke-dashoffset:0}
  #f6-labels .lead{opacity:0;transition:opacity 460ms var(--ease) 900ms}
  #f6-labels.on .lead{opacity:1}
</style>

<defs>
  <clipPath id="f6-clip"><circle cx="516" cy="258" r="118"/></clipPath>
</defs>

<!-- paper, a sheet in slight perspective -->
<path d="M96,632 L624,632 L692,796 L28,796 Z" fill="var(--paper-hi)"/>
<path class="ln hair" d="M96,632 L624,632" opacity=".9"/>
<g opacity=".28">
  <path class="ln hair" d="M112,662 L608,664"/>
  <path class="ln hair" d="M92,716 L628,712"/>
  <path class="ln hair" d="M60,772 L660,770"/>
  <path class="ln hair" d="M186,636 L154,792"/>
  <path class="ln hair" d="M338,634 L326,794"/>
  <path class="ln hair" d="M492,634 L506,794"/>
  <path class="ln hair" d="M604,636 L640,792"/>
</g>
<path class="ln" d="M96,632 L624,632"/>
<path class="ln" d="M28,796 L692,796"/>


<!-- the line the reader draws -->
<line id="f6-line" x1="272" y1="700" x2="272" y2="700"/>

<!-- the front of the pen, point on the paper -->
<g transform="translate(268,700) rotate(-35)">
  <rect class="ln fill-metal2" x="146" y="-38" width="120" height="76" rx="8"/>
  <rect class="ln fill-metal" x="266" y="-46" width="230" height="92" rx="14"/>
  <path class="ln hero fill-paper" d="${nibPath(0, 0, 150, 35)}"/>
  <line class="ln" x1="12" y1="0" x2="104" y2="0"/>
  <circle class="ln" cx="112" cy="0" r="8" fill="var(--paper)"/>
</g>

<!-- lens: the fibres drinking -->
<g id="f6-lens">
  <circle cx="516" cy="258" r="118" fill="var(--paper)"/>
  <g clip-path="url(#f6-clip)">
    <!-- strands one way: few and thick, so the lens reads as a closer look -->
    <path class="ln" d="M392,186 L644,176"/>
    <path class="ln" d="M388,256 L648,250"/>
    <path class="ln" d="M384,326 L652,326"/>
    <!-- strands across them -->
    <path class="ln" d="M452,148 L438,368"/>
    <path class="ln" d="M536,144 L544,370"/>
    <path class="ln" d="M614,142 L638,364"/>
    <!-- the ink running along one strand -->
    <path id="f6-wick" d="M390,256 L648,250"/>
  </g>
  <circle cx="516" cy="258" r="118" class="ln thin" fill="none"/>
  <line class="leader" x1="304" y1="622" x2="424" y2="332"/>
  <circle class="leader-dot" cx="304" cy="622" r="2.4"/>
</g>

<g id="f6-labels">
  ${leader(612, 748, 660, 754, 660, 768, 'paper', 'middle')}
  ${leader(516, 258, 596, 118, 596, 104, 'fibres', 'middle')}
</g>

<g id="f6-cue" class="cue" role="button" tabindex="0" aria-label="Draw a line on the paper">
  <rect class="hit" x="146" y="628" width="140" height="130" rx="10"/>
  ${cueRing(270, 700, 40)}
</g>
`, '2 66 725 756');
    },

    bind(root, done) {
      const cue = root.querySelector('#f6-cue');
      const hit = root.querySelector('#f6-cue .hit');
      const line = root.querySelector('#f6-line');
      const svgEl = root.querySelector('svg');
      const scale = () => svgEl.getBoundingClientRect().width / 720;
      let down = false, x0 = 0, len = 0, fired = false;

      const toUnits = (clientX) => (clientX - svgEl.getBoundingClientRect().left) / scale();

      const fire = () => {
        if (fired) return; fired = true;
        cue.style.transition = 'opacity 300ms'; cue.style.opacity = '0'; cue.style.pointerEvents = 'none';
        root.querySelector('#f6-lens').classList.add('on');
        root.querySelector('#f6-labels').classList.add('on');
        setTimeout(done, 1200);
      };

      const start = (e) => { down = true; x0 = toUnits(e.clientX); len = 0; e.preventDefault(); };
      const move = (e) => {
        if (!down) return;
        len = Math.max(0, Math.min(300, toUnits(e.clientX) - x0));
        line.setAttribute('x2', 272 + len);
        line.setAttribute('y1', 700); line.setAttribute('y2', 700);
      };
      const end = () => {
        if (!down) return; down = false;
        if (len > 90) fire();
        else { line.setAttribute('x2', 272); }
      };

      hit.addEventListener('pointerdown', start);
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', end);
      hit.addEventListener('click', () => { if (len > 90) fire(); });
      cue.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          line.setAttribute('x2', 520); line.setAttribute('y1', 700); line.setAttribute('y2', 700);
          fire();
        }
      });
    }
  });
})();
