import * as Sentry from '@sentry/vue'

/**
 * Install Sentry into the Vue app.
 * Only activates when VITE_SENTRY_DSN is set — safe to ship in all envs.
 *
 * @param {import('vue').App} app
 * @param {import('vue-router').Router} router
 */
export function installSentry(app, router) {
  const dsn = import.meta.env.VITE_SENTRY_DSN
  if (!dsn) return

  Sentry.init({
    app,
    dsn,
    integrations: [Sentry.browserTracingIntegration({ router }), Sentry.replayIntegration()],
    environment: import.meta.env.VITE_APP_ENV ?? 'production',
    tracesSampleRate: Number(import.meta.env.VITE_SENTRY_TRACES_SAMPLE_RATE ?? 0.1),
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0,
  })
}
