// team.js — estado da equipe: adicionar, substituir, remover (sem mexer no DOM).
let team = Array(6).fill(null); // 6 espaços; cada um tem um Pokémon ou null
let lastChanged = -1;           // espaço alterado por último (usado na animação)

const teamCount = () => team.filter(Boolean).length;
const persist = () => saveTeam(team.map(p => (p ? p.id : null)));

// Ao abrir o site: lê os IDs salvos e busca os dados na PokeAPI.
async function loadTeamFromStorage() {
  const ids = loadTeam();
  team = await Promise.all(ids.map(id => (id ? getPokemon(id).catch(() => null) : null)));
}

// As funções abaixo devolvem uma mensagem de erro (texto) ou null se deu certo.
function duplicated(pokemon, exceptSlot = -1) {
  return team.some((m, i) => m && m.id === pokemon.id && i !== exceptSlot);
}

function addToTeam(pokemon) {
  if (duplicated(pokemon)) return 'Esse Pokémon já está na equipe.';
  const slot = team.indexOf(null);
  if (slot === -1) return 'Sua equipe já tem 6 integrantes.';
  return replaceAt(slot, pokemon);
}

// Usada para substituir, preencher um espaço específico e evoluir.
function replaceAt(slot, pokemon) {
  if (duplicated(pokemon, slot)) return 'Esse Pokémon já está na equipe.';
  team[slot] = pokemon;
  lastChanged = slot;
  persist();
  return null;
}

function removeAt(slot) {
  team[slot] = null;
  lastChanged = -1;
  persist();
}
