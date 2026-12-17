import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { PAGINAS, rota } from '../wiki.js';
import { paraBusca } from '../texto.js';
import Icone from './Icone.jsx';

const INDICE = PAGINAS.filter(p => p.endereco).map(p => ({ ...p, pt: paraBusca(p.titulo), ingles: paraBusca(p.en || '') }));
const EM_INGLES = 4;

function nota({ pt, ingles, oculto }, q) {
  if (pt === q) return 0;
  if (oculto) return ingles === q ? EM_INGLES : Infinity;
  if (pt.startsWith(q)) return 1;
  if (pt.includes(' ' + q)) return 2;
  if (pt.includes(q)) return 3;
  if (ingles.startsWith(q)) return EM_INGLES;
  return ingles.includes(q) ? 5 : Infinity;
}
function procurar(texto) {
  const q = paraBusca(texto.trim());
  if (!q) return [];
  return INDICE.map(p => ({ p, n: nota(p, q) })).filter(x => x.n < Infinity).sort((a, b) => a.n - b.n || a.p.titulo.length - b.p.titulo.length).slice(0, 12);
}

export default function Busca() {
  const [texto, setTexto] = useState(''), [aberta, setAberta] = useState(false), [marcado, setMarcado] = useState(-1);
  const campo = useRef(null), navegar = useNavigate();
  const achados = procurar(texto), visivel = aberta && texto.trim() !== '';

  useEffect(() => {
    const atalho = e => {
      if (e.key !== '/' || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
      e.preventDefault();
      campo.current.focus();
    };
    document.addEventListener('keydown', atalho);
    return () => document.removeEventListener('keydown', atalho);
  }, []);

  function concluir() {
    setTexto('');
    setAberta(false);
    campo.current.blur();
  }
  function teclar(e) {
    if (e.key === 'Escape') setAberta(false);
    if (!visivel || !achados.length) return;
    if (e.key === 'Enter') {
      navegar(rota(achados[Math.max(marcado, 0)].p));
      concluir();
    }
    const passo = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (passo) {
      e.preventDefault();
      setMarcado(marcado < 0 && passo < 0 ? achados.length - 1 : (marcado + passo + achados.length) % achados.length);
    }
  }

  return (
    <div className="busca" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setAberta(false); }}>
      <label className="oculto" htmlFor="busca">Buscar na wiki</label>
      <input
        id="busca" ref={campo} type="search" placeholder="Buscar item, inimigo, magia…" autoComplete="off" value={texto}
        role="combobox" aria-expanded={visivel} aria-controls="achados" aria-activedescendant={visivel && marcado >= 0 ? 'achado-' + marcado : undefined}
        onChange={e => { setTexto(e.target.value); setAberta(true); setMarcado(-1); }} onFocus={() => setAberta(true)} onKeyDown={teclar}
      />
      {visivel && (
        <ul id="achados" className="janela">
          {achados.map(({ p, n }, i) => (
            <li key={p.endereco} id={'achado-' + i} className={i === marcado ? 'marcado' : undefined}>
              <Link to={rota(p)} onClick={concluir}>
                <Icone n={p.icone} />{n >= EM_INGLES ? `${p.titulo} (${p.en})` : p.titulo}<small>{p.tipo}</small>
              </Link>
            </li>
          ))}
          {!achados.length && <li>Nada encontrado. Tente outra palavra ou o nome em inglês.</li>}
        </ul>
      )}
    </div>
  );
}
