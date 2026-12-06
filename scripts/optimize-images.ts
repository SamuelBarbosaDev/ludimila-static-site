/**
 * Baixa e otimiza as imagens do catálogo para `public/img/`.
 *
 *   npm run images
 *
 * Para cada foto: WebP 360px (listagens) e 720px (telas densas / página do
 * produto), proporção 2:3 preservada. Para cada amostra de cor: WebP 64×64.
 * É incremental: arquivos já gerados são pulados, e imagens que saíram do
 * catálogo são removidas. No GitHub Actions a pasta é mantida em cache.
 */
import { existsSync } from 'node:fs'
import { mkdir, readdir, readFile, unlink, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

interface Index { photos: Record<string, string>; swatches: Record<string, string> }

const ROOT = new URL('../', import.meta.url)
const OUT = new URL('public/img/', ROOT)
export const PHOTO_WIDTHS = [360, 720] as const
const SWATCH = 64
const CONCURRENCY = Number(process.env.IMAGE_CONCURRENCY ?? 8)

const index = JSON.parse(await readFile(new URL('data/images.json', ROOT), 'utf8')) as Index

type Job = { id: string; url: string; kind: 'p' | 's' }
const jobs: Job[] = [
  ...Object.entries(index.photos).map(([id, url]) => ({ id, url, kind: 'p' as const })),
  ...Object.entries(index.swatches).map(([id, url]) => ({ id, url, kind: 's' as const })),
]

const outputs = (j: Job) =>
  j.kind === 'p' ? PHOTO_WIDTHS.map((w) => `p/${j.id}-${w}.webp`) : [`s/${j.id}.webp`]

await mkdir(new URL('p/', OUT), { recursive: true })
await mkdir(new URL('s/', OUT), { recursive: true })

// Remove imagens que não pertencem mais ao catálogo.
const wanted = new Set(jobs.flatMap(outputs))
let pruned = 0
for (const dir of ['p', 's']) {
  for (const f of await readdir(new URL(`${dir}/`, OUT))) {
    if (!wanted.has(`${dir}/${f}`)) {
      await unlink(new URL(`${dir}/${f}`, OUT))
      pruned++
    }
  }
}

const pending = jobs.filter((j) => outputs(j).some((o) => !existsSync(new URL(o, OUT))))
console.log(`Imagens: ${jobs.length} no catálogo, ${pending.length} a gerar, ${pruned} removidas`)

async function download(url: string, attempt = 1): Promise<Buffer> {
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ludi-catalog-sync/1.0)' } })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return Buffer.from(await res.arrayBuffer())
  } catch (err) {
    if (attempt >= 3) throw err
    await new Promise((r) => setTimeout(r, 800 * attempt))
    return download(url, attempt + 1)
  }
}

/** Placeholder neutro (tom da marca) para imagens que não puderam ser baixadas. */
const placeholder = (w: number, h: number) =>
  sharp({ create: { width: w, height: h, channels: 3, background: '#F6E7EC' } }).webp({ quality: 60 }).toBuffer()

let done = 0
const failed: string[] = []
async function work(j: Job) {
  let buf: Buffer | null = null
  try {
    buf = await download(j.url)
  } catch (err) {
    failed.push(`${j.url} (${(err as Error).message})`)
  }
  if (j.kind === 'p') {
    for (const w of PHOTO_WIDTHS) {
      const h = Math.round((w * 3) / 2)
      const out = buf
        ? await sharp(buf).rotate().resize(w, h, { fit: 'cover', position: 'attention' }).webp({ quality: w > 400 ? 72 : 70, effort: 5 }).toBuffer()
        : await placeholder(w, h)
      await writeFile(new URL(`p/${j.id}-${w}.webp`, OUT), out)
    }
  } else {
    const out = buf
      ? await sharp(buf).rotate().resize(SWATCH, SWATCH, { fit: 'cover', position: 'attention' }).webp({ quality: 70 }).toBuffer()
      : await placeholder(SWATCH, SWATCH)
    await writeFile(new URL(`s/${j.id}.webp`, OUT), out)
  }
  if (++done % 100 === 0) console.log(`  ${done}/${pending.length}`)
}

let next = 0
await Promise.all(
  Array.from({ length: Math.min(CONCURRENCY, pending.length) }, async () => {
    while (next < pending.length) {
      const j = pending[next++]!
      try {
        await work(j)
      } catch (err) {
        failed.push(`${j.url} (${(err as Error).message})`)
      }
    }
  }),
)

console.log(`✓ ${done} imagens processadas`)
if (failed.length) {
  console.warn(`! ${failed.length} imagens indisponíveis na origem (placeholder aplicado):`)
  for (const f of failed.slice(0, 20)) console.warn('  ' + f)
}
