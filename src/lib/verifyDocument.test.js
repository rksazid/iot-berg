import test from 'node:test'
import assert from 'node:assert/strict'
import { verifyDocument } from './verifyDocument.js'

const reply = (status, body) => ({ ok: status < 400, status, json: async () => body })
const registry = ({ receipt = null, letters = [] }) => async (url) =>
  url.includes('?id=')
    ? reply(receipt ? 200 : 404, { receipt, initialized: true })
    : reply(200, { initialized: true, employeeDocuments: letters })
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
  const check = (status) => verdict('IB-APP-1', registry({ letters: [{ documentRef: 'IB-APP-1', status }] }))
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
    async () => reply(404, { initialized: false, receipt: null }),
    async () => ({ ok: true, status: 200, json: async () => { throw new SyntaxError('html') } }),
    async () => reply(200, { initialized: true, receipt: { id: 'OTHER', status: 'verified' } }),
    async (url) => (url.includes('?id=') ? reply(404, { initialized: true }) : reply(500, {})),
  ]
  for (const failure of failures) assert.equal(await verdict('IB-REC-1', failure), 'unreachable')
})
