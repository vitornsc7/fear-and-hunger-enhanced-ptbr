const fs = require("fs");
const T = require("./textfix"),
  L = T.L;
const G = "R:/Steam/steamapps/common/Fear & Hunger/www/img/pictures/";
const ref = L.read(G + "the_hexen_counter.rpgmvp");
const R = [18, 20, 222, 36];
const btns = fs
  .readdirSync(G)
  .filter((f) => /^the_hexen_.*\.rpgmvp$/.test(f))
  .map((f) => L.read(G + f))
  .filter((b) => b.width === 269 && b.height === 77);
const same = btns.filter((b) => {
  let d = 0;
  for (let y = 0; y < 77; y++)
    for (let x = 240; x < 269; x++) {
      const i = (y * 269 + x) * 4;
      d += Math.abs(b.data[i] - ref.data[i]);
    }
  return d < 50;
});
const masks = same.map((b) => T.dilate(T.textMask(b, R, 40), 269, 77, 2));
const clean = new L.PNG({ width: 269, height: 77 });
ref.data.copy(clean.data);
let miss = 0;
const missing = [];
for (let k = 0; k < 269 * 77; k++) {
  let ok = false;
  for (let j = 0; j < same.length; j++)
    if (!masks[j][k]) {
      same[j].data.copy(clean.data, k * 4, k * 4, k * 4 + 4);
      ok = true;
      break;
    }
  if (!ok) {
    miss++;
    missing.push(k);
  }
}
for (const k of missing) {
  const x = k % 269,
    y = (k / 269) | 0;
  for (const d of [140, 120, 160, 100, 180]) {
    const X = x + d;
    if (X < 244 && !missing.includes(y * 269 + X)) {
      clean.data.copy(
        clean.data,
        k * 4,
        (y * 269 + X) * 4,
        (y * 269 + X) * 4 + 4,
      );
      break;
    }
  }
}
console.log("botões usados", same.length, "pixels sem fonte limpa", miss);
fs.writeFileSync("out/hexen_button_clean.png", L.PNG.sync.write(clean));
const S = 24.75,
  X = 23,
  Y = 43.5,
  COL = [237, 237, 237];
for (const [file, pt] of [
  ["the_hexen_counter", "Contra-ataque"],
  ["the_hexen_lockpicking", "Arrombamento"],
  ["the_hexen_backstab", "Em guarda"],
]) {
  const im = new L.PNG({ width: 269, height: 77 });
  clean.data.copy(im.data);
  T.paint(im, T.renderAlpha(269, 77, pt, "Eczar", S, X, Y), COL);
  fs.writeFileSync("out/" + file + ".png", L.PNG.sync.write(im));
}
const t = new L.PNG({ width: 269, height: 77 });
clean.data.copy(t.data);
T.paint(t, T.renderAlpha(269, 77, "Counter", "Eczar", S, X, Y), COL);
console.log("erro recriando Counter vs original:", L.err(t, ref, 1).toFixed(2));
fs.writeFileSync("out/_test_counter.png", L.PNG.sync.write(t));
