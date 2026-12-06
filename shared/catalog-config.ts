import type { CategoryId, LineId } from './types/catalog.ts'

/**
 * Configuração dos catálogos de origem e da taxonomia da loja.
 * Compartilhado entre o script de sincronização (Node) e o site (Nuxt).
 */

export interface LineInfo {
  id: LineId
  name: string
  tagline: string
  description: string
}

/** Linhas exatamente como aparecem no material de divulgação da loja. */
export const LINES: LineInfo[] = [
  {
    id: 'ousada',
    name: 'Linha Ousada',
    tagline: 'Sensual e marcante',
    description: 'Rendas, transparências e recortes para os momentos especiais.',
  },
  {
    id: 'conforto',
    name: 'Linha Conforto',
    tagline: 'Conforto e beleza',
    description: 'Modelagens que abraçam o corpo sem abrir mão do charme.',
  },
  {
    id: 'dia-a-dia',
    name: 'Linha Dia a Dia',
    tagline: 'Leve e prática',
    description: 'Peças versáteis para acompanhar a sua rotina.',
  },
]

export type SourceConfig =
  | {
      id: string
      line: LineId
      label: string
      type: 'consultora-moda'
      /** Link público do catálogo virtual (consultora.moda). */
      url: string
    }
  | {
      id: string
      line: LineId
      label: string
      /** Loja própria ViaShopModa com identificação da revendedora (ex.: Nu Auge). */
      type: 'viashop-loja'
      /** Link da vendedora (o mesmo do QR code). */
      url: string
      base: string
      vendedor: string
      /**
       * Celular cadastrado da revendedora (DDI + DDD + número), usado para se
       * identificar na loja. Pode ser trocado pela variável NUAUGE_CELULAR.
       */
      celular: string
    }
  | {
      id: string
      line: LineId
      label: string
      type: 'manual'
      /** Arquivo JSON em `data/manual/` com produtos no formato `Product`. */
      file: string
      /** Catálogo original, só para referência. */
      url: string
    }

/**
 * Fontes de produtos. A ordem define a ordem padrão na vitrine.
 *
 * - Linha Ousada / Dia a Dia: catálogos da própria Ludimila (os mesmos links
 *   dos QR codes do panfleto), com os preços de venda dela.
 * - Linha Conforto (Nu Auge): a loja exige que a revendedora se identifique
 *   pelo celular cadastrado; o sync faz essa identificação com o número da
 *   Ludimila e usa o preço de VAREJO sugerido pela marca (nunca o de atacado).
 * - Fontes `manual` (arquivos em data/manual/) continuam disponíveis para
 *   produtos que não estejam em nenhum catálogo online.
 */
export const SOURCES: SourceConfig[] = [
  {
    id: 'heisig',
    line: 'ousada',
    label: 'Heisig Lingerie',
    type: 'consultora-moda',
    url: 'https://consultora.moda/ludimilapaula/6B3E202/catalogovirtual',
  },
  {
    id: 'nuauge',
    line: 'conforto',
    label: 'Nu Auge',
    type: 'viashop-loja',
    url: 'https://www.nuaugemodaintima.com.br/catalogo/1388',
    base: 'https://www.nuaugemodaintima.com.br',
    vendedor: '1388',
    celular: '553599337834',
  },
  {
    id: 'atrevida',
    line: 'dia-a-dia',
    label: 'Chic e Atrevida',
    type: 'consultora-moda',
    url: 'https://consultora.moda/ludimilapaula/682E677/catalogovirtual',
  },
]

export interface CategoryInfo {
  id: CategoryId
  name: string
}

/** Categorias na ordem em que aparecem no site. */
export const CATEGORIES: CategoryInfo[] = [
  { id: 'conjuntos', name: 'Conjuntos' },
  { id: 'sutias', name: 'Sutiãs' },
  { id: 'calcinhas', name: 'Calcinhas' },
  { id: 'bodies', name: 'Bodies e corpetes' },
  { id: 'camisolas', name: 'Camisolas' },
  { id: 'baby-dolls', name: 'Baby dolls' },
  { id: 'pijamas', name: 'Pijamas' },
  { id: 'robes', name: 'Robes' },
  { id: 'fitness-praia', name: 'Fitness e praia' },
  { id: 'masculino', name: 'Masculino' },
  { id: 'acessorios', name: 'Acessórios' },
  { id: 'outros', name: 'Outras peças' },
]

/** Ordem canônica de tamanhos (o que não estiver aqui vai para o fim). */
export const SIZE_ORDER = [
  'RN', '2', '4', '6', '8', '10', '12', '14', '16',
  'PP', 'P', 'M', 'G', 'GG', 'XG', 'XGG', 'EG', 'EGG', 'EXG',
  'G1', 'G2', 'G3', 'G4', 'G5',
  '36', '38', '40', '42', '44', '46', '48', '50', '52', '54', '56', '58', '60',
  'U',
]

export function sortSizes(sizes: string[]): string[] {
  const rank = (s: string) => {
    // "P (40)" ordena como "P"; "2 (Infantil)" como "2".
    const i = SIZE_ORDER.indexOf(s.toUpperCase().replace(/\s*\(.*\)$/, ''))
    return i === -1 ? SIZE_ORDER.length : i
  }
  return [...new Set(sizes)].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b, 'pt-BR'))
}
