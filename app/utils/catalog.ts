import type { CategoryId, LineId, Product, Swatch } from '../../shared/types/catalog.ts'

/** Versão enxuta do produto usada nos cards (vai no payload das listagens). */
export interface CardColor {
  id: string
  name: string
  swatch?: Swatch
  sku: string
  price: number | null
  sizes: string[]
  image?: string
}

export interface CardProduct {
  id: string
  slug: string
  name: string
  sku: string
  category: CategoryId
  line: LineId
  tags: string[]
  priceFrom: number | null
  colors: CardColor[]
  order: number
}

export function toCard(p: Product): CardProduct {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    sku: p.sku,
    category: p.category,
    line: p.line,
    tags: p.tags,
    priceFrom: p.priceFrom,
    order: p.order,
    colors: p.colors.map((c) => ({
      id: c.id,
      name: c.name,
      swatch: c.swatch,
      sku: c.sku,
      price: c.price,
      sizes: c.sizes,
      image: c.images[0] ?? p.images[0],
    })),
  }
}

export type SortOption = 'relevancia' | 'menor-preco' | 'maior-preco' | 'novidades'

export interface CatalogFilters {
  q: string
  line: LineId | ''
  category: CategoryId | ''
  size: string
  sort: SortOption
}

export const emptyFilters = (): CatalogFilters => ({ q: '', line: '', category: '', size: '', sort: 'relevancia' })

export const foldText = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/** Sinônimos e abreviações frequentes nos nomes das fontes. */
const SYNONYMS: Record<string, string[]> = {
  sutia: ['sout', 'sutia', 'suita'],
  babydoll: ['baby doll', 'baby dool', 'babydoll'],
  conjunto: ['conjunto', 'conj', 'cojunto'],
}

function haystack(p: CardProduct, categoryName: string) {
  return foldText([p.name, p.sku, categoryName, p.tags.join(' '), ...p.colors.map((c) => `${c.name} ${c.sku}`)].join(' '))
}

export function matchesQuery(p: CardProduct, q: string, categoryName = ''): boolean {
  const tokens = foldText(q).split(/\s+/).filter(Boolean)
  if (!tokens.length) return true
  const text = haystack(p, categoryName)
  return tokens.every((t) => {
    const key = t.replace(/s$/, '')
    const alts = SYNONYMS[key] ?? SYNONYMS[t] ?? [t]
    return alts.some((a) => text.includes(a)) || text.includes(t)
  })
}

export const hasSize = (p: CardProduct, size: string) => p.colors.some((c) => c.sizes.includes(size))

export function filterProducts(products: CardProduct[], f: CatalogFilters, categoryNames: Record<string, string> = {}) {
  const list = products.filter(
    (p) =>
      (!f.line || p.line === f.line) &&
      (!f.category || p.category === f.category) &&
      (!f.size || hasSize(p, f.size)) &&
      matchesQuery(p, f.q, categoryNames[p.category]),
  )
  const price = (p: CardProduct) => p.priceFrom ?? Number.POSITIVE_INFINITY
  switch (f.sort) {
    case 'menor-preco':
      return list.sort((a, b) => price(a) - price(b))
    case 'maior-preco':
      return list.sort((a, b) => (b.priceFrom ?? -1) - (a.priceFrom ?? -1))
    case 'novidades':
      return list.sort((a, b) => Number(b.tags.includes('Lançamento')) - Number(a.tags.includes('Lançamento')) || a.order - b.order)
    default:
      return list
  }
}
