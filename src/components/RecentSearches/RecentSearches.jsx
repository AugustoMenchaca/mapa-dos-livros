import './RecentSearches.css';

function RecentSearches({ searches, onSearchClick, onClearHistory }) {
  if (!searches || searches.length === 0) return null;

  return (
    <div className="recent-searches">
      <div className="recent-searches-header">
        <h4>🔍 Buscas Recentes</h4>
        <button 
          className="clear-history-btn" 
          onClick={onClearHistory} 
          title="Limpar todas as buscas recentes"
        >
          Limpar
        </button>
      </div>
      <div className="recent-searches-tags">
        {searches.map((query, index) => (
          <button
            key={index}
            className="recent-search-tag-btn"
            onClick={() => onSearchClick(query)}
            title={`Buscar "${query}" novamente`}
          >
            <span className="recent-search-icon">🔍</span>
            <span className="recent-search-text">{query}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default RecentSearches;
