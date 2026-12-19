import {btn,field,select,$} from './ui.js'
import {eyes,vision,opticalPower} from './physics/instruments.js'
import {trainPaint} from './train.js'
import {diagram,distance,fmt} from './rendering/diagram.js'
import {image} from './physics/optics.js'
const instruments=['Magnifying glass','Camera','Projector','Compound microscope','Astronomical telescope','Galilean telescope','Reflecting telescope']
export const instrumentDefaults={condition:'Normal vision',axial:0,eyePower:60,correction:0,accommodation:0,near:25,pupil:4,distant:true,instrument:instruments[0],objective:30,ocular:5,tube:35,sensor:36,apertureMm:12,nearView:false,det:6,subject:45}
export function pick(s,key){
 if(key==='condition'){
  const [p,a,d]=eyes[s.condition]
  Object.assign(s,{eyePower:p,accommodation:a,near:d,distant:d===200,correction:0,axial:0})
 }else{
  const microscope=s.instrument==='Compound microscope'
  Object.assign(s,{objective:microscope?4:30,ocular:5,tube:microscope?20:s.instrument.startsWith('Galilean')?25:35,subject:s.instrument==='Projector'?6:45,det:s.instrument==='Projector'?30:5.6})
 }
}
export function instrumentUI(s){
 const eye=s.lab===10,ix=instruments.indexOf(s.instrument)
 const params=eye?
 btn('Distant object','distant',s.distant)+(s.distant?'':field('near','Object distance',s.near,15,200,1))+
 field('eyePower','Resting power',s.eyePower,56,64,.25,'D')+field('accommodation','Accommodation',s.accommodation,0,8,.25,'D')+
 field('axial','Retinal shift',s.axial,-1.5,1.5,.1,'mm')+field('pupil','Pupil diameter',s.pupil,1,8,.5,'mm')+field('correction','Correction',s.correction,-8,8,.25,'D'):
 (ix>=3?field('objective','Objective f',s.objective,2,60,.1):'')+
 field('ocular',ix>=3?'Eyepiece |f|':'Lens f',s.ocular,1,15,.1)+
 (ix===0||ix===3?btn('Near point','nearView',s.nearView):'')+
 (ix>=3?field('tube','Optical length',s.tube,5,90,.1):'')+
 (ix===1||ix===2?field('subject','Object distance',s.subject,2,200,.1)+field('det',ix===1?'Sensor position':'Screen position',s.det,1,150,.1)+field('apertureMm','Aperture',s.apertureMm,1,25,1,'mm')+(ix===1?field('sensor','Sensor width',s.sensor,5,50,1,'mm'):''):'')
 return `<div class="workspace"><div class="paper"><div class="bar">${eye?select('condition',Object.keys(eyes),s.condition):select('instrument',instruments,s.instrument)}<b>${eye?'Reduced eye · schematic':'Paraxial optics'}</b></div>
 <div id="instrument"></div><div id="explanation"></div></div><aside>${params}</aside></div>`
}
function eyePaint(s){
 const r=vision(s),x=210,retina=x+r.retina*22300,focus=x+r.v*22300
 const lines=Array.from({length:9},(_,i)=>{
  const y=(i-4)*s.pupil*2.6
  return `<path d="M0 ${215+y*(1+210/(-r.object*22300))}L${x} ${215+y}L${retina} ${215+y*(1-r.retina/r.v)}" fill="none" stroke="#075c65" stroke-width="1.7"/>`
 }).join('')
 $('instrument').innerHTML=`<svg viewBox="0 0 760 430" width="100%" aria-label="Schematic eye in cross section">
 <path d="M${retina-12} 260l120 40" stroke="#d6af81" stroke-width="28"/>
 <path d="M120 140C230 -76 ${retina} 0 ${retina} 215S230 506 120 290Q52 215 120 140" stroke="#937458" stroke-width="12" fill="#f2e0c9"/>
 <path d="M120 140Q52 215 120 290" stroke="#72aeb9" stroke-width="11" fill="#d5f1f1"/>
 <path d="M175 120V${215-s.pupil*11}M175 310V${215+s.pupil*11}" stroke="#425d50" stroke-width="14"/>
 <ellipse cx="210" cy="215" rx="${23+s.accommodation*2}" ry="82" fill="#e5fcfd" stroke="#7eabab" stroke-width="3"/>
 <path d="M${retina-24} 122Q${retina+21} 215 ${retina-24} 308" stroke="#c56543" stroke-width="8" fill="none"/>
 ${lines}<circle cx="${focus}" cy="215" r="5" fill="#246bc4"/>
 <g font-family="Arial" font-size="17" fill="#142331"><text x="10" y="132">Cornea</text><text x="125" y="110">Iris</text><text x="206" y="120">Lens</text><text x="347" y="295">Vitreous humour</text><text x="${retina-16}" y="100">Retina</text><text x="${retina-4}" y="343">Optic nerve</text></g></svg>`
 $('explanation').innerHTML=`<b>${Math.abs(r.error)<.01?'Retinal focus':fmt(Math.abs(r.error),3)+' mm '+(r.error>0?'behind':'in front of')+' the retina'} · blur Ø ${fmt(r.spot,3)} mm</b>
 <p>Bring the blue focus onto the retina. The blue point is the predicted focus if light could continue. The rays stop at the retina.</p><p>The cornea supplies much of the resting power. The ciliary muscle changes tension in the supporting fibres, adjusting lens curvature for near objects. A smaller pupil reduces the blur disc without moving the focus.</p>
 <p>Retinal images are inverted. Perception depends on processing across the visual system. This one-plane model combines all powers in air and exaggerates ray height. Values are for experiments only.</p>`
}
export function instrumentPaint(s){
 if(s.lab===10)return eyePaint(s)
 const ix=instruments.indexOf(s.instrument),el=$('instrument'),text=$('explanation')
 const f=s.ocular/100
 if(ix<3){
  const u=ix===0?-1/(1/f+(s.nearView?4:0)):-s.subject/100
  const v=image(u,f),z=s.det/100
  el.innerHTML=diagram({...s,u,f,h:.016,manual:false,lines:[],cover:false,rays:'Two',pan:0,zoom:1},760,395)
  text.innerHTML=ix===0?`<b>Angular magnification ${fmt(.25/f+(s.nearView?1:0))} ×</b><p>Assume the eye is next to the lens. For relaxed viewing set the object at F₁, giving D/f. For a final virtual image at D = 25 cm, use 1 + D/f. These compare angles with unaided viewing at D.</p>`:
  `<b>${v.kind==='real'?'Focus '+distance(v.v)+' cm · m = '+fmt(v.m):'No finite real image'} · blur Ø ${fmt(s.apertureMm*Math.abs(1-z/v.v))} mm</b><p>${ix===1?'Horizontal field at infinity '+fmt(360/Math.PI*Math.atan(s.sensor/(2000*f)))+'°. A longer lens narrows this field. Closing the aperture reduces geometrical defocus.':'Place the original between F₁ and 2F₁ for an enlarged projection. Invert the original to make the projected image upright.'}</p>`
  return
 }
 const r=opticalPower(s)
 if(ix===6){
  const sep=541-315,focus=60
  const yHit=j=>j*88*focus/(sep+focus-88*j)
  el.innerHTML=`<svg viewBox="0 0 700 320" width="100%"><path d="M520 40Q610 160 520 280" fill="none" stroke="#52656b" stroke-width="8"/><path d="M280 195L350 125" stroke="#97764f" stroke-width="7"/><ellipse cx="315" cy="49" rx="54" ry="9" stroke="#075c65" fill="#d5f1f1"/>${[-1,1].map(j=>`<path d="M35 ${160+j*88}H541L${315-yHit(j)} ${160+yHit(j)}L315 100L${315+j*51*88/(sep+focus)} 49V4" stroke="#075c65" stroke-width="2" fill="none"/>`).join('')}</svg>`
  text.innerHTML=`<b>Newtonian layout · schematic fold</b><p>A concave primary reflects the incoming beam. A flat secondary redirects it to the side. A refracting eyepiece magnifies the intermediate image. Nominal relaxed angular gain |fₒ/fₑ| = ${fmt(r.fo/f)} ×. Required unfolded spacing ${distance(r.length)} cm.</p>`
  return
 }
 const microscope=ix===3,normal=Math.abs(s.tube/100-r.length)<1e-8
 const v=s.tube/100-r.offset
 if(microscope&&v<=r.fo){el.innerHTML='';text.innerHTML='Increase tube length to let the objective form a real intermediate image beyond its focus.';return}
 const u=microscope?1/(1/v-1/r.fo):0
 el.innerHTML='<div id="train"></div><div id="trainData"></div>'
 trainPaint({...s,source:-u*100,parallel:!microscope,optics:[{x:0,f:r.fo,d:.055},{x:s.tube/100,f:r.fe,d:.09}],stage:2})
 text.innerHTML=microscope?`<p>Objective m = ${fmt(v/u)}. Eyepiece angular gain = ${fmt(.25/f+(s.nearView?1:0))}. Product = ${fmt((v/u)*(.25/f+(s.nearView?1:0)))} ×. The object follows the selected viewing condition.</p>`:
 `<p>${normal?'Parallel output · angular magnification '+fmt(r.M)+' × · '+(r.M<0?'inverted':'erect'):'Adjust the tube to '+distance(r.length)+' cm for parallel output.'} At normal adjustment L = fₒ + fₑ and M = −fₒ/fₑ.</p>`
}
