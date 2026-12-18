export const INIMIGOS = [
  {
    slug: 'guarda', so: ['entrada', 'hall-interno', 'prisoes', 'catacumbas'], nome: 'Guarda', en: 'Guard', img: 'guard1', tropas: [1, 2, 3, 4, 7, 8, 48, 175], pergunta: 'Guard', grupo: 'Masmorras',
    texto: ['Os antigos carcereiros da fortaleza, deformados pela escuridão. É o primeiro grande perigo da maioria das partidas, e com ele o jogo ensina a mirar em partes do corpo.'],
    dicas: ['O tronco tem muita vida, mas os membros quase não têm. Comece pelo braço que segura o cutelo.', 'Quando "o ferrão está pulsando", vem um ataque perigoso. Corte o ferrão antes.', 'Se ele te agarrar, sua vida é decidida no cara ou coroa.', 'O [[Traje de guarda]] engana os guardas fora da batalha. Para fazê-lo, use a [[Faca de esfolar]] nos corpos e junte [[Pele de guarda]].']
  },
  {
    slug: 'guarda-balista', nome: 'Guarda com balista', en: 'Ballista', img: 'ballista1', tropas: [44, 45], pergunta: 'Guard', grupo: 'Masmorras',
    texto: ['Um guarda que carrega uma balista. É encontrado nas Prisões e nos túneis do sexto nível.'],
    dicas: ['Em batalha, o braço da arma é o primeiro alvo.']
  },
  {
    slug: 'guarda-de-elite', nome: 'Guarda de elite', en: 'Elite guard', img: 'eliteguard', tropas: [195, 196], pergunta: 'Elite guard', grupo: 'Masmorras',
    texto: ['Versão mais resistente e mais bem armada do [[Guarda]], com armadura e uma [[Estrela-d\'alva]]. As penas no capacete indicam a patente.'],
    dicas: ['A fraqueza dele é dano perfurante, e não cortante como a do guarda comum.', 'Também agarra: sobreviver depende da moeda.']
  },
  {
    slug: 'prisioneiro', nome: 'Prisioneiro', en: 'Ghoul', img: 'groundghoul', tropas: [5, 6], pergunta: 'Ghoul', grupo: 'Masmorras',
    texto: ['Presos que enlouqueceram no escuro. São mais fracos que os guardas e bons para aprender a lutar.'],
    dicas: ['Dê atenção aos ferimentos depois da luta: uma infecção sem [[Erva verde]] termina na [[Serra de osso]].', 'A [[Pele pálida]] deles serve para costurar o [[Traje de carniçal]].']
  },
  {
    slug: 'borboleta', nome: 'Borboleta', en: 'Butterfly', img: 'butterfly1', tropas: [9], pergunta: 'Butterfly', grupo: 'Masmorras',
    texto: ['Um homem que espera receber o dom do [[Deus das Profundezas]]. Em batalha, ele não ataca: só fica tenso e estressado.'],
    dicas: ['Matá-lo é escolha sua. A alma dele existe como acessório: [[Alma da Borboleta]].']
  },
  {
    slug: 'sacerdote', so: ['hall-interno', 'mahabre'], nome: 'Sacerdote sombrio', en: 'Dark Priest', img: 'priest', tropas: [10, 12], pergunta: 'Priest', grupo: 'Masmorras',
    texto: ['Peregrinos que foram às masmorras adorar novos e antigos deuses. Às vezes aparecem em dupla.'],
    dicas: ['Enquanto "entoa um cântico", ele prepara magia. Arranque a cabeça ou use [[Contra-magia]].', 'A cabeça é fraca contra fogo.', 'As [[Vestes de sacerdote]] servem de disfarce.', 'A [[Lanterna do sacerdote]] pode ser jogada em batalha.']
  },
  {
    slug: 'hidra-humana', nome: 'Hidra humana', en: 'Human hydra', img: 'humanhydra', tropas: [13], pergunta: 'Human hydra', grupo: 'Masmorras',
    texto: ['Vários guardas fundidos em um corpo só. Segundo os novos deuses, tentaram se salvar com um ato de amor.'],
    dicas: ['Corte as cabeças uma a uma.', 'Itens que atingem todos os alvos, como o [[Frasco explosivo]], rendem muito aqui.']
  },
  {
    slug: 'trortur', nome: 'Trortur', en: 'Trortur', img: 'trorrfull_enemy', tropas: [17, 168], grupo: 'Masmorras',
    texto: ['O torturador das masmorras. Segundo [[Buckman]], já era desfigurado antes de chegar, e o lugar só piorou sua aparência e sua mente. Fica no Hall interno.'],
    dicas: ['Dá para conversar. Se você entregar o homem escondido em uma das celas, ele te deixa em paz.', 'Matá-lo conquista a gratidão de Buckman.']
  },
  {
    slug: 'mago-degolado', nome: 'Mago degolado', en: 'Beheaded wizard', img: 'wizardhead', tropas: [14], grupo: 'Masmorras',
    texto: ['Uma cabeça viva no Poço de sangue, que ri de quem se aproxima. Conheça a história dela em [[Nas\'hrah]].'],
    dicas: ['O [[Talismã do eclipse]], deixado pelo [[Mago amarelo]], é a chave para chegar a um acordo.']
  },
  {
    slug: 'dentes-de-serra', nome: 'Dentes-de-serra', en: 'Jaggedjaw', img: 'jaggedjaw', tropas: [199, 200, 201, 202, 203, 204], pergunta: 'Jaggedjaw', grupo: 'Masmorras',
    texto: ['Os cães de caça de [[Francóis]], batizados com o nome de uma besta mítica. Aparecem do lado de fora da fortaleza, na entrada e no Templo dourado.'],
    dicas: ['Não fique parado do lado de fora no começo da partida: entre logo na fortaleza.']
  },
  {
    slug: 'ser-seymor', nome: 'Ser Seymor', en: 'Ser Seymor', img: 'seymor', tropas: [205], grupo: 'Masmorras',
    texto: ['Um cavaleiro que ainda fala, encontrado no Hall interno e no Porão.'],
    dicas: ['Leia as respostas com calma: o encontro começa em conversa.', 'As rasteiras dele, vertical e horizontal, são as mesmas do [[Velho cavaleiro]].']
  },
  {
    slug: 'isayah', nome: 'Isayah', en: 'Isayah', img: 'isayah', montar: 138, tropas: [138], grupo: 'Masmorras',
    texto: ['Um "veterano destas masmorras" que vende mapas de tesouro por 50 [[Moeda de prata|moedas de prata]], logo na entrada.'],
    spoiler: ['Se você achar os tesouros, ele pode reaparecer na Antiga cidade para ficar com eles.'],
    dicas: ['Não brinque com ele na negociação: ele encerra a conversa.', 'Os mapas são [[Mapa #1]], [[Mapa #2]] e [[Mapa #3]].']
  },
  {
    slug: 'homem-lagarto', nome: 'Homem-lagarto', en: 'Lizardman', img: 'lizard1', tropas: [18, 46, 132, 133], pergunta: 'Lizardman', grupo: 'Cavernas e minas',
    texto: ['Restos da raça que habitava as masmorras antes dos homens. Luta com disciplina, escudo e uma espada pesada.'],
    dicas: ['Tem três vezes mais ataque que os inimigos do primeiro nível.', 'Fraco contra contusão: prefira a [[Maça de ferro]].']
  },
  {
    slug: 'gnomo-das-cavernas', nome: 'Gnomo das cavernas', en: 'Cavegnome', img: 'cavegnome', tropas: [15], pergunta: 'Cavegnome', grupo: 'Cavernas e minas',
    texto: ['As crias da [[Mãe das cavernas]], que as despreza e usa para o trabalho sujo. Atacam em bando.'],
    dicas: ['Ataques que atingem todos os alvos resolvem a luta em um turno.', 'O [[Leite de gnomo]] vem deles.']
  },
  {
    slug: 'mae-das-cavernas', nome: 'Mãe das cavernas', en: 'Cavemother', img: 'cavemother', tropas: [19, 20], pergunta: 'Cavemother', grupo: 'Cavernas e minas',
    texto: ['Um ser que ficou tempo demais no escuro e vive cercado de crias no quarto nível.'],
    dicas: ['A "mordida de um dente" mata na hora se a moeda falhar. Fique atento quando ela balançar a cabeça.', 'A alma dela é o acessório [[Alma da Mãe das cavernas]].']
  },
  {
    slug: 'moonless-loba', nome: 'Moonless (loba)', en: 'Moonless', img: 'moonless', tropas: [23], pergunta: 'Moonless', grupo: 'Cavernas e minas',
    texto: ['Uma loba das cavernas solitária, expulsa da matilha por ser forte demais. Pode virar sua companheira: veja [[Moonless]].'],
    dicas: ['Fale com ela em batalha e ofereça [[Carne podre]] duas vezes para recrutá-la.', 'Ela também se distrai com um [[Graveto]].']
  },
  {
    slug: 'velho-cavaleiro', nome: 'Velho cavaleiro', en: 'Old knight', img: 'tallknight', tropas: [21], pergunta: 'Old knight', grupo: 'Cavernas e minas',
    texto: ['O guardião do laboratório de [[Nosramus]], que salvou sua vida. Jurou servir ao alquimista por toda a vida e além dela.'],
    spoiler: ['Dentro da armadura só há uma alma: o [[Cavaleiro espectral]].'], dicas: []
  },
  {
    slug: 'cavaleiro-espectral', nome: 'Cavaleiro espectral', en: 'Knight spectre', img: 'tallknight2', tropas: [22], pergunta: 'Knight spectre', grupo: 'Cavernas e minas',
    texto: ['A alma que movia a armadura do [[Velho cavaleiro]].'], dicas: []
  },
  {
    slug: 'mago-amarelo', nome: 'Mago amarelo', en: 'Yellow mage', img: 'yellow_mage', tropas: [24, 26], pergunta: 'Yellow mage', grupo: 'Cavernas e minas',
    texto: ['Discípulos de [[Nas\'hrah]] que usam a força de [[Gro-goroth]] em favor do mestre.'],
    dicas: ['Os sinais com as mãos anunciam magia: corte os braços.', 'A cabeça é fraca contra fogo.', 'Guarde o [[Talismã do eclipse]]: ele abre o caminho até Nas\'hrah.']
  },
  {
    slug: 'espreitador', nome: 'Espreitador', en: 'Night lurch', img: 'night_lurch', tropas: [25, 47, 187], pergunta: 'Night lurch', grupo: 'Cavernas e minas',
    texto: ['Um condenado que virou o retrato das próprias perversões. Salta sobre a presa, e o encontro pode deixar sequelas.'],
    dicas: ['Em batalha, uma [[Carne podre]] o distrai.', 'O salto é decidido na moeda. Uma armadura impenetrável anula o ataque.']
  },
  {
    slug: 'habitante-das-cavernas', nome: 'Habitante das cavernas', en: 'Cavedweller', img: 'dweller1', tropas: [33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 78, 79], pergunta: 'Cavedweller', grupo: 'Cavernas e minas',
    texto: ['Um povo que ficou preso no escuro por um desmoronamento e se tornou selvagem. Tem vila, totens e rituais próprios.'],
    dicas: ['Usam pedras e a [[Lança ritualística]].']
  },
  {
    slug: 'cobra-salmao', nome: 'Cobra-salmão', en: 'Salmonsnake', img: 'salmon_snake', tropas: [50], pergunta: 'Salmonsnake', grupo: 'Cavernas e minas',
    texto: ['Um ser antigo que nada nas águas subterrâneas das Minas e aparece em muitas lendas.'],
    dicas: ['Quando ela fica tensa, vai tentar te engolir inteiro, e aí é cara ou coroa.', 'A [[Alma de Cobra-salmão]] e a [[Carne de Cobra-salmão]] são os prêmios.']
  },
  {
    slug: 'espectro-de-minerador', nome: 'Espectro de minerador', en: 'Miner spectre', img: 'minerghost', tropas: [174], pergunta: 'Miner spectre', grupo: 'Cavernas e minas',
    texto: ['Ecos das pessoas que habitaram as masmorras antes.'], dicas: ['Seu ataque especial se chama Ruína.']
  },
  {
    slug: 'murmuradora', nome: 'Murmuradora', en: 'Mumbler', img: 'mumbler', tropas: [28, 29, 30, 31, 32, 188], pergunta: 'Mumbler', grupo: 'Matagal',
    texto: ['Criações do escuro que vagam pelo [[Matagal]].'],
    dicas: ['Quando a cabeça dela pulsa, vem um ataque especial.', 'Fraca contra dano perfurante.']
  },
  {
    slug: 'murmuradora-maior', nome: 'Murmuradora maior', en: 'Greater mumbler', img: 'greater_mumbler', tropas: [193, 194], pergunta: 'Greater mumbler', grupo: 'Matagal',
    texto: ['Uma [[Murmuradora]] que ganhou consciência e se soltou do [[Deus das Profundezas]].'], dicas: ['Além dos ataques da murmuradora, usa chama verde e eco vazio.']
  },
  {
    slug: 'flagelo-dos-corvos', nome: 'Flagelo dos corvos', en: 'Crow Mauler', img: 'mauler', tropas: [51, 52], pergunta: 'Crow Mauler', grupo: 'Perseguidores',
    texto: ['Uma figura com cabeça de corvo que pode surgir em quase qualquer andar e persegue você.'],
    spoiler: ['É o [[Capitão Rudimer|capitão Rudimer]], que quis purificar as masmorras e virou parte da escuridão. Os diários e cartas espalhados pelo caminho contam a queda dele: [[Diário do capitão I]], [[Diário do capitão II]], [[Diário do capitão III]] e [[Ordens do capitão]].'],
    dicas: ['Nos primeiros encontros, fugir é a melhor resposta. No Porão e no nono nível não dá para escapar da luta.', 'A [[Alma do Flagelo dos corvos]] aumenta a força de quem a usa.']
  },
  {
    slug: 'espectro-assassino', nome: 'Espectro assassino', en: 'Assassin spectre', img: 'assassinghost', tropas: [56], pergunta: 'Assassin spectre', grupo: 'Perseguidores',
    texto: ['Um guerreiro do extremo leste que veio deter a escuridão. Sua vontade continua presa à lâmina.'],
    dicas: ['Só aparece para quem carrega a [[Espada oriental]], com uma chance em quatro em certos pontos do mapa.', 'Derrotá-lo purifica a espada, que vira [[Espada oriental purificada]]. Também dá para devolvê-la conversando.']
  },
  {
    slug: 'shakespeare-de-aco', nome: 'Shakespeare de Aço', en: 'Iron Shakespeare', img: 'iron_shakespere', tropas: [57], pergunta: 'Iron Shakespeare', grupo: 'Porão',
    texto: ['Enviado de Rondon quando as masmorras saíram do controle. Enlouqueceu e ainda defende a área de qualquer um que entre.'],
    dicas: ['Usa a lanterna como arma, então espere fogo. É fraco contra dano perfurante.', 'Deixa um [[Pergaminho vazio]] e uma [[Pena]].', 'A [[Alma de Shakespeare de Aço]] aumenta a defesa.']
  },
  {
    slug: 'esqueleto', nome: 'Esqueleto', en: 'Skeleton', img: 'skeleton', tropas: [58, 59, 141], pergunta: 'Skeleton', grupo: 'Porão',
    texto: ['Pó e ossos reanimados por necromancia. Como a magia precisa ser mais forte, ele também é mais forte que um carniçal.'],
    dicas: ['[[Contra-magia]] desfaz a necromancia e o derruba na hora.', 'Com [[Necromancia]] é possível ter um esqueleto do seu lado.']
  },
  {
    slug: 'maneba', nome: 'Maneba', en: 'Maneba', img: 'maneba', tropas: [61, 62, 63, 64, 163, 164, 165], pergunta: 'Maneba', grupo: 'Porão',
    texto: ['Criaturas com tentáculos que se manifestam perto de doenças e carcaças. Nem os novos deuses sabem para que existem.'], dicas: ['Quando os tentáculos balançam, o próximo ataque é o chicote.']
  },
  {
    slug: 'atormentado', nome: 'O atormentado (Chambara)', en: 'Tormented one', img: 'tormented_one', tropas: [72, 73, 75, 53], pergunta: 'Chambara', grupo: 'Novos deuses',
    texto: ['Ronn Chambara, poeta em vida, novo deus do tormento depois dela. Espera no Templo do Tormento, preso a três círculos que balançam em eixos próprios.'],
    dicas: ['A luta envolve o corpo e os círculos, que atacam sozinhos.', 'Ele é a fonte das [[Correntes do tormento]], a magia mais forte do jogo em dano.']
  },
  {
    slug: 'homem-vermelho', nome: 'Homem vermelho', en: 'Red man', img: 'red_man', tropas: [74, 157, 158], pergunta: 'Red man', grupo: 'Antiga cidade',
    texto: ['Alguém que sofreu nas mãos do [[O atormentado (Chambara)|atormentado]] por centenas de anos.'], dicas: ['Se ele agarrar o seu tornozelo, a moeda decide.', 'A respiração profunda anuncia o grito.']
  },
  {
    slug: 'coletor', nome: 'Coletor', en: 'Harvestman', img: 'harvestman', tropas: [55, 99, 150], pergunta: 'Harvestman', grupo: 'Ma\'habre',
    texto: ['Um morador de Ma\'habre que assobia, sorri e acaricia antes de atacar.'], dicas: ['Os gestos gentis são o aviso do agarrão, decidido na moeda.', 'Fraco contra contusão.']
  },
  {
    slug: 'utero', nome: 'Útero', en: 'Uterus', img: 'uterus', tropas: [102, 105, 106, 107, 108], pergunta: 'Uterus', grupo: 'Ma\'habre',
    texto: ['Uma das formas de vida artificiais de [[Valteil]].'], dicas: ['Ataca com uma garra enferrujada e tem juntas que se deslocam.']
  },
  {
    slug: 'embriao', nome: 'Embrião', en: 'Embryo', img: 'uterus_embryo_standing', tropas: [212], pergunta: 'Embryo', grupo: 'Ma\'habre',
    texto: ['Resultado das experiências de [[Valteil]]. Vive na [[Grande biblioteca]].'], dicas: ['Suas facadas podem ser críticas.']
  },
  {
    slug: 'senhor-das-moscas', nome: 'Senhor das moscas', en: 'Lord of flies', img: 'bodysnatcher', tropas: [80, 81, 82, 98, 139, 176], pergunta: 'Lord of flies', grupo: 'Antiga cidade',
    texto: ['Uma besta peluda criada por acidente nas tentativas de [[Valteil]] de entender a vida.'], dicas: ['É fraco contra fogo.', 'A [[Pele do Senhor das moscas]] vira o [[Traje peludo]], que engana os outros da espécie.']
  },
  {
    slug: 'escaravelho', nome: 'Escaravelho', en: 'Scarab', img: 'scarab1', tropas: [84], pergunta: 'Scarab', grupo: 'Antiga cidade',
    texto: ['Maldade humana condensada em forma de inseto, segundo os novos deuses.'], dicas: ['Com [[Domínio sobre insetos]], dá para entender o que ele diz.']
  },
  {
    slug: 'aranha-das-cavernas', nome: 'Aranha das cavernas', en: 'Cave spider', img: 'spider', tropas: [142], grupo: 'Antiga cidade',
    texto: ['Uma aranha que aparece em interiores da Antiga cidade.'], dicas: ['Dá para simplesmente pisar nela.']
  },
  {
    slug: 'bruxa-negra', nome: 'Bruxa negra', en: 'Black witch', img: 'black_angel', tropas: [96], pergunta: 'Black witch', grupo: 'Antiga cidade',
    texto: ['Um humano que se perdeu na magia de sangue e virou escravo de [[Gro-goroth]].'], dicas: ['Usa [[Orbe negro]] e uma faca ritualística.', 'A alma dela é o acessório [[Alma da Bruxa negra]].']
  },
  {
    slug: 'sem-nome', nome: 'Sem nome', en: 'Nameless', img: 'nameless', tropas: [97], pergunta: 'Nameless', grupo: 'Antiga cidade',
    texto: ['Uma estatueta viva na praça central da Antiga cidade. Viajou por toda parte, mas não ficou nem um pouco mais sábia.'], dicas: ['Dá para conversar em vez de lutar.', 'Fraco contra dano sobrenatural.', 'O [[Braço do sem nome]] é dado por ele.']
  },
  {
    slug: 'velho-guardiao', nome: 'Velho guardião', en: 'Old guardian', img: 'nameless2', tropas: [101], pergunta: 'Old guardian', grupo: 'Antiga cidade',
    texto: ['A estatueta que os deuses antigos fizeram para proteger o templo dourado do verdadeiro rei. Espera na ponte há milênios.'], dicas: ['Ele joga rochas. Fraco contra dano sobrenatural.', 'A alma dele é a [[Alma do Velho Guardião]].']
  },
  {
    slug: 'anjo-branco', nome: 'Anjo branco', en: 'White angel', img: 'white_angel', tropas: [100], pergunta: 'White angel', grupo: 'Antiga cidade',
    texto: ['Uma manifestação de rancor, segundo os novos deuses. Aparece na cidade dos deuses, nas duas épocas.'], dicas: ['Quando ele abre as asas e salta, vem um cara ou coroa.', 'A [[Alma do Anjo branco]] deixa os movimentos mais ligeiros.']
  },
  {
    slug: 'seril', nome: 'Seril', en: 'Seril', img: 'seril', tropas: [140], grupo: 'Antiga cidade',
    texto: ['Uma cavaleira de armadura magra, encontrada em um interior da Antiga cidade.'], dicas: ['Um [[Elixir da mente]] a acalma, sem precisar de luta.']
  },
  {
    slug: 'homem-sangrento', nome: 'Homem sangrento', en: 'Bloody man', img: 'bloody_man', tropas: [151, 152, 153, 154, 156], grupo: 'Tumba dos Deuses',
    texto: ['Cadáveres que andam pela Tumba dos Deuses graças à necromancia.'], dicas: ['Fale com ele: pergunte "Qual é a sua origem?" e depois diga "Você é apenas um produto da necromancia!". Ele se desfaz. O mesmo truque vale para os carniçais.', '[[Contra-magia]] tem o mesmo efeito.']
  },
  {
    slug: 'ladrao-de-corpos', nome: 'Ladrão de corpos', en: 'Body snatcher', img: 'tomb_raider', tropas: [160, 161, 162], pergunta: 'Body snatcher', grupo: 'Tumba dos Deuses',
    texto: ['Um saqueador que ficou trancado atrás da porta selada e pediu ajuda ao [[Deus das Profundezas]].'], dicas: ['Os dardos paralisam e intoxicam.', 'Deixa [[Dardo de arremesso|dardos]] e, às vezes, uma [[Pedra da alma]].']
  },
  {
    slug: 'dama-da-lua', nome: 'Dama da lua', en: 'Lady of Moon', img: 'lady_of_moon', tropas: [167], pergunta: 'Lady of Moon', grupo: 'Tumba dos Deuses',
    texto: ['Serva do [[Deus da lua]], escondida no segundo nível da Tumba dos Deuses.'], dicas: ['Ela conversa e oferece uma troca. Pense bem em quem está entregando.']
  },
  {
    slug: 'valteil', nome: 'Valteil', en: 'Valteil', img: 'valteil', tropas: [110], pergunta: 'Valteil', grupo: 'Novos deuses',
    texto: ['O novo deus do esclarecimento e mestre das grandes bibliotecas, obcecado por criar vida artificial. Antes de lutar, ele faz oito perguntas.'],
    spoiler: ['**Respostas do questionário:** a contraparte da existência é **Sylvian**; o tormento é **Chambara**; a irmandade partiu **no ano 809**; antes dele nas bibliotecas veio **Nas\'hrah**; o nascimento do novo eu foi no **ano 0**; o servo é do **trapaceiro deus da lua**; a terra na penumbra é **Vinlândia**; e o efeito nos humanos fracos é o **câncer do luar**.'],
    dicas: ['Na luta, os dois lados do cérebro planejam os ataques. Destrua-os antes da cabeça.']
  },
  {
    slug: 'francois', nome: 'Francóis', en: 'Francóis', img: 'francois', tropas: [115, 116], pergunta: 'Francois', grupo: 'Novos deuses',
    texto: ['O novo deus da dominação, dono do Templo dourado. Ascendeu para unificar as terras em guerra e tenta governar Ma\'habre com punho de ferro.'],
    dicas: ['A luta tem duas formas. Na segunda, o corpo dourado cospe ouro derretido.', 'O agarrão pelo pescoço é decidido na moeda.'],
    spoiler: ['Vencê-lo libera o trono. Veja [[Finais]].']
  },
  {
    slug: 'rei-amarelo', nome: 'O rei de amarelo', en: 'Yellow King', img: 'yellow_king', tropas: [126], grupo: 'Chefes finais',
    texto: ['[[Le\'garde]] depois da ascensão. É o adversário do [[Finais|final C]].'], dicas: ['Antes da luta, você pode escolher ajoelhar. Isso muda o final.']
  },
  {
    slug: 'flagelo-dos-corvos-duas-cabecas', nome: 'Flagelo dos corvos (duas cabeças)', en: 'Double headed Crow Mauler', img: 'mauler2', tropas: [135], pergunta: 'Crow Mauler', grupo: 'A Manopla',
    texto: ['Uma variação do [[Flagelo dos corvos]] com duas cabeças de corvo. Aparece em [[Níveis 8 a 10: A Manopla e o fundo|A Manopla]], e dessa vez não dá para fugir.'],
    dicas: ['Arrancar uma cabeça não basta: ele só morre na hora quando perde as duas. Veja [[Último suspiro]].', 'Tem a mesma vida e os mesmos ataques do Flagelo dos corvos, com uma cabeça a mais para acertar.']
  },
  {
    slug: 'guarda-moonless', nome: 'Guarda Moonless', en: 'Moonless guard', img: 'moonless_guard', tropas: [117, 118, 128, 129, 136, 143, 144, 148, 215, 216], pergunta: 'Moonless guard', grupo: 'A Manopla',
    texto: ['Cria de um lobo das cavernas e um guarda. Vigia os níveis finais das masmorras.'], dicas: ['Tem um agarrão decidido na moeda, como o do [[Guarda]].']
  },
  {
    slug: 'mago-lagarto-amarelo', nome: 'Mago-lagarto amarelo', en: 'Lizardmage', img: 'yellow_lizard1', tropas: [213, 214], pergunta: 'Lizardmage', grupo: 'A Manopla',
    texto: ['Filho de um homem-lagarto e um mago amarelo. Une as artes marciais de um às magias do outro.'], dicas: ['Usa [[Flagelo]] e [[Enxame de gafanhotos]].']
  },
  {
    slug: 'vestigios-de-gro-goroth', nome: 'Vestígios de Gro-goroth', en: 'Traces of Gro-goroth', img: 'gro_goroth', tropas: [169, 155], grupo: 'Chefes finais',
    texto: ['O que sobrou do deus antigo da destruição, no nono nível. É o último confronto do [[Finais|final B]], mas fora do Modo difícil só aparece com [[Nas\'hrah]] no grupo.'], dicas: ['A respiração profunda anuncia o próximo golpe forte.']
  },
  {
    slug: 'deus-do-medo-e-da-fome', nome: 'Deus do medo e da fome', en: 'God of fear and hunger', img: 'fear_hunger4', tropas: [130], grupo: 'Chefes finais',
    texto: ['O último chefe do [[Finais|final A]] e o deus que dá nome ao jogo. Muda de forma ao longo da luta.'], dicas: ['Usa névoa tóxica e chamas purificadoras. Leve cura em quantidade.', 'Há um golpe decidido na moeda. Guarde uma [[Moeda da sorte]].']
  },
  {
    slug: 'vestigios-de-sylvian', nome: 'Vestígios de Sylvian', en: 'Traces of Sylvian', img: 'gigaloth', tropas: [210], grupo: 'Chefes finais',
    texto: ['O que sobrou de [[Sylvian]] no fundo do Vazio.'], dicas: ['Chicoteia com tentáculos e usa magias como [[Flagelo]] e [[Enxame de gafanhotos]].']
  },
  {
    slug: 'praga', nome: 'Praga', en: 'Blight', img: 'blight2', tropas: [183, 184, 185, 171], pergunta: 'Blight', grupo: 'O Vazio',
    texto: ['Formas que restaram dos tempos em que os homens-lagarto dominavam a terra e também queriam ascender.'], dicas: ['Em batalha, ela aceita um [[Frasco amarelo]].']
  },
  {
    slug: 'praga-maior', nome: 'Praga maior', en: 'Greater blight', img: 'greater_blight4', tropas: [191], pergunta: 'Greater blight', grupo: 'O Vazio',
    texto: ['Uma [[Praga]] capaz de rivalizar com os novos deuses.'], dicas: ['Tem um golpe decidido na moeda, além da mordida e do pisão.']
  },
  {
    slug: 'moldado', nome: 'Moldados', en: 'Molded', img: 'molded1', tropas: [172, 177, 178, 179, 180, 181], pergunta: 'Molded', grupo: 'O Vazio',
    texto: ['Imitações malfeitas de seres humanos, criadas por um novo deus que tentou alcançar os antigos.'], dicas: ['Os ataques são desajeitados, mas eles vêm em grupo.']
  },
  {
    slug: 'senhora-escalpeladora', nome: 'Senhora escalpeladora', en: 'Skin granny', img: 'skin_granny', tropas: [109], pergunta: 'Skin granny', grupo: 'Sonhos',
    texto: ['Um mito do norte, contado a quem pensa em abandonar a família. Aparece na casa de Oldegård.'], dicas: ['Ela agarra pelo rosto, e a moeda decide o resto.']
  },
];
