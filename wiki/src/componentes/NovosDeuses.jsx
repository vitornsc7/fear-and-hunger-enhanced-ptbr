import { respostaPara } from '../wiki.js';
import { Ligacao, Tecla } from './Texto.jsx';

export default function NovosDeuses({ pergunta }) {
  if (!pergunta) return null;
  const { falas, palavra } = respostaPara(pergunta);
  return (
    <>
      <h2>O que os novos deuses dizem</h2>
      <blockquote className="fala"><cite>Novos deuses</cite>{falas.map((f, i) => <p key={i}>{f}</p>)}</blockquote>
      <p className="nota">Resposta de <Ligacao nome="Pergunte o que quiser" /> para a palavra <Tecla>{palavra}</Tecla>.</p>
    </>
  );
}
