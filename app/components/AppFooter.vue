<script setup lang="ts">
import { LINES, CATEGORIES } from '~~/shared/catalog-config'
const store = useStore()
const year = new Date().getFullYear()
</script>

<template>
  <footer class="footer">
    <div class="cta">
      <div class="container cta-inner">
        <p class="eyebrow light">Atendimento pessoal</p>
        <h2 class="display">Faça seu pedido <em>comigo!</em></h2>
        <p class="sub">Dúvidas sobre tamanho, cor ou prazo? Eu te ajudo a escolher.</p>
        <a :href="store.contactUrl()" target="_blank" rel="noopener" class="btn btn-whatsapp btn-lg">
          <AppIcon name="whatsapp" /> Chamar no WhatsApp {{ store.whatsappDisplay }}
        </a>
      </div>
    </div>
    <div class="container cols">
      <div class="brand">
        <BrandLogo light />
        <p>{{ store.tagline }}.</p>
        <p class="owner">{{ store.owner }}</p>
        <a :href="store.instagramUrl" target="_blank" rel="noopener" class="ig">
          <AppIcon name="instagram" :size="18" /> @{{ store.instagram }}
        </a>
      </div>
      <nav aria-label="Linhas">
        <h3>Linhas</h3>
        <ul>
          <li v-for="l in LINES" :key="l.id">
            <NuxtLink :to="{ path: '/catalogo', query: { linha: l.id } }">{{ l.name }}</NuxtLink>
          </li>
        </ul>
      </nav>
      <nav aria-label="Categorias">
        <h3>Categorias</h3>
        <ul class="two">
          <li v-for="c in CATEGORIES.slice(0, 8)" :key="c.id">
            <NuxtLink :to="{ path: '/catalogo', query: { categoria: c.id } }">{{ c.name }}</NuxtLink>
          </li>
        </ul>
      </nav>
      <div>
        <h3>Como funciona</h3>
        <p class="how">Escolha as peças, monte sua sacola e envie o pedido pelo WhatsApp. Pagamento e entrega são combinados diretamente comigo.</p>
      </div>
    </div>
    <p class="copy container">© {{ year }} {{ store.name }} · Todos os direitos reservados</p>
  </footer>
</template>

<style scoped>
.footer { background: var(--wine-900); color: rgb(255 255 255 / 78%); margin-top: 40px; }
.cta { background: var(--wine); text-align: center; padding-block: 56px; position: relative; overflow: hidden; }
.cta::before {
  content: ''; position: absolute; inset: -40% -10% auto auto; width: 420px; height: 420px;
  background: radial-gradient(circle, rgb(212 92 128 / 35%), transparent 65%);
  pointer-events: none;
}
.cta-inner { position: relative; display: grid; justify-items: center; gap: 14px; }
.eyebrow.light { color: var(--rose-200); }
.cta h2 { color: #fff; font-size: clamp(36px, 7vw, 56px); }
.cta em { color: var(--rose-200); }
.sub { max-width: 440px; }
.cta .btn { margin-top: 8px; white-space: normal; text-align: center; }
.cols { display: grid; gap: 36px; padding-block: 56px 32px; grid-template-columns: 1fr; }
@media (min-width: 720px) { .cols { grid-template-columns: 1.3fr 1fr 1.2fr 1.3fr; } }
.brand { display: grid; gap: 10px; align-content: start; }
.owner { font-family: var(--font-serif); font-style: italic; font-size: 19px; color: #fff; }
.ig { display: inline-flex; align-items: center; gap: 8px; color: var(--rose-200); }
h3 { color: #fff; font-size: 12px; letter-spacing: 0.2em; text-transform: uppercase; font-weight: 500; margin-bottom: 14px; }
ul { display: grid; gap: 8px; font-size: 14px; }
ul.two { grid-template-columns: 1fr 1fr; column-gap: 16px; }
nav a:hover { color: #fff; }
.how { font-size: 14px; }
.copy { font-size: 12px; padding-block: 20px 28px; border-top: 1px solid rgb(255 255 255 / 10%); color: rgb(255 255 255 / 50%); }
</style>
