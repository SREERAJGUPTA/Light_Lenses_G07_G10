import {frame,check} from './rendering/diagram.js'
import {image} from './physics/optics.js'
import {btn,select,say} from './ui.js'
const tools=['Move','Axis','Lens','Object','Focus','Centre','Straightedge','Ray','Extension','Point','Image','Measure','Pan']
export function toolbar(s){
 return `<div class="tools">${select('tool',tools,s.tool,'Drawing tool')}${['Undo','Redo','Clear','Hint','Check'].map(x=>btn(x,x)).join('')}</div>`
}
export function workshop(action,s,w,h){
 const t=frame(s,w,h)
 if(action==='Undo'&&s.lines.length)s.redo.push(s.lines.pop())
 if(action==='Redo'&&s.redo.length)s.lines.push(s.redo.pop())
 if(action==='Clear'){s.redo.push(...s.lines.reverse());s.lines=[]}
 if(action==='Hint')say(s.f>0?'Start at B. Draw a horizontal ray to the lens, then through F₂. Try a second path through O.':'Draw a horizontal ray to the lens. Its outgoing line must point away from F₂. Trace it back with an extension.')
 if(action==='Check')say(check(s.lines,s,Math.min(.009,8/t.k)))
}
export function dragDiagram(el,s,paint,commit){
 let active
 el.onpointerdown=e=>{
  if(s.freeze||active)return
  const {width,height,left,top}=el.getBoundingClientRect(),t=frame(s,width,height)
  const a=e.clientX-left,b=e.clientY-top,[x,y]=t.world(a,b),tol=16/t.k
  let tool=s.manual?s.tool:'Move'
  if(tool==='Move')tool=Math.abs(x-s.u)<tol&&y>=-tol&&y<=s.h+tol?'Object':Math.abs(Math.abs(x)-Math.abs(s.f))<tol&&Math.abs(y)<tol?'Focus':'Pan'
  const r=image(s.u,s.f,s.h)
  const snap=(a,b)=>{
   if(!s.snap)return [a,b]
   const close=(v,points)=>points.filter(Number.isFinite).sort((i,j)=>Math.abs(i-v)-Math.abs(j-v)).find(i=>Math.abs(i-v)<tol*.6)??v
   return [close(a,[0,s.u,s.f,-s.f,r.v,...s.lines.flatMap(l=>[l[1],l[3]])]),close(b,[0,s.h,r.hi,...s.lines.flatMap(l=>[l[2],l[4]])])]
  }
  active={t,tool,a,b,left,top,pan:s.pan,snap,id:e.pointerId}
  if(tool==='Centre'){say('O is the optical centre at x = 0. The central ray keeps its slope.');active=null;return}
  if(!['Object','Focus','Lens','Pan'].includes(tool)){
   const [p,q]=snap(x,y)
   s.lines.push([tool,p,tool==='Axis'||tool==='Image'?0:q,p,q]);s.redo=[];paint()
  }
  el.setPointerCapture(e.pointerId)
 }
 el.onpointermove=e=>{
  if(active?.id!==e.pointerId)return
  const {t,tool,a,left,top,snap,pan}=active
  const [x,y]=t.world(e.clientX-left,e.clientY-top)
  if(tool==='Object'){
    const n=s.snap?[1,2].map(i=>-i*Math.abs(s.f)).find(z=>Math.abs(x-z)*t.k<6):null
    s.u=n??Math.min(-.005,Math.max(-1.2,x));s.lines=[];s.redo=[]
  }else if(tool==='Focus'){
    s.f=Math.sign(s.f)*Math.min(.35,Math.max(.04,Math.abs(x)));s.lines=[];s.redo=[]
  }else if(tool==='Pan'||tool==='Lens')s.pan=pan+(e.clientX-left-a)/t.k
  else {
    const l=s.lines.at(-1),[p,q]=snap(x,y)
    l[3]=tool==='Image'?l[1]:p;l[4]=tool==='Axis'?0:q
  }
  paint(t)
 }
 el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
   if(active?.id===e.pointerId){active=null;commit()}
 }
}
