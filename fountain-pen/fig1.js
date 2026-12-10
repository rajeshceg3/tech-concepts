window.FIGS = window.FIGS || [];

/* Fig. 1 — the pen, cut open, still capped, laid across the plate at an angle.
   Tap the cap: it lifts away and the ink sits in the barrel. */
(function () {
  const A = 32 * Math.PI / 180, CO = Math.cos(A), SI = Math.sin(A);
  const CX = 390, CY = 330;
  const P = (u, v = 0) => [CX + u * CO + v * SI, CY - u * SI + v * CO];

  window.FIGS.push({
    vb: '0 0 780 640',
    q: 'Where does the ink wait?',
    say: 'Take the cap off.',
    idea: 'Up in the barrel, above the nib. Nothing pumps it down from there: the barrel holds it and the feed lets it out.',

    art() {
      const nib = nibPath(-360, 0, 165, 20);
      const [bx, by] = P(350, 0);      // barrel, upper edge point
      const [ix, iy] = P(250, 12);     // ink column, at its far end
      return svg(`
<style>
  #f1-cap{transition:transform 640ms var(--ease),opacity 640ms var(--ease)}
  #f1-cap.gone{transform:translate(310px,239px) rotate(-8deg);opacity:.95;pointer-events:none}
  #f1-ink{opacity:.16;transition:opacity 760ms var(--ease) 160ms}
  #f1-labels .lead{opacity:0;transition:opacity 560ms var(--ease) 300ms}
  #f1-labels.on .lead{opacity:1}
</style>

<g transform="translate(${CX},${CY}) rotate(-${A * 180 / Math.PI})">
  <!-- barrel, cut open -->
  <rect class="ln fill-metal" x="40" y="-32" width="360" height="64" rx="12"/>
  <rect class="ln thin fill-paper" x="52" y="-22" width="336" height="44" rx="7"/>
  <rect id="f1-ink" class="fill-ink" x="52" y="1" width="198" height="21" rx="3"/>
  <line class="ln hair" x1="250" y1="1" x2="250" y2="22"/>

  <!-- section -->
  <rect class="ln fill-metal" x="-72" y="-26" width="112" height="52" rx="6"/>

  <!-- feed -->
  ${comb(-200, 0, 128, 27, 7)}
  <line class="gd thin" x1="-196" y1="7" x2="-72" y2="7"/>

  <!-- nib -->
  <path class="ln hero fill-paper" d="${nib}"/>
  <line class="ln" x1="-354" y1="0" x2="-248" y2="0"/>
  <circle class="ln" cx="-242" cy="0" r="6" fill="var(--paper)"/>

  <!-- cap -->
  <g id="f1-cap" class="cue" role="button" tabindex="0" aria-label="Take the cap off">
    <rect class="ln fill-metal2" x="-386" y="-34" width="348" height="68" rx="18"/>
    <line class="ln thin" x1="-46" y1="-32" x2="-46" y2="32"/>
    <line class="ln hair" x1="-360" y1="-22" x2="-60" y2="-22"/>
    <line class="ln thin" x1="-38" y1="-32" x2="-38" y2="32"/>
    <path class="ln thin fill-paper" d="M-330,-34 q0,-15 15,-15 h70 q10,0 10,8 v7"/>
    <circle class="ln thin" cx="-233" cy="-42" r="4.5" fill="var(--paper)"/>
    <rect class="hit" x="-390" y="-56" width="352" height="112"/>
    <g id="f1-ring">${cueRing(-18, 0, 38)}</g>
  </g>
</g>

<g id="f1-labels">
  ${leader(bx, by, 736, 84, 758, 70, 'barrel', 'end')}
  ${leader(ix, iy, 742, 214, 752, 234, 'ink', 'end')}
</g>
`, '0 32 788 584');
    },

    bind(root, done) {
      const cap = root.querySelector('#f1-cap');
      const labels = root.querySelector('#f1-labels');
      let fired = false;
      const fire = () => {
        if (fired) return; fired = true;
        cap.classList.add('gone');
        const ring = root.querySelector('#f1-ring'); if (ring) ring.style.opacity = '0';
        labels.classList.add('on');
        root.querySelector('#f1-ink').style.opacity = '.94';
        setTimeout(done, 540);
      };
      cap.addEventListener('click', fire);
      cap.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fire(); }
      });
    }
  });
})();
