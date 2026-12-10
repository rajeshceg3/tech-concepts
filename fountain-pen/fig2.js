window.FIGS = window.FIGS || [];

/* Fig. 2 — filling. The pen stands in the bottle; pull the plunger up and the ink climbs in. */
(function () {
  const PISTON_TOP = 196, INK_BOT = 408;

  window.FIGS.push({
    vb: '0 0 720 620',
    q: 'How did the ink get in there?',
    say: 'Pull the plunger up.',
    idea: 'You made an empty space. The air outside pushed the ink in to fill it.',

    art() {
      return svg(`
<style>
  #f3-bottle{transition:opacity 700ms var(--ease)}
  #f3-bottle.off{opacity:.3}
  #f3-labels .lead{opacity:0;transition:opacity 500ms var(--ease) 260ms}
  #f3-labels.on .lead{opacity:1}
  #f3-drag{opacity:0;transition:opacity 500ms var(--ease) 200ms}
  #f3-drag.on{opacity:1}
</style>

<defs>
  <clipPath id="f3-clip">
    <path d="M254,486 q0,-26 22,-34 l34,-10 v-32 h46 v32 l34,10 q22,8 22,34 v88 q0,26 -26,26 h-106 q-26,0 -26,-26 Z"/>
  </clipPath>
</defs>

<!-- bottle of ink -->
<g id="f3-bottle">
  <path class="ln fill-paper" d="M248,470 q0,-26 22,-34 l56,-16 v-20 h68 v20 l56,16 q22,8 22,34 v96 q0,26 -26,26 h-172 q-26,0 -26,-26 Z"/>
  <g clip-path="url(#f3-clip)">
    <rect class="fill-ink" x="248" y="486" width="224" height="120"/>
    <line class="ln hair" x1="248" y1="486" x2="472" y2="486"/>
  </g>
  <line class="ln thin" x1="326" y1="470" x2="326" y2="406"/>
  <line class="ln thin" x1="394" y1="470" x2="394" y2="406"/>
</g>

<!-- pen, standing in the ink -->
<rect class="ln fill-metal" x="326" y="150" width="68" height="276" rx="10"/>
<rect class="ln thin fill-paper" x="334" y="160" width="52" height="256" rx="6"/>
<rect id="f3-ink" class="fill-ink" x="338" y="${INK_BOT}" width="44" height="0" rx="2"/>
<rect id="f3-piston" class="ln thin fill-paper" x="338" y="${PISTON_TOP}" width="44" height="15" rx="2"/>
<rect id="f3-rod" class="ln thin fill-metal" x="355" y="134" width="10" height="${PISTON_TOP - 134}"/>
<rect class="ln thin fill-metal2" x="338" y="104" width="44" height="30" rx="7"/>

<rect class="ln fill-metal" x="330" y="424" width="60" height="34" rx="5"/>
<g transform="translate(360,524) rotate(-90)">
  ${nibPath(0, 0, 66, 24)}
  <line class="ln" x1="4" y1="0" x2="46" y2="0"/>
  <circle class="ln" cx="52" cy="0" r="5" fill="var(--paper)"/>
</g>

<g id="f3-cue" class="cue" role="button" tabindex="0" aria-label="Pull the plunger up">
  <rect class="hit" x="312" y="86" width="96" height="92" rx="10"/>
  ${cueRing(360, 119, 34)}
</g>

<g id="f3-labels">
  ${leader(390, 119, 496, 110, 508, 106, 'plunger', 'start')}
  ${leader(384, 300, 496, 300, 508, 296, 'ink', 'start')}
</g>
`, '204 84 412 540');
    },

    bind(root, done) {
      const cue = root.querySelector('#f3-cue');
      const piston = root.querySelector('#f3-piston');
      const ink = root.querySelector('#f3-ink');
      const rod = root.querySelector('#f3-rod');
      const bottle = root.querySelector('#f3-bottle');
      const labels = root.querySelector('#f3-labels');
      let p = 0, dragging = false, startY = 0, finished = false;

      const setP = (v) => {
        p = Math.max(0, Math.min(1, v));
        const top = PISTON_TOP - (PISTON_TOP - 156) * p;
        const inkTop = INK_BOT - (INK_BOT - 170) * p;
        piston.setAttribute('y', top);
        rod.setAttribute('height', Math.max(0, top - 134));
        ink.setAttribute('y', inkTop);
        ink.setAttribute('height', Math.max(0, INK_BOT - inkTop));
      };

      const finish = () => {
        if (finished) return;
        finished = true;
        cue.style.opacity = '0'; cue.style.pointerEvents = 'none';
        const ease = '520ms cubic-bezier(.22,.72,.16,1)';
        ink.style.transition = 'y ' + ease + ', height ' + ease;
        piston.style.transition = 'y ' + ease;
        rod.style.transition = 'height ' + ease;
        setP(1);
        bottle.classList.add('off');
        labels.classList.add('on');
        setTimeout(done, 640);
      };

      cue.addEventListener('pointerdown', (e) => {
        if (finished) return;
        dragging = true; startY = e.clientY;
        try { cue.setPointerCapture(e.pointerId); } catch (_) {}
      });
      window.addEventListener('pointermove', (e) => {
        if (!dragging || finished) return;
        setP((startY - e.clientY) / 110);
      });
      window.addEventListener('pointerup', () => {
        if (!dragging || finished) return;
        dragging = false;
        if (p > 0.5) finish();
        else setP(0);
      });
      cue.addEventListener('click', () => { if (!finished && p < 0.05) finish(); });
      cue.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); finish(); }
      });
    }
  });
})();
