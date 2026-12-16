import { coisa, custoDe, livrosDa } from '../wiki.js';
import Icone from './Icone.jsx';
import { Juntos, Ligacao, LigacaoDaCoisa } from './Texto.jsx';

export function Tabela({ colunas, linhas, empilhar }) {
  return (
    <div className="rolar">
      <table className={empilhar ? 'lista' : undefined}>
        <thead><tr>{colunas.map(c => <th key={c}>{c}</th>)}</tr></thead>
        <tbody>
          {linhas.map((celulas, i) => (
            <tr key={i}>{celulas.map((c, j) => <td key={j} data-coluna={empilhar && j > 0 && colunas[j] !== DESCRICAO ? colunas[j] : undefined}>{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
const DESCRICAO = 'Descrição no jogo';

export const Nomeado = ({ nome, icone }) => <span className="nomeado"><Icone n={icone} />{<Ligacao nome={nome} />}</span>;

export function TabelaDeCoisas({ coisas }) {
  const comCusto = coisas[0]?.tipo === 'habilidade';
  return (
    <Tabela
      empilhar colunas={['Nome', DESCRICAO, ...(comCusto ? ['Custo'] : []), 'Efeito']}
      linhas={coisas.map(c => [<Nomeado nome={c.nome} icone={c.icone} />, c.descricao, ...(comCusto ? [custoDe(c)] : []), c.efeitos.length ? <Juntos entre={<br />} itens={c.efeitos} /> : null])}
    />
  );
}

export const Ingredientes = ({ receita }) => (
  <Juntos entre=" + " itens={receita.ingredientes.map(({ id, quantidade }) => <>{quantidade > 1 && `${quantidade} × `}<LigacaoDaCoisa id={id} /></>)} />
);

export function TabelaDeReceitas({ receitas, comLivro }) {
  return (
    <Tabela
      colunas={['Resultado', 'Ingredientes', ...(comLivro ? ['Livro'] : [])]}
      linhas={receitas.map(r => [
        <Nomeado nome={coisa(r.id).nome} icone={coisa(r.id).icone} />, <Ingredientes receita={r} />,
        ...(comLivro ? [<Juntos entre={<br />} itens={livrosDa(r).map(l => <LigacaoDaCoisa id={l.id} />)} />] : []),
      ])}
    />
  );
}
