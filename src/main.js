import '@fontsource-variable/newsreader'
import '@fontsource-variable/inter'
import './style.css'
import '@fontsource-variable/newsreader/wght-italic.css'
import {header,home,metrics} from './home.js'
import {views,viewsBar,panel,info} from './bench-ui.js'
import {glass} from './rendering/glass.js'
import {maths,mathPanel,graph,dragPlot,mathAction,notebook} from './math.js'
import {designer,designDefaults,designPaint,choose} from './design.js'
import {builder,trainChange,trainAction,trainPaint,trainDrag} from './train.js'
import {preset} from './physics/train.js'
import {instrumentUI,instrumentPaint,pick,instrumentDefaults} from './instruments.js'
import {assessment,respond} from './assessment.js'
import {teaching,ink,teachAction} from './teacher.js'
import {settings,offline} from './settings.js'
import {modes} from './phenomena.js'
import {lesson,pathway} from './lessons.js'
let bench
function physical(){
 const el=$('bench')
 if(!el)return
 if(s.quality==='Diagram only'){fallback();return}
 import('./rendering/bench.js').then(m=>{bench=m;return m.mount(el,s,paint,fallback)}).catch(fallback)
 function fallback(){
  if(!el.isConnected)return
  s.fallback=true
  if(s.lab===6){s.view='Ray diagram';render();return}
  if(s.lab===1){el.hidden=true;return}
  el.classList.add('fallback')
  const holder=document.createElement('div');el.replaceChildren(holder)
  function update(){holder.innerHTML=diagram(s,holder.clientWidth,holder.clientHeight);metrics(s)}
  update();dragDiagram(holder,s,update,update)
 }
}
import {$,btn,select,field,modal,say,exportSVG} from './ui.js'
import {image} from './physics/optics.js'
import {diagram,distance,fmt} from './rendering/diagram.js'
import {toolbar,workshop,dragDiagram} from './workshop.js'

import {studio,sweep,caseAction,insight,compare,record} from './studios.js'
const defaults={profileNumber:0,quality:localStorage.getItem('quality')||'Balanced',...instrumentDefaults,...designDefaults,u:-.16,f:.08,h:.054,screen:.16,pan:0,zoom:1,manual:false,lines:[],redo:[],tool:'Ray',rays:'Three',theme:'Daylight',snap:true,depth:'Foundation',lab:0,view:'Physical bench'}
const s=structuredClone(defaults)
const names=['The Optical Atelier','The nature of lenses','Inside the glass','The ray workshop','Convex lens studio','Concave lens studio','Physical optical bench','The mathematics of light','Lens engineering','Compound optics','The human eye','Optical instruments','Challenge chamber']
const logo=`<svg width="43" height="42" viewBox="0 0 48 44" fill="none" stroke="currentColor" stroke-width="1.45"><ellipse cx="20" cy="22" rx="11" ry="19"/><ellipse cx="28" cy="22" rx="11" ry="19"/><path d="M1 22h46M24 1v42" stroke-width=".9"/><circle cx="24" cy="22" r="2" fill="currentColor"/></svg>`
function render(){
 const hash=s.lab?'#lab-'+s.lab:'#home'
 if(location.hash!==hash)history.replaceState(null,'',hash)

 const physicalView=s.lab===6&&[views[0],views[2]].includes(s.view),inside=s.lab===6&&s.view===views[3]
 const isStudio=[4,5].includes(s.lab)
 $('top').innerHTML=header(logo,s)
 document.body.classList.toggle('teacher',!!s.teacher)
 if(s.returnQuestion&&s.lab!==12)$('top').insertAdjacentHTML('beforeend',btn('Resume','lab12',true))
 $('app').className=s.lab?'':'landing'
 if(s.lab===12){
  $('app').innerHTML=`<div class="bar intro"><h1>${names[12]}</h1></div>`+assessment(s)
  return
 }
 if([10,11].includes(s.lab)){
  $('app').innerHTML=`<div class="bar intro"><h1>${names[s.lab]}</h1>${s.lab!==12?btn("Investigate","guide"):""}${btn('Reset','reset')}</div>`+instrumentUI(s)
  return paint()
 }
 if(s.lab===9){
  if(!s.optics)Object.assign(s,preset('Virtual object'))
  $('app').innerHTML=`<div class="bar intro"><h1>${names[9]}</h1>${btn('Investigate','guide')}${btn('Reset','reset')}</div>`+builder(s)
  paint();trainDrag(s,render);return
 }
 if([1,2,8].includes(s.lab)){
  $('app').innerHTML=`<div class="bar intro"><h1>${names[s.lab]}</h1>${s.lab!==12?btn("Investigate","guide"):""}${btn('Reset','reset')}</div>`+designer(s)
  if(s.lab===1)physical()
  return paint()
 }
 if(s.lab===0){$('app').innerHTML=home();physical();return paint()}
 $('app').innerHTML=`<div class="bar intro"><h1>${names[s.lab]}</h1>${s.lab!==12?btn("Investigate","guide"):""}<div class="fill"></div>${btn("Export","export")}${btn(s.manual?'Show solution':'Draw rays','manual')}</div>
 ${s.teacher?teaching(s):''}${s.lab===6?viewsBar(s):''}${isStudio?studio(s):""}<section class="workspace"><div class="paper ${physicalView?'has-stage':''} ${s.view===views[2]?'split':''}">${physicalView?'<div class="room" id="bench"></div>':''}<div class="bar" ${physicalView&&s.view===views[0]||inside?'hidden':''}>${s.manual?toolbar(s):select('rays',['Three','Two','Bundle','Extended','Custom','None'],s.rays,'Ray selection')}
 <div class="tools">${btn('−','out',false,'Zoom out')}${btn('Fit','fit')}${btn('+','in',false,'Zoom in')}</div></div>
 <div ${physicalView&&s.view===views[0]?'hidden':''} id="drawing" tabindex="0" aria-label="Ray diagram. Left and right move object."></div><div id="readout"></div>${s.lab===7?mathPanel(s):""}</div>
 <aside><div class="kicker">Instrument settings</div>
 ${s.lab===6?inside?field('incident','Ray height',s.incident??2,-6,6,.1)+field('angle','Incident tilt',s.angle||0,-35,35,1,'°')+'<p>Angles are measured from each local normal. Glass index 1.50 in air. The surface model includes thickness, so its focus can differ from the ideal thin lens.</p>':panel(s):''}
 ${field('object','Object distance',Number.isFinite(s.u)?-100*s.u:120,.5,120,.1)}
 ${field('focal','Focal length |f|',100*Math.abs(s.f),4,35,.1)}
 ${field('height','Object height',100*s.h,1,8,.1)}
 <div class="tools">${btn('Convex','positive',s.f>0)}${btn('Concave','negative',s.f<0)}</div>
 ${isStudio?`<p><strong>What happens at the focus?</strong></p><p id="insight"></p>`:""}<p id="lesson"></p>
 ${!s.manual&&!inside&&(!physicalView||s.view===views[2])?modes(s):''}
 ${select('theme',['Daylight','Dark','Textbook','Accessible'],s.theme,'Diagram palette')}${btn('Snap','snap',s.snap)}${btn('Reset','reset')}</aside></section>`
 if(physicalView)physical()
 if(s.lab===7)dragPlot(s,paint)
 if(s.freeze)document.querySelectorAll('aside input').forEach(el=>el.disabled=true)
 if(!inside)dragDiagram($('drawing'),s,paint,render)
 $('drawing').onkeydown=e=>{
  if(!s.teacher&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();change('object',Math.min(120,Math.max(.5,-100*s.u+(e.key==='ArrowLeft'?.1:-.1))));paint()}
 }
 paint()
}
function paint(t){
 if($('instrument'))return instrumentPaint(s)
 if($('train'))return trainPaint(s)
 if($('section')){if(s.lab===1)bench?.drawBench();return designPaint(s)}
 if($('bench'))bench?.drawBench()
 if($('metrics'))metrics(s)
 const el=$('drawing')
 if(!el)return
 if(s.lab===6)info(s)
 $('readout').hidden=!!s.answers
 if($('calc')){$('calc').hidden=!!s.answers;$('calc').innerHTML=maths(s);$('graph').innerHTML=graph(s)}
 if(!el.hidden)el.innerHTML=s.lab===6&&s.view===views[3]?glass(s):diagram(s,el.clientWidth,el.clientHeight,false,t)
 const r=image(s.u,s.f,s.h)
 if($('lesson'))$('lesson').textContent=lesson(s)
 if($('insight'))$('insight').textContent=insight(s)
 if(document.activeElement?.dataset.key!=='object')document.querySelectorAll('[data-key="object"]').forEach(n=>n.value=Number.isFinite(s.u)?+(-100*s.u).toFixed(3):n.type==='range'?120:'')
 if(s.paused&&el.firstChild?.pauseAnimations)el.firstChild.pauseAnimations()
 if(s.teacher)ink(s)
 $('readout').innerHTML=s.manual?'Draw from B to the lens, then continue each ray. Use Check for feedback.':`<b>${r.kind==='parallel'?'Parallel output':r.kind+' · '+r.orientation+' · '+r.size}</b> <span>u ${distance(s.u)} cm</span> <span>v ${distance(r.v)} cm</span> <span>m ${fmt(r.m)}</span>`
}
function change(key,val){
 if(key==='arbitrary')s.hit=val/100
 if(key==='depth'){defaults.depth=val;s.question=0;localStorage.setItem('depth',val)}
 if(key==='quality'){defaults.quality=val;localStorage.setItem('quality',val);$('dialog').close()}
 if(key==='layout'||key.startsWith('part-'))return trainChange(s,key,val)
 if(key==='detector'){s.screen=val/100;return}
 if(key==='diameter'){s.aperture=val/100;return}
 if(['object','focal','height'].includes(key)){
  s.lines=[];s.redo=[]
  if(key==='object')s.u=-val/100
  if(key==='focal')s.f=Math.sign(s.f)*val/100
  if(key==='height')s.h=val/100
 }else s[key]=val
 if(['condition','instrument'].includes(key))pick(s,key)
 if(key==='shape')choose(s)
 if(key==='medium')s.matched=false
}
document.oninput=e=>{
 const el=e.target,key=el.dataset.key
 s.play=false
 if(!key||el.tagName!=='INPUT'||!el.value||el.validity.rangeOverflow||el.validity.rangeUnderflow)return
 change(key,+el.value)
 document.querySelectorAll('[data-key="'+key+'"]').forEach(n=>{if(n!==el)n.value=el.value})
 paint()
}
document.onchange=e=>{
 const el=e.target
 if(!el.dataset.key)return
 if(el.tagName==='SELECT')change(el.dataset.key,el.value)
 if(el.type==='number'&&(!el.value||el.validity.rangeOverflow||el.validity.rangeUnderflow))say('Enter a value between '+el.min+' and '+el.max)
 render()
}
function go(a){
 const playing=s.play
 s.play=false
 if(a==='close')return $('dialog').close()
 if(a==='full')return document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
 if(a==='guide')return modal('Make a prediction',pathway(s))
 if(a==='settings')return settings(s)
 if(a==='cache'){if(navigator.serviceWorker?.controller)navigator.serviceWorker.controller.postMessage('install3d');else say('Open the production build online first.');$('dialog').close();return}
 if(a==='teacher'||s.teacher)teachAction(a,s)
 if(s.teacher&&s.freeze&&['play','next','back','focus','positive','negative'].includes(a))return say('Unfreeze the demonstration to change it.')
 if(a==='misconceptions'){s.misconceptions=!s.misconceptions;s.question=0}
 if(a==='advance')s.question=(s.question||0)+1
 if(['Yes','No','answer','clue','investigate','reveal'].includes(a))return respond(s,a,go)
 if(a==='depth')return modal('Learning depth',select('depth',['Discover','Foundation','Board mastery','Advanced','Olympiad'],s.depth))
 if(a==='notebook'||a.startsWith('delete')||a==='csv')return notebook(a)
 if(a==='printsheet')return print()
 if(['solver','calculate','derive'].includes(a))return mathAction(a,s)
 if(a==='normal')mathAction(a,s)
 if(a==='workshop')a='lab3'
 if(a==='labs')return modal('Laboratories','<div class="labs">'+names.slice(1).map((n,i)=>btn(String(i+1).padStart(2,'0')+'　'+n,'lab'+(i+1))).join('')+'</div>'+btn('Notebook','notebook')+btn('Learning depth','depth')+btn('Settings','settings'))
 if(a==='export'&&$('drawing')?.hidden){s.view=views[1];render()}
 if(a==='export'&&!$('drawing'))go('lab3')
 if(a==='export')return modal('Export diagram',btn('Vector SVG','svg')+btn('Image PNG','png')+btn('Print','print'))
 $('dialog').close()
 if(['svg','png'].includes(a))return exportSVG($('drawing').firstChild,a==='png')
 if(a==='print')return print()
 if(a==='view1'&&s.view===views[0]&&$('bench')?.dataset.loaded&&bench)return bench.toDiagram(()=>{s.view=views[1];s.manual=false;render()})
 if(a.startsWith('view')){s.view=views[+a.slice(4)];s.manual=false}
 if(['matched','fan'].includes(a))s[a]=!s[a]
 if(a==='immerse'){s.matched=false;s.medium=1.65}
 if(s.lab===9)trainAction(s,a)
 if(['distant','nearView'].includes(a))s[a]=!s[a]
 if(a==='cover')s.cover=!s.cover
 if(a==='focus'){
  const v=image(s.u,s.f).v
  if(v>=.052&&v<=1.2)s.screen=v
  else say(v<0?'A virtual image cannot be projected.':'No focus within screen travel.')
 }
 if(a==='compare')return compare(s)
 if(a==='save')return record(s)
 if(a==='play'&&!playing){s.play=true;if(s.u>=-.011)s.u=-3.2*Math.abs(s.f);sweep(s,paint,render)}
 caseAction(a,s)
 if(/^lab/.test(a)){
  s.view=views[0]
  s.lab=+a.slice(3);s.fan=s.lab===1;s.manual=s.lab===3;s.lines=[];s.redo=[]
  if([4,5].includes(s.lab))s.f=Math.abs(s.f)*(s.lab===4?1:-1)
 }
 if(a==='manual'){
  s.manual=!s.manual
  if(s.manual&&s.lab===6&&s.view!==views[2])s.view=views[1]
 }
 if(a==='paused'){
  s.paused=!s.paused
  const svg=$('drawing').firstChild
  if(s.paused)svg.pauseAnimations();else svg.unpauseAnimations()
  document.querySelector('[data-go=paused]').textContent=s.paused?'Play':'Pause';return
 }
 if(a==='positive'||a==='negative'){s.f=Math.abs(s.f)*(a==='positive'?1:-1);if([4,5].includes(s.lab))s.lab=s.f>0?4:5;s.lines=[];s.redo=[]}
 if(a==='snap')s.snap=!s.snap

 if(a==='reset'){
   const restore={lab:s.lab,f:s.lab===5?-.1:.1,manual:s.lab===3,depth:s.depth}
   for(const key in s)delete s[key]
   Object.assign(s,structuredClone(defaults),restore)
 }
 if(a==='home'){for(const key in s)delete s[key];Object.assign(s,structuredClone(defaults))}
 if(a==='out')s.zoom=Math.max(.35,s.zoom/1.25)
 if(a==='in')s.zoom=Math.min(6,s.zoom*1.25)
 if(a==='fit'){s.zoom=1;s.pan=0}
 if(['Check','Hint','Undo','Redo','Clear'].includes(a))workshop(a,s,$('drawing').clientWidth,$('drawing').clientHeight)
 render()
}
document.onclick=e=>{const a=e.target.closest('[data-go]')?.dataset.go;if(a)go(a)}
document.onkeydown=e=>{
 if(!s.teacher||e.target.matches('input,select,textarea,[contenteditable]')||$('dialog').open)return
 const a={ArrowLeft:'prevStep',ArrowRight:'nextStep',i:'hide',l:'labels',f:'freeze',p:'pen',Escape:'teacher'}[e.key]
 if(a){e.preventDefault();go(a)}
}
window.onresize=()=>{if($('bench')?.classList.contains('fallback'))render();else paint()}
offline()
s.depth=defaults.depth=localStorage.getItem('depth')||s.depth
const initial=location.hash.match(/^#lab-([1-9]|1[0-2])$/)
if(initial)go('lab'+initial[1]);else render()
