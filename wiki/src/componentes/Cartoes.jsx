import { Link } from 'react-router';
import { rota } from '../wiki.js';
import Icone from './Icone.jsx';
import { Imagem } from './Imagem.jsx';

export function Cartoes({ itens, tamanho, comSub }) {
  return (
    <ul className={'cartoes' + (tamanho ? ' ' + tamanho : '')}>
      {itens.map(x => (
        <li key={x.endereco}>
          <Link className="opcao cartao" to={rota(x)}>
            <span className="quadro">{x.imagem ? <Imagem nome={x.imagem} /> : <span className="semimg">?</span>}</span>
            <strong>{x.nome}</strong>
            {comSub && <small>{x.sub}</small>}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Opcoes({ itens }) {
  return (
    <ul className="opcoes">
      {itens.map(x => (
        <li key={x.endereco}><Link className="opcao" to={rota(x)}><Icone n={x.icone} /><span><strong>{x.titulo}</strong><small>{x.texto}</small></span></Link></li>
      ))}
    </ul>
  );
}
