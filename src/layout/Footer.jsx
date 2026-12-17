import { useContext } from 'react'
import { Link } from 'react-router-dom'
import { FaFacebookF, FaGithub, FaHandshake, FaInstagram, FaXTwitter } from 'react-icons/fa6'
import { storeContext } from '../context/storeContext'

function Footer() {
  const { isAuth } = useContext(storeContext)
  const year = new Date().getFullYear()

  const pageLinks = [
    { to: '/', label: isAuth ? 'Dashboard' : 'Home' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
    ...(isAuth ? [{ to: '/profile', label: 'Profile' }] : []),
  ]

  const accountLinks = isAuth
    ? [{ to: '/signout', label: 'Sign out' }]
    : [
        { to: '/login', label: 'Login' },
        { to: '/register', label: 'Register' },
      ]

  const socials = [
    { href: 'https://facebook.com', label: 'Facebook', icon: FaFacebookF },
    { href: 'https://x.com', label: 'X (Twitter)', icon: FaXTwitter },
    { href: 'https://instagram.com', label: 'Instagram', icon: FaInstagram },
    { href: 'https://github.com', label: 'GitHub', icon: FaGithub },
  ]

  return (
    <footer className="relative mt-auto w-full overflow-hidden border-t border-white/10 bg-gradient-to-br from-ink-900 via-ink-800 to-ink-900 text-gray-300">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-400/80 to-transparent" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-32 h-72 w-72 rounded-full bg-brand-500/10 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-12 lg:px-8">
        <div className="grid grid-cols-1 gap-8 text-center sm:grid-cols-2 sm:text-left lg:grid-cols-4">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-2">
            <Link
              to="/"
              className="group inline-flex items-center gap-2 text-xl font-bold tracking-tight text-white sm:text-2xl"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-700 shadow-lg shadow-brand-950/40 ring-1 ring-white/20 transition-transform duration-200 group-hover:rotate-[-6deg] group-hover:scale-105 sm:h-10 sm:w-10">
                <FaHandshake className="h-5 w-5 text-white sm:h-6 sm:w-6" aria-hidden="true" />
              </span>
              <span>
                Promise<span className="bg-gradient-to-r from-brand-300 to-white bg-clip-text text-transparent">App</span>
              </span>
            </Link>
            <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-gray-400 sm:mx-0">
              Keep track of the promises you make and the ones made to you —
              all in one place.
            </p>
          </div>

          {/* Pages */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-brand-300">
              Pages
            </h3>
            <ul className="mt-4 space-y-2">
              {pageLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="inline-flex text-sm transition-all duration-200 hover:translate-x-1 hover:text-brand-200"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-brand-300">
              Account
            </h3>
            <ul className="mt-4 space-y-2">
              {accountLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="inline-flex text-sm transition-all duration-200 hover:translate-x-1 hover:text-brand-200"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 flex flex-col items-center gap-4 border-t border-white/10 pt-6 sm:flex-row sm:justify-between">
          <p className="text-center text-xs text-gray-500 sm:text-left sm:text-sm">
            &copy; {year} PromiseApp. All rights reserved.
          </p>

          <div className="flex items-center gap-3">
            {socials.map(({ href, label, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-gray-400 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-brand-300/50 hover:bg-brand-600 hover:text-white hover:shadow-lg hover:shadow-brand-950/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
