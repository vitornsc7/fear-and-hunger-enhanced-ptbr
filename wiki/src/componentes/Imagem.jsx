import { useState } from 'react';

const endereco = nome => `${import.meta.env.BASE_URL}img/${nome}.webp`;

export function Imagem({ nome, alt = '' }) {
  return <img src={endereco(nome)} alt={alt} loading="lazy" />;
}

export function ImagemSpoiler({ nome, alt }) {
  const [aberta, setAberta] = useState(false);
  if (aberta) return <Imagem nome={nome} alt={alt} />;
  return (
    <button className="velada" type="button" aria-label={'Mostrar a imagem de ' + alt} onClick={() => setAberta(true)}>
      <Imagem nome={nome} alt={alt} />
      <span>Spoiler da história.<br />Clique para ver</span>
    </button>
  );
}
