import { useContext, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { FaArrowRight, FaArrowRightFromBracket } from 'react-icons/fa6'
import { storeContext } from '../context/storeContext'

/**
 * Sign out confirmation.
 * - Default: a pop-up over the current page (used by the navbar profile menu).
 * - asPage: a full page (used by the /signout route).
 */
function SignoutDialog({ onCancel, onSignedOut, asPage = false }) {
  const { logout, profile } = useContext(storeContext)
  const navigate = useNavigate()

  // Close the pop-up on Escape
  useEffect(() => {
    if (asPage) return
    const handleKey = (e) => e.key === 'Escape' && onCancel()
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [asPage, onCancel])

  function handleSignout() {
    logout()
    onSignedOut?.()
    toast.success('You have been signed out')
    navigate('/')
  }

  const firstName = profile?.fullName?.split(' ')[0]

  const card = (
    <div
      role={asPage ? undefined : 'dialog'}
      aria-modal={asPage ? undefined : 'true'}
      aria-labelledby="signout-title"
      className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white p-6 text-center shadow-2xl shadow-black/25 ring-1 ring-white/20 sm:p-8"
    >
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-brand-400 via-broken-400 to-broken-600" />
      <div className="relative mx-auto flex h-16 w-16 items-center justify-center sm:h-[4.5rem] sm:w-[4.5rem]">
        <span aria-hidden="true" className="absolute inset-0 rounded-2xl bg-broken-200/60 blur-lg" />
        <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-broken-100 to-broken-200/70 text-broken-600 shadow-sm ring-1 ring-broken-200/70 sm:h-16 sm:w-16">
          <FaArrowRightFromBracket className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
        </span>
      </div>

      <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-broken-600">
        Leaving PromiseApp
      </p>
      <h1 id="signout-title" className="mt-2 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
        Sign out{firstName ? `, ${firstName}` : ''}?
      </h1>
      <p className="mt-2 text-sm text-gray-500 sm:text-base">
        Are you sure you want to sign out? You will need to log in again to see your
        promises.
      </p>

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onCancel}
          className="w-full rounded-xl border border-gray-200 bg-white py-3 font-semibold text-gray-700 transition-all hover:border-gray-300 hover:bg-paper focus:outline-none focus:ring-2 focus:ring-brand-400 focus:ring-offset-2"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSignout}
          autoFocus
          className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-broken-700 to-broken-600 py-3 font-bold text-white shadow-lg shadow-broken-900/20 transition-all hover:-translate-y-0.5 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-broken-400 focus:ring-offset-2"
        >
          Yes, sign out
          <FaArrowRight className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </button>
      </div>
    </div>
  )

  if (asPage) {
    return (
      <main className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden bg-linear-to-br from-ink-900 via-ink-800 to-brand-900 px-4 py-12 sm:px-6">
        <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-brand-500/20 blur-3xl sm:h-96 sm:w-96" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-broken-500/15 blur-3xl sm:h-96 sm:w-96" />
        {card}
      </main>
    )
  }

  return (
    <div
      className="fixed inset-0 z-100 flex items-center justify-center overflow-hidden bg-ink-900/80 px-4 backdrop-blur-md"
      onMouseDown={(e) => e.target === e.currentTarget && onCancel()}
    >
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-brand-500/20 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-broken-500/15 blur-3xl" />
      {card}
    </div>
  )
}

export default SignoutDialog
