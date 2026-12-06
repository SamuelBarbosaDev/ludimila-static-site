import { toCard } from '../../../../app/utils/catalog'

export default defineEventHandler((event) => {
  const slug = getRouterParam(event, 'slug') ?? ''
  const product = findProduct(slug)
  if (!product) throw createError({ statusCode: 404, statusMessage: 'Produto não encontrado' })

  // Relacionados: mesma categoria, priorizando a mesma linha.
  const related = catalog.products
    .filter((p) => p.id !== product.id && p.category === product.category)
    .sort((a, b) => Number(b.line === product.line) - Number(a.line === product.line) || a.order - b.order)
    .slice(0, 8)
    .map(toCard)

  return { product, related }
})
