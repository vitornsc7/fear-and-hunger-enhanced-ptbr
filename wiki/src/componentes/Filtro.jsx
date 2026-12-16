import { useState } from 'react';
import { paraBusca } from '../texto.js';

export function useFiltro(rotulo, dica) {
  const [texto, setTexto] = useState('');
  const palavras = paraBusca(texto).split(/\s+/).filter(Boolean);

  function filtrar(grupos, textoDe) {
    if (!palavras.length) return grupos;
    const passa = x => { const t = paraBusca(textoDe(x)); return palavras.every(p => t.includes(p)); };
    return grupos.map(([g, itens]) => [g, itens.filter(passa)]).filter(([, itens]) => itens.length);
  }
  const campo = grupos => {
    const n = grupos.reduce((s, [, itens]) => s + itens.length, 0);
    return (
      <div className="filtro">
        <label htmlFor="filtro">{rotulo}</label>
        <input id="filtro" type="search" placeholder={dica} autoComplete="off" value={texto} onChange={e => setTexto(e.target.value)} />
        <span className="contagem" role="status">{palavras.length > 0 && (n === 0 ? 'Nada encontrado' : n === 1 ? '1 resultado' : `${n} resultados`)}</span>
      </div>
    );
  };
  return { filtrar, campo };
}
