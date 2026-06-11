import './CountryList.css';

function CountryList({ countries, loadingCountries, activeCountry, onSelectCountry }) {
  const handleSelectCountryClick = (country) => {
    if (onSelectCountry) {
      if (activeCountry && activeCountry.cca3 === country.cca3) {
        onSelectCountry(null);
      } else {
        onSelectCountry(country);
      }
    }
  };

  const handleKeyDown = (e, country) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleSelectCountryClick(country);
    }
  };

  if (loadingCountries) {
    return (
      <div className="country-list">
        <p className="country-list-loading">⏳ Carregando países...</p>
      </div>
    );
  }

  if (!countries || countries.length === 0) {
    return null;
  }

  return (
    <div className="country-list">
      <div className="country-list-header">
        <h3>🌍 Países que falam este idioma</h3>
        <span className="country-list-count">{countries.length}</span>
      </div>

      <ul className="country-list-items">
        {countries.map((country, index) => {
          const isActive = activeCountry && activeCountry.cca3 === country.cca3;
          const countryName = country.translations?.por?.common || country.name.common;
          return (
            <li key={country.cca3 || index}>
              <div 
                className={`country-chip ${isActive ? 'active' : ''}`} 
                onClick={() => handleSelectCountryClick(country)}
                onKeyDown={(e) => handleKeyDown(e, country)}
                role="button"
                tabIndex={0}
                aria-pressed={isActive}
                aria-label={`Visualizar no mapa: ${countryName}`}
                style={{ cursor: 'pointer' }}
              >
                <img
                  className="country-chip-flag"
                  src={country.flags.svg}
                  alt={`Bandeira - ${countryName}`}
                  width={24}
                />
                <span className="country-chip-name">{countryName}</span>
                <span className="country-chip-region">{country.region}</span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default CountryList;
