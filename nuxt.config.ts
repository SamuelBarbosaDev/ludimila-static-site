import { readFileSync } from 'node:fs'
import { storeConfig } from './store.config'

/** Todas as páginas de produto são pré-geradas no build. */
function productRoutes(): string[] {
  try {
    const catalog = JSON.parse(readFileSync(new URL('./data/catalog.json', import.meta.url), 'utf8')) as {
      products: { slug: string }[]
    }
    return catalog.products.map((p) => `/produto/${p.slug}`)
  } catch {
    return []
  }
}

// No GitHub Pages sem domínio próprio o site fica em /<repositório>/.
// O workflow define NUXT_APP_BASE_URL; localmente fica "/".
const baseURL = process.env.NUXT_APP_BASE_URL || '/'

export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  devtools: { enabled: false },
  ssr: true,

  app: {
    baseURL,
    head: {
      htmlAttrs: { lang: 'pt-BR' },
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1, viewport-fit=cover',
      title: `${storeConfig.name} · ${storeConfig.tagline}`,
      meta: [
        { name: 'description', content: storeConfig.description },
        { name: 'theme-color', content: '#7A1D3C' },
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: storeConfig.name },
        { property: 'og:locale', content: 'pt_BR' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: `${baseURL}favicon.svg` },
        { rel: 'preconnect', href: 'https://api.whatsapp.com' },
      ],
    },
  },

  css: ['~/assets/css/fonts.css', '~/assets/css/main.css'],

  runtimeConfig: {
    public: {
      whatsappNumber: storeConfig.whatsappNumber,
    },
  },

  nitro: {
    preset: 'github_pages',
    prerender: {
      crawlLinks: true,
      routes: ['/', '/catalogo', ...productRoutes()],
      failOnError: true,
    },
  },

  experimental: {
    payloadExtraction: true,
  },

  features: {
    inlineStyles: true,
  },

  vite: {
    build: { cssCodeSplit: true },
    json: { stringify: true },
  },

  typescript: {
    strict: true,
  },
})
