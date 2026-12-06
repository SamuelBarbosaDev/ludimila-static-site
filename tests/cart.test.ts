import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addItem, cartTotals, removeItem, sanitizeStoredCart, setQty, type CartItem } from '../app/utils/cart.ts'

const base = { productId: 'p1', slug: 'p1', name: 'BLUSA DE TULE', sku: '19446', colorId: 'castanho', colorName: 'Castanho', size: 'P', unitPrice: 6980, qty: 1 }

test('adiciona e agrupa a mesma variação', () => {
  let items: CartItem[] = []
  items = addItem(items, base)
  items = addItem(items, { ...base, qty: 2 })
  assert.equal(items.length, 1)
  assert.equal(items[0]!.qty, 3)
  items = addItem(items, { ...base, size: 'M' })
  assert.equal(items.length, 2, 'tamanho diferente vira outra linha')
})

test('quantidade fica entre 1 e 99', () => {
  let items = addItem([], { ...base, qty: 500 })
  assert.equal(items[0]!.qty, 99)
  items = setQty(items, items[0]!.key, 0)
  assert.equal(items[0]!.qty, 1)
})

test('totais e itens a combinar', () => {
  let items = addItem([], { ...base, qty: 2 })
  items = addItem(items, { ...base, productId: 'p2', unitPrice: null })
  const t = cartTotals(items)
  assert.equal(t.total, 13960)
  assert.equal(t.count, 3)
  assert.equal(t.hasUnpriced, true)
  assert.equal(removeItem(items, items[1]!.key).length, 1)
})

test('descarta dados inválidos vindos do localStorage', () => {
  assert.deepEqual(sanitizeStoredCart('lixo'), [])
  const out = sanitizeStoredCart([{ ...base, qty: '3' }, { foo: 1 }, null])
  assert.equal(out.length, 1)
  assert.equal(out[0]!.qty, 3)
  assert.equal(out[0]!.key, 'p1|castanho|P')
})
