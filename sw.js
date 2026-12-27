// As chaves incluem o caminho do jogo. O cache é independente do save.
const prefixo='lotus-empire-'+self.registration.scope+'::'
const versao=prefixo+'4a63263edd4e'
const edicao='5ff82a897c1f'
const outraVersao=chave=>chave!==versao&&chave.startsWith(prefixo)&&/^[a-f0-9]{12}$/.test(chave.slice(prefixo.length))
const arquivos=["index.html","lotus-a6fd92136e50.js"]
const pacote=["index.html","Wiki-Shambala.html","lotus-a6fd92136e50.js","CREDITOS.txt","artefatos.webp","armas.webp","atores.webp","av0.webp","av1.webp","av2.webp","av3.webp","av4.webp","av5.webp","av6.webp","av7.webp","avir.webp","bicho0.webp","bicho1.webp","bicho2.webp","bicho3.webp","bicho4.webp","boar.webp","boss.webp","cidades1.webp","cidades2.webp","cobra.webp","dev.webp","gelo.webp","gestos.webp","icones.webp","iri.webp","jade.webp","lotus-empire-mobile.webp","lotus-empire.webp","luvas.webp","mapa.webp","maya.webp","mira.webp","pedras.webp","queda.webp","ravi.webp","sol.webp","surya.webp","tara.webp","tecnicas.webp","templo.webp","tiger.webp","vale.webp","vfx0.webp","vfx1.webp"]
const hashes={"index.html":"df9d7d032117194765658a141b5ec79f36e915941121a33bc372eb13686a0efd","Wiki-Shambala.html":"3b664d838251fdec1d0a542ebbcca7165f16227c2b2cedf6a28ef9171663df04","lotus-a6fd92136e50.js":"a6fd92136e50a06ffd4466a183649922628db700dd428ec540af7e97161e1695","CREDITOS.txt":"94455323a7e52e50e9f7827ecaebbc21fb88e277e7e83afbddca68765ec229bc","artefatos.webp":"fc8217f024bb66f8d1eb05614f09f620f61e670c4a7bbc5bde3018fb2974b0ad","armas.webp":"11f90f0ee0963e3a9b5f9ba2119ae9aa0abf8321b23aaa5453559168f3ff3b87","atores.webp":"d2b0baa2c4ce8ef67df188112f28592a4a8922a7427ef7b4de8b8cbb6a1a6d3c","av0.webp":"72656ef7a89038a2c9f9817f375bcfd40af105a11039d7dbc1dba64be13eedf5","av1.webp":"10f39c368506d849ce0628893a551e19a4869b4fa93ec5d8c225d3b616e97c36","av2.webp":"4bb89424def7baf1fdbb1024487b56518ce1470cd42368ec3af6af8f14810ea5","av3.webp":"1221637a33925c8a713c4e1218b88cf90b307266ee09a8d620e44ec5f2c792b4","av4.webp":"f1c995d830a50fd695f35ffc9fa086a1dc48f69fd32ee5d35d871476da73e500","av5.webp":"d08fda7d522258689e459042964d1a59a866fb0ee7ca9b675283d466ac917aec","av6.webp":"27c4196e0df8c8e9a4f69abea4169ed2476053ae710d788086b3b7a60b1f75bd","av7.webp":"8fda8a9d98f1d5f48f109655dc3fc9435365024369a6e317487e33dfc4a1bb49","avir.webp":"80f55605c752594380effd504f3e22ddb6c2b429b424fd42ed31033f33d99bb6","bicho0.webp":"18577516ed2141143b3a41ecad576e49135c09bb0070d76fc5d9fd537a96a4bf","bicho1.webp":"1a927fd9a838fe9ddf9b9199b7a6ca7b6eaf17e30ce7b8c3a20281db9b4c725e","bicho2.webp":"ec5db1adc440ed8d121553631c8bdb4e4d797708e0de9321dc677a98a2a76e5a","bicho3.webp":"2969e2299e282c763cfb66fbaa5e2df38d7e68743fd9f0a48c561ed6f083f325","bicho4.webp":"ee7bf76d93a7b835d94f12bdf994127e624579c675e55acdb4eb8fdf4aa72159","boar.webp":"c450cd6dbc5ff227090468b4813a0e4a6186dc1381a5e054666b797705276868","boss.webp":"9245d4304af8029050eea3a764db1cf5ebb6aa4c341856c627e7b1f4cb8a746b","cidades1.webp":"fe72751808aebe78ebae581f0c200fb1f24ad957065a4e020a5d4199c675de68","cidades2.webp":"76e4c74ee9066a222bb80c9d2b3c8902379e99001731cc34bcfee0e1b59eafad","cobra.webp":"fbaf5b82974e6ea1d15f0a46a00f60db4852fce03bcf33a678ca375abc11c469","dev.webp":"af1bb8049020a5e95df014eb0b465d3683a41027a3f41f07b34b3c38b7571eef","gelo.webp":"84adb5f37d614fa9ceb796ed8e66033587ec689185ccc828944ca8ab71bd4e1f","gestos.webp":"0c9d9fcaa1232cd5628fdbbd77c61a1780f3a32d39f09363fac8675e144fba31","icones.webp":"02eb471d32a282efcc48c6aa5cd0b8235f470b71e3c78fac214ca05ea0305c44","iri.webp":"239b40fef5afe49e0b4dce0c95dc54f8df83ddcfb78ba6bbc567abef87b89b11","jade.webp":"e3ad28d4412ca9e9fb90ed73a755a48b5c798963af51922dbc4038c2e31ecbc3","lotus-empire-mobile.webp":"bfe8880c8d7023cca45f523bf29143aeec1d7c019b8823b47194e1178115fb7b","lotus-empire.webp":"ffb4f4b11da154e70cd37a0e58fac03e249e60c9e6cfe8d1b99eb5c09ba57e3e","luvas.webp":"67f016251bf1b1f5d9db1bd4f3ce5170c8286d6bb1bd9fd3d48f913efb2c8c67","mapa.webp":"34c67e1f26cf61b5f603239a49a92d167fd2523cc3b5b59e1da61a84dd86011d","maya.webp":"b74c223116f9bdb697ec37f43a3644230ca3d4e9e7a2d8160e96861a13189dac","mira.webp":"aa818f5e0f531b8362686c0b618c9d80b25ff65e28ac908c55d97985a280c010","pedras.webp":"e2ade160ab230a35c20849b9d488830959fab5803280ff24d3379b9751bf24db","queda.webp":"716797f26bdcb62c72b19dcee79cfa7d46d227ba0ffeb371e2210bf180265cb3","ravi.webp":"4ac78f88714fb0ca48d1d9fd1673be69f195456ea4f3037fbb5fc2a32a4da96b","sol.webp":"76552056dcda8c464b08e9baebeaba89255efb627336d9fcda6003b1c52b2066","surya.webp":"9a404e6bcba1f4d786cb269e6ee719dd4956a10b78d362117f956d9bea51dd66","tara.webp":"5eda154572eef1763f71c8549f4c44b0189e3959de3133e824952ce3613278ce","tecnicas.webp":"eb3314e806149540191b99d798eb3818ca5ce99783c31a7d56b1321a988dbb5e","templo.webp":"543194e7d124fa7bbf60503a768e373ce558ed9e7858c0c716c06c8d6d114421","tiger.webp":"8a69ef6f1dae5bfb339cfe59b9aa19bae0e71729f98c701ad20f73dae263e7c3","vale.webp":"7dc1de0b740b7626d8ce6b29ee215b570c0d0fddf71adf770b8703150dcc9a4f","vfx0.webp":"ee74eae8217fa994ffa0d7eec80941300df16c81c5b6bd7c7cb32433815ef100","vfx1.webp":"d3bbc5591c91961cb893e65d196e4b0352c41587786589be3f385a6bc78ae9fc"}
const dentro=rota=>new URL(rota,self.registration.scope).href
const nomeLocal=u=>u.href.startsWith(self.registration.scope)?u.pathname.slice(new URL(self.registration.scope).pathname.length):null
const reutilizavel=nome=>nome?.endsWith('.webp')
const creditos='CREDITOS.txt'
const marca='X-Lotus-Offline'
const completo=r=>r?.status===200&&r.headers.get(marca)==='completo'
function respostaLocal(resposta,marcar){
  const local=new Response(resposta.body,{status:resposta.status,statusText:resposta.statusText,headers:resposta.headers})
  // O fetch já descomprimiu o corpo. Só descartar a descrição do transporte comprimido.
  if(local.headers.has('Content-Encoding')){
    local.headers.delete('Content-Encoding')
    local.headers.delete('Content-Length')
  }
  if(marcar)local.headers.set(marca,'completo')
  else local.headers.delete(marca)
  return local
}
async function confere(nome,resposta){
  if(resposta?.status!==200||resposta.type==='opaque')return false
  const tipo=(resposta.headers.get('Content-Type')||'').split(';')[0].trim().toLowerCase()
  if(nome===arquivos[1]&&!/^(application|text)\/(x-)?(java|ecma)script$/.test(tipo))return false
  if(nome.endsWith('.html')&&tipo!=='text/html')return false
  const bytes=await resposta.clone().arrayBuffer()
  if(nome==='index.html'&&!new TextDecoder().decode(bytes).includes(arquivos[1]))return false
  const digest=await crypto.subtle.digest('SHA-256',bytes)
  return hashes[nome]===Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,'0')).join('')
}
async function baixar(nome,navegacao=false){
  // Sem o HTML ainda não existe a tela de nova tentativa do jogo.
  const controle=navegacao&&typeof AbortController==='function'?new AbortController():null
  const prazo=controle?setTimeout(()=>controle.abort(),30000):null
  try{
    let resposta=await fetch(dentro(nome),{cache:'no-cache',signal:controle?.signal})
    if(!await confere(nome,resposta)){
      // Durante a troca no Pages, o endereço sem versão ainda pode apontar à edição anterior.
      resposta=await fetch(dentro(nome)+'?edicao='+edicao,{cache:'no-store',signal:controle?.signal})
      if(!await confere(nome,resposta))throw Error('Arquivo incompatível: '+nome)
    }
    // O cabeçalho de conclusão é local. A origem não pode marcar o núcleo.
    if(nome===arquivos[0]&&resposta.headers.has(marca))return respostaLocal(resposta,false)
    return resposta
  }finally{if(controle)clearTimeout(prazo)}
}
async function copiaValida(cache,nome){
  try{
    const resposta=await cache.match(dentro(nome))
    if(await confere(nome,resposta))return resposta
  }catch{} // Um arquivo local ilegível ainda pode ser recuperado da origem.
  return null
}
async function gravar(cache,nome,anterior,marcar=false){
  const local=await copiaValida(cache,nome)
  if(local&&(!marcar||completo(local)))return
  const anteriorValido=anterior&&reutilizavel(nome)?await copiaValida(anterior,nome):null
  const resposta=local??anteriorValido??await baixar(nome)
  await cache.put(dentro(nome),marcar?respostaLocal(resposta,true):resposta)
}
async function carregar(lista,avisar,anterior){
  const cache=await caches.open(versao)
  const filaSemCreditos=lista.filter(nome=>nome!==creditos)
  let proximo=0,concluidos=0,erros=0
  async function processar(nome){
    try{
      if(nome===creditos&&erros){
        // Na reconferência, preservar e contar os créditos que já são válidos.
        if(!await copiaValida(cache,nome))erros++
      }else if(nome===creditos){
        // Gravar a segunda marca no índice só depois de confirmar os créditos.
        await gravar(cache,creditos,null,true)
        await gravar(cache,arquivos[0],null,true)
      }else await gravar(cache,nome,anterior)
    }catch{erros++}
    avisar?.({n:++concluidos,total:lista.length,erros})
  }
  const fila=async()=>{
    while(proximo<filaSemCreditos.length)await processar(filaSemCreditos[proximo++])
  }
  await Promise.all([fila(),fila(),fila()])
  if(lista.includes(creditos))await processar(creditos)
  return erros
}
async function preparado(anterior){
  // Uma instalação completa pode ter perdido imagens desde a última conferência.
  for(const nome of [creditos,arquivos[0]])try{
    if(completo(await anterior.match(dentro(nome))))return true
  }catch{} // Conferir a outra marca e, em último caso, a relação de arquivos.
  // A RC4 e a 0.5 podiam guardar créditos antes de terminar. Conferir as chaves
  // do conjunto e aceitar que só os créditos tenham sumido. O JS muda de nome.
  const urls=new Set((await anterior.keys()).map(r=>r.url))
  const tem=nome=>urls.has(dentro(nome))
  const programa=[...urls].some(url=>url.startsWith(self.registration.scope)&&
    /^lotus-[a-f0-9]{12}\.js$/.test(url.slice(self.registration.scope.length)))
  const classico=tem('classico.html')
  return programa&&pacote.every(nome=>nome===creditos||nome===arquivos[1]||tem(nome)||
    (classico&&(nome==='Wiki-Shambala.html'||nome==='artefatos.webp')))
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
  // A instalação só substitui a anterior com uma dupla HTML + JS válida.
  try{
    if(await carregar(arquivos))throw Error('Versão incompleta.')
    for(const chave of await caches.keys())if(outraVersao(chave)){
      const anterior=await caches.open(chave)
      if(!await preparado(anterior))continue
      const restantes=pacote.filter(nome=>!arquivos.includes(nome))
      if(await carregar(restantes,null,anterior))throw Error('Atualização offline incompleta.')
      break
    }
    await self.skipWaiting()
  }catch(erro){
    await caches.delete(versao)
    throw erro
  }
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const c=await caches.open(versao)
  for(const chave of await caches.keys())if(outraVersao(chave)){
    const anterior=await caches.open(chave)
    try{
      for(const r of await anterior.keys()){
        const nome=nomeLocal(new URL(r.url))
        if(!reutilizavel(nome)||!pacote.includes(nome)||r.url!==dentro(nome)||await c.match(r.url))continue
        const valor=await copiaValida(anterior,nome)
        if(valor)await c.put(r.url,valor)
      }
    }catch{} // Falta de espaço não bloqueia o início online.
    await caches.delete(chave)
  }
  await self.clients.claim()
})()))
self.addEventListener('message',e=>{
  const m=e.data
  if(m?.tipo==='edicao'&&e.ports[0]){
    e.ports[0].postMessage({edicao,arquivo:arquivos[1]})
    return
  }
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
    const chave=dentro(rota)
    const documento=rota.endsWith('.html'),navegacao=documento&&e.request.mode==='navigate'
    const essencial=rota===arquivos[1]||documento
    let cache
    try{
      cache=await caches.open(versao)
      const disponivel=await cache.match(chave)
      // Um programa ou HTML truncado não pode bloquear todas as reaberturas.
      if(disponivel&&(!essencial||await confere(rota,disponivel)))return disponivel
    }catch{} // Ainda podemos obter da origem uma cópia desta versão.
    try{
      const resposta=await baixar(rota,navegacao)
      // Uma consulta avulsa não pode antecipar ou sobrescrever a marca do pacote.
      if(rota!==creditos)try{await cache?.put(chave,resposta.clone())}catch{}
      return resposta
    }catch{
      if(navegacao){
        return new Response('<!doctype html><html lang="pt-BR"><meta charset="utf-8">'+
          '<meta name="viewport" content="width=device-width,initial-scale=1">'+
          '<title>Lotus Empire · Reconectar</title><style>body{padding:8vh 6vw;background:#071d26;color:#f1eee0;'+
          'font:18px/1.6 system-ui}main{max-width:32em;margin:auto}h1,a{color:#ffdf9c}a{display:inline-block;padding:12px 0}</style>'+
          '<main><h1>Lotus Empire</h1><p>Não foi possível conferir os arquivos desta página. Reconecte o aparelho e tente novamente.</p>'+
          '<p>Para preservar seu progresso, mantenha os dados deste site.</p><a href="./'+rota+'">Tentar novamente</a></main></html>',
          {status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}})
      }
      return Response.error()
    }
  })())
})

