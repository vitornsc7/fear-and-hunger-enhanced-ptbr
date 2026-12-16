import { useFiltro } from '../componentes/Filtro.jsx';
import { Pagina, Secao } from '../componentes/Pagina.jsx';
import { TabelaDeCoisas } from '../componentes/Tabela.jsx';
import { gruposDaSecao, paginaEm } from '../wiki.js';

const INTRO = {
  itens: ['Tudo o que cabe na bolsa. Os nomes e as descrições são os do jogo com o [[O patch em português|patch em português]]. Os textos dos livros estão em [[Livros e cartas]].'],
  equipamentos: ['Armas, armaduras, escudos e acessórios. Algumas armas também existem em versão amaldiçoada, com o mesmo ícone.', 'As almas dos chefes são usadas como acessório.'],
  habilidades: ['Aprendidas no [[Hexen]], em pergaminhos, com personagens ou pedidas no [[Pergaminho vazio|pergaminho vazio]]. Magias gastam mente.'],
};

export default function ListaDeCoisas({ secao }) {
  const { filtrar, campo } = useFiltro('Filtrar', 'Nome, efeito ou descrição');
  const grupos = gruposDaSecao(secao), visiveis = filtrar(grupos, c => [c.nome, c.descricao, ...c.efeitos].join(' '));
  return (
    <Pagina titulo={paginaEm(secao).titulo} intro={INTRO[secao]} atalhos={grupos.map(([g]) => g)}>
      {campo(visiveis)}
      {visiveis.map(([g, coisas]) => <Secao key={g} titulo={g}><TabelaDeCoisas coisas={coisas} /></Secao>)}
    </Pagina>
  );
}
