import katex from 'katex'
import 'katex/dist/katex.min.css'
import {image} from './physics/optics.js'
import {solve,graphModel,segments} from './physics/solve.js'
import {btn,select,modal,$,save,say} from './ui.js'
import {fmt,distance} from './rendering/diagram.js'
export const eq=x=>katex.renderToString(x,{throwOnError:false,output:'htmlAndMathml'})
const plots=['v vs u','v vs |u|','Reciprocals','Magnification','Image height','Power vs f','Glass index','Lens separation']
export function maths(s){
 const r=image(s.u,s.f,s.h)
 const sub=r.kind==='parallel'?'Zero output vergence · parallel rays':`v = ${distance(r.v)} cm · hᵢ = ${distance(r.hi)} cm`
 return `<div class="mathline">${eq(String.raw`\frac{1}{v}=\frac{1}{f}+\frac{1}{u}`)}<span>1/v = (${fmt(1/s.f)} + ${fmt(1/s.u)}) m⁻¹</span><strong>${sub}</strong><span>P = ${fmt(1/s.f)} D</span></div>`
}
export function graph(s){
 const i=Math.max(0,plots.indexOf(s.plot)),g=graphModel(s,i)
 const X=x=>70+(x-g.min)*615/(g.max-g.min),Y=y=>130-98*y/g.range
 const svg=segments(g).map(p=>`<polyline points="${p.map(([x,y])=>X(x)+','+Y(y)).join(' ')}" fill="none" stroke="#075c65" stroke-width="2.5"/>`).join('')
 const x=g.cursor,y=g.value(x)
 const text=(a,b,t)=>`<text x="${a}" y="${b}" text-anchor="middle" font-size="15" fill="#142331">${t}</text>`
 return `<svg id="plot" viewBox="0 0 740 270" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%"><path d="M70 26V232M70 130H687" stroke="#61717a"/>${svg}
 ${g.pole!==null?`<path stroke="#ba9461" stroke-dasharray="5 5" d="M${X(g.pole)} 32V228"/>`:''}
 ${x>=g.min&&x<=g.max&&Math.abs(y)<=g.range?`<circle cx="${X(x)}" cy="${Y(y)}" r="6" fill="#d45341"/>`:''}
 ${text(96,18,g.ylabel)+text(384,256,g.xlabel)+text(36,40,fmt(g.range*g.scaleY))+text(36,232,fmt(-g.range*g.scaleY))+text(78,251,fmt(g.min*g.scaleX))+text(678,251,fmt(g.max*g.scaleX))}
 </svg><p>${g.xlabel} = ${fmt(x*g.scaleX,3)} · ${g.ylabel} = ${fmt(y*g.scaleY,3)} ${i===6?' · R₁ = +20 cm, R₂ = −20 cm in air':i===7?' · f₁ = 10 cm, f₂ = 20 cm':''}</p>`
}
export function mathPanel(s){
 return `<div id="calc"></div><div class="tools">${select('plot',plots,s.plot,'Graph')+btn('Normalise','normal',s.normal)+btn('Derive','derive')+btn('Solve','solver')+btn('Save','save')}</div><div id="graph"></div>`
}
export function dragPlot(s,paint){
 const el=$('graph')
 let active=false
 el.onpointerdown=e=>{active=true;el.setPointerCapture(e.pointerId);el.onpointermove(e)}
 el.onpointermove=e=>{
  if(!active)return
  const rect=el.getBoundingClientRect(),i=Math.max(0,plots.indexOf(s.plot)),g=graphModel(s,i)
  const x=g.min+Math.max(0,Math.min(1,((e.clientX-rect.left)/rect.width*740-70)/615))*(g.max-g.min)
  if(i<5)s.u=Math.max(-1.2,Math.min(-.005,g.object(x)))
  if(i===5&&Math.abs(x)>=.04&&Math.abs(x)<=.35)s.f=x
  if(i===6){s.index=x;const f=g.value(x);if(f<=.35)s.f=f}
  if(i===7)s.gap=x
  paint()
 }
 el.onlostpointercapture=()=>active=false
}
export function mathAction(a,s){
 if(a==='normal')s.normal=!s.normal
 if(a==='derive')modal('From triangles to the lens equation',`<p>Use signed heights. Extend rays backwards for a virtual image. The two triangles at O share the centre ray, so their slopes agree.</p>
 ${eq(String.raw`\frac{h_i}{h_o}=\frac{v}{u}`)}
 <details><summary>2 · Follow the ray parallel to the axis</summary><p>Its outgoing slope is −h₀/f. After distance v, the height is</p>${eq(String.raw`h_i=h_o-v\frac{h_o}{f}`)}</details>
 <details><summary>3 · Equate the two height ratios</summary>${eq(String.raw`\frac{v}{u}=1-\frac{v}{f}\quad\Rightarrow\quad\frac{1}{f}=\frac{1}{v}-\frac{1}{u}`)}<p>This division assumes a finite nonzero image distance. At the focus the outgoing rays are parallel instead.</p></details>`)
 if(a==='solver')modal('Solve a thin lens',`<p>Enter independent known values. Leave unknowns empty. Use negative u for an object on the left.</p><form id="solver">${['u','v','f','P','m','ho','hi'].map(k=>`<label>${k} ${unit(k)} <input type="number" step="any" name="${k}"></label>`).join('')}</form>${btn('Calculate','calculate',true)}<div id="solution"></div>`)
 if(a==='calculate'){
  const data=Object.fromEntries([...new FormData($('solver'))].filter(([,v])=>v).map(([k,v])=>[k,+v/(unit(k)==='cm'?100:1)]))
  const res=solve(data)
  $('solution').innerHTML=res.error||res.steps.map(([k,e,v])=>`<p>${k} = ${e} = ${fmt(v*(unit(k)==='cm'?100:1),5)} ${unit(k)}</p>`).join('')||'Consistent values.'
 }
}
const unit=k=>k==='m'?'':k==='P'?'D':'cm'
const safe=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const keys=['u','f','screen','h','v','hi','m','note']
export function notebook(a){
 let rows=JSON.parse(localStorage.getItem('trials')||'[]')
 const write=()=>localStorage.setItem('trials',JSON.stringify(rows))
 if(a.startsWith('delete')){rows.splice(+a.slice(6),1);write()}
 if(a==='csv'){
  const line=r=>keys.map(k=>'"'+String(r[k]??'').replaceAll('−','-').replace(/^[=+@]/,"'$&").replaceAll('"','""')+'"').join(',')
  return save(new Blob([keys.join(',')+'\n'+rows.map(line).join('\n')],{type:'text/csv'}),'trials.csv')
 }
 const read=x=>Number(String(x).replace('−','-'))
 const f=rows.map(r=>read(r.f)).filter(Number.isFinite)
 const mean=f.reduce((v,x)=>v+x,0)/f.length
 const samples=rows.map(row=>[read(row.u),read(row.screen)]).filter(([u,v])=>isFinite(u)&&isFinite(v))
 const max=Math.max(10,...samples.flat().map(Math.abs))
 const plot=`<svg viewBox="0 0 500 170" width="100%" aria-label="Measured screen position against object distance magnitude"><path d="M38 15V140H480" fill="none" stroke="#46626a"/>
 <text x="40" y="160" font-size="12">0</text><text x="250" y="160" font-size="12">|u| (cm)</text><text x="430" y="160" font-size="12">${fmt(max)}</text>
 <text x="2" y="18" font-size="12">${fmt(max)}</text><text x="48" y="18" font-size="12">Screen (cm)</text>
 ${samples.map(([u,v])=>`<circle cx="${38+430*Math.abs(u)/max}" cy="${140-120*v/max}" r="4" fill="#075c65"/>`).join('')}</svg>`
 modal('Observation notebook',!rows.length?'<p>Save a trial from the bench or a lens studio. Your readings stay on this device.</p>':`<p>Ideal distances in cm · lens at 0 · mean f = ${f.length?fmt(mean):'—'} cm</p>
 <div style="overflow:auto"><table><thead><tr><th>Trial</th>${keys.map(k=>'<th>'+k+'</th>').join('')}<th></th></tr></thead>
 <tbody>${rows.map((r,i)=>`<tr><td>${i+1}</td>${keys.map(k=>`<td><input aria-label="Trial ${i+1} ${k}" data-row="${i}" data-col="${k}" value="${safe(r[k])}"></td>`).join('')}<td>${btn('Delete','delete'+i)}</td></tr>`).join('')}</tbody></table></div>
 ${plot}<p>With a 1 mm ruler, allow ±0.5 mm rounding uncertainty per position. Screen distance equals v only at a real focus.</p><p>Readings are editable independently. Calculated values describe the initial saved trial.</p>${btn('Export CSV','csv')+btn('Print sheet','printsheet')}`)
 $('dialog').querySelectorAll('[data-row]').forEach(el=>el.onchange=()=>{rows[+el.dataset.row][el.dataset.col]=el.value;write();notebook('notebook')})
}
