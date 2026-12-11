export function latencyMetrics({submittedAt=0,arrivals=[400,450,500,550]}={}){
 if(!Number.isFinite(submittedAt)||!arrivals.length||arrivals.some((n,i)=>!Number.isFinite(n)||n<submittedAt||(i>0&&n<=arrivals[i-1])))throw new RangeError('Expected increasing token arrival timestamps');
 const ttft=arrivals[0]-submittedAt,endToEnd=arrivals.at(-1)-submittedAt;
 const gaps=arrivals.slice(1).map((v,i)=>v-arrivals[i]);
 const meanGap=gaps.length?gaps.reduce((a,b)=>a+b,0)/gaps.length:null;
 return {ttft,endToEnd,gaps,meanGap,outputTokens:arrivals.length,perRequestTps:1000*arrivals.length/endToEnd};
}
export const timingScenarios={
 baseline:{label:'Short queue',queue:100,prefill:250,transport:50,gaps:[50,50,50]},
 queue:{label:'Long queue',queue:600,prefill:250,transport:50,gaps:[50,50,50]},
 gap:{label:'Slower decode',queue:100,prefill:250,transport:50,gaps:[120,120,120]},
 stall:{label:'One stall',queue:100,prefill:250,transport:50,gaps:[20,200,20]}
};
export function timingTrace(id='baseline'){
 const s=timingScenarios[id];if(!s)throw new RangeError('Unknown timing scenario');
 const arrivals=[s.queue+s.prefill+s.transport];s.gaps.forEach(g=>arrivals.push(arrivals.at(-1)+g));
 return {...s,arrivals,...latencyMetrics({arrivals})};
}
export function idealRoofline({operations=8e9,bytes=2e9,computePerSecond=2e12,bandwidthPerSecond=1e11}={}){
 if([operations,bytes,computePerSecond,bandwidthPerSecond].some(v=>!Number.isFinite(v)||v<=0))throw new RangeError('Expected positive work and hardware rates');
 const computeMs=operations/computePerSecond*1000,memoryMs=bytes/bandwidthPerSecond*1000;
 return {operations,bytes,computePerSecond,bandwidthPerSecond,computeMs,memoryMs,lowerBoundMs:Math.max(computeMs,memoryMs),intensity:operations/bytes,balance:computePerSecond/bandwidthPerSecond,bound:computeMs>memoryMs?'compute':computeMs<memoryMs?'memory':'balanced'};
}
export const rooflineCases={memory:{operations:8e9,bytes:2e9},compute:{operations:80e9,bytes:2e9},reuse:{operations:8e9,bytes:0.2e9},larger:{operations:160e9,bytes:4e9}};
