# Proposta de Arquitetura de UX, Responsividade e Transições de Estado
## Projeto: Mapa dos Livros (mapa do livros)

Este documento apresenta uma análise detalhada da usabilidade e responsividade atual da aplicação **Mapa dos Livros**, seguida por uma proposta técnica detalhada de redesign de fluxo visual, arquitetura de layout fluido e transições de estado para aprimorar a experiência do usuário (UX).

---

## 1. Diagnóstico de Usabilidade e Responsividade Atual

A aplicação **Mapa dos Livros** adota um visual *premium* e moderno baseado em *glassmorphism*, tipografia clássica (*Playfair Display* para títulos) e moderna (*Outfit* para o corpo), além de uma paleta de cores sofisticada (tons de mogno, ouro e alabastro). Entretanto, a disposição espacial dos componentes gera conflitos severos de usabilidade dependendo da resolução de tela.

### 1.1. Conflito Espacial e Oclusão no Mobile (Telas < 900px)
Atualmente, a regra CSS para telas menores que `900px` altera a direção do layout de linha para coluna (`flex-direction: column`) e fixa a `.sidebar-floating` no rodapé da página com uma altura estática de `60vh` (e `65vh` em telas menores que `600px`).

```css
/* Configuração atual do App.css */
@media (max-width: 900px) {
  .app { flex-direction: column; }
  .sidebar-floating { 
    position: absolute;
    top: auto;
    bottom: 0;
    left: 0;
    width: 100%; 
    height: 60vh; /* Altura fixa que oclui o mapa */
    border-radius: var(--radius-xl) var(--radius-xl) 0 0;
    border: none;
    border-top: 1px solid var(--c-border);
  }
  .bottom-floating-panel { 
    left: 20px; 
    right: 20px; 
    bottom: calc(60vh + 20px); /* Posicionado acima da sidebar */
  }
}
```

#### Problemas Críticos Identificados:
1. **Inviabilização do Mapa**: Com a sidebar ocupando de 60% a 65% da altura da tela e o painel de países (`.bottom-floating-panel`) flutuando logo acima dela, a área visível útil do mapa cai para menos de 20% do viewport.
2. **Impossibilidade de Interação**: O usuário é impedido de arrastar o mapa, dar zoom de forma precisa ou interagir com os marcadores de bandeira, anulando a proposta de "Mapa dos Livros".
3. **Rigidez de Altura**: Caso o usuário queira apenas ler os detalhes de um livro ou pesquisar um título, o espaço vertical é limitado. Caso queira ver o mapa, ele não tem a opção de minimizar o painel temporariamente.
4. **Falta de Acessibilidade ao Toque (Gestos)**: Não há suporte a gestos como arrastar o painel para baixo para minimizá-lo (*swipe down*), comportamento amplamente esperado em aplicativos móveis atuais.

### 1.2. Ausência de Transições Suaves na Interface
As mudanças de estado do aplicativo ocorrem de forma abrupta, provocando saltos visuais incômodos (*visual pops*):
1. **Transição de Listagem para Detalhe**: Ao clicar em um livro, o componente `BookList` desaparece e o `BookDetail` é renderizado instantaneamente. Não há um efeito de entrada ou saída, o que quebra a sensação de continuidade da navegação.
2. **Troca de Abas**: Alternar entre "Explorar" e "Favoritos" substitui a lista inteira sem qualquer efeito de esmaecimento (*crossfade*) ou deslocamento.
3. **Aparecimento da Lista de Países**: Quando o idioma do livro é identificado e os países correspondentes são buscados, o painel inferior `.bottom-floating-panel` aparece de repente no rodapé, sem nenhuma animação de surgimento (*fade-in-up*).

---

## 2. Nova Arquitetura de Layout Responsivo Proposta

Para solucionar os problemas de oclusão espacial e proporcionar uma experiência verdadeiramente fluida, propõe-se um layout dinâmico que se adapta ao tamanho da tela e ao contexto do usuário.

```mermaid
graph TD
    A[Resolução de Tela] --> B{Largura do Viewport}
    B -- Desktop > 1024px --> C[Sidebar Lateral Fixa + Mapa Completo]
    B -- Tablet 600px - 1024px --> D[Sidebar Retrátil Lateral Slide-out]
    B -- Mobile < 600px --> E[Bottom Sheet Móvel de 3 Estágios]
    E --> E1[Peek - 80px: Mapa em Foco]
    E --> E2[Half - 45vh: Busca + Mapa]
    E --> E3[Full - 92vh: Foco em Detalhes]
```

### 2.1. Desktop (Telas > 1024px)
* **Sidebar**: Flutuante à esquerda, com largura controlada por `clamp(340px, 25vw, 420px)`.
* **Painel de Países**: Fica ancorado horizontalmente ao lado da sidebar, flutuando no canto inferior direito.
* **Mapa**: Preenche 100% da tela em segundo plano.

### 2.2. Tablet (Telas de 600px a 1024px)
* **Sidebar Retrátil (Slide-out)**: A sidebar ganha um botão lateral para colapsar/expandir horizontalmente.
  * Quando colapsada: Fica escondida para a esquerda (`transform: translateX(-100%)`), deixando apenas uma aba ou botão visível. O mapa assume 100% da largura.
  * Quando expandida: Desliza suavemente sobre o mapa com efeito *glassmorphism*, ocupando cerca de 360px de largura.
* **Painel de Países**: Ajusta-se dinamicamente para ocupar o espaço inferior restante da tela.

### 2.3. Mobile (Telas < 600px) — O "Bottom Sheet" Dinâmico
A sidebar estática é substituída por um **Bottom Sheet Interativo**, que responde ao toque e pode ser configurado em três alturas (estados) diferentes:

| Estado | Altura Proposta | Objetivo de UX | Elementos Visíveis |
| :--- | :--- | :--- | :--- |
| **Peek (Minimizado)** | `80px` | Dar foco total ao mapa e aos marcadores de países. | Drag handle, Título da aplicação resumido ou caixa de busca minimalista. |
| **Half (Intermediário)** | `45vh` | Permitir a busca de livros e visualização rápida dos resultados sem perder o contexto geográfico. | Drag handle, Barra de pesquisa completa, abas, e a listagem de livros (`BookList`). |
| **Full (Maximizado)** | `92vh` | Foco total na leitura da ficha técnica do livro, links de lojas, avaliações e citações. | Drag handle, Detalhes do livro (`BookDetail`), Biblioteca de Favoritos inteira. |

---

## 3. Especificação Técnica de Implementação do Bottom Sheet (React + CSS)

Para implementar esse comportamento de forma robusta e otimizada (sem comprometer a performance de scroll do mapa Leaflet), detalhamos a seguir a lógica de React e estilização CSS.

### 3.1. Estrutura JSX no React (`App.jsx`)
Adiciona-se um manipulador de arraste (*drag handle*) no topo da sidebar e o controle de estado para a altura.

```jsx
// Proposta de Adaptação no App.jsx (Sem alteração no código de produção)
const [sheetState, setSheetState] = useState('half'); // 'peek' | 'half' | 'full'
const [startY, setStartY] = useState(0);
const [currentHeight, setCurrentHeight] = useState(null); // Para arraste em tempo real

// Controladores de gestos touch
const handleTouchStart = (e) => {
  setStartY(e.touches[0].clientY);
};

const handleTouchMove = (e) => {
  const currentY = e.touches[0].clientY;
  const deltaY = startY - currentY; // distância percorrida para cima (positivo = subindo)
  // Lógica para arrastar o painel em tempo real...
};

const handleTouchEnd = (e) => {
  const endY = e.changedTouches[0].clientY;
  const deltaY = startY - endY;
  
  if (deltaY > 80) {
    // Deslizou para cima
    if (sheetState === 'peek') setSheetState('half');
    else if (sheetState === 'half') setSheetState('full');
  } else if (deltaY < -80) {
    // Deslizou para baixo
    if (sheetState === 'full') setSheetState('half');
    else if (sheetState === 'half') setSheetState('peek');
  }
};

// ...
return (
  <div className={`app sheet-state-${sheetState}`}>
    {/* ... */}
    <aside 
      className={`sidebar-floating bottom-sheet ${sheetState}`}
      style={currentHeight ? { height: `${currentHeight}px` } : {}}
    >
      {/* Barra de arraste visual para dispositivos móveis */}
      <div 
        className="drag-handle-container"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onClick={() => setSheetState(sheetState === 'peek' ? 'half' : sheetState === 'half' ? 'full' : 'peek')}
      >
        <div className="drag-handle" />
      </div>
      
      {/* Resto do Header e Sidebar Content */}
    </aside>
  </div>
);
```

### 3.2. Estilização do Bottom Sheet (`App.css` adaptado para Mobile)
O CSS abaixo gerencia a transição de estados de altura e a estilização da barra de arraste.

```css
/* Drag handle para indicar interatividade no mobile */
.drag-handle-container {
  display: none;
  width: 100%;
  padding: 12px 0;
  cursor: grab;
  align-items: center;
  justify-content: center;
  background: transparent;
  z-index: 100;
}

.drag-handle {
  width: 40px;
  height: 4px;
  background-color: var(--c-border);
  border-radius: 2px;
  transition: background-color 0.3s ease;
}

.drag-handle-container:hover .drag-handle {
  background-color: var(--c-accent);
}

@media (max-width: 600px) {
  .drag-handle-container {
    display: flex; /* Visível apenas no mobile */
  }

  .sidebar-floating.bottom-sheet {
    position: fixed;
    top: auto;
    bottom: 0;
    left: 0;
    width: 100vw;
    border-radius: var(--radius-lg) var(--radius-lg) 0 0;
    border: none;
    border-top: 1px solid var(--c-border);
    transition: height 0.4s cubic-bezier(0.16, 1, 0.3, 1), transform 0.4s ease;
    box-shadow: 0 -10px 40px rgba(0, 0, 0, 0.5);
  }

  /* Alturas baseadas nos estados */
  .sidebar-floating.bottom-sheet.peek {
    height: 80px;
    overflow: hidden;
  }
  
  .sidebar-floating.bottom-sheet.half {
    height: 45vh;
  }
  
  .sidebar-floating.bottom-sheet.full {
    height: 92vh;
  }

  /* Ocultar elementos desnecessários no estado PEEK para não poluir visualmente */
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
}
```

---

## 4. Transições Visuais e Fluxo de Estados (UX Transitions)

Para eliminar os "saltos" visuais e criar uma experiência fluida de navegação, propõe-se a aplicação das seguintes transições de estado utilizando CSS nativo com aceleração gráfica (`transform` e `opacity` aplicados na GPU).

### 4.1. Transição de Entrada e Saída: Lista ↔ Detalhe do Livro
Ao invés de simplesmente substituir os componentes, podemos usar transições de deslize lateral (*slide-in/slide-out*).

```css
/* Container que abriga tanto a lista quanto o detalhe */
.sidebar-content {
  position: relative;
  overflow-x: hidden; /* Evita scroll lateral indesejado durante transições */
}

/* Transições aplicadas aos componentes internos da sidebar */
.book-list-container,
.book-detail {
  width: 100%;
  transition: transform 0.35s cubic-bezier(0.25, 1, 0.5, 1), opacity 0.3s ease;
}

/* Estado de Transição: Entrada dos Detalhes vindo da direita */
.book-detail-enter {
  opacity: 0;
  transform: translateX(50px);
}
.book-detail-enter-active {
  opacity: 1;
  transform: translateX(0);
}

/* Estado de Transição: Saída da Lista indo para a esquerda */
.book-list-exit {
  opacity: 0;
  transform: translateX(-50px);
}
```

### 4.2. Transição entre as Abas (Explorar ↔ Favoritos)
Utilização de efeito *crossfade* com leve deslocamento vertical para dar sensação de troca de pasta física.

```css
.favorites-tab-content,
.book-list-results {
  animation: tabFadeInSlide 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes tabFadeInSlide {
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

### 4.3. Entrada do Painel de Países (`CountryList`)
O painel de países deve surgir de baixo para cima de forma suave ao carregar os dados das nações.

```css
.bottom-floating-panel {
  animation: slideUpPanel 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.1) forwards;
}

@keyframes slideUpPanel {
  from {
    opacity: 0;
    transform: translateY(40px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

### 4.4. Micro-interações na Seleção de Países (`CountryList` Chips)
A entrada dos chips de países pode ter um efeito cascata (*staggered delay*) para uma sensação de carregamento orgânico e refinado.

```css
/* Entrada sequencial para até 8 chips de países */
.country-list-items li:nth-child(1) { animation-delay: 0.05s; }
.country-list-items li:nth-child(2) { animation-delay: 0.10s; }
.country-list-items li:nth-child(3) { animation-delay: 0.15s; }
.country-list-items li:nth-child(4) { animation-delay: 0.20s; }
.country-list-items li:nth-child(5) { animation-delay: 0.25s; }
.country-list-items li:nth-child(n+6) { animation-delay: 0.30s; }

.country-chip {
  animation: scaleInChip 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) both;
}

@keyframes scaleInChip {
  from {
    opacity: 0;
    transform: scale(0.8) translateY(10px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}
```

---

## 5. Folha de Estilos Completa Proposta (`App-responsivo.css`)

O código CSS abaixo foi estruturado para ser uma alternativa direta ou atualização do arquivo `App.css` do projeto, contendo todas as media queries modernas, melhorias de transição, estilos do Bottom Sheet e correções para telas de alta resolução.

```css
/* ==========================================================================
   ARQUITETURA DE LAYOUT FLUIDO & RESPONSIVIDADE (PROPOSTA)
   ========================================================================== */

/* Variáveis Auxiliares de Transição e Layout */
:root {
  --transition-smooth: cubic-bezier(0.16, 1, 0.3, 1);
  --duration-normal: 0.4s;
  --duration-fast: 0.25s;
}

/* Ajustes gerais de layout e overflow no Desktop */
.app {
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: row;
  overflow: hidden;
  background-color: var(--c-bg);
  position: relative;
}

.map-area {
  position: absolute;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 10;
}

/* Sidebar Flutuante - Visual Desktop */
.sidebar-floating {
  position: absolute;
  top: 24px;
  left: 24px;
  bottom: 24px;
  width: clamp(340px, 28vw, 420px);
  background: var(--c-surface);
  backdrop-filter: var(--glass-blur);
  -webkit-backdrop-filter: var(--glass-blur);
  border: 1px solid var(--c-border);
  border-radius: var(--radius-xl);
  display: flex;
  flex-direction: column;
  box-shadow: var(--shadow-float);
  z-index: 30;
  transition: border-color 0.3s ease, box-shadow 0.3s ease, transform var(--duration-normal) var(--transition-smooth), height var(--duration-normal) var(--transition-smooth);
  overflow: hidden;
}

.sidebar-floating:hover {
  border-color: var(--c-border-hover);
  box-shadow: var(--shadow-float), 0 0 25px rgba(212, 175, 55, 0.15);
}

.sidebar-content {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  transition: opacity var(--duration-fast) ease;
}

/* Painel de Países - Desktop */
.bottom-floating-panel {
  position: absolute;
  bottom: 32px;
  left: calc(clamp(340px, 28vw, 420px) + 48px);
  right: 32px;
  background: var(--c-surface);
  backdrop-filter: var(--glass-blur);
  -webkit-backdrop-filter: var(--glass-blur);
  border: 1px solid var(--c-border);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-float);
  overflow: hidden;
  z-index: 20;
  transition: transform var(--duration-normal) var(--transition-smooth), opacity var(--duration-normal) ease, bottom var(--duration-normal) var(--transition-smooth);
}

/* ==========================================================================
   MEDIA QUERY: TABLET (600px a 1024px) - SIDEBAR RETRÁTIL
   ========================================================================== */
@media (min-width: 601px) and (max-width: 1024px) {
  .sidebar-floating {
    width: 360px;
    left: 20px;
    top: 20px;
    bottom: 20px;
    border-radius: var(--radius-lg);
  }

  /* Recuo do painel de países para não encavalar na sidebar compacta */
  .bottom-floating-panel {
    left: 400px;
    right: 20px;
    bottom: 20px;
    border-radius: var(--radius-lg);
  }
}

/* ==========================================================================
   MEDIA QUERY: MOBILE (< 600px) - BOTTOM SHEET INTERATIVO
   ========================================================================== */
@media (max-width: 600px) {
  .app {
    flex-direction: column;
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
    bottom: calc(45vh + 16px);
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
}

/* ==========================================================================
   ANIMAÇÕES E TRANSIÇÕES DE MICRO-INTERAÇÃO
   ========================================================================== */

/* Animação para cards de livros ao carregar */
.book-card {
  transition: transform 0.25s var(--transition-smooth), border-color 0.25s ease, box-shadow 0.25s ease;
}

.book-card:hover {
  transform: translateY(-2px) scale(1.01);
}

/* Transição de entrada do detalhe do livro */
.animate-slide-in-detail {
  animation: slideInDetail 0.4s var(--transition-smooth) forwards;
}

@keyframes slideInDetail {
  from {
    opacity: 0;
    transform: translateX(30px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

/* Feedback tátil visual do botão de Favoritos */
.favorite-btn svg {
  transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.favorite-btn:active svg {
  transform: scale(0.7);
}

.favorite-btn.active svg {
  animation: heartBeat 0.45s cubic-bezier(0.25, 0.8, 0.25, 1) forwards;
}

@keyframes heartBeat {
  0% { transform: scale(1); }
  25% { transform: scale(1.3); }
  50% { transform: scale(1); }
  75% { transform: scale(1.15); }
  100% { transform: scale(1); }
}
```

---

## 6. Conclusão e Plano de Adoção de UX

O design atual do aplicativo **Mapa dos Livros** é esteticamente refinado, mas a adoção da nova arquitetura de responsividade baseada no **Bottom Sheet Tríplice (Peek, Half, Full)** resolve de forma definitiva o problema de oclusão espacial em dispositivos móveis. 

### Benefícios Focados no Usuário:
1. **Controle Visual**: Em telas pequenas, o usuário pode finalmente escolher entre navegar no mapa sem obstruções (estado *Peek*), buscar títulos tendo o mapa parcialmente visível (estado *Half*) ou focar na leitura detalhada (estado *Full*).
2. **Fluidez de Movimento**: A introdução de transições no carregamento de detalhes e trocas de abas confere uma sensação de alto desempenho (*high performance feeling*), eliminando mudanças bruscas e mantendo o foco cognitivo do usuário na literatura e na geografia.
3. **Padrão de Mercado**: O uso de bottom sheets é o padrão consolidado em grandes sistemas de mapas (Google Maps, Apple Maps, Mapbox Showcase), tornando a usabilidade intuitiva desde o primeiro toque.

### Próximos Passos Recomendados para Implementação:
1. **Adicionar Manipulador de Toque**: Integrar bibliotecas como `framer-motion` ou criar manipuladores simples de evento `onTouch` nativos no React para realizar a leitura do swipe.
2. **Aplicar a Nova Folha de Estilo**: Integrar as modificações sugeridas acima diretamente no arquivo `App.css`, substituindo a media query móvel estática de `60vh`.
3. **Adicionar Classes de Animação**: Envolver as transições de componente (`BookList` ↔ `BookDetail`) em transições React (`CSSTransition` de `react-transition-group`) ou aplicar as classes CSS sugeridas na mudança de estado de renderização.
