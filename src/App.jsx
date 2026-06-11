import { useState, useEffect, useRef } from 'react'
import './App.css'

import SearchBar from './components/SearchBar/SearchBar'
import BookList from './components/BookList/BookList'
import BookDetail from './components/BookDetail/BookDetail'
import MapView from './components/MapView/MapView'
import CountryList from './components/CountryList/CountryList'
import ErrorMessage from './components/ErrorMessage/ErrorMessage'
import RecentSearches from './components/RecentSearches/RecentSearches'
import BookCard from './components/BookCard/BookCard'

import { searchBooks, fetchCountriesByLanguage } from './utils/api'
import { getLanguageName, getLanguageLabel } from './utils/languageMap'

function App() {
  const [books, setBooks] = useState([])
  const [selectedBook, setSelectedBook] = useState(null)
  const [countries, setCountries] = useState([])
  const [loading, setLoading] = useState(false)
  const [loadingCountries, setLoadingCountries] = useState(false)
  const [error, setError] = useState(null)
  const [hasSearched, setHasSearched] = useState(false)
  const [activeCountry, setActiveCountry] = useState(null)
  const [theme, setTheme] = useState('dark')
  const [searchQuery, setSearchQuery] = useState('')
  const [recentSearches, setRecentSearches] = useState([])
  const [activeTab, setActiveTab] = useState('search') // 'search' or 'favorites'

  // Tablet and Mobile Layout States
  const [sheetState, setSheetState] = useState('half') // 'peek' | 'half' | 'full'
  const [startY, setStartY] = useState(0)
  const dragHandleRef = useRef(null)

  // AbortController ref for race conditions prevention
  const activeAbortController = useRef(null)

  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem('mapa_livros_favorites')
      return saved ? JSON.parse(saved) : []
    } catch (e) {
      console.error('Error loading favorites:', e)
      return []
    }
  })

  function isFavorite(bookKey) {
    return favorites.some(b => b.key === bookKey)
  }

  function toggleFavorite(book) {
    setFavorites(prev => {
      const isFav = prev.some(b => b.key === book.key)
      const updated = isFav
        ? prev.filter(b => b.key !== book.key)
        : [...prev, book]
      try {
        localStorage.setItem('mapa_livros_favorites', JSON.stringify(updated))
      } catch (e) {
        console.error('Error saving favorites:', e)
      }
      return updated
    })
  }

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  // Reset sidebar content scroll when selected book changes
  useEffect(() => {
    const contentEl = document.querySelector('.floating-detail-container')
    if (contentEl) {
      contentEl.scrollTop = 0
    }
  }, [selectedBook])

  useEffect(() => {
    try {
      const stored = localStorage.getItem('recentSearches')
      if (stored) {
        setRecentSearches(JSON.parse(stored))
      }
    } catch (e) {
      console.error('Error loading search history:', e)
    }
  }, [])

  // Cleanup abort controller on unmount
  useEffect(() => {
    return () => {
      if (activeAbortController.current) {
        activeAbortController.current.abort()
      }
    }
  }, [])

  function addToHistory(query) {
    const trimmed = query.trim()
    if (!trimmed) return
    setRecentSearches(prev => {
      const filtered = prev.filter(item => item.toLowerCase() !== trimmed.toLowerCase())
      const updated = [trimmed, ...filtered].slice(0, 5)
      try {
        localStorage.setItem('recentSearches', JSON.stringify(updated))
      } catch (e) {
        console.error('Error saving search history:', e)
      }
      return updated
    })
  }

  function handleClearHistory() {
    try {
      localStorage.removeItem('recentSearches')
      setRecentSearches([])
    } catch (e) {
      console.error('Error clearing search history:', e)
    }
  }

  function handleClearSearch() {
    setBooks([])
    setSearchQuery('')
    setHasSearched(false)
    setSelectedBook(null)
    setCountries([])
    setError(null)
    setActiveCountry(null)
    setSheetState('half')
    setActiveTab('search')
  }

  function toggleTheme() {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark')
  }

  // Advanced filtering and sorting state
  const [sortBy, setSortBy] = useState('relevance')
  const [filterLanguage, setFilterLanguage] = useState('all')

  async function handleSearch(query) {
    if (!query.trim()) return

    // Cancel running queries
    if (activeAbortController.current) {
      activeAbortController.current.abort()
    }

    const controller = new AbortController()
    activeAbortController.current = controller

    setSearchQuery(query)
    setLoading(true)
    setError(null)
    setSelectedBook(null)
    setCountries([])
    setHasSearched(true)
    setActiveCountry(null)
    setSortBy('relevance')
    setFilterLanguage('all')
    setActiveTab('search')
    addToHistory(query)

    // On mobile, auto-snap bottom sheet to 'half' when searching
    if (window.innerWidth <= 600) {
      setSheetState('half')
    }

    try {
      const results = await searchBooks(query, controller.signal)
      // Check if we are still on the active request
      if (activeAbortController.current === controller) {
        setBooks(results)
        if (results.length === 0) {
          setError({ message: `Nenhum livro encontrado para "${query}".`, type: 'warning' })
        }
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        return // Ignored since it was intentionally aborted
      }
      setError({ message: 'Erro ao buscar livros. Verifique sua conexão e tente novamente.', type: 'error' })
      setBooks([])
    } finally {
      if (activeAbortController.current === controller) {
        setLoading(false)
      }
    }
  }

  async function handleSelectBook(book) {
    setSelectedBook(book)
    setCountries([])
    setError(null)
    setActiveCountry(null)

    // On mobile, snap bottom sheet to 'full' for book detail view
    setSheetState('full')

    const langCode = book.language?.[0]
    if (!langCode) {
      setError({ message: 'Esta obra não possui idioma informado.', type: 'warning' })
      return
    }

    const langName = getLanguageName(langCode)
    if (!langName) {
      setError({ message: `Não foi possível identificar o idioma "${langCode}".`, type: 'warning' })
      return
    }

    if (langName === 'multiple languages' || langName === 'undefined') {
      setError({ message: `O idioma "${langCode}" não é mapeável para países específicos.`, type: 'info' })
      return
    }

    setLoadingCountries(true)
    try {
      const result = await fetchCountriesByLanguage(langName)
      setCountries(result)
      if (result.length === 0) {
        setError({ message: 'Nenhum país encontrado para o idioma desta obra.', type: 'warning' })
      }
    } catch (err) {
      setError({ message: 'Erro ao buscar países para este idioma.', type: 'error' })
    } finally {
      setLoadingCountries(false)
    }
  }

  function handleBackToList() {
    setSelectedBook(null)
    setCountries([])
    setError(null)
    setActiveCountry(null)

    // On mobile, drop back to 'half' height
    setSheetState('half')
  }

  // Dynamic extraction of unique languages present in current search results
  const langCountMap = {}
  books.forEach(book => {
    if (Array.isArray(book.language)) {
      const uniqueBookLangs = [...new Set(book.language)]
      uniqueBookLangs.forEach(langCode => {
        const langName = getLanguageName(langCode)
        if (langName) {
          langCountMap[langCode] = (langCountMap[langCode] || 0) + 1
        }
      })
    }
  })

  const sortedLanguagesList = Object.entries(langCountMap)
    .map(([code, count]) => {
      const label = getLanguageLabel(code) || code.toUpperCase()
      return { code, label, count }
    })
    .sort((a, b) => a.label.localeCompare(b.label))

  // Filter books by language
  const filteredBooks = books.filter(book => {
    if (filterLanguage === 'all') return true
    return Array.isArray(book.language) && book.language.includes(filterLanguage)
  })

  // Sort books
  const filteredAndSortedBooks = sortBy === 'relevance'
    ? filteredBooks
    : [...filteredBooks].sort((a, b) => {
        if (sortBy === 'year-asc') {
          const yA = a.first_publish_year ?? Infinity
          const yB = b.first_publish_year ?? Infinity
          return yA - yB
        }
        if (sortBy === 'year-desc') {
          const yA = a.first_publish_year ?? -Infinity
          const yB = b.first_publish_year ?? -Infinity
          return yB - yA
        }
        if (sortBy === 'title-asc') {
          const tA = a.title || ''
          const tB = b.title || ''
          return tA.localeCompare(tB)
        }
        if (sortBy === 'title-desc') {
          const tA = a.title || ''
          const tB = b.title || ''
          return tB.localeCompare(tA)
        }
        return 0
      })

  // Mobile Swipe Handlers for Bottom Sheet
  const handleTouchStart = (e) => {
    setStartY(e.touches[0].clientY)
  }

  const handleTouchMove = (e) => {
    if (sheetState === 'full' && e.target.closest('.bottom-drawer-panel')) {
      // Allow scroll of the list content itself
      return
    }
    if (e.target.closest('.drag-handle-container')) {
      e.preventDefault()
    }
  }

  // Active event listener registration for touchmove to prevent chrome console passive warnings
  useEffect(() => {
    const dragEl = dragHandleRef.current
    if (dragEl) {
      dragEl.addEventListener('touchmove', handleTouchMove, { passive: false })
    }
    return () => {
      if (dragEl) {
        dragEl.removeEventListener('touchmove', handleTouchMove)
      }
    }
  }, [sheetState])

  const handleTouchEnd = (e) => {
    const endY = e.changedTouches[0].clientY
    const deltaY = startY - endY // positive is dragging up

    if (Math.abs(deltaY) < 40) return

    if (deltaY > 40) {
      if (sheetState === 'peek') setSheetState('half')
      else if (sheetState === 'half') setSheetState('full')
    } else if (deltaY < -40) {
      if (sheetState === 'full') setSheetState('half')
      else if (sheetState === 'half') setSheetState('peek')
    }
  }

  return (
    <div className={`app theme-${theme} ${activeTab === 'favorites' ? 'favorites-open' : ''} ${selectedBook ? 'has-selection' : ''} sheet-state-${sheetState}`}>
      {/* Glow Orbs behind panels */}
      <div className="glow-orb glow-orb-1"></div>
      <div className="glow-orb glow-orb-2"></div>

      {/* Floating Header (top-left) */}
      <header className="app-header-floating">
        <h1 onClick={handleClearSearch} className="logo-clickable" title="Voltar para a tela inicial">
          📘 Mapa dos Livros
        </h1>
        <div className="vertical-divider"></div>
        <SearchBar onSearch={handleSearch} loading={loading} value={searchQuery} />
      </header>


      {/* Floating Unified Welcome & Suggestions Panel (desktop left side) */}
      {!hasSearched && !selectedBook && activeTab === 'search' && (
        <div className="welcome-floating-container">
          <div className="welcome-intro-card">
            <h3>✨ Descubra Literatura Global</h3>
            <p>Explore a literatura de forma interativa. Digite um título acima para começar, ou tente uma destas sugestões:</p>
          </div>
          <div className="floating-quick-suggestions">
            <span className="suggestions-title">Sugestões rápidas:</span>
            <div className="suggestion-tags">
              <button className="suggestion-tag-btn" onClick={() => handleSearch('Dom Casmurro')}>
                📖 Dom Casmurro
              </button>
              <button className="suggestion-tag-btn" onClick={() => handleSearch('Le Petit Prince')}>
                👑 Le Petit Prince
              </button>
              <button className="suggestion-tag-btn" onClick={() => handleSearch('Don Quixote')}>
                ⚔️ Don Quixote
              </button>
              <button className="suggestion-tag-btn" onClick={() => handleSearch('Hamlet')}>
                💀 Hamlet
              </button>
            </div>
          </div>
          {recentSearches.length > 0 && (
            <div className="floating-recent-searches">
              <RecentSearches
                searches={recentSearches}
                onSearchClick={handleSearch}
                onClearHistory={handleClearHistory}
              />
            </div>
          )}
        </div>
      )}

      {/* Floating Error Message Container */}
      {error && (
        <div className="floating-error-container">
          <ErrorMessage
            message={error.message}
            type={error.type}
            onDismiss={() => setError(null)}
          />
        </div>
      )}

      {/* Floating Detail Panel (selected book card at left) */}
      {selectedBook && (
        <div className="floating-detail-container animate-slide-in-detail">
          <BookDetail 
            book={selectedBook} 
            onBack={handleBackToList}
            isFavorite={isFavorite(selectedBook.key)}
            onToggleFavorite={toggleFavorite}
          />
        </div>
      )}

      {/* Bottom Drawer Panel (Horizontal Carousel for search results/favorites) */}
      {!selectedBook && (hasSearched || activeTab === 'favorites') && (
        <div className="bottom-drawer-panel">
          {/* Mobile swipe drawer handle */}
          <div 
            ref={dragHandleRef}
            className="drag-handle-container"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onClick={() => setSheetState(prev => prev === 'peek' ? 'half' : prev === 'half' ? 'full' : 'peek')}
          >
            <div className="drag-handle" />
          </div>

          {activeTab === 'search' ? (
            <BookList
              books={filteredAndSortedBooks}
              totalBooksCount={books.length}
              selectedBook={selectedBook}
              onSelectBook={handleSelectBook}
              hasSearched={hasSearched}
              loading={loading}
              onQuickSearch={handleSearch}
              onClearSearch={handleClearSearch}
              sortBy={sortBy}
              onSortChange={setSortBy}
              filterLanguage={filterLanguage}
              onLanguageChange={setFilterLanguage}
              availableLanguages={sortedLanguagesList}
              isFavorite={isFavorite}
              onToggleFavorite={toggleFavorite}
            />
          ) : (
            <div className="favorites-tab-content">
              <div className="favorites-tab-header">
                <h3>❤️ Meus Livros Salvos</h3>
                <span className="favorites-count">{favorites.length} livro(s)</span>
              </div>
              
              {favorites.length === 0 ? (
                <div className="favorites-empty-state">
                  <span className="empty-state-icon">📖</span>
                  <div>
                    <h4>Sua biblioteca está vazia</h4>
                    <p>Você ainda não favoritou nenhuma obra. Pesquise livros na barra superior e salve-os clicando no coração.</p>
                  </div>
                </div>
              ) : (
                <ul className="favorites-list book-list-results animate-fade-in">
                  {favorites.map((book, index) => (
                    <li key={book.key || index}>
                      <BookCard
                        book={book}
                        isSelected={selectedBook?.key === book.key}
                        onSelect={handleSelectBook}
                        isFavorite={true}
                        onToggleFavorite={toggleFavorite}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}

      {/* Map Area (100% viewport behind elements) */}
      <div className="map-area">
        <MapView 
          countries={countries} 
          activeCountry={activeCountry} 
          onSelectCountry={setActiveCountry} 
          theme={theme} 
          toggleTheme={toggleTheme}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          favoritesCount={favorites.length}
        />
        
        {/* Bottom Countries List Overlay (sits on the bottom right above bottom drawer) */}
        {countries.length > 0 && (
          <div className="bottom-countries-panel">
            <CountryList 
              countries={countries} 
              loadingCountries={loadingCountries} 
              activeCountry={activeCountry}
              onSelectCountry={setActiveCountry}
            />
          </div>
        )}
      </div>
    </div>
  )
}

export default App
