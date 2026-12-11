import {attentionTrace,dot,softmax} from './attention-model.js';
export function onlineAttention(scores,values,tileSize=1){
 if(!scores.length||scores.some(v=>!Number.isFinite(v))||values.length!==scores.length||!Number.isInteger(tileSize)||tileSize<1||!values[0]?.length||values.some(v=>v.length!==values[0].length||v.some(n=>!Number.isFinite(n))))throw new RangeError('Expected finite scores, matching value rows, positive tile size');
 let maximum=-Infinity,denominator=0,numerator=values[0].map(()=>0);const tiles=[];
 for(let start=0;start<scores.length;start+=tileSize){
  const end=Math.min(scores.length,start+tileSize),local=scores.slice(start,end),nextMaximum=Math.max(maximum,...local),rescale=Math.exp(maximum-nextMaximum);
  const exponentials=local.map(s=>Math.exp(s-nextMaximum));
  denominator=rescale*denominator+exponentials.reduce((a,b)=>a+b,0);
  numerator=numerator.map((old,d)=>rescale*old+exponentials.reduce((sum,e,i)=>sum+e*values[start+i][d],0));
  maximum=nextMaximum;
  tiles.push({start,end,maximum,rescale,denominator,numerator:[...numerator],output:numerator.map(n=>n/denominator)});
 }
 const weights=softmax(scores),reference=values[0].map((_,d)=>values.reduce((sum,v,i)=>sum+weights[i]*v[d],0));
 const output=numerator.map(n=>n/denominator);
 return {tiles,output,reference,maxDifference:Math.max(...output.map((n,d)=>Math.abs(n-reference[d])))};
}
export function tiledTeachingTrace(tileSize=1){const t=attentionTrace(2,true);return {...onlineAttention(t.scores,t.qkv.map(r=>r.v),tileSize),scores:t.scores,values:t.qkv.map(r=>r.v)};}
