import {train,layouts,preset} from './physics/train.js'
import {btn,select,field,$} from './ui.js'
import {distance,fmt} from './rendering/diagram.js'
export function builder(s){
 const input=(i,k,label,v,min,max,step=.1)=>`<label>${label}<input aria-label="Lens ${i+1} ${label}" type="number" min="${min}" max="${max}" step="${step}" data-key="part-${i}-${k}" value="${+v.toFixed(4)}"></label>`
 return `<section class="workspace"><div class="paper"><div class="bar">${select('layout',Object.keys(layouts),s.layout,'Optical system')}
 <div class="tools">${btn('Parallel input','parallel',s.parallel)+btn('Intermediate images','intermediate',s.intermediate)}</div></div>
 <div id="train"></div><div id="trainData"></div>
 <details><summary>Can a diverging lens form a real image?</summary><p>Choose Virtual object. Reveal the first lens alone, then restore the second. The first would focus at 15 cm. The negative lens at 10 cm intercepts the converging bundle, slowing its convergence. Rays meet at 20 cm.</p></details>
 <details><summary>Combine powers</summary><p>For two thin lenses in air, P = P₁ + P₂ − dP₁P₂, with d in metres. At contact the last term vanishes. For a separated pair measure focal distances from the principal planes. Zero power sends parallel input out parallel and can change beam diameter.</p></details></div>
 <aside>${s.parallel?'':field('source','Object left of zero',s.source,.5,80,.01)}
 ${field('stage','Lenses in path',s.stage,1,s.optics.length,1,'')}
 ${s.optics.map((o,i)=>`<div class="part"><div class="bar"><b>Lens ${i+1}</b>${s.optics.length>1?btn('Remove','remove'+i):''}</div>
 ${input(i,'x','x cm',o.x*100,0,100)+input(i,'f','f cm',o.f*100,-150,150)+input(i,'p','P (D)',1/o.f,-100,100)+input(i,'d','Ø cm',o.d*100,1,30)}</div>`).join('')}
 ${btn('+ Add lens','add',true)}<p>Change x to reorder lenses. Set equal positions for contact. Drag a lens in the drawing to adjust separation.</p></aside></section>`
}
export function trainChange(s,key,value){
 if(key==='layout')Object.assign(s,preset(value))
 if(!key.startsWith('part-'))return
 const [,i,k]=key.split('-'),o=s.optics[i]
 if((k==='p'||k==='f')&&Math.abs(value)<.01)return
 if(k==='p')o.f=1/value
 else o[k]=value/100
}
export function trainAction(s,a){
 if(a==='add'){s.optics.push({x:Math.min(1,Math.max(...s.optics.map(o=>o.x))+.08),f:.1,d:.1});s.stage=s.optics.length}
 if(a.startsWith('remove')){s.optics.splice(+a.slice(6),1);s.stage=s.optics.length}
 if(['parallel','intermediate'].includes(a))s[a]=!s[a]
}
export function trainPaint(s){
 const r=train(s),last=r.elements.at(-1).x
 const w=900,h=425,min=Math.min(-.23,r.object===-Infinity?0:r.object,r.global>-.8?r.global:0),max=Math.max(.35,last+.2,r.global<1.3?r.global:0)
 const k=808/(max-min),X=x=>46+(x-min)*k,Y=y=>212-y*k
 const coords=p=>p.map(([x,y])=>X(x)+','+Y(y)).join(' ')
 const path=(p,c,dash='',width=1.5)=>`<polyline points="${coords(p)}" stroke="${c}" stroke-width="${width}" stroke-dasharray="${dash}" fill="none"/>`
 let svg=path([[min,0],[max,0]],'#819196','5 5')
 if(!s.parallel)svg+=path([[r.object,0],[r.object,.018]],'#d45341','',5)
 let count=0
 for(const item of r.paths){
   const [x,y]=item.path.at(-1)
   if(!item.blocked){
    count++
    item.path.push([max,y+item.slope*(max-x)])
    if(r.v<0)svg+=path([[x,y],[r.global,y+item.slope*r.v]],'#5e8095','4 5',1)
   }
   svg+=path(item.path,item.blocked?'#a5b8b6':'#075c65','',1.1)
 }
 r.elements.forEach((o,i)=>{
   const x=X(o.x),a=o.d*k/2
   svg+=`<g stroke="#147686" fill="#bedddd" fill-opacity=".65"><path d="M${x-5} ${212-a} q${o.f>0?-16:8} ${a} 0 ${2*a}h10 q${o.f>0?16:-8} -${a} 0 -${2*a}Z"/></g><text x="${x}" y="${30+20*(i%3)}" text-anchor="middle">L${s.optics.indexOf(o)+1}</text>`
   const pos=r.stages[i].v+o.x
   if(s.intermediate&&i<r.elements.length-1&&Number.isFinite(pos)&&pos>min&&pos<max){
    svg+=path([[pos,-.1],[pos,.1]],'#ad8551','4 4')
    if(pos>r.elements[i+1].x)for(const item of r.paths.filter((_,j)=>j%6===0)){
     const p=item.path[i+1],q=item.path[i+2]
     if(q&&q[0]!==p[0])svg+=path([q,[pos,p[1]+(q[1]-p[1])*(pos-p[0])/(q[0]-p[0])]],'#ad8551','5 6')
    }
   }
 })
 if(count>=2&&Number.isFinite(r.global))svg+=path([[r.global,0],[r.global,s.parallel?.002:.018*r.m]],'#246bc4','',4)
 $('train').innerHTML=`<svg viewBox="0 0 ${w} ${h}" width="100%" xmlns="http://www.w3.org/2000/svg">${svg}</svg>`
 $('train').scale={min,k}
 const separate=s.depth==='Advanced'
 $('trainData').innerHTML=`<b>${r.p===0?'Afocal':('F = '+distance(r.F)+' cm')} · ${fmt(r.p)} D</b>
 <p>${count<2?'Insufficient transmitted rays':!Number.isFinite(r.global)?'Collimated output':`Final image at x = ${distance(r.global)} cm · ${r.v>0?'real':'virtual'} ${s.parallel?'':'· m = '+fmt(r.m)}`} · ${count}/25 sampled rays transmitted</p>
 ${r.stages.map((o,i)=>`<div>L${s.optics.indexOf(r.elements[i])+1} · u = ${distance(o.u)} cm · v = ${distance(o.v)} cm ${o.u>0&&isFinite(o.u)?' · virtual object':''} ${o.x+o.v>r.elements[i+1]?.x?' · hypothetical focus':''}</div>`).join('')}
 ${separate?`<p>ABCD in air [ ${r.M.map(v=>fmt(v,4)).join(' , ')} ] · B in m · C in m⁻¹</p>`:''}`
}
export function trainDrag(s,render){
 const el=$('train')
 let active,k,start,x
 el.onpointerdown=e=>{
  const rect=el.firstChild.getBoundingClientRect()
  k=el.scale.k*rect.width/900
  start=e.clientX
  const pos=(start-rect.left-46*rect.width/900)/k+el.scale.min
  const o=train(s).elements.sort((a,b)=>Math.abs(pos-a.x)-Math.abs(pos-b.x))[0]
  if(Math.abs(pos-o.x)*k>22)return
  active=o;x=o.x;el.setPointerCapture(e.pointerId)
 }
 el.onpointermove=e=>{
  if(!active)return
  active.x=Math.max(0,Math.min(1,x+(e.clientX-start)/k))
  trainPaint(s)
 }
 el.onlostpointercapture=()=>{active=null;render()}
}
