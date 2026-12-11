import {attentionTrace,dot,softmax} from './attention-model.js';
export function groupedTeachingTrace(kvHeads=2,tokens=6){
 if(![1,2,4].includes(kvHeads)||!Number.isInteger(tokens)||tokens<1)throw new RangeError('Teaching shapes use 4 query heads, 1/2/4 KV heads');
 const base=attentionTrace(2,true),queries=Array.from({length:4},(_,i)=>[base.qkv[2].q[0]+i*.15,base.qkv[2].q[1]-i*.1]);
 // Distinct invented KV groups. Not an MHA checkpoint conversion or trained parameters.
 const groups=Array.from({length:kvHeads},(_,g)=>base.qkv.map(r=>({k:r.k.map((n,d)=>n+g*(d===0?.1:-.15)),v:r.v.map((n,d)=>n+g*(d===0?.2:-.1))})));
 const heads=queries.map((query,h)=>{const group=Math.floor(h/(4/kvHeads)),rows=groups[group],weights=softmax(rows.map(r=>dot(query,r.k)/Math.sqrt(2))),output=[0,1].map(d=>rows.reduce((s,r,i)=>s+weights[i]*r.v[d],0));return {query,head:h,group,weights,output};});
 const payloadBytes=2*1*kvHeads*2*tokens*4;
 return {queryHeads:4,kvHeads,tokens,queries,groups,heads,payloadBytes};
}
export const quantValues=[-.83,-.21,.13,.47,.92];
export function quantizeSymmetric(values=quantValues,bits=4,range=1){
 if(![4,8].includes(bits)||!Number.isFinite(range)||range<=0||!values.length||values.some(v=>!Number.isFinite(v)))throw new RangeError('Expected finite values, 4/8 bits and positive symmetric range');
 const qmax=2**(bits-1)-1,scale=range/qmax;
 const rows=values.map(value=>{const rounded=Math.sign(value)*Math.floor(Math.abs(value/scale)+.5),q=Math.max(-qmax,Math.min(qmax,rounded)),restored=q*scale;return {value,q,restored,error:restored-value,clipped:Math.abs(value)>range};});
 return {bits,range,qmax,scale,rows,mae:rows.reduce((a,r)=>a+Math.abs(r.error),0)/rows.length,maxError:Math.max(...rows.map(r=>Math.abs(r.error))),payloadBits:bits*values.length,originalPayloadBits:32*values.length};
}
