/**
 * Converte os dados brutos da consultora.moda para o formato `Product`.
 *
 * Regras de consolidação:
 *  - Na Heisig cada cor é cadastrada como um produto separado
 *    ("052 RUBI", "052 PRETO"...). Produtos da mesma fonte com a mesma
 *    referência-base e o mesmo nome viram UM produto com várias cores.
 *  - Cores sem nenhum tamanho disponível são descartadas; produtos sem
 *    nenhuma cor disponível também.
 *  - Nada é inventado: sem descrição na fonte → sem descrição; preço travado
 *    → `price: null` ("a combinar").
 */
import { createHash } from 'node:crypto'
import { sortSizes, type SourceConfig } from '../../shared/catalog-config.ts'
import type { CategoryId, Product, ProductColor, Swatch } from '../../shared/types/catalog.ts'
import { parsePreco, type CmEstoque, type CmProduto } from './consultora-moda.ts'
import type { RawSource } from './fetch-source.ts'
import type { RawViaShopLoja } from './nuauge.ts'

export interface ImageCollector {
  photos: Record<string, string>
  swatches: Record<string, string>
}

/** Produtos que não fazem sentido para a consumidora final. */
const EXCLUDE = [/SACOLEIRA/i]

export const fold = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/\s+/g, ' ').trim()

export const slugify = (s: string) =>
  fold(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

const clean = (s: string) => s.replace(/\s+/g, ' ').trim()

const titleCase = (s: string) =>
  clean(s)
    .toLowerCase()
    .replace(/(^|[\s/(-])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toUpperCase())

/** As imagens são servidas pelo CDN da plataforma; o domínio "loja.*" é um espelho. */
function canonicalImageUrl(url: string) {
  return url.replace(/^https?:\/\/loja\.[^/]+\/upload\//, 'https://imagens.viashopmoda.com.br/upload/')
}

const imageId = (url: string) => createHash('sha1').update(canonicalImageUrl(url)).digest('hex').slice(0, 16)

function addPhoto(images: ImageCollector, url: string) {
  if (!url || /fotoprodutoindisponivel/i.test(url)) return null
  const id = imageId(url)
  images.photos[id] = canonicalImageUrl(url)
  return id
}

function parseSwatch(style: string, images: ImageCollector): Swatch | undefined {
  const hex = style.match(/background-color:\s*(#[0-9a-f]{3,8})/i)
  if (hex) return { type: 'hex', value: hex[1]!.toUpperCase() }
  // Aspas primeiro: nomes de arquivo podem conter parênteses, ex. "481(frente).jpg".
  const img = style.match(/url\("([^"]+)"\)/) ?? style.match(/url\('([^']+)'\)/) ?? style.match(/url\(([^)]+)\)/)
  if (img) {
    const id = imageId(img[1]!)
    images.swatches[id] = canonicalImageUrl(img[1]!)
    return { type: 'image', image: id }
  }
  return undefined
}

const CATEGORY_BY_SOURCE: [RegExp, CategoryId][] = [
  [/CUECA/, 'masculino'],
  [/CONJUNTO/, 'conjuntos'],
  [/CALCINHA/, 'calcinhas'],
  [/SUTIA|BOJO/, 'sutias'],
  [/BABY ?DOLL/, 'baby-dolls'],
  [/CAMISOLA|CAMISETE/, 'camisolas'],
  [/PIJAMA/, 'pijamas'],
  [/ROBE/, 'robes'],
  [/BODY|ESPARTILHO|CORPETE|CORSELET/, 'bodies'],
  [/FITNESS|PRAIA|\bLEGS?\b|LEGGING/, 'fitness-praia'],
  [/ACESSORIO/, 'acessorios'],
]

const CATEGORY_BY_NAME: [RegExp, CategoryId][] = [
  [/CUECA|MASCULIN/, 'masculino'],
  [/FITNESS|LEGGING|SAIDA DE PRAIA|BIQUINI/, 'fitness-praia'],
  [/PIJAMA|SHORT ?DOLL/, 'pijamas'],
  [/BABY ?DO+L/, 'baby-dolls'],
  [/CAMISOLA|CAMISETE/, 'camisolas'],
  [/\bROBE\b/, 'robes'],
  [/\bBODY\b|ESPARTILHO|CORPETE|CORSELET/, 'bodies'],
  [/CONJUNTO/, 'conjuntos'],
  [/SUTIA|\bSOUT\b/, 'sutias'],
  [/CALCINHA|TANGA|FIO DENTAL/, 'calcinhas'],
]

export function classify(name: string, sourceCats: string[], nameFirst = false): CategoryId {
  const n = fold(name)
  // Peças masculinas às vezes estão em categorias genéricas ("SHORT").
  if (/CUECA|MASCULIN/.test(n)) return 'masculino'
  if (nameFirst) for (const [re, id] of CATEGORY_BY_NAME) if (re.test(n)) return id
  for (const c of sourceCats.map(fold)) {
    for (const [re, id] of CATEGORY_BY_SOURCE) if (re.test(c)) return id
  }
  for (const [re, id] of CATEGORY_BY_NAME) if (re.test(n)) return id
  return 'outros'
}

const TAG_NAMES: Record<string, string> = {
  'PLUS SIZE': 'Plus size',
  'LANCAMENTOS': 'Lançamento',
  'SENSUAL': 'Sensual',
  'LINHA NOITE': 'Linha noite',
  'LINHA BASICA': 'Básico',
}

function tagsFrom(colecoes: string[], name: string) {
  const tags = new Set<string>()
  for (const c of colecoes) {
    const t = TAG_NAMES[fold(c)]
    if (t) tags.add(t)
  }
  if (/PLUS SIZE/.test(fold(name))) tags.add('Plus size')
  return [...tags]
}

/** "052 RUBI" + cor "rubi" → "052". */
function baseRef(ref: string, colorNames: string[]) {
  let r = clean(ref)
  for (const c of colorNames) {
    const fc = fold(c)
    if (fc && fold(r).endsWith(' ' + fc)) r = clean(r.slice(0, r.length - c.length))
  }
  return r
}

function estoqueEntries(p: CmProduto): [string, CmEstoque][] {
  return Array.isArray(p.estoque) ? [] : Object.entries(p.estoque)
}

export { addPhoto, clean, titleCase }

export function normalizeConsultoraModa(
  src: Extract<SourceConfig, { type: 'consultora-moda' }>,
  raw: RawSource,
  images: ImageCollector,
): Product[] {
  interface Group {
    key: string
    name: string
    sku: string
    order: number
    cats: Set<string>
    cols: Set<string>
    colors: Map<string, ProductColor>
    general: string[]
  }
  const groups = new Map<string, Group>()

  raw.produtos.forEach((p, index) => {
    const name = clean(p.Prod_Desc)
    if (!name || EXCLUDE.some((re) => re.test(name))) return
    const entries = estoqueEntries(p)
    const sku = baseRef(p.Prod_CodRef, entries.map(([, e]) => e.descricao))
    const key = `${sku}|${fold(name)}`
    let g = groups.get(key)
    if (!g) {
      g = { key, name, sku, order: index, cats: new Set(), cols: new Set(), colors: new Map(), general: [] }
      groups.set(key, g)
    }
    raw.categorias[p.Prod_ID]?.forEach((c) => g!.cats.add(c))
    raw.colecoes[p.Prod_ID]?.forEach((c) => g!.cols.add(c))

    const price = parsePreco(p.preco)
    const fotos = raw.fotos[p.Prod_ID] ?? []
    const fotosPorCor = new Map<string, string[]>()
    const gerais: string[] = []
    for (const f of fotos) {
      const id = addPhoto(images, f.srcFoto)
      if (!id) continue
      const desc = clean(f.ColFot_Desc || '')
      if (desc && !Array.isArray(p.estoque) && desc in p.estoque) {
        fotosPorCor.set(desc, [...(fotosPorCor.get(desc) ?? []), id])
      } else {
        gerais.push(id)
      }
    }
    const principal = addPhoto(images, p.fotoPrincipal)

    for (const [estId, e] of entries) {
      const sizes = sortSizes((e.grades ?? []).map((s) => clean(String(s))).filter(Boolean))
      if (!sizes.length) continue
      const colorName = titleCase(e.descricao || 'Única')
      const colorId = slugify(colorName) || `cor-${estId}`
      const own = fotosPorCor.get(estId) ?? []
      const existing = g.colors.get(colorId)
      if (existing) {
        existing.sizes = sortSizes([...existing.sizes, ...sizes])
        existing.images = [...new Set([...existing.images, ...own])]
        continue
      }
      const swatch = parseSwatch(e.style || '', images)
      // Produto de cor única (padrão Heisig): as fotos gerais são desta cor.
      let colorImages = own.length ? own : entries.length === 1 ? [...new Set([principal, ...gerais].filter(Boolean) as string[])] : []
      // A amostra de cor da plataforma é uma foto da peça naquela cor.
      if (!colorImages.length && swatch?.type === 'image') {
        const id = addPhoto(images, images.swatches[swatch.image]!)
        if (id) colorImages = [id]
      }
      g.colors.set(colorId, { id: colorId, name: colorName, swatch, sku: clean(p.Prod_CodRef), price, sizes, images: colorImages })
    }
    if (entries.length !== 1) {
      for (const id of [principal, ...gerais]) if (id && !g.general.includes(id)) g.general.push(id)
    }
  })

  const products: Product[] = []
  for (const g of groups.values()) {
    const colors = [...g.colors.values()]
    if (!colors.length) continue
    const prices = colors.map((c) => c.price).filter((v): v is number => v !== null)
    const id = `${src.id}-${slugify(g.sku) || 'item'}-${createHash('sha1').update(g.key).digest('hex').slice(0, 6)}`
    products.push({
      id,
      slug: '',
      name: g.name,
      sku: g.sku,
      category: classify(g.name, [...g.cats]),
      tags: tagsFrom([...g.cols], g.name),
      line: src.line,
      source: src.id,
      priceFrom: prices.length ? Math.min(...prices) : null,
      colors,
      images: g.general,
      order: g.order,
    })
  }
  return products
}

/** Gera slugs únicos e legíveis: "calcinha-fio-dental-sexy-052". */
export function assignSlugs(products: Product[]) {
  const used = new Set<string>()
  for (const p of products) {
    const words = slugify(p.name).split('-').slice(0, 7).join('-')
    const base = [words, slugify(p.sku)].filter(Boolean).join('-') || p.id
    let slug = base
    for (let i = 2; used.has(slug); i++) slug = `${base}-${i}`
    used.add(slug)
    p.slug = slug
  }
}

/* ------------------------------------------------------------------ */
/* Lojas próprias ViaShopModa com identificação (Nu Auge)              */
/* ------------------------------------------------------------------ */

const VS_IMG = 'https://imagens.viashopmoda.com.br/'

/** "(40)P" → "P (40)"; "2(INFANTIL)" → "2 (Infantil)"; "TAMANHO UNICO" → "U". */
export function formatViaShopSize(s: string) {
  const t = clean(s)
  if (/^TAMANHO\s+UNICO$/i.test(fold(t))) return 'U'
  const num = t.match(/^\((\d+)\)\s*([A-Z]+)$/i)
  if (num) return `${num[2]!.toUpperCase()} (${num[1]})`
  const inf = t.match(/^(\d+)\s*\(INFANTIL\)$/i)
  if (inf) return `${inf[1]} (Infantil)`
  return t
}

/** "001-BORDO" / "001 LILAS" → "Bordo" / "Lilas". */
const viaShopColorName = (s: string) => titleCase(clean(s).replace(/^\d+[A-Z]?(\s*-\s*|\s+)/i, '')) || 'Única'

/** Remove resquícios de codificação ("Â ", nbsp) e linhas vazias da descrição. */
function cleanDescription(s: string) {
  const text = s
    .replace(/Â( | )?/g, ' ')
    .replace(/ /g, ' ')
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n')
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : undefined
}

export function normalizeViaShopLoja(
  src: Extract<SourceConfig, { type: 'viashop-loja' }>,
  raw: RawViaShopLoja,
  images: ImageCollector,
): Product[] {
  interface Group {
    key: string
    name: string
    sku: string
    order: number
    description?: string
    cats: Set<string>
    cols: Set<string>
    colors: Map<string, ProductColor>
    general: string[]
  }
  const groups = new Map<string, Group>()

  raw.produtos.forEach((p, index) => {
    const det = raw.detalhes[p.id]
    const name = clean(p.titulo)
    if (!det || !name || EXCLUDE.some((re) => re.test(name))) return
    const sku = clean(p.cod_ref) || p.id
    // Mesma referência + mesmo nome = mesma peça em outra cor (a loja cadastra cada cor à parte).
    const key = `${fold(sku)}|${fold(name)}`
    let g = groups.get(key)
    if (!g) {
      g = { key, name, sku, order: index, cats: new Set(), cols: new Set(), colors: new Map(), general: [] }
      groups.set(key, g)
    }
    g.description ??= cleanDescription(det.descricaodoprodutonotag || '')
    det.menu?.conteudo?.forEach((m) => g!.cats.add(clean(m.categoriaDesc)))
    if (det.colecao) g.cols.add(det.colecao)

    // Preço de VAREJO sugerido pela marca (promoção de varejo quando houver).
    // O preço de atacado é o custo da revendedora e nunca vai para o site.
    const varejo = p.preco_varejo_promo > 0 && p.preco_varejo_promo < p.preco_varejo ? p.preco_varejo_promo : p.preco_varejo
    const price = varejo > 0 ? Math.round(varejo * 100) : null

    // Estoque apenas deste produto (a lista também traz as cores irmãs).
    const own = det.estoque.conteudo.filter((e) => e.idproduto === det.codigo)
    const byColor = new Map<string, { name: string; sizes: string[] }>()
    for (const e of own) {
      const entry = byColor.get(e.codigodaestampa) ?? { name: e.estampa, sizes: [] }
      if (Number(e.estoque) > 0) entry.sizes.push(formatViaShopSize(e.grade))
      byColor.set(e.codigodaestampa, entry)
    }

    const photosByColor = new Map<string, string[]>()
    const general: string[] = []
    for (const f of det.fotos?.conteudo ?? []) {
      const id = addPhoto(images, f.arquivo)
      if (!id) continue
      if (byColor.has(f.descricao)) photosByColor.set(f.descricao, [...(photosByColor.get(f.descricao) ?? []), id])
      else general.push(id)
    }

    for (const [estId, c] of byColor) {
      const sizes = sortSizes(c.sizes)
      if (!sizes.length) continue
      const colorName = viaShopColorName(c.name)
      const colorId = slugify(colorName) || `cor-${estId}`
      const estampa = det.estampas?.conteudo?.find((e) => e.codigo === estId)
      const swatchStyle = estampa?.textoPrincipal
        ? estampa.textoPrincipal.startsWith('#')
          ? `background-color:${estampa.textoPrincipal}`
          : `background-image:url("${VS_IMG}${estampa.textoPrincipal.replace(/^\/+/, '')}")`
        : ''
      let colorImages = photosByColor.get(estId) ?? (byColor.size === 1 ? general : [])
      const swatch = parseSwatch(swatchStyle, images)
      if (!colorImages.length && swatch?.type === 'image' && byColor.size === 1) {
        const id = addPhoto(images, images.swatches[swatch.image]!)
        if (id) colorImages = [id]
      }
      const existing = g.colors.get(colorId)
      if (existing) {
        existing.sizes = sortSizes([...existing.sizes, ...sizes])
        existing.images = [...new Set([...existing.images, ...colorImages])]
        continue
      }
      g.colors.set(colorId, { id: colorId, name: colorName, swatch, sku, price, sizes, images: [...colorImages] })
    }
    if (byColor.size !== 1) for (const id of general) if (!g.general.includes(id)) g.general.push(id)
  })

  const products: Product[] = []
  for (const g of groups.values()) {
    const colors = [...g.colors.values()]
    if (!colors.length) continue
    const prices = colors.map((c) => c.price).filter((v): v is number => v !== null)
    products.push({
      id: `${src.id}-${slugify(g.sku) || 'item'}-${createHash('sha1').update(g.key).digest('hex').slice(0, 6)}`,
      slug: '',
      name: g.name,
      description: g.description,
      sku: g.sku,
      // Categorias desta loja juntam tipos ("Baby Doll e Pijamas"), então o nome decide primeiro.
      category: classify(g.name, [...g.cats], true),
      tags: tagsFrom([...g.cols], g.name),
      line: src.line,
      source: src.id,
      priceFrom: prices.length ? Math.min(...prices) : null,
      colors,
      images: g.general,
      order: g.order,
    })
  }
  return products
}
