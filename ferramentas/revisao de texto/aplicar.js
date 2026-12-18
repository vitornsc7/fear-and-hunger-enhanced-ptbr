const fs = require("fs"),
  path = require("path"),
  readline = require("readline");

const HERE = __dirname;
const args = process.argv.slice(2);
const flag = (f) => args.includes(f);
const file = args.find((a) => !a.startsWith("--"));
if (!file) {
  console.log(
    "Uso: node aplicar.js <revisao-progresso.json> [--so-jogo|--so-pacote] [--sim] [--simular]",
  );
  process.exit(1);
}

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
const TARGETS = [];
const custom = args.find((a) => a.startsWith("--pasta="));
if (custom) TARGETS.push(["pasta", path.resolve(custom.slice(8))]);
else {
  if (!flag("--so-pacote"))
    TARGETS.push(["jogo", path.join(acharJogo(), "data")]);
  if (!flag("--so-jogo"))
    TARGETS.push(["pacote", path.resolve(HERE, "../../www/data")]);
}

const exp = JSON.parse(fs.readFileSync(file, "utf8"));
const corr = exp.correcoes || [];
if (!corr.length) {
  console.log(
    'O arquivo não tem nenhuma correção (status "Corrigir" com texto alterado).',
  );
  process.exit(0);
}

function spans(raw, wanted) {
  let i = 0;
  const out = new Map();
  const pth = [];
  const ws = () => {
    while (
      i < raw.length &&
      (raw[i] === " " || raw[i] === "\n" || raw[i] === "\r" || raw[i] === "\t")
    )
      i++;
  };
  const str = () => {
    const st = i;
    i++;
    while (raw[i] !== '"') {
      if (raw[i] === "\\") i++;
      i++;
    }
    i++;
    return JSON.parse(raw.slice(st, i));
  };
  function val() {
    ws();
    const st = i,
      c = raw[i];
    if (c === "{") {
      i++;
      ws();
      if (raw[i] === "}") i++;
      else
        for (;;) {
          ws();
          const k = str();
          ws();
          i++;
          pth.push(k);
          val();
          pth.pop();
          ws();
          if (raw[i] === ",") {
            i++;
            continue;
          }
          i++;
          break;
        }
    } else if (c === "[") {
      i++;
      ws();
      if (raw[i] === "]") i++;
      else {
        let n = 0;
        for (;;) {
          pth.push(n++);
          val();
          pth.pop();
          ws();
          if (raw[i] === ",") {
            i++;
            continue;
          }
          i++;
          break;
        }
      }
    } else if (c === '"') str();
    else while (i < raw.length && !",]} \t\n\r".includes(raw[i])) i++;
    const key = pth.join("\u0001");
    if (wanted.has(key)) out.set(key, [st, i]);
  }
  val();
  return out;
}
const K = (p) => p.join("\u0001");
const get = (o, p) => p.reduce((a, k) => (a == null ? undefined : a[k]), o);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function planFile(raw, list) {
  const obj = JSON.parse(raw);
  const asciiOnly = !/[^\x00-\x7f]/.test(raw);
  const enc = (s) => {
    const j = JSON.stringify(s);
    return asciiOnly
      ? j.replace(
          /[\u007f-￿]/g,
          (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"),
        )
      : j;
  };
  const ops = [],
    wanted = new Set(),
    log = [];
  for (const c of list) {
    const novo = c.novo,
      orig = c.original;
    if (c.k === "db") {
      const cur = get(obj, c.fp);
      if (cur !== orig.join("\n")) {
        log.push(["pulado", c, "o texto atual não é mais o original"]);
        continue;
      }
      wanted.add(K(c.fp));
      ops.push({ c, t: "set", key: K(c.fp), text: novo.join("\n") });
    } else if (c.del) {
      const lst = get(obj, c.lp);
      const cur = lst && lst.slice(c.i, c.i + c.n);
      const head = lst && lst[c.i - 1];
      if (
        c.k !== "msg" ||
        !head ||
        head.code !== 101 ||
        !cur ||
        cur.length !== c.n ||
        cur.some((x) => x.code !== 401) ||
        !same(
          cur.map((x) => x.parameters[0]),
          orig,
        ) ||
        (lst[c.i + c.n] && lst[c.i + c.n].code === 401)
      ) {
        log.push(["pulado", c, "o balão atual não é mais o original"]);
        continue;
      }
      if (c.i - 1 > 0) {
        const a = K([...c.lp, c.i - 2]),
          b = K([...c.lp, c.i + c.n - 1]);
        wanted.add(a);
        wanted.add(b);
        ops.push({ c, t: "cut", from: a, to: b });
      } else {
        const a = K([...c.lp, 0]),
          b = K([...c.lp, c.i + c.n]);
        wanted.add(a);
        wanted.add(b);
        ops.push({ c, t: "cutStart", from: a, to: b });
      }
    } else if (c.k === "msg" || c.k === "scroll") {
      const lst = get(obj, c.lp);
      const code = c.k === "msg" ? 401 : 405;
      const cur = lst && lst.slice(c.i, c.i + c.n);
      if (
        !cur ||
        cur.length !== c.n ||
        cur.some((x) => x.code !== code) ||
        !same(
          cur.map((x) => x.parameters[0]),
          orig,
        )
      ) {
        log.push(["pulado", c, "o texto atual não é mais o original"]);
        continue;
      }
      if (!novo.length) {
        log.push(["pulado", c, "correção vazia"]);
        continue;
      }
      const keep = Math.min(novo.length, c.n);
      for (let k = 0; k < keep; k++) {
        const key = K([...c.lp, c.i + k, "parameters", 0]);
        wanted.add(key);
        ops.push({ c, t: "set", key, text: novo[k] });
      }
      if (novo.length < c.n) {
        const a = K([...c.lp, c.i + keep - 1]),
          b = K([...c.lp, c.i + c.n - 1]);
        wanted.add(a);
        wanted.add(b);
        ops.push({ c, t: "cut", from: a, to: b });
      } else if (novo.length > c.n) {
        const a = K([...c.lp, c.i + c.n - 1]);
        wanted.add(a);
        const ind = cur[c.n - 1].indent;
        ops.push({
          c,
          t: "after",
          key: a,
          text: novo
            .slice(c.n)
            .map(
              (l) =>
                ',{"code":' +
                code +
                ',"indent":' +
                ind +
                ',"parameters":[' +
                enc(l) +
                "]}",
            )
            .join(""),
        });
      }
    } else if (c.k === "choice") {
      const lst = get(obj, c.lp),
        cmd = lst && lst[c.i];
      if (!cmd || cmd.code !== 102 || !same(cmd.parameters[0], orig)) {
        log.push(["pulado", c, "o texto atual não é mais o original"]);
        continue;
      }
      if (novo.length !== orig.length) {
        log.push(["pulado", c, "número de opções diferente"]);
        continue;
      }
      novo.forEach((t, j) => {
        if (t === orig[j]) return;
        const key = K([...c.lp, c.i, "parameters", 0, j]);
        wanted.add(key);
        ops.push({ c, t: "set", key, text: t });

        for (let x = c.i + 1; x < lst.length; x++) {
          const y = lst[x];
          if (y.code === 404 && y.indent === cmd.indent) break;
          if (
            y.code === 402 &&
            y.indent === cmd.indent &&
            y.parameters[0] === j &&
            y.parameters[1] === orig[j]
          ) {
            const k2 = K([...c.lp, x, "parameters", 1]);
            wanted.add(k2);
            ops.push({ c, t: "set", key: k2, text: t, aux: true });
          }
        }
      });
    } else if (c.k === "gab" || c.k === "help") {
      const cmd = get(obj, [...c.lp, c.i]);
      const m =
        cmd &&
        String(cmd.parameters[0]).match(
          c.k === "gab"
            ? /^(GabText\s+)([\s\S]*)$/
            : /^(Choice(?:Help|Message)\s+)([\s\S]*)$/,
        );
      if (
        !m ||
        cmd.code !== (c.k === "gab" ? 356 : 108) ||
        m[2] !== orig.join("\n")
      ) {
        log.push(["pulado", c, "o texto atual não é mais o original"]);
        continue;
      }
      const t = novo
        .map((l) => String(l).trim())
        .filter(Boolean)
        .join(" ");
      if (!t) {
        log.push(["pulado", c, "correção vazia"]);
        continue;
      }
      c._pre = m[1];
      c._txt = t;
      const key = K([...c.lp, c.i, "parameters", 0]);
      wanted.add(key);
      ops.push({ c, t: "set", key, text: m[1] + t });
    } else if (["actorname", "nickname", "profile"].includes(c.k)) {
      const cmd = get(obj, [...c.lp, c.i]);
      if (!cmd || String(cmd.parameters[1]) !== orig.join("\n")) {
        log.push(["pulado", c, "o texto atual não é mais o original"]);
        continue;
      }
      const key = K([...c.lp, c.i, "parameters", 1]);
      wanted.add(key);
      ops.push({ c, t: "set", key, text: novo.join("\n") });
    } else {
      log.push(["pulado", c, "tipo desconhecido " + c.k]);
      continue;
    }
    log.push(["ok", c]);
  }
  const sp = spans(raw, wanted);
  const edits = [];
  for (const o of ops) {
    if (o.t === "set") {
      const s = sp.get(o.key);
      edits.push([s[0], s[1], enc(o.text)]);
    } else if (o.t === "cut") {
      const a = sp.get(o.from),
        b = sp.get(o.to);
      edits.push([a[1], b[1], ""]);
    } else if (o.t === "cutStart") {
      const a = sp.get(o.from),
        b = sp.get(o.to);
      edits.push([a[0], b[0], ""]);
    } else if (o.t === "after") {
      const a = sp.get(o.key);
      edits.push([a[1], a[1], o.text]);
    }
  }
  edits.sort((x, y) => y[0] - x[0] || y[1] - x[1]);
  for (let k = 1; k < edits.length; k++)
    if (edits[k][1] > edits[k - 1][0]) throw new Error("edições sobrepostas");
  let out = raw;
  for (const [a, b, t] of edits) out = out.slice(0, a) + t + out.slice(b);
  const check = JSON.parse(out);
  const exp = JSON.parse(raw);
  const okList = log.filter((l) => l[0] === "ok").map((l) => l[1]);
  const listOps = okList.filter((c) => c.lp).sort((x, y) => y.i - x.i);
  for (const c of okList.filter((c) => c.k === "db")) {
    const p = get(exp, c.fp.slice(0, -1));
    p[c.fp[c.fp.length - 1]] = c.novo.join("\n");
  }
  for (const c of listOps) {
    const lst = get(exp, c.lp);
    if (c.del) lst.splice(c.i - 1, c.n + 1);
    else if (c.k === "msg" || c.k === "scroll") {
      const code = c.k === "msg" ? 401 : 405,
        ind = lst[c.i + c.n - 1].indent;
      lst.splice(
        c.i,
        c.n,
        ...c.novo.map((l, k) =>
          k < c.n
            ? Object.assign({}, lst[c.i + k], { parameters: [l] })
            : { code, indent: ind, parameters: [l] },
        ),
      );
    } else if (c.k === "choice") {
      const cmd = lst[c.i];
      const orig = cmd.parameters[0].slice();
      cmd.parameters[0] = c.novo.slice();
      for (let x = c.i + 1; x < lst.length; x++) {
        const y = lst[x];
        if (y.code === 404 && y.indent === cmd.indent) break;
        if (
          y.code === 402 &&
          y.indent === cmd.indent &&
          orig[y.parameters[0]] === y.parameters[1] &&
          c.novo[y.parameters[0]] !== orig[y.parameters[0]]
        )
          y.parameters[1] = c.novo[y.parameters[0]];
      }
    } else if (c.k === "gab" || c.k === "help")
      lst[c.i].parameters[0] = c._pre + c._txt;
    else lst[c.i].parameters[1] = c.novo.join("\n");
  }
  if (JSON.stringify(exp) !== JSON.stringify(check))
    throw new Error("verificação falhou: o resultado não bate com o esperado");
  return { out, log };
}

const dupSkip = [];
{
  const seen = new Map();
  for (const c of corr) {
    const o = seen.get(c.id);
    if (!o) seen.set(c.id, c);
    else {
      const keep = c.del ? c : o,
        drop = c.del ? o : c;
      seen.set(c.id, keep);
      dupSkip.push(drop);
    }
  }
  corr.splice(0, corr.length, ...seen.values());
}
for (const d of dupSkip)
  console.log(
    "Aviso: " +
      d.id +
      " aparece duas vezes (excluir e editar); fica a exclusão.",
  );
for (const c of corr)
  if (
    !c.del &&
    c.k === "msg" &&
    Array.isArray(c.novo) &&
    !c.novo.some((l) => String(l).trim())
  ) {
    c.del = true;
    console.log("Aviso: " + c.id + " ficou vazio; o balão será excluído.");
  }
const byFile = new Map();
for (const c of corr) {
  if (c.del) c.novo = [];
  if (!byFile.has(c.f)) byFile.set(c.f, []);
  byFile.get(c.f).push(c);
}
const plans = [];
for (const [name, dir] of TARGETS) {
  if (!fs.existsSync(dir)) {
    console.log(`[${name}] pasta não encontrada, ignorando: ${dir}`);
    continue;
  }
  for (const [f, list] of byFile) {
    const p = path.join(dir, f);
    if (!fs.existsSync(p)) {
      console.log(`[${name}] ${f} não existe, ignorando`);
      continue;
    }
    const raw = fs.readFileSync(p, "utf8");
    try {
      const r = planFile(raw, list);
      plans.push({ name, dir, f, p, raw, ...r });
    } catch (e) {
      console.log(
        `[${name}] ${f}: ERRO — ${e.message}. Nada será gravado neste arquivo.`,
      );
    }
  }
}
let nOk = 0,
  nSkip = 0;
const lines = [];
for (const pl of plans)
  for (const [st, c, why] of pl.log) {
    if (st === "ok") {
      nOk++;
      lines.push(
        c.del
          ? `[${pl.name}] ${c.id}\n   EXCLUIR BALÃO: ${c.original.join(" / ")}`
          : `[${pl.name}] ${c.id}\n   antes: ${c.original.join(" / ")}\n   depois: ${c.novo.join(" / ")}`,
      );
    } else {
      nSkip++;
      lines.push(`[${pl.name}] PULADO ${c.id}: ${why}`);
    }
  }
console.log(lines.join("\n"));
console.log(
  `\nCorreções a aplicar: ${nOk}  ·  puladas: ${nSkip}  ·  arquivos alterados: ${plans.filter((p) => p.out !== p.raw).length}`,
);
const changed = plans.filter((p) => p.out !== p.raw);
if (!changed.length || flag("--simular")) {
  console.log(
    flag("--simular") ? "Simulação: nada foi gravado." : "Nada para gravar.",
  );
  process.exit(0);
}

function go() {
  const stamp = new Date().toISOString().replace(/[:T]/g, "-").slice(0, 19);
  const bdir = path.join(HERE, "backups", stamp);
  for (const pl of changed) {
    const b = path.join(bdir, pl.name);
    fs.mkdirSync(b, { recursive: true });
    fs.writeFileSync(path.join(b, pl.f), pl.raw);
    fs.writeFileSync(pl.p, pl.out);
  }
  fs.writeFileSync(
    path.join(bdir, "relatorio.txt"),
    "﻿" +
      lines.join("\n") +
      `\n\nAplicadas: ${nOk} · Puladas: ${nSkip}\nArquivo de origem: ${path.resolve(file)}\n`,
  );
  console.log(
    `\nPronto. Backup dos arquivos anteriores e relatório em:\n  ${bdir}\nRode o gerar-revisao.bat de novo para atualizar a página de revisão.`,
  );
}
if (flag("--sim")) go();
else {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  rl.question("\nGravar essas alterações? (s/n) ", (a) => {
    rl.close();
    if (/^s/i.test(a.trim())) go();
    else console.log("Cancelado. Nada foi gravado.");
  });
}
