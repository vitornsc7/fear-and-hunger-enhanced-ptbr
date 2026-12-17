import fs from "node:fs";
import path from "node:path";
import { ler, lerJson, lerOriginal, REPO, WIKI } from "./jogo.js";
import { INIMIGOS } from "../src/textos/inimigos.js";
import { LOCAIS } from "../src/textos/locais.js";
import { chave, listar, slug, unicos } from "../src/texto.js";

const BANCOS = {
  item: "Items",
  arma: "Weapons",
  armadura: "Armors",
  habilidade: "Skills",
};
const jogo = Object.fromEntries(
  Object.entries(BANCOS).map(([tipo, arq]) => [tipo, ler(arq)]),
);
const original = Object.fromEntries(
  Object.entries(BANCOS).map(([tipo, arq]) => [tipo, lerOriginal(arq)]),
);
const inimigosDoJogo = ler("Enemies"),
  tropas = ler("Troops"),
  comuns = ler("CommonEvents"),
  mapas = ler("MapInfos");
const dicionario = lerJson(
  path.join(REPO, "scripts de montagem", "pergaminho", "dicionario.json"),
);

const limpar = (s) =>
  s
    .replace(/\\[cCiInNpPvV]\[\d+\]|\\[!|.^><{}$]/g, "")
    .replace(/\s+/g, " ")
    .trim();
const pct = (v) => String(Math.round(v * 10000) / 100).replace(".", ",") + "%";
const sinal = (v) => (v > 0 ? "+" : "−") + pct(Math.abs(v));
const maiuscula = (s) => s[0].toUpperCase() + s.slice(1);

const NOMES = {
  "item:180": "Chave de passagem do rei",
  "item:130": "Alma anciã",
  "arma:47": "Machado amaldiçoado",
  "armadura:55": "Elmo de penitência",
  "item:154": "Carne de Cobra-Salmão grelhada",
};
const PULAR = {
  item: [32, 119, 173],
  arma: [
    13, 14, 15, 17, 18, 19, 22, 23, 26, 27, 28, 30, 33, 35, 37, 39, 41, 46, 47,
    50,
  ],
  armadura: [],
};
const ELEMENTOS = {
  1: "contusão",
  2: "cortante",
  3: "perfurante",
  4: "fogo",
  5: "sanguessuga",
  6: "sobrenatural",
};
const ESTADOS = {
  1: "nocaute",
  3: "perda de braço",
  4: "sangramento anal",
  5: "sangramento",
  14: "perda de perna",
  16: "confusão",
  17: "envenenamento",
  18: "mais agilidade",
  19: "fratura",
  20: "mais ataque",
  21: "mais evasão",
  28: "confusão no inimigo",
  29: "sangramento no inimigo",
  49: "cegueira",
  55: "infecção na perna",
  56: "infecção no braço",
  59: "atordoamento",
  61: "parasitas",
  63: "fobias",
  75: "queimaduras",
  86: "maldição",
  88: "fogo no corpo",
  90: "envenenamento tóxico",
  93: "cegueira",
  95: "paralisia",
  99: "flor cerebral",
};
const HABILIDADES = [
  66, 67, 68, 70, 71, 72, 74, 75, 76, 78, 79, 80, 136, 146, 283, 291, 12, 21,
  51, 115, 150, 199, 200, 240, 54, 55, 151, 238, 290, 48, 56, 122, 149, 148,
  188, 189, 294,
];
const VERSAO_FORTE = { 12: 102, 21: 104, 51: 103, 294: 295 };
const MAGIAS = {
  17: "Magias de Gro-goroth",
  19: "Dons de Alll-mer",
  20: "Magias de Sylvian",
  21: "Magias das Profundezas",
};
const SECAO = {
  item: "itens",
  arma: "equipamentos",
  armadura: "equipamentos",
  habilidade: "habilidades",
};
const PARTE_DO_CORPO = [
  "",
  "Armas",
  "Escudos",
  "Cabeça",
  "Corpo",
  "Acessórios",
];

const nomeDe = (tipo, o) => NOMES[tipo + ":" + o.id] || o.name;
const emIngles = (tipo, id) => original[tipo]?.[id]?.name?.trim() || "";

function grupoDoItem(i) {
  const eventos = i.effects.map((e) => (e.code === 44 ? e.dataId : 0));
  if (/^Pergaminho/.test(i.name)) return "Pergaminhos";
  if (
    i.itypeId === 2 ||
    /^Mapa #|Páginas de um livro|Instrução rasgada|Instruções|Revista/.test(
      i.name,
    )
  )
    return "Livros e cartas";
  if (/^Alma|Pedra da alma/.test(i.name)) return "Almas";
  if (eventos.some((x) => x >= 31 && x <= 33)) return "Comida";
  if (
    /^Frasco|^Erva|^Mistura|^Poção|^Elixir|Suco|Óleo|Nitro|Pó de|Cerveja|uísque|Tabaco|Cachimbo|Leite/.test(
      i.name,
    )
  )
    return "Poções, ervas e bebidas";
  if (/^Chave|Coroa do rei|Moeda|Cubo|Diamante/.test(i.name))
    return "Chaves e itens especiais";
  return "Ferramentas e materiais";
}

const coisas = new Map();
const usados = new Set();
function registrar(tipo, o, grupo) {
  const nome = nomeDe(tipo, o);
  let endereco = `${SECAO[tipo]}/${slug(nome)}`;
  if (usados.has(endereco)) endereco += "-" + o.id;
  usados.add(endereco);
  coisas.set(tipo + ":" + o.id, {
    id: tipo + ":" + o.id,
    tipo,
    nome,
    apelido: o.name === nome ? undefined : o.name,
    en: emIngles(tipo, o.id),
    endereco,
    grupo,
    icone: o.iconIndex,
    descricao: limpar((o.description || "").replace(/\n/g, " ")),
  });
}
const validos = (tipo) =>
  jogo[tipo].filter((o) => o?.name && !PULAR[tipo].includes(o.id));
for (const i of validos("item")) registrar("item", i, grupoDoItem(i));
for (const a of validos("arma")) registrar("arma", a, "Armas");
for (const a of validos("armadura"))
  registrar(
    "armadura",
    a,
    /^Alma /.test(a.name) ? "Almas de chefes" : PARTE_DO_CORPO[a.etypeId],
  );
for (const id of HABILIDADES)
  registrar(
    "habilidade",
    jogo.habilidade[id],
    MAGIAS[jogo.habilidade[id].iconIndex] || "Técnicas",
  );

function efeitosDeUso(tipo, o) {
  const r = [],
    cura = [],
    causa = [];
  const { formula, type, elementId, variance } = o.damage,
    elemento = ELEMENTOS[elementId];
  if (/^\d+$/.test(formula)) {
    if (type === 1)
      r.push(
        `Causa ${formula} de dano${elemento ? ` (${elemento})` : ""}${o.scope === 2 ? " em todos os alvos" : ""}`,
      );
    if (type === 3)
      r.push(`Recupera ${variance ? "cerca de " : ""}${formula} de corpo`);
    if (type === 4) r.push(`Recupera cerca de ${formula} de mente`);
    if (type === 5) r.push(`Drena ${formula} de corpo do alvo`);
  }
  let devolveFrasco = false;
  for (const { code, dataId, value1 } of o.effects) {
    if (code === 21 && ESTADOS[dataId])
      causa.push(ESTADOS[dataId] + (value1 < 1 ? ` (${pct(value1)})` : ""));
    if (code === 22 && ESTADOS[dataId]) cura.push(ESTADOS[dataId]);
    if (code === 43)
      r.push(
        "Ensina " +
          (coisas.get("habilidade:" + dataId)?.nome ||
            jogo.habilidade[dataId].name),
      );
    if (code === 44 && dataId >= 31 && dataId <= 33)
      r.push(`Reduz a fome em ${[7, 30, 90][dataId - 31]} pontos`);
    if (code === 44 && dataId === 145) devolveFrasco = true;
  }
  const bons = causa.filter((x) => /^mais /.test(x)),
    ruins = unicos(causa.filter((x) => !/^mais /.test(x)));
  if (cura.length) r.push("Cura " + listar(unicos(cura)));
  if (bons.length) r.push("Dá " + listar(bons));
  if (ruins.length)
    r.push(
      (tipo === "item" && o.scope !== 1 && o.scope !== 2
        ? "Pode causar "
        : "Causa ") + listar(ruins),
    );
  if (devolveFrasco) r.push("Sobra um frasco de vidro");
  return r;
}
function efeitosDeEquipar(o) {
  const r = [],
    resistencias = [],
    imunidades = [];
  for (const [i, n] of [
    [2, "ataque"],
    [3, "defesa"],
    [4, "ataque mágico"],
    [5, "defesa mágica"],
    [6, "agilidade"],
  ])
    if (o.params[i])
      r.push(`${o.params[i] > 0 ? "+" : ""}${o.params[i]} de ${n}`);
  for (const { code, dataId, value } of o.traits) {
    if (code === 11 && value !== 1 && ELEMENTOS[dataId])
      resistencias.push(`${ELEMENTOS[dataId]} (${sinal(value - 1)})`);
    if (code === 14 && ESTADOS[dataId]) imunidades.push(ESTADOS[dataId]);
    if (code === 21 && value !== 1)
      r.push(
        `${["corpo máximo", "mente máxima", "ataque", "defesa", "ataque mágico", "defesa mágica", "agilidade", "sorte"][dataId]} ${sinal(value - 1)}`,
      );
    const taxa =
      code === 22 &&
      value &&
      ["precisão", "evasão", "chance de crítico"][dataId];
    if (taxa) r.push(`${taxa} ${sinal(value)}`);
  }
  if (o.note.includes("Passive State: 107"))
    r.push("Recupera mente aos poucos em batalha");
  if (o.note.includes("Passive State: 106"))
    r.push("Recupera corpo aos poucos em batalha");
  if (resistencias.length) r.push("Dano recebido: " + listar(resistencias));
  if (imunidades.length) r.push("Imunidade: " + listar(unicos(imunidades)));
  return r;
}

function livro(o) {
  const evento = o.effects.find((x) => x.code === 44);
  const lista = evento && comuns[evento.dataId].list;
  const imagem = lista?.find((c) => c.code === 231)?.parameters[1];
  if (!/^(book|letter|treasure)/.test(imagem || "")) return undefined;
  const caixas = [];
  for (const { code, parameters } of lista) {
    if (
      code === 101 ||
      code === 105 ||
      ((code === 401 || code === 405) && !caixas.length)
    )
      caixas.push([]);
    if (code === 401 || code === 405) caixas.at(-1).push(parameters[0]);
  }
  return {
    imagem,
    texto: caixas
      .map((x) =>
        limpar(x.join(" ").replace(/\\i\[(\d+)\]/g, "§$1§")).replace(
          /^"|"$/g,
          "",
        ),
      )
      .filter(Boolean),
  };
}

for (const c of coisas.values()) {
  const [tipo, id] = c.id.split(":"),
    o = jogo[tipo][id];
  const equipa = tipo === "arma" || tipo === "armadura";
  c.efeitos = (equipa ? efeitosDeEquipar(o) : efeitosDeUso(tipo, o)).map(
    maiuscula,
  );
  if (tipo === "item") c.livro = livro(o);
  if (tipo === "arma")
    c.dano = unicos(
      o.traits
        .filter((t) => t.code === 31 && ELEMENTOS[t.dataId])
        .map((t) => ELEMENTOS[t.dataId]),
    );
  if (equipa && o.traits.some((t) => t.code === 54)) c.duasMaos = true;
  if (tipo === "habilidade") {
    c.custo = o.mpCost;
    const forte = jogo.habilidade[VERSAO_FORTE[id]];
    if (forte) c.forte = { nome: forte.name, custo: forte.mpCost };
  }
}

const IGNORAR_MAPAS = new Set([
  2, 10, 15, 28, 50, 64, 72, 73, 88, 89, 90, 91, 92, 94, 95, 96, 97, 98, 99,
  130, 132, 138, 147, 152, 156, 158, 162, 165, 166, 167, 168, 169, 170, 171,
  172, 173, 174, 175, 176, 177, 178, 179, 180, 181,
]);
const SORTEIOS = {
  23: "item comum",
  25: "livro comum",
  179: "livro comum",
  26: "livro raro",
  178: "livro raro",
  52: "comida",
  58: "item raro",
  68: "alquimia",
  141: "armadura boa",
  149: "pergaminhos",
  238: "armas",
  239: "armas",
};
const SAQUES = {
  253: "guarda",
  254: "homem-lagarto",
  255: "senhor-das-moscas",
  256: "mago-amarelo",
};
const GANHAR = { 126: "item", 127: "arma", 128: "armadura" };
const lutas = new Map();
const juntar = (o, campo, valor) => {
  o[campo] ??= [];
  if (!o[campo].includes(valor)) o[campo].push(valor);
};

function varrer(lista, { campo, valor }) {
  for (const { code, parameters: p } of lista) {
    const ganho =
      GANHAR[code] && p[1] === 0 && coisas.get(GANHAR[code] + ":" + p[0]);
    if (ganho) juntar((ganho.fontes ??= {}), campo, valor);
    const aprendida =
      code === 318 && p[2] === 0 && coisas.get("habilidade:" + p[3]);
    if (aprendida && campo === "locais")
      juntar((aprendida.fontes ??= {}), campo, valor);
    if (code === 301 && p[0] === 0 && campo === "locais")
      lutas.set(p[1], (lutas.get(p[1]) || new Set()).add(valor));
  }
}
const localDoMapa = new Map(
  LOCAIS.flatMap((l) => l.mapas.map((m) => [m, l.slug])),
);
for (const m of mapas) {
  if (!m || IGNORAR_MAPAS.has(m.id)) continue;
  let mapa;
  try {
    mapa = ler("Map" + String(m.id).padStart(3, "0"));
  } catch {
    continue;
  }
  const local = localDoMapa.get(mapa.displayName) || localDoMapa.get(m.name);
  if (!local) continue;
  for (const e of mapa.events.filter(Boolean)) {
    const copia =
      local !== "hall-interno" &&
      e.pages.some((p) =>
        p.list.some((c) => c.code === 301 && c.parameters[1] === 17),
      );
    if (!copia)
      for (const p of e.pages)
        varrer(p.list, { campo: "locais", valor: local });
  }
}
for (const [id, valor] of Object.entries(SORTEIOS))
  varrer(comuns[id].list, { campo: "sorteios", valor });
for (const [id, valor] of Object.entries(SAQUES))
  varrer(comuns[id].list, { campo: "inimigos", valor });
for (const i of INIMIGOS)
  for (const t of i.tropas)
    for (const p of tropas[t].pages) {
      varrer(
        p.list.filter(
          ({ code, parameters: [id] }) =>
            !(code === 128 && id === 43) &&
            !(
              code === 126 &&
              [201, 130, 115].includes(id) &&
              i.slug !== "ladrao-de-corpos"
            ),
        ),
        { campo: "inimigos", valor: i.slug },
      );
    }

const nomeDaParte = (s) => maiuscula(s.match(/\[(.+?)\]/)?.[1] || "corpo");
const inimigos = Object.fromEntries(
  INIMIGOS.map((i) => {
    const membros = unicos(tropas[i.tropas[0]].members.map((m) => m.enemyId))
      .map((id) => inimigosDoJogo[id])
      .filter((x) => x?.name);
    const elementos = (m) =>
      m.traits.filter(
        (t) => t.code === 11 && ELEMENTOS[t.dataId] && t.value !== 1,
      );
    const partes = new Map();
    for (const m of membros) {
      if (partes.has(nomeDaParte(m.name))) continue;
      const texto = (ts) =>
        ts
          .map((t) => `${ELEMENTOS[t.dataId]} (${sinal(t.value - 1)})`)
          .join(", ") || "nenhuma";
      partes.set(nomeDaParte(m.name), {
        vida: m.params[0],
        evasao: pct(
          Math.min(
            1,
            m.traits
              .filter((t) => t.code === 22 && t.dataId === 1)
              .reduce((s, t) => s + t.value, 0),
          ),
        ),
        fraqueza: texto(elementos(m).filter((t) => t.value > 1)),
        resistencia: texto(elementos(m).filter((t) => t.value < 1)),
      });
    }
    return [
      i.slug,
      {
        partes: [...partes].map(([nome, p]) => ({ nome, ...p })),
        fraquezas: unicos(
          membros.flatMap((m) =>
            elementos(m)
              .filter((t) => t.value > 1)
              .map((t) => ELEMENTOS[t.dataId]),
          ),
        ),
        acoes: unicos(
          membros.flatMap((m) =>
            m.actions.map((a) =>
              (jogo.habilidade[a.skillId].name || "")
                .replace(/\s+/g, " ")
                .trim(),
            ),
          ),
        ).filter(
          (a) =>
            a &&
            !/^(Atacar|Proteger-se|Ejaculação)$/.test(a) &&
            !/\[|Beheaded/.test(a),
        ),
        locais: LOCAIS.map((l) => l.slug).filter((l) =>
          i.so ? i.so.includes(l) : i.tropas.some((t) => lutas.get(t)?.has(l)),
        ),
      },
    ];
  }),
);

const TIPO = { item: "item", weapon: "arma", armor: "armadura" };
const receitas = [];
for (const tipo of ["item", "armadura", "arma"])
  for (const o of original[tipo] || jogo[tipo]) {
    const bloco = o?.note?.match(/<(?:Synthesis )?Ingredients>([\s\S]*?)<\//i);
    if (!bloco || !coisas.has(tipo + ":" + o.id)) continue;
    const ingredientes = [
      ...bloco[1].matchAll(/(item|weapon|armor)\s+(\d+)(?:\s*:\s*(\d+))?/gi),
    ].map(([, t, id, q]) => ({
      id: TIPO[t.toLowerCase()] + ":" + id,
      quantidade: +(q || 1),
    }));
    if (ingredientes.length && ingredientes.every((x) => coisas.has(x.id)))
      receitas.push({ id: tipo + ":" + o.id, ingredientes, livros: [] });
  }
for (const o of original.item || jogo.item)
  for (const [, t, ids] of (o?.note || "").matchAll(
    /<(Item|Armor|Weapon) Recipe:\s*([^>]+)>/gi,
  )) {
    for (const id of ids.split(",")) {
      const r = receitas.find(
        (x) => x.id === TIPO[t.toLowerCase()] + ":" + id.trim(),
      );
      if (r && coisas.has("item:" + o.id)) juntar(r, "livros", "item:" + o.id);
    }
  }

const LIMITE_DO_VERSO = 26;
const palavras = (s) => chave(s).split(/[^a-z0-9']+/);
const semFicha = [];
const primeiro = (lista, nome) => [
  ...lista.filter((x) => chave(x) === chave(nome)),
  ...lista.filter((x) => chave(x) !== chave(nome)),
];
const pedidos = ["dar", "ensinar"].flatMap((acao) =>
  Object.entries(dicionario[acao])
    .filter(([, v]) => !v.igual_a)
    .map(([en, v]) => {
      const obs = v.obs || "",
        [, tipo, id] =
          obs.match(/^(item|arma|armadura|habilidade) (\d+)/) || [];
      const ingles = new Set(
        palavras(en + " " + (tipo ? emIngles(tipo, id) : "")),
      );
      const cabem = unicos(
        (v.pt || []).filter((x) => x.length <= LIMITE_DO_VERSO),
      );
      const soIngles = cabem.filter(
        (x) =>
          / (VIAL|SOUL)$/.test(x) ||
          (palavras(x).every((w) => ingles.has(w)) &&
            chave(x) !== chave(nomeDe(tipo, jogo[tipo][id]))),
      );
      const nome = tipo ? nomeDe(tipo, jogo[tipo][id]) : "";
      const pt = primeiro(
        cabem
          .filter((x) => !soIngles.includes(x))
          .map((x) => (chave(x) === chave(nome) ? nome.toUpperCase() : x)),
        nome,
      );
      const coisa = coisas.get(tipo + ":" + id);
      if (coisa) coisa.pedido = { acao, palavras: pt.length ? pt : [en] };
      else semFicha.push(en);
      return {
        acao,
        id: coisa?.id,
        nome: coisa?.nome || obs.match(/"([^"]+)"/)?.[1] || pt[0] || en,
        pt,
        en: primeiro(unicos([en, ...soIngles]), tipo ? emIngles(tipo, id) : ""),
      };
    }),
);

const TEMAS = {
  188: "Inimigos",
  197: "Termos",
  198: "Lugares",
  199: "Pessoas e deuses",
};
const perguntas = Object.entries(TEMAS).map(([id, tema]) => {
  const { list } = comuns[id],
    respostas = new Map();
  list.forEach((c, k) => {
    if (c.code !== 111 || c.parameters[0] !== 4 || c.parameters[2] !== 1)
      return;
    const caixas = [];
    for (let j = k + 1; j < list.length && list[j].indent > c.indent; j++) {
      if (list[j].code === 101) caixas.push([]);
      if (list[j].code === 401) caixas.at(-1)?.push(list[j].parameters[0]);
    }
    const falas = caixas
      .map((x) => limpar(x.join(" ")).replace(/^Novos deuses\s*/, ""))
      .filter(Boolean);
    if (!falas.length) return;
    const en = c.parameters[3],
      pt = dicionario.perguntas[en]?.pt;
    const r = respostas.get(falas.join("|")) || { falas, palavras: [] };
    r.palavras.push({ en, pt: pt?.length ? pt : [en] });
    respostas.set(falas.join("|"), r);
  });
  return { tema, respostas: [...respostas.values()] };
});

const SAIDA = path.join(WIKI, "src", "dados");
fs.mkdirSync(SAIDA, { recursive: true });
const arquivos = {
  coisas: [...coisas.values()],
  inimigos,
  receitas,
  pedidos,
  perguntas,
};
for (const [nome, dados] of Object.entries(arquivos))
  fs.writeFileSync(
    path.join(SAIDA, nome + ".json"),
    JSON.stringify(dados, null, 1) + "\n",
  );
console.log(
  `${coisas.size} fichas, ${receitas.length} receitas, ${pedidos.length} pedidos. Pedidos sem ficha: ${semFicha.join(", ") || "nenhum"}`,
);
