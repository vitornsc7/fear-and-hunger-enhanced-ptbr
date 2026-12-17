import { GRUPOS_OCULTOS } from '../wiki.js';
import { Spoiler } from './Spoiler.jsx';
import { Juntos, Ligacao } from './Texto.jsx';

export default function Navegador({ titulo, grupos, atual }) {
  const lista = nomes => <Juntos entre=" · " itens={nomes.map(n => (n === atual ? <strong>{n}</strong> : <Ligacao nome={n} />))} />;
  return (
    <nav className="janela navegador" aria-label={titulo}>
      <h2>{titulo}</h2>
      <dl>{grupos.map(([g, nomes]) => [<dt key={g}>{g}</dt>, <dd key={g + '-nomes'}>{GRUPOS_OCULTOS.includes(g) ? <Spoiler titulo="Mostrar nomes">{lista(nomes)}</Spoiler> : lista(nomes)}</dd>])}</dl>
    </nav>
  );
}
export const nomes = grupos => grupos.map(([g, itens]) => [g, itens.map(x => x.nome)]);
