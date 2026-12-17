import { Route, Routes } from 'react-router';
import Layout from './componentes/Layout.jsx';
import Portao from './componentes/Portao.jsx';
import Inicio from './paginas/Inicio.jsx';
import ListaDeCoisas from './paginas/ListaDeCoisas.jsx';
import Coisa from './paginas/Coisa.jsx';
import { Inimigo, Inimigos } from './paginas/Inimigos.jsx';
import { Personagem, Personagens } from './paginas/Personagens.jsx';
import { Local, Locais } from './paginas/Locais.jsx';
import { Deus, Deuses } from './paginas/Deuses.jsx';
import Livros from './paginas/Livros.jsx';
import Mecanicas from './paginas/Mecanicas.jsx';
import Pergaminho from './paginas/Pergaminho.jsx';
import Pergunte from './paginas/Pergunte.jsx';
import Alquimia from './paginas/Alquimia.jsx';
import Hexen from './paginas/Hexen.jsx';
import Finais from './paginas/Finais.jsx';
import { Curiosidades, NaoEncontrada, Patch, Sobre } from './paginas/Avulsas.jsx';
import { coisas, deuses, inimigos, locais, personagens } from './wiki.js';
import './estilos/base.css';
import './estilos/componentes.css';
import './estilos/paginas.css';
import './estilos/animacoes.css';

const fichas = (lista, nome, Pagina) => lista.map(x => <Route key={x.endereco} path={x.endereco} element={<Pagina key={x.endereco} {...{ [nome]: x }} />} />);

export default function App() {
  return (
    <Routes>
      <Route element={<Portao><Layout /></Portao>}>
        <Route index element={<Inicio />} />
        {['itens', 'equipamentos', 'habilidades'].map(s => <Route key={s} path={s} element={<ListaDeCoisas key={s} secao={s} />} />)}
        {fichas(coisas, 'coisa', Coisa)}
        <Route path="inimigos" element={<Inimigos />} />
        {fichas(inimigos, 'inimigo', Inimigo)}
        <Route path="personagens" element={<Personagens />} />
        {fichas(personagens, 'personagem', Personagem)}
        <Route path="locais" element={<Locais />} />
        {fichas(locais, 'local', Local)}
        <Route path="deuses" element={<Deuses />} />
        {fichas(deuses, 'deus', Deus)}
        <Route path="livros" element={<Livros />} />
        <Route path="guias/mecanicas" element={<Mecanicas />} />
        <Route path="guias/pergaminho" element={<Pergaminho />} />
        <Route path="guias/pergunte" element={<Pergunte />} />
        <Route path="guias/alquimia" element={<Alquimia />} />
        <Route path="guias/hexen" element={<Hexen />} />
        <Route path="guias/finais" element={<Finais />} />
        <Route path="patch" element={<Patch />} />
        <Route path="curiosidades" element={<Curiosidades />} />
        <Route path="sobre" element={<Sobre />} />
        <Route path="*" element={<NaoEncontrada />} />
      </Route>
    </Routes>
  );
}
