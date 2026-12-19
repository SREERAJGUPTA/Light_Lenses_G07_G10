import {image} from './optics.js'
export const eyes={
 'Normal vision':[60,0,200],'Myopia':[62,0,200],'Hypermetropia':[58,0,200],
 'Accommodation':[60,4,25],'Presbyopia':[60,1,25]
}
export function vision(s){
 const retina=(1/60+s.axial/1000),object=s.distant?-Infinity:-s.near/100
 const p=s.eyePower+s.accommodation+s.correction
 const {v}=image(object,1/p)
 return {retina,v,object,p,error:(v-retina)*1000,spot:s.pupil*Math.abs(1-retina/v)}
}
export function opticalPower(s){
 const fo=s.objective/100,fe=s.ocular/100
 if(s.instrument.includes('telescope')){
  const f=s.instrument.startsWith('Galilean')?-fe:fe
  return {fo,fe:f,length:fo+f,M:-fo/f}
 }
 const d=s.nearView?.25:Infinity
 const offset=1/(1/fe+1/d)
 const v=s.tube/100-offset
 const u=1/(1/v-1/fo)
 return {fo,fe,v,u,offset,M:(v/u)*(.25/fe+(s.nearView?1:0))}
}
