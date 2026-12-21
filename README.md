# Fear & Hunger — Enhanced PT-BR

Tradução completa do **Fear & Hunger** para o português do Brasil, com **widescreen 1280x720** (e opção de **1280x800** ou da **resolução original**), **nivelamento de áudio corrigido** e uma série de **correções de bugs** do jogo original.

A ideia do patch é ser a forma mais completa de jogar Fear & Hunger em português de maneira fácil e de simples instalação.

> Este é um projeto de fãs, sem fins lucrativos. Você precisa ter o jogo original (Steam ou outra loja oficial). Nenhum arquivo do jogo é distribuído além dos que o patch altera.

---

## Sumário

- [Instalação](#instalação)
- [O que tem no patch](#o-que-tem-no-patch)
- [Revisão de texto](#revisão-de-texto)
- [Padronização de nomes](#padronização-de-nomes)
- [Pergaminho vazio e "Pergunte o que quiser" em português](#pergaminho-vazio-e-pergunte-o-que-quiser-em-português)
- [Widescreen: o que foi corrigido](#widescreen-o-que-foi-corrigido)
- [Opção de resolução](#opção-de-resolução)
- [Corrida e tocha](#corrida-e-tocha)
- [Itens usados sem fechar o menu](#itens-usados-sem-fechar-o-menu)
- [Cama e cara ou coroa](#cama-e-cara-ou-coroa)
- [Último suspiro dos inimigos](#último-suspiro-dos-inimigos)
- [Efeitos de filtro](#efeitos-de-filtro)
- [Correções de bugs do jogo](#correções-de-bugs-do-jogo)
- [Limitações conhecidas](#limitações-conhecidas)
- [Para quem quer contribuir: ferramentas](#para-quem-quer-contribuir-ferramentas)
- [Estrutura do repositório](#estrutura-do-repositório)
- [Créditos](#créditos)

---

## Instalação

1. Baixe o arquivo `.zip` da versão mais recente em [Releases](https://github.com/vitornsc7/fear-and-hunger-enhanced-ptbr/releases) e extraia.
2. Tenha o jogo **limpo**, sem outros mods. No Steam: *Propriedades → Arquivos instalados → Verificar integridade dos arquivos*.
3. Faça um backup da pasta `www` do jogo, caso seja necessário voltar.
4. Copie a pasta `www` e os arquivos `package.json` e `ptbr_janela.js` do patch para dentro da pasta do jogo (`...\steamapps\common\Fear & Hunger\`) e aceite substituir os arquivos. Os dois arquivos ficam ao lado do `Game.exe` e fazem o jogo abrir direto em tela cheia, sem a tela branca. Copie sempre os dois: sem o `ptbr_janela.js`, a janela do jogo não aparece.
5. Abra o jogo normalmente.

**Usa o FPS boost (Lord Save FPS Boost)?** Instale o FPS boost primeiro e o patch depois. No lugar do `package.json` comum, use o que está na pasta `Para quem usa o FPS boost` do patch. Não use esse arquivo no jogo sem o FPS boost.

**Já tem uma versão anterior do patch?** Feche o jogo e copie por cima, do mesmo jeito. Não precisa voltar ao jogo original. Só não apague a pasta `www` do jogo: o patch traz apenas os arquivos modificados, e os seus saves ficam em `www/save`.

Para desinstalar: restaure o backup da pasta `www` e verifique a integridade dos arquivos pelo Steam.

---

## O que tem no patch

| Parte | O que é |
|---|---|
| **Tradução PT-BR** | Todos os diálogos, escolhas, itens, habilidades, armas, armaduras, estados, inimigos, menus e termos do sistema. |
| **Revisão completa** | Cerca de 96 mil textos revisados por mim, com uso de ferramentas como o LanguageTool, e algumas funcionalidades próprias de checagem de erro. Veja [Revisão de texto](#revisão-de-texto). |
| **Menus dos plugins** | Todos os textos de menu foram traduzidos. |
| **Imagens traduzidas** | 85 imagens com texto: títulos de dia e de andar, telas da Hexen, "Tempo esgotado", tela de título e animações (insetos, miasma). As que o widescreen também alterava (finais, aviso inicial, descrições de classe e 4 botões da Hexen) foram refeitas já no tamanho 1280x720, com o texto em português, e também no tamanho original para a opção de resolução original. |
| **Tela de dificuldade** | Nomes e descrições traduzidos: *Medo & Fome*, *Terror & Privação*, *Modo difícil* e *[Noites na Masmorra]* (o modo secreto, que estava em inglês). O título da janela continua *Fear & Hunger*. Os nomes que liberam o modo secreto também funcionam em português: *Aluno*, *Aluna* ou *Estudante*, com a primeira letra maiúscula (os em inglês continuam valendo). |
| **Widescreen 1280x720** | Mod de widescreen integrado, com as posições que ele deixava erradas corrigidas, e bordas suaves nos mapas menores que a tela. Veja [Widescreen](#widescreen-o-que-foi-corrigido). |
| **Opção de resolução** | Em *Opções → Geral → Resolução* (e agora também na tela inicial): 1280x720, 1280x800 (telas 16:10, como a do Steam Deck) ou a tela original de 816x624. Veja [Opção de resolução](#opção-de-resolução). |
| **Áudio corrigido** | Os 433 arquivos de áudio do *Audio Fix Mod*. |
| **Correções de bugs** | Correções do motor, de batalha, de itens, de mapas e da navegação da Hexen. Veja [Correções de bugs](#correções-de-bugs-do-jogo). |
| **Corrida e tocha** | Segurar Shift (X no controle de Xbox, Quadrado no de PlayStation) faz o personagem andar (no original ele corria o tempo todo), e a tocha apaga quando o personagem perde os dois braços. Veja [Corrida e tocha](#corrida-e-tocha). |
| **Itens no menu** | Comer, ler livros e usar a maioria dos itens não fecha mais o menu. Veja [Itens usados sem fechar o menu](#itens-usados-sem-fechar-o-menu). |
| **Cama e moeda** | A cama só pede cara ou coroa se ainda houver um monstro vivo que possa te acordar, e a moeda aparece também em lugares escuros. Veja [Cama e cara ou coroa](#cama-e-cara-ou-coroa). |
| **Último suspiro** | Arrancar a cabeça mata o inimigo na hora, e quem ainda vai atacar antes de morrer avisa: "Guarda dá seu último suspiro...". Veja [Último suspiro](#último-suspiro-dos-inimigos). |
| **Efeitos de filtro** | A opção *Efeitos de Filtro* funciona, com os efeitos centralizados no widescreen. Veja [Efeitos de filtro](#efeitos-de-filtro). |
| **Pergaminho em português** | O Pergaminho vazio e o "Pergunte o que quiser" aceitam o que o jogador digita em português (ainda sendo possível digitar em inglês caso queira), com limite de 26 letras e a tela de digitar corrigida. Veja [Pergaminho](#pergaminho-vazio-e-pergunte-o-que-quiser-em-português). |

---

## Revisão de texto

A tradução original (do Emílio, ver [Créditos](#créditos)) foi revisada inteira com uma ferramenta própria feita para este projeto (em [`ferramentas/revisao de texto`](ferramentas/revisao%20de%20texto)). Ainda podem haver inconsistências no que tange correções gramaticais e de concordância, já que a ferramenta não é perfeita. Mas posso garantir que os outros tópicos foram todos revisados a mão, um por um, focando em consistência. Qualquer problema, por favor relatar aqui neste repositório.

### Qual foi o foco da revisão

- **Concordância e gramática**: erros de concordância nominal e verbal, regência, crase, acentuação e erros comuns.
- **Escolhas no infinitivo**: toda opção de escolha que não é fala passou a usar o infinitivo impessoal ("Usar", "Falar", "Abraçar", "Deixá-lo"), como o jogo faz em inglês com o imperativo.
- **Trechos que ainda estavam em inglês**: nomes de itens, lugares, mensagens de batalha, estados e inimigos.
- **Balões e quebras de linha**: balões que estouravam para uma segunda caixa foram refeitos, mantendo a divisão do texto original. As quebras de linha de cerca de **21 mil** balões foram reorganizadas para a largura do widescreen, que cabe bem mais texto por linha (menos linhas por balão, sem palavra sozinha na última linha).
- **Caixas pretas**: as mensagens rápidas de fundo preto (cerca de 7.500, com uns mil textos diferentes) não apareciam na primeira revisão e foram revisadas também.
- **Consistência**: o mesmo termo em inglês passou a ter sempre a mesma tradução (ver [Padronização de nomes](#padronização-de-nomes)). Um glossário com cerca de 80 termos é conferido automaticamente em todos os textos.
- **Revisão geral por sugestões**: o jogo inteiro foi relido em blocos, gerando cerca de 2.700 sugestões de melhoria (erros, trechos com sentido trocado, frases traduzidas ao pé da letra e termos inconsistentes). Cada sugestão foi conferida na ferramenta de revisão antes de entrar no jogo.
- **"Deixar para lá"**: nas escolhas que só fecham um menu, a opção é "Deixar para lá", sem aspas. Quando o personagem responde a alguém, vira fala, entre aspas ("Deixa pra lá...", "Esquece.").
- **Quantidades fora da cor**: nos avisos de item, só o nome do item fica colorido, e a quantidade fica na cor normal do texto.
- **Estados** (32 correções): nomes e mensagens de estado revisados para caber na linha de batalha, focando em escrever os atributos de forma neutra.
- **Mensagens do sistema**: os avisos de batalha que o jogo monta juntando textos ("Grupo de Mercenário foi vitorioso!", atributo reduzido, proteger um aliado, aprender habilidade) foram corrigidos conferindo a frase já montada.

### Números

- Cerca de **96 mil** textos no jogo, uns **11 mil** únicos (o jogo repete muito texto: portas, pedras da alma, Sim/Não...).
- Comparando a tradução original com a atual: **39.900** textos alterados no jogo, que correspondem a **5.389** textos diferentes (o mesmo texto aparece em vários lugares). Desses, cerca de 7.800 mudaram só a quebra de linha.
- A revisão foi feita em várias rodadas; as maiores alteraram **21.011** (quebras de linha para o widescreen), **11.894** (revisão geral por sugestões), **10.307**, **4.187** e **2.583** trechos (um mesmo trecho pode ter sido mexido em mais de uma rodada).
- Checagem com o **LanguageTool** (corretor gramatical) em 9.118 textos. Na última passada sobraram 26 apontamentos de gramática, dos quais só 2 eram erros de verdade, e foram corrigidos.

---

## Padronização de nomes

O jogo usa os mesmos termos em muitos lugares (diálogos, itens, habilidades, dicas escritas nas paredes). A revisão garantiu que cada termo tenha **uma** tradução em todo o jogo. Alguns exemplos:

| Inglês | Em todo o jogo |
|---|---|
| Stick | **Graveto** |
| Counter | **Contra-ataque** |
| Counter-magic | **Contra-magia** |
| Lockpicking | **Arrombamento** (e *Pergaminho de arrombamento*) |
| Dash (habilidade) | **Corrida** (antes "Esquiva", que dava a entender que era uma habilidade de batalha; ela só libera a corrida) |
| Older gods / Old gods | **Deuses antigos** |
| Outlander | **Forasteiro** |
| Prison guard | **Carcereiro** |
| Cockroach king | **Rei barata** |
| Jaggedjaw | **Dentes-de-serra** |
| Iron Shakespeare | **Shakespeare de Aço** |
| Morning star | **Estrela-d'alva** |
| Pinecone pig | **Porco-pinha** |
| Cavewolf / Cavewolf fur | **Lobo das cavernas** / **Pele de lobo das cavernas** |
| Francóis / Bethel | **Francóis** / **Bethel** (uma grafia só) |
| Ancient city | **Antiga cidade** |
| Vines | **Vinhas** |
| Christ | **Cristo** (sempre com maiúscula) |
| Dark Priest | **Sacerdote** ("Sacerdote Sombrio" onde possível, mas o nome do personagem por padrão teve que ficar "Sacerdote", já que não caberia esse nome todo. Isso só afeta o nome padrão do personagem, que é alterável na tela de escolha de nome.) |

- **Equipamentos e habilidades** seguem o mesmo nome no menu, na descrição, no diálogo que ensina a habilidade e nas dicas do pergaminho.
- **Livros numerados** usam números romanos: *A Irmandade I*, *Alquemila II*, *Diário do capitão III*.
- **Nomes de personagem** respeitam o limite de 10 letras da tela de nome do jogo.
- A lista completa de termos padronizados está em [`ferramentas/revisao de texto/glossario.txt`](ferramentas/revisao%20de%20texto/glossario.txt).

---

## Pergaminho vazio e "Pergunte o que quiser" em português

No jogo original, o que se escreve no Pergaminho vazio e nas perguntas aos novos deuses é comparado com palavras fixas em inglês ("O LORD / TEACH / HURTING"). Com a tradução, as dicas espalhadas pelo jogo apareciam em português, mas só funcionava digitar em inglês.

O patch acrescenta um conversor nos eventos 84 (Pergaminho vazio) e 188 (Pergunte o que quiser):

- O jogador pode digitar **em português** ou **em inglês**. As duas formas funcionam.
- Maiúsculas e acentos não importam, e hífen ou espaço também não ("COBRA-SALMÃO" ou "COBRA SALMÃO").
- Um dicionário com **161** palavras de "dar", **41** de "ensinar" e **153** perguntas, com cerca de **530** formas em português que o jogador pode digitar.
- Os nomes aceitos seguem os nomes dos itens, habilidades e inimigos como aparecem no jogo traduzido, para o jogador não cair no erro de digitar o nome que viu e não funcionar.
- O limite de letras de cada verso e das perguntas subiu de **16 para 26**, porque os nomes em português são mais longos ("HABITANTE DAS CAVERNAS", "ALMA DE SHAKESPEARE DE AÇO").
- Cada item, habilidade e inimigo é aceito pelo **nome traduzido completo**, exatamente como aparece no jogo, e também pelo **nome original em inglês**. Os itens com nome longo foram renomeados para caber nas 26 letras (por exemplo, *Livro do Esquecimento* e *Alma de Shakespeare de Aço*). Muitos itens aceitam também formas mais curtas ou nomes antigos da tradução, para aumentar a chance de acertar.
- As 13 dicas que podem ser encontradas no jogo foram revisadas e escritas corretamente para seguir com a tradução.

### Tela de digitar

A tela em que se escreve no Pergaminho (e nas perguntas) também foi melhorada, pelo plugin `PTBR_CaixaDeNome.js`:

- **Caixa mais larga**, para caberem as 26 letras sem encostar no retrato.
- **Digitação pelo teclado corrigida**: no jogo original, apertar Espaço ou Z digitava a letra e também a letra marcada na grade, e o X não podia ser digitado (ele digitava e apagava em seguida). Agora cada tecla só digita o seu caractere.
- **Ao digitar pelo teclado**, a letra marcada na grade é desmarcada; as setas voltam a marcá-la. Com nada marcado, **Enter confirma**, como o botão OK.
- O botão "Page" virou "Pág.". A grade não tem botão de espaço: o espaço se digita pela barra de espaço do teclado ou com Y/triângulo no controle.
- **Grade em minúsculas, com acentos do português na primeira página**: á, à, â, ã, é, ê, í, ó, ô, õ, ú e ç ficam junto das letras. Com uma letra marcada na grade, **segurar Shift** mostra e digita a maiúscula (digitando pelo teclado, o Shift funciona normalmente). O `@` deu lugar ao apóstrofo (`'`), e os acentos de outras línguas foram para a segunda página.
- **Segurar Backspace apaga tudo** (um toque continua apagando uma letra). No controle, o mesmo vale para o botão de voltar: B no Xbox, bolinha no PlayStation.
- **Y no controle de Xbox (triângulo no de PlayStation)** digita um espaço, sem tirar a seleção da letra marcada.
- **Start do controle** (Options no PlayStation, Menu no Xbox, + no Switch) leva a seleção para o OK, sem confirmar.
- As letras digitadas agora ficam **centralizadas** cada uma sobre o seu traço.

Detalhes em [`scripts de montagem/pergaminho`](scripts%20de%20montagem/pergaminho).

---

## Widescreen: o que foi corrigido

O mod de widescreen original só muda a resolução do jogo e algumas imagens. Tudo que o jogo posiciona com números fixos continuava nas posições do 816x624. Neste patch, foi corrigido:

1. **Seleção de personagem**: retratos, molduras e caixa de descrição centralizados na tela.
2. **História do personagem**: a caixa de texto ficava no meio da tela, o que é padrão do jogo, mas ficava feio na resolução 16x9; agora fica embaixo.
3. **Mensagens rápidas de fundo preto**: ficavam muito em cima da caixa de diálogo; No jogo base, elas ficam encostadas na parte inferior da tela, então agora elas voltaram para a mesma distância do rodapé que no jogo original. Na batalha, voltaram a encostar no menu de batalha, como no original.
4. **Vídeo de abertura**: era 816x624 com faixas pretas em volta; agora preenche a tela em 1280x720, com o áudio original.
5. **Tela de salvar/carregar**: os personagens da equipe ficavam em cima das informações do save (isso acontece até no jogo original). Um plugin novo (`PTBR_TelaDeSave.js`) coloca o título à direita e os personagens lado a lado.
6. **Modo janela**: ao sair da tela cheia, a janela abria com o tamanho antigo de 816x624; agora abre em 1280x720.
7. **Tela de digitar nome**: a caixa do nome e a grade de letras foram alargadas e centralizadas para aproveitar a tela maior (plugin novo `PTBR_CaixaDeNome.js`). Veja [Tela de digitar](#tela-de-digitar).
8. **Contador de almas da Hexen**: os números das *Almas menores* ficavam em cima do texto (que em português é mais comprido). Agora ficam depois dele, na mesma altura e no mesmo tamanho das letras, e o ícone da alma foi diminuído e centralizado (plugin novo `PTBR_Hexen.js`).
9. **Mapas menores que a tela**: os mapas do original com 17 tiles de largura (o tamanho da tela antiga) ficam no meio da tela 16:9, e o mapa terminava numa linha dura contra o preto ou contra a névoa. Agora as bordas escurecem suavemente até o preto, com a névoa passando por cima sem corte (plugin novo `PTBR_BordasDoMapa.js`). No sonho final, que tem fundo branco, as laterais ficam brancas. Alguns mapas pequenos em que o efeito não combinava ficaram como no original.

Detalhes em [`scripts de montagem/widescreen`](scripts%20de%20montagem/widescreen), [`scripts de montagem/hexen`](scripts%20de%20montagem/hexen) e [`scripts de montagem/bordas do mapa`](scripts%20de%20montagem/bordas%20do%20mapa).

---

## Opção de resolução

Em *Opções → Geral → Resolução* dá para escolher a tela do jogo. A troca vale na hora e fica salva nas configurações. A tela inicial voltou a ter **Opções** (o jogo original tinha tirado), então dá para escolher antes de começar. Na tela de Opções, o cursor agora pula as linhas em branco.

| Resolução | Como fica |
|---|---|
| **1280 x 720** | O padrão do patch (widescreen). |
| **1280 x 800** | Para telas 16:10, como a do Steam Deck. O mapa ocupa a tela inteira e a interface (janelas, imagens, batalha) fica centralizada. As imagens que cobrem a tela (livros, Hexen, história do personagem, logo) são ampliadas até cobrir a altura, cortando um pouco das laterais. Em janela, a janela passa a ter 1280x800. |
| **Original (816 x 624)** | A tela do jogo original. As imagens que o widescreen tinha redimensionado voltam ao tamanho original (as que têm texto foram traduzidas nesse tamanho também), o vídeo de abertura é o original e os ajustes feitos para o widescreen são desfeitos nesse modo. |

O jogo já abre em tela cheia. Enquanto você não mexer na opção, ele escolhe a resolução pela proporção da tela: 1280x800 no Steam Deck e em outras telas 16:10, 1280x720 nas demais. Nas duas, as falas enchem a largura da caixa, e só ficam as quebras de propósito, como a do nome de quem fala.

Como a tradução teve as quebras de linha refeitas para a largura do widescreen, no modo original as mensagens que não cabem na caixa são requebradas na largura certa (seguindo para a próxima página se precisar), e as mensagens rápidas longas usam uma fonte um pouco menor. Em qualquer resolução, descrições de itens e escolhas que não cabem na caixa são reajustadas (algumas descrições tinham 3 linhas e a última ficava cortada).

Também foram corrigidos bugs do RPG Maker que só apareciam fora de 1280x720 (janelas que se apagavam umas às outras nos menus, imagens e batalha que não desciam junto com a interface, detecção de tela cheia invertida).

Nas batalhas do **Velho cavaleiro** e da **Hidra humana**, o corpo do inimigo faz parte da imagem de fundo, e só a armadura e as cabeças são separadas. Em 1280x800 o fundo era ampliado e elas ficavam desencaixadas do corpo. Agora esses dois fundos não são ampliados, e as partes acompanham o desenho. Detalhes em [`scripts de montagem/resolucao`](scripts%20de%20montagem/resolucao).

---

## Corrida e tocha

Dois plugins novos, pequenos, que respeitam as regras do jogo original:

1. **Corrida** (`PTBR_Corrida.js`)
   - Segurar **Shift** (ou **X** no controle de Xbox, **Quadrado** no de PlayStation) faz o personagem **andar**. No original ele corria o tempo todo e não havia como andar devagar.
   - Quem decide se dá para correr continua sendo o jogo: sem a habilidade **Corrida**, ou com uma perna faltando, o personagem só anda. A velocidade de corrida é a mesma do original.
2. **Tocha sem braços** (`PTBR_TochaSemBracos.js`)
   - No original, perder os dois braços não apagava a tocha (a luz continuava até o tempo acabar) e dava para acender uma tocha nova mesmo sem braços.
   - Agora a tocha **apaga** quando o personagem principal perde os dois braços (com o som e a mensagem do próprio jogo), e o item **Tocha** fica indisponível enquanto ele estiver sem braços.
   - Perder só um braço não muda nada: ele segura a tocha na outra mão.

Detalhes em [`scripts de montagem/corrida e tocha`](scripts%20de%20montagem/corrida%20e%20tocha).

---

## Itens usados sem fechar o menu

No original, usar no menu qualquer item que chama um evento (comida, livros, frascos, mapas...) fecha o menu e volta para o mapa. Não é uma regra do jogo: é uma limitação do RPG Maker MV, que só roda eventos no mapa. O plugin `PTBR_ItensNoMenu.js` roda o mesmo evento do original, comando por comando, dentro do menu:

- **Comida:** o menu continua aberto na escolha do personagem. O aviso do jogo ("... sente menos fome.") aparece no menu e o número de **Fome** no retrato muda na hora.
- **Quando o item acaba:** a escolha do personagem fecha e volta para a lista de itens. Enquanto houver mais dele, o menu continua no mesmo item.
- **Livros, diários, cartas e mapas:** o menu some enquanto a imagem e as mensagens aparecem e volta na lista de itens quando termina a leitura.

Para não quebrar nada, o plugin confere cada comando do evento antes de rodar. Só roda no menu o que não depende do mapa (mensagens, escolhas, interruptores, variáveis, imagens, sons, esperas, itens, estados, habilidades e fome). Qualquer outra coisa faz o menu fechar como no original. Continuam fechando: Livro antigo, Tocha, Lanterna, Livro do esclarecimento, Cachimbo, Pergaminho vazio, As passagens de Ma'habre, Serra de osso e Cubo das profundezas.

Detalhes em [`scripts de montagem/itens no menu`](scripts%20de%20montagem/itens%20no%20menu).

---

## Cama e cara ou coroa

Dois plugins novos, que corrigem problemas do jogo original:

1. **Cama** (`PTBR_Cama.js`)
   - Cada cama tem uma lista de monstros que podem acordar o jogador, e a moeda deveria aparecer só se um deles estivesse vivo. No original, a marcação de "tem monstro vivo" nunca era desligada: depois da primeira vez, a moeda aparecia para sempre, mesmo com todos mortos.
   - Agora, com todos os monstros daquela cama mortos, o personagem dorme e salva direto. Com algum vivo, tudo continua como no original.
   - A cama do porão do andar 3 (Flagelo dos corvos) tem lógica própria e não muda.
2. **Moeda no escuro** (`PTBR_Moeda.js`)
   - A animação do cara ou coroa era desenhada embaixo da escuridão, então em lugar escuro não dava para ver a moeda. Agora ela aparece por cima da sombra, em todos os mapas.

Detalhes em [`scripts de montagem/cama`](scripts%20de%20montagem/cama) e [`scripts de montagem/moeda`](scripts%20de%20montagem/moeda).

---

## Último suspiro dos inimigos

No jogo original, muitos inimigos que morrem pela cabeça ou pelo tronco só caem no fim do turno. Até lá, as partes que sobraram ainda atacam, sem nenhum aviso, e parece que o jogo errou: o Guarda sem cabeça, por exemplo, ainda batia. O plugin `PTBR_UltimoSuspiro.js` deixa a regra clara:

- **Perdeu a cabeça**: o inimigo morre na hora, sem atacar.
- **Morreu de outro jeito** (pelo tronco, por exemplo) e ainda pode agir: aparece a mensagem *"Guarda dá seu último suspiro..."*, com o nome do inimigo, ele ataca e morre no fim do turno, como no original. Se nenhuma parte dele pode agir, a mensagem não aparece.
- **D'arce** segue a mesma regra. No original, destruir o tronco dela matava na hora.
- Inimigos que continuam lutando sem a cabeça (como o Prisioneiro e o Homem sangrento) não mudam. Os que já morriam na hora também não.
- O aviso *"continua lutando, mesmo sem a cabeça!"* não aparece mais quando o inimigo já morreu.

Detalhes em [`scripts de montagem/ultimo suspiro`](scripts%20de%20montagem/ultimo%20suspiro).

---

## Efeitos de filtro

O jogo original tem efeitos visuais em 37 mapas (Ma'habre, Templo do Tormento, Rondon, sonhos e outros): borrão nas bordas da tela, cores deslocadas nos contornos, ajuste de cor e raios de luz. Eles são ligados em *Opções → Geral → Efeitos de Filtro*, que vem desligada por padrão. Só um mapa de Ma'habre usa os efeitos sempre.

- Nas versões anteriores deste patch, um erro no `FilterController.js` impedia o plugin de carregar, e a opção não fazia nada. Foi corrigido.
- As posições dos efeitos foram feitas para a tela de 816x624, e no widescreen o lado direito da tela ficaria todo borrado. O plugin `PTBR_Filtros.js` centraliza o borrão e a luz em 1280x720 e 1280x800. Na resolução original nada muda.

Os efeitos usam mais a placa de vídeo. Se o jogo ficar lento nesses mapas, desligue a opção.

Detalhes em [`scripts de montagem/filtros`](scripts%20de%20montagem/filtros).

---

## Correções de bugs do jogo

### Do *Fear & Hunger Bug Fix Mod* (Frapollo94)

O mod do Frapollo substitui a pasta `www` inteira, o que apagaria a tradução. Por isso foram trazidas **só as correções que não mexem em texto**, aplicadas por cima dos arquivos traduzidos:

- **Motor (`rpg_core.js`)**: corrige o bug do RPG Maker em que a tela para de atualizar e o jogo parece travado.
- **Turno extra por agilidade (`Galv_ExAgiTurn` v1.1)**: corrige um erro quando a batalha termina durante um turno extra.
- **Sangramento e veneno**: só tiram vida durante a batalha e nunca matam sozinhos (param em 1 de vida).
- **Estado crítico**: corrigido o caso em que o personagem com 1 de vida continuava levando dano.
- **Sorcerer's stone e Ring of wraiths**: a regeneração de MP e HP passou a funcionar como efeito passivo (plugin `YEP_AutoPassiveStates`, incluído).
- **Red vial**: agora devolve a garrafa vazia.
- **Cursed scimitar e Cursed axe**: recebem o elemento "Otherwordly", como deveriam.
- **Chefes finais** (The girl e God of fear and hunger): imunes a morte instantânea.
- **Ajustes menores**: Phase step não custa mais MP, o alvo de uma habilidade foi corrigido, "Defence down" some ao fim da batalha, ícone da carne podre.

As correções de eventos, batalhas e mapas desse mod **não** foram incluídas: a maioria depende de texto novo em inglês ou de outras partes do mod que mexem em diálogos.

### Correções de mapa (encontradas em teste)

Essas correções são originais desse patch e esses bugs já se encontravam no jogo base.

- **Level2_Basement_B**: pedras na sala do círculo de ritual que podiam ser atravessadas.
- **Level2_Basement_A**: barril que sumia depois de revistado e deixava andar por cima dele.
- **Level2_Basement_A, Flipside_Basement_A e Level2_Basement_B**: pilha de barris na borda da sala que podia ser atravessada.
- **level3_B e Prisons**: o corrimão da escada subia um quadrado a mais e fechava a passagem para trás da grade.
- **Paredes, pedras e troncos atravessáveis** (178 quadrados em 41 mapas): em vários lugares a peça da borda é marcada como passável e fica por cima da parede, e dava para andar sobre ela. Os pontos foram achados em teste e com uma [varredura de todos os mapas](ferramentas/varredura%20de%20colisao), e escolhidos um por um. Nos achados pela varredura, só entraram lugares em que nenhum caminho se fecha e nenhum evento ou cena passa. Corrigido pelo plugin `PTBR_Colisao.js`, sem mexer nos mapas (vale também para saves feitos dentro do mapa).

Apenas as colisões foram corrigidas. Pode haver mais problemas de colisão no jogo que já era do original, mas não consegui identificar. Pelo que busquei, todos os barris agora estão corretos e não vão sumir mais ao serem abertos.

### Correções de itens

Os das receitas e o da lista de amaldiçoar armas vieram da tradução; os outros já estavam no jogo:

- **Frasco vermelho**: em várias celas do andar 3, derreter a fechadura não gastava o frasco. Em uma delas, era abrir com a chave que gastava.
- **Frasco amarelo**: é comida, mas só podia ser usado na batalha. Agora é usado pelo menu, como as outras comidas.
- **Ervas vermelhas e azuis**: a cura usava o elemento Fogo. Agora não tem elemento.
- **Receitas**: as Ervas vermelhas e azuis, o Ensopado diverso e A criação da vida II não pediam todos os ingredientes, porque uma palavra do código da receita tinha sido traduzida.
- **Frasco azul infinito em Ma'habre**: no Distrito do templo, com *Domínio sobre insetos*, os insetos davam um Frasco azul a cada interação, sem limite. Agora dão só um, como nos outros mapas. Em um save em que o frasco já tinha sido pego, ainda dá para pegar mais um.
- **Machado e Machado amaldiçoado**: causavam dano contundente, como as maças. Agora causam dano cortante: ficam mais fortes contra inimigos como o Guarda e o Prisioneiro, e mais fracos contra outros, como o Esqueleto e o Homem-lagarto.
- **Claymore amaldiçoada**: usava a animação de ataque das espadas curtas. Agora usa a versão amaldiçoada do corte da Claymore, que já existia no jogo e não era usada.
- **Cutelo infinito do Guarda Moonless**: com a *Faca de esfolar* na bolsa, revistar o corpo dava um Cutelo a cada vez. Acontecia com os dois guardas que aparecem nas Minas (nível 6) depois do massacre da vila e com um do nível 8. Agora cada um dá só um, e ainda dá para esfolar o corpo depois.
- **Lança do morador da vila**: depois do massacre, o morador da cabana ao lado do Altar da escuridão dava a Lança de ferro, embora o texto dissesse Lança ritualística, e dava outra a cada vez que era revistado. Agora dá a Lança ritualística, uma vez só.
- **Vestes de couro do Cahara**: no corpo dele no nível 5 (Minas), o texto dizia que você pegava as Vestes de couro, mas elas não iam para o inventário. Agora vão. Em um save em que o corpo já foi revistado, elas não voltam.
- **Armadura de couro rígido no baú do nível 1**: o texto dizia Armadura de couro rígido, mas o baú dava as Vestes de couro, que protegem bem menos do fogo. Agora dá a armadura certa.

- **Amaldiçoar armas**: a lista confundia as armas. Uma que você tinha podia aparecer como `????`, bloqueada, e várias que você não tinha ficavam liberadas. Agora só aparecem as que você tem.
- **Traje de guarda**: a receita pedia 2 Peles pálidas, como a do Traje de carniçal. Agora pede 2 Peles de guarda.
- **Pele de guarda**: ao esfolar os Guardas Moonless, os Anjos brancos e o Isayah, o texto dizia Pele pálida, mas o item recebido era a Pele de guarda. O texto foi corrigido, e o item continua o mesmo.
- **Itens infinitos em pontos invisíveis**: quatro pontos sem nenhuma indicação davam itens sem limite. Parecem sobras de teste: uma Torta de carne a cada passo na sala ao lado do lago da Cobra-salmão (nível 5, em duas versões do mapa), 5 Sementes pequenas por vez ao lado da plantação (nível 6) e um Frasco explosivo por vez no Quintal (nível 1). Agora não dão nada. O que você já pegou continua no inventário.

### Correções do grupo e de personagens

Também são bugs do jogo base:

- **Cena de Gro-goroth no nível 9**: a versão com Nas'hrah, em que ele vira cinzas e começa a luta contra os Vestígios de Gro-goroth, acontecia mesmo sem ele no grupo. Agora só acontece com ele. Sem ele, vale a versão que o jogo já tinha e nunca usava: sem luta, direto para o final B. O modo difícil não muda, porque tem uma versão própria da cena.
- **Moeda da sorte infinita no Matagal (nível 3)**: ela só sumia se a moeda da vila também já tivesse sido pega. Agora só pode ser pega uma vez.
- **Entregar o Buckman ao Trortur**: quem chegava pelo Poço de sangue ou pelas Prisões não tinha essa opção, porque nesse caso o Buckman fica escondido em uma cela. Agora ela aparece, desde que você já tenha falado com ele lá.

### Correções de eventos de mapa

Também já estavam no jogo base.

- **Cena do Nosramus nas Minas (nível 5)**: em uma das três versões do mapa, escolher "Se mostrar" em certo ponto fazia o personagem andar contra uma parede, e o jogo travava. Agora, se o caminho estiver bloqueado, o passo é pulado e a cena continua. A correção vale para as três versões e também para o passo do próprio Nosramus. Quem já travou precisa carregar um save anterior à cena.
- **Escadas de Ma'habre**: em 8 pontos, quem passava pela beirada da escada saía dentro da parede do mapa seguinte e não conseguia mais andar. Agora sai no degrau certo. Quem já ficou preso precisa carregar um save anterior.
- **Tela de erro na derrota**: se o grupo inteiro morria e o chefe ainda tinha um ataque programado, o jogo parava com "Cannot read properties of null (reading 'scope')" em vez de mostrar o fim de jogo. Acontecia com o Deus do medo e da fome, por exemplo. Corrigido pelo plugin `PTBR_Derrota.js`. Detalhes em [`scripts de montagem/derrota`](scripts%20de%20montagem/derrota).
- **Cancelar respondia por você**: em algumas perguntas, o botão de cancelar (B ou bolinha) escolhia uma resposta, como a primeira da D'arce na introdução, *Cara ou coroa* (sempre Coroa) e os corpos no chão (Revistar). Agora ele vai para "Deixar" ou, se não houver uma opção assim, não faz nada. Corrigido pelo plugin `PTBR_Escolhas.js`. Detalhes em [`scripts de montagem/escolhas`](scripts%20de%20montagem/escolhas).
- **Porta da cela do Le'garde (nível 7, Catacumbas)**: se o guarda de elite morresse bem em frente à porta, não dava mais para abri-la, porque o jogo sempre escolhia o corpo. Agora o corpo vai um quadrado para o lado. A outra cela do corredor tinha o mesmo problema e também foi corrigida. Se o corpo já estiver na frente da porta no seu save, saia do mapa e volte.

### Correções de inimigos

Estes bugs também são do jogo base:

- **Praga maior**: se o tronco chegasse a 75% de vida no fim do 3º turno (fácil de acontecer com sangramento ou veneno), ele morria, mas as outras partes surgiam vivas e a luta continuava. Agora a luta termina.
- **Magos amarelos**: usar *Contra-magia* fazia o mago lançar *Flagelo* no mesmo turno. Agora ele volta ao começo do ritual.
- **D'arce (inimiga)**: a *Guarda baixa* causada pelo Ataque com escudo não tinha efeito. Agora aumenta em 25% o dano físico recebido. O valor foi escolhido para este patch, já que o jogo não indica qual seria o pretendido.
- **Valteil**: o *Talismã purificador* tirava a maldição dos Sussurros de Gro-goroth, mas a contagem para a morte continuava. Agora ele interrompe a contagem, como nas lutas contra os Vestígios de Gro-goroth. Cura um personagem por vez: para os outros amaldiçoados, a contagem recomeça.

- **Perda de equilíbrio**: com as duas pernas cortadas, alguns guardas não perdiam o equilíbrio nem mostravam o alerta amarelo, porque o jogo olhava as pernas de outro guarda. Acontecia com três Guardas Moonless e com um dos guardas da balista.
- **Habitante das cavernas**: em uma das fêmeas, cada corte contava para outra parte do corpo.

### Correções de texto do sistema

- O atributo "Atacar", na tela de Equipar, agora é "Ataque".
- As mensagens de vitória, de derrota e de ataque surpresa tratavam todos no masculino ("Cavaleira foi vitorioso!"). Agora servem para qualquer personagem ("Cavaleira venceu!").
- O nome da Alma anciã estava escrito "Alma anciâ".
- "Mistura de ervas vermelhas e verdes" e "Mistura de ervas vermelhas e azuis" agora são "Ervas vermelhas e verdes" e "Ervas vermelhas e azuis".
- Dois inimigos ainda apareciam em inglês na batalha: "Beheaded wizard" agora é "Mago degolado", e "Cave spider" é "Aranha das cavernas".
- Nomes de armas com o gênero errado: "Estrela-d'alva amaldiçoada" e "Pecado Azul amaldiçoado".
- Na Hexen, três botões tinham um nome diferente do da habilidade. Agora são "Corrida" (antes "Esquiva"), "Postura defensiva" (antes "Postura de defesa") e "Ataque ágil" (antes "Postura sagaz", que também aparecia em duas mensagens). "Grito de Guerra" agora é "Grito de guerra".
- Ao pegar alguns frascos, o texto anunciava "Muco amarelo", "Líquido preto" ou "Líquido azul", nomes que não existem no inventário. Agora diz Frasco amarelo, Frasco preto e Frasco azul, os itens que você recebe.
- O livro *Anathomia* agora se chama *Anatomia*, também no desenho da página.
- "%1 foi drenado de..." tratava todos no masculino. Agora é "perdeu".
- O mesmo nome aparecia com maiúsculas diferentes. Agora é sempre "Cobra-salmão", "Mãe das cavernas", "Torta de carne podre", "Machado amaldiçoado" e "Pecado Azul".
- Sangramento e veneno geravam um erro invisível a cada turno, sobra do mod do Frapollo. O dano já saía certo e não muda.

Detalhes em [`scripts de montagem/correcoes de itens`](scripts%20de%20montagem/correcoes%20de%20itens).

### Navegação da Hexen

Na tela da Hexen, passar de uma habilidade para outra era inconsistente: às vezes era preciso apertar mais de uma vez, às vezes o cursor andava rápido demais. Os eventos da Hexen só olhavam a tecla a cada ~9 quadros, então um toque rápido entre duas checagens se perdia, e segurar a tecla andava a cada ciclo. Agora cada toque conta uma vez, segurar uma seta repete no ritmo normal dos menus, OK e cancelar contam uma vez por toque, e teclas apertadas durante o "Sim/Não" da compra não movem o cursor depois (plugin `PTBR_Hexen.js`, sem mexer nos mapas).

---

## Limitações conhecidas

- Correções de eventos e batalhas do mod do Frapollo não foram integradas.
- Ainda podem existir bugs de mapa do jogo original em outras áreas. Se encontrar um, abra uma *issue* dizendo o mapa e onde fica. (Use o script de depuracao, mais detalhes abaixo).
- O patch foi feito sobre a versão do Steam. Outras versões podem ter arquivos diferentes.

---

## Para quem quer contribuir: ferramentas

Tudo precisa do [Node.js](https://nodejs.org). Os scripts trabalham sobre a pasta `www` do pacote (baixada do release e colocada na raiz do repositório) e sobre a pasta do jogo. Cada pasta tem um `LEIA-ME.txt` com o passo a passo.

| Ferramenta | Para que serve |
|---|---|
| [`ferramentas/revisao de texto`](ferramentas/revisao%20de%20texto) | Extrai todos os textos para uma página de revisão (`revisao.html`): português com a fonte e as cores do jogo, inglês ao lado, conversa inteira em sequência, prévia do balão como no jogo, alertas automáticos (gramática, inglês esquecido, acento, linhas largas demais, tu/você, termo fora do padrão do glossário, escolhas fora do infinitivo...), caixas pretas e textos de ajuda das escolhas, termos traduzidos de formas diferentes, frase montada das mensagens do sistema e dos estados (como aparece na tela), e aplicação das correções aprovadas no jogo e no pacote. |
| [`ferramentas/varredura de colisao`](ferramentas/varredura%20de%20colisao) | Procura em todos os mapas paredes que dá para atravessar e monta uma página para responder caso a caso se é erro ou não. Só aponta: não altera o jogo. |
| [`ferramentas/testes no jogo`](ferramentas/testes%20no%20jogo) | Cronograma das rodadas de teste: o que já foi testado, o que foi achado, os alarmes falsos e as próximas rodadas. |
| [`scripts de montagem/pergaminho`](scripts%20de%20montagem/pergaminho) | Gera, confere e aplica o dicionário do Pergaminho vazio em português. |
| [`scripts de montagem/widescreen`](scripts%20de%20montagem/widescreen) | Aplica as correções de posição do widescreen. |
| [`scripts de montagem/corrida e tocha`](scripts%20de%20montagem/corrida%20e%20tocha) | Instala os plugins da corrida (Shift para andar) e da tocha sem braços. |
| [`scripts de montagem/itens no menu`](scripts%20de%20montagem/itens%20no%20menu) | Instala o plugin que usa comida, livros e outros itens sem fechar o menu. |
| [`scripts de montagem/cama`](scripts%20de%20montagem/cama) | Instala o plugin que tira a moeda da cama quando os monstros dela já morreram. |
| [`scripts de montagem/moeda`](scripts%20de%20montagem/moeda) | Instala o plugin que mostra a moeda do cara ou coroa no escuro. |
| [`scripts de montagem/escolhas`](scripts%20de%20montagem/escolhas) | Instala o plugin que impede o botão de cancelar de responder pelo jogador. |
| [`scripts de montagem/derrota`](scripts%20de%20montagem/derrota) | Instala o plugin que evita a tela de erro quando o grupo morre com um ataque do chefe ainda por vir. |
| [`scripts de montagem/ultimo suspiro`](scripts%20de%20montagem/ultimo%20suspiro) | Instala o plugin do último suspiro dos inimigos. |
| [`scripts de montagem/filtros`](scripts%20de%20montagem/filtros) | Conserta o plugin dos efeitos de filtro e instala o que centraliza os efeitos no widescreen. |
| [`scripts de montagem/correcoes frapollo`](scripts%20de%20montagem/correcoes%20frapollo) | Leva as correções do mod do Frapollo para os arquivos traduzidos, sem tocar em texto. |
| [`scripts de montagem/tratamento da D'arce`](scripts%20de%20montagem/tratamento%20da%20D'arce) | Falas do modo [Noites na Masmorra] que tratavam a D'arce no masculino. |
| [`scripts de montagem/livros em lista`](scripts%20de%20montagem/livros%20em%20lista) | Devolve um item ou verso por linha aos livros com listas e poemas. |
| [`scripts de montagem/falas longas`](scripts%20de%20montagem/falas%20longas) | Encurta 16 textos que não cabiam em uma caixa na resolução Original. |
| [`scripts de montagem/nomes secretos`](scripts%20de%20montagem/nomes%20secretos) | Faz os nomes que liberam o modo [Noites na Masmorra] funcionarem também em português. |
| [`scripts de montagem/noites na masmorra`](scripts%20de%20montagem/noites%20na%20masmorra) | Instala o plugin que mostra as cenas da escola no enquadramento original, com barras pretas em volta. |
| [`scripts de montagem/correcoes de itens`](scripts%20de%20montagem/correcoes%20de%20itens) | Corrige bugs de itens, armas, armaduras, inimigos, grupo e eventos de mapa (Frasco vermelho, Frasco amarelo, Frasco azul infinito, mistura de ervas, receitas, machados, Claymore amaldiçoada, Cutelo e lança infinitos, Vestes de couro do Cahara, baú do nível 1, Praga maior, Magos amarelos, D'arce, Valteil, cena de Gro-goroth, Moeda da sorte, Buckman, cena do Nosramus, porta da cela do Le'garde, amaldiçoar armas, Traje de guarda, itens infinitos, escadas de Ma'habre, nomes e textos do sistema). |
| [`scripts de montagem/correcoes de mapa`](scripts%20de%20montagem/correcoes%20de%20mapa) | Lista das correções de colisão e tiles dos mapas, e instala o plugin das paredes atravessáveis (`PTBR_Colisao.js`). |
| [`scripts de montagem/hexen`](scripts%20de%20montagem/hexen) | Instala o plugin do contador de almas e da navegação da Hexen. |
| [`scripts de montagem/bordas do mapa`](scripts%20de%20montagem/bordas%20do%20mapa) | Instala o plugin das bordas suaves nos mapas menores que a tela. |
| [`scripts de montagem/resolucao`](scripts%20de%20montagem/resolucao) | Instala a opção de resolução (1280x720, 1280x800 e original) e copia as imagens e o vídeo do modo original. Usa o backup do jogo original (`_BACKUP original (antes do PTBR+Widescreen)`) ao lado da pasta do jogo. |
| [`scripts de montagem/depuracao`](scripts%20de%20montagem/depuracao) | Só para testes: instala no jogo algumas teclas. **F6** teleporta pelos mapas que recebem as bordas suaves. **F7** grava o mapa e a posição atual num arquivo, para reportar bugs de mapa. **F8** dá um Pergaminho vazio (e a Pena, necessária para escrever). **F9** abre as perguntas aos novos deuses. **F10** ensina a habilidade Corrida. **F11** mostra a colisão por cima do mapa (verde anda, vermelho bloqueia, roxo evento), para achar paredes atravessáveis. Não vai no patch. |
| [`scripts de montagem/traducao de imagens`](scripts%20de%20montagem/traducao%20de%20imagens) | Scripts usados para traduzir as imagens com a fonte do jogo. |
| `scripts de montagem/build.js` | Monta o pacote juntando tradução, widescreen e imagens, e traduz os menus dos plugins. |

Todos os scripts que gravam alguma coisa **simulam por padrão** e só gravam com `--gravar`, sempre com backup.

---

## Estrutura do repositório

```
ferramentas/
  revisao de texto/          página de revisão de texto (e glossário de termos)
  varredura de colisao/      procura paredes atravessáveis nos mapas
  testes no jogo/            cronograma e resultados das rodadas de teste
scripts de montagem/         scripts que montam e corrigem o pacote
  pergaminho/                dicionário do Pergaminho vazio em português
  widescreen/                correções de posição do widescreen
  corrida e tocha/           Shift para andar e tocha sem braços
  itens no menu/             comida e livros sem fechar o menu
  cama/                      cama sem moeda quando os monstros já morreram
  moeda/                     moeda do cara ou coroa visível no escuro
  escolhas/                  o cancelar não responde mais pelo jogador
  derrota/                   sem tela de erro quando o grupo morre no meio do ataque do chefe
  ultimo suspiro/            aviso do último suspiro e morte na hora sem a cabeça
  filtros/                   efeitos de filtro funcionando no widescreen
  correcoes frapollo/        correções do Bug Fix Mod sem tocar em texto
  tratamento da D'arce/      D'arce no feminino no modo Noites na Masmorra
  livros em lista/           um item por linha nos livros com listas
  falas longas/              textos encurtados para a resolução Original
  noites na masmorra/        cenas da escola no enquadramento original
  nomes secretos/            nomes do modo Noites na Masmorra em português
  correcoes de itens/        correções de itens, receitas, armas, armaduras, inimigos, grupo e eventos
  correcoes de mapa/         correções de colisão dos mapas
  hexen/                     contador de almas e navegação da Hexen
  bordas do mapa/            bordas suaves nos mapas menores que a tela
  resolucao/                 opção de resolução (1280x720, 1280x800 e original)
  depuracao/                 teclas de teste F6 a F11 (não vai no patch)
  traducao de imagens/       scripts de tradução das imagens
imagens traduzidas (PNG)/    imagens traduzidas (fonte para o www/img)
imagens resolucao original (PNG)/  imagens traduzidas no tamanho original (modo 816x624)
```

O pacote pronto (pasta `www`) não fica no repositório: ele é publicado em [Releases](https://github.com/vitornsc7/fear-and-hunger-enhanced-ptbr/releases).

---

## Créditos

**Jogo original**
- *Fear & Hunger*, de **Miro Haverinen**.

**Mods integrados**
- **Tradução PT-BR original**: feita e organizada por **Emílio** (@insetonarrando). Créditos estendidos abaixo.
- **Fear & Hunger Widescreen Mod**: [Nexus Mods #9](https://www.nexusmods.com/fearandhunger/mods/9).
- **Audio Fix Mod**, de **ADarkRaccoon**: [Nexus Mods #60](https://www.nexusmods.com/fearandhunger/mods/60). Só a parte de áudio foi incluída, para manter a compatibilidade com a tradução e o widescreen.
- **Fear & Hunger Bug Fix Mod**, de **Frapollo94**: [itch.io](https://frapollo94.itch.io/fear-hunger-bug-fix-mod). Só as correções que não mexem em texto.
- Plugins do RPG Maker usados pelo jogo e pelas correções: **Yanfly** (YEP, incluindo `YEP_AutoPassiveStates`), **Galv** (`Galv_ExAgiTurn` v1.1) e os demais autores listados no `plugins.js`.

**Ferramentas usadas**
- [LanguageTool](https://languagetool.org) (corretor gramatical, rodado localmente na revisão).
- [FFmpeg](https://ffmpeg.org) (vídeo de abertura em 1280x720).

**Este patch**
- Junção dos patches, revisão completa do texto, padronização de nomes, tradução das imagens e menus que faltavam, Pergaminho em português, correções do widescreen e dos bugs, e as ferramentas de revisão: **Vitor do Nascimento** ([@vitornsc7](https://github.com/vitornsc7)).

### Créditos estendidos da tradução original

Copiados do README original da tradução organizada pelo Emílio. A chave pix abaixo é dele e não tem nenhuma ligação com este patch.

- NetNick (@NETNICK5): por ser meu playtester número 1 e me ajudar desde o começo me ajudando a encontrar bugs
- Renato Giorgio (@skullkiddoz): que me ajudou a revisar um monte de coisa e traduzir as imagens do jogo
- Xexerius (@xexerius): por jogar comigo minha tradução em live e também me ajudar muito encontrando bugs
- Jonas (@j07390924): por ter feito um vídeo sobre minha tradução pra ajudar na divulgação
- amigos que foram muito importantes na jornada: moras, ivy, felipe, cina, joice, sofia e muito mais gente que agora não me recordo mas que amo muito e agradeço todo o apoio !!!!!!!

Chave pix do Emílio, se quiser doar pela tradução dele: `a288f63a-5810-430e-80be-25ce0ad19581`
