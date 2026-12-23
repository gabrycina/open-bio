// Counts visits, so that we know whether Open Bio helps anybody. No cookies, nothing kept in the
// browser, no recordings of the screen, and nothing that people type. Without the two values
// from .env.example nothing is loaded or sent, so a copy on your computer stays quiet.
const token = import.meta.env.VITE_POSTHOG_PROJECT_TOKEN as string | undefined,
  host = import.meta.env.VITE_POSTHOG_HOST as string | undefined

export const counting = !!token && !!host
export function countVisits() {
  if (!token || !host) return
  const start = () =>
    import('posthog-js')
      .then(({ default: posthog }) =>
        posthog.init(token, {
          api_host: host,
          defaults: '2026-08-30',
          cookieless_mode: 'always',
          disable_session_recording: true,
          disable_surveys: true,
          advanced_disable_flags: true,
          capture_performance: { web_vitals: true },
          respect_dnt: true,
        }),
      )
      // the page matters more than the count
      .catch(() => {})
  // after everything that people came for
  const later = () => setTimeout(start, 1500)
  if (document.readyState === 'complete') later()
  else addEventListener('load', later, { once: true })
}
