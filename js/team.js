// team.js — estado da equipe: adicionar, substituir, remover (sem mexer no DOM).
let team = Array(6).fill(null); // 6 espaços; cada um tem um Pokémon ou null
let lastChanged = -1;           // espaço alterado por último (usado na animação)

const teamCount = () => team.filter(Boolean).length;
const persist = () => saveTeam(team.map(p => (p ? { id: p.id, shiny: p.shiny } : null)));

// Ao abrir o site: lê os IDs salvos e busca os dados na PokeAPI.
async function loadTeamFromStorage() {
  const saved = loadTeam();
  team = await Promise.all(saved.map(s => (s
    ? getPokemon(s.id).then(p => ({ ...p, shiny: s.shiny && !!p.imageShiny })).catch(() => null)
    : null)));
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
// keepShiny: na evolução, mantém a forma shiny do Pokémon anterior.
function replaceAt(slot, pokemon, keepShiny = false) {
  if (duplicated(pokemon, slot)) return 'Esse Pokémon já está na equipe.';
  team[slot] = { ...pokemon, shiny: keepShiny && !!pokemon.imageShiny };
  lastChanged = slot;
  persist();
  return null;
}

// Alterna entre a forma normal e a shiny.
function toggleShiny(slot) {
  const p = team[slot];
  if (!p.imageShiny) return `${fmt(p.name)} não tem forma shiny disponível.`;
  p.shiny = !p.shiny;
  lastChanged = slot;
  persist();
  return null;
}

function removeAt(slot) {
  team[slot] = null;
  lastChanged = -1;
  persist();
}
