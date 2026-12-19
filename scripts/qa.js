import {preview} from 'vite'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const server=await preview({base:'/lumina/',preview:{host:'127.0.0.1'}})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const url=server.resolvedUrls.local[0]
try{
 await mkdir('tmp',{recursive:true})
 const ctx=await browser.newContext({reducedMotion:'reduce',hasTouch:true})
 const page=await ctx.newPage(),errors=[]
 page.setDefaultTimeout(12000)
 page.on('pageerror',err=>errors.push(err.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 const click=a=>page.locator('[data-go="'+a+'"]').first().click()
 const lab=async n=>{await click('labs');await click('lab'+n)}
 await page.goto(url)
 await page.waitForSelector('#bench[data-loaded]')
 await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
 const overflows=[]
 const inspect=async label=>{
  const o=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
  if(o>1)overflows.push([label,o])
  assert.doesNotMatch(await page.locator('body').innerText(),/NaN|undefined/)
 }
 for(const [width,height] of [[1920,1080],[1366,768],[1024,768],[768,1024],[390,844],[360,800]]){
  await page.setViewportSize({width,height});await page.waitForTimeout(220)
  await inspect('home'+width)
  const frame=await page.locator('.hero').boundingBox()
  console.log('Opening',width,height,Math.round(frame.height))
  if(width===1024||width===360)await page.screenshot({path:'tmp/open'+width+'.png'})
 }
 for(let i=1;i<=12;i++){
  await lab(i)
  await inspect('mobile lab '+i)
 }
 console.log('Overflow list',overflows)
 await page.setViewportSize({width:1366,height:768})
 await lab(4)
 await click('case2')
 const before=await page.innerText('#readout')
 await page.locator('#drawing').focus();await page.keyboard.press('ArrowRight')
 assert.notEqual(await page.innerText('#readout'),before)
 await click('case2')
 const tip=await page.locator('#drawing svg text').evaluateAll(nodes=>{
   const b=nodes.find(x=>x.textContent==='B').getBoundingClientRect()
   return [b.left+b.width/2,b.top+b.height+11]
 })
 const session=await ctx.newCDPSession(page)
 const touch=(type,x,y)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
 await touch('touchStart',...tip);await touch('touchMove',tip[0]+80,tip[1]);await touch('touchEnd')
 assert.notEqual(await page.innerText('#readout'),before)
 await page.selectOption('[data-key="phenomenon"]','Wavefronts')
 assert.ok(await page.locator('#drawing polyline').count())
 await page.selectOption('[data-key="phenomenon"]','Slow light')
 await click('paused');assert.ok(await page.evaluate(()=>document.querySelector('#drawing svg').animationsPaused()))
 await page.selectOption('[data-key="phenomenon"]','Geometric rays')
 await click('save')
 await page.reload();await page.waitForSelector('#drawing svg')
 assert.match(await page.innerText('h1'),/Convex/)
 await click('notebook');assert.equal(await page.locator('tbody tr').count(),1)
 await click('close')
 await click('export');const png=page.waitForEvent('download');await click('png')
 assert.match((await png).suggestedFilename(),/png/)
 await lab(7)
 await page.locator('#plot').scrollIntoViewIfNeeded()
 const box=await page.locator('#plot').boundingBox()
 const graphText=await page.innerText('#graph')
 await page.mouse.click(box.x+box.width*.43,box.y+box.height*.5)
 assert.notEqual(await page.innerText('#graph'),graphText)
 await lab(6);await page.waitForSelector('#bench[data-loaded]')
 await page.locator('[data-key="detector"][type="number"]').fill('25');await page.keyboard.press('Tab')
 await click('focus');assert.match(await page.innerText('#spot'),/In focus/)
 await click('home');await page.waitForSelector('#bench[data-loaded]')
 const loc=await page.locator('#bench').evaluate(e=>[parseFloat(e.style.getPropertyValue('--object-x')),parseFloat(e.style.getPropertyValue('--object-y'))+24+e.getBoundingClientRect().top])
 const reading=await page.innerText('#metrics')
 await page.mouse.move(...loc);await page.mouse.down();await page.mouse.move(loc[0]+50,loc[1]-8,{steps:4});await page.mouse.up()
 assert.notEqual(await page.innerText('#metrics'),reading)
 page.on('requestfailed',req=>console.log(req.url(),req.failure()))
 await lab(4);await ctx.setOffline(true);await page.reload()
 console.log('offline',page.url(),(await page.innerText('body')).slice(0,110),errors)
 await page.waitForSelector('#drawing svg',{timeout:2500})
 await click('case4');assert.match(await page.innerText('#readout'),/Parallel output/)
 console.log('Keyboard, touch, refresh, saved trial, graph, projection, 3D drag and offline core OK')
 await ctx.setOffline(false)
 const fallback=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
 fallback.on('pageerror',e=>errors.push(e.message))
 await fallback.addInitScript(()=>{
  const old=HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext=function(k,...args){return k.startsWith('webgl')?null:old.call(this,k,...args)}
 })
 await fallback.goto(url);await fallback.waitForSelector('.fallback svg')
 await fallback.locator('.primary[data-go="lab6"]').click();await fallback.waitForSelector('#drawing svg')
 console.log('WebGL failure fallback OK')
 assert.deepEqual(overflows,[])
 assert.deepEqual(errors,[])
 console.log('QA passed')
}finally{await browser.close();await server.close()}
