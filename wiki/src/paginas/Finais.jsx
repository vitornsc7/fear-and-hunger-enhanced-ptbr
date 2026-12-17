import { Imagem } from '../componentes/Imagem.jsx';
import { Spoiler } from '../componentes/Spoiler.jsx';
import { Texto } from '../componentes/Texto.jsx';
import { FINAIS } from '../textos/finais.js';

const Final = ({ rotulo, nome, img, texto, nota }) => (
  <Spoiler titulo={rotulo}>
    <article className="final">
      {img && <Imagem nome={img} alt={nome} />}
      <div>
        <h3>{nome}</h3>
        <p><Texto>{texto}</Texto></p>
        {nota && <p className="nota">{nota}</p>}
      </div>
    </article>
  </Spoiler>
);

export default function Finais() {
  return (
    <>
      <h1>Finais</h1>
      <p>São seis finais principais, A, B, C, C II, D e E, e um final S para cada personagem jogável. Cada um fica fechado, com o nome e o caminho dentro: abra só o que quiser ver.</p>
      <h2>Finais principais</h2>
      {FINAIS.filter(f => f.letra !== 'S').map(f => <Final key={f.nome} {...f} rotulo={'Final ' + f.letra} />)}
      <h2>Finais S</h2>
      <p>Só existem no <strong>Modo difícil</strong>, sem salvar e sem companheiros.</p>
      {FINAIS.filter(f => f.letra === 'S').map(f => {
        const [personagem, nome] = f.nome.split(': ');
        return <Final key={f.nome} {...f} nome={nome} rotulo={'Final S de ' + personagem} />;
      })}
    </>
  );
}
