const semAcento = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export const slug = s => semAcento(s).replace(/['’#]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const chave = s => semAcento(s).replace(/’/g, "'").trim();
export const paraBusca = s => semAcento(s).replace(/[-’']/g, ' ');
export const unicos = a => [...new Set(a)];
export const listar = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a.at(-1));
export const porNome = (a, b) => a.nome.localeCompare(b.nome, 'pt');
export const semMarcas = s => s.replace(/\[\[(?:[^\]|]+\|)?([^\]]+)\]\]/g, '$1').replace(/\*\*/g, '');

export function agrupar(lista, grupoDe) {
  const m = new Map();
  for (const x of lista) m.set(grupoDe(x), [...(m.get(grupoDe(x)) || []), x]);
  return [...m];
}
