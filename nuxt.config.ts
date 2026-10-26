/* eslint-disable nuxt/nuxt-config-keys-order --
   配置文件含顶层 import（Nuxt 官方支持）时该规则会误报，
   实际键顺序符合规范。 */
import brandIcons from './icons/brand-icons.json'

// 后端 API 地址（仅服务端可见，不下发到客户端）
// 开发环境：/dev-api 由下面的 routeRules 转发到这里
const apiTarget = process.env.NUXT_API_TARGET || 'http://localhost:8787'

// 客户端可见的 API 前缀。
// 生产环境应把它配成真实 API 地址（如 https://api.example.com/api），此时不再需要任何代理。
const apiBase = process.env.NUXT_PUBLIC_API_BASE || '/dev-api'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui',
    '@vueuse/nuxt',
    // Markdown 渲染器：文章正文由后台 API 返回 Markdown，需要 MDC 渲染。
    // 与内容无关，因此使用独立的 @nuxtjs/mdc，而非 @nuxt/content。
    '@nuxtjs/mdc'
  ],

  devtools: {
    enabled: import.meta.dev
  },

  css: ['~/assets/css/main.css'],

  // 字体
  // 默认会同时启用 google / googleicons / bunny 等 provider。Google Fonts
  // 在国内不可达，构建时每次都要走完「首次请求 + 3 次重试」，每次 10s 超时，
  // 白白浪费约 40~80 秒。字体缓存并不会跳过这一步。
  // 显式关掉 google 系，保留可达的 Bunny 与本地字体。
  fonts: {
    providers: {
      google: false,
      googleicons: false
    }
  },

  // 图标
  // 项目只用到 10 个品牌图标，原先安装完整的 @iconify-json/simple-icons
  // 会把 3400+ 条定义（4.5 MB）静态打进服务端 bundle。
  // 改为用 scripts/build-icon-collection.mjs 抽取出的精简集合，
  // 模板里的 i-simple-icons-* 写法保持不变。
  icon: {
    customCollections: [brandIcons],
    // 必须显式打开：includeCustomCollections 的默认值是 `provider !== "server"`，
    // 而本项目开了 SSR，provider 就是 "server"，默认值为 false。
    //
    // 不打开的后果不只是「多一次接口请求」，而是图标取不到固有尺寸：
    // 自定义集合的图标不在客户端 bundle 里，只能在运行时经
    // /api/_nuxt_icon 回源；该链路最终交给 getIconCSS 的 icon 对象
    // 不带 width/height，@iconify/utils 就套用默认的 16x16，
    // 而 simple-icons 画在 24x24 网格上，于是 viewBox 退化成
    // "0 0 16 16"，只渲染出左上角一块，看起来就是「图标只显示一半」。
    //
    // 打进 bundle 后走 initClientBundle -> addIcon，图标在 SSR 阶段就已
    // 带着 24x24 入库，既修好了尺寸，也顺带去掉了这次回源请求。
    // 体积代价只有这 10 个图标（几 KB）。
    clientBundle: {
      includeCustomCollections: true
    }
  },

  // Markdown 渲染（@nuxtjs/mdc）
  // 文章正文由后台 CMS 以 Markdown 返回，经 <MDC> 渲染。
  mdc: {
    highlight: {
      // 只保留实际会出现在文章里的语言。mdc 默认打包 12 种
      // （js/jsx/json/ts/tsx/vue/css/html/bash/md/mdc/yaml），
      // 每种都会把 shiki 的语法定义拉进 Nitro 的服务端 bundle。
      // 别名由 shiki 自动带上：javascript 覆盖 js/cjs/mjs，typescript 覆盖 ts/cts/mts。
      langs: ['vue', 'php', 'javascript', 'typescript', 'css', 'html'],

      // 使用 JS 正则引擎而非默认的 oniguruma：
      // 后者会额外把 oniguruma 的 WASM 产物打进服务端 bundle。
      shikiEngine: 'javascript'
    }
  },

  // Runtime Configuration
  // See: https://nuxt.com/docs/guide/going-further/runtime-config
  // 注意：NUXT_API_TARGET / NUXT_PUBLIC_API_BASE 在运行时启动时仍可覆盖这里的默认值。
  runtimeConfig: {
    apiTarget,

    // Public keys (client + server accessible)
    public: {
      apiBase
    }
  },

  // Route Rules for Performance Optimization
  // See: https://nuxt.com/docs/guide/concepts/rendering#route-rules
  // 路由规则统一写在这里；不要在 nitro.routeRules 里重复定义。
  routeRules: {
    // Static pages - prerender at build time
    '/': { prerender: true },
    '/pricing': { prerender: true },

    // ISR (Incremental Static Regeneration) - regenerate every 60 seconds
    '/article': { isr: 60 },
    '/article/**': { isr: 60 },

    // Client-side only (no SSR)
    '/personal': { ssr: false },
    '/personal/**': { ssr: false }
  },

  compatibilityDate: '2024-07-11',

  // Nitro Server Configuration
  // See: https://nitro.build/config
  nitro: {
    // 把服务端依赖打进产物，而不是逐个 external 后再拷贝到 .output/server/node_modules。
    // 默认外部化会产生 158 个包目录 / 约 2200 个小文件，依赖追踪与逐文件产出是
    // Nitro 打包阶段耗时的主因（实测该阶段占整个构建的 80% 以上）。
    // 项目已无原生模块（better-sqlite3 / sharp 在移除 @nuxt/content 时一并删掉了），
    // 因此全量打包不存在原生模块 ABI 的风险。node: 内置模块仍由 Nitro 保持外部引用。
    externals: {
      inline: [/.*/]
    },

    // Prerendering configuration
    prerender: {
      // 仅预渲染真正静态的页面。刻意不开启 crawlLinks：
      // 文章 Banner/列表的链接来自 CMS 接口，属于运行时数据，
      // 一旦接口返回失效地址（如 /blog/1），爬取会让整个构建因 404 直接失败。
      // 动态页面由上面的 routeRules（isr / ssr:false）在运行时处理。
      routes: ['/', '/pricing'],
      crawlLinks: false
    },

    // 开发环境 API 代理。
    // devProxy 只在 `nuxt dev` 下生效，因此生产构建不可能把它带出去 ——
    // 这正是这里不用 routeRules.proxy 的原因：后者是构建期产物，
    // 无条件写在 routeRules 里会让线上所有接口请求都被转发到 localhost。
    //
    // 注意它只覆盖「浏览器发出的请求」：SSR 内部的 $fetch 走 Nitro 的 localFetch，
    // 直接进 h3 app，不经过这层代理中间件。useApi.ts 里 SSR 分支改用 apiTarget
    // 直连后端，两者配合才能让 dev 下服务端取数正常。
    // 生产环境请直接把 NUXT_PUBLIC_API_BASE 配成真实 API 地址。
    devProxy: {
      '/dev-api': {
        target: apiTarget,
        changeOrigin: true,
        prependPath: true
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
