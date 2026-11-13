// typeAnalysis.js — cálculos de tipos (sem mexer no DOM).
const TYPES = ['normal','fire','water','electric','grass','ice','fighting','poison','ground','flying','psychic','bug','rock','ghost','dragon','dark','steel','fairy'];
const TYPE_PT = { normal:'Normal', fire:'Fogo', water:'Água', electric:'Elétrico', grass:'Planta', ice:'Gelo', fighting:'Lutador', poison:'Veneno', ground:'Terra', flying:'Voador', psychic:'Psíquico', bug:'Inseto', rock:'Pedra', ghost:'Fantasma', dragon:'Dragão', dark:'Sombrio', steel:'Aço', fairy:'Fada' };
const TYPE_COLOR = { normal:'#8d8d6c', fire:'#e8622c', water:'#4a82e0', electric:'#d9aa0b', grass:'#4fa83d', ice:'#5bbdbd', fighting:'#b8302a', poison:'#9a3f9a', ground:'#b08d3e', flying:'#7f6fd0', psychic:'#e0457a', bug:'#8a9a14', rock:'#9a8626', ghost:'#5c4a85', dragon:'#5a2ee0', dark:'#5a4638', steel:'#7d7da0', fairy:'#d47a9a' };

// Tabela de efetividade: o que cada tipo ATACANTE faz contra o DEFENSOR.
// double = 2x, half = 0,5x, none = 0x. O que não aparece = 1x.
const CHART = {
  normal:{half:['rock','steel'],none:['ghost']},
  fire:{double:['grass','ice','bug','steel'],half:['fire','water','rock','dragon']},
  water:{double:['fire','ground','rock'],half:['water','grass','dragon']},
  electric:{double:['water','flying'],half:['electric','grass','dragon'],none:['ground']},
  grass:{double:['water','ground','rock'],half:['fire','grass','poison','flying','bug','dragon','steel']},
  ice:{double:['grass','ground','flying','dragon'],half:['fire','water','ice','steel']},
  fighting:{double:['normal','ice','rock','dark','steel'],half:['poison','flying','psychic','bug','fairy'],none:['ghost']},
  poison:{double:['grass','fairy'],half:['poison','ground','rock','ghost'],none:['steel']},
  ground:{double:['fire','electric','poison','rock','steel'],half:['grass','bug'],none:['flying']},
  flying:{double:['grass','fighting','bug'],half:['electric','rock','steel']},
  psychic:{double:['fighting','poison'],half:['psychic','steel'],none:['dark']},
  bug:{double:['grass','psychic','dark'],half:['fire','fighting','poison','flying','ghost','steel','fairy']},
  rock:{double:['fire','ice','flying','bug'],half:['fighting','ground','steel']},
  ghost:{double:['psychic','ghost'],half:['dark'],none:['normal']},
  dragon:{double:['dragon'],half:['steel'],none:['fairy']},
  dark:{double:['psychic','ghost'],half:['fighting','dark','fairy']},
  steel:{double:['ice','rock','fairy'],half:['fire','water','electric','steel']},
  fairy:{double:['fighting','dragon','dark'],half:['fire','poison','steel']}
};

// Multiplicador de um ataque contra um Pokémon de 1 ou 2 tipos.
// Com dois tipos, os multiplicadores se multiplicam (2 x 2 = 4x; 2 x 0,5 = 1x; qualquer x 0 = 0x).
function multiplier(attackType, defenderTypes) {
  const row = CHART[attackType];
  return defenderTypes.reduce((total, d) => {
    if (row.none && row.none.includes(d)) return total * 0;
    if (row.double && row.double.includes(d)) return total * 2;
    if (row.half && row.half.includes(d)) return total * 0.5;
    return total;
  }, 1);
}

// DEFESA: { fire: 2, water: 0.5, ... } — quanto cada tipo de ataque machuca este Pokémon.
const defenseProfile = types => Object.fromEntries(TYPES.map(t => [t, multiplier(t, types)]));

// OFENSA: tipos que os tipos do Pokémon atingem com dano super efetivo (> 1x).
// Obs.: usamos os tipos do próprio Pokémon (STAB), pois a PokeAPI não diz quais golpes ele terá.
const offenseTargets = types => TYPES.filter(def => types.some(att => multiplier(att, [def]) > 1));

// EQUIPE (defesa): por tipo de ataque, quantos membros têm fraqueza / resistência / imunidade.
function analyzeTeamDefense(members) {
  return TYPES.map(type => {
    const row = { type, weak: 0, resist: 0, immune: 0 };
    members.forEach(p => {
      const m = multiplier(type, p.types);
      if (m === 0) row.immune++; else if (m > 1) row.weak++; else if (m < 1) row.resist++;
    });
    return row;
  });
}

// EQUIPE (ofensa): por tipo defensor, quantos membros o atingem com dano super efetivo.
function analyzeTeamOffense(members) {
  return TYPES.map(type => ({ type, hitters: members.filter(p => offenseTargets(p.types).includes(type)).length }));
}
