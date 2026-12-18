import coisasDoJogo from "./dados/coisas.json";
import inimigosDoJogo from "./dados/inimigos.json";
import receitas from "./dados/receitas.json";
import pedidos from "./dados/pedidos.json";
import perguntas from "./dados/perguntas.json";
import { EFEITOS, ORIGENS, RESUMOS } from "./textos/itens.js";
import { INIMIGOS } from "./textos/inimigos.js";
import { PERSONAGENS } from "./textos/personagens.js";
import { LOCAIS } from "./textos/locais.js";
import { DEUSES } from "./textos/deuses.js";
import { MECANICAS } from "./textos/mecanicas.js";
import { agrupar, chave, porNome, semMarcas, slug, unicos } from "./texto.js";

export const REPOSITORIO =
  "https://github.com/vitornsc7/fear-and-hunger-enhanced-ptbr";
export const DESCRICAO_PADRAO =
  "Wiki de fãs de Fear & Hunger em português do Brasil.";
const NOME_DA_WIKI = "Fear & Hunger Wiki em português";
export const rota = (p) =>
  (p.endereco ? `/${p.endereco}/` : "/") + (p.ancora ? "#" + p.ancora : "");
export const tituloDaAba = (p) =>
  p.endereco ? `${p.titulo} | ${NOME_DA_WIKI}` : NOME_DA_WIKI;

export { receitas, pedidos, perguntas, ORIGENS, RESUMOS };

export const coisas = coisasDoJogo.map((c) => ({
  ...c,
  fontes: { locais: [], sorteios: [], inimigos: [], ...c.fontes },
  efeitos: EFEITOS[c.nome]
    ? [
        EFEITOS[c.nome],
        ...c.efeitos.filter((x) => !/^Recupera cerca de \d+ de mente$/.test(x)),
      ]
    : c.efeitos,
}));
export const coisa = (id) => coisas.find((c) => c.id === id);

const ORDEM = {
  itens: [
    "Comida",
    "Poções, ervas e bebidas",
    "Ferramentas e materiais",
    "Pergaminhos",
    "Almas",
    "Chaves e itens especiais",
    "Livros e cartas",
  ],
  equipamentos: [
    "Armas",
    "Escudos",
    "Cabeça",
    "Corpo",
    "Acessórios",
    "Almas de chefes",
  ],
  habilidades: [
    "Técnicas",
    "Magias de Gro-goroth",
    "Magias de Sylvian",
    "Magias das Profundezas",
    "Dons de Alll-mer",
  ],
};
export const secaoDe = (p) => p.endereco.split("/")[0];
export const daSecao = (secao) => coisas.filter((c) => secaoDe(c) === secao);
export const gruposDaSecao = (secao) =>
  ORDEM[secao].map((g) => [
    g,
    daSecao(secao)
      .filter((c) => c.grupo === g)
      .sort(porNome),
  ]);
export const livros = coisas
  .filter((c) => c.livro || RESUMOS[c.nome])
  .sort(porNome);

export const GRUPOS_OCULTOS = ["Chefes finais"];
export const oculto = (x) => GRUPOS_OCULTOS.includes(x.grupo);

export const inimigos = INIMIGOS.map((i) => ({
  ...i,
  ...inimigosDoJogo[i.slug],
  endereco: "inimigos/" + i.slug,
  imagem: i.img && "inimigo/" + i.slug,
  saque: coisas.filter((c) => c.fontes.inimigos.includes(i.slug)),
}));
export const personagens = PERSONAGENS.map((p) => ({
  ...p,
  endereco: "personagens/" + p.slug,
  imagem: p.img,
}));
export const locais = LOCAIS.map((l) => ({
  ...l,
  endereco: "locais/" + l.slug,
  inimigos: inimigos.filter((i) => i.locais.includes(l.slug)),
  coisas: coisas
    .filter(
      (c) =>
        c.tipo !== "habilidade" &&
        c.fontes.locais.includes(l.slug) &&
        !ORIGENS[c.nome],
    )
    .sort(porNome),
}));
export const deuses = DEUSES.map((d) => ({
  ...d,
  endereco: "deuses/" + d.slug,
}));

export const gruposDeInimigos = agrupar(inimigos, (i) => i.grupo);
export const gruposDePersonagens = agrupar(personagens, (p) => p.grupo);
export const gruposDeLocais = agrupar(locais, (l) => l.grupo);

const LISTAS = [
  { endereco: "personagens", titulo: "Personagens" },
  { endereco: "inimigos", titulo: "Inimigos e chefes" },
  { endereco: "itens", titulo: "Itens" },
  { endereco: "equipamentos", titulo: "Equipamentos" },
  { endereco: "habilidades", titulo: "Habilidades e magias" },
  { endereco: "livros", titulo: "Livros e cartas" },
  { endereco: "locais", titulo: "Locais" },
  { endereco: "deuses", titulo: "Deuses" },
];
const GUIAS = [
  {
    endereco: "guias/mecanicas",
    titulo: "Mecânicas do jogo",
    icone: 121,
    descricao:
      "Fome, mente, cara ou coroa, fobias, armadilhas, disfarces e as outras mecânicas de Fear & Hunger.",
  },
  {
    endereco: "guias/pergaminho",
    titulo: "Pergaminho vazio",
    icone: 251,
    descricao:
      "Todos os itens e habilidades que podem ser pedidos no Pergaminho vazio de Fear & Hunger, com as palavras em português e em inglês.",
  },
  {
    endereco: "guias/pergunte",
    titulo: "Pergunte o que quiser",
    icone: 260,
    descricao:
      "Todas as perguntas que os novos deuses respondem em Fear & Hunger.",
  },
  {
    endereco: "guias/alquimia",
    titulo: "Alquimia e receitas",
    icone: 183,
    descricao: "Todas as receitas de Fear & Hunger com ingredientes e livros.",
  },
  { endereco: "guias/hexen", titulo: "Hexen", icone: 274 },
  {
    endereco: "guias/finais",
    titulo: "Finais",
    icone: 89,
    descricao: "Como conseguir todos os finais de Fear & Hunger.",
  },
];
const SOBRE = [
  { endereco: "patch", titulo: "O patch em português", icone: 188 },
  { endereco: "curiosidades", titulo: "Curiosidades", icone: 189 },
  { endereco: "sobre", titulo: "Sobre esta wiki", icone: 187 },
];
export const MENU = [
  ["Listas", LISTAS],
  ["Guias", GUIAS],
  ["Sobre", SOBRE],
];

const TIPO = {
  itens: "Item",
  equipamentos: "Equipamento",
  habilidades: "Habilidade",
};
const fichas = (lista, descricao, extra) =>
  lista.map((x) => ({
    endereco: x.endereco,
    titulo: x.nome,
    en: x.en,
    icone: x.icone,
    descricao: descricao(x),
    pai: LISTAS.find((p) => p.endereco === secaoDe(x)),
    ...extra?.(x),
  }));

export const PAGINAS = [
  {
    endereco: "",
    titulo: "Início",
    descricao:
      "Wiki de fãs de Fear & Hunger em português do Brasil: itens, inimigos, magias, pergaminho vazio, receitas e finais.",
  },
  ...fichas(
    coisas,
    (c) => `${c.nome}: ${c.descricao || c.grupo}`.slice(0, 155),
    (c) => ({ tipo: TIPO[secaoDe(c)], apelido: c.apelido }),
  ),
  ...MENU.flatMap(([tipo, ps]) => ps.map((p) => ({ ...p, tipo }))),
  ...fichas(
    inimigos,
    (i) =>
      `${i.nome} (${i.en}): onde aparece, partes do corpo, fraquezas e dicas.`,
    (i) => ({ tipo: "Inimigo", oculto: oculto(i) }),
  ),
  ...fichas(
    personagens,
    (p) => `${p.nome}, ${p.sub.toLowerCase()} em Fear & Hunger.`,
    () => ({ tipo: "Personagem", en: "" }),
  ),
  ...fichas(
    locais,
    (l) => `${l.nome} em Fear & Hunger: inimigos e itens.`,
    () => ({ tipo: "Local" }),
  ),
  ...fichas(
    deuses,
    (d) => `${d.nome}: ${d.sub}.`,
    () => ({ tipo: "Deus", icone: undefined }),
  ),
];
const porEndereco = new Map(PAGINAS.map((p) => [p.endereco, p]));
const porTitulo = new Map(
  [...PAGINAS]
    .reverse()
    .flatMap((p) =>
      [p.apelido, p.titulo].filter(Boolean).map((n) => [chave(n), p]),
    ),
);
export const paginaEm = (caminho) =>
  porEndereco.get(caminho.replace(/^\/|\/$/g, ""));
const porMecanica = new Map(
  MECANICAS.map((m) => [
    chave(m.nome),
    { ...porEndereco.get("guias/mecanicas"), ancora: slug(m.nome) },
  ]),
);
export const paginaDe = (nome) =>
  porTitulo.get(chave(nome)) || porMecanica.get(chave(nome));

export const respostaPara = (pergunta) => {
  for (const r of perguntas.flatMap((g) => g.respostas)) {
    const p = r.palavras.find(
      (x) => x.en.toLowerCase() === pergunta.toLowerCase(),
    );
    if (p) return { falas: r.falas, palavra: p.pt[0].toUpperCase() };
  }
};
export const custoDe = (c) => (c.custo ? c.custo + " de mente" : "Nenhum");
export const verboDo = (pedido) =>
  pedido.acao === "dar" ? "CONCEDA" : "ENSINE";
export const comecaCom = (habilidade) =>
  personagens.filter(
    (p) =>
      (p.inicio || []).join().includes(`[[${habilidade}]]`) ||
      p.texto.join().includes(`omeça com [[${habilidade}]]`),
  );
export const ensinadaPor = (habilidade) =>
  coisas.filter((c) => c.efeitos.includes("Ensina " + habilidade));
export const livrosDa = (receita) => unicos(receita.livros).map(coisa);
export function trechoDoLivro(c) {
  const textos = RESUMOS[c.nome]
    ? [semMarcas(RESUMOS[c.nome])]
    : c.livro.texto.map((t) => t.replace(/§\d+§/g, ""));
  const t = textos.find((x) => x.length > 45) || textos[0];
  if (!t) return "Só desenhos";
  return t.length < 110
    ? t
    : t
        .slice(0, 110)
        .replace(/\s+\S*$/, "")
        .replace(/[\s.,;:-]+$/, "") + "…";
}
