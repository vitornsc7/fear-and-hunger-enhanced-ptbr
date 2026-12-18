import { Cartoes, Opcoes } from "../componentes/Cartoes.jsx";
import { Ligacao, ListaDeTextos, Texto } from "../componentes/Texto.jsx";
import { CURIOSIDADES } from "../textos/curiosidades.js";
import {
  daSecao,
  inimigos,
  livros,
  paginaEm,
  pedidos,
  personagens,
  receitas,
} from "../wiki.js";

const IMG = import.meta.env.BASE_URL + "img/";
const LOJAS = [
  {
    nome: "Steam",
    sub: "Windows",
    icone: "steam",
    url: "https://store.steampowered.com/app/1002300/Fear__Hunger/",
  },
  {
    nome: "itch.io",
    sub: "Página do autor",
    icone: "itchdotio",
    url: "https://mirohaver.itch.io/fear-hunger",
  },
];
const EXPLORAR = [
  ["guias/mecanicas", 121, "Fome, mente, moeda, fobias..."],
  ["guias/pergaminho", 251, `${pedidos.length} pedidos, em português e inglês`],
  ["inimigos", 160, `${inimigos.length} fichas com vida e fraquezas`],
  ["itens", 183, `${daSecao("itens").length} itens, com efeito e onde achar`],
  [
    "equipamentos",
    257,
    `${daSecao("equipamentos").length} armas, armaduras e acessórios`,
  ],
  ["habilidades", 17, `${daSecao("habilidades").length} técnicas e magias`],
  ["guias/alquimia", 182, `${receitas.length} receitas`],
  ["livros", 186, `${livros.length} textos para ler`],
  ["locais", 311, "Da entrada ao fundo do mundo"],
  ["deuses", 260, "Antigos e novos"],
  ["guias/hexen", 274, "O que cada alma compra"],
  ["guias/finais", 89, "De A a S, fechados até você abrir"],
].map(([endereco, icone, texto]) => ({
  endereco,
  icone,
  texto,
  titulo: paginaEm(endereco).titulo,
}));
const PRIMEIRA_DESCIDA = [
  "Não fique parado esperando na porta da fortaleza.",
  "Intereja com tudo e colete muitos itens.",
  "Contra o [[Guarda]], corte primeiro o braço do cutelo.",
  "Guarde [[Erva verde]] para lidar com infecções.",
  "Com [[Pena]] e [[Pergaminho vazio]], peça o que falta.",
  "Fugir é, na maioria das vezes, a melhor estratégia.",
];

export default function Inicio() {
  return (
    <>
      <section className="onde janela">
        <h2>Onde jogar</h2>
        <div className="lojas">
          {LOJAS.map((l) => (
            <a
              key={l.nome}
              className="opcao loja"
              href={l.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <img src={`${IMG}${l.icone}.svg`} alt="" width="40" height="40" />
              <span>
                <strong>{l.nome}</strong>
                <small>{l.sub}</small>
              </span>
            </a>
          ))}
        </div>
      </section>
      <section className="capa">
        <img
          src={IMG + "titulo.webp"}
          alt="Arte de abertura de Fear &amp; Hunger, com os quatro protagonistas entre caveiras"
          width="816"
          height="624"
        />
        <div className="sobrecapa">
          <h1>Fear &amp; Hunger</h1>
          <p>Wiki em português do Brasil</p>
        </div>
      </section>
      <p className="abre">
        Fear &amp; Hunger é um RPG de terror e sobrevivência criado por Miro
        Haverinen. No ano de 1590, quatro pessoas descem às masmorras do medo e
        da fome atrás do capitão <Ligacao nome="Le'garde" />. O medo, a fome e a
        moeda decidrá seus destinos.
      </p>
      <p className="aviso">
        Jogo para adultos, com violência extrema e temas pesados.
      </p>
      <h2>Escolha seu caminho</h2>
      <Cartoes
        tamanho="quatro"
        comSub
        itens={personagens.filter((p) => p.grupo === "Jogáveis")}
      />
      <h2>Explorar</h2>
      <Opcoes itens={EXPLORAR} />
      <div className="dupla">
        <section className="janela">
          <h2>Primeira descida?</h2>
          <ListaDeTextos textos={PRIMEIRA_DESCIDA} />
        </section>
        <section className="janela">
          <h2>Sobre o patch</h2>
          <p>
            Os nomes desta wiki são os do{" "}
            <Ligacao nome="O patch em português">Enhanced PT-BR</Ligacao>, que
            traduz o jogo inteiro, traz opções de resolução, áudio nivelado e
            correções e balanceamento.
          </p>
          <h2>Curiosidade</h2>
          <p>
            <Texto>{CURIOSIDADES[1]}</Texto>
          </p>
          <p>
            <Ligacao nome="Curiosidades">Mais curiosidades</Ligacao>
          </p>
        </section>
      </div>
    </>
  );
}
