import {addPosition,embeddingTable} from './model.js';
import {project,dot,softmax} from './attention-model.js';
import {layerNorm,feedForward} from './block-model.js';
export const teachingPrompt=[0,2,7];
function finish(input,mixed){
 const [a,b]=mixed,projected=[a,b,(a+b)/2];
 const n=layerNorm(input.map((v,i)=>v+projected[i])).vector;
 const f=feedForward(n).output;
 const output=layerNorm(n.map((v,i)=>v+f[i])).vector;
 const logits=embeddingTable.map(row=>dot(output,row));
 return {output,logits,probabilities:softmax(logits)};
}
function mix(q,keys,values){
 const scores=keys.map(k=>dot(q,k)/Math.sqrt(q.length));
 const weights=softmax(scores);
 const mixed=values.reduce((out,v,i)=>out.map((n,d)=>n+weights[i]*v[d]),[0,0]);
 return {scores,weights,mixed};
}
export function fullForward(ids){
 if(!Array.isArray(ids)||!ids.length)throw new RangeError('At least one token ID is required');
 const inputs=ids.map(addPosition),qkv=inputs.map(project);
 const positions=qkv.map(({q},i)=>{const attention=mix(q,qkv.slice(0,i+1).map(r=>r.k),qkv.slice(0,i+1).map(r=>r.v));return {...attention,...finish(inputs[i],attention.mixed)};});
 return {ids:[...ids],positions,last:positions.at(-1),cache:{keys:qkv.map(r=>[...r.k]),values:qkv.map(r=>[...r.v])},projectedTokens:ids.length,scorePairs:ids.length*(ids.length+1)/2};
}
export function cachedStep(tokenId,cache){
 if(!cache||!Array.isArray(cache.keys)||!Array.isArray(cache.values)||cache.keys.length!==cache.values.length||[...cache.keys,...cache.values].some(v=>!Array.isArray(v)||v.length!==2||v.some(n=>!Number.isFinite(n))))throw new RangeError('Expected matching finite key/value rows');
 const input=addPosition(tokenId,cache.keys.length),{q,k,v}=project(input);
 const keys=[...cache.keys.map(r=>[...r]),k],values=[...cache.values.map(r=>[...r]),v];
 const attention=mix(q,keys,values);
 return {last:{...attention,...finish(input,attention.mixed)},cache:{keys,values},projectedTokens:1,scorePairs:keys.length};
}
export function greedyId(logits){return logits.indexOf(Math.max(...logits));}
export function decodeRun(count=3){
 if(!Number.isInteger(count)||count<0||count>12)throw new RangeError('Teaching decode count is 0 to 12');
 const prefill=fullForward(teachingPrompt),steps=[];let previous=prefill,cache=prefill.cache;
 for(let i=0;i<count;i++){const tokenId=greedyId(previous.last.logits),step=cachedStep(tokenId,cache);steps.push({tokenId,...step});cache=step.cache;previous=step;}
 return {prefill,steps,ids:[...teachingPrompt,...steps.map(s=>s.tokenId)]};
}
export function kvPayloadBytes(tokens,{layers=1,kvHeads=1,headDim=2,bytesPerElement=4}={}){
 if([tokens,layers,kvHeads,headDim,bytesPerElement].some(v=>!Number.isInteger(v)||v<0)||[layers,kvHeads,headDim,bytesPerElement].some(v=>v===0))throw new RangeError('Expected non-negative token count and positive integer shape');
 return 2*layers*kvHeads*headDim*tokens*bytesPerElement;
}
