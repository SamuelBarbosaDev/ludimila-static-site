import type { CartItem } from '~/utils/cart'

export const CART_STORAGE_KEY = 'ludi:cart:v1'
export const CUSTOMER_STORAGE_KEY = 'ludi:customer:v1'

/**
 * Estado global do carrinho. É restaurado do localStorage no plugin
 * `cart.client.ts` (depois da hidratação, para não divergir do HTML gerado).
 */
export function useCart() {
  const items = useState<CartItem[]>('cart:items', () => [])
  const ready = useState('cart:ready', () => false)
  const open = useState('cart:open', () => false)
  const bump = useState('cart:bump', () => 0)

  const totals = computed(() => cartTotals(items.value))

  return {
    items,
    ready,
    open,
    bump,
    totals,
    add(item: Omit<CartItem, 'key'>) {
      items.value = addItem(items.value, item)
      bump.value++
    },
    setQty(key: string, qty: number) {
      items.value = setQty(items.value, key, qty)
    },
    remove(key: string) {
      items.value = removeItem(items.value, key)
    },
    clear() {
      items.value = []
    },
    openCart() {
      open.value = true
    },
    closeCart() {
      open.value = false
    },
  }
}
