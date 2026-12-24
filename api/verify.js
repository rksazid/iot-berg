import * as neonDb from './_db.js'
import { findDocument } from './_public.js'

/** Public lookup of one receipt or letter by its number. */
export function createHandler(db) {
  return async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store')
    if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })
    const id = req.query?.id
    if (typeof id !== 'string' || !id.trim() || id.length > 80) {
      return res.status(400).json({ error: 'A document number is needed.' })
    }
    try {
      const state = await db.readAllFromNeon()
      if (!state) throw new Error('DATABASE_URL is not set')
      return res.status(200).json(findDocument(state, id))
    } catch (err) {
      console.error('Verify API error:', err)
      return res.status(500).json({ error: 'The registry did not answer.' })
    }
  }
}

export default createHandler(neonDb)
