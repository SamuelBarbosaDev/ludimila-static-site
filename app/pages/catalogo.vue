<script setup lang="ts">
import { CATEGORIES, LINES, sortSizes } from '~~/shared/catalog-config'
import type { CategoryId, LineId } from '~~/shared/types/catalog'
import type { CatalogFilters, SortOption } from '~/utils/catalog'

const PAGE = 24
const store = useStore()
const route = useRoute()
const router = useRouter()

const { data } = await useFetch('/api/catalog/list', { key: 'catalog-list' })
const products = computed(() => data.value?.products ?? [])

const categoryNames = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.name]))
const lineCounts = computed(() => Object.fromEntries(LINES.map((l) => [l.id, products.value.filter((p) => p.line === l.id).length])))
const availableLines = computed(() => LINES.filter((l) => lineCounts.value[l.id]))

const filters = reactive<CatalogFilters>(emptyFilters())
const qInput = ref('')
const limit = ref(PAGE)

// Categorias e tamanhos disponíveis respeitam a linha escolhida.
const scope = computed(() => products.value.filter((p) => !filters.line || p.line === filters.line))
const categories = computed(() =>
  CATEGORIES.map((c) => ({ ...c, count: scope.value.filter((p) => p.category === c.id).length })).filter((c) => c.count),
)
const sizes = computed(() => sortSizes(scope.value.flatMap((p) => p.colors.flatMap((c) => c.sizes))))

const results = computed(() => filterProducts([...products.value], filters, categoryNames))
const visible = computed(() => results.value.slice(0, limit.value))
/** Linha selecionada que ainda não tem produtos no site (ex.: catálogo manual pendente). */
const emptyLine = computed(() => (filters.line && !lineCounts.value[filters.line] ? LINES.find((l) => l.id === filters.line) : undefined))
const activeCount = computed(() => [filters.q, filters.line, filters.category, filters.size].filter(Boolean).length)

const sortOptions: { value: SortOption; label: string }[] = [
  { value: 'relevancia', label: 'Destaques' },
  { value: 'novidades', label: 'Novidades' },
  { value: 'menor-preco', label: 'Menor preço' },
  { value: 'maior-preco', label: 'Maior preço' },
]

const title = computed(() => {
  const line = LINES.find((l) => l.id === filters.line)
  const cat = CATEGORIES.find((c) => c.id === filters.category)
  if (cat && line) return `${cat.name} · ${line.name}`
  return cat?.name ?? line?.name ?? 'Catálogo completo'
})
const subtitle = computed(() => LINES.find((l) => l.id === filters.line)?.tagline)

/* ---------- Sincronização com a URL (?linha=&categoria=&tamanho=&q=&ordem=) ---------- */
const str = (v: unknown) => (typeof v === 'string' ? v : '')
function readQuery() {
  const q = route.query
  const line = str(q.linha) as LineId
  const cat = str(q.categoria) as CategoryId
  const sort = str(q.ordem) as SortOption
  filters.line = LINES.some((l) => l.id === line) ? line : ''
  filters.category = CATEGORIES.some((c) => c.id === cat) ? cat : ''
  filters.size = str(q.tamanho)
  filters.q = str(q.q)
  filters.sort = sortOptions.some((o) => o.value === sort) ? sort : 'relevancia'
  qInput.value = filters.q
}
function writeQuery() {
  const query: Record<string, string> = {}
  if (filters.line) query.linha = filters.line
  if (filters.category) query.categoria = filters.category
  if (filters.size) query.tamanho = filters.size
  if (filters.q) query.q = filters.q
  if (filters.sort !== 'relevancia') query.ordem = filters.sort
  const current = JSON.stringify(route.query)
  if (current !== JSON.stringify(query)) router.replace({ query })
}

// O HTML pré-gerado mostra o catálogo completo; os filtros da URL são
// aplicados no navegador logo após carregar (evita divergência na hidratação).
const mounted = ref(false)
onMounted(() => {
  readQuery()
  mounted.value = true
})
watch(() => route.query, () => mounted.value && readQuery())
watch(filters, () => {
  if (!mounted.value) return
  limit.value = PAGE
  writeQuery()
}, { deep: true })

// Categoria/tamanho inexistentes na linha escolhida são limpos.
watch(() => filters.line, () => {
  if (filters.category && !categories.value.some((c) => c.id === filters.category)) filters.category = ''
  if (filters.size && !sizes.value.includes(filters.size)) filters.size = ''
})

let debounce: ReturnType<typeof setTimeout> | undefined
watch(qInput, (v) => {
  clearTimeout(debounce)
  debounce = setTimeout(() => (filters.q = v.trim()), 250)
})

function clearAll() {
  Object.assign(filters, emptyFilters())
  qInput.value = ''
}

/* ---------- Carregar mais (botão + rolagem infinita) ---------- */
const sentinel = ref<HTMLElement>()
function loadMore() {
  limit.value = Math.min(limit.value + PAGE, results.value.length)
}
onMounted(() => {
  if (!('IntersectionObserver' in window) || !sentinel.value) return
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting) && limit.value < results.value.length) loadMore()
  }, { rootMargin: '900px 0px' })
  io.observe(sentinel.value)
  onBeforeUnmount(() => io.disconnect())
})

useSeoMeta({
  title: () => `${title.value} · ${store.name}`,
  description: () => `${results.value.length} peças de moda íntima. Escolha cor e tamanho e finalize seu pedido pelo WhatsApp.`,
})
</script>

<template>
  <div>
    <section class="head">
      <div class="container">
        <nav class="crumbs" aria-label="Você está em">
          <NuxtLink to="/">Início</NuxtLink> <span aria-hidden="true">/</span> <span>Catálogo</span>
        </nav>
        <h1 class="display">{{ title }}</h1>
        <p v-if="subtitle" class="tagline">{{ subtitle }}</p>
        <p class="count" aria-live="polite">{{ pluralize(results.length, 'peça encontrada', 'peças encontradas') }}</p>
      </div>
    </section>

    <section class="container tools" aria-label="Filtros do catálogo">
      <div class="search">
        <AppIcon name="search" :size="20" class="s-icon" />
        <label for="catalog-search" class="sr-only">Buscar no catálogo</label>
        <input
          id="catalog-search"
          v-model="qInput"
          type="search"
          class="input s-input"
          placeholder="Buscar por peça, cor ou referência…"
          enterkeyhint="search"
          autocomplete="off"
        >
        <button v-if="qInput" type="button" class="s-clear" aria-label="Limpar busca" @click="qInput = ''">
          <AppIcon name="close" :size="18" />
        </button>
      </div>

      <div class="chips" role="group" aria-label="Linha">
        <button type="button" class="chip" :aria-pressed="!filters.line" @click="filters.line = ''">Todas as linhas</button>
        <button
          v-for="l in availableLines"
          :key="l.id"
          type="button"
          class="chip"
          :aria-pressed="filters.line === l.id"
          @click="filters.line = filters.line === l.id ? '' : l.id"
        >
          {{ l.name }} <span class="n">{{ lineCounts[l.id] }}</span>
        </button>
      </div>

      <div class="chips" role="group" aria-label="Categoria">
        <button type="button" class="chip soft" :aria-pressed="!filters.category" @click="filters.category = ''">Todas</button>
        <button
          v-for="c in categories"
          :key="c.id"
          type="button"
          class="chip soft"
          :aria-pressed="filters.category === c.id"
          @click="filters.category = filters.category === c.id ? '' : c.id"
        >
          {{ c.name }} <span class="n">{{ c.count }}</span>
        </button>
      </div>

      <div class="selects">
        <label class="sel">
          <span>Tamanho</span>
          <select v-model="filters.size">
            <option value="">Todos</option>
            <option v-for="s in sizes" :key="s" :value="s">{{ s }}</option>
          </select>
          <AppIcon name="chevronDown" :size="16" class="caret" />
        </label>
        <label class="sel">
          <span>Ordenar</span>
          <select v-model="filters.sort">
            <option v-for="o in sortOptions" :key="o.value" :value="o.value">{{ o.label }}</option>
          </select>
          <AppIcon name="chevronDown" :size="16" class="caret" />
        </label>
        <button v-if="activeCount" type="button" class="clear" @click="clearAll">
          Limpar filtros ({{ activeCount }})
        </button>
      </div>
    </section>

    <section class="container results" aria-labelledby="results-title">
      <h2 id="results-title" class="sr-only">Produtos</h2>
      <div v-if="visible.length" class="product-grid">
        <ProductCard
          v-for="(p, i) in visible"
          :key="p.id"
          :product="p"
          :eager="i < 4"
          :priority="i < 2"
        />
      </div>

      <div v-else-if="emptyLine" class="empty">
        <h2 class="display">{{ emptyLine.name }} em atualização</h2>
        <p>As peças desta linha ainda estão chegando ao site. Me chame no WhatsApp que eu te mostro os modelos disponíveis.</p>
        <div class="empty-actions">
          <a :href="store.contactUrl(`Olá, Ludimila! Gostaria de ver as peças da ${emptyLine.name}.`)" target="_blank" rel="noopener" class="btn btn-whatsapp">
            <AppIcon name="whatsapp" /> Ver peças pelo WhatsApp
          </a>
          <button type="button" class="btn btn-outline" @click="clearAll">Ver outras linhas</button>
        </div>
      </div>

      <div v-else class="empty">
        <h2 class="display">Nenhuma peça encontrada</h2>
        <p>Tente outra palavra ou remova algum filtro. Se preferir, me chame que eu te ajudo a encontrar.</p>
        <div class="empty-actions">
          <button type="button" class="btn btn-rose" @click="clearAll">Limpar filtros</button>
          <a :href="store.contactUrl(`Olá, Ludimila! Estou procurando: ${filters.q || title}.`)" target="_blank" rel="noopener" class="btn btn-whatsapp">
            <AppIcon name="whatsapp" /> Pedir ajuda
          </a>
        </div>
      </div>

      <div ref="sentinel" class="more">
        <template v-if="visible.length < results.length">
          <p>Mostrando {{ visible.length }} de {{ results.length }}</p>
          <button type="button" class="btn btn-outline" @click="loadMore">Carregar mais peças</button>
        </template>
        <p v-else-if="results.length > PAGE">Você viu todas as {{ results.length }} peças ✨</p>
      </div>
    </section>
  </div>
</template>

<style scoped>
.head { background: var(--blush); padding-block: 28px 26px; border-bottom: 1px solid var(--line); }
.crumbs { font-size: 12.5px; color: var(--muted); margin-bottom: 10px; }
.crumbs a:hover { color: var(--wine); }
.head h1 { font-size: clamp(36px, 7vw, 56px); color: var(--wine); }
.tagline { font-family: var(--font-serif); font-style: italic; font-size: 20px; color: var(--rose); }
.count { margin-top: 6px; font-size: 13px; color: var(--ink-soft); }

.tools { display: grid; gap: 12px; padding-block: 18px 10px; }
.search { position: relative; max-width: 560px; }
.s-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: var(--muted); pointer-events: none; }
.s-input { padding-left: 44px; padding-right: 44px; border-radius: var(--radius-pill); }
.s-input::-webkit-search-cancel-button { display: none; }
.s-clear { position: absolute; right: 6px; top: 50%; transform: translateY(-50%); width: 36px; height: 36px; border: 0; background: transparent; color: var(--muted); border-radius: 50%; display: grid; place-items: center; }
.s-clear:hover { background: var(--blush); color: var(--wine); }

.chips {
  display: flex; gap: 8px;
  overflow-x: auto; scrollbar-width: none;
  margin-inline: calc(var(--gutter) * -1); padding-inline: var(--gutter);
  padding-block: 2px;
}
.chips::-webkit-scrollbar { display: none; }
@media (min-width: 960px) { .chips { flex-wrap: wrap; overflow: visible; margin: 0; padding-inline: 0; } }
.chip {
  flex: none;
  display: inline-flex; align-items: center; gap: 6px;
  min-height: 40px; padding: 0 16px;
  border: 1px solid var(--line-strong); border-radius: var(--radius-pill);
  background: #fff; color: var(--ink);
  font-size: 13.5px;
  transition: all 0.15s;
}
.chip:hover { border-color: var(--wine); }
.chip[aria-pressed='true'] { background: var(--wine); border-color: var(--wine); color: #fff; }
.chip.soft { min-height: 36px; font-size: 13px; padding: 0 14px; }
.chip.soft[aria-pressed='true'] { background: var(--rose-100); border-color: var(--rose); color: var(--wine); }
.n { font-size: 11px; opacity: 0.75; }

.selects { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
.sel {
  position: relative;
  display: inline-flex; align-items: center; gap: 8px;
  min-height: 40px; padding: 0 34px 0 14px;
  border: 1px solid var(--line-strong); border-radius: var(--radius-pill);
  background: #fff; font-size: 13px;
}
.sel span { color: var(--muted); }
.sel select { appearance: none; border: 0; background: transparent; font-weight: 500; color: var(--wine); padding: 8px 0; font-size: 14px; cursor: pointer; }
.sel select:focus { outline: none; }
.sel:focus-within { border-color: var(--rose); }
.caret { position: absolute; right: 12px; pointer-events: none; color: var(--wine); }
.clear { border: 0; background: none; color: var(--rose); font-size: 13px; font-weight: 500; text-decoration: underline; text-underline-offset: 3px; padding: 8px 4px; }

.results { padding-block: 18px 40px; }
.empty { text-align: center; padding: 56px 0; display: grid; gap: 12px; justify-items: center; }
.empty h2 { font-size: 32px; color: var(--wine); }
.empty p { color: var(--ink-soft); max-width: 420px; }
.empty-actions { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; margin-top: 8px; }
.more { display: grid; justify-items: center; gap: 12px; padding-top: 36px; font-size: 13px; color: var(--muted); min-height: 1px; }
</style>
