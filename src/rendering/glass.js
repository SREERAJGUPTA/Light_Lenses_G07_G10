import {trace,profile,sag,valid} from '../physics/surface.js'
import {fmt} from './diagram.js'
export function glass(s){
 const g=s.geometry??profile(s)
 if(!valid(g))return '<p>These surfaces intersect or cannot span the aperture. Reduce the aperture or increase thickness.</p>'
 const {a,b,t,d}=g
 const points=Array.from({length:101},(_,i)=>(i/100-.5)*d)
 const xy=([x,y])=>[360+2600*x,215-2600*y].join(',')
 const boundary=[...points.map(y=>[-t/2+sag(a,y),y]),...points.reverse().map(y=>[t/2+sag(b,y),y])]
 const path=(p,c,dash='',w=2)=>`<polyline points="${p.map(xy).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash}"/>`
 const result=trace(g,(s.incident??2)*.01,(s.angle||0)*Math.PI/180)
 let out=`<svg viewBox="0 0 720 430" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;position:absolute;inset:0"><path d="M0 215H720" stroke="#738387" stroke-dasharray="7 5"/><polygon points="${boundary.map(xy).join(' ')}" fill="#dcedea" stroke="#075c65" stroke-width="2"/>`
 if(s.fan)for(let j=-5;j<=5;j++){
  const ray=trace(g,j*d*.095)
  if(!ray.dir)continue
  const [x,y]=ray.events[1].hit
  out+=path([ray.start,...ray.events.map(e=>e.hit),[x+.32*ray.dir[0],y+.32*ray.dir[1]]],'#075c65','',1.6)
 }
 const p=[result.start]
 for(const e of result.events){
  const [x,y]=e.hit,[u,v]=e.normal
  p.push(e.hit)
  out+=path([-.05,.05].map(l=>[x+u*l,y+v*l]),'#566467','5 5')
  out+=`<circle cx="${360+2600*x}" cy="${215-2600*y}" r="5" fill="#075c65"/>`
 }
 if(result.events.length){
  const [x,y]=p.at(-1),dir=result.dir||result.reflected
  if(dir)p.push([x+dir[0]*.17,y+dir[1]*.17])
  out+=path(p,'#cb5838','',3)
 }
 const details=result.events.map((e,i)=>`Surface ${i+1}   ${fmt(e.i*180/Math.PI,1)}° → ${e.r===null?'TIR':fmt(e.r*180/Math.PI,1)+'°'}`)
 return out+`<g fill="#142331" font-family="Arial" font-size="17"><text x="24" y="35">Geometric refraction · ${result.status}</text><text x="24" y="410">${details.join('      ·      ')}</text></g></svg>`
}
