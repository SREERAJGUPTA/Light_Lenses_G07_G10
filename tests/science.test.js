import test from 'node:test'
import assert from 'node:assert/strict'
import {cm,image,system,snell,maker,footprint,ray} from '../src/physics/optics.js'
const approx=(a,b)=>assert.ok(a===b||Math.abs(a-b)<1e-7,a+' ≠ '+b)
for(const [i,[f,u,v,m,kind]] of [[10,-30,15,-.5,'real'],[10,-20,20,-1,'real'],[10,-15,30,-2,'real'],[10,-10,Infinity,null,'parallel'],[10,-5,-10,2,'virtual'],[-10,-20,-20/3,1/3,'virtual'],[-10,5,10,2,'real']].entries())test('§31 '+(i+1),()=>{
 const r=image(cm(u),cm(f));approx(r.v,cm(v));approx(r.m,m);assert.equal(r.kind,kind)
 if(i===3)return assert.equal(r.hi,null)
 assert.equal(r.orientation,m<0?'inverted':'erect')
 assert.equal(r.size,Math.abs(m)===1?'equal size':Math.abs(m)>1?'magnified':'diminished')
 for(const y of [-.03,0,.05])approx(y+ray(cm(u),.04,cm(f),y).out*r.v,r.hi)
})
const pair=(f,d=0)=>system([{x:0,f:.1},{x:d,f}],-.3)
const rad=Math.PI/180
for(const [i,fn] of [
 ()=>approx(1/cm(20),5),()=>approx(1/cm(-25),-4),
 ()=>{approx(pair(.2).F,1/15);approx(pair(.2).p,15)},
 ()=>{approx(pair(-.1).F,Infinity);approx(pair(-.1).p,0)},
 ()=>approx(pair(.2,.05).F,.08),()=>approx(pair(.2,.3).F,Infinity),
 ()=>{const r=pair(.1,.3);approx(r.stages[0].v,.15);approx(r.stages[1].u,-.15);approx(r.global,.6);approx(r.v,.3);approx(r.m,1)},
 ()=>{const r=pair(-.1,.1);approx(r.stages[0].v,.15);approx(r.stages[1].u,.05);approx(r.v,.1);approx(r.global,.2)},
 ()=>approx(1/maker(.2,-.2,1.5),.2),()=>approx(maker(.2,-.2,1.5,1.5),0),
 ()=>approx(snell(0,1,1.5),0),()=>approx(snell(30*rad,1,1.5),Math.asin(1/3)),
 ()=>assert.equal(snell(50*rad,1.5,1),null)
].entries())test('§31 '+(i+8),fn)
test('limits and defocus',()=>{
 approx(image(-Infinity,.1).v,.1);approx(image(-1e-8,.1).m,1.0000001)
 assert.ok(image(-.1000001,.1).v>1000&&image(-.0999999,.1).v< -1000)
 approx(footprint(.1,.1,.06),0);assert.ok(footprint(-.1,.1,.06)>.06)
 approx(maker(Infinity,-.2,1.5),2.5)
 assert.equal(image(0,.1).kind,'invalid')
})
test('matrix agrees with successive imaging across orders and collimation',()=>{
 for(const fs of [[.1,.2,-.1],[-.1,.2,.1],[.3,-.2,.5]]){
  const r=system(fs.map((f,i)=>({f,x:i*.08})),-.3)
  approx(r.v,r.stages.at(-1).v)
 }
 approx(snell(snell(.3,1,1.5),1.5,1),.3)
})
