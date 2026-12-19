const fs = require("fs"),
  path = require("path");
const T = require("./textfix"),
  L = T.L;
const [www, botao, textoAtual, textoNovo, saida] = process.argv.slice(2);
const G = path.join(www, "img/pictures/"),
  W = 269,
  H = 77,
  R = [18, 20, 232, 36];
const antigo = L.read(G + botao + ".rpgmvp");
const outros = fs
  .readdirSync(G)
  .filter((f) => /^the_hexen_.*\.rpgmvp$/.test(f))
  .map((f) => L.read(G + f))
  .filter((b) => b.width === W && b.height === H);
const semTexto = (b) => T.dilate(T.textMask(b, R, 40), W, H, 2);

const limpo = new L.PNG({ width: W, height: H });
antigo.data.copy(limpo.data);
const meu = semTexto(antigo),
  mascaras = outros.map(semTexto);
for (let k = 0; k < W * H; k++) {
  if (!meu[k]) continue;
  const v = outros.filter((_, j) => !mascaras[j][k]);
  if (!v.length) {
    const x = k % W;
    let d;
    for (let i = 0; i < 40 && d === undefined; i++) {
      const alvo = 205 + ((x + i) % 40);
      if (!meu[k - x + alvo]) d = alvo - x;
    }
    if (d === undefined) throw new Error("sem fundo para o pixel " + k);
    antigo.data.copy(limpo.data, k * 4, (k + d) * 4, (k + d) * 4 + 4);
    continue;
  }
  for (let c = 0; c < 3; c++) {
    const s = v.map((b) => b.data[k * 4 + c]).sort((a, b) => a - b);
    limpo.data[k * 4 + c] = s[s.length >> 1];
  }
}

const desenha = (texto, t, x, y, g) =>
  T.renderAlpha(W, H, texto, "Eczar", t, x, y).map((v) => v ** g);
const cor = T.textColor(antigo, T.textMask(antigo, R, 225), 225);
const pinta = (texto, p) => {
  const im = new L.PNG({ width: W, height: H });
  limpo.data.copy(im.data);
  T.paint(im, desenha(texto, ...p), cor);
  return im;
};

let melhor = [1e9];
const tenta = (p) => {
  const e = L.err(pinta(textoAtual, p), antigo, 1);
  if (e < melhor[0]) melhor = [e, p];
};
for (let t = 23; t <= 28; t += 0.5)
  for (let x = 21; x <= 27; x += 1)
    for (let y = 40; y <= 47; y += 1) tenta([t, x, y, 0.7]);
const [t0, x0, y0] = melhor[1];
for (let t = t0 - 0.5; t <= t0 + 0.5; t += 0.25)
  for (let x = x0 - 0.75; x <= x0 + 0.75; x += 0.25)
    for (let y = y0 - 0.75; y <= y0 + 0.75; y += 0.25)
      for (const g of [1, 0.85, 0.7, 0.55, 0.4]) tenta([t, x, y, g]);
console.log("cor", cor, "ajuste", melhor);
fs.writeFileSync(saida, L.PNG.sync.write(pinta(textoNovo, melhor[1])));
