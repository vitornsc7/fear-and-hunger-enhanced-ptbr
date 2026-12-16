import { Opcoes } from '../componentes/Cartoes.jsx';
import { Pagina } from '../componentes/Pagina.jsx';
import { livros, trechoDoLivro } from '../wiki.js';

export default function Livros() {
  return (
    <Pagina titulo="Livros e cartas" intro={['Boa parte da história de Fear & Hunger está nas estantes. Abra um título para ler o texto em português.', 'Vários livros também ensinam receitas: veja [[Alquimia e receitas]].']}>
      <Opcoes itens={livros.map(l => ({ endereco: l.endereco, icone: l.icone, titulo: l.nome, texto: trechoDoLivro(l) }))} />
    </Pagina>
  );
}
