Reestruturei o texto para deixá-lo mais profissional, claro e completo, transformando sua solicitação em um briefing técnico e funcional para o Claude. Também acrescentei orientações importantes sobre arquitetura, desempenho, experiência de compra e integração com o WhatsApp.

Escrita

# Desenvolvimento de um E-commerce Estático de Moda Íntima

Claude, quero que você desenvolva um site de vendas estático para uma cliente que trabalha com a comercialização de moda íntima feminina.

Antes de começar a implementação, analise cuidadosamente os requisitos, pesquise as melhores soluções técnicas e planeje a arquitetura do projeto. Quero que você tome decisões pensando não apenas no funcionamento do sistema, mas também na experiência de compra, na identidade visual, na conversão de vendas e na performance.

## 1\. Contexto do projeto

Atualmente, minha cliente utiliza três catálogos virtuais diferentes para apresentar seus produtos aos consumidores:

- [https://consultora.moda/heisigcarla/6B352FE/catalogovirtual](<https://consultora.moda/heisigcarla/6B352FE/catalogovirtual>)
- [https://consultora.moda/ludimilapaula/682E677/catalogovirtual](<https://consultora.moda/ludimilapaula/682E677/catalogovirtual>)
- [https://www.nuaugemodaintima.com.br/catalogo](<https://www.nuaugemodaintima.com.br/catalogo>)

O objetivo é reunir os produtos desses três catálogos em um único site, proporcionando aos clientes uma experiência de compra centralizada, intuitiva e agradável.

A ideia é que a cliente não precise mais enviar vários links diferentes. Ela poderá compartilhar apenas um endereço, no qual suas consumidoras encontrarão todos os produtos disponíveis.

Você está autorizado a acessar e utilizar os três links fornecidos como fontes de referência para o desenvolvimento do projeto.

Analise como os catálogos apresentam seus produtos, identificando informações como:

- Nome e descrição dos produtos;
- Fotografias;
- Preços;
- Códigos de referência (SKU);
- Variações de cores;
- Variações de tamanhos;
- Outras informações relevantes para a compra.

Procure entender como extrair, organizar e consolidar essas informações da melhor maneira possível.

## 2\. Funcionalidades obrigatórias

O site deverá funcionar como uma vitrine de produtos com carrinho de compras, mas sem processamento de pagamentos. A finalização do pedido acontecerá pelo WhatsApp.

### 2.1. Catálogo de produtos

Cada produto deverá ser apresentado em um card visualmente atraente, contendo:

- Fotografia do produto;
- Nome do produto;
- Preço;
- SKU ou código de referência;
- Opções de variação de cor;
- Opções de variação de tamanho;
- Campo para definir a quantidade;
- Botão para adicionar o produto ao carrinho.

A apresentação dos produtos deverá ser responsiva e funcionar perfeitamente em dispositivos móveis, especialmente smartphones, considerando que boa parte das consumidoras provavelmente acessará o site pelo celular.

### 2.2. Seleção de variações

O consumidor deverá conseguir selecionar as características do produto antes de adicioná-lo ao carrinho.

As opções incluem:

- **Cor:** apresentar as cores disponíveis de maneira visual e intuitiva, preferencialmente utilizando indicadores visuais de cores.
- **Tamanho:** permitir a seleção entre os tamanhos disponíveis para cada produto.
- **Quantidade:** permitir que o cliente informe quantas unidades deseja comprar.

As opções deverão respeitar as variações efetivamente disponíveis para cada produto.

### 2.3. Carrinho de compras

O site deverá possuir um carrinho funcional, permitindo que o cliente:

- Visualize todos os produtos adicionados;
- Consulte as respectivas cores e tamanhos selecionados;
- Altere as quantidades;
- Remova produtos;
- Visualize o subtotal de cada item;
- Visualize o valor total do pedido.

O carrinho deverá oferecer uma experiência simples e intuitiva, sem exigir cadastro ou criação de conta.

Sempre que possível, preserve os produtos adicionados ao carrinho mesmo que o cliente atualize ou feche a página, utilizando uma solução apropriada de armazenamento local.

### 2.4. Finalização pelo WhatsApp

A finalização do pedido deverá acontecer exclusivamente pelo WhatsApp.

Após selecionar os produtos e revisar o carrinho, o cliente deverá encontrar um botão de destaque, como **"Finalizar pedido pelo WhatsApp"**.

Antes de redirecionar o consumidor, o site deverá solicitar:

- Nome do cliente;
- Observações adicionais (opcional).

Ao clicar no botão, o sistema deverá gerar automaticamente uma mensagem formatada com todos os detalhes do pedido e abrir uma conversa no WhatsApp da minha cliente.

Utilize o seguinte modelo como referência:

🛍️ Olá\! Gostaria de fazer o seguinte pedido:

👤 Cliente: \[nome-do-cliente\]

📦 Encomenda

- [pedido-do-cliente. ex: 1x BLUSA DE TULE (Ref. 19446) — Castanho / P — R$ 69,80]

💰 Total: [preço]

📝 Obs.: \[observação-do-cliente\]

A mensagem deverá ser construída dinamicamente, considerando todos os produtos, quantidades, referências, cores, tamanhos e valores presentes no carrinho.

**Importante:** o número de WhatsApp que receberá os pedidos deverá ser configurável, sem precisar alterar a lógica principal do sistema.

## 3\. Design e identidade visual

Quero um site bonito, elegante, feminino e comercialmente atraente.

O público-alvo são mulheres interessadas em comprar produtos de moda íntima, como:

- Lingeries;
- Conjuntos de sutiã e calcinha;
- Calcinhas;
- Sutiãs;
- Bodies;
- Camisolas;
- Babydolls;
- Pijamas;
- Robes;
- Outros produtos relacionados à moda íntima feminina.

O design precisa conversar diretamente com esse público.

Busque transmitir sensações de:

- Feminilidade;
- Elegância;
- Delicadeza;
- Sensualidade na medida certa;
- Conforto;
- Sofisticação;
- Confiança.

Evite uma aparência genérica de loja virtual ou de template pronto.

Quero uma identidade visual consistente, com uma boa escolha de cores, tipografia, espaçamentos, ícones e componentes.

A experiência de compra deve ser agradável e incentivar a consumidora a explorar os produtos e concluir o pedido.

Dê atenção especial a:

- Uma página inicial atraente;
- Boa apresentação dos produtos;
- Navegação intuitiva;
- Categorias de produtos;
- Busca de produtos;
- Filtros, quando fizerem sentido;
- Carrinho de compras acessível;
- Botões de ação bem posicionados;
- Feedback visual ao adicionar produtos ao carrinho;
- Experiência mobile-first.

O resultado precisa ter aparência de uma loja profissional, não de um projeto experimental.

## 4\. Tecnologias e arquitetura

O projeto deverá utilizar obrigatoriamente:

- **Nuxt:** framework principal;
- **TypeScript:** linguagem de desenvolvimento;
- **GitHub Pages:** hospedagem;
- **Geração estática (SSG):** o site deverá ser gerado previamente, sem depender de um servidor Node.js em produção.

Considere que o GitHub Pages hospeda arquivos estáticos. Portanto, toda a aplicação deverá funcionar sem backend próprio.

Escolha bibliotecas e dependências com critério, evitando adicionar ferramentas desnecessárias que aumentem o tamanho final do projeto.

Organize o código de maneira modular, reutilizável e de fácil manutenção.

Separe adequadamente:

- Componentes;
- Layouts;
- Páginas;
- Composables;
- Tipagens e interfaces TypeScript;
- Dados dos produtos;
- Configurações;
- Lógica do carrinho;
- Integração com o WhatsApp.

## 5\. Performance e otimização

A velocidade de carregamento é uma prioridade.

Quero um site extremamente rápido, especialmente em dispositivos móveis e conexões de internet mais lentas.

Dê atenção especial à otimização das imagens, pois o catálogo poderá conter muitos produtos.

Implemente estratégias como:

- Utilização de imagens em formatos modernos, como WebP ou AVIF, quando possível;
- Redimensionamento adequado das imagens;
- Lazy loading para imagens fora da área visível;
- Definição de dimensões das imagens para evitar mudanças de layout;
- Carregamento prioritário apenas das imagens essenciais;
- Uso de thumbnails nas listagens de produtos;
- Carregamento de imagens em resolução maior somente quando necessário;
- Divisão adequada do JavaScript;
- Redução de dependências;
- Otimização do CSS e JavaScript;
- Aproveitamento de cache do navegador.

Evite carregar todas as imagens em alta resolução de uma só vez.

O projeto deverá priorizar boas métricas de Core Web Vitals e uma experiência fluida, mesmo em celulares mais simples.

## 6\. Organização e gerenciamento dos produtos

Pense cuidadosamente na melhor maneira de consolidar os produtos dos três catálogos.

É importante que os produtos sejam organizados em uma estrutura de dados padronizada, independentemente de sua origem.

Cada produto deverá possuir, quando essas informações estiverem disponíveis:

- Identificador único;
- Nome;
- Descrição;
- Preço;
- SKU;
- Categoria;
- Imagens;
- Cores disponíveis;
- Tamanhos disponíveis;
- Catálogo de origem.

Evite duplicidades sempre que for possível identificá-las com segurança.

Quero que a estrutura permita adicionar, editar e remover produtos futuramente sem precisar modificar os componentes da interface.

Como o projeto será estático, considere a melhor estratégia para armazenar os dados dos produtos e disponibilizá-los ao site.

Se necessário, proponha uma etapa de coleta, tratamento e conversão dos dados dos catálogos para arquivos JSON ou outro formato adequado.

Não invente informações sobre produtos, preços, cores ou tamanhos. Quando alguma informação não estiver disponível nas fontes, trate-a adequadamente.

## 7\. Compatibilidade com GitHub Pages

O projeto deverá ser totalmente compatível com o GitHub Pages.

Considere:

- Configuração correta do Nuxt para geração estática;
- Configuração do caminho-base caso o projeto seja publicado em um repositório que não utilize um domínio personalizado;
- Geração dos arquivos estáticos;
- Configuração do processo de build;
- Workflow do GitHub Actions para publicação automática;
- Funcionamento correto das rotas;
- Caminhos de imagens e arquivos estáticos;
- Ausência de dependências de funcionalidades de servidor em tempo de execução.

Quero conseguir publicar atualizações simplesmente enviando alterações para o repositório GitHub.

## 8\. Qualidade e experiência do usuário

Além das funcionalidades obrigatórias, pense em pequenos detalhes que possam melhorar a experiência de compra.

Por exemplo:

- Feedback ao adicionar um produto ao carrinho;
- Indicador da quantidade de itens no carrinho;
- Mensagem amigável quando o carrinho estiver vazio;
- Formatação correta dos preços em reais (R$);
- Tratamento de erros e situações inesperadas;
- Validação das seleções obrigatórias;
- Confirmação antes de remover itens, quando necessário;
- Acessibilidade e navegação por teclado.

Todas as funcionalidades devem funcionar de verdade. Não quero botões meramente decorativos ou elementos que aparentem funcionar, mas não executem nenhuma ação.

## 9\. Etapas de execução

Quero que você conduza o desenvolvimento com cuidado e organização.

Siga esta sequência:

1. **Análise:** acesse e analise os três catálogos, identificando suas estruturas, informações e características.
2. **Pesquisa:** investigue as melhores soluções técnicas para construir esse tipo de aplicação com Nuxt, TypeScript e GitHub Pages.
3. **Planejamento:** defina a arquitetura, a estrutura de dados e a estratégia de consolidação dos produtos.
4. **Identidade visual:** estabeleça uma direção visual coerente com o público de moda íntima feminina.
5. **Implementação:** desenvolva todas as funcionalidades descritas neste documento.
6. **Otimização:** revise o desempenho, especialmente o carregamento das imagens.
7. **Testes:** valide o funcionamento do catálogo, das variações, do carrinho e da finalização pelo WhatsApp.
8. **Deploy:** prepare a configuração necessária para publicação automática no GitHub Pages.

Não pule etapas importantes nem implemente soluções improvisadas apenas para concluir rapidamente.

## 10\. Resultado esperado

Quero receber um projeto completo, funcional, organizado e pronto para publicação no GitHub Pages.

O resultado deve ser um catálogo virtual unificado, com aparência de loja profissional, que permita às consumidoras navegar pelos produtos, selecionar cores e tamanhos, definir quantidades, adicionar itens ao carrinho e encaminhar o pedido diretamente pelo WhatsApp.

Priorize três pilares durante todo o desenvolvimento:

1. **Conversão:** o site deve ser pensado para facilitar a compra e incentivar a consumidora a fazer um pedido.
2. **Experiência:** a navegação deve ser intuitiva, bonita e agradável, principalmente no celular.
3. **Performance:** o site deve carregar rapidamente, mesmo possuindo um catálogo extenso e muitas imagens.

Tenha liberdade para propor melhorias que agreguem valor ao projeto, desde que respeitem os requisitos e a arquitetura estabelecidos.

**Minha expectativa é que você desenvolva um produto de qualidade profissional, e não apenas uma demonstração visual de um e-commerce.**

## Algumas melhorias importantes que acrescentei

Além de melhorar a redação, incluí algumas decisões que considero fundamentais para evitar problemas durante o desenvolvimento:

- Catálogo independente dos componentes: os produtos devem ficar em uma estrutura de dados própria. Assim, será possível atualizar o catálogo sem reconstruir a interface.
- WhatsApp configurável: evita deixar o número da cliente espalhado pelo código.
- Imagens otimizadas: especialmente importante porque três catálogos podem representar centenas de imagens.
- Compatibilidade real com GitHub Pages: evita que o Claude desenvolva funcionalidades que dependam de um backend inexistente.
- Preservação do carrinho: melhora bastante a experiência de compra.
- Consolidação dos produtos: evita duplicações e padroniza produtos provenientes de fontes diferentes.

Uma recomendação técnica adicional: eu pediria ao Claude para investigar primeiro como os três catálogos disponibilizam suas imagens e informações. Dependendo da estrutura deles, pode ser necessário criar um processo de extração e geração de JSON antes de desenvolver a loja. Isso é particularmente importante para não acabar com um site que depende diretamente dos catálogos originais para funcionar.