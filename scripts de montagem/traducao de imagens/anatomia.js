const fs = require("fs");
const L = require("./lib");
const [entrada, saida] = process.argv.slice(2);
const im = L.read(entrada);

const M = {
  1280: { y: [484, 512], h: [463, 488], esq: [372, 376], dir: [575, 580] },
  816: { y: [411, 435], h: [230, 251], esq: [150, 153], dir: [326, 330] },
}[im.width];
const fonte = Buffer.from(im.data);
const larg = M.h[1] - M.h[0],
  a = larg >> 1,
  b = larg - a;

const papel = ([p, q], x) => {
  const n = q - p,
    k = ((x % (2 * n)) + 2 * n) % (2 * n);
  return p + (k <= n ? k : 2 * n - k);
};
for (let y = M.y[0]; y < M.y[1]; y++) {
  for (let x = M.esq[1]; x < M.dir[0]; x++) {
    let de;
    if (x < M.h[0] + a) de = x - a >= M.esq[1] ? x - a : papel(M.esq, x - M.esq[0]);
    else de = x + b <= M.dir[0] ? x + b : papel(M.dir, M.dir[1] - M.dir[0] + (M.dir[1] - x));
    fonte.copy(im.data, (y * im.width + x) * 4, (y * im.width + de) * 4, (y * im.width + de) * 4 + 4);
  }
}
fs.writeFileSync(saida, L.PNG.sync.write(im));
