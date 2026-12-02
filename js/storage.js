// storage.js — único lugar que conhece o LocalStorage.
// Cada espaço guarda { id, shiny, item, form } (ou null):
//   id = número da espécie | shiny = true/false | item = nome do item | form = nome da forma Mega (ou null)
// Para trocar por um banco de dados no futuro, basta reescrever estas duas funções.
const STORAGE_KEY = 'poketeam:v1';

function saveTeam(slots) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 3, slots }));
}

function loadTeam() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    const slots = Array.isArray(data && data.slots) ? data.slots : [];
    return Array.from({ length: 6 }, (_, i) => {
      const s = slots[i];
      if (!s) return null;
      // Aceita formatos antigos (só o id, ou { id, shiny }) e o novo
      if (typeof s !== 'object') return { id: s, shiny: false, item: null, form: null };
      return { id: s.id, shiny: !!s.shiny, item: s.item || null, form: s.form || null };
    });
  } catch {
    return Array(6).fill(null);
  }
}
