window.FIGS = window.FIGS || [];

/* Fig. 3 — the front end, cut open and laid across the plate. Tap the nib:
   the ink path lights from the barrel, down the feed's channel, along the slit to the tip. */
(function () {
  window.FIGS.push({
    vb: '0 0 720 620',
    q: 'How does it get down to the point?',
    say: 'Open the front of the pen.',
    idea: 'Down the channel cut in the feed, then along the slit between the tines.',

    art() {
      const ax = axis(360, 300, 30);
      const [nx, ny] = ax.P(-250, -22);    // nib, upper face
      const [sx, sy] = ax.P(-300, 0);      // slit, near the tip
      const [hx, hy] = ax.P(-132, -10);    // breather hole
      const [fx, fy] = ax.P(-40, 52);      // feed, underside
      const nib = nibPath(-300, 0, 240, 30);
      let fins = '';
      for (let u = -160; u < 22; u += 22) {
        const yb = 56 - 6 * Math.sin(Math.PI * (u + 170) / 200);
        fins += `<path class="ln hair" d="M${u},12 L${u},${yb}"/>`;
      }
      return svg(`
<style>
  #f2-open{opacity:0;transition:opacity 460ms var(--ease)}
  #f2-open.on{opacity:1}
  #f2-path{stroke-dasharray:900;stroke-dashoffset:900;transition:stroke-dashoffset 1200ms var(--ease) 100ms}
  #f2-path.on{stroke-dashoffset:0}
  #f2-labels .lead{opacity:0;transform:translateY(5px);transition:opacity 440ms var(--ease),transform 440ms var(--ease)}
  #f2-labels.on .lead{opacity:1;transform:none}
  #f2-labels.on .lead:nth-child(2){transition-delay:90ms}
  #f2-labels.on .lead:nth-child(3){transition-delay:180ms}
  #f2-labels.on .lead:nth-child(4){transition-delay:270ms}
</style>

<g transform="${ax.tf}">
  <!-- barrel, cut across -->
  <rect class="ln fill-metal" x="170" y="-40" width="160" height="80" rx="10"/>
  <rect class="ln thin fill-paper" x="182" y="-28" width="136" height="56" rx="6"/>
  <rect class="fill-ink" x="182" y="-6" width="136" height="34" rx="3"/>

  <!-- section -->
  <rect class="ln fill-metal" x="30" y="-34" width="140" height="68" rx="7"/>
  <line class="ln hair" x1="34" y1="-24" x2="166" y2="-24"/>

  <!-- feed: curved channel with fins -->
  <path class="ln fill-paper" d="M-170,2 L30,2 L30,44 Q-70,64 -170,44 Z"/>
  <line class="ln hair" x1="-166" y1="12" x2="26" y2="12"/>
  ${fins}

  <!-- the cut: grooves inside the feed, revealed on tap -->
  <g id="f2-open">
    <rect class="dim" x="-164" y="-4" width="190" height="56" rx="5"/>
    <path class="gd thin" d="M26,18 L-150,18" stroke-width="4" opacity=".3"/>
    <line class="ln hair" x1="26" y1="38" x2="-96" y2="38"/>
    <path class="ln hair" d="M-132,8 L-132,38"/>
    <path class="ln hair" d="M-96,38 L-96,52"/>
  </g>

  <!-- the path the ink takes -->
  <path id="f2-path" class="gd hero" d="M330,0 L34,18 L-150,18 L-150,0 L-296,0"/>

  <!-- nib -->
  <path class="ln hero fill-paper" d="${nib}"/>
  <line class="ln" x1="-294" y1="0" x2="-140" y2="0"/>
  <circle class="ln" cx="-132" cy="0" r="8" fill="var(--paper)"/>
  <circle class="ln thin" cx="-299" cy="0" r="3.4" fill="var(--paper)"/>
</g>

<g id="f2-cue" class="cue" role="button" tabindex="0" aria-label="Open the front of the pen">
  ${(() => { const [qx, qy] = ax.P(-200, 0); return `<circle class="hit" cx="${qx}" cy="${qy}" r="150"/>${cueRing(qx, qy, 62)}`; })()}
</g>

<g id="f2-labels">
  ${leader(nx, ny, 96, 96, 82, 78, 'nib', 'start')}
  ${leader(sx, sy, 74, 236, 60, 218, 'slit', 'start')}
  ${leader(hx, hy, 470, 60, 470, 44, 'breather hole', 'middle')}
  ${leader(fx, fy, 560, 470, 560, 490, 'feed', 'middle')}
</g>
`, '11 11 688 565');
    },

    bind(root, done) {
      const cue = root.querySelector('#f2-cue');
      let fired = false;
      const fire = () => {
        if (fired) return; fired = true;
        cue.style.transition = 'opacity 300ms'; cue.style.opacity = '0'; cue.style.pointerEvents = 'none';
        root.querySelector('#f2-open').classList.add('on');
        root.querySelector('#f2-path').classList.add('on');
        root.querySelector('#f2-labels').classList.add('on');
        setTimeout(done, 950);
      };
      cue.addEventListener('click', fire);
      cue.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fire(); }
      });
    }
  });
})();
