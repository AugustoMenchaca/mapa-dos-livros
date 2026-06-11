import { getLanguageLabel } from '../../utils/languageMap';
import './BookDetail.css';

function BookDetail({ book, onBack, isFavorite, onToggleFavorite }) {
  if (!book) return null;

  const coverUrl = book.cover_url || (book.cover_i
    ? `https://covers.openlibrary.org/b/id/${book.cover_i}-L.jpg`
    : null);

  const authors = book.author_name
    ? book.author_name.join(', ')
    : 'Autor desconhecido';

  const year = book.first_publish_year || 'Ano desconhecido';

  const languages = book.language || [];
  const hasLanguage = languages.length > 0;

  // Extract ISBN from book.isbn array if present
  const isbn = book.isbn && book.isbn.length > 0 ? book.isbn[0] : '';

  // Generate availability/reading links
  const amazonUrl = `https://www.amazon.com.br/s?k=${isbn || encodeURIComponent(book.title + ' ' + (book.author_name?.[0] || ''))}`;
  const mecUrl = `https://www.google.com/search?q=${encodeURIComponent(book.title + ' ' + (book.author_name?.[0] || '') + ' site:dominiopublico.gov.br OR site:mec.gov.br')}`;
  const openLibraryUrl = `https://openlibrary.org${book.key}`;

  // Extração de novos campos
  const firstSentence = Array.isArray(book.first_sentence) ? book.first_sentence[0] : book.first_sentence;
  const ratingsAverage = book.ratings_average ? Number(book.ratings_average) : null;
  const ratingsCount = book.ratings_count || 0;
  const pages = book.number_of_pages_median || null;
  const publishers = book.publisher ? book.publisher.slice(0, 3).join(', ') : null;

  return (
    <div className="book-detail">
      <div className="book-detail-actions">
        <button className="book-detail-back" onClick={onBack}>
          ← Voltar
        </button>
        {onToggleFavorite && (
          <button 
            className={`book-detail-fav-btn ${isFavorite ? 'active' : ''}`} 
            onClick={() => onToggleFavorite(book)}
          >
            {isFavorite ? '❤️ Salvo' : '⭐ Salvar'}
          </button>
        )}
      </div>
      
      <div className="book-detail-header">
        {coverUrl ? (
          <img
            className="book-detail-cover"
            src={coverUrl}
            alt={`Capa de ${book.title}`}
          />
        ) : (
          <div className="book-detail-cover-placeholder">📚</div>
        )}

        <div className="book-detail-info">
          <h2 className="book-detail-title">{book.title}</h2>
          <span className="book-detail-author">Autor(es): {authors}</span>
          <span className="book-detail-year">Data de publicação: {year}</span>

          {/* Seção de Avaliação Estilizada */}
          {ratingsAverage ? (
            <div className="book-detail-ratings" title={`${ratingsAverage.toFixed(1)} de 5 estrelas`}>
              <span className="rating-stars">
                {"★".repeat(Math.round(ratingsAverage)) + "☆".repeat(5 - Math.round(ratingsAverage))}
              </span>
              <span className="rating-value">{ratingsAverage.toFixed(1)}</span>
              <span className="rating-count">({ratingsCount} {ratingsCount === 1 ? 'avaliação' : 'avaliações'})</span>
            </div>
          ) : (
            <div className="book-detail-ratings no-ratings">
              <span className="rating-stars">☆☆☆☆☆</span>
              <span className="rating-count">Sem avaliações</span>
            </div>
          )}
        </div>
      </div>

      {/* Citação da Primeira Frase */}
      {firstSentence && (
        <div className="book-detail-quote-section">
          <span className="quote-icon">“</span>
          <p className="book-detail-first-sentence">{firstSentence}</p>
          <span className="quote-icon close-quote">”</span>
        </div>
      )}

      {/* Grid de Metadados Premium */}
      <div className="book-detail-meta-grid">
        {hasLanguage && (
          <div className="meta-grid-item">
            <span className="meta-item-label">🌍 Idioma Original</span>
            <span className="meta-item-value">
              {getLanguageLabel(languages[0]) || languages[0].toUpperCase()}
            </span>
          </div>
        )}

        {pages && (
          <div className="meta-grid-item">
            <span className="meta-item-label">📄 Páginas</span>
            <span className="meta-item-value">{pages}</span>
          </div>
        )}

        {publishers && (
          <div className="meta-grid-item full-width">
            <span className="meta-item-label">🏢 Editora(s)</span>
            <span className="meta-item-value" title={publishers}>
              {publishers}
            </span>
          </div>
        )}
      </div>

      <div className="book-detail-links-section">
        <h3 className="book-detail-links-title">Disponibilidade e Leitura</h3>
        <div className="book-detail-links">
          <a
            className="book-detail-link-btn amazon-link"
            href={amazonUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            🛒 Buscar na Amazon
          </a>
          <a
            className="book-detail-link-btn mec-link"
            href={mecUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            🎓 Domínio Público / MEC
          </a>
          <a
            className="book-detail-link-btn openlibrary-link"
            href={openLibraryUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            📖 Open Library
          </a>
        </div>
      </div>

      {!hasLanguage && (
        <div className="book-detail-warning">
          ⚠️ Idioma não informado para esta obra. Não é possível exibir os
          países no mapa.
        </div>
      )}
    </div>
  );
}

export default BookDetail;
