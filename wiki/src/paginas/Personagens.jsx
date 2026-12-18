import { Cartoes } from "../componentes/Cartoes.jsx";
import Ficha from "../componentes/Ficha.jsx";
import Navegador, { nomes } from "../componentes/Navegador.jsx";
import NovosDeuses from "../componentes/NovosDeuses.jsx";
import { Pagina, Secao } from "../componentes/Pagina.jsx";
import { Spoiler, SpoilersDaFicha } from "../componentes/Spoiler.jsx";
import { Ligacao, ListaDeTextos, Paragrafos } from "../componentes/Texto.jsx";
import { gruposDePersonagens } from "../wiki.js";

export function Personagens() {
  return (
    <Pagina
      titulo="Personagens"
      intro={[
        "Quatro pessoas descem às masmorras, cada uma com seu motivo, atrás do mesmo homem. Quem você não escolher pode aparecer pelo caminho, como aliado ou inimigo.",
      ]}
    >
      {gruposDePersonagens.map(([g, itens]) => (
        <Secao key={g} titulo={g}>
          <Cartoes itens={itens} comSub />
        </Secao>
      ))}
    </Pagina>
  );
}

export function Personagem({ personagem: p }) {
  return (
    <>
      <h1>{p.nome}</h1>
      <Ficha
        titulo={p.nome}
        sub={p.sub}
        imagem={p.imagem}
        dados={[["Grupo", p.grupo]]}
      />
      <Paragrafos textos={p.texto} />
      {p.inicio && (
        <>
          <h2>Escolhas iniciais</h2>
          <p>
            Antes de entrar nas masmorras, o prólogo conta o passado de {p.nome}{" "}
            e cada resposta muda o começo da partida.
          </p>
          <ListaDeTextos textos={p.inicio} />
        </>
      )}
      {p.dicas.length > 0 && (
        <>
          <h2>Bom saber</h2>
          <ListaDeTextos textos={p.dicas} />
        </>
      )}
      <SpoilersDaFicha textos={p.spoiler} imagens={p.segredo} nome={p.nome} />
      <NovosDeuses pergunta={p.pergunta} />
      {p.noites && (
        <Spoiler titulo="Noites na Masmorra">
          <Ficha imagem={p.noites} />
          <p>
            O modo secreto redesenha o elenco em outro traço. Veja como entrar
            nele em <Ligacao nome="Mecânicas do jogo" />.
          </p>
          <Ficha
            titulo="Fala inicial"
            sub="Eu sou D'arce Cataliss do Reino de Rondon. É uma honra te conhecer."
          />
        </Spoiler>
      )}
      <Navegador
        titulo="Personagens"
        grupos={nomes(gruposDePersonagens)}
        atual={p.nome}
      />
    </>
  );
}
