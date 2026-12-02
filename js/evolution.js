// evolution.js — cadeia evolutiva (pokemon-species -> evolution-chain).

// Converte o JSON aninhado da API em { id, name, children: [...] }.
function parseChain(node) {
  return { id: idFromUrl(node.species.url), name: node.species.name, children: node.evolves_to.map(parseChain) };
}

async function getEvolutionTree(pokemonId) {
  const species = await getSpecies(pokemonId);                 // 1) espécie -> URL da cadeia
  const chain = await fetchJSON(species.evolution_chain.url);  // 2) cadeia evolutiva
  return parseChain(chain.chain);
}

function findNode(tree, id) {
  if (tree.id === id) return tree;
  for (const child of tree.children) {
    const found = findNode(child, id);
    if (found) return found;
  }
  return null;
}

// Agrupa por estágio: [[Bulbasaur], [Ivysaur], [Venusaur]] (estágios com ramificação ficam na mesma lista).
function treeLevels(tree) {
  const levels = [];
  (function walk(node, depth) {
    (levels[depth] = levels[depth] || []).push(node);
    node.children.forEach(c => walk(c, depth + 1));
  })(tree, 0);
  return levels;
}

// ---------- Interface: "Evoluir Pokémon" ----------
async function openEvolution(slot) {
  const current = team[slot];
  if (current.mega || current.paradox) return toast('Volte à forma normal antes de evoluir.');
  openModal('<div class="spinner"></div>');
  try {
    const tree = await getEvolutionTree(current.speciesId);
    const node = findNode(tree, current.speciesId);
    const children = node ? node.children : [];
    const available = children.filter(c => isAllowed(c.id)); // só evoluções que existem no jogo da equipe
    const options = await Promise.all(available.map(c => getPokemon(c.id)));
    if (!options.length) {
      const why = children.length ? 'não tem evoluções disponíveis neste jogo' : 'não possui evoluções';
      setModal(`<h2>Evoluir ${fmt(current.name)}</h2><p class="empty-state panel">${fmt(current.name)} ${why}.</p>`);
      return;
    }
    setModal(`<h2>Evoluir ${fmt(current.name)}</h2><p>Escolha a nova forma:</p>
      <div class="result-list">${options.map(p => `
        <div class="mini"><img src="${p.image}" alt="${fmt(p.name)}"><div>#${pad(p.id)} ${fmt(p.name)}</div>
        <div>${p.types.map(typeChip).join('')}</div>
        <button class="btn primary small" data-evolve="${p.id}">Evoluir</button></div>`).join('')}</div>`);
    $('#modal-body').onclick = e => {
      const btn = e.target.closest('[data-evolve]');
      if (!btn) return;
      const chosen = options.find(p => p.id === Number(btn.dataset.evolve));
      replaceAt(slot, chosen, true); // mesmo espaço, novo Pokémon (mantém shiny e item)
      closeModal(); render();
      toast(`${fmt(current.name)} evoluiu para ${fmt(chosen.name)}!`);
    };
  } catch (err) { setModal(`<p class="error">${err.message}</p>`); }
}
