# Relatório de Diagnóstico e Correções de UI/UX: Tema Claro & Layout Elástico

Este relatório apresenta uma análise técnica e visual detalhada dos problemas de legibilidade no Tema Claro (*Linen & Antique Gold*), falhas de dimensionamento/layout e conflitos de animação na aplicação **Mapa dos Livros**. Acompanham as correções de código CSS correspondentes para aplicação direta (*drop-in*).

---

## 1. Análise do Tema Claro (Linen & Antique Gold)

O tema claro busca evocar uma atmosfera editorial clássica de alta costura, inspirada em papel de linho antigo (`#f5f2eb`), superfícies de alabastro creme (`#fdfcfb`) e detalhes dourados e bronzeados (`#8c6a2b`). No entanto, o contraste visual atual está severamente prejudicado devido a valores estáticos importados do tema escuro ou opacidades inadequadas.

### A. Elementos de Formulário e Dropdowns de Filtro (`.filter-select`)
*   **Problema:** No arquivo `BookList.css`, a classe `.filter-select` possui fundo escuro estático (`rgba(18, 14, 12, 0.7)`) e suas opções (`.filter-select option`) têm background fixado em `#120e0c`. Ao alternar para o tema claro, as regras de tipografia forçam a cor do texto para o tom quase preto `#1c1412`. Isso resulta em **texto quase preto sobre fundo quase preto**, inviabilizando a leitura das opções de filtro e ordenação.
*   **Correção:** Sobrescrever as variáveis de fundo das seleções e opções no escopo `[data-theme='light']`, garantindo superfícies de papel claro e bordas de bronze nítidas.

### B. Inputs de Pesquisa (`.search-bar input`)
*   **Problema:** A borda atual no tema claro utiliza `rgba(140, 106, 43, 0.2)`. Esta opacidade sutil de bronze sobre o fundo creme `#f5f2eb` resulta em uma linha extremamente desbotada e sem contraste. Adicionalmente, a cor do placeholder fica excessivamente lavada.
*   **Correção:** Aumentar a opacidade das bordas no estado normal, aplicar um tom quente mais escuro ao placeholder e definir o fundo do input como alabastro sólido para se destacar do fundo de linho.

### C. Cards de Livros (`.book-card`)
*   **Problema:** Atualmente, os cards se fundem visualmente com o fundo do site. O fundo do card no tema claro é `rgba(252, 251, 248, 0.85)` contra o fundo geral `#f5f2eb`. Sem uma sombra de sustentação clara ou borda bem delineada, os cards parecem lavados e desorganizados no espaço tridimensional.
*   **Correção:** Introduzir bordas nítidas de bronze macio, um fundo de alabastro sólido e uma sombra projetada com tons quentes de bronze para dar volumetria e separação visual.

### D. Popups e Controles do Leaflet
*   **Problema:** Os popups do mapa (`.leaflet-popup-content-wrapper`) usam `--c-surface`, que fica transparente e fraco no tema claro. A borda de bronze possui opacidade muito baixa (`0.14`), deixando o popup indefinido. O botão de fechar nativo do Leaflet também fica com contraste insatisfatório.
*   **Correção:** Aumentar a densidade da borda do popup para `0.3`, usar sombra flutuante de bronze e colorir adequadamente o botão de fechar e as fontes secundárias.

### E. Orbes Luminosos (`.glow-orb`)
*   **Problema:** O uso do efeito `mix-blend-mode: multiply` com opacidade `0.6` em círculos flutuantes com gradientes dourados/bronzes sob um fundo creme cria um efeito óptico indesejado. O modo *multiply* escurece as áreas de transição, transformando o que deveriam ser orbes luminosos em **manchas circulares escuras e sujas** que parecem sujeira ou marcas d'água no fundo de papel.
*   **Correção:** Mudar o modo de mesclagem para `soft-light`, diminuir a opacidade base para `0.35` e redefinir o gradiente radial para clarear e aquecer sutilmente o fundo em vez de escurecê-lo.

---

## 2. Problemas de Dimensionamento e Layout Elástico

### A. Oclusão da Área do Mapa e Elementos no Mobile
*   **Problema:** No mobile, quando o bottom sheet (`sidebar-floating`) está no estado intermediário (`half`), ele ocupa `45vh` da tela. O painel inferior horizontal de países (`bottom-floating-panel`) fica posicionado a `bottom: calc(45vh + 16px)`. Como a lista de países horizontal é alta devido ao padding interno de `32px` e aos chips robustos, ela consome mais de `150px` verticais. Somando ambos, resta menos de `35%` de viewport livre no topo para o mapa Leaflet. Isso encobre marcadores importantes e impede a visualização de popups ativos.
*   **Correção:** Compactar drasticamente o painel de países no mobile (reduzindo padding, chips e ocultando metadados repetitivos como a região geográfica) e empurrar o controle de zoom do Leaflet para baixo para não sobrepor o botão de tema flutuante.

### B. Instabilidade do Botão de Colapso e Oclusão no Tablet
*   **Problema:** O botão `.sidebar-toggle-btn` se move de `left: 390px` para `left: 20px` ao colapsar a sidebar no tablet. Essa movimentação pode chocar-se visualmente com outros botões funcionais do mapa. Além disso, a sidebar fechada em `translateX(-390px)` deixa um rastro na borda da tela caso o overflow não seja devidamente contido nas margens laterais.
*   **Correção:** Ajustar os limites espaciais e a transição do botão de alternância para se integrar perfeitamente aos controles de câmera nativos do mapa.

### C. Scroll Duplo e Esmagamento de Conteúdo no Detalhe do Livro (Mobile)
*   **Problema:** Ao selecionar um livro no mobile, o aplicativo força o bottom sheet para o estado `full` (`92vh`) para exibir o componente `BookDetail`. No entanto, se o usuário arrastar a drag handle para baixo, a sidebar encolhe para `half` (`45vh`) ou `peek` (`80px`), mas continua exibindo a tela de detalhes. Isso esmaga o componente `BookDetail` (que contém capa, título grande, avaliação por estrelas, citação e três links de ação verticais), forçando um scroll duplo extremamente desagradável e escondendo o botão de voltar.
*   **Correção:** Utilizar o seletor CSS moderno `:has()` para identificar quando o componente `.book-detail` está ativo dentro da sidebar. Nesse cenário, forçamos a altura do bottom sheet em `92vh` estáveis e ocultamos o contêiner da drag handle. Desta forma, o usuário visualiza o detalhe de forma imersiva e só pode retornar ao estado flexível após clicar explicitamente em "← Voltar".

---

## 3. Conflitos de Animações Concorrentes

### A. Transição do Bottom Sheet vs. Entrada dos Chips de Países
*   **Problema:** Ao carregar um livro no mobile, o bottom sheet inicia sua transição de altura (`0.4s var(--transition-smooth)`). Simultaneamente, a chamada de API de países é resolvida e o componente `CountryList` monta os chips horizontais, disparando a animação `scaleInChip` para cada item com delays progressivos (`nth-child(n)`). O navegador precisa renderizar o repaint volumoso do redimensionamento do layout enquanto executa cálculos de escala em múltiplos elementos. Isso sobrecarrega a CPU/GPU móvel, resultando em um gargalo de renderização e engasgos visuais (*stutter/jank*).
*   **Correção:** No mobile, desativar a cascata de delay individual dos chips de países e introduzir um pequeno atraso estático (`0.35s`) e uma animação simplificada baseada em `translateY` e `opacity` acelerada por hardware (`will-change: transform, opacity`), executando a animação dos chips somente *após* a estabilização física do bottom sheet.

### B. Transição de Abas Instável
*   **Problema:** A alternância rápida de abas ("Explorar" vs "Favoritos") monta e desmonta listas de alturas drasticamente diferentes. Isso faz com que a sidebar mude de tamanho de forma instantânea antes que as animações de entrada das listas (`tabFadeInSlide`) terminem, fazendo o layout dar saltos de altura agressivos.
*   **Correção:** Aplicar `will-change` nas listas de transição de abas e suavizar a animação de entrada com curvas de aceleração mais suaves.

---

# Proposta de Correção de Código (Folhas de Estilo)

Abaixo estão os trechos de código exatos a serem integrados nas folhas de estilo da aplicação.

### 1. Modificações em `src/index.css`

Adicionar ou atualizar no escopo de `[data-theme='light']` as correções de contraste dos elementos flutuantes, inputs, dropdowns e orbes luminosos:

```css
/* ==========================================================================
   TEMA CLARO (EDITORIAL HIGH-CONTRAST CORRECTIONS)
   ========================================================================== */

[data-theme='light'] {
  /* Fundo e Superfícies Aprimoradas */
  --c-bg: #f5f2eb;                       /* Papel de linho antigo */
  --c-surface: #fdfcfb;                  /* Alabaster sólido para cards e painéis */
  --c-surface-base: #fdfcfb;
  --c-surface-hover: #f7f4ee;            /* Sutil tom creme */
  
  /* Sistema de Borda de Alto Contraste */
  --c-border: rgba(140, 106, 43, 0.28);     /* Bronze envelhecido nítido */
  --c-border-hover: rgba(140, 106, 43, 0.5); /* Bronze com foco visual */
  
  /* Inputs e Dropdowns (Alta Visibilidade) */
  --c-input-bg: #fdfcfb;
  --c-input-focus-bg: #ffffff;
  --c-dropdown-bg: #fdfcfb;
  
  /* Orbes Luminosos Sem Aspecto de Sujeira */
  --c-orb-primary: rgba(212, 175, 55, 0.15);
  --c-orb-secondary: rgba(140, 106, 43, 0.05);
  --gradient-glow: 0 0 20px rgba(140, 106, 43, 0.18);
  
  /* Sombra de Sustentação Reforçada */
  --shadow-base: 0 8px 24px rgba(140, 106, 43, 0.08);
  --shadow-float: 0 20px 48px rgba(140, 106, 43, 0.14);
}

/* Ajuste das orbes luminosas para evitar o efeito "mancha suja" no tema claro */
[data-theme='light'] .glow-orb {
  mix-blend-mode: soft-light !important;
  opacity: 0.35 !important;
  filter: blur(80px) !important;
  background: radial-gradient(
    circle, 
    var(--c-orb-primary) 0%, 
    var(--c-orb-secondary) 50%, 
    transparent 80%
  ) !important;
}

/* Correção de legibilidade de botões com texto preto sobre fundo escuro */
[data-theme='light'] .clear-filters-btn {
  background: #1b120f !important;
  color: #fdfcfb !important;
  border: 1px solid #1b120f !important;
}

[data-theme='light'] .clear-filters-btn:hover {
  background: #8c6a2b !important;
  border-color: #8c6a2b !important;
  color: #ffffff !important;
}

/* Corretivo para os popups e controles de zoom do Leaflet no tema claro */
[data-theme='light'] .leaflet-popup-content-wrapper {
  background: #fdfcfb !important;
  border: 1px solid rgba(140, 106, 43, 0.35) !important;
  box-shadow: 0 12px 36px rgba(140, 106, 43, 0.15) !important;
}

[data-theme='light'] .leaflet-popup-tip {
  background: #fdfcfb !important;
  border-top: 1px solid rgba(140, 106, 43, 0.35) !important;
  border-left: 1px solid rgba(140, 106, 43, 0.35) !important;
}

[data-theme='light'] .leaflet-popup-close-button {
  color: #5e5149 !important;
}

[data-theme='light'] .leaflet-popup-close-button:hover {
  color: #8c6a2b !important;
}
```

### 2. Modificações em `src/App.css`

Adicionar as otimizações de responsividade do mobile (exclusão do scroll duplo no detalhe do livro usando `:has` e proteção de oclusão de controles do Leaflet):

```diff
  /* ==========================================================================
     MEDIA QUERY: MOBILE (< 600px) - BOTTOM SHEET INTERATIVO
     ========================================================================== */
  @media (max-width: 600px) {
    .app {
      flex-direction: column;
    }
  
    .drag-handle-container {
      display: flex; /* Visível apenas no mobile */
    }
  
    /* Estilização do Painel de Bandeiras na parte superior do mobile */
    .bottom-floating-panel {
      left: 16px;
      right: 16px;
      border-radius: var(--radius-md);
      background: var(--c-surface);
    }
  
    /* Posicionamento dinâmico baseado no estado da sidebar (Bottom Sheet) */
    .app.sheet-state-peek .bottom-floating-panel {
      bottom: 96px; /* 80px + 16px de margem */
      opacity: 1;
      transform: translateY(0);
    }
  
    .app.sheet-state-half .bottom-floating-panel {
-     bottom: calc(45vh + 16px);
+     bottom: calc(45vh + 12px);
      opacity: 1;
      transform: translateY(0);
    }
  
    .app.sheet-state-full .bottom-floating-panel {
      bottom: calc(92vh + 16px);
      opacity: 0;
      pointer-events: none;
      transform: translateY(20px);
    }
  
    /* Conversão da sidebar para o Bottom Sheet */
    .sidebar-floating {
      position: fixed;
      top: auto;
      bottom: 0;
      left: 0;
      width: 100vw;
      border-radius: var(--radius-lg) var(--radius-lg) 0 0;
      border: none;
      border-top: 1px solid var(--c-border);
      box-shadow: 0 -8px 32px rgba(0, 0, 0, 0.4);
      z-index: 999; /* Fica acima do mapa e das bandeiras */
    }
  
    /* Estados de Altura */
    .sidebar-floating.peek {
      height: 80px;
    }
  
    .sidebar-floating.half {
      height: 45vh;
    }
  
    .sidebar-floating.full {
      height: 92vh;
    }
  
+   /* BLOQUEIO DO DETALHE EM FULL VIEWPORT (PREVINE SCROLL DUPLO E CORTE) */
+   .sidebar-floating:has(.book-detail) {
+     height: 92vh !important;
+     transition: height var(--duration-normal) var(--transition-smooth);
+   }
+   .sidebar-floating:has(.book-detail) .drag-handle-container {
+     display: none !important;
+   }
  
    /* Ajustes visuais internos no estado minimizado */
    .sidebar-floating.peek .sidebar-content,
    .sidebar-floating.peek .sidebar-tabs {
      opacity: 0;
      pointer-events: none;
      height: 0;
      padding: 0;
      overflow: hidden;
    }
  
    .sidebar-floating.peek .app-header {
      padding: 8px 20px 16px;
      border-bottom: none;
    }
  
    .sidebar-floating.peek .app-header h1 {
      font-size: 1.25rem;
      margin-bottom: 0;
      justify-content: center;
    }
  
    .sidebar-floating.peek .app-subtitle,
    .sidebar-floating.peek .search-bar {
      display: none;
    }
  
    /* Redimensionamento das fontes para telas menores */
    .app-header h1 {
      font-size: 1.6rem;
    }
  
    .sidebar-content {
      padding: 16px;
      gap: 16px;
    }
  
    /* Botão de alternar tema flutuante posicionado para não colidir com o zoom */
    .theme-toggle-btn {
      top: 16px;
      right: 72px;
    }
  
+   /* Ajuste de controles de zoom para não colidir com controles flutuantes */
+   .leaflet-control-zoom {
+     margin-top: 76px !important;
+   }
  }

  /* Otimizações das transições de abas */
  .favorites-tab-content,
  .book-list-results {
    animation: tabFadeInSlide 0.3s ease-out;
    will-change: opacity, transform;
  }
```

### 3. Modificações em `src/components/BookList/BookList.css`

Substituição da regra estática do dropdown de filtro para respeitar o tema claro:

```css
/* ==========================================================================
   DROPDOWN CONTRAST FIXES
   ========================================================================== */

/* Tema Escuro (Padrão) */
.filter-select {
  background: rgba(18, 14, 12, 0.7);
  border: 1px solid rgba(212, 175, 55, 0.25);
  border-radius: var(--radius-sm);
  color: var(--c-text);
  font-family: var(--f-body);
  font-size: 0.85rem;
  padding: 8px 12px;
  cursor: pointer;
  outline: none;
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
  width: 100%;
}

.filter-select option {
  background-color: #120e0c;
  color: var(--c-text);
  padding: 8px;
}

/* Correções para Tema Claro */
[data-theme='light'] .filter-select {
  background: #fdfcfb !important;
  border: 1px solid rgba(140, 106, 43, 0.35) !important;
  color: #1c1412 !important;
}

[data-theme='light'] .filter-select:hover {
  background: #f7f4ee !important;
  border-color: #8c6a2b !important;
}

[data-theme='light'] .filter-select:focus {
  background: #ffffff !important;
  border-color: #b88e40 !important;
  box-shadow: 0 0 10px rgba(140, 106, 43, 0.15) !important;
}

[data-theme='light'] .filter-select option {
  background-color: #fdfcfb !important;
  color: #1c1412 !important;
}
```

### 4. Modificações em `src/components/BookCard/BookCard.css`

Melhorar o contraste dos cards de livros no tema claro para evitar o visual "lavado":

```css
/* ==========================================================================
   BOOK CARD CONTRAST CORRECTIONS
   ========================================================================== */

[data-theme='light'] .book-card {
  background: #fdfcfb !important;
  border: 1px solid rgba(140, 106, 43, 0.18) !important;
  box-shadow: 0 6px 18px rgba(140, 106, 43, 0.05) !important;
}

[data-theme='light'] .book-card:hover,
[data-theme='light'] .book-card.selected {
  background: #fdfcfb !important;
  border-color: #8c6a2b !important;
  box-shadow: 0 12px 28px rgba(140, 106, 43, 0.12) !important;
}

[data-theme='light'] .book-card-placeholder {
  background: rgba(140, 106, 43, 0.04) !important;
  border-color: rgba(140, 106, 43, 0.15) !important;
  color: #8c6a2b !important;
}

[data-theme='light'] .book-card-lang {
  background: rgba(140, 106, 43, 0.05) !important;
  border-color: rgba(140, 106, 43, 0.15) !important;
  color: #5e5149 !important;
}

[data-theme='light'] .lang-label {
  color: #1c1412 !important;
}

[data-theme='light'] .book-card-cover {
  box-shadow: 0 6px 14px rgba(140, 106, 43, 0.2) !important;
}
```

### 5. Modificações em `src/components/CountryList/CountryList.css`

Correções de dimensionamento dos chips para visualização móvel e atraso da animação para evitar gargalo com o bottom sheet:

```css
/* ==========================================================================
   COUNTRY LIST & CHIPS OPTIMIZATIONS
   ========================================================================== */

/* Estabilização e aceleração gráfica dos chips */
.country-list-items li {
  will-change: transform, opacity;
}

/* Otimização Responsiva para Mobile */
@media (max-width: 600px) {
  .country-list {
    padding: 12px 16px !important;
  }
  
  .country-list-header {
    margin-bottom: 12px !important;
  }
  
  .country-chip {
    padding: 8px 14px !important;
    gap: 10px !important;
    border-radius: var(--radius-sm) !important;
  }
  
  .country-chip-flag {
    width: 26px !important;
    height: 18px !important;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2) !important;
  }
  
  .country-chip-name {
    font-size: 0.85rem !important;
  }
  
  /* Oculta metadados repetitivos (região geográfica) para poupar espaço horizontal */
  .country-chip-region {
    display: none !important;
  }
  
  /* RESOLUÇÃO DA ANIMAÇÃO CONCORRENTE:
     Substitui a escala pesada por um fade-in simples acelerado por GPU
     e adiciona um delay para executar somente após a transição da sidebar terminar. */
  .country-list-items li {
    animation: scaleInChipMobile 0.25s ease-out both !important;
    animation-delay: 0.4s !important; /* Aguarda a transição de 400ms da sidebar */
  }
  
  .country-list-items li:nth-child(n) {
    animation-delay: 0.4s !important; /* Remove delays em escadinha pesados */
  }
}

@keyframes scaleInChipMobile {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

---

## Conclusão e Plano de Ação

1. **Procedimento:** Integrar as modificações sugeridas diretamente nos respectivos arquivos da aplicação (`index.css`, `App.css`, `BookList.css`, `BookCard.css` e `CountryList.css`).
2. **Resultados Esperados:**
    *   **Dropdowns de filtro e cards** legíveis em tema claro.
    *   **Orbes de luz** integrados suavemente como textura iluminada, eliminando as manchas sujas.
    *   **Bottom sheet** estável no mobile, evitando esmagamento e scroll duplo durante o detalhe do livro.
    *   **Animações fluidas a 60fps** sem conflito entre o deslizamento da sidebar e a entrada dos chips de países.
