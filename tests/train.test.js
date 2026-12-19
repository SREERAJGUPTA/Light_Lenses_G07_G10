import test from 'node:test'
import assert from 'node:assert/strict'
import {layouts,preset,train} from '../src/physics/train.js'
test('every layout has consistent propagated ray heights',()=>{
 for(const name of Object.keys(layouts)){
  const r=train(preset(name))
  for(const {path,blocked,slope} of r.paths){
   if(blocked)continue
   if(!isFinite(r.v))assert.ok(Math.abs(slope-r.paths.find(p=>!p.blocked).slope)<1e-8,name)
   else assert.ok(Math.abs(path.at(-1)[1]+r.v*slope-.018*r.m)<1e-8,name)
  }
 }
})
test('clipping terminates at the second aperture',()=>{
 const s=preset('Virtual object');s.optics[1].d=.005
 assert.ok(train(s).paths.some(p=>p.blocked))
})
