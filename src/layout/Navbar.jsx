import { useContext, useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { HiOutlineMenu, HiX } from 'react-icons/hi'
import {
  FaArrowRightFromBracket,
  FaChevronDown,
  FaGauge,
  FaHandshake,
  FaUser,
} from 'react-icons/fa6'
import { storeContext } from '../context/storeContext'
import SignoutDialog from '../components/SignoutDialog'
import { getEmail, getInitials } from '../utils/user'

function Navbar() {
  const { isAuth, token, profile, promises } = useContext(storeContext)
  const { pathname } = useLocation()
  // Which menu is open ('nav' or 'profile') and the page it was opened on,
  // so menus close by themselves when the page changes
  const [openMenu, setOpenMenu] = useState(null)
  const [showSignout, setShowSignout] = useState(false)
  const profileMenuRef = useRef(null)

  const isNavOpen = openMenu?.name === 'nav' && openMenu.path === pathname
  const isProfileOpen = isAuth && openMenu?.name === 'profile' && openMenu.path === pathname

  const userEmail = getEmail(token)
  const initials = getInitials(profile?.fullName, userEmail)
  const pendingCount = promises.filter((p) => p.status === 'pending').length

  function toggleMenu(name) {
    setOpenMenu((prev) =>
      prev?.name === name && prev.path === pathname ? null : { name, path: pathname },
    )
  }

  const closeMenus = () => setOpenMenu(null)

  // Close the mobile menu if the screen grows to desktop size
  useEffect(() => {
    const media = window.matchMedia('(min-width: 768px)')
    const handleChange = (e) => e.matches && setOpenMenu((prev) => (prev?.name === 'nav' ? null : prev))
    media.addEventListener('change', handleChange)
    return () => media.removeEventListener('change', handleChange)
  }, [])

  // Close the profile menu on outside click, and any menu on Escape
  useEffect(() => {
    if (!openMenu) return
    const handleClick = (e) => {
      if (openMenu.name === 'profile' && !profileMenuRef.current?.contains(e.target)) closeMenus()
    }
    const handleKey = (e) => e.key === 'Escape' && closeMenus()
    document.addEventListener('mousedown', handleClick)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleClick)
      document.removeEventListener('keydown', handleKey)
    }
  }, [openMenu])

  function openSignout() {
    closeMenus()
    setShowSignout(true)
  }

  const links = [
    { to: '/', label: isAuth ? 'Dashboard' : 'Home', badge: isAuth ? pendingCount : 0 },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
  ]

  const linkClass = ({ isActive }, mobile = false) =>
    `flex items-center gap-2 ${mobile ? 'w-full justify-between rounded-xl px-4 py-3' : 'rounded-full px-3 py-2 lg:px-4'} text-sm font-semibold transition-all duration-200 lg:text-base ${
      isActive
        ? 'bg-gradient-to-r from-brand-600 to-brand-500 text-white shadow-lg shadow-brand-950/30'
        : 'text-gray-300 hover:bg-white/10 hover:text-white'
    }`

  const renderLinks = (mobile = false) =>
    links.map((link) => (
      <NavLink
        key={link.to}
        to={link.to}
        end
        className={(linkState) => linkClass(linkState, mobile)}
        onClick={closeMenus}
      >
        {link.label}
        {link.badge > 0 && (
          <span
            className="rounded-full bg-pending-400 px-1.5 text-xs font-bold text-gray-900"
            title={`${link.badge} pending ${link.badge === 1 ? 'promise' : 'promises'}`}
          >
            {link.badge}
          </span>
        )}
      </NavLink>
    ))

  const menuItemClass =
    'group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-gray-700 transition-all duration-200 hover:bg-brand-50 hover:text-brand-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500'

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-gradient-to-r from-ink-900 via-ink-800 to-ink-900 shadow-lg shadow-ink-950/20 backdrop-blur-xl">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-300/80 to-transparent" />
        <nav className="relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <Link
            to="/"
            onClick={closeMenus}
            className="group inline-flex shrink-0 items-center gap-2 text-xl font-bold tracking-tight text-white sm:text-2xl"
          >
            <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-700 shadow-lg shadow-brand-950/40 ring-1 ring-white/20 transition-transform duration-200 group-hover:rotate-[-6deg] group-hover:scale-105 sm:h-10 sm:w-10">
              <span aria-hidden="true" className="absolute inset-0 rounded-xl bg-brand-300/30 blur-md transition-opacity group-hover:opacity-100" />
              <FaHandshake className="h-5 w-5 text-white sm:h-6 sm:w-6" aria-hidden="true" />
            </span>
            <span>
              Promise<span className="bg-gradient-to-r from-brand-300 to-white bg-clip-text text-transparent">App</span>
            </span>
          </Link>

          {/* Right side: links, menu button and profile icon */}
          <div className="flex items-center gap-1 sm:gap-2 lg:gap-3">
            {/* Desktop / tablet links */}
            <div className="hidden items-center gap-1 rounded-full border border-white/10 bg-black/10 p-1 md:flex lg:gap-2">{renderLinks()}</div>

            {/* Login / Register when signed out */}
            {!isAuth && (
              <div className="hidden items-center gap-2 md:ml-2 md:flex">
                <Link
                  to="/login"
                  className="rounded-full px-4 py-2 text-sm font-semibold text-gray-300 transition-colors hover:bg-white/10 hover:text-white"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-full bg-gradient-to-r from-brand-600 to-brand-500 px-5 py-2 text-sm font-bold text-white shadow-md shadow-brand-950/30 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand-950/40"
                >
                  Register
                </Link>
              </div>
            )}

            {/* Menu (three lines) button, small screens */}
            <button
              type="button"
              onClick={() => toggleMenu('nav')}
              className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/5 p-2 text-gray-200 transition-colors hover:bg-white/10 hover:text-white focus:outline-none focus:ring-2 focus:ring-brand-400 md:hidden"
              aria-controls="mobile-menu"
              aria-expanded={isNavOpen}
              aria-label={isNavOpen ? 'Close menu' : 'Open menu'}
            >
              {isNavOpen ? <HiX className="h-6 w-6" /> : <HiOutlineMenu className="h-6 w-6" />}
            </button>

            {/* Profile icon and dropdown */}
            {isAuth && (
              <div className="relative md:ml-2" ref={profileMenuRef}>
                <button
                  type="button"
                  onClick={() => toggleMenu('profile')}
                  className={`flex items-center gap-2 rounded-full border p-1 pr-2 text-gray-300 transition-all duration-200 hover:text-white focus:outline-none focus:ring-2 focus:ring-brand-400 ${
                    isProfileOpen
                      ? 'border-brand-300/40 bg-white/10 text-white shadow-lg shadow-brand-950/20'
                      : 'border-transparent hover:border-white/10 hover:bg-white/5'
                  }`}
                  aria-haspopup="menu"
                  aria-expanded={isProfileOpen}
                  aria-label={isProfileOpen ? 'Close profile menu' : 'Open profile menu'}
                >
                  <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-brand-300 via-brand-500 to-brand-800 text-sm font-bold text-white ring-2 ring-white/25 shadow-lg shadow-brand-950/30 sm:h-10 sm:w-10">
                    {profile?.profileImageUrl ? (
                      <img
                        src={profile.profileImageUrl}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      initials || <FaUser aria-hidden="true" />
                    )}
                  </span>
                  <span className="hidden max-w-28 text-left lg:block">
                    <span className="block truncate text-xs font-bold text-white">
                      {profile?.fullName?.split(' ')[0] || 'My account'}
                    </span>
                    <span className="block text-[10px] font-medium text-brand-200">
                      Account
                    </span>
                  </span>
                  <FaChevronDown
                    className={`h-3 w-3 text-brand-200 transition-transform duration-200 ${
                      isProfileOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isProfileOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-3 w-[min(21rem,calc(100vw-2rem))] origin-top-right overflow-hidden rounded-3xl border border-white/60 bg-white p-1.5 text-gray-800 shadow-2xl shadow-ink-950/35 ring-1 ring-black/5"
                  >
                    <div className="relative overflow-hidden rounded-[1.25rem] bg-gradient-to-br from-ink-900 via-ink-800 to-brand-900 p-4 text-white">
                      <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-12 h-32 w-32 rounded-full bg-brand-400/25 blur-2xl" />
                      <div className="relative flex items-center gap-3">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-brand-300 to-brand-700 text-sm font-bold text-white shadow-lg ring-2 ring-white/25">
                        {profile?.profileImageUrl ? (
                          <img
                            src={profile.profileImageUrl}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          initials || <FaUser aria-hidden="true" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-200">
                          Signed in as
                        </p>
                        <p className="mt-0.5 truncate text-sm font-bold text-white">
                          {profile?.fullName || 'My account'}
                        </p>
                        <p className="truncate text-xs text-gray-300">{userEmail}</p>
                      </div>
                    </div>
                    {pendingCount > 0 && (
                      <div className="relative mt-3 flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                        <span className="text-xs text-gray-200">Promises waiting on you</span>
                        <span className="rounded-full bg-pending-400 px-2 py-0.5 text-xs font-extrabold text-ink-900">
                          {pendingCount}
                        </span>
                      </div>
                    )}
                    </div>

                    <div className="space-y-1 p-1.5">
                    <Link to="/profile" role="menuitem" onClick={closeMenus} className={menuItemClass}>
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-100 text-brand-700 transition-colors group-hover:bg-brand-200">
                        <FaUser aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold">My profile</span>
                        <span className="block text-xs text-gray-500 group-hover:text-brand-700">Manage your account</span>
                      </span>
                      <FaChevronDown className="h-3 w-3 -rotate-90 text-gray-300 transition-colors group-hover:text-brand-600" aria-hidden="true" />
                    </Link>
                    <Link to="/" role="menuitem" onClick={closeMenus} className={menuItemClass}>
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-100 text-ink-700 transition-colors group-hover:bg-ink-800 group-hover:text-white">
                        <FaGauge aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold">Dashboard</span>
                        <span className="block text-xs text-gray-500 group-hover:text-brand-700">Your promise overview</span>
                      </span>
                      <FaChevronDown className="h-3 w-3 -rotate-90 text-gray-300 transition-colors group-hover:text-brand-600" aria-hidden="true" />
                    </Link>
                    </div>

                    <div className="border-t border-gray-100 p-1.5">

                    <button
                      type="button"
                      role="menuitem"
                      onClick={openSignout}
                      className="group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-bold text-broken-600 transition-all hover:bg-broken-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-broken-400"
                    >
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-broken-50 text-broken-600 transition-colors group-hover:bg-broken-100">
                        <FaArrowRightFromBracket aria-hidden="true" />
                      </span>
                      Sign out of PromiseApp
                    </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </nav>

        {/* Mobile menu */}
        <div
          id="mobile-menu"
          className={`overflow-hidden border-t border-white/10 bg-ink-900/95 transition-all duration-300 ease-in-out md:hidden ${
            isNavOpen ? 'max-h-96 opacity-100' : 'max-h-0 border-t-0 opacity-0'
          }`}
        >
          <div className="space-y-1 px-4 pb-4 pt-3">
            <p className="mb-2 px-2 text-[10px] font-bold uppercase tracking-[0.18em] text-brand-300">
              Explore
            </p>
            {renderLinks(true)}

            {!isAuth && (
              <div className="mt-3 flex flex-col gap-2 border-t border-white/10 pt-3 sm:flex-row">
                <Link
                  to="/login"
                  onClick={closeMenus}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-center text-sm font-semibold text-gray-200 transition-colors hover:bg-white/10"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={closeMenus}
                  className="w-full rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 px-4 py-2.5 text-center text-sm font-bold text-white shadow-md shadow-brand-950/30 transition-all hover:brightness-110"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {showSignout && (
        <SignoutDialog
          onCancel={() => setShowSignout(false)}
          onSignedOut={() => setShowSignout(false)}
        />
      )}
    </>
  )
}

export default Navbar
