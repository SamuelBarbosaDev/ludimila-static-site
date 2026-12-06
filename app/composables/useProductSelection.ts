interface SelectableColor {
  id: string
  name: string
  sku: string
  price: number | null
  sizes: string[]
}
interface SelectableProduct<C extends SelectableColor> {
  id: string
  slug: string
  name: string
  colors: C[]
}

/**
 * Estado de seleção cor/tamanho/quantidade + validação + "adicionar à sacola".
 * Compartilhado pelo card da vitrine e pela página do produto.
 */
export function useProductSelection<C extends SelectableColor>(
  product: MaybeRefOrGetter<SelectableProduct<C>>,
  imageOf: (color: C) => string | undefined,
) {
  const cart = useCart()
  const toast = useToast()

  const p = computed(() => toValue(product))
  const colorId = ref(p.value.colors[0]?.id ?? '')
  const size = ref('')
  const qty = ref(1)
  const error = ref<'' | 'color' | 'size'>('')

  const color = computed(() => p.value.colors.find((c) => c.id === colorId.value) ?? p.value.colors[0])
  const sizes = computed(() => color.value?.sizes ?? [])

  // Tamanho único → já vem selecionado. Ao trocar de cor, mantém o tamanho se existir nela.
  watch(
    sizes,
    (list) => {
      if (list.length === 1) size.value = list[0]!
      else if (!list.includes(size.value)) size.value = ''
    },
    { immediate: true },
  )
  watch([colorId, size], () => (error.value = ''))

  function selectColor(id: string) {
    colorId.value = id
  }

  function add(): boolean {
    const c = color.value
    if (!c) {
      error.value = 'color'
      return false
    }
    if (!size.value) {
      error.value = 'size'
      return false
    }
    cart.add({
      productId: p.value.id,
      slug: p.value.slug,
      name: p.value.name,
      sku: c.sku,
      colorId: c.id,
      colorName: c.name,
      size: size.value,
      unitPrice: c.price,
      qty: qty.value,
      image: imageOf(c),
    })
    toast.show(`${qty.value}× adicionado à sacola · ${c.name} / ${size.value}`, {
      action: { label: 'Ver sacola', run: () => cart.openCart() },
    })
    qty.value = 1
    if (sizes.value.length > 1) size.value = ''
    return true
  }

  return { colorId, color, size, sizes, qty, error, selectColor, add }
}
