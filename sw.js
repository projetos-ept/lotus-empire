// As chaves incluem o caminho do jogo. O cache é independente do save.
const prefixo='lotus-empire-'+self.registration.scope+'::'
const versao=prefixo+'e182e98bd1cc'
const arquivos=["index.html","lotus-deb839a5b255.js"]
const pacote=["index.html","Wiki-Shambala.html","lotus-deb839a5b255.js","CREDITOS.txt","artefatos.webp","armas.webp","atores.webp","av0.webp","av1.webp","av2.webp","av3.webp","av4.webp","av5.webp","av6.webp","av7.webp","avir.webp","bicho0.webp","bicho1.webp","bicho2.webp","bicho3.webp","bicho4.webp","boar.webp","boss.webp","cidades1.webp","cidades2.webp","cobra.webp","dev.webp","gelo.webp","gestos.webp","icones.webp","iri.webp","jade.webp","lotus-empire-mobile.webp","lotus-empire.webp","luvas.webp","mapa.webp","maya.webp","mira.webp","pedras.webp","queda.webp","ravi.webp","sol.webp","surya.webp","tara.webp","tecnicas.webp","templo.webp","tiger.webp","vale.webp","vfx0.webp","vfx1.webp"]
const dentro=rota=>new URL(rota,self.registration.scope).href
const nomeLocal=u=>u.href.startsWith(self.registration.scope)?u.pathname.slice(new URL(self.registration.scope).pathname.length):null
async function gravar(c,nome){
  const url=dentro(nome)
  if(await c.match(url))return
  const r=await fetch(url,{cache:nome.endsWith('.webp')&&nome!=='artefatos.webp'?'force-cache':'no-cache'})
  if(!r.ok||r.type==='opaque')throw Error(nome)
  if(nome==='index.html'&&!(await r.clone().text()).includes(arquivos[1]))throw Error('Versão incompleta')
  await c.put(url,r)
}
async function carregar(lista,avisar){
  const c=await caches.open(versao)
  let i=0,n=0,erros=0
  const fila=async()=>{
    while(i<lista.length){
      const nome=lista[i++]
      try{await gravar(c,nome)}catch{erros++}
      avisar?.({n:++n,total:lista.length,erros})
    }
  }
  await Promise.all([fila(),fila(),fila()])
  return erros
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
  // A instalação só substitui a anterior com uma dupla HTML + JS válida.
  const cache=await caches.open(versao)
  await Promise.all(arquivos.map(nome=>gravar(cache,nome)))
  for(const chave of await caches.keys())if(chave.startsWith(prefixo)&&chave!==versao){
    const anterior=await caches.open(chave)
    if(!await anterior.match(dentro('CREDITOS.txt')))continue
    const pendentes=['Wiki-Shambala.html','artefatos.webp','CREDITOS.txt']
    for(const nome of pacote){
      if(!nome.endsWith('.webp')||nome==='artefatos.webp')continue
      const salvo=await anterior.match(dentro(nome))
      if(salvo)await cache.put(dentro(nome),salvo)
      else pendentes.push(nome)
    }
    if(await carregar(pendentes))throw Error('Atualização offline incompleta.')
    break
  }
  await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const c=await caches.open(versao)
  for(const chave of await caches.keys())if(chave.startsWith(prefixo)&&chave!==versao){
    const anterior=await caches.open(chave)
    try{
      for(const r of await anterior.keys()){
        const nome=nomeLocal(new URL(r.url))
        if(!nome?.endsWith('.webp')||nome==='artefatos.webp'||!pacote.includes(nome)||await c.match(r))continue
        const valor=await anterior.match(r)
        if(valor)await c.put(r,valor)
      }
    }catch{} // Falta de espaço não bloqueia o início online.
    await caches.delete(chave)
  }
  await self.clients.claim()
})()))
self.addEventListener('message',e=>{
  const m=e.data
  if(m?.tipo==='figuras'&&Array.isArray(m.lista)){
    e.waitUntil(carregar(pacote.filter(k=>k.endsWith('.webp')&&m.lista.includes(k))))
  }
  if(m?.tipo==='pacote'&&e.ports[0]){
    const porta=e.ports[0]
    const enviar=obj=>porta.postMessage(obj)
    e.waitUntil(carregar(pacote,enviar).then(erros=>enviar({fim:true,erros,total:pacote.length,arquivo:arquivos[1]}),()=>enviar({fim:true,erros:1})))
  }
})
self.addEventListener('fetch',e=>{
  const nome=nomeLocal(new URL(e.request.url))
  if(e.request.method!=='GET'||nome===null)return
  const rota=nome||'index.html'
  if(!pacote.includes(rota)){
    if(rota==='classico.html')e.respondWith(Response.redirect(dentro('index.html')))
    return
  }
  e.respondWith((async()=>{
    const c=await caches.open(versao),chave=dentro(rota)
    const disponivel=await c.match(chave)
    if(disponivel&&!rota.endsWith('.html'))return disponivel
    const controle=new AbortController()
    const timer=disponivel?setTimeout(()=>controle.abort(),5000):null
    try{
      const r=await fetch(e.request,{signal:controle.signal})
      // O HTML da publicação seguinte só entra no cache com seu próprio JS.
      if(r.ok&&rota!=='index.html')try{await c.put(chave,r.clone())}catch{}
      if(r.ok||!disponivel)return r
    }catch{}finally{clearTimeout(timer)}
    return disponivel||Response.error()
  })())
})

