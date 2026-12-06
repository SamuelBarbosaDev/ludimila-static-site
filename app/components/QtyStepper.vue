<script setup lang="ts">
const props = withDefaults(defineProps<{ modelValue: number; min?: number; max?: number; size?: 'sm' | 'md'; label?: string }>(), {
  min: 1,
  max: 99,
  size: 'md',
  label: 'Quantidade',
})
const emit = defineEmits<{ 'update:modelValue': [number]; 'below-min': [] }>()

function set(n: number) {
  if (n < props.min) return emit('below-min')
  emit('update:modelValue', Math.min(props.max, n))
}
function onInput(e: Event) {
  const v = parseInt((e.target as HTMLInputElement).value, 10)
  if (Number.isFinite(v)) emit('update:modelValue', Math.max(props.min, Math.min(props.max, v)))
}
</script>

<template>
  <div class="qty" :class="size" role="group" :aria-label="label">
    <button type="button" :aria-label="`Diminuir ${label.toLowerCase()}`" @click="set(modelValue - 1)">
      <AppIcon name="minus" :size="16" />
    </button>
    <input
      :value="modelValue"
      type="number"
      inputmode="numeric"
      :min="min"
      :max="max"
      :aria-label="label"
      @change="onInput"
    >
    <button type="button" :aria-label="`Aumentar ${label.toLowerCase()}`" :disabled="modelValue >= max" @click="set(modelValue + 1)">
      <AppIcon name="plus" :size="16" />
    </button>
  </div>
</template>

<style scoped>
.qty {
  display: inline-flex; align-items: center;
  height: 44px;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius-pill);
  background: #fff;
}
.sm { height: 36px; }
button {
  width: 40px; height: 100%;
  display: grid; place-items: center;
  border: 0; background: transparent; color: var(--wine);
  border-radius: var(--radius-pill);
}
.sm button { width: 32px; }
button:hover:not(:disabled) { background: var(--blush); }
button:disabled { opacity: 0.35; cursor: not-allowed; }
input {
  width: 34px; height: 100%;
  border: 0; background: transparent; text-align: center;
  font-size: 15px; font-weight: 500;
  -moz-appearance: textfield;
  appearance: textfield;
}
.sm input { width: 26px; font-size: 14px; }
input::-webkit-outer-spin-button, input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
input:focus { outline: none; }
.qty:focus-within { border-color: var(--rose); }
</style>
