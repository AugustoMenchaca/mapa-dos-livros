# 📘 Plano de Implementação — Mapa do Livros

> **Objetivo:** Desenvolver uma aplicação web em **React + Vite** que permite pesquisar livros e visualizar, em um mapa interativo, os países relacionados ao idioma da obra selecionada.

---

## 1. Visão Geral do Projeto

| Item | Detalhe |
|---|---|
| **Framework** | React 18+ com Vite |
| **Linguagem** | JavaScript (JSX) |
| **Estilização** | CSS Vanilla (arquivos `.css` por componente) |
| **Mapa** | React Leaflet + Leaflet |
| **API de Livros** | Open Library API |
| **API de Países** | REST Countries API |
| **Gerenciador de Pacotes** | npm |

---

## 2. Dependências do Projeto

### Produção
```json
{
  "react": "^18.x",
  "react-dom": "^18.x",
  "react-leaflet": "^4.x",
  "leaflet": "^1.9.x"
}
```

### Desenvolvimento
```json
{
  "@vitejs/plugin-react": "^4.x",
  "vite": "^5.x"
}
```

> [!IMPORTANT]
> O CSS do Leaflet (`leaflet/dist/leaflet.css`) DEVE ser importado no `main.jsx` ou no componente do mapa, caso contrário o mapa não renderiza corretamente.

---

## 3. APIs — Contratos e Endpoints

### 3.1 Open Library API (Busca de Livros)

- **Endpoint:** `https://openlibrary.org/search.json?q={titulo}&limit=10`
- **Método:** GET
- **Sem autenticação**
- **Campos relevantes do response (`docs[]`):**

| Campo | Tipo | Descrição |
|---|---|---|
| `title` | string | Título do livro |
| `author_name` | string[] | Lista de autores |
| `first_publish_year` | number | Ano da primeira publicação |
| `language` | string[] | Lista de códigos ISO 639-1/639-2 do idioma (ex: `["eng"]`, `["por"]`, `["spa"]`) |
| `cover_i` | number | ID da capa (para montar a URL da imagem) |

- **URL da capa:** `https://covers.openlibrary.org/b/id/{cover_i}-L.jpg`
- **Se `cover_i` não existir:** exibir placeholder.

### 3.2 REST Countries API (Países por Idioma)

- **Endpoint:** `https://restcountries.com/v3.1/lang/{nome_do_idioma}`
  - Exemplo: `https://restcountries.com/v3.1/lang/portuguese`
- **Método:** GET
- **Sem autenticação**
- **Campos relevantes do response (array de objetos):**

| Campo | Tipo | Descrição |
|---|---|---|
| `name.common` | string | Nome comum do país |
| `flags.svg` | string | URL da bandeira SVG |
| `latlng` | number[2] | `[latitude, longitude]` do centro do país |
| `population` | number | População |
| `region` | string | Continente/Região |

### 3.3 Mapeamento de Código ISO → Nome do Idioma

A Open Library retorna códigos como `"eng"`, `"por"`, `"spa"`. A REST Countries espera o **nome por extenso** em inglês.

**Criar um dicionário de mapeamento** (`src/utils/languageMap.js`):

```javascript
const languageMap = {
  eng: "english",
  por: "portuguese",
  spa: "spanish",
  fre: "french",
  fra: "french",
  ger: "german",
  deu: "german",
  ita: "italian",
  rus: "russian",
  chi: "chinese",
  zho: "chinese",
  jpn: "japanese",
  ara: "arabic",
  hin: "hindi",
  kor: "korean",
  dut: "dutch",
  nld: "dutch",
  swe: "swedish",
  pol: "polish",
  tur: "turkish",
  vie: "vietnamese",
  tha: "thai",
  heb: "hebrew",
  gre: "greek",
  ell: "greek",
  dan: "danish",
  fin: "finnish",
  nor: "norwegian",
  cze: "czech",
  ces: "czech",
  rum: "romanian",
  ron: "romanian",
  hun: "hungarian",
  cat: "catalan",
  ukr: "ukrainian",
  ind: "indonesian",
  may: "malay",
  msa: "malay",
  per: "persian",
  fas: "persian",
  lat: "latin",
  mul: "multiple languages",
  und: "undefined",
};

export default languageMap;
```

---

## 4. Arquitetura de Componentes

```
src/
├── main.jsx                  # Entry point (importa Leaflet CSS aqui)
├── App.jsx                   # Componente raiz, gerencia estado global
├── App.css                   # Estilos globais e layout
├── index.css                 # Reset CSS e variáveis de design
├── components/
│   ├── SearchBar/
│   │   ├── SearchBar.jsx     # Input de busca + botão
│   │   └── SearchBar.css
│   ├── BookList/
│   │   ├── BookList.jsx      # Lista de resultados de busca
│   │   └── BookList.css
│   ├── BookCard/
│   │   ├── BookCard.jsx      # Card individual de um livro (na lista)
│   │   └── BookCard.css
│   ├── BookDetail/
│   │   ├── BookDetail.jsx    # Painel com detalhes do livro selecionado
│   │   └── BookDetail.css
│   ├── MapView/
│   │   ├── MapView.jsx       # Mapa Leaflet com marcadores dos países
│   │   └── MapView.css
│   ├── CountryList/
│   │   ├── CountryList.jsx   # Lista lateral dos países encontrados
│   │   └── CountryList.css
│   └── ErrorMessage/
│       ├── ErrorMessage.jsx  # Componente genérico de erro/feedback
│       └── ErrorMessage.css
└── utils/
    ├── languageMap.js        # Dicionário ISO → nome do idioma
    └── api.js                # Funções de fetch encapsuladas
```

---

## 5. Fluxo da Aplicação (State Machine)

```mermaid
stateDiagram-v2
    [*] --> IDLE
    IDLE --> SEARCHING : Usuário digita e clica Buscar
    SEARCHING --> RESULTS : Livros encontrados
    SEARCHING --> SEARCH_ERROR : Falha na API / 0 resultados
    SEARCH_ERROR --> SEARCHING : Nova busca
    RESULTS --> BOOK_SELECTED : Clica em um livro
    RESULTS --> SEARCHING : Nova busca
    BOOK_SELECTED --> LOADING_COUNTRIES : Livro tem idioma
    BOOK_SELECTED --> NO_LANGUAGE : Livro sem idioma
    LOADING_COUNTRIES --> MAP_LOADED : Países encontrados
    LOADING_COUNTRIES --> NO_COUNTRIES : 0 países / erro
    MAP_LOADED --> BOOK_SELECTED : Seleciona outro livro
    MAP_LOADED --> SEARCHING : Nova busca
```

### Estados do App (`App.jsx`)

```javascript
const [query, setQuery] = useState("");                // Texto da busca
const [books, setBooks] = useState([]);                // Resultados da busca
const [selectedBook, setSelectedBook] = useState(null); // Livro selecionado
const [countries, setCountries] = useState([]);        // Países do idioma
const [loading, setLoading] = useState(false);         // Loading da busca de livros
const [loadingCountries, setLoadingCountries] = useState(false); // Loading dos países
const [error, setError] = useState(null);              // Mensagem de erro genérica
```

---

## 6. Implementação — Passo a Passo

### Passo 1: Inicialização do Projeto
```bash
npx -y create-vite@latest ./ --template react
npm install
npm install react-leaflet leaflet
```

### Passo 2: Configurar o CSS Global (`index.css`)
- Definir variáveis CSS (cores, fontes, espaçamentos).
- Importar fonte do Google Fonts (ex: `Inter` ou `Outfit`).
- Reset básico (`*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }`).
- Tema escuro como padrão com cores vibrantes (gradientes, glassmorphism).

### Passo 3: Criar `utils/languageMap.js`
- Exportar o dicionário de mapeamento ISO → nome do idioma (seção 3.3).

### Passo 4: Criar `utils/api.js`
Duas funções:

```javascript
// Busca livros por título
export async function searchBooks(query) {
  const res = await fetch(
    `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=10`
  );
  if (!res.ok) throw new Error("Erro ao buscar livros");
  const data = await res.json();
  return data.docs;
}

// Busca países por nome do idioma
export async function fetchCountriesByLanguage(languageName) {
  const res = await fetch(
    `https://restcountries.com/v3.1/lang/${encodeURIComponent(languageName)}`
  );
  if (!res.ok) throw new Error("Nenhum país encontrado para este idioma");
  return await res.json();
}
```

### Passo 5: Criar Componente `SearchBar`
- Input controlado com `value` e `onChange`.
- Botão "Buscar" que dispara `onSearch(query)`.
- Suportar `Enter` para buscar.
- Mostrar estado de loading (spinner ou texto).

### Passo 6: Criar Componente `BookCard`
- Exibir: capa (thumbnail), título, autor(es), ano.
- `onClick` → seleciona o livro.
- Indicar visualmente o card selecionado.

### Passo 7: Criar Componente `BookList`
- Recebe `books[]` e `onSelectBook`.
- Renderiza uma lista de `BookCard`.
- Se `books` estiver vazio e já houve busca, mostrar "Nenhum resultado encontrado".

### Passo 8: Criar Componente `BookDetail`
- Exibir informações completas do livro selecionado:
  - Capa (tamanho grande) ou placeholder.
  - Título.
  - Autor(es) (join com vírgula).
  - Ano de publicação.
  - Idioma (traduzido para nome legível via `languageMap`).
- Se não houver idioma (`!book.language || book.language.length === 0`):
  - Exibir mensagem: "Idioma não informado para esta obra".

### Passo 9: Criar Componente `MapView`
- Usar `<MapContainer>`, `<TileLayer>`, `<Marker>`, `<Popup>` do React Leaflet.
- **Tile Layer:** `https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png`
- Recebe `countries[]` como prop.
- Para cada país, renderizar um `<Marker>` na posição `[latlng[0], latlng[1]]` com `<Popup>` mostrando nome e bandeira.
- **Centro inicial do mapa:** `[20, 0]` com zoom `2`.
- Quando novos países chegarem, ajustar o bounds do mapa para englobar todos os marcadores (`map.fitBounds()`).

> [!WARNING]
> **FIX obrigatório do ícone do Leaflet no Vite:**
> O Leaflet tem um bug conhecido com bundlers modernos onde os ícones dos marcadores não aparecem. Resolver no `main.jsx`:
> ```javascript
> import L from 'leaflet';
> import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
> import markerIcon from 'leaflet/dist/images/marker-icon.png';
> import markerShadow from 'leaflet/dist/images/marker-shadow.png';
>
> delete L.Icon.Default.prototype._getIconUrl;
> L.Icon.Default.mergeOptions({
>   iconRetinaUrl: markerIcon2x,
>   iconUrl: markerIcon,
>   shadowUrl: markerShadow,
> });
> ```

### Passo 10: Criar Componente `CountryList`
- Lista lateral mostrando os países encontrados.
- Exibir: bandeira (emoji ou SVG), nome, região, população formatada.
- Clicar em um país → centralizar o mapa nele (opcional, melhoria).

### Passo 11: Criar Componente `ErrorMessage`
- Componente genérico que recebe `message` como prop.
- Exibir com estilo visual de alerta (ícone + texto).
- Tipos: `error`, `warning`, `info`.

### Passo 12: Montar o `App.jsx`
- Layout principal em duas colunas:
  - **Esquerda (sidebar):** `SearchBar` → `BookList` (ou `BookDetail` quando selecionado).
  - **Direita (main):** `MapView` + `CountryList`.
- Lógica de orquestração:

```javascript
async function handleSearch(query) {
  setLoading(true);
  setError(null);
  setSelectedBook(null);
  setCountries([]);
  try {
    const results = await searchBooks(query);
    setBooks(results);
    if (results.length === 0) {
      setError("Nenhum livro encontrado para esta busca.");
    }
  } catch (err) {
    setError("Erro ao buscar livros. Tente novamente.");
  } finally {
    setLoading(false);
  }
}

async function handleSelectBook(book) {
  setSelectedBook(book);
  setCountries([]);
  setError(null);

  const langCode = book.language?.[0];
  if (!langCode) {
    setError("Esta obra não possui idioma informado.");
    return;
  }

  const langName = languageMap[langCode];
  if (!langName || langName === "multiple languages" || langName === "undefined") {
    setError(`Idioma "${langCode}" não é mapeável para países.`);
    return;
  }

  setLoadingCountries(true);
  try {
    const result = await fetchCountriesByLanguage(langName);
    setCountries(result);
    if (result.length === 0) {
      setError("Nenhum país encontrado para o idioma desta obra.");
    }
  } catch (err) {
    setError("Erro ao buscar países para este idioma.");
  } finally {
    setLoadingCountries(false);
  }
}
```

### Passo 13: Polimento Visual
- **Dark mode** com gradientes sutis.
- **Glassmorphism** nos cards (backdrop-filter: blur).
- **Animações:** fade-in nos resultados, hover nos cards, transição suave no mapa.
- **Responsividade:** Em telas pequenas, sidebar vira seção superior e mapa ocupa a parte inferior.
- **Google Font:** importar `Inter` ou `Outfit`.

---

## 7. Tratamento de Erros (Obrigatório)

| Cenário | Mensagem ao Usuário |
|---|---|
| Busca retorna 0 livros | "Nenhum livro encontrado para '{query}'." |
| Livro sem campo `language` | "Esta obra não possui idioma informado." |
| Código de idioma sem mapeamento | "Não foi possível identificar o idioma '{code}'." |
| REST Countries retorna 404 | "Nenhum país encontrado para o idioma '{lang}'." |
| Falha de rede (Open Library) | "Erro ao buscar livros. Verifique sua conexão." |
| Falha de rede (REST Countries) | "Erro ao buscar países. Verifique sua conexão." |

---

## 8. Layout Visual (Wireframe Textual)

```
┌─────────────────────────────────────────────────────────────┐
│  🔍 [_________Buscar livro por título_________] [Buscar]    │
├──────────────────────┬──────────────────────────────────────┤
│                      │                                      │
│   📚 Resultados      │         🗺️  MAPA LEAFLET             │
│                      │                                      │
│  ┌────────────────┐  │      (marcadores nos países          │
│  │ 📖 Livro 1     │  │       que falam o idioma             │
│  │ Autor · 2001   │  │       do livro selecionado)          │
│  └────────────────┘  │                                      │
│  ┌────────────────┐  │                                      │
│  │ 📖 Livro 2     │  │──────────────────────────────────────│
│  │ Autor · 1998   │  │                                      │
│  └────────────────┘  │   🌍 Países: Brasil, Portugal,       │
│  ┌────────────────┐  │      Angola, Moçambique ...          │
│  │ 📖 Livro 3     │  │                                      │
│  └────────────────┘  │                                      │
│                      │                                      │
│  ── Detalhes ──      │                                      │
│  [Capa] Título       │                                      │
│  Autor(es)           │                                      │
│  Ano: 2001           │                                      │
│  Idioma: Português   │                                      │
│                      │                                      │
└──────────────────────┴──────────────────────────────────────┘
```

---

## 9. Checklist de Entrega

- [ ] Projeto inicializado com `npx create-vite@latest ./ --template react`
- [ ] Dependências instaladas: `react-leaflet`, `leaflet`
- [ ] `utils/languageMap.js` criado com mapeamento completo
- [ ] `utils/api.js` com `searchBooks()` e `fetchCountriesByLanguage()`
- [ ] Componente `SearchBar` funcional
- [ ] Componente `BookList` + `BookCard` renderizando resultados
- [ ] Componente `BookDetail` com informações completas
- [ ] Componente `MapView` com marcadores e popups
- [ ] Componente `CountryList` listando países
- [ ] Componente `ErrorMessage` para todos os cenários de erro
- [ ] Fix do ícone do Leaflet no Vite
- [ ] Layout responsivo
- [ ] Design premium (dark mode, gradientes, animações)
- [ ] Tratamento de todos os erros da seção 7
- [ ] `README.md` com instruções de execução
- [ ] Aplicação roda com `npm install && npm run dev`

---

## 10. Comandos de Execução

```bash
# Instalar dependências
npm install

# Rodar em modo desenvolvimento
npm run dev
```

A aplicação estará disponível em `http://localhost:5173`.

---

## 11. Decisões de Design

1. **React Leaflet sobre Leaflet puro:** Integração nativa com o ciclo de vida do React, evitando manipulação direta do DOM.
2. **Fetch nativo sobre Axios:** Requisito da especificação; sem dependências extras.
3. **Dicionário de idiomas local:** A Open Library usa códigos ISO 639-2/3 enquanto a REST Countries usa nomes por extenso. Um mapeamento estático é a solução mais confiável e rápida.
4. **Dark mode padrão:** Estética moderna, reduz fadiga visual, e combina com a metáfora do mapa noturno.
5. **CSS Vanilla:** Controle total sem overhead de frameworks CSS. Variáveis CSS para consistência de tema.
6. **Limite de 10 resultados:** Evita sobrecarga visual e latência excessiva na Open Library API.
