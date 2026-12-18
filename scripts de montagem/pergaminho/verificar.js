const C = require("./comum");
const { fs } = C;
const tudo = process.argv.includes("--tudo");
const corr = new Map();
{
  const a = process.argv.find(
    (x) => x === "--export" || x.startsWith("--export="),
  );
  let arq = a && a.includes("=") ? a.slice(9) : null;
  if (a && !arq) {
    const dl = C.path.join(process.env.USERPROFILE || "", "Downloads");
    arq = fs.existsSync(dl)
      ? fs
          .readdirSync(dl)
          .filter((f) => /^revisao-progresso_.*\.json$/.test(f))
          .sort()
          .pop()
      : null;
    if (arq) arq = C.path.join(dl, arq);
  }
  if (a && !arq) {
    console.log("Nenhum revisao-progresso_*.json encontrado em Downloads.");
    process.exit(1);
  }
  if (arq) {
    for (const c of JSON.parse(fs.readFileSync(arq, "utf8")).correcoes || [])
      corr.set(c.id, c);
    console.log(`Usando as correções de ${arq} (${corr.size})\n`);
  }
}

const dic = JSON.parse(fs.readFileSync(C.DICIONARIO, "utf8"));
const ce = C.ler(C.JOGO, "CommonEvents.json");
const { T, conflitos } = C.tabelas(dic);
let erros = 0,
  avisos = 0;
const erro = (m) => {
  erros++;
  console.log("  ERRO  " + m);
};
const aviso = (m) => {
  avisos++;
  console.log("  aviso " + m);
};

const noJogo = {};
for (const c of C.comparacoes(ce)) {
  const g =
    c.grupo === "verso3" ? (c.evento === 86 ? "ensinar" : "dar") : c.grupo;
  (noJogo[g] = noJogo[g] || new Set()).add(c.chave);
}
const limite = {};
for (const ev of Object.keys(C.ENTRADAS))
  for (const c of ce[ev].list)
    if (c.code === 303) limite[c.parameters[0]] = c.parameters[1];
const limGrupo = {
  verso1: limite[25],
  verso2: limite[26],
  dar: limite[27],
  ensinar: limite[27],
  perguntas: limite[28],
};

console.log("1) Dicionário");
const longas = {};
for (const x of conflitos)
  erro(
    `[${x.grupo}] "${x.forma}" aponta para "${x.chaves[0]}" e para "${x.chaves[1]}" (${x.de.join(" / ")}). Deixe a forma só numa das duas.`,
  );
for (const g of Object.keys(dic)) {
  if (g[0] === "_") continue;
  if (!noJogo[g]) {
    erro(`grupo "${g}" não existe no jogo`);
    continue;
  }
  for (const [k, e] of Object.entries(dic[g])) {
    if (!noJogo[g].has(k))
      erro(`[${g}] "${k}" não é comparado em nenhum evento do jogo`);
    if (e.igual_a && !dic[g][e.igual_a])
      erro(`[${g}] "${k}" diz igual_a "${e.igual_a}", que não existe`);
    for (const f of e.pt || []) {
      if (!C.norm(f)) erro(`[${g}] "${k}": forma vazia`);
      if (limGrupo[g] && f.length > limGrupo[g])
        (longas[g] = longas[g] || []).push(f);
    }
  }
  if (longas[g]) {
    const semCurta = Object.entries(dic[g])
      .filter(
        ([, e]) =>
          (e.pt || []).length && e.pt.every((f) => f.length > limGrupo[g]),
      )
      .map(([k, e]) => e.pt[0]);
    if (semCurta.length)
      aviso(
        `[${g}] ${semCurta.length} palavra(s) passam de ${limGrupo[g]} letras, o máximo da digitação, e não têm forma curta: ${semCurta.join(", ")}. Acrescente uma forma curta no "pt" ou aumente o limite (aplicar.js --limite=N).`,
      );
  }
  for (const k of noJogo[g])
    if (!dic[g][k])
      aviso(
        `[${g}] "${k}" é aceito pelo jogo mas não está no dicionário (rode gerar-dicionario.js)`,
      );
}
const resumo = (g) => {
  const v = Object.values(dic[g] || {});
  return `${g}: ${v.filter((e) => (e.pt || []).length).length} com português, ${v.filter((e) => !(e.pt || []).length && !e.igual_a).length} só em inglês, ${v.filter((e) => e.revisar).length} a revisar`;
};
for (const g of Object.keys(dic))
  if (g[0] !== "_") console.log("  " + resumo(g));
if (tudo)
  for (const g of Object.keys(dic))
    if (g[0] !== "_") {
      const sem = Object.entries(dic[g])
        .filter(([, e]) => !(e.pt || []).length && !e.igual_a)
        .map(([k]) => k);
      if (sem.length) console.log(`  [${g}] só em inglês: ${sem.join(", ")}`);
    }

console.log("\n2) Dicas do pergaminho nos textos do jogo");
const tira = (s) =>
  s
    .replace(/\\c\[\d+\]/g, "")
    .replace(/["“”.…]/g, "")
    .trim();
const dicas = [],
  textos = [];
for (const f of fs.readdirSync(C.JOGO).filter((f) => f.endsWith(".json"))) {
  const txt = fs.readFileSync(C.path.join(C.JOGO, f), "utf8");
  if (!txt.includes('"code":401')) continue;
  const walk = (o, onde) => {
    if (!Array.isArray(o)) {
      if (o && typeof o === "object")
        for (const [k, v] of Object.entries(o)) walk(v, onde + "." + k);
      return;
    }
    if (!(o.length && o[0] && o[0].code !== undefined)) {
      o.forEach((v, i) => walk(v, onde + "." + i));
      return;
    }
    for (let i = 0; i < o.length; i++)
      if (o[i].code === 101) {
        let ls = [];
        let j = i + 1;
        while (o[j] && o[j].code === 401) ls.push(o[j++].parameters[0]);
        const cc = corr.get(f + ":" + onde.slice(1) + ":" + (i + 1));
        if (cc) {
          if (cc.del) continue;
          ls = cc.novo;
        }
        textos.push({ onde: f + onde + ":" + (i + 1), ls });
        const p = ls.map(tira).filter(Boolean);
        if (p.length === 3 && C.converter(T, "verso1", p[0]))
          dicas.push({ onde: f + onde + ":" + (i + 1), linhas: p });
        else if (p.length === 1) {
          const w = p[0].split(/\s+/);
          for (let a = 1; a < w.length - 1; a++) {
            if (!C.converter(T, "verso1", w.slice(0, a).join(" "))) continue;
            let achou = false;
            for (let b = a + 1; b < w.length; b++)
              if (C.converter(T, "verso2", w.slice(a, b).join(" "))) {
                dicas.push({
                  onde: f + onde + ":" + (i + 1),
                  linhas: [
                    w.slice(0, a).join(" "),
                    w.slice(a, b).join(" "),
                    w.slice(b).join(" "),
                  ],
                });
                achou = true;
                break;
              }
            if (achou) break;
          }
        }
      }
  };
  walk(JSON.parse(txt), "");
}
let dOk = 0,
  dIngles = 0;
for (const d of dicas) {
  const [a, b, c] = d.linhas;
  const v2 = C.converter(T, "verso2", b);
  const v3 = v2 && C.converter(T, v2 === "TEACH" ? "ensinar" : "dar", c);
  const ingles = C.norm(a) === "O LORD";
  if (!v2 || !v3)
    erro(
      `${d.onde}: "${d.linhas.join(" / ")}" não leva a nada (${!v2 ? "2ª palavra" : "3ª palavra"} não está no dicionário)`,
    );
  else if (ingles) {
    dIngles++;
    if (tudo) console.log(`  em inglês: ${d.onde}: ${d.linhas.join(" / ")}`);
  } else {
    dOk++;
    console.log(`  ok  ${d.linhas.join(" / ")}  →  O LORD ${v2} ${v3}`);
  }
}
console.log(
  `  ${dicas.length} dicas: ${dOk} em português e funcionando, ${dIngles} ainda em inglês${dIngles && !tudo ? " (--tudo lista)" : ""}.`,
);
const lordPt = [];
for (const f of fs.readdirSync(C.JOGO).filter((f) => f.endsWith(".json"))) {
  const n = (
    fs.readFileSync(C.path.join(C.JOGO, f), "utf8").match(/O LORD/g) || []
  ).length;
  if (n) lordPt.push(f + " (" + n + ")");
}
if (lordPt.length)
  console.log(
    `  "O LORD" ainda aparece em ${lordPt.length} arquivo(s)${tudo ? ": " + lordPt.join(", ") : ""}: são as dicas acima, as falas do sacerdote ("On the empty scrolls I wrote... O LORD") e as comparações do evento 84, que ficam em inglês mesmo.`,
  );

{
  const chaves = new Map();
  for (const g of ["verso2", "dar", "ensinar"])
    for (const [k, e] of Object.entries(dic[g] || {}))
      if ((e.pt || []).length && k === k.toUpperCase() && k.length >= 3)
        chaves.set(k, e.pt[0]);
  const re = new RegExp(
    "(^|[^A-Za-z])(" +
      [...chaves.keys()]
        .sort((a, b) => b.length - a.length)
        .map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
        .join("|") +
      ")(?![A-Za-z])",
    "g",
  );
  const achados = new Map();
  for (const t of textos) {
    const txt = t.ls.join(" ");
    for (const m of txt.matchAll(re)) {
      const k = m[2];
      if (!achados.has(k)) achados.set(k, []);
      achados
        .get(k)
        .push(t.onde + ": " + txt.replace(/\\c\[\d+\]/g, "").slice(0, 110));
    }
  }
  console.log(
    `\n2b) Palavras do pergaminho ainda em inglês nos textos: ${achados.size ? "" : "nenhuma"}`,
  );
  for (const [k, l] of achados) {
    console.log(`  ${k} → ${chaves.get(k)}  (${l.length}x)`);
    for (const x of l.slice(0, tudo ? 99 : 2)) console.log("     " + x);
    if (!tudo && l.length > 2) console.log("     … (--tudo lista todos)");
  }
}

console.log("\n3) Teste do código do jogo");
const roda = (ev, nomes) => {
  const atores = {};
  for (const [i, n] of Object.entries(nomes))
    atores[i] = {
      _n: n,
      name() {
        return this._n;
      },
      setName(x) {
        this._n = x;
      },
    };
  new Function("$gameActors", C.codigoJogo(T, ev).join("\n"))({
    actor: (i) => atores[i],
  });
  return Object.fromEntries(Object.entries(atores).map(([i, a]) => [i, a._n]));
};
const casos = [];
const ex = (g, k) => (dic[g] && dic[g][k] && dic[g][k].pt[0]) || k;
casos.push([
  84,
  {
    25: ex("verso1", "O LORD").toLowerCase(),
    26: ex("verso2", "TEACH").toLowerCase(),
    27: ex("ensinar", "HURTING").toLowerCase(),
  },
  { 25: "O LORD", 26: "TEACH", 27: "HURTING" },
]);
casos.push([
  84,
  { 25: "O LORD", 26: "GIVE", 27: "lesser soul" },
  { 25: "O LORD", 26: "GIVE", 27: "LESSER SOUL" },
]);
casos.push([
  84,
  {
    25: ex("verso1", "O LORD"),
    26: ex("verso2", "GIVE"),
    27: ex("dar", "LESSER SOUL"),
  },
  { 25: "O LORD", 26: "GIVE", 27: "LESSER SOUL" },
]);
casos.push([
  84,
  { 25: "qualquer", 26: "coisa", 27: "aqui" },
  { 25: "qualquer", 26: "coisa", 27: "aqui" },
]);
for (const [ev, ent, esp] of casos) {
  const r = roda(ev, ent),
    ok =
      JSON.stringify(r) ===
      JSON.stringify(
        Object.fromEntries(Object.entries(esp).map(([k, v]) => [k, v])),
      );
  console.log(
    `  ${ok ? "ok " : "ERRO"} ${Object.values(ent).join(" / ")}  →  ${Object.values(r).join(" / ")}`,
  );
  if (!ok) erros++;
}

console.log(`\n${erros} erro(s), ${avisos} aviso(s).`);
process.exitCode = erros ? 1 : 0;
