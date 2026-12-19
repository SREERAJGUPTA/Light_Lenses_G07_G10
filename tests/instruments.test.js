import test from 'node:test'
import assert from 'node:assert/strict'
import {vision,opticalPower} from '../src/physics/instruments.js'
test('reduced eye and normal adjustment',()=>{
 const s={axial:0,distant:true,pupil:4,eyePower:62,correction:-2,accommodation:0}
 assert.equal(vision(s).spot,0)
 assert.ok(vision({...s,correction:0}).error<0)
 assert.equal(vision({...s,correction:2,distant:false,near:25}).spot,0)
 const t=opticalPower({instrument:'Galilean telescope',objective:30,ocular:5})
 assert.equal(t.length,.25);assert.ok(Math.abs(t.M-6)<1e-9)
})
