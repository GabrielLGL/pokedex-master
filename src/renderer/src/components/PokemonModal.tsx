import { useState, useEffect } from 'react';
import {
  getPokemonDescription,
  getEvolutionChain,
  getSinglePokemon,
  getAbilityDescription,
  getMoveType
} from '../services/pokemonService';
import { calculateWeaknesses as calcWeak } from '../utils/typeChart';
import './PokemonModal.scss';

/**
 * Sub-component for displaying Pokemon moves with their types
 * Fetches move type asynchronously to avoid blocking the UI
 */
const MoveTag = ({ move }: { move: any }) => {
  const [type, setType] = useState('');
  useEffect(() => {
    getMoveType(move.url).then(setType);
  }, [move.url]);
  return <span className={`move-tag ${type}`}>{move.name.replace('-', ' ')}</span>;
};

/**
 * Modal component displaying detailed Pokemon information
 * Shows stats, evolutions, abilities, moves, and type weaknesses
 */
export const PokemonModal = ({
  pokemon,
  onClose,
  onSelectPokemon,
  isFavorite,
  onToggleFavorite
}: any) => {
  const [description, setDescription] = useState('Loading...');
  const [evolutions, setEvolutions] = useState<any[]>([]);
  const [isShiny, setIsShiny] = useState(false);
  const [abilityDesc, setAbilityDesc] = useState<Record<string, string>>({});
  const [statView, setStatView] = useState<'bars' | 'radar'>('bars');

  if (!pokemon) return null;

  useEffect(() => {
    // Reset component state when Pokemon changes
    setDescription('Loading...');
    setEvolutions([]);
    setIsShiny(false);
    setAbilityDesc({});
    
    // Fetch detailed data
    getPokemonDescription(pokemon.id).then(setDescription);
    getEvolutionChain(pokemon.id).then(setEvolutions);

    pokemon.abilities.forEach(async (a: any) => {
      const desc = await getAbilityDescription(a.ability.url);
      setAbilityDesc(prev => ({ ...prev, [a.ability.name]: desc }));
    });
  }, [pokemon.id]);

  const handleEvoClick = async (evoId: string) => {
    const newData = await getSinglePokemon(evoId);
    if (newData && newData.length > 0) onSelectPokemon(newData[0]);
  };

  const playCry = () => {
    const audio = new Audio(pokemon.cries.latest);
    audio.volume = 0.5;
    audio.play();
  };

  const spriteUrl = isShiny 
    ? (pokemon.sprites.other['official-artwork'].front_shiny || pokemon.sprites.front_shiny)
    : pokemon.sprites.other['official-artwork'].front_default;

  // Calculate strategic data
  const typeNames = pokemon.types.map((t: any) => t.type.name);
  const weaknesses = calcWeak(typeNames);
  const weakList = Object.entries(weaknesses).filter(([_, val]) => val > 1);
  const resistList = Object.entries(weaknesses).filter(([_, val]) => val < 1);

  // SVG Radar Chart Logic
  const generateRadarPoints = () => {
    const stats = pokemon.stats;
    const maxVal = 150; 
    const centerX = 100;
    const centerY = 100;
    const radius = 90;
    
    return stats.map((s: any, i: number) => {
      const value = Math.min(s.base_stat, maxVal);
      const ratio = value / maxVal;
      // Angle calculation starting from -90deg
      const angle = (Math.PI * 2 * i) / 6 - (Math.PI / 2);
      
      const x = centerX + radius * ratio * Math.cos(angle);
      const y = centerY + radius * ratio * Math.sin(angle);
      return `${x},${y}`;
    }).join(' ');
  };

  const getStatColor = (value: number) => {
    const hue = Math.min((value / 150) * 120, 120);
    return `hsl(${hue}, 85%, 45%)`;
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content pixel-card" onClick={e => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>X</button>
        
        <div className="modal-header">
          <h2>#{pokemon.id} {pokemon.name.toUpperCase()}</h2>
          <div className="types">
            {pokemon.types.map((t: any) => (
              <span key={t.type.name} className={`type-badge ${t.type.name}`}>{t.type.name}</span>
            ))}
          </div>
        </div>

        <div className="description-box"><p>“ {description} ”</p></div>
        
        <div className="modal-body">
          {/* Left Column: Image & Interactions */}
          <div className="image-section">
            <img src={spriteUrl} alt={pokemon.name} />
            <div className="button-group">
                <button className="pixel-card cry-button" onClick={playCry}>🔈</button>
                <button className={`pixel-card shiny-btn ${isShiny ? 'active' : ''}`} onClick={() => setIsShiny(!isShiny)}>✨</button>
                <button className={`pixel-card fav-btn ${isFavorite ? 'loved' : ''}`} onClick={onToggleFavorite}>{isFavorite ? '❤️' : '🤍'}</button>
            </div>

            <div className="abilities-section">
              <h3>ABILITIES</h3>
              <div className="ability-list">
                {pokemon.abilities.map((a: any) => (
                  <div key={a.ability.name} className="ability-badge">
                    {a.ability.name.replace('-', ' ')}
                    {a.is_hidden && <span className="hidden-tag">(H)</span>}
                    <span className="tooltip-text">{abilityDesc[a.ability.name] || "Loading..."}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Stats & Moves */}
          <div className="right-column" style={{flex: 1}}>
            <div className="stats-header-row">
              <h3>BASE STATS</h3>
              <div className="view-toggle">
                <button className={statView === 'bars' ? 'active' : ''} onClick={() => setStatView('bars')} title="Bar View">📊</button>
                <button className={statView === 'radar' ? 'active' : ''} onClick={() => setStatView('radar')} title="Radar View">🕸️</button>
              </div>
            </div>

            <div className="stats-section-container">
              {statView === 'bars' && (
                <div className="bars-view">
                  {pokemon.stats.map((s: any) => (
                    <div key={s.stat.name} className="stat-row">
                      <div className="stat-info" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
                        <span>{s.stat.name.replace('special-', 'sp.').toUpperCase()}</span>
                        <span style={{ fontWeight: 'bold' }}>{s.base_stat}</span>
                      </div>
                      <div className="stat-bar-bg" style={{ background: 'rgba(0,0,0,0.3)', marginTop: '2px' }}>
                        <div className="stat-bar-fill" style={{ width: `${Math.min((s.base_stat / 150) * 100, 100)}%`, backgroundColor: getStatColor(s.base_stat), transition: 'width 0.5s ease' }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {statView === 'radar' && (
                <div className="radar-view">
                  <svg viewBox="0 0 200 200" className="radar-svg">
                    {/* Background Grid */}
                    <polygon points="100,10 178,55 178,145 100,190 22,145 22,55" fill="rgba(255,255,255,0.1)" stroke="var(--border-color)" strokeWidth="1" />
                    <polygon points="100,55 139,77.5 139,122.5 100,145 61,122.5 61,77.5" fill="none" stroke="var(--border-color)" strokeWidth="0.5" opacity="0.5" />
                    {/* Axes */}
                    {[0, 60, 120, 180, 240, 300].map(deg => {
                        const rad = (deg * Math.PI) / 180;
                        const x2 = 100 + 90 * Math.sin(rad);
                        const y2 = 100 - 90 * Math.cos(rad);
                        return <line key={deg} x1="100" y1="100" x2={x2} y2={y2} stroke="var(--border-color)" strokeWidth="0.5" opacity="0.3" />;
                    })}
                    {/* Data Shape */}
                    <polygon points={generateRadarPoints()} fill="rgba(100, 255, 100, 0.4)" stroke="#50ff50" strokeWidth="2" />
                    {/* Labels */}
                    <text x="100" y="8" textAnchor="middle" fontSize="8" fill="var(--text-color)">HP</text>
                    <text x="190" y="55" textAnchor="middle" fontSize="8" fill="var(--text-color)">ATK</text>
                    <text x="190" y="150" textAnchor="middle" fontSize="8" fill="var(--text-color)">DEF</text>
                    <text x="100" y="198" textAnchor="middle" fontSize="8" fill="var(--text-color)">SPD</text>
                    <text x="10" y="150" textAnchor="middle" fontSize="8" fill="var(--text-color)">SP.D</text>
                    <text x="10" y="55" textAnchor="middle" fontSize="8" fill="var(--text-color)">SP.A</text>
                  </svg>
                  <div className="radar-legend">Total: {pokemon.stats.reduce((acc:number, s:any) => acc + s.base_stat, 0)}</div>
                </div>
              )}
            </div>

            <div className="strategy-section">
               <div className="strat-mini">
                 <div className="weak-row"><span>WEAK:</span> {weakList.map(([t,v]) => <span key={t} className={`dot ${t}`} title={`${t} x${v}`}></span>)}</div>
                 <div className="resist-row"><span>RESIST:</span> {resistList.map(([t,v]) => <span key={t} className={`dot ${t}`} title={`${t} x${v}`}></span>)}</div>
               </div>
            </div>
            
            <div className="moves-section">
              <h3>MOVES POOL ({pokemon.moves.length})</h3>
              <div className="moves-grid">
                {pokemon.moves.map((m: any) => <MoveTag key={m.move.name} move={m.move} />)}
              </div>
            </div>
          </div>
        </div>

        {evolutions.length > 1 && (
          <div className="evolution-section">
            <h3>EVOLUTION FAMILY</h3>
            <div className="evo-row">
              {evolutions.map((evo) => (
                <div key={evo.id} className="evo-item" onClick={() => handleEvoClick(evo.id)}>
                  <img src={evo.image} alt={evo.name} />
                  <span>{evo.name}</span>
                  {evo.id == pokemon.id && <div className="current-marker">▲</div>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};