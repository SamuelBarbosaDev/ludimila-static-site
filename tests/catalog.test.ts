import assert from 'node:assert/strict'
import { test } from 'node:test'
import { emptyFilters, filterProducts, matchesQuery, type CardProduct } from '../app/utils/catalog.ts'
import { classify, fold, formatViaShopSize } from '../scripts/lib/normalize.ts'
import { parsePreco } from '../scripts/lib/consultora-moda.ts'
import { sortSizes } from '../shared/catalog-config.ts'

const mk = (over: Partial<CardProduct>): CardProduct => ({
  id: 'x', slug: 'x', name: 'X', sku: '1', category: 'conjuntos', line: 'ousada', tags: [], priceFrom: 1000, order: 0,
  colors: [{ id: 'preto', name: 'Preto', sku: '1', price: 1000, sizes: ['P', 'M'] }],
  ...over,
})

test('busca ignora acentos e entende abreviações', () => {
  const p = mk({ name: 'SOUT PREG BJ NADADOR', sku: '989' })
  assert.ok(matchesQuery(p, 'sutiã'))
  assert.ok(matchesQuery(p, 'nadador 989'))
  assert.ok(matchesQuery(p, 'preto'))
  assert.ok(!matchesQuery(p, 'camisola'))
})

test('filtros combinados e ordenação por preço', () => {
  const list = [
    mk({ id: 'a', priceFrom: 3000, line: 'ousada' }),
    mk({ id: 'b', priceFrom: 1000, line: 'dia-a-dia' }),
    mk({ id: 'c', priceFrom: 2000, line: 'dia-a-dia', colors: [{ id: 'r', name: 'Rubi', sku: '1', price: 2000, sizes: ['GG'] }] }),
  ]
  const f = { ...emptyFilters(), line: 'dia-a-dia' as const, sort: 'menor-preco' as const }
  assert.deepEqual(filterProducts(list, f).map((p) => p.id), ['b', 'c'])
  assert.deepEqual(filterProducts(list, { ...f, size: 'GG' }).map((p) => p.id), ['c'])
  assert.deepEqual(filterProducts(list, { ...emptyFilters(), sort: 'maior-preco' }).map((p) => p.id), ['a', 'c', 'b'])
})

test('classificação de categorias', () => {
  assert.equal(classify('SHORT SAMBA CANCAO MASCULINA', ['SHORT']), 'masculino')
  assert.equal(classify('SOUT BJ RENDA CAL FIO', ['CONJUNTOS']), 'conjuntos')
  assert.equal(classify('BABY DOOL EM LIGANETE', []), 'baby-dolls')
  assert.equal(classify('PEÇA NOVA', []), 'outros')
  assert.equal(fold('  Sutiã  Avulso '), 'SUTIA AVULSO')
})

test('preço da fonte', () => {
  assert.equal(parsePreco('<span class="currency">BRL</span> <span class="valor">1.069,80</span>'), 106980)
  assert.equal(parsePreco('<span class="valor"><i class="fa-lock-alt"></i></span>'), null)
})

test('ordem de tamanhos', () => {
  assert.deepEqual(sortSizes(['GG', 'P', 'U', 'M', 'G', '48', 'P']), ['P', 'M', 'G', 'GG', '48', 'U'])
})

test('tamanhos da Nu Auge', () => {
  assert.equal(formatViaShopSize('(40)P'), 'P (40)')
  assert.equal(formatViaShopSize('2(INFANTIL)'), '2 (Infantil)')
  assert.equal(formatViaShopSize('TAMANHO UNICO'), 'U')
  assert.deepEqual(sortSizes(['GG (46)', 'P (40)', 'M (42)', 'PP']), ['PP', 'P (40)', 'M (42)', 'GG (46)'])
  assert.equal(classify('CAMISOLA DE LIGANETE', ['Camisolas e Robes'], true), 'camisolas')
  assert.equal(classify('SHORT DOLL DE MICROFIBRA', ['Baby Doll e Pijamas'], true), 'pijamas')
})
