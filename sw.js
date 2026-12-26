const versao='lotus-empire-594edd4e1fa7'
const arquivos=["index.html","lotus-d6c2b6588749.js","lotus-empire-mobile.webp","lotus-empire.webp","vale.webp","atores.webp","icones.webp","tecnicas.webp"]
const dentro=rota=>new URL(rota,self.registration.scope).href
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(versao)
  await Promise.all(arquivos.map(async nome=>{
    try{
      const r=await fetch(dentro(nome),{cache:'reload'})
      if(!r.ok||r.type==='opaque')return
      await c.put(dentro(nome),r)
    }catch{}
  }))
  await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const c=await caches.open(versao)
  for(const chave of await caches.keys())if(chave.startsWith('lotus-empire-')&&chave!==versao){
    const anterior=await caches.open(chave)
    // Manter as áreas já visitadas e a folha requisitada por uma aba antiga.
    for(const r of await anterior.keys())if(/\.(webp|js)$/.test(r.url)&&!await c.match(r)){
      const valor=await anterior.match(r);if(valor)await c.put(r,valor)
    }
    await caches.delete(chave)
  }
  await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url)
  if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope))return
  const nome=u.pathname.slice(new URL(self.registration.scope).pathname.length)
  if(nome&&nome!=='index.html'&&!/\.(webp|js|html|txt)$/.test(nome))return
  e.respondWith((async()=>{
    const c=await caches.open(versao),chave=dentro(nome||'index.html')
    const disponivel=await c.match(chave)
    if(disponivel&&nome&&!nome.endsWith('.html'))return disponivel
    try{
      const r=await fetch(e.request)
      if(r.ok)try{await c.put(chave,r.clone())}catch{}
      if(r.ok||!disponivel)return r
    }catch{}
    return disponivel||Response.error()
  })())
})

