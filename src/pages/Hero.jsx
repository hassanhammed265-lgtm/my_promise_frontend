import { Link } from 'react-router-dom'
import {
  FaArrowRight,
  FaBell,
  FaCircleCheck,
  FaClock,
  FaHandshake,
  FaListCheck,
  FaMobileScreen,
} from 'react-icons/fa6'

// Sample data for the preview card only — not loaded from the backend
const samplePromises = [
  { title: 'Call Mum on Sunday', due: 'Sun, 10:00', kept: true },
  { title: 'Return Tolu’s textbook', due: 'Tomorrow', kept: false },
  { title: 'Finish group project slides', due: 'Fri, 5:00 PM', kept: false },
]

const highlights = [
  { icon: FaListCheck, text: 'Track every promise' },
  { icon: FaBell, text: 'Stay ahead of deadlines' },
  { icon: FaMobileScreen, text: 'Works on any device' },
]

function Hero() {
  return (
    <main className="relative overflow-hidden bg-linear-to-br from-ink-900 via-ink-800 to-brand-900 text-white">
      {/* Decorative blurred circles */}
      <div
        className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-brand-600/30 blur-3xl sm:h-96 sm:w-96"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-32 -right-24 h-72 w-72 rounded-full bg-accent-600/20 blur-3xl sm:h-96 sm:w-96"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-px w-[min(90%,72rem)] -translate-x-1/2 bg-linear-to-r from-transparent via-white/10 to-transparent"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-2 lg:gap-16 lg:px-8">
        {/* Text */}
        <div className="text-center lg:text-left">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-1.5 text-xs font-semibold text-brand-200 shadow-lg shadow-black/10 backdrop-blur-md sm:text-sm">
            <FaHandshake aria-hidden="true" />
            Keep your word, every time
          </span>

          <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Never break a{' '}
            <span className="bg-linear-to-r from-brand-300 via-brand-400 to-accent-400 bg-clip-text text-transparent">
              promise
            </span>{' '}
            again
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-gray-300 sm:text-lg lg:mx-0">
            PromiseApp helps you remember the commitments you make to friends,
            family, and colleagues, so you can follow through and build trust.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
            <Link
              to="/register"
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-brand-500 to-brand-600 px-6 py-3 font-bold text-white shadow-lg shadow-brand-950/30 ring-1 ring-white/15 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-brand-950/40 focus:outline-none focus:ring-2 focus:ring-brand-300 focus:ring-offset-2 focus:ring-offset-ink-900"
            >
              Get started free
              <FaArrowRight className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/5 px-6 py-3 font-semibold text-white shadow-sm backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:border-white/40 hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/60 focus:ring-offset-2 focus:ring-offset-ink-900"
            >
              I already have an account
            </Link>
          </div>

          <ul className="mt-10 flex flex-col items-center gap-3 text-sm text-gray-300 sm:flex-row sm:justify-center sm:gap-6 lg:justify-start">
            {highlights.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2">
                <Icon className="text-brand-400" aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
        </div>

        {/* App preview */}
        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div aria-hidden="true" className="pointer-events-none absolute -inset-4 rounded-[2rem] bg-linear-to-br from-brand-400/20 via-transparent to-accent-400/20 blur-xl" />
          <div className="relative rounded-[1.75rem] bg-linear-to-br from-white/40 to-white/5 p-px shadow-2xl shadow-black/30 ring-1 ring-white/15 motion-safe:transition-transform motion-safe:duration-300 motion-safe:hover:rotate-1">
            <div className="rounded-[1.7rem] bg-white p-5 text-gray-800 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-brand-400 to-brand-700 text-white shadow-md shadow-brand-900/20">
                <FaHandshake aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-bold">My promises</h2>
                <p className="text-xs text-gray-500">A little progress, every day</p>
              </div>
            </div>
            <span className="shrink-0 rounded-full bg-kept-100 px-3 py-1 text-xs font-bold text-kept-800 ring-1 ring-kept-200">
              1 of 3 kept
            </span>
          </div>

          <div className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-gray-100">
            <div className="h-full w-1/3 rounded-full bg-linear-to-r from-kept-500 to-brand-500 shadow-[0_0_10px_rgba(20,184,166,0.35)]" />
            </div>

            <ul className="mt-5 space-y-3">
              {samplePromises.map((p) => (
                <li
                  key={p.title}
                  className="flex items-center gap-3 rounded-xl border border-gray-200/80 bg-linear-to-r from-white to-paper/70 p-3 transition-colors hover:border-brand-200"
                >
                  {p.kept ? (
                    <FaCircleCheck className="h-5 w-5 shrink-0 text-kept-600" aria-hidden="true" />
                  ) : (
                    <span className="h-5 w-5 shrink-0 rounded-full border-2 border-gray-300" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate text-sm font-medium ${
                        p.kept ? 'text-gray-400 line-through' : 'text-gray-800'
                      }`}
                    >
                      {p.title}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-gray-500">
                      <FaClock aria-hidden="true" />
                      {p.due}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
              </div>
            </div>
          </div>
      </div>
    </main>
  )
}

export default Hero
