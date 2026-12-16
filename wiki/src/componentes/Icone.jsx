export default function Icone({ n, tamanho = 1 }) {
  if (!n) return null;
  return <span className="ic" style={{ '--x': n % 16, '--y': Math.floor(n / 16), '--g': tamanho }} />;
}
