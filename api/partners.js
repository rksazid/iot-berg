import * as neonDb from './_db.js'
import { publicPartners } from './_public.js'

/** Active partners for the home page. */
export function createHandler(db) {
  return async function handler(req, res) {
    if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })
    try {
      const state = await db.readAllFromNeon()
      if (!state) throw new Error('DATABASE_URL is not set')
      res.setHeader('Cache-Control', 'public, max-age=60')
      return res.status(200).json({ partners: publicPartners(state.partners) })
    } catch (err) {
      console.error('Partners API error:', err)
      return res.status(500).json({ error: 'The partner list is not available.' })
    }
  }
}

export default createHandler(neonDb)
