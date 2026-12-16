import { Pagina, Secao } from '../componentes/Pagina.jsx';
import { TabelaDeReceitas } from '../componentes/Tabela.jsx';
import { agrupar } from '../texto.js';
import { coisa, receitas } from '../wiki.js';

function grupoDa({ id }) {
  const { tipo, grupo, nome } = coisa(id);
  if (tipo !== 'item') return 'Equipamentos e disfarces';
  if (grupo === 'Comida') return 'Comida';
  return /^Frasco|^Mistura|Suco/.test(nome) ? 'Poções e misturas' : 'Outros';
}

export default function Alquimia() {
  return (
    <Pagina titulo="Alquimia e receitas" intro={['Abra o menu e escolha a opção de criar itens. Uma receita só aparece depois que você lê o livro que a ensina, mas os ingredientes são estes desde o começo.']}>
      {agrupar(receitas, grupoDa).map(([g, itens]) => <Secao key={g} titulo={g}><TabelaDeReceitas receitas={itens} comLivro /></Secao>)}
    </Pagina>
  );
}
