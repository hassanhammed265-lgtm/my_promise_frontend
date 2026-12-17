const sizes = {
  sm: 'h-6 w-6',
  md: 'h-10 w-10 sm:h-12 sm:w-12',
  lg: 'h-14 w-14 sm:h-16 sm:w-16 md:h-20 md:w-20',
}

/**
 * Loading spinner.
 * - fullScreen (default): dark overlay covering the whole page, blocks clicks.
 * - fullScreen={false}: inline spinner, e.g. inside a button or a card.
 */
function Spinner({ fullScreen = true, size = 'lg', text = 'Loading...' }) {
  const spinner = (
    <div aria-hidden="true" className={`relative shrink-0 ${sizes[size]}`}>
      <span className="absolute inset-0 rounded-full border-2 border-brand-200/70 border-r-brand-500 border-t-brand-400 shadow-[0_0_24px_rgba(20,184,166,0.35)] motion-safe:animate-spin motion-reduce:animate-none" />
      <span className="absolute inset-[22%] rounded-full border border-brand-300/50 border-b-brand-500 motion-safe:animate-[spin_1.5s_linear_infinite_reverse] motion-reduce:animate-none" />
      <span className="absolute inset-0 m-auto h-1.5 w-1.5 rounded-full bg-brand-500 shadow-[0_0_12px_rgba(20,184,166,0.75)]" />
    </div>
  )

  if (!fullScreen) {
    return (
      <div role="status" aria-live="polite" aria-busy="true" className="flex items-center justify-center gap-3 p-4">
        {spinner}
        {text && <span className="text-sm text-gray-600">{text}</span>}
        <span className="sr-only">Loading</span>
      </div>
    )
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="fixed inset-0 z-5000 flex flex-col items-center justify-center gap-4 bg-black/60 px-4 backdrop-blur-sm"
    >
      {spinner}
      {text && (
        <p className="rounded-full border border-white/15 bg-white/10 px-5 py-2 text-center text-sm font-medium text-white shadow-lg shadow-black/10 backdrop-blur-md sm:text-base">
          {text}
        </p>
      )}
      <span className="sr-only">Loading</span>
    </div>
  )
}

export default Spinner
