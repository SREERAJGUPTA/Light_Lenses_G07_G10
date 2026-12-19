import {trace,profile} from '../src/physics/surface.js'
import test from 'node:test'
import assert from 'node:assert/strict'
test('two spherical intersections, index matching and clipping',()=>{
 const g=profile({f:.1})
 assert.equal(trace(g,0).dir[1],0)
 assert.ok(trace(g,.02).dir[1]<0)
 assert.equal(trace(g,.09).status,'Outside aperture')
 assert.equal(trace({...g,t:.00001},0).status,'Invalid geometry')
 assert.ok(Math.abs(trace({...g,n:1},.02,.1).dir[1]-Math.sin(.1))<1e-10)
})
