// Gera (ou atualiza) dicionario.json: para cada palavra em inglês que o jogo aceita no Pergaminho vazio
// e no "Pergunte o que quiser", as formas em português que o jogador poderá digitar.
// Uso: node gerar-dicionario.js
// Não mexe no jogo. Se dicionario.json já existe, mantém o que você editou e só acrescenta o que faltar.
const C = require('./comum');
const { fs } = C;

const ce = C.ler(C.JOGO, 'CommonEvents.json');
const db = { 126: C.ler(C.JOGO, 'Items.json'), 127: C.ler(C.JOGO, 'Weapons.json'), 128: C.ler(C.JOGO, 'Armors.json'), 318: C.ler(C.JOGO, 'Skills.json') };
const TIPO = { 126: 'item', 127: 'arma', 128: 'armadura', 318: 'habilidade' };
const enEnemies = C.ler(C.INGLES, 'Enemies.json'), ptEnemies = C.ler(C.JOGO, 'Enemies.json');

const destaque = t => [...t.matchAll(/\\c\[2\]([^\\]*)\\c\[0\]/g)].map(m => m[1].trim());
const maiusc = s => s.normalize('NFC').toUpperCase().replace(/\s+/g, ' ').trim();

// grupo do dicionário de cada comparação
function grupoDe(c) {
  if (c.grupo !== 'verso3') return c.grupo;
  return c.evento === 86 ? 'ensinar' : 'dar';
}

// o que o ramo faz: recompensa (item/arma/armadura/habilidade) e o nome destacado na mensagem
function efeito(c) {
  const cmd = c.corpo.find(x => [126, 127, 128].includes(x.code) && x.parameters[1] === 0) || c.corpo.find(x => x.code === 318 && x.parameters[2] === 0);
  const id = cmd ? (cmd.code === 318 ? cmd.parameters[3] : cmd.parameters[0]) : null;
  const nomeDb = cmd && db[cmd.code][id] ? db[cmd.code][id].name.trim() : null;
  const msg = c.corpo.filter(x => x.code === 401).map(x => x.parameters[0]);
  const hl = msg.flatMap(destaque)[0] || null;
  return { assinatura: cmd ? cmd.code + ':' + id : 'msg:' + msg.join('|').slice(0, 200), tipo: cmd ? TIPO[cmd.code] : null, id, nomeDb, hl, msg: msg.slice(0, 3) };
}

const SUGESTAO = {
  verso1: { 'O LORD': ['O SENHOR', 'SENHOR'] },
  verso2: { GIVE: ['DE', 'DA', 'DAR', 'ME DE', 'CONCEDA'], TEACH: ['ENSINE', 'ENSINA', 'ENSINAR', 'ME ENSINE'] },
};

const anterior = fs.existsSync(C.DICIONARIO) ? JSON.parse(fs.readFileSync(C.DICIONARIO, 'utf8')) : {};
const out = {
  _leia: 'Edite só as listas "pt". Maiúsculas e acentos não importam: o jogo compara sem acento e em maiúsculas. ' +
    'Grupos: verso1 = 1ª palavra (O LORD), verso2 = 2ª (GIVE/TEACH), dar = 3ª palavra depois de GIVE, ensinar = 3ª depois de TEACH, perguntas = "Pergunte o que quiser" dos Novos deuses. ' +
    'Uma palavra em inglês sem "pt" continua funcionando só em inglês. "igual_a" = mesmo efeito de outra chave (não precisa de pt próprio). "revisar": true = gerado automaticamente, ainda não conferido.',
};
const vistos = {};
for (const c of C.comparacoes(ce)) {
  const g = grupoDe(c);
  out[g] = out[g] || {};
  vistos[g] = vistos[g] || new Map();
  if (out[g][c.chave]) continue;
  const ef = efeito(c);
  const ant = anterior[g] && anterior[g][c.chave];
  const e = { pt: [], revisar: true };
  const igual = [...vistos[g].entries()].find(([n, a]) => a === ef.assinatura && !ef.assinatura.startsWith('msg:'));
  // mesma palavra só mudando maiúsculas (comum em "perguntas"): aponta para a primeira
  const mesmaNorm = Object.keys(out[g]).find(k => C.norm(k) === C.norm(c.chave));
  if (mesmaNorm) e.igual_a = mesmaNorm;
  else if (igual) e.igual_a = igual[0];
  else if (SUGESTAO[g] && SUGESTAO[g][c.chave]) e.pt = SUGESTAO[g][c.chave];
  else if (g === 'perguntas') {
    const i = enEnemies.findIndex(x => x && C.norm(x.name) === C.norm(c.chave));
    if (i > 0 && ptEnemies[i] && C.norm(ptEnemies[i].name) !== C.norm(c.chave)) { e.pt = [maiusc(ptEnemies[i].name)]; e.obs = 'nome do inimigo ' + i + ' no Enemies.json'; }
    else e.obs = 'sem correspondência automática' + (i > 0 ? ' (o nome em português é igual ao inglês)' : '') + '; resposta começa com: ' + (c.corpo.filter(x => x.code === 401).map(x => x.parameters[0])[1] || '').slice(0, 70);
  } else {
    const formas = [ef.hl, ef.nomeDb].filter(Boolean).map(maiusc);
    e.pt = [...new Set(formas)].filter(f => C.norm(f) !== C.norm(c.chave));
    e.obs = (ef.tipo ? ef.tipo + ' ' + ef.id + (ef.nomeDb ? ' "' + ef.nomeDb + '"' : '') : 'sem recompensa') + (ef.hl ? ' · mensagem do jogo: "' + ef.hl + '"' : '');
  }
  if (ant) { if (ant.pt) e.pt = ant.pt; if ('revisar' in ant) e.revisar = ant.revisar; if (ant.igual_a !== undefined) e.igual_a = ant.igual_a; }
  if (!e.igual_a) delete e.igual_a;
  out[g][c.chave] = e;
  vistos[g].set(c.chave, ef.assinatura);
}
// mantém chaves que você acrescentou à mão e que não existem mais no jogo (o verificar avisa)
for (const g of Object.keys(anterior)) if (g[0] !== '_') for (const k of Object.keys(anterior[g])) if (!out[g] || !out[g][k]) { out[g] = out[g] || {}; out[g][k] = Object.assign({}, anterior[g][k], { obs: 'CHAVE NÃO ENCONTRADA NO JOGO' }); }

fs.writeFileSync(C.DICIONARIO, JSON.stringify(out, null, 2) + '\n');
for (const g of Object.keys(out)) if (g[0] !== '_') {
  const v = Object.values(out[g]);
  console.log(g.padEnd(10), v.length + ' chaves,', v.filter(x => x.pt.length).length + ' com português,', v.filter(x => x.igual_a).length + ' iguais a outra,', v.filter(x => !x.pt.length && !x.igual_a).length + ' sem português');
}
console.log('Gravado:', C.DICIONARIO);
