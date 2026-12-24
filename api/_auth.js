// Admin accounts, password checks and signed session cookies.
//
// Password hashes and the signing secret live in environment variables only.
// An account without a hash, or a site without SESSION_SECRET, cannot sign in.
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'

const COOKIE = 'ib_session'
const SESSION_SECONDS = 12 * 60 * 60

const ACCOUNTS = [
  {
    hashVariable: 'ADMIN_PASSWORD_HASH',
    logins: ['rksazid', 'rksazid@gmail.com', 'admin@iotberg.com', 'admin@iot-berg.com', 'lead@iotberg.com'],
    profile: {
      id: 'usr_lead',
      name: 'MD. Rezaul Karim',
      username: 'rksazid',
      email: 'rksazid@gmail.com',
      role: 'admin',
      designation: 'Project Manager & Team Lead',
      company: 'IoT-Berg Engineering',
      avatar: '/team/rezaul-karim-avatar.png',
    },
  },
  {
    hashVariable: 'MANAGER_PASSWORD_HASH',
    logins: ['manager', 'finance@iotberg.com', 'finance@iotberg.cloud', 'manager@iotberg.com'],
    profile: {
      id: 'usr_mgr',
      name: 'Finance & Ops Manager',
      username: 'manager',
      email: 'finance@iotberg.com',
      role: 'manager',
      designation: 'Finance & Accounts Specialist',
      company: 'IoT-Berg Engineering',
      avatar: null,
    },
  },
  {
    hashVariable: 'AUDITOR_PASSWORD_HASH',
    logins: ['auditor', 'auditor@iotberg.com', 'auditor@iotberg.cloud'],
    profile: {
      id: 'usr_audit',
      name: 'Compliance Auditor',
      username: 'auditor',
      email: 'auditor@iotberg.com',
      role: 'auditor',
      designation: 'External Audit & Verification',
      company: 'Audit Compliance',
      avatar: null,
    },
  },
]

const hashOf = (account) => process.env[account.hashVariable]?.trim() || ''

export function hashPassword(password) {
  const salt = randomBytes(16)
  return `scrypt:${salt.toString('base64url')}:${scryptSync(password, salt, 32).toString('base64url')}`
}

function passwordMatches(password, stored) {
  const [scheme, salt, hash] = stored.split(':')
  if (scheme !== 'scrypt' || !salt || !hash) return false
  const expected = Buffer.from(hash, 'base64url')
  const actual = scryptSync(password, Buffer.from(salt, 'base64url'), 32)
  return expected.length === actual.length && timingSafeEqual(expected, actual)
}

// The password hash is part of the key, so a new password ends old sessions.
function sign(payload, account) {
  return createHmac('sha256', `${process.env.SESSION_SECRET}:${hashOf(account)}`).update(payload).digest()
}

const canSignIn = (account) => Boolean(process.env.SESSION_SECRET && hashOf(account))

export const isLoginConfigured = () => ACCOUNTS.some(canSignIn)

// Compared against when the login is unknown, so both cases take equally long.
const DECOY_HASH = hashPassword(randomBytes(16).toString('hex'))

export function checkLogin(identifier, password) {
  if (typeof identifier !== 'string' || typeof password !== 'string' || password.length > 200) return null
  const login = identifier.trim().toLowerCase()
  const account = ACCOUNTS.find((item) => item.logins.includes(login) && canSignIn(item))
  const matches = passwordMatches(password, account ? hashOf(account) : DECOY_HASH)
  return account && matches ? account.profile : null
}

const cookie = (value, maxAge) =>
  `${COOKIE}=${value}; Path=/api; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Strict`

export function sessionCookie(userId, now = Date.now()) {
  const account = ACCOUNTS.find((item) => item.profile.id === userId)
  const payload = Buffer.from(
    JSON.stringify({ id: userId, expires: now + SESSION_SECONDS * 1000 }),
  ).toString('base64url')
  return cookie(`${payload}.${sign(payload, account).toString('base64url')}`, SESSION_SECONDS)
}

export const clearedCookie = () => cookie('', 0)

export function readSession(req, now = Date.now()) {
  const header = req.headers?.cookie || ''
  const token = header
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${COOKIE}=`))
    ?.slice(COOKIE.length + 1)
  if (!token) return null
  const [payload, signature, ...rest] = token.split('.')
  if (!payload || !signature || rest.length) return null
  try {
    const { id, expires } = JSON.parse(Buffer.from(payload, 'base64url').toString())
    const account = ACCOUNTS.find((item) => item.profile.id === id)
    if (!account || !canSignIn(account)) return null
    const expected = sign(payload, account)
    const actual = Buffer.from(signature, 'base64url')
    if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null
    return typeof expires === 'number' && expires > now ? account.profile : null
  } catch {
    return null
  }
}

/** Returns the signed-in user, or answers 401 or 403 and returns null. */
export function requireRole(req, res, roles) {
  const user = readSession(req)
  if (!user) {
    res.status(401).json({ error: 'Sign in to continue.' })
    return null
  }
  if (!roles.includes(user.role)) {
    res.status(403).json({ error: 'Your account cannot do this.' })
    return null
  }
  return user
}
