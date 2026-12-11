import {feedForward,blockTrace} from './block-model.js';
export function tensorTeachingTrace(input=blockTrace(2).norm1.vector){
 if(input.length!==3||input.some(n=>!Number.isFinite(n)))throw new RangeError('Three finite inputs required');
 const [a,b,c]=input,pre=[a+b,b-c,c-a,a-c+.2],hidden=pre.map(v=>Math.max(0,v)),parts=[{units:[0,1],before:pre.slice(0,2),hidden:hidden.slice(0,2),output:[.2*hidden[0]-.1*hidden[1],0,-.2*hidden[0]]},{units:[2,3],before:pre.slice(2),hidden:hidden.slice(2),output:[0,.3*hidden[2],.1*hidden[3]]}],output=parts[0].output.map((n,i)=>n+parts[1].output[i]),reference=feedForward(input).output;
 return {input,parts,output,reference,maxDifference:Math.max(...output.map((n,i)=>Math.abs(n-reference[i])))};
}
export function pipelineTeachingTrace(mode='four'){
 if(!['one','four','slow'].includes(mode))throw new RangeError('Unknown pipeline scenario');
 const count=mode==='one'?1:4,durations=mode==='slow'?[1,2,1]:[1,1,1],available=[0,0,0],jobs=[];
 for(let job=0;job<count;job++){
  let previousEnd=0,value=job+1;const stages=[];
  for(let stage=0;stage<3;stage++){const start=Math.max(available[stage],previousEnd),end=start+durations[stage],input=value;value=stage===0?value+1:stage===1?value*2:value-3;stages.push({stage,start,end,input,output:value});available[stage]=end;previousEnd=end;}
  jobs.push({id:String.fromCharCode(65+job),input:job+1,output:value,stages});
 }
 const makespan=Math.max(...available),busy=count*durations.reduce((a,b)=>a+b,0),total=3*makespan,grid=durations.map((_,stage)=>Array.from({length:makespan},(_,time)=>jobs.find(j=>j.stages[stage].start<=time&&j.stages[stage].end>time)?.id??null));
 return {jobs,durations,makespan,busy,total,utilization:busy/total,grid};
}
