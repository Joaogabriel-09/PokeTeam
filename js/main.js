// main.js — inicialização, eventos e a seção "Análise da Equipe".
let searchSlot = null; // null = primeiro espaço livre; número = espaço específico

// ---------- Modal e avisos ----------
const modal = $('#modal');
function openModal(html) { setModal(html); if (!modal.open) modal.showModal(); }
function setModal(html) { $('#modal-body').onclick = null; $('#modal-body').innerHTML = html; }
function closeModal() { modal.close(); }
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => t.classList.remove('show'), 2500);
}

// ---------- Busca / adicionar / substituir ----------
function openSearch(slot) {
  if (slot === null && teamCount() === 6) return toast('Sua equipe está completa (6/6).');
  searchSlot = slot;
  const replacing = slot !== null && team[slot];
  openModal(`<h2>${replacing ? 'Substituir' : 'Adicionar'} Pokémon</h2>
    ${gameDex ? `<small>Só aparecem Pokémon disponíveis em ${esc(gameLabel(activeTeam().game))}.</small>` : ''}
    <form class="search" id="search-form"><input id="search-input" placeholder="Nome ou número (ex.: pikachu, 25)" autocomplete="off">
    <button class="btn primary">Buscar</button></form><div id="search-results"></div>`);
  $('#search-input').focus();
  $('#search-form').onsubmit = async e => {
    e.preventDefault();
    const box = $('#search-results');
    box.innerHTML = '<div class="spinner"></div>';
    try {
      const found = await searchPokemon($('#search-input').value, gameDex);
      box.innerHTML = `<div class="result-list">${found.map(p => `<div class="mini"><img src="${p.image}" alt="${fmt(p.name)}"><div>#${pad(p.id)} ${fmt(p.name)}</div>
        <div>${p.types.map(typeChip).join('')}</div><button class="btn primary small" data-pick="${p.id}">${replacing ? 'Substituir' : 'Adicionar'}</button></div>`).join('')}</div>`;
      box.onclick = async ev => {
        const btn = ev.target.closest('[data-pick]'); if (!btn) return;
        const pokemon = await getPokemon(btn.dataset.pick); // já está no cache
        const error = searchSlot === null ? addToTeam(pokemon) : replaceAt(searchSlot, pokemon);
        if (error) return toast(error);
        closeModal(); render(); toast(`${fmt(pokemon.name)} entrou na equipe!`);
      };
    } catch (err) { box.innerHTML = `<p class="error">${err.message}</p>`; }
  };
}

function confirmRemove(slot) {
  openModal(`<h2>Remover Pokémon</h2><p>Remover <b>${fmt(team[slot].name)}</b> da equipe?</p><br>
    <button class="btn danger" id="yes">Remover</button> <button class="btn" id="no">Cancelar</button>`);
  $('#no').onclick = closeModal;
  $('#yes').onclick = () => { const n = team[slot].name; removeAt(slot); closeModal(); render(); toast(`${fmt(n)} removido.`); };
}

// ---------- Análise da equipe (visual) ----------
function renderAnalysis() {
  const box = $('#analysis');
  const members = team.filter(Boolean);
  if (!members.length) { box.innerHTML = '<p class="panel empty-state">Adicione Pokémon à equipe para ver a análise.</p>'; return; }

  const def = analyzeTeamDefense(members), off = analyzeTeamOffense(members);
  const dist = {};
  members.forEach(p => p.types.forEach(t => dist[t] = (dist[t] || 0) + 1));
  const topBy = key => def.filter(r => r[key] > 0).sort((a, b) => b[key] - a[key]).slice(0, 4);
  const counted = (rows, key) => chipList(rows.map(r => `${typeChip(r.type)}<small>${r[key]}×</small>`).join(''));
  const risks = def.filter(r => r.weak > r.resist + r.immune).sort((a, b) => (b.weak - b.resist - b.immune) - (a.weak - a.resist - a.immune));
  const hit = off.filter(r => r.hitters > 0), low = off.filter(r => r.hitters === 1), none = off.filter(r => r.hitters === 0);
  const repeated = Object.entries(dist).filter(([, c]) => c >= 3);

  box.innerHTML = `
    <div class="summary">
      <div class="panel"><h3>Resumo</h3><p>${members.length} Pokémon na equipe</p><p>Distribuição de tipos:</p>
        <div>${Object.entries(dist).map(([t, c]) => `${typeChip(t)}<small>${c}×</small>`).join('')}</div></div>
      <div class="panel"><h3>Principais fraquezas</h3>${counted(topBy('weak'), 'weak')}
        <h3>Principais resistências</h3>${counted(topBy('resist'), 'resist')}
        <h3>Imunidades</h3>${chipList(def.filter(r => r.immune).map(r => `${typeChip(r.type)}<small>${r.immune}×</small>`).join(''))}</div>
      <div class="panel"><h3>Cobertura ofensiva</h3><p>Atingidos com dano super efetivo: <b>${hit.length}/18</b> tipos</p>
        <p>Pouca cobertura (só 1 Pokémon):</p><div>${chipList(low.map(r => typeChip(r.type)).join(''))}</div>
        <p>Nenhum Pokémon atinge:</p><div>${chipList(none.map(r => typeChip(r.type)).join(''))}</div></div>
    </div>
    <div class="panel"><h3>Pontos de atenção (apenas informativo)</h3><ul>
      <li>Tipos com mais Pokémon fracos do que resistentes/imunes: ${chipList(risks.map(r => `${typeChip(r.type)}<small>${r.weak} fracos</small>`).join(''))}</li>
      <li>Tipos repetidos em 3 ou mais integrantes: ${chipList(repeated.map(([t, c]) => `${typeChip(t)}<small>${c}×</small>`).join(''))}</li>
      <li>Espaços livres: ${6 - members.length}</li></ul></div>
    <div class="panel"><h3>Defesa por tipo de ataque</h3><div class="table-scroll"><table class="tbl"><tr><th>Tipo</th><th>Fracos</th><th>Resistem</th><th>Imunes</th><th>Atingem (ofensa)</th></tr>
      ${def.map((r, i) => `<tr><td>${typeChip(r.type)}</td><td class="${r.weak ? 'weak' : 'zero'}">${r.weak}</td><td class="${r.resist ? 'res' : 'zero'}">${r.resist}</td>
      <td class="${r.immune ? 'imm' : 'zero'}">${r.immune}</td><td>${off[i].hitters}</td></tr>`).join('')}</table></div></div>`;
}

function render() { renderTeamBar(); renderTeamGrid(); renderAnalysis(); }

// ---------- Equipes (cada equipe pode seguir as regras de um jogo) ----------
function renderTeamBar() {
  $('#team-select').innerHTML = teams.map(t =>
    `<option value="${t.id}" ${t.id === activeId ? 'selected' : ''}>${esc(t.name)} — ${t.game ? esc(gameLabel(t.game)) : 'Geral'}</option>`).join('');
  $('#btn-delete-team').disabled = activeId === GENERAL_ID;
  const yn = v => (v ? '✓' : '✗');
  const r = currentRules();
  const t = activeTeam();
  $('#team-info').textContent = !t.game ? 'Equipe geral: aceita qualquer Pokémon e todas as formas.'
    : dexError ? 'Não foi possível carregar as regras deste jogo. Recarregue a página.'
    : `${gameLabel(t.game)}: ${gameDex.allowed.size} Pokémon disponíveis · Mega ${yn(r.mega)} · Primal ${yn(r.primal)} · Paradoxo ${yn(r.paradox)} · Shiny ${yn(r.shiny)} · Itens ${yn(r.items)}`;
}

function openNewTeam() {
  const groups = GAMES.map(g => `<optgroup label="${g.label}">${g.games.map(([v, n]) => `<option value="${v}">${esc(n)}</option>`).join('')}</optgroup>`).join('');
  openModal(`<h2>Nova equipe</h2>
    <form class="search stack" id="team-form">
      <label>Jogo<select id="new-game"><option value="">Geral (qualquer Pokémon)</option>${groups}</select></label>
      <label>Nome (opcional)<input id="new-name" maxlength="30" placeholder="Ex.: Minha run de Emerald" autocomplete="off"></label>
      <button class="btn primary">Criar equipe</button>
    </form><p class="error" id="team-error"></p>`);
  $('#team-form').onsubmit = async e => {
    e.preventDefault();
    $('#team-error').textContent = 'Carregando as regras do jogo...';
    try {
      await createTeam($('#new-name').value.trim(), $('#new-game').value);
      closeModal(); render(); toast('Equipe criada!');
    } catch (err) { $('#team-error').textContent = err.message; }
  };
}

function openRenameTeam() {
  openModal(`<h2>Renomear equipe</h2><form class="search" id="rename-form">
    <input id="rename-input" maxlength="30" value="${esc(activeTeam().name)}" autocomplete="off"><button class="btn primary">Salvar</button></form>`);
  $('#rename-input').select();
  $('#rename-form').onsubmit = e => {
    e.preventDefault();
    const name = $('#rename-input').value.trim();
    if (!name) return;
    renameActiveTeam(name); closeModal(); render(); toast('Equipe renomeada.');
  };
}

function confirmDeleteTeam() {
  openModal(`<h2>Excluir equipe</h2><p>Excluir <b>${esc(activeTeam().name)}</b> e todos os seus Pokémon? Isso não pode ser desfeito.</p><br>
    <button class="btn danger" id="yes">Excluir</button> <button class="btn" id="no">Cancelar</button>`);
  $('#no').onclick = closeModal;
  $('#yes').onclick = async () => { await deleteActiveTeam(); closeModal(); render(); toast('Equipe excluída.'); };
}

// ---------- Eventos ----------
$('#team-select').onchange = async e => {
  $('#team-grid').innerHTML = '<div class="spinner"></div>';
  try { await switchTeam(e.target.value); } catch (err) { toast(err.message); }
  render();
};
$('#btn-new-team').onclick = openNewTeam;
$('#btn-rename-team').onclick = openRenameTeam;
$('#btn-delete-team').onclick = confirmDeleteTeam;
$('#btn-add').onclick = () => openSearch(null);
$('#modal-close').onclick = closeModal;
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); }); // clique no fundo fecha

// Um único "ouvinte" para todos os botões dos cards (delegação de eventos)
$('#team-grid').addEventListener('click', e => {
  const btn = e.target.closest('[data-action]'); if (!btn) return;
  const slot = Number(btn.closest('[data-slot]').dataset.slot);
  const actions = {
    add: () => openSearch(slot), replace: () => openSearch(slot),
    shiny: () => { const err = toggleShiny(slot); if (err) toast(err); else toast(team[slot].shiny ? 'Forma shiny ativada ✨' : 'Forma normal'); render(); },
    details: () => showDetails(team[slot].speciesId, team[slot].mega ? team[slot].name : null, team[slot].item),
    mega: () => openMega(slot), paradox: () => openParadox(slot), item: () => (currentRules().items ? openItems(slot) : toast('Itens segurados não existem neste jogo.')), evolve: () => openEvolution(slot), remove: () => confirmRemove(slot)
  };
  actions[btn.dataset.action]();
});

(async function init() {
  $('#team-grid').innerHTML = '<div class="spinner"></div>';
  await initTeams();
  render();
})();
