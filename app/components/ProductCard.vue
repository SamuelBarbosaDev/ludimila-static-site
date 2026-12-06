<script setup lang="ts">
import { LINES } from '~~/shared/catalog-config'
import type { CardProduct } from '~/utils/catalog'

const props = defineProps<{ product: CardProduct; eager?: boolean; priority?: boolean }>()

const img = useImage()
const sel = useProductSelection(() => props.product, (c) => c.image)
const { color, size, sizes, qty, error } = sel

const lineName = computed(() => LINES.find((l) => l.id === props.product.line)?.name ?? '')
const image = computed(() => color.value?.image ?? props.product.colors.find((c) => c.image)?.image)
const to = computed(() => ({ path: `/produto/${props.product.slug}`, query: color.value ? { cor: color.value.id } : {} }))
const badge = computed(() => props.product.tags.find((t) => t === 'Lançamento' || t === 'Plus size'))
const errId = `err-${props.product.id}`
</script>

<template>
  <article class="card">
    <NuxtLink :to="to" class="media" tabindex="-1" aria-hidden="true">
      <img
        v-if="image"
        :src="img.photo(image)"
        :srcset="img.srcset(image)"
        sizes="(min-width: 1080px) 280px, (min-width: 720px) 31vw, 47vw"
        :alt="`${product.name} — ${color?.name ?? ''}`"
        width="360"
        height="540"
        :loading="eager ? 'eager' : 'lazy'"
        :fetchpriority="priority ? 'high' : undefined"
        decoding="async"
      >
      <span v-else class="noimg">Foto indisponível</span>
      <span v-if="badge" class="badge">{{ badge }}</span>
    </NuxtLink>

    <div class="body">
      <p class="line">{{ lineName }}</p>
      <h3 class="name">
        <NuxtLink :to="to">{{ product.name }}</NuxtLink>
      </h3>
      <p class="meta">
        <span class="ref">Ref. {{ color?.sku || product.sku }}</span>
      </p>
      <p class="price">{{ formatPrice(color ? color.price : product.priceFrom) }}</p>

      <div class="opt">
        <ColorSwatches
          :colors="product.colors"
          :model-value="color?.id ?? ''"
          :limit="6"
          size="sm"
          :label="`Cor de ${product.name}`"
          @update:model-value="sel.selectColor"
          @more="navigateTo(to)"
        />
        <p class="color-name">{{ color?.name }}</p>
      </div>

      <div class="opt">
        <SizePicker v-model="size" :sizes="sizes" size="sm" :invalid="error === 'size'" :aria-describedby="error ? errId : undefined" />
        <p v-if="error === 'size'" :id="errId" class="err" role="alert">Escolha o tamanho</p>
      </div>

      <div class="buy">
        <QtyStepper v-model="qty" size="sm" />
        <button type="button" class="btn btn-rose add" @click="sel.add()">
          <AppIcon name="bag" :size="17" />
          <span>Adicionar</span>
        </button>
      </div>
    </div>
  </article>
</template>

<style scoped>
.card { display: flex; flex-direction: column; min-width: 0; }
.media {
  position: relative;
  display: block;
  aspect-ratio: 2 / 3;
  border-radius: var(--radius);
  overflow: hidden;
  background: var(--rose-100);
}
.media img {
  width: 100%; height: 100%;
  object-fit: cover;
  transition: transform 0.6s var(--ease);
}
@media (hover: hover) { .media:hover img { transform: scale(1.04); } }
.noimg { position: absolute; inset: 0; display: grid; place-items: center; color: var(--muted); font-size: 13px; }
.badge {
  position: absolute; top: 10px; left: 10px;
  background: rgb(255 255 255 / 92%); color: var(--wine);
  font-size: 10.5px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase;
  padding: 5px 9px; border-radius: var(--radius-pill);
}
.body { display: flex; flex-direction: column; gap: 6px; padding-top: 12px; flex: 1; }
.line { font-size: 10.5px; letter-spacing: 0.16em; text-transform: uppercase; color: var(--rose); font-weight: 500; }
.name {
  font-size: 12.5px; font-weight: 500; line-height: 1.35;
  letter-spacing: 0.02em;
  color: var(--ink);
  display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 2.7em;
}
.name a:hover { color: var(--wine); }
.meta { font-size: 11.5px; color: var(--muted); }
.price { font-size: 17px; font-weight: 600; color: var(--wine); }
.opt { display: grid; gap: 4px; }
.color-name { font-size: 11.5px; color: var(--ink-soft); min-height: 1.4em; }
.err { font-size: 12px; color: var(--danger); font-weight: 500; }
.buy { display: flex; flex-wrap: wrap; gap: 6px; margin-top: auto; padding-top: 6px; }
.add { flex: 1 1 96px; min-height: 36px; padding: 0 12px; font-size: 13.5px; }
@media (min-width: 720px) {
  .name { font-size: 13px; }
  .price { font-size: 18px; }
}
</style>
