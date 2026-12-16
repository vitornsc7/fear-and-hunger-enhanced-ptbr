import { Pagina, Secao } from '../componentes/Pagina.jsx';
import { Tabela } from '../componentes/Tabela.jsx';
import { Juntos, Ligacao } from '../componentes/Texto.jsx';
import { HEXEN } from '../textos/hexen.js';
import { agrupar } from '../texto.js';

const RAMOS = { 'Alma infinita': 'Ramo de Cahara', 'Alma de dominação': 'Ramo de D\'arce', 'Alma atormentada': 'Ramo de Ragnvaldr', 'Alma esclarecida': 'Ramo de Enki', Profundezas: 'Deus das Profundezas' };
const INTRO = [
  'O Hexen é a mesa onde você troca [[Alma menor|almas menores]] por habilidades. Cada uma custa **1 alma menor**.',
  'Cada ramo pede uma condição. Os ramos de magia exigem **afinidade** com um deus antigo, ganha em rituais. Os ramos de técnica exigem uma das quatro **grandes almas**. Dentro do ramo, algumas habilidades só abrem depois de outra.',
  'Cada protagonista já começa com o próprio ramo de técnicas aberto: [[Cahara]] tem a [[Alma infinita]], [[D\'arce]] a [[Alma de dominação]], [[Enki]] a [[Alma esclarecida]] e [[Ragnvaldr]] a [[Alma atormentada]]. Para abrir os outros, consiga a alma que falta: abra a página de cada uma para ver onde.',
];

export default function Hexen() {
  return (
    <Pagina titulo="Hexen" intro={INTRO}>
      {agrupar(HEXEN, ([, exige]) => exige.replace(/ \d$/, '')).map(([ramo, habilidades]) => (
        <Secao key={ramo} titulo={RAMOS[ramo] || ramo}>
          <Tabela
            colunas={['Habilidade', 'Exige', 'Depois de']}
            linhas={habilidades.map(([nome, exige, depois]) => [
              <span className="nomeado"><Ligacao nome={nome} comIcone /></span>,
              /\d$/.test(exige) ? 'Afinidade ' + exige.slice(-1) : <Ligacao nome={exige} comIcone />,
              depois ? <Juntos entre=" ou " itens={depois.split(' ou ').map(n => <Ligacao nome={n} />)} /> : 'Nada',
            ])}
          />
        </Secao>
      ))}
      <h2>Como conseguir almas menores</h2>
      <p>Use uma <Ligacao nome="Pedra da alma" comIcone /> em certos cadáveres. Se ela irradiar uma luz azul, virou uma <Ligacao nome="Alma menor" comIcone />. Nem todo corpo tem alma para dar.</p>
    </Pagina>
  );
}
