/**
 * Configurações da loja — edite aqui sem mexer na lógica do site.
 *
 * O número do WhatsApp também pode ser definido no momento do build pela
 * variável de ambiente NUXT_PUBLIC_WHATSAPP_NUMBER (ex.: em um secret/variável
 * do repositório no GitHub), que tem prioridade sobre o valor abaixo.
 */
export const storeConfig = {
  name: 'ludi.lingerie',
  tagline: 'Moda íntima para todos os estilos',
  owner: 'Ludimila Carla',
  /** Apenas dígitos, com DDI 55 + DDD. Recebe os pedidos. */
  whatsappNumber: '5535999337834',
  /** Como o número aparece escrito no site. */
  whatsappDisplay: '(35) 99933-7834',
  instagram: 'ludi.lingerie',
  /** URL pública final (usada em metatags). Ajuste se usar domínio próprio. */
  siteUrl: 'https://samuelbarbosadev.github.io/ludimila-static-site',
  description:
    'Lingeries, conjuntos, camisolas, pijamas e muito mais. Monte seu pedido e finalize pelo WhatsApp com a Ludimila — sem cadastro.',
}
