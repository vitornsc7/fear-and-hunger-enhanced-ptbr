const fs = require("fs"),
  path = require("path");

const RAIZ = path.resolve(__dirname, "../..");
const JOGO = path.resolve(RAIZ, "../../www/data");
const PACOTE = path.join(RAIZ, "www/data");
const INGLES = path.resolve(
  RAIZ,
  "../_BACKUP original (antes do PTBR+Widescreen)/www/data",
);
const DICIONARIO = path.join(__dirname, "dicionario.json");

const ler = (dir, f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));

const norm = (s) =>
  String(s)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9'&-]+/g, " ")
    .trim();

const EVENTOS = {
  84: "Pergaminho vazio (digitação e 1º/2º verso)",
  85: "Pergaminho vazio DÊ (GIVE)",
  86: "Pergaminho vazio ENSINAR (TEACH)",
  211: "Pergaminho vazio DÊ 2 (GIVE2)",
  188: "Pergunte o que quiser: inimigos (Novos deuses)",
  197: "Pergunte o que quiser: termos",
  198: "Pergunte o que quiser: lugares",
  199: "Pergunte o que quiser: pessoas",
  225: "Pergunte o que quiser 2: inimigos",
  226: "Pergunte o que quiser 2: termos",
};
const ENTRADAS = { 84: [25, 26, 27], 188: [28] };
const GRUPO = { 25: "verso1", 26: "verso2", 27: "verso3", 28: "perguntas" };

function corpo(list, k) {
  const ind = list[k].indent,
    out = [];
  for (let i = k + 1; i < list.length; i++) {
    const c = list[i];
    if (c.indent <= ind) break;
    out.push(c);
  }
  return out;
}

function comparacoes(ce) {
  const out = [];
  for (const id of Object.keys(EVENTOS).map(Number)) {
    const list = ce[id].list;
    list.forEach((c, k) => {
      if (
        c.code === 111 &&
        c.parameters[0] === 4 &&
        c.parameters[2] === 1 &&
        GRUPO[c.parameters[1]]
      )
        out.push({
          evento: id,
          k,
          ator: c.parameters[1],
          grupo: GRUPO[c.parameters[1]],
          chave: c.parameters[3],
          corpo: corpo(list, k),
        });
    });
  }
  return out;
}

function tabelas(dic) {
  const T = {},
    conflitos = [];
  for (const g of Object.keys(dic)) {
    if (g[0] === "_") continue;
    const t = (T[g] = {}),
      origem = {};
    const alvo = (k) => {
      let x = k,
        n = 0;
      while (dic[g][x] && dic[g][x].igual_a && n++ < 10) x = dic[g][x].igual_a;
      return x;
    };
    const por = (forma, chave, de) => {
      const f = norm(forma);
      if (!f) return;
      if (t[f] && alvo(t[f]) !== alvo(chave))
        conflitos.push({
          grupo: g,
          forma: f,
          chaves: [t[f], chave],
          de: [origem[f], de],
        });
      else if (!t[f]) {
        t[f] = chave;
        origem[f] = de;
      }
    };
    for (const [k, e] of Object.entries(dic[g]))
      if (!/NÃO ENCONTRADA/.test(e.obs || "")) por(k, k, "inglês");
    for (const [k, e] of Object.entries(dic[g]))
      for (const f of e.pt || []) por(f, k, "pt");
  }
  return { T, conflitos };
}

const MARCA =
  "// PTBR: pergaminho/perguntas em portugues (scripts de montagem/pergaminho)";
function codigoJogo(T, evento) {
  const N =
    "var N=function(s){s=String(s).toUpperCase();var m={'\u00c1':'A','\u00c0':'A','\u00c2':'A','\u00c3':'A','\u00c4':'A','\u00c9':'E','\u00c8':'E','\u00ca':'E','\u00cb':'E','\u00cd':'I','\u00cc':'I','\u00ce':'I','\u00cf':'I','\u00d3':'O','\u00d2':'O','\u00d4':'O','\u00d5':'O','\u00d6':'O','\u00da':'U','\u00d9':'U','\u00db':'U','\u00dc':'U','\u00c7':'C','\u00d1':'N'};" +
    "s=s.replace(/[\u00c0-\u00dc]/g,function(c){return m[c]||c;});return s.replace(/[^A-Z0-9'&-]+/g,' ').replace(/^ +| +$/g,'');};";
  const A =
    "var A=function(i,t){var a=$gameActors.actor(i);if(!a)return '';var k=T[t][N(a.name())];if(k)a.setName(k);return a.name();};";
  const usar =
    evento === 84 ? ["verso1", "verso2", "dar", "ensinar"] : ["perguntas"];
  const sub = {};
  for (const g of usar) sub[g] = T[g] || {};
  const corpo =
    evento === 84
      ? "A(25,'verso1');var v=A(26,'verso2');A(27,v==='TEACH'?'ensinar':'dar');"
      : "A(28,'perguntas');";
  return [
    MARCA,
    "(function(){",
    "var T=" + JSON.stringify(sub) + ";",
    N,
    A,
    corpo,
    "})();",
  ];
}

function converter(T, grupo, texto) {
  const k = (T[grupo] || {})[norm(texto)];
  return k || null;
}

module.exports = {
  tabelas,
  codigoJogo,
  converter,
  MARCA,
  fs,
  path,
  RAIZ,
  JOGO,
  PACOTE,
  INGLES,
  DICIONARIO,
  ler,
  norm,
  EVENTOS,
  ENTRADAS,
  GRUPO,
  corpo,
  comparacoes,
};
