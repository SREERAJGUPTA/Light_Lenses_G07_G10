import {system} from './optics.js'
export const layouts={
 'Convex pair':[[0,10],[0,20]],'Convex then concave':[[0,10],[0,-20]],
 'Concave then convex':[[0,-10],[0,20]],'Concave pair':[[0,-10],[0,-20]],
 'Cancellation':[[0,10],[0,-10]],'Separated pair':[[0,10],[5,20]],
 'Virtual object':[[0,10],[10,-10]],'Three lenses':[[0,12],[9,-15],[20,10]],
 'Microscope':[[0,4],[20,5]],'Astronomical telescope':[[0,30],[35,5]],
 'Galilean telescope':[[0,30],[25,-5]],'Beam expander':[[0,-5],[25,30]],
 'Afocal pair':[[0,10],[30,20]],'Erect real image':[[0,10],[30,10]],
 'Custom':[[0,10],[8,-18],[15,24],[22,10],[30,16]]
}
export function preset(name){
 const optics=layouts[name].map(([x,f])=>({x:x/100,f:f/100,d:.1}))
 return {optics,layout:name,parallel:/telescope|expander|Afocal/.test(name),source:name==='Microscope'?60/11:.3*100,stage:optics.length}
}
export function train(s){
 const elements=s.optics.slice().sort((a,b)=>a.x-b.x).slice(0,s.stage)
 const object=s.parallel?-Infinity:-s.source/100
 const r=system(elements,object)
 const paths=[]
 for(let k=-12;k<=12;k++){
  let y=elements[0].d*k/24
  let slope=s.parallel?0:(y-.018)/(elements[0].x-object)
  let x=elements[0].x
  const path=[[s.parallel?-.2:object,s.parallel?y:.018]]
  let blocked=false
  for(const item of elements){
   y+=slope*(item.x-x);x=item.x
   path.push([x,y])
   if(Math.abs(y)>item.d/2+1e-10){blocked=true;break}
   slope-=y/item.f
  }
  paths.push({path,blocked,slope})
 }
 return {...r,elements,paths,object}
}
