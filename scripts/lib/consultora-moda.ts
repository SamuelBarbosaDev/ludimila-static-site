/**
 * Cliente mínimo para os catálogos virtuais da plataforma consultora.moda.
 *
 * Funcionamento (o mesmo que o próprio site faz no navegador):
 *  1. Abrir o link público do catálogo cria uma sessão PHP (cookies) que
 *     identifica a vendedora/loja.
 *  2. `GET /php/?conteudo=produtos&tipo=exibe&pagina=N` devolve 24 produtos por
 *     página, com filtros opcionais (`categoria`, `colecao`...).
 *  3. `GET /php/?conteudo=fotos&fotos=<Prod_Fotos>` devolve a galeria do produto.
 */

const BASE = 'https://consultora.moda'
const UA = 'Mozilla/5.0 (compatible; ludi-catalog-sync/1.0)'

export interface CmEstoque {
  descricao: string
  style: string
  grades: string[]
}

export interface CmProduto {
  Prod_ID: string
  Prod_Fotos: string
  Prod_CodRef: string
  Prod_Desc: string
  Prod_Ordem: string
  estoque: Record<string, CmEstoque> | []
  fotoPrincipal: string
  preco: string
}

export interface CmFiltroValor { id: string; nome: string }

export interface CmPagina {
  lojaNome: string
  totalProdutos: number | string
  acesso: boolean
  filtros?: {
    categorias?: { values: CmFiltroValor[] }
    colecoes?: { values: CmFiltroValor[] }
  }
  produtos: CmProduto[]
}

export interface CmFoto {
  srcFoto: string
  ColFot_Desc: string
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

export class ConsultoraModaClient {
  private cookies = new Map<string, string>()
  private catalogUrl: string
  private delayMs: number
  constructor(catalogUrl: string, delayMs = 250) {
    this.catalogUrl = catalogUrl
    this.delayMs = delayMs
  }

  private cookieHeader() {
    return [...this.cookies].map(([k, v]) => `${k}=${v}`).join('; ')
  }

  private storeCookies(res: Response) {
    for (const c of res.headers.getSetCookie()) {
      const [pair] = c.split(';')
      const i = pair!.indexOf('=')
      if (i > 0) this.cookies.set(pair!.slice(0, i).trim(), pair!.slice(i + 1).trim())
    }
  }

  private async get(url: string, attempt = 1): Promise<string> {
    await sleep(this.delayMs)
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': UA, Cookie: this.cookieHeader(), Referer: this.catalogUrl },
        redirect: 'follow',
      })
      this.storeCookies(res)
      if (!res.ok) throw new Error(`HTTP ${res.status} em ${url}`)
      return await res.text()
    } catch (err) {
      if (attempt >= 4) throw err
      await sleep(1000 * attempt)
      return this.get(url, attempt + 1)
    }
  }

  /** Abre o catálogo para iniciar a sessão. */
  async open() {
    await this.get(this.catalogUrl)
    if (!this.cookies.has('PHPSESSID')) throw new Error(`Sessão não criada para ${this.catalogUrl}`)
  }

  async page(pagina: number, filtros: Record<string, string> = {}): Promise<CmPagina> {
    const qs = new URLSearchParams({ conteudo: 'produtos', tipo: 'exibe', pagina: String(pagina), ...filtros })
    const txt = await this.get(`${BASE}/php/?${qs}`)
    const data = JSON.parse(txt.trim()) as CmPagina
    if (data.acesso === false) throw new Error(`Catálogo sem acesso: ${this.catalogUrl}`)
    return data
  }

  /** Percorre todas as páginas (com filtros opcionais). */
  async all(filtros: Record<string, string> = {}): Promise<{ first: CmPagina; produtos: CmProduto[] }> {
    const first = await this.page(0, filtros)
    const total = Number(first.totalProdutos) || 0
    const produtos = [...first.produtos]
    const perPage = first.produtos.length || 24
    for (let p = 1; produtos.length < total && p * perPage < total + perPage; p++) {
      const next = await this.page(p, filtros)
      if (!next.produtos.length) break
      produtos.push(...next.produtos)
    }
    return { first, produtos }
  }

  async fotos(prodFotos: string): Promise<CmFoto[]> {
    const txt = await this.get(`${BASE}/php/?conteudo=fotos&fotos=${encodeURIComponent(prodFotos)}`)
    const data = JSON.parse(txt.trim()) as { fotos?: CmFoto[] }
    return data.fotos ?? []
  }
}

/** Extrai o valor numérico do HTML de preço. `null` quando travado/"a combinar". */
export function parsePreco(html: string): number | null {
  if (/<i[\s>]|fa-lock/.test(html)) return null
  const m = html.match(/class="valor"[^>]*>\s*([\d.,]+)\s*</)
  if (!m) return null
  const n = Number(m[1]!.replace(/\./g, '').replace(',', '.'))
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : null
}
