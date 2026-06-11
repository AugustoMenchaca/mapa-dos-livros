/**
 * Mapa de códigos ISO 639 para nomes de idiomas em inglês (para a API REST Countries)
 * e labels em PT-BR para exibição na interface.
 */

const languageCodeToName = {
  // Inglês
  eng: 'english',
  en: 'english',

  // Português
  por: 'portuguese',
  pt: 'portuguese',

  // Espanhol
  spa: 'spanish',
  es: 'spanish',

  // Francês
  fre: 'french',
  fra: 'french',
  fr: 'french',

  // Alemão
  ger: 'german',
  deu: 'german',
  de: 'german',

  // Italiano
  ita: 'italian',
  it: 'italian',

  // Russo
  rus: 'russian',
  ru: 'russian',

  // Chinês
  chi: 'chinese',
  zho: 'chinese',
  zh: 'chinese',

  // Japonês
  jpn: 'japanese',
  ja: 'japanese',

  // Árabe
  ara: 'arabic',
  ar: 'arabic',

  // Hindi
  hin: 'hindi',
  hi: 'hindi',

  // Coreano
  kor: 'korean',
  ko: 'korean',

  // Holandês
  dut: 'dutch',
  nld: 'dutch',
  nl: 'dutch',

  // Sueco
  swe: 'swedish',
  sv: 'swedish',

  // Polonês
  pol: 'polish',
  pl: 'polish',

  // Turco
  tur: 'turkish',
  tr: 'turkish',

  // Vietnamita
  vie: 'vietnamese',
  vi: 'vietnamese',

  // Tailandês
  tha: 'thai',
  th: 'thai',

  // Hebraico
  heb: 'hebrew',
  he: 'hebrew',

  // Grego
  gre: 'greek',
  ell: 'greek',
  el: 'greek',

  // Dinamarquês
  dan: 'danish',
  da: 'danish',

  // Finlandês
  fin: 'finnish',
  fi: 'finnish',

  // Norueguês
  nor: 'norwegian',
  no: 'norwegian',

  // Tcheco
  cze: 'czech',
  ces: 'czech',
  cs: 'czech',

  // Romeno
  rum: 'romanian',
  ron: 'romanian',
  ro: 'romanian',

  // Húngaro
  hun: 'hungarian',
  hu: 'hungarian',

  // Catalão
  cat: 'catalan',
  ca: 'catalan',

  // Ucraniano
  ukr: 'ukrainian',
  uk: 'ukrainian',

  // Indonésio
  ind: 'indonesian',
  id: 'indonesian',

  // Malaio
  may: 'malay',
  msa: 'malay',
  ms: 'malay',

  // Persa
  per: 'persian',
  fas: 'persian',
  fa: 'persian',

  // Latim
  lat: 'latin',
  la: 'latin',

  // Múltiplos idiomas
  mul: 'multiple languages',

  // Indefinido
  und: 'undefined',
};

/**
 * Labels em PT-BR para exibição na interface.
 * Mapeados pelo nome em inglês (valor do dicionário acima).
 */
const languageLabels = {
  english: 'Inglês',
  portuguese: 'Português',
  spanish: 'Espanhol',
  french: 'Francês',
  german: 'Alemão',
  italian: 'Italiano',
  russian: 'Russo',
  chinese: 'Chinês',
  japanese: 'Japonês',
  arabic: 'Árabe',
  hindi: 'Hindi',
  korean: 'Coreano',
  dutch: 'Holandês',
  swedish: 'Sueco',
  polish: 'Polonês',
  turkish: 'Turco',
  vietnamese: 'Vietnamita',
  thai: 'Tailandês',
  hebrew: 'Hebraico',
  greek: 'Grego',
  danish: 'Dinamarquês',
  finnish: 'Finlandês',
  norwegian: 'Norueguês',
  czech: 'Tcheco',
  romanian: 'Romeno',
  hungarian: 'Húngaro',
  catalan: 'Catalão',
  ukrainian: 'Ucraniano',
  indonesian: 'Indonésio',
  malay: 'Malaio',
  persian: 'Persa',
  latin: 'Latim',
  'multiple languages': 'Múltiplos Idiomas',
  undefined: 'Indefinido',
};

/**
 * Retorna o nome do idioma em inglês a partir de um código ISO 639.
 * @param {string} code - Código ISO 639 (ex: 'eng', 'por', 'fre')
 * @returns {string|null} Nome do idioma em inglês ou null se não encontrado
 */
export function getLanguageName(code) {
  if (!code || typeof code !== 'string') return null;
  const normalized = code.toLowerCase().trim();
  return languageCodeToName[normalized] || null;
}

/**
 * Retorna o label legível em PT-BR para um código ISO 639.
 * @param {string} code - Código ISO 639 (ex: 'eng' -> 'Inglês')
 * @returns {string|null} Label em PT-BR ou null se não encontrado
 */
export function getLanguageLabel(code) {
  const name = getLanguageName(code);
  if (!name) return null;
  return languageLabels[name] || null;
}

export default languageCodeToName;
