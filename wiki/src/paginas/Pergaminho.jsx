import { useFiltro } from "../componentes/Filtro.jsx";
import { Atalhos, Pagina, Secao } from "../componentes/Pagina.jsx";
import { Nomeado, Tabela } from "../componentes/Tabela.jsx";
import { Ligacao, Tecla, Teclas } from "../componentes/Texto.jsx";
import { porNome } from "../texto.js";
import { coisa, locais, pedidos, verboDo } from "../wiki.js";

const TITULOS = { dar: "Itens e equipamentos", ensinar: "Habilidades" };
const GRUPOS = Object.keys(TITULOS).map((acao) => [
  acao,
  pedidos.filter((p) => p.acao === acao).sort(porNome),
]);

export default function Pergaminho() {
  const { filtrar, campo } = useFiltro("Filtrar pedidos", "Ex.: pedra da alma");
  const visiveis = filtrar(GRUPOS, (p) => [p.nome, ...p.pt, ...p.en].join(" "));
  return (
    <Pagina
      titulo="Pergaminho vazio"
      intro={[
        "Com um [[Pergaminho vazio]] e uma [[Pena]], você pode pedir aos deuses um item ou uma habilidade. O pergaminho é gasto, então confira a escrita antes.",
      ]}
    >
      <h2>Como escrever</h2>
      <p>São três versos:</p>
      <ol className="versos">
        <li>
          <Tecla>Ó SENHOR</Tecla>
        </li>
        <li>
          <Tecla>CONCEDA</Tecla> ou <Tecla>ENSINE</Tecla>
          <span>Conceda para itens, ensine para habilidades.</span>
        </li>
        <li>
          <Tecla>FLECHA DE FERRO</Tecla> ou <Tecla>CORRIDA</Tecla>
          <span>Item ou habilidade.</span>
        </li>
      </ol>
      <ul>
        <li>Maiúsculas e acentos não importam.</li>
        <li>
          As palavras em português funcionam com o{" "}
          <Ligacao nome="O patch em português">patch</Ligacao>. No jogo sem o
          patch, escreva em inglês, com <Tecla>O LORD</Tecla>,{" "}
          <Tecla>GIVE</Tecla> e <Tecla>TEACH</Tecla>.
        </li>
        <li>
          Pedidos de habilidade ensinam quem escreve, então escolha bem o
          personagem.
        </li>
      </ul>
      <h2>Pedidos escritos nas paredes</h2>
      <Tabela
        colunas={["Dica", "Onde está"]}
        linhas={locais
          .filter((l) => l.parede)
          .map((l) => [<Tecla>{l.parede}</Tecla>, <Ligacao nome={l.nome} />])}
      />
      <Atalhos nomes={Object.values(TITULOS)} />
      {campo(visiveis)}
      {visiveis.map(([acao, itens]) => (
        <Secao key={acao} titulo={TITULOS[acao]}>
          <Tabela
            empilhar
            colunas={[
              "Você recebe",
              `Escreva depois de ${verboDo({ acao })}`,
              "Em inglês",
            ]}
            linhas={itens.map((p) => [
              p.id ? (
                <Nomeado nome={p.nome} icone={coisa(p.id).icone} />
              ) : (
                p.nome
              ),
              <Teclas palavras={p.pt.length ? p.pt : p.en.slice(0, 1)} />,
              <Teclas palavras={p.en} />,
            ])}
          />
        </Secao>
      ))}
    </Pagina>
  );
}
