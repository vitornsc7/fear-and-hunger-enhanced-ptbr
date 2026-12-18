import { Opcoes } from '../componentes/Cartoes.jsx';
import Ficha from '../componentes/Ficha.jsx';
import Navegador from '../componentes/Navegador.jsx';
import NovosDeuses from '../componentes/NovosDeuses.jsx';
import { Pagina } from '../componentes/Pagina.jsx';
import { SpoilersDaFicha } from '../componentes/Spoiler.jsx';
import { TabelaDeCoisas } from '../componentes/Tabela.jsx';
import { Ligacao, ListaDeTextos, Paragrafos } from '../componentes/Texto.jsx';
import { daSecao, deuses } from '../wiki.js';

const NOVOS = [['Francóis', 'a dominação'], ['Valteil', 'o esclarecimento'], ['O atormentado (Chambara)', 'o tormento'], ['Nilvan', 'a infinita'], ["Nas'hrah", 'antigo mestre das bibliotecas']];

export function Deuses() {
  return (
    <Pagina titulo="Deuses" intro={['Há dois tipos de divindade. Os **deuses antigos** criaram o mundo e foram embora, deixando vestígios e magias. Os **novos deuses** foram humanos que ascenderam.', 'Ter afinidade com um deus antigo libera magias na [[Hexen]].']}>
      <h2>Deuses antigos</h2>
      <Opcoes itens={deuses.map(d => ({ endereco: d.endereco, icone: d.icone, titulo: d.nome, texto: d.sub }))} />
      <h2>Novos deuses</h2>
      <ListaDeTextos textos={NOVOS.map(([nome, papel]) => `[[${nome}]]: ${papel}`)} />
      <NovosDeuses pergunta="New gods" />
    </Pagina>
  );
}

export function Deus({ deus: d }) {
  const habilidades = d.icone ? daSecao('habilidades').filter(h => h.icone === d.icone) : [];
  return (
    <>
      <h1>{d.nome}</h1>
      <Ficha titulo={d.nome} sub={d.sub} icone={d.icone} />
      <Paragrafos textos={d.texto} />
      {habilidades.length > 0 && <><h2>Habilidades ligadas a este deus</h2><TabelaDeCoisas coisas={habilidades} /></>}
      {d.livros.length > 0 && <><h2>Para ler</h2><ul>{d.livros.map(l => <li key={l}><Ligacao nome={l} comIcone /></li>)}</ul></>}
      <SpoilersDaFicha textos={d.spoiler} />
      <NovosDeuses pergunta={d.pergunta} />
      <Navegador titulo="Deuses" grupos={[['Deuses antigos', deuses.map(x => x.nome)], ['Novos deuses', NOVOS.map(([nome]) => nome)]]} atual={d.nome} />
    </>
  );
}
