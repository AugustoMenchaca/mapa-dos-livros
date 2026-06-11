# 📘 Mapa dos Livros

Aplicação web em **React + Vite** que permite pesquisar livros e visualizar, em um mapa interativo, os países relacionados ao idioma da obra selecionada.

## 🚀 Como Executar

```bash
# Instalar dependências
npm install

# Rodar em modo desenvolvimento
npm run dev
```

A aplicação estará disponível em `http://localhost:5173`.

## 🛠️ Tecnologias Utilizadas

| Tecnologia | Uso |
|---|---|
| **React 18** | Framework de UI |
| **Vite** | Build tool e dev server |
| **React Leaflet** | Visualização de mapa interativo |
| **Leaflet** | Biblioteca de mapas |
| **CSS Vanilla** | Estilização (dark mode + glassmorphism) |

## 📡 APIs Consumidas

- **[Open Library API](https://openlibrary.org/developers/api)** — Busca de livros por título, retornando informações como autor, ano, idioma e capa.
- **[REST Countries API](https://restcountries.com/)** — Consulta de países por idioma, retornando nome, bandeira, coordenadas e população.

## 📁 Estrutura do Projeto

```
src/
├── main.jsx                    # Entry point (Leaflet CSS + icon fix)
├── App.jsx                     # Componente raiz com estado global
├── App.css / index.css         # Design system e layout
├── components/
│   ├── SearchBar/              # Barra de busca
│   ├── BookList/               # Lista de resultados
│   ├── BookCard/               # Card individual de livro
│   ├── BookDetail/             # Detalhes do livro selecionado
│   ├── MapView/                # Mapa Leaflet com marcadores
│   ├── CountryList/            # Lista horizontal de países
│   └── ErrorMessage/           # Mensagens de erro/aviso
└── utils/
    ├── languageMap.js          # Mapeamento ISO 639 → nome do idioma
    └── api.js                  # Funções de fetch (Open Library + REST Countries)
```

## 🔄 Fluxo de Uso

1. O usuário digita o título de um livro na barra de busca.
2. A aplicação consulta a **Open Library API** e exibe até 10 resultados.
3. O usuário seleciona um livro e visualiza seus detalhes (título, autor, ano, idioma, capa).
4. A partir do **idioma** da obra, a aplicação consulta a **REST Countries API**.
5. Os **países que falam aquele idioma** são exibidos no mapa com marcadores e na lista inferior.

## ⚠️ Tratamento de Erros

- Busca sem resultados
- Livro sem idioma informado
- Código de idioma não mapeável
- Nenhum país encontrado para o idioma
- Falhas de rede nas APIs

## 📝 Documentação

- **[PROCESSO.md](./PROCESSO.md)** — Registro completo de todas as interações com a IA durante o desenvolvimento.
- **[PLANO_IMPLEMENTACAO.md](./PLANO_IMPLEMENTACAO.md)** — Plano detalhado de implementação.

## 📋 Decisões de Design

1. **React Leaflet** sobre Leaflet puro para integração nativa com o ciclo de vida do React.
2. **Fetch nativo** conforme requisito da especificação (sem Axios).
3. **Dicionário de idiomas local** para converter códigos ISO 639 (da Open Library) para nomes por extenso (para a REST Countries API).
4. **Dark mode** como tema padrão, com glassmorphism e micro-animações para uma estética premium.
5. **CSS Vanilla** para controle total sem overhead de frameworks CSS.
6. **Limite de 10 resultados** para evitar sobrecarga e latência.

---

**Autor:** Augusto Molina  
**Disciplina:** Tópicos em Computação — 5º Semestre  
**Universidade:** UFPel
