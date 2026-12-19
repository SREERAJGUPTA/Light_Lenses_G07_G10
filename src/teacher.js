import {btn,$,modal,say} from './ui.js'
export function teaching(s){
 return `<div class="tools teaching">${[['answers','Answers'],['hide','Image'],['labels','Labels'],['foci','Foci'],['freeze','Freeze'],['pen','Pen'],['laser','Pointer'],['eraser','Eraser']].map(([a,t])=>btn(t,a,['labels','foci'].includes(a)?s[a]!==false:!!s[a])).join('')}
 ${[0,1,2].map(i=>btn('Ray '+(i+1),'mute'+i,!s.muted?.includes(i))).join('')}
 ${btn('Undo ink','unink')+btn('Clear ink','clearInk')+btn('Save step','step')+btn('←','prevStep')+btn('→','nextStep')+btn('Full screen','full')+btn('Exit teaching','teacher')}</div>`
}
export function ink(s){
 const el=$('drawing')
 if(!el||el.hidden)return
 const canvas=document.createElement('canvas')
 el.append(canvas)
 canvas.width=el.clientWidth;canvas.height=el.clientHeight
 const ctx=canvas.getContext('2d')
 canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:'+(s.pen||s.laser||s.eraser?'auto':'none')
 let drawing=false
 function paint(point){
  ctx.clearRect(0,0,canvas.width,canvas.height)
  for(const stroke of s.ink||[]){
   ctx.globalCompositeOperation=stroke.erase?'destination-out':'source-over'
   ctx.strokeStyle='#b84427';ctx.lineWidth=stroke.erase?22:3;ctx.lineCap='round'
   ctx.beginPath();for(const [x,y] of stroke.points)ctx.lineTo(x*canvas.width,y*canvas.height);ctx.stroke()
  }
  ctx.globalCompositeOperation='source-over'
  if(point&&s.laser){ctx.fillStyle='#ec372b';ctx.beginPath();ctx.arc(...point,7,0,Math.PI*2);ctx.fill()}
 }
 canvas.onpointerdown=e=>{
  e.stopPropagation();drawing=true;canvas.setPointerCapture(e.pointerId)
  if(!s.laser)(s.ink??=[]).push({erase:s.eraser,points:[]})
  canvas.onpointermove(e)
 }
 canvas.onpointermove=e=>{
  e.stopPropagation()
  if(!drawing&&!s.laser)return
  if(!s.laser)s.ink.at(-1).points.push([e.offsetX/canvas.width,e.offsetY/canvas.height])
  paint([e.offsetX,e.offsetY])
 }
 canvas.onpointerleave=()=>paint()
 canvas.onlostpointercapture=()=>drawing=false
 paint()
}
export function teachAction(a,s){
 if(a==='teacher'){
  s.teacher=!s.teacher
  if(!s.teacher)Object.assign(s,{hide:false,answers:false,labels:true,foci:true,muted:[],freeze:false,pen:false,laser:false,eraser:false})
  else if(![3,4,5,6,7].includes(s.lab)){s.lab=s.f>0?4:5;s.manual=false}
  s.view='Ray diagram'
 }
 if(['freeze','hide','answers'].includes(a))s[a]=!s[a]
 if(['foci','labels'].includes(a))s[a]=s[a]===false
 if(['pen','laser','eraser'].includes(a))for(const b of ['pen','laser','eraser'])s[b]=b===a&&!s[b]
 if(a==='clearInk')s.ink=[]
 if(a==='unink')s.ink?.pop()
 if(a.startsWith('mute')){
  const i=+a.slice(4);s.muted??=[]
  s.muted=s.muted.includes(i)?s.muted.filter(v=>v!==i):[...s.muted,i]
 }
 if(!['prevStep','nextStep','step'].includes(a))return
 const seq=JSON.parse(localStorage.getItem('sequence')||'[]')
 if(a==='step'){
  const {u,f,h,screen,rays,cover}=s
  seq.push({u,f,h,screen,rays,cover});localStorage.setItem('sequence',JSON.stringify(seq));s.step=seq.length-1
 }else if(seq.length){
  s.step=((s.step||0)+(a==='nextStep'?1:-1)+seq.length)%seq.length
  Object.assign(s,seq[s.step]);s.u??=-Infinity;s.lab=s.f>0?4:5;s.manual=false
 }else return say('Save a step first. Left and right arrows move between steps.')
 say('Step '+(s.step+1)+' of '+seq.length)
}
