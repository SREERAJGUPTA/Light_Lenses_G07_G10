import {geometry,profiles,thick} from './physics/design.js'
import {maker} from './physics/optics.js'
import {valid,trace} from './physics/surface.js'
import {glass} from './rendering/glass.js'
import {select,btn,field,$} from './ui.js'
import {fmt,distance} from './rendering/diagram.js'
export const designDefaults={shape:'Biconvex',material:'N-BK7',wave:588,indexGlass:1.5,medium:1,clear:100,r1:14,r2:-14,thickness:39,incident:2,angle:0}
export function designer(s){
 return `<div class="workspace"><div class="paper"><div class="bar">${select('shape',Object.keys(profiles),s.shape,'Lens profile')}
 <div class="tools">${btn('Match indices','matched',s.matched)+btn('Immerse','immerse')+btn('Parallel beam','fan',s.fan)}</div></div>
 ${s.lab===1?`<div class="room gallery-stage" id="bench"></div><p class="caption">Drag to rotate the glass. Compare its section and parallel beam below.</p>`:''}
 <div id="section"></div><div id="designData"></div>
 <details><summary>Why does a curved surface bend a ray?</summary><p>The dotted normal points along a radius. Light changes speed at the surface. Its speed is c/n, so an oblique ray entering the higher index turns towards that normal. It bends away on exit into the lower index. At normal incidence the direction stays the same.</p>
 <p>Snell’s law gives n₁ sin i = n₂ sin r. At a sufficiently steep exit angle no transmitted ray exists. Reverse a transmitted ray and it follows the same path back.</p>
 <p>Near the axis, n₂/v − n₁/u = (n₂ − n₁)/R. In a thin lens, 1/f = (n/nₘ − 1)(1/R₁ − 1/R₂). A positive radius places the centre on the right. Zero on these sliders selects a plane of infinite radius.</p></details>
 <details><summary>Can a convex lens spread light?</summary><p>Predict the effect of matching the two indices. Try Match indices, then Immerse. In a liquid with the higher index, each bend reverses. A matched lens has zero refracting power in this model. Surface imperfections can still reveal it.</p></details></div>
 <aside>${field('incident','Ray height',s.incident,-6,6,.1)+field('angle','Incident tilt',s.angle,-35,35,1,'°')}
 ${select('material',['N-BK7','Custom index'],s.material,'Glass material')}
 ${s.material==='N-BK7'?field('wave','Wavelength',s.wave,400,700,1,'nm'):field('indexGlass','Glass index',s.indexGlass,1,2,.001,'')}
 ${field('medium','Medium index',s.medium,1,2,.001,'')+field('r1','R₁ · 0 for flat',s.r1,-50,50,.5)+field('r2','R₂ · 0 for flat',s.r2,-50,50,.5)+field('thickness','Thickness',s.thickness,1,65,1,'mm')+field('clear','Aperture',s.clear,8,132,1,'mm')}</aside></div>`
}
export function designPaint(s){
 const g=geometry(s),r=thick(g)
 $('section').innerHTML=glass({...s,geometry:g})
 if(!valid(g)){$('designData').innerHTML='';return}
 const thin=maker(g.a,g.b,g.n,g.medium)
 const marginal=trace(g,g.d*.48)
 let intercept=''
 if(marginal.dir&&Math.abs(marginal.dir[1])>1e-9){
  const [x,y]=marginal.events[1].hit
  intercept=' · marginal intercept '+distance(x-g.t/2-y*marginal.dir[0]/marginal.dir[1])+' cm'
 }
 $('designData').innerHTML=`<b>Glass ${fmt(g.n,5)} · medium ${fmt(g.medium,5)}</b><p>Thin f = ${distance(1/thin)} cm · thick effective f = ${distance(r.F)} cm</p>
 ${Number.isFinite(r.F)?`<p>From each vertex, positive rightwards<br>H₁ ${distance(r.H1)} cm · H₂ ${distance(r.H2)} cm<br>Front focus ${distance(r.front)} cm · back focus ${distance(r.back)} cm${intercept}</p>`:'Afocal · zero power'}
 <p>Compare an axial beam near the rim with the paraxial back focus. Their difference shows spherical aberration. Change wavelength in N-BK7 to investigate colour focus.</p>`
}
export function choose(s){
 s.profileNumber=Object.keys(profiles).indexOf(s.shape)
 const [r1,r2,thickness]=profiles[s.shape]
 Object.assign(s,{r1,r2,thickness})
}
