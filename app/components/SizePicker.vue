<script setup lang="ts">
const props = withDefaults(defineProps<{ sizes: string[]; modelValue: string; invalid?: boolean; size?: 'sm' | 'md' }>(), {
  size: 'md',
})
const emit = defineEmits<{ 'update:modelValue': [string] }>()

function onKey(e: KeyboardEvent, index: number) {
  const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
  if (!dir) return
  e.preventDefault()
  const n = props.sizes.length
  const next = (index + dir + n) % n
  emit('update:modelValue', props.sizes[next]!)
  ;((e.currentTarget as HTMLElement).parentElement?.children[next] as HTMLElement | undefined)?.focus()
}
</script>

<template>
  <div class="sizes" :class="[size, { invalid }]" role="radiogroup" aria-label="Tamanho" :aria-invalid="invalid || undefined">
    <button
      v-for="(s, i) in sizes"
      :key="s"
      type="button"
      role="radio"
      class="sz"
      :class="{ on: s === modelValue }"
      :aria-checked="s === modelValue"
      :tabindex="s === modelValue || (!modelValue && i === 0) ? 0 : -1"
      @click="emit('update:modelValue', s)"
      @keydown="onKey($event, i)"
    >
      {{ s }}
    </button>
  </div>
</template>

<style scoped>
.sizes { display: flex; flex-wrap: wrap; gap: 6px; }
.sz {
  min-width: 42px; height: 40px; padding: 0 10px;
  border: 1px solid var(--line-strong); border-radius: var(--radius-sm);
  background: #fff; color: var(--ink);
  font-size: 13.5px; font-weight: 500;
  transition: border-color 0.15s, background 0.15s, color 0.15s;
}
.sm .sz { min-width: 34px; height: 32px; padding: 0 7px; font-size: 12px; border-radius: 7px; }
.sz:hover { border-color: var(--wine); }
.sz.on { background: var(--wine); border-color: var(--wine); color: #fff; }
.invalid .sz:not(.on) { border-color: var(--danger); animation: shake 0.35s; }
@keyframes shake {
  25% { transform: translateX(-3px); }
  75% { transform: translateX(3px); }
}
</style>
