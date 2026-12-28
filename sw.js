const edicao='42a7e4ceaf84', hash='86a306c774558e3a15cddf9b6eb26ffd3216ac0a96fe03eaffe9e8ec11ad4558'
const escopo=self.registration.scope, prefixo='lotus-empire-'+escopo+'::'
const nome=prefixo+hash.slice(0,12), chave=escopo+'index.html'
const paginas=["","index.html","pixi/","pixi/index.html","laboratorio/","laboratorio/index.html","atelie/","atelie/index.html","mapas/","mapas/index.html"]
const rotas=new Set(paginas.map(s=>new URL(escopo+s).pathname))
async function valido(r){
  if(!r.ok||!r.headers.get('content-type')?.includes('text/html'))return false
  const bytes=await crypto.subtle.digest('SHA-256',await r.clone().arrayBuffer())
  return Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('')===hash
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
  let r=await fetch(escopo+'atelie/',{cache:'force-cache'})
  if(!await valido(r)){
    r=await fetch(chave+'?v='+hash.slice(0,12),{cache:'no-store'})
    if(!await valido(r))throw Error('O pacote novo ainda não está disponível.')
  }
  await (await caches.open(nome)).put(chave,r)
  await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  await self.clients.claim()
  for(const k of await caches.keys()){
    if(k!==nome&&k.startsWith(prefixo)&&/^[0-9a-f]{12}$/.test(k.slice(prefixo.length)))await caches.delete(k)
  }
})()))
self.addEventListener('message',e=>{
  if(e.data?.tipo==='edicao')e.ports[0]?.postMessage({edicao,arquivo:'index.html'})
})
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url)
  if(e.request.mode!=='navigate'||e.request.method!=='GET'||u.origin!==self.location.origin||!rotas.has(u.pathname))return
  e.respondWith((async()=>{
    try{
      const r=await (await caches.open(nome)).match(chave)
      if(r)return r
    }catch{}
    return fetch(e.request)
  })())
})
