import { useState } from 'react'
import { toast } from 'react-toastify'
import {
  FaClock,
  FaEnvelope,
  FaHandshake,
  FaLocationDot,
  FaPaperPlane,
  FaPhone,
} from 'react-icons/fa6'


const CONTACT_EMAIL = 'terribowen258@gmail.com'
const CONTACT_PHONE = '+234 9071914727'
const CONTACT_ADDRESS = 'Ago-Iwoye, Ogun State, Nigeria'
const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT_ADDRESS)}`

const contactInfo = [
  { icon: FaEnvelope, label: 'Email', value: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
  { icon: FaPhone, label: 'Phone', value: CONTACT_PHONE, href: `tel:${CONTACT_PHONE.replace(/[^\d+]/g, '')}` },
  { icon: FaLocationDot, label: 'Address', value: CONTACT_ADDRESS, href: MAPS_URL },
  { icon: FaClock, label: 'Hours', value: 'Mon – Fri, 9:00 AM – 5:00 PM' },
]

const emptyForm = { name: '', email: '', subject: '', message: '' }

function Contact() {
  const [form, setForm] = useState(emptyForm)

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  // No contact endpoint on the backend yet, so open the user's email app instead
  function handleSubmit(e) {
    e.preventDefault()

    if (!form.name || !form.email || !form.message) {
      toast.error('Please fill in your name, email, and message')
      return
    }

    const subject = form.subject || `Message from ${form.name}`
    const body = `${form.message}\n\n— ${form.name} (${form.email})`
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`

    toast.info('Opening your email app...')
    setForm(emptyForm)
  }

  const inputClass =
    'mt-1 w-full rounded-xl border border-gray-200 bg-paper/50 px-3 py-3 text-gray-900 placeholder-gray-400 transition-shadow focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30'

  return (
    <main className="bg-paper">
      {/* Intro */}
      <section className="relative overflow-hidden bg-linear-to-br from-ink-900 via-ink-800 to-brand-900 text-white">
        <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-32 h-80 w-80 rounded-full bg-brand-500/20 blur-3xl sm:h-96 sm:w-96" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-36 -right-20 h-80 w-80 rounded-full bg-accent-600/15 blur-3xl sm:h-96 sm:w-96" />
        <div className="relative mx-auto max-w-7xl px-4 py-14 text-center sm:px-6 sm:py-16 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-brand-200 shadow-lg shadow-black/10 backdrop-blur-md sm:text-sm">
            <FaHandshake aria-hidden="true" />
            We’re here to help
          </span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
            Let&apos;s <span className="bg-linear-to-r from-brand-300 via-brand-400 to-accent-400 bg-clip-text text-transparent">talk</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-gray-300 sm:text-lg">
            Questions, feedback, or ideas for PromiseApp? We would love to hear
            from you.
          </p>
        </div>
      </section>

      <section className="relative mx-auto max-w-7xl overflow-hidden px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div aria-hidden="true" className="pointer-events-none absolute -right-32 top-12 h-80 w-80 rounded-full bg-brand-200/30 blur-3xl" />
        <div className="grid gap-8 lg:grid-cols-5">
          {/* Contact details */}
          <div className="relative rounded-3xl bg-linear-to-br from-ink-900 via-ink-800 to-brand-900 p-5 shadow-xl shadow-ink-900/15 sm:p-6 lg:col-span-2 lg:self-start">
            <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-14 h-40 w-40 rounded-full bg-brand-400/20 blur-3xl" />
            <div className="relative mb-5">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-300">
                Reach out
              </p>
              <h2 className="mt-1 text-xl font-bold text-white">Contact details</h2>
              <p className="mt-1 text-sm leading-relaxed text-gray-300">
                Choose whichever way works best for you.
              </p>
            </div>
            <div className="relative grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            {contactInfo.map(({ icon: Icon, label, value, href }) => {
              const content = (
                <>
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-brand-300 to-brand-600 text-white shadow-lg shadow-brand-950/20 ring-1 ring-white/20 transition-transform duration-200 group-hover:scale-110">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wide text-brand-200">{label}</p>
                    <p className="mt-1 break-all text-sm font-semibold text-white">{value}</p>
                    {(label === 'Phone' || label === 'Email' || label === 'Address') && (
                      <span className="mt-1 block text-xs font-medium text-gray-300">
                        {label === 'Phone'
                          ? 'Tap to call'
                          : label === 'Email'
                            ? 'Tap to email us'
                            : 'Tap to view on Google Maps'}
                      </span>
                    )}
                  </div>
                </>
              )
              const cardClass =
                'group flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.07] p-4 text-left shadow-sm backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-300/40 hover:bg-white/[0.12] hover:shadow-lg'

              return href ? (
                <a
                  key={label}
                  href={href}
                  aria-label={
                    label === 'Phone'
                      ? `Call ${value}`
                      : label === 'Email'
                        ? `Email ${value}`
                        : `View ${value} on Google Maps`
                  }
                  target={label === 'Address' ? '_blank' : undefined}
                  rel={label === 'Address' ? 'noopener noreferrer' : undefined}
                  className={`${cardClass} focus:outline-none focus:ring-2 focus:ring-brand-300`}
                >
                  {content}
                </a>
              ) : (
                <div key={label} className={cardClass}>
                  {content}
                </div>
              )
            })}
            </div>
          </div>

          {/* Contact form */}
          <div className="relative overflow-hidden rounded-3xl bg-white p-6 shadow-xl shadow-ink-900/10 ring-1 ring-gray-200/80 sm:p-8 lg:col-span-3">
            <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-brand-400 via-brand-600 to-accent-400" />
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">
                <FaEnvelope aria-hidden="true" />
              </span>
              <div>
            <span className="inline-flex rounded-full bg-brand-50 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-brand-700 ring-1 ring-brand-100">
              Say hello
            </span>
            <h2 className="mt-3 text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
              Send us a message
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Fill out the form and we’ll help you get in touch.
            </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                    Name
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Your name"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="subject" className="block text-sm font-medium text-gray-700">
                  Subject <span className="font-normal text-gray-400">(optional)</span>
                </label>
                <input
                  id="subject"
                  name="subject"
                  type="text"
                  value={form.subject}
                  onChange={handleChange}
                  placeholder="What is this about?"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium text-gray-700">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Write your message..."
                  className={`${inputClass} resize-y`}
                />
              </div>

              <button
                type="submit"
                className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-brand-600 to-brand-500 px-6 py-3 font-bold text-white shadow-lg shadow-brand-900/20 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-brand-900/25 focus:outline-none focus:ring-2 focus:ring-brand-400 focus:ring-offset-2 sm:w-auto"
              >
                <FaPaperPlane className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                Send message
              </button>
            </form>
          </div>
        </div>
      </section>
    </main>
  )
}

export default Contact
