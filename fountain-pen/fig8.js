window.FIGS = window.FIGS || [];

/* Fig. 8 — the cap. A cap is not a lid, it is a small sealed room: the air inside
   fills with vapour from the point, so nothing more can dry off. */
(function () {
  window.FIGS.push({
    vb: '262 60 400 780',
    q: 'What if nothing arrives for a week?',
    say: 'Put the cap on.',
    idea: 'A cap is not a lid on a pen. It is a small sealed room: the air inside fills with vapour from the point, and nothing more can dry off.',

    art() {
      return svg(`
<style>
  #f8-cap{transition:transform 900ms var(--ease)}
  #f8-cap.on{transform:translateY(-196px)}
  #f8-vap{opacity:0;transition:opacity 700ms var(--ease) 600ms}
  #f8-vap.on{opacity:1}
  #f8-dry{opacity:1;transition:opacity 400ms}
  #f8-dry.off{opacity:0}
  #f8-labels .lead{opacity:0;transition:opacity 460ms var(--ease) 800ms}
  #f8-labels.on .lead{opacity:1}
</style>

<!-- barrel, standing -->
<rect class="ln fill-metal" x="292" y="80" width="136" height="300" rx="14"/>
<rect class="ln thin fill-paper" x="304" y="92" width="112" height="276" rx="8"/>
<rect class="fill-ink" x="308" y="150" width="104" height="214" rx="3"/>
<line class="ln hair" x1="308" y1="150" x2="412" y2="150"/>

<!-- section -->
<rect class="ln fill-metal2" x="306" y="380" width="108" height="66" rx="8"/>

<!-- nib, point down -->
<g transform="translate(360,600) rotate(-90)">
  <path class="ln hero fill-paper" d="${nibPath(0, 0, 130, 34)}"/>
  <line class="ln" x1="10" y1="0" x2="88" y2="0"/>
  <circle class="ln" cx="76" cy="0" r="7" fill="var(--paper)"/>
</g>
<!-- ink standing in the slit, at the point -->
<line x1="360" y1="556" x2="360" y2="598" stroke="var(--ink-soft)" stroke-width="3.4" stroke-linecap="round"/>

<!-- drying: vapour leaving the bare point -->
<g id="f8-dry">
  <path class="ln hair" d="M330,586 q-16,-10 -18,-28"/>
  <path class="ln hair" d="M326,566 q-16,-8 -20,-26"/>
  <path class="ln hair" d="M392,584 q16,-10 18,-28"/>
</g>

<!-- the cap, waiting below the point -->
<g id="f8-cap">
  <rect class="ln hero" x="290" y="626" width="140" height="196" rx="14" fill="var(--paper-hi)" fill-opacity=".42"/>
  <line class="ln hair" x1="304" y1="640" x2="416" y2="640"/>
  <g id="f8-vap">
    <circle cx="316" cy="694" r="8" fill="var(--ink-soft)"/>
    <circle cx="406" cy="706" r="7" fill="var(--ink-soft)"/>
    <circle cx="320" cy="788" r="7" fill="var(--ink-soft)"/>
    <circle cx="404" cy="782" r="6" fill="var(--ink-soft)"/>
  </g>
</g>

<g id="f8-cue" class="cue" role="button" tabindex="0" aria-label="Put the cap on the pen">
  <rect class="hit" x="286" y="622" width="148" height="204" rx="14"/>
  ${cueRing(360, 724, 58)}
</g>

<g id="f8-labels">
  ${leader(432, 560, 520, 574, 520, 588, 'cap', 'start')}
  ${leader(360, 596, 500, 548, 500, 534, 'the point, wet', 'middle')}
</g>
`, '262 60 400 780');
    },

    bind(root, done) {
      const cue = root.querySelector('#f8-cue');
      let fired = false;
      const fire = () => {
        if (fired) return; fired = true;
        cue.style.transition = 'opacity 300ms'; cue.style.opacity = '0'; cue.style.pointerEvents = 'none';
        root.querySelector('#f8-cap').classList.add('on');
        root.querySelector('#f8-dry').classList.add('off');
        root.querySelector('#f8-vap').classList.add('on');
        root.querySelector('#f8-labels').classList.add('on');
        setTimeout(done, 1700);
      };
      cue.addEventListener('click', fire);
      cue.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fire(); }
      });
    }
  });
})();
