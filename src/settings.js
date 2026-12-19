import {select,btn,modal,say} from './ui.js'
export function settings(s){
 modal('Atelier settings',`<p>Rendering quality</p>${select('quality',['High','Balanced','Lightweight','Diagram only'],s.quality,'Rendering quality')}
 <p>Diagram only works without WebGL. The 2D laboratories are available offline after a full production visit.</p>
 ${btn('Keep 3D assets offline','cache')}
 <p>Teaching shortcuts</p><p>Use ← and → for saved steps, I for the image, L for labels, F to freeze dragging and P for pen. Escape leaves teaching mode.</p>`)
}
export function offline(){
 if(import.meta.env.PROD&&'serviceWorker' in navigator){
  navigator.serviceWorker.register('./sw.js').catch(()=>say('Offline installation unavailable.'))
  navigator.serviceWorker.onmessage=e=>say(e.data==='ready3d'?'3D collection available offline.':'Unable to store 3D collection.')
 }
}
