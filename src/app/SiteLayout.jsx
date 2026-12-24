import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Icon } from '../components/ui/Icon'

const TEAM_LEAD_URL = 'https://rksazid.github.io/'

const navigationLinks = [
  { to: '/', label: 'Overview' },
  { to: '/projects', label: 'Projects' },
  { to: '/convert', label: 'Document Studio' },
  { to: '/passport-photo', label: 'Passport Photo' },
]

const footerColumns = [
  {
    title: 'Projects',
    links: [
      { href: 'https://dakhil-2012-khulna-alia.vercel.app/', label: 'Dakhil 2012' },
      { href: 'https://easy-check-in-app.vercel.app/', label: 'Easy Check-In' },
      { href: 'https://quranwordbyword.onrender.com/', label: 'Quran Word by Word' },
      { href: 'https://newagekidsschool.com/', label: 'New Age Kids School' },
      { href: 'https://github.com/rksazid/pdf-lagbe', label: 'pdf-lagbe on GitHub' },
      { to: '/projects?tab=api', label: 'pdf-lagbe API' },
    ],
  },
  {
    title: 'Tools',
    links: [
      { to: '/convert', label: 'Document Studio' },
      { to: '/convert/html', label: 'HTML to PDF' },
      { to: '/convert/markdown', label: 'Markdown to PDF' },
      { to: '/convert/docx', label: 'Word to PDF' },
      { to: '/passport-photo', label: 'Passport photo' },
      { to: '/#architecture', label: 'How files are handled' },
    ],
  },
  {
    title: 'Clients and staff',
    links: [
      { to: '/verify', label: 'Verify a receipt' },
      { to: '/admin', label: 'Admin portal' },
      { to: '/admin/work-orders', label: 'Work orders' },
      { to: '/admin/receipts', label: 'Payment receipts' },
    ],
  },
  {
    title: 'Team lead',
    links: [
      { href: TEAM_LEAD_URL, label: 'MD. Rezaul Karim' },
      { href: 'https://github.com/rksazid', label: 'GitHub' },
      { href: 'https://www.linkedin.com/in/rksazid/', label: 'LinkedIn' },
      { href: 'mailto:rksazid@gmail.com', label: 'Email' },
    ],
  },
]

function FooterLink({ link }) {
  if (link.to) return <Link to={link.to}>{link.label}</Link>
  const external = link.href.startsWith('http')
  return (
    <a href={link.href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {link.label}
    </a>
  )
}

export function SiteLayout() {
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  // React Router does not scroll to hash targets on its own.
  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
  }, [location.hash, location.pathname])

  const closeMenu = () => setMenuOpen(false)

  return (
    <div className="site-shell site-ui">
      <header className="top">
        <div className="wrap top-row">
          <Link className="wordmark" to="/" aria-label="IoT-Berg home">
            <img src="/icons/icon-192.png" alt="" width="32" height="32" />
            <span>IoT-Berg</span>
          </Link>

          <button
            className="top-toggle"
            type="button"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            onClick={() => setMenuOpen((current) => !current)}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} size={20} />
          </button>

          <div id="site-menu" className={`top-menu${menuOpen ? ' is-open' : ''}`}>
            <nav className="top-nav" aria-label="Main">
              {navigationLinks.map((link) => (
                <NavLink key={link.to} end={link.to === '/'} to={link.to} onClick={closeMenu}>
                  {link.label}
                </NavLink>
              ))}
              <a href={TEAM_LEAD_URL} target="_blank" rel="noopener noreferrer" onClick={closeMenu}>
                Team lead
                <Icon name="arrowUpRight" />
              </a>
            </nav>
            <Link className="button button-primary button-sm" to="/convert" onClick={closeMenu}>
              Open studio
            </Link>
          </div>
        </div>
      </header>

      <main className="site-main">
        <Outlet />
      </main>

      <footer className="foot">
        <div className="wrap">
          <div className="foot-top">
            <div className="foot-brand">
              <img
                src="/brand/iotberg-logo-horizontal.png"
                alt="IoT-Berg: web, mobile, API, cloud, IoT"
                width="180"
                height="60"
              />
              <p>Web apps for schools, communities and businesses, and a free PDF converter</p>
            </div>
            {footerColumns.map((column) => (
              <nav className="foot-col" key={column.title} aria-label={column.title}>
                <h2>{column.title}</h2>
                {column.links.map((link) => (
                  <FooterLink key={link.label} link={link} />
                ))}
              </nav>
            ))}
          </div>
          <p className="foot-legal">© {new Date().getFullYear()} IoT-Berg</p>
        </div>
      </footer>
    </div>
  )
}
