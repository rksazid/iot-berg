import test from 'node:test'
import assert from 'node:assert/strict'
import { workOrderStore } from './workOrderStore.js'
import { SIGNED_OUT_EVENT } from './adminApi.js'

const KEY = 'iotberg_payment_receipts_v5'
const BEFORE = JSON.stringify([{ id: 'IB-REC-1', receiptNumber: 'IB-REC-1', amount: 5 }])

function setup(status) {
  const saved = new Map([[KEY, BEFORE]])
  globalThis.localStorage = {
    getItem: (key) => saved.get(key) ?? null,
    setItem: (key, value) => saved.set(key, value),
    removeItem: (key) => saved.delete(key),
  }
  globalThis.window = new EventTarget()
  window.localStorage = localStorage
  window.addEventListener(SIGNED_OUT_EVENT, () => workOrderStore.clearLocal())
  globalThis.fetch = async () => ({ ok: status < 400, status, json: async () => ({ error: 'refused' }) })
}

test('a refused save puts the earlier records back', async () => {
  setup(403)
  await assert.rejects(workOrderStore.saveReceiptAsync({ amount: 10 }), /refused/)
  assert.equal(localStorage.getItem(KEY), BEFORE)
})

test('a save with an expired session leaves no records in the browser', async () => {
  setup(401)
  await assert.rejects(workOrderStore.saveReceiptAsync({ amount: 10 }), /refused/)
  assert.equal(localStorage.getItem(KEY), null)
})
