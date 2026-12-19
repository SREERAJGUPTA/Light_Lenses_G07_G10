import {questions,levels} from './questions.js'
import {btn,select,$} from './ui.js'
import {fmt} from './rendering/diagram.js'
export function assessment(s){
 const all=questions(s.seed||0)
 const list=all.filter(x=>s.misconceptions?typeof x.answer==='string':levels[x.level]===s.depth)
 const i=(s.question||0)%list.length,q=list[i]
 const progress=JSON.parse(localStorage.getItem('concepts')||'{}')
 const numeric=typeof q.answer==='number'
 return `<section class="exam"><div class="bar">${select('depth',levels,s.depth,'Question depth')+btn('Misconceptions','misconceptions',s.misconceptions)} <span>${i+1} / ${list.length}</span></div>
 <h2>${q.prompt}</h2><div class="tools">${numeric?`<input id="answer" aria-label="Your answer" type="number" step="any"> ${q.unit} ${btn('Check answer','answer',true)}`:btn('Yes','Yes',true)+btn('No','No',true)}</div>
 <div id="feedback" aria-live="polite"></div>
 <div class="tools">${btn('Hint','clue')+btn('Investigate','investigate')+btn('Reveal solution','reveal')+btn('Next →','advance')}</div>
 <p>${list.filter(x=>progress[x.prompt]).length} solved in this set</p></section>`
}
export function respond(s,a,go){
 const list=questions(s.seed||0).filter(x=>s.misconceptions?typeof x.answer==='string':levels[x.level]===s.depth)
 const q=list[(s.question||0)%list.length]
 if(a==='investigate'){s.returnQuestion=true;go('lab'+q.lab);return}
 if(a==='clue'){$('feedback').textContent=q.hint;return}
 const correct=typeof q.answer==='string'?q.answer===a:$('answer').value!==''&&Math.abs(+$('answer').value-q.answer)<.015
 if(correct){
  const p=JSON.parse(localStorage.getItem('concepts')||'{}')
  p[q.prompt]=true;localStorage.setItem('concepts',JSON.stringify(p))
 }
 $('feedback').innerHTML=correct||a==='reveal'?`<b>${correct?'Correct · ':''}${typeof q.answer==='string'?q.answer:fmt(q.answer,3)} ${q.unit||''}</b><p>${q.why}</p><p>Try this next. ${q.tryIt}</p>`:'Try again. '+q.hint
}
