import { Juntos, Ligacao } from './Texto.jsx';

export default function Navegador({ titulo, grupos, atual }) {
  return (
    <nav className="janela navegador" aria-label={titulo}>
      <h2>{titulo}</h2>
      <dl>{grupos.map(([g, nomes]) => [<dt key={g}>{g}</dt>, <dd key={g + '-nomes'}><Juntos entre=" · " itens={nomes.map(n => (n === atual ? <strong>{n}</strong> : <Ligacao nome={n} />))} /></dd>])}</dl>
    </nav>
  );
}
export const nomes = grupos => grupos.map(([g, itens]) => [g, itens.map(x => x.nome)]);
