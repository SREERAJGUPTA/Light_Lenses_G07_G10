import {btn,field,select} from './ui.js'
export function modes(s){
 return `<div class="modes">${select('phenomenon',['Geometric rays','Slow light','Wavefronts','Observation eye'],s.phenomenon,'Phenomenon')}
 ${s.phenomenon==='Slow light'?btn(s.paused?'Play':'Pause','paused'):''}
 ${s.rays==='Custom'?field('arbitrary','Ray height',s.arbitrary??2.5,-6,6,.1):''}
 ${s.phenomenon==='Observation eye'?field('eyeAt','Eye position',s.eyeAt??20,5,42,.5):''}
 <p>${({'Slow light':'Slowed visualisation in air. The pulse follows the computed slopes. Scattering can make a beam visible from the side.',Wavefronts:'Equal-phase contours near the axis. A converging wave contracts towards the image, then expands. Diffraction limits real focusing.','Observation eye':'The pupil samples rays. A second lens in the eye can focus diverging light onto the retina. A plain screen cannot.'})[s.phenomenon]||''}</p></div>`
}
export function wavefronts(s,r,t,w,h,light){
 // Wave normals from the on-axis point. Neighbouring phase surfaces differ by a fixed optical path in air.
 const {x,y,k,x0:X,y0:Y}=t
 let shapes=''
 const step=Math.max(20,k*.025)
 function wave(a,centre,l,u){
  if(a<0||a>w)return
  const radius=Math.abs(centre-a)
  const height=Math.min(h*.33,.06*k,Number.isFinite(radius)?radius*.52:Infinity)
  if(height<2)return
  const points=[]
  for(let i=-20;i<=20;i++){
   const q=height*i/20
   const pos=Number.isFinite(radius)?a+Math.sign(centre-a)*q*q/(radius+Math.sqrt(radius*radius-q*q)):a
   if(pos>=l&&pos<=u)points.push(pos+','+(Y+q))
  }
  if(points.length)shapes+=`<polyline points="${points.join(' ')}" fill="none" stroke="${light}" stroke-width="1.7"/>`
 }
 for(let a=X-step;a>Math.max(0,x(s.u));a-=step)wave(a,x(s.u),0,X)
 for(let a=X+step;a<w;a+=step)wave(a,x(r.v),X,w)
 return shapes
}
export function pulse(s,points,col,scale){
 const length=points.slice(1).reduce((sum,[x,y],i)=>sum+Math.hypot(x-points[i][0],y-points[i][1]),0)
 return `<circle r="4" fill="${col}"><animateMotion dur="${length/(scale*.23)}s" path="M${points.map(p=>p.join(' ')).join('L')}" repeatCount="indefinite"/></circle>`
}
