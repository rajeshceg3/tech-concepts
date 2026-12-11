export const batchRequests=[{id:'A',arrival:0,outputs:2},{id:'B',arrival:0,outputs:4},{id:'C',arrival:1,outputs:1},{id:'D',arrival:2,outputs:2}];
export function decodeSchedule(policy='continuous',capacity=2){
 if(!['static','continuous'].includes(policy)||!Number.isInteger(capacity)||capacity<1)throw new RangeError('Invalid scheduling policy or capacity');
 const requests=batchRequests.map(r=>({...r,done:0,firstStep:null,lastStep:null}));let seats=Array(capacity).fill(null),frames=[];
 for(let step=0;step<30&&requests.some(r=>r.done<r.outputs);step++){
  if(policy==='continuous'||seats.every(id=>id===null||requests.find(r=>r.id===id).done===requests.find(r=>r.id===id).outputs)){
   seats=seats.map(id=>id!==null&&requests.find(r=>r.id===id).done<requests.find(r=>r.id===id).outputs?id:null);
   for(let i=0;i<capacity;i++)if(seats[i]===null){const r=requests.find(r=>r.arrival<=step&&r.done<r.outputs&&!seats.includes(r.id));if(r)seats[i]=r.id;}
  }
  const slots=seats.map(id=>{if(id===null)return {id:null,status:'idle'};const r=requests.find(r=>r.id===id);if(r.done===r.outputs)return {id,status:'held'};r.done++;r.firstStep??=step;r.lastStep=step;return {id,status:r.done===r.outputs?'finishes':'decode',token:r.done};});
  frames.push({step,slots,waiting:requests.filter(r=>r.arrival<=step&&r.done<r.outputs&&!seats.includes(r.id)).map(r=>r.id),completed:requests.filter(r=>r.done===r.outputs).map(r=>r.id)});
 }
 return {policy,capacity,frames,requests,usedSlots:requests.reduce((a,r)=>a+r.outputs,0),totalSlots:frames.length*capacity};
}
export function prefillInterleave(chunked=true){
 let remainingPrompt=8,a=4,b=4;const frames=[];
 for(let step=0;step<20&&(remainingPrompt||a||b);step++){
  let prefill=0,decodeA=0,decodeB=0;
  if(!chunked&&remainingPrompt){prefill=remainingPrompt;remainingPrompt=0;}
  else{if(a){a--;decodeA=1;}if(b){b--;decodeB=1;}const budget=4-decodeA-decodeB;prefill=Math.min(remainingPrompt,budget);remainingPrompt-=prefill;}
  frames.push({step,prefill,decodeA,decodeB,promptDone:8-remainingPrompt,remainingPrompt,queryTokens:prefill+decodeA+decodeB});
 }
 return {chunked,frames,prefillPass:frames.findIndex(f=>f.remainingPrompt===0)+1};
}
export function reusablePrefix({cached=[0,2,7,0,2,7],incoming=[0,2,7,0,2,7,8],cachedModel='model-A',incomingModel='model-A',cachedPosition=0,incomingPosition=0,blockSize=2}={}){
 if(!Number.isInteger(blockSize)||blockSize<1||!Array.isArray(cached)||!Array.isArray(incoming))throw new RangeError('Invalid prefix inputs');
 const compatible=cachedModel===incomingModel&&cachedPosition===incomingPosition;
 let matched=0;while(matched<cached.length&&matched<incoming.length&&cached[matched]===incoming[matched])matched++;
 const reused=compatible?Math.floor(matched/blockSize)*blockSize:0;
 return {compatible,matched,reused,blocks:reused/blockSize,newPositions:incoming.length-reused,cached:[...cached],incoming:[...incoming],blockSize};
}
