/**
 * Baixa os dados brutos dos catálogos consultora.moda para `.cache/raw/`.
 * Normalmente executado via `npm run sync` (que chama este passo e depois
 * normaliza). Isolado aqui para permitir `npm run sync -- --offline`.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { SOURCES } from '../shared/catalog-config.ts'
import { fetchConsultoraModa } from './lib/fetch-source.ts'
import { fetchViaShopLoja } from './lib/nuauge.ts'

export const RAW_DIR = new URL('../.cache/raw/', import.meta.url)

export async function fetchAllRaw(only?: string[]) {
  await mkdir(RAW_DIR, { recursive: true })
  for (const src of SOURCES) {
    if (src.type === 'manual') continue
    if (only?.length && !only.includes(src.id)) continue
    console.log(`→ Baixando ${src.label} (${src.url})`)
    const log = (m: string) => console.log(m)
    const raw =
      src.type === 'consultora-moda'
        ? await fetchConsultoraModa(src.url, log)
        : await fetchViaShopLoja({ base: src.base, vendedor: src.vendedor, celular: process.env.NUAUGE_CELULAR || src.celular }, log)
    await writeFile(new URL(`${src.id}.json`, RAW_DIR), JSON.stringify(raw))
  }
}
