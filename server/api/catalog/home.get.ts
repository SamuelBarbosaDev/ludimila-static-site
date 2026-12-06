import { CATEGORIES, LINES } from '../../../shared/catalog-config'
import { toCard } from '../../../app/utils/catalog'
import type { Product } from '../../../shared/types/catalog'

const coverOf = (p?: Product) => p?.colors.find((c) => c.images.length)?.images[0] ?? p?.images[0]

export default defineEventHandler(() => {
  const products = catalog.products

  const lines = LINES.map((l) => {
    const ps = products.filter((p) => p.line === l.id)
    return { id: l.id, count: ps.length, image: coverOf(ps.find((p) => p.category === 'conjuntos') ?? ps[0]) }
  })

  const categories = CATEGORIES.map((c) => {
    const ps = products.filter((p) => p.category === c.id)
    return { id: c.id, count: ps.length, image: coverOf(ps[0]) }
  }).filter((c) => c.count > 0)

  // Novidades: itens marcados como lançamento na fonte; completa com os
  // primeiros de cada linha (as fontes listam os mais recentes primeiro).
  const launches = products.filter((p) => p.tags.includes('Lançamento'))
  const firsts = LINES.flatMap((l) => products.filter((p) => p.line === l.id).slice(0, 6))
  const featured = [...new Map([...launches, ...firsts].map((p) => [p.id, p])).values()].slice(0, 8).map(toCard)

  // Hero: um conjunto de cada linha, completando com outros conjuntos se faltar.
  const sets = products.filter((p) => p.category === 'conjuntos')
  const heroCandidates = [...LINES.map((l) => sets.find((p) => p.line === l.id)), ...sets.slice(1, 6)]
  const hero = [...new Set(heroCandidates.map(coverOf))].filter((x): x is string => !!x).slice(0, 3)

  return { total: products.length, lines, categories, featured, hero }
})
