const fs = require("fs"),
  path = require("path");
const HERE = __dirname;
const arg = (k, d) => {
  const a = process.argv.find((x) => x.startsWith("--" + k + "="));
  return a ? a.split("=")[1] : d;
};
const PORTA = +arg("porta", 8081),
  LIMITE = +arg("limite", 0);
const URL = `http://localhost:${PORTA}/v2/check`;

const CATEGORIAS = new Set([
  "GRAMMAR",
  "CONFUSED_WORDS",
  "CRASE",
  "SEMANTICS",
  "MISC",
  "REPETITIONS",
  "TYPOGRAPHY",
  "PUNCTUATION",
  "COLLOQUIALISMS",
  "REDUNDANCY",
  "STYLE",
  "CASING",
  "TYPOS",
  "REGIONALISMS",
  "WIKIPEDIA",
  "PLAIN_ENGLISH",
  "GENDER_NEUTRALITY",
  "FORMAL_SPEECH",
]);
const IGNORAR_CAT = new Set([
  "TYPOS",
  "TYPOGRAPHY",
  "CASING",
  "STYLE",
  "REDUNDANCY",
  "REGIONALISMS",
  "WIKIPEDIA",
  "PLAIN_ENGLISH",
  "COLLOQUIALISMS",
  "GENDER_NEUTRALITY",
  "FORMAL_SPEECH",
  "PUNCTUATION",
  "REPETITIONS",
]);
const IGNORAR_REGRA = new Set([
  "WHITESPACE_RULE",
  "UPPERCASE_SENTENCE_START",
  "PT_MULTITOKEN_SPELLING",
  "HUNSPELL_RULE",
  "MORFOLOGIK_RULE_PT_BR",
  "PT_BR_SIMPLE_REPLACE",
  "PT_WORDINESS_REPLACE",
  "PT_CLICHE_REPLACE",
  "EMPTY_LINE_RULE",
  "DOUBLE_PUNCTUATION",
  "PT_REDUNDANCY_REPLACE",
  "PT_WIKIPEDIA_COMMON_ERRORS",
]);

function normMap(lines) {
  let s = "";
  const map = [];
  lines.forEach((l, li) => {
    const t = l.replace(/​/g, "");
    const a = t.length - t.trimStart().length,
      b = t.trimEnd().length;
    if (s && !s.endsWith(" ")) {
      s += " ";
      map.push([li, -1]);
    }
    for (let ci = a; ci < b; ci++) {
      const ch = t[ci];
      if (ch === " " && s.endsWith(" ")) continue;
      s += ch;
      map.push([li, ci]);
    }
  });
  return { s, map };
}

function visMap(n) {
  const re =
    /\\(?:[NnPp]\[\d+\]|[Vv]\[\d+\]|[A-Za-z]+(?:\[[^\]]*\]|<[^>]*>)?|[{}.|!><^$])/g;
  let v = "",
    map = [],
    last = 0,
    m;
  const keep = (a, b) => {
    for (let i = a; i < b; i++) {
      v += n[i];
      map.push(i);
    }
  };
  while ((m = re.exec(n))) {
    keep(last, m.index);
    last = re.lastIndex;
    const c = m[0][1].toUpperCase();
    const sub = c === "N" || c === "P" ? "Cahara" : c === "V" ? "10" : "";
    for (const ch of sub) {
      v += ch;
      map.push(-1 - m.index);
    }
  }
  keep(last, n.length);
  return { v, map };
}

function lerEntradas() {
  const html = fs.readFileSync(path.join(HERE, "revisao.html"), "utf8");
  const i = html.indexOf("const D = "),
    j = html.indexOf("\nconst E = D.entries");
  const D = JSON.parse(
    html
      .slice(i + 10, j)
      .trim()
      .replace(/;$/, ""),
  );
  return D.entries.map((e) => Object.assign(e, { pt: D.TX[e.pt] }));
}

async function checar(texto) {
  const body = new URLSearchParams({
    language: "pt-BR",
    text: texto,
    level: "picky",
  });
  for (let t = 0; t < 3; t++) {
    try {
      const r = await fetch(URL, { method: "POST", body });
      if (r.ok) return (await r.json()).matches;
    } catch (e) {}
    await new Promise((r) => setTimeout(r, 2000));
  }
  throw new Error(
    "O servidor do LanguageTool não respondeu em " +
      URL +
      ". Ele está rodando?",
  );
}

(async () => {
  const ents = lerEntradas();
  const itens = new Map();
  for (const e of ents) {
    let partes = [];
    if (e.k === "msg" || e.k === "scroll" || e.k === "gab" || e.k === "help")
      partes = [e.pt];
    else if (e.k === "choice") partes = e.pt.map((l) => [l]);
    else if (e.k === "db" && /Descri|Perfil|Mensagem/.test(e.ctx.field || ""))
      partes = [e.pt];
    for (const p of partes) {
      const n = normMap(p).s;
      if (!n.trim() || itens.has(n)) continue;
      const { v } = visMap(n);
      if (/[a-zà-ÿ]{2}/i.test(v)) itens.set(n, v);
    }
  }
  let lista = [...itens.entries()];
  if (LIMITE) lista = lista.slice(0, LIMITE);
  console.log(`${lista.length} textos únicos para checar...`);
  const SEP = "\n\n";
  const saida = {};
  let feitos = 0,
    achados = 0;
  const porRegra = {};
  const lotes = [];
  for (let i = 0; i < lista.length; i += 40) lotes.push(lista.slice(i, i + 40));
  const t0 = Date.now();
  async function rodaLote(lote) {
    const textos = lote.map(([, v]) => v.replace(/\n/g, " "));
    const junto = textos.join(SEP);
    const inicio = [];
    let o = 0;
    for (const t of textos) {
      inicio.push(o);
      o += t.length + SEP.length;
    }
    const ms = await checar(junto);
    for (const m of ms) {
      const cat = m.rule.category.id,
        regra = m.rule.id;
      if (IGNORAR_CAT.has(cat) || IGNORAR_REGRA.has(regra)) continue;
      let k = inicio.length - 1;
      while (k > 0 && inicio[k] > m.offset) k--;
      const off = m.offset - inicio[k];
      if (off + m.length > textos[k].length) continue;
      const [n, v] = lote[k];
      const { map } = visMap(n);
      const a = map[off],
        b = map[off + m.length - 1];
      if (a < 0 || b < 0) continue;
      const trecho = v.substr(off, m.length);
      (saida[n] = saida[n] || []).push({
        o: a,
        l: b - a + 1,
        t: trecho,
        msg: m.message,
        r: regra,
        c: cat,
        s: m.replacements.slice(0, 4).map((x) => x.value),
        it: m.rule.issueType,
      });
      porRegra[regra] = (porRegra[regra] || 0) + 1;
      achados++;
    }
    feitos += lote.length;
  }
  const PAR = 3;
  let idx = 0;
  await Promise.all(
    Array.from({ length: PAR }, async () => {
      while (idx < lotes.length) {
        const l = lotes[idx++];
        await rodaLote(l);
        if (feitos % 2000 < 40)
          process.stdout.write(
            `  ${feitos}/${lista.length} (${Math.round((Date.now() - t0) / 1000)} s)\n`,
          );
      }
    }),
  );
  fs.writeFileSync(
    path.join(HERE, "gramatica.json"),
    JSON.stringify({ geradoEm: new Date().toISOString(), textos: saida }),
  );
  console.log(
    `\n${achados} apontamentos em ${Object.keys(saida).length} textos. Por regra:`,
  );
  Object.entries(porRegra)
    .sort((a, b) => b[1] - a[1])
    .forEach(([r, n]) => console.log("  " + String(n).padStart(6) + "  " + r));
  console.log(
    "\nGravado gramatica.json. Rode node extrair.js para colocar na página.",
  );
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
