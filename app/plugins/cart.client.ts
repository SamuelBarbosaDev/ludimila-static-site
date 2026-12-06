/** Persiste o carrinho no navegador (sobrevive a recarregar/fechar a página). */
export default defineNuxtPlugin(() => {
  const { items, ready } = useCart()

  const read = () => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY)
      return raw ? sanitizeStoredCart(JSON.parse(raw)) : []
    } catch {
      return []
    }
  }

  // Só depois da hidratação: o HTML gerado não conhece a sacola de quem visita.
  onNuxtReady(() => {
    // Itens adicionados antes deste ponto (toque rápido em conexão lenta) são mesclados.
    items.value = items.value.reduce((acc, { key: _key, ...item }) => addItem(acc, item), read())
    ready.value = true

    watch(
      items,
      (value) => {
        try {
          localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(value))
        } catch {
          /* modo privado / armazenamento cheio: o carrinho segue funcionando em memória */
        }
      },
      { deep: true },
    )

    // Mantém abas diferentes sincronizadas.
    window.addEventListener('storage', (e) => {
      if (e.key === CART_STORAGE_KEY) items.value = read()
    })
  })
})
