/**
 * Sincroniza o catálogo: coleta → normalização → `data/catalog.json`.
 *
 *   npm run sync                 # baixa tudo de novo e regenera
 *   npm run sync -- --offline    # só regenera a partir de .cache/raw
 *   npm run sync -- --only=heisig
 *   npm run sync -- --force      # aceita grandes reduções de produtos
 *
 * Saídas:
 *   data/catalog.json  → lido pelo site (produtos normalizados)
 *   data/images.json   → id da imagem → URL original (usado por `npm run images`)
 */
import { existsSync } from 'node:fs'
import { readFile, writeFile } from 'node:fs/promises'
import { CATEGORIES, LINES, SOURCES, sortSizes, type SourceConfig } from '../shared/catalog-config.ts'
import type { Catalog, CategoryId, Product, ProductColor } from '../shared/types/catalog.ts'
import { RAW_DIR, fetchAllRaw } from './fetch-raw.ts'
import type { RawSource } from './lib/fetch-source.ts'
import { addPhoto, assignSlugs, clean, normalizeConsultoraModa, normalizeViaShopLoja, slugify, type ImageCollector } from './lib/normalize.ts'
import type { RawViaShopLoja } from './lib/nuauge.ts'

const args = process.argv.slice(2)
const offline = args.includes('--offline')
const only = args.find((a) => a.startsWith('--only='))?.slice(7).split(',')
const force = args.includes('--force')

const DATA = new URL('../data/', import.meta.url)

/** Formato aceito em `data/manual/*.json` (preços em reais, imagens por URL). */
interface ManualFile {
  products: {
    name: string
    sku: string
    category: CategoryId
    description?: string
    tags?: string[]
    images?: string[]
    colors: { name: string; hex?: string; sku?: string; price: number | null; sizes: string[]; images?: string[] }[]
  }[]
}

async function loadManual(src: Extract<SourceConfig, { type: 'manual' }>, images: ImageCollector): Promise<Product[]> {
  const file = new URL(`manual/${src.file}`, DATA)
  if (!existsSync(file)) return []
  const data = JSON.parse(await readFile(file, 'utf8')) as ManualFile
  const validCats = new Set(CATEGORIES.map((c) => c.id))
  return data.products.map((m, order) => {
    if (!m.name || !m.sku || !m.colors?.length) throw new Error(`[${src.file}] produto #${order + 1}: name, sku e colors são obrigatórios`)
    const colors: ProductColor[] = m.colors.map((c) => ({
      id: slugify(c.name),
      name: clean(c.name),
      swatch: c.hex ? { type: 'hex', value: c.hex.toUpperCase() } : undefined,
      sku: c.sku ?? m.sku,
      price: c.price === null ? null : Math.round(c.price * 100),
      sizes: sortSizes(c.sizes),
      images: (c.images ?? []).map((u) => addPhoto(images, u)).filter((x): x is string => !!x),
    }))
    const prices = colors.map((c) => c.price).filter((v): v is number => v !== null)
    return {
      id: `${src.id}-${slugify(m.sku)}`,
      slug: '',
      name: clean(m.name),
      description: m.description,
      sku: m.sku,
      category: validCats.has(m.category) ? m.category : 'outros',
      tags: m.tags ?? [],
      line: src.line,
      source: src.id,
      priceFrom: prices.length ? Math.min(...prices) : null,
      colors,
      images: (m.images ?? []).map((u) => addPhoto(images, u)).filter((x): x is string => !!x),
      order,
    }
  })
}

async function main() {
  if (!offline) await fetchAllRaw(only)

  const images: ImageCollector = { photos: {}, swatches: {} }
  const products: Product[] = []

  for (const src of SOURCES) {
    if (src.type === 'manual') {
      const ps = await loadManual(src, images)
      console.log(`✓ ${src.label}: ${ps.length} produtos (arquivo manual)`)
      products.push(...ps)
      continue
    }
    const rawFile = new URL(`${src.id}.json`, RAW_DIR)
    if (!existsSync(rawFile)) {
      console.warn(`! ${src.label}: sem dados brutos em .cache/raw — rode sem --offline`)
      continue
    }
    const raw = JSON.parse(await readFile(rawFile, 'utf8')) as RawSource | RawViaShopLoja
    const ps =
      src.type === 'consultora-moda'
        ? normalizeConsultoraModa(src, raw as RawSource, images)
        : normalizeViaShopLoja(src, raw as RawViaShopLoja, images)
    const variants = ps.reduce((n, p) => n + p.colors.length, 0)
    console.log(`✓ ${src.label}: ${raw.produtos.length} itens na fonte → ${ps.length} produtos, ${variants} cores`)
    products.push(...ps)
  }

  // Proteção: se uma fonte sumir ou encolher demais (instabilidade na origem),
  // não sobrescreve o catálogo publicado. Use --force para aceitar mesmo assim.
  const catalogFile = new URL('catalog.json', DATA)
  if (!force && existsSync(catalogFile)) {
    const previous = JSON.parse(await readFile(catalogFile, 'utf8')) as Catalog
    for (const src of SOURCES) {
      const before = previous.products.filter((p) => p.source === src.id).length
      const after = products.filter((p) => p.source === src.id).length
      if (before >= 10 && after < before * 0.5) {
        throw new Error(`${src.label}: ${before} → ${after} produtos. Parece um problema na origem; nada foi gravado. Rode com --force se a redução for real.`)
      }
    }
  }

  // Ordem padrão: linhas na ordem do panfleto, mantendo a ordem de cada fonte.
  const lineRank = (p: Product) => LINES.findIndex((l) => l.id === p.line)
  products.sort((a, b) => lineRank(a) - lineRank(b) || a.order - b.order)
  assignSlugs(products)

  const catalog: Catalog = { generatedAt: new Date().toISOString(), products }
  await writeFile(catalogFile, JSON.stringify(catalog, null, 1) + '\n')
  await writeFile(new URL('images.json', DATA), JSON.stringify(images, null, 1) + '\n')

  const byCat = Object.fromEntries(CATEGORIES.map((c) => [c.id, products.filter((p) => p.category === c.id).length]))
  console.log(`\n${products.length} produtos · ${Object.keys(images.photos).length} fotos · ${Object.keys(images.swatches).length} amostras de cor`)
  console.log('Por categoria:', byCat)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
