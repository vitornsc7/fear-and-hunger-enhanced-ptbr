import TAMANHOS from 'virtual:tamanhos';

const endereco = nome => `${import.meta.env.BASE_URL}img/${nome}.webp`;

export function Imagem({ nome, alt = '' }) {
  const [l, a] = TAMANHOS[nome] || [];
  return <img src={endereco(nome)} alt={alt} width={l} height={a} style={l && { '--l': l, '--a': a }} loading="lazy" />;
}
