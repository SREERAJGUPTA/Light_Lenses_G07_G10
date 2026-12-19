import {btn,field,$} from './ui.js'
import {projection} from './physics/projection.js'
import {fmt} from './rendering/diagram.js'
export const views=['Physical bench','Ray diagram','Split view','Inside the glass']
export const viewsBar=s=>`<div class="tools views">${views.map((v,i)=>btn(v,'view'+i,s.view===v)).join('')}</div>`
export function panel(s){
 return `${field('detector','Screen distance',s.screen*100,5.2,120,.1)}
 ${field('diameter','Clear aperture',100*(s.aperture??.1),1,12,.1)}
 <div class="tools">${btn('Cover half','cover',s.cover)}${btn('Find focus','focus')+btn('Save','save')}</div>
 <p id="spot"></p>`
}
export function info(s){
 const r=projection(s)
 if($('spot'))$('spot').textContent=(r.sharp?'In focus':r.kind==='virtual'?'Virtual image · no screen focus':r.kind==='parallel'?'Parallel output':'Out of focus')+' · '+fmt(1000*r.blur,2)+' mm blur diameter'
 if(document.activeElement?.tagName!=='INPUT'){
  for(const [name,v] of [['detector',s.screen],['object',-s.u]])document.querySelectorAll('[data-key="'+name+'"]').forEach(el=>el.value=+(v*100).toFixed(2))
 }
}
