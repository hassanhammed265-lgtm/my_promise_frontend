import { useContext } from 'react'
import { Link } from 'react-router-dom'
import { FaArrowLeft, FaHandshake } from 'react-icons/fa6'
import { storeContext } from '../context/storeContext'

function NotFound() {
  const { isAuth } = useContext(storeContext)

  return (
    <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-paper px-4 py-16 sm:px-6">
      <div className="text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-100 text-brand-600">
          <FaHandshake className="h-7 w-7" aria-hidden="true" />
        </span>
        <p className="mt-6 text-sm font-semibold uppercase tracking-wider text-brand-600">404</p>
        <h1 className="mt-2 text-3xl font-bold text-gray-900 sm:text-4xl">Page not found</h1>
        <p className="mx-auto mt-3 max-w-md text-gray-500">
          We couldn&apos;t find the page you were looking for. It may have been moved or
          the link may be wrong.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 rounded-lg bg-brand-600 px-5 py-3 font-semibold text-white shadow-md transition-colors hover:bg-brand-500"
        >
          <FaArrowLeft aria-hidden="true" />
          {isAuth ? 'Back to dashboard' : 'Back to home'}
        </Link>
      </div>
    </main>
  )
}

export default NotFound
