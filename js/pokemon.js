// pokemon.js — como um Pokémon aparece na tela (card e modal de detalhes).
const STAT_PT = { hp:'HP', attack:'Ataque', defense:'Defesa', 'special-attack':'Atq. Especial', 'special-defense':'Def. Especial', speed:'Velocidade' };
const GENERATIONS = { 'generation-i':['I','Kanto'], 'generation-ii':['II','Johto'], 'generation-iii':['III','Hoenn'], 'generation-iv':['IV','Sinnoh'], 'generation-v':['V','Unova'], 'generation-vi':['VI','Kalos'], 'generation-vii':['VII','Alola'], 'generation-viii':['VIII','Galar'], 'generation-ix':['IX','Paldea'] };

const typeChip = t => `<span class="type" style="background:${TYPE_COLOR[t]}">${TYPE_PT[t]}</span>`;
const typeChipX = (t, m) => `${typeChip(t)}<small>×${m}</small>`;
const chipList = html => html || '<span class="zero">Nenhum</span>';

// Escolhe a imagem certa conforme a forma (normal ou shiny)
const pokemonImage = p => (p.shiny && p.imageShiny ? p.imageShiny : p.image);

function cardHTML(p, slot) {
  return `<article class="card ${p.shiny ? 'is-shiny' : ''} ${slot === lastChanged ? 'pop' : ''}" style="--type:${TYPE_COLOR[p.types[0]]}" data-slot="${slot}">
    <span class="dex">#${pad(p.id)}</span>${p.shiny ? '<span class="shiny-badge">✨ Shiny</span>' : ''}
    <img src="${pokemonImage(p)}" alt="${fmt(p.name)}" loading="lazy">
    <h3>${fmt(p.name)}</h3>
    <div>${p.types.map(typeChip).join('')}</div>
    <div class="card-actions">
      <button class="btn small" data-action="details">Detalhes</button>
      <button class="btn small" data-action="evolve">Evoluir</button>
      <button class="btn small ${p.shiny ? 'active' : ''}" data-action="shiny">${p.shiny ? '✨ Normal' : '✨ Shiny'}</button>
      <button class="btn small" data-action="replace">Substituir</button>
      <button class="btn small danger" data-action="remove">Remover</button>
    </div></article>`;
}

function miniHTML(p, extraClass = '') {
  return `<div class="mini ${extraClass}" data-id="${p.id}"><img src="${p.image}" alt="${fmt(p.name)}">
    <div>#${pad(p.id)} ${fmt(p.name)}</div><div>${p.types.map(typeChip).join('')}</div></div>`;
}

function renderTeamGrid() {
  $('#team-grid').innerHTML = team.map((p, i) => p ? cardHTML(p, i)
    : `<button class="slot-empty" data-action="add" data-slot="${i}" aria-label="Adicionar Pokémon">+</button>`).join('');
  $('#counter').textContent = `${teamCount()}/6`;
}

async function showDetails(id) {
  openModal('<div class="spinner"></div>');
  try {
    const [p, species, tree] = await Promise.all([getPokemon(id), getSpecies(id), getEvolutionTree(id)]);
    const levels = await Promise.all(treeLevels(tree).map(l => Promise.all(l.map(n => getPokemon(n.id)))));
    const [genNumber, region] = GENERATIONS[species.generation.name] || ['?', '?'];
    const total = Object.values(p.stats).reduce((a, b) => a + b, 0);
    const def = defenseProfile(p.types);
    const listBy = test => chipList(TYPES.filter(t => test(def[t])).map(t => typeChipX(t, def[t])).join(''));

    setModal(`
      <div class="detail-head"><div><img id="detail-img" src="${p.image}" alt="${fmt(p.name)}">${p.imageShiny ? '<br><button class="btn small" id="shiny-view">✨ Ver shiny</button>' : ''}</div>
        <div><h2>${fmt(p.name)} <small>#${pad(p.id)}</small></h2><div>${p.types.map(typeChip).join('')}</div>
        <div class="info"><span>Altura: ${p.height} m</span><span>Peso: ${p.weight} kg</span><span>Exp. base: ${p.baseExp ?? '—'}</span>
        <span>Região: ${region}</span><span>Geração: ${genNumber}</span></div></div></div>

      <h3>Estatísticas</h3>
      ${Object.entries(p.stats).map(([k, v]) => `<div class="stat"><span>${STAT_PT[k]}</span><b>${v}</b><div class="bar"><i style="width:${Math.min(v / 255 * 100, 100)}%"></i></div></div>`).join('')}
      <div class="stat"><span><b>Total</b></span><b>${total}</b><span></span></div>

      <h3>Linha evolutiva</h3>
      <div class="evo">${levels.map((lvl, i) => `${i ? '<span class="arrow">→</span>' : ''}<div class="evo-level">${lvl.map(s => miniHTML(s, s.id === p.id ? 'current' : 'clickable')).join('')}</div>`).join('')}</div>

      <h3>Informações de batalha</h3>
      <p><b>Fraquezas</b> (recebe mais dano de):</p><div>${listBy(m => m > 1)}</div>
      <p><b>Resistências</b>:</p><div>${listBy(m => m > 0 && m < 1)}</div>
      <p><b>Imunidades</b>:</p><div>${listBy(m => m === 0)}</div>
      <p><b>Dano super efetivo contra</b> (vantagem ofensiva pelos seus tipos):</p>
      <div>${chipList(offenseTargets(p.types).map(typeChip).join(''))}</div>`);

    // Botão que só alterna a imagem exibida aqui (não altera a equipe)
    const viewBtn = $('#shiny-view');
    if (viewBtn) {
      let showingShiny = false;
      viewBtn.onclick = () => {
        showingShiny = !showingShiny;
        $('#detail-img').src = showingShiny ? p.imageShiny : p.image;
        viewBtn.textContent = showingShiny ? 'Ver normal' : '✨ Ver shiny';
      };
    }

    // Clicar em outro estágio abre os detalhes dele
    $('#modal-body').onclick = e => {
      const stage = e.target.closest('.clickable');
      if (stage) showDetails(Number(stage.dataset.id));
    };
  } catch (err) { setModal(`<p class="error">${err.message}</p>`); }
}
