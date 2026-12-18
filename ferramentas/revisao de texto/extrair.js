const fs = require("fs"),
  path = require("path");

const HERE = __dirname;
const acharJogo = () => {
  for (let d = HERE; ; d = path.dirname(d)) {
    if (
      fs.existsSync(path.join(d, "Game.exe")) &&
      fs.existsSync(path.join(d, "www", "index.html"))
    )
      return path.join(d, "www");
    if (path.dirname(d) === d) {
      console.error(
        "Pasta do jogo (Game.exe + www/index.html) não encontrada acima de " +
          HERE,
      );
      process.exit(1);
    }
  }
};
const WWW = path.resolve(process.argv[2] || acharJogo());

const EN_DIRS = [];
for (let d = HERE; path.dirname(d) !== d; d = path.dirname(d))
  EN_DIRS.push(
    path.join(d, "_BACKUP original (antes do PTBR+Widescreen)/www/data"),
  );
const EN_DEFAULT = EN_DIRS.find((d) => fs.existsSync(d));
const EN = process.argv[3] ? path.resolve(process.argv[3]) : EN_DEFAULT || null;
const DATA = path.join(WWW, "data");
if (!fs.existsSync(DATA)) {
  console.error("Pasta de dados não encontrada: " + DATA);
  process.exit(1);
}

const load = (dir, f) => {
  try {
    return JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
  } catch (e) {
    return null;
  }
};
const get = (o, p) => p.reduce((a, k) => (a == null ? undefined : a[k]), o);

const entries = [];
let seq = 0;
function add(e) {
  e.ord = seq++;
  entries.push(e);
}

function blocks(list) {
  const out = [];
  if (!Array.isArray(list)) return out;
  let seg = 0;
  for (let i = 0; i < list.length; i++) {
    const c = list[i];
    if (!c) continue;
    if (c.code === 355 && /^\/\/ PTBR:/.test(String(c.parameters[0]))) {
      while (list[i + 1] && list[i + 1].code === 655) i++;
      continue;
    }
    if (c.code !== 101 && c.code !== 105 && c.code !== 401 && c.code !== 405)
      seg++;
    if (c.code === 101 || c.code === 105) {
      const lineCode = c.code === 101 ? 401 : 405;
      let j = i + 1;
      const lines = [];
      while (j < list.length && list[j] && list[j].code === lineCode) {
        lines.push(String(list[j].parameters[0] ?? ""));
        j++;
      }
      out.push({
        kind: c.code === 101 ? "msg" : "scroll",
        i: i + 1,
        n: lines.length,
        lines,
        head: c.parameters,
        indent: c.indent,
        seg,
      });
      i = j - 1;
    } else if (c.code === 102) {
      out.push({
        kind: "choice",
        i,
        n: 1,
        lines: (c.parameters[0] || []).map(String),
        indent: c.indent,
        seg,
      });
    } else if (c.code === 356 && /^GabText\s/.test(String(c.parameters[0]))) {
      const m = String(c.parameters[0]).match(/^(GabText\s+)([\s\S]*)$/);
      out.push({ kind: "gab", i, n: 1, lines: [m[2]], pre: m[1], seg });
    } else if (
      c.code === 108 &&
      /^Choice(Help|Message)\s/.test(String(c.parameters[0]))
    ) {
      const m = String(c.parameters[0]).match(
        /^(Choice(?:Help|Message)\s+)([\s\S]*)$/,
      );
      out.push({ kind: "help", i, n: 1, lines: [m[2]], pre: m[1], seg });
    } else if (c.code === 320 || c.code === 324 || c.code === 325) {
      out.push({
        kind: { 320: "actorname", 324: "nickname", 325: "profile" }[c.code],
        i,
        n: 1,
        lines: String(c.parameters[1] ?? "").split("\n"),
        actor: c.parameters[0],
        seg,
      });
    }
  }
  return out;
}

function alinhar(pb, eb) {
  const res = new Map();
  const bySeg = (arr) => {
    const m = new Map();
    for (const b of arr) {
      const k = b.seg + "|" + b.kind;
      if (!m.has(k)) m.set(k, []);
      m.get(k).push(b);
    }
    return m;
  };
  const P = bySeg(pb),
    E = bySeg(eb);
  const len = (b) =>
    b.lines.join(" ").replace(/\\[A-Za-z]+\[\d+\]|\\./g, "").length + 1;
  for (const [k, ps] of P) {
    const es = E.get(k) || [];
    if (!es.length) continue;
    if (
      ps.length === es.length ||
      (ps[0].kind !== "msg" && ps[0].kind !== "scroll")
    ) {
      ps.forEach((b, i) => {
        if (es[i]) res.set(b, { en: es[i].lines });
      });
      continue;
    }
    const lp = ps.map(len),
      le = es.map(len);
    const txt = (b) =>
      b.lines
        .join(" ")
        .replace(/\\[A-Za-z]+\[\d+\]|\\./g, "")
        .trim();
    const cont = ps.map(
      (b, i) =>
        i > 0 &&
        (/^[a-zà-ú]/.test(txt(b)) || !/[.!?…"”)\]]$/.test(txt(ps[i - 1]))),
    );
    const r = lp.reduce((a, x) => a + x, 0) / le.reduce((a, x) => a + x, 0);
    const MOV = [
      [1, 1, 0],
      [2, 1, 0.25],
      [1, 2, 0.25],
      [3, 1, 0.5],
      [1, 3, 0.5],
      [1, 0, 2],
      [0, 1, 2],
    ];
    const n = ps.length,
      m = es.length,
      INF = 1e18;
    const C = Array.from({ length: n + 1 }, () =>
        new Float64Array(m + 1).fill(INF),
      ),
      B = Array.from({ length: n + 1 }, () => new Array(m + 1));
    C[0][0] = 0;
    for (let i = 0; i <= n; i++)
      for (let j = 0; j <= m; j++) {
        if (C[i][j] === INF) continue;
        for (const [a, b, pen] of MOV) {
          if (i + a > n || j + b > m) continue;
          let sp = 0,
            se = 0;
          for (let x = i; x < i + a; x++) sp += lp[x];
          for (let y = j; y < j + b; y++) se += le[y] * r;
          let c = C[i][j] + pen + Math.abs(sp - se) / Math.max(sp, se, 1);
          if (a && cont[i]) c += 1;
          for (let x = i + 1; x < i + a; x++) c -= cont[x] ? 0.2 : 0;
          if (c < C[i + a][j + b]) {
            C[i + a][j + b] = c;
            B[i + a][j + b] = [a, b];
          }
        }
      }
    for (let i = n, j = m; i > 0 || j > 0; ) {
      const [a, b] = B[i][j];
      i -= a;
      j -= b;
      if (!a || !b) continue;
      const en = es.slice(j, j + b).flatMap((x) => x.lines);
      {
        const cheios = [];
        for (let x = 0; x < a; x++)
          if (ps[i + x].lines.some((l) => /\S/.test(l))) cheios.push(ps[i + x]);
        for (let x = 0; x < a; x++) {
          const q = cheios.indexOf(ps[i + x]);
          res.set(
            ps[i + x],
            Object.assign(
              { en },
              cheios.length > 1 && q >= 0
                ? { parte: [q + 1, cheios.length] }
                : {},
              b > 1 ? { junta: b } : {},
            ),
          );
        }
      }
    }
  }
  return res;
}

function addList(file, listPath, ctx, enRoot) {
  const ptList = get(load.cache[file], listPath);
  const enList = enRoot ? get(enRoot, listPath) : null;
  const pb = blocks(ptList),
    eb = blocks(enList);
  const grpKey = file + ":" + listPath.join(".");
  if (enList)
    enConv[grpKey] = eb
      .filter((b) => b.lines.some((l) => /\S/.test(l)))
      .map((b) => [
        b.kind,
        b.lines,
        b.head && b.head[0] ? b.head[0] + " #" + b.head[1] : "",
      ]);
  const pair = alinhar(pb, eb);
  for (const b of pb) {
    const k = b.kind;
    const pr = pair.get(b);
    if (!b.lines.some((l) => /\S/.test(l))) continue;
    const e = {
      id: file + ":" + listPath.join(".") + ":" + b.i,
      f: file,
      k,
      lp: listPath,
      i: b.i,
      n: b.n,
      pt: b.lines,
      en: pr ? pr.en : null,
      grp: file + ":" + listPath.join("."),
      ctx: Object.assign({}, ctx),
    };
    if (pr && pr.parte) e.enParte = pr.parte;
    if (pr && pr.junta) e.enJunta = pr.junta;
    if (k === "msg" && b.head) {
      e.ctx.face = b.head[0] ? b.head[0] + " #" + b.head[1] : "";
      e.ctx.hasFace = !!b.head[0];
      e.ctx.bg = b.head[2] || 0;
      e.ctx.pos = b.head[3] ?? 2;
    }
    if (b.actor) e.ctx.actor = b.actor;
    add(e);
  }
}
load.cache = {};
const enConv = {};

const files = fs.readdirSync(DATA).filter((f) => f.endsWith(".json"));
for (const f of files) load.cache[f] = load(DATA, f);
const enCache = {};
const enOf = (f) => {
  if (!EN) return null;
  if (!(f in enCache)) enCache[f] = load(EN, f);
  return enCache[f];
};

const mapInfos = load.cache["MapInfos.json"] || [];

for (const f of files.filter((f) => /^Map\d+\.json$/.test(f)).sort()) {
  const m = load.cache[f];
  if (!m) continue;
  const id = parseInt(f.slice(3));
  const info = mapInfos[id];
  const mapName =
    (info ? info.name : "") + (m.displayName ? " — " + m.displayName : "");
  const en = enOf(f);
  if (m.displayName)
    add({
      id: f + ":displayName",
      f,
      k: "db",
      fp: ["displayName"],
      pt: [m.displayName],
      en: en && en.displayName != null ? [en.displayName] : null,
      grp: f + ":nome",
      ctx: { map: mapName, field: "Nome exibido do mapa" },
    });
  (m.events || []).forEach((ev, ei) => {
    if (!ev) return;
    ev.pages.forEach((pg, pi) =>
      addList(
        f,
        ["events", ei, "pages", pi, "list"],
        {
          map: mapName,
          ev: ev.id,
          evName: ev.name,
          page: pi + 1,
          x: ev.x,
          y: ev.y,
        },
        en,
      ),
    );
  });
}
{
  const f = "CommonEvents.json",
    ce = load.cache[f] || [],
    en = enOf(f);
  ce.forEach((c, ci) => {
    if (c)
      addList(
        f,
        [ci, "list"],
        { map: "Evento comum", ev: c.id, evName: c.name },
        en,
      );
  });
}
{
  const f = "Troops.json",
    tr = load.cache[f] || [],
    en = enOf(f);
  tr.forEach((t, ti) => {
    if (t)
      t.pages.forEach((pg, pi) =>
        addList(
          f,
          [ti, "pages", pi, "list"],
          { map: "Tropa (batalha)", ev: t.id, evName: t.name, page: pi + 1 },
          en,
        ),
      );
  });
}

const DB = {
  "Actors.json": ["name", "nickname", "profile"],
  "Classes.json": ["name"],
  "Skills.json": ["name", "description", "message1", "message2"],
  "Items.json": ["name", "description"],
  "Weapons.json": ["name", "description"],
  "Armors.json": ["name", "description"],
  "Enemies.json": ["name"],
  "States.json": ["name", "message1", "message2", "message3", "message4"],
};
const FIELD_PT = {
  name: "Nome",
  nickname: "Apelido",
  profile: "Perfil",
  description: "Descrição",
  message1: "Mensagem 1",
  message2: "Mensagem 2",
  message3: "Mensagem 3",
  message4: "Mensagem 4",
};
for (const [f, fields] of Object.entries(DB)) {
  const arr = load.cache[f];
  if (!arr) continue;
  const en = enOf(f);
  arr.forEach((o, idx) => {
    if (!o) return;
    for (const fld of fields) {
      const v = o[fld];
      if (typeof v !== "string" || !/\S/.test(v)) continue;
      const ev = en && en[idx] ? en[idx][fld] : null;
      add({
        id: f + ":" + idx + "." + fld,
        f,
        k: "db",
        fp: [idx, fld],
        pt: v.split("\n"),
        en: typeof ev === "string" ? ev.split("\n") : null,
        grp: f + ":" + idx,
        ctx: {
          map: f.replace(".json", ""),
          ev: o.id,
          evName: o.name,
          field: FIELD_PT[fld] || fld,
        },
      });
    }
  });
}
{
  const f = "System.json",
    s = load.cache[f],
    en = enOf(f);
  if (s) {
    const push = (fp, label) => {
      const v = get(s, fp);
      if (typeof v !== "string" || !/\S/.test(v)) return;
      const ev = en ? get(en, fp) : null;
      add({
        id: f + ":" + fp.join("."),
        f,
        k: "db",
        fp,
        pt: v.split("\n"),
        en: typeof ev === "string" ? ev.split("\n") : null,
        grp: f + ":" + fp.slice(0, -1).join("."),
        ctx: { map: "Sistema", field: label },
      });
    };
    push(["gameTitle"], "Título do jogo");
    push(["currencyUnit"], "Moeda");
    for (const t of [
      "elements",
      "skillTypes",
      "weaponTypes",
      "armorTypes",
      "equipTypes",
    ])
      (s[t] || []).forEach((_, i) => push([t, i], t + " #" + i));
    for (const t of ["basic", "commands", "params"])
      (s.terms[t] || []).forEach((_, i) =>
        push(["terms", t, i], "Termo " + t + " #" + i),
      );
    for (const k of Object.keys(s.terms.messages || {}))
      push(["terms", "messages", k], "Mensagem " + k);
  }
}

const termos = [];
{
  const fonte = {
    "Skills.json": "habilidade",
    "Items.json": "item",
    "Weapons.json": "arma",
    "Armors.json": "armadura",
    "States.json": "estado",
    "Enemies.json": "inimigo",
  };
  const nrm = (t) =>
    t
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
  const mapa = new Map();
  for (const [f, tipo] of Object.entries(fonte)) {
    const pt = load.cache[f],
      en = enOf(f);
    if (!pt || !en) continue;
    pt.forEach((o, i) => {
      if (!o || !en[i]) return;
      const a = String(en[i].name || "").trim(),
        b = String(o.name || "").trim();
      if (
        a.length < 3 ||
        !b ||
        /^[-\d\s]+$/.test(a) ||
        /\.\.\.|[.!?]$/.test(a) ||
        a.split(" ").length > 5
      )
        return;
      if (nrm(a) === nrm(b)) return;
      const k = nrm(a);
      if (!mapa.has(k)) mapa.set(k, { en: a, pt: [], de: [], ids: [] });
      const t = mapa.get(k);
      t.ids.push(f + ":" + i + ".name");
      if (!t.pt.includes(b)) {
        t.pt.push(b);
        t.de.push(tipo + " " + i);
      }
    });
  }
  for (const t of mapa.values())
    termos.push([t.en, t.pt, t.de.join(", "), t.ids]);
}

const actors = (load.cache["Actors.json"] || []).map((a) => (a ? a.name : ""));

const TX = [],
  txIdx = new Map();
const tx = (lines) => {
  if (!lines) return null;
  const k = JSON.stringify(lines);
  if (!txIdx.has(k)) {
    txIdx.set(k, TX.length);
    TX.push(lines);
  }
  return txIdx.get(k);
};
const packed = entries.map((e) =>
  Object.assign({}, e, { pt: tx(e.pt), en: tx(e.en) }),
);
const enPacked = {};
for (const [g, bl] of Object.entries(enConv))
  enPacked[g] = bl.map(([k, l, f]) => [k, tx(l), f]);
let gram = null;
try {
  gram = JSON.parse(
    fs.readFileSync(path.join(HERE, "gramatica.json"), "utf8"),
  ).textos;
} catch (e) {}
let glossario = "";
try {
  glossario = fs.readFileSync(path.join(HERE, "glossario.txt"), "utf8");
} catch (e) {}

let sugestoes = [];
try {
  sugestoes =
    JSON.parse(fs.readFileSync(path.join(HERE, "sugestoes.json"), "utf8"))
      .sugestoes || [];
} catch (e) {
  if (e.code !== "ENOENT")
    console.log("Aviso: sugestoes.json inválido (" + e.message + ")");
}
const data = {
  geradoEm: new Date().toISOString(),
  www: WWW,
  temIngles: !!EN,
  actors,
  termos,
  TX,
  entries: packed,
  enConv: enPacked,
  gram,
  glossario,
  sugestoes,
};
const tpl = fs.readFileSync(path.join(HERE, "modelo.html"), "utf8");

let skin = "";
try {
  const sys = load(DATA, "System.json");
  const f = path.join(WWW, "img/system/Window.rpgmvp"),
    fp = path.join(WWW, "img/system/Window.png");
  if (fs.existsSync(f) && sys && sys.encryptionKey) {
    const b = fs.readFileSync(f).slice(16);
    const k = sys.encryptionKey.match(/../g).map((x) => parseInt(x, 16));
    for (let i = 0; i < 16; i++) b[i] ^= k[i];
    skin = b.toString("base64");
  } else if (fs.existsSync(fp)) skin = fs.readFileSync(fp).toString("base64");
} catch (e) {
  skin = "";
}
const font = fs.existsSync(path.join(WWW, "fonts/Eczar-Regular.ttf"))
  ? fs
      .readFileSync(path.join(WWW, "fonts/Eczar-Regular.ttf"))
      .toString("base64")
  : "";
const json = JSON.stringify(data).replace(/</g, "\\u003c");
const MARCADOR = /\/\*__DADOS__\*\/\s*null/;
if (!MARCADOR.test(tpl))
  throw new Error("modelo.html: não achei o marcador /*__DADOS__*/ null");
const html = tpl
  .replace(MARCADOR, () => json)
  .split("__SKIN_BASE64__")
  .join(skin)
  .split("__FONTE_BASE64__")
  .join(font);
const out = path.join(HERE, "revisao.html");
fs.writeFileSync(out, html);
const byKind = {};
entries.forEach((e) => (byKind[e.k] = (byKind[e.k] || 0) + 1));
console.log("Textos extraídos:", entries.length, byKind);
console.log(
  "Com original em inglês:",
  entries.filter((e) => e.en).length,
  EN ? "" : "(pasta em inglês não encontrada)",
);
console.log("Gerado:", out);
