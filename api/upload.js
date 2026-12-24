import { put } from '@vercel/blob'
import { requireRole } from './_auth.js'

const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
const MAX_BYTES = 3 * 1024 * 1024

/** Stores a signature or partner logo. Staff only. */
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  if (!requireRole(req, res, ['admin', 'manager'])) return undefined

  const { filename, base64Data, contentType = 'image/png' } = req.body || {}
  if (typeof base64Data !== 'string' || !base64Data) {
    return res.status(400).json({ error: 'The image is missing.' })
  }
  if (!IMAGE_TYPES.includes(contentType)) {
    return res.status(400).json({ error: 'Use a PNG, JPEG, WebP or SVG image.' })
  }
  const buffer = Buffer.from(base64Data.replace(/^data:[^,]*,/, ''), 'base64')
  if (!buffer.length || buffer.length > MAX_BYTES) {
    return res.status(400).json({ error: 'The image must be 3 MB or smaller.' })
  }

  try {
    const name = String(filename || 'image').replace(/[^A-Za-z0-9._-]+/g, '-').slice(-80)
    const blob = await put(`uploads/${name}`, buffer, {
      access: 'public',
      contentType,
      token: process.env.BLOB_READ_WRITE_TOKEN,
      addRandomSuffix: true,
    })
    return res.status(200).json({ success: true, url: blob.url })
  } catch (err) {
    console.error('Image upload failed:', err)
    return res.status(500).json({ error: 'The image could not be stored. Try again.' })
  }
}
