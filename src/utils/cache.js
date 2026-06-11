const CACHE_PREFIX = 'mapa-livros-cache:';

/**
 * Salva um item no localStorage com expiração (TTL).
 * @param {string} key - Chave identificadora do cache
 * @param {any} value - Dado a ser armazenado
 * @param {number} ttlMs - Tempo de vida em milissegundos
 */
export function setCache(key, value, ttlMs) {
  try {
    const record = {
      value,
      expiry: Date.now() + ttlMs,
    };
    localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(record));
  } catch (error) {
    console.warn('[Cache] Falha ao salvar no localStorage:', error);
  }
}

/**
 * Recupera um item do localStorage se não estiver expirado.
 * @param {string} key - Chave identificadora do cache
 * @returns {any|null} Os dados armazenados ou null
 */
export function getCache(key) {
  try {
    const itemStr = localStorage.getItem(`${CACHE_PREFIX}${key}`);
    if (!itemStr) return null;

    const record = JSON.parse(itemStr);
    if (Date.now() > record.expiry) {
      localStorage.removeItem(`${CACHE_PREFIX}${key}`);
      return null;
    }
    return record.value;
  } catch (error) {
    console.warn('[Cache] Falha ao ler do localStorage (dados corrompidos ou inválidos):', error);
    return null;
  }
}

/**
 * Remove um item específico do cache.
 * @param {string} key 
 */
export function removeCache(key) {
  try {
    localStorage.removeItem(`${CACHE_PREFIX}${key}`);
  } catch (error) {
    console.warn('[Cache] Falha ao remover item do localStorage:', error);
  }
}
