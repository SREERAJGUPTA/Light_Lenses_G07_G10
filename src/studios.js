import {btn,modal,say,$} from './ui.js'
import {diagram,fmt,distance} from './rendering/diagram.js'
import {image} from './physics/optics.js'
const cases=['Infinity','Beyond 2F','At 2F','F to 2F','At F','Inside F']
const ratios=[Infinity,3,2,1.5,1,.5]
export function studio(s){
 return `<div class="bar strip"><div class="tools">${(s.f>0?cases:['Infinity','Finite object']).map((name,i)=>btn(name,'case'+i,-s.u===ratios[i]*Math.abs(s.f))).join('')}</div>
 <div class="tools">${btn('‹','back',false,'Step back')+btn(s.play?'Pause':'Play','play')+btn('›','next',false,'Step forward')+btn('Slow','slow',s.slow)+btn('Lock scale','lock',s.lock)+btn('Compare','compare')+btn('Save','save')}</div></div>`
}
export function insight(s){
 const r=image(s.u,s.f,s.h)
 if(!Number.isFinite(s.u))return 'Parallel rays from an axial point meet at F₂ or appear to originate there. A distant extended scene gives a tiny '+(s.f>0?'inverted':'erect')+' image.'
 if(s.f<0)return 'The outgoing rays spread apart. Follow their dashed extensions to see where the image appears. Bring the object closer and watch the image grow towards the original size.'
 if(r.kind==='parallel')return 'Each point sends out a parallel bundle after the lens. No finite screen catches a sharp image.'
 if(s.u> -s.f)return 'The rays spread apart after the lens. Their backward extensions meet behind the object. An eye can focus the rays, but a bare screen cannot.'
 return 'As the object approaches F₁, the rays meet farther away. Watch the image grow until the rays become parallel.'
}
export function compare(s){
 const mini=(f,u,label,i)=>`<button data-go="${i==null?'swap':'case'+i}">${diagram({...s,f,u,pan:0,zoom:1,lock:false,rays:'Two'},290,152,true)}${label}</button>`
 modal('Compare images',`<div class="gallery">${s.f>0?cases.map((name,i)=>mini(s.f,-ratios[i]*s.f,name,i)).join(''):''}${mini(-s.f,s.u,'Switch to '+(s.f<0?'convex':'concave'))}${mini(s.f,s.u,'Current position',9)}</div>`)
}
export function record(s){
 const rows=JSON.parse(localStorage.getItem('trials')||'[]')
 rows.push({u:distance(s.u),f:distance(s.f),screen:distance(s.screen),h:distance(s.h),hi:distance(image(s.u,s.f,s.h).hi),m:fmt(image(s.u,s.f).m,4),v:distance(image(s.u,s.f).v),note:''})
 localStorage.setItem('trials',JSON.stringify(rows))
 say('Observation '+rows.length+' saved on this device.')
}
export function sweep(s,paint,render){
 let last=performance.now()
 function update(now){
  if(!s.play)return
  const d=Math.min(.05,(now-last)/1000)*Math.abs(s.f)*(s.slow?.085:.42)
  last=now
  if(!Number.isFinite(s.u))s.u=-3.2*Math.abs(s.f)
  const before=s.u
  if(!s.dwell||now>s.dwell)s.u+=d
  if(before< -s.f&&s.u>=-s.f){s.u=-s.f;s.dwell=now+850}
  if(s.u>=-.01){s.u=-.01;s.play=false;return render()}
  paint();requestAnimationFrame(update)
 }
 requestAnimationFrame(update)
}
export function caseAction(a,s){
 const f=Math.abs(s.f)
 if(a.startsWith('case')&&a!=='case9')s.u=-ratios[+a.slice(4)]*f
 if(a==='swap'){s.f=-s.f;s.lab=s.f>0?4:5}
 if(a==='back'||a==='next')s.u=Math.min(-.005,Math.max(-1.2,(Number.isFinite(s.u)?s.u:-3*f)+(a==='back'?-1:1)*f/20))
 if(['lock','slow'].includes(a))s[a]=!s[a]
}
