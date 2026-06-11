# 📘 DESIGN SYSTEM SPECIFICATION: MAHOGANY & GOLD SOTA
## Projeto: Mapa dos Livros (Visual Identity Re-engineering)

Este documento estabelece as diretrizes de design, identidade visual, tipografia e engenharia de interface para a aplicação **Mapa dos Livros**, elevando-a ao padrão **SOTA (State-Of-The-Art) Mahogany & Gold**. 

A especificação a seguir foi desenvolvida com foco no design de alto luxo, combinando a profundidade do mogno escuro com a vibração reflexiva do ouro metálico e o dinamismo do glassmorphism de alta fidelidade.

---

## 🎨 1. Conceito Estético & Identidade Visual

O **Mapa dos Livros** é uma ponte entre a cartografia clássica e a biblioteca de luxo digital. A identidade visual busca evocar o sentimento de manusear uma bússola de latão polido sobre um antigo mapa cartográfico, dentro de uma sala de leitura revestida de mogno escuro e iluminada à meia-luz.

### ⚖️ Comparação de Fidelidade: Atual vs. Especificação SOTA

| Elemento Visual | Estado Atual da Aplicação | Proposta de Engenharia SOTA | Ganho de UX/UI |
| :--- | :--- | :--- | :--- |
| **Paleta Escura** | Quase-preto neutro com nuances de marrom sutil (`#0a0807`) | Mogno Profundo Tri-tonal enriquecido com pigmentos rubi/múmia (`#080504` a `#1d120f`) | Maior profundidade tridimensional e conforto visual prolongado. |
| **Ouro Metálico** | Gradiente linear de ouro padrão | Degradê ouro bronzeado metálico reflexivo com transição de opacidade sutil | Elimina o aspecto "plástico" e simula a reflexão de folha de ouro real. |
| **Tipografia** | Playfair Display + Outfit | Lora (Editorial Literária) + Outfit (Sistemas de Controle) | Contraste refinado: a sofisticação da serif contemporânea com a clareza geométrica. |
| **Glassmorphic Panels** | Blur estático (16px) com bordas simples | Vidro multi-camadas com gradientes de borda reflexiva e filtro de ruído físico | Sensação tátil e realista de placas de cristal de quartzo fumê lapidadas. |
| **Pins de Países** | Bandeiras com anel pulsante básico | Bandeiras customizadas com anel de propagação de ondas concêntricas de luz dourada | Indicação clara e refinada do país ativo no mapa Leaflet, sem obstruir dados. |

---

## 🎨 2. Paleta de Cores Unificada (Variáveis CSS)

A paleta de cores de luxo foi projetada em duas vertentes: **Deep Mahogany (Tema Escuro)** e **Linen & Antique Gold (Tema Claro)**.

Abaixo estão as tabelas de especificação com os códigos de cores exatos propostos para inclusão nas variáveis do `:root` no `index.css`:

### 🌙 Deep Mahogany (Dark Theme)
```css
:root {
  /* Fundo e Superfícies */
  --c-bg: #080504;                       /* Carbon Mahogany: Mogno quase preto absoluto */
  --c-surface-base: rgba(18, 12, 10, 0.75); /* Smoked Amber Glass: Base dos painéis flutuantes */
  --c-surface-hover: rgba(28, 20, 16, 0.90);/* Rich Chestnut Glass: Estado focado/hover */
  
  /* Sistema de Vidro (Glassmorphic Elements) */
  --c-glass-bg: rgba(255, 255, 255, 0.03);  /* Vidro ultrafino */
  --c-glass-bg-hover: rgba(255, 255, 255, 0.07);
  --c-border: rgba(212, 175, 55, 0.18);     /* Soft Gold Foil Border: Linhas finas de latão */
  --c-border-hover: rgba(240, 207, 101, 0.40);/* Glowing Gold Border: Hover dinâmico */
  
  /* Tons Dourados Metálicos */
  --c-gold-solid: #d4af37;                  /* Ouro de 24k metálico */
  --c-gold-bright: #f0cf65;                 /* Champagne Gold: Brilho reflexivo superior */
  --c-gold-dark: #8c6a2b;                   /* Antique Bronze: Ouro envelhecido metálico */
  --gradient-accent: linear-gradient(135deg, #f0cf65 0%, #d4af37 50%, #8c6a2b 100%);
  --gradient-accent-hover: linear-gradient(135deg, #f7df8b 0%, #e5c158 50%, #a67f33 100%);
  
  /* Tipografia */
  --c-text-primary: #fbf9f6;                /* Alabaster Silk: Alta legibilidade */
  --c-text-muted: #bdae9e;                  /* Warm Parchment: Metadados e legendas */
  --c-text-dark: #120e0c;                   /* Contrabaixo para botões brilhantes */
  
  /* Efeitos de Iluminação (Backlight & Glow) */
  --c-orb-primary: rgba(212, 175, 55, 0.10);  /* Glow da orbe principal dourada */
  --c-orb-secondary: rgba(140, 106, 43, 0.03);/* Glow de transição bronze */
  --gradient-glow: 0 0 24px rgba(212, 175, 55, 0.25);
  --shadow-base: 0 12px 40px rgba(0, 0, 0, 0.5);
  --shadow-float: 0 28px 72px rgba(0, 0, 0, 0.7);
  --glass-blur: blur(20px);
}
```

### ☀️ Linen & Antique Gold (Light Theme)
```css
[data-theme='light'] {
  /* Fundo e Superfícies */
  --c-bg: #f5f2eb;                       /* Bleached Linen: Papel de linho antigo e macio */
  --c-surface-base: rgba(252, 251, 248, 0.85); /* Alabaster Cream Glass: Vidro claro */
  --c-surface-hover: rgba(246, 242, 233, 0.95);/* Creamy Linen Glass: Hover sutil */
  
  /* Sistema de Vidro (Glassmorphic Elements) */
  --c-glass-bg: rgba(0, 0, 0, 0.03);
  --c-glass-bg-hover: rgba(0, 0, 0, 0.06);
  --c-border: rgba(140, 106, 43, 0.14);     /* Antique Bronze Overlay */
  --c-border-hover: rgba(140, 106, 43, 0.32);
  
  /* Tons Dourados Metálicos */
  --c-gold-solid: #8c6a2b;                  /* Bronze queimado para contraste na luz */
  --c-gold-bright: #b88e40;                 /* Dark Amber */
  --c-gold-dark: #5e451b;                   /* Deep Sepia */
  --gradient-accent: linear-gradient(135deg, #2c221e 0%, #1c1412 100%); /* Mogno sólido para botões */
  --gradient-accent-hover: linear-gradient(135deg, #8c6a2b 0%, #8c6a2b 100%);
  
  /* Tipografia */
  --c-text-primary: #1c1412;                /* Dark Mahogany Ink: Legibilidade literária */
  --c-text-muted: #5e5149;                  /* Chestnut Smoke: Descrições */
  --c-text-dark: #fbf9f6;                   /* Texto claro em botões escuros */
  
  /* Efeitos de Iluminação (Backlight & Glow) */
  --c-orb-primary: rgba(140, 106, 43, 0.05);
  --c-orb-secondary: rgba(212, 175, 55, 0.02);
  --gradient-glow: 0 0 20px rgba(140, 106, 43, 0.12);
  --shadow-base: 0 12px 40px rgba(140, 106, 43, 0.06);
  --shadow-float: 0 28px 72px rgba(140, 106, 43, 0.10);
  --glass-blur: blur(20px);
}
```

---

## ✍️ 3. Tipografia Editorial Premium

Substituímos o contraste rígido da `'Playfair Display'` pela elegância fluida de **'Lora'** para títulos, mantendo a racionalidade moderna da **'Outfit'** para o ecossistema de UI e controles.

```css
/* Google Fonts Import */
@import url('https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400..700;1,400..700&family=Outfit:wght@300;400;500;600;700;800&display=swap');

:root {
  --f-heading: 'Lora', Georgia, serif;
  --f-body: 'Outfit', -apple-system, BlinkMacSystemFont, sans-serif;
}
```

### Regras de Escala Tipográfica Flutuante (Fluid Typography)
Adotamos a escala baseada em `clamp` para garantir legibilidade entre monitores ultra-wide de alta resolução e smartphones pequenos.

*   **Títulos de Seções Principais (`h1`)**:
    *   *Especificação*: `font-family: var(--f-heading); font-size: clamp(1.7rem, 3.2vw, 2.4rem); font-weight: 700; letter-spacing: -0.01em; line-height: 1.25;`
    *   *Uso*: Nome do App no cabeçalho e títulos proeminentes de livros em detalhe.
*   **Subtítulos e Cabeçalhos de Painel (`h3`, `.popup-name`)**:
    *   *Especificação*: `font-family: var(--f-heading); font-size: clamp(1.15rem, 2.2vw, 1.4rem); font-weight: 600; line-height: 1.3;`
    *   *Uso*: Título do painel de favoritos, títulos dentro do `BookCard` e títulos nos Popups de mapa.
*   **Parágrafos e Descrições de Obras (`body`, `.book-card-author`)**:
    *   *Especificação*: `font-family: var(--f-body); font-size: clamp(0.9rem, 1.8vw, 1rem); font-weight: 300; line-height: 1.6; letter-spacing: 0.1px;`
    *   *Uso*: Sinopse, autores, textos gerais de apoio.
*   **Micro-metadados e Etiquetas de Botões (`.book-card-lang`, `.meta-item-label`)**:
    *   *Especificação*: `font-family: var(--f-body); font-size: 0.75rem; font-weight: 600; letter-spacing: 1.2px; text-transform: uppercase;`
    *   *Uso*: Idiomas de publicação, botões de ação e cabeçalhos de tabela técnica.

---

## 🪟 4. Glassmorphism Elevado & Sistema de Camadas (Elevation)

A simulação de profundidade é criada empilhando placas de vidro com diferentes níveis de desfoque, sombreamento e overlays de ruído.

```
+-------------------------------------------------------+
|  Nível 4: Popups e Dropdowns (Blur 24px + Glow)       |
|    +-----------------------------------------------+  |
|    |  Nível 3: Cards & Menus (Blur 16px + Shadow)  |  |
|    |    +---------------------------------------+  |  |
|    |    |  Nível 2: Painéis (Blur 20px)         |  |  |
|    |    |    +-------------------------------+  |  |  |
|    |    |    |  Nível 1: Glow Orbs           |  |  |  |
|    |    |    +-------------------------------+  |  |  |
|    |    +---------------------------------------+  |  |
|    +-----------------------------------------------+  |
+-------------------------------------------------------+
|  Nível 0: Mapa Geográfico & Grid Técnico              |
+-------------------------------------------------------+
```

### Detalhamento da Textura Física do Vidro (Glass Noise & Backlight)
Para evitar que os painéis de vidro pareçam puramente vetoriais, propõe-se um acabamento tátil usando um **filtro de ruído fractal sutil** no overlay de cada painel:

1.  **Filtro de Ruído Físico (CSS Background)**:
    Aplica-se um gradiente de ruído SVG transparente sobre a placa de vidro em `:after` para simular uma textura fosca realística:
    ```css
    .glass-panel::after {
      content: "";
      position: absolute;
      inset: 0;
      pointer-events: none;
      z-index: 1;
      border-radius: inherit;
      opacity: 0.025; /* Densidade de jateamento do vidro */
      background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='glassNoise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23glassNoise)'/%3E%3C/svg%3E");
    }
    ```
2.  **Backlight Dourado Interno (Gradiente Radial)**:
    Um gradiente de luz dourada projeta-se sutilmente do topo de cada painel em `:before`:
    ```css
    .glass-panel::before {
      content: "";
      position: absolute;
      inset: 0;
      pointer-events: none;
      z-index: 0;
      border-radius: inherit;
      background: radial-gradient(circle at 50% 0%, rgba(212, 175, 55, 0.12) 0%, rgba(229, 169, 59, 0.03) 50%, transparent 85%);
      transition: opacity 0.5s ease;
    }
    ```

---

## 🛠️ 5. Especificação de Componentes Premium

### A. Bookshelf Cards (`.book-card`)
O card deve parecer uma prateleira ou moldura premium flutuando.

*   **Design de Bordas**: Em vez de bordas sólidas, propõe-se o uso de um efeito de borda "invisível" que se ilumina com o gradiente metálico `var(--gradient-accent)` somente ao hoverar ou focar.
*   **Efeito Foco/Hover**: O card eleva-se no eixo Y (`translateY(-4px)`), a sombra de fundo ganha um brilho dourado dinâmico (`var(--gradient-glow)`), e a imagem da capa do livro cresce ligeiramente em escala (`scale(1.05)`).
*   **Botão de Favoritos Flutuante (`.favorite-btn`)**:
    *   Embutido com desfoque de vidro (`backdrop-filter`) e borda dourada fina.
    *   No estado ativo, preenchimento com `var(--c-gold-solid)` com filtro `drop-shadow(0 0 4px rgba(212, 175, 55, 0.6))`.

```css
/* Especificação Visual Proposta para o BookCard */
.book-card-sota {
  display: flex;
  gap: 20px;
  padding: 18px 22px;
  background: var(--c-surface-base);
  backdrop-filter: var(--glass-blur);
  border: 1px solid var(--c-border);
  border-radius: var(--radius-lg);
  position: relative;
  overflow: hidden;
  transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.book-card-sota:hover {
  background: var(--c-surface-hover);
  transform: translateY(-4px) scale(1.015);
  border-color: var(--c-border-hover);
  box-shadow: var(--gradient-glow), var(--shadow-base);
}
```

---

### B. Sidebar Panel & Tab Navigation (`.sidebar-floating`)
O painel de navegação esquerdo atua como a âncora visual da aplicação.

*   **Layout**: `border-radius: var(--radius-xl)` com cantos arredondados orgânicos (apenas no desktop). No mobile, faz a transição para encostar na base, com `border-radius: var(--radius-xl) var(--radius-xl) 0 0`.
*   **Abas de Navegação (`.tab-btn`)**:
    *   Estilo minimalista de abas de arquivo clássicas.
    *   Ativa: Ouro metálico (`var(--c-gold-solid)`), borda inferior dourada sólida e um sombreamento de texto sutil (`text-shadow: 0 0 10px rgba(212, 175, 55, 0.35)`).
    *   Inativa: Cor de texto atenuada (`var(--c-text-muted)`). Transiciona com opacidade linear suave no hover (`rgba(255,255,255, 0.03)` de fundo).

```css
/* Tab Styling Proposta */
.tab-btn-sota {
  flex: 1;
  background: transparent;
  border: none;
  border-bottom: 2px solid transparent;
  color: var(--c-text-muted);
  font-family: var(--f-body);
  font-weight: 600;
  padding: 16px 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
}

.tab-btn-sota.active {
  color: var(--c-gold-solid);
  border-bottom-color: var(--c-gold-solid);
  background: rgba(212, 175, 55, 0.04);
  text-shadow: 0 0 12px rgba(212, 175, 55, 0.3);
}
```

---

### C. Bottom Sliding Deck (`.bottom-floating-panel`)
Este painel surge horizontalmente na parte inferior exibindo os países mapeados.

*   **Posicionamento**: No desktop, fica flutuando a `32px` da margem esquerda do painel e `32px` da borda do navegador.
*   **Rolagem Horizontal**: Itens de países deslizam em scroll horizontal suave. Cada item de país segue o padrão de botão com borda jateada e fundo de vidro dourado translúcido.
*   **Hover**: Aumenta o tamanho do card de país sutilmente e ilumina a borda com gradiente metálico.

---

### D. Floating Zoom & Target Controls (`.custom-map-controls`)
Substituição dos botões nativos e crus do Leaflet por uma central de navegação flutuante premium.

*   **Estilo**: Um grupo coeso de botões circulares ou retangulares com cantos arredondados de `var(--radius-md)`.
*   **Design do Botão de Centralizar (Reset Zoom)**:
    *   Ícone de mira cartográfica que, no hover, rotaciona `90deg` em transição elástica.
    *   As linhas da mira (`.icon-line`) se expandem no hover e o ponto central (`.icon-center`) preenche-se em dourado vivo.

```css
/* Botão Customizado de Reset Zoom */
.map-control-btn-sota {
  background: var(--c-surface-base) !important;
  backdrop-filter: var(--glass-blur);
  border: 1px solid var(--c-border);
  border-radius: var(--radius-md);
  color: var(--c-text-primary);
  padding: 12px 20px;
  font-family: var(--f-body);
  font-weight: 600;
  letter-spacing: 1px;
  text-transform: uppercase;
  cursor: pointer;
  box-shadow: var(--shadow-base);
  transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.map-control-btn-sota:hover {
  border-color: var(--c-border-hover);
  color: var(--c-gold-bright);
  transform: translateY(-3px);
  box-shadow: var(--gradient-glow), var(--shadow-float);
}
```

---

### E. SearchBar & Suggestions Dropdown (`.search-bar`)
O campo de busca deve possuir interações suaves de foco e transições de drop-down.

*   **Foco no Campo de Entrada (`input:focus`)**:
    *   Suaviza a cor de fundo para uma opacidade um pouco maior (`var(--c-input-focus-bg)`).
    *   A borda se expande para `var(--c-gold-solid)` e emite um brilho perimetral sutil (`var(--gradient-glow)`).
*   **Menu de Sugestões (`.suggestions-dropdown`)**:
    *   Aparece deslizando do topo com uma animação baseada em escala 3D (`transform-origin: top center;`).
    *   No hover do item (`.suggestion-item:hover`), a borda lateral esquerda ganha um friso dourado metálico de `3px` e o preenchimento de fundo transiciona para um gradiente sutil.

```css
/* Sugestões de Pesquisa SOTA */
.suggestions-dropdown-sota {
  background: var(--c-surface-base);
  backdrop-filter: blur(28px) saturate(185%);
  border: 1px solid var(--c-border-hover);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-float), var(--gradient-glow);
  padding: 10px 0;
  animation: slideDown3D 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes slideDown3D {
  from {
    opacity: 0;
    transform: translateY(-12px) scaleY(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scaleY(1);
  }
}
```

---

## 🌐 6. Pins do Mapa Customizados (Leaflet DivIcon)

Para o mapa Leaflet, os pins padrão do navegador devem ser desativados. Propõe-se o uso de `L.divIcon` com anéis de luz dinâmicos:

*   **Composição do Pin**: Um invólucro circular contendo a imagem da bandeira redonda ou retangular de cantos suavizados (`border-radius: 4px`), envolta em anéis pulsantes.
*   **Anel Pulsante Inativo**: Emite um pulso de luz suave a cada `2.2s` para chamar a atenção de forma elegante.
*   **Anel Pulsante Ativo (País Selecionado)**:
    *   Ativa 3 anéis concêntricos (`.ring-1`, `.ring-2`, `.ring-3`) com atrasos escalonados de animação (`0s`, `0.8s`, `1.6s`).
    *   O diâmetro do pulso expande até `2.4x` o tamanho do pin original, esmaecendo gradualmente de opacidade `1` a `0`.

```css
/* Animação dos Anéis de Pulso Dourados */
@keyframes marker-pulse-gold-sota {
  0% {
    transform: scale(0.95);
    opacity: 1;
    border-width: 2px;
  }
  50% {
    opacity: 0.45;
  }
  100% {
    transform: scale(2.5);
    opacity: 0;
    border-width: 1px;
  }
}

.custom-flag-marker-container.is-active .pulse-ring-sota {
  animation: marker-pulse-gold-sota 2.4s infinite cubic-bezier(0.16, 1, 0.3, 1);
  border-color: var(--c-gold-bright);
  box-shadow: 0 0 16px rgba(240, 207, 101, 0.7);
}
```

---

## 📅 7. Diretrizes de Micro-Interações & Animações

Toda transição dentro do sistema de design deve seguir a curva de luxo **Cubic Bezier de desaceleração elástica**, evitando acelerações lineares mecânicas:

*   **Curva de Transição Principal (Luxury Ease Out)**:
    *   `transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);`
    *   *Uso*: Hovers de cards, transições de abas, abertura de painéis e expansões de inputs.
*   **Animação das Orbes de Luz (`glow-orb`)**:
    *   Movimento de flutuação sinusoidal lento (`20s` a `25s` de duração) para dar a sensação de que a luz está viva e se difunde de forma orgânica sob os painéis de vidro.
*   **Efeito Hover em Botões de Ação**:
    *   Um leve deslocamento para cima (`translateY(-2px)`) combinado com um aumento da sombra e o clareamento do gradiente interno.

> [!NOTE]
> Todas as animações do sistema de design devem respeitar a preferência do usuário do sistema operacional por redução de movimento (`@media (prefers-reduced-motion: reduce)`), desativando ou simplificando as animações de orbe e pulso do mapa para transições simples de opacidade.

---
### 🛠️ Guia de Aplicação da Especificação
Este documento de especificação deve ser usado como guia de referência pelos desenvolvedores para atualizar os arquivos `src/index.css`, `src/App.css` e os arquivos CSS correspondentes de cada componente. As variáveis CSS foram estruturadas para suportar substituição imediata, preservando a lógica de tema escuro/claro nativa da aplicação.
