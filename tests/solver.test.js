import {solve,segments,graphModel} from '../src/physics/solve.js'
import test from 'node:test'
import assert from 'node:assert/strict'
test('solver uses signed distances and detects inconsistent data',()=>{
 assert.equal(solve({P:10,m:-1}).v.u,-.2)
 assert.equal(solve({u:-.2,f:.1,ho:.04}).v.hi,-.04)
 assert.match(solve({u:-.2,v:.4,f:.1}).error,/Contradictory/)
 assert.ok(solve({u:-.1}).error)
})
test('branches are not joined at poles',()=>{
 for(const i of [0,1,3,4,5]){
 const g=graphModel({u:-.3,f:.1,h:.04},i)
 assert.equal(segments(g).length,2)
 }
})
