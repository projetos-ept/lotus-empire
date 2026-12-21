import test from 'node:test'
import assert from 'node:assert/strict'
import { simulateCampaign } from '../tools/simular-campanha.mjs'

test('Mira completa o primeiro contrato com combate, cidade, refino e retomada do salvamento', () => {
  const result = simulateCampaign(1)
  assert.equal(result.milestones.length, 1)
  assert.equal(result.kills, result.bosses * 5)
  assert.ok(result.deliveries[0] >= 3)
  assert.ok(result.boost > 0 && result.ward > 0)
})
