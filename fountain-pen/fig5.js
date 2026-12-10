window.FIGS = window.FIGS || [];

/* Fig. 5 — the air comes back in. Tap the breather hole: a bubble climbs the
   feed's air channel into the barrel, the ink level drops, ink reaches the tip. */
(function () {
  window.FIGS.push({
    vb: '0 0 720 860',
    q: 'Then why doesn\u2019t it stop after the first drop?',
    say: 'Tap the breather hole.',
    idea: 'Air climbs the feed\u2019s air channel into the barrel. Ink falls to take its place.',

    art() {
      return svg(`
<style>
  #f5-air{opacity:0;transition:opacity 420ms var(--ease) 120ms}
  #f5-air.on{opacity:1}
  #f5-bub{opacity:0}
  #f5-air.on #f5-bub{opacity:1;animation:climb 1900ms cubic-bezier(.5,.1,.4,1) 260ms forwards}
  #f5-bub2{opacity:0}
  #f5-air.on #f5-bub2{opacity:1;animation:climb 1900ms cubic-bezier(.5,.1,.4,1) 700ms forwards}
  @keyframes climb{
    0%{transform:translateY(0);opacity:0}
    10%{opacity:1}
    85%{opacity:1}
    100%{transform:translateY(-208px);opacity:0}
  }
  #f5-level{transition:transform 1600ms var(--ease) 600ms}
  .flow #f5-level{transform:translateY(34px)}
  #f5-drop{opacity:0;transition:opacity 520ms var(--ease) 1400ms}
  .flow #f5-drop{opacity:1}
  #f5-labels .lead{opacity:0;transition:opacity 460ms var(--ease)}
  #f5-labels.on .lead{opacity:1}
  #f5-labels.on .lead:nth-child(2){transition-delay:110ms}
  #f5-labels.on .lead:nth-child(3){transition-delay:220ms}
</style>

<defs>
  <clipPath id="f5-bore"><rect x="272" y="86" width="176" height="290" rx="8"/></clipPath>
</defs>

<!-- barrel -->
<rect class="ln fill-metal" x="250" y="60" width="220" height="330" rx="20"/>
<rect class="ln thin fill-paper" x="264" y="74" width="192" height="302" rx="12"/>
<g id="f5-level" clip-path="url(#f5-bore)">
  <rect class="fill-ink" x="266" y="128" width="188" height="248"/>
  <line class="ln hair" x1="266" y1="128" x2="454" y2="128"/>
</g>

<!-- section -->
<rect class="ln fill-metal2" x="272" y="390" width="176" height="120" rx="10"/>

<!-- feed, under the nib -->
<path class="ln fill-paper" d="M330,510 L392,510 L382,706 L340,706 Z"/>
<line class="ln hair" x1="336" y1="520" x2="342" y2="694"/>
<line class="ln hair" x1="386" y1="520" x2="380" y2="694"/>
<!-- ink channel down the middle of the feed -->
<path class="ln" d="M356,514 L356,700"/>

<!-- nib -->
<g transform="translate(360,812) rotate(-90)">
  <path class="ln hero fill-paper" d="${nibPath(0, 0, 210, 47)}"/>
  <line class="ln" x1="14" y1="0" x2="150" y2="0"/>
</g>
<!-- breather hole at the base of the slit -->
<circle class="ln" cx="360" cy="652" r="11" fill="var(--paper)"/>

<!-- the air channel: from the hole, up past the feed into the barrel -->
<g id="f5-air">
  <path id="f5-airpath" class="dim" d="M360,641 C376,624 378,600 378,560 L378,404"/>
  <circle id="f5-bub" class="fill-paper ln" cx="378" cy="612" r="14"/>
  <circle id="f5-bub2" class="fill-paper ln" cx="378" cy="600" r="10"/>
</g>

<!-- ink arriving at the point -->
<circle id="f5-drop" class="fill-ink ln thin" cx="360" cy="822" r="13"/>

<g id="f5-cue" class="cue" role="button" tabindex="0" aria-label="Tap the breather hole">
  <circle class="hit" cx="360" cy="636" r="70"/>
  ${cueRing(360, 636, 40)}
</g>

<g id="f5-labels">
  ${leader(378, 560, 566, 528, 566, 514, 'air channel', 'start')}
  ${leader(356, 560, 158, 528, 158, 514, 'ink channel', 'end')}
  ${leader(360, 652, 596, 712, 628, 730, 'breather hole', 'end')}
</g>
`, '46 34 632 827');
    },

    bind(root, done) {
      const cue = root.querySelector('#f5-cue');
      let fired = false;
      const fire = () => {
        if (fired) return; fired = true;
        cue.style.transition = 'opacity 300ms'; cue.style.opacity = '0'; cue.style.pointerEvents = 'none';
        root.querySelector('svg').classList.add('flow');
        root.querySelector('#f5-air').classList.add('on');
        root.querySelector('#f5-labels').classList.add('on');
        setTimeout(done, 2400);
      };
      cue.addEventListener('click', fire);
      cue.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fire(); }
      });
    }
  });
})();
