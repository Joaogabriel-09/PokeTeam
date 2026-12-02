# 🎮 PokeTeam

> Monte, analise e gerencie equipes Pokémon — feito só com **HTML, CSS e JavaScript puro**, usando a [PokeAPI](https://pokeapi.co/).

👉 **Prefere uma versão interativa?** Abra o arquivo [`sobre.html`](sobre.html) no navegador: tem abas, explicações em sanfona e uma calculadora de tipos que usa o código do próprio projeto.

---

## 🎯 Para que serve?

O PokeTeam ajuda você a **planejar equipes de até 6 Pokémon** e a entender como elas se comportam:

- 🛡️ **Contra o que a equipe sofre?** Fraquezas, resistências e imunidades somadas de todos os integrantes.
- ⚔️ **O que a equipe consegue atingir?** Cobertura ofensiva e tipos que ninguém acerta com dano super efetivo.
- 🎲 **Cada jogo tem suas regras.** Equipes separadas para FireRed, Emerald, Scarlet... só aceitam os Pokémon que existem naquele jogo.
- 🌍 **E quando não há regra?** A **Equipe Geral** aceita qualquer Pokémon (ótima para Pokémon Champions, por exemplo).

O app **não diz se a equipe é "boa" ou "ruim"**: ele mostra informações para *você* decidir.

Também é um **projeto educacional**: o código é simples e comentado, para quem está aprendendo JavaScript puro e consumo de APIs REST.

---

## ✨ Recursos

| Recurso | O que faz |
|---|---|
| 🧩 Várias equipes | Uma equipe por jogo + uma Equipe Geral, tudo salvo no navegador |
| 🔎 Busca | Por nome (parcial) ou número da Pokédex |
| 📋 Cards | Imagem oficial, tipos, número, item equipado e botões de ação |
| 🔬 Detalhes | Estatísticas em barras, linha evolutiva clicável, região, geração, fraquezas e resistências |
| 📊 Análise da equipe | Defesa, ofensa, distribuição de tipos e pontos de atenção |
| 🧬 Evolução manual | Escolha a evolução; o Pokémon é trocado no mesmo espaço |
| ⚡ Mega / Primal | Formas Mega e reversão Primal (nos jogos em que existem) |
| 🌌 Paradoxo | Formas do Passado e do Futuro dos Pokémon de Paldea |
| ✨ Shiny | Alterne a forma shiny de cada integrante |
| 🎒 Itens | Equipe itens segurados (os existentes nos jogos) |
| 📱 Responsivo | Funciona em computador, tablet e celular |

<details>
<summary><b>🚀 Como usar</b></summary>

1. Abra o `index.html` no navegador (não precisa de servidor nem instalação; é preciso internet para falar com a PokeAPI).
2. Clique em **+ Adicionar Pokémon** (ou em um espaço "+") e pesquise por nome ou número.
3. Use os botões do card: **Detalhes**, **Evoluir**, **Mega**, **Paradoxo**, **Shiny**, **Item**, **Substituir** e **Remover**.
4. Role até **Análise da Equipe** para ver fraquezas, resistências e cobertura.
5. Crie equipes para cada jogo em **+ Nova equipe** e troque entre elas no seletor.
6. Pode fechar o navegador: tudo fica salvo no LocalStorage.

</details>

<details>
<summary><b>🎲 Como funcionam as regras por jogo</b></summary>

Ao criar uma equipe de um jogo, o app consulta a PokeAPI para descobrir quais Pokémon existem nele:

```
/version/{jogo} → version_group → pokedexes → /pokedex/{nome} → pokemon_entries
```

Com essa lista, o app:

- mostra na busca **só** os Pokémon do jogo;
- bloqueia adicionar ou substituir um Pokémon que não existe nele;
- oferece, na evolução, **só** formas que existem no jogo;
- liga ou desliga recursos conforme o jogo:

| Recurso | Disponível em |
|---|---|
| Mega | X/Y, Omega Ruby/Alpha Sapphire, Sun/Moon, Ultra Sun/Ultra Moon, Let's Go |
| Primal | Omega Ruby/Alpha Sapphire |
| Paradoxo | Scarlet/Violet |
| Shiny e itens | Todos, exceto Red/Blue/Yellow |

A **Equipe Geral** não tem nenhuma restrição.

</details>

<details>
<summary><b>🧮 Como a análise de tipos é calculada</b></summary>

- A tabela de efetividade dos 18 tipos está em `js/typeAnalysis.js`.
- Para Pokémon de dois tipos, os multiplicadores se **multiplicam**: Gelo contra Dragão/Terra dá 2 × 2 = **4×**; Terra contra Voador/Elétrico dá 0 (imune).
- **Defesa da equipe:** para cada tipo de ataque, conta quantos integrantes têm fraqueza, resistência ou imunidade.
- **Ofensa da equipe:** usa os tipos do próprio Pokémon (a PokeAPI não diz quais golpes ele terá) e conta quantos atingem cada tipo com dano super efetivo.

</details>

<details>
<summary><b>📁 Estrutura de arquivos</b></summary>

```
PokeTeam/
├── index.html          página principal
├── sobre.html          README interativo
├── css/
│   ├── style.css       identidade visual (Master Ball), botões, modal
│   ├── cards.css       cards, análise, itens, equipes
│   └── responsive.css  celular e tablet
└── js/
    ├── api.js          requisições à PokeAPI, cache e busca
    ├── games.js        jogos e regras (quais Pokémon e formas existem)
    ├── storage.js      LocalStorage (único lugar que o conhece)
    ├── typeAnalysis.js tabela e cálculos de tipos
    ├── team.js         estado das equipes e integrantes
    ├── evolution.js    cadeia evolutiva e tela de evolução
    ├── items.js        itens segurados
    ├── mega.js         Mega e Primal
    ├── paradox.js      formas Paradoxo
    ├── pokemon.js      cards e modal de detalhes
    └── main.js         início, eventos e análise da equipe
```

Os scripts são "clássicos" (sem `import`), então o projeto abre direto com duplo clique. **A ordem dos `<script>` no `index.html` importa.**

</details>

<details>
<summary><b>🌐 Endpoints da PokeAPI usados</b></summary>

| Endpoint | Para quê |
|---|---|
| `/pokemon/{id ou nome}` | Dados, tipos, estatísticas e imagens |
| `/pokemon?limit=1025` | Lista de nomes para a busca |
| `/pokemon-species/{id}` | Geração, formas (Mega/Primal) e cadeia evolutiva |
| `/evolution-chain/{id}` | Linha evolutiva |
| `/version/{jogo}`, `/pokedex/{nome}` | Pokémon disponíveis em cada jogo |
| `/item-attribute/holdable`, `/item/{nome}` | Itens segurados e descrições |

Todas as respostas ficam em **cache na memória** durante a sessão para evitar requisições repetidas.

</details>

<details>
<summary><b>⚠️ Limitações conhecidas</b></summary>

- A lista de Pokémon por jogo vem do **Pokédex regional**: o que só dá para ter por troca com outros jogos fica de fora (use a Equipe Geral).
- As regras de Mega, Primal, Paradoxo e shiny por jogo foram escritas à mão em `js/games.js`.
- A tabela de formas Paradoxo (qual Pokémon "vira" qual) também é manual, em `js/paradox.js`.
- Nomes e descrições de itens vêm em inglês (a PokeAPI não tem português).
- Os ícones dos itens vêm do repositório de sprites da PokeAPI no GitHub.
- Não há contas de usuário: os dados ficam só no navegador onde foram criados.

</details>

<details>
<summary><b>🎓 O que dá para aprender com este projeto</b></summary>

- Consumir uma API REST com `fetch()` e `async/await`, tratando erros e status HTTP.
- Cache simples em memória para evitar requisições repetidas.
- Manipular o DOM e usar delegação de eventos.
- Separar responsabilidades em arquivos (dados × lógica × visual).
- Persistir dados com LocalStorage de forma que dê para trocar por um banco depois.
- Layout responsivo com CSS Grid, Flexbox e *media queries*.

</details>

<details>
<summary><b>🌍 Publicar no GitHub Pages</b></summary>

1. Envie o projeto para um repositório no GitHub.
2. Vá em **Settings → Pages**.
3. Em *Build and deployment*, escolha **Deploy from a branch**, a branch `main` e a pasta `/ (root)`.
4. Salve e aguarde alguns minutos: o site ficará em `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

</details>

---

## 📜 Créditos e aviso

- Dados e imagens: [PokeAPI](https://pokeapi.co/).
- Pokémon e seus nomes são marcas da Nintendo, Game Freak e Creatures Inc. Este é um **projeto de fã, sem fins comerciais**, criado para estudo.
