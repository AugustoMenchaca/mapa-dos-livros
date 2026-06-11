# Relatório Técnico: Otimização do Mecanismo de Busca e Correspondência Geográfica
**Projeto:** Mapa dos Livros  
**Autor:** Search Tech Specialist Agent  
**Data:** 10 de Junho de 2026

---

## 1. Introdução

Este relatório apresenta uma análise aprofundada da infraestrutura de busca de livros e mapeamento geográfico do projeto **Mapa dos Livros**. O objetivo é identificar gargalos de desempenho, vulnerabilidades de concorrência e limitações de arquitetura no fluxo atual de integração com APIs externas (Open Library e REST Countries), propondo soluções e bibliotecas modernas para tornar o sistema robusto, rápido e escalável.

---

## 2. Diagnóstico da API Atual (Open Library)

O projeto consome atualmente a **Open Library Search API**. Embora seja uma API aberta, gratuita e rica em dados, ela apresenta desafios técnicos severos na implementação atual.

### 2.1 O Problema das Consultas Concorrentes (N+1 Queries)
Ao analisar o arquivo `src/utils/api.js`, identifica-se o seguinte fluxo na função `searchBooks`:

1. É feita uma requisição inicial para buscar livros com a query do usuário (`limit=10`).
2. A API da Open Library retorna uma lista de documentos (`docs`), mas esses documentos frequentemente não contêm o idioma definitivo/original da edição impressa de forma direta e estruturada.
3. Para contornar isso, o código realiza um `Promise.all` para buscar os detalhes de cada edição original (`cover_edition_key`) individualmente:

```javascript
await Promise.all(
  docs.map(async (doc) => {
    if (doc.cover_edition_key) {
      const edRes = await fetch(`${OPEN_LIBRARY_BASE}/books/${doc.cover_edition_key}.json`);
      if (edRes.ok) {
        const edData = await edRes.json();
        // Extrai e sobrescreve o idioma
      }
    }
  })
);
```

#### Consequências dessa abordagem:
* **Amplificação de Tráfego (N+1 HTTP requests):** Uma única busca de 10 livros dispara instantaneamente **11 requisições HTTP** (1 busca principal + 10 consultas de edição).
* **HTTP 429 (Too Many Requests):** A Open Library possui limites rígidos de taxa (rate limiting). O disparo concorrente de 10 requisições a partir do mesmo IP frequentemente resulta em bloqueio temporário por abuso de API.
* **Latência Acumulada:** A busca só é concluída e exibida para o usuário após a *mais lenta* das 11 requisições terminar (gargalo de barreira de sincronização do `Promise.all`).
* **Instabilidade e Falhas Parciais:** Se uma ou mais requisições falharem na rede, a experiência do usuário é degradada, mesmo que o console silencie o erro.

---

## 3. API Alternativa Superior: Google Books API

Para mitigar a latência e eliminar o problema do N+1 requests, a **Google Books API** surge como a substituta ideal ou complemento de alta confiabilidade.

### 3.1 Tabela Comparativa: Open Library vs. Google Books

| Critério | Open Library Search API | Google Books API |
| :--- | :--- | :--- |
| **Latência Média** | Alta (1.5s - 3s + latência das sub-requisições) | Baixa (200ms - 500ms) |
| **Idioma no Payload Principal** | Inconsistente (requer sub-chamadas por edição) | Consistente e nativo (`volumeInfo.language`) |
| **Estabilidade / SLA** | Média-Baixa (quedas frequentes e lentidão) | Alta (infraestrutura do Google Cloud) |
| **Limite de Requisições** | Dinâmico/Restrito (Erros 429 recorrentes) | 15.000 requisições diárias gratuitas (requer API Key) |
| **Qualidade da Busca** | Boa para obras clássicas/arquivadas | Excelente para livros comerciais, modernos e clássicos |
| **Paginação Nativa** | Sim (`page` / `limit`) | Sim (`startIndex` / `maxResults`) |

### 3.2 Vantagem de Payload da Google Books API
O principal benefício é que a Google Books API retorna o código do idioma da obra (ex: `pt`, `en`, `es`) **diretamente no primeiro nível do payload** de cada item pesquisado:

```json
{
  "kind": "books#volumes",
  "items": [
    {
      "id": "zyTCAlFPjgYC",
      "volumeInfo": {
        "title": "O Alquimista",
        "authors": ["Paulo Coelho"],
        "publisher": "Harper Collins",
        "publishedDate": "2006-04-25",
        "language": "pt",
        "imageLinks": {
          "thumbnail": "http://books.google.com/..."
        }
      }
    }
  ]
}
```
Com isso, **1 busca = 1 requisição HTTP**, eliminando a necessidade de sub-consultas concorrentes e reduzindo a latência total em até **90%**.

---

## 4. Técnicas de Otimização do Input de Busca

### 4.1 Debounce Nativo Reutilizável
O debounce evita disparar requisições para a API a cada tecla digitada pelo usuário. O projeto já possui um debounce básico na barra de pesquisa usando `setTimeout`. No entanto, para escalabilidade, recomenda-se isolar essa lógica em um Custom Hook no React:

```javascript
import { useState, useEffect } from 'react';

export function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}
```

### 4.2 Prevenção de Condições de Corrida (Race Conditions) com `AbortController`
Quando o usuário faz pesquisas rápidas e sucessivas, requisições antigas que demoram a responder podem sobrescrever resultados de buscas mais recentes. O `AbortController` resolve isso cancelando fisicamente a requisição HTTP pendente.

#### Exemplo de implementação no Fetch da API:
```javascript
export async function searchBooks(query, abortSignal) {
  const encodedQuery = encodeURIComponent(query.trim());
  const url = `https://openlibrary.org/search.json?q=${encodedQuery}&limit=10`;

  const response = await fetch(url, { signal: abortSignal });
  if (!response.ok) {
    throw new Error('Erro na requisição');
  }
  return await response.json();
}
```

#### Integração no Componente React:
```javascript
useEffect(() => {
  if (debouncedQuery.length < 3) return;

  const controller = new AbortController();

  async function fetchBooks() {
    try {
      setLoading(true);
      const data = await searchBooks(debouncedQuery, controller.signal);
      setBooks(data);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }

  fetchBooks();

  // Função de cleanup cancela a requisição se a query mudar ou o componente desmontar
  return () => {
    controller.abort();
  };
}, [debouncedQuery]);
```

### 4.3 Caching Local de Resultados
Atualmente, o projeto faz cache apenas para o mapeamento de países no `localStorage`. Não há cache local para as buscas de livros.
* **Problema:** Se o usuário buscar "Harry Potter", mudar para "Dracula" e voltar para "Harry Potter", a API será acionada novamente.
* **Estratégia de Cache de Busca:** Armazenar os resultados em um cache em memória (ou `sessionStorage`, para expirar quando fechar a aba) indexado pela query de busca normalizada.

---

## 5. Recomendação de Bibliotecas Auxiliares

### 5.1 TanStack Query (React Query)
A adoção do **TanStack Query** substitui a necessidade de manter múltiplos estados manuais de carregamento, erros, cache e cancelamento de requisições no React.

#### Vantagens:
1. **Caching Automático In-Memory:** Permite definir um tempo de vida do cache (`staleTime` e `gcTime`), evitando chamadas duplicadas para queries idênticas.
2. **Gerenciamento de Requisições Obsoletas:** Trata o cancelamento através de `AbortController` automaticamente caso uma nova requisição seja disparada antes da anterior terminar.
3. **Estados de UI Unificados:** Reduz o código de gerenciamento de estado no `App.jsx`, fornecendo booleanos como `isLoading`, `isFetching`, `isError` diretamente.
4. **Tratamento de Erros e Retries:** Tenta refazer a requisição automaticamente em caso de falha de conexão (com backoff exponencial).

#### Como ficaria a busca de livros com TanStack Query:
```javascript
import { useQuery } from '@tanstack/react-query';
import { searchBooks } from './utils/api';

function BookSearchComponent({ query }) {
  const { data: books, isLoading, error } = useQuery({
    queryKey: ['books', query],
    queryFn: ({ signal }) => searchBooks(query, signal),
    enabled: query.length >= 3, // Só dispara se houver termos suficientes
    staleTime: 5 * 60 * 1000,   // Considera os dados frescos por 5 minutos
    gcTime: 10 * 60 * 1000,     // Mantém no lixo/memória por 10 minutos
    retry: 1,                   // Tenta apenas uma vez caso falhe
  });

  if (isLoading) return <div>Carregando livros...</div>;
  if (error) return <div>Ocorreu um erro: {error.message}</div>;

  return <BookList books={books} />;
}
```

### 5.2 Fuse.js (Fuzzy Search Local)
O **Fuse.js** é uma biblioteca leve e poderosa para busca difusa (fuzzy search) do lado do cliente. No projeto **Mapa dos Livros**, ela pode ser aplicada de duas formas estratégicas:

1. **Correspondência de Idiomas/Países Tolerante a Erros:** O usuário pode digitar "portugues" (sem acento) ou digitar incorretamente "espanholl", e o Fuse.js localizará o mapeamento adequado dentro de `languageMap.js` instantaneamente, sem depender de correspondência exata de strings.
2. **Filtro Rápido de Favoritos:** Busca instantânea na biblioteca de livros favoritados localmente com base em título ou autor, sem latência.

#### Exemplo de implementação com Fuse.js:
```javascript
import Fuse from 'fuse.js';

const languages = [
  { code: 'por', name: 'portuguese', label: 'Português' },
  { code: 'spa', name: 'spanish', label: 'Espanhol' },
  { code: 'eng', name: 'english', label: 'Inglês' },
];

const fuse = new Fuse(languages, {
  keys: ['label', 'name'],
  threshold: 0.3, // Tolerância a erros de digitação (quanto menor, mais estrito)
});

// Busca "portugues" sem acentos ou com erro
const result = fuse.search('portugues');
// Retorna a correspondência para Português
```

---

## 6. Proposta de Arquitetura de Mapeamento Geográfico

Atualmente, o projeto depende da API **REST Countries** para descobrir quais países utilizam um determinado idioma:
`https://restcountries.com/v3.1/lang/{language}`

### 6.1 Vulnerabilidades da REST Countries API
* **Dependência Externa para Dados Estáticos:** Idiomas oficiais de países mudam muito raramente (escala de décadas/séculos). Fazer requisições de rede para obter essas relações a cada seleção de livro é ineficiente.
* **Ponto Único de Falha (SPOF):** Se a REST Countries estiver fora do ar ou lenta, a funcionalidade do mapa geográfico do projeto é completamente paralisada.

### 6.2 Alternativa de Mapeamento Geográfico Local (Offline First)
Recomenda-se criar um arquivo estático JSON (`countryLanguageCoordinates.json` ou similar) com os dados das relações idioma -> países, incluindo as coordenadas centrais e polígonos simples dos países.

#### Estrutura Recomendada para o Arquivo Local:
```json
{
  "portuguese": [
    { "cca3": "BRA", "name": "Brasil", "latlng": [-10, -55] },
    { "cca3": "PRT", "name": "Portugal", "latlng": [39.5, -8] },
    { "cca3": "AGO", "name": "Angola", "latlng": [-12.5, 18.5] }
  ],
  "spanish": [
    { "cca3": "ESP", "name": "Espanha", "latlng": [40, -4] },
    { "cca3": "ARG", "name": "Argentina", "latlng": [-34, -64] }
  ]
}
```

#### Benefícios da Abordagem Local:
* **Carregamento Instantâneo (0ms de latência):** O mapa atualiza imediatamente ao clicar no livro.
* **Sem Chamadas de Rede:** Economiza rede e elimina o risco de falhas de conexão.
* **Independência de APIs Externas:** O projeto torna-se "Offline-First", funcionando perfeitamente sem conectividade de internet para o mapeamento geográfico.

---

## 7. Plano de Transição Prático

Para modernizar o mecanismo de busca sem introduzir regressões ou quebrar a UI atual, propõe-se um plano de transição dividido em três etapas:

```mermaid
graph TD
    A[Fase 1: Otimização Imediata e Robustez] --> B[Fase 2: Troca de API ou Camada de Dados]
    B --> C[Fase 3: Refatoração de Estado com React Query]
    
    style A fill:#f9f,stroke:#333,stroke-width:2px
    style B fill:#bbf,stroke:#333,stroke-width:2px
    style C fill:#bfb,stroke:#333,stroke-width:2px
```

### Fase 1: Otimização Imediata (Sem Dependências Externas)
1. **Adicionar AbortController:** Modificar `searchBooks` em `src/utils/api.js` para aceitar `signal`. Integrá-lo com a barra de pesquisa para cancelar chamadas obsoletas.
2. **Implementar Cache de Busca Local:** Criar uma estrutura simples de cache em memória em `cache.js` para armazenar as buscas de livros da Open Library por 5 minutos.
3. **Adicionar Paginação Básica:** Passar parâmetros de paginação e adicionar botões "Próximo" / "Anterior" para evitar a exibição de listas gigantescas de uma vez.

### Fase 2: Mapeamento Local e Alternativa de API
1. **Migração do Mapeamento de Países:** Criar a base local estática de correspondência geolocalizada para os principais idiomas do projeto. Substituir a função `fetchCountriesByLanguage` para consultar essa base local, eliminando o uso da REST Countries API de forma gradual.
2. **Integrar Google Books API:** Implementar um adaptador que permita alternar dinamicamente entre Google Books API (preferencial) e Open Library API (fallback em caso de limites da chave da API excedidos).

### Fase 3: Modernização com TanStack Query
1. **Instalação:** Adicionar `@tanstack/react-query` ao `package.json`.
2. **Refatoração do App.jsx:** Remover os estados manuais de `loading`, `error`, `books` e `countries`, substituindo-os pelos hooks `useQuery` correspondentes.
3. **Limpeza do Código:** Excluir lógicas manuais de cooldown, debounce e cache customizados, deixando o TanStack Query gerenciar toda a sincronização de dados.
