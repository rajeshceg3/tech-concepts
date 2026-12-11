// Content-independent player contract. Subject-specific instruments remain separate.
export function defineBook({id,title,outline,lessons,instruments}){
 if(!id||!title||!outline?.length)throw new TypeError('Book identity and outline required');
 const seen=new Set(),chapters=outline.map(([id,title])=>{if(seen.has(id))throw new TypeError('Duplicate chapter');seen.add(id);const steps=lessons[id]??null;if(steps&&!steps.length)throw new TypeError('An authored chapter needs steps');return {id,title,steps,instrument:instruments[id]??id};});
 if(!chapters.some(c=>c.steps))throw new TypeError('At least one authored chapter required');
 return {id,title,version:1,chapters};
}
export function chapterFor(book,id){return book.chapters.find(c=>c.id===id&&c.steps)||book.chapters.find(c=>c.steps);}
export function initialPlace(book){return {version:book.version,chapter:book.chapters.find(c=>c.steps).id,step:0,finished:false};}
export function boundPlace(book,raw){
 if(!raw||raw.version!==book.version||!book.chapters.some(c=>c.id===raw.chapter&&c.steps))return initialPlace(book);
 const chapter=chapterFor(book,raw.chapter);return {...initialPlace(book),chapter:chapter.id,step:Number.isInteger(raw.step)?Math.max(0,Math.min(chapter.steps.length-1,raw.step)):0,finished:raw.finished===true};
}
export function movePlace(book,place,action){const s=boundPlace(book,place);if(action==='reset')return {...initialPlace(book),chapter:s.chapter};if(action==='back')return {...s,finished:false,step:Math.max(0,s.step-1)};if(action==='next')return s.step===chapterFor(book,s.chapter).steps.length-1?{...s,finished:true}:{...s,step:s.step+1};return s;}
export function canAdvance(step,{acted=false,answer=null,selected=null}={}){return (!step.action||acted)&&(!step.question||answer!==null)&&(!step.inspect||selected!==null);}
