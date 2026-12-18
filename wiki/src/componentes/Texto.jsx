import { Fragment } from 'react';
import { Link } from 'react-router';
import { coisa, paginaDe, rota } from '../wiki.js';
import Icone from './Icone.jsx';

export function Ligacao({ nome, children, comIcone }) {
  const p = paginaDe(nome);
  if (!p) return <span data-sem-pagina={nome}>{children || nome}</span>;
  return <Link to={rota(p)}>{comIcone && <Icone n={p.icone} />}{children || nome}</Link>;
}

export const LigacaoDaCoisa = ({ id }) => <Ligacao nome={coisa(id).nome} comIcone />;

export const Juntos = ({ itens, entre = ', ' }) => itens.map((x, i) => <Fragment key={i}>{i > 0 && entre}{x}</Fragment>);

const MARCAS = /\*\*(.+?)\*\*|\[\[([^\]|]+)(?:\|([^\]]+))?\]\]|\[([^\]]+)\]\((https?:[^)]+)\)/g;
export function Texto({ children }) {
  if (typeof children !== 'string') return children ?? null;
  const partes = [];
  let fim = 0;
  for (const m of children.matchAll(MARCAS)) {
    const [tudo, negrito, pagina, rotulo, externo, url] = m;
    partes.push(children.slice(fim, m.index));
    if (negrito) partes.push(<strong key={m.index}><Texto>{negrito}</Texto></strong>);
    else if (pagina) partes.push(<Ligacao key={m.index} nome={pagina}>{rotulo}</Ligacao>);
    else partes.push(<a key={m.index} href={url} target="_blank" rel="noopener noreferrer">{externo}</a>);
    fim = m.index + tudo.length;
  }
  return [...partes, children.slice(fim)];
}

export const Paragrafos = ({ textos }) => textos.map((t, i) => <p key={i}><Texto>{t}</Texto></p>);
export const ListaDeTextos = ({ textos, className }) => <ul className={className}>{textos.map((t, i) => <li key={i}><Texto>{t}</Texto></li>)}</ul>;

export const Tecla = ({ children }) => <kbd>{children}</kbd>;
export const Teclas = ({ palavras }) => <Juntos entre=" " itens={palavras.map(p => <Tecla>{p}</Tecla>)} />;
