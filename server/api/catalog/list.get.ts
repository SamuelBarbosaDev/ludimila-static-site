import { toCard } from '../../../app/utils/catalog'

export default defineEventHandler(() => ({
  generatedAt: catalog.generatedAt,
  products: catalog.products.map(toCard),
}))
