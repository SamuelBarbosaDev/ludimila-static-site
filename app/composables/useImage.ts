/** URLs das imagens otimizadas geradas por `npm run images`. */
export function useImage() {
  const base = useRuntimeConfig().app.baseURL.replace(/\/?$/, '/')
  const photo = (id: string | undefined, width: 360 | 720 = 360) => (id ? `${base}img/p/${id}-${width}.webp` : '')
  return {
    photo,
    srcset: (id: string | undefined) => (id ? `${photo(id, 360)} 360w, ${photo(id, 720)} 720w` : ''),
    swatch: (id: string) => `${base}img/s/${id}.webp`,
  }
}
