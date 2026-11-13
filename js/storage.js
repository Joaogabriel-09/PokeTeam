// storage.js — único lugar que conhece o LocalStorage.
// Guardamos só os IDs (e a posição) de cada espaço. Para trocar por um banco
// de dados no futuro, basta reescrever estas duas funções.
const STORAGE_KEY = 'poketeam:v1';

function saveTeam(ids) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, slots: ids }));
}

function loadTeam() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    const slots = Array.isArray(data && data.slots) ? data.slots : [];
    return Array.from({ length: 6 }, (_, i) => slots[i] || null);
  } catch {
    return Array(6).fill(null);
  }
}
