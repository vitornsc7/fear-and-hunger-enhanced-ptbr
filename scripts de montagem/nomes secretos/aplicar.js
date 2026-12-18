const fs = require("fs"),
  path = require("path");

const RAIZ = path.resolve(__dirname, "..", "..");
const pasta = process.argv.find((a) => a.startsWith("--pasta="));
const DATA = pasta
  ? path.resolve(pasta.slice(8))
  : path.resolve(RAIZ, "..", "www", "data");
const gravar = process.argv.includes("--gravar");

const NOMES = {
  Schoolboy: "Aluno",
  Schoolgirl: "Aluna",
  Schoolkid: "Estudante",
};
const DICA = [
  [
    "Para jogar o modo [Noites na Masmorra], digite o nome \\c[2]Schoolboy\\c[0],",
    "Para jogar o modo [Noites na Masmorra], digite o nome \\c[2]Aluno\\c[0], \\c[2]Aluna\\c[0]",
  ],
  [
    "\\c[2]Schoolgirl\\c[0] ou \\c[2]Schoolkid\\c[0] ao selecionar seu personagem.",
    "ou \\c[2]Estudante\\c[0] ao selecionar seu personagem, com a primeira letra maiúscula.",
  ],
];
const json = (s) =>
  JSON.stringify(s).replace(
    /[\u007f-￿]/g,
    (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"),
  );

const trocas = [];
for (const ator of [1, 3, 4, 5])
  for (const en in NOMES) {
    const script = `['${en}','${NOMES[en]}'].indexOf($gameActors.actor(${ator}).name())>=0`;
    trocas.push([
      "Map010.json",
      `"parameters":[4,${ator},1,"${en}"]`,
      `"parameters":[12,${json(script)}]`,
      1,
    ]);
  }
for (const [de, para] of DICA)
  trocas.push([
    "Map086.json",
    `"parameters":[${json(de)}]`,
    `"parameters":[${json(para)}]`,
    11,
  ]);

const d = new Date(),
  z = (n) => String(n).padStart(2, "0");
const bdir = path.join(
  RAIZ,
  "backups",
  `nomes-secretos-${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}`,
);
const saidas = [];
for (const f of ["Map010.json", "Map086.json"]) {
  const p = path.join(DATA, f),
    raw = fs.readFileSync(p, "utf8");
  let novo = raw,
    n = 0;
  for (const [arq, de, para, vezes] of trocas) {
    if (arq !== f) continue;
    const feitas = novo.split(para).length - 1,
      faltam = novo.split(de).length - 1;
    if (feitas + faltam !== vezes)
      throw new Error(
        `${f}: esperava ${vezes}x ${de}, achei ${faltam} (e ${feitas} já trocadas); nada foi gravado`,
      );
    novo = novo.split(de).join(para);
    n += faltam;
  }
  JSON.parse(novo);
  console.log(`${f}: ${n} troca(s)`);
  if (novo !== raw) saidas.push([f, p, raw, novo]);
}
console.log(`\n${saidas.length} arquivo(s) a gravar.`);
if (gravar && saidas.length) {
  fs.mkdirSync(bdir, { recursive: true });
  for (const [f, , raw] of saidas) fs.writeFileSync(path.join(bdir, f), raw);
  for (const [, p, , novo] of saidas) fs.writeFileSync(p, novo);
  console.log("Gravado. Backup em " + bdir);
} else if (!gravar) console.log("Simulação: nada foi gravado.");
