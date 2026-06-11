/**
 * Funções de integração com APIs externas e bases de dados locais:
 * - Google Books API (busca de livros prioritária - rápida, com idioma no payload principal)
 * - Open Library (busca de livros de fallback)
 * - Banco de dados geográfico local (offline-first para países)
 */

import countriesDb from './countriesDb';

const GOOGLE_BOOKS_BASE = 'https://www.googleapis.com/books/v1';
const OPEN_LIBRARY_BASE = 'https://openlibrary.org';

/**
 * Busca livros prioritariamente na Google Books API com fallback para a Open Library.
 * @param {string} query - Termo de busca
 * @param {AbortSignal} [signal] - Sinal para cancelar requisição pendente
 * @returns {Promise<Array>} Lista de livros normalizada
 */
export async function searchBooks(query, signal) {
  if (!query || typeof query !== 'string' || !query.trim()) {
    throw new Error('A consulta de busca não pode estar vazia.');
  }

  const trimmedQuery = query.trim();
  
  // Tentar primeiro a Google Books API (mais rápida, sem N+1 HTTP requests)
  try {
    const encodedQuery = encodeURIComponent(trimmedQuery);
    const url = `${GOOGLE_BOOKS_BASE}/volumes?q=${encodedQuery}&maxResults=10`;
    
    console.log(`[Busca] Consultando Google Books API para "${trimmedQuery}"...`);
    const response = await fetch(url, { signal });
    
    if (response.ok) {
      const data = await response.json();
      const items = data.items || [];
      
      if (items.length > 0) {
        // Normaliza o payload para o formato esperado pela interface
        return items.map(item => {
          const info = item.volumeInfo || {};
          // Extrai os ISBNs
          const isbns = info.industryIdentifiers 
            ? info.industryIdentifiers.map(ii => ii.identifier) 
            : [];
            
          return {
            key: `/books/${item.id}`,
            title: info.title || 'Título desconhecido',
            author_name: info.authors || ['Autor desconhecido'],
            cover_url: info.imageLinks?.thumbnail || info.imageLinks?.smallThumbnail || null,
            first_publish_year: info.publishedDate ? parseInt(info.publishedDate.substring(0, 4)) : null,
            language: info.language ? [info.language] : [],
            isbn: isbns,
            ratings_average: info.averageRating || null,
            ratings_count: info.ratingsCount || 0,
            publisher: info.publisher ? [info.publisher] : null,
            number_of_pages_median: info.pageCount || null,
            first_sentence: info.description ? [info.description] : null
          };
        });
      }
    }
  } catch (err) {
    if (err.name === 'AbortError') {
      throw err; // Propaga o cancelamento para evitar tratar como erro comum
    }
    console.warn('[Busca] Falha na Google Books API, recorrendo a Open Library:', err);
  }

  // Fallback: Open Library API (caso o Google falhe ou não tenha itens)
  console.log(`[Busca] Recorrendo a Open Library API para "${trimmedQuery}"...`);
  const encodedQuery = encodeURIComponent(trimmedQuery);
  const url = `${OPEN_LIBRARY_BASE}/search.json?q=${encodedQuery}&limit=10&fields=key,title,author_name,cover_i,first_publish_year,language,cover_edition_key,isbn,ratings_average,ratings_count,publisher,number_of_pages_median,first_sentence`;

  try {
    const response = await fetch(url, { signal });

    if (!response.ok) {
      throw new Error(
        `Erro ao buscar livros na Open Library: servidor retornou status ${response.status}.`
      );
    }

    const data = await response.json();
    const docs = data.docs || [];
    
    // NOTA: Para evitar o gargalo N+1 HTTP da Open Library em ambiente de produção,
    // usamos os dados de idiomas fornecidos diretamente no payload principal do search.json
    // se estiverem presentes, evitando requests concorrentes adicionais bloqueantes.
    return docs;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error;
    }
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error(
        'Falha de conexão: não foi possível se conectar às APIs de busca. Verifique sua conexão com a internet.'
      );
    }
    throw error;
  }
}

/**
 * Busca sugestões rápidas de livros (Autocomplete).
 * @param {string} query - Termo parcial
 * @param {AbortSignal} [signal] - Sinal para abortar requisição
 * @returns {Promise<Array>} Lista compacta de sugestões
 */
export async function fetchSuggestions(query, signal) {
  if (!query || typeof query !== 'string' || query.trim().length < 3) {
    return [];
  }

  const trimmedQuery = query.trim();

  // Tentativa com Google Books
  try {
    const url = `${GOOGLE_BOOKS_BASE}/volumes?q=${encodeURIComponent(trimmedQuery)}&maxResults=5`;
    const response = await fetch(url, { signal });
    if (response.ok) {
      const data = await response.json();
      const items = data.items || [];
      return items.map(item => {
        const info = item.volumeInfo || {};
        return {
          key: `/books/${item.id}`,
          title: info.title || 'Título desconhecido',
          author_name: info.authors || ['Autor desconhecido'],
          cover_url: info.imageLinks?.thumbnail || info.imageLinks?.smallThumbnail || null,
        };
      });
    }
  } catch (e) {
    if (e.name === 'AbortError') throw e;
    console.warn('[Suggestions] Erro no Google Books, usando Open Library:', e);
  }

  // Fallback para Open Library
  try {
    const url = `${OPEN_LIBRARY_BASE}/search.json?q=${encodeURIComponent(trimmedQuery)}&limit=5&fields=key,title,author_name,cover_i`;
    const response = await fetch(url, { signal });
    if (response.ok) {
      const data = await response.json();
      return data.docs || [];
    }
  } catch (error) {
    console.error('[Suggestions] Erro geral:', error);
  }
  return [];
}

/**
 * Retorna países que falam o idioma especificado de forma local e instantânea.
 * @param {string} languageName - Nome do idioma (ex: 'portuguese', 'spanish')
 * @returns {Promise<Array>} Lista de países mapeada
 */
export async function fetchCountriesByLanguage(languageName) {
  if (!languageName || typeof languageName !== 'string' || !languageName.trim()) {
    throw new Error('O nome do idioma não pode estar vazio.');
  }

  const normalized = languageName.trim().toLowerCase();
  
  // Busca na base local de forma instantânea (Offline-First)
  const countries = countriesDb[normalized] || [];
  
  console.log(`[Mapeamento] Encontrados ${countries.length} países localmente para o idioma "${normalized}".`);
  
  return Promise.resolve(countries);
}
