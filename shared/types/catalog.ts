/**
 * Estrutura de dados padronizada do catálogo.
 *
 * Todos os produtos — independentemente do catálogo de origem — são
 * convertidos para este formato pelo script `scripts/sync-catalog.ts`
 * (ou escritos à mão em `data/manual/*.json`). A interface só conhece
 * este formato, então adicionar/editar/remover produtos não exige
 * mexer em componentes.
 */

/** Linhas de produto da loja (correspondem aos catálogos de origem). */
export type LineId = 'ousada' | 'conforto' | 'dia-a-dia'

/** Categorias unificadas (as categorias das fontes são mapeadas para estas). */
export type CategoryId =
  | 'conjuntos'
  | 'sutias'
  | 'calcinhas'
  | 'bodies'
  | 'camisolas'
  | 'baby-dolls'
  | 'pijamas'
  | 'robes'
  | 'fitness-praia'
  | 'masculino'
  | 'acessorios'
  | 'outros'

/** Preço em centavos (inteiro). `null` = preço "a combinar" na fonte. */
export type Cents = number | null

export type Swatch =
  | { type: 'hex'; value: string }
  | { type: 'image'; image: string }

export interface ProductColor {
  /** Identificador estável dentro do produto (slug do nome da cor). */
  id: string
  /** Nome legível, ex.: "Rubi". */
  name: string
  /** Indicador visual da cor; ausente quando a fonte não informa. */
  swatch?: Swatch
  /** Código de referência desta variação (pode ser igual ao SKU do produto). */
  sku: string
  price: Cents
  /** Tamanhos disponíveis nesta cor, já ordenados. */
  sizes: string[]
  /** IDs de imagens específicas desta cor (ver `data/images.json`). */
  images: string[]
}

export interface Product {
  id: string
  slug: string
  name: string
  /** Descrição textual — só quando a fonte fornece. Nunca inventada. */
  description?: string
  /** SKU/código de referência base do produto. */
  sku: string
  category: CategoryId
  /** Rótulos extras vindos das coleções da fonte (ex.: "Plus size"). */
  tags: string[]
  line: LineId
  /** Catálogo de origem (id em `shared/catalog-config.ts`). */
  source: string
  /** Menor preço entre as cores (centavos) — usado em ordenação/filtros. */
  priceFrom: Cents
  colors: ProductColor[]
  /** Imagens gerais (não associadas a uma cor específica). */
  images: string[]
  /** Posição original no catálogo de origem (menor = mais recente/destaque). */
  order: number
}

export interface Catalog {
  generatedAt: string
  products: Product[]
}

/** Mapa id → URL original, usado apenas pelo otimizador de imagens. */
export type ImageIndex = Record<string, string>
