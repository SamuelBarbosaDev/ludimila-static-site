<script setup lang="ts">
import { CATEGORIES, LINES } from '~~/shared/catalog-config'
import type { ProductColor } from '~~/shared/types/catalog'

const route = useRoute()
const store = useStore()
const img = useImage()
const slug = computed(() => String(route.params.slug))

const { data, error } = await useFetch(() => `/api/catalog/product/${slug.value}`, { key: `product-${slug.value}` })
if (error.value || !data.value) {
  throw createError({ statusCode: 404, statusMessage: 'Produto não encontrado', fatal: true })
}

const product = computed(() => data.value!.product)
const related = computed(() => data.value!.related)
const line = computed(() => LINES.find((l) => l.id === product.value.line))
const category = computed(() => CATEGORIES.find((c) => c.id === product.value.category))

const imagesOf = (c?: ProductColor) => [...new Set([...(c?.images ?? []), ...product.value.images])]
const sel = useProductSelection(product, (c) => imagesOf(c)[0])
const { color, size, sizes, qty, error: selError } = sel

// Cor vinda do card (?cor=) — aplicada após a hidratação.
onMounted(() => {
  const cor = route.query.cor
  if (typeof cor === 'string' && product.value.colors.some((c) => c.id === cor)) sel.selectColor(cor)
})

/* ---------- Galeria ---------- */
const gallery = computed(() => imagesOf(color.value))
const current = ref(0)
const track = ref<HTMLElement>()
watch(() => color.value?.id, () => goTo(0, 'instant'))

function goTo(i: number, behavior: ScrollBehavior = 'smooth') {
  current.value = Math.max(0, Math.min(i, gallery.value.length - 1))
  const el = track.value
  if (el) el.scrollTo({ left: el.clientWidth * current.value, behavior })
}
function onScroll() {
  const el = track.value
  if (el) current.value = Math.round(el.scrollLeft / Math.max(1, el.clientWidth))
}

function addToCart() {
  sel.add()
}

const question = computed(() =>
  store.contactUrl(
    `Olá, Ludimila! Tenho uma dúvida sobre ${product.value.name} (Ref. ${color.value?.sku ?? product.value.sku})${color.value ? ` na cor ${color.value.name}` : ''}.`,
  ),
)

const price = computed(() => (color.value ? color.value.price : product.value.priceFrom))
const multiplePrices = computed(() => new Set(product.value.colors.map((c) => c.price)).size > 1)

useSeoMeta({
  title: () => `${product.value.name} · ${store.name}`,
  description: () =>
    `${product.value.name} — Ref. ${product.value.sku}. ${formatPrice(product.value.priceFrom)}. Cores: ${product.value.colors.map((c) => c.name).join(', ')}. Peça pelo WhatsApp.`,
  ogTitle: () => product.value.name,
  ogImage: () => (gallery.value[0] ? `${store.siteUrl}/img/p/${gallery.value[0]}-720.webp` : undefined),
})

useHead({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.value.name,
        sku: product.value.sku,
        category: category.value?.name,
        image: imagesOf(product.value.colors[0]).slice(0, 3).map((id) => `${store.siteUrl}/img/p/${id}-720.webp`),
        offers: product.value.priceFrom === null ? undefined : {
          '@type': 'Offer',
          priceCurrency: 'BRL',
          price: (product.value.priceFrom / 100).toFixed(2),
          availability: 'https://schema.org/PreOrder',
        },
      }),
    },
  ],
})
</script>

<template>
  <div>
    <div class="container">
      <nav class="crumbs" aria-label="Você está em">
        <NuxtLink to="/">Início</NuxtLink>
        <span aria-hidden="true">/</span>
        <NuxtLink :to="{ path: '/catalogo', query: { linha: product.line } }">{{ line?.name }}</NuxtLink>
        <span aria-hidden="true">/</span>
        <NuxtLink :to="{ path: '/catalogo', query: { categoria: product.category } }">{{ category?.name }}</NuxtLink>
      </nav>
    </div>

    <section class="container pdp">
      <!-- Galeria -->
      <div class="gallery">
        <div ref="track" class="track" tabindex="0" aria-label="Fotos do produto" @scroll.passive="onScroll">
          <figure v-for="(id, i) in gallery" :key="id" class="slide">
            <img
              :src="img.photo(id, 720)"
              :srcset="img.srcset(id)"
              sizes="(min-width: 960px) 560px, 100vw"
              :alt="`${product.name} — ${color?.name ?? ''} — foto ${i + 1} de ${gallery.length}`"
              width="720"
              height="1080"
              :loading="i === 0 ? 'eager' : 'lazy'"
              :fetchpriority="i === 0 ? 'high' : undefined"
              decoding="async"
            >
          </figure>
          <div v-if="!gallery.length" class="slide noimg">Foto indisponível</div>
        </div>
        <template v-if="gallery.length > 1">
          <button type="button" class="nav prev" aria-label="Foto anterior" :disabled="current === 0" @click="goTo(current - 1)">
            <AppIcon name="chevronLeft" />
          </button>
          <button type="button" class="nav next" aria-label="Próxima foto" :disabled="current >= gallery.length - 1" @click="goTo(current + 1)">
            <AppIcon name="chevronRight" />
          </button>
          <div class="dots" aria-hidden="true">
            <span v-for="(id, i) in gallery" :key="id" :class="{ on: i === current }" />
          </div>
          <div class="thumbs">
            <button
              v-for="(id, i) in gallery"
              :key="id"
              type="button"
              class="thumb"
              :class="{ on: i === current }"
              :aria-label="`Ver foto ${i + 1}`"
              :aria-current="i === current || undefined"
              @click="goTo(i)"
            >
              <img :src="img.photo(id)" alt="" width="360" height="540" loading="lazy">
            </button>
          </div>
        </template>
      </div>

      <!-- Informações e compra -->
      <div class="info">
        <NuxtLink :to="{ path: '/catalogo', query: { linha: product.line } }" class="eyebrow">{{ line?.name }} · {{ line?.tagline }}</NuxtLink>
        <h1 class="name">{{ product.name }}</h1>
        <p class="ref">Ref. {{ color?.sku || product.sku }}</p>
        <p class="price">
          {{ formatPrice(price) }}
          <span v-if="multiplePrices" class="price-note">nesta cor</span>
        </p>

        <div class="block">
          <p class="label">Cor: <strong>{{ color?.name }}</strong></p>
          <ColorSwatches :colors="product.colors" :model-value="color?.id ?? ''" @update:model-value="sel.selectColor" />
        </div>

        <div class="block">
          <p class="label">
            Tamanho<template v-if="size">: <strong>{{ size }}</strong></template>
          </p>
          <SizePicker v-model="size" :sizes="sizes" :invalid="selError === 'size'" />
          <p v-if="selError === 'size'" class="field-error" role="alert">Escolha um tamanho para continuar.</p>
          <p v-if="sizes.length > 1" class="hint">Tamanhos disponíveis nesta cor. Na dúvida, me chame que eu te ajudo.</p>
        </div>

        <div class="buy">
          <QtyStepper v-model="qty" />
          <button type="button" class="btn btn-rose btn-lg add" @click="addToCart">
            <AppIcon name="bag" /> Adicionar à sacola
          </button>
        </div>
        <a :href="question" target="_blank" rel="noopener" class="btn btn-outline btn-block ask">
          <AppIcon name="whatsapp" /> Tirar dúvida sobre esta peça
        </a>

        <div v-if="product.description" class="details">
          <h2>Detalhes da peça</h2>
          <p>{{ product.description }}</p>
        </div>

        <ul class="perks">
          <li><AppIcon name="chat" :size="20" /> Pedido finalizado pelo WhatsApp, direto comigo</li>
          <li><AppIcon name="truck" :size="20" /> Peça por encomenda: confirmo disponibilidade e prazo</li>
          <li><AppIcon name="heart" :size="20" /> Sem cadastro e sem pagamento no site</li>
        </ul>
      </div>
    </section>

    <section v-if="related.length" class="section related" aria-labelledby="rel-title">
      <div class="container">
        <div class="section-head">
          <h2 id="rel-title" class="display">Você também pode gostar</h2>
          <NuxtLink :to="{ path: '/catalogo', query: { categoria: product.category } }" class="link">Ver {{ category?.name?.toLowerCase() }}</NuxtLink>
        </div>
        <div class="product-grid">
          <ProductCard v-for="p in related" :key="p.id" :product="p" />
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.crumbs { font-size: 12.5px; color: var(--muted); padding-block: 16px; display: flex; flex-wrap: wrap; gap: 6px; }
.crumbs a:hover { color: var(--wine); }

.pdp { display: grid; gap: 28px; padding-bottom: 40px; }
@media (min-width: 960px) { .pdp { grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr); gap: 56px; align-items: start; } }

.gallery { position: relative; margin-inline: calc(var(--gutter) * -1); }
@media (min-width: 960px) { .gallery { margin: 0; position: sticky; top: calc(var(--header-h) + 50px); } }
.track {
  display: flex; overflow-x: auto; scroll-snap-type: x mandatory;
  scrollbar-width: none; background: var(--rose-100);
  aspect-ratio: 2 / 3;
}
@media (min-width: 960px) { .track { border-radius: var(--radius-lg); } }
.track::-webkit-scrollbar { display: none; }
.slide { flex: 0 0 100%; margin: 0; scroll-snap-align: start; }
.slide img { width: 100%; height: 100%; object-fit: cover; }
.noimg { display: grid; place-items: center; color: var(--muted); }
.nav {
  position: absolute; top: 50%; transform: translateY(-50%);
  width: 42px; height: 42px; border-radius: 50%; border: 0;
  background: rgb(255 255 255 / 88%); color: var(--wine);
  display: none; place-items: center; box-shadow: var(--shadow-sm);
}
.nav:disabled { opacity: 0.35; }
.prev { left: 14px; }
.next { right: 14px; }
@media (hover: hover) and (min-width: 960px) { .nav { display: grid; top: 40%; } }
.dots { position: absolute; left: 0; right: 0; bottom: 14px; display: flex; justify-content: center; gap: 6px; }
.dots span { width: 6px; height: 6px; border-radius: 50%; background: rgb(255 255 255 / 60%); transition: all 0.2s; }
.dots span.on { width: 18px; border-radius: 4px; background: #fff; }
@media (min-width: 960px) { .dots { display: none; } }
.thumbs { display: none; }
@media (min-width: 960px) {
  .thumbs { display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px; margin-top: 10px; }
}
.thumb { padding: 0; border: 2px solid transparent; border-radius: 10px; overflow: hidden; background: var(--rose-100); aspect-ratio: 2 / 3; }
.thumb img { width: 100%; height: 100%; object-fit: cover; }
.thumb.on { border-color: var(--wine); }

.info { display: grid; gap: 10px; align-content: start; }
.name { font-size: clamp(19px, 3vw, 24px); font-weight: 500; letter-spacing: 0.02em; line-height: 1.3; color: var(--ink); }
.ref { font-size: 13px; color: var(--muted); }
.price { font-size: 30px; font-weight: 600; color: var(--wine); display: flex; align-items: baseline; gap: 8px; }
.price-note { font-size: 13px; font-weight: 400; color: var(--muted); }
.details { margin-top: 14px; padding-top: 16px; border-top: 1px solid var(--line); }
.details h2 { font-size: 12px; letter-spacing: 0.16em; text-transform: uppercase; font-weight: 500; color: var(--rose); margin-bottom: 8px; }
.details p { white-space: pre-line; font-size: 14px; color: var(--ink-soft); }
.block { display: grid; gap: 10px; padding-top: 14px; border-top: 1px solid var(--line); margin-top: 6px; }
.label { font-size: 13.5px; color: var(--ink-soft); }
.label strong { color: var(--ink); font-weight: 500; }
.hint { font-size: 12.5px; color: var(--muted); }
.buy { display: flex; gap: 10px; margin-top: 12px; }
.add { flex: 1; }
.ask { min-height: 46px; }
.perks { display: grid; gap: 12px; margin-top: 14px; padding: 18px; background: var(--blush); border-radius: var(--radius); font-size: 13.5px; color: var(--ink-soft); }
.perks li { display: flex; gap: 12px; align-items: center; }
.perks :deep(svg) { color: var(--rose); flex: none; }

.related { background: var(--blush); }
.related .section-head h2 { font-size: clamp(28px, 5vw, 40px); }
</style>
