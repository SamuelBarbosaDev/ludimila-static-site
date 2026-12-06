<script setup lang="ts">
import type { CartItem } from '~/utils/cart'

const cart = useCart()
const store = useStore()
const img = useImage()
const { items, totals, open } = cart

const panel = ref<HTMLElement>()
const nameInput = ref<HTMLInputElement>()
const customerName = ref('')
const notes = ref('')
const nameError = ref('')
const confirmKey = ref<string | null>(null)
const confirmClear = ref(false)
const sent = ref(false)
let opener: HTMLElement | null = null

onMounted(() => {
  try {
    customerName.value = localStorage.getItem(CUSTOMER_STORAGE_KEY) ?? ''
  } catch { /* sem armazenamento */ }
})

watch(open, async (isOpen) => {
  if (!import.meta.client) return
  document.documentElement.style.overflow = isOpen ? 'hidden' : ''
  if (isOpen) {
    opener = document.activeElement as HTMLElement | null
    sent.value = false
    confirmKey.value = null
    confirmClear.value = false
    await nextTick()
    panel.value?.focus()
  } else {
    opener?.focus?.()
  }
})

function close() {
  cart.closeCart()
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') return close()
  if (e.key !== 'Tab' || !panel.value) return
  // Mantém o foco dentro da sacola enquanto ela está aberta.
  const focusables = panel.value.querySelectorAll<HTMLElement>(
    'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
  )
  const first = focusables[0]
  const last = focusables[focusables.length - 1]
  if (!first || !last) return
  if (e.shiftKey && (document.activeElement === first || document.activeElement === panel.value)) {
    e.preventDefault()
    last.focus()
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault()
    first.focus()
  }
}

function askRemove(item: CartItem) {
  confirmKey.value = item.key
}

function remove(item: CartItem) {
  cart.remove(item.key)
  confirmKey.value = null
}

function clearAll() {
  cart.clear()
  confirmClear.value = false
  sent.value = false
}

function checkout() {
  const name = customerName.value.trim()
  if (name.length < 2) {
    nameError.value = 'Informe seu nome para a Ludimila saber de quem é o pedido.'
    nameInput.value?.focus()
    return
  }
  nameError.value = ''
  try {
    localStorage.setItem(CUSTOMER_STORAGE_KEY, name)
  } catch { /* sem armazenamento */ }

  const url = whatsappUrl(store.whatsappNumber, buildOrderMessage(items.value, { customerName: name, notes: notes.value }))
  const win = window.open(url, '_blank', 'noopener')
  if (!win) window.location.href = url
  sent.value = true
}

watch(customerName, () => nameError.value && customerName.value.trim().length >= 2 && (nameError.value = ''))
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="open" class="overlay" aria-hidden="true" @click="close" />
    </Transition>
    <Transition name="slide">
      <aside
        v-if="open"
        ref="panel"
        class="drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        tabindex="-1"
        @keydown="onKeydown"
      >
        <header class="head">
          <h2 id="cart-title">Minha sacola <span v-if="totals.count" class="count">({{ pluralize(totals.count, 'item', 'itens') }})</span></h2>
          <button type="button" class="x" aria-label="Fechar sacola" @click="close"><AppIcon name="close" /></button>
        </header>

        <!-- Pedido enviado -->
        <div v-if="sent" class="state">
          <span class="state-icon ok"><AppIcon name="whatsapp" :size="30" /></span>
          <h3 class="display">Quase lá!</h3>
          <p>Seu pedido foi aberto no WhatsApp. É só <strong>enviar a mensagem</strong> por lá que eu confirmo disponibilidade, pagamento e entrega.</p>
          <p class="small">O WhatsApp não abriu? <button type="button" class="linklike" @click="checkout">Tentar novamente</button></p>
          <div class="state-actions">
            <button type="button" class="btn btn-outline" @click="sent = false">Voltar à sacola</button>
            <button type="button" class="btn" @click="clearAll(); close()">Esvaziar sacola</button>
          </div>
        </div>

        <!-- Vazia -->
        <div v-else-if="!items.length" class="state">
          <span class="state-icon"><AppIcon name="bag" :size="30" /></span>
          <h3 class="display">Sua sacola está vazia</h3>
          <p>Que tal dar uma olhada nas novidades? Escolha cor, tamanho e adicione as peças que amar.</p>
          <NuxtLink to="/catalogo" class="btn btn-rose" @click="close">Explorar o catálogo</NuxtLink>
        </div>

        <template v-else>
          <p class="mode">Encomenda</p>
          <ul class="items">
            <li v-for="item in items" :key="item.key" class="item">
              <NuxtLink :to="`/produto/${item.slug}`" class="thumb" tabindex="-1" @click="close">
                <img v-if="item.image" :src="img.photo(item.image)" alt="" width="72" height="108" loading="lazy">
              </NuxtLink>
              <div class="info">
                <NuxtLink :to="`/produto/${item.slug}`" class="iname" @click="close">{{ item.name }}</NuxtLink>
                <p class="ivar">Ref. {{ item.sku }} · {{ item.colorName }} / {{ item.size }}</p>
                <p class="iprice">{{ formatPrice(item.unitPrice) }} <span v-if="item.qty > 1">cada</span></p>

                <div v-if="confirmKey === item.key" class="confirm" role="alert">
                  <span>Remover este item?</span>
                  <button type="button" class="yes" @click="remove(item)">Remover</button>
                  <button type="button" class="no" @click="confirmKey = null">Cancelar</button>
                </div>
                <div v-else class="row">
                  <QtyStepper
                    :model-value="item.qty"
                    size="sm"
                    :label="`Quantidade de ${item.name}`"
                    @update:model-value="cart.setQty(item.key, $event)"
                    @below-min="askRemove(item)"
                  />
                  <span class="sub">{{ formatPrice(lineTotal(item)) }}</span>
                  <button type="button" class="trash" :aria-label="`Remover ${item.name}`" @click="askRemove(item)">
                    <AppIcon name="trash" :size="19" />
                  </button>
                </div>
              </div>
            </li>
          </ul>

          <form class="foot" novalidate @submit.prevent="checkout">
            <div class="total">
              <span>Total</span>
              <strong>{{ formatPrice(totals.total) }}</strong>
            </div>
            <p v-if="totals.hasUnpriced" class="note">+ itens com valor a combinar</p>

            <div class="field">
              <label for="cart-name">Seu nome</label>
              <input
                id="cart-name"
                ref="nameInput"
                v-model="customerName"
                class="input"
                autocomplete="name"
                maxlength="80"
                required
                :aria-invalid="!!nameError"
                :aria-describedby="nameError ? 'cart-name-err' : undefined"
              >
              <p v-if="nameError" id="cart-name-err" class="field-error" role="alert">{{ nameError }}</p>
            </div>
            <div class="field">
              <label for="cart-notes">Observações <span class="opt">(opcional)</span></label>
              <textarea id="cart-notes" v-model="notes" class="input" rows="2" maxlength="500" placeholder="Ex.: prefiro retirar, tenho dúvida no tamanho…" />
            </div>

            <button type="submit" class="btn btn-whatsapp btn-lg btn-block">
              <AppIcon name="whatsapp" /> Finalizar pedido pelo WhatsApp
            </button>

            <div class="clear">
              <template v-if="confirmClear">
                <span>Esvaziar toda a sacola?</span>
                <button type="button" class="yes" @click="clearAll">Sim, esvaziar</button>
                <button type="button" class="no" @click="confirmClear = false">Cancelar</button>
              </template>
              <button v-else type="button" class="linklike" @click="confirmClear = true">Esvaziar sacola</button>
            </div>
          </form>
        </template>
      </aside>
    </Transition>
  </Teleport>
</template>

<style scoped>
.overlay { position: fixed; inset: 0; z-index: 60; background: rgb(43 26 34 / 45%); }
.drawer {
  position: fixed; z-index: 61; top: 0; right: 0; bottom: 0;
  width: min(440px, 100vw);
  display: flex; flex-direction: column;
  background: var(--cream);
  box-shadow: var(--shadow-lg);
  outline: none;
}
.head {
  display: flex; align-items: center; justify-content: space-between;
  padding: 14px 12px 14px 20px;
  background: var(--wine); color: #fff;
}
.head h2 { font-size: 17px; font-weight: 500; }
.count { font-weight: 300; font-size: 14px; opacity: 0.85; }
.x { width: 44px; height: 44px; display: grid; place-items: center; border: 0; background: transparent; color: #fff; border-radius: 50%; }
.x:hover { background: rgb(255 255 255 / 12%); }

.mode { padding: 14px 20px 0; font-size: 11px; letter-spacing: 0.18em; text-transform: uppercase; color: var(--rose); font-weight: 500; }
.items { flex: 1; overflow-y: auto; padding: 4px 20px; overscroll-behavior: contain; }
.item { display: grid; grid-template-columns: 72px 1fr; gap: 14px; padding: 14px 0; border-bottom: 1px solid var(--line); }
.thumb { width: 72px; height: 108px; border-radius: var(--radius-sm); overflow: hidden; background: var(--rose-100); }
.thumb img { width: 100%; height: 100%; object-fit: cover; }
.info { display: grid; gap: 3px; align-content: start; min-width: 0; }
.iname { font-size: 12.5px; font-weight: 500; line-height: 1.35; display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.ivar { font-size: 12px; color: var(--muted); }
.iprice { font-size: 12.5px; color: var(--ink-soft); }
.row { display: flex; align-items: center; gap: 10px; margin-top: 6px; }
.sub { margin-left: auto; font-weight: 600; color: var(--wine); font-size: 14.5px; }
.trash { width: 36px; height: 36px; display: grid; place-items: center; border: 0; background: transparent; color: var(--danger); border-radius: 50%; }
.trash:hover { background: #fbe9ec; }
.confirm, .clear { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 13px; margin-top: 6px; }
.yes, .no { border: 0; border-radius: var(--radius-pill); padding: 7px 12px; font-size: 12.5px; font-weight: 500; }
.yes { background: var(--danger); color: #fff; }
.no { background: var(--rose-100); color: var(--ink); }

.foot {
  display: grid; gap: 12px;
  padding: 16px 20px calc(16px + env(safe-area-inset-bottom));
  border-top: 1px solid var(--line);
  background: #fff;
}
.total { display: flex; justify-content: space-between; align-items: baseline; }
.total span { font-size: 12px; letter-spacing: 0.16em; text-transform: uppercase; color: var(--muted); }
.total strong { font-size: 22px; color: var(--wine); font-weight: 600; }
.note { font-size: 12px; color: var(--muted); margin-top: -8px; }
.opt { font-weight: 400; color: var(--muted); }
.clear { justify-content: center; margin-top: 0; }
.linklike { border: 0; background: none; padding: 4px; color: var(--muted); font-size: 13px; text-decoration: underline; text-underline-offset: 3px; }
.linklike:hover { color: var(--wine); }

.state { flex: 1; display: grid; place-content: center; justify-items: center; text-align: center; gap: 14px; padding: 32px 28px; }
.state h3 { font-size: 30px; color: var(--wine); }
.state p { color: var(--ink-soft); max-width: 320px; }
.state .small { font-size: 13px; }
.state-icon { width: 72px; height: 72px; border-radius: 50%; display: grid; place-items: center; background: var(--rose-100); color: var(--wine); }
.state-icon.ok { background: #e3f5ea; color: var(--whatsapp); }
.state-actions { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; margin-top: 6px; }

.fade-enter-active, .fade-leave-active { transition: opacity 0.25s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
.slide-enter-active, .slide-leave-active { transition: transform 0.32s var(--ease); }
.slide-enter-from, .slide-leave-to { transform: translateX(100%); }
</style>
