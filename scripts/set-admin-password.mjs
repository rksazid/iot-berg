// Sets the password of an admin account.
//
//   npm run admin:password                       asks for a password, saves its hash in Vercel, redeploys
//   npm run admin:password -- manager            the same for another account: admin, manager or auditor
//   npm run admin:password -- admin --print      prints lines for .env.local instead
//
// Only a hash leaves this script. Setting a password signs everyone out.
import { randomBytes } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { createInterface } from 'node:readline'
import { Writable } from 'node:stream'
import { hashPassword } from '../api/_auth.js'

const SITE = 'iot-berg.vercel.app'
const MIN_LENGTH = 14

const args = process.argv.slice(2)
const print = args.includes('--print')
const account = args.find((arg) => !arg.startsWith('--')) || 'admin'
if (!['admin', 'manager', 'auditor'].includes(account)) {
  console.error('Choose admin, manager or auditor.')
  process.exit(1)
}

const silent = new Writable({ write: (chunk, encoding, done) => done() })
const input = createInterface({ input: process.stdin, output: silent, terminal: process.stdin.isTTY })
const lines = input[Symbol.asyncIterator]()
async function ask(question) {
  process.stderr.write(question)
  const { value = '' } = await lines.next()
  process.stderr.write('\n')
  return value
}

const password = await ask(`New password for ${account} (at least ${MIN_LENGTH} characters, not shown): `)
const again = await ask('Type it again: ')
input.close()
if (password.length < MIN_LENGTH || password !== again) {
  console.error(password === again ? 'That password is too short.' : 'The two passwords do not match.')
  process.exit(1)
}

const variables = {
  [`${account.toUpperCase()}_PASSWORD_HASH`]: hashPassword(password),
  SESSION_SECRET: randomBytes(32).toString('base64url'),
}

if (print) {
  for (const [name, value] of Object.entries(variables)) console.log(`${name}=${value}`)
  process.exit(0)
}

function vercel(vercelArgs, stdin) {
  const { status } = spawnSync('npx', ['vercel', ...vercelArgs], {
    input: stdin,
    stdio: [stdin ? 'pipe' : 'inherit', 'inherit', 'inherit'],
  })
  if (status !== 0) {
    console.error('Vercel did not accept that. Run "npx vercel login", then try again.')
    process.exit(1)
  }
}

for (const [name, value] of Object.entries(variables)) {
  vercel(['env', 'add', name, '--environment', 'production', '--sensitive', '--force', '--yes'], value)
}
vercel(['redeploy', SITE, '--environment', 'production'])
console.log(`Done. Sign in at https://${SITE}/admin/login`)
