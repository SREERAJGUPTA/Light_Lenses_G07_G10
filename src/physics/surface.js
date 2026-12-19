export function sag(r,y){
 if(!Number.isFinite(r))return 0
 return Math.sign(r)*y*y/(Math.abs(r)+Math.sqrt(r*r-y*y))
}
export function valid({a,b,t,d,n,medium}){
 return n>0&&medium>0&&d>0&&t>0&&Math.min(Math.abs(a),Math.abs(b))>=d/2&&t+sag(b,d/2)>sag(a,d/2)
}
export function trace(g,y,theta=0){
 if(!valid(g))return {status:'Invalid geometry',events:[]}
 const {a,b,t,d,n,medium}=g
 const events=[]
 let dir=[Math.cos(theta),Math.sin(theta)],p=[-.12,y-.12*Math.tan(theta)]
 const start=p
 for(const [v,r,ratio] of [[-t/2,a,medium/n],[t/2,b,n/medium]]){
  const [dx,dy]=dir
  let roots=[(v-p[0])/dx]
  if(Number.isFinite(r)){
   const h=p[0]-v-r,k=h*dx+p[1]*dy
   const disc=k*k-h*h-p[1]*p[1]+r*r
   if(disc<0)return {status:'Missed surface',events,start}
   roots=[-k-Math.sqrt(disc),-k+Math.sqrt(disc)]
  }
  const hit=roots.filter(l=>l>1e-10).map(l=>[p[0]+l*dx,p[1]+l*dy]).find(([x,y])=>Math.abs(y)<=d/2+1e-10&&Math.abs(x-v-sag(r,y))<1e-8)
  if(!hit)return {status:'Outside aperture',events,start}
  const [x,z]=hit
  const nx=Number.isFinite(r)?(v+r-x)/r:1,ny=-z/r
  const cos=dx*nx+dy*ny
  if(cos<0)return {status:'Back face',events,start}
  const k=1-ratio**2*(1-cos*cos)
  const event={hit,normal:[nx,ny],i:Math.acos(Math.min(1,cos)),r:null}
  events.push(event)
  if(k< -1e-12)return {status:'Total internal reflection',events,start,reflected:[dx-2*cos*nx,dy-2*cos*ny]}
  const c=Math.sqrt(Math.max(0,k))
  dir=[ratio*dx+(c-ratio*cos)*nx,ratio*dy+(c-ratio*cos)*ny]
  event.r=Math.acos(Math.min(1,c));event.dir=dir;p=hit
 }
 return {status:'Transmitted',events,start,dir}
}
export function profile(s){
 const R=s.f*1.0,d=Math.min(.12,Math.abs(R)*.98,s.aperture??.1)
 return {a:R,b:-R,t:.006+Math.max(0,2*sag(R,d/2)),d,n:1.5,medium:1}
}
