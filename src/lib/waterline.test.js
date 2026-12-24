import test from 'node:test'
import assert from 'node:assert/strict'
import { waterlineFor } from './waterline.js'

test('nothing paid puts the whole iceberg under water', () => {
  assert.ok(waterlineFor(0) < 0.01)
})

test('everything paid lifts the whole iceberg out', () => {
  assert.ok(waterlineFor(1) > 99.9)
  assert.ok(waterlineFor(1.4) > 99.9)
})

test('the line drops as more is paid', () => {
  const lines = [0.1, 0.28, 0.5, 0.75, 0.9].map(waterlineFor)
  assert.deepEqual(lines, [...lines].sort((a, b) => a - b))
})
