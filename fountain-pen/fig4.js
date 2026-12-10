window.FIGS = window.FIGS || [];

/* Fig. 4 — turn it point down. The ink does not fall; a magnified inset shows why. */
(function () {
  window.FIGS.push({
    vb: '0 0 720 760',
    q: 'Why doesn\u2019t it all pour out?',
    say: 'Turn it point down.',
    idea: 'The gap is too narrow for the ink\u2019s weight to break. Surface tension holds it there.',

    art() {
      return svg(`
<style>
  #f4-pen{transform-box:view-box;transform-origin:250px 365px;transform:rotate(0deg);
          transition:transform 1050ms cubic-bezier(.4,.86,.2,1)}
  #f4-pen.turn{transform:rotate(180deg)}
  #f4-bead{transition:r 620ms var(--ease) 900ms}
  #f4-pen.turn #f4-bead{r:12}
  #f4-inset{opacity:0;transition:opacity 560ms var(--ease) 880ms}
  #f4-inset.on{opacity:1}
  #f4-labels .lead{opacity:0;transition:opacity 480ms var(--ease) 1080ms}
  #f4-labels.on .lead{opacity:1}
  #f4-wt{opacity:0;transition:opacity 480ms var(--ease) 1260ms}
  #f4-wt.on{opacity:1}
</style>

<defs>
  <clipPath id="f4-clip"><circle cx="548" cy="536" r="132"/></clipPath>
</defs>

<!-- the pen, standing point up -->
<g id="f4-pen">
  <!-- barrel -->
  <rect class="ln fill-metal" x="192" y="250" width="116" height="356" rx="16"/>
  <rect class="ln thin fill-paper" x="204" y="262" width="92" height="332" rx="10"/>
  <rect class="fill-ink" x="209" y="296" width="82" height="292" rx="5"/>
  <rect class="ln fill-metal" x="198" y="596" width="104" height="44" rx="9"/>
  <!-- grip section -->
  <rect class="ln fill-metal2" x="208" y="182" width="84" height="72" rx="9"/>
  <!-- feed, under the nib -->
  <path class="ln fill-paper" d="M232,182 L268,182 L262,116 L238,116 Z"/>
  <path class="ln hair" d="M240,172 L240,124 M250,176 L250,120 M260,172 L260,124"/>
  <!-- nib -->
  <g transform="translate(250,86) rotate(90)">
    ${nibPath(0, 0, 96, 31)}
    <line class="ln" x1="6" y1="0" x2="66" y2="0"/>
    <circle class="ln" cx="74" cy="0" r="6" fill="var(--paper)"/>
  </g>
  <circle id="f4-bead" class="fill-ink" cx="250" cy="82" r="7"/>
</g>

<!-- magnified: the gap at the tip, opened after the turn -->
<g id="f4-inset">
  <circle cx="548" cy="536" r="132" fill="var(--paper)"/>
  <g clip-path="url(#f4-clip)">
    <path class="ln fill-metal" d="M384,392 L538,392 L538,700 L384,700 Z"/>
    <path class="ln fill-metal" d="M558,392 L712,392 L712,700 L558,700 Z"/>
    <path class="fill-ink" d="M538,486 q10,-14 20,0 L558,676 L538,676 Z"/>
    <line class="ln hair" x1="538" y1="392" x2="538" y2="486"/>
    <line class="ln hair" x1="558" y1="392" x2="558" y2="486"/>
  </g>
  <circle cx="548" cy="536" r="132" class="ln thin" fill="none"/>
  <line class="leader" x1="256" y1="628" x2="430" y2="566"/>
  <circle class="leader-dot" cx="256" cy="628" r="2.4"/>
</g>

<g id="f4-wt">
  <path class="ln thin" d="M548,404 L548,452 M541,444 l7,8 7,-8"/>
  <text class="lbl sm" x="548" y="392" text-anchor="middle">weight</text>
</g>

<g id="f4-labels">
  ${leader(546, 470, 646, 356, 646, 342, 'tines', 'middle')}
  ${leader(548, 690, 420, 726, 420, 742, 'slit', 'middle')}
</g>

<g id="f4-cue" class="cue" role="button" tabindex="0" aria-label="Turn the pen point down">
  <rect class="hit" x="150" y="20" width="200" height="150" rx="12"/>
  ${cueRing(250, 96, 62)}
</g>
`, '122 -32 616 803');
    },

    bind(root, done) {
      const cue = root.querySelector('#f4-cue');
      const pen = root.querySelector('#f4-pen');
      let fired = false;
      const fire = () => {
        if (fired) return; fired = true;
        cue.style.transition = 'opacity 300ms'; cue.style.opacity = '0'; cue.style.pointerEvents = 'none';
        pen.classList.add('turn');
        root.querySelector('#f4-inset').classList.add('on');
        root.querySelector('#f4-wt').classList.add('on');
        root.querySelector('#f4-labels').classList.add('on');
        setTimeout(done, 1600);
      };
      cue.addEventListener('click', fire);
      cue.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fire(); }
      });
    }
  });
})();
