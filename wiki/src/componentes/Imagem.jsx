import { useState } from 'react';
import TAMANHOS from 'virtual:tamanhos';

const endereco = nome => `${import.meta.env.BASE_URL}img/${nome}.webp`;

export function Imagem({ nome, alt = '', classe }) {
  const [l, a] = TAMANHOS[nome] || [];
  return <img className={classe} src={endereco(nome)} alt={alt} width={l} height={a} style={l && { '--l': l, '--a': a }} loading="lazy" />;
}

export function ImagemSpoiler({ nome, alt }) {
  const [aberta, setAberta] = useState(false);
  if (aberta) return <Imagem nome={nome} alt={alt} classe="revelada" />;
  return (
    <button className="velada" type="button" aria-label={'Mostrar a imagem de ' + alt} onClick={() => setAberta(true)}>
      <Imagem nome={nome} alt={alt} />
      <span>Spoiler da história.<br />Clique para ver</span>
    </button>
  );
}
