import { Imagem } from '../componentes/Imagem.jsx';
import { Texto } from '../componentes/Texto.jsx';
import { FINAIS } from '../textos/finais.js';

const Final = ({ letra, nome, img, texto, nota }) => (
  <article className="final janela">
    {img && <Imagem nome={img} alt={nome} />}
    <div>
      <h3><span className="letra">{letra}</span> {nome}</h3>
      <p><Texto>{texto}</Texto></p>
      {nota && <p className="nota">{nota}</p>}
    </div>
  </article>
);

export default function Finais() {
  return (
    <>
      <h1>Finais</h1>
      <p className="aviso">Esta página revela todos os finais do jogo.</p>
      <p>São seis finais principais, A, B, C, C II, D e E, e um final S para cada personagem jogável.</p>
      {FINAIS.filter(f => f.letra !== 'S').map(f => <Final key={f.nome} {...f} />)}
      <h2>Finais S</h2>
      <p>Só existem no <strong>Modo difícil</strong>, sem salvar e sem companheiros.</p>
      {FINAIS.filter(f => f.letra === 'S').map(f => <Final key={f.nome} {...f} />)}
    </>
  );
}
