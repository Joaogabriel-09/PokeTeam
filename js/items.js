// items.js — itens segurados (held items) da PokeAPI.
// A PokeAPI agrupa os itens que podem ser segurados no atributo "holdable".
const ITEM_SPRITE = name => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${name}.png`;
const POPULAR_ITEMS = ['leftovers', 'choice-band', 'choice-specs', 'choice-scarf', 'life-orb', 'focus-sash',
  'assault-vest', 'sitrus-berry', 'lum-berry', 'rocky-helmet', 'expert-belt', 'eviolite'];

const itemImg = name => `<img class="item-img" src="${ITEM_SPRITE(name)}" alt="" onerror="this.style.visibility='hidden'">`;

// Sem busca: mostra itens populares. Com busca: filtra a lista completa de itens segurados.
async function searchItems(query) {
  const q = query.trim().toLowerCase().replace(/\s+/g, '-');
  if (!q) return POPULAR_ITEMS;
  const data = await fetchJSON(`${API_URL}/item-attribute/holdable`);
  return data.items.map(i => i.name).filter(n => n.includes(q)).slice(0, 12);
}

// Descrição curta do efeito (a PokeAPI só tem o texto completo em inglês).
async function getItemInfo(name) {
  const data = await fetchJSON(`${API_URL}/item/${name}`);
  const entry = data.effect_entries.find(e => e.language.name === 'en');
  return { name, effect: entry ? entry.short_effect : 'Sem descrição.' };
}

// ---------- Interface: escolher o item ----------
function openItems(slot) {
  const p = team[slot];
  openModal(`<h2>Item de ${fmt(p.name)}</h2>
    ${p.item ? `<div class="panel">Equipado: ${itemImg(p.item)} <b>${fmt(p.item)}</b> <button class="btn danger small" id="item-remove">Remover item</button></div>` : ''}
    <form class="search" id="item-form"><input id="item-input" placeholder="Buscar item em inglês (ex.: leftovers, choice, berry)" autocomplete="off">
    <button class="btn primary">Buscar</button></form><div id="item-results"></div>`);
  const box = $('#item-results');

  async function showResults(query) {
    box.innerHTML = '<div class="spinner"></div>';
    try {
      const names = await searchItems(query);
      if (!names.length) { box.innerHTML = '<p class="error">Nenhum item encontrado.</p>'; return; }
      box.innerHTML = `<div class="result-list">${names.map(n => `<div class="mini">${itemImg(n)}<div>${fmt(n)}</div>
        <button class="btn primary small" data-item="${n}">Equipar</button></div>`).join('')}</div>`;
    } catch (err) { box.innerHTML = `<p class="error">${err.message}</p>`; }
  }

  box.onclick = e => {
    const btn = e.target.closest('[data-item]'); if (!btn) return;
    setItem(slot, btn.dataset.item);
    closeModal(); render(); toast(`${fmt(btn.dataset.item)} equipado!`);
  };
  $('#item-form').onsubmit = e => { e.preventDefault(); showResults($('#item-input').value); };
  const remove = $('#item-remove');
  if (remove) remove.onclick = () => { setItem(slot, null); closeModal(); render(); toast('Item removido.'); };
  showResults('');
}
