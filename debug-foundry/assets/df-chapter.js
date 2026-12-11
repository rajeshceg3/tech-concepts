// Debug Foundry chapter base. One shared layout and control set for every
// chapter, so a learner who knows one chapter knows them all.
//
// A chapter page provides:
//   <section class="stage-focus" id="stageFocus">
//     <div class="stage"> … hint, poster, canvas.scene, p.meter … </div>
//   </section>
// and instantiates ChapterPlayer with its steps. This file builds the rest:
// the big caption, the one bright Next button, quiet icon buttons (play,
// reset, all steps, full screen), step dots, keyboard control.
//
// Same contract as the old TimelinePlayer: the scene must be a pure function
// of time; onFrame(time, stepIndex) is called whenever time changes.

const ICONS = {
  play: "M8 5.5v13l11-6.5Z",
  pause: "M7 5h4v14H7zM13 5h4v14h-4z",
  prev: "M15 5l-7 7 7 7",
  reset: "M3 12a9 9 0 1 0 2.6-6.4M3 4v4h4",
  steps: "M4 6h16M4 12h16M4 18h16",
  expand: "M4 9V5a1 1 0 0 1 1-1h4M15 4h4a1 1 0 0 1 1 1v4M20 15v4a1 1 0 0 1-1 1h-4M9 20H5a1 1 0 0 1-1-1v-4",
  shrink: "M9 4v4a1 1 0 0 1-1 1H4M20 9h-4a1 1 0 0 1-1-1V4M15 20v-4a1 1 0 0 1 1-1h4M4 15h4a1 1 0 0 1 1 1v4",
};
function iconBtn(name, label, glyph) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "btn-icon";
  b.setAttribute("aria-label", label);
  b.innerHTML = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path class="glyph" d="${glyph}"/></svg>`;
  return b;
}

export class ChapterPlayer {
  constructor({ steps, duration, onFrame, root = document }) {
    this.steps = steps;
    this.duration = duration;
    this.onFrame = onFrame;
    this.time = 0;
    this.playing = false;
    this.raf = null;
    this.lastTs = null;
    this._idx = -1;

    this.focus = root.getElementById("stageFocus");
    this.hint = this.focus.querySelector(".hint");
    if (this.hint) {
      const scene = this.focus.querySelector(".scene");
      const dismiss = () => this.hint.classList.add("hint-gone");
      if (scene) {
        scene.addEventListener("pointerdown", dismiss, { once: true });
        scene.addEventListener("wheel", dismiss, { once: true });
      }
    }
    this._build();
    this._keys();
    this.render();
  }

  get stepIndex() {
    let idx = 0;
    for (let i = 0; i < this.steps.length; i++) if (this.time >= this.steps[i].t) idx = i;
    return idx;
  }

  _build() {
    // The caption: the current step's sentence, big and directly under the model.
    this.cap = document.createElement("p");
    this.cap.className = "cap-big";
    this.cap.setAttribute("aria-live", "polite");
    this.focus.appendChild(this.cap);

    // Controls: Next is the one bright action; the rest are quiet icons.
    const bar = document.createElement("div");
    bar.className = "controls";
    this.nextBtn = document.createElement("button");
    this.nextBtn.type = "button";
    this.nextBtn.className = "btn-next";
    this.nextBtn.addEventListener("click", () => this.next());
    this.prevBtn = iconBtn("prev", "Previous step", ICONS.prev);
    this.prevBtn.addEventListener("click", () => this.prev());
    // One labeled overflow, not a row of cryptic icons: play, start over,
    // all steps and full screen live behind it with words next to the glyphs.
    this.moreBtn = iconBtn("more", "More controls", "M5 12h.01M12 12h.01M19 12h.01");
    this.moreBtn.setAttribute("aria-haspopup", "menu");
    this.moreBtn.setAttribute("aria-expanded", "false");
    const menu = document.createElement("div");
    menu.className = "menu";
    menu.setAttribute("role", "menu");
    menu.hidden = true;
    const row = (btn, text) => {
      btn.classList.add("menu-row");
      btn.setAttribute("role", "menuitem");
      const t = document.createElement("span");
      t.className = "mt";
      t.textContent = text;
      btn.appendChild(t);
      return btn;
    };
    this.playBtn = row(iconBtn("play", "Play the whole story", ICONS.play), "Play the whole story");
    this.resetBtn = row(iconBtn("reset", "Start over", ICONS.reset), "Start over");
    this.stepsBtn = row(iconBtn("steps", "Show all steps", ICONS.steps), "All steps");
    this.fsBtn = row(iconBtn("expand", "Full screen", ICONS.expand), "Full screen");
    const closeMenu = () => {
      if (menu.hidden) return;
      menu.hidden = true;
      this.moreBtn.setAttribute("aria-expanded", "false");
      document.removeEventListener("pointerdown", onDocPointer);
    };
    const onDocPointer = (e) => {
      if (!menu.contains(e.target) && !this.moreBtn.contains(e.target)) closeMenu();
    };
    this._closeMenu = closeMenu;
    this.moreBtn.addEventListener("click", () => {
      const opening = menu.hidden;
      menu.hidden = !opening;
      this.moreBtn.setAttribute("aria-expanded", String(opening));
      if (opening) {
        document.addEventListener("pointerdown", onDocPointer);
        const first = menu.querySelector("button");
        if (first) first.focus();
      }
    });
    this.playBtn.addEventListener("click", () => { (this.playing ? this.pause() : this.play()); closeMenu(); });
    this.resetBtn.addEventListener("click", () => {
      this.pause();
      this.jumpTo(0);
      if (this.onReset) this.onReset();
      closeMenu();
    });
    this.stepsBtn.addEventListener("click", () => { closeMenu(); this._openSheet(); });
    this.fsBtn.addEventListener("click", () => { closeMenu(); this._toggleFs(); });
    menu.append(this.playBtn, this.resetBtn, this.stepsBtn, this.fsBtn);
    bar.append(this.nextBtn, this.prevBtn, this.moreBtn, menu);
    this.focus.appendChild(bar);

    // Progress: one hairline that fills as the story advances, not dots.
    this.prog = document.createElement("div");
    this.prog.className = "prog";
    this.prog.setAttribute("role", "progressbar");
    this.prog.setAttribute("aria-label", "Story progress");
    this.prog.setAttribute("aria-valuemin", "0");
    this.prog.setAttribute("aria-valuemax", "100");
    this.prog.setAttribute("aria-valuenow", "0");
    this.progFill = document.createElement("div");
    this.progFill.className = "prog-fill";
    this.prog.appendChild(this.progFill);
    this.focus.appendChild(this.prog);

    // The full step list, on demand.
    const backdrop = document.createElement("div");
    backdrop.className = "sheet-backdrop";
    backdrop.hidden = true;
    const sheet = document.createElement("div");
    sheet.className = "sheet";
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-label", "All steps");
    const head = document.createElement("div");
    head.className = "sheet-head";
    const headTx = document.createElement("span");
    headTx.textContent = "All steps";
    const close = document.createElement("button");
    close.type = "button";
    close.className = "sheet-close";
    close.setAttribute("aria-label", "Close the step list");
    close.innerHTML = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    close.addEventListener("click", () => this._closeSheet());
    head.append(headTx, close);
    sheet.appendChild(head);
    const ol = document.createElement("ol");
    this.sheetButtons = this.steps.map((s, i) => {
      const li = document.createElement("li");
      const b = document.createElement("button");
      b.type = "button";
      const n = document.createElement("span");
      n.className = "n";
      n.textContent = String(i + 1);
      const tx = document.createElement("span");
      tx.textContent = s.label;
      b.append(n, tx);
      b.addEventListener("click", () => { this.pause(); this.jumpTo(s.t); this._closeSheet(); });
      li.appendChild(b);
      ol.appendChild(li);
      return b;
    });
    sheet.appendChild(ol);
    backdrop.appendChild(sheet);
    backdrop.addEventListener("click", (e) => { if (e.target === backdrop) this._closeSheet(); });
    document.body.appendChild(backdrop);
    this.sheet = backdrop;

    // Replay variants and the compare slider fold into one disclosure;
    // the code card gets its own. Summoned when wanted, quiet otherwise.
    const sb = document.querySelector("section.sandbox");
    if (sb && !sb.closest(".sandbox-wrap")) {
      const chev = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      const code = sb.querySelector("pre.code");
      const mkWrap = (label) => {
        const w = document.createElement("details");
        w.className = "fold";
        const sum = document.createElement("summary");
        const t = document.createElement("span");
        t.textContent = label;
        sum.appendChild(t);
        sum.insertAdjacentHTML("beforeend", chev);
        w.appendChild(sum);
        return w;
      };
      if (code) {
        const cw = mkWrap("View the code");
        sb.parentNode.insertBefore(cw, sb.nextSibling);
        cw.appendChild(code);
      }
      const wrap = mkWrap("Replay it differently");
      wrap.classList.add("sandbox-wrap");
      sb.parentNode.insertBefore(wrap, sb);
      wrap.appendChild(sb);
    }

    document.addEventListener("fullscreenchange", () => {
      const on = !!document.fullscreenElement;
      this.fsBtn.setAttribute("aria-pressed", String(on));
      this.fsBtn.querySelector(".glyph").setAttribute("d", on ? ICONS.shrink : ICONS.expand);
    });
  }

  _keys() {
    document.addEventListener("keydown", (e) => {
      if (e.target.closest("input, textarea, select")) return;
      if (e.key === "Escape" && !this.sheet.hidden) { this._closeSheet(); return; }
      if (e.key === "Escape" && this._closeMenu) { this._closeMenu(); return; }
      if (e.key === "ArrowRight") { e.preventDefault(); this.next(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); this.prev(); }
      else if (e.key === " " && !e.target.closest("button, a")) {
        e.preventDefault();
        this.playing ? this.pause() : this.play();
      } else if ((e.key === "f" || e.key === "F") && !e.target.closest("button, a")) {
        this._toggleFs();
      }
    });
  }

  _openSheet() {
    this.sheet.hidden = false;
    this._syncSheet();
  }
  _closeSheet() { this.sheet.hidden = true; }
  _syncSheet() {
    const idx = this.stepIndex;
    this.sheetButtons.forEach((b, i) => {
      if (i === idx) b.setAttribute("aria-current", "step");
      else b.removeAttribute("aria-current");
    });
  }

  async _toggleFs() {
    if (document.fullscreenElement) { document.exitFullscreen().catch(() => {}); return; }
    if (this.focus.classList.contains("pseudo-fs")) {
      this.focus.classList.remove("pseudo-fs");
      this.fsBtn.setAttribute("aria-pressed", "false");
      this.fsBtn.querySelector(".glyph").setAttribute("d", ICONS.expand);
      return;
    }
    // iOS Safari has no element fullscreen: fall back to a fixed full-viewport view.
    if (this.focus.requestFullscreen) {
      try { await this.focus.requestFullscreen(); return; } catch (e) { /* fall through */ }
    }
    this.focus.classList.add("pseudo-fs");
    this.fsBtn.setAttribute("aria-pressed", "true");
    this.fsBtn.querySelector(".glyph").setAttribute("d", ICONS.shrink);
  }

  next() {
    this.pause();
    const idx = this.stepIndex;
    if (idx < this.steps.length - 1) this.jumpTo(this.steps[idx + 1].t);
    else { this.jumpTo(0); if (this.onReset) this.onReset(); }
  }
  prev() {
    this.pause();
    const idx = this.stepIndex;
    if (idx > 0) this.jumpTo(this.steps[idx - 1].t);
  }

  play() {
    if (this.time >= this.duration) this.jumpTo(0);
    this.playing = true;
    this.lastTs = null;
    this.playBtn.setAttribute("aria-label", "Pause");
    this.playBtn.querySelector(".glyph").setAttribute("d", ICONS.pause);
    this.playBtn.querySelector(".mt").textContent = "Pause";
    const tick = (ts) => {
      if (!this.playing) return;
      if (this.lastTs != null) {
        this.time += (ts - this.lastTs) / 1000;
        if (this.time >= this.duration) { this.time = this.duration; this.pause(); }
        this.render();
      }
      this.lastTs = ts;
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  pause() {
    this.playing = false;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = null;
    this.playBtn.setAttribute("aria-label", "Play the whole story");
    this.playBtn.querySelector(".glyph").setAttribute("d", ICONS.play);
    this.playBtn.querySelector(".mt").textContent = "Play the whole story";
  }

  jumpTo(t) {
    this.time = Math.max(0, Math.min(this.duration, t));
    this.render();
  }

  render() {
    const idx = this.stepIndex;
    if (idx !== this._idx) {
      this._idx = idx;
      if (idx > 0 && this.hint) this.hint.classList.add("hint-gone");
      const s = this.steps[idx];
      this.cap.textContent = s.label;
      if (s.note) {
        const toy = document.createElement("span");
        toy.className = "toy";
        toy.textContent = s.note;
        this.cap.appendChild(toy);
      }
      this.nextBtn.textContent = idx < this.steps.length - 1 ? "Next step" : "Start over";
      const arrow = document.createElement("span");
      arrow.setAttribute("aria-hidden", "true");
      arrow.textContent = idx < this.steps.length - 1 ? " →" : " ↺";
      this.nextBtn.appendChild(arrow);
      this.prevBtn.disabled = idx === 0;
      this.cap.classList.remove("cap-in");
      void this.cap.offsetWidth;
      this.cap.classList.add("cap-in");
      if (!this.sheet.hidden) this._syncSheet();
    }
    const pct = this.duration ? (this.time / this.duration) * 100 : 0;
    this.progFill.style.width = pct.toFixed(2) + "%";
    this.prog.setAttribute("aria-valuenow", String(Math.round(pct)));
    this.onFrame(this.time, idx);
  }
}

// Theme toggle with no-flash persistence (head script reads the same key).
export function wireThemeToggle(root = document) {
  const btn = root.querySelector(".theme-toggle");
  if (!btn) return;
  btn.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch (e) {}
  });
}

// Hide the poster once the renderer has drawn its first real frame.
export function revealScene(root = document) {
  const poster = root.querySelector(".poster");
  if (poster) poster.dataset.hidden = "true";
}

