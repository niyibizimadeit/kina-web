import { bindings, defineConfig } from 'cf/config'

export default defineConfig({
  worker: {
    name: 'kina-web',
    compatibilityDate: '2026-12-30',
    entrypoint: './worker/index.ts',
    assets: {
      notFoundHandling: 'single-page-application',
      runWorkerFirst: ['/api/*'],
    },
    env: {
      // Placeholder id until the database is created (then the real id goes here).
      DB: bindings.d1({ name: 'kina-db', id: 'a00a3b1e-9a8d-465e-a5a3-0981cc38caf0' }),
      // Interim admin key for content review; Phase 4 replaces this with Cloudflare Access.
      ADMIN_KEY: bindings.secret(),
    },
  },
})
