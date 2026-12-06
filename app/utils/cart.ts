/** Lógica pura do carrinho (sem Vue), para facilitar testes. */

export interface CartItem {
  /** productId|colorId|size — uma linha por combinação. */
  key: string
  productId: string
  slug: string
  name: string
  /** Referência da variação escolhida. */
  sku: string
  colorId: string
  colorName: string
  size: string
  /** Centavos; `null` = "a combinar". */
  unitPrice: number | null
  qty: number
  image?: string
}

export const MAX_QTY = 99

export const cartKey = (productId: string, colorId: string, size: string) => `${productId}|${colorId}|${size}`

const clampQty = (n: number) => Math.max(1, Math.min(MAX_QTY, Math.floor(n) || 1))

export function addItem(items: CartItem[], item: Omit<CartItem, 'key'>): CartItem[] {
  const key = cartKey(item.productId, item.colorId, item.size)
  const existing = items.find((i) => i.key === key)
  if (existing) {
    return items.map((i) => (i.key === key ? { ...i, qty: clampQty(i.qty + item.qty), unitPrice: item.unitPrice } : i))
  }
  return [...items, { ...item, key, qty: clampQty(item.qty) }]
}

export function setQty(items: CartItem[], key: string, qty: number): CartItem[] {
  return items.map((i) => (i.key === key ? { ...i, qty: clampQty(qty) } : i))
}

export function removeItem(items: CartItem[], key: string): CartItem[] {
  return items.filter((i) => i.key !== key)
}

export const lineTotal = (i: CartItem) => (i.unitPrice === null ? null : i.unitPrice * i.qty)

export function cartTotals(items: CartItem[]) {
  let total = 0
  let count = 0
  let hasUnpriced = false
  for (const i of items) {
    count += i.qty
    if (i.unitPrice === null) hasUnpriced = true
    else total += i.unitPrice * i.qty
  }
  return { total, count, hasUnpriced }
}

/** Valida o que veio do localStorage (pode estar corrompido ou ser de outra versão). */
export function sanitizeStoredCart(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return []
  const out: CartItem[] = []
  for (const v of value) {
    if (!v || typeof v !== 'object') continue
    const i = v as Partial<CartItem>
    if (typeof i.productId !== 'string' || typeof i.name !== 'string' || typeof i.colorId !== 'string' || typeof i.size !== 'string') continue
    out.push({
      key: cartKey(i.productId, i.colorId, i.size),
      productId: i.productId,
      slug: typeof i.slug === 'string' ? i.slug : '',
      name: i.name,
      sku: typeof i.sku === 'string' ? i.sku : '',
      colorId: i.colorId,
      colorName: typeof i.colorName === 'string' ? i.colorName : '',
      size: i.size,
      unitPrice: typeof i.unitPrice === 'number' && i.unitPrice >= 0 ? Math.round(i.unitPrice) : null,
      qty: clampQty(Number(i.qty)),
      image: typeof i.image === 'string' ? i.image : undefined,
    })
  }
  return out
}
