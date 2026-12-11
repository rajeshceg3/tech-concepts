// Invented three-symbol Markov target/draft. Not a trained language model.
export const symbols=['A','B','C'];
export const draftDistribution=[.2,.6,.2];
export function targetDistribution(prefix=[]){return prefix.length?[[.6,.2,.2],[.1,.6,.3],[.3,.3,.4]][prefix.at(-1)].slice():[.5,.3,.2];}
export function categorical(p,t){if(!(t>=0&&t<1))throw new RangeError('Ticket must be in [0,1)');let s=0;for(let i=0;i<p.length;i++){s+=p[i];if(t<s)return i;}return p.length-1;}
export function rejectionLaw(p,q){
 if(p.length!==q.length||p.some(n=>!Number.isFinite(n)||n<0)||q.some(n=>!Number.isFinite(n)||n<0)||Math.abs(p.reduce((a,b)=>a+b,0)-1)>1e-10||Math.abs(q.reduce((a,b)=>a+b,0)-1)>1e-10)throw new RangeError('Normalized distributions required');
 const retained=p.map((v,i)=>Math.min(v,q[i])),rejected=1-retained.reduce((a,b)=>a+b,0),raw=p.map((v,i)=>Math.max(0,v-q[i])),sum=raw.reduce((a,b)=>a+b,0),residual=sum>1e-12?raw.map(v=>v/sum):null;
 return {p,q,retained,rejected,residual,combined:retained.map((v,i)=>v+rejected*(residual?.[i]??0))};
}
export function speculativeRound(mode='middle'){
 if(!['early','middle','all'].includes(mode))throw new RangeError('Unknown teaching round');
 const draftTickets=[.5,.1,.9],acceptTickets=mode==='early'?[.8,.25,.1]:mode==='all'?[.25,.25,.1]:[.25,.8,.1];
 let prefix=[];const proposals=draftTickets.map(ticket=>{const q=draftDistribution.slice(),id=categorical(q,ticket),p=targetDistribution(prefix);prefix.push(id);return {id,p,q,ticket};});
 let accepted=0,rejected=false;const rows=proposals.map((r,i)=>{const chance=Math.min(1,r.p[r.id]/r.q[r.id]),tested=!rejected,keep=tested&&acceptTickets[i]<chance;if(keep)accepted++;if(tested&&!keep)rejected=true;return {...r,chance,acceptTicket:acceptTickets[i],status:!tested?'discarded':keep?'accepted':'rejected'};});
 const law=accepted<proposals.length?rejectionLaw(proposals[accepted].p,proposals[accepted].q):null,distribution=law?law.residual:targetDistribution(proposals.map(r=>r.id)),extra=categorical(distribution,.75),committed=[...proposals.slice(0,accepted).map(r=>r.id),extra];
 return {rows,accepted,extra,distribution,committed,law,kind:law?'correction':'bonus'};
}
