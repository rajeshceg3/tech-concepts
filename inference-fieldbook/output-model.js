import {embeddingTable,vocabulary} from './model.js';
import {dot,softmax} from './attention-model.js';
import {blockTrace} from './block-model.js';
export function logitsTrace(){
 const hidden=blockTrace(2).output;
 const logits=embeddingTable.map(row=>dot(hidden,row));
 const probabilities=softmax(logits);
 return {hidden,logits,probabilities,tokens:vocabulary.map((text,id)=>({text,id,logit:logits[id],probability:probabilities[id]}))};
}
export function samplingDistribution(logits,{temperature=1,topK=0,topP=1}={}){
 if(!logits.length||logits.some(v=>!Number.isFinite(v))||!Number.isFinite(temperature)||temperature<=0||!Number.isInteger(topK)||topK<0||!Number.isFinite(topP)||topP<=0||topP>1)throw new RangeError('Invalid sampling parameters');
 const scaled=logits.map(v=>v/temperature);
 let ranked=scaled.map((score,id)=>({score,id})).sort((a,b)=>b.score-a.score||a.id-b.id);
 if(topK>0)ranked=ranked.slice(0,topK);
 const kProb=softmax(ranked.map(r=>r.score));
 let cumulative=0;
 ranked=ranked.filter((r,i)=>{const keep=cumulative<topP;cumulative+=kProb[i];return keep;});
 const allowed=new Set(ranked.map(r=>r.id));
 const scores=scaled.map((score,id)=>allowed.has(id)?score:-Infinity);
 return {scaled,scores,allowed:[...allowed],probabilities:softmax(scores)};
}
export function sampleWithTicket(probabilities,ticket){
 const sum=probabilities.reduce((a,b)=>a+b,0);
 if(!probabilities.length||probabilities.some(v=>!Number.isFinite(v)||v<0)||Math.abs(sum-1)>1e-10||!Number.isFinite(ticket)||ticket<0||ticket>=1)throw new RangeError('Expected a probability distribution and ticket in [0,1)');
 let cumulative=0,last=-1;
 for(let id=0;id<probabilities.length;id++){if(probabilities[id]>0)last=id;cumulative+=probabilities[id];if(ticket<cumulative)return id;}
 return last;
}
