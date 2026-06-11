import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useEffect, useRef } from 'react';
import './MapView.css';

function MapUpdater({ countries, activeCountry }) {
  const map = useMap();

  useEffect(() => {
    if (countries.length > 0) {
      const bounds = L.latLngBounds(
        countries.map((country) => [country.latlng[0], country.latlng[1]])
      );
      if (!activeCountry) {
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 5 });
      }
    }
  }, [countries, map]);

  useEffect(() => {
    if (activeCountry && activeCountry.latlng) {
      map.flyTo([activeCountry.latlng[0], activeCountry.latlng[1]], 6, {
        animate: true,
        duration: 1.5
      });
    }
  }, [activeCountry, map]);

  return null;
}

function MapControlDeck({ 
  theme, 
  toggleTheme, 
  activeTab, 
  setActiveTab, 
  favoritesCount, 
  countries 
}) {
  const map = useMap();
  const containerRef = useRef(null);

  useEffect(() => {
    if (containerRef.current) {
      // Prevent clicks and scroll zoom from bubbling up to the map layer
      L.DomEvent.disableClickPropagation(containerRef.current);
      L.DomEvent.disableScrollPropagation(containerRef.current);
    }
  }, []);

  const handleZoomIn = () => {
    map.zoomIn();
  };

  const handleZoomOut = () => {
    map.zoomOut();
  };

  const handleResetZoom = () => {
    if (countries.length > 0) {
      const bounds = L.latLngBounds(
        countries.map((country) => [country.latlng[0], country.latlng[1]])
      );
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 5 });
    } else {
      map.flyTo([20, 0], 2, {
        animate: true,
        duration: 1.5
      });
    }
  };

  const handleToggleFavorites = () => {
    if (activeTab === 'favorites') {
      setActiveTab('search');
    } else {
      setActiveTab('favorites');
    }
  };

  return (
    <div className="map-control-deck" ref={containerRef}>
      {/* 1. Favorites Button */}
      <button 
        className={`deck-btn fav-btn ${activeTab === 'favorites' ? 'active' : ''}`}
        onClick={handleToggleFavorites}
        title="Meus Livros Favoritos"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" className="deck-icon heart-icon">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
        </svg>
        {favoritesCount > 0 && <span className="deck-fav-badge">{favoritesCount}</span>}
      </button>

      {/* 2. Theme Toggle Button */}
      <button 
        className="deck-btn theme-btn"
        onClick={toggleTheme}
        title={theme === 'dark' ? 'Alternar para tema claro' : 'Alternar para tema escuro'}
      >
        {theme === 'dark' ? (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="deck-icon">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="deck-icon">
            <circle cx="12" cy="12" r="5"></circle>
            <line x1="12" y1="1" x2="12" y2="3"></line>
            <line x1="12" y1="21" x2="12" y2="23"></line>
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
            <line x1="1" y1="12" x2="3" y2="12"></line>
            <line x1="21" y1="12" x2="23" y2="12"></line>
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
          </svg>
        )}
      </button>

      <div className="deck-divider"></div>

      {/* 3. Zoom In Button */}
      <button className="deck-btn zoom-in-btn" onClick={handleZoomIn} title="Aumentar Zoom">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="deck-icon">
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
      </button>

      {/* 4. Zoom Out Button */}
      <button className="deck-btn zoom-out-btn" onClick={handleZoomOut} title="Diminuir Zoom">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="deck-icon">
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
      </button>

      {/* 5. Reset Camera Button */}
      <button className="deck-btn reset-zoom-btn" onClick={handleResetZoom} title="Resetar Câmera do Mapa">
        <svg className="deck-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" className="icon-circle"></circle>
          <line x1="12" y1="2" x2="12" y2="6" className="icon-line"></line>
          <line x1="12" y1="18" x2="12" y2="22" className="icon-line"></line>
          <line x1="2" y1="12" x2="6" y2="12" className="icon-line"></line>
          <line x1="18" y1="12" x2="22" y2="12" className="icon-line"></line>
          <circle cx="12" cy="12" r="3" className="icon-center"></circle>
        </svg>
      </button>
    </div>
  );
}

// Subcomponente para sincronizar o Popup do Marcador com o Estado do React
function CountryMarker({ country, isActive, activeCountry, onSelectCountry }) {
  const markerRef = useRef(null);

  useEffect(() => {
    if (isActive && markerRef.current) {
      if (!markerRef.current.isPopupOpen()) {
        markerRef.current.openPopup();
      }
    } else if (!isActive && markerRef.current) {
      if (markerRef.current.isPopupOpen()) {
        markerRef.current.closePopup();
      }
    }
  }, [isActive]);

  const flagIcon = L.divIcon({
    html: `
      <div class="custom-flag-marker-container ${isActive ? 'is-active' : ''}">
        <div class="pulse-ring ring-1"></div>
        <div class="pulse-ring ring-2"></div>
        <div class="pulse-ring ring-3"></div>
        <img class="custom-flag-image" src="${country.flags.svg}" alt="${country.name.common}" />
      </div>
    `,
    className: 'custom-flag-marker-div',
    iconSize: [40, 28],
    iconAnchor: [20, 14],
    popupAnchor: [0, -14]
  });

  return (
    <Marker
      ref={markerRef}
      position={[country.latlng[0], country.latlng[1]]}
      icon={flagIcon}
      eventHandlers={{
        click: () => {
          if (onSelectCountry) {
            onSelectCountry(country);
          }
        },
        popupclose: () => {
          // Se o popup fechar por clique manual no 'X' e ele era o ativo, remove do estado do React
          if (onSelectCountry && activeCountry && activeCountry.cca3 === country.cca3) {
            onSelectCountry(null);
          }
        }
      }}
    >
      <Popup>
        <div className="popup-content">
          <span className="popup-name">{country.translations?.por?.common || country.name.common}</span>
          <span className="popup-info">Região: {country.region}</span>
          <span className="popup-info">
            População: {country.population.toLocaleString('pt-BR')}
          </span>
        </div>
      </Popup>
    </Marker>
  );
}

function MapView({ 
  countries, 
  activeCountry, 
  onSelectCountry, 
  theme, 
  toggleTheme,
  activeTab,
  setActiveTab,
  favoritesCount 
}) {
  return (
    <div className={`map-view map-theme-${theme}`}>
      <MapContainer
        center={[20, 0]}
        zoom={2}
        zoomControl={false}
        style={{ height: '100%', width: '100%' }}
      >
        <MapControlDeck 
          countries={countries} 
          theme={theme} 
          toggleTheme={toggleTheme}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          favoritesCount={favoritesCount}
        />

        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url={theme === 'light' 
            ? "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png" 
            : "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"}
        />

        <MapUpdater countries={countries} activeCountry={activeCountry} />

        {countries.map((country, index) => {
          const isActive = activeCountry && activeCountry.cca3 === country.cca3;
          return (
            <CountryMarker
              key={country.cca3 || index}
              country={country}
              isActive={isActive}
              activeCountry={activeCountry}
              onSelectCountry={onSelectCountry}
            />
          );
        })}
      </MapContainer>
    </div>
  );
}

export default MapView;
