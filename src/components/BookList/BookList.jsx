import BookCard from '../BookCard/BookCard';
import './BookList.css';

function BookList({
  books,
  totalBooksCount,
  selectedBook,
  onSelectBook,
  hasSearched,
  loading,
  onQuickSearch,
  sortBy,
  onSortChange,
  filterLanguage,
  onLanguageChange,
  availableLanguages,
  isFavorite,
  onToggleFavorite,
  onClearSearch
}) {
  const handleClearFilters = () => {
    onLanguageChange('all');
    onSortChange('relevance');
  };

  if (loading) {
    return (
      <div className="book-list">
        <div className="book-list-header">
          <h3>📚 Buscando obras...</h3>
        </div>
        <div className="skeleton-list">
          {[1, 2, 3].map((key) => (
            <div key={key} className="skeleton-card shimmer">
              <div className="skeleton-cover"></div>
              <div className="skeleton-info">
                <div className="skeleton-line skeleton-title"></div>
                <div className="skeleton-line skeleton-author"></div>
                <div className="skeleton-line skeleton-meta"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (hasSearched && totalBooksCount === 0) {
    return (
      <div className="book-list">
        <p className="book-list-empty">Nenhum livro encontrado</p>
      </div>
    );
  }

  if (totalBooksCount === 0 && !hasSearched) {
    return null; // Initial state welcome card is now rendered directly in App.jsx
  }

  if (totalBooksCount === 0) return null;

  return (
    <div className="book-list">
      <div className="book-list-header">
        <div className="book-list-title-wrapper">
          {onClearSearch && (
            <button className="book-list-back-btn" onClick={onClearSearch} title="Voltar para a tela inicial">
              ← Voltar
            </button>
          )}
          <h3>📚 Resultados</h3>
        </div>
        <span className="book-list-count">
          {filterLanguage !== 'all'
            ? `Mostrando ${books.length} de ${totalBooksCount}`
            : `${totalBooksCount} livro(s)`}
        </span>
      </div>

      {/* Advanced Filter and Sorting Bar */}
      <div className="book-filters animate-filters">
        <div className="filter-select-wrapper">
          <label htmlFor="lang-select" className="filter-label">Idioma original</label>
          <select
            id="lang-select"
            value={filterLanguage}
            onChange={(e) => onLanguageChange(e.target.value)}
            className="filter-select"
          >
            <option value="all">Todos ({totalBooksCount})</option>
            {availableLanguages.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.label} ({lang.count})
              </option>
            ))}
          </select>
        </div>

        <div className="filter-select-wrapper">
          <label htmlFor="sort-select" className="filter-label">Ordenar por</label>
          <select
            id="sort-select"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="filter-select"
          >
            <option value="relevance">Relevância</option>
            <option value="year-asc">Ano (Antigos)</option>
            <option value="year-desc">Ano (Novos)</option>
            <option value="title-asc">Título (A-Z)</option>
            <option value="title-desc">Título (Z-A)</option>
          </select>
        </div>
      </div>

      {books.length === 0 ? (
        <div className="filter-empty-state">
          <p>Nenhum resultado corresponde aos filtros aplicados.</p>
          <button className="clear-filters-btn" onClick={handleClearFilters}>
            🧹 Limpar Filtros
          </button>
        </div>
      ) : (
        <ul className="book-list-results">
          {books.map((book, index) => (
            <li key={book.key || index}>
              <BookCard
                book={book}
                isSelected={selectedBook?.key === book.key}
                onSelect={onSelectBook}
                isFavorite={isFavorite ? isFavorite(book.key) : false}
                onToggleFavorite={onToggleFavorite}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default BookList;
