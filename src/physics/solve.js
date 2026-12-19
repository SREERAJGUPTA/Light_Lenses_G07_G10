import {image,system,maker} from './optics.js'
export function solve(input){
 const v={...input},steps=[]
 let error=''
 const set=(name,value,expr)=>{
  if(!Number.isFinite(value)){error='Singular configuration. Check for parallel rays or zero power.';return}
  if(v[name]==null){v[name]=value;steps.push([name,expr,value])}
  else if(Math.abs(v[name]-value)>1e-6*Math.max(1,Math.abs(value)))error='Contradictory values for '+name+'.'
 }
 for(let i=0;i<8&&!error;i++){
  const {u,f,m,P}=v
  if(Object.values(v).some(x=>!Number.isFinite(x)||x===0)){error='Use finite, nonzero values for this solver.';break}
  if(P!=null)set('f',1/P,'1/P')
  if(f!=null)set('P',1/f,'1/f')
  if(u!=null&&f!=null)set('v',image(u,f).v,'fu/(u+f)')
  if(u!=null&&v.v!=null)set('f',1/(1/v.v-1/u),'1/(1/v − 1/u)')
  if(f!=null&&v.v!=null)set('u',1/(1/v.v-1/f),'1/(1/v − 1/f)')
  if(m!=null&&f!=null)set('u',f*(1/m-1),'f(1/m − 1)')
  for(const [x,y] of [['v','u'],['hi','ho']]){
   if(v[x]!=null&&v[y]!=null)set('m',v[x]/v[y],x+'/'+y)
   if(m!=null&&v[x]!=null)set(y,v[x]/m,x+'/m')
   if(m!=null&&v[y]!=null)set(x,m*v[y],y+'m')
  }
 }
 if(!steps.length&&!error&&Object.keys(v).length<7)error='Insufficient independent data. Try u and f.'
 return {v,steps,error}
}
export function graphModel(s,i){
 const f=s.f,F=Math.abs(f),norm=s.normal?F:1
 const unit=s.normal?'|f|':'m',pos=i!==0,rec=i===2
 const labels=[['u','v'],['|u|','v'],['1/u','1/v'],['|u|','m'],['|u|','hᵢ'],['f','P'],['n','f'],['d','P']]
 const [a,b]=labels[i]
 const bounds=[[-4,-.1],[.1,4],[-4,-.25],[.1,4],[.1,4],[-.4,.4],[1.05,1.85],[0,.6]][i]
 const scale=i<5?(rec?1/F:F):1
 const [min,max]=bounds.map(x=>x*scale)
 const range=[5*F,5*F,5/F,5,s.h*5,40,1,45][i]
 const object=x=>rec?1/x:pos?-x:x
 function value(x){
  if(i===5)return 1/x
  if(i===6)return 1/maker(.2,-.2,x)
  if(i===7)return system([{x:0,f:.1},{x,f:.2}],-.3).p
  const r=image(object(x),f,s.h)
  return [r.v,r.v,1/r.v,r.m,r.hi][i]??Infinity
 }
 const cursor=i===5?f:i===6?s.index??1.5:i===7?s.gap??.1:rec?1/s.u:pos?-s.u:s.u
 const xu=i===6?'':rec?'1/'+unit:i<5?unit:'m'
 const yu=i===3?'':i===5||i===7?'D':rec?'1/'+unit:i<5?unit:'m'
 return {min,max,range,value,cursor,object,xlabel:a+' '+xu,ylabel:b+' '+yu,
   scaleX:i<5?rec?norm:1/norm:1,scaleY:[0,1,4].includes(i)?1/norm:rec?norm:1,
   pole:i===5?0:i<5&&!rec&&f>0?pos?F:-F:null}
}
export function segments(g){
 const parts=[]
 let path=[]
 for(let j=0;j<=400;j++){
  const x=g.min+j*(g.max-g.min)/400,y=g.value(x)
  if(!Number.isFinite(y)||Math.abs(y)>g.range||path.length&&g.pole!=null&&(x-g.pole)*(path.at(-1)[0]-g.pole)<=0){
   if(path.length)parts.push(path)
   path=[]
   if(!Number.isFinite(y)||Math.abs(y)>g.range)continue
  }
  path.push([x,y])
 }
 if(path.length)parts.push(path)
 return parts
}
