<script setup lang="ts">
import type { Swatch } from '~~/shared/types/catalog'

interface ColorOption { id: string; name: string; swatch?: Swatch }

const props = withDefaults(
  defineProps<{ colors: ColorOption[]; modelValue: string; limit?: number; size?: 'sm' | 'md'; label?: string }>(),
  { limit: 0, size: 'md', label: 'Cor' },
)
const emit = defineEmits<{ 'update:modelValue': [string]; more: [] }>()
const img = useImage()

const visible = computed(() => {
  if (!props.limit || props.colors.length <= props.limit) return props.colors
  const list = props.colors.slice(0, props.limit - 1)
  // A cor selecionada sempre aparece.
  const sel = props.colors.find((c) => c.id === props.modelValue)
  if (sel && !list.includes(sel)) list[list.length - 1] = sel
  return list
})
const hidden = computed(() => props.colors.length - visible.value.length)

const isLight = (hex: string) => {
  const h = hex.replace('#', '')
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h.slice(0, 6), 16)
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 > 215
}

function onKey(e: KeyboardEvent, index: number) {
  const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
  if (!dir) return
  e.preventDefault()
  const list = visible.value
  const next = list[(index + dir + list.length) % list.length]!
  emit('update:modelValue', next.id)
  const group = (e.currentTarget as HTMLElement).parentElement
  ;(group?.children[(index + dir + list.length) % list.length] as HTMLElement | undefined)?.focus()
}
</script>

<template>
  <div class="swatches" :class="size" role="radiogroup" :aria-label="label">
    <button
      v-for="(c, i) in visible"
      :key="c.id"
      type="button"
      role="radio"
      class="sw"
      :class="{ on: c.id === modelValue, light: c.swatch?.type === 'hex' && isLight(c.swatch.value), none: !c.swatch }"
      :aria-checked="c.id === modelValue"
      :tabindex="c.id === modelValue ? 0 : -1"
      :title="c.name"
      :aria-label="c.name"
      @click="emit('update:modelValue', c.id)"
      @keydown="onKey($event, i)"
    >
      <span
        v-if="c.swatch?.type === 'hex'"
        class="fill"
        :style="{ background: c.swatch.value }"
      />
      <img
        v-else-if="c.swatch?.type === 'image'"
        class="fill"
        :src="img.swatch(c.swatch.image)"
        alt=""
        width="64"
        height="64"
        loading="lazy"
        decoding="async"
      >
      <span v-else class="fill initial">{{ c.name.charAt(0) }}</span>
    </button>
    <button v-if="hidden > 0" type="button" class="more" :aria-label="`Ver mais ${hidden} cores`" @click="emit('more')">
      +{{ hidden }}
    </button>
  </div>
</template>

<style scoped>
.swatches { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.sw {
  --s: 30px;
  position: relative;
  width: var(--s); height: var(--s);
  padding: 2px;
  border-radius: 50%;
  border: 1.5px solid transparent;
  background: transparent;
  transition: border-color 0.15s, transform 0.15s var(--ease);
}
.sm .sw { --s: 24px; padding: 1.5px; }
.sw:hover { transform: scale(1.08); }
.sw.on { border-color: var(--wine); }
.fill {
  display: block; width: 100%; height: 100%;
  border-radius: 50%;
  object-fit: cover;
  box-shadow: inset 0 0 0 1px rgb(0 0 0 / 8%);
}
.light .fill { box-shadow: inset 0 0 0 1px var(--line-strong); }
.initial {
  display: grid; place-items: center;
  background: var(--rose-100); color: var(--wine);
  font-size: 11px; font-weight: 600;
}
.more {
  height: 24px; padding: 0 8px;
  border: 1px solid var(--line-strong); border-radius: var(--radius-pill);
  background: #fff; color: var(--ink-soft);
  font-size: 11.5px; font-weight: 500;
}
.md .more { height: 30px; }
.more:hover { border-color: var(--wine); color: var(--wine); }
</style>
