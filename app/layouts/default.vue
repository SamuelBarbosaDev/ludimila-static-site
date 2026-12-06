<template>
  <div class="shell">
    <a href="#conteudo" class="skip-link">Pular para o conteúdo</a>
    <AppHeader />
    <main id="conteudo" tabindex="-1">
      <slot />
    </main>
    <AppFooter />
    <CartDrawer />
    <CartBar />
    <ToastHost />
  </div>
</template>

<style scoped>
.shell { min-height: 100dvh; display: flex; flex-direction: column; }
main { flex: 1; outline: none; }
</style>
