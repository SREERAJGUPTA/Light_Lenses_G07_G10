import {image,footprint} from './optics.js'
// At the detector, each pupil point p translates an inverted copy by p(1−z/v).
export function projection(s){
 const {v,kind}=image(s.u,s.f,s.h)
 const D=s.aperture??.1
 const blur=footprint(v,s.screen,D)
 const m=Number.isFinite(s.u)?s.screen/s.u:0
 return {v,kind,m,blur,diameter:D,sharp:v>0&&Number.isFinite(v)&&blur<.0005}
}
export function screenPainter(T,screen){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=384
 const ctx=canvas.getContext('2d')
 const texture=new T.CanvasTexture(canvas)
 texture.colorSpace=T.SRGBColorSpace
 const mesh=new T.Mesh(new T.PlaneGeometry(.133,.141),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}))
 mesh.position.set(-.00465,.185,0);mesh.rotation.y=-Math.PI/2
 screen.add(mesh)
 const buffer=document.createElement('canvas')
 buffer.width=buffer.height=384
 const light=buffer.getContext('2d')
 let key
 return s=>{
  const hash=[s.u,s.f,s.screen,s.h,s.cover,s.aperture].join(',')
  if(key===hash)return
  key=hash
  const {v,m,blur,diameter}=projection(s)
  const count=blur<.0005?1:196
  light.clearRect(0,0,384,384)
  light.globalCompositeOperation='lighter'
  light.fillStyle='#ffffff'
  const intensity=Math.min(1,(diameter/.1)**2)
  light.globalAlpha=1/count
  for(let i=0;i<count;i++){
    const a=i*2.399963,r=Math.sqrt((i+.5)/count)*diameter/2
    const px=Math.sin(a)*r,py=Math.cos(a)*r
    if(count>1&&s.cover&&py>0)continue
    light.save()
    light.translate(192,192);light.scale(384/.133,-384/.141)
    if(count>1)light.translate(px*(1-s.screen/v),py*(1-s.screen/v))
    light.beginPath()
    if(m){
      light.scale(m,m*s.h/.06)
      ;[[-5,0],[5,0],[5,39],[16,39],[0,60],[-16,39],[-5,39]].forEach(([x,y])=>light.lineTo(x/1000,y/1000))
    }else light.arc(0,0,.0015,0,Math.PI*2)
    light.fill();light.restore()
  }
  light.globalAlpha=1;light.globalCompositeOperation='source-in'
  light.fillStyle='#dc492b';light.fillRect(0,0,384,384)
  ctx.clearRect(0,0,384,384)
  ctx.globalAlpha=intensity*(s.cover&&count===1?.5:1)*.96
  ctx.drawImage(buffer,0,0)
  texture.needsUpdate=true
 }
}
