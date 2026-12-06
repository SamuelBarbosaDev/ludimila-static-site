<script setup lang="ts">
import { LINES } from '~~/shared/catalog-config'

const store = useStore()
const cart = useCart()
const route = useRoute()

const searchOpen = ref(false)
const term = ref('')
const searchInput = ref<HTMLInputElement>()

async function toggleSearch() {
  searchOpen.value = !searchOpen.value
  if (searchOpen.value) {
    term.value = typeof route.query.q === 'string' ? route.query.q : ''
    await nextTick()
    searchInput.value?.focus()
  }
}

function submit() {
  searchOpen.value = false
  navigateTo({ path: '/catalogo', query: term.value.trim() ? { q: term.value.trim() } : {} })
}

watch(() => route.fullPath, () => (searchOpen.value = false))

// Animação curta no ícone da sacola quando algo é adicionado.
const bumping = ref(false)
watch(cart.bump, () => {
  bumping.value = false
  requestAnimationFrame(() => (bumping.value = true))
  setTimeout(() => (bumping.value = false), 600)
})
</script>

<template>
  <header class="header">
    <div class="topbar">
      <p class="container">
        Peça pelo WhatsApp <span aria-hidden="true">·</span> sem cadastro
        <span class="hide-sm"><span aria-hidden="true">·</span> {{ store.whatsappDisplay }}</span>
      </p>
    </div>
    <div class="bar">
      <div class="container inner">
        <BrandLogo />

        <nav class="nav" aria-label="Principal">
          <NuxtLink to="/catalogo" class="nav-link">Catálogo completo</NuxtLink>
          <NuxtLink
            v-for="line in LINES"
            :key="line.id"
            :to="{ path: '/catalogo', query: { linha: line.id } }"
            class="nav-link"
          >
            {{ line.name.replace('Linha ', '') }}
          </NuxtLink>
        </nav>

        <div class="actions">
          <button
            type="button"
            class="icon-btn"
            :aria-expanded="searchOpen"
            aria-controls="header-search"
            :aria-label="searchOpen ? 'Fechar busca' : 'Buscar produtos'"
            @click="toggleSearch"
          >
            <AppIcon :name="searchOpen ? 'close' : 'search'" />
          </button>
          <button
            type="button"
            class="icon-btn bag"
            :class="{ bumping }"
            :aria-label="`Abrir sacola${cart.ready.value ? `, ${pluralize(cart.totals.value.count, 'item', 'itens')}` : ''}`"
            @click="cart.openCart()"
          >
            <AppIcon name="bag" />
            <span v-if="cart.ready.value && cart.totals.value.count" class="badge" aria-hidden="true">
              {{ cart.totals.value.count > 99 ? '99+' : cart.totals.value.count }}
            </span>
          </button>
        </div>
      </div>

      <Transition name="drop">
        <form v-show="searchOpen" id="header-search" class="search" role="search" @submit.prevent="submit">
          <div class="container search-inner">
            <label for="header-search-input" class="sr-only">Buscar no catálogo</label>
            <AppIcon name="search" :size="20" class="search-icon" />
            <input
              id="header-search-input"
              ref="searchInput"
              v-model="term"
              class="search-input"
              type="search"
              enterkeyhint="search"
              placeholder="Buscar por peça, cor ou referência…"
              autocomplete="off"
            >
            <button type="submit" class="btn btn-rose search-btn">Buscar</button>
          </div>
        </form>
      </Transition>
    </div>
  </header>
</template>

<style scoped>
.header { position: sticky; top: 0; z-index: 40; }
.topbar {
  background: var(--wine);
  color: rgb(255 255 255 / 88%);
  font-size: 12px;
  letter-spacing: 0.04em;
  text-align: center;
  padding-block: 7px;
}
.hide-sm { display: none; }
@media (min-width: 640px) { .hide-sm { display: inline; } }

.bar {
  background: rgb(255 251 250 / 97%);
  backdrop-filter: saturate(1.4) blur(12px);
  -webkit-backdrop-filter: saturate(1.4) blur(12px);
  border-bottom: 1px solid var(--line);
}
.inner { height: var(--header-h); display: flex; align-items: center; gap: 24px; }
.nav { display: none; gap: 4px; margin-inline: auto; }
@media (min-width: 960px) { .nav { display: flex; } }
.nav-link {
  padding: 8px 14px;
  font-size: 14px;
  color: var(--ink-soft);
  border-radius: var(--radius-pill);
  transition: color 0.2s, background 0.2s;
}
.nav-link:hover { color: var(--wine); background: var(--blush); }
.actions { margin-left: auto; display: flex; gap: 4px; }
@media (min-width: 960px) { .actions { margin-left: 0; } }
.icon-btn {
  position: relative;
  width: 44px; height: 44px;
  display: grid; place-items: center;
  border: 0; background: transparent; color: var(--wine);
  border-radius: 50%;
  transition: background 0.2s;
}
.icon-btn:hover { background: var(--blush); }
.badge {
  position: absolute; top: 3px; right: 1px;
  min-width: 19px; height: 19px; padding: 0 5px;
  display: grid; place-items: center;
  background: var(--rose); color: #fff;
  font-size: 11px; font-weight: 600; line-height: 1;
  border-radius: var(--radius-pill);
  border: 2px solid var(--cream);
}
.bumping { animation: bump 0.55s var(--ease); }
@keyframes bump {
  0% { transform: scale(1); }
  35% { transform: scale(1.22) rotate(-6deg); }
  70% { transform: scale(0.95); }
  100% { transform: scale(1); }
}

.search { border-top: 1px solid var(--line); background: var(--cream); }
.search-inner { display: flex; align-items: center; gap: 10px; padding-block: 12px; }
.search-icon { color: var(--muted); flex: none; }
.search-input {
  flex: 1; min-width: 0; min-height: 44px;
  border: 0; background: transparent; font-size: 16px; outline: none;
}
.search-btn { min-height: 40px; padding-inline: 18px; }
.drop-enter-active, .drop-leave-active { transition: opacity 0.18s, transform 0.18s var(--ease); }
.drop-enter-from, .drop-leave-to { opacity: 0; transform: translateY(-6px); }
</style>
