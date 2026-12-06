const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

/** Centavos → "R$ 19,60". `null` → "a combinar". */
export function formatPrice(cents: number | null | undefined): string {
  if (cents === null || cents === undefined) return 'a combinar'
  // Espaço comum no lugar do NBSP: melhor para cópia/WhatsApp.
  return brl.format(cents / 100).replace(/ /g, ' ')
}

export function pluralize(n: number, singular: string, plural: string) {
  return `${n} ${n === 1 ? singular : plural}`
}
