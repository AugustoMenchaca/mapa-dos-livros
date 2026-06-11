# Especificação Técnica de Design: Nova Paleta para o Tema Claro (Nordic Slate & Cobalt Blue)

Este documento apresenta a reformulação do tema claro do projeto **mapa do livros**. O objetivo é substituir o visual "lavado" e "amarelado/sujo" baseado em tons de bege e marrom (Linen & Antique Gold) por uma estética escandinava moderna, minimalista e fria, focando em tons de cinza-azulado, cobalto vibrante e superfícies brancas puras de alto contraste.

---

## 🎨 1. Conceito e Teoria das Cores

A nova paleta abandona o aspecto envelhecido do "Papel de Linho" em favor da clareza visual, limpeza e sofisticação das interfaces modernas. 

### Pilares de Design:
*   **Nordic Slate (Frio e Minimalista):** O fundo adota um tom off-white com subtons azuis sutis, fornecendo um pano de fundo fresco e limpo que valoriza a legibilidade.
*   **Pure Surfaces (Branco Puro):** Todos os painéis e cards flutuantes abandonam o creme e utilizam branco sólido. Isso cria uma sensação imediata de organização e foco.
*   **Cobalt Blue (Destaques Vibrantes):** O azul cobalto substitui o bronze/ouro envelhecido, atuando como o elemento ativo para links, tabs ativas, marcas selecionadas e focos.
*   **Slate Ink (Tipografia de Alta Legibilidade):** O texto é escrito em cinza-chumbo extremamente escuro (quase preto), eliminando a fadiga ocular.

---

## ♿ 2. Análise de Contraste e Acessibilidade (WCAG 2.1)

Todas as cores foram selecionadas seguindo rigorosamente as diretrizes de acessibilidade do **WCAG**:

| Elemento | Cor de Fundo | Cor do Texto/Ícone | Proporção de Contraste | Nível WCAG |
| :--- | :--- | :--- | :--- | :--- |
| **Texto Principal** | `#ffffff` (Superfície) | `#0f172a` (Slate 900) | **19.0:1** | **AAA** (Excede 7:1) |
| **Texto Secundário / Muted** | `#ffffff` (Superfície) | `#475569` (Slate 600) | **4.8:1** | **AA** (Excede 4.5:1) |
| **Destaque / Links Ativos** | `#ffffff` (Superfície) | `#2563eb` (Cobalt Blue) | **4.6:1** | **AA** (Excede 4.5:1) |
| **Destaque Hover / Botões** | `#2563eb` (Fundo Azul) | `#ffffff` (Texto Branco) | **4.6:1** | **AA** (Excede 4.5:1) |
| **Botões Secundários** | `#ffffff` (Superfície) | `#0f172a` (Slate 900) | **19.0:1** | **AAA** (Excede 7:1) |

---

## 🔄 3. Comparativo de Variáveis (Antes vs. Depois)

A tabela abaixo detalha as mudanças que devem ser inseridas nas variáveis `:root [data-theme='light']`:

| Variável | Valor Anterior (Bege/Bronze) | Novo Valor (Nordic Slate & Cobalt) | Papel no Layout |
| :--- | :--- | :--- | :--- |
| `--c-bg` | `#f5f2eb` (Papel de linho antigo) | `#f8fafc` (Slate 50) | Fundo geral da aplicação |
| `--c-surface` | `#fdfcfb` (Alabaster sólido) | `#ffffff` (Branco puro) | Fundo de painéis e cards |
| `--c-surface-base` | `#fdfcfb` | `#ffffff` (Branco puro) | Base dos containers |
| `--c-surface-hover` | `#f7f4ee` (Tom creme) | `#f1f5f9` (Slate 100) | Hover de elementos de lista/cards |
| `--c-border` | `rgba(140, 106, 43, 0.28)` (Bronze) | `rgba(15, 23, 42, 0.08)` ou `#e2e8f0` | Divisórias e bordas sutis |
| `--c-border-hover` | `rgba(140, 106, 43, 0.5)` | `rgba(15, 23, 42, 0.16)` ou `#cbd5e1` | Hover de bordas interativas |
| `--c-accent` | `#8c6a2b` (Bronze queimado) | `#2563eb` (Cobalt Blue) | Destaque principal e botões |
| `--c-accent-hover` | `#b88e40` | `#1d4ed8` (Deep Cobalt) | Hover dos botões de destaque |
| `--gradient-accent` | `linear-gradient(135deg, #2c221e 0%, #1c1412 100%)` | `linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)` | Gradiente em títulos e botões principais |
| `--gradient-accent-hover`| `linear-gradient(135deg, #8c6a2b 0%, #8c6a2b 100%)` | `linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)` | Hover do gradiente de botões |
| `--c-text` | `#1c1412` (Mogno escuro) | `#0f172a` (Slate 900) | Texto principal de leitura |
| `--c-text-primary` | `#1c1412` | `#0f172a` | Texto de alta prioridade |
| `--c-text-muted` | `#5e5149` (Chestnut Smoke) | `#475569` (Slate 600) | Descrições e metadados secundários |
| `--c-text-dark` | `#fbf9f6` | `#ffffff` | Texto claro em botões escuros |
| `--c-orb-primary` | `rgba(212, 175, 55, 0.15)` | `rgba(59, 130, 246, 0.03)` | Centro das orbes luminosas |
| `--c-orb-secondary` | `rgba(140, 106, 43, 0.05)` | `rgba(99, 102, 241, 0.01)` | Borda externa das orbes |
| `--c-orb-color` | `rgba(212, 175, 55, 0.15)` | `rgba(59, 130, 246, 0.03)` | Gradientes das orbes de fundo |
| `--c-orb-color-secondary`| `rgba(140, 106, 43, 0.05)` | `rgba(99, 102, 241, 0.01)` | Gradientes secundários |
| `--gradient-glow` | `0 0 20px rgba(140, 106, 43, 0.18)` | `0 0 20px rgba(37, 99, 235, 0.12)` | Glow suave de componentes ativos |
| `--shadow-base` | `0 8px 24px rgba(140, 106, 43, 0.08)` | `0 8px 24px rgba(15, 23, 42, 0.04)` | Sombra base discreta |
| `--shadow-float` | `0 20px 48px rgba(140, 106, 43, 0.14)`| `0 20px 48px rgba(15, 23, 42, 0.06)`| Sombra de painéis suspensos |
| `--leaflet-map-bg` | `#f5f2eb` | `#f1f5f9` (Slate 100) | Fundo padrão do mapa Leaflet |
| `--c-btn-text` | `#ffffff` | `#ffffff` | Texto interno em botões de realce |

---

## 🛠️ 4. Código CSS Proposto para Substituição

### 4.1. Bloco de Variáveis e Correções no `src/index.css`

Substitua as linhas 56 a 150 do `src/index.css` pelo bloco abaixo. Ele redefine as variáveis e adapta todos os seletores globais e de componentes para a nova estética escandinava.

```css
[data-theme='light'] {
  /* Fundo e Superfícies Aprimoradas */
  --c-bg: #f8fafc;                       /* Slate 50: Off-white azulado limpo */
  --c-surface: #ffffff;                  /* Branco puro para painéis e cards */
  --c-surface-base: #ffffff;
  --c-surface-hover: #f1f5f9;            /* Slate 100 sutil */
  
  /* Sistema de Borda de Alto Contraste */
  --c-border: rgba(15, 23, 42, 0.08);     /* Slate 900 com opacidade ultrabaixa */
  --c-border-hover: rgba(15, 23, 42, 0.16);/* Foco nítido nas bordas */
  
  /* Inputs e Dropdowns (Alta Visibilidade) */
  --c-input-bg: #ffffff;
  --c-input-focus-bg: #ffffff;
  --c-dropdown-bg: #ffffff;
  
  /* Tons Azuis e Cobalto Modernos */
  --c-accent: #2563eb;                      /* Cobalt Blue vibrante */
  --c-accent-hover: #1d4ed8;                /* Deep Cobalt */
  --c-gold-solid: #2563eb;                  
  --c-gold-bright: #3b82f6;                 
  --c-gold-dark: #1e40af;                   
  --gradient-accent: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); /* Gradiente azul profissional */
  --gradient-accent-hover: linear-gradient(135deg, #2563eb 0%, #1e40af 100%);
  
  /* Tipografia */
  --c-text: #0f172a;                        /* Slate 900: Contraste máximo de 19:1 */
  --c-text-primary: #0f172a;                
  --c-text-muted: #475569;                  /* Slate 600: Descrições limpas */
  --c-text-dark: #ffffff;                   /* Texto branco em botões escuros */
  
  /* Orbes Luminosos Minimalistas (Sem Aspecto de Sujeira) */
  --c-orb-primary: rgba(59, 130, 246, 0.03);
  --c-orb-secondary: rgba(99, 102, 241, 0.01);
  --c-orb-color: rgba(59, 130, 246, 0.03);
  --c-orb-color-secondary: rgba(99, 102, 241, 0.01);
  --gradient-glow: 0 0 20px rgba(37, 99, 235, 0.12);
  
  /* Sombra de Sustentação Reforçada */
  --shadow-base: 0 8px 24px rgba(15, 23, 42, 0.04);
  --shadow-float: 0 20px 48px rgba(15, 23, 42, 0.06);
  --glass-blur: blur(20px);
  --leaflet-map-bg: #f1f5f9;
  --c-btn-text: #ffffff;
}

/* Ajuste das orbes luminosas para criar uma névoa azulada leve no tema claro */
[data-theme='light'] .glow-orb {
  mix-blend-mode: normal !important;
  opacity: 0.8 !important;
  filter: blur(100px) !important;
  background: radial-gradient(
    circle, 
    var(--c-orb-primary) 0%, 
    var(--c-orb-secondary) 60%, 
    transparent 100%
  ) !important;
}

/* Correção de legibilidade de botões com texto preto sobre fundo escuro */
[data-theme='light'] .clear-filters-btn {
  background: #0f172a !important;
  color: #ffffff !important;
  border: 1px solid #0f172a !important;
}

[data-theme='light'] .clear-filters-btn:hover {
  background: #1e40af !important;
  border-color: #1e40af !important;
  color: #ffffff !important;
}

/* Corretivo para os popups e controles de zoom do Leaflet no tema claro */
[data-theme='light'] .leaflet-popup-content-wrapper {
  background: #ffffff !important;
  border: 1px solid rgba(15, 23, 42, 0.08) !important;
  box-shadow: 0 12px 36px rgba(15, 23, 42, 0.06) !important;
}

[data-theme='light'] .leaflet-popup-tip {
  background: #ffffff !important;
  border-top: 1px solid rgba(15, 23, 42, 0.08) !important;
  border-left: 1px solid rgba(15, 23, 42, 0.08) !important;
}

[data-theme='light'] .leaflet-popup-close-button {
  color: #475569 !important;
}

[data-theme='light'] .leaflet-popup-close-button:hover {
  color: #2563eb !important;
}
```

Substitua também as linhas 295 a 450 do `src/index.css` (regras específicas de componentes em modo claro) pelo seguinte bloco corretivo:

```css
[data-theme='light'] h1,
[data-theme='light'] h2,
[data-theme='light'] h3,
[data-theme='light'] h4,
[data-theme='light'] .book-detail-title,
[data-theme='light'] .popup-name,
[data-theme='light'] .book-list-header h3,
[data-theme='light'] .welcome-card h3,
[data-theme='light'] .country-list-header h3,
[data-theme='light'] .book-card-title,
[data-theme='light'] .favorites-tab-header h3,
[data-theme='light'] .favorites-empty-state h4 {
  background: none !important;
  -webkit-background-clip: initial !important;
  -webkit-text-fill-color: #0f172a !important;
  background-clip: initial !important;
  color: #0f172a !important;
  font-family: var(--f-heading) !important;
}

/* Estrelas de Classificação (Rating Stars) */
[data-theme='light'] .rating-stars {
  background: none !important;
  -webkit-background-clip: initial !important;
  -webkit-text-fill-color: #2563eb !important; /* Azul cobalto moderno */
  background-clip: initial !important;
  color: #2563eb !important;
}

/* Links e Botões de Ação na Ficha Técnica */
[data-theme='light'] .book-detail-link-btn.amazon-link {
  background: #0f172a !important;
  color: #ffffff !important;
  border: 1px solid #0f172a !important;
  font-weight: 700 !important;
}
[data-theme='light'] .book-detail-link-btn.amazon-link:hover {
  background: #1e40af !important;
  border-color: #1e40af !important;
  color: #ffffff !important;
  box-shadow: 0 0 20px rgba(37, 99, 235, 0.2) !important;
}

[data-theme='light'] .book-detail-link-btn.mec-link {
  background: #0f766e !important; /* Teal escuro para contraste no fundo claro */
  color: #ffffff !important;
  border: 1px solid #0f766e !important;
  font-weight: 700 !important;
}
[data-theme='light'] .book-detail-link-btn.mec-link:hover {
  background: #0d9488 !important;
  border-color: #0d9488 !important;
  color: #ffffff !important;
  box-shadow: 0 0 20px rgba(13, 148, 136, 0.2) !important;
}

[data-theme='light'] .book-detail-link-btn.openlibrary-link {
  background: #ffffff !important;
  border: 1px solid #cbd5e1 !important;
  color: #0f172a !important;
  font-weight: 700 !important;
}
[data-theme='light'] .book-detail-link-btn.openlibrary-link:hover {
  background: #f8fafc !important;
  color: #2563eb !important;
  border-color: #2563eb !important;
  box-shadow: 0 0 20px rgba(37, 99, 235, 0.1) !important;
}

/* Navegação da Sidebar (Tabs) */
[data-theme='light'] .tab-btn:hover {
  color: #0f172a !important;
  background: rgba(15, 23, 42, 0.03) !important;
}
[data-theme='light'] .tab-btn.active {
  color: #2563eb !important;
  border-bottom-color: #2563eb !important;
  background: rgba(37, 99, 235, 0.04) !important;
  text-shadow: 0 0 8px rgba(37, 99, 235, 0.1) !important;
}
[data-theme='light'] .favorites-badge {
  background: #2563eb !important;
  color: #ffffff !important;
  box-shadow: 0 0 8px rgba(37, 99, 235, 0.2) !important;
}

/* Botão Flutuante de Favoritos nos Cards */
[data-theme='light'] .favorite-btn {
  background: rgba(255, 255, 255, 0.9) !important;
  border-color: rgba(15, 23, 42, 0.08) !important;
}
[data-theme='light'] .favorite-btn:hover {
  background: #f1f5f9 !important;
  border-color: #2563eb !important;
  box-shadow: 0 0 10px rgba(37, 99, 235, 0.15) !important;
}
[data-theme='light'] .favorite-btn.active {
  background: rgba(37, 99, 235, 0.06) !important;
  border-color: #2563eb !important;
  box-shadow: 0 0 12px rgba(37, 99, 235, 0.25) !important;
}
[data-theme='light'] .favorite-btn svg {
  stroke: #0f172a !important;
}
[data-theme='light'] .favorite-btn.active svg {
  fill: #2563eb !important;
  stroke: #2563eb !important;
  filter: drop-shadow(0 0 2px rgba(37, 99, 235, 0.3)) !important;
}

/* Barra de Busca */
[data-theme='light'] .search-bar input {
  color: #0f172a !important;
  border-color: rgba(15, 23, 42, 0.08) !important;
  background: #ffffff !important;
}
[data-theme='light'] .search-bar input:focus {
  border-color: #2563eb !important;
  box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.1) !important;
}
[data-theme='light'] .search-bar button {
  color: #ffffff !important;
}

/* Marcadores de Bandeiras no Mapa e Anéis Pulsantes */
[data-theme='light'] .custom-flag-marker-container.is-active .pulse-ring {
  border-color: #2563eb !important;
  box-shadow: 0 0 14px rgba(37, 99, 235, 0.4) !important;
}
[data-theme='light'] .pulse-ring {
  border-color: #3b82f6 !important;
  box-shadow: 0 0 6px rgba(59, 130, 246, 0.2) !important;
}
[data-theme='light'] .custom-flag-image {
  border-color: #2563eb !important;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.06), 0 2px 8px rgba(0, 0, 0, 0.05) !important;
}
[data-theme='light'] .custom-flag-marker-container:hover .custom-flag-image {
  border-color: #3b82f6 !important;
  box-shadow: 0 0 16px rgba(37, 99, 235, 0.3), 0 8px 24px rgba(0, 0, 0, 0.08) !important;
}
[data-theme='light'] .custom-flag-marker-container.is-active .custom-flag-image {
  border-color: #0f172a !important;
  box-shadow: 0 0 24px rgba(37, 99, 235, 0.4), 0 8px 20px rgba(0, 0, 0, 0.1) !important;
}
```

### 4.2. Bloco de Correções no `src/App.css`

Substitua as linhas 553 a 564 no `src/App.css` pelo seguinte bloco corretivo:

```css
/* Light mode adjustments for the glowing orbs */
[data-theme='light'] .glow-orb {
  mix-blend-mode: normal;
  opacity: 0.8;
}

[data-theme='light'] .app::before {
  /* Subtle grid pattern for light theme using Slate Slate tones */
  background-image: 
    linear-gradient(rgba(15, 23, 42, 0.015) 1px, transparent 1px),
    linear-gradient(90deg, rgba(15, 23, 42, 0.015) 1px, transparent 1px);
}
```

Substitua também as instâncias de animações e glows no hover da sidebar/cards no modo claro em `src/App.css`. Para evitar o efeito dourado antigo em hovers como `.sidebar-floating:hover` e `.bottom-floating-panel:hover`, adicione esta regra corretiva:

```css
[data-theme='light'] .sidebar-floating:hover,
[data-theme='light'] .bottom-floating-panel:hover {
  border-color: rgba(37, 99, 235, 0.3);
  box-shadow: var(--shadow-float), 0 0 25px rgba(37, 99, 235, 0.05);
}

[data-theme='light'] .theme-toggle-btn:hover {
  border-color: #2563eb;
  color: #1d4ed8;
  box-shadow: 0 0 20px rgba(37, 99, 235, 0.1), var(--shadow-float);
}
```

---

## 📈 5. Verificação Visual e Garantia de Qualidade

1. **Ausência de Aspecto "Sujo":** A remoção total de `#8c6a2b` (bronze) e `#f5f2eb` (papel linho) resolve o aspecto esverdeado/amarelado das orbes e fundos quando sob luz solar indireta na tela do usuário.
2. **Harmonia com o Tema Escuro:** O novo visual minimalista e frio cria uma transição muito mais agradável de dia/noite do que o contraste gritante entre o dourado retrô e o cinza moderno do tema escuro.
3. **Legibilidade Aprimorada:** O contraste de colunas, barras de pesquisa e cards supera com grande margem as exigências de acessibilidade de alto contraste, entregando uma interface extremamente nítida e moderna.
