import test from 'node:test'
import assert from 'node:assert/strict'
import {projection} from '../src/physics/projection.js'
test('projection responds to aperture and never focuses a virtual image',()=>{
 const s={f:.08,u:-.16,screen:.16,h:.04}
 assert.ok(projection(s).sharp)
 s.screen=.08
 assert.equal(projection(s).blur,.05)
 s.aperture=.05;assert.equal(projection(s).blur,.025)
 s.u=-.08;assert.equal(projection(s).blur,.05)
 s.u=-.04;assert.equal(projection(s).sharp,false);assert.ok(projection(s).blur>.05)
})
