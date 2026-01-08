import { useState, useEffect, useMemo } from 'react';
import { 
  getAllPokemonNames, 
  getPokemonDetails, 
  getTypesList, 
  getPokemonByType,
} from './services/pokemonService';
import { PokemonModal } from './components/PokemonModal';

function App() {
  // Data states
  const [masterList, setMasterList] = useState<any[]>([]); 
  const [displayList, setDisplayList] = useState<any[]>([]); 
  const [types, setTypes] = useState<any[]>([]);
  
  // UI/Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selectedPokemon, setSelectedPokemon] = useState<any>(null);
  
  // Customization states
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [cardSize, setCardSize] = useState(140);
  const [showFavorites, setShowFavorites] = useState(false);

  const itemsPerPage = 50; 

  // Load favorites from local storage
  const [favorites, setFavorites] = useState<number[]>(() => {
    const saved = localStorage.getItem('pokedex_favorites');
    return saved ? JSON.parse(saved) : [];
  });
  
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Initial load
  useEffect(() => {
    getAllPokemonNames().then(setMasterList);
    getTypesList().then(setTypes);
  }, []);

  // Save favorites whenever they change
  useEffect(() => {
    localStorage.setItem('pokedex_favorites', JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = (id: number) => {
    if (favorites.includes(id)) {
      setFavorites(prev => prev.filter(favId => favId !== id));
    } else {
      setFavorites(prev => [...prev, id]);
    }
  };

  // Handle data source change (All vs Type filter)
  useEffect(() => {
    const fetchByFilter = async () => {
      setLoading(true);
      setPage(0);
      
      let list = [];
      if (selectedType) {
        list = await getPokemonByType(selectedType);
      } else {
        list = await getAllPokemonNames();
      }
      setMasterList(list);
      setLoading(false);
    };

    fetchByFilter();
  }, [selectedType]);

  // Main filtering logic (Search term + ID + Favorites)
  const filteredNames = useMemo(() => {
    return masterList.filter(p => {
      const urlParts = p.url.split('/').filter(Boolean);
      const id = parseInt(urlParts[urlParts.length - 1]);

      if (showFavorites && !favorites.includes(id)) return false;

      const term = searchTerm.toLowerCase();
      // Search by name or ID
      return p.name.toLowerCase().includes(term) || id.toString().startsWith(term);
    });
  }, [masterList, searchTerm, showFavorites, favorites]);

  // Pagination and detailed data fetching
  useEffect(() => {
    const loadDetails = async () => {
      const start = page * itemsPerPage;
      const end = start + itemsPerPage;
      const subset = filteredNames.slice(start, end);
      
      if (subset.length > 0) {
        const details = await getPokemonDetails(subset);
        setDisplayList(details);
      } else {
        setDisplayList([]);
      }
    };

    const timer = setTimeout(() => loadDetails(), 200);
    return () => clearTimeout(timer);
  }, [filteredNames, page]);

  return (
    <div className="app-container">
      <header className="pixel-card header-main">
        <h1 className="title-mobile">POKÉDEX</h1>
        
        <div className="controls-group">
          <select 
            className={`pixel-select ${selectedType}`}
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
          >
            <option value="">ALL TYPES</option>
            {types.map((t) => (
              <option key={t.name} value={t.name} className={t.name}>
                {t.name.toUpperCase()}
              </option>
            ))}
          </select>

          <input 
            type="text" 
            placeholder="SEARCH..." 
            className="pixel-input"
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setPage(0); }} 
          />

          <button 
            className={`pixel-card fav-filter-btn ${showFavorites ? 'active' : ''}`}
            onClick={() => setShowFavorites(!showFavorites)}
            title="Show Favorites Only"
          >
            {showFavorites ? '❤️ ONLY' : '🤍 ALL'}
          </button>
          
          <div className="zoom-control">
            <span style={{fontSize: '10px'}}>ZOOM</span>
            <input 
              type="range" min="80" max="300" 
              value={cardSize} 
              onChange={(e) => setCardSize(Number(e.target.value))}
              className="pixel-slider"
            />
          </div>

          <button 
            className="pixel-card theme-toggle" 
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
          >
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
        </div>
      </header>

      <main className="content">
        {loading && masterList.length === 0 ? (
          <div className="loader">LOADING DATA...</div>
        ) : (
          <div 
            className="pokemon-grid" 
            style={{ 
              gridTemplateColumns: `repeat(auto-fill, minmax(${cardSize}px, 1fr))` 
            }}
          >
            {displayList.map((p) => (
              <div key={p.id} className="pixel-card pokemon-item" onClick={() => setSelectedPokemon(p)}>
                {favorites.includes(p.id) && <span className="fav-marker">❤️</span>}
                <img src={p.sprites.front_default} alt={p.name} />
                <p style={{ margin: '5px 0' }}>#{p.id} {p.name}</p>
                <div className="types-mini">
                  {p.types.map((t: any) => (
                    <span key={t.type.name} className={`type-badge ${t.type.name}`}>
                      {t.type.name}
                    </span>
                  ))}
                </div>
              </div>
            ))}
            {displayList.length === 0 && !loading && (
               <p style={{ gridColumn: '1/-1', textAlign: 'center' }}>
                 {showFavorites ? "NO FAVORITES YET." : "NO POKÉMON FOUND"}
               </p>
            )}
          </div>
        )}
      </main>

      <footer className="pagination">
        <button className="pixel-card" disabled={page === 0} onClick={() => setPage(p => p - 1)}>PREV</button>
        <span className="page-indicator">{filteredNames.length} FOUND - PAGE {page + 1}</span>
        <button 
          className="pixel-card" 
          disabled={(page + 1) * itemsPerPage >= filteredNames.length} 
          onClick={() => setPage(p => p + 1)}
        >
          NEXT
        </button>
      </footer>

      {selectedPokemon && (
        <PokemonModal 
          pokemon={selectedPokemon} 
          onClose={() => setSelectedPokemon(null)} 
          onSelectPokemon={(p: any) => setSelectedPokemon(p)}
          isFavorite={favorites.includes(selectedPokemon.id)}
          onToggleFavorite={() => toggleFavorite(selectedPokemon.id)}
        />
      )}
    </div>
  );
}

export default App;