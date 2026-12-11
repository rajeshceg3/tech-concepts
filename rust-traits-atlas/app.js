/* The Trait Atlas — ZET-LEARN-025. Vanilla JS, no build. */
"use strict";

/* ---------- helpers ---------- */
const $=s=>document.querySelector(s);
function el(html){const t=document.createElement("template");t.innerHTML=html.trim();return t.content.firstElementChild}
const ROMAN=["I","II","III","IV","V","VI","VII","VIII","IX","X"];
function roman(n){return n<=10?ROMAN[n-1]:String(n)}
function lcRoman(n){const r=["i","ii","iii","iv","v","vi","vii","viii","ix","x","xi","xii","xiii","xiv","xv","xvi","xvii","xviii"];return r[n-1]||String(n)}
const reduceMotion=matchMedia("(prefers-reduced-motion: reduce)").matches;
const isPhone=()=>matchMedia("(max-width:899px)").matches;

/* ---------- tiny audio (off by default) ---------- */
let audioOn=false,actx=null;
function tone(f,dur,type="sine",gain=.08,when=0){
  if(!audioOn)return;
  actx=actx||new (window.AudioContext||window.webkitAudioContext)();
  const t=actx.currentTime+when,o=actx.createOscillator(),g=actx.createGain();
  o.type=type;o.frequency.value=f;
  g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);
  o.connect(g).connect(actx.destination);o.start(t);o.stop(t+dur+.02);
}
const sndClick=()=>tone(2200,.05,"square",.035);
const sndStamp=()=>{tone(140,.16,"triangle",.14);tone(70,.2,"sine",.12,.01)};
const sndReject=()=>{tone(160,.12,"sawtooth",.07);tone(120,.16,"sawtooth",.06,.08)};
const sndOk=()=>{tone(523,.1,"sine",.07);tone(784,.16,"sine",.07,.09)};
const sndPage=()=>{tone(880,.09,"sine",.045);tone(660,.12,"sine",.035,.06)};
const sndClunk=()=>tone(90,.22,"triangle",.16);

/* ---------- engraved glyphs ---------- */
const GLYPH={
hound:`<svg class="glyph" viewBox="0 0 40 40" fill="none" stroke="#43330f" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8 26c0-6 4-9 8-10l1-6 3 3 4-4 1 5c4 1 7 4 7 9v3"/><path d="M12 29v5M18 29v6M26 29v6M31 28v5"/><circle cx="19" cy="12" r="1.1" fill="#43330f"/><path d="M13 8l-3-3M26 7l2-4"/></svg>`,
automaton:`<svg class="glyph" viewBox="0 0 40 40" fill="none" stroke="#43330f" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="11" y="14" width="18" height="15" rx="3"/><circle cx="17" cy="20" r="1.6" fill="#43330f"/><circle cx="23" cy="20" r="1.6" fill="#43330f"/><path d="M16 25h8M20 14V9M17 9h6"/><path d="M11 18H7M29 18h4M15 29v5M25 29v5"/></svg>`,
orrery:`<svg class="glyph" viewBox="0 0 40 40" fill="none" stroke="#43330f" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="20" cy="20" r="4"/><ellipse cx="20" cy="20" rx="12" ry="5" transform="rotate(-24 20 20)"/><ellipse cx="20" cy="20" rx="12" ry="5" transform="rotate(28 20 20)"/><circle cx="30" cy="13" r="1.6" fill="#43330f"/><path d="M20 28v6M15 36h10"/></svg>`,
press:`<svg viewBox="0 0 60 60" fill="none" stroke="#43330f" stroke-width="2" stroke-linecap="round"><path d="M30 6v14M18 20h24v8H18zM14 40h32M20 46h20"/><path d="M18 28v6M42 28v6"/></svg>`,
};

/* wash blobs per spread hue */
const HUES=["#c98f3a","#7a94a8","#7d9b76","#b56a4e","#8f7a9e","#7a94a8","#c98f3a","#7d9b76"];
function washes(host,hue,seed){
  const spots=[[12,8,150,.16],[78,16,190,.13],[20,78,200,.15],[85,72,150,.12],[50,45,260,.07]];
  spots.forEach((s,i)=>{
    const w=document.createElement("i");w.className="wash";
    const rot=(seed*37+i*53)%360;
    w.style.cssText=`left:${s[0]-18}%;top:${s[1]-16}%;width:${s[2]}px;height:${s[2]*.72}px;
      background:radial-gradient(closest-side,${hue} 0%,transparent 72%);opacity:${s[3]};
      border-radius:${38+(seed*13+i*29)%30}% ${62-(i*17)%28}% ${45+(i*23)%30}% ${55-(i*11)%24}%/${52+(i*19)%26}% ${44+(i*7)%22}% ${58-(i*13)%26}% ${42+(i*31)%24}%;
      transform:rotate(${rot}deg)`;
    host.appendChild(w);
  });
}

/* token maker */
function token(kind,name,signed){
  const t=el(`<button type="button" class="token${signed?" signed":""}" data-kind="${kind}" aria-label="${name} token">${GLYPH[kind]}<span class="tname">${name}</span><span class="ribbon">Speak</span></button>`);
  if(signed)t.dataset.signed=1;
  return t;
}
function slip(html,cls=""){
  return el(`<div class="slip ${cls}">${html}</div>`);
}
function dial(host,x,y,cap,val){
  const d=el(`<div class="dial" style="left:${x}%;top:${y}%"><span class="win">${val}</span><span class="cap">${cap}</span></div>`);
  host.appendChild(d);
  return {d,
    set(v){const w=d.querySelector(".win");if(w.textContent==String(v))return;w.textContent=v;if(!reduceMotion){w.classList.remove("flip");void w.offsetWidth;w.classList.add("flip")}}};
}
function machine(title){
  return el(`<div class="machine"><span class="plate-label">${title}</span><div class="engrave-frame"></div></div>`);
}

/* spot illustrations for the narrative page (engraved line art) */
const SK=`stroke="#8a6b3f" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
const SPOT=[
`<svg viewBox="0 0 260 120" ${SK}><circle cx="48" cy="32" r="24"/><circle cx="48" cy="32" r="18" stroke-dasharray="2 3"/><circle cx="48" cy="88" r="24"/><circle cx="48" cy="88" r="18" stroke-dasharray="2 3"/><path d="M76 30 Q120 30 146 54 M76 90 Q120 90 146 68" stroke-dasharray="4 4"/><rect x="146" y="48" width="92" height="38" rx="4"/><path d="M155 58h74M155 67h54M155 76h66"/></svg>`,
`<svg viewBox="0 0 260 120" ${SK}><rect x="60" y="18" width="120" height="72" rx="8"/><path d="M74 36h74M74 52h92M74 68h40"/><circle cx="196" cy="84" r="17" fill="rgba(163,59,46,.18)"/><circle cx="196" cy="84" r="17" stroke="#a33b2e"/><path d="M189 84l5 6 9-11" stroke="#a33b2e"/></svg>`,
`<svg viewBox="0 0 260 120" ${SK}><circle cx="60" cy="60" r="26"/><circle cx="60" cy="60" r="20" stroke-dasharray="2 3"/><circle cx="190" cy="60" r="30" stroke-dasharray="5 4"/><path d="M92 60h62M146 54l10 6-10 6"/></svg>`,
`<svg viewBox="0 0 260 120" ${SK}><path d="M96 104V58Q96 26 130 26Q164 26 164 58V104"/><rect x="102" y="46" width="56" height="16" rx="4"/><circle cx="34" cy="104" r="10"/><circle cx="62" cy="104" r="10"/><circle cx="196" cy="104" r="10" stroke-dasharray="3 3"/><path d="M12 116h236" stroke-dasharray="6 4"/></svg>`,
`<svg viewBox="0 0 260 120" ${SK}><circle cx="130" cy="62" r="38"/><path d="M130 62L130 32 M130 62L156 76"/><circle cx="130" cy="62" r="4" fill="#8a6b3f"/><path d="M130 18v8M168 84l-6 5M92 84l6 5"/><path d="M104 40q-10 8-12 22M156 36q12 10 13 26" stroke-dasharray="3 3"/></svg>`,
`<svg viewBox="0 0 260 120" ${SK}><rect x="24" y="30" width="26" height="20" rx="3"/><rect x="24" y="58" width="26" height="20" rx="3"/><rect x="24" y="86" width="26" height="20" rx="3"/><rect x="170" y="52" width="40" height="28" rx="4"/><path d="M210 60h22M210 72h14"/><path d="M56 40h80q26 0 30 14M56 68h84M56 96h96q14 0 16-12" stroke-dasharray="4 4"/></svg>`,
`<svg viewBox="0 0 260 120" ${SK}><rect x="96" y="18" width="68" height="26" rx="4"/><path d="M110 30h44M130 44v16"/><circle cx="130" cy="84" r="24"/><circle cx="130" cy="84" r="18" stroke-dasharray="2 3"/><path d="M84 20l-8-8M176 20l8-8M70 60l-10-4M190 60l10-4" stroke-dasharray="3 3"/></svg>`,
`<svg viewBox="0 0 260 120" ${SK}><path d="M30 92 Q70 40 120 62 Q170 84 226 36" stroke-dasharray="5 5"/><circle cx="30" cy="92" r="5" fill="#8a6b3f"/><circle cx="226" cy="36" r="5" fill="#8a6b3f"/><g transform="translate(226,84)"><circle r="13"/><path d="M0 -13 L3 0 L0 13 L-3 0 Z" fill="#8a6b3f"/></g></svg>`];

/* ================= SPREADS ================= */
const SPREADS=[
/* ---- 1 · why ---- */
{
 q:`Why do we need traits at all?`,
 a:[`A hound barks. An automaton beeps. <b>Both can speak.</b>`,
    `You want one function that announces <i>anything that speaks</i>, today two types, tomorrow twenty.`,
    `Without a shared name for &ldquo;can speak&rdquo;, you write the function again for every new type. The press opposite shows the waste.`],
 plaque:null,
 margin:`Stamp an announcement slip for each type. Watch the dial.`,
 title:`The Scribe's Duplicating Press`,
 build(stage,setHint){
  stage.appendChild(machine("The Scribe's Duplicating Press"));
  const pressArt=el(`<div style="position:absolute;left:32%;top:26%;width:22%;opacity:.5">${GLYPH.press}</div>`);
  stage.appendChild(pressArt);
  const hound=token("hound","Hound"),auto=token("automaton","Automaton");
  hound.style.cssText+="left:5%;top:15%";auto.style.cssText+="left:5%;top:51%";
  hound.classList.add("pulse");
  const d=dial(stage,80,74,"functions",0);
  const mkSlip=(t,y,name)=>{const s=slip(`<span class="kw">fn</span> <span class="fn">announce</span>(x: &amp;${name}) {\n    println!(<span class="st">"{}"</span>, x.speak());\n}`,"");
    s.style.cssText=`left:37%;top:${y}%`;s.classList.add("print");return s};
  let n=0,ghost=null;
  const trayCap=el(`<div style="position:absolute;left:37%;top:8%;font-size:12.5px;font-style:italic;letter-spacing:.02em;color:var(--brass-ink);text-shadow:0 1px 0 rgba(255,244,214,.5)">printed &amp; filed</div>`);
  stage.append(trayCap,hound,auto);
  function stamp(kind,name,tk){
    if(tk.dataset.done)return;sndStamp();tk.dataset.done=1;tk.classList.remove("pulse");
    n++;d.set(n);
    const y=[16,42,68][n-1];stage.appendChild(mkSlip(kind,y,name));
    if(n===2){setHint("Two types, two copies of the same function.");
      ghost=token("orrery","Orrery");ghost.style.cssText+="left:5%;top:80%;opacity:.45;transform:scale(.85)";
      ghost.classList.add("pulse");stage.appendChild(ghost);
      ghost.addEventListener("click",()=>stamp("orrery","Orrery",ghost));}
    if(n===3){setHint("A third type? A third copy to keep in sync. There must be a better shape.");sndClunk();}
  }
  hound.addEventListener("click",()=>stamp("hound","Hound",hound));
  auto.addEventListener("click",()=>stamp("auto","Automaton",auto));
  setHint("Tap a medallion. The scribe prints.");
 }
},
/* ---- 2 · what ---- */
{
 q:`What is a trait?`,
 a:[`A trait is a <b>contract</b>: a name for a set of methods.`,
    `It declares <i>what</i> a type can do, never <i>how</i>. <code>trait Speak</code> says: whoever signs must provide a <code>speak</code> method that returns a <code>String</code>.`,
    `Nothing else exists yet. No body, no behavior. Just the <b>shape of a promise</b>.`],
 plaque:null,
 margin:`Set each line of the contract into the plaque.`,
 title:`The Contract Plaque`,
 build(stage,setHint){
  stage.appendChild(machine("The Contract Plaque"));
  const frame=el(`<div style="position:absolute;left:9%;top:12%;width:82%;height:34%;border:2px dashed rgba(90,66,26,.65);border-radius:10px;padding:12px 16px;display:flex;flex-direction:column;justify-content:space-evenly"></div>`);
  stage.appendChild(frame);
  const lines=[
   `<span class="kw">trait</span> <span class="ty">Speak</span> {`,
   `    <span class="kw">fn</span> <span class="fn">speak</span>(&amp;self) -&gt; <span class="ty">String</span>;`,
   `}`];
  const slots=lines.map(()=>{const s=el(`<div style="height:22px;border-radius:5px;background:rgba(90,66,26,.12);font-family:var(--mono);font-size:12.5px;color:var(--brass-ink)"></div>`);frame.appendChild(s);return s});
  const tiles=lines.map((ln,i)=>{
    const t=el(`<button type="button" class="b-btn" style="left:${8+i*30}%;top:${62+(i%2)*14}%;transform:rotate(${(i-1)*4}deg)">${ln}</button>`);
    t.style.position="absolute";
    t.addEventListener("click",()=>{
      if(t.dataset.set)return;t.dataset.set=1;sndClick();
      slots[i].innerHTML=ln;slots[i].style.background="transparent";
      slots[i].style.textShadow="0 1px 0 rgba(255,244,214,.5)";
      t.style.transition="opacity .35s,transform .35s";t.style.opacity=0;t.style.pointerEvents="none";
      const done=[...frame.parentElement.querySelectorAll(".b-btn")].every(b=>b.dataset.set);
      if(done){
        const seal=el(`<div class="seal in" style="right:6%;top:38%">S</div>`);stage.appendChild(seal);sndStamp();
        const sock=el(`<div style="position:absolute;left:26%;top:56%;width:48%;height:16%;border:2px dashed rgba(90,66,26,.5);border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:12px;font-style:italic;color:var(--ink-faint);opacity:0;transition:opacity .8s">a socket, waiting for a type to sign</div>`);
        stage.appendChild(sock);requestAnimationFrame(()=>sock.style.opacity=1);
        setHint("A contract with no body — only a shape. Next: who signs it?");sndOk();
      }
    });
    stage.appendChild(t);return t});
  setHint("Tap the loose lines to engrave them.");
 }
},
/* ---- 3 · how ---- */
{
 q:`How does a type sign the contract?`,
 a:[`With an <code>impl</code> block, the type supplies the <b>how</b>: the actual body.`,
    `Signing is the type's own choice; the compiler checks the signature matches the contract <i>exactly</i>. <b>No body, no seat.</b>`],
 plaque:`<span class="kw">impl</span> <span class="ty">Speak</span> <span class="kw">for</span> <span class="ty">Hound</span> {
    <span class="kw">fn</span> <span class="fn">speak</span>(&amp;self) -&gt; <span class="ty">String</span> {
        <span class="st">"Woof!"</span>.to_string()
    }
}`,
 margin:`Seat each medallion at the Speak socket. One of them has not signed.`,
 title:`The Signing Desk`,
 build(stage,setHint){
  stage.appendChild(machine("The Signing Desk"));
  const seats=el(`<div style="position:absolute;left:0;top:17%;width:100%;display:flex;justify-content:center;gap:9%"></div>`);
  const seatEls=[0,1].map(()=>el(`<div style="width:88px;height:88px;border-radius:50%;border:2.5px dashed rgba(90,66,26,.6);display:flex;align-items:flex-end;justify-content:center;padding-bottom:6px"></div>`));
  seatEls[0].innerHTML+=`<span style="position:absolute;margin-top:96px;font-size:11px;color:var(--brass-ink)"></span>`;
  seats.append(...seatEls);stage.appendChild(seats);
  const socketLbl=el(`<div style="position:absolute;left:0;top:9%;width:100%;text-align:center;font-family:var(--mono);font-size:12px;color:var(--brass-ink);text-shadow:0 1px 0 rgba(255,244,214,.5)">socket · trait Speak</div>`);
  stage.appendChild(socketLbl);
  const hound=token("hound","Hound"),orrery=token("orrery","Orrery");
  hound.style.cssText+="left:10%;top:62%;transition:left .7s cubic-bezier(.4,.1,.3,1),top .7s cubic-bezier(.4,.1,.3,1),transform .18s";
  orrery.style.cssText+="left:64%;top:62%;transition:left .7s cubic-bezier(.4,.1,.3,1),top .7s cubic-bezier(.4,.1,.3,1),transform .18s";
  hound.classList.add("pulse");
  stage.append(hound,orrery);
  let signBtn=null,seated=0;
  function seat(tk,name,word){
    tk.dataset.seated=1;tk.classList.remove("pulse");
    const idx=name==="Hound"?0:1;
    tk.style.left=(18+idx*30)+"%";tk.style.top="19%";
    sndStamp();tk.classList.add("signed");
    const p=el(`<div class="puff" style="left:${16+idx*32}%;top:44%">${word}</div>`);stage.appendChild(p);
    setTimeout(()=>{p.style.transition="opacity .6s";p.style.opacity=0},2400);
    seated++;
    if(seated===2){setHint("Both signed, both seated. The contract holds.");sndOk();
      stage.querySelectorAll(".slip").forEach(x=>x.remove());
      if(signBtn){signBtn.remove();signBtn=null}}
    else if(name==="Hound")setHint("Hound signed and seated. Now try the Orrery.");
  }
  hound.addEventListener("click",()=>{if(hound.dataset.seated)return;seat(hound,"Hound","Woof!")});
  orrery.addEventListener("click",()=>{
    if(orrery.dataset.seated)return;
    if(!orrery.dataset.signed){
      sndReject();orrery.classList.remove("rattle");void orrery.offsetWidth;orrery.classList.add("rattle");
      const old=stage.querySelector(".slip.err");if(old)old.remove();
      const e=slip(`error: the trait \`<span class="ty">Speak</span>\` is not\nimplemented for \`<span class="ty">Orrery</span>\``,"err print");
      e.style.cssText+="left:6%;top:44%";stage.appendChild(e);
      if(!signBtn){
        signBtn=el(`<button type="button" class="b-btn" style="left:24%;top:82%">sign: impl Speak for Orrery</button>`);
        signBtn.addEventListener("click",()=>{
          sndStamp();signBtn.disabled=true;
          const s=slip(`<span class="kw">impl</span> <span class="ty">Speak</span> <span class="kw">for</span> <span class="ty">Orrery</span> { <span class="cm">/* "Hum." */</span> }`,"print stamp-ok");
          s.style.cssText+="left:34%;top:44%";stage.appendChild(s);
          orrery.dataset.signed=1;orrery.classList.add("signed","pulse");
          setHint("Signed. Seat it.");
        });
        stage.appendChild(signBtn);
      }
      setHint("The compiler refuses: no signature, no seat.");
    }else seat(orrery,"Orrery","Hum.");
  });
  setHint("Tap the Hound to seat it.");
 }
},
/* ---- 4 · why powerful ---- */
{
 q:`Why is this powerful?`,
 a:[`Because one function now accepts <b>anything that signed</b>.`,
    `The <code>T: Speak</code> is a <b>trait bound</b>: the rule engraved on the gate. Write the function once; every signer, present and future, walks through. A type that never signed is stopped at the gate <b>at compile time</b>, before the program can ever run.`],
 plaque:`<span class="kw">fn</span> <span class="fn">announce</span>&lt;<span class="ty">T</span>: <span class="ty">Speak</span>&gt;(t: <span class="ty">T</span>) {
    println!(<span class="st">"{}"</span>, t.speak());
}`,
 margin:`Send each medallion through the gate. Count how many functions you wrote: still one.`,
 title:`The Gate of Bounds`,
 build(stage,setHint){
  stage.appendChild(machine("The Gate of Bounds"));
  const gate=el(`<div style="position:absolute;left:56%;top:8%;width:34%;height:56%">
    <svg viewBox="0 0 120 170" width="100%" height="100%">
      <path d="M14 168V70Q14 18 60 18Q106 18 106 70V168" fill="none" stroke="#7d6132" stroke-width="11"/>
      <path d="M14 168V70Q14 18 60 18Q106 18 106 70V168" fill="none" stroke="#e8cd94" stroke-width="4" opacity=".7"/>
      <rect x="18" y="52" width="84" height="26" rx="7" fill="url(#beamg)" stroke="#6b5226" stroke-width="1.5"/>
      <defs><linearGradient id="beamg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8cd94"/><stop offset="1" stop-color="#a5824a"/></linearGradient></defs>
      <text x="60" y="70" text-anchor="middle" font-family="ui-monospace,Menlo,monospace" font-size="13" font-weight="700" fill="#43330f">T: Speak</text>
    </svg></div>`);
  stage.appendChild(gate);
  const beam=gate.querySelector("rect");
  const belt=el(`<div style="position:absolute;left:2%;top:72%;width:96%;border-top:3px dashed rgba(90,66,26,.55)"></div>`);
  stage.appendChild(belt);
  const d=dial(stage,4,84,"announcements",0);
  const mk=(kind,name,x,signed,word)=>{const t=token(kind,name,signed);t.style.cssText+=`left:${x}%;top:64%;transition:left .9s cubic-bezier(.45,.05,.3,1),transform .18s`;t.dataset.word=word;stage.appendChild(t);return t};
  const hound=mk("hound","Hound",2,true,"Woof!");
  const auto=mk("automaton","Automaton",19,true,"Beep!");
  const orr=mk("orrery","Orrery",36,false,"Hum.");
  hound.classList.add("pulse");
  let passed=0,signBtn=null;
  function pass(t){
    const old=stage.querySelector(".slip.err");if(old)old.remove();
    if(signBtn){signBtn.remove();signBtn=null}
    const ex=[[83,26],[83,50],[83,74]][Math.min(passed,2)];
    t.style.left=ex[0]+"%";t.style.top=ex[1]+"%";t.style.transition+=" ,top .9s cubic-bezier(.45,.05,.3,1)";t.style.transform="scale(.6)";
    setTimeout(()=>{beam.setAttribute("fill","#d9e8b8");sndOk();
      const p=el(`<div class="puff" style="left:70%;top:44%">${t.dataset.word}</div>`);stage.appendChild(p);
      setTimeout(()=>{p.style.transition="opacity .6s";p.style.opacity=0},2200);
      setTimeout(()=>beam.setAttribute("fill","url(#beamg)"),500);
    },880);
    passed++;d.set(passed);
    t.dataset.done=1;t.classList.remove("pulse");
    const nxt=[hound,auto,orr].find(x=>!x.dataset.done&&(x.dataset.signed||true));if(nxt)nxt.classList.add("pulse");
    if(passed===3)setHint("Three types through. You wrote announce once.");
  }
  [hound,auto,orr].forEach(t=>t.addEventListener("click",()=>{
    if(t.dataset.done)return;sndClick();
    if(t.dataset.signed){pass(t);if(passed===0)setHint("Signed types walk through.");}
    else{
      sndReject();t.classList.remove("rattle");void t.offsetWidth;t.classList.add("rattle");
      const old=stage.querySelector(".slip.err");if(old)old.remove();
      const e=slip(`error: the trait bound\n\`<span class="ty">Orrery</span>: <span class="ty">Speak</span>\` is not satisfied`,"err print");
      e.style.cssText+="left:4%;top:26%";stage.appendChild(e);
      if(!signBtn){signBtn=el(`<button type="button" class="b-btn" style="left:4%;top:47%">sign: impl Speak for Orrery</button>`);
        signBtn.addEventListener("click",()=>{sndStamp();signBtn.disabled=true;orr.dataset.signed=1;orr.classList.add("signed","pulse");setHint("Signed. Send it through again.");});
        stage.appendChild(signBtn);}
      setHint("Stopped before the program ever runs, at compile time, not at runtime.");
    }
  }));
  setHint("Tap a medallion to send it through the gate.");
 }
},
/* ---- 5 · defaults ---- */
{
 q:`Must every method be written?`,
 a:[`No. A trait may carry a <b>default body</b>. Signers get it for free, and may <b>override</b> it with their own.`,
    `Defaults make a contract cheap to sign: implement one method, inherit the rest.`,
    `<code>Iterator</code> hands you more than seventy methods. You write only <code>next</code>.`],
 plaque:`<span class="kw">trait</span> <span class="ty">Describe</span> {
    <span class="kw">fn</span> <span class="fn">describe</span>(&amp;self) -&gt; <span class="ty">String</span> {
        <span class="st">"a thing"</span>.to_string() <span class="cm">// default</span>
    }
}`,
 margin:`Pull the override lever, then back. The signer chooses.`,
 title:`The Default Dial`,
 build(stage,setHint){
  stage.appendChild(machine("The Default Dial"));
  const tk=token("hound","Hound");tk.style.cssText+="left:38%;top:12%";tk.querySelector(".ribbon").textContent="Describe";tk.classList.add("signed","pulse");
  stage.appendChild(tk);
  const leverWrap=el(`<div style="position:absolute;left:70%;top:56%;display:flex;flex-direction:column;align-items:center;gap:6px">
     <div class="lever" id="ovLever"><div class="knob"></div></div>
     <span class="cap" style="font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--brass-ink);text-shadow:0 1px 0 rgba(255,244,214,.5)">override</span></div>`);
  stage.appendChild(leverWrap);
  const lever=leverWrap.querySelector(".lever");lever.style.position="relative";lever.style.cursor="pointer";
  let cur=null,over=false;
  function printSlip(){
    if(cur)cur.remove();
    cur=slip(over?`<span class="fn">describe</span>() -&gt; <span class="st">"a very good hound"</span>`:`<span class="fn">describe</span>() -&gt; <span class="st">"a thing"</span>  <span class="cm">// default</span>`,"print");
    cur.style.cssText+=`left:8%;top:56%;${over?"":"opacity:.88"}`;
    if(over)cur.classList.add("stamp-ok");
    stage.appendChild(cur);sndStamp();
  }
  tk.addEventListener("click",()=>{tk.classList.remove("pulse");printSlip();
    setHint(over?"Its own words, overriding the default.":"The default body, inherited free. Pull the lever.");});
  lever.addEventListener("click",()=>{over=!over;lever.classList.toggle("down",over);sndClunk();
    if(cur)printSlip();
    setHint(over?"Override: the signer's own body wins.":"Back to the inherited default.");});
  setHint("Tap the Hound to call describe().");
 }
},
/* ---- 6 · dispatch ---- */
{
 q:`One machine, or one per type?`,
 a:[`<b>Static dispatch</b> (<code>impl Speak</code>): the compiler stamps a bespoke copy of the function per type (<i>monomorphization</i>). No dynamic method lookup; actual performance depends on the code and workload.`,
    `<b>Dynamic dispatch</b> (<code>&amp;dyn Speak</code>): one copy; a pointer table (<i>vtable</i>) picks the method at runtime. The indirection buys a superpower: one <code>Vec&lt;Box&lt;dyn Speak&gt;&gt;</code> holding a <b>mixed menagerie</b>.`],
 plaque:`<span class="kw">fn</span> <span class="fn">f</span>(x: <span class="kw">impl</span> <span class="ty">Speak</span>)   <span class="cm">// static</span>
<span class="kw">fn</span> <span class="fn">g</span>(x: &amp;<span class="kw">dyn</span> <span class="ty">Speak</span>)   <span class="cm">// dynamic</span>
<span class="kw">let</span> zoo: <span class="ty">Vec</span>&lt;<span class="ty">Box</span>&lt;<span class="kw">dyn</span> <span class="ty">Speak</span>&gt;&gt;;`,
 margin:`Flip the engine between STATIC and DYNAMIC. Stamp in each mode.`,
 title:`The Dispatch Engine`,
 build(stage,setHint){
  stage.appendChild(machine("The Dispatch Engine"));
  const leverWrap=el(`<div style="position:absolute;left:42%;top:6%;display:flex;align-items:center;gap:10px">
    <span style="font-family:var(--mono);font-size:11px;font-weight:700;color:var(--brass-ink);text-shadow:0 1px 0 rgba(255,244,214,.5)">STATIC</span>
    <div class="lever" style="position:relative;width:30px;height:64px;cursor:pointer"><div class="knob" style="width:20px;height:20px"></div></div>
    <span style="font-family:var(--mono);font-size:11px;color:var(--brass-ink);opacity:.55;text-shadow:0 1px 0 rgba(255,244,214,.5)">DYNAMIC</span></div>`);
  stage.appendChild(leverWrap);
  const lever=leverWrap.querySelector(".lever");
  const L=leverWrap.children[0],R=leverWrap.children[2];
  const pressBtn=el(`<button type="button" class="b-btn" style="left:6%;top:12%;font-size:13px;padding:10px 16px">⚙ stamp</button>`);
  stage.appendChild(pressBtn);
  const d1=dial(stage,84,10,"copies",0),d2=dial(stage,84,30,"pointers",0);
  d2.d.style.opacity=.35;
  const tray=el(`<div style="position:absolute;left:6%;bottom:6%;width:88%;height:26%;border:2px dashed rgba(90,66,26,.55);border-radius:10px;display:flex;align-items:center;justify-content:center;gap:5%;font-family:var(--mono);font-size:11px;color:var(--brass-ink)">Vec&lt;Box&lt;dyn Speak&gt;&gt; — empty</div>`);
  stage.appendChild(tray);
  let dyn=false,sc=0,dc=0;
  function setMode(toDyn){
    dyn=toDyn;lever.classList.toggle("down",dyn);sndClunk();
    L.style.opacity=dyn?.55:1;R.style.opacity=dyn?1:.55;L.style.fontWeight=dyn?400:700;R.style.fontWeight=dyn?700:400;
    d2.d.style.opacity=dyn?1:.35;
    setHint(dyn?"One machine. Tokens join the menagerie by pointer.":"Every type gets its own stamped copy.");
  }
  lever.addEventListener("click",()=>setMode(!dyn));
  pressBtn.addEventListener("click",()=>{
    sndStamp();
    if(!dyn){
      sc++;d1.set(sc);
      const c=el(`<div class="chip" style="position:absolute;width:34px;height:26px;border-radius:5px;background:linear-gradient(160deg,#f7e8bd,#d9b877);border:2px solid #5d451f;box-shadow:0 2px 5px rgba(45,32,10,.5),inset 0 1px 0 rgba(255,246,220,.8);left:${10+sc*9}%;top:${34+(sc%2)*8}%;transform:rotate(${(sc*17)%14-7}deg)"></div>`);
      stage.appendChild(c);
      setHint(`Copy ${sc}: a bespoke machine per type. Zero lookup.`);
    }else{
      dc++;d1.set(1);d2.set(dc);
      const kinds=["hound","automaton","orrery"],names=["Hound","Automaton","Orrery"];
      const i=(dc-1)%3;
      const t=token(kinds[i],names[i],true);t.style.cssText+=`left:${10+i*27}%;bottom:8%;transform:scale(.62)`;t.style.pointerEvents="none";
      tray.textContent="";tray.style.justifyContent="flex-start";tray.style.paddingLeft="4%";
      stage.appendChild(t);
      const ptr=el(`<div style="position:absolute;left:${16+i*27}%;bottom:34%;width:2px;height:22px;background:rgba(90,66,26,.7)"></div>`);
      stage.appendChild(ptr);
      setHint(dc===1?"One copy of the machine; a pointer finds each method at runtime.":dc===2?"Hound and Automaton side by side, one collection.":"A mixed menagerie in one Vec. That is what dyn buys.");
    }
  });
  setMode(false);
  setHint("STATIC mode: stamp copies. Flip the lever to compare.");
 }
},
/* ---- 7 · derive & operators ---- */
{
 q:`Where do free traits come from?`,
 a:[`From <code>#[derive]</code>: the compiler writes the impl for you: <code>Debug</code> to print, <code>Clone</code> to copy. One line, two signatures.`,
    `And the language itself is built on traits: <code>+</code> is <code>Add</code>, <code>==</code> is <code>PartialEq</code>, a <code>for</code> loop is <code>IntoIterator</code>.`,
    `Operators are not syntax magic. They are <b>contracts your types can sign</b>.`],
 plaque:`<span class="cm">#[derive(Debug, Clone)]</span>
<span class="kw">struct</span> <span class="ty">Hound</span>;`,
 margin:`Stamp the derive. Then press each gear.`,
 title:`The Derive Stamp`,
 build(stage,setHint){
  stage.appendChild(machine("The Derive Stamp"));
  const tk=token("hound","Hound");tk.style.cssText+="left:37%;top:9%";tk.querySelector(".ribbon").style.opacity=0;
  stage.appendChild(tk);
  const stamp=el(`<button type="button" class="b-btn" style="left:17%;top:46%;font-size:12.5px">#[derive(Debug, Clone)]</button>`);
  stage.appendChild(stamp);
  let stamped=false,gears=null;
  stamp.addEventListener("click",()=>{
    if(stamped)return;stamped=true;sndStamp();stamp.disabled=true;
    stamp.animate([{transform:"translateY(-14px) scale(1.12)"},{transform:"none"}],{duration:reduceMotion?1:260,easing:"cubic-bezier(.3,1.5,.5,1)"});
    tk.classList.add("signed");
    const r2=el(`<span class="ribbon" style="bottom:-21px;background:linear-gradient(180deg,#7a94a8,#5d7488);opacity:1">Clone</span>`);
    tk.querySelector(".ribbon").textContent="Debug";tk.querySelector(".ribbon").style.opacity=1;
    tk.appendChild(r2);
    setHint("One line, two impls — written by the compiler. Now the gears.");sndOk();
    gears=el(`<div style="position:absolute;left:0;bottom:5%;width:100%;display:flex;justify-content:center;gap:7%"></div>`);
    [["+","Add"],["==","PartialEq"],["for","IntoIterator"]].forEach(([g,name])=>{
      const b=el(`<button type="button" class="token" style="position:relative;width:64px;height:64px" aria-label="${g}"><span style="font-family:var(--mono);font-size:19px;font-weight:700;color:var(--brass-ink);text-shadow:0 1px 0 rgba(255,244,214,.5)">${g}</span></button>`);
      b.addEventListener("click",()=>{sndClick();
        const old=stage.querySelector(".puff");if(old)old.remove();
        const p=el(`<div class="puff" style="left:50%;top:64%;transform:translateX(-50%)"><code style="font-family:var(--mono)">${g}</code> is the trait <code style="font-family:var(--mono)">${name}</code></div>`);
        stage.appendChild(p);
      });
      gears.appendChild(b);
    });
    stage.appendChild(gears);
  });
  setHint("Press the stamp.");
 }
},
/* ---- 8 · the map ---- */
{
 q:`The territory, mapped.`,
 a:[`Eight stops: a duplication felt, a contract, a signature, a gate, a default, two dispatches, a stamp.`,
    `Traits are how Rust shares behavior <b>without inheritance</b>: composition of promises, checked before anything runs.`,
    `Close the atlas. Keep the map.`],
 plaque:null,
 margin:`Tap an isle to recall its lesson.`,
 title:`The Trait Archipelago`,
 build(stage,setHint){
  stage.appendChild(el(`<div class="machine" style="background:linear-gradient(160deg,#f3ecdb,#eee5cf 45%,#e7dcc2);box-shadow:inset 0 0 0 2px rgba(90,66,26,.45),0 10px 24px -8px rgba(50,35,12,.4)"><span class="plate-label" style="color:rgba(58,50,38,.55)">The Trait Archipelago</span></div>`));
  const NS="http://www.w3.org/2000/svg";
  const svg=document.createElementNS(NS,"svg");
  svg.setAttribute("viewBox","0 0 400 300");svg.setAttribute("class","atlas-map");
  svg.innerHTML=`
   <defs>
    <filter id="wc" x="-20%" y="-20%" width="140%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="3" seed="7" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="13"/>
    </filter>
    <radialGradient id="sea" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#7a94a8" stop-opacity=".20"/><stop offset="100%" stop-color="#7a94a8" stop-opacity="0"/>
    </radialGradient>
   </defs>
   <ellipse cx="130" cy="120" rx="150" ry="105" fill="url(#sea)"/>
   <ellipse cx="300" cy="210" rx="150" ry="100" fill="url(#sea)"/>
   <g filter="url(#wc)">
     <path d="M55 190 Q50 160 85 152 Q120 145 138 165 Q150 185 130 205 Q95 222 68 210 Q55 202 55 190Z" fill="rgba(201,143,58,.34)" stroke="rgba(120,80,25,.55)" stroke-width="1.3"/>
     <path d="M175 70 Q200 48 235 58 Q262 68 255 95 Q245 118 210 115 Q178 110 172 90 Q170 78 175 70Z" fill="rgba(122,148,168,.36)" stroke="rgba(60,85,105,.55)" stroke-width="1.3"/>
     <path d="M285 120 Q310 100 340 112 Q365 124 355 150 Q342 172 308 165 Q282 158 278 138 Q277 128 285 120Z" fill="rgba(125,155,118,.36)" stroke="rgba(70,95,60,.55)" stroke-width="1.3"/>
     <path d="M150 235 Q180 218 215 228 Q240 238 232 262 Q220 282 182 278 Q152 272 145 252 Q143 242 150 235Z" fill="rgba(143,122,158,.34)" stroke="rgba(90,70,105,.5)" stroke-width="1.3"/>
     <path d="M290 230 Q315 218 342 228 Q360 240 350 260 Q335 276 305 270 Q282 262 280 246 Q280 236 290 230Z" fill="rgba(181,106,78,.34)" stroke="rgba(120,60,40,.5)" stroke-width="1.3"/>
     <ellipse cx="110" cy="80" rx="34" ry="20" fill="rgba(125,155,118,.3)" stroke="rgba(70,95,60,.5)" stroke-width="1.2"/>
   </g>
   <path d="M110 82 Q150 70 200 84 Q250 100 315 132 Q300 180 240 220 Q205 250 182 252 Q150 245 105 215 Q90 200 92 183" fill="none" stroke="#8a5a2a" stroke-width="1.6" stroke-dasharray="5 5" opacity=".75"/>
   <g font-family="ui-monospace,Menlo,monospace" font-size="10" fill="#fbf7ea">
     <circle cx="110" cy="82" r="8" fill="#8a6d3b"/><text x="110" y="85.5" text-anchor="middle">2</text>
     <circle cx="315" cy="134" r="8" fill="#8a6d3b"/><text x="315" y="137.5" text-anchor="middle">3</text>
     <circle cx="92" cy="185" r="8" fill="#8a6d3b"/><text x="92" y="188.5" text-anchor="middle">1</text>
     <circle cx="215" cy="88" r="8" fill="#8a6d3b"/><text x="215" y="91.5" text-anchor="middle">4</text>
     <circle cx="185" cy="252" r="8" fill="#8a6d3b"/><text x="185" y="255.5" text-anchor="middle">5</text>
     <circle cx="315" cy="248" r="8" fill="#8a6d3b"/><text x="315" y="251.5" text-anchor="middle">6</text>
   </g>
   <g class="isle" data-tip="Duplication Flats: where we stamped the same function again and again, and felt the waste.">
     <text class="isle-label" x="92" y="172" text-anchor="middle">Duplication Flats</text></g>
   <g class="isle" data-tip="Speak Isle: the contract, a name for a set of methods. What, never how.">
     <text class="isle-label" x="110" y="66" text-anchor="middle">Speak Isle</text></g>
   <g class="isle" data-tip="Signing Shoal: impl Speak for Hound. the type supplies the how, by choice.">
     <text class="isle-label" x="215" y="74" text-anchor="middle">Signing Shoal</text></g>
   <g class="isle" data-tip="Gate of Bounds: T: Speak. Unsigned types stopped at compile time.">
     <text class="isle-label" x="316" y="120" text-anchor="middle">Gate of Bounds</text></g>
   <g class="isle" data-tip="Default Bay: sign cheap; one method written, seventy inherited.">
     <text class="isle-label" x="185" y="238" text-anchor="middle">Default Bay</text></g>
   <g class="isle" data-tip="Dispatch Strait: static stamps copies; dyn sails one Vec of many types.">
     <text class="isle-label" x="315" y="234" text-anchor="middle">Dispatch Strait</text></g>
   <g transform="translate(352,38)" opacity=".8">
     <circle r="14" fill="none" stroke="#8a6b3f" stroke-width="1.2"/>
     <path d="M0 -14 L3 0 L0 14 L-3 0 Z" fill="#8a6b3f"/>
     <text y="-19" text-anchor="middle" font-family="Georgia,serif" font-size="10" fill="#6b5226" font-style="italic">N</text>
   </g>`;
  stage.appendChild(svg);
  svg.querySelectorAll(".isle").forEach(g=>g.addEventListener("click",()=>{
    sndClick();setHint(g.dataset.tip);
  }));
  setHint("The voyage, charted. Tap an isle.");
 }
}];

/* ================= shell ================= */
const pageLeft=$("#pageLeft"),pageRight=$("#pageRight"),book=$("#book"),rail=$("#rail"),
      btnPrev=$("#btnPrev"),btnNext=$("#btnNext"),railCounter=$("#railCounter"),railDots=$("#railDots"),
      flipSheet=$("#flipSheet"),flipFront=flipSheet.querySelector(".flip-front"),flipBack=flipSheet.querySelector(".flip-back"),
      soundOrb=$("#soundOrb");
const N=SPREADS.length;let cur=-1,busy=false;
rail.insertBefore(soundOrb,btnPrev);
railDots.innerHTML=SPREADS.map(()=>"<i></i>").join("");

function fillLeft(host,i){
  const s=SPREADS[i];
  host.innerHTML=`<div class="leaf${s.plaque?" has-plaque":""}">
    <h1 class="q">${s.q}</h1>
    ${s.a.map(p=>`<p class="a">${p}</p>`).join("")}
    ${s.plaque?`<div class="plaque">${s.plaque}</div>`:""}
    <div class="spot">${SPOT[i]}</div>
    ${s.margin?`<p class="margin-note">${s.margin}</p>`:""}
    <span class="folio">${lcRoman(2*i+1)}</span></div>`;
  washes(host.querySelector(".leaf"),HUES[i],i+3);
}
function fillRight(host,i){
  const s=SPREADS[i];
  host.innerHTML=`<div class="bench">
    <div class="stage"></div>
    <div class="hint"></div>
    <span class="folio">${lcRoman(2*i+2)}</span></div>`;
  const bench=host.querySelector(".bench");
  washes(bench,HUES[(i+3)%HUES.length],i+11);
  const hintEl=host.querySelector(".hint");
  const setHint=t=>{hintEl.textContent=t;hintEl.classList.remove("gone")};
  s.build(host.querySelector(".stage"),setHint);
}
function render(i){
  fillLeft(pageLeft,i);fillRight(pageRight,i);
  railCounter.textContent=`${roman(i+1)} / ${roman(N)}`;
  [...railDots.children].forEach((d,j)=>d.classList.toggle("on",j===i));
  btnPrev.disabled=i===0;
  btnNext.textContent=i===N-1?"Close atlas":"Next spread";
}
function go(i,dir){
  if(busy||i<0||i>=N)return;
  if(i===cur)return;
  if(reduceMotion){cur=i;render(i);return}
  busy=true;sndPage();
  if(!isPhone()){
    const oldRight=pageRight.innerHTML;
    const nextLeft=document.createElement("div");fillLeft(nextLeft,i);
    if(dir>0){
      flipFront.innerHTML=oldRight;flipBack.innerHTML=nextLeft.innerHTML;
      flipSheet.classList.remove("left-side");
      render(i);cur=i;
      flipSheet.classList.add("on");book.classList.add("flipping");
    }else{
      flipBack.innerHTML=oldRight;
      const prevRight=document.createElement("div");fillRight(prevRight,i);
      flipFront.innerHTML=prevRight.innerHTML;
      flipSheet.classList.add("left-side");
      render(i);cur=i;
      flipSheet.classList.add("on");book.classList.add("flipping-back");
    }
    setTimeout(()=>{book.classList.remove("flipping","flipping-back");flipSheet.classList.remove("on");busy=false},640);
  }else{
    book.classList.add(dir>0?"turn":"turn-back");
    setTimeout(()=>{cur=i;render(i)},230);
    setTimeout(()=>{book.classList.remove("turn","turn-back");busy=false},520);
  }
}
btnNext.addEventListener("click",()=>{sndClick();
  if(cur===N-1){showCover(true);return}
  go(cur+1,1)});
btnPrev.addEventListener("click",()=>{sndClick();go(cur-1,-1)});
addEventListener("keydown",e=>{
  if(cur<0)return;
  if(e.key==="ArrowRight")btnNext.click();
  if(e.key==="ArrowLeft"&&!btnPrev.disabled)btnPrev.click();
});

/* cover */
let coverEl=null;
function showCover(fin){
  if(coverEl)coverEl.remove();
  coverEl=el(`<div class="cover" role="button" tabindex="0" aria-label="Open the atlas">
    <svg class="cartouche" viewBox="0 0 300 130" fill="none" aria-hidden="true">
      <ellipse cx="90" cy="70" rx="70" ry="42" fill="rgba(122,148,168,.22)"/>
      <ellipse cx="215" cy="60" rx="64" ry="38" fill="rgba(125,155,118,.2)"/>
      <path d="M40 90 Q90 40 150 62 Q210 84 262 48" stroke="rgba(217,164,65,.6)" stroke-width="1.6" stroke-dasharray="5 6"/>
      <circle cx="40" cy="90" r="4" fill="rgba(217,164,65,.8)"/><circle cx="262" cy="48" r="4" fill="rgba(217,164,65,.8)"/>
    </svg>
    <div class="c-title">${fin?"FIN":"THE TRAIT ATLAS"}</div>
    <div class="c-sub">${fin?"the map is yours":"a field guide · rust traits"}</div>
    <div class="clasp">${fin?"REOPEN":"OPEN"}</div>
  </div>`);
  coverEl.addEventListener("click",openBook);
  coverEl.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" ")openBook()});
  book.appendChild(coverEl);
  rail.hidden=true;soundOrb.hidden=true;
  cur=-1;
}
function openBook(){
  if(!coverEl||coverEl.classList.contains("open"))return;
  sndClunk();
  if(reduceMotion){coverEl.remove();coverEl=null;afterOpen();return}
  coverEl.classList.add("open");
  setTimeout(()=>{if(coverEl){coverEl.remove();coverEl=null}afterOpen()},780);
}
function afterOpen(){
  rail.hidden=false;soundOrb.hidden=false;
  if(cur<0){cur=0;render(0);sndPage()}
}
soundOrb.addEventListener("click",()=>{
  audioOn=!audioOn;soundOrb.setAttribute("aria-pressed",String(audioOn));
  if(audioOn)sndOk();
});

/* boot: ?p=1..8 jumps straight to a spread (used for verification) */
(function(){
  const p=parseInt(new URLSearchParams(location.search).get("p")||"0",10);
  if(p>=1&&p<=N){rail.hidden=false;soundOrb.hidden=false;cur=p-1;render(cur)}
  else showCover(false);
})();

/* ---------- theme: light by default, dark as saved toggle ---------- */
(function () {
  var KEY = 'ta-theme';
  var btn = document.getElementById('btnTheme');
  function applyTheme(mode, persist) {
    var day = mode !== 'dark';
    document.documentElement.dataset.theme = day ? '' : 'dark';
    if (btn) {
      btn.innerHTML = day ? '&#9790;' : '&#9788;';
      btn.setAttribute('aria-label', day ? 'Use dark theme' : 'Use light theme');
      btn.setAttribute('aria-pressed', String(!day));
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', day ? '#eae0c8' : '#2e2015');
    if (persist) try { localStorage.setItem(KEY, mode); } catch (e) {}
  }
  if (btn) btn.addEventListener('click', function () {
    applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark', true);
  });
  var saved = 'light';
  try { saved = localStorage.getItem(KEY) || 'light'; } catch (e) {}
  applyTheme(saved, false);
})();
