// Uma cópia que abre por duplo clique, sem servidor local ou rede.
import fs from 'node:fs'
const path='dist/index.html'
const html=fs.readFileSync(path,'utf8').replace(/<script type="module" crossorigin src="(.*?)"><\/script>/,'<script defer src="$1"></script>').replace('rel="stylesheet" crossorigin','rel="stylesheet"')
fs.writeFileSync(path,html)
