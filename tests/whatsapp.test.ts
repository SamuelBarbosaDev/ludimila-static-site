import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addItem } from '../app/utils/cart.ts'
import { formatPrice } from '../app/utils/format.ts'
import { buildOrderMessage, whatsappUrl } from '../app/utils/whatsapp.ts'

const item = { productId: 'p1', slug: 'p1', name: 'BLUSA DE TULE', sku: '19446', colorId: 'castanho', colorName: 'Castanho', size: 'P', unitPrice: 6980, qty: 1 }

test('formata reais', () => {
  assert.equal(formatPrice(6980), 'R$ 69,80')
  assert.equal(formatPrice(123456), 'R$ 1.234,56')
  assert.equal(formatPrice(null), 'a combinar')
})

test('mensagem segue o modelo combinado', () => {
  const msg = buildOrderMessage(addItem([], item), { customerName: '  Maria  ', notes: 'Entregar à tarde' })
  assert.equal(
    msg,
    [
      '🛍️ Olá! Gostaria de fazer o seguinte pedido:',
      '👤 Cliente: Maria',
      '📦 Encomenda\n• 1x BLUSA DE TULE (Ref. 19446) — Castanho / P — R$ 69,80',
      '💰 Total: R$ 69,80',
      '📝 Obs.: Entregar à tarde',
    ].join('\n\n'),
  )
})

test('várias unidades mostram subtotal e preço unitário; sem obs não há linha de obs', () => {
  let items = addItem([], { ...item, qty: 2 })
  items = addItem(items, { ...item, productId: 'p2', name: 'CALCINHA', sku: '052 RUBI', colorName: 'Rubi', size: 'U', unitPrice: 1960 })
  const msg = buildOrderMessage(items, { customerName: 'Ana' })
  assert.match(msg, /• 2x BLUSA DE TULE \(Ref\. 19446\) — Castanho \/ P — R\$ 139,60 \(R\$ 69,80 cada\)/)
  assert.match(msg, /• 1x CALCINHA \(Ref\. 052 RUBI\) — Rubi \/ U — R\$ 19,60/)
  assert.match(msg, /💰 Total: R\$ 159,20/)
  assert.doesNotMatch(msg, /Obs\./)
})

test('link do WhatsApp codifica a mensagem', () => {
  const url = whatsappUrl('+55 (35) 99933-7834', '🛍️ Olá! & tal')
  assert.equal(url, 'https://api.whatsapp.com/send?phone=5535999337834&text=%F0%9F%9B%8D%EF%B8%8F%20Ol%C3%A1!%20%26%20tal')
})
