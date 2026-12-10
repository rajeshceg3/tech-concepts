window.FIGS = window.FIGS || [];

/* Fig. 9 — the whole path, traced by hand: ink down, air back up.
   The reader follows the ink part by part; each stretch lights only when he
   touches the right part, so the last plate is a doing, not a picture. */
(function () {
  window.FIGS.push({
    vb: '34 30 552 802',
    q: 'So how does the whole thing work?',
    say: 'Follow the ink, one part at a time.',
    ends: true,
    idea: 'Ink goes down and air comes back up. Nothing else moves but your hand.',

    art() {
      return svg(`
<style>
  .seg{stroke-dasharray:100;stroke-dashoffset:100;transition:stroke-dashoffset 760ms var(--ease)}
  .seg.on{stroke-dashoffset:0}
  #f9-air{transition:stroke-dashoffset 1200ms var(--ease)}
  #f9-marks .m{opacity:0;transition:opacity 420ms var(--ease)}
  #f9-marks .m.on{opacity:1}
  .ringset{display:none}
  .ringset.now{display:block}
</style>

<!-- the bottle, top left -->
<g transform="translate(96,66)">
  <path class="ln fill-paper" d="M22,0 h44 v18 h8 v10 h6 v86 a10,10 0 0 1 -10,10 h-52 a10,10 0 0 1 -10,-10 v-86 h6 v-10 h8 z"/>
  <rect class="fill-ink" x="14" y="72" width="60" height="42"/>
  <line class="ln hair" x1="14" y1="72" x2="74" y2="72"/>
</g>

<!-- barrel -->
<rect class="ln fill-metal" x="248" y="196" width="224" height="252" rx="14"/>
<rect class="ln thin fill-paper" x="260" y="208" width="200" height="228" rx="9"/>
<rect class="fill-ink" x="264" y="246" width="192" height="186" rx="3"/>
<line class="ln hair" x1="264" y1="246" x2="456" y2="246"/>

<!-- section -->
<rect class="ln fill-metal2" x="258" y="452" width="204" height="64" rx="8"/>

<!-- feed with its fins -->
${comb(300, 520, 120, 128, 7)}

<!-- nib, point down -->
<g transform="translate(360,806) rotate(-90)">
  <path class="ln hero fill-paper" d="${nibPath(0, 0, 130, 34)}"/>
  <line class="ln" x1="10" y1="0" x2="88" y2="0"/>
  <circle class="ln" cx="76" cy="0" r="7" fill="var(--paper)"/>
</g>

<defs>
  <marker id="f9-arw-ink" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
    <path d="M0,0 L10,5 L0,10 z" fill="var(--ink-soft)"/>
  </marker>
  <marker id="f9-arw-air" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
    <path d="M0,0 L10,5 L0,10 z" fill="var(--gold)"/>
  </marker>
</defs>

<!-- the path the ink takes, in the stretches he has to find: bottle, barrel,
     feed, slit, point. Each stretch is drawn twice: a paper casing that lifts it
     clear of the dark ink it crosses, then the travelling ink itself in a
     lighter green than the ink at rest, so the line never needs its label. -->
<g id="f9-ink" fill="none" stroke-linecap="round" stroke-linejoin="round">
${['M140,150 L140,180 L344,180 L344,236',
   'M344,236 L344,440',
   'M344,440 L344,676 L360,700',
   'M360,700 L360,742',
   'M360,742 L360,792']
  .map((d, i) => `<path class="seg case" data-k="${i}" pathLength="100" d="${d}"/>
  <path class="seg line" data-k="${i}" pathLength="100" d="${d}"/>`).join('\n')}
</g>
<!-- and the air coming back up, once the ink has made the whole trip -->
<path id="f9-air" class="seg" pathLength="100" d="M384,690 L384,560 L384,236" fill="none"
      stroke="var(--gold)" stroke-width="4" stroke-linecap="round"
      marker-end="url(#f9-arw-air)"/>

<g id="f9-marks">
  <g class="m" data-i="0">${leader(140, 160, 84, 236, 84, 250, 'bottle', 'middle')}</g>
  <g class="m" data-i="1">${leader(360, 300, 536, 292, 536, 278, 'barrel', 'middle')}</g>
  <g class="m" data-i="2">${leader(360, 590, 208, 606, 208, 592, 'feed', 'middle')}</g>
  <g class="m" data-i="3">${leader(360, 742, 216, 742, 216, 728, 'slit', 'middle')}</g>
  <g class="m" data-i="4"><text class="lbl" x="262" y="166" text-anchor="middle">ink</text></g>
  <g class="m" data-i="5"><text class="lbl" x="404" y="228" text-anchor="start">air</text></g>
</g>

<!-- what he can touch, in the order the ink travels -->
<g id="f9-touch">
  <rect class="hit" data-step="0" x="88" y="56" width="100" height="140" rx="12"/>
  <rect class="hit" data-step="1" x="240" y="190" width="240" height="266" rx="16"/>
  <rect class="hit" data-step="2" x="292" y="500" width="136" height="156" rx="10"/>
  <rect class="hit" data-step="3" x="330" y="650" width="60" height="102"/>
  <rect class="hit" data-step="4" x="328" y="752" width="64" height="60"/>
</g>

<g class="ringset now" data-step="0">${cueRing(144, 130, 44)}</g>
<g class="ringset" data-step="1">${cueRing(360, 322, 92)}</g>
<g class="ringset" data-step="2">${cueRing(360, 584, 56)}</g>
<g class="ringset" data-step="3">${cueRing(360, 706, 30)}</g>
<g class="ringset" data-step="4">${cueRing(360, 780, 28)}</g>
`, '34 30 552 802');
    },

    bind(root, done) {
      const segs = [...root.querySelectorAll('#f9-ink .line')];
      const cases = [...root.querySelectorAll('#f9-ink .case')];
      const air = root.querySelector('#f9-air');
      const marks = [...root.querySelectorAll('#f9-marks .m')];
      const rings = [...root.querySelectorAll('.ringset')];
      let step = 0, fired = false;

      const ringAt = (i) => rings.forEach((r, k) => r.classList.toggle('now', k === i));

      root.querySelectorAll('#f9-touch .hit').forEach((hit) => {
        hit.addEventListener('click', () => {
          if (fired || Number(hit.dataset.step) !== step) return;
          cases[step].classList.add('on');
          segs[step].classList.add('on');
          marks[step].classList.add('on');
          step++;
          ringAt(step);
          if (step === segs.length) {
            fired = true;
            setTimeout(() => {
              air.classList.add('on');
              marks[4].classList.add('on');
              marks[5].classList.add('on');
            }, 420);
            setTimeout(done, 1900);
          }
        });
      });
    }
  });
})();
