import { Imagem } from "./Imagem.jsx";
import { Paragrafos } from "./Texto.jsx";

export const Spoiler = ({ titulo = "Detalhes da história", children }) => (
  <details className="spoiler">
    <summary>
      <span className="selo">Spoiler</span> {titulo}
    </summary>
    <div className="segredo">{children}</div>
  </details>
);

export function SpoilersDaFicha({ textos = [], imagens = [], nome }) {
  if (!textos.length && !imagens.length) return null;
  return (
    <Spoiler>
      <Paragrafos textos={textos} />
      {imagens.length > 0 && (
        <div className="galeria">
          {imagens.map((i) => (
            <Imagem key={i} nome={i} alt={"Outra forma de " + nome} />
          ))}
        </div>
      )}
    </Spoiler>
  );
}
