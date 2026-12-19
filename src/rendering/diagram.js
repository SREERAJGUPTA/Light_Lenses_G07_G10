import {image,ray} from '../physics/optics.js'
import {wavefronts,pulse} from '../phenomena.js'
export const fmt=(n,d=2)=>n==null?'—':Number.isFinite(n)?String(+n.toFixed(d)).replace('-','−'):n<0?'−∞':'∞'
export const distance=x=>fmt(x*100)
export function frame(s,w,h){
 const r=image(s.u,s.f,s.h),a=Math.abs(s.f)
 let l=Math.min(-2.4*a,Number.isFinite(s.u)?s.u:0,-.25),b=Math.max(.27,2.4*a)
 let tall=Math.max(.063,s.h*1.3)
 if(!s.lock&&Math.abs(r.v)<Math.max(.7,a*5)){
   l=Math.min(l,r.v);b=Math.max(b,r.v);tall=Math.max(tall,Math.abs(r.hi)*1.2)
 }
 if(s.lock){l=-.4;b=.4;tall=.11}
 const k=Math.min((w-64)/(b-l),(h-70)/(tall*2))*(s.zoom||1)
 const x0=w/2-((b+l)/2-(s.pan||0))*k,y0=h/2
 return {k,x0,y0,x:x=>x0+x*k,y:y=>y0-y*k,world:(x,y)=>[(x-x0)/k,(y0-y)/k]}
}
export function check(lines,s,tol){
 const {u,f,h}=s,r=image(u,f,h),hits=[]
 if(!Number.isFinite(u))return 'Choose a finite object to practise drawing from its tip.'
 const close=(a,b)=>Math.abs(a-b)<tol
 for(const [type,a,b,c,d] of lines){
   if(type!=='Ray')continue
   if(c<=a)return 'Draw light from left to right. Use an extension for a backward trace.'
   if(close(a,u)&&close(b,h)&&close(c,0)){
    const out=ray(u,h,f,d).out
    const next=lines.filter(([t,x,y])=>t==='Ray'&&close(x,0)&&close(y,d))
    if(!next.length)return 'Continue each incident ray from its point on the lens.'
    if(!next.some(([,,,x,y])=>x>tol&&close(y,d+out*x)))return close(d,h)?'Check F₂. A parallel ray must pass through it or appear to come from it.':'Check the bend at the lens. The centre ray continues straight.'
    if(!hits.some(y=>close(y,d)))hits.push(d)
   }else if(!close(a,0))return 'Begin each incident ray at B and end it on the lens plane.'
 }
 if(hits.length<2)return 'Trace two distinct paths from B through the lens. Coincident rays give only one constraint.'
 if(r.kind==='parallel')return 'Correct. The emerging rays are parallel. No finite image forms.'
 if(r.v<0&&hits.filter(y=>lines.some(([type,a,b,c,d])=>type==='Extension'&&close(a,0)&&close(b,y)&&close(c,r.v)&&close(d,r.hi))).length<2)return 'Trace both emerging rays backwards to the virtual tip using dashed extensions.'
 if(!lines.some(([type,a,b,c,d])=>type==='Image'&&close(a,r.v)&&close(b,0)&&close(c,r.v)&&close(d,r.hi)))return 'Draw the image from the axis to the intersection of the two paths.'
 return 'Correct. Two independent rays locate B′. A third can verify it.'
}
export function diagram(s,w,h,mini=false,fixed){
 const {u,f,h:H}=s,r=image(u,f,H),t=fixed||frame(s,w,h),{x,y,k,x0:X,y0:Y}=t
 const dark=s.theme==='Dark',mono=s.theme==='Textbook',blind=s.theme==='Accessible'
 const ink=dark?'#f5f3ee':'#142331',light=mono?ink:dark?'#6ce0d8':'#075c65',red=mono?ink:blind?'#bf6100':'#d45341',blue=mono?ink:dark?'#91c5ff':'#246bc4'
 const a=.06*k,edge=f>0?3:Math.max(5,a*.19),bulge=f>0?a*.32:-a*.27
 const manual=s.manual&&!mini, labels=!mini&&s.labels!==false
 let out=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="width:100%;height:100%;display:block" role="img" aria-label="Ideal thin lens construction"><rect width="100%" height="100%" fill="${dark?'#151b21':'#fcfcfa'}"/>`
 const line=(a,b,c,d,col=ink,sw=1,dash='',alpha=1)=>out+=`<path d="M${a} ${b}L${c} ${d}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-dasharray="${dash}" opacity="${alpha}"/>`
 const dot=(a,b,col=ink,size=3)=>out+=`<circle cx="${a}" cy="${b}" r="${size}" fill="${col}"/>`
 const placed=[]
 function label(a,b,str,col=ink,force=false){
  if((!labels&&!force)||a<0||a>w||b<0||b>h)return
  const tw=str.length*4.1+5
  a=Math.max(tw,Math.min(w-tw,a))
  for(const delta of [0,18,-18,36,-36,54,-54]){
    const z=b+delta
    if(z<10||z>h-9||placed.some(([p,q,r])=>Math.abs(a-p)<tw+r&&Math.abs(z-q)<16))continue
    placed.push([a,z,tw])
    out+=`<text x="${a}" y="${z+5}" font-family="Arial,sans-serif" font-size="14" text-anchor="middle" stroke="${dark?'#151b21':'#fcfcfa'}" stroke-width="3" paint-order="stroke" fill="${col}">${str}</text>`
    break
  }
 }
 function arrow(a,b,c,d,col,p=.55,sw=1.6){
   line(a,b,c,d,col,sw)
   const angle=Math.atan2(d-b,c-a),m=a+(c-a)*p,n=b+(d-b)*p
   const size=mini?4:Math.min(10,Math.hypot(c-a,d-b)*.45)
   out+=`<path d="M0 0L-1 -.45L-.8 0L-1 .45Z" transform="translate(${m} ${n}) rotate(${angle*180/Math.PI}) scale(${size})" fill="${col}"/>`
 }
 line(0,Y,w,Y,ink,1,'6 4',.65)
 if(!mini)for(let i=Math.ceil(-X/k*100);i<=(w-X)/k*100;i++){
   const z=x(i/100);line(z,h-1,z,h-(i%5?6:11),ink,1,'',.45)
   if(i%10===0&&k>390)label(z,h-24,fmt(i))
 }
 out+=`<path d="M${X-edge} ${Y-a} Q${X-edge-bulge} ${Y} ${X-edge} ${Y+a} h${edge*2} Q${X+edge+bulge} ${Y} ${X+edge} ${Y-a} Z" fill="${light}" fill-opacity=".12" stroke="${light}"/>`
 line(X,Y-Math.max(a,40),X,Y+Math.max(a,40),light,1,'3 3')
 const waves=!manual&&!mini&&s.phenomenon==='Wavefronts'
 if(waves)out+=wavefronts(s,r,t,w,h,light)
 if(!waves&&!manual&&s.rays!=='None'){
  const many=s.rays==='Bundle'||s.rays==='Extended'||s.cover
  for(const j of s.rays==='Extended'||s.cover?[0,.5,1]:[1]){
   const height=H*j
   let ys=[height,0]
   if(!Number.isFinite(u)||many){
     const n=many?17:5
     ys=Array.from({length:n},(_,i)=>(i/(n-1)-.5)*(s.aperture||.116))
   }else if(s.rays==='Custom')ys=[s.hit??.025]
   else if(s.rays!=='Two'&&r.hi!=null&&Number.isFinite(r.hi))ys.push(r.hi)
   for(const [i,z] of ys.entries()){
    if(s.muted?.includes(i))continue
    const {out:slope}=ray(u,height,f,z)
    const color=i===s.selected&&!mono?'#b68132':light
    const start=Number.isFinite(u)?x(u):0
    const sw=mini?1:many?.85:1.65
    arrow(start,y(Number.isFinite(u)?height:z),X,y(z),color,.52,sw)
    if(s.cover&&z>=0)continue
    arrow(X,y(z),w,y(z+slope*(w-X)/k),color,.38,sw)
    if(!mini&&s.phenomenon==='Slow light')out+=pulse(s,[[start,y(Number.isFinite(u)?height:z)],[X,y(z)],[w,y(z+slope*(w-X)/k)]],red,k)
    if(r.v<0)line(X,y(z),x(r.v),y(z+slope*r.v),color,sw,'5 5',.68)
    if(!many&&i===2&&f<0)line(X,y(z),x(-f),Y,color,sw,'5 5',.65)
    if(!many&&i===2&&f>0&&u> -f)line(x(u),y(height),x(-f),Y,color,sw,'5 5',.65)
   }
  }
 }
 if(s.cover)line(X,Y-a,X,Y,ink,7)
 dot(X,Y);label(X,Y+21,'O')
 if(s.foci!==false)for(const [d,n] of [[-f,'F₁'],[f,'F₂'],[-2*f,'2F₁'],[2*f,'2F₂']]){
  dot(x(d),Y);label(x(d),Y+21,n)
 }
 function show(z,b,col,prime){
  const p=x(z),q=y(b)
  if(Math.abs(b*k)<3)dot(p,q,col,4)
  else arrow(p,Y,p,q,col,1,mini?2:3.6)
  label(p,Y+(b>=0?19:-18),'A'+prime,col)
  label(p,q+(b>=0?-16:16),'B'+prime,col)
  if(w>620&&Math.abs(b*k)>40)label(p+(prime?18:-18),(Y+q)/2,prime?'hᵢ':'h₀',col)
 }
 if(!mini&&!manual&&s.phenomenon==='Observation eye'){
  const eye=x((s.eyeAt??20)/100)
  out+=`<path d="M${eye} ${Y-18}q50 -4 50 18t-50 18Q${eye-12} ${Y} ${eye} ${Y-18}Z" fill="${light}" fill-opacity=".1" stroke="${light}" stroke-width="2"/>`
  line(eye,Y-15,eye,Y-5,ink,4);line(eye,Y+5,eye,Y+15,ink,4)
  label(eye,Y-36,'Pupil')
 }
 if(Number.isFinite(u))show(u,waves?0:H,red,'')
 else label(84,25,'∞   Parallel input',red)
 if(!manual&&!s.hide){
  if(r.hi!=null){
   show(r.v,waves?0:r.hi,blue,'′')
   if(x(r.v)<0||x(r.v)>w||!waves&&(y(r.hi)<0||y(r.hi)>h))label(r.v<0?90:w-90,24,(r.v<0?'← ':'')+'Image '+distance(r.v)+' cm'+(r.v>0?' →':''),blue,!mini)
  }else label(w-90,24,'Parallel output   ∞',blue,!mini)
  if(w>620&&h>260)for(const [z,col,name,b] of [[u,red,'u',46],[r.v,blue,'v',h-62],[f,ink,'f',45]]){
    if(!Number.isFinite(z)||x(z)<0||x(z)>w)continue
    line(X,b,x(z),b,col,1,'',.6)
    for(const t of [X,x(z)])line(t,b-4,t,b+4,col)
    label((X+x(z))/2,b-12,name+' = '+distance(z)+' cm',col)
  }
 }
 if(manual)for(const [type,a,b,c,d] of s.lines||[]){
  if(type==='Ray'||type==='Image')arrow(x(a),y(b),x(c),y(d),type==='Image'?blue:light,type==='Image'?1:.6,2)
  else if(type==='Point')dot(x(a),y(b),'#bf863d',5)
  else line(x(a),y(b),x(c),y(d),ink,1.6,type==='Extension'?'6 4':'')
  if(type==='Measure')label((x(a)+x(c))/2,(y(b)+y(d))/2-15,distance(Math.hypot(c-a,d-b))+' cm',ink,true)
 }
 return out+'</svg>'
}
