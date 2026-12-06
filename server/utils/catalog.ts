import catalogJson from '../../data/catalog.json'
import type { Catalog, Product } from '../../shared/types/catalog'

/**
 * Fonte única de dados no lado do servidor. Só é executado durante o
 * `nuxt generate` (e no `nuxt dev`): em produção as páginas já saem prontas
 * com os dados embutidos, sem servidor.
 */
export const catalog = catalogJson as unknown as Catalog

const bySlug = new Map<string, Product>(catalog.products.map((p) => [p.slug, p]))

export const findProduct = (slug: string) => bySlug.get(slug)
