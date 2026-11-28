import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import {
  beats,
  parts,
  transfer,
  initial,
  reduce,
  toy,
  choose,
} from "./learning.js";
const $ = (id) => document.getElementById(id);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
let lesson = initial(),
  exploring = false,
  selected = 0,
  playing = false,
  previewActive = false,
  moving = false,
  elapsed = 0,
  previewBeat = 0,
  phaseBeforePreview = null;
const renderer = new THREE.WebGLRenderer({
  canvas: $("engine"),
  antialias: true,
});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(),
  camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
const controls = new OrbitControls(camera, $("engine"));
controls.enablePan = false;
controls.enableDamping = !reduced;
controls.dampingFactor = 0.1;
controls.minPolarAngle = 0.35;
controls.maxPolarAngle = 1.45;
const hemi = new THREE.HemisphereLight(0xfff3d8, 0x8a6955, 1.5);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff4e4, 2.0);
sun.position.set(4, 9, 6);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -6;
sun.shadow.camera.right = 6;
sun.shadow.camera.top = 6;
sun.shadow.camera.bottom = -6;
sun.shadow.normalBias = 0.03;
sun.shadow.bias = -0.0004;
scene.add(sun);
const fill = new THREE.DirectionalLight(0xb4d3dd, 0.8);
fill.position.set(-5, 3, -3);
scene.add(fill);
const rim = new THREE.DirectionalLight(0xd6e5ff, 1.2);
rim.position.set(-3, 5, -5);
scene.add(rim);
const model = new THREE.Group();
scene.add(model);
const palettes = {
  light: {
    paper: "#f7eedd",
    ink: "#493328",
    base: "#c4a481",
    plate: "#74909a",
    token: "#79a7b5",
    cache: "#9bac7f",
    out: "#c88e59",
    accent: "#a8422d",
  },
  dark: {
    paper: "#211d1a",
    ink: "#eadcc7",
    base: "#645043",
    plate: "#839da5",
    token: "#91c4cd",
    cache: "#a0b985",
    out: "#e4ab74",
    accent: "#f29c78",
  },
};
let dark = false;
const materials = [];
function clay(key) {
  const m = new THREE.MeshStandardMaterial({
    color: palettes.light[key],
    roughness: 0.53,
    metalness: 0.12,
  });
  materials.push([m, key]);
  return m;
}
const plateMat = clay("plate"),
  tokenMat = clay("token"),
  cacheMat = clay("cache"),
  outMat = clay("out"),
  baseMat = clay("base");
const inkMat = new THREE.MeshBasicMaterial({
  color: palettes.light.ink,
  side: THREE.BackSide,
});
function box(w, h, d, mat, r = 0.1) {
  const g = new RoundedBoxGeometry(w, h, d, 3, r),
    m = new THREE.Mesh(g, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  const outline = new THREE.Mesh(g, inkMat);
  outline.scale.setScalar(1.015);
  m.add(outline);
  return m;
}
const ground = new THREE.Mesh(
  new THREE.CircleGeometry(5, 72),
  new THREE.ShadowMaterial({ opacity: 0.18 }),
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.06;
ground.receiveShadow = true;
scene.add(ground);
const base = box(6.1, 0.18, 3.1, baseMat, 0.12);
base.position.y = 0.08;
model.add(base);
const input = new THREE.Group(),
  layers = new THREE.Group(),
  cache = new THREE.Group(),
  output = new THREE.Group(),
  reply = new THREE.Group();
model.add(input, layers, cache, output, reply);
input.position.set(-2.25, 0.4, 0.85);
layers.position.set(-0.45, 0.35, 0);
cache.position.set(1.9, 0.35, -0.7);
output.position.set(1.65, 0.35, 0.95);
reply.position.set(-0.2, 0.35, 1.15);
// Tile text lives in the screen-space readout, never in unreadably tiny textures.
function tile(text, w = 0.9, mat = tokenMat) {
  const m = box(w, 0.18, 0.6, mat, 0.07);
  for (let n = 0; n < 3; n++) {
    const mark = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.48, 0.007, 0.016),
      new THREE.MeshBasicMaterial({ color: "#476574" }),
    );
    mark.position.set(-w * 0.08, 0.1, -0.14 + n * 0.12);
    m.add(mark);
  }
  return m;
}
const unsplit = box(1.35, 0.22, 0.68, tokenMat, 0.08);
input.add(unsplit);
const inputs = toy.pieces.map((t, i) => {
  const m = tile(t.trim());
  m.position.set((i - 0.5) * 0.72, 0.16, 0);
  input.add(m);
  return m;
});
const weights = [];
for (let i = 0; i < 4; i++) {
  const g = new THREE.Group(),
    m = box(1.9, 0.38, 1.45, plateMat, 0.1);
  g.position.y = i * 0.57;
  g.add(m);
  layers.add(g);
  weights.push(g);
  const inset = box(1.25, 0.08, 0.86, baseMat, 0.04);
  inset.position.y = 0.22;
  g.add(inset);
  for (const x of [-0.78, 0.78])
    for (const z of [-0.53, 0.53]) {
      const bolt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, 0.035, 12),
        outMat,
      );
      bolt.position.set(x, 0.21, z);
      g.add(bolt);
      const slot = new THREE.Mesh(
        new THREE.BoxGeometry(0.055, 0.006, 0.01),
        inkMat,
      );
      slot.position.set(x, 0.23, z);
      g.add(slot);
    }

  const pins = new THREE.Group();
  for (let n = 0; n < 8; n++) {
    const pin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.14, 8),
      outMat,
    );
    pin.rotation.z = Math.PI / 2;
    pin.position.set(-1.02, -0.01, -0.52 + n * 0.15);
    pins.add(pin);
  }
  g.add(pins);
  for (let n = 0; n < 5; n++) {
    const etch = new THREE.Mesh(
      new THREE.BoxGeometry(1.35, 0.006, 0.009),
      new THREE.MeshBasicMaterial({ color: "#917b62" }),
    );
    etch.position.set(0, 0.267, -0.42 + n * 0.2);
    g.add(etch);
  }
}
const cacheRows = [];
for (let l = 0; l < 4; l++) {
  const shelf = box(1.16, 0.13, 0.9, baseMat, 0.04);
  shelf.position.y = l * 0.48;
  cache.add(shelf);
  const row = [];
  for (let t = 0; t < 4; t++) {
    const pair = new THREE.Group();
    for (let kv = 0; kv < 2; kv++) {
      const chip = box(0.19, 0.17, 0.28, cacheMat, 0.025);
      chip.position.set(-0.4 + t * 0.265, 0.18, kv * 0.36 - 0.18);
      pair.add(chip);
    }
    pair.position.y = l * 0.48;
    cache.add(pair);
    row.push(pair);
  }
  cacheRows.push(row);
}
const candidates = toy.first.map((c, i) => {
  const g = new THREE.Group();
  g.position.set(i * 0.43 - 0.43, 0, 0);
  const bar = box(0.29, 0.1 + c.p * 0.9, 0.36, outMat, 0.05);
  bar.position.y = (0.1 + c.p * 0.9) / 2;
  g.add(bar);
  output.add(g);
  return g;
});
const outputToken = tile("slept", 1, outMat);
outputToken.position.set(0, 0.1, 0);
reply.add(outputToken);
const endToken = tile(".", 0.55, outMat);
endToken.position.set(0.9, 0.1, 0);
reply.add(endToken);
const travel = tile("cat", 0.68, tokenMat);
travel.visible = false;
model.add(travel);
const promptTravel = tile("The", 0.68, tokenMat);
promptTravel.visible = false;
model.add(promptTravel);
// A warm ink path makes cache write/read correspondence visible without
// pretending these are physical wires. Only the active layer's path is shown.
const paths = Array.from({ length: 4 }, (_, l) => {
  const points = [
    new THREE.Vector3(0.55, 0.35 + l * 0.57, -0.25),
    new THREE.Vector3(1.25, 0.52 + l * 0.48, -0.7),
  ];
  const g = new THREE.BufferGeometry().setFromPoints(points);
  const line = new THREE.Line(
    g,
    new THREE.LineBasicMaterial({ color: palettes.light.accent }),
  );
  line.visible = false;
  model.add(line);
  return line;
});
const cursor = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), outMat);
cursor.visible = false;
model.add(cursor);
const anchors = [input, layers, cache, output, reply];
model.updateMatrixWorld(true);
const teachingPoints = [base, input, layers, cache, output, reply].flatMap(
  (node) => {
    const b = new THREE.Box3().setFromObject(node),
      points = [];
    for (const x of [b.min.x, b.max.x])
      for (const y of [b.min.y, b.max.y])
        for (const z of [b.min.z, b.max.z])
          points.push(new THREE.Vector3(x, y, z));
    return points;
  },
);
let size = { w: 1, h: 1 },
  fitted = 10;
function fit() {
  const r = $("model-stage").getBoundingClientRect();
  size = { w: r.width, h: r.height };
  renderer.setSize(r.width, r.height, false);
  camera.aspect = r.width / r.height;
  camera.updateProjectionMatrix();
  const target = new THREE.Vector3(0, 1, 0),
    dir = new THREE.Vector3(5.5, 5.4, 9).normalize();
  camera.position.copy(target).addScaledVector(dir, 10);
  camera.lookAt(target);
  camera.updateMatrixWorld();
  const inv = camera.quaternion.clone().invert(),
    ty = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)),
    tx = ty * camera.aspect;
  // Iteratively center the projected component bounds, then fit them.
  // The saved neutral bounds never change with cache pulses or lesson state.
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion),
    up = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
  let d = 0;
  for (let pass = 0; pass < 5; pass++) {
    d = 0;
    for (const point of teachingPoints) {
      const v = point.clone().sub(target).applyQuaternion(inv);
      d = Math.max(d, v.z + Math.max(Math.abs(v.x) / tx, Math.abs(v.y) / ty));
    }
    fitted = d * 1.06;
    camera.position.copy(target).addScaledVector(dir, fitted);
    camera.lookAt(target);
    camera.updateMatrixWorld();
    if (pass < 4) {
      let minX = Infinity,
        maxX = -Infinity,
        minY = Infinity,
        maxY = -Infinity;
      for (const point of teachingPoints) {
        const v = point.clone().project(camera);
        minX = Math.min(minX, v.x);
        maxX = Math.max(maxX, v.x);
        minY = Math.min(minY, v.y);
        maxY = Math.max(maxY, v.y);
      }
      target.addScaledVector(right, ((minX + maxX) / 2) * fitted * tx);
      target.addScaledVector(up, ((minY + maxY) / 2) * fitted * ty);
    }
  }
  controls.target.copy(target);
  camera.position.copy(target).addScaledVector(dir, fitted);
  controls.minDistance = fitted * 0.55;
  controls.maxDistance = fitted * 1.8;
  controls.update();
}
new ResizeObserver(fit).observe($("model-stage"));
function theme(value) {
  dark = value;
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  const p = palettes[dark ? "dark" : "light"];
  scene.background = new THREE.Color(p.paper);
  inkMat.color.set(p.ink);
  paths.forEach((line) => line.material.color.set(p.accent));
  for (const [m, k] of materials) m.color.set(p[k]);
  hemi.intensity = dark ? 1.6 : 1.5;
  rim.intensity = dark ? 2.4 : 1.2;
  fill.intensity = dark ? 1.2 : 0.8;
  sun.intensity = dark ? 2.3 : 2.0;
  ground.material.opacity = dark ? 0.35 : 0.18;
}
theme(matchMedia("(prefers-color-scheme: dark)").matches);
$("theme-toggle").onclick = () => {
  theme(!dark);
  $("theme-toggle").setAttribute(
    "aria-label",
    dark ? "Use light theme" : "Use dark theme",
  );
};
fit();
function stageState(beat, progress = 1) {
  const active = !exploring && (moving || previewActive);
  const animating = active && progress < 1;
  const effective = animating && progress < 0.9 ? beat - 1 : beat;
  unsplit.visible = effective < 0;
  inputs.forEach((m, i) => {
    m.visible = effective >= 0 || (beat === 0 && active);
    m.position.set(
      (i - 0.5) * 0.72 * (beat === 0 && animating ? progress : 1),
      0.16,
      0,
    );
  });
  if (beat === 0 && active) unsplit.visible = false;
  const hot = Math.min(3, Math.floor(progress * 4));
  cacheRows.forEach((row, l) =>
    row.forEach((m, i) => {
      const stored = effective >= 3 ? 3 : effective >= 1 ? 2 : 0;
      m.visible =
        i < stored ||
        (active && beat === 1 && i < 2 && progress > (l + 1) * 0.21) ||
        (active && beat === 3 && i === 2 && progress > (l + 1) * 0.21);
      // Reuse reads an existing pair before adding the new position.
      m.scale.setScalar(
        beat === 3 && animating && l === hot && i < 2 ? 1.16 : 1,
      );
    }),
  );
  output.visible = effective >= 1;
  reply.visible = effective >= 2;
  endToken.visible = effective >= 4;
  weights.forEach((g, i) => {
    g.position.y = i * 0.57;
    g.scale.setScalar(1);
  });
  paths.forEach(
    (line, l) =>
      (line.visible = animating && [1, 3].includes(beat) && l === hot),
  );
  cursor.visible = animating && [1, 3].includes(beat);
  cursor.position.set(-1.05, 0.62 + hot * 0.57, 0.55);
  travel.visible = animating && [1, 2, 3, 4].includes(beat);
  promptTravel.visible = travel.visible && beat === 1;
  travel.material = beat >= 2 ? outMat : tokenMat;
  if (travel.visible) {
    const from = new THREE.Vector3(-2.25, 0.8, 0.85),
      to = new THREE.Vector3(-0.45, 2.5, 0);
    if (beat === 3) from.set(-0.2, 0.65, 1.15);
    if (beat === 2) {
      from.set(1.65, 0.7, 0.95);
      to.set(-0.2, 0.55, 1.15);
    }
    if (beat === 4) {
      from.set(1.22, 0.7, 0.95);
      to.set(0.7, 0.55, 1.15);
    }
    travel.position.lerpVectors(from, to, progress);
    travel.position.y += Math.sin(progress * Math.PI) * 0.35;
    if (promptTravel.visible)
      promptTravel.position
        .copy(travel.position)
        .add(new THREE.Vector3(-0.55, 0, -0.15));
  }
  candidates.forEach((g, i) => {
    const p = effective >= 3 ? toy.second[i].p : toy.first[i].p;
    g.children[0].scale.y = (0.1 + p * 0.9) / (0.1 + toy.first[i].p * 0.9);
    g.children[0].position.y = (0.1 + p * 0.9) / 2;
    g.scale.setScalar(
      (effective === 2 && i === 1) || (effective >= 4 && i === 0) ? 1.12 : 1,
    );
  });
  let text =
    effective < 0
      ? 'Input: "The cat"'
      : effective === 0
        ? "The → 11   ·   cat → 24"
        : effective === 1
          ? "sat 60% · slept 30% · ran 10%"
          : effective === 2
            ? 'Draw 0.72 → "slept"'
            : effective === 3
              ? "Cache: 3 positions per layer"
              : 'Reply: "The cat slept."';
  if (animating) {
    text =
      beat === 0
        ? "Text splits → pieces get ID numbers"
        : beat === 1
          ? `Prefill: layer ${hot + 1} of 4 · saving KV`
          : beat === 2
            ? 'Draw 0.72 → append "slept"'
            : beat === 3
              ? `Decode: layer ${hot + 1} of 4 · reuse KV`
              : 'Choose "." → append → length limit';
  }
  $("scene-readout").textContent = text;
  $("scene-readout").dataset.state = String(effective);
}

function connector() {
  const on = exploring || lesson.phase !== "orient";
  $("leaders").classList.toggle("on", on);
  $("part-tag").hidden = !on;
  if (!on) return;
  const i = exploring
    ? selected
    : beats[previewActive ? previewBeat : lesson.beat].part;
  const pt = new THREE.Vector3();
  anchors[i].getWorldPosition(pt);
  pt.y += i === 1 ? 2.2 : 0.6;
  pt.project(camera);
  const x = ((pt.x + 1) * size.w) / 2,
    y = ((-pt.y + 1) * size.h) / 2;
  const tag = $("part-tag").getBoundingClientRect(),
    r = $("model-stage").getBoundingClientRect();
  const lx = tag.left - r.left + tag.width * 0.75,
    ly = tag.bottom - r.top;
  $("leaders").setAttribute("viewBox", `0 0 ${size.w} ${size.h}`);
  $("part-line").setAttribute("d", `M ${lx} ${ly} L ${x} ${y}`);
  $("part-anchor").setAttribute("cx", x);
  $("part-anchor").setAttribute("cy", y);
}
function hint() {
  const e = $("guide-content");
  $("scroll-hint").hidden = !(
    e.scrollHeight > e.clientHeight + 10 &&
    e.scrollTop + e.clientHeight < e.scrollHeight - 10
  );
}
$("guide-content").addEventListener("scroll", hint, { passive: true });
new ResizeObserver(hint).observe($("guide-content"));
function answers(choices, handler) {
  choices.forEach((text, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = text;
    b.onclick = () => handler(i);
    $("answers").append(b);
  });
}
function render() {
  const s = lesson,
    b = beats[s.beat];
  document.body.dataset.phase = exploring
    ? "parts"
    : previewActive
      ? "playing"
      : s.phase;
  $("parts-toggle").textContent = exploring
    ? "Back to the guided journey"
    : "Look at parts one by one";
  $("parts-toggle").setAttribute("aria-expanded", String(exploring));
  $("parts-toggle").disabled = moving;
  $("part-picker").hidden = !exploring;
  $("answers").replaceChildren();
  $("feedback").textContent = "";
  $("read-more").open = false;
  $("back").disabled =
    moving || (exploring ? selected === 0 : s.phase === "orient");
  $("next").disabled = moving;
  $("play").disabled = moving;
  $("play").hidden = exploring;
  $("reset").hidden = exploring;
  $("progress").hidden = exploring;
  $("play").textContent = playing ? "Ⅱ" : "▶";
  $("play").setAttribute(
    "aria-label",
    playing
      ? "Pause the inference sequence"
      : previewActive
        ? "Resume the inference sequence"
        : "Play the inference sequence",
  );
  $("play").title = $("play").getAttribute("aria-label");
  let title = "",
    copy = "",
    more = "",
    next = "Next step";
  if (exploring) {
    title = parts[selected].name;
    copy = parts[selected].copy;
    more =
      "The connector identifies this selected part of the spatial diagram. It is not a wire, bus or physical data path. Turn the model or zoom for another view.";
    next = selected === parts.length - 1 ? "Back to the journey" : "Next part";
    $("part-select").value = String(selected);
    $("scene-readout").textContent = [
      "The → 11 · cat → 24 (illustrative IDs)",
      "4 schematic layers · fixed weights",
      "Each layer: 3 positions × keys + values",
      ". 70% · soundly 20% · outside 10%",
      'Reply: "The cat slept."',
    ][selected];
  } else if (previewActive) {
    title = (playing ? "" : "Paused: ") + beats[previewBeat].name;
    copy = beats[previewBeat].copy;
    more = beats[previewBeat].more;
    next = "Back to my journey";
  } else if (s.phase === "orient") {
    title = "How does a language model write a reply?";
    copy =
      "Your text becomes numbered pieces. A trained model processes them, chooses one new piece, then repeats. Follow one small reply.";
    more =
      "Why a model? Training has already adjusted its learned numbers, called weights. Inference uses those fixed weights to calculate a continuation. This is a toy diagram of a decoder-only language model, not a real model running in your browser.";
    next = "Start learning";
  } else if (["predict", "feedback", "moving", "held"].includes(s.phase)) {
    title = s.phase === "predict" ? b.question : b.name;
    copy = s.phase === "predict" ? "" : b.copy;
    more = b.more;
    if (s.phase === "predict")
      answers(b.choices, (i) => {
        lesson = reduce(lesson, { type: "answer", choice: i });
        render();
      });
    if (s.phase === "feedback")
      $("feedback").textContent = b.feedback[s.answers[s.beat]];
    next =
      s.phase === "held"
        ? s.beat === beats.length - 1
          ? "Try one new case"
          : "Next step"
        : s.phase === "moving"
          ? "Watching the move…"
          : "Watch this move";
  } else if (s.phase === "transfer") {
    title = transfer.question;
    more =
      "The cache stores calculations made for a particular sequence. Think about what changed.";
    answers(transfer.choices, (i) => {
      lesson = reduce(lesson, { type: "transfer", choice: i });
      render();
    });
    next = "See the takeaway";
  } else if (s.phase === "transferFeedback") {
    title =
      s.transfer === transfer.answer
        ? "The prefix matters."
        : "Keep the cache tied to its input.";
    copy = transfer.feedback[s.transfer];
    more = "This is practice with the mechanism, not a mastery score.";
    next = "Put it all together";
  } else {
    title = "A reply, one token at a time.";
    copy =
      "Tokenize. Prefill and save keys and values. Choose a token. Decode the new token using the cache. Choose, append, repeat. The learned weights stay fixed.";
    more =
      "Why this order? The first next-token scores come from prefill. Later scores come from decode passes. Saved keys and values avoid repeated projections, not all computation. Sampling chooses a continuation; it does not prove that continuation is true.";
    next = "Run the whole sequence";
  }
  $("step-title").textContent = title;
  $("step-copy").textContent = copy;
  $("step-copy").hidden = !copy;
  $("more-copy").textContent = more;
  $("next").textContent = next + " →";
  $("part-tag").textContent = exploring
    ? parts[selected].name
    : previewActive
      ? beats[previewBeat].tag
      : b.tag;
  $("progress").replaceChildren();
  const active =
    s.phase === "orient"
      ? 0
      : ["transfer", "transferFeedback", "takeaway"].includes(s.phase)
        ? 6
        : s.beat + 1;
  for (let i = 0; i < 7; i++) {
    const dot = document.createElement("i");
    dot.className = i === active ? "active" : "";
    $("progress").append(dot);
  }
  $("progress").setAttribute(
    "aria-label",
    `Journey position ${active + 1} of 7`,
  );
  if (!moving && !previewActive && !exploring)
    stageState(
      s.phase === "orient"
        ? -1
        : ["predict", "feedback"].includes(s.phase)
          ? s.beat - 1
          : s.beat,
    );
  requestAnimationFrame(hint);
}
function startMove() {
  if (moving) return;
  lesson = reduce(lesson, { type: "move" });
  moving = true;
  elapsed = 0;
  render();
}
$("next").onclick = () => {
  if (moving) return;
  if (exploring) {
    if (selected === parts.length - 1) {
      exploring = false;
    } else selected++;
    render();
    return;
  }
  if (previewActive) {
    playing = false;
    previewActive = false;
    render();
    return;
  }
  if (lesson.phase === "orient") lesson = reduce(lesson, { type: "start" });
  else if (["predict", "feedback"].includes(lesson.phase)) {
    startMove();
    return;
  } else if (lesson.phase === "held") lesson = reduce(lesson, { type: "next" });
  else if (["transfer", "transferFeedback"].includes(lesson.phase))
    lesson = reduce(lesson, { type: "finish" });
  else {
    previewActive = true;
    playing = true;
    elapsed = 0;
    previewBeat = 0;
  }
  render();
  $("guide-content").scrollTop = 0;
};
$("back").onclick = () => {
  if (moving) return;
  if (exploring) selected = Math.max(0, selected - 1);
  else if (previewActive) {
    previewActive = false;
    playing = false;
  } else lesson = reduce(lesson, { type: "previous" });
  render();
};
$("parts-toggle").onclick = () => {
  if (moving) return;
  exploring = !exploring;
  if (exploring) {
    phaseBeforePreview = playing;
    playing = false;
    selected = 0;
    stageState(4);
  } else {
    playing = !!phaseBeforePreview;
    if (previewActive)
      stageState(previewBeat, reduced ? 1 : Math.min(elapsed / 2.8, 1));
  }
  render();
};
$("part-select").replaceChildren(...parts.map((p, i) => new Option(p.name, i)));
$("part-select").onchange = (e) => {
  selected = Number(e.target.value);
  render();
};
$("reset").onclick = () => {
  lesson = initial();
  moving = false;
  playing = false;
  previewActive = false;
  exploring = false;
  elapsed = 0;
  render();
};
$("play").onclick = () => {
  if (moving) return;
  playing = !playing;
  if (!previewActive) {
    previewActive = true;
    elapsed = 0;
    previewBeat = 0;
  }
  render();
};
$("zoom-in").onclick = () => {
  camera.position
    .sub(controls.target)
    .multiplyScalar(0.85)
    .add(controls.target);
  controls.update();
};
$("zoom-out").onclick = () => {
  camera.position
    .sub(controls.target)
    .multiplyScalar(1.15)
    .add(controls.target);
  controls.update();
};
$("reset-view").onclick = fit;
$("limits-open").onclick = () => $("limits").showModal();
$("limits-close").onclick = () => $("limits").close();
$("fullscreen").onclick = async () => {
  if (document.fullscreenElement) {
    await document.exitFullscreen();
    return;
  }
  if ($("workshop").classList.contains("fullscreen-fallback")) {
    $("workshop").classList.remove("fullscreen-fallback");
    document.body.classList.remove("focus-mode");
    return;
  }
  try {
    await $("workshop").requestFullscreen();
  } catch {
    $("workshop").classList.add("fullscreen-fallback");
    document.body.classList.add("focus-mode");
  }
  fit();
};
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    $("workshop").classList.remove("fullscreen-fallback");
    document.body.classList.remove("focus-mode");
  }
  if (e.repeat && ["Enter", " "].includes(e.key) && e.target.closest("button"))
    e.preventDefault();
});
const clock = new THREE.Clock();
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.04);
  if (moving || playing) {
    elapsed += dt;
    const duration = playing ? 2.8 : reduced ? 0.001 : 1.4;
    const t = Math.min(elapsed / duration, 1);
    stageState(playing ? previewBeat : lesson.beat, reduced ? 1 : t);
    if (t === 1) {
      if (moving) {
        moving = false;
        lesson = reduce(lesson, { type: "settle" });
        render();
      } else {
        elapsed = 0;
        previewBeat = (previewBeat + 1) % beats.length;
        render();
      }
    }
  }
  controls.update();
  connector();
  renderer.render(scene, camera);
}
render();
frame();
export function evidence() {
  return {
    lesson: structuredClone(lesson),
    moving,
    playing,
    previewActive,
    elapsed,
    previewBeat,
    travel: travel.position.toArray(),
    triangles: renderer.info.render.triangles,
    modelSamples: [
      [-0.45, 2.32, 0],
      [1.5, 2.055, -0.88],
      [-2.61, 0.65, 0.85],
      [2.5, 0.18, 1.1],
    ].map((a) => {
      const v = new THREE.Vector3(...a).project(camera),
        r = $("model-stage").getBoundingClientRect();
      return {
        x: r.x + ((v.x + 1) * r.width) / 2,
        y: r.y + ((1 - v.y) * r.height) / 2,
      };
    }),
    exploring,
    selected,
    distance: camera.position.distanceTo(controls.target),
    camera: camera.position.toArray(),
    target: controls.target.toArray(),
    cacheVisible: cacheRows.map((r) => r.filter((x) => x.visible).length),
    chosen: choose(toy.first, toy.draw),
    size,
  };
}
