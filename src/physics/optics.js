export const cm=x=>x/100
export const near=(a,b=0)=>Math.abs(a-b)<1e-10
export const reciprocal=x=>x===0?Infinity:1/x
export function image(u,f,h=.04){
  if(!u||!f||!Number.isFinite(h))return {kind:'invalid'}
  const p=1/u+1/f
  if(near(p))return {kind:'parallel',v:Infinity,m:null,hi:null}
  const v=1/p,m=v/u
  return {v,m,hi:m*h,kind:v>0?'real':'virtual',
    orientation:!Number.isFinite(u)?'axial point':m<0?'inverted':'erect',
    size:!Number.isFinite(u)?'point':near(Math.abs(m),1)?'equal size':Math.abs(m)>1?'magnified':'diminished'}
}
export function ray(u,h,f,y){
  const s=Number.isFinite(u)?(h-y)/u:0
  return {s,out:s-y/f,y}
}
export const footprint=(v,screen,diameter)=>Math.abs(1-screen/v)*diameter
export const maker=(a,b,n,medium=1)=>(n/medium-1)*(1/a-1/b)
export function snell(angle,n1,n2){
  const sin=Math.sin(angle)*n1/n2
  return Math.abs(sin)>1+1e-12?null:Math.asin(Math.min(1,Math.max(-1,sin)))
}
export const mul=([a,b,c,d],[e,f,g,h])=>[a*e+b*g,a*f+b*h,c*e+d*g,c*f+d*h]
export const space=d=>[1,d,0,1]
export const lens=f=>[1,0,-1/f,1]
export function system(elements,u){
  let M=space(0),x=0
  const stages=[]
  for(const item of elements){
    M=mul(lens(item.f),mul(space(item.x-x),M))
    x=item.x
    const {v}=image(u,item.f)
    stages.push({x,u,v})
    u=v
    const next=elements[stages.length]
    if(next)u+=x-next.x
  }
  const obj=stages[0].u+stages[0].x
  const [a,b,c,d]=M,p=near(c)?0:-c
  const den=Number.isFinite(obj)?d-c*obj:c
  const v=near(den)?Infinity:Number.isFinite(obj)?(a*obj-b)/den:-a/den
  return {M,p,F:reciprocal(p),v,global:x+v,m:near(den)?null:Number.isFinite(obj)?1/den:0,stages}
}
