const fs = require("fs"),
  path = require("path");

const RAIZ = path.resolve(__dirname, "..", "..");
const JOGO = path.resolve(RAIZ, "..", "..", "www");
const PACOTE = path.join(RAIZ, "www");
const gravar = process.argv.includes("--gravar");
const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 12);

const PLUGINS = [
  ["PTBR_Corrida", "[PTBR] Corrida: segure Shift para andar."],
  [
    "PTBR_TochaSemBracos",
    "[PTBR] Sem os dois braços não dá para segurar a tocha.",
  ],
];

const REMOVER = [
  "captain",
  "dark_priest",
  "knight",
  "mercenary",
  "outlander",
].map((n) => "img/characters/DR_" + n + "_dash.rpgmvp");

function pluginsJs(s, log) {
  let n = 0;
  for (const [nome, desc] of PLUGINS) {
    const novo = JSON.stringify({
      name: nome,
      status: true,
      description: desc,
      parameters: {},
    });
    const linha = s
      .split("\n")
      .find((l) => l.includes('"name":"' + nome + '"'));
    if (linha) {
      const atual = linha.replace(/,\s*$/, "");
      if (atual !== novo) {
        s = s.replace(atual, novo);
        log.push("  plugins.js: atualiza a descrição de " + nome);
        n++;
      }
      continue;
    }
    const fim = s.lastIndexOf("\n];");
    if (fim < 0)
      throw new Error("plugins.js: não achei o fim da lista de plugins");
    s = s.slice(0, fim) + ",\n" + novo + s.slice(fim);
    log.push("  plugins.js: liga o plugin " + nome);
    n++;
  }
  return [s, n];
}

let total = 0;
for (const [nome, www] of [
  ["jogo", JOGO],
  ["pacote", PACOTE],
]) {
  const log = [],
    muda = [],
    apaga = [];
  const bkDir = path.join(__dirname, "backups", stamp, nome);

  {
    const f = path.join(www, "js/plugins.js");
    const [s, n] = pluginsJs(fs.readFileSync(f, "utf8"), log);
    if (n) muda.push(["js/plugins.js", s]);
  }
  for (const [p] of PLUGINS) {
    const rel = "js/plugins/" + p + ".js",
      f = path.join(www, rel),
      novo = fs.readFileSync(path.join(__dirname, p + ".js"));
    if (!fs.existsSync(f) || !fs.readFileSync(f).equals(novo)) {
      log.push("  " + rel + ": plugin");
      muda.push([rel, novo]);
    }
  }
  for (const rel of REMOVER)
    if (fs.existsSync(path.join(www, rel))) {
      log.push("  " + rel + ": remove (não faz mais parte do patch)");
      apaga.push(rel);
    }

  console.log(`[${nome}] ${www}`);
  console.log(log.length ? log.join("\n") : "  nada a mudar (já instalado)");
  if (gravar && (muda.length || apaga.length)) {
    const backup = (rel) => {
      const f = path.join(www, rel),
        bk = path.join(bkDir, rel);
      if (fs.existsSync(f)) {
        fs.mkdirSync(path.dirname(bk), { recursive: true });
        fs.copyFileSync(f, bk);
      }
    };
    for (const [rel, conteudo] of muda) {
      backup(rel);
      const f = path.join(www, rel);
      fs.mkdirSync(path.dirname(f), { recursive: true });
      fs.writeFileSync(f, conteudo);
    }
    for (const rel of apaga) {
      backup(rel);
      fs.unlinkSync(path.join(www, rel));
    }
    console.log(
      `  gravado (${muda.length + apaga.length} arquivo(s)). Backup: ${bkDir}`,
    );
  }
  total += muda.length + apaga.length;
}
if (!gravar)
  console.log(
    total
      ? "\nSimulação: nada foi gravado. Rode com --gravar para aplicar."
      : "\nTudo já está instalado.",
  );
