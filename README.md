# ludi.lingerie — catálogo virtual unificado

Loja estática da **ludi.lingerie** (Ludimila Carla). Reúne em um só endereço os produtos das três linhas da marca. A consumidora escolhe cor, tamanho e quantidade, monta a sacola e envia o pedido pronto pelo WhatsApp. Não há cadastro nem pagamento no site.

- **Nuxt 4 + TypeScript**, gerado de forma estática (SSG) com `nuxt generate`
- **GitHub Pages**: o workflow publica a cada push na `main`
- Sem backend: em produção são só arquivos estáticos. Cada página já sai pronta com seus dados.

## Linhas e fontes de produtos

| Linha (panfleto) | Fonte | Como entra |
|---|---|---|
| Linha Ousada — *Sensual e marcante* | Heisig Lingerie · [catálogo da Ludimila](https://consultora.moda/ludimilapaula/6B3E202/catalogovirtual) | automático (`npm run sync`) |
| Linha Conforto — *Conforto e beleza* | Nu Auge · [catalogo/1388](https://www.nuaugemodaintima.com.br/catalogo/1388) | automático, com identificação da revendedora |
| Linha Dia a Dia — *Leve e prática* | Chic e Atrevida · [catálogo da Ludimila](https://consultora.moda/ludimilapaula/682E677/catalogovirtual) | automático (`npm run sync`) |

As fontes são definidas em [`shared/catalog-config.ts`](shared/catalog-config.ts). Os links usados são os mesmos dos QR codes do panfleto, e os preços são os de venda da Ludimila.

> **Nu Auge:** a loja só mostra os produtos depois que a revendedora se identifica pelo celular cadastrado. O sync faz essa identificação com o número da Ludimila, que fica no campo `celular` da fonte em `shared/catalog-config.ts` e pode ser trocado pela variável de ambiente `NUAUGE_CELULAR`. A loja informa dois preços: o de **atacado**, que é o custo da revendedora, e o de **varejo** sugerido pela marca. O site usa **só o de varejo** (ou a promoção de varejo, quando houver). Só aparecem os tamanhos com estoque na fábrica.

## Comandos

```bash
npm install
npm run dev          # desenvolvimento em http://localhost:3000
npm run sync         # baixa os catálogos e regenera data/catalog.json
npm run images       # baixa e otimiza as fotos para public/img (incremental)
npm run build        # images + nuxt generate → .output/public
npm run preview      # serve o resultado gerado
npm test             # testes da lógica (carrinho, WhatsApp, busca, normalização)
npm run typecheck
```

Requer Node 22.18+ (os scripts `.ts` rodam direto no Node, sem compilação).

## Configurações da loja

Tudo fica em [`store.config.ts`](store.config.ts): nome, número do WhatsApp que recebe os pedidos, Instagram e URL pública.

O número do WhatsApp também pode ser trocado **sem editar código**. Basta criar no GitHub uma *variável de repositório* `WHATSAPP_NUMBER` (Settings → Secrets and variables → Actions → Variables), só com dígitos, por exemplo `5535999337834`. Ela tem prioridade sobre o arquivo.

## Como os dados funcionam

```
consultora.moda ──► npm run sync ──► data/catalog.json ──► páginas pré-geradas
data/manual/*.json ─┘          └──► data/images.json ──► npm run images ──► public/img/*.webp
```

- **`data/catalog.json`** é a fonte da verdade do site, no formato padronizado `Product` ([`shared/types/catalog.ts`](shared/types/catalog.ts)). Os componentes só conhecem esse formato. Para adicionar, editar ou remover produtos, mexa nos dados, não na interface.
- **Consolidação:** a Heisig e a Nu Auge cadastram cada cor como um produto separado ("052 RUBI", "052 PRETO"…). O sync junta numa peça só os itens com a mesma referência-base e o mesmo nome, cada cor com seu SKU, preço, tamanhos e fotos.
- **Nada é inventado:** se a fonte não tem descrição, o site não mostra descrição. Preço travado na fonte vira "a combinar". Cores sem nenhum tamanho disponível são omitidas.
- **Categorias:** as categorias de cada fonte são mapeadas para uma taxonomia única (Conjuntos, Sutiãs, Calcinhas, Bodies, Camisolas, Baby dolls, Pijamas, Robes, Fitness e praia, Masculino, Acessórios).
- **Proteção:** se uma fonte vier vazia ou com menos da metade dos produtos de antes (instabilidade na origem), o sync aborta sem gravar nada. Use `npm run sync -- --force` quando a redução for real.

### Adicionando produtos manualmente

Para peças que não estão em nenhum catálogo online, cadastre uma fonte do tipo `manual` em `shared/catalog-config.ts` e crie o arquivo em `data/manual/` (veja o modelo em [`data/manual/exemplo.json`](data/manual/exemplo.json)):

```json
{
  "products": [
    {
      "name": "CONJUNTO CONFORT RENDA",
      "sku": "NA-1020",
      "category": "conjuntos",
      "images": ["https://link-da-foto.jpg"],
      "colors": [
        { "name": "Preto", "hex": "#000000", "price": 89.9, "sizes": ["P", "M", "G"], "images": [] }
      ]
    }
  ]
}
```

Depois rode `npm run sync -- --offline` (regenera sem baixar de novo) e `npm run images`.

## Atualização automática do catálogo

O workflow **Atualizar catálogo** ([`.github/workflows/sync-catalog.yml`](.github/workflows/sync-catalog.yml)) roda todo dia às 06:00 (horário de Brasília) e também pode ser disparado manualmente na aba *Actions*. Se preços, cores ou tamanhos mudaram, ele grava `data/` no repositório e publica o site. Se nada mudou, não faz nada.

## Publicação no GitHub Pages

1. No repositório: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Faça push na `main`. O workflow [`deploy.yml`](.github/workflows/deploy.yml) roda os testes, otimiza as imagens (com cache entre execuções), gera o site com o caminho-base correto (`/<repositório>/`) e publica.

Com domínio próprio, configure-o em Settings → Pages. O caminho-base passa a ser `/` automaticamente. Depois atualize `siteUrl` em `store.config.ts`.

## Desempenho

- Todas as páginas (início, catálogo e cerca de 445 produtos) são **pré-renderizadas**, então o conteúdo aparece antes de qualquer JavaScript.
- As fotos são convertidas para **WebP** em 360 px (listagens) e 720 px (telas densas e página do produto), com `srcset`/`sizes`, `width`/`height` fixos (sem saltos de layout), *lazy loading* fora da tela e `fetchpriority="high"` só na imagem principal. As amostras de cor viram miniaturas de 64 px.
- A listagem renderiza 24 peças por vez (com "carregar mais" automático ao rolar).
- Fontes auto-hospedadas (apenas o subconjunto latin), sem bibliotecas de UI ou ícones: os ícones são SVG inline.

## Estrutura

```
app/
  components/   UI (ProductCard, CartDrawer, ColorSwatches, SizePicker, …)
  composables/  useCart, useProductSelection, useStore, useImage, useToast
  pages/        index, catalogo, produto/[slug]
  plugins/      cart.client.ts (persistência da sacola no navegador)
  utils/        lógica pura: cart, whatsapp, catalog (busca/filtros), format
server/api/     dados de cada página (executado só durante o build)
shared/         tipos e configuração das linhas/fontes/categorias
scripts/        sync-catalog (coleta + normalização), optimize-images
data/           catalog.json, images.json, manual/
tests/          testes com node:test
store.config.ts configurações da loja
```
