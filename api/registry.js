import * as neonDb from './_db.js'
import { requireRole } from './_auth.js'

const READERS = ['admin', 'manager', 'auditor']
const EDITORS = ['admin', 'manager']
const ADMINS = ['admin']

// Each action: who may do it, the body field it needs, and the database call.
const ACTIONS = {
  saveReceipt: { roles: EDITORS, field: 'receipt', run: 'upsertReceiptNeon' },
  deleteReceipt: { roles: ADMINS, field: 'id', run: 'deleteReceiptNeon' },
  saveWorkOrder: { roles: EDITORS, field: 'workOrder', run: 'upsertWorkOrderNeon' },
  deleteWorkOrder: { roles: ADMINS, field: 'id', run: 'deleteWorkOrderNeon' },
  savePartner: { roles: EDITORS, field: 'partner', run: 'upsertPartnerNeon' },
  deletePartner: { roles: ADMINS, field: 'id', run: 'deletePartnerNeon' },
  saveEmployee: { roles: EDITORS, field: 'employee', run: 'upsertEmployeeNeon' },
  deleteEmployee: { roles: ADMINS, field: 'id', run: 'deleteEmployeeNeon' },
  saveEmployeeDocument: { roles: EDITORS, field: 'document', run: 'upsertEmployeeDocumentNeon' },
  deleteEmployeeDocument: { roles: ADMINS, field: 'id', run: 'deleteEmployeeDocumentNeon' },
}

const isUsable = (field, value) =>
  field === 'id'
    ? typeof value === 'string' && value !== ''
    : Boolean(value) && typeof value === 'object' && typeof value.id === 'string' && value.id !== ''

/** The full registry, for signed-in staff only. Public reads use /api/verify and /api/partners. */
export function createHandler(db) {
  return async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store')
    if (req.method !== 'GET' && req.method !== 'POST') {
      return res.status(405).json({ error: 'Method not allowed' })
    }

    const user = requireRole(req, res, READERS)
    if (!user) return undefined

    try {
      if (req.method === 'POST') {
        const body = req.body || {}
        const action = Object.hasOwn(ACTIONS, body.action) ? ACTIONS[body.action] : null
        if (!action || !isUsable(action.field, body[action.field])) {
          return res.status(400).json({ error: 'Unsupported action or missing data' })
        }
        if (!action.roles.includes(user.role)) {
          return res.status(403).json({ error: 'Your account cannot do this.' })
        }
        if (!db.isNeonConfigured()) throw new Error('DATABASE_URL is not set')
        await db[action.run](body[action.field])
        return res.status(200).json({ success: true, storageBackend: 'neon-postgres' })
      }

      const state = await db.readAllFromNeon()
      if (!state) throw new Error('DATABASE_URL is not set')
      return res.status(200).json({ ...state, storageBackend: 'neon-postgres' })
    } catch (err) {
      console.error('Registry API error:', err)
      return res.status(500).json({ error: 'The registry could not finish this. Try again.' })
    }
  }
}

export default createHandler(neonDb)
