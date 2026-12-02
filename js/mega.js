// mega.js — megaevolução. As formas Mega aparecem em "varieties" do endpoint pokemon-species.

async function getMegaForms(speciesId, rules = ALL_RULES) {
  const species = await getSpecies(speciesId);
  return species.varieties.map(v => v.pokemon.name).filter(isMegaName) // Mega e Primal (ex.: Kyogre e Groudon)
    .filter(name => (name.includes('-primal') ? rules.primal : rules.mega)); // só o que existe no jogo;
}

// Botão "Mega": se já é Mega, volta ao normal; senão mostra as formas Mega disponíveis.
async function openMega(slot) {
  const current = team[slot];
  if (current.paradox) return toast('Volte à forma normal antes de megaevoluir.');
  const rules = currentRules();
  if (!current.mega && !rules.mega && !rules.primal) return toast('Megaevolução não existe neste jogo.');
  openModal('<div class="spinner"></div>');
  try {
    if (current.mega) {
      await setMegaForm(slot, null);
      closeModal(); render(); toast('Voltou à forma normal.');
      return;
    }
    const names = await getMegaForms(current.baseId, rules);
    if (!names.length) {
      setModal(`<h2>Megaevolução</h2><p class="empty-state panel">${fmt(current.name)} não possui megaevolução nem forma Primal.</p>`);
      return;
    }
    const forms = await Promise.all(names.map(n => getPokemon(n)));
    setModal(`<h2>Megaevoluir ${fmt(current.name)}</h2><p>Escolha a forma:</p>
      <div class="result-list">${forms.map(f => `<div class="mini"><img src="${f.image}" alt="${fmt(f.name)}"><div>${fmt(f.name)}</div>
        <div>${f.types.map(typeChip).join('')}</div>
        <small>Total de atributos: ${Object.values(f.stats).reduce((a, b) => a + b, 0)}</small><br>
        <button class="btn primary small" data-mega="${f.name}">${f.name.includes('primal') ? 'Reversão Primal' : 'Megaevoluir'}</button></div>`).join('')}</div>`);
    $('#modal-body').onclick = async e => {
      const btn = e.target.closest('[data-mega]'); if (!btn) return;
      await setMegaForm(slot, btn.dataset.mega);
      closeModal(); render(); toast(`${fmt(current.name)} assumiu a forma ${fmt(btn.dataset.mega)}!`);
    };
  } catch (err) { setModal(`<p class="error">${err.message}</p>`); }
}
