import Icone from './Icone.jsx';
import { Imagem } from './Imagem.jsx';

export default function Ficha({ titulo, sub, icone, imagem, dados = [] }) {
  return (
    <aside className="janela ficha">
      <h2>{titulo}</h2>
      {sub && <p className="sub">{sub}</p>}
      {icone > 0 && <div className="retrato"><Icone n={icone} tamanho={3} /></div>}
      {imagem && <div className="retrato cena"><Imagem nome={imagem} alt={titulo} /></div>}
      <dl>{dados.filter(([, valor]) => valor).map(([rotulo, valor]) => [<dt key={rotulo}>{rotulo}</dt>, <dd key={rotulo + '-valor'}>{valor}</dd>])}</dl>
    </aside>
  );
}
