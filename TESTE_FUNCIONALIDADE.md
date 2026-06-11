# Relatório de Auditoria de Interações, Acessibilidade e Fluxo de Usuário

Este relatório documenta a auditoria funcional realizada na aplicação **Mapa dos Livros**, localizada em `C:\Users\augus\Facul\Materias\5Semestre\Tópicos\mapa do livros`. Foram analisados os componentes React em busca de bugs de interação, problemas de propagação de eventos (incluindo interações via teclado/acessibilidade), concorrência ou race conditions no mecanismo de buscas/sugestões, vazamento de estados na navegação de abas e falhas de sincronização bidirecional no mapa.

Abaixo estão detalhados os **6 problemas funcionais encontrados**, suas respectivas causas raízes técnicas e as propostas de correção cirúrgicas recomendadas.

---

## Sumário dos Problemas

1. [Bug de Propagação de Teclado no Card de Livro (Favoritos vs. Seleção de Card)](#1-bug-de-propagacao-de-teclado-no-card-de-livro-favoritos-vs-selecao-de-card)
2. [Race Condition e Dropdown Fantasma no Input de Busca (SearchBar)](#2-race-condition-e-dropdown-fantasma-no-input-de-busca-searchbar)
3. [Requisições Concorrentes Sem Cancelamento de Rede nas Sugestões (Debounce Abort)](#3-requisicoes-concorrentes-sem-cancelamento-de-rede-nas-sugestoes-debounce-abort)
4. [Ausência de Sincronização Bidirecional entre o Mapa e a Lista de Países (Marcador <-> Popup <-> Chip)](#4-ausencia-de-sincronizacao-bidirecional-entre-o-mapa-e-a-lista-de-paises-marcador---popup---chip)
5. [Erro de Evento Passivo no Console de Dispositivos Móveis (Bottom-Sheet TouchMove)](#5-erro-de-evento-passivo-no-console-de-dispositivos-moveis-bottom-sheet-touchmove)
6. [Vazamento de Estado de País Selecionado ao Alternar Abas (Tab Navigation State Leak)](#6-vazamento-de-estado-de-pais-selecionado-ao-alternar-abas-tab-navigation-state-leak)

---

### 1. Bug de Propagação de Teclado no Card de Livro (Favoritos vs. Seleção de Card)

#### Comportamento Observado:
Ao navegar pela aplicação utilizando o teclado (para fins de acessibilidade), quando o usuário move o foco (`Tab`) até o botão de favoritos (`.favorite-btn`) localizado dentro do card de um livro e pressiona `Enter` ou `Espaço`, o livro é favoritado com sucesso, mas a tela de detalhes do livro também é aberta imediatamente.

#### Causa Raiz:
No componente `BookCard.jsx`, o contêiner do card principal possui um manipulador `onKeyDown` (`handleKeyDown`) para permitir que o card seja ativado usando `Enter` ou `Espaço` quando focado:
```javascript
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect(book);
    }
  };
```
O botão de favorito interno intercepta o clique do mouse e chama `e.stopPropagation()`, o que evita a propagação do clique. No entanto, o botão não intercepta o evento de teclado `keydown`. Quando pressionado, o evento `keydown` borbulha do botão de favoritos até a div pai `.book-card`, onde o manipulador de teclado do card o intercepta e dispara `onSelect(book)`.

#### Correção Cirúrgica (`src/components/BookCard/BookCard.jsx`):
Para evitar que interações de teclado no botão de favorito ativem o clique do card, devemos impedir que eventos de teclado borbulhem do botão:

```diff
       {onToggleFavorite && (
         <button
           className={`favorite-btn ${isFavorite ? 'active' : ''}`}
           onClick={(e) => {
             e.stopPropagation();
             onToggleFavorite(book);
           }}
+          onKeyDown={(e) => {
+            e.stopPropagation();
+          }}
           title={isFavorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}
           aria-label={isFavorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}
         >
```

---

### 2. Race Condition e Dropdown Fantasma no Input de Busca (SearchBar)

#### Comportamento Observado:
Ao clicar em uma tag de busca recente (aba Explorar) ou em uma sugestão rápida de livro na tela de boas-vindas (como "Dom Casmurro"), o aplicativo realiza a pesquisa global corretamente e exibe os resultados na lista. No entanto, se a busca principal retornar muito rapidamente, o dropdown de sugestões de autocompletar da barra de buscas aparece "fantasma" por cima dos resultados, forçando o usuário a clicar fora do input para fechá-lo.

#### Causa Raiz:
Quando uma sugestão rápida ou busca recente é clicada no componente pai (`App.jsx`), a função `handleSearch(query)` atualiza a prop `value` da `SearchBar`. A `SearchBar` sincroniza seu estado local através do `useEffect`:
```javascript
  useEffect(() => {
    setQuery(value);
  }, [value]);
```
Isso altera o estado de `query`, o que dispara automaticamente o hook de debounce de sugestões (`useEffect` que escuta `[query]`). Embora a busca principal esteja ocorrendo e coloque o estado global de `loading` em `true` (o que limpa as sugestões temporariamente devido ao listener de loading), se a busca principal no Open Library ou Google Books resolver mais rápido do que a busca de sugestões pendente ou do que o timer do debounce (300ms), a variável `loadingRef.current` volta a ser `false` no `SearchBar`. Quando o timeout do debounce finalmente executa, ele encontra `loadingRef.current === false` e `skipSuggestions.current === false` (já que o skip só foi ativado em cliques locais), trazendo sugestões do livro e abrindo o dropdown de forma inoportuna.

#### Correção Cirúrgica (`src/components/SearchBar/SearchBar.jsx`):
Devemos instruir a `SearchBar` a pular a busca de sugestões se a alteração no estado local de `query` ocorreu devido a uma atualização externa da prop `value` (sinalizando que a busca já está ocorrendo ou que a query foi selecionada fora da barra de digitação manual).

```diff
   // Sync state if external value prop changes
   useEffect(() => {
-     setQuery(value);
+     if (value !== query) {
+       skipSuggestions.current = true;
+       setQuery(value);
+     }
   }, [value]);
```

---

### 3. Requisições Concorrentes Sem Cancelamento de Rede nas Sugestões (Debounce Abort)

#### Comportamento Observado:
Conexões de rede lentas sofrem com latência perceptível e desperdício de banda. À medida que o usuário digita no input de busca, requisições de autocomplete antigas continuam sendo executadas em segundo plano a nível de rede, mesmo que seus resultados sejam descartados localmente pela verificação de controle `active` na UI.

#### Causa Raiz:
No `SearchBar.jsx`, a função utilitária `fetchSuggestions` aceita um parâmetro `signal` (AbortSignal) para cancelamento. Contudo, na chamada do debounce dentro da `SearchBar`, o sinal de aborto não está sendo passado nem criado:
```javascript
  const handler = setTimeout(async () => {
    const results = await fetchSuggestions(query); // <--- AbortSignal ausente
    if (active && !loadingRef.current && !skipSuggestions.current) {
      setSuggestions(results);
      ...
```

#### Correção Cirúrgica (`src/components/SearchBar/SearchBar.jsx`):
Devemos instanciar um `AbortController` local para cada execução do debounce no `useEffect` de busca de sugestões e passá-lo para a chamada da API, abortando a requisição anterior no cleanup do hook.

```diff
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
+    const controller = new AbortController();
 
     const handler = setTimeout(async () => {
-      const results = await fetchSuggestions(query);
-      if (active && !loadingRef.current && !skipSuggestions.current) {
-        setSuggestions(results);
-        setShowDropdown(results.length > 0);
-        setFocusedIndex(-1);
-      }
+      try {
+        const results = await fetchSuggestions(query, controller.signal);
+        if (active && !loadingRef.current && !skipSuggestions.current) {
+          setSuggestions(results);
+          setShowDropdown(results.length > 0);
+          setFocusedIndex(-1);
+        }
+      } catch (err) {
+        if (err.name !== 'AbortError') {
+          console.error('[SearchBar] Erro ao buscar sugestões:', err);
+        }
+      }
     }, 300);
 
     return () => {
       active = false;
+      controller.abort();
       clearTimeout(handler);
     };
   }, [query]);
```

---

### 4. Ausência de Sincronização Bidirecional entre o Mapa e a Lista de Países (Marcador <-> Popup <-> Chip)

#### Comportamento Observado:
1. Quando o usuário clica em um chip de país na barra flutuante inferior (`CountryList`), a câmera do mapa foca no país (com `map.flyTo`), mas o popup nativo de informações do marcador correspondente no mapa **não abre automaticamente**.
2. Quando o usuário clica diretamente em um marcador de bandeira no mapa, o popup do Leaflet abre, mas o estado `activeCountry` no `App.jsx` não é atualizado, o que significa que o chip de país na barra flutuante inferior **não recebe o estilo ativo/focado**.
3. Clicar novamente no chip de país já ativo na barra inferior não remove a seleção (não realiza toggle).

#### Causa Raiz:
- O `App.jsx` não passa a função de atualizar o país selecionado (`setActiveCountry`) para o `MapView`.
- Os marcadores em `MapView.jsx` são renderizados sem manipuladores de evento (`eventHandlers`), impossibilitando atualizar o estado do React no clique.
- Não há referências (`refs`) salvas para cada marcador para disparar a abertura programática de popups de forma declarativa baseada na prop `activeCountry`.

#### Correção Cirúrgica:

##### Passo 4.1: Passar `onSelectCountry` para o `MapView` no `App.jsx`
```diff
       {/* Right Area: Map */}
       <div className="map-area">
-        <MapView countries={countries} activeCountry={activeCountry} theme={theme} />
+        <MapView 
+          countries={countries} 
+          activeCountry={activeCountry} 
+          onSelectCountry={setActiveCountry} 
+          theme={theme} 
+        />
```

##### Passo 4.2: Implementar um marcador gerenciado (`CountryMarker`) e a sincronização bidirecional em `src/components/MapView/MapView.jsx`
Substituiremos a lógica de renderização direta do marcador por um subcomponente focado `CountryMarker` que gerencia o estado do popup via React ref e escuta eventos de clique/fechamento do Leaflet:

```diff
-import { MapContainer, TileLayer, Marker, Popup, useMap, ZoomControl } from 'react-leaflet';
+import { MapContainer, TileLayer, Marker, Popup, useMap, ZoomControl } from 'react-leaflet';
 import L from 'leaflet';
-import { useEffect, useRef } from 'react';
+import { useEffect, useRef } from 'react';
 import './MapView.css';
 
+// Subcomponente para sincronizar o Popup do Marcador com o Estado do React
+function CountryMarker({ country, isActive, activeCountry, onSelectCountry }) {
+  const markerRef = useRef(null);
+
+  useEffect(() => {
+    if (isActive && markerRef.current) {
+      if (!markerRef.current.isPopupOpen()) {
+        markerRef.current.openPopup();
+      }
+    } else if (!isActive && markerRef.current) {
+      if (markerRef.current.isPopupOpen()) {
+        markerRef.current.closePopup();
+      }
+    }
+  }, [isActive]);
+
+  const flagIcon = L.divIcon({
+    html: `
+      <div class="custom-flag-marker-container ${isActive ? 'is-active' : ''}">
+        <div class="pulse-ring ring-1"></div>
+        <div class="pulse-ring ring-2"></div>
+        <div class="pulse-ring ring-3"></div>
+        <img class="custom-flag-image" src="${country.flags.svg}" alt="${country.name.common}" />
+      </div>
+    `,
+    className: 'custom-flag-marker-div',
+    iconSize: [40, 28],
+    iconAnchor: [20, 14],
+    popupAnchor: [0, -14]
+  });
+
+  return (
+    <Marker
+      ref={markerRef}
+      position={[country.latlng[0], country.latlng[1]]}
      icon={flagIcon}
+      eventHandlers={{
+        click: () => {
+          if (onSelectCountry) {
+            onSelectCountry(country);
+          }
+        },
+        popupclose: () => {
+          // Se o popup fechar por clique manual no 'X' e ele era o ativo, remove do estado do React
+          if (onSelectCountry && activeCountry && activeCountry.cca3 === country.cca3) {
+            onSelectCountry(null);
+          }
+        }
+      }}
+    >
+      <Popup>
+        <div className="popup-content">
+          <span className="popup-name">{country.translations?.por?.common || country.name.common}</span>
+          <span className="popup-info">Região: {country.region}</span>
+          <span className="popup-info">
+            População: {country.population.toLocaleString('pt-BR')}
+          </span>
+        </div>
+      </Popup>
+    </Marker>
+  );
+}
```

Ajustar a declaração principal de `MapView`:
```diff
-function MapView({ countries, activeCountry, theme }) {
+function MapView({ countries, activeCountry, onSelectCountry, theme }) {
   return (
     <div className={`map-view map-theme-${theme}`}>
       <MapContainer
         center={[20, 0]}
         zoom={2}
         zoomControl={false}
         style={{ height: '100%', width: '100%' }}
       >
         <ZoomControl position="topright" />
         <MapControls countries={countries} theme={theme} />
 
         <TileLayer
           attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
           url={theme === 'light' 
             ? "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png" 
             : "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"}
         />
 
         <MapUpdater countries={countries} activeCountry={activeCountry} />
 
         {countries.map((country, index) => {
           const isActive = activeCountry && activeCountry.cca3 === country.cca3;
-          
-          const flagIcon = L.divIcon({
-            html: `
-              <div class="custom-flag-marker-container ${isActive ? 'is-active' : ''}">
-                <div class="pulse-ring ring-1"></div>
-                <div class="pulse-ring ring-2"></div>
-                <div class="pulse-ring ring-3"></div>
-                <img class="custom-flag-image" src="${country.flags.svg}" alt="${country.name.common}" />
-              </div>
-            `,
-            className: 'custom-flag-marker-div',
-            iconSize: [40, 28],
-            iconAnchor: [20, 14],
-            popupAnchor: [0, -14]
-          });
-
-          return (
-            <Marker
-              key={country.cca3 || index}
-              position={[country.latlng[0], country.latlng[1]]}
-              icon={flagIcon}
-            >
-              <Popup>
-                <div className="popup-content">
-                  <span className="popup-name">{country.translations?.por?.common || country.name.common}</span>
-                  <span className="popup-info">Região: {country.region}</span>
-                  <span className="popup-info">
-                    População: {country.population.toLocaleString('pt-BR')}
-                  </span>
-                </div>
-              </Popup>
-            </Marker>
-          );
+          return (
+            <CountryMarker
+              key={country.cca3 || index}
+              country={country}
+              isActive={isActive}
+              activeCountry={activeCountry}
+              onSelectCountry={onSelectCountry}
+            />
+          );
         })}
       </MapContainer>
     </div>
   );
 }
```

##### Passo 4.3: Toggle de Desmarcação no `CountryList.jsx`
Para habilitar que um chip de país ativo seja desmarcado ao receber um segundo clique:
```diff
  const handleSelectCountryClick = (country) => {
    if (activeCountry && activeCountry.cca3 === country.cca3) {
      onSelectCountry(null);
    } else {
      onSelectCountry(country);
    }
  };
```
E usar no JSX de `CountryList.jsx`:
```diff
               <div 
                 className={`country-chip ${isActive ? 'active' : ''}`} 
-                onClick={() => onSelectCountry && onSelectCountry(country)}
+                onClick={() => onSelectCountry && handleSelectCountryClick(country)}
```

---

### 5. Erro de Evento Passivo no Console de Dispositivos Móveis (Bottom-Sheet TouchMove)

#### Comportamento Observado:
Ao arrastar a barra superior do painel inferior (bottom-sheet) em um smartphone Android ou iOS, a barra não desliza suavemente ou joga o seguinte erro no console:
`[Intervention] Unable to preventDefault inside passive event listener invocation due to target being treated as passive.`

#### Causa Raiz:
No arquivo `App.jsx`, o listener de toque `onTouchMove={handleTouchMove}` é adicionado de maneira declarativa pelo React. Nos navegadores móveis modernos, listeners de touchmove são implicitamente considerados `passive` para maximizar a performance da rolagem natural. Quando a função do evento executa `e.preventDefault()`, o navegador bloqueia a chamada e emite a intervenção de erro.

#### Correção Cirúrgica (`src/App.jsx`):
Para contornar o problema, devemos capturar a referência do elemento de arraste e configurar manualmente o listener de touch no React através de um `useEffect` com a opção `{ passive: false }`.

```diff
   // Tablet and Mobile Layout States
   const [sidebarOpen, setSidebarOpen] = useState(true)
   const [sheetState, setSheetState] = useState('half') // 'peek' | 'half' | 'full'
   const [startY, setStartY] = useState(0)
+  const dragHandleRef = useRef(null)
 
   // AbortController ref for race conditions prevention
   const activeAbortController = useRef(null)
 
   ...
 
   const handleTouchMove = (e) => {
     if (sheetState === 'full' && e.target.closest('.sidebar-content')) {
       // Allow scroll of the list content itself
       return
     }
     if (e.target.closest('.drag-handle-container')) {
       e.preventDefault()
     }
   }
 
+  // Efeito para registrar o touchmove de forma não passiva e evitar avisos de console
+  useEffect(() => {
+    const dragEl = dragHandleRef.current;
+    if (dragEl) {
+      dragEl.addEventListener('touchmove', handleTouchMove, { passive: false });
+    }
+    return () => {
+      if (dragEl) {
+        dragEl.removeEventListener('touchmove', handleTouchMove);
+      }
+    };
+  }, [sheetState]); // Recarrega se sheetState mudar para que a lógica dentro de handleTouchMove use o estado atual
```

Remover a chamada direta no JSX da div da barra de arrasto:
```diff
         {/* Mobile drag handle */}
         <div 
+          ref={dragHandleRef}
           className="drag-handle-container"
           onTouchStart={handleTouchStart}
-          onTouchMove={handleTouchMove}
           onTouchEnd={handleTouchEnd}
           onClick={() => setSheetState(prev => prev === 'peek' ? 'half' : prev === 'half' ? 'full' : 'peek')}
         >
```

---

### 6. Vazamento de Estado de País Selecionado ao Alternar Abas (Tab Navigation State Leak)

#### Comportamento Observado:
Se o usuário selecionar um país no mapa a partir de um livro pesquisado (ex: "Espanha" na aba Explorar), alternar para a aba de "Favoritos" fará com que o painel de detalhes e a lista de países inferiores sumam, mas o mapa continuará fixado na Espanha com o marcador de bandeira selecionado e pulsando. Isso causa estranheza e dessincronização visual, pois o contexto das duas abas se mistura no mapa.

#### Causa Raiz:
Nas funções de clique para alternar de abas no `App.jsx`, o estado de livro selecionado (`selectedBook`), os países do livro (`countries`) e os erros são devidamente resetados, mas o estado de país focado (`activeCountry`) é deixado intacto.

#### Correção Cirúrgica (`src/App.jsx`):
Adicionar o reset de `activeCountry` nos botões de alternação de abas.

```diff
         {/* Tab System Bar */}
         <div className="sidebar-tabs">
           <button 
             className={`tab-btn ${activeTab === 'search' ? 'active' : ''}`}
             onClick={() => {
               setActiveTab('search')
               setSelectedBook(null)
               setCountries([])
+              setActiveCountry(null)
               setError(null)
             }}
           >
             🔍 Explorar
           </button>
           <button 
             className={`tab-btn ${activeTab === 'favorites' ? 'active' : ''}`}
             onClick={() => {
               setActiveTab('favorites')
               setSelectedBook(null)
               setCountries([])
+              setActiveCountry(null)
               setError(null)
             }}
           >
             ❤️ Favoritos <span className="favorites-badge">{favorites.length}</span>
           </button>
         </div>
```

---

## Conclusão e Próximos Passos
Esta auditoria de QA funcional revela que o aplicativo possui excelente separação de componentes, porém sofre com problemas clássicos de **propagações indesejadas de eventos**, **concorrência de requisições assíncronas (race conditions)** e **dessincronização entre estados declarativos (React) e imperativos (Leaflet)**.

A aplicação das correções sugeridas no formato diff acima eliminará completamente esses problemas de interação, garantindo fluidez e consistência de uso no ambiente desktop e mobile.

*Observação: Conforme o mandato do usuário, os arquivos de código-fonte (.jsx) não foram alterados ainda. O plano aguarda a sua aprovação explícita para que as modificações sejam realizadas com segurança.*
