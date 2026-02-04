// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/image',
    '@nuxt/ui',
    '@vueuse/nuxt',
    '@nuxt/content'
  ],

  devtools: {
    enabled: true
  },

  css: ['~/assets/css/main.css'],

  // Runtime Configuration
  // See: https://nuxt.com/docs/guide/going-further/runtime-config
  runtimeConfig: {
    // Private keys (server-only) - never exposed to client
    apiTarget: process.env.NUXT_API_TARGET || 'http://localhost:8787',

    // Public keys (client + server accessible)
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || '/dev-api'
    }
  },

  // Route Rules for Performance Optimization
  // See: https://nuxt.com/docs/guide/concepts/rendering#route-rules
  routeRules: {
    // Static pages - prerender at build time
    '/': { prerender: true },
    '/pricing': { prerender: true },

    // ISR (Incremental Static Regeneration) - regenerate every 60 seconds
    '/apps': { isr: 60 },
    '/apps/**': { isr: 60 },
    '/article': { isr: 60 },
    '/article/**': { isr: 60 },
    '/docs/**': { isr: 3600 }, // Docs cached for 1 hour

    // Client-side only (no SSR)
    '/personal/**': { ssr: false }
  },

  compatibilityDate: '2024-07-11',

  // Nitro Server Configuration
  // See: https://nitro.build/config
  nitro: {
    // Prerendering configuration
    prerender: {
      routes: ['/'],
      crawlLinks: true
    },

    // Development proxy for API requests
    devProxy: {
      '/dev-api': {
        target: 'http://localhost:8787',
        changeOrigin: true,
        prependPath: true
      }
    },

    // Production route rules
    routeRules: {
      '/dev-api/**': {
        proxy: 'http://localhost:8787/**'
      }
    }
  },

  // TypeScript Configuration
  // See: https://nuxt.com/docs/guide/concepts/typescript
  typescript: {
    strict: true, // Enable strict type checking
    typeCheck: true, // Enable type checking during build
    shim: false // Disable legacy shims (recommended for Vue 3)
  },

  // ESLint Configuration
  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  }
})
