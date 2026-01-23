import axios from 'axios';

/**
 * Pokemon API service module
 * Handles all communication with the PokeAPI (https://pokeapi.co/)
 * Implements caching and batch requests for optimal performance
 */

const API_URL = 'https://pokeapi.co/api/v2';

// Cache for move types to avoid repeated API calls
const moveCache = new Map<string, string>();

/**
 * Fetch all Pokemon names and URLs for search/filtering
 * Limited to 2000 results for performance
 */
export const getAllPokemonNames = async () => {
  try {
    const response = await axios.get(`${API_URL}/pokemon?limit=2000`);
    return response.data.results;
  } catch (error) {
    console.error('Failed to fetch Pokemon names:', error);
    return [];
  }
};

/**
 * Fetch detailed data for multiple Pokemon in parallel
 * @param pokemonSummaryList Array of Pokemon summary objects with URLs
 */
export const getPokemonDetails = async (pokemonSummaryList: any[]) => {
  try {
    const promises = pokemonSummaryList.map(p => axios.get(p.url));
    const results = await Promise.all(promises);
    return results.map(r => r.data);
  } catch (error) {
    return [];
  }
};

// Get list of available types (fire, water, etc.)
export const getTypesList = async () => {
  try {
    const response = await axios.get(`${API_URL}/type`);
    return response.data.results;
  } catch (error) {
    return [];
  }
};

export const getPokemonByType = async (type: string) => {
  try {
    const response = await axios.get(`${API_URL}/type/${type}`);
    // Transform structure to match standard pokemon list
    return response.data.pokemon.map((p: any) => p.pokemon);
  } catch (error) {
    return [];
  }
};

export const getPokemonDescription = async (id: number | string) => {
  try {
    const response = await axios.get(`${API_URL}/pokemon-species/${id}`);
    const englishEntry = response.data.flavor_text_entries.find(
      (entry: any) => entry.language.name === 'en'
    );
    // Cleanup text formatting
    return englishEntry 
      ? englishEntry.flavor_text.replace(/[\n\f]/g, ' ') 
      : "No description available.";
  } catch (error) {
    return "Data not found.";
  }
};

// Recursive function to get full evolution chain
export const getEvolutionChain = async (id: number | string) => {
  try {
    const speciesResponse = await axios.get(`${API_URL}/pokemon-species/${id}`);
    const evoChainUrl = speciesResponse.data.evolution_chain.url;
    const evoResponse = await axios.get(evoChainUrl);
    
    const evoList: any[] = [];
    
    const traverseChain = (node: any) => {
      const urlParts = node.species.url.split('/').filter(Boolean);
      const speciesId = urlParts[urlParts.length - 1];
      
      evoList.push({
        name: node.species.name,
        id: speciesId,
        image: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${speciesId}.png`
      });

      if (node.evolves_to.length > 0) {
        node.evolves_to.forEach((child: any) => traverseChain(child));
      }
    };

    traverseChain(evoResponse.data.chain);
    return evoList;
  } catch (error) {
    return [];
  }
};

// Used when clicking on an evolution
export const getSinglePokemon = async (nameOrId: string) => {
  try {
    const response = await axios.get(`${API_URL}/pokemon/${nameOrId}`);
    return [response.data];
  } catch (error) {
    return [];
  }
};

export const getAbilityDescription = async (url: string) => {
  try {
    const response = await axios.get(url);
    const englishEntry = response.data.effect_entries.find(
      (entry: any) => entry.language.name === 'en'
    );
    return englishEntry ? englishEntry.short_effect : "No description available.";
  } catch (error) {
    return "Loading...";
  }
};

// Get move type with simple caching to avoid spamming requests
export const getMoveType = async (url: string) => {
  if (moveCache.has(url)) {
    return moveCache.get(url);
  }

  try {
    const response = await axios.get(url);
    const type = response.data.type.name;
    moveCache.set(url, type);
    return type;
  } catch (error) {
    return 'normal';
  }
};