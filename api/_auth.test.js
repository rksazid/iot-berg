import test from 'node:test'
import assert from 'node:assert/strict'
import { checkLogin, hashPassword, isLoginConfigured, readSession, sessionCookie } from './_auth.js'
import sessionHandler from './session.js'
import uploadHandler from './upload.js'
import { createHandler as createRegistry } from './registry.js'
import { createHandler as createVerify } from './verify.js'
import { createHandler as createPartners } from './partners.js'

const PASSWORD = 'correct horse battery'
const configure = () => {
  process.env.SESSION_SECRET = 'test-secret'
  process.env.ADMIN_PASSWORD_HASH = hashPassword(PASSWORD)
  process.env.MANAGER_PASSWORD_HASH = hashPassword('manager password')
  process.env.AUDITOR_PASSWORD_HASH = hashPassword('auditor password')
}
test.beforeEach(configure)

const cookieFor = (id, now) => sessionCookie(id, now).split(';')[0]
const USERS = { admin: 'usr_lead', manager: 'usr_mgr', auditor: 'usr_audit' }

async function call(handler, { method = 'GET', cookie = '', body, query = {} } = {}) {
  const res = {
    headers: {},
    setHeader(name, value) { this.headers[name.toLowerCase()] = value },
    status(code) { this.code = code; return this },
    json(value) { this.body = value; return this },
  }
  await handler({ method, headers: { cookie }, body, query }, res)
  return res
}

function fakeDb(state = {}) {
  const calls = []
  const db = {
    calls,
    isNeonConfigured: () => true,
    readAllFromNeon: async () => ({
      initialized: true, workOrders: [], receipts: [], partners: [], employees: [], employeeDocuments: [], ...state,
    }),
  }
  for (const kind of ['Receipt', 'WorkOrder', 'Partner', 'Employee', 'EmployeeDocument']) {
    for (const verb of ['upsert', 'delete']) {
      db[`${verb}${kind}Neon`] = async (value) => { calls.push([verb, kind, value]) }
    }
  }
  return db
}

test('login needs the right password for that account', () => {
  assert.equal(checkLogin('RKSAZID ', PASSWORD).role, 'admin')
  assert.equal(checkLogin('manager', 'manager password').role, 'manager')
  for (const [login, password] of [
    ['rksazid', 'rksazid'], ['rksazid', ''], ['manager', PASSWORD], ['nobody', PASSWORD], [undefined, PASSWORD], ['rksazid', { a: 1 }],
  ]) assert.equal(checkLogin(login, password), null)
})

test('nobody can sign in until a password and a secret are set', async () => {
  const cookie = cookieFor(USERS.admin)
  for (const name of ['SESSION_SECRET', 'ADMIN_PASSWORD_HASH']) {
    configure()
    delete process.env[name]
    assert.equal(checkLogin('rksazid', PASSWORD), null)
    assert.equal(readSession({ headers: { cookie } }), null)
  }
  delete process.env.SESSION_SECRET
  assert.equal(isLoginConfigured(), false)
  assert.equal((await call(sessionHandler, { method: 'POST', body: {} })).code, 503)
})

test('sessions expire, resist changes and end with a new password', () => {
  const cookie = cookieFor(USERS.auditor)
  const read = (value, now) => readSession({ headers: { cookie: value } }, now)
  assert.equal(read(`other=1; ${cookie}`).role, 'auditor')
  assert.equal(read(cookie, Date.now() + 13 * 3600 * 1000), null)

  const [, signature] = cookie.split('.')
  const forged = Buffer.from(JSON.stringify({ id: USERS.admin, expires: Date.now() + 1e9 })).toString('base64url')
  for (const bad of ['', 'ib_session=', 'ib_session=a.b', `ib_session=${forged}.${signature}`, `ib_session=${forged}`, `${cookie}.x`]) {
    assert.equal(read(bad), null)
  }
  process.env.AUDITOR_PASSWORD_HASH = hashPassword('a new password')
  assert.equal(read(cookie), null)
})

test('the session cookie is out of reach of scripts and other sites', async () => {
  const res = await call(sessionHandler, { method: 'POST', body: { identifier: 'rksazid', password: PASSWORD } })
  assert.equal(res.code, 200)
  for (const flag of ['HttpOnly', 'Secure', 'SameSite=Strict']) assert.ok(res.headers['set-cookie'].includes(flag))
  assert.ok(!JSON.stringify(res.body).includes('scrypt'))
  const wrong = await call(sessionHandler, { method: 'POST', body: { identifier: 'rksazid', password: 'x' } })
  assert.equal(wrong.code, 401)
  assert.equal(wrong.headers['set-cookie'], undefined)
})

test('the registry and uploads are closed without a session', async () => {
  const db = fakeDb()
  const registry = createRegistry(db)
  assert.equal((await call(registry)).code, 401)
  assert.equal((await call(registry, { query: { id: 'IB-REC-1' } })).code, 401)
  const write = await call(registry, { method: 'POST', body: { action: 'saveReceipt', receipt: { id: 'x', status: 'verified' } } })
  assert.equal(write.code, 401)
  assert.equal((await call(uploadHandler, { method: 'POST', body: { base64Data: 'aGk=' } })).code, 401)
  assert.equal((await call(uploadHandler, { method: 'POST', cookie: cookieFor(USERS.auditor), body: { base64Data: 'aGk=' } })).code, 403)
  assert.equal(write.headers['access-control-allow-origin'], undefined)
  assert.deepEqual(db.calls, [])
})

test('each role can do only its own actions', async () => {
  const expected = { admin: [200, 200], manager: [200, 403], auditor: [403, 403] }
  for (const [role, codes] of Object.entries(expected)) {
    const db = fakeDb()
    const registry = createRegistry(db)
    const cookie = cookieFor(USERS[role])
    assert.equal((await call(registry, { cookie })).code, 200)
    const save = await call(registry, { method: 'POST', cookie, body: { action: 'saveEmployee', employee: { id: 'e1' } } })
    const remove = await call(registry, { method: 'POST', cookie, body: { action: 'deleteReceipt', id: 'r1' } })
    assert.deepEqual([save.code, remove.code], codes, role)
    assert.equal(db.calls.length, codes.filter((code) => code === 200).length)
  }
})

test('unknown or incomplete actions are refused', async () => {
  const db = fakeDb()
  for (const body of [undefined, {}, { action: 'constructor' }, { action: 'bootstrap' }, { action: 'saveReceipt' }, { action: 'saveReceipt', receipt: {} }, { action: 'deleteReceipt', id: { a: 1 } }]) {
    assert.equal((await call(createRegistry(db), { method: 'POST', cookie: cookieFor(USERS.admin), body })).code, 400)
  }
  assert.deepEqual(db.calls, [])
})

test('the public lookup returns one record and only its public fields', async () => {
  const verify = createVerify(fakeDb({
    receipts: [
      { id: 'IB-REC-1', status: 'verified', amount: 5, internalNote: 'private' },
      { id: 'IB-REC-2', status: 'revoked', amount: 5, clientName: 'private' },
    ],
    employees: [{ id: 'e1', salaryBDT: 1 }],
    employeeDocuments: [{ id: 'd1', documentRef: 'IB-APP-1', status: 'issued', phone: 'private', title: 'Letter' }],
  }))
  const look = async (id) => (await call(verify, { query: { id } })).body
  assert.deepEqual(await look(' ib-rec-1'), { kind: 'receipt', record: { id: 'IB-REC-1', status: 'verified', amount: 5 } })
  assert.deepEqual(await look('IB-REC-2'), { kind: 'receipt', record: { id: 'IB-REC-2', status: 'revoked' } })
  assert.deepEqual(await look('IB-APP-1'), { kind: 'letter', record: { id: 'd1', documentRef: 'IB-APP-1', status: 'issued', title: 'Letter' } })
  assert.deepEqual(await look('e1'), { kind: null, record: null })
  for (const id of [undefined, '', '  ', ['a', 'b'], 'x'.repeat(81)]) {
    assert.equal((await call(verify, { query: { id } })).code, 400)
  }
})

test('public partners are active ones with safe links', async () => {
  const { body } = await call(createPartners(fakeDb({
    partners: [
      { id: 'p1', name: 'A', websiteUrl: 'https://a.test', logoUrl: '/logo.png', note: 'private' },
      { id: 'p2', name: 'B', websiteUrl: 'javascript:alert(1)', logoUrl: '//evil.test/x.png' },
      { id: 'p3', name: 'C', active: false },
    ],
  })))
  assert.deepEqual(body.partners, [
    { id: 'p1', name: 'A', websiteUrl: 'https://a.test', logoUrl: '/logo.png', logoDataUrl: null },
    { id: 'p2', name: 'B', websiteUrl: null, logoUrl: null, logoDataUrl: null },
  ])
})

test('server errors do not reach the visitor', async () => {
  const db = { ...fakeDb(), readAllFromNeon: async () => { throw new Error('postgres://user:pw@host') } }
  for (const make of [createVerify, createPartners, createRegistry]) {
    const res = await call(make(db), { cookie: cookieFor(USERS.admin), query: { id: 'x' } })
    assert.equal(res.code, 500)
    assert.ok(!JSON.stringify(res.body).includes('postgres'))
  }
})
