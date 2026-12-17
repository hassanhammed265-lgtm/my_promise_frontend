import { useContext } from 'react'
import { Link } from 'react-router-dom'
import {
  FaBell,
  FaChartLine,
  FaHandshake,
  FaListCheck,
  FaLock,
  FaUserGroup,
} from 'react-icons/fa6'
import { storeContext } from '../context/storeContext'

const features = [
  {
    icon: FaListCheck,
    title: 'Track every promise',
    text: 'Write down the promises you make and the ones made to you, so nothing slips through the cracks.',
  },
  {
    icon: FaBell,
    title: 'Never miss a deadline',
    text: 'Give each promise a due date and see at a glance what is coming up next.',
  },
  {
    icon: FaChartLine,
    title: 'See your progress',
    text: 'Mark promises as kept and watch your track record grow over time.',
  },
  {
    icon: FaUserGroup,
    title: 'Build trust',
    text: 'Keeping your word strengthens friendships, families, and teams.',
  },
  {
    icon: FaLock,
    title: 'Private and secure',
    text: 'Your promises are tied to your account and protected with secure sign-in.',
  },
  {
    icon: FaHandshake,
    title: 'Simple by design',
    text: 'A clean, distraction-free app that works on your phone, tablet, or computer.',
  },
]

const steps = [
  { title: 'Create an account', text: 'Sign up in seconds with your email.' },
  { title: 'Add a promise', text: 'Describe it, who it is for, and when it is due.' },
  { title: 'Keep your word', text: 'Mark it as kept and stay accountable.' },
]

function About() {
  const { isAuth, promises } = useContext(storeContext)

  return (
    <main className="bg-paper text-gray-800">
      {/* Intro */}
      <section className="relative overflow-hidden bg-linear-to-br from-ink-900 via-ink-800 to-brand-900 text-white">
        <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-32 h-80 w-80 rounded-full bg-brand-500/20 blur-3xl sm:h-96 sm:w-96" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -right-20 h-80 w-80 rounded-full bg-accent-600/15 blur-3xl sm:h-96 sm:w-96" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-brand-400 to-brand-700 shadow-xl shadow-brand-950/40 ring-1 ring-white/20 sm:h-16 sm:w-16">
            <FaHandshake className="h-7 w-7 sm:h-8 sm:w-8" aria-hidden="true" />
          </span>
          <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-brand-200 ring-1 ring-white/15 sm:text-sm">
            A little more follow-through, a lot more trust
          </span>
          <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
            About Promise<span className="bg-linear-to-r from-brand-300 to-white bg-clip-text text-transparent">App</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-gray-300 sm:text-lg">
            A promise is only as good as the follow-through. PromiseApp helps
            you remember your commitments and keep them, one promise at a time.
          </p>

          {isAuth && (
            <div className="mx-auto mt-8 inline-flex flex-col items-center rounded-2xl border border-white/15 bg-white/10 px-6 py-4 shadow-xl shadow-black/10 backdrop-blur-md sm:flex-row sm:gap-3">
              <span className="text-3xl font-bold text-brand-300">
                {promises.length}
              </span>
              <span className="text-sm text-gray-200 sm:text-base">
                {promises.length === 1 ? 'promise' : 'promises'} on your list
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Mission */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid items-center gap-8 md:grid-cols-2 md:gap-12">
          <div className="text-center md:text-left">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-brand-600">
              Our mission
            </h2>
            <p className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">
              Helping people keep their word
            </p>
            <p className="mt-4 leading-relaxed text-gray-600">
              We all make promises: to friends, family, colleagues, and
              ourselves. Life gets busy and some are forgotten. PromiseApp gives
              you one simple place to record them, so you can follow through and
              build the trust that comes from being reliable.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { value: '1', label: 'Place for all your promises' },
              { value: '24/7', label: 'Access from any device' },
              { value: '100%', label: 'Focused on follow-through' },
              { value: '0', label: 'Promises forgotten' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl bg-white p-4 text-center shadow-md shadow-ink-900/5 ring-1 ring-gray-200/80 transition-all duration-200 hover:-translate-y-1 hover:shadow-xl sm:p-6"
              >
                <p className="text-2xl font-extrabold text-brand-600 sm:text-3xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs text-gray-500 sm:text-sm">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <div className="text-center">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-brand-600">
              What you can do
            </h2>
            <p className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">
              Everything you need to keep your promises
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="group rounded-2xl border border-gray-200/80 bg-linear-to-br from-white to-paper/70 p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-brand-200 hover:shadow-xl hover:shadow-brand-900/5"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-linear-to-br from-brand-100 to-brand-200/70 text-brand-700 ring-1 ring-brand-200/60 transition-transform duration-200 group-hover:scale-110">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-semibold text-gray-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="text-center">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-brand-600">
            How it works
          </h2>
          <p className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">
            Three simple steps
          </p>
        </div>

        <ol className="mt-10 grid gap-6 md:grid-cols-3">
          {steps.map((step, i) => (
            <li
              key={step.title}
              className="group relative flex items-start gap-4 overflow-hidden rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-200 transition-all duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-900/5 md:flex-col md:items-center md:text-center"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-brand-400 to-brand-700 font-bold text-white shadow-md shadow-brand-900/20 ring-4 ring-brand-50 transition-transform duration-200 group-hover:scale-110">
                {i + 1}
              </span>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{step.title}</h3>
                <p className="mt-1 text-sm text-gray-600">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Call to action */}
      <section className="px-4 pb-16 sm:px-6 lg:px-8">
        <div className="relative mx-auto max-w-4xl overflow-hidden rounded-3xl bg-linear-to-br from-brand-700 via-brand-600 to-brand-500 px-6 py-10 text-center text-white shadow-xl shadow-brand-900/20 ring-1 ring-brand-500/30 sm:px-12 sm:py-12">
          <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -left-16 h-56 w-56 rounded-full bg-brand-300/20 blur-2xl" />
          <div className="relative">
          <h2 className="text-2xl font-bold sm:text-3xl">
            {isAuth ? 'Ready to make a new promise?' : 'Start keeping your promises today'}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-brand-100">
            {isAuth
              ? 'Add your next commitment and stay on track.'
              : 'Create a free account and never forget a commitment again.'}
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            {isAuth ? (
              <Link
                to="/"
                className="rounded-xl bg-white px-6 py-3 font-semibold text-brand-700 shadow-md transition-all hover:-translate-y-0.5 hover:bg-brand-50 hover:shadow-lg"
              >
                Go to my dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  className="rounded-xl bg-white px-6 py-3 font-semibold text-brand-700 shadow-md transition-all hover:-translate-y-0.5 hover:bg-brand-50 hover:shadow-lg"
                >
                  Get started
                </Link>
                <Link
                  to="/login"
                  className="rounded-xl border border-white/40 bg-white/5 px-6 py-3 font-semibold text-white transition-colors hover:bg-white/15"
                >
                  Login
                </Link>
              </>
            )}
          </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export default About
