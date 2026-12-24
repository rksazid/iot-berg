import test from 'node:test'
import assert from 'node:assert/strict'
import { verifyDocument } from './verifyDocument.js'

const reply = (status, body) => ({ ok: status < 400, status, json: async () => body })
const registry = ({ receipt = null, letter = null }) => async () =>
  reply(200, { kind: receipt ? 'receipt' : letter ? 'letter' : null, record: receipt || letter })
const verdict = async (id, fetchImpl) => (await verifyDocument(id, fetchImpl)).verdict

test('only an approved receipt is genuine', async () => {
  const check = (status) => verdict('ib-rec-1', registry({ receipt: { id: 'IB-REC-1', status } }))
  assert.equal(await check('verified'), 'genuine')
  assert.equal(await check('pending_approval'), 'pending')
  for (const status of [undefined, 'revoked', 'draft', 'Verified ']) {
    assert.equal(await check(status), 'unconfirmed')
  }
})

test('only an issued letter is genuine', async () => {
  const check = (status) => verdict('IB-APP-1', registry({ letter: { documentRef: 'IB-APP-1', status } }))
  assert.equal(await check('issued'), 'genuine')
  assert.equal(await check('revoked'), 'unconfirmed')
  assert.equal(await check(undefined), 'unconfirmed')
})

test('a number the registry does not hold is missing', async () => {
  const result = await verifyDocument('IB-REC-9', registry({}))
  assert.deepEqual(result, { verdict: 'missing', kind: null, record: null })
})

test('no usable answer is never genuine or missing', async () => {
  const failures = [
    async () => { throw new TypeError('offline') },
    async () => reply(500, {}),
    async () => reply(404, { error: 'no such route' }),
    async () => reply(200, {}),
    async () => reply(200, { kind: 'other', record: { id: 'IB-REC-1', status: 'verified' } }),
    async () => ({ ok: true, status: 200, json: async () => { throw new SyntaxError('html') } }),
    async () => reply(200, { kind: 'receipt', record: { id: 'OTHER', status: 'verified' } }),
  ]
  for (const failure of failures) assert.equal(await verdict('IB-REC-1', failure), 'unreachable')
})
