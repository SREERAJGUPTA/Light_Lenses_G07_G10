import test from 'node:test'
import assert from 'node:assert/strict'
import {diagram,frame,check} from '../src/rendering/diagram.js'
test('SVG limits and inverse transform',()=>{
 for(const u of [-Infinity,-.3,-.1000001,-.1,-.0999999,-.05]){
  const s={u,f:.1,h:.04},t=frame(s,360,300)
  assert.ok(Math.abs(t.world(t.x(.1),t.y(.04))[0]-.1)<1e-9)
  const svg=diagram(s,360,300)
  assert.doesNotMatch(svg,/NaN|Infinity|undefined/)
  if(u===-.1000001)assert.match(svg,/Image/)
 }
})
test('two paths and a signed image',()=>{
 const s={u:-.2,h:.04,f:.1},a=['Ray',-.2,.04,0,.04],b=['Ray',0,.04,.2,-.04]
 assert.match(check([a,b,a,b],s,.001),/distinct/)
 assert.match(check([a,b,['Ray',-.2,.04,0,0],['Ray',0,0,.2,-.04],['Image',.2,0,.2,-.04]],s,.001),/Correct/)
})
