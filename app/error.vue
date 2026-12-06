<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const notFound = computed(() => props.error.statusCode === 404)
useHead({ title: notFound.value ? 'Página não encontrada · ludi.lingerie' : 'Ops! · ludi.lingerie' })
</script>

<template>
  <NuxtLayout>
    <section class="container err">
      <p class="eyebrow">{{ notFound ? 'Erro 404' : 'Algo deu errado' }}</p>
      <h1 class="display">{{ notFound ? 'Não encontramos esta página' : 'Ops! Tivemos um imprevisto' }}</h1>
      <p>{{ notFound ? 'O produto pode ter saído do catálogo ou o link mudou.' : 'Tente recarregar a página em instantes.' }}</p>
      <div class="actions">
        <button type="button" class="btn btn-rose" @click="clearError({ redirect: '/catalogo' })">Ver o catálogo</button>
        <button type="button" class="btn btn-outline" @click="clearError({ redirect: '/' })">Página inicial</button>
      </div>
    </section>
  </NuxtLayout>
</template>

<style scoped>
.err { padding-block: 96px; display: grid; justify-items: center; text-align: center; gap: 14px; }
h1 { font-size: clamp(34px, 6vw, 52px); color: var(--wine); }
p:not(.eyebrow) { color: var(--ink-soft); max-width: 420px; }
.actions { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; margin-top: 10px; }
</style>
