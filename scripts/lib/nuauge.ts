/**
 * Cliente para lojas próprias da plataforma ViaShopModa que exigem
 * identificação da revendedora (caso da Nu Auge).
 *
 * Reproduz o fluxo do próprio site no navegador:
 *  1. Abrir o link da vendedora (`/catalogo/<vendedor>`) cria a sessão e expõe
 *     o token público da API na página (`data-token-api-loja`).
 *  2. A 1ª chamada a `/api/v2/produtos/catalogo` com o rastreio
 *     `<vendedor>.BR<celular>` registra a identificação na sessão.
 *  3. Com a sessão identificada, a listagem devolve os produtos paginados, e
 *     `/json/?id=<produto>` devolve o detalhe (estoque por cor × tamanho, fotos).
 *
 * O celular usado é o da própria revendedora, cadastrado na loja.
 */

const UA = 'Mozilla/5.0 (compatible; ludi-catalog-sync/1.0)'
/** Token fixo usado pelo próprio site para o detalhe do produto (js/catalogo.js). */
const DETAIL_TOKEN = 'VmpKNGIySXlUa2RpU0ZKWFlXdGFjRll3Vmt0T1ZteHhVMnhPVGxZeFNrbFVNV1IzWVZVeGNWSnFUbHBoTWxKWVZGVmtTMDB4UWxWTlJEQTk='

export interface VsListItem {
  id: string
  cod_ref: string
  titulo: string
  descricao: string
  preco_atacado: number
  preco_varejo: number
  preco_atacado_promo: number
  preco_varejo_promo: number
  ordenanovo: string
}

export interface VsDetail {
  codigo: string
  referencia: string
  colecao: string
  entregafutura: string
  descricaodoprodutonotag: string
  fotos: { conteudo: { codigo: string; descricao: string; arquivo: string }[] }
  estampas: { conteudo: { idproduto: string; codigo: string; descricao: string; textoPrincipal: string | null }[] }
  estoque: { conteudo: { idproduto: string; grade: string; codigodagrade: string; codigodaestampa: string; estampa: string; estoque: string }[] }
  menu: { conteudo: { categoriaDesc: string; colecaoDesc: string; generoDesc: string }[] }
}

export interface RawViaShopLoja {
  fetchedAt: string
  produtos: VsListItem[]
  detalhes: Record<string, VsDetail>
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

export async function fetchViaShopLoja(
  opts: { base: string; vendedor: string; celular: string },
  log: (m: string) => void,
): Promise<RawViaShopLoja> {
  const cookies = new Map<string, string>()
  const referer = `${opts.base}/catalogo/${opts.vendedor}`
  const rastreio = `${opts.vendedor}.BR${opts.celular.replace(/\D/g, '')}`
  let token = ''

  async function get(path: string, api = false, attempt = 1): Promise<string> {
    await sleep(250)
    try {
      const res = await fetch(opts.base + path, {
        headers: {
          'User-Agent': UA,
          Referer: referer,
          Cookie: [...cookies].map(([k, v]) => `${k}=${v}`).join('; '),
          ...(api ? { tokenApiLoja: token, origemrequest: opts.base, currency: 'BRL', language: 'pt' } : {}),
        },
      })
      for (const c of res.headers.getSetCookie()) {
        const [pair] = c.split(';')
        const i = pair!.indexOf('=')
        if (i > 0) cookies.set(pair!.slice(0, i).trim(), pair!.slice(i + 1).trim())
      }
      if (!res.ok) throw new Error(`HTTP ${res.status} em ${path}`)
      return await res.text()
    } catch (err) {
      if (attempt >= 4) throw err
      await sleep(1000 * attempt)
      return get(path, api, attempt + 1)
    }
  }

  const readToken = (html: string) => {
    const t = html.match(/data-token-api-loja="([^"]+)"/)?.[1]
    if (!t) throw new Error('Token da API não encontrado na página da loja')
    token = t
  }

  const listPath = (pagina: number) => `/api/v2/produtos/catalogo?pagina=${pagina}&limit=48&rastreio=${encodeURIComponent(rastreio)}&time=${Date.now()}`

  readToken(await get(`/catalogo/${opts.vendedor}`))
  await get(listPath(1), true) // registra a identificação na sessão
  readToken(await get('/catalogo'))

  const produtos: VsListItem[] = []
  for (let pagina = 1; ; pagina++) {
    const data = JSON.parse(await get(listPath(pagina), true)) as {
      produtos?: VsListItem[]
      paginacao?: { total_paginas: number }
      html?: string
    }
    if (!data.produtos) throw new Error('Identificação recusada pela loja — confira o celular cadastrado da revendedora')
    produtos.push(...data.produtos)
    if (pagina >= (data.paginacao?.total_paginas ?? 1)) break
  }
  const unique = [...new Map(produtos.map((p) => [p.id, p])).values()]
  log(`Nu Auge: ${unique.length} produtos`)

  const detalhes: Record<string, VsDetail> = {}
  let done = 0
  for (const p of unique) {
    try {
      const data = JSON.parse(await get(`/json/?token=${encodeURIComponent(DETAIL_TOKEN)}&id=${p.id}&tag=&origem=catalogo`, true)) as {
        produtos?: { conteudo?: VsDetail[] }
      }
      const d = data.produtos?.conteudo?.[0]
      if (d) detalhes[p.id] = d
    } catch (err) {
      log(`  ! detalhe do produto ${p.id} indisponível: ${(err as Error).message}`)
    }
    if (++done % 50 === 0) log(`  detalhes: ${done}/${unique.length}`)
  }

  return { fetchedAt: new Date().toISOString(), produtos: unique, detalhes }
}
