// team.js — estado da equipe: adicionar, substituir, remover, shiny, item e formas alternativas (sem mexer no DOM).
let team = Array(6).fill(null); // 6 espaços; cada um tem um integrante ou null
let lastChanged = -1;           // espaço alterado por último (usado na animação)

const teamCount = () => team.filter(Boolean).length;

// Nomes de forma Mega ou Primal (ex.: "charizard-mega-x", "kyogre-primal")
const isMegaName = name => /-(mega|primal)/.test(name);

// Salva só o necessário para reconstruir a equipe depois.
// id = espécie ORIGINAL | form = nome da forma alternativa (Mega/Primal/Paradoxo) ou null
const persist = () => saveTeam(team.map(p => (p
  ? { id: p.baseId, shiny: p.shiny, item: p.item, form: (p.mega || p.paradox) ? p.name : null }
  : null)));

// Junta os dados da API com as escolhas do usuário (shiny, item, forma alternativa).
// Em formas alternativas, "pokemon" já são os dados da forma (tipos, status e imagem dela).
// baseId = espécie original (ex.: Donphan), mesmo quando está na forma Paradoxo (Great Tusk).
function buildMember(pokemon, { shiny = false, item = null, mega = false, paradox = false, baseId = null } = {}) {
  return { ...pokemon, shiny: shiny && !!pokemon.imageShiny, item, mega, paradox, baseId: baseId || pokemon.speciesId };
}

// Ao abrir o site: lê o que foi salvo e busca os dados na PokeAPI.
async function loadTeamFromStorage() {
  const saved = loadTeam();
  team = await Promise.all(saved.map(s => (s
    ? getPokemon(s.form || s.id)
        .then(p => buildMember(p, {
          shiny: s.shiny, item: s.item, baseId: s.id,
          mega: !!s.form && isMegaName(s.form),
          paradox: !!s.form && !isMegaName(s.form)
        }))
        .catch(() => null)
    : null)));
}

// As funções abaixo devolvem uma mensagem de erro (texto) ou null se deu certo.
function duplicated(pokemon, exceptSlot = -1) {
  const id = pokemon.baseId || pokemon.speciesId;
  return team.some((m, i) => m && m.baseId === id && i !== exceptSlot);
}

function addToTeam(pokemon) {
  if (duplicated(pokemon)) return 'Esse Pokémon já está na equipe.';
  const slot = team.indexOf(null);
  if (slot === -1) return 'Sua equipe já tem 6 integrantes.';
  return replaceAt(slot, pokemon);
}

// Usada para substituir, preencher um espaço específico e evoluir.
// keepExtras: na evolução, mantém o shiny e o item do Pokémon anterior.
function replaceAt(slot, pokemon, keepExtras = false) {
  if (duplicated(pokemon, slot)) return 'Esse Pokémon já está na equipe.';
  const old = team[slot];
  team[slot] = buildMember(pokemon, keepExtras && old ? { shiny: old.shiny, item: old.item } : {});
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

// Equipa (ou remove, com null) o item segurado.
function setItem(slot, itemName) {
  team[slot].item = itemName;
  lastChanged = slot;
  persist();
}

// Troca para uma forma alternativa (kind = 'mega' ou 'paradox') ou volta ao normal (formName = null).
async function setAltForm(slot, formName, kind = null) {
  const p = team[slot];
  const form = await getPokemon(formName || p.baseId);
  team[slot] = buildMember(form, { shiny: p.shiny, item: p.item, baseId: p.baseId, mega: kind === 'mega', paradox: kind === 'paradox' });
  lastChanged = slot;
  persist();
}

const setMegaForm = (slot, formName) => setAltForm(slot, formName, formName ? 'mega' : null);

function removeAt(slot) {
  team[slot] = null;
  lastChanged = -1;
  persist();
}
