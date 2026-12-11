import {fullForward} from './inference-model.js';import {dot,softmax} from './attention-model.js';
export function pageLayout(length,blockSize=2,physicalOrder=[3,0,4,1,5,2]){
 if(!Number.isInteger(length)||length<1||!Number.isInteger(blockSize)||blockSize<1||new Set(physicalOrder).size!==physicalOrder.length||physicalOrder.some(n=>!Number.isInteger(n)||n<0))throw new RangeError('Invalid page layout');
 const blocks=Math.ceil(length/blockSize);if(blocks>physicalOrder.length)throw new RangeError('Teaching physical pool is full');
 const mapping=physicalOrder.slice(0,blocks),capacity=blocks*blockSize,slack=capacity-length;
 const physical=physicalOrder.map(id=>({id,logical:mapping.indexOf(id),slots:Array.from({length:blockSize},(_,offset)=>{const logical=mapping.indexOf(id),position=logical*blockSize+offset;return logical<0||position>=length?null:position;})})).sort((a,b)=>a.id-b.id);
 return {length,blockSize,blocks,mapping,physical,capacity,slack};
}
export function pagedTeachingTrace(length=5,blockSize=2){
 const ids=Array.from({length},(_,i)=>[0,2,7][i%3]),full=fullForward(ids),layout=pageLayout(length,blockSize);
 const storage=new Map(layout.physical.map(b=>[b.id,b.slots.map(position=>position===null?null:{key:full.cache.keys[position],value:full.cache.values[position]})]));
 const gathered=Array.from({length},(_,position)=>storage.get(layout.mapping[Math.floor(position/blockSize)])[position%blockSize]);
 // Use the last position's query. The teaching projection Q equals K.
 const query=full.cache.keys.at(-1),scores=gathered.map(r=>dot(query,r.key)/Math.sqrt(2)),weights=softmax(scores);
 const mixed=gathered[0].value.map((_,d)=>gathered.reduce((sum,r,i)=>sum+r.value[d]*weights[i],0));
 const reference=full.last.mixed;
 return {layout,gathered,weights,mixed,reference,maxDifference:Math.max(...mixed.map((v,d)=>Math.abs(v-reference[d])))};
}
