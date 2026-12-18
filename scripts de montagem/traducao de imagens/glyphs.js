const L = require("./lib");
function glyphs(im) {
  const W = im.width,
    H = im.height;
  const wm = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) {
    const d = im.data,
      a = d[i * 4 + 3];
    wm[i] = a > 40 && d[i * 4] > 110 ? 1 : 0;
  }
  const col = [];
  for (let x = 0; x < W; x++) {
    let s = 0;
    for (let y = 0; y < H; y++) s += wm[y * W + x];
    col.push(s);
  }
  const gs = [];
  let st = -1;
  for (let x = 0; x <= W; x++) {
    const on = x < W && col[x] > 0;
    if (on && st < 0) st = x;
    if (!on && st >= 0) {
      let y0 = 1e9,
        y1 = -1;
      for (let xx = st; xx < x; xx++)
        for (let y = 0; y < H; y++)
          if (wm[y * W + xx]) {
            y0 = Math.min(y0, y);
            y1 = Math.max(y1, y);
          }
      gs.push({ x0: st, x1: x - 1, y0, y1 });
      st = -1;
    }
  }
  return { gs, wm };
}
module.exports = { glyphs };
if (require.main === module) {
  const P = "R:/Steam/steamapps/common/Fear & Hunger/www/img/pictures/";
  for (const f of process.argv.slice(2)) {
    const im = L.read(P + f + ".rpgmvp");
    console.log(
      f,
      glyphs(im)
        .gs.map((g) => `[${g.x0}-${g.x1} y${g.y0}-${g.y1}]`)
        .join(" "),
    );
  }
}
