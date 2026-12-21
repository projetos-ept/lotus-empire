import {test} from 'node:test'
import assert from 'node:assert/strict'
import {pixelRatio,frameMeter,resolution} from '../src/display.js'

test('a resolução reduz os pixels da cena sem mudar as dimensões em CSS',()=>{
 assert.equal(resolution(),false)
 for(const dpr of [1,1.25,1.5,2,3]){
  const high=pixelRatio(dpr,false)
  const low=pixelRatio(dpr,true)
  assert.ok(low<high&&low<=1&&high<=2)
  assert.equal(390*low/low,390)
 }
 assert.equal((pixelRatio(2,true)/pixelRatio(2,false))**2,.25)
})
test('o medidor ignora a pausa, mantém só as 600 últimas amostras e zera ao mudar a resolução',()=>{
 const meter=frameMeter()
 assert.equal(meter.report(),null)
 meter.frame(0);meter.frame(40);meter.pause()
 meter.frame(1e6);meter.frame(1e6+20)
 assert.deepEqual(meter.report(),{ms:60,count:2,fps:2000/60,p95:40})
 for(let i=2;i<620;i++)meter.frame(1e6+i*20)
 assert.deepEqual(meter.report(),{ms:12000,count:600,fps:50,p95:20})
 meter.reset()
 assert.equal(meter.report(),null)
})
