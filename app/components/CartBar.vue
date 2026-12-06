<script setup lang="ts">
/** Atalho fixo para a sacola no celular, visível quando há itens. */
const cart = useCart()
const show = computed(() => cart.ready.value && cart.totals.value.count > 0 && !cart.open.value)
</script>

<template>
  <Transition name="up">
    <div v-if="show" class="cartbar">
      <button type="button" class="btn btn-block bar" @click="cart.openCart()">
        <span class="left"><AppIcon name="bag" :size="19" /> Ver sacola · {{ pluralize(cart.totals.value.count, 'item', 'itens') }}</span>
        <strong>{{ formatPrice(cart.totals.value.total) }}</strong>
      </button>
    </div>
  </Transition>
</template>

<style scoped>
.cartbar {
  position: fixed; z-index: 35; left: 0; right: 0; bottom: 0;
  padding: 10px 12px calc(10px + env(safe-area-inset-bottom));
  background: linear-gradient(to top, var(--cream) 60%, transparent);
}
.bar { justify-content: space-between; min-height: 52px; padding: 0 20px; box-shadow: var(--shadow); }
.left { display: inline-flex; align-items: center; gap: 8px; font-weight: 400; }
@media (min-width: 960px) { .cartbar { display: none; } }
.up-enter-active, .up-leave-active { transition: transform 0.3s var(--ease), opacity 0.3s; }
.up-enter-from, .up-leave-to { transform: translateY(100%); opacity: 0; }
</style>
