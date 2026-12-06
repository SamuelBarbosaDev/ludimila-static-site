<script setup lang="ts">
const { toasts, dismiss } = useToast()
const cart = useCart()
// Com a sacola aberta, os avisos não devem cobrir o botão de finalizar.
watch(cart.open, (open) => open && (toasts.value = []))
</script>

<template>
  <div class="toasts" role="status" aria-live="polite" aria-atomic="false">
    <TransitionGroup name="toast">
      <div v-for="t in toasts" :key="t.id" class="toast" :class="t.tone">
        <span class="mark" aria-hidden="true"><AppIcon :name="t.tone === 'error' ? 'close' : 'check'" :size="16" /></span>
        <span class="msg">{{ t.message }}</span>
        <button v-if="t.action" type="button" class="act" @click="t.action.run(); dismiss(t.id)">{{ t.action.label }}</button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toasts {
  position: fixed; z-index: 70; left: 50%; transform: translateX(-50%);
  /* No celular fica no topo, longe da barra fixa da sacola. */
  top: calc(var(--header-h) + 44px);
  display: grid; gap: 8px; width: min(440px, calc(100vw - 24px));
  pointer-events: none;
}
@media (min-width: 960px) {
  .toasts { top: auto; bottom: 24px; }
}
.toast {
  pointer-events: auto;
  display: flex; align-items: center; gap: 12px;
  padding: 12px 12px 12px 14px;
  background: var(--ink); color: #fff;
  border-radius: var(--radius);
  box-shadow: var(--shadow-lg);
  font-size: 14px;
}
.mark { width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; background: var(--whatsapp); flex: none; }
.error .mark { background: var(--danger); }
.msg { flex: 1; }
.act {
  border: 0; background: rgb(255 255 255 / 14%); color: #fff;
  padding: 8px 14px; border-radius: var(--radius-pill); font-weight: 500; font-size: 13px;
}
.act:hover { background: rgb(255 255 255 / 22%); }
.toast-enter-active, .toast-leave-active { transition: all 0.28s var(--ease); }
.toast-enter-from { opacity: 0; transform: translateY(-10px) scale(0.98); }
.toast-leave-to { opacity: 0; transform: translateY(6px); }
</style>
