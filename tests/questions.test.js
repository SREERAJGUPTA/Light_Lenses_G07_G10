import {questions,levels} from '../src/questions.js'
import test from 'node:test'
import assert from 'node:assert/strict'
test('question set has unique prompts, all depths and valid answers',()=>{
 const q=questions()
 assert.ok(q.length>=60)
 assert.equal(new Set(q.map(x=>x.prompt)).size,q.length)
 for(const [i] of levels.entries())assert.ok(q.some(x=>x.level===i))
 for(const x of q)assert.ok(x.hint&&x.tryIt&&x.why&&(['Yes','No'].includes(x.answer)||Number.isFinite(x.answer)))
})
