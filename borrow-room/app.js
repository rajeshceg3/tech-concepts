import {cases,repairs,sources,initial,transition} from './lesson.js';
let state=initial();
const $=id=>document.getElementById(id);
const labels=['Move','Borrow','Boundary','Return'];
Object.keys(cases).forEach((id,i)=>{const b=document.createElement('button');b.textContent=labels[i];b.dataset.case=id;b.addEventListener('click',()=>act('CASE',id));$('cases').append(b)});
sources.forEach(([title,href])=>{const a=document.createElement('a');a.textContent=title;a.href=href;a.target='_blank';a.rel='noopener noreferrer';$('sources').append(a)});
$('info').addEventListener('click',()=>$('infoDialog').showModal());
$('closeInfo').addEventListener('click',()=>$('infoDialog').close());
$('next').addEventListener('click',()=>act('NEXT'));
$('reset').addEventListener('click',()=>act('RESET'));
document.querySelectorAll('[data-answer]').forEach(b=>b.addEventListener('click',()=>act('ANSWER',b.dataset.answer==='yes')));
document.querySelectorAll('[data-repair]').forEach(b=>b.addEventListener('click',()=>act('REPAIR',b.dataset.repair)));
function act(event,value){state=transition(state,event,value);if(event==='CASE'||event==='RESET')document.querySelector('.code-detail').open=false;render();if(event==='REPAIR')$('diagram').scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
function text(tag,value,cls){const e=document.createElement(tag);e.textContent=value;if(cls)e.className=cls;return e}
function render(){
 const c=cases[state.caseId],s=c.steps[state.index],pending=s?.prediction&&!state.revealed,done=state.index===c.steps.length-1;
 $('caseTitle').textContent=c.title;$('progress').textContent=state.index<0?'Ready':`${state.index+1} / ${c.steps.length}`;
 document.querySelectorAll('[data-case]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.case===state.caseId));
 $('currentLine').textContent=state.index<0?'Press Next step to trace line 1.':(state.repair&&state.index===2?'println!("{s}");':c.lines[state.index]);
 $('code').replaceChildren(...c.lines.map((line,i)=>{const el=text('li',state.repair&&i===1?repairs[state.repair].line:line,i===state.index?'current':i>state.index?'future':'');if(i===state.index)el.setAttribute('aria-current','step');return el}));
 $('stepTitle').textContent=pending?'Predict before the reveal':s?.title||'Follow one line at a time';
 $('infoExplain').textContent=pending?'Decide what Rust will accept. The next line has not been applied to the diagram yet.':(s?.prediction&&state.revealed?'Inspect the ownership and access state below.':s?.text||c.question);
 $('infoTitle').textContent=s?s.title:'About this trace';
 $('prediction').hidden=!pending;$('predictionQuestion').textContent=s?.prediction||'';
 $('verdict').textContent=state.answer!==null?(state.answer===s.answer?'Correct.':'Not quite. '+s.wrong):'';
 $('verdict').dataset.correct=String(state.answer===s?.answer);
 if(s?.code&&state.revealed)$('verdict').textContent+=' Rejected at compile time ('+s.code+').';
 document.querySelectorAll('[data-answer]').forEach(b=>b.setAttribute('aria-pressed',String(state.revealed&&state.answer!==null&&(b.dataset.answer==='yes')===state.answer)));
 $('next').disabled=Boolean(pending||done);$('next').textContent=pending?'Choose an answer':done?'Trace finished':'Next step';
 $('repair').hidden=!(done&&c.repair&&state.revealed);
 document.querySelectorAll('[data-repair]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.repair===state.repair));
 const repair=repairs[state.repair];
 if(repair){$('stepTitle').textContent='Repair: '+repair.label.toLowerCase();$('infoExplain').textContent=repair.text;$('verdict').textContent='s stays usable.';$('verdict').dataset.correct='true';}
 $('repairCode').textContent=repair?.line||'';$('repairText').textContent=repair?'':'Choose the kind of access you actually need.';
 $('repairText').hidden=Boolean(repair);
 const visual=pending?c.steps[state.index-1]?.state:s?.state;
 draw(repair?{owner:repair.owner,borrowers:repair.borrowers,value:'hello',copies:repair.copies}:visual);
}
function draw(s){
 const root=$('diagram');root.replaceChildren();
 const svgNS='http://www.w3.org/2000/svg';
 const box=(x,y,w,h,t,cls='')=>`<g class="${cls}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/><text x="${x+w/2}" y="${y+h/2+5}" text-anchor="middle">${t}</text></g>`;
 const line=(x,y,x2,y2,cls='')=>`<path class="link ${cls}" d="M${x} ${y}L${x2} ${y2}" marker-end="url(#borrow-tip)"/>`;
 const label=(x,y,t,cls='')=>`<text class="${cls}" x="${x}" y="${y}" text-anchor="middle">${t}</text>`;
 let out='',description='';
 if(!s||s.empty){out=box(65,155,230,70,'No allocation yet');description='No String allocation yet.'}
 else if(s.copies===2){
  for(let i=0;i<2;i++){out+=box(20+i*175,30,145,55,i?'t · owner':'s · owner','owner');out+=line(92+i*175,85,92+i*175,178);out+=box(20+i*175,190,145,70,'&quot;hello&quot;','allocation');out+=label(92+i*175,302,'allocation '+(i+1));}
  out+=label(180,365,'clone copies the value');description='s and t each own an independent String allocation. Two allocations.';
 }else{
  const who=s.owner||'caller',ox=who==='s'?20:195;out+=box(ox,30,145,55,who+' · owner','owner');out+=line(ox+72,85,ox+72,175);out+=label(ox+45,143,'owns');
  if(s.moved){out+=box(20,30,145,55,s.moved+' · moved','unavailable');out+=label(92,110,'× no access','unavailable');}
  const b=s.borrowers[0];if(b){const name=b.split(' · ')[0],exclusive=b.includes('exclusive');out+=box(195,30,145,55,name+(exclusive?' · exclusive':' · shared'),'borrower');out+=line(267,85,220,175,'borrow-link');out+=label(268,146,exclusive?'read + write':'read only');}
  out+=box(20,190,320,70,'&quot;'+s.value+'&quot;','allocation');out+=label(180,298,'1 String allocation');
  if(s.ended)out+=box(20,333,320,46,s.ended,'ended');
  if(s.attempt){out+=box(20,333,320,46,'w × exclusive access denied','denied-node');out+=label(180,411,'r still needs its later read','denied-node');}
  else if(s.error)out+=box(20,333,320,46,'× use of moved s is rejected','denied-node');
  if(!s.ended&&!s.error&&!b&&!s.moved)out+=label(180,360,'One value → one owner');
  description=who+' owns '+s.value+'. '+(b||'')+'. '+(s.moved?s.moved+' moved and unusable. ':'')+(s.ended||'')+(s.attempt||'');
 }
 root.setAttribute('role','img');root.setAttribute('aria-label',description+' Illustrative ownership, not memory addresses.');root.innerHTML=`<svg viewBox="0 0 360 ${s?.attempt?435:390}" aria-hidden="true"><defs><marker id="borrow-tip" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6"/></marker></defs>${out}</svg>`;
}
render();
