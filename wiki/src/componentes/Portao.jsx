import { useEffect, useLayoutEffect, useRef, useState } from 'react';

const raiz = () => document.documentElement;
const noCliente = typeof document === 'undefined' ? useEffect : useLayoutEffect;

const SAIDA = 900;

export default function Portao({ children }) {
  const [liberado, setLiberado] = useState(false), [recusou, setRecusou] = useState(false), [saindo, setSaindo] = useState(false);
  const escolhas = useRef(null);

  noCliente(() => { if ('maior' in raiz().dataset) setLiberado(true); }, []);
  useEffect(() => { if (!liberado) escolhas.current?.querySelector('button').focus(); }, [liberado, recusou]);

  function entrar() {
    try { localStorage.setItem('maior-de-18', 'sim'); } catch { }
    const abrir = () => { raiz().dataset.maior = ''; setLiberado(true); };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return abrir();
    setSaindo(true);
    setTimeout(abrir, SAIDA);
  }
  function teclar(e) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const botoes = [...escolhas.current.children], passo = e.key === 'ArrowDown' ? 1 : -1;
    botoes[(botoes.indexOf(document.activeElement) + passo + botoes.length) % botoes.length].focus();
  }

  return (
    <>
      <div inert={!liberado}>{children}</div>
      {!liberado && (
        <div className={'portao' + (saindo ? ' saindo' : '')} role="dialog" aria-modal="true" aria-labelledby="portao-titulo" aria-describedby="portao-texto">
          <div className="janela" key={recusou ? 'nao' : 'pergunta'}>
            <h2 id="portao-titulo">{recusou ? 'As portas continuam fechadas' : 'Você tem 18 anos ou mais?'}</h2>
            <p id="portao-texto">{recusou ? 'Esta wiki é só para maiores de 18 anos.' : 'Fear & Hunger é um jogo para adultos. Esta wiki tem nudez, violência extrema e temas pesados.'}</p>
            <div className="escolhas" ref={escolhas} onKeyDown={teclar}>
              {recusou
                ? <button type="button" onClick={() => setRecusou(false)}>Voltar à pergunta</button>
                : <><button type="button" onClick={entrar}>Sim, quero entrar</button><button type="button" onClick={() => setRecusou(true)}>Não</button></>}
            </div>
            <noscript><p>Ative o JavaScript do navegador para responder.</p></noscript>
          </div>
        </div>
      )}
    </>
  );
}
