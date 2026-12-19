import {btn,select,$} from './ui.js'
import {distance,fmt} from './rendering/diagram.js'
import {image} from './physics/optics.js'
import './home.css'
const icons={
 book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
 grid:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
 teach:'M2 4H22V17H2ZM12 17V22M7 22L12 18L17 22M6 13L10 9L13 12L18 7',
 arrow:'M2 12H22M16 6L22 12L16 18',
 down:'M6 9L12 15L18 9',
 rays:'M2 12H22M12 2Q6 12 12 22Q18 12 12 2M2 6H12L22 18M2 18H12L22 6',
 move:'M2 12H22M7 7L2 12L7 17M17 7L22 12L17 17',
 layer:'M2 8L12 3L22 8L12 13ZM2 12L12 17L22 12M2 16L12 21L22 16',
 open:'M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15'
}
export const icon=name=>`<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name]}"/></svg>`
export function header(logo,s){
 return `<button class="brand" data-go="home">${logo}LUMINA</button>
 <nav><button data-go="labs">Laboratories ${icon('down')}</button>
 <button data-go="workshop">Ray workshop</button>
 <button data-go="notebook">${icon('book')} Notebook</button></nav>
 <div class="fill"></div><label class="depth">${icon('layer')}${select('depth',['Discover','Foundation','Board mastery','Advanced','Olympiad'],s.depth,'Learning depth')}${icon('down')}</label>
 <button class="present" data-go="teacher" aria-label="Presentation tools">${icon('teach')}<span>Teach</span></button>`
}
export function home(){
 return `<section class="hero"><div class="room" id="bench"><span class="invitation">${icon('move')} Move the object. Find the image.</span></div>
 <div class="copy"><div class="eyeline"><i></i>Interactive optics lab</div>
 <h1>LUMINA</h1><div class="subtitle">The Optical Atelier</div>
 <p>Discover how light shapes what we see.</p>
 <div class="actions"><button data-go="lab6" class="primary">Explore the optical bench ${icon('arrow')}</button>
 <button data-go="workshop">${icon('rays')} Build a ray diagram</button></div></div>
 </section>
 <section class="instrument"><button class="live" data-go="lab6"><i></i> Live bench</button><div id="metrics"></div>
 <button class="expand" data-go="full" title="Full screen" aria-label="Full screen">${icon('open')}</button></section>`
}
export function metrics(s){
 const result=image(s.u,s.f,s.h)
 $('metrics').innerHTML=[['Lens type',s.f>0?'Biconvex':'Biconcave'],['Focal length',signed(s.f)],['Object distance',distance(-s.u)+' cm'],['Image distance',result.kind==='parallel'?'∞':signed(result.v)],['Magnification',fmt(result.m)+(result.m===null?'':' ×')]].map(([label,value])=>`<div><small>${label}</small><strong>${value}</strong></div>`).join('')
}
const signed=z=>(z>0?'+':'')+distance(z)+' cm'
