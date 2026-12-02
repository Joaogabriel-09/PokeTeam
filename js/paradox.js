// paradox.js — formas Paradoxo (Pokémon de Paldea).
// Os Paradoxo são espécies separadas, e a PokeAPI não diz de qual Pokémon cada um "vem".
// Por isso esta tabela foi feita à mão: id da espécie original -> nomes das formas Paradoxo.
const PARADOX_FORMS = {
  232: ['great-tusk', 'iron-treads'],   // Donphan
  39:  ['scream-tail'],                  // Jigglypuff
  591: ['brute-bonnet'],                 // Amoonguss
  200: ['flutter-mane'],                 // Misdreavus
  637: ['slither-wing', 'iron-moth'],    // Volcarona
  82:  ['sandy-shocks'],                 // Magneton
  373: ['roaring-moon'],                 // Salamence
  245: ['walking-wake'],                 // Suicune
  244: ['gouging-fire'],                 // Entei
  243: ['raging-bolt'],                  // Raikou
  225: ['iron-bundle'],                  // Delibird
  297: ['iron-hands'],                   // Hariyama
  635: ['iron-jugulis'],                 // Hydreigon
  248: ['iron-thorns'],                  // Tyranitar
  282: ['iron-valiant'],                 // Gardevoir
  475: ['iron-valiant'],                 // Gallade
  640: ['iron-leaves'],                  // Virizion
  639: ['iron-boulder'],                 // Terrakion
  638: ['iron-crown']                    // Cobalion
};
const FUTURE_PARADOX = ['iron-treads', 'iron-bundle', 'iron-hands', 'iron-jugulis', 'iron-moth', 'iron-thorns', 'iron-valiant', 'iron-leaves', 'iron-boulder', 'iron-crown'];
const paradoxEra = name => (FUTURE_PARADOX.includes(name) ? '🔮 Futuro' : '🦖 Passado (primal)');

// Botão "Paradoxo": se já está na forma Paradoxo, volta ao normal; senão mostra as formas disponíveis.
async function openParadox(slot) {
  const current = team[slot];
  if (current.mega) return toast('Volte à forma normal antes de usar a forma Paradoxo.');
  if (current.paradox) {
    openModal('<div class="spinner"></div>');
    try {
      await setAltForm(slot, null);
      closeModal(); render(); toast('Voltou à forma normal.');
    } catch (err) { setModal(`<p class="error">${err.message}</p>`); }
    return;
  }
  if (!currentRules().paradox) return toast('Formas Paradoxo não existem neste jogo.');
  const names = PARADOX_FORMS[current.baseId] || [];
  if (!names.length) {
    openModal(`<h2>Forma Paradoxo</h2><p class="empty-state panel">${fmt(current.name)} não possui forma Paradoxo.</p>`);
    return;
  }
  openModal('<div class="spinner"></div>');
  try {
    const all = await Promise.all(names.map(n => getPokemon(n)));
    const forms = all.filter(f => isAllowed(f.speciesId)); // só as que existem no jogo
    if (!forms.length) {
      setModal(`<h2>Forma Paradoxo</h2><p class="empty-state panel">${fmt(current.name)} não tem forma Paradoxo disponível neste jogo.</p>`);
      return;
    }
    setModal(`<h2>Forma Paradoxo de ${fmt(current.name)}</h2><p>Escolha a forma:</p>
      <div class="result-list">${forms.map(f => `<div class="mini"><img src="${f.image}" alt="${fmt(f.name)}"><div>${fmt(f.name)}</div>
        <small>${paradoxEra(f.name)}</small><div>${f.types.map(typeChip).join('')}</div>
        <small>Total de atributos: ${Object.values(f.stats).reduce((a, b) => a + b, 0)}</small><br>
        <button class="btn primary small" data-paradox="${f.name}">Assumir forma</button></div>`).join('')}</div>`);
    $('#modal-body').onclick = async e => {
      const btn = e.target.closest('[data-paradox]'); if (!btn) return;
      await setAltForm(slot, btn.dataset.paradox, 'paradox');
      closeModal(); render(); toast(`${fmt(current.name)} assumiu a forma ${fmt(btn.dataset.paradox)}!`);
    };
  } catch (err) { setModal(`<p class="error">${err.message}</p>`); }
}
