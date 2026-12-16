import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import App from './App.jsx';
import { PAGINAS, DESCRICAO_PADRAO, tituloDaAba } from './wiki.js';

export const paginas = PAGINAS.map(p => ({ endereco: p.endereco, titulo: tituloDaAba(p), descricao: p.descricao || DESCRICAO_PADRAO }));
export const render = endereco => renderToString(
  <StrictMode><StaticRouter basename={import.meta.env.BASE_URL} location={import.meta.env.BASE_URL + endereco}><App /></StaticRouter></StrictMode>,
);
