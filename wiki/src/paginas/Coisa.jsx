import Ficha from "../componentes/Ficha.jsx";
import Icone from "../componentes/Icone.jsx";
import { Imagem } from "../componentes/Imagem.jsx";
import Navegador, { nomes } from "../componentes/Navegador.jsx";
import { Spoiler } from "../componentes/Spoiler.jsx";
import { Ingredientes, TabelaDeReceitas } from "../componentes/Tabela.jsx";
import {
  Juntos,
  Ligacao,
  LigacaoDaCoisa,
  Tecla,
  Teclas,
  Texto,
} from "../componentes/Texto.jsx";
import { HEXEN } from "../textos/hexen.js";
import { listar } from "../texto.js";
import {
  comecaCom,
  custoDe,
  ensinadaPor,
  gruposDaSecao,
  inimigos,
  livrosDa,
  locais,
  ORIGENS,
  paginaEm,
  receitas,
  RESUMOS,
  secaoDe,
  verboDo,
} from "../wiki.js";

const Efeito = ({ texto }) =>
  texto.startsWith("Ensina ") ? (
    <>
      Ensina <Ligacao nome={texto.slice(7)} />
    </>
  ) : (
    texto
  );

const Trecho = ({ texto }) => (
  <p>
    {texto.split("§").map((t, i) => (i % 2 ? <Icone key={i} n={+t} /> : t))}
  </p>
);

function Livro({ livro: { imagem, texto } }) {
  return (
    <>
      {texto.length > 0 && <h2>Texto</h2>}
      <figure className="livro">
        <Imagem nome={"livro/" + imagem} />
      </figure>
      {texto.length > 0 && (
        <div className="trechos">
          {texto.map((t, i) => (
            <div key={i} className="janela trecho">
              <Trecho texto={t} />
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function ExigenciaDoHexen({ exige, depois }) {
  const afinidade = exige.match(/^(.+) (\d)$/);
  return (
    <>
      <Ligacao nome="Hexen" />: custa 1 <Ligacao nome="Alma menor" /> e exige{" "}
      {afinidade ? (
        `afinidade ${afinidade[2]} com ${afinidade[1].replace("Profundezas", "o Deus das Profundezas")}`
      ) : (
        <Ligacao nome={exige} />
      )}
      {depois && `, depois de ${depois}`}
    </>
  );
}

function ondeAprender(c) {
  const hexen = HEXEN.find(([nome]) => nome === c.nome),
    iniciais = comecaCom(c.nome);
  return [
    hexen && <ExigenciaDoHexen exige={hexen[1]} depois={hexen[2]} />,
    ...ensinadaPor(c.nome).map((x) => <LigacaoDaCoisa id={x.id} />),
    ...locais
      .filter((l) => c.fontes.locais.includes(l.slug))
      .map((l) => <Ligacao nome={l.nome} />),
    iniciais.length > 0 && (
      <>
        Opção ou habilidade inicial de{" "}
        <Juntos
          itens={iniciais.map((p) => (
            <Ligacao nome={p.nome} />
          ))}
        />
      </>
    ),
  ].filter(Boolean);
}

const MUITOS_LUGARES = 9;
function ondeEncontrar(c) {
  if (ORIGENS[c.nome]) return ORIGENS[c.nome].map((t) => <Texto>{t}</Texto>);
  const { fontes } = c;
  return [
    ...(fontes.locais.length > MUITOS_LUGARES
      ? ["Vários lugares"]
      : fontes.locais.map((s) => (
          <Ligacao nome={locais.find((l) => l.slug === s).nome} />
        ))),
    fontes.sorteios.length > 0 &&
      "Buscas em caixotes, baús e estantes: " + listar(fontes.sorteios),
    ...fontes.inimigos.map((s) => (
      <>
        Deixado por <Ligacao nome={inimigos.find((i) => i.slug === s).nome} />
      </>
    )),
  ].filter(Boolean);
}

const Lista = ({ itens }) => (
  <ul>
    {itens.map((x, i) => (
      <li key={i}>{x}</li>
    ))}
  </ul>
);

export default function Coisa({ coisa: c }) {
  const habilidade = c.tipo === "habilidade",
    secao = secaoDe(c),
    { pedido } = c;
  const feitas = receitas.filter((r) => r.id === c.id),
    usada = receitas.filter((r) => r.ingredientes.some((x) => x.id === c.id)),
    ensina = receitas.filter((r) => r.livros.includes(c.id));
  const onde = habilidade ? ondeAprender(c) : ondeEncontrar(c);
  return (
    <>
      <h1>{c.nome}</h1>
      <Ficha
        titulo={c.nome}
        icone={c.icone}
        dados={[
          [
            "Tipo",
            ["Cabeça", "Corpo"].includes(c.grupo)
              ? "Armadura: " + c.grupo.toLowerCase()
              : c.grupo,
          ],
          ["Custo", habilidade && custoDe(c)],
          ["Mãos", c.duasMaos && "Duas"],
          ["Dano", c.dano && listar(c.dano)],
          ["Em inglês", c.en],
          [
            "No pergaminho",
            pedido && (
              <Tecla>{`${verboDo(pedido)} ${pedido.palavras[0]}`}</Tecla>
            ),
          ],
        ]}
      />
      {c.descricao && (
        <blockquote className="descricao">{c.descricao}</blockquote>
      )}
      {RESUMOS[c.nome] && (
        <p>
          <Texto>{RESUMOS[c.nome]}</Texto>
        </p>
      )}
      {c.efeitos.length > 0 && (
        <>
          <h2>Efeito</h2>
          <Lista
            itens={c.efeitos.map((t) => (
              <Efeito texto={t} />
            ))}
          />
        </>
      )}
      {c.forte && (
        <p>
          {c.id === "habilidade:294" ? (
            "A versão mais forte é"
          ) : (
            <>
              Com <Ligacao nome="Magia de sangue superior" />, vira
            </>
          )}{" "}
          <strong>{c.forte.nome}</strong>
          {c.forte.custo > 0 && `, que custa ${c.forte.custo} de mente`}.
        </p>
      )}
      {c.livro && !RESUMOS[c.nome] && <Livro livro={c.livro} />}
      {feitas.length > 0 && (
        <>
          <h2>Como fazer</h2>
          <Lista
            itens={feitas.map((r) => (
              <>
                <Ingredientes receita={r} />
                {r.livros.length > 0 && (
                  <>
                    <br />
                    <span className="nota">
                      Receita em{" "}
                      <Juntos
                        itens={livrosDa(r).map((l) => (
                          <LigacaoDaCoisa id={l.id} />
                        ))}
                      />
                    </span>
                  </>
                )}
              </>
            ))}
          />
        </>
      )}
      {ensina.length > 0 && (
        <>
          <h2>Receitas que ensina</h2>
          <TabelaDeReceitas receitas={ensina} />
        </>
      )}
      {usada.length > 0 && (
        <>
          <h2>Usado em</h2>
          <TabelaDeReceitas receitas={usada} />
        </>
      )}
      {onde.length > 0 && (
        <>
          <h2>{habilidade ? "Como aprender" : "Onde encontrar"}</h2>
          {ORIGENS[c.nome] ? (
            <Spoiler titulo="Mostrar onde fica">
              <Lista itens={onde} />
            </Spoiler>
          ) : (
            <Lista itens={onde} />
          )}
        </>
      )}
      {pedido && (
        <>
          <h2>No pergaminho vazio</h2>
          <p>
            Escreva{" "}
            <Teclas
              palavras={["Ó SENHOR", verboDo(pedido), pedido.palavras[0]]}
            />
            .
            {pedido.palavras.length > 1 && (
              <>
                {" "}
                Também valem: <Teclas palavras={pedido.palavras.slice(1)} />.
              </>
            )}{" "}
            Veja <Ligacao nome="Pergaminho vazio">como funciona</Ligacao>.
          </p>
        </>
      )}
      <Navegador
        titulo={paginaEm(secao).titulo}
        atual={c.nome}
        grupos={nomes(
          gruposDaSecao(secao).filter(
            ([g]) => secao !== "itens" || g === c.grupo,
          ),
        )}
      />
    </>
  );
}
