import { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Field } from '../../components/admin/ui'

export function LoginPage() {
  const { login, isAuthenticated, currentUser } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const from = location.state?.from?.pathname || '/admin'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await login(identifier, password)
      navigate(from, { replace: true })
    } catch (err) {
      setError(err.message || 'Sign in did not work. Check your email and password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="site-ui login">
      <div className="login-card">
        <Link className="wordmark" to="/">
          <img src="/icons/icon-192.png" alt="" width="32" height="32" />
          <span>IoT-Berg</span>
        </Link>

        {isAuthenticated ? (
          <>
            <div>
              <h1>You are signed in</h1>
              <p>As {currentUser.name}</p>
            </div>
            <Link to="/admin" className="button button-primary">Open the dashboard</Link>
          </>
        ) : (
          <>
            <div>
              <h1>Staff sign in</h1>
              <p>Work orders, receipts and employee letters</p>
            </div>
            {error && <p className="notice is-bad" role="alert">{error}</p>}
            <form onSubmit={handleSubmit} className="login-form">
              <Field
                id="identifier"
                label="Email or username"
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
              />
              <Field
                id="password"
                label="Password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button type="submit" className="button button-primary" disabled={loading}>
                {loading ? 'Signing in' : 'Sign in'}
              </button>
            </form>
          </>
        )}
        <Link className="text-link" to="/">Back to the website</Link>
      </div>
    </main>
  )
}
