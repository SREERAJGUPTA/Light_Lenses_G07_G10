
const group='lumina-'+self.registration.scope
const id=group+'-b543e21d26bf'
const core=["192.png","512.png","assets/KaTeX_AMS-Regular-BQhdFMY1.woff2","assets/KaTeX_Caligraphic-Bold-Dq_IR9rO.woff2","assets/KaTeX_Caligraphic-Regular-Di6jR-x-.woff2","assets/KaTeX_Fraktur-Bold-CL6g_b3V.woff2","assets/KaTeX_Fraktur-Regular-CTYiF6lA.woff2","assets/KaTeX_Main-Bold-Cx986IdX.woff2","assets/KaTeX_Main-BoldItalic-DxDJ3AOS.woff2","assets/KaTeX_Main-Italic-NWA7e6Wa.woff2","assets/KaTeX_Main-Regular-B22Nviop.woff2","assets/KaTeX_Math-BoldItalic-CZnvNsCZ.woff2","assets/KaTeX_Math-Italic-t53AETM-.woff2","assets/KaTeX_SansSerif-Bold-D1sUS0GD.woff2","assets/KaTeX_SansSerif-Italic-C3H0VqGB.woff2","assets/KaTeX_SansSerif-Regular-DDBCnlJ7.woff2","assets/KaTeX_Script-Regular-D3wIWfF6.woff2","assets/KaTeX_Size1-Regular-mCD8mA8B.woff2","assets/KaTeX_Size2-Regular-Dy4dx90m.woff2","assets/KaTeX_Size4-Regular-Dl5lxZxV.woff2","assets/KaTeX_Typewriter-Regular-CO6r4hn1.woff2","assets/index-BycOSMfO.css","assets/index-CxyVxp35.js","assets/inter-latin-ext-wght-normal-D1UEuuI2.woff2","assets/inter-latin-wght-normal-B-_oQOMI.woff2","assets/newsreader-latin-ext-wght-italic-DFS986qL.woff2","assets/newsreader-latin-ext-wght-normal-C-3rgBeH.woff2","assets/newsreader-latin-wght-italic-Bxi8ein9.woff2","assets/newsreader-latin-wght-normal-CCVVNp6i.woff2","atelier.webp","index.html","manifest.webmanifest","mark.svg"]
const optional=["assets/bench-BGfEH4ny.js","bench.glb"]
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
})