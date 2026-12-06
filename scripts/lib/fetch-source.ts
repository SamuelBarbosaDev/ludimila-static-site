import { ConsultoraModaClient, type CmFoto, type CmProduto } from './consultora-moda.ts'

/** Dados brutos de uma fonte consultora.moda, como vieram da API. */
export interface RawSource {
  fetchedAt: string
  lojaNome: string
  produtos: CmProduto[]
  /** Prod_ID → nomes das categorias da fonte a que o produto pertence. */
  categorias: Record<string, string[]>
  /** Prod_ID → nomes das coleções da fonte. */
  colecoes: Record<string, string[]>
  /** Prod_ID → galeria de fotos. */
  fotos: Record<string, CmFoto[]>
}

async function pool<T>(items: T[], size: number, fn: (item: T) => Promise<void>) {
  let i = 0
  await Promise.all(
    Array.from({ length: Math.min(size, items.length) }, async () => {
      while (i < items.length) await fn(items[i++]!)
    }),
  )
}

export async function fetchConsultoraModa(url: string, log: (msg: string) => void): Promise<RawSource> {
  const client = new ConsultoraModaClient(url)
  await client.open()

  const { first, produtos: lista } = await client.all()
  // Remove eventuais repetições entre páginas.
  const produtos = [...new Map(lista.map((p) => [p.Prod_ID, p])).values()]
  log(`${first.lojaNome}: ${produtos.length} produtos`)

  // Pertinência a categorias/coleções: a listagem não informa a categoria de
  // cada produto, então consultamos a listagem filtrada por cada uma.
  const membership = async (param: 'categoria' | 'colecao', values: { id: string; nome: string }[]) => {
    const map: Record<string, string[]> = {}
    for (const v of values) {
      const { produtos: ps } = await client.all({ [param]: v.id })
      for (const p of ps) (map[p.Prod_ID] ??= []).push(v.nome.trim())
    }
    return map
  }
  const categorias = await membership('categoria', first.filtros?.categorias?.values ?? [])
  log(`  categorias mapeadas: ${Object.keys(categorias).length} produtos`)
  const colecoes = await membership('colecao', first.filtros?.colecoes?.values ?? [])
  log(`  coleções mapeadas: ${Object.keys(colecoes).length} produtos`)

  const fotos: Record<string, CmFoto[]> = {}
  let done = 0
  await pool(produtos, 3, async (p) => {
    try {
      fotos[p.Prod_ID] = await client.fotos(p.Prod_Fotos)
    } catch (err) {
      log(`  ! fotos do produto ${p.Prod_ID} indisponíveis: ${(err as Error).message}`)
      fotos[p.Prod_ID] = []
    }
    if (++done % 50 === 0) log(`  fotos: ${done}/${produtos.length}`)
  })

  return { fetchedAt: new Date().toISOString(), lojaNome: first.lojaNome, produtos, categorias, colecoes, fotos }
}
