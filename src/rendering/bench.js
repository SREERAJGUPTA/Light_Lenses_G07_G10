import {screenPainter} from '../physics/projection.js'
import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
const url=import.meta.env.BASE_URL
const vertexShader=`
varying vec3 N;
varying vec3 V;
void main(){
 vec4 p=modelViewMatrix*vec4(position,1.);
 N=normalize(normalMatrix*normal);
 V=-p.xyz;
 gl_Position=projectionMatrix*p;
}`
const fragmentShader=`
varying vec3 N;
varying vec3 V;
uniform vec2 resolution;
uniform vec2 crop;
uniform sampler2D room;
uniform float power;
void main(){
 vec3 n=normalize(N);
 vec3 v=normalize(V);
 vec3 refl=reflect(-v,n);
 float edge=1.-max(0.,dot(n,v));
 vec2 uv=gl_FragCoord.xy/resolution;
 vec2 q=.5+(uv-.5)*crop;
 vec2 d=n.xy+vec2(.68,-.18);
 vec2 bent=q-d*vec2(.58,.85)*power;
 vec3 c=texture2D(room,bent).rgb;
 c=mix(c,c*vec3(.3,.79,.91),.55);
 c=mix(c,vec3(.015,.15,.19),.24*smoothstep(.055,.55,edge));
 c=mix(c,vec3(.018,.13,.15),smoothstep(.37,.87,edge)*.85);
 vec2 r=refl.xy;
 float bar=smoothstep(.93,1.,cos(24.*r.x-3.*r.y));
 float window=1.-smoothstep(.0,.06,abs(r.y-.5+.17*r.x)-.17);
 c+=vec3(.48,.69,.81)*window*(.2+.72*bar);
 c+=vec3(.8,.94,1.)*pow(max(0.,dot(refl,normalize(vec3(-.78,.6,.08)))),38.);
 c+=vec3(.63,.89,1.)*smoothstep(.7,.88,edge);
 c+=vec3(.08,.14,.18)*pow(max(0.,dot(refl,normalize(vec3(-.64,-.8,.1)))),25.);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`
let api,pending
export async function mount(el,s,paint,fail){
 if(!el)return
 try{
  pending??=create()
  api=await pending
  if(el.isConnected)api.attach(el,s,paint)
 }catch(e){console.warn(e);if(el.isConnected)fail()}
}
export function toDiagram(done){
 if(!api||matchMedia('(prefers-reduced-motion: reduce)').matches)return done()
 api.flatten(done)
}
export function drawBench(){api?.draw()}
async function create(){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})
 const canvas=renderer.domElement
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(25,1,.005,8)
 const pm=new T.PMREMGenerator(renderer),room=new RoomEnvironment()
 scene.environment=pm.fromScene(room,.04).texture
 scene.environmentIntensity=1.15
 pm.dispose();room.dispose()
 const key=new T.DirectionalLight(0xfff4dd,1.7)
 key.position.set(-.5,1,-.5)
 key.castShadow=true;key.shadow.mapSize.set(1024,1024)
 Object.assign(key.shadow.camera,{left:-.55,right:.55,top:.55,bottom:-.55,near:.05,far:3})
 key.shadow.normalBias=.0006;key.shadow.radius=5
 scene.add(key,new T.HemisphereLight(0xfffffa,0xa59889,.7))
 const floor=new T.Mesh(new T.PlaneGeometry(5,5),new T.ShadowMaterial({opacity:.135}))
 floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor)
 // Broad studio reflectors create alternating soft and hard highlights in the metal.
 const strip=document.createElement('canvas');strip.width=1024;strip.height=512
 const painter=strip.getContext('2d')
 const gradient=painter.createLinearGradient(0,0,0,512)
 for(const [v,c] of [[0,'#e4e3df'],[.32,'#fffef8'],[.45,'#c4bfba'],[.5,'#433d39'],[.54,'#201f1f'],[.6,'#f9f2e5'],[1,'#fffdf3']])gradient.addColorStop(v,c)
 painter.fillStyle=gradient;painter.fillRect(0,0,1024,512)
 for(const [x,w,c] of [[20,68,'#302f31'],[90,90,'white'],[250,50,'#302f31'],[440,40,'#433d39'],[515,32,'white'],[610,130,'#23221f'],[810,80,'#524d48'],[930,50,'white']]){
   painter.fillStyle=c;painter.fillRect(x,80,w,320)
 }
 const map=new T.CanvasTexture(strip);map.mapping=T.EquirectangularReflectionMapping;map.colorSpace=T.SRGBColorSpace
 const env=await new T.TextureLoader().loadAsync(url+'atelier.webp')
 env.colorSpace=T.SRGBColorSpace;env.wrapS=env.wrapT=T.MirroredRepeatWrapping
 const model=(await new GLTFLoader().loadAsync(url+'bench.glb')).scene
 scene.add(model)
 const get=n=>model.getObjectByName(n)
 const projectScreen=screenPainter(T,get('Screen'))
 const uniforms={room:{value:env},power:{value:1},resolution:{value:new T.Vector2()},crop:{value:new T.Vector2()}}
 const optical=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms})
 model.traverse(o=>{
  if(!o.isMesh)return
  o.castShadow=true
  if(o.material.name==='Crystal'){o.material=optical;o.castShadow=false}
  if(o.material.metalness>.6){o.material.envMap=map;o.material.envMapIntensity=1.3}
  if(o.material.name==='Champagne'){o.material.roughness=.175;o.material.color.set('#e0bc88')}
  if(o.material.name==='Vermilion'){o.material.emissive.set('#eb3210');o.material.emissiveIntensity=.48}
 })
 // Soft contact shadows under the bed and each levelling foot.
 const stamp=document.createElement('canvas');stamp.width=stamp.height=128
 const ctx=stamp.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#1e1005');g.addColorStop(.52,'#251a0d85');g.addColorStop(1,'#21190900')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 const tex=new T.CanvasTexture(stamp)
 function shadow(x,z,w,h,opacity){
  const plane=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,opacity,depthWrite:false}))
  plane.rotation.x=-Math.PI/2;plane.position.set(x,.0001,z);get('Rail').add(plane)
 }
 shadow(0,0,.76,.145,.36)
 for(const x of [-.245,.245])for(const z of [-.03,.03])shadow(x,z,.095,.062,.63)
 let host,s,paint,drag,angle=0,elevation=0,wide,home,flattening=0,transition=0,lastHome=false
 const profileNames=['Biconvex','PlanoConvex','PositiveMeniscus','Biconcave','PlanoConcave','NegativeMeniscus']
 const vec=(x,y,z=0)=>new T.Vector3(x,y,z)
 function project(x,y=.185){
   const p=vec(x,y).project(camera)
   return [(p.x+1)*host.clientWidth/2,(1-p.y)*host.clientHeight/2]
 }
 function draw(){
  if(!host?.isConnected||document.hidden)return
  const w=host.clientWidth,h=host.clientHeight
  if(!w||!h)return
  home=s.lab===0;wide=w>=820
  const gallery=s.lab===1
  for(const o of model.children)o.visible=!gallery||o.name==='Optics'
  floor.visible=!gallery
  const f=flattening
  camera.fov=25-23*f
  camera.far=100
  const obj=Number.isFinite(s.u)?s.u:-.24,end=s.screen
  const left=Math.min(-.22,(drag&&Number.isFinite(drag.u)?drag.u:obj)-.041),right=Math.max(.22,(drag?drag.end:end)+.041)
  const span=right-left,mid=(left+right)/2
  get('Rail').scale.x=span/.56;get('Rail').position.x=mid
  get('Source').position.x=obj;get('Source').visible=!gallery&&Number.isFinite(s.u)
  get('Arrow').scale.y=s.h/.06;get('Screen').position.x=end
  projectScreen(s)
  get('Cover').visible=!gallery&&!!s.cover
  for(const o of get('Optics').children)o.visible=o.name===(gallery?profileNames[s.profileNumber]:s.f>0?'Biconvex':'Biconcave')
  uniforms.power.value=(gallery?s.profileNumber<3:s.f>0)?1:-.62
  const side=((home||gallery?.77:.54)+angle)*(1-f),up=(.245+elevation)*(1-f)
  const size=gallery?Math.max(.185,.185*h/w):Math.max(home?.399:.418,span*Math.sin(up)*.75+.26,(span*Math.cos(side)+.165)*h/(w*(home&&wide?.65:.95)))
  const dist=size/(2*Math.tan(camera.fov*Math.PI/360))
  const center=gallery?vec(0,.185):vec(mid,.133+.052*f,0)
  camera.position.set(-Math.sin(side)*Math.cos(up),Math.sin(up),Math.cos(side)*Math.cos(up)).multiplyScalar(dist).add(center)
  camera.lookAt(center);camera.aspect=w/h
  camera.setViewOffset(w,h,home&&wide?-w*.175:0,home&&wide?h*.051:0,w,h)
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
  if(canvas.width!==Math.floor(w*renderer.getPixelRatio())||canvas.height!==Math.floor(h*renderer.getPixelRatio()))renderer.setSize(w,h,false)
  const aspect=w/h/(1672/941)
  uniforms.crop.value.set(Math.min(aspect,1),Math.min(1/aspect,1))
  renderer.getDrawingBufferSize(uniforms.resolution.value)
  renderer.render(scene,camera)
  const [x,y]=project(obj,.185+s.h)
  host.style.setProperty('--object-x',x+'px');host.style.setProperty('--object-y',y+'px')
  host.dataset.loaded='yes'
 }
 const raycaster=new T.Raycaster()
 function target(e){
  const {left,top,width,height}=canvas.getBoundingClientRect()
  raycaster.setFromCamera({x:(e.clientX-left)*2/width-1,y:1-(e.clientY-top)*2/height},camera)
  return raycaster.intersectObjects([get('Source'),get('Screen'),get('Mount'),get('Optics')],true)[0]?.object.parent.name
 }
 canvas.onpointerdown=e=>{
  if(s.freeze||drag)return
  const name=s.lab===1?null:target(e)
  if(!name&&home)return
  if(!Number.isFinite(s.u)&&name==='Mount')return
  drag={name,x:e.clientX,y:e.clientY,u:s.u,end:s.screen,angle,elevation}
  canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing'
 }
 canvas.onpointermove=e=>{
  if(!drag){if(e.pointerType==='mouse')canvas.style.cursor=target(e)?'grab':home?'default':'move';return}
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!drag.name){
    angle=s.lab===1?drag.angle+dx*.012:T.MathUtils.clamp(drag.angle+dx*.003,-.68,.42)
    elevation=s.lab===1?T.MathUtils.clamp(drag.elevation+dy*.008,-1.6,1.14):T.MathUtils.clamp(drag.elevation+dy*.002,-.2,.52)
  }else{
   const z=drag.name==='Source'?drag.u:drag.name==='Screen'?drag.end:0
   const [x1,y1]=project(z),[x2,y2]=project(z+.001)
   const d=.001*(dx*(x2-x1)+dy*(y2-y1))/((x2-x1)**2+(y2-y1)**2)
   if(drag.name==='Source')s.u=T.MathUtils.clamp(drag.u+d,-1.2,-.052)
   else if(drag.name==='Screen')s.screen=T.MathUtils.clamp(drag.end+d,.052,1.2)
   else {const shift=T.MathUtils.clamp(d,drag.u+.052,drag.end-.052);s.u=drag.u-shift;s.screen=drag.end-shift}
  }
  if(s.lab===1)draw();else paint()
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=null;canvas.style.cursor='grab';draw()}
 canvas.addEventListener('webglcontextrestored',draw)
 document.addEventListener('visibilitychange',draw)
 return {draw,flatten(done){
   const start=performance.now(),token=++transition
   function step(now){
    if(token!==transition||!host?.isConnected)return
    const p=Math.min(1,(now-start)/580)
    flattening=p*p*(3-2*p)
    draw()
    if(p<1)requestAnimationFrame(step)
    else{flattening=0;done()}
   }
   requestAnimationFrame(step)
 },attach(el,state,refresh){
  transition++;flattening=0
  if(s?.lab!==1&&state.lab===1||state.lab!==1&&host?.classList.contains('gallery-stage'))angle=elevation=0
  host=el;s=state;paint=refresh
  const ratio=state.quality==='High'?2:state.quality==='Lightweight'?1:1.5
  renderer.setPixelRatio(Math.min(devicePixelRatio,ratio))
  renderer.shadowMap.enabled=state.quality!=='Lightweight'
  if(s.lab===0){angle=0;elevation=0}
  el.prepend(canvas);draw()
 }}
}
