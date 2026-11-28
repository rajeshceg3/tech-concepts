import {chapterFor,canAdvance} from './player-engine.js';
import {servingBudget,workloadCases} from './capstone-model.js';
import {tensorTeachingTrace,pipelineTeachingTrace} from './parallel-model.js';
import {speculativeRound,rejectionLaw,symbols} from './speculative-model.js';
import {decodeSchedule,prefillInterleave,reusablePrefix,batchRequests} from './scheduler-model.js';
import {groupedTeachingTrace,quantizeSymmetric} from './representation-model.js';
import {pagedTeachingTrace} from './paged-model.js';
import {tiledTeachingTrace} from './tiled-model.js';
import {timingTrace,timingScenarios,idealRoofline,rooflineCases} from './performance-model.js';
import {fullForward,cachedStep,decodeRun,teachingPrompt,kvPayloadBytes,greedyId} from './inference-model.js';
import {logitsTrace,samplingDistribution,sampleWithTicket} from './output-model.js';
import {blockTrace} from './block-model.js';
import {attentionTrace} from './attention-model.js';
import {bookDefinition, vocabulary, tokenize, outline, freshState, sanitizeState, transition, stepsForChapter, authoredChapters, embeddingTable, lookupEmbedding, positionVector, addPosition} from './model.js';
const $ = (q) => document.querySelector(q);
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tokenTemplate = $('.instrument-page').innerHTML;
const screws = '<span class="screw s1" aria-hidden="true"></span><span class="screw s2" aria-hidden="true"></span><span class="screw s3" aria-hidden="true"></span><span class="screw s4" aria-hidden="true"></span>';
const embeddingTemplate = `<div class="machine embedding-machine">${screws}<div class="machine-title">The embedding cabinet</div><div class="embedding-drawers" aria-label="Choose a token ID"></div><div class="lookup-arrow" aria-hidden="true">↓</div><div class="vector-gauges" aria-label="Embedding vector components"></div><div class="machine-readout"><output id="embedding-output"></output><span id="embedding-detail"></span></div><button id="machine-action" class="brass-press"></button><p class="machine-limit">Invented table · three components</p></div><div id="instrument-status" class="instrument-status" aria-live="polite"></div>`;
const positionTemplate = `<div class="machine position-machine">${screws}<div class="machine-title">The position rail</div><div class="position-rail" aria-label="Token positions"></div><div class="position-equation" aria-live="polite"></div><button id="machine-action" class="brass-press"></button><p class="machine-limit">One additive teaching scheme</p></div><div id="instrument-status" class="instrument-status" aria-live="polite"></div>`;
const attentionTemplate = `<div class="machine attention-machine">${screws}<div class="machine-title attention-title"><span>Unmasked attention head</span><button id="camera-reset" class="icon" aria-label="Reset model view">↺</button></div><canvas id="attention-canvas" aria-label="Three input stations feed a weighted mixing head. The exact numeric shares are listed below."></canvas><div class="query-select" aria-label="Choose query position"></div><div class="attention-shares" aria-label="Computed mixing shares"></div><output id="attention-output" aria-live="polite"></output><details id="attention-math"><summary>Inspect the numbers</summary><div></div></details><button id="machine-action" class="brass-press"></button></div><div id="instrument-status" class="instrument-status" aria-live="polite"></div>`;
const maskTemplate = `<div class="machine mask-machine">${screws}<div class="machine-title">The causal gate</div><div class="mask-matrix" aria-label="Query to key permission matrix"></div><div class="mask-query query-select" aria-label="Choose query position"></div><div class="mask-comparison" aria-live="polite"></div><details class="mask-numbers"><summary>Inspect scores and shares</summary><div></div></details><button id="machine-action" class="brass-press"></button><p class="machine-limit">Invented numbers · real mask operation</p></div><div id="instrument-status" class="instrument-status" aria-live="polite"></div>`;
const blockTemplate = `<div class="machine block-machine">${screws}<div class="machine-title">One transformer block</div><div class="block-flow"></div><output class="block-readout" aria-live="polite"></output><details class="block-math"><summary>Inspect the calculation</summary><div></div></details><button id="machine-action" class="brass-press"></button><p class="machine-limit">Post-norm teaching block · one head</p></div><div id="instrument-status" class="instrument-status" aria-live="polite"></div>`;
const logitsTemplate = `<div class="machine output-machine">${screws}<div class="machine-title">The vocabulary score rack</div><output class="output-vector"></output><div class="score-bars"></div><details class="output-all"><summary>All nine vocabulary entries</summary><div></div></details><button id="machine-action" class="brass-press"></button><p class="machine-limit">Invented weights · top five bars shown</p></div><div id="instrument-status" class="instrument-status" aria-live="polite"></div>`;
const samplingTemplate = `<div class="machine sampling-machine">${screws}<div class="machine-title">The next-token selector</div><div class="temperature-select" aria-label="Choose temperature"></div><div class="sampling-strip"></div><div class="sampling-legend"></div><output class="sampling-result" aria-live="polite"></output><button class="brass-press" id="random-ticket">Draw a random ticket</button><details class="sampling-math"><summary>Inspect probabilities</summary><div></div></details><button id="machine-action" class="brass-press"></button><p class="machine-limit">Toy distribution · local random draws</p></div><div id="instrument-status" class="instrument-status" aria-live="polite"></div>`;
const sequenceTemplate = `<div class="machine sequence-machine">${screws}<div class="machine-title">The prompt and decode rail</div><div class="sequence-tray" aria-label="Input and generated tokens"></div><div class="sequence-selector"></div><div class="sequence-readout" aria-live="polite"></div><button id="decode-advance" class="brass-press">Choose one more token</button><details class="sequence-details"><summary>Inspect the trace</summary><div></div></details><button id="machine-action" class="brass-press"></button><p class="machine-limit">One invented causal block · no training</p></div><div id="instrument-status" class="instrument-status" aria-live="polite"></div>`;
const cacheTemplate = `<div class="machine cache-machine">${screws}<div class="machine-title">The key-value ledger</div><div class="cache-size-select"></div><div class="cache-rows"></div><output class="cache-readout" aria-live="polite"></output><details class="cache-details"><summary>Inspect the verification</summary><div></div></details><button id="machine-action" class="brass-press"></button><p class="machine-limit">One layer · one KV head · width 2</p></div><div id="instrument-status" class="instrument-status" aria-live="polite"></div>`;
const clocksTemplate = `<div class="machine clocks-machine">${screws}<div class="machine-title">The arrival clock</div><div class="clock-select"></div><div class="timing-track"></div><div class="timing-arrivals"></div><output class="timing-readout" aria-live="polite"></output><details class="timing-details"><summary>Inspect clock definitions</summary><div></div></details><button id="machine-action" class="brass-press"></button><p class="machine-limit">Invented milliseconds · no benchmark</p></div><div id="instrument-status" class="instrument-status" aria-live="polite"></div>`;
const rooflineTemplate = `<div class="machine roofline-machine">${screws}<div class="machine-title">The two-limit balance</div><div class="roofline-select"></div><div class="roofline-bars"></div><output class="roofline-readout" aria-live="polite"></output><details class="roofline-details"><summary>Inspect assumptions</summary><div></div></details><button id="machine-action" class="brass-press"></button><p class="machine-limit">Hypothetical work and device</p></div><div id="instrument-status" class="instrument-status" aria-live="polite"></div>`;
const tileTemplate = `<div class="machine tile-machine">${screws}<div class="machine-title">The online mixture</div><div class="tile-select"></div><div class="tile-tray"></div><div class="tile-summary" aria-live="polite"></div><details class="tile-details"><summary>Inspect the recurrence</summary><div></div></details><button id="machine-action" class="brass-press"></button><p class="machine-limit">One query · exact teaching recurrence</p></div><div id="instrument-status" class="instrument-status" aria-live="polite"></div>`;
const pagedTemplate = `<div class="machine paged-machine">${screws}<div class="machine-title">The paged cache drawer</div><div class="page-size-select"></div><div class="page-map" aria-label="Logical to physical mapping"></div><div class="physical-pages" aria-label="Physical storage pool"></div><output class="page-readout" aria-live="polite"></output><details class="page-details"><summary>Inspect the addressing</summary><div></div></details><button id="machine-action" class="brass-press"></button><p class="machine-limit">Tiny fixed-size teaching blocks</p></div><div id="instrument-status" class="instrument-status" aria-live="polite"></div>`;
const gqaTemplate = `<div class="machine gqa-machine">${screws}<div class="machine-title">The shared KV manifold</div><div class="gqa-select"></div><div class="gqa-connections"></div><output class="gqa-readout" aria-live="polite"></output><details class="gqa-details"><summary>Inspect separate query outputs</summary><div></div></details><button id="machine-action" class="brass-press"></button><p class="machine-limit">Four query heads · width two</p></div><div id="instrument-status" class="instrument-status" aria-live="polite"></div>`;
const quantTemplate = `<div class="machine quant-machine">${screws}<div class="machine-title">The precision gauge</div><div class="quant-select"></div><div class="quant-grid"></div><output class="quant-readout" aria-live="polite"></output><details class="quant-details"><summary>Inspect codes and errors</summary><div></div></details><button id="machine-action" class="brass-press"></button><p class="machine-limit">Symmetric scalar teaching grid</p></div><div id="instrument-status" class="instrument-status" aria-live="polite"></div>`;
const schedulerTemplate = `<div class="machine scheduler-machine">${screws}<div class="machine-title">The request dispatcher</div><div class="scheduler-select"></div><div class="scheduler-grid"></div><output class="scheduler-readout" aria-live="polite"></output><button id="scheduler-advance" class="brass-press">Next pass</button><details class="scheduler-details"><summary>Inspect the policy</summary><div></div></details><button id="machine-action" class="brass-press"></button><p class="machine-limit">Discrete passes · not milliseconds</p></div><div id="instrument-status" class="instrument-status" aria-live="polite"></div>`;
const prefixTemplate = `<div class="machine prefix-machine">${screws}<div class="machine-title">The prefix registry</div><div class="prefix-select"></div><div class="prefix-rows"></div><output class="prefix-readout" aria-live="polite"></output><details class="prefix-details"><summary>Inspect the cache key</summary><div></div></details><button id="machine-action" class="brass-press"></button><p class="machine-limit">Exact ID prefix · full two-token blocks</p></div><div id="instrument-status" class="instrument-status" aria-live="polite"></div>`;
const speculativeTemplate = `<div class="machine speculative-machine">${screws}<div class="machine-title">The draft examiner</div><div class="spec-select"></div><div class="spec-tray"></div><output class="spec-readout" aria-live="polite"></output><details class="spec-details"><summary>Inspect probabilities and tickets</summary><div></div></details><button id="machine-action" class="brass-press"></button><p class="machine-limit">Invented three-symbol target and draft</p></div><div id="instrument-status" class="instrument-status" aria-live="polite"></div>`;
function renderSpeculative(step){
 const mode=step.mode==='choose'?(selected??'middle'):step.mode==='all'?'all':'middle',t=speculativeRound(mode),show=(!step.action||acted)&&step.mode!=='verify'&&step.mode!=='draft',fmt=v=>v.map(n=>n.toFixed(2)).join(' / ');
 $('.spec-select').innerHTML=step.mode==='choose'?['early','middle','all'].map(id=>`<button data-spec="${id}" aria-pressed="${id===mode}">${id==='all'?'All accepted':id+' rejection'}</button>`).join(''):'';
 $('.spec-tray').innerHTML=t.rows.map((r,i)=>`<div class="spec-cell ${show?r.status:''}"><small>Draft ${i+1}</small><strong>${step.mode==='draft'&&!acted?'?':symbols[r.id]}</strong><span>${show?r.status:'proposed'}</span></div>`).join('');
 $('.spec-readout').textContent=show?`Committed: ${t.committed.map(i=>symbols[i]).join(' → ')}
${t.accepted} accepted + ${symbols[t.extra]} ${t.kind}
1 target round · 3 sequential draft steps`:`Draft: B → A → C
Target scores prefixes: empty / B / BA / BAC
Nothing is committed until verification.`;
 $('.spec-tray').classList.toggle('law-tray',step.mode==='law');
 const law=step.mode==='law'?rejectionLaw([.1,.6,.3],[.2,.6,.2]):t.law;
 if(step.mode==='law')$('.spec-tray').innerHTML=symbols.map((id,i)=>`<div class="spec-cell law-cell"><strong>${id}</strong><small>target ${law.p[i].toFixed(2)}</small><small>retained ${law.retained[i].toFixed(2)}</small><small>corrected ${(law.rejected*law.residual[i]).toFixed(2)}</small><b>total ${law.combined[i].toFixed(2)}</b></div>`).join('');
 $('.spec-details div').innerHTML=t.rows.map((r,i)=>`<p>Position ${i+1}, proposal ${symbols[r.id]}<br>p: ${fmt(r.p)}<br>q: ${fmt(r.q)}<br>Accept below min(1,p/q) = ${r.chance.toFixed(2)}. Ticket ${r.acceptTicket.toFixed(2)}.</p>`).join('')+(law?`<p>Rejection probability ${law.rejected.toFixed(2)}. Residual: ${fmt(law.residual)}. Output law: ${fmt(law.combined)}.</p>`:'<p>All survived. Bonus uses the target distribution after B,A,C.</p>')+'<p>Vocabulary order A/B/C. Draft tickets 0.50, 0.10, 0.90; correction/bonus ticket 0.75. Fixed for teaching. Later-prefix evaluations become unusable after an earlier rejection. No wall-clock cost is inferred.</p>';
 $('#machine-action').textContent=acted?'Checked ✓':step.action||'';$('#instrument-status').textContent=step.mode==='law'?'Rows show probability mass: retained + correction contribution = target. The residual distribution is in the probability details.':acted&&step.after?step.after:'Exact sampling preserves the target law, not necessarily the same seeded text. Draft and target use the same three-symbol vocabulary.';
}
const parallelTemplate=`<div class="machine parallel-machine">${screws}<div class="machine-title"></div><div class="parallel-select"></div><div class="parallel-tray"></div><output class="parallel-readout" aria-live="polite"></output><details class="parallel-details"><summary>Inspect the data flow</summary><div></div></details><button id="machine-action" class="brass-press"></button><p class="machine-limit"></p></div><div id="instrument-status" class="instrument-status" aria-live="polite"></div>`;
function renderParallel(step){
 const tensor=state.chapter==='tensor-parallel',fmt=v=>'['+v.map(n=>n.toFixed(3)).join(', ')+']';
 $('.machine-title').textContent=tensor?'The two-device workbench':'The forward pipeline';
 if(tensor){
  const input=step.mode==='choose'?(selected===1?[1,2,3]:selected===2?[-1,0,1]:undefined):undefined,t=tensorTeachingTrace(input),phase=step.mode==='setup'?0:step.mode==='hidden'?(acted?1:0):step.mode==='partial'?(acted?2:1):step.mode==='sum'&&step.action?(acted?3:2):3;
  $('.parallel-select').innerHTML=step.mode==='choose'?['Earlier block','[1, 2, 3]','[-1, 0, 1]'].map((name,i)=>`<button data-parallel="${i}" aria-pressed="${i===(selected??0)}">${name}</button>`).join(''):'';
  $('.parallel-tray').innerHTML=t.parts.map((r,i)=>`<div class="device-shard"><b>Device ${i}</b><span>Hidden features ${r.units.join(', ')}</span><span>ReLU: ${phase>=1?fmt(r.hidden):'not computed'}</span><span>Partial output</span><strong>${phase>=2?fmt(r.output):'not computed'}</strong></div>`).join('');
  $('.parallel-readout').textContent=`Replicated input ${fmt(t.input)}
${phase>=3?'Sum: '+fmt(t.output)+'\nUnsplit: '+fmt(t.reference)+'\nError: '+t.maxDifference.toExponential(1):'Combine the partial sums, not the weights.'}`;
  $('.parallel-details div').innerHTML=`<p>Hidden pre-ReLU: ${t.parts.map(r=>fmt(r.before)).join(' / ')}. First weight projection is column-sharded by hidden features; second projection is row-sharded by those same features.</p><p>Hidden equations: a+b; b−c; c−a; a−c+0.2. Apply ReLU. Device 0 output: [0.2h0−0.1h1, 0, −0.2h0]. Device 1: [0, 0.3h2, 0.1h3]. Sum equals the original FFN. The hidden bias belongs to its feature shard; no output bias here.</p><p>The input is replicated; the second projection’s partial outputs must communicate. This is one teaching FFN, not a complete transformer or universal collective count.</p>`;
  $('.machine-limit').textContent='Calculated FFN · no GPU execution';
 }else{
  const mode=step.mode==='choose'?(selected??'four'):step.mode==='one'?'one':step.mode==='slow'?'slow':'four',t=pipelineTeachingTrace(mode);
  $('.parallel-select').innerHTML=step.mode==='choose'?['one','four','slow'].map(id=>`<button data-pipeline="${id}" aria-pressed="${id===mode}">${id==='one'?'One item':id==='four'?'Four items':'Slow middle'}</button>`).join(''):'';
  $('.parallel-tray').innerHTML='<div class="pipeline-grid">'+t.grid.map((row,i)=>`<div class="pipeline-stage"><b>Stage ${i+1}</b><div>${row.map((id,time)=>`<span class="pipeline-slot ${id?'busy-slot':''}" title="Slot ${time+1}">${id??'·'}</span>`).join('')}</div></div>`).join('')+'</div>';
  $('.parallel-readout').textContent=`${t.jobs.length} independent items · ${t.makespan} ideal slots
Busy stage-slots: ${t.busy} / ${t.total}
Utilization: ${(t.utilization*100).toFixed(1)}% (toy only)`;
  $('.parallel-details div').innerHTML=`<p>One slot is an invented unit, not a millisecond. Stage costs: ${t.durations.join(' / ')} slots. A repeated letter in adjacent slots means the same stage is still occupied by that item, not a new item.</p><p>For a checkable forward-only toy: stage 1 adds 1; stage 2 multiplies by 2; stage 3 subtracts 3. Items: ${t.jobs.map(j=>j.id+': '+j.input+' → '+j.output).join('; ')}. These functions stand for layer groups but are not transformer layers.</p><p>Start = max(stage available, previous stage complete). Four balanced items across three stages need 4+3−1 = 6 slots. No backward pass, transfer time or KV memory is modeled. The grid reads left to right, then compare stage rows.</p>`;
  $('.machine-limit').textContent='Forward-only · independent microbatches';
 }
 $('#machine-action').textContent=acted?'Computed ✓':step.action||'';$('#instrument-status').textContent=acted&&step.after?step.after:tensor?'Devices hold different feature shards of the same FFN, not separate model replicas.':'Letters identify independent forward items. Dots are idle stage-slots, not missing data.';
}
const capstoneTemplate=`<div class="machine capstone-machine">${screws}<div class="machine-title">The serving-plan ledger</div><div class="capstone-select"></div><div class="capstone-controls"></div><div class="capstone-ledger"></div><output class="capstone-readout" aria-live="polite"></output><details class="capstone-details"><summary>Inspect the assumptions</summary><div></div></details><button id="machine-action" class="brass-press"></button><p class="machine-limit">Hypothetical capacity · not a deployment plan</p></div><div id="instrument-status" class="instrument-status" aria-live="polite"></div>`;
function renderCapstone(step){
 const id=step.mode==='choose'?(selected??'archive'):['burst','shared'].includes(step.mode)?step.mode:'archive',t=servingBudget(id,step.mode==='configure'?ledgerConcurrency:undefined,step.mode==='configure'?ledgerWeights:undefined),reveal=step.mode!=='calculate'||acted;
 $('.capstone-select').innerHTML=step.mode==='choose'?Object.entries(workloadCases).map(([id,w])=>`<button data-workload="${id}" aria-pressed="${id===t.id}">${w.label}</button>`).join(''):'';
 $('.capstone-controls').innerHTML=step.mode==='configure'?'<p>Active requests</p><div>'+[1,2,4,8].map(n=>`<button data-concurrency="${n}" aria-pressed="${n===t.concurrency}">${n}</button>`).join('')+'</div><p>Hypothetical weight payload</p><div>'+[14,8].map(n=>`<button data-weights="${n}" aria-pressed="${n===t.weights}">${n} GiB</button>`).join('')+'</div>':'';
 $('.capstone-ledger').innerHTML=`<b>${t.label}</b><div><span>Context / request</span><strong>${t.context.toLocaleString('en-US')} positions</strong></div><div><span>Active requests</span><strong>${t.concurrency}</strong></div><div><span>Weight payload</span><strong>${t.weights} GiB</strong></div><div><span>Workspace</span><strong>${t.workspace} GiB</strong></div><div><span>K/V total</span><strong>${reveal?t.kv+' GiB':'calculate'}</strong></div><div><span>Usable budget</span><strong>${t.budget} GiB</strong></div>`;
 $('.capstone-readout').textContent=reveal?`Total: ${t.total} GiB / ${t.budget} GiB budget\n${t.fits?'Within toy budget · '+t.headroom+' GiB left':'Exceeds toy budget by '+(-t.headroom)+' GiB'}`:'Predict: weights + workspace + all active K/V';
 $('.capstone-details div').innerHTML=`<p>All capacities are invented. Device: 24 GiB; safety reserve: 2 GiB; budget: 22 GiB. One GiB = 2³⁰ bytes; one MiB = 2²⁰ bytes. K/V per position per request = 262,144 bytes (0.25 MiB). Full K/V per request = ${t.kvPerRequest} GiB.</p><p>Each active request is counted at its stated context length. Weight and workspace payloads are fixed teaching inputs, not a named model or real quantization ratio. The safety reserve is separate from workspace. No speculative workspace, allocator fragmentation, growing context or physical prefix-sharing savings are silently assumed.</p><p>Goal: ${t.goal}</p><p>${t.prefix?'Common compatible prefix: '+t.prefix+' IDs. Reuse may save repeated prefill; eviction, block ownership and cache isolation must be checked.':'No reusable prefix assumed.'} Validate actual peak memory and representative workload before deploying. This calculator cannot choose a kernel, model quality or guaranteed latency.</p>`;
 $('#machine-action').textContent=acted?'Counted ✓':step.action||'';$('#instrument-status').textContent=acted&&step.after?step.after:t.goal;
}
let ledgerConcurrency=8,ledgerWeights=14;
const instrumentRegistry={tokens:[tokenTemplate,renderTokens],embedding:[embeddingTemplate,renderEmbeddings],position:[positionTemplate,renderPosition],attention:[attentionTemplate,renderAttention],mask:[maskTemplate,renderMask],block:[blockTemplate,renderBlock],logits:[logitsTemplate,renderLogits],sampling:[samplingTemplate,renderSampling],sequence:[sequenceTemplate,renderSequence],cache:[cacheTemplate,renderCache],clocks:[clocksTemplate,renderClocks],roofline:[rooflineTemplate,renderRoofline],tile:[tileTemplate,renderTiled],paged:[pagedTemplate,renderPaged],gqa:[gqaTemplate,renderGqa],quant:[quantTemplate,renderQuant],scheduler:[schedulerTemplate,renderScheduler],prefix:[prefixTemplate,renderPrefix],speculative:[speculativeTemplate,renderSpeculative],parallel:[parallelTemplate,renderParallel],capstone:[capstoneTemplate,renderCapstone]};
let schedulePass=0,schedulePolicy='continuous';
let loopCount=2;
let temperature=1,ticket=null;
let attentionScene=null,attentionPending=null;
let state = freshState();
try { state = sanitizeState(JSON.parse(localStorage.getItem('foundry.fieldbook.place.v1'))); } catch {}
function fromHash() {
  const match = location.hash.match(/^#([a-z-]+)\/(\d+)$/);
  if (match && authoredChapters.includes(match[1])) state = sanitizeState({...state, chapter:match[1], step:Number(match[2])-1, finished:false});
}
fromHash();
let acted = false, answer = null, merged = false, selected = null, currentScene = null;
const save = () => { try { localStorage.setItem('foundry.fieldbook.place.v1', JSON.stringify(state)); } catch {} };
const resetLocal = () => { acted=false; answer=null; merged=false; selected=null;temperature=1;ticket=null;loopCount=2;schedulePass=0;schedulePolicy='continuous';ledgerConcurrency=8;ledgerWeights=14; };
function rerenderFocus(selector) { render();$(selector)?.focus({preventScroll:true}); }
function openDialog(id) { const dialog=$(id); if (!dialog.open) dialog.showModal(); document.body.classList.add('dialog-open'); }
function closeDialogs() { document.querySelectorAll('dialog[open]').forEach(d=>d.close()); document.body.classList.remove('dialog-open'); }
function openChapter(id) { if(!authoredChapters.includes(id)) return; state={...freshState(),chapter:id};resetLocal();closeDialogs();render();window.scrollTo(0,0); }
function renderTokens(step) {
  const tokens=tokenize(step.sample,merged);
  const revealed=step.mode==='split'||acted||answer!==null;
  $('#sample-text').textContent=step.sample;
  $('#sample-text').setAttribute('aria-label',`Original text: ${step.sample}`);
  const well=$('#token-well');
  if(revealed&&!(state.step===6&&acted)) well.innerHTML=tokens.map((t,i)=>`<button class="token${selected===i?' selected':''}" data-token="${i}" aria-label="${t.piece===' '?'Space':esc(t.piece)}, token ID ${t.id}">${esc(t.piece===' '?'␣':t.piece)}</button>`).join('');
  else well.innerHTML=`<span class="token uncut">${state.step===6&&acted?esc(step.sample):'?'}<span class="sr-only">${state.step===6&&acted?' joined text':' Token pieces not revealed yet'}</span></span>`;
  $('#token-count').textContent=revealed?(state.step===6&&acted?`${tokens.length} tokens → original text`:`${tokens.length} token${tokens.length===1?'':'s'}`):'Waiting for a cut';
  $('#token-detail').textContent=selected!==null&&tokens[selected]?`${tokens[selected].piece===' '?'Space':tokens[selected].piece} → ID ${tokens[selected].id}`:step.inspect?'Tap a piece to inspect its ID':'';
  $('#vocab-switch').hidden=!step.toggle;
  $('#small-vocab').setAttribute('aria-pressed',String(!merged));$('#large-vocab').setAttribute('aria-pressed',String(merged));
  $('#instrument-status').textContent=step.action&&acted?step.after:step.toggle?(merged?'One entry: cats. The input text has not changed.':'Two entries: cat and s. Try the larger vocabulary.'):step.inspect&&selected!==null?'Changing the number would change the lookup, not make the piece more meaningful.':step.action?'Press the brass handle to try it.':step.question&&answer===null?'Make a prediction, then inspect the result.':'';
  $('#machine-action').textContent=acted?(state.step===6?'Text reconstructed ✓':'Cut into pieces ✓'):step.action||'';
}
function renderEmbeddings(step) {
  const id=selected??2;
  const row=lookupEmbedding(id);
  const visible=step.mode==='vector'||acted||answer!==null;
  $('.embedding-drawers').innerHTML=[2,3,4].map(i=>`<button class="embedding-drawer${i===id?' selected':''}" data-embed="${i}" ${step.mode!=='vector'&&i!==2?'disabled':''} aria-pressed="${i===id}"><span>${esc(vocabulary[i])}</span><small>ID ${i}</small></button>`).join('');
  $('.vector-gauges').innerHTML=row.map((n,i)=>`<div class="gauge"><span class="gauge-label">${i+1}</span><div class="gauge-track"><span class="gauge-zero"></span>${visible?`<svg class="gauge-plot" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect class="gauge-bar ${n<0?'negative':''}" x="23" width="54" y="${n<0?50:50-Math.abs(n)*42}" height="${Math.abs(n)*42}" rx="3"/></svg>`:''}</div><span class="gauge-value">${visible?(n>=0?'+':'')+n.toFixed(1):'?'}</span></div>`).join('');
  if(step.mode==='sequence'&&acted)$('#embedding-output').textContent='cat → [0.8, -0.2, 0.5]\ns → [-0.3, 0.6, 0.1]';
  else if(step.mode==='repeat'&&acted)$('#embedding-output').textContent='cat → [0.8, -0.2, 0.5]\ncat → [0.8, -0.2, 0.5]';
  else $('#embedding-output').textContent=visible?`row ${id} → [${row.join(', ')}]`:`ID ${id} → row ${id}`;
  $('#embedding-detail').textContent=visible?'Components, not named human concepts':'The row values are hidden until you look them up.';
  $('#machine-action').textContent=acted?'Row retrieved ✓':step.action||'';
  $('#instrument-status').textContent=acted&&step.after?step.after:step.inspect?'Choose a drawer. The gauges read its three stored values.':step.mode==='vector'?'Only the table lookup is shown. No context has been added yet.':'';
}
function renderPosition(step) {
 const swapped=acted&&['order','identity','position'].includes(step.mode);
 const ids=step.mode==='repeat'?[2,1,2]:swapped?[2,1,0]:[0,1,2];
 const pos=swapped?0:2;
 const fmt=v=>'['+v.map(n=>n.toFixed(1)).join(', ')+']';
 const withPosition=step.mode==='position'||(['add','repeat'].includes(step.mode)&&acted);
 $('.position-rail').innerHTML=ids.map((id,i)=>`<div class="position-slot"><span class="slot-number">${i}</span><span class="token ${id===2?'cat-marker':''}">${id===1?'␣':esc(vocabulary[id])}</span><small>ID ${id}</small></div>`).join('');
 const eq=$('.position-equation');
 if(step.mode==='repeat'&&acted)eq.innerHTML=`<span>cat at 0 → ${fmt(addPosition(2,0))}</span><span>cat at 2 → ${fmt(addPosition(2,2))}</span>`;
 else eq.innerHTML=`<span>cat: ${fmt(lookupEmbedding(2))}</span>${withPosition?`<span>slot ${pos}: + ${fmt(positionVector(pos))}</span><strong>${fmt(addPosition(2,pos))}</strong>`:'<span>Same initial lookup at either end</span>'}`;
 $('#machine-action').textContent=acted?'Position compared ✓':step.action||'';
 $('#instrument-status').textContent=acted&&step.after?step.after:withPosition?'Token vector + position vector. Other position schemes work differently.':'The numbers above the rail are positions, starting at 0.';
}
function renderAttention(step) {
 const query=selected??2,trace=attentionTrace(query,false);
 const reveal=(step.mode==='overview'&&acted)||['values','choose'].includes(step.mode)||(step.mode==='weights'&&(acted||!step.action||answer!==null));
 const fmt=v=>'['+v.map(n=>n.toFixed(2)).join(', ')+']';
 const names=['The','cat','.'];
 $('.query-select').innerHTML=names.map((name,i)=>`<button data-query="${i}" aria-pressed="${query===i}" ${step.mode!=='choose'&&i!==2?'disabled':''}>${i+1} · ${name}</button>`).join('');
 $('.attention-shares').innerHTML=trace.weights.map((w,i)=>`<span aria-label="Share for ${names[i]}">${reveal?(w*100).toFixed(1)+'%':'—'}</span>`).join('');
 $('#attention-output').textContent=step.mode==='qkv'?`query = ${fmt(trace.qkv[query].q)}`:step.mode==='scores'&&acted?'scaled scores: '+trace.scores.map(n=>n.toFixed(2)).join(' / '):reveal?'mixed vector = '+fmt(trace.output):'Trace one numeric attention head';
 $('#attention-math div').innerHTML=`<p>Input vectors include the previous chapter's toy position signal. Projections are invented: Q=[3a,3b], K=[3a,3b], V=[a+c,b−c].</p><p>Query: ${fmt(trace.qkv[query].q)}</p><table><thead><tr><th>Token</th><th>Key</th><th>Value</th><th>Share</th></tr></thead><tbody>${trace.qkv.map((r,i)=>`<tr><th>${names[i]}</th><td>${fmt(r.k)}</td><td>${fmt(r.v)}</td><td>${trace.weights[i].toFixed(3)}</td></tr>`).join('')}</tbody></table><p>score = (q₀k₀ + q₁k₁) / √2<br>weightᵢ = exp(scoreᵢ) / sum(exp(scores))<br>output = sum(weightᵢ × valueᵢ)</p>`;
 $('#machine-action').textContent=acted?'Computed ✓':step.action||'';
 $('#instrument-status').textContent=acted&&step.after?step.after:step.mode==='choose'?'Choose a numbered station. Drag the model to look around.':'Geometry shows the data flow, not physical GPU hardware.';
 attentionPending ||= import('./attention-scene.js');
 attentionPending.then(({mountAttention})=>{if(state.chapter!=='attention')return;if(!attentionScene)attentionScene=mountAttention($('#attention-canvas'));attentionScene.update(attentionTrace(selected??2,false),reveal);}).catch(()=>{const c=$('#attention-canvas');if(c){const p=document.createElement('p');p.className='webgl-fallback';p.textContent='3D unavailable. The numeric trace remains usable.';c.replaceWith(p);}});
}
function renderScheduler(step){
 const chunk=state.chapter==='chunked-prefill';
 if(chunk){
  const chunked=step.mode!=='blocking',t=prefillInterleave(chunked),pass=['walk'].includes(step.mode)?Math.min(schedulePass,t.frames.length-1):0,f=t.frames[pass];
  $('.scheduler-select').innerHTML='';
  $('.scheduler-grid').innerHTML='<table><thead><tr><th>pass</th><th>A decode</th><th>B decode</th><th>P prefill</th></tr></thead><tbody>'+t.frames.map((r,i)=>`<tr class="${i===pass?'current-pass':''}"><th>${i+1}</th><td>${r.decodeA?'1 token':'wait'}</td><td>${r.decodeB?'1 token':'wait'}</td><td>${r.prefill} tokens</td></tr>`).join('')+'</tbody></table>';
  $('.scheduler-readout').textContent=`Pass ${pass+1}: ${f.queryTokens} query tokens\nPrompt progress: ${f.promptDone}/8\n${chunked?'Budget 4 · decode first':'Exclusive prefill pass'}${step.mode==='summary'?'\nPass sizes differ; no timing claim.':''}`;
  $('#scheduler-advance').hidden=step.mode!=='walk';$('#scheduler-advance').disabled=pass===t.frames.length-1;
  $('.scheduler-details div').innerHTML='<p>Starting state: A and B are already decoding with four outputs left each. P needs eight prefill query tokens. Blocking policy runs P exclusively in one eight-query-token pass. Chunked policy has budget four, schedules one query for each active decoder, then fills remaining budget with P. The prompt is not decoded in this diagram. No cache limit or GPU time modeled. Earlier prompt chunks must remain in K/V state.</p>';
 }else{
  const policy=step.mode==='static'?'static':step.mode==='choose'?schedulePolicy:'continuous',t=decodeSchedule(policy),pass=['static','continuous'].includes(step.mode)?2:step.mode==='choose'?Math.min(schedulePass,t.frames.length-1):0,f=t.frames[pass];
  $('.scheduler-select').innerHTML=step.mode==='choose'?['static','continuous'].map(id=>`<button data-policy="${id}" aria-pressed="${id===policy}">${id==='static'?'Fixed group':'Continuous'}</button>`).join(''):'';
  $('.scheduler-grid').innerHTML='<table><thead><tr><th>pass</th><th>seat 1</th><th>seat 2</th><th>queue</th></tr></thead><tbody>'+t.frames.map((r,i)=>`<tr class="${i===pass?'current-pass':''}"><th>${i+1}</th>${r.slots.map(slot=>`<td class="${slot.status==='held'?'held-slot':''}">${slot.id??'·'} ${slot.token?'#'+slot.token:slot.status}${slot.status==='finishes'?' ✓':''}</td>`).join('')}<td>${r.waiting.join(', ')||'·'}</td></tr>`).join('')+'</tbody></table>';
  $('.scheduler-readout').textContent=`Pass ${pass+1}: waiting ${f.waiting.join(', ')||'none'}\nComplete: ${f.completed.join(', ')||'none'}\n${t.usedSlots} tokens / ${t.totalSlots} seat-passes`;
  $('#scheduler-advance').hidden=step.mode!=='choose';$('#scheduler-advance').disabled=pass===t.frames.length-1;
  $('.scheduler-details div').innerHTML='<p>Decode-ready arrival boundary (zero-based), output count: '+batchRequests.map(r=>r.id+' ('+r.arrival+', '+r.outputs+')').join('; ')+'. At most two active seats. One output per active request/pass. New admissions occur before a pass, never mid-pass. All prompts already processed and cache assumed sufficient. A static group holds finished seats until all members finish; continuous releases at the next boundary. Counts are toy scheduling work, not tokens per second or equal-duration passes.</p>';
 }
 $('#machine-action').textContent=acted?'Policy traced ✓':step.action||'';
 $('#instrument-status').textContent=acted&&step.after?step.after:chunk?'The outlined row is the inspected pass. Earlier chunk context remains available.':'The outlined row is the inspected pass. A check marks an output that completes that request.';
}
function renderPrefix(step){
 const option=step.mode==='choose'?(selected??'same'):'same';let input={};
 if(step.mode==='changed'&&acted)input.incoming=[0,2,8,0,2,7,8];
 if(step.mode==='partial')input.incoming=[0,2,7,8];
 if(option==='model')input.incomingModel='model-B';if(option==='position')input.incomingPosition=1;
 const t=reusablePrefix(input);
 $('.prefix-select').innerHTML=step.mode==='choose'?[['same','Same settings'],['model','Different model'],['position','Shifted position']].map(([id,title])=>`<button data-prefix="${id}" aria-pressed="${id===option}">${title}</button>`).join(''):'';
 $('.prefix-rows').innerHTML=[['cached',t.cached],['incoming',t.incoming]].map(([label,ids])=>`<div><span>${label}</span><div>${ids.map((id,i)=>`<b class="${i<t.reused?'reused-prefix':t.compatible&&i<t.matched?'partial-prefix':''}">${id}</b>`).join('')}</div></div>`).join('');
 $('.prefix-readout').textContent=`Compatible settings: ${t.compatible?'yes':'no'}\nCommon prefix: ${t.matched} IDs\nReused: ${t.reused} positions / ${t.blocks} blocks\nIncoming positions still to process: ${t.newPositions}`;
 $('.prefix-details div').innerHTML='<p>Demo key: exact token IDs from position zero, model label, start position. Full blocks only: reused = floor(matched / 2) × 2. A production cache key must include every relevant model/adapter/position/multimodal setting and its access-isolation policy. Existence and eviction matter too. This is a key-validity/counting instrument, not a persistent server cache. No private prompts are stored or shared.</p>';
 $('#machine-action').textContent=acted?'Prefix checked ✓':step.action||'';
 $('#instrument-status').textContent=acted&&step.after?step.after:'Green cells are reusable full blocks. Matching leftover cells are partial, not reused under this toy policy.';
}
function renderGqa(step){
 const count=step.mode==='heads'||step.mode==='mha'?4:['choose','memory'].includes(step.mode)?(selected??2):2,t=groupedTeachingTrace(count),fmt=v=>'['+v.map(n=>n.toFixed(3)).join(', ')+']';
 $('.gqa-select').innerHTML=['choose','memory'].includes(step.mode)?[4,2,1].map(v=>`<button data-kv-heads="${v}" aria-pressed="${v===count}">${v===4?'MHA':v===1?'MQA':'GQA'} · ${v} KV</button>`).join(''):'';
 $('.gqa-connections').innerHTML=t.heads.map(h=>`<div><span class="query-head">Q${h.head}</span><span aria-hidden="true">→</span><span class="kv-head kv-group-${h.group}">KV${h.group}</span></div>`).join('');
 $('.gqa-readout').textContent=`4 query heads / ${count} KV heads\n6 positions: ${t.payloadBytes} hypothetical bytes\n${(groupedTeachingTrace(4).payloadBytes/t.payloadBytes).toFixed(0)}× smaller KV payload vs 4-head layout`;
 $('.gqa-details div').innerHTML=t.heads.map(h=>`<p>Q${h.head} uses KV${h.group}. Query ${fmt(h.query)}<br>Shares ${fmt(h.weights)}<br>Output ${fmt(h.output)}</p>`).join('')+'<p>Cache payload = 2 × layers(1) × KV heads × head width(2) × tokens(6) × bytes(4). This excludes weights, query activations, outputs and overhead. Invented projections differ by group; these layouts are not trained equivalents.</p>';
 $('#machine-action').textContent=acted?'Connected ✓':step.action||'';
 $('#instrument-status').textContent=acted&&step.after?step.after:'Repeated KV labels mean one shared head, not duplicated storage. Every query still computes its own weights.';
}
function renderQuant(step){
 const bits=step.mode==='choose'?(selected??4):4,range=step.mode==='clip'&&acted?.5:1,t=quantizeSymmetric(undefined,bits,range);
 $('.quant-select').innerHTML=step.mode==='choose'?[4,8].map(v=>`<button data-quant-bits="${v}" aria-pressed="${v===bits}">${v} bits</button>`).join(''):'';
 const pos=n=>20+(n+1)*180;
 $('.quant-grid').innerHTML=`<svg viewBox="0 0 400 180" role="img" aria-label="Original and reconstructed values on a minus one to one scale"><line x1="20" x2="380" y1="25" y2="25" class="quant-axis"/>${[-1,-.5,0,.5,1].map(n=>`<text x="${pos(n)}" y="17" text-anchor="middle">${n}</text>`).join('')}${t.rows.map((r,i)=>`<line x1="${pos(r.value)}" x2="${pos(r.restored)}" y1="${48+i*26}" y2="${48+i*26}" class="quant-error"/><circle cx="${pos(r.value)}" cy="${48+i*26}" r="4" class="original-point"/><rect x="${pos(r.restored)-4}" y="${44+i*26}" width="8" height="8" class="restored-point"/>`).join('')}</svg><p>● original · ■ reconstructed</p>`;
 $('.quant-readout').textContent=`${bits}-bit grid: −${t.qmax} to +${t.qmax}\nScale: ${t.scale.toFixed(5)} · Range: ±${range}\nMean absolute error: ${t.mae.toFixed(4)}\nCodes: ${t.payloadBits} bits vs FP32 ${t.originalPayloadBits}`;
 $('.quant-details div').innerHTML='<table><thead><tr><th>input</th><th>code</th><th>restored</th><th>error</th></tr></thead><tbody>'+t.rows.map(r=>`<tr><td>${r.value.toFixed(2)}</td><td>${r.q}${r.clipped?' clip':''}</td><td>${r.restored.toFixed(3)}</td><td>${Math.abs(r.error).toFixed(3)}</td></tr>`).join('')+`</tbody></table><p>scale = range / qmax. q = clamp(round(x / scale), −qmax, qmax); restored = q × scale. Ties round away from zero here. Zero point is 0. The payload count omits scales, packing alignment and metadata. This diagram computes with ordinary JavaScript numbers and does not allocate packed 4-bit tensors.</p>`;
 $('#machine-action').textContent=acted?'Grid applied ✓':step.action||'';
 $('#instrument-status').textContent=acted&&step.after?step.after:'Circle and square coincide only when reconstruction is exact. Error is part of the result.';
}
function renderPaged(step){
 const size=step.mode==='choose'?(selected??2):2,length=step.mode==='fill'?(acted?6:5):step.mode==='grow'?(acted?7:6):5;
 const t=pagedTeachingTrace(length,size),l=t.layout;
 $('.page-size-select').innerHTML=step.mode==='choose'?[2,4].map(v=>`<button data-page-size="${v}" aria-pressed="${v===size}">${v} positions / block</button>`).join(''):'';
 $('.page-map').innerHTML=l.mapping.map((physical,logical)=>`<span>logical ${logical} → physical ${physical}</span>`).join('');
 $('.physical-pages').classList.toggle('wide-blocks',size===4);
 $('.physical-pages').innerHTML=l.physical.map(b=>`<div class="physical-block ${b.logical<0?'free-block':''}"><small>physical ${b.id}</small><div>${b.slots.map(pos=>`<span class="page-slot ${pos===null?'empty-slot':''}">${pos===null?'·':pos}</span>`).join('')}</div><small>${b.logical<0?'free':'logical '+b.logical}</small></div>`).join('');
 $('.page-readout').textContent=`${l.length} used / ${l.capacity} allocated slots\n${l.blocks} blocks · ${l.slack} tail slot${l.slack===1?'':'s'} unused${step.mode==='verify'&&(!step.action||acted)?'\nMixture error: '+t.maxDifference.toExponential(1):''}`;
 $('.page-details div').innerHTML=`<p>Logical block = floor(position / ${size}); offset = position mod ${size}. Read the physical block through that logical block's table entry. Cells contain position numbers, standing for the K and V stored there, not token IDs.</p><p>For position ${length-1}: logical ${Math.floor((length-1)/size)} → physical ${l.mapping[Math.floor((length-1)/size)]}, offset ${(length-1)%size}.</p><p>Gathered mixture [${t.mixed.map(n=>n.toFixed(4)).join(', ')}]; contiguous reference [${t.reference.map(n=>n.toFixed(4)).join(', ')}]. Same order, same values. This pool omits metadata and allocator overhead, sharing, copy-on-write, eviction and swapping.</p>`;
 $('#machine-action').textContent=acted?'Mapped ✓':step.action||'';
 $('#instrument-status').textContent=acted&&step.after?step.after:'Cells show processed positions, not token IDs. Dots are unused slots; free blocks are not allocated to this request.';
}
function renderTiled(step){
 const size=step.mode==='choose'?(selected??1):1,t=tiledTeachingTrace(size);
 let done=step.mode==='overview'?0:step.mode==='tile'?(acted?1:0):step.mode==='rescale'?(acted?2:1):step.mode==='finish'&&step.action?(acted?3:2):t.tiles.length;
 done=Math.min(done,t.tiles.length);const current=t.tiles[done-1],fmt=v=>'['+v.map(n=>n.toFixed(3)).join(', ')+']';
 $('.tile-select').innerHTML=step.mode==='choose'?[1,2].map(v=>`<button data-tile-size="${v}" aria-pressed="${v===size}">${v} row${v===1?'':'s'} / tile</button>`).join(''):'';
 $('.tile-tray').innerHTML=t.tiles.map((tile,i)=>`<div class="tile-card ${i<done?'processed':''}"><small>Tile ${i+1}</small><b>keys ${tile.start}–${tile.end-1}</b><span>${i<done?'combined':'waiting'}</span></div>`).join('');
 $('.tile-summary').innerHTML=current?`<span>Running maximum: ${current.maximum.toFixed(3)}</span><span>Old-summary rescale: ${current.rescale.toFixed(3)}</span><span>Denominator: ${current.denominator.toFixed(3)}</span><span>Numerator: ${fmt(current.numerator)}</span><strong>${done===t.tiles.length?'Final':'Partial'} mixture: ${fmt(current.output)}</strong>${done===t.tiles.length?'<span>Full-vs-tiled error: '+t.maxDifference.toExponential(1)+'</span>':''}`:'<span>HBM: full score/probability matrix avoided</span><strong>On-chip: tile + running summary</strong><span>This is the concept, not measured memory.</span>';
 $('.tile-details div').innerHTML=`<p>Scores: ${t.scores.map(n=>n.toFixed(3)).join(', ')}. Values: ${t.values.map(fmt).join(' / ')}.</p><p>m_new = max(m_old, tile scores)<br>α = exp(m_old − m_new)<br>l_new = αl_old + Σ exp(score − m_new)<br>u_new = αu_old + Σ exp(score − m_new) × value<br>Final output = u / l.</p><p>Initial m = −∞, l = 0, u = [0,0]. This unnormalized-numerator recurrence is equivalent to full attention. Our teaching page saves snapshots, so its own JavaScript storage is not FlashAttention's memory footprint.</p>`;
 $('#machine-action').textContent=acted?'Tile combined ✓':step.action||'';
 $('#instrument-status').textContent=acted&&step.after?step.after:'Read every allowed key. Avoid storing the full attention matrix, not the computation.';
}
function renderClocks(step){
 const scenario=step.mode==='stall'?'stall':step.mode==='choose'?(selected??'baseline'):'baseline',t=timingTrace(scenario),extent=1100;
 $('.clock-select').innerHTML=step.mode==='choose'?['baseline','queue','gap'].map(id=>`<button data-clock="${id}" aria-pressed="${id===scenario}">${timingScenarios[id].label}</button>`).join(''):'';
 const segments=[['Queue',t.queue],['Prefill',t.prefill],['Transport',t.transport],...t.gaps.map((n,i)=>['Gap '+(i+1),n])];let x=0;
 $('.timing-track').innerHTML='<svg viewBox="0 0 440 104" role="img" aria-label="Relative duration of queue, prefill, transport and output gaps">'+segments.map(([name,n],i)=>{const start=x;x+=n/extent*440;return `<rect x="${start}" y="12" width="${n/extent*440}" height="34" class="swatch-${i}"/><text x="${start+2}" y="65">${i+1}</text>`;}).join('')+`<text x="0" y="95">0 ms</text><text x="355" y="95">1100 ms</text></svg>`;
 $('.timing-arrivals').innerHTML=segments.map(([name,n],i)=>`<span>${i+1} · ${name}: ${n} ms</span>`).join('');
 $('.timing-readout').textContent=step.mode==='throughput'?`4 outputs / ${(t.endToEnd/1000).toFixed(2)} s = ${t.perRequestTps.toFixed(2)} tok/s\nThis request, including first-token wait`:`TTFT: ${t.ttft} ms\nMean gap: ${t.meanGap} ms\nEnd to end: ${t.endToEnd} ms`;
 $('.timing-details div').innerHTML=`<p>Client submission is t=0. Token arrivals: ${t.arrivals.join(', ')} ms. TTFT is the first arrival. End-to-end latency is the final arrival. Mean gap = (${t.arrivals.at(-1)} − ${t.arrivals[0]}) / 3. Longest gap: ${Math.max(...t.gaps)} ms.</p><p>Our simplified serial segments omit overlap. Real transport can occur throughout a request. Different tools and boundaries can use different conventions, so compare like with like. A response containing one token has no inter-token gap; its mean gap is undefined, not zero.</p>`;
 $('#machine-action').textContent=acted?'Measured in the toy ✓':step.action||'';
 $('#instrument-status').textContent=acted&&step.after?step.after:'All timeline durations are invented inputs. Nothing is timed on your device.';
}
function renderRoofline(step){
 let c=step.mode==='transfer'?'compute':step.mode==='case'?(selected??'memory'):'memory';
 let upgrade=step.mode==='upgrade'?(selected??'none'):'none';
 const r=idealRoofline({...rooflineCases[c],computePerSecond:upgrade==='compute'?4e12:2e12,bandwidthPerSecond:upgrade==='memory'?2e11:1e11});
 $('.roofline-select').innerHTML=step.mode==='upgrade'?[['none','Base device'],['compute','2× compute'],['memory','2× bandwidth']].map(([id,title])=>`<button data-roofline="${id}" aria-pressed="${id===upgrade}">${title}</button>`).join(''):step.mode==='case'?[['memory','More bytes'],['compute','More arithmetic'],['reuse','Fewer bytes']].map(([id,title])=>`<button data-roofline="${id}" aria-pressed="${id===c}">${title}</button>`).join(''):'';
 $('.roofline-bars').innerHTML=[['Arithmetic',r.computeMs],['Memory',r.memoryMs]].map(([label,n],i)=>`<div><span>${label}</span><svg viewBox="0 0 100 22" preserveAspectRatio="none" aria-hidden="true"><rect x="0" y="2" height="18" width="${n/80*100}" class="swatch-${i}"/></svg><output>${n.toFixed(1)} ms</output></div>`).join('');
 $('.roofline-readout').textContent=`Ideal lower bound: ${r.lowerBoundMs.toFixed(1)} ms\nLarger bound: ${r.bound}\nIntensity: ${r.intensity.toFixed(1)} ops/byte`;
 $('.roofline-details div').innerHTML=`<p>Work: ${(r.operations/1e9).toFixed(1)} billion operations; ${(r.bytes/1e9).toFixed(1)} decimal GB moved.<br>Device: ${(r.computePerSecond/1e12).toFixed(1)} trillion operations/s; ${(r.bandwidthPerSecond/1e9).toFixed(0)} decimal GB/s.</p><p>Compute bound = work / compute rate. Memory bound = bytes / bandwidth. Ideal overlap model: latency ≥ max(the two). Balance point = compute rate / bandwidth = ${r.balance.toFixed(1)} ops/byte.</p><p>Peak-rate, full-utilization model only. No launch, occupancy, synchronization, scheduling or communication cost. More arithmetic intensity does not by itself guarantee a faster program.</p>`;
 $('#machine-action').textContent=acted?'Bound calculated ✓':step.action||'';
 $('#instrument-status').textContent=acted&&step.after?step.after:'These are invented work/rate inputs. Use real profiling before selecting an optimization.';
}
function renderSequence(step){
 const decoding=state.chapter==='decode';
 const count=decoding?(step.mode==='first'?(acted?1:0):['append','compute'].includes(step.mode)?1:step.mode==='second'?(acted?2:1):step.mode==='loop'?loopCount:3):0;
 const promptLength=!decoding&&step.mode==='length'?(selected??3):3;
 const prompt=Array.from({length:promptLength},(_,i)=>teachingPrompt[i%3]),prefill=fullForward(prompt),run=decodeRun(count);
 const fedCount=!decoding?0:step.mode==='first'?0:step.mode==='append'?(acted?1:0):['compute','second'].includes(step.mode)?1:Math.max(0,count-1);
 const ids=decoding?[...teachingPrompt,...run.steps.slice(0,fedCount).map(s=>s.tokenId)]:prompt;
 $('.sequence-tray').innerHTML=ids.map((id,i)=>`<span class="sequence-ticket ${i>=3&&decoding?'generated':''}"><small>position ${i}</small><b>${vocabulary[id]===' '?'␣':esc(vocabulary[id])}</b><small>${i>=3&&decoding?'generated':'prompt'} · ID ${id}</small></span>`).join('');
 $('.sequence-selector').innerHTML=!decoding&&step.mode==='length'?[3,6].map(n=>`<button data-prompt-length="${n}" aria-pressed="${n===promptLength}">${n} input tokens</button>`).join(''):'';
 $('#decode-advance').hidden=step.mode!=='loop';$('#decode-advance').disabled=loopCount>=3;$('#decode-advance').textContent=loopCount>=3?'Three-output limit reached':'Choose one more token';
 const next=greedyId(prefill.last.logits),last=run.steps.at(-1);
 if(!decoding)$('.sequence-readout').innerHTML=step.mode==='input'?'<span>Known inputs: 3</span><span>New output tokens: 0</span>':step.mode==='next'?`<span>Last prompt position: ${promptLength-1}</span><strong>Greedy next token: ${esc(vocabulary[next])}</strong>`:`<span>Projected positions: ${prefill.projectedTokens}</span><span>Allowed causal pairs: ${prefill.scorePairs}</span><strong>Last position predicts what follows.</strong>`;
 else $('.sequence-readout').innerHTML=`<span>Prompt: 3 · Chosen outputs: ${count}</span><strong>${count?'Latest choice: '+esc(vocabulary[run.steps.at(-1).tokenId])+' (ID '+run.steps.at(-1).tokenId+')':'First distribution is ready'}</strong><span>Fed back into the input: ${fedCount}</span>${count>fedCount?'<span>Last choice has not been fed back yet.</span>':''}<span>${['compute','loop'].includes(step.mode)?(step.mode==='compute'&&!acted?'Ready to process position 3':'Latest processed position: '+(2+Math.max(1,count-1))):step.mode==='stop'?'Stopped before feeding the last choice back.':'Select → append → forward pass → select'}</span>`;
 $('.sequence-details div').innerHTML=!decoding?'<p>Each row lists the causal context allowed for that query.</p>'+prefill.positions.map((p,i)=>`<p>Query ${i} → keys 0 through ${i}<br>Shares: ${p.weights.map(w=>w.toFixed(3)).join(', ')}</p>`).join(''):`<p>Chosen IDs: ${run.steps.map(s=>s.tokenId).join(', ')||'none yet'}</p><p>Inputs for the distribution after the first chosen output: [${[...teachingPrompt,run.steps[0]?.tokenId??next].join(', ')}].</p><p>Every newly chosen token is processed only when a following distribution is needed. Our trace also computes the next distribution after the final shown choice for inspection; a production loop can stop before that extra pass.</p>${last?'<p>Last inspected next-distribution logits: '+last.last.logits.map(n=>n.toFixed(3)).join(', ')+'</p>':''}`;
 $('#machine-action').textContent=acted?'Traced ✓':step.action||'';
 $('#instrument-status').textContent=acted&&step.after?step.after:decoding?'Generated text is deliberately not a trained-language claim. Count the dependency steps.':'This JavaScript trace counts logical work. It does not measure GPU time or parallel execution.';
}
function renderCache(step){
 const f=fullForward(teachingPrompt),token=greedyId(f.last.logits),incremental=cachedStep(token,f.cache),full=fullForward([...teachingPrompt,token]);
 const appended=['append','read','compare'].includes(step.mode)&&(!step.action||acted),cache=appended?incremental.cache:f.cache;
 const memory=step.mode==='memory',n=memory?(selected??3):cache.keys.length,fmt=v=>'['+v.map(x=>x.toFixed(2)).join(', ')+']';
 $('.cache-size-select').innerHTML=memory?[3,6,12].map(v=>`<button data-cache-size="${v}" aria-pressed="${v===n}">${v} tokens</button>`).join(''):'';
 $('.cache-rows').innerHTML=memory?'<div class="cache-cells" aria-label="One key and value pair per token">'+Array.from({length:n},(_,i)=>`<span><b>K V</b><small>${i}</small></span>`).join('')+'</div>':`<table><thead><tr><th>slot</th><th>key</th><th>value</th></tr></thead><tbody>${cache.keys.map((k,i)=>`<tr class="${i===3?'new-cache-row':''}"><th>${i}${i===3?' new':''}</th><td>${fmt(k)}</td><td>${fmt(cache.values[i])}</td></tr>`).join('')}</tbody></table>`;
 const delta=Math.max(...full.last.logits.map((v,i)=>Math.abs(v-incremental.last.logits[i])));
 $('.cache-readout').textContent=memory?`${n} tokens × 16 bytes = ${kvPayloadBytes(n)} bytes\nHypothetical FP32 K/V payload` :step.mode==='compare'&&acted?`Largest logit difference: ${delta.toExponential(1)}\nCached 1 new projection vs full ${full.projectedTokens}`:appended?`Projected new tokens: 1\nKeys read by the new query: 4`:`Stored prompt rows: ${cache.keys.length}\nKeys and values, not future answers`;
 $('.cache-details div').innerHTML=`<p>For one layer, one KV head, two key components and two value components: 2 × 1 × 1 × 2 × ${n} × 4 = ${kvPayloadBytes(n)} hypothetical bytes in FP32. JavaScript arrays use a different representation and overhead; this is not a heap measurement.</p><p>Cached last logits: ${incremental.last.logits.map(v=>v.toFixed(4)).join(', ')}<br>Recomputed last logits: ${full.last.logits.map(v=>v.toFixed(4)).join(', ')}</p><p>The saved prefix is fixed. The new token uses position 3. A real model caches separately in each layer and head. These counters are not elapsed time or a claim of a measured speedup.</p>`;
 $('#machine-action').textContent=acted?'Verified ✓':step.action||'';
 $('#instrument-status').textContent=acted&&step.after?step.after:memory?'Linear payload growth in this hypothetical full-context layout. No allocator or metadata overhead included.':'Past rows stay unchanged. The current query computes fresh scores.';
}
function renderLogits(step){
 const t=logitsTrace(),prob=['probabilities','all'].includes(step.mode),visible=step.mode!=='hidden'&&(!step.action||acted||step.mode==='all');
 const sorted=[...t.tokens].sort((a,b)=>b.logit-a.logit||a.id-b.id),max=Math.max(...t.logits.map(Math.abs));
 $('.output-vector').textContent=step.mode==='hidden'?'last vector: ['+t.hidden.map(n=>n.toFixed(2)).join(', ')+']':prob?'Next-token probabilities':'Unnormalized scores (logits)';
 $('.score-bars').innerHTML=sorted.slice(0,5).map(r=>{const n=prob?r.probability:r.logit,scale=prob?100*n:40*Math.abs(n)/max;return `<div class="score-row"><span>${r.text===' '?'␣':esc(r.text)}</span><svg viewBox="0 0 100 16" preserveAspectRatio="none" aria-hidden="true"><line x1="${prob?0:50}" x2="${prob?0:50}" y1="0" y2="16"/>${visible?`<rect x="${prob?0:n<0?50-scale:50}" y="3" width="${scale}" height="10" rx="2" class="${n<0?'negative':''}"/>`:''}</svg><output>${visible?(prob?(100*n).toFixed(1)+'%':n.toFixed(2)):'?'}</output></div>`;}).join('');
 $('.output-all').open=step.mode==='all'&&acted;
 $('.output-all div').innerHTML='<table><thead><tr><th>Token</th><th>Logit</th><th>Probability</th></tr></thead><tbody>'+t.tokens.map(r=>`<tr><th>${r.text===' '?'space':esc(r.text)}</th><td>${r.logit.toFixed(3)}</td><td>${(100*r.probability).toFixed(2)}%</td></tr>`).join('')+'</tbody></table><p>logitᵢ = dot(last_vector, embedding_rowᵢ). Softmax uses all nine logits. Display rounding may not sum to exactly 100%.</p>';
 $('#machine-action').textContent=acted?'Computed ✓':step.action||'';
 $('#instrument-status').textContent=acted&&step.after?step.after:step.mode==='hidden'?'Our one-block output stands in for a final model vector. A real decoder can have many blocks.':'These are invented teaching weights, not a trained language predictor.';
}
function renderSampling(step){
 const t=logitsTrace();let options={temperature};
 if(step.mode==='topk'&&acted)options.topK=2;
 if(step.mode==='topp'&&acted)options.topP=0.7;
 const d=samplingDistribution(t.logits,options),greedy=t.logits.indexOf(Math.max(...t.logits));
 const activeTicket=step.mode==='ticket'&&acted?0.35:step.mode==='draw'?ticket:null;
 const chosen=activeTicket===null?null:sampleWithTicket(d.probabilities,activeTicket);
 $('.temperature-select').innerHTML=[0.5,1,2].map(v=>`<button data-temperature="${v}" aria-pressed="${temperature===v}" ${step.mode!=='temperature'?'disabled':''}>T = ${v}</button>`).join('');
 let x=0;const segments=d.probabilities.map((p,i)=>{const start=x;x+=p*400;return `<rect class="swatch-${i}" x="${start}" y="20" width="${p*400}" height="52"/><line x1="${start}" x2="${start}" y1="20" y2="72" class="segment-edge"/>${p>0.06?`<text class="segment-id" x="${start+p*200}" y="52" text-anchor="middle">${i}</text>`:''}`;}).join('');
 $('.sampling-strip').innerHTML=`<svg viewBox="0 0 400 100" preserveAspectRatio="none" role="img" aria-label="Each token interval has width equal to its probability">${segments}${activeTicket===null?'':`<line x1="${activeTicket*400}" x2="${activeTicket*400}" y1="5" y2="80" class="ticket-marker"/>`}<text x="0" y="98">0</text><text x="387" y="98">1</text></svg>`;
 $('.sampling-legend').innerHTML=t.tokens.filter(r=>d.probabilities[r.id]>0).map(r=>`<span><i class="swatch-${r.id}"></i>${r.id} · ${r.text===' '?'␣':esc(r.text)} ${(100*d.probabilities[r.id]).toFixed(1)}%</span>`).join('');
 $('.sampling-result').textContent=chosen===null?`Greedy choice: ${t.tokens[greedy].text===' '?'space':t.tokens[greedy].text}`:`ticket ${activeTicket.toFixed(3)} → ${t.tokens[chosen].text===' '?'space':t.tokens[chosen].text}`;
 $('#random-ticket').hidden=step.mode!=='draw';
 $('.sampling-math div').innerHTML='<p>Policy here: temperature '+temperature+(options.topK?', top-k 2':options.topP?', top-p 0.7':', no candidate filter')+'.</p><p>'+d.probabilities.map((p,i)=>esc(t.tokens[i].text===' '?'space':t.tokens[i].text)+': '+p.toFixed(4)).join('<br>')+'</p><p>Strip order is vocabulary ID, not probability rank. Top-p selects candidates in probability rank first.</p>';
 $('#machine-action').textContent=acted?'Applied ✓':step.action||'';
 $('#instrument-status').textContent=acted&&step.after?step.after:step.mode==='temperature'?'Change T, not the model weights. The intervals are computed again.':step.mode==='draw'?'Each click uses a fresh local Math.random() ticket. No model or network request.':'All intervals together span 0 to 1. No truth guarantee is implied.';
}
function renderBlock(step){
 const t=blockTrace(),fmt=v=>'['+v.map(x=>x.toFixed(2)).join(', ')+']';
 const stages=['map','projection','residual1','norm','mlp','output'];
 let level=stages.indexOf(step.mode);if(step.action&&!acted)level=Math.max(0,level-1);
 const cards=[['Causal attention','read allowed positions'],['Output projection','2 → 3 components'],['Add input','residual path 1'],['LayerNorm','normalize this position'],['Feed-forward','3 → 4 → ReLU → 3'],['Add + LayerNorm','residual path 2']];
 $('.block-flow').innerHTML=cards.map(([a,b],i)=>`<div class="block-stage ${i<=level?'reached':''} ${i===level?'current':''}"><span>${a}</span><small>${b}</small>${[2,5].includes(i)?'<b class="residual-mark" aria-label="Residual addition">+</b>':''}</div>`).join('');
 const values=[t.attention.output,t.projected,t.residual1,t.norm1.vector,t.mlp.output,t.output];
 $('.block-readout').textContent=cards[level][0]+'\n'+fmt(values[level]);
 $('.block-math div').innerHTML=`<p>Input: ${fmt(t.input)}<br>Projected attention: ${fmt(t.projected)}<br>First sum: ${fmt(t.residual1)}<br>Normalized: ${fmt(t.norm1.vector)}</p><p>For normalized [a,b,c], hidden = ReLU([a+b, b−c, c−a, a−c+0.2]). Output = [0.2h₀−0.1h₁, 0.3h₂, 0.1h₃−0.2h₀].</p><p>Before ReLU: ${fmt(t.mlp.hiddenBefore)}<br>After ReLU: ${fmt(t.mlp.hidden)}<br>MLP output: ${fmt(t.mlp.output)}<br>Second sum: ${fmt(t.residual2)}<br>Final normalized output: ${fmt(t.output)}</p><p>LayerNorm: subtract component mean, divide by √(variance + 0.00001). Gain 1, bias 0. All parameters are invented. Numbers rounded here.</p>`;
 $('#machine-action').textContent=acted?'Computed ✓':step.action||'';
 $('#instrument-status').textContent=acted&&step.after?step.after:'Follow one position. Only the attention branch mixes positions.';
}
function renderMask(step) {
 const query=step.mode==='last'?2:step.mode==='choose'?(selected??1):1;
 const masked=step.mode!=='before'&&(step.mode!=='gate'||!step.action||acted||answer!==null);
 const before=attentionTrace(query,false),after=attentionTrace(query,masked),names=['The','cat','.'];
 $('.mask-matrix').innerHTML='<span class="matrix-axis">q \u2193 k \u2192</span>'+names.map((n,i)=>`<span class="matrix-label">${i} · ${n}</span>`).join('')+names.map((n,q)=>`<span class="matrix-label">${q} · ${n}</span>`+names.map((_,k)=>`<span class="matrix-cell ${masked&&k>q?'blocked':'allowed'} ${q===query?'query-row':''}" aria-label="Query ${q}, key ${k}: ${masked&&k>q?'blocked':'allowed'}">${masked&&k>q?'×':'✓'}</span>`).join('')).join('');
 $('.mask-query').innerHTML=names.map((n,i)=>`<button data-mask-query="${i}" aria-pressed="${i===query}" ${step.mode!=='choose'?'disabled':''}>${i} · ${n}</button>`).join('');
 const row=t=>t.weights.map(w=>(w*100).toFixed(1)+'%').join(' / ');
 $('.mask-comparison').innerHTML=`<span>Query ${query} → keys 0 / 1 / 2</span>${step.mode==='compare'?`<span>before: ${row(before)}</span>`:''}<strong>${masked?'masked':'unmasked'}: ${row(after)}</strong>`;
 $('.mask-numbers div').innerHTML=`<p>Scaled scores: ${after.scores.map(n=>Number.isFinite(n)?n.toFixed(3):'−∞').join(' / ')}</p><p>Shares: ${after.weights.map(n=>n.toFixed(4)).join(' / ')}</p><p>Output: [${after.output.map(n=>n.toFixed(3)).join(', ')}]</p><p>Illegal scores become −∞ before softmax. Allowed scores do not change. Displayed numbers are rounded.</p>`;
 $('#machine-action').textContent=acted?'Future closed ✓':step.action||'';
 $('#instrument-status').textContent=acted&&step.after?step.after:step.mode==='before'?'Unmasked comparison only. This is not valid causal decoder attention.':`The outlined row is query ${query}. ${masked?'Crossed connections contribute exactly zero.':'Apply the gate to block the future.'}`;
}
function renderReferences() {
 if(state.chapter==='speculation'){$('#references').innerHTML=`<div class="dialog-head"><h2>Behind this chapter</h2><button class="icon close-dialog" aria-label="Close references">×</button></div><p>Exact speculative sampling follows acceptance min(1,p/q), first rejection and normalized positive residual max(0,p−q), with a target bonus if all survive. The target distribution is preserved under the algorithm assumptions, not a shared random-seed sequence. p and q include their chosen sampling transformations.</p><p>This instrument uses invented three-symbol Markov probabilities, fixed tickets and three sequential draft guesses. It does not run an LLM or time a device. The mass identity is calculated independently at each displayed context. It omits cache rollback and kernel implementation.</p><a href="https://arxiv.org/abs/2211.17192" target="_blank" rel="noopener noreferrer">Leviathan et al.: sections 2.2–2.3, Algorithm 1 ↗</a><p>Local progress only; no analytics or model API.</p><button class="quiet" id="clear-progress">Reset saved place</button>`;return;}

 const token=state.chapter==='tokens';
 $('#references').innerHTML=`<div class="dialog-head"><h2>Behind this chapter</h2><button class="icon close-dialog" aria-label="Close references">×</button></div>${token?`<p>This is a tiny, deterministic tokenizer, not the tokenizer of a real model. It greedily chooses the longest matching piece from the selected vocabulary. Unknown characters fall back to individual code points. Production tokenizers can follow different rules.</p><h3>Small vocabulary</h3><pre>${esc(vocabulary.map((v,i)=>`${i}  ${v===' '?'␣ (space)':v}`).join('\n'))}</pre><p>The larger vocabulary adds <code>cats</code> and <code>unbelievable</code>. IDs are indexes in this teaching vocabulary, not IDs from a real model. A space is shown as ␣.</p><a href="https://huggingface.co/docs/tokenizers/pipeline" target="_blank" rel="noopener noreferrer">Hugging Face: the tokenization pipeline ↗</a>`:`<p>This is an invented embedding table with three components per token. Its values are chosen for teaching, not learned by a language model. The gauges have no named semantic axes, and this instrument does not show contextual representations.</p><p>The operation is <code>vector = table[token_id]</code>. The same ID selects the same row in this fixed table. Real embedding layers are learned parameters; the transformer then computes context-dependent representations.</p><pre>${esc(embeddingTable.map((r,i)=>`${i}: [${r.join(', ')}]`).join('\n'))}</pre><a href="https://docs.pytorch.org/docs/stable/generated/torch.nn.Embedding.md" target="_blank" rel="noopener noreferrer">PyTorch: Embedding lookup and shapes ↗</a>`}<p>Your place is saved only in this browser, when storage is available. No account, cloud sync, analytics or model API is used.</p><button class="quiet" id="clear-progress">Reset saved place</button>`;
}
function renderCompletion() {
 const index=bookDefinition.chapters.findIndex(c=>c.id===state.chapter),chapter=bookDefinition.chapters[index],last=chapter.steps.at(-1),next=bookDefinition.chapters.slice(index+1).find(c=>c.steps);
 $('#complete').innerHTML=`<div class="dialog-head"><h2>Explain the mechanism and its limits.</h2><button class="icon close-dialog" aria-label="Close chapter review">×</button></div><p>${esc(last.text)}</p><details><summary>Compare your explanation</summary><p>${esc(last.explainAnswer||'Token count follows vocabulary matches, not word length. IDs select vocabulary entries; different cuts can still reconstruct the same text.')}</p></details><p>This is a practice checkpoint, not proof of mastery. Try again without the instrument if any part is unclear.</p>${next?`<button class="next-button" data-chapter="${next.id}">Open ${esc(next.title)} →</button>`:'<p>You have reached the end of this practice route. Test your reasoning on a new workload and revisit any gaps.</p><button class="next-button contents-trigger">Choose a chapter to revisit →</button>'}<button class="quiet reset-trigger">Try this chapter again</button>`;
}
function patchPositionDialogs() {
 if(state.chapter==='capstone'){
 $('#references').innerHTML=`<div class="dialog-head"><h2>Behind the capstone</h2><button class="icon close-dialog" aria-label="Close references">×</button></div><p>These are invented serving constraints and memory inputs, computed using binary byte units. No named checkpoint, hardware detection, model conversion, benchmark or production promise is involved. Prefix sharing is not subtracted from the conservative per-request K/V count.</p><p><a href="https://huggingface.co/docs/transformers/cache_explanation" target="_blank" rel="noopener noreferrer">Transformers: per-layer cache state ↗</a></p><p><a href="https://developer.nvidia.com/blog/llm-benchmarking-fundamental-concepts/" target="_blank" rel="noopener noreferrer">Benchmark boundaries and workload metrics ↗</a></p><p><a href="https://docs.vllm.ai/en/stable/serving/parallelism_scaling/" target="_blank" rel="noopener noreferrer">vLLM: capacity and serving topology ↗</a></p><p>Local progress; no analytics, deployment action or model API.</p><button class="quiet" id="clear-progress">Reset saved place</button>`;return;
 }

 if(['speculation','tensor-parallel','pipeline-parallel'].includes(state.chapter)){
 if(state.chapter!=='speculation')$('#references').innerHTML=`<div class="dialog-head"><h2>Behind this chapter</h2><button class="icon close-dialog" aria-label="Close references">×</button></div><p>Tensor sharding splits an operation within a layer; pipeline stages hold different layer groups and exchange activations. Replicas instead hold complete models. Communication, topology, cache placement, balance and supported shapes matter for real serving.</p><p>The FFN reuses the earlier invented 3 → 4 → 3 ReLU network, checks partial sums against the unsplit oracle and does not execute collectives. The pipeline is a forward-only discrete schedule with independent scalar items, no backward pass, no measured latency or GPU memory.</p><a href="https://arxiv.org/abs/1909.08053" target="_blank" rel="noopener noreferrer">Megatron-LM, section 3: hidden sharding and reduction ↗</a><p><a href="https://arxiv.org/abs/1811.06965" target="_blank" rel="noopener noreferrer">GPipe: partition boundaries and pipeline bubbles (training source) ↗</a></p><p><a href="https://docs.vllm.ai/en/stable/serving/parallelism_scaling/" target="_blank" rel="noopener noreferrer">vLLM: current inference parallelism and topology ↗</a></p><p>Training-paper performance numbers are not used as inference guarantees. Local progress; no analytics or model API.</p><button class="quiet" id="clear-progress">Reset saved place</button>`;
 return;
 }

 if(['batching','chunked-prefill','prefix-cache'].includes(state.chapter)){
 const prefix=state.chapter==='prefix-cache',batch=state.chapter==='batching';
 $('#references').innerHTML=`<div class="dialog-head"><h2>Behind this chapter</h2><button class="icon close-dialog" aria-label="Close references">×</button></div><p>${prefix?'Prefix reuse requires identical compatible preceding state, not semantic similarity. This toy matches IDs/model label/start position and reuses full blocks only. Production keys and access isolation require all relevant settings; eviction may remove an otherwise matching prefix.':'These are deterministic scheduling examples, not engine benchmarks. The batching comparison assumes requests are decode-ready, two seats, enough KV memory and one output/request/pass. The chunking example separately compares an exclusive eight-query prefill pass with four-query decode-first passes. Different pass shapes do not have equal runtime.'}</p><a href="https://huggingface.co/docs/transformers/continuous_batching_architecture" target="_blank" rel="noopener noreferrer">Transformers: lifecycle, budgets and scheduling ↗</a><p><a href="https://arxiv.org/abs/2309.06180" target="_blank" rel="noopener noreferrer">PagedAttention: allocation and state sharing ↗</a></p><p><a href="https://docs.vllm.ai/en/stable/design/prefix_caching/" target="_blank" rel="noopener noreferrer">vLLM: prefix hash chain, full blocks and cache isolation ↗</a></p><p>Real scheduling also considers cache capacity, priorities, fairness, request caps and hardware efficiency. No claim of a specific latency improvement. Local progress only; no analytics or model API.</p><button class="quiet" id="clear-progress">Reset saved place</button>`;
 }

 if(['gqa','quantization'].includes(state.chapter)){
 const gqa=state.chapter==='gqa';
 $('#references').innerHTML=`<div class="dialog-head"><h2>Behind this chapter</h2><button class="icon close-dialog" aria-label="Close references">×</button></div>${gqa?'<p>Grouped-query attention divides query heads into groups, each sharing a key head and value head. One KV group is the MQA endpoint; one per query head is MHA. This four-query toy calculates separate queries, weights and outputs from invented parameters. It is not a checkpoint conversion or evidence of equal model quality.</p><p>The paper describes converting projections and additional training. Merely discarding stored KV heads is not equivalent. Our fixed-shape FP32 KV payload ratio excludes other memory and says nothing about a guaranteed speedup.</p><a href="https://arxiv.org/abs/2305.13245" target="_blank" rel="noopener noreferrer">GQA: Training Generalized Multi-Query Transformer Models, section 2 ↗</a>':'<p>This is a scalar symmetric integer quantizer with zero point 0, range ±a, qmax = 2^(bits−1)−1, scale a/qmax, nearest rounding (ties away from zero), endpoint clipping and reconstruction q×scale. One signed code is unused. It is not GPTQ, AWQ, NF4 or an actual packed tensor.</p><p>Weight, activation and KV quantization are distinct choices with method-specific accuracy, calibration, storage and kernel constraints. Smaller payload does not prove smaller total memory or lower latency.</p><a href="https://huggingface.co/docs/transformers/quantization/concept_guide" target="_blank" rel="noopener noreferrer">Transformers: quantization scales, ranges and representation ↗</a>'}<p>Local progress; no model API, analytics or benchmarks.</p><button class="quiet" id="clear-progress">Reset saved place</button>`;
 }

 if(state.chapter==='paged-attention'){
 $('#references').innerHTML=`<div class="dialog-head"><h2>Behind this chapter</h2><button class="icon close-dialog" aria-label="Close references">×</button></div><p>PagedAttention supports attention with non-contiguous, block-mapped KV storage. The original vLLM paper describes logical-to-physical block tables, on-demand allocation, tail slack and block-granular sharing. It is not cache quantization or elimination of all memory overhead.</p><p>This demo maps one request into six hypothetical physical blocks. The full causal oracle supplies the actual K and V; they are gathered through the mapping and the weighted mixture is compared to the contiguous reference. The highlighted cells contain position numbers, not actual tensor values or token IDs. No GPU memory allocation occurs.</p><p>Sharing, reference counting, copy-on-write, eviction and swapping are omitted here. Tail slots can be unused; metadata/allocator costs are not counted. Two- and four-position blocks are teaching sizes, not recommended production settings.</p><a href="https://arxiv.org/abs/2309.06180" target="_blank" rel="noopener noreferrer">Efficient Memory Management for Large Language Model Serving with PagedAttention, section 4 ↗</a><p>Local progress; no analytics or model API.</p><button class="quiet" id="clear-progress">Reset saved place</button>`;
 }

 if(state.chapter==='flash-attention'){
 $('#references').innerHTML=`<div class="dialog-head"><h2>Behind this chapter</h2><button class="icon close-dialog" aria-label="Close references">×</button></div><p>The original dense FlashAttention is an IO-aware exact attention algorithm using tiling and online softmax to avoid materializing the full score/probability matrix in HBM. It is not a token-dropping approximation. The paper separately describes block-sparse variants.</p><p>Our one-query, three-key recurrence uses the earlier invented projections. Full softmax and tiled outputs are independently calculated. The browser stores snapshots for teaching and does not use GPU SRAM/HBM or execute a FlashAttention kernel. It reports numerical agreement, not a speed or memory benchmark. Real kernels also tile query rows; backward recomputation is outside this inference lesson.</p><a href="https://arxiv.org/abs/2205.14135" target="_blank" rel="noopener noreferrer">FlashAttention, sections 2.2 and 3.1, Algorithm 1 ↗</a><p>Local progress; no model API or analytics.</p><button class="quiet" id="clear-progress">Reset saved place</button>`;
 }

 if(['clocks','bottlenecks'].includes(state.chapter)){
 const clocks=state.chapter==='clocks';
 $('#references').innerHTML=`<div class="dialog-head"><h2>Behind this chapter</h2><button class="icon close-dialog" aria-label="Close references">×</button></div>${clocks?'<p>All arrival times are invented. This convention measures TTFT from request submission to first content token and mean inter-token gap from first through last token, excluding TTFT. End-to-end latency runs from submission to final content token. The one-request output rate includes its full latency; no fleet rate is inferred.</p><a href="https://developer.nvidia.com/blog/llm-benchmarking-fundamental-concepts/" target="_blank" rel="noopener noreferrer">NVIDIA: LLM benchmarking definitions and measurement boundaries ↗</a>':'<p>First-order arithmetic intensity and roofline model. Decimal bytes, one operation convention and hypothetical peak rates. Each ideal time is a lower bound; the maximum assumes arithmetic and data transfer can overlap fully. Real latency can be higher, and not all implementations reach peak rates.</p><a href="https://docs.nvidia.com/deeplearning/performance/dl-performance-gpu-background/" target="_blank" rel="noopener noreferrer">NVIDIA: math, memory, latency limits and arithmetic intensity ↗</a>'}<p>No hardware detection, timing benchmark or network model call. Local progress only.</p><button class="quiet" id="clear-progress">Reset saved place</button>`;
 }

 if(['prefill','decode','kv-cache'].includes(state.chapter)){
 const cache=state.chapter==='kv-cache',decode=state.chapter==='decode';
 $('#references').innerHTML=`<div class="dialog-head"><h2>Behind this chapter</h2><button class="icon close-dialog" aria-label="Close references">×</button></div><p>The same invented embedding, positional signal, projections, post-norm block and tied output weights are used throughout this trace. Full causal recomputation and incremental cached decode are separately calculated and checked for matching logits. The trace is one layer/head, not a trained model.</p><p>Prefill processes known prompt tokens and supplies first-output logits. Ordinary autoregressive decode feeds each selected token back for a following distribution. Caching reuses per-layer past K and V; new queries still read context. The three-output limit is a demo stop rule, not an end token in this toy vocabulary.</p><p><a href="https://huggingface.co/docs/transformers/cache_explanation" target="_blank" rel="noopener noreferrer">Transformers: how caching works ↗</a></p><p><a href="https://huggingface.co/docs/transformers/continuous_batching_architecture" target="_blank" rel="noopener noreferrer">Transformers: prefill, decode and scheduling ↗</a></p><p><a href="https://huggingface.co/blog/tngtech/llm-performance-prefill-decode-concurrent-requests" target="_blank" rel="noopener noreferrer">TNG: prompt-position parallelism and decode dependency ↗</a></p><p>Logical projected-position and attention-pair counts are not GPU instructions, milliseconds or measured speedups. FP32 byte figures are hypothetical K/V tensor payload, not JavaScript heap measurements. Local progress only; no analytics or model API.</p><button class="quiet" id="clear-progress">Reset saved place</button>`;
 const next=cache?null:decode?'kv-cache':'decode',title=cache?'Reuse projections, not answers.':decode?'One choice feeds the next.':'Known inputs, first distribution.';
 }

 if(['logits','sampling'].includes(state.chapter)){
 const sampling=state.chapter==='sampling';
 $('#references').innerHTML=`<div class="dialog-head"><h2>Behind this chapter</h2><button class="icon close-dialog" aria-label="Close references">×</button></div><p>The nine-entry vocabulary and weights are invented. One block's output is projected against each embedding row (tied weights, no bias). A real model can have many blocks and a much larger vocabulary. Softmax covers all nine entries. The bars show only five, with all entries in the full list.</p>${sampling?'<p>Greedy chooses a maximum. This instrument divides logits by positive temperature, optionally applies top-k or top-p separately, and renormalizes before categorical sampling. Top-p includes the boundary token. The fixed 0.35 teaching ticket is disclosed; later draws use browser Math.random(). Strip order follows vocabulary ID. This is not cryptographic randomness or a claim about all library processing orders.</p><a href="https://huggingface.co/docs/transformers/main_classes/text_generation" target="_blank" rel="noopener noreferrer">Transformers generation configuration ↗</a>':''}<p><a href="https://arxiv.org/html/1706.03762v5" target="_blank" rel="noopener noreferrer">Attention Is All You Need, section 3.4 ↗</a></p><p>Probabilities describe next-token selection, not factual truth. Local progress only; no analytics or model API.</p><button class="quiet" id="clear-progress">Reset saved place</button>`;
 }

 if(state.chapter==='block'){
 $('#references').innerHTML=`<div class="dialog-head"><h2>Behind this chapter</h2><button class="icon close-dialog" aria-label="Close references">×</button></div><p>A deliberately small post-norm self-attention + feed-forward block. It has one causal attention head, a fixed output projection, residual additions, LayerNorm with gain 1 and bias 0, and an invented 3 → 4 → 3 ReLU feed-forward network. Every displayed vector is calculated, not an illustration of a trained model.</p><p>The original Transformer describes residual connections followed by normalization and a position-wise feed-forward network. Our block does not reproduce its full encoder-decoder architecture. Architectures differ: LLaMA uses pre-norm, RMSNorm and SwiGLU instead. No cross-attention is included in this teaching block.</p><a href="https://arxiv.org/html/1706.03762v5" target="_blank" rel="noopener noreferrer">Attention Is All You Need, sections 3.1 and 3.3 ↗</a><p><a href="https://arxiv.org/html/2302.13971v1" target="_blank" rel="noopener noreferrer">LLaMA, section 2.2: architecture differences ↗</a></p><p>Local progress only; no analytics or model API.</p><button class="quiet" id="clear-progress">Reset saved place</button>`;
 }

 if(state.chapter==='causal-mask'){
 $('#references').innerHTML=`<div class="dialog-head"><h2>Behind this chapter</h2><button class="icon close-dialog" aria-label="Close references">×</button></div><p>Standard causal self-attention lets query position i attend to key positions j ≤ i. We set scores at j > i to negative infinity before softmax. exp(−∞) = 0, so those positions have exactly zero weight. A zero score is not the same as zero weight.</p><p>The matrix uses zero-based positions. Values and projections are the same invented parameters as the previous chapter. Both the unmasked comparison and the masked calculation run in your browser. This is one teaching head, not an entire decoder.</p><a href="https://arxiv.org/html/1706.03762v5" target="_blank" rel="noopener noreferrer">Attention Is All You Need, section 3.2.3 ↗</a><p>This chapter covers a full causal mask, not padding masks, sliding windows or architecture-specific variants. Local progress only; no analytics or model API.</p><button class="quiet" id="clear-progress">Reset saved place</button>`;
 }

 if(state.chapter==='attention'){
 $('#references').innerHTML=`<div class="dialog-head"><h2>Behind this chapter</h2><button class="icon close-dialog" aria-label="Close references">×</button></div><p>This is one unmasked, two-component attention head with invented projections. It does not run a trained model. Actual dot products, scaled scores, softmax weights and weighted value sums are computed in your browser. It is not a GPU benchmark or an attention-based fact checker.</p><p>For input [a,b,c], our teaching projections are Q=[3a,3b], K=[3a,3b], V=[a+c,b−c]. The scaling factor is √2. The next chapter adds causal masking.</p><a href="https://arxiv.org/html/1706.03762v5" target="_blank" rel="noopener noreferrer">Attention Is All You Need, section 3.2 ↗</a><p>The optional 3D view shows a flow diagram, not physical machinery. Its pipe thickness represents computed shares. No motion runs while idle. Shares and output values are rounded for display. The numeric trace works without WebGL.</p><a href="./LICENSE-three.txt">Three.js license</a><p>Progress is local to this browser. No analytics or model API.</p><button class="quiet" id="clear-progress">Reset saved place</button>`;
 }
 if(state.chapter!=='position')return;
 $('#references').innerHTML=`<div class="dialog-head"><h2>Behind this chapter</h2><button class="icon close-dialog" aria-label="Close references">×</button></div><p>This instrument shows one additive position scheme with invented three-component vectors. It is not the positional encoding of a named model. The operation is <code>input = token_vector + position_vector</code>.</p><p>The original Transformer adds positional encodings to embeddings. Other approaches include rotary position embeddings, which introduce position through rotations in attention. This chapter does not claim that every model adds a position vector. Causal masking is a separate mechanism, introduced later.</p><a href="https://arxiv.org/html/1706.03762v5" target="_blank" rel="noopener noreferrer">Attention Is All You Need, section 3.5 ↗</a><p><a href="https://arxiv.org/abs/2104.09864" target="_blank" rel="noopener noreferrer">RoFormer: rotary position embeddings ↗</a></p><p>Your place is saved only in this browser, when storage is available. No cloud sync or analytics.</p><button class="quiet" id="clear-progress">Reset saved place</button>`;
}
function render() {
 const chapter=chapterFor(bookDefinition,state.chapter),steps=chapter.steps,step=steps[state.step],instrument=instrumentRegistry[chapter.instrument];
 if(!instrument)throw new Error('Unknown instrument '+chapter.instrument);
 if(currentScene!==state.chapter){attentionScene?.dispose();attentionScene=null;$('.instrument-page').innerHTML=instrument[0];currentScene=state.chapter;renderReferences();renderCompletion();patchPositionDialogs();}
 $('.chapter-name').textContent=chapter.title;
 $('#step-title').textContent=step.title;$('#step-text').textContent=step.text;$('#step-count').textContent=`${state.step+1} / ${steps.length}`;
 instrument[1](step);
 $('#machine-action').hidden=!step.action||(state.chapter==='attention'&&acted);$('#machine-action').disabled=acted;
 let response='';
 if(step.question){response=`<div class="choices" role="group" aria-label="Prediction">${step.question.choices.map((c,i)=>`<button class="choice" data-answer="${i}" aria-pressed="${answer===i}">${esc(c)}</button>`).join('')}</div>`;if(answer!==null)response+=`<p class="feedback" role="status">${esc(step.question.feedback[answer])}</p>`;}
 if(step.explain)response=`<details><summary>Check your explanation</summary><p class="mini-hint">${esc(step.explainAnswer||'Token count follows the vocabulary matches, not word length. Our larger vocabulary knows unbelievable as one piece; the smaller one needs un, believ and able.')}</p></details>`;
 $('#response').innerHTML=response;
 $('#back').disabled=state.step===0;
 $('#next').disabled=!canAdvance(step,{acted,answer,selected});
 $('#next').innerHTML=`${state.step===steps.length-1?'Finish chapter':'Next step'} <span aria-hidden="true">→</span>`;
 $('.step-dots').innerHTML=steps.map((_,i)=>`<span class="dot${i===state.step?' active':''}"></span>`).join('');
 $('#next').setAttribute('aria-label',state.step===steps.length-1?'Finish chapter and review':'Next step');
 $('#chapter-list').innerHTML=outline.map(([id,title])=>`<li>${authoredChapters.includes(id)?`<button data-chapter="${id}">${esc(title)}</button>`:esc(title)}<span>${authoredChapters.includes(id)?'Try it':'Planned'}</span></li>`).join('');
 $('.preview-note').textContent='Work in progress. All 24 chapters are authored; teaching and device review is still in progress.';
 history.replaceState(null,'',`#${state.chapter}/${state.step+1}`);save();
}
document.addEventListener('click',event=>{
 const b=event.target.closest('button');if(!b)return;
 if(b.id==='camera-reset'){attentionScene?.reset();}
 else if(b.matches('[data-concurrency]')){ledgerConcurrency=Number(b.dataset.concurrency);selected=ledgerConcurrency;rerenderFocus(`[data-concurrency="${ledgerConcurrency}"]`);}
 else if(b.matches('[data-weights]')){ledgerWeights=Number(b.dataset.weights);selected=ledgerWeights;rerenderFocus(`[data-weights="${ledgerWeights}"]`);}
 else if(b.matches('[data-workload]')){selected=b.dataset.workload;rerenderFocus(`[data-workload="${selected}"]`);}
 else if(b.matches('[data-parallel]')){selected=Number(b.dataset.parallel);rerenderFocus(`[data-parallel="${selected}"]`);}
 else if(b.matches('[data-pipeline]')){selected=b.dataset.pipeline;rerenderFocus(`[data-pipeline="${selected}"]`);}
 else if(b.matches('[data-spec]')){selected=b.dataset.spec;rerenderFocus(`[data-spec="${selected}"]`);}
 else if(b.matches('[data-policy]')){schedulePolicy=b.dataset.policy;schedulePass=0;selected=schedulePolicy;rerenderFocus(`[data-policy="${schedulePolicy}"]`);}
 else if(b.id==='scheduler-advance'){schedulePass++;selected=schedulePass;rerenderFocus('#scheduler-advance');}
 else if(b.matches('[data-prefix]')){selected=b.dataset.prefix;rerenderFocus(`[data-prefix="${selected}"]`);}
 else if(b.matches('[data-kv-heads]')){selected=Number(b.dataset.kvHeads);rerenderFocus(`[data-kv-heads="${selected}"]`);}
 else if(b.matches('[data-quant-bits]')){selected=Number(b.dataset.quantBits);rerenderFocus(`[data-quant-bits="${selected}"]`);}
 else if(b.matches('[data-page-size]')){selected=Number(b.dataset.pageSize);rerenderFocus(`[data-page-size="${selected}"]`);}
 else if(b.matches('[data-tile-size]')){selected=Number(b.dataset.tileSize);rerenderFocus(`[data-tile-size="${selected}"]`);}
 else if(b.matches('[data-clock]')){selected=b.dataset.clock;rerenderFocus(`[data-clock="${selected}"]`);}
 else if(b.matches('[data-roofline]')){selected=b.dataset.roofline;rerenderFocus(`[data-roofline="${selected}"]`);}
 else if(b.matches('[data-prompt-length]')){selected=Number(b.dataset.promptLength);rerenderFocus(`[data-prompt-length="${selected}"]`);}
 else if(b.matches('[data-cache-size]')){selected=Number(b.dataset.cacheSize);rerenderFocus(`[data-cache-size="${selected}"]`);}
 else if(b.id==='decode-advance'){loopCount=Math.min(3,loopCount+1);selected=loopCount;rerenderFocus('#decode-advance');}
 else if(b.matches('[data-temperature]')){temperature=Number(b.dataset.temperature);selected=temperature;rerenderFocus(`[data-temperature="${temperature}"]`);}
 else if(b.id==='random-ticket'){ticket=Math.random();selected=ticket;rerenderFocus('#random-ticket');}
 else if(b.matches('[data-mask-query]')){selected=Number(b.dataset.maskQuery);rerenderFocus(`[data-mask-query="${selected}"]`);}
 else if(b.matches('[data-query]')){selected=Number(b.dataset.query);rerenderFocus(`[data-query="${selected}"]`);}
 else if(b.matches('[data-token]')){selected=Number(b.dataset.token);rerenderFocus(`[data-token="${selected}"]`);}
 else if(b.matches('[data-embed]')){selected=Number(b.dataset.embed);rerenderFocus(`[data-embed="${selected}"]`);}
 else if(b.matches('[data-answer]')){answer=Number(b.dataset.answer);rerenderFocus(`[data-answer="${answer}"]`);}
 else if(b.id==='machine-action'){acted=true;rerenderFocus('#next');}
 else if(b.id==='small-vocab'){merged=false;rerenderFocus('#small-vocab');}
 else if(b.id==='large-vocab'){merged=true;acted=true;rerenderFocus('#large-vocab');}
 else if(b.id==='next'){if(b.disabled)return;state=transition(state,'next');resetLocal();render();if(state.finished)openDialog('#complete');else{$('#step-title').focus({preventScroll:true});window.scrollTo(0,0);}}
 else if(b.id==='back'){state=transition(state,'back');resetLocal();render();window.scrollTo(0,0);}
 else if(b.matches('[data-chapter]'))openChapter(b.dataset.chapter);
 else if(b.matches('.reset-trigger')){state=transition(state,'reset');resetLocal();closeDialogs();render();window.scrollTo(0,0);}
 else if(b.matches('.cover-trigger'))openDialog('#cover');
 else if(b.id==='continue-reading')closeDialogs();
 else if(b.matches('.contents-trigger')){closeDialogs();openDialog('#contents');}
 else if(b.matches('.reference-trigger'))openDialog('#references');
 else if(b.matches('.close-dialog'))closeDialogs();
 else if(b.id==='clear-progress'){state=freshState();resetLocal();closeDialogs();render();}
});
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('close',()=>{if(!document.querySelector('dialog[open]'))document.body.classList.remove('dialog-open');}));
$('#step-title').setAttribute('tabindex','-1');
window.addEventListener('hashchange',()=>{closeDialogs();fromHash();resetLocal();render();});
render();
