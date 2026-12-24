import { checkLogin, clearedCookie, isLoginConfigured, readSession, sessionCookie } from './_auth.js'

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')

  if (req.method === 'GET') {
    return res.status(200).json({ user: readSession(req) })
  }

  if (req.method === 'POST') {
    if (!isLoginConfigured()) {
      return res.status(503).json({ error: 'Admin sign in is not set up yet. See "Admin access" in the README.' })
    }
    const user = checkLogin(req.body?.identifier, req.body?.password)
    if (!user) return res.status(401).json({ error: 'Wrong email, username or password.' })
    res.setHeader('Set-Cookie', sessionCookie(user.id))
    return res.status(200).json({ user })
  }

  if (req.method === 'DELETE') {
    res.setHeader('Set-Cookie', clearedCookie())
    return res.status(200).json({ user: null })
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
