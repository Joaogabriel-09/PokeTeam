// team.js — estado das equipes (sem mexer no DOM).
// "teams" = todas as equipes salvas | "team" = os 6 integrantes (dados completos) da equipe ATIVA.
let teams = [];
let activeId = GENERAL_ID;
let team = Array(6).fill(null);
let gameDex = null;      // regras e Pokédex do jogo da equipe ativa (null = equipe geral)
let dexError = false;    // true se não deu para carregar as regras do jogo
let lastChanged = -1;    // espaço alterado por último (usado na animação)

const activeTeam = () => teams.find(t => t.id === activeId);
const teamCount = () => team.filter(Boolean).length;
const currentRules = () => (gameDex ? gameDex.rules : ALL_RULES);
const isAllowed = speciesId => !gameDex || gameDex.allowed.has(speciesId);

// Nomes de forma Mega ou Primal (ex.: "charizard-mega-x", "kyogre-primal")
const isMegaName = name => /-(mega|primal)/.test(name);

// Forma "enxuta" de cada integrante, para salvar.
// id = espécie ORIGINAL | form = nome da forma alternativa (Mega/Primal/Paradoxo) ou null
const slotOf = p => (p ? { id: p.baseId, shiny: p.shiny, item: p.item, form: (p.mega || p.paradox) ? p.name : null } : null);

const persist = () => {
  activeTeam().slots = team.map(slotOf);
  saveState({ activeId, teams });
};

// Junta os dados da API com as escolhas do usuário (shiny, item, forma alternativa).
// baseId = espécie original (ex.: Donphan), mesmo quando está na forma Paradoxo (Great Tusk).
function buildMember(pokemon, { shiny = false, item = null, mega = false, paradox = false, baseId = null } = {}) {
  return { ...pokemon, shiny: shiny && !!pokemon.imageShiny, item, mega, paradox, baseId: baseId || pokemon.speciesId };
}

// ---------- Equipes ----------
// Carrega a equipe ativa: regras do jogo (se tiver) + dados dos Pokémon na PokeAPI.
async function loadActiveTeam() {
  const t = activeTeam();
  gameDex = null; dexError = false;
  if (t.game) {
    try { gameDex = await loadGameDex(t.game); } catch { dexError = true; }
  }
  team = await Promise.all(t.slots.map(s => (s
    ? getPokemon(s.form || s.id)
        .then(p => buildMember(p, {
          shiny: s.shiny, item: s.item, baseId: s.id,
          mega: !!s.form && isMegaName(s.form),
          paradox: !!s.form && !isMegaName(s.form)
        }))
        .catch(() => null)
    : null)));
}

async function initTeams() {
  const state = loadState();
  teams = state.teams;
  activeId = state.activeId;
  await loadActiveTeam();
}

async function switchTeam(id) {
  persist();            // guarda a equipe que estava aberta
  activeId = id;
  await loadActiveTeam();
  saveState({ activeId, teams });
}

// game = nome da versão ("emerald") ou "" para equipe geral
async function createTeam(name, game) {
  if (game) await loadGameDex(game); // falha aqui = equipe não é criada
  const id = 't' + Date.now();
  teams.push({ id, name: name || (game ? gameLabel(game) : 'Nova equipe'), game: game || null, slots: emptySlots() });
  await switchTeam(id);
}

function renameActiveTeam(name) {
  activeTeam().name = name;
  persist();
}

async function deleteActiveTeam() {
  if (activeId === GENERAL_ID) return; // a equipe geral nunca é excluída
  teams = teams.filter(t => t.id !== activeId);
  activeId = GENERAL_ID;
  await loadActiveTeam();
  saveState({ activeId, teams });
}

// ---------- Integrantes ----------
// As funções abaixo devolvem uma mensagem de erro (texto) ou null se deu certo.

// O Pokémon existe no jogo desta equipe?
function unavailableMessage(pokemon) {
  const t = activeTeam();
  if (t.game && !gameDex) return 'Não foi possível carregar a lista de Pokémon deste jogo. Recarregue a página.';
  const id = pokemon.baseId || pokemon.speciesId;
  return isAllowed(id) ? null : `${fmt(pokemon.name)} não está disponível em ${gameLabel(t.game)}.`;
}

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
  const unavailable = unavailableMessage(pokemon);
  if (unavailable) return unavailable;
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
  if (!currentRules().shiny) return 'Pokémon shiny não existem neste jogo.';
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
