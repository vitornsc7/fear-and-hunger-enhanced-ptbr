// Extrai todos os textos visíveis do jogo (www/data) e gera revisao.html para revisão manual.
// Uso: node extrair.js [pasta www do jogo] [pasta data em inglês (opcional)]
// Sem argumentos: usa o jogo instalado (4 pastas acima) e o backup original em inglês.
const fs = require('fs'), path = require('path');

const HERE = __dirname;
const WWW = path.resolve(process.argv[2] || path.join(HERE, '../../../../www'));
const EN_DEFAULT = path.join(HERE, '../../../_BACKUP original (antes do PTBR+Widescreen)/www/data');
const EN = process.argv[3] ? path.resolve(process.argv[3]) : (fs.existsSync(EN_DEFAULT) ? EN_DEFAULT : null);
const DATA = path.join(WWW, 'data');
if (!fs.existsSync(DATA)) { console.error('Pasta de dados não encontrada: ' + DATA); process.exit(1); }

const load = (dir, f) => { try { return JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (e) { return null; } };
const get = (o, p) => p.reduce((a, k) => (a == null ? undefined : a[k]), o);

const entries = [];
let seq = 0;
function add(e) { e.ord = seq++; entries.push(e); }

// ---------- Listas de comandos de evento ----------
// Blocos: 101+401* (mensagem), 105+405* (rolagem), 102 (escolhas), 320/324/325 (nome/apelido/perfil)
function blocks(list) {
  const out = [];
  if (!Array.isArray(list)) return out;
  for (let i = 0; i < list.length; i++) {
    const c = list[i];
    if (!c) continue;
    if (c.code === 101 || c.code === 105) {
      const lineCode = c.code === 101 ? 401 : 405;
      let j = i + 1; const lines = [];
      while (j < list.length && list[j] && list[j].code === lineCode) { lines.push(String(list[j].parameters[0] ?? '')); j++; }
      out.push({ kind: c.code === 101 ? 'msg' : 'scroll', i: i + 1, n: lines.length, lines, head: c.parameters, indent: c.indent });
      i = j - 1;
    } else if (c.code === 102) {
      out.push({ kind: 'choice', i, n: 1, lines: (c.parameters[0] || []).map(String), indent: c.indent });
    } else if (c.code === 320 || c.code === 324 || c.code === 325) {
      out.push({ kind: { 320: 'actorname', 324: 'nickname', 325: 'profile' }[c.code], i, n: 1, lines: String(c.parameters[1] ?? '').split('\n'), actor: c.parameters[0] });
    }
  }
  return out;
}

function addList(file, listPath, ctx, enRoot) {
  const ptList = get(load.cache[file], listPath);
  const enList = enRoot ? get(enRoot, listPath) : null;
  const pb = blocks(ptList), eb = blocks(enList);
  const grpKey = file + ':' + listPath.join('.');
  if (enList) enConv[grpKey] = eb.filter(b => b.lines.some(l => /\S/.test(l))).map(b => [b.kind, b.lines, b.head && b.head[0] ? b.head[0] + ' #' + b.head[1] : '']);
  const ordByKind = {};
  for (const b of pb) {
    const k = b.kind; ordByKind[k] = (ordByKind[k] || 0);
    const enB = eb.filter(x => x.kind === k)[ordByKind[k]];
    ordByKind[k]++;
    if (!b.lines.some(l => /\S/.test(l))) continue;
    const e = {
      id: file + ':' + listPath.join('.') + ':' + b.i,
      f: file, k, lp: listPath, i: b.i, n: b.n, pt: b.lines, en: enB ? enB.lines : null,
      grp: file + ':' + listPath.join('.'), ctx: Object.assign({}, ctx)
    };
    if (k === 'msg' && b.head) { e.ctx.face = b.head[0] ? b.head[0] + ' #' + b.head[1] : ''; e.ctx.hasFace = !!b.head[0]; }
    if (b.actor) e.ctx.actor = b.actor;
    add(e);
  }
}
load.cache = {};
const enConv = {};

const files = fs.readdirSync(DATA).filter(f => f.endsWith('.json'));
for (const f of files) load.cache[f] = load(DATA, f);
const enCache = {};
const enOf = f => { if (!EN) return null; if (!(f in enCache)) enCache[f] = load(EN, f); return enCache[f]; };

const mapInfos = load.cache['MapInfos.json'] || [];

// Mapas
for (const f of files.filter(f => /^Map\d+\.json$/.test(f)).sort()) {
  const m = load.cache[f]; if (!m) continue;
  const id = parseInt(f.slice(3)); const info = mapInfos[id];
  const mapName = (info ? info.name : '') + (m.displayName ? ' — ' + m.displayName : '');
  const en = enOf(f);
  if (m.displayName) add({ id: f + ':displayName', f, k: 'db', fp: ['displayName'], pt: [m.displayName], en: en && en.displayName != null ? [en.displayName] : null, grp: f + ':nome', ctx: { map: mapName, field: 'Nome exibido do mapa' } });
  (m.events || []).forEach((ev, ei) => {
    if (!ev) return;
    ev.pages.forEach((pg, pi) => addList(f, ['events', ei, 'pages', pi, 'list'], { map: mapName, ev: ev.id, evName: ev.name, page: pi + 1, x: ev.x, y: ev.y }, en));
  });
}
// Eventos comuns
{
  const f = 'CommonEvents.json', ce = load.cache[f] || [], en = enOf(f);
  ce.forEach((c, ci) => { if (c) addList(f, [ci, 'list'], { map: 'Evento comum', ev: c.id, evName: c.name }, en); });
}
// Tropas (eventos de batalha)
{
  const f = 'Troops.json', tr = load.cache[f] || [], en = enOf(f);
  tr.forEach((t, ti) => { if (t) t.pages.forEach((pg, pi) => addList(f, [ti, 'pages', pi, 'list'], { map: 'Tropa (batalha)', ev: t.id, evName: t.name, page: pi + 1 }, en)); });
}

// ---------- Banco de dados ----------
const DB = {
  'Actors.json': ['name', 'nickname', 'profile'],
  'Classes.json': ['name'],
  'Skills.json': ['name', 'description', 'message1', 'message2'],
  'Items.json': ['name', 'description'],
  'Weapons.json': ['name', 'description'],
  'Armors.json': ['name', 'description'],
  'Enemies.json': ['name'],
  'States.json': ['name', 'message1', 'message2', 'message3', 'message4'],
};
const FIELD_PT = { name: 'Nome', nickname: 'Apelido', profile: 'Perfil', description: 'Descrição', message1: 'Mensagem 1', message2: 'Mensagem 2', message3: 'Mensagem 3', message4: 'Mensagem 4' };
for (const [f, fields] of Object.entries(DB)) {
  const arr = load.cache[f]; if (!arr) continue; const en = enOf(f);
  arr.forEach((o, idx) => {
    if (!o) return;
    for (const fld of fields) {
      const v = o[fld]; if (typeof v !== 'string' || !/\S/.test(v)) continue;
      const ev = en && en[idx] ? en[idx][fld] : null;
      add({ id: f + ':' + idx + '.' + fld, f, k: 'db', fp: [idx, fld], pt: v.split('\n'), en: typeof ev === 'string' ? ev.split('\n') : null, grp: f + ':' + idx, ctx: { map: f.replace('.json', ''), ev: o.id, evName: o.name, field: FIELD_PT[fld] || fld } });
    }
  });
}
// Sistema
{
  const f = 'System.json', s = load.cache[f], en = enOf(f);
  if (s) {
    const push = (fp, label) => { const v = get(s, fp); if (typeof v !== 'string' || !/\S/.test(v)) return; const ev = en ? get(en, fp) : null; add({ id: f + ':' + fp.join('.'), f, k: 'db', fp, pt: v.split('\n'), en: typeof ev === 'string' ? ev.split('\n') : null, grp: f + ':' + fp.slice(0, -1).join('.'), ctx: { map: 'Sistema', field: label } }); };
    push(['gameTitle'], 'Título do jogo'); push(['currencyUnit'], 'Moeda');
    for (const t of ['elements', 'skillTypes', 'weaponTypes', 'armorTypes', 'equipTypes']) (s[t] || []).forEach((_, i) => push([t, i], t + ' #' + i));
    for (const t of ['basic', 'commands', 'params']) (s.terms[t] || []).forEach((_, i) => push(['terms', t, i], 'Termo ' + t + ' #' + i));
    for (const k of Object.keys(s.terms.messages || {})) push(['terms', 'messages', k], 'Mensagem ' + k);
  }
}

// Nomes dos atores para pré-visualizar \N[n]
const actors = (load.cache['Actors.json'] || []).map(a => (a ? a.name : ''));

// deduplica os textos para o arquivo ficar menor
const TX = [], txIdx = new Map();
const tx = lines => { if (!lines) return null; const k = JSON.stringify(lines); if (!txIdx.has(k)) { txIdx.set(k, TX.length); TX.push(lines); } return txIdx.get(k); };
const packed = entries.map(e => Object.assign({}, e, { pt: tx(e.pt), en: tx(e.en) }));
const enPacked = {}; for (const [g, bl] of Object.entries(enConv)) enPacked[g] = bl.map(([k, l, f]) => [k, tx(l), f]);
const data = { geradoEm: new Date().toISOString(), www: WWW, temIngles: !!EN, actors, TX, entries: packed, enConv: enPacked };
const tpl = fs.readFileSync(path.join(HERE, 'modelo.html'), 'utf8');
const font = fs.existsSync(path.join(WWW, 'fonts/Eczar-Regular.ttf')) ? fs.readFileSync(path.join(WWW, 'fonts/Eczar-Regular.ttf')).toString('base64') : '';
const json = JSON.stringify(data).replace(/</g, '\\u003c');
const html = tpl.replace('/*__DADOS__*/null', () => json).split('__FONTE_BASE64__').join(font);
const out = path.join(HERE, 'revisao.html');
fs.writeFileSync(out, html);
const byKind = {}; entries.forEach(e => byKind[e.k] = (byKind[e.k] || 0) + 1);
console.log('Textos extraídos:', entries.length, byKind);
console.log('Com original em inglês:', entries.filter(e => e.en).length, EN ? '' : '(pasta em inglês não encontrada)');
console.log('Gerado:', out);
