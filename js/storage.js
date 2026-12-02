// storage.js — único lugar que conhece o LocalStorage.
// Cada espaço guarda { id, shiny } (ou null). Para trocar por um banco de dados
// no futuro, basta reescrever estas duas funções.
const STORAGE_KEY = 'poketeam:v1';

function saveTeam(slots) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 2, slots }));
}

function loadTeam() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    const slots = Array.isArray(data && data.slots) ? data.slots : [];
    return Array.from({ length: 6 }, (_, i) => {
      const s = slots[i];
      if (!s) return null;
      // Aceita o formato antigo (só o número do id) e o novo ({ id, shiny })
      return typeof s === 'object' ? { id: s.id, shiny: !!s.shiny } : { id: s, shiny: false };
    });
  } catch {
    return Array(6).fill(null);
  }
}
