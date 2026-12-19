import {readdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const files=(await readdir('dist',{recursive:true})).map(x=>x.replaceAll('\\','/')).filter(x=>x.includes('.')&&!x.endsWith('sw.js'))
const hash=createHash('sha256')
for(const file of files.sort())hash.update(await readFile('dist/'+file))
const version=hash.digest('hex').slice(0,12)
const core=files.filter(x=>!x.endsWith('.glb')&&!x.includes('bench-')&&!x.endsWith('.ttf')&&!x.endsWith('.woff')&&(!x.endsWith('woff2')||x.includes('-latin-')||x.includes('KaTeX')))
await writeFile('dist/sw.js',`
const group='lumina-'+self.registration.scope
const id=group+'-${version}'
const core=${JSON.stringify(core)}
const optional=${JSON.stringify(files.filter(x=>x.endsWith('.glb')||x.includes('bench-')))}
self.addEventListener('install',e=>e.waitUntil(caches.open(id).then(c=>c.addAll(core))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(group+'-')&&key!==id)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('message',e=>{
 if(e.data==='install3d')e.waitUntil(caches.open(id).then(c=>c.addAll(optional)).then(()=>e.source.postMessage('ready3d'),()=>e.source.postMessage('error3d')))
})
self.addEventListener('fetch',e=>{
 const req=e.request
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return
 e.respondWith((async()=>{
  const cache=await caches.open(id)
  const key=req.mode==='navigate'?'index.html':req
  const hit=await cache.match(key,{ignoreVary:true})
  if(hit)return hit
  const res=await fetch(req)
  if(res.ok&&optional.some(p=>req.url.endsWith('/'+p)))await cache.put(req,res.clone())
  return res
 })())
})`)
console.log('Offline shell',version,core.length,'entries')
