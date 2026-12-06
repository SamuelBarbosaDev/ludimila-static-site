<script setup lang="ts">
import { CATEGORIES, LINES } from '~~/shared/catalog-config'

const store = useStore()
const img = useImage()
const { data } = await useFetch('/api/catalog/home', { key: 'home' })

const lines = computed(() =>
  LINES.map((l) => ({ ...l, ...(data.value?.lines.find((x) => x.id === l.id) ?? { count: 0, image: undefined }) })),
)
const categories = computed(() =>
  (data.value?.categories ?? []).map((c) => ({ ...c, name: CATEGORIES.find((x) => x.id === c.id)?.name ?? c.id })),
)

useSeoMeta({
  title: `${store.name} · ${store.tagline}`,
  ogTitle: `${store.name} · ${store.tagline}`,
  description: store.description,
  ogDescription: store.description,
  ogImage: data.value?.hero[0] ? `${store.siteUrl}/img/p/${data.value.hero[0]}-720.webp` : undefined,
})

const steps = [
  { title: 'Escolha suas peças', text: 'Navegue pelas linhas, escolha cor, tamanho e quantidade.' },
  { title: 'Monte sua sacola', text: 'Revise tudo com calma — sua sacola fica salva no celular.' },
  { title: 'Envie pelo WhatsApp', text: 'O pedido chega pronto para mim. Combinamos pagamento e entrega.' },
]
</script>

<template>
  <div>
    <!-- HERO -->
    <section class="hero">
      <div class="container hero-inner">
        <div class="hero-copy">
          <p class="eyebrow">Catálogo virtual · {{ store.owner }}</p>
          <h1 class="display">Moda íntima para <em>todos os estilos</em></h1>
          <p class="lead">
            Lingeries, conjuntos, camisolas e pijamas das minhas três linhas reunidos em um só lugar.
            Escolha com calma e finalize o pedido comigo pelo WhatsApp.
          </p>
          <div class="cta">
            <NuxtLink to="/catalogo" class="btn btn-light btn-lg">Ver catálogo completo <AppIcon name="chevronRight" /></NuxtLink>
            <a :href="store.contactUrl()" target="_blank" rel="noopener" class="btn btn-ghost-light btn-lg">
              <AppIcon name="whatsapp" /> Falar comigo
            </a>
          </div>
          <ul class="facts">
            <li><strong>{{ data?.total ?? 0 }}</strong> peças</li>
            <li><strong>3</strong> linhas</li>
            <li><strong>Sem</strong> cadastro</li>
          </ul>
        </div>
        <div class="hero-art" aria-hidden="true">
          <figure v-for="(id, i) in (data?.hero ?? []).slice(0, 3)" :key="id" class="arch" :class="`a${i}`">
            <img
              :src="img.photo(id, i === 0 ? 720 : 360)"
              :srcset="img.srcset(id)"
              sizes="(min-width: 960px) 260px, 33vw"
              alt=""
              width="360"
              height="540"
              :loading="i === 0 ? 'eager' : 'lazy'"
              :fetchpriority="i === 0 ? 'high' : undefined"
            >
          </figure>
        </div>
      </div>
    </section>

    <!-- LINHAS -->
    <section class="section lines-sec" aria-labelledby="linhas-title">
      <div class="container">
        <div class="center-head">
          <p class="eyebrow">Escolha o seu estilo</p>
          <h2 id="linhas-title" class="display">Três linhas, <em>um só lugar</em></h2>
        </div>
        <div class="lines">
          <article v-for="l in lines" :key="l.id" class="line-card">
            <NuxtLink v-if="l.count" :to="{ path: '/catalogo', query: { linha: l.id } }" class="line-media" :aria-label="`Ver ${l.name}`">
              <img v-if="l.image" :src="img.photo(l.image, 720)" alt="" width="360" height="540" loading="lazy">
            </NuxtLink>
            <div v-else class="line-media soon">
              <AppIcon name="sparkle" :size="34" />
            </div>
            <div class="line-body">
              <h3 class="display">{{ l.name }}</h3>
              <p class="tag">{{ l.tagline }}</p>
              <p class="desc">{{ l.description }}</p>
              <NuxtLink v-if="l.count" :to="{ path: '/catalogo', query: { linha: l.id } }" class="btn btn-outline">
                Ver {{ pluralize(l.count, 'peça', 'peças') }}
              </NuxtLink>
              <template v-else>
                <p class="soon-note">Catálogo em atualização no site.</p>
                <a :href="store.contactUrl(`Olá, Ludimila! Gostaria de ver as peças da ${l.name}.`)" target="_blank" rel="noopener" class="btn btn-whatsapp">
                  <AppIcon name="whatsapp" /> Consultar peças
                </a>
              </template>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- CATEGORIAS -->
    <section class="section cats-sec" aria-labelledby="cats-title">
      <div class="container">
        <div class="section-head">
          <div>
            <p class="eyebrow">Navegue por categoria</p>
            <h2 id="cats-title" class="display">O que você procura?</h2>
          </div>
        </div>
        <ul class="cats">
          <li v-for="c in categories" :key="c.id">
            <NuxtLink :to="{ path: '/catalogo', query: { categoria: c.id } }" class="cat">
              <span class="cat-img">
                <img v-if="c.image" :src="img.photo(c.image)" alt="" width="360" height="540" loading="lazy">
              </span>
              <span class="cat-name">{{ c.name }}</span>
              <span class="cat-count">{{ pluralize(c.count, 'peça', 'peças') }}</span>
            </NuxtLink>
          </li>
        </ul>
      </div>
    </section>

    <!-- NOVIDADES -->
    <section v-if="data?.featured.length" class="section" aria-labelledby="novidades-title">
      <div class="container">
        <div class="section-head">
          <div>
            <p class="eyebrow">Acabaram de chegar</p>
            <h2 id="novidades-title" class="display">Novidades</h2>
          </div>
          <NuxtLink :to="{ path: '/catalogo', query: { ordem: 'novidades' } }" class="link">Ver todas</NuxtLink>
        </div>
        <div class="product-grid">
          <ProductCard v-for="p in data.featured" :key="p.id" :product="p" />
        </div>
      </div>
    </section>

    <!-- COMO COMPRAR -->
    <section class="section how" aria-labelledby="how-title">
      <div class="container">
        <div class="center-head">
          <p class="eyebrow">Simples assim</p>
          <h2 id="how-title" class="display">Como fazer seu pedido</h2>
        </div>
        <ol class="steps">
          <li v-for="(s, i) in steps" :key="s.title">
            <span class="num display">{{ i + 1 }}</span>
            <h3>{{ s.title }}</h3>
            <p>{{ s.text }}</p>
          </li>
        </ol>
        <div class="how-cta">
          <NuxtLink to="/catalogo" class="btn btn-rose btn-lg">Começar a escolher</NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* HERO */
.hero {
  position: relative;
  overflow: hidden;
  background:
    radial-gradient(ellipse 60% 70% at 85% 30%, rgb(212 92 128 / 35%), transparent 70%),
    linear-gradient(160deg, var(--wine) 0%, var(--wine-900) 100%);
  color: #fff;
}
.hero-inner { display: grid; gap: 40px; padding-block: 48px 56px; align-items: center; }
@media (min-width: 960px) { .hero-inner { grid-template-columns: 1.05fr 1fr; padding-block: 80px 96px; } }
.hero .eyebrow { color: var(--rose-200); }
.hero h1 { font-size: clamp(44px, 9vw, 78px); line-height: 1.02; margin-top: 14px; }
.hero h1 em { color: var(--rose-200); }
.lead { margin-top: 18px; font-size: 16px; font-weight: 300; color: rgb(255 255 255 / 84%); max-width: 500px; }
.cta { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 28px; }
.facts { display: flex; gap: 28px; margin-top: 34px; font-size: 13px; color: rgb(255 255 255 / 70%); }
.facts strong { display: block; font-family: var(--font-serif); font-size: 32px; font-weight: 500; color: #fff; line-height: 1; }

.hero-art { position: relative; display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; align-items: end; }
.arch { margin: 0; aspect-ratio: 2 / 3; border-radius: 999px 999px 18px 18px; overflow: hidden; background: rgb(255 255 255 / 8%); border: 1px solid rgb(255 255 255 / 18%); }
.arch img { width: 100%; height: 100%; object-fit: cover; }
.a0 { transform: translateY(-18px); }
.a2 { transform: translateY(-36px); }
@media (min-width: 960px) {
  .hero-art { gap: 16px; }
  .a1 { transform: translateY(30px); }
}

/* LINHAS */
.center-head { text-align: center; display: grid; gap: 8px; margin-bottom: 36px; }
.center-head h2 { font-size: clamp(32px, 6vw, 48px); }
.lines { display: grid; gap: 20px; }
@media (min-width: 860px) { .lines { grid-template-columns: repeat(3, 1fr); } }
.line-card { background: #fff; border: 1px solid var(--line); border-radius: var(--radius-lg); overflow: hidden; display: grid; grid-template-columns: 120px 1fr; }
@media (min-width: 860px) { .line-card { grid-template-columns: 1fr; } }
.line-media { display: block; aspect-ratio: 2 / 3; background: var(--rose-100); overflow: hidden; }
@media (min-width: 860px) { .line-media { aspect-ratio: 4 / 5; } }
.line-media img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.6s var(--ease); }
.line-media:hover img { transform: scale(1.04); }
.soon { display: grid; place-items: center; color: var(--rose); background: linear-gradient(160deg, var(--rose-100), var(--blush)); }
.line-body { padding: 18px; display: grid; gap: 6px; align-content: start; justify-items: start; }
@media (min-width: 860px) { .line-body { padding: 24px; } }
.line-body h3 { font-size: 28px; color: var(--wine); }
.tag { font-family: var(--font-serif); font-style: italic; font-size: 18px; color: var(--rose); }
.desc { font-size: 13.5px; color: var(--ink-soft); margin-bottom: 8px; }
.soon-note { font-size: 12.5px; color: var(--muted); }
.line-body .btn { min-height: 42px; font-size: 13.5px; white-space: normal; }

/* CATEGORIAS */
.cats-sec { background: var(--blush); }
.cats {
  display: grid; grid-auto-flow: column; grid-auto-columns: 128px; gap: 14px;
  overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 8px;
  margin-inline: calc(var(--gutter) * -1); padding-inline: var(--gutter);
  scrollbar-width: thin;
}
@media (min-width: 960px) { .cats { grid-auto-flow: row; grid-template-columns: repeat(6, 1fr); overflow: visible; margin: 0; padding: 0; } }
.cats li { scroll-snap-align: start; }
.cat { display: grid; justify-items: center; text-align: center; gap: 4px; }
.cat-img { width: 100%; aspect-ratio: 3 / 4; border-radius: 999px 999px 14px 14px; overflow: hidden; background: var(--rose-100); margin-bottom: 8px; }
.cat-img img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s var(--ease); }
.cat:hover .cat-img img { transform: scale(1.05); }
.cat-name { font-size: 14px; font-weight: 500; color: var(--wine); }
.cat-count { font-size: 12px; color: var(--muted); }

/* COMO COMPRAR */
.how { background: #fff; border-block: 1px solid var(--line); }
.steps { list-style: none; padding: 0; margin: 0; display: grid; gap: 28px; counter-reset: s; }
@media (min-width: 760px) { .steps { grid-template-columns: repeat(3, 1fr); gap: 36px; } }
.steps li { display: grid; gap: 6px; justify-items: center; text-align: center; }
.num { font-size: 56px; color: var(--rose-200); line-height: 1; }
.steps h3 { font-size: 16px; font-weight: 500; color: var(--wine); }
.steps p { font-size: 14px; color: var(--ink-soft); max-width: 280px; }
.how-cta { display: flex; justify-content: center; margin-top: 36px; }
</style>
