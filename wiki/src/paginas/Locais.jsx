import { Cartoes, Opcoes } from '../componentes/Cartoes.jsx';
import Ficha from '../componentes/Ficha.jsx';
import Icone from '../componentes/Icone.jsx';
import Navegador, { nomes } from '../componentes/Navegador.jsx';
import NovosDeuses from '../componentes/NovosDeuses.jsx';
import { Pagina, Secao } from '../componentes/Pagina.jsx';
import { Juntos, Ligacao, Paragrafos, Tecla } from '../componentes/Texto.jsx';
import { semMarcas } from '../texto.js';
import { gruposDeLocais } from '../wiki.js';

export function Locais() {
  return (
    <Pagina titulo="Locais" intro={['Das portas da fortaleza ao fundo do mundo. Cada página lista os inimigos e os itens do lugar.']}>
      {gruposDeLocais.map(([g, itens]) => <Secao key={g} titulo={g}><Opcoes itens={itens.map(l => ({ endereco: l.endereco, titulo: l.nome, texto: semMarcas(l.texto[0]) }))} /></Secao>)}
    </Pagina>
  );
}

const Chips = ({ coisas }) => <ul className="chips">{coisas.map(c => <li key={c.id}><Icone n={c.icone} /><Ligacao nome={c.nome} /></li>)}</ul>;

export function Local({ local: l }) {
  const raro = c => c.fontes.locais.length <= 3, raros = l.coisas.filter(raro), comuns = l.coisas.filter(c => !raro(c));
  const areas = l.mapas.filter(m => !/^[A-Za-z_]+\d*$/.test(m)); // sem os nomes internos, como huts_village
  return (
    <>
      <h1>{l.nome}</h1>
      <Ficha titulo={l.nome} dados={[['Região', l.grupo], ['Áreas', areas.length > 1 && <Juntos entre={<br />} itens={areas} />], ['Escrito na parede', l.parede && <Tecla>{l.parede}</Tecla>]]} />
      <Paragrafos textos={l.texto} />
      {l.parede && <p>Em uma parede daqui está escrito <Tecla>{l.parede}</Tecla>. É um pedido pronto para o <Ligacao nome="Pergaminho vazio">pergaminho vazio</Ligacao>.</p>}
      {l.inimigos.length > 0 && <><h2>Inimigos</h2><Cartoes itens={l.inimigos} tamanho="miudo" /></>}
      {raros.length > 0 && <><h2>Itens mais próprios daqui</h2><p className="nota">Aparecem em no máximo três regiões.</p><Chips coisas={raros} /></>}
      {comuns.length > 0 && <><h2>Outros itens</h2><Chips coisas={comuns} /></>}
      {l.coisas.length > 0 && <p className="nota">A lista vem dos eventos do mapa. Muitos dependem de sorteio, moeda, escolhas ou da versão do mapa na sua partida.</p>}
      <NovosDeuses pergunta={l.pergunta} />
      <Navegador titulo="Locais" grupos={nomes(gruposDeLocais)} atual={l.nome} />
    </>
  );
}
