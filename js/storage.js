// storage.js — único lugar que conhece o LocalStorage.
// Guardamos TODAS as equipes: { activeId, teams: [{ id, name, game, slots }] }
//   game = nome da versão ("emerald") ou null para a equipe geral
//   slots = 6 espaços, cada um { id, shiny, item, form } ou null
// Para trocar por um banco de dados no futuro, basta reescrever estas funções.
const STORAGE_KEY = 'poketeam:v1';
const GENERAL_ID = 'geral';

const emptySlots = () => Array(6).fill(null);
const generalTeam = (slots = emptySlots()) => ({ id: GENERAL_ID, name: 'Equipe Geral', game: null, slots });

function normalizeSlot(s) {
  if (!s) return null;
  // Aceita formatos antigos (só o id, ou { id, shiny }) e o novo
  if (typeof s !== 'object') return { id: s, shiny: false, item: null, form: null };
  return { id: s.id, shiny: !!s.shiny, item: s.item || null, form: s.form || null };
}
const normalizeSlots = slots => Array.from({ length: 6 }, (_, i) => normalizeSlot(Array.isArray(slots) ? slots[i] : null));

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 4, activeId: state.activeId, teams: state.teams }));
}

function loadState() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!data) return { activeId: GENERAL_ID, teams: [generalTeam()] };
    let teams;
    if (Array.isArray(data.teams) && data.teams.length) {
      teams = data.teams.map(t => ({ id: String(t.id), name: t.name || 'Equipe', game: t.game || null, slots: normalizeSlots(t.slots) }));
    } else {
      teams = [generalTeam(normalizeSlots(data.slots))]; // versões antigas tinham uma equipe só
    }
    if (!teams.some(t => t.id === GENERAL_ID)) teams.unshift(generalTeam());
    return { activeId: teams.some(t => t.id === data.activeId) ? data.activeId : GENERAL_ID, teams };
  } catch {
    return { activeId: GENERAL_ID, teams: [generalTeam()] };
  }
}
