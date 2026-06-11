import { getLanguageLabel } from '../../utils/languageMap';
import './BookCard.css';

function BookCard({ book, isSelected, onSelect, isFavorite, onToggleFavorite }) {
  const coverUrl = book.cover_url || (book.cover_i
    ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
    : null);

  const authors = book.author_name
    ? book.author_name.join(', ')
    : 'Autor desconhecido';

  const year = book.first_publish_year || 'Ano desconhecido';

  const langCode = book.language?.[0] || null;

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect(book);
    }
  };

  return (
    <div
      className={`book-card${isSelected ? ' selected' : ''}`}
      onClick={() => onSelect(book)}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
      aria-label={`Ver detalhes do livro: ${book.title}, de ${authors}`}
    >
      {onToggleFavorite && (
        <button
          className={`favorite-btn ${isFavorite ? 'active' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(book);
          }}
          onKeyDown={(e) => {
            e.stopPropagation();
          }}
          title={isFavorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}
          aria-label={isFavorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}
        >
          <svg viewBox="0 0 24 24">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
          </svg>
        </button>
      )}

      {coverUrl ? (
        <img
          className="book-card-cover"
          src={coverUrl}
          alt={`Capa de ${book.title}`}
          loading="lazy"
        />
      ) : (
        <div className="book-card-placeholder">📚</div>
      )}

      <div className="book-card-info">
        <span className="book-card-title" title={book.title}>
          {book.title}
        </span>
        <span className="book-card-author">Autor(es): {authors}</span>
        <div className="book-card-meta">
          <span className="book-card-year">Data original de publicação: {year}</span>
        </div>
        <div className="book-card-meta">
          {langCode && (
            <span className="book-card-lang" title="Idioma original">
              <span className="lang-label">Idioma original: </span>
              {getLanguageLabel(langCode) || langCode.toUpperCase()}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default BookCard;
