import {addPosition} from './model.js';
export const attentionTokenIds = [0, 2, 7];
export const dot = (a,b) => {
 if(a.length!==b.length||!a.length)throw new RangeError('Dot-product shapes do not match');
 return a.reduce((sum,x,i)=>sum+x*b[i],0);
};
export function softmax(scores) {
 if(!scores.length||scores.some(x=>Number.isNaN(x)||x===Infinity)||scores.every(x=>x===-Infinity))throw new RangeError('At least one finite score is required');
 const m=Math.max(...scores),e=scores.map(x=>Math.exp(x-m)),sum=e.reduce((a,b)=>a+b,0);
 return e.map(x=>x/sum);
}
export function project(x) {
 if(x.length!==3||x.some(n=>!Number.isFinite(n)))throw new RangeError('Teaching projection expects a finite 3D vector');
 const [a,b,c]=x;
 // Invented projection matrices: Q=[3a,3b], K=[3a,3b], V=[a+c,b-c].
 // These are fixed teaching parameters, not trained model weights.
 return {q:[3*a,3*b],k:[3*a,3*b],v:[a+c,b-c]};
}
export function attentionTrace(queryIndex=2, causal=false) {
 if(!Number.isInteger(queryIndex)||queryIndex<0||queryIndex>=attentionTokenIds.length)throw new RangeError('Query index outside the sequence');
 const inputs=attentionTokenIds.map((id,i)=>addPosition(id,i));
 const qkv=inputs.map(project),q=qkv[queryIndex].q;
 const rawScores=qkv.map(({k})=>dot(q,k));
 const scores=rawScores.map((n,i)=>causal&&i>queryIndex?-Infinity:n/Math.sqrt(q.length));
 const weights=softmax(scores);
 const contributions=qkv.map(({v},i)=>v.map(n=>n*weights[i]));
 const output=contributions.reduce((sum,v)=>sum.map((n,i)=>n+v[i]),[0,0]);
 return {queryIndex,causal,inputs,qkv,rawScores,scores,weights,contributions,output};
}
