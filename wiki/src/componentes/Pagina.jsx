import { slug } from '../texto.js';
import { Paragrafos } from './Texto.jsx';

export const Atalhos = ({ nomes }) => <ul className="atalhos">{nomes.map(n => <li key={n}><a href={'#' + slug(n)}>{n}</a></li>)}</ul>;

export function Pagina({ titulo, intro = [], atalhos, children }) {
  return (
    <>
      <h1>{titulo}</h1>
      <Paragrafos textos={intro} />
      {atalhos && <Atalhos nomes={atalhos} />}
      {children}
    </>
  );
}

export function Secao({ titulo, className, children }) {
  return <section className={className}><h2 id={slug(titulo)}>{titulo}</h2>{children}</section>;
}
