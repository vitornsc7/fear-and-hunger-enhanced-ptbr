export const MECANICAS = [
  {
    id: "fome",
    nome: "Fome",
    icones: [179, 209, 290, 177],
    texto: [
      "A fome sobe com o tempo e tem cinco estágios. Nos dois primeiros, o ataque cai para 50%; nos seguintes, para 30%. No quarto estágio, o personagem se move como se tivesse perdido uma perna. Depois do quinto, morre.",
      "Comida pequena recupera 7 pontos, média 30 e grande 90. Cozinhar compensa: uma [[Torta de carne]] vale muito mais que os ingredientes separados. Veja [[Alquimia e receitas]].",
    ],
  },
  {
    id: "mente",
    nome: "Mente",
    icones: [208, 181, 267, 240],
    texto: [
      "A mente vai até 100, cai na escuridão e paga o custo das magias. Quanto menor, pior o estágio de medo.",
      "Para recuperar pelo menu: [[Cerveja]] 30, [[Frasco com vinho|vinho]] 40, [[Garrafa de uísque|uísque]] 50, [[Elixir da mente]] 80, e no [[Cachimbo]] [[Tabaco]] 30 ou [[Pó de ópio|ópio]] 100. Há uma pequena variação.",
      "Guardar esses itens para uma crise de medo rende mais: quando o jogo oferece usá-los na hora, cerveja e tabaco valem 35, vinho e uísque 60, ópio e elixir 100.",
      "Mantenha uma [[Tocha]] acesa para a mente cair mais devagar.",
      "Personagens também podem ter fobias. O [[Livro dos medos]] explica cada uma.",
    ],
  },
  {
    id: "moeda",
    nome: "Cara ou coroa",
    img: "mecanica/moeda",
    texto: [
      "O jogo usa a moeda para decidir o que vai dar certo: de um baú comum a uma situação de vida ou morte.",
      "Agarrões, buscas, camas e alguns livros são decididos na moeda. Caso tiver mais de uma [[Moeda da sorte]], segure [SHIFT] para jogar duas, assim, aumentando as chances de sucesso. (Isso acaba gastando a segunda moeda).",
    ],
  },
  {
    id: "fobias",
    nome: "Fobias",
    img: "mecanica/fobias",
    texto: [
      "Cada personagem começa a partida com uma fobia sorteada entre seis. O nome dela aparece na tela de status.",
      "Ao lutar contra o que teme, o personagem **desvia metade do normal e sofre 50% a mais de dano físico**.",
      "Quem chega a zero de mente ganha [[Livro dos medos|panofobia]], o medo de tudo: a penalidade passa a valer em qualquer luta.",
    ],
  },
  {
    id: "hexen",
    nome: "Hexen",
    icones: [274],
    texto: [
      "Mesas com um pentagrama gravado, onde você troca [[Alma menor|almas menores]] por habilidades novas. Também servem para amaldiçoar armas.",
      "A árvore completa está em [[Hexen]].",
    ],
  },
  {
    id: "atributos",
    nome: "Atributos",
    icones: [166, 167, 168, 157],
    texto: [
      "São oito: corpo, mente, ataque, defesa, ataque e defesa mágicos, agilidade e sorte. Como não há níveis, **os números de base nunca sobem**: só [[Equipamentos|equipamento]] e habilidades mudam a conta.",
      "Os quatro protagonistas começam iguais, com 100 de corpo, 100 de mente, 30 de ataque, 16 de defesa e 10 de agilidade. A diferença está nas habilidades. A [[Garota]] tem só 5 de ataque, e [[Moonless]] tem o dobro da agilidade.",
      "Um golpe comum tira o ataque × 4 menos a defesa × 2.",
    ],
  },
  {
    id: "estados",
    nome: "Estados",
    icones: [160, 136, 162, 154],
    texto: [
      "Sangramento, veneno, infecção, fraturas: quase tudo nas masmorras deixa marcas. Sangramento e veneno comum só tiram corpo durante a batalha e param em 1 de vida, mas uma infecção sem tratamento mata depois da luta.",
      "A lista com os ícones e os remédios está no fim desta página.",
    ],
  },
  {
    id: "salvar",
    nome: "Salvar e dormir",
    img: "mecanica/salvar",
    pixel: true,
    texto: [
      "Há dois jeitos de salvar: **dormir em uma cama**, ou ler um [[Livro do esclarecimento]], que é gasto sempre ao usar. Ele é raro.",
      "Dormir também passa o tempo, e o relógio de [[Le'garde]] não para. No Modo difícil, não dá para salvar.",
    ],
  },
  {
    id: "missoes",
    nome: "Missões",
    img: "mecanica/missoes",
    texto: [
      "Não existe diário nem marcador no mapa. As missões surgem em conversas, e cabe a você lembrar delas. Podem render itens ou aliados.",
      "Algumas para procurar: a vingança de [[Buckman]] contra [[Trortur]], o pedido de [[Nilvan]] sobre a [[Garota]], o corpo perdido de [[Nas'hrah]], os mapas de [[Isayah]] e a amizade com [[Nosramus]].",
    ],
  },
  {
    id: "criacao",
    nome: "Criação de itens",
    icones: [121, 264, 280, 296],
    texto: [
      "Livros ensinam receitas, e os ingredientes estão espalhados pelas masmorras. Dá para fazer comida, poções, bombas e trajes.",
      "Vale guardar ervas e frascos até achar o livro certo. Todas as receitas estão em [[Alquimia e receitas]].",
    ],
  },
  {
    id: "armadilhas",
    nome: "Armadilhas",
    img: "mecanica/armadilhas",
    pixel: true,
    texto: [
      "**Armadilhas de urso** ficam no chão desde a entrada. Olhe onde pisa, e recolha as que achar: a [[Armadilha de urso]] também serve a você.",
      "[[Níveis 8 a 10: A Manopla e o fundo|A Manopla]] é o grande corredor de armadilhas do jogo. **Espinhos** abrem feridas profundas, e **machados pendulares** varrem a passagem. Mais abaixo há **pedras que rolam** e **gás**.",
      "Observe o ritmo de cada uma antes de passar.",
    ],
  },
  {
    id: "escuridao",
    nome: "Escuridão",
    img: "mecanica/escuridao",
    pixel: true,
    texto: [
      "O personagem emite só um pouco de luz, e as masmorras são escuras. Na escuridão, a mente cai aos poucos. **Com uma [[Tocha]] acesa, ela cai na metade da velocidade.**",
      "A tocha apaga com o tempo. A [[Lanterna]] pode ser ligada e desligada, e a [[Caixa de pólvora]] acende fogueiras. Em Terror & Privação, sem luz não se enxerga quase nada.",
    ],
  },
  {
    id: "eventos",
    nome: "Eventos e mapas que mudam",
    img: "mecanica/eventos",
    texto: [
      "Cada partida é diferente. O jogo sorteia entre versões dos mapas: a [[Nível 1: Entrada|Entrada]] tem quatro, e o [[Nível 1: Hall interno|Hall interno]] tem três. Um caminho aberto em uma partida pode estar bloqueado na outra.",
      "O conteúdo de baús, barris e estantes também muda, e alguns inimigos, como o [[Flagelo dos corvos]], aparecem quando querem.",
    ],
  },
  {
    id: "disfarces",
    nome: "Disfarces",
    img: "mecanica/disfarces",
    pixel: true,
    texto: [
      "Alguns trajes escondem seu cheiro de um tipo de inimigo, que demora mais a perceber você: [[Traje de guarda]], [[Traje de carniçal]] e [[Traje peludo]]. As [[Vestes de sacerdote]] enganam os sacerdotes.",
      "Para fazer os três primeiros, leia o [[Manual do assassino I]], leve uma [[Faca de esfolar]] e tire a pele das criaturas certas.",
    ],
  },
  {
    id: "desmembramento",
    nome: "Desmembramento",
    img: "mecanica/desmembramento",
    texto: [
      "Vale para todos: você, seus aliados e os inimigos. Quem perde uma perna anda mais devagar, e sem as duas só resta rastejar. **O que foi cortado não cresce de volta.**",
      "Com um braço só, não há arma de duas mãos nem escudo. Sem nenhum, não há arma, e a tocha se apaga.",
      "Feridas podem infeccionar e matar. [[Erva verde]] e a [[Mistura de ervas vermelhas e verdes]] curam. Sem elas, resta a [[Serra de osso]].",
    ],
  },
  {
    id: "batalha",
    nome: "Batalha por partes do corpo",
    img: "mecanica/batalha",
    texto: [
      "Todo inimigo é dividido em partes. Sem um braço, ele perde os ataques daquele braço; sem a cabeça, quase todos morrem (veja as exceções em [[Último suspiro]]). A cabeça quase não tem vida, mas desvia de mais da metade dos golpes. O mesmo vale para você: braços e pernas perdidos não crescem de volta.",
      "Batalhas não dão experiência. Só o que você encontra vale a luta, então evitar combate quase sempre é bom negócio.",
    ],
  },
  {
    id: "suspiro",
    nome: "Último suspiro",
    img: "mecanica/suspiro",
    texto: [
      "Quando um inimigo morre pelo tronco ou por outra parte vital, as partes que sobraram ainda podem atacar uma última vez antes de ele cair.",
      "Com o [[O patch em português|patch]], **arrancar a cabeça mata na hora**, sem esse último ataque. Vale para o [[Guarda]], o [[Guarda de elite]], o [[Esqueleto]], a [[Praga]] e outros. O [[Flagelo dos corvos (duas cabeças)]] só morre assim quando perde as duas.",
      'Se a morte vier por outra parte, o ataque continua, mas agora o jogo avisa antes: "Guarda dá seu último suspiro...". Alguns inimigos, como o [[Prisioneiro]] e o [[Homem sangrento]], seguem lutando mesmo sem a cabeça.',
    ],
  },
  {
    id: "rituais",
    nome: "Rituais e afinidade",
    texto: [
      "Nos círculos ritualísticos, rezas e rituais aumentam a afinidade com um deus. Os livros de cada deus mostram como. A afinidade libera magias na [[Hexen]].",
      "A [[Pedra da alma]] captura a alma de um cadáver e vira [[Alma menor]], a moeda da Hexen.",
    ],
  },
  {
    id: "dificuldades",
    nome: "Dificuldades e modos",
    texto: [
      "**Medo & Fome:** mais fácil, para iniciantes. A escuridão é mais piedosa e a fome ameaça menos.",
      "**Terror & Privação:** fome constante, inimigos mais duros e cenários e inimigos extras.",
      "**Modo difícil:** as regras de Terror & Privação, sem salvar e sem companheiros. É onde ficam os finais S.",
      "**[Noites na Masmorra]:** modo especial e secreto, que leva os personagens a um colégio. Um dos jeitos de entrar é dar ao personagem o nome Aluno, Aluna ou Estudante, com a primeira letra maiúscula. Os nomes em inglês (Schoolboy, Schoolgirl e Schoolkid) também funcionam.",
    ],
  },
];

export const FOBIAS = [
  [
    "Zoofobia",
    "Animais e feras",
    [
      "Homem-lagarto",
      "Moonless (loba)",
      "Flagelo dos corvos",
      "Senhor das moscas",
      "Dentes-de-serra",
      "Aranha das cavernas",
      "Praga",
      "Mago-lagarto amarelo",
    ],
  ],
  [
    "Necrofobia",
    "Mortos e mortos-vivos",
    [
      "Prisioneiro",
      "Mago degolado",
      "Velho cavaleiro",
      "Esqueleto",
      "Homem sangrento",
    ],
  ],
  [
    "Fasmofobia",
    "Fantasmas",
    [
      "Velho cavaleiro",
      "Cavaleiro espectral",
      "Espectro assassino",
      "Espectro de minerador",
    ],
  ],
  [
    "Rabdofobia",
    "Magia",
    [
      "Sacerdote sombrio",
      "Mago degolado",
      "Mago amarelo",
      "Bruxa negra",
      "Mago-lagarto amarelo",
    ],
  ],
  [
    "Teratofobia",
    "Monstros e deformidades",
    [
      "Guarda",
      "Hidra humana",
      "Mãe das cavernas",
      "Murmuradora",
      "Coletor",
      "Maneba",
    ],
    1,
  ],
  [
    "Erotofobia",
    "Nudez e sexo",
    [
      "Guarda",
      "Espreitador",
      "Habitante das cavernas",
      "Murmuradora",
      "Coletor",
    ],
    1,
  ],
];

export const ESTADOS = [
  [160, "Sangramento", "Você perde corpo aos poucos.", "Retalho de tecido"],
  [161, "Envenenamento", "Você perde corpo aos poucos.", "Frasco branco"],
  [
    138,
    "Envenenamento tóxico",
    "Uma forma mais forte de veneno.",
    "Frasco branco",
  ],
  [136, "Infecção na perna", "Mata se não for tratada.", "Erva verde"],
  [152, "Infecção no braço", "Mata se não for tratada.", "Erva verde"],
  [
    154,
    "Parasitas",
    "Vermes no intestino. Um risco da carne crua ou podre.",
    "Suco de minhoca",
  ],
  [
    123,
    "Flor cerebral",
    "A precisão cai pela metade e a flor cresce no hospedeiro.",
    "Suco de minhoca",
  ],
  [162, "Fratura", "A vida máxima cai para 80%.", null],
  [164, "Confusão", "Os golpes podem acertar qualquer um.", null],
  [129, "Cegueira", "A precisão cai 75%.", null],
  [130, "Maldição", "Uma praga de origem sobrenatural.", "Talismã purificador"],
  [112, "Paralisia", "Perde turnos por um tempo.", null],
  [137, "Queimando", "Dano de fogo contínuo.", "Frasco com água"],
  [147, "Fome", "Cinco estágios, com ícones de 1 a 5.", "Torta de carne"],
  [131, "Medo", "Cinco estágios, com ícones de 1 a 5.", "Elixir da mente"],
  [169, "Trauma mental severo", "A mente chegou perto do fim.", null],
  [165, "Trauma físico severo", "O corpo chegou perto do fim.", null],
];
