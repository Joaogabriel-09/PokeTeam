// api.js — tudo que fala com a PokeAPI + funções auxiliares simples.
const API_URL = 'https://pokeapi.co/api/v2';
const memoryCache = new Map(); // cache em memória: url -> Promise com os dados

// ---------- Auxiliares ----------
const $ = sel => document.querySelector(sel);
const pad = n => String(n).padStart(3, '0');                       // 7 -> "007"
const fmt = name => name.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' ');
const idFromUrl = url => Number(url.split('/').filter(Boolean).pop()); // extrai o id do fim da URL
// Evita que texto digitado pelo usuário (ex.: nome da equipe) vire HTML
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- Requisição base ----------
// Verifica o status HTTP, trata erros e guarda a resposta no cache.
function fetchJSON(url) {
  if (!memoryCache.has(url)) {
    const promise = fetch(url)
      .then(res => {
        if (!res.ok) {
          const msg = res.status === 404 ? 'Pokémon não encontrado.' : `Erro na PokeAPI (HTTP ${res.status}).`;
          throw Object.assign(new Error(msg), { friendly: true });
        }
        return res.json();
      })
      .catch(err => {
        memoryCache.delete(url); // não guarda falhas no cache
        throw err.friendly ? err : new Error('Falha de conexão. Verifique sua internet.');
      });
    memoryCache.set(url, promise);
  }
  return memoryCache.get(url);
}

// Reduz a resposta enorme da API ao que o app precisa.
function simplifyPokemon(d) {
  return {
    id: d.id,
    speciesId: idFromUrl(d.species.url), // id da espécie (igual ao id, exceto em formas como Mega)
    name: d.name,
    image: d.sprites.other['official-artwork'].front_default || d.sprites.front_default,
    imageShiny: d.sprites.other['official-artwork'].front_shiny || d.sprites.front_shiny || null, // forma shiny (pode não existir)
    types: d.types.map(t => t.type.name),
    stats: Object.fromEntries(d.stats.map(s => [s.stat.name, s.base_stat])),
    height: d.height / 10,   // decímetros -> metros
    weight: d.weight / 10,   // hectogramas -> kg
    baseExp: d.base_experience
  };
}

// ---------- Endpoints ----------
const getPokemon = async query => simplifyPokemon(await fetchJSON(`${API_URL}/pokemon/${String(query).trim().toLowerCase()}`));
const getSpecies = id => fetchJSON(`${API_URL}/pokemon-species/${id}`);

// Busca por número (exata) ou por nome (parcial: "char" acha Charmander, Charizard...).
// dex (opcional): regras do jogo da equipe. Com ele, só aparecem Pokémon disponíveis naquele jogo.
async function searchPokemon(query, dex = null) {
  const q = query.trim().toLowerCase();
  if (!q) throw new Error('Digite um nome ou número.');
  if (/^\d+$/.test(q)) {
    if (dex && !dex.allowed.has(Number(q))) throw new Error(`O Pokémon #${q} não está disponível neste jogo.`);
    return [await getPokemon(q)];
  }
  let targets;
  if (dex) {
    targets = [...dex.entries].filter(([, name]) => name.includes(q)).map(([id]) => id); // ids do Pokédex do jogo
  } else {
    const list = await fetchJSON(`${API_URL}/pokemon?limit=1025`); // lista de nomes (1 requisição, em cache)
    targets = list.results.filter(r => r.name.includes(q)).map(r => r.name);
  }
  if (!targets.length) throw new Error(`Nenhum Pokémon encontrado para "${query}"${dex ? ' neste jogo' : ''}.`);
  return Promise.all(targets.slice(0, 6).map(t => getPokemon(t)));
}
