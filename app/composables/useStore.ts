import { storeConfig } from '~~/store.config'

export function useStore() {
  const config = useRuntimeConfig()
  const whatsappNumber = String(config.public.whatsappNumber || storeConfig.whatsappNumber)
  return {
    ...storeConfig,
    whatsappNumber,
    instagramUrl: `https://instagram.com/${storeConfig.instagram}`,
    /** Link para conversar sem pedido (dúvidas). */
    contactUrl: (text = `Olá, Ludimila! Vim pelo catálogo da ${storeConfig.name} e gostaria de tirar uma dúvida.`) =>
      whatsappUrl(whatsappNumber, text),
  }
}
