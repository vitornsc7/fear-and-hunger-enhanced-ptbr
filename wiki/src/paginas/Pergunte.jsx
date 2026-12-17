import { useFiltro } from '../componentes/Filtro.jsx';
import { Pagina, Secao } from '../componentes/Pagina.jsx';
import { Teclas } from '../componentes/Texto.jsx';
import { chave, unicos } from '../texto.js';
import { perguntas } from '../wiki.js';

const GRUPOS = perguntas.map(g => [g.tema, g.respostas.map(({ falas, palavras }) => {
  const pt = unicos(palavras.flatMap(p => p.pt));
  return { falas, pt: pt.map(p => p.toUpperCase()), en: unicos(palavras.map(p => p.en).filter(en => !pt.some(p => chave(p) === chave(en)))) };
})]);

export default function Pergunte() {
  const { filtrar, campo } = useFiltro('Filtrar respostas', 'Ex.: lua');
  const visiveis = filtrar(GRUPOS, r => [...r.pt, ...r.en, ...r.falas].join(' '));
  return (
    <Pagina
      titulo="Pergunte o que quiser" atalhos={GRUPOS.map(([tema]) => tema)}
      intro={['No [[Grande salão]], os novos deuses respondem perguntas. Você digita uma palavra e eles dizem o que sabem. Aqui estão todas as respostas.', 'Maiúsculas e acentos não importam. As palavras em português funcionam com o [[O patch em português|patch]], e as em inglês funcionam sempre.']}
    >
      <p className="aviso">Spoiler: as respostas desta página contam boa parte da história.</p>
      {campo(visiveis)}
      {visiveis.map(([tema, respostas]) => (
        <Secao key={tema} titulo={tema}>
          {respostas.map(r => (
            <article key={r.falas[0]} className="resposta">
              <h3><Teclas palavras={r.pt} /></h3>
              {r.en.length > 0 && <p className="nota">Em inglês: {r.en.join(', ')}</p>}
              {r.falas.map((f, i) => <p key={i}>{f}</p>)}
            </article>
          ))}
        </Secao>
      ))}
    </Pagina>
  );
}
