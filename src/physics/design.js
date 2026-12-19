import {maker,mul,near,space} from './optics.js'
export function bk7(nm){
 const x=(nm/1000)**2
 return Math.sqrt(1+1.03961212*x/(x-.00600069867)+.231792344*x/(x-.0200179144)+1.01046945*x/(x-103.560653))
}
export function thick({a,b,t,n,medium:q}){
 const M=mul([1,0,(n-q)/b,1],mul(space(t/n),[1,0,(q-n)/a,1]))
 const [A,,C,D]=M
 if(near(C))return {F:Infinity,M}
 const F=-q/C
 return {M,F,front:-D*F,back:A*F,H1:(1-D)*F,H2:(A-1)*F}
}
export const profiles={
 'Biconvex':[14,-14,39],'Plano-convex':[16.5,0,19],'Positive meniscus':[15,35,15],
 'Biconcave':[-20.5,20.5,6],'Plano-concave':[0,20,6],'Negative meniscus':[34,18,6]
}
export function geometry(s){
 const n=s.material==='N-BK7'?bk7(s.wave):s.indexGlass
 return {a:s.r1/100||Infinity,b:s.r2/100||Infinity,t:s.thickness/1000,d:s.clear/1000,n,medium:s.matched?n:s.medium}
}
