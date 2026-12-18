# Cronograma de testes

Cada rodada procura um tipo de problema. Antes de começar uma nova, veja aqui o que já foi feito.

## Já feito (18/12/2026)

| O que | Alcance |
|---|---|
| Carregar mapas | 163 mapas. Os mapas 2, 15, 28, 50, 156 e 170 não são acessíveis e já faltavam imagens no original |
| Entrar em batalha | 184 grupos de inimigos |
| Rodar eventos comuns | 273 |
| Usar itens e habilidades | 133 itens no menu, 219 habilidades |
| Comparar com o original em inglês | Estrutura de todos os dados, `plugins.js` e scripts |
| Conferir correções antigas | Itens, baús, Nosramus, Le'garde, Buckman, nível 9, Praga maior, Magos amarelos, D'arce, sangramento, veneno |
| Interface | Menus, salvar e carregar, as 3 resoluções |

## Rodadas

| # | Rodada | O que procura | Situação |
|---|---|---|---|
| 1 | Reteste | As 7 correções do dia, dentro do jogo | feito: tudo certo |
| 2 | Texto x item | Textos que citam um item e entregam outro, ou nenhum | feito: 13.139 entregas, sem erro |
| 3 | Itens infinitos | Eventos que dão item sem marcar que já deram | feito: 4 eventos invisíveis (achado A) |
| 4 | Referências | Teletransportes para parede, e itens, eventos, sons e imagens que não existem | feito: 731 teletransportes, 8 escadas com defeito (achado B) |
| 5 | Eventos dos mapas | Aciona os eventos de cada mapa com escolhas variadas, atrás de travamentos | feito: 2.864 páginas com escolhas variadas, sem travamento. Segunda passada, com todos os itens na mochila: nada novo em lugar alcançável |
| 6 | Batalhas longas | Lutas até o fim com ataques em partes, armas, fuga e derrota | feito: todas as tropas, várias vezes. 1 erro (achado C) |
| 7 | Começo de jogo | Introdução dos 4 personagens e Noites na Masmorra | feito: tudo certo |
| 8 | Textos | Sobras em inglês, gênero errado e texto que não cabe na caixa | feito: 9.370 falas cabem na caixa. Sobraram nomes (achado D) |

## Achados das rodadas (18/12/2026)

Todos corrigidos e testados de novo em 18/12/2026. A, B e C já existiam no jogo original.

- **A. Itens infinitos.** Eventos de teste invisíveis, que entregam itens sem limite: Map011 e Map184 ev375 (Torta de carne), Map016 ev311 (5 Sementes pequenas) e Map009 ev87 (Frasco explosivo). Nos quatro, o personagem chegou andando da entrada do mapa. Depois da correção, o mesmo percurso não dá nada.
- **B. Escadas de Ma'habre.** Quem desce pela beirada da escada fica preso dentro da parede. Map102 e Map112 ev22 e ev93; Map103 e Map113 ev40 e ev44. O x do destino mudou: 27→28, 30→29, 46→47, 49→48.
- **C. Tela de erro na derrota.** Se o grupo inteiro morre e o chefe ainda tem uma ação forçada (comando 339), aparece "Cannot read properties of null (reading 'scope')" no lugar do fim de jogo. Aconteceu nas tropas 101 e 130.
- **D. Nomes.** Inimigos 32 "Beheaded wizard" e 352 "Cave spider" em inglês. Armas 39, 47 e 50 com gênero ou maiúscula errada. Itens 91/154 e 207 com maiúsculas diferentes.

## Não são defeitos

Já foram investigados, não precisa olhar de novo:

- A Espada bruta quebra ao ser amaldiçoada, e a Espada oriental não pode ser amaldiçoada.
- As armadilhas de flecha (mapas 3 e 31) e o entulho das minas (mapa 39, ev178) só travam a partir de casas onde o jogador não chega.
- Explodir o entulho do mapa 59 (ev69 a ev71) prende o jogador, mas nenhum caminho do jogo leva a esse mapa. Os outros 60 eventos que empurram o jogador foram conferidos.
- Nos mapas 173, 178 e 181, e nas telas de salvar e de nome, a "parada" é só o jogo esperando o jogador ou um interruptor de Noites na Masmorra.
- O laço infinito nas tropas 155 e 170 não aparece no jogo: nenhuma batalha usa essas tropas.
- O mapa 41 e as tropas 221 a 224 não existem, mas também faltam no original, e não achamos como chegar neles.

## Próximas rodadas

| # | Rodada | O que procura | Situação |
|---|---|---|---|
| 9 | Partida longa | Jogar da entrada até um final, salvando e carregando no caminho | a fazer |
| 10 | Finais | Chegar a cada final e conferir textos e créditos | a fazer |
| 11 | Efeitos das armas | Se cada arma faz em batalha o que a descrição promete | a fazer |
| 12 | Membros perdidos | Equipamento, menus e diálogos sem braço ou sem perna | a fazer |
