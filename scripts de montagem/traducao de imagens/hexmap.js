const fs = require("fs");
const T = require("./textfix"),
  L = T.L,
  S = require("./styled");

function run(inFile, outFile, labels, only, clean) {
  const im = L.read(clean || inFile);
  const orig = L.read(inFile);
  const res = [];
  for (const [en, pt, x0, y0, x1, y1, align, lim] of labels) {
    if (only && !only.includes(en)) continue;
    const h = y1 - y0,
      pad = 6,
      win = [x0 - pad, y0 - pad, x1 - x0 + 2 * pad, h + 2 * pad];
    const f = S.fitLabel(orig, win, en, "Eczar", {
      s: [Math.round(h * 0.7), Math.round(h * 1.3)],
      x: [x0 - 4, x0 + 4],
      y: [y1 - 8, y1 + 2],
      step: 2,
    });
    const wEn = T.measure(en, "Eczar", f.size),
      wPt = T.measure(pt, "Eczar", f.size);
    const nx =
      align === "right"
        ? f.x + wEn - wPt
        : align === "center"
          ? f.x + (wEn - wPt) / 2
          : f.x;
    const o =
      lim && !Array.isArray(lim)
        ? lim
        : { lim: Array.isArray(lim) ? lim : null };
    const ex0 = Math.floor(Math.min(f.x, nx)) - (o.ml ?? 7),
      ex1 = Math.ceil(Math.max(f.x + wEn, nx + wPt)) + (o.mr ?? 7);
    const ey0 = Math.floor(f.y - f.size * 0.85) - 5,
      ey1 = Math.ceil(f.y + f.size * 0.32) + 5;
    let EY0 = ey0,
      EY1 = ey1;
    if (o.lim) {
      EY0 = Math.max(EY0, o.lim[0]);
      EY1 = Math.min(EY1, o.lim[1]);
    }
    if (clean) {
    } else if (o.mode === "h") S.hfill(im, ex0, EY0, ex1, EY1);
    else S.tfill(im, ex0, EY0, ex1, EY1);
    const w2 = [ex0 - 4, ey0 - 4, ex1 - ex0 + 9, ey1 - ey0 + 9];
    const a = T.renderAlpha(im.width, im.height, pt, "Eczar", f.size, nx, f.y, {
      win: w2,
    });
    if (o.plain) {
      const m = T.textMask(orig, win, 0, (d, i) => T.lum(d, i) > o.plain);
      const col = o.col || T.textColor(orig, m, o.plain);
      const fit2 = T.fit(
        T.targetAlpha(
          orig,
          win,
          T.lum(orig.data, ((win[1] + 2) * orig.width + win[0] + 2) * 4),
          T.lum(col, 0),
        ),
        orig.width,
        orig.height,
        win,
        en,
        "Eczar",
        {
          s: [f.size - 1, f.size + 1, 0.5],
          x: [Math.round(f.x) - 2, Math.round(f.x) + 2],
          y: [Math.round(f.y) - 2, Math.round(f.y) + 2],
        },
      );
      const nx2 =
        align === "right"
          ? fit2.x +
            T.measure(en, "Eczar", fit2.size) -
            T.measure(pt, "Eczar", fit2.size)
          : fit2.x;
      T.paint(
        im,
        T.renderAlpha(
          im.width,
          im.height,
          pt,
          "Eczar",
          fit2.size,
          nx2,
          fit2.y,
          { win: w2 },
        ),
        col,
        w2,
      );
      res.push(
        "  plano: cor " +
          col +
          " tam " +
          fit2.size +
          " x " +
          fit2.x +
          " y " +
          fit2.y,
      );
    } else S.applyEffect(im, w2, a, f.K);
    res.push(
      `${en} -> ${pt}: tam ${f.size} x ${f.x} y ${f.y} erroRMS ${Math.sqrt(f.err / (win[2] * win[3] * 3)).toFixed(1)}`,
    );
  }
  fs.writeFileSync(outFile, L.PNG.sync.write(im));
  return res;
}
module.exports = { run };
if (require.main === module) {
  const P =
    "R:/Steam/steamapps/common/Fear & Hunger/www/img/pictures/the_hexen_bg.rpgmvp";
  console.log(
    run(P, "out/_test_hex.png", [
      ["Domination", "Dominação", 236, 222, 364, 246, "right"],
    ]).join("\n"),
  );
}
module.exports.LABELS_BG = [
  [
    "The Hexen",
    "A Hexen",
    266,
    53,
    361,
    72,
    "left",
    { lim: [0, 75], mode: "h", plain: 150 },
  ],
  ["Endless", "Infinito", 394, 100, 475, 124, "right"],
  ["Domination", "Dominação", 236, 222, 364, 246, "right"],
  ["Torment", "Tormento", 252, 470, 345, 494, "right", { mr: 2 }],
  ["Enlightenment", "Esclarecimento", 318, 600, 480, 624, "right", { mr: 2 }],
  ["Lesser souls", "Almas menores", 886, 638, 995, 658, "left", { plain: 110 }],
];
