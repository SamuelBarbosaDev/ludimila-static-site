import { cartTotals, lineTotal, type CartItem } from './cart.ts'
import { formatPrice } from './format.ts'

export interface OrderInfo {
  customerName: string
  notes?: string
}

/**
 * Monta a mensagem do pedido no modelo combinado:
 *
 *   🛍️ Olá! Gostaria de fazer o seguinte pedido:
 *   👤 Cliente: Maria
 *   📦 Encomenda
 *   • 1x BLUSA DE TULE (Ref. 19446) — Castanho / P — R$ 69,80
 *   💰 Total: R$ 69,80
 *   📝 Obs.: ...
 */
export function buildOrderMessage(items: CartItem[], info: OrderInfo): string {
  const lines = items.map((i) => {
    const variant = [i.colorName, i.size].filter(Boolean).join(' / ')
    const ref = i.sku ? ` (Ref. ${i.sku})` : ''
    const each = i.qty > 1 && i.unitPrice !== null ? ` (${formatPrice(i.unitPrice)} cada)` : ''
    return `• ${i.qty}x ${i.name}${ref} — ${variant} — ${formatPrice(lineTotal(i))}${each}`
  })
  const { total, hasUnpriced } = cartTotals(items)
  const totalText = hasUnpriced ? `${formatPrice(total)} + itens a combinar` : formatPrice(total)

  const parts = [
    '🛍️ Olá! Gostaria de fazer o seguinte pedido:',
    `👤 Cliente: ${info.customerName.trim()}`,
    ['📦 Encomenda', ...lines].join('\n'),
    `💰 Total: ${totalText}`,
  ]
  const notes = info.notes?.trim()
  if (notes) parts.push(`📝 Obs.: ${notes}`)
  return parts.join('\n\n')
}

/**
 * Link que abre a conversa já com a mensagem. `api.whatsapp.com/send` preserva
 * emojis de forma mais consistente que `wa.me` em alguns navegadores.
 */
export function whatsappUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '')
  return `https://api.whatsapp.com/send?phone=${digits}&text=${encodeURIComponent(message)}`
}
