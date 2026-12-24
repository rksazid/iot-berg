import { useState, useEffect } from 'react'
import { NavLink, Link, Outlet, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { workOrderStore } from '../../lib/workOrderStore'
import { Icon } from '../../components/ui/Icon'

const pages = [
  { to: '/admin', label: 'Dashboard', icon: 'dashboard', end: true },
  { to: '/admin/work-orders', label: 'Work orders', icon: 'order' },
  { to: '/admin/receipts', label: 'Receipts', icon: 'receipt', end: true },
  { to: '/admin/employees', label: 'Employees', icon: 'people' },
  { to: '/admin/partners', label: 'Partners', icon: 'building' },
]

export function AdminLayout() {
  const { currentUser, isAuthenticated, logout, hasRole } = useAuth()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [synced, setSynced] = useState(true)
  const [storageBackend, setStorageBackend] = useState(() => workOrderStore.getStorageBackend())

  useEffect(() => {
    setMenuOpen(false)
    window.scrollTo(0, 0)
  }, [location.pathname])

  useEffect(() => {
    if (!menuOpen) return undefined
    const closeOnEscape = (e) => e.key === 'Escape' && setMenuOpen(false)
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [menuOpen])

  useEffect(() => {
    if (!isAuthenticated) return
    workOrderStore.syncFromCloud().then((res) => {
      setSynced(res.synced)
      setStorageBackend(res.storageBackend)
    })
  }, [isAuthenticated])

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />
  }

  const closeMenu = () => setMenuOpen(false)

  return (
    <div className={`site-ui admin${menuOpen ? ' is-menu-open' : ''}`}>
      <header className="admin-bar">
        <button
          type="button"
          className="icon-button"
          aria-label="Open menu"
          aria-expanded={menuOpen}
          aria-controls="admin-side"
          onClick={() => setMenuOpen(true)}
        >
          <Icon name="menu" size={20} />
        </button>
        <Link className="wordmark" to="/admin">
          <img src="/icons/icon-192.png" alt="" width="28" height="28" />
          <span>IoT-Berg</span>
        </Link>
      </header>

      {menuOpen && <div className="admin-scrim" onClick={closeMenu} aria-hidden="true" />}

      <aside className="admin-side" id="admin-side">
        <div className="admin-side-top">
          <Link className="wordmark" to="/admin" onClick={closeMenu}>
            <img src="/icons/icon-192.png" alt="" width="32" height="32" />
            <span>IoT-Berg</span>
          </Link>
          <button type="button" className="icon-button admin-side-close" aria-label="Close menu" onClick={closeMenu}>
            <Icon name="close" size={20} />
          </button>
        </div>

        <nav className="admin-nav" aria-label="Admin">
          {pages.map((page) => (
            <NavLink key={page.to} to={page.to} end={page.end} onClick={closeMenu}>
              <Icon name={page.icon} size={18} />
              {page.label}
            </NavLink>
          ))}
        </nav>

        <nav className="admin-nav" aria-label="Shortcuts">
          {hasRole(['admin', 'manager']) && (
            <NavLink to="/admin/receipts/new" onClick={closeMenu}>
              <Icon name="plus" size={18} />
              New receipt
            </NavLink>
          )}
          <Link to="/verify" target="_blank" rel="noopener noreferrer">
            <Icon name="shield" size={18} />
            Verify a document
          </Link>
          <Link to="/">
            <Icon name="arrowUpRight" size={18} />
            Public website
          </Link>
        </nav>

        <div className="admin-user">
          <p className="sub">
            {synced
              ? `Records in ${storageBackend === 'neon-postgres' ? 'Neon Postgres' : 'Vercel Blob'}`
              : 'Offline copy, records did not load'}
          </p>
          <div>
            <img src={currentUser.avatar || '/team/rezaul-karim-avatar.png'} alt="" width="36" height="36" />
            <p>
              <span>{currentUser.name}</span>
              <span className="sub">{currentUser.designation || currentUser.role}</span>
            </p>
            <button type="button" className="icon-button" onClick={logout} title="Sign out" aria-label="Sign out">
              <Icon name="logOut" />
            </button>
          </div>
        </div>
      </aside>

      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  )
}
