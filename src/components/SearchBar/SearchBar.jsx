import { useState, useEffect, useRef } from 'react';
import { fetchSuggestions } from '../../utils/api';
import './SearchBar.css';

function SearchBar({ onSearch, onClear, loading, value = '' }) {
  const [query, setQuery] = useState(value);
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  
  const skipSuggestions = useRef(false);
  const containerRef = useRef(null);
  const loadingRef = useRef(loading);

  // Sync state if external value prop changes
  useEffect(() => {
    if (value !== query) {
      skipSuggestions.current = true;
      setQuery(value);
    }
  }, [value]);

  // Monitor the loading prop to immediately close dropdown/clear suggestions,
  // preventing pending async updates from re-opening it.
  useEffect(() => {
    loadingRef.current = loading;
    if (loading) {
      setShowDropdown(false);
      setSuggestions([]);
      setFocusedIndex(-1);
    }
  }, [loading]);

  // Debounce for suggestion query
  useEffect(() => {
    if (skipSuggestions.current) {
      skipSuggestions.current = false;
      return;
    }

    if (query.trim().length < 3) {
      setSuggestions([]);
      setShowDropdown(false);
      setFocusedIndex(-1);
      return;
    }

    let active = true;
    const controller = new AbortController();

    const handler = setTimeout(async () => {
      try {
        const results = await fetchSuggestions(query, controller.signal);
        if (active && !loadingRef.current && !skipSuggestions.current) {
          setSuggestions(results);
          setShowDropdown(results.length > 0);
          setFocusedIndex(-1);
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('[SearchBar] Erro ao buscar sugestões:', err);
        }
      }
    }, 300);

    return () => {
      active = false;
      controller.abort();
      clearTimeout(handler);
    };
  }, [query]);

  // Click outside listener to close dropdown
  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setShowDropdown(false);
        setFocusedIndex(-1);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Scroll active suggestion into view if needed
  useEffect(() => {
    if (focusedIndex >= 0) {
      const activeEl = document.getElementById(`suggestion-item-${focusedIndex}`);
      if (activeEl) {
        activeEl.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [focusedIndex]);

  function handleClear() {
    setQuery('');
    setSuggestions([]);
    setShowDropdown(false);
    setFocusedIndex(-1);
    if (onClear) {
      onClear();
    }
  }

  function handleSubmit() {
    const trimmed = query.trim();
    if (trimmed.length === 0) return;
    skipSuggestions.current = true;
    setSuggestions([]);
    setShowDropdown(false);
    setFocusedIndex(-1);
    onSearch(trimmed);
  }

  function handleKeyDown(e) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!showDropdown && suggestions.length > 0) {
        setShowDropdown(true);
        setFocusedIndex(0);
      } else if (suggestions.length > 0) {
        setFocusedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (suggestions.length > 0) {
        setFocusedIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
      }
    } else if (e.key === 'Enter') {
      if (showDropdown && focusedIndex >= 0 && focusedIndex < suggestions.length) {
        e.preventDefault();
        handleSelectSuggestion(suggestions[focusedIndex]);
      } else {
        handleSubmit();
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setShowDropdown(false);
      setFocusedIndex(-1);
    }
  }

  function handleSelectSuggestion(book) {
    skipSuggestions.current = true;
    setQuery(book.title);
    setSuggestions([]);
    setShowDropdown(false);
    setFocusedIndex(-1);
    onSearch(book.title);
  }

  return (
    <div className="search-bar-container" ref={containerRef}>
      <div className="search-bar">
        <input
          id="search-input"
          type="text"
          placeholder="Pesquisar livro por título..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setFocusedIndex(-1);
          }}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (suggestions.length > 0) {
              setShowDropdown(true);
            }
          }}
          disabled={loading}
          role="combobox"
          aria-expanded={showDropdown && suggestions.length > 0}
          aria-autocomplete="list"
          aria-controls="search-suggestions-listbox"
          aria-haspopup="listbox"
          aria-activedescendant={focusedIndex >= 0 ? `suggestion-item-${focusedIndex}` : undefined}
          aria-label="Pesquisar livro por título"
        />
        <button onClick={handleSubmit} disabled={loading}>
          {loading ? 'Buscando...' : '🔍 Buscar'}
        </button>
      </div>

      {showDropdown && suggestions.length > 0 && (
        <ul
          id="search-suggestions-listbox"
          className="suggestions-dropdown"
          role="listbox"
          aria-label="Sugestões de livros"
        >
          {suggestions.map((book, index) => {
            const author = book.author_name ? book.author_name.join(', ') : 'Autor desconhecido';
            const isFocused = focusedIndex === index;
            return (
              <li
                key={book.key}
                id={`suggestion-item-${index}`}
                className={`suggestion-item${isFocused ? ' focused' : ''}`}
                onClick={() => handleSelectSuggestion(book)}
                role="option"
                aria-selected={isFocused}
              >
                <span className="suggestion-title">{book.title}</span>
                <span className="suggestion-author">{author}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default SearchBar;
