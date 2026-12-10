window.FIGS = window.FIGS || [];

/* Fig. 7 — the fins. Warm the barrel: the air inside expands and pushes ink down,
   and the comb of fins under the feed takes the overflow before it can reach the paper. */
(function () {
  window.FIGS.push({
    vb: '0 0 720 860',
    q: 'What if too much ink arrives at once?',
    say: 'Warm the barrel.',
    idea: 'Heat makes the air in the barrel push ink down. The fins take the extra and hold it, so the point never gets more than it can carry.',

    art() {
      const finsL = [], finsR = [];
      for (let i = 0; i < 6; i++) {
        const y = 400 + i * 48;
        finsL.push(`<path class="f7-fin" d="M300,${y} h58 v18 h-58" data-i="${i}"/>`);
        finsR.push(`<path class="f7-fin" d="M420,${y} h-58 v18 h58" data-i="${i}"/>`);
      }
      return svg(`
<style>
  .f7-fin{fill:var(--paper);stroke:var(--ink);stroke-width:1.2;stroke-linejoin:round}
  .f7-fin.in{fill:var(--ink-soft)}
  #f7-warm{opacity:0;transition:opacity 520ms var(--ease)}
  #f7-warm.on{opacity:1}
  #f7-push{stroke-dasharray:200;stroke-dashoffset:200;transition:stroke-dashoffset 700ms var(--ease) 120ms}
  #f7-push.on{stroke-dashoffset:0}
  #f7-labels .lead{opacity:0;transition:opacity 460ms var(--ease) 700ms}
  #f7-labels.on .lead{opacity:1}
</style>

<!-- barrel, cut at the top of the plate -->
<rect class="ln fill-metal" x="244" y="40" width="232" height="268" rx="16"/>
<rect class="ln thin fill-paper" x="258" y="54" width="204" height="240" rx="10"/>
<rect class="fill-ink" x="262" y="96" width="196" height="196" rx="4"/>
<line class="ln hair" x1="262" y1="96" x2="458" y2="96"/>

<!-- the hand's warmth -->
<g id="f7-warm">
  <path class="ln hair" d="M470,120 q22,14 0,30 q22,14 0,30"/>
  <path class="ln hair" d="M492,132 q22,14 0,30 q22,14 0,30"/>
</g>

<!-- section -->
<rect class="ln fill-metal2" x="256" y="308" width="208" height="76" rx="9"/>

<!-- feed, with its comb of fins -->
<rect class="ln fill-paper" x="300" y="384" width="120" height="330" rx="6"/>
${finsL.join('')}
${finsR.join('')}
<!-- the ink channel down the middle -->
<path class="ln" d="M360,388 L360,700"/>

<!-- the push of ink into the fins -->
<g id="f7-pushg">
  <path id="f7-push" class="ln hair" d="M360,300 L360,404"/>
</g>

<!-- nib -->
<g transform="translate(360,806) rotate(-90)">
  <path class="ln hero fill-paper" d="${nibPath(0, 0, 130, 34)}"/>
  <line class="ln" x1="10" y1="0" x2="88" y2="0"/>
</g>

<g id="f7-cue" class="cue" role="button" tabindex="0" aria-label="Warm the barrel">
  <rect class="hit" x="248" y="60" width="224" height="240" rx="14"/>
  ${cueRing(360, 180, 66)}
</g>

<g id="f7-labels">
  ${leader(418, 470, 560, 452, 560, 438, 'fins', 'start')}
  ${leader(360, 330, 214, 344, 214, 330, 'ink channel', 'end')}
</g>
`, '10 14 610 818');
    },

    bind(root, done) {
      const cue = root.querySelector('#f7-cue');
      const fins = [...root.querySelectorAll('.f7-fin')];
      let fired = false;
      const fire = () => {
        if (fired) return; fired = true;
        cue.style.transition = 'opacity 300ms'; cue.style.opacity = '0'; cue.style.pointerEvents = 'none';
        root.querySelector('#f7-warm').classList.add('on');
        root.querySelector('#f7-push').classList.add('on');
        fins.forEach((f) => {
          const i = +f.dataset.i;
          setTimeout(() => f.classList.add('in'), 320 + i * 110);
        });
        root.querySelector('#f7-labels').classList.add('on');
        setTimeout(done, 1500);
      };
      cue.addEventListener('click', fire);
      cue.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fire(); }
      });
    }
  });
})();
