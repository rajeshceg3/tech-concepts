import {attentionTrace} from './attention-model.js';
export function layerNorm(x,epsilon=1e-5){
 if(!x.length||x.some(v=>!Number.isFinite(v))||epsilon<=0)throw new RangeError('Normalization expects finite values and positive epsilon');
 const mean=x.reduce((a,b)=>a+b,0)/x.length;
 const variance=x.reduce((a,b)=>a+(b-mean)**2,0)/x.length;
 return {mean,variance,vector:x.map(v=>(v-mean)/Math.sqrt(variance+epsilon))};
}
export function feedForward(x){
 if(x.length!==3||x.some(v=>!Number.isFinite(v)))throw new RangeError('Teaching MLP expects three finite components');
 const [a,b,c]=x;
 const hiddenBefore=[a+b,b-c,c-a,a-c+0.2];
 const hidden=hiddenBefore.map(v=>Math.max(0,v));
 return {hiddenBefore,hidden,output:[0.2*hidden[0]-0.1*hidden[1],0.3*hidden[2],0.1*hidden[3]-0.2*hidden[0]]};
}
export function blockTrace(queryIndex=2){
 const attention=attentionTrace(queryIndex,true),input=attention.inputs[queryIndex];
 const [a,b]=attention.output,projected=[a,b,(a+b)/2];
 const residual1=input.map((v,i)=>v+projected[i]);
 const norm1=layerNorm(residual1),mlp=feedForward(norm1.vector);
 const residual2=norm1.vector.map((v,i)=>v+mlp.output[i]);
 const norm2=layerNorm(residual2);
 return {input,attention,projected,residual1,norm1,mlp,residual2,output:norm2.vector,norm2};
}
