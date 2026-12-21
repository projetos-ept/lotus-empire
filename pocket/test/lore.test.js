import test from 'node:test'
import assert from 'node:assert/strict'
import {newCampaign, report} from '../src/campaign.js'
import {tribes} from '../src/jobs.js'
import {chronicle, lastPage, currentStory, origins, restored, epilogue} from '../src/lore.js'
import {towns} from '../src/towns.js'

test('crônicas seguem os trinta contratos sem revelar o próximo capítulo',()=>{
 const c=newCampaign(),text=new Set()
 assert.match(chronicle(c,0).lines.join(' '),/Império do Lótus/)
 for(let i=0;i<30;i++){
  c.index=i
  const previous=structuredClone(c)
  const page=chronicle(c)
  assert.equal(lastPage(c),i+1)
  assert.equal(page.title,report(c).title.split(' · ')[1])
  assert.equal(page.region,Math.floor(i/6))
  assert.equal(chronicle(c,i+2),null)
  assert.equal(chronicle(c,i).region,Math.max(0,Math.floor((i-1)/6)))
  assert.equal(page.lines[0],currentStory(c))
  text.add(currentStory(c))
  assert.deepEqual(c,previous)
 }
 assert.equal(text.size,30)
 c.done=true
 const saved=JSON.parse(JSON.stringify(c))
 assert.equal(lastPage(saved),31)
 assert.deepEqual(chronicle(saved).lines,epilogue)
 assert.equal(currentStory(saved),epilogue[0])
 for(const n of [-1,3.5,NaN,32])assert.equal(chronicle(saved,n),null)
})

test('as oito origens e os cinco desfechos locais pertencem aos personagens certos',()=>{
 assert.equal(origins.length,tribes.length)
 tribes.forEach(([,name],i)=>assert.ok(origins[i].startsWith(name+' ')))
 assert.equal(restored.length,towns.length)
 towns.forEach((place,i)=>assert.ok(restored[i].includes(place.master)))
})
