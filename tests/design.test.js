import {thick,bk7,geometry,profiles} from '../src/physics/design.js'
import {trace,valid} from '../src/physics/surface.js'
import test from 'node:test'
import assert from 'node:assert/strict'
test('N-BK7 d line, index matching and inversion',()=>{
 assert.ok(Math.abs(bk7(587.56)-1.5168)<.00001)
 const g={a:.2,b:-.2,t:.02,n:1.5,medium:1.5}
 assert.equal(thick(g).F,Infinity)
 assert.ok(thick({...g,medium:1.7}).F<0)
})
test('paraxial back focus agrees with actual surface trace for all profiles',()=>{
 for(const [r1,r2,thickness] of Object.values(profiles)){
  const g=geometry({r1,r2,thickness,clear:100,indexGlass:1.5,medium:1})
  assert.ok(valid(g))
  const r=trace(g,.00001),[x,y]=r.events.at(-1).hit
  assert.ok(Math.abs(x-g.t/2-y*r.dir[0]/r.dir[1]-thick(g).back)<1e-6)
 }
})
