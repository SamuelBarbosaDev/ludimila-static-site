<script setup lang="ts">
defineProps<{ light?: boolean }>()
const store = useStore()
</script>

<template>
  <NuxtLink to="/" class="logo" :class="{ light }" :aria-label="`${store.name} — página inicial`">
    <span class="word">ludi</span><span class="dot">.</span><span class="word">lingerie</span>
  </NuxtLink>
</template>

<style scoped>
.logo {
  font-weight: 600;
  font-size: 22px;
  letter-spacing: -0.02em;
  color: var(--wine);
  line-height: 1;
  white-space: nowrap;
}
.dot { color: var(--rose-500); }
.light { color: #fff; }
.light .dot { color: var(--rose-200); }
@media (min-width: 768px) { .logo { font-size: 25px; } }
</style>
