// games.js — jogos da série e as regras de cada um (quais Pokémon e formas existem).
// Como saber quais Pokémon existem em um jogo? Cadeia de consultas na PokeAPI:
//   /version/{jogo} -> version_group -> pokedexes -> /pokedex/{nome} -> pokemon_entries
const GAMES = [
  { label: 'Geração I', games: [['red', 'Red'], ['blue', 'Blue'], ['yellow', 'Yellow']] },
  { label: 'Geração II', games: [['gold', 'Gold'], ['silver', 'Silver'], ['crystal', 'Crystal']] },
  { label: 'Geração III', games: [['ruby', 'Ruby'], ['sapphire', 'Sapphire'], ['emerald', 'Emerald'], ['firered', 'FireRed'], ['leafgreen', 'LeafGreen']] },
  { label: 'Geração IV', games: [['diamond', 'Diamond'], ['pearl', 'Pearl'], ['platinum', 'Platinum'], ['heartgold', 'HeartGold'], ['soulsilver', 'SoulSilver']] },
  { label: 'Geração V', games: [['black', 'Black'], ['white', 'White'], ['black-2', 'Black 2'], ['white-2', 'White 2']] },
  { label: 'Geração VI', games: [['x', 'X'], ['y', 'Y'], ['omega-ruby', 'Omega Ruby'], ['alpha-sapphire', 'Alpha Sapphire']] },
  { label: 'Geração VII', games: [['sun', 'Sun'], ['moon', 'Moon'], ['ultra-sun', 'Ultra Sun'], ['ultra-moon', 'Ultra Moon'], ['lets-go-pikachu', "Let's Go, Pikachu!"], ['lets-go-eevee', "Let's Go, Eevee!"]] },
  { label: 'Geração VIII', games: [['sword', 'Sword'], ['shield', 'Shield'], ['brilliant-diamond', 'Brilliant Diamond'], ['shining-pearl', 'Shining Pearl'], ['legends-arceus', 'Legends: Arceus']] },
  { label: 'Geração IX', games: [['scarlet', 'Scarlet'], ['violet', 'Violet']] }
];
const GAME_NAMES = new Map(GAMES.flatMap(g => g.games));
const gameLabel = version => GAME_NAMES.get(version) || version;

// Equipe geral: tudo liberado.
const ALL_RULES = { mega: true, primal: true, paradox: true, shiny: true, items: true };

// Regras de formas por grupo de versões (a PokeAPI não traz isso, então listamos aqui).
const MEGA_GROUPS = ['x-y', 'omega-ruby-alpha-sapphire', 'sun-moon', 'ultra-sun-ultra-moon', 'lets-go-pikachu-lets-go-eevee'];
const GEN1_GROUPS = ['red-blue', 'yellow']; // sem shiny e sem itens segurados

function rulesForGroup(group) {
  return {
    mega: MEGA_GROUPS.includes(group),
    primal: group === 'omega-ruby-alpha-sapphire',
    paradox: group === 'scarlet-violet',
    shiny: !GEN1_GROUPS.includes(group),
    items: !GEN1_GROUPS.includes(group)
  };
}

const gameDexCache = new Map();

// Devolve { version, group, entries: Map(id -> nome), allowed: Set(ids), rules }.
function loadGameDex(version) {
  if (!gameDexCache.has(version)) {
    const promise = (async () => {
      const ver = await fetchJSON(`${API_URL}/version/${version}`);
      const group = await fetchJSON(ver.version_group.url);
      const dexes = await Promise.all(group.pokedexes.map(d => fetchJSON(d.url))); // um jogo pode ter vários Pokédex
      const entries = new Map();
      dexes.forEach(dex => dex.pokemon_entries.forEach(e => entries.set(idFromUrl(e.pokemon_species.url), e.pokemon_species.name)));
      if (!entries.size) throw new Error(`A PokeAPI não tem a lista de Pokémon de ${gameLabel(version)}.`);
      return { version, group: group.name, entries, allowed: new Set(entries.keys()), rules: rulesForGroup(group.name) };
    })();
    gameDexCache.set(version, promise);
    promise.catch(() => gameDexCache.delete(version));
  }
  return gameDexCache.get(version);
}
