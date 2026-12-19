import {chromium} from 'playwright-core'
import {readFile,writeFile} from 'node:fs/promises'
const browser=await chromium.launch({channel:'chrome'})
const page=await browser.newPage()
for(const size of [192,512]){
 const svg=await readFile('public/mark.svg','utf8')
 const data=await page.evaluate(async({svg,size})=>{
  const im=new Image();im.src='data:image/svg+xml,'+encodeURIComponent(svg)
  await im.decode()
  const c=document.createElement('canvas');c.width=c.height=size
  c.getContext('2d').drawImage(im,0,0,size,size)
  return c.toDataURL().split(',')[1]
 },{svg,size})
 await writeFile('public/'+size+'.png',Buffer.from(data,'base64'))
}
await browser.close()
