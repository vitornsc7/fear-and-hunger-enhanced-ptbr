// Aplica no patch PT-BR as correções do "Fear & Hunger Bug Fix Mod" (Frapollo94) que não mexem em texto.
//
// Uso:  node aplicar.js            (simula e escreve relatorio.txt)
//       node aplicar.js --com-mapas (inclui as correções de mapa independentes; NÃO usado no patch)
//       node aplicar.js --gravar   (grava no jogo instalado e no pacote, com backup em backups/<data>/)
//
// Precisa de duas pastas ao lado do repositório (em patches/):
//   _BACKUP original (antes do PTBR+Widescreen)/www   -> o jogo original, em inglês
//   _MOD BugFix Frapollo (limpo)/www                  -> só os arquivos que o mod alterou
//
// Como funciona: compara original -> mod e leva só a diferença para os nossos arquivos traduzidos.
//  - Código: rpg_core.js (tela travando), Galv_ExAgiTurn v1.1, YEP_AutoPassiveStates (+ entrada no plugins.js).
//  - Banco de dados (itens, armaduras, armas, habilidades, estados, inimigos): campo a campo; um campo
//    só muda se o nosso ainda for igual ao original (nomes e descrições traduzidos ficam como estão).
//  - Mapas: evento a evento. Um evento só recebe a correção se nenhuma parte da mudança envolver texto
//    (mensagens, escolhas, gab, comentários, scripts). O texto traduzido do evento é mantido. Eventos com
//    texto novo ou alterado ficam de fora e vão para o relatório (precisariam de tradução).
//  - Eventos comuns e tropas (batalhas) NÃO são aplicados aqui.
//
// É seguro rodar mais de uma vez: o que já está aplicado não muda de novo.
const fs = require('fs'), path = require('path');

const RAIZ = path.resolve(__dirname, '..', '..');
const PATCHES = path.resolve(RAIZ, '..');
const JOGO = path.resolve(PATCHES, '..', 'www');
const PACOTE = path.join(RAIZ, 'www');
const ORIG = path.join(PATCHES, '_BACKUP original (antes do PTBR+Widescreen)', 'www');
const MOD = path.join(PATCHES, '_MOD BugFix Frapollo (limpo)', 'www');
const gravar = process.argv.includes('--gravar');
const semMapas = !process.argv.includes('--com-mapas'); // padrão: só código e banco de dados (decisão: mapas ficam de fora)
const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 12);

const enc = o => JSON.stringify(o).replace(/[\u007f-￿]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')).replace(/\//g, '\\/');
const S = JSON.stringify;
const J = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const log = [];
const P = s => log.push(s);

// ---------------------------------------------------------------- comandos de evento
const TEXTO = new Set([101, 401, 102, 402, 403, 105, 405, 108, 408, 320, 324, 325, 355, 655]);
const ehTexto = c => TEXTO.has(c.code) || (c.code === 356 && /^(GabText|choice_text)/i.test(c.parameters[0] || ''));
const CONT = { 101: 401, 105: 405, 108: 408, 355: 655 };

// agrupa a lista em unidades (mensagem = 101 + seus 401 etc.)
function unidades(list) {
  const u = [];
  for (let i = 0; i < list.length; i++) {
    const c = list[i], g = [c], k = CONT[c.code];
    if (k) while (i + 1 < list.length && list[i + 1].code === k) g.push(list[++i]);
    u.push(g);
  }
  return u;
}
const uTexto = g => g.some(ehTexto);
const uConteudo = g => S(g.map(c => [c.code, c.indent, c.parameters]));
// chave que ignora o texto: serve para alinhar o original com o nosso arquivo traduzido
function uEsqueleto(g) {
  const c = g[0];
  if (c.code === 231 || c.code === 232) { const p = c.parameters.slice(); p[4] = p[5] = 'pos'; return S([c.code, c.indent, p]); } // posições ajustadas pelo widescreen
  if (!uTexto(g)) return uConteudo(g);
  if (c.code === 102) return S([102, c.indent, c.parameters.slice(1)]);
  if (c.code === 402) return S([402, c.indent, c.parameters[0]]);
  if (c.code === 356) return S([356, c.indent, (c.parameters[0] || '').split(' ')[0]]);
  return S([c.code, c.indent]);
}

// LCS genérico: devolve pares [i,j] casados
function lcs(A, B) {
  const n = A.length, m = B.length;
  if (n * m > 25e6) return null;
  const d = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
    d[i][j] = A[i] === B[j] ? d[i + 1][j + 1] + 1 : Math.max(d[i + 1][j], d[i][j + 1]);
  const pares = []; let i = 0, j = 0;
  while (i < n && j < m) {
    if (A[i] === B[j]) { pares.push([i, j]); i++; j++; }
    else if (d[i + 1][j] >= d[i][j + 1]) i++; else j++;
  }
  return pares;
}

// trechos alterados original -> mod: [{i1,i2,j1,j2}]
function trechos(uo, um) {
  const pares = lcs(uo.map(uConteudo), um.map(uConteudo));
  if (!pares) return null;
  const t = []; let i = 0, j = 0;
  for (const [a, b] of [...pares, [uo.length, um.length]]) {
    if (a > i || b > j) t.push({ i1: i, i2: a, j1: j, j2: b });
    i = a + 1; j = b + 1;
  }
  return t;
}

// alinha a lista original com a nossa (traduzida), ignorando o texto
const semIndent = g => S(g.map(c => [c.code, c.parameters]));
function alinhar(lo, ln) {
  const uo = unidades(lo), un = unidades(ln);
  const pares = lcs(uo.map(uEsqueleto), un.map(uEsqueleto));
  if (!pares) return { erro: 'lista grande demais' };
  const mapa = new Array(uo.length).fill(-1), casadosN = new Set();
  for (const [a, b] of pares) { mapa[a] = b; casadosN.add(b); }
  let estrutura = true;
  for (let x = 0; x < uo.length; x++) if (mapa[x] < 0 && !uTexto(uo[x])) estrutura = false;
  for (let y = 0; y < un.length; y++) if (!casadosN.has(y) && !uTexto(un[y])) estrutura = false;
  return { uo, un, mapa, casadosN, estrutura };
}
// registra a tradução de cada unidade de texto do original que corresponde a exatamente uma unidade nossa
function registraTraducoes(al, dic) {
  if (al.erro || !al.estrutura) return;
  al.uo.forEach((g, x) => {
    const y = al.mapa[x];
    if (y < 0 || semIndent(g) === semIndent(al.un[y])) return; // só o que a gente mudou (texto, posição de imagem)
    if (y + 1 < al.un.length && !al.casadosN.has(y + 1) && uTexto(al.un[y + 1])) return; // balão dividido: ambíguo
    dic.set(semIndent(g), al.un[y]);
  });
}
// aplica numa página a diferença original->mod. Devolve {list, reaproveitados} ou {erro}
function mesclaPagina(lo, lm, ln, dic) {
  const um = unidades(lm);
  const al = alinhar(lo, ln);
  if (al.erro) return al;
  const { uo, un, mapa } = al;
  const t = trechos(uo, um);
  if (!t) return { erro: 'lista grande demais' };
  if (!t.length) return { list: ln, reaproveitados: 0 };
  let reap = 0;
  const trad = []; // por trecho: unidades a inserir (texto já traduzido)
  for (const h of t) {
    const novos = [];
    for (let x = h.j1; x < h.j2; x++) {
      const g = um[x];
      const tr = dic.get(semIndent(g));
      if (!tr) { if (uTexto(g)) return { erro: 'texto' }; novos.push(g); continue; }
      novos.push(tr.map((c, k) => Object.assign(JSON.parse(S(c)), { indent: g[Math.min(k, g.length - 1)].indent })));
      if (uTexto(g)) reap++;
    }
    trad.push(novos);
  }
  if (!al.estrutura) return { erro: 'estrutura do nosso arquivo difere do original' };
  const res = un.slice();
  for (let k = t.length - 1; k >= 0; k--) {
    const h = t[k];
    let ini, fim;
    if (h.i2 > h.i1) {
      ini = mapa[h.i1]; fim = mapa[h.i2 - 1] + 1;
      if (ini < 0 || fim - ini !== h.i2 - h.i1) return { erro: 'trecho não contínuo no nosso arquivo' };
    } else {
      ini = fim = h.i1 < uo.length ? mapa[h.i1] : un.length;
      if (ini < 0) return { erro: 'posição de inserção incerta' };
    }
    res.splice(ini, fim - ini, ...trad[k]);
  }
  const final = res.flat();
  // conferência: o resultado tem que ter exatamente a estrutura do mod (só o texto pode diferir)
  const conf = alinhar(lm, final);
  if (conf.erro || !conf.estrutura) return { erro: "conferência falhou (estrutura final difere do mod)" };
  return { list: final, reaproveitados: reap };
}

// ---------------------------------------------------------------- campos genéricos
// leva para "nosso" os campos que mudaram de o->m, se o nosso ainda for igual ao original
function campos(o, m, n, rotulo, pular = [], saida = null) {
  const P = s => (saida ? saida.push(s) : log.push(s));
  let k = 0;
  for (const f of new Set([...Object.keys(o), ...Object.keys(m)])) {
    if (pular.includes(f) || S(o[f]) === S(m[f])) continue;
    if (S(n[f]) === S(m[f])) continue;               // já aplicado
    if (S(n[f]) !== S(o[f])) { P(`  [mantido] ${rotulo}.${f}: nosso arquivo já é diferente do original (tradução?)`); continue; }
    n[f] = JSON.parse(S(m[f])); k++;
    P(`  ${rotulo}.${f}: ${S(o[f]).slice(0, 140)} => ${S(m[f]).slice(0, 140)}`);
  }
  return k;
}

// ---------------------------------------------------------------- banco de dados
const NOMES_PT = { 106: 'Regeneração de HP', 107: 'Regeneração de MP' }; // estados passivos novos (internos)
function banco(arq, n) {
  const o = J(path.join(ORIG, 'data', arq)), m = J(path.join(MOD, 'data', arq));
  let k = 0;
  for (let i = 1; i < m.length; i++) {
    if (S(o[i]) === S(m[i])) continue;
    if (!o[i] || !n[i]) { P(`  [pulado] ${arq} #${i}: registro novo/ausente`); continue; }
    k += campos(o[i], m[i], n[i], `${arq.replace('.json', '')} #${i} "${m[i].name}"`, ['name']);
    if (o[i].name !== m[i].name) {
      if (arq === 'States.json' && NOMES_PT[i]) { if (n[i].name !== NOMES_PT[i]) { n[i].name = NOMES_PT[i]; k++; P(`  States #${i}.name: "" => "${NOMES_PT[i]}"`); } }
      else P(`  [mantido] ${arq} #${i}.name (texto)`);
    }
  }
  return k;
}

// ---------------------------------------------------------------- mapas
const foraDeTexto = []; // eventos que precisariam de tradução
const CAND = [];        // eventos de mapa prontos para aplicar (passam pela checagem de dependências)
const NAO_APLICADO = new Set();
const chave = (arq, i) => arq.slice(0, 6) + ' EV' + i;

// ---------------------------------------------------------------- dependências
// switches (S), variáveis (V) e eventos comuns (C) que um evento usa
function refs(list, out) {
  for (const c of list) {
    const p = c.parameters;
    if (c.code === 111) { if (p[0] === 0) out.add('S' + p[1]); if (p[0] === 1) out.add('V' + p[1]); }
    if (c.code === 121) for (let i = p[0]; i <= p[1] && i - p[0] < 50; i++) out.add('S' + i);
    if (c.code === 122) for (let i = p[0]; i <= p[1] && i - p[0] < 50; i++) out.add('V' + i);
    if (c.code === 117) out.add('C' + p[0]);
  }
}
function refsPaginas(pages, out) {
  for (const pg of pages) {
    refs(pg.list, out);
    const k = pg.conditions;
    if (k) { if (k.switch1Valid) out.add('S' + k.switch1Id); if (k.switch2Valid) out.add('S' + k.switch2Id); if (k.variableValid) out.add('V' + k.variableId); }
  }
}
// onde cada id aparece (mapas, eventos comuns, tropas)
function indice(base) {
  const idx = {}, add = (id, w) => (idx[id] = idx[id] || new Set()).add(w);
  for (const f of fs.readdirSync(path.join(base, 'data')).filter(f => f.endsWith('.json'))) {
    if (!/^Map\d|^CommonEvents|^Troops/.test(f)) continue;
    const d = J(path.join(base, 'data', f));
    if (/^Map\d/.test(f)) d.events.forEach(e => { if (!e) return; const s = new Set(); refsPaginas(e.pages, s); s.forEach(id => add(id, chave(f, e.id))); });
    else if (f === 'CommonEvents.json') d.forEach(e => { if (!e) return; const s = new Set(); refs(e.list, s); if (e.trigger) s.add('S' + e.switchId); s.forEach(id => add(id, 'evento comum ' + e.id)); });
    else d.forEach(e => { if (!e) return; const s = new Set(); refsPaginas(e.pages, s); s.forEach(id => add(id, 'tropa ' + e.id)); });
  }
  return idx;
}
// ids mexidos pela mudança original->mod de uma lista (só os comandos alterados)
function refsDaMudanca(lo, lm, out) {
  const uo = unidades(lo), um = unidades(lm), t = trechos(uo, um);
  if (!t) { refs(lo, out); refs(lm, out); return; }
  for (const h of t) { refs(uo.slice(h.i1, h.i2).flat(), out); refs(um.slice(h.j1, h.j2).flat(), out); }
}
function refsMudancaPaginas(po, pm, out) {
  const n = Math.max(po.length, pm.length);
  for (let p = 0; p < n; p++) {
    const a = po[p], b = pm[p];
    if (S(a) === S(b)) continue;
    if (!a || !b) { refsPaginas([a || b], out); continue; }
    refsDaMudanca(a.list, b.list, out);
    if (S(a.conditions) !== S(b.conditions)) refsPaginas([{ list: [], conditions: a.conditions }, { list: [], conditions: b.conditions }], out);
  }
}
// onde o mod mexe em cada id, nas partes que NÃO aplicamos (eventos comuns e tropas)
function mexidosNaoAplicados() {
  const idx = {}, add = (id, w) => (idx[id] = idx[id] || new Set()).add(w);
  const co = J(path.join(ORIG, 'data', 'CommonEvents.json')), cm = J(path.join(MOD, 'data', 'CommonEvents.json'));
  cm.forEach((e, i) => { if (!e || S(e) === S(co[i])) return; const s = new Set(); refsDaMudanca(co[i] ? co[i].list : [], e.list, s); s.forEach(id => add(id, 'evento comum ' + i)); });
  const to = J(path.join(ORIG, 'data', 'Troops.json')), tm = J(path.join(MOD, 'data', 'Troops.json'));
  tm.forEach((e, i) => { if (!e || S(e) === S(to[i])) return; const s = new Set(); refsMudancaPaginas(to[i] ? to[i].pages : [], e.pages, s); s.forEach(id => add(id, 'tropa ' + i)); });
  return idx;
}
// tira os eventos que usam um switch/variável novo do mod que também aparece numa parte não aplicada
function resolveDependencias() {
  const io = indice(ORIG), im = indice(MOD);
  const aplicados = new Set(CAND.map(c => chave(c.arq, c.i)));
  const usa = new Map();
  for (const c of CAND) {
    if (!c.valor) continue;
    const s = new Set(); refsPaginas(c.valor.pages, s);
    usa.set(c, [...s].filter(id => !io[id]));
  }
  const motivo = new Map();
  // 1) a mudança do evento mexe num id que o mod também mexe num evento comum/tropa não aplicado
  const mx = mexidosNaoAplicados();
  for (const c of CAND) {
    const k = chave(c.arq, c.i);
    const s = new Set(); refsMudancaPaginas(c.orig ? c.orig.pages : [], c.mod ? c.mod.pages : [], s);
    for (const id of s) if (mx[id]) { aplicados.delete(k); motivo.set(c, `a correção mexe em ${id}, que o mod também alterou em: ${[...mx[id]].slice(0, 6).join(', ')}`); break; }
  }
  // 2) ids novos usados em partes não aplicadas (em cascata)
  for (let mudou = true; mudou;) {
    mudou = false;
    for (const c of CAND) {
      const k = chave(c.arq, c.i);
      if (!aplicados.has(k) || !usa.has(c)) continue;
      for (const id of usa.get(c)) {
        const fora = [...(im[id] || [])].filter(w => w !== k && !aplicados.has(w));
        if (fora.length) { aplicados.delete(k); motivo.set(c, `${id} também é usado em: ${fora.slice(0, 6).join(', ')}${fora.length > 6 ? '…' : ''}`); mudou = true; break; }
      }
    }
  }
  return { aplicados, motivo };
}
function mapa(arq, n) {
  const o = J(path.join(ORIG, 'data', arq)), m = J(path.join(MOD, 'data', arq));
  let k = 0;
  k += campos(o, m, n, arq, ['events', 'data']);
  if (S(o.data) !== S(m.data)) {
    let t = 0, c = 0;
    for (let i = 0; i < m.data.length; i++) if (o.data[i] !== m.data[i]) {
      if (n.data[i] === m.data[i]) continue;
      if (n.data[i] !== o.data[i]) { c++; continue; }
      n.data[i] = m.data[i]; t++;
    }
    if (t) P(`  ${arq}: ${t} tiles alterados`); if (c) P(`  [mantido] ${arq}: ${c} tiles já diferentes do original`);
    k += t;
  }
  const max = Math.max(o.events.length, m.events.length);
  const novosPulados = [];
  const remocoes = [];
  for (let i = 1; i < max; i++) {
    const eo = o.events[i] || null, em = m.events[i] || null, en = n.events[i] || null;
    if (S(eo) === S(em)) continue;
    const nome = `${arq.replace('.json', '')} EV${i} "${(em || eo).name}"`;
    if (!eo) { // evento novo
      if (en) { if (S(en) !== S(em)) P(`  [pulado] ${nome}: posição já ocupada no nosso arquivo`); continue; }
      if (em.pages.some(p => p.list.some(ehTexto))) { foraDeTexto.push(`${nome} (evento novo com texto)`); novosPulados.push(em.name); NAO_APLICADO.add(chave(arq, i)); continue; }
      CAND.push({ arq, i, nome, orig: null, mod: em, valor: JSON.parse(S(em)), linhas: [`  ${nome}: evento novo adicionado em (${em.x},${em.y})`] });
      continue;
    }
    if (!en) continue; // já removido
    if (!em) { remocoes.push([i, nome, eo.name]); continue; }
    // evento alterado: tudo ou nada
    const novo = JSON.parse(S(en)), msgs = [], logEv = [];
    let erro = null, reap = 0;
    campos(eo, em, novo, nome, ['pages'], logEv); // x, y, nome interno...
    if (eo.pages.length !== en.pages.length) erro = 'número de páginas difere do original';
    const dic = new Map();
    if (!erro) eo.pages.forEach((po, p) => registraTraducoes(alinhar(po.list, en.pages[p].list), dic));
    const np = Math.max(eo.pages.length, em.pages.length), remover = [];
    for (let p = 0; p < np && !erro; p++) {
      const po = eo.pages[p], pm = em.pages[p];
      if (S(po) === S(pm)) continue;
      if (!pm) { remover.push(p); msgs.push(`pág. ${p + 1} removida`); continue; }
      if (!po) {
        const r = mesclaPagina([], pm.list, [], dic);
        if (r.erro) { erro = r.erro; break; }
        novo.pages[p] = Object.assign(JSON.parse(S(pm)), { list: JSON.parse(S(r.list)) }); reap += r.reaproveitados;
        msgs.push(`pág. ${p + 1} nova`); continue;
      }
      const r = mesclaPagina(po.list, pm.list, novo.pages[p].list, dic);
      if (r.erro) { erro = r.erro; break; }
      reap += r.reaproveitados;
      const pn = novo.pages[p], antes = S(pn.list);
      pn.list = JSON.parse(S(r.list));
      for (const f of Object.keys(pm)) if (f !== 'list' && S(po[f]) !== S(pm[f])) {
        if (S(pn[f]) === S(po[f])) { pn[f] = JSON.parse(S(pm[f])); if (!msgs.includes(`pág. ${p + 1}`)) msgs.push(`pág. ${p + 1}`); }
        else if (S(pn[f]) !== S(pm[f])) { erro = `pág. ${p + 1}.${f} difere do original`; break; }
      }
      if (antes !== S(pn.list) && !msgs.includes(`pág. ${p + 1}`)) msgs.push(`pág. ${p + 1}`);
    }
    if (erro === 'texto') { foraDeTexto.push(nome); NAO_APLICADO.add(chave(arq, i)); continue; }
    if (erro) { P(`  [pulado] ${nome}: ${erro}`); NAO_APLICADO.add(chave(arq, i)); continue; }
    for (const p of remover.reverse()) novo.pages.splice(p, 1);
    if (S(novo) === S(en)) continue;
    CAND.push({ arq, i, nome, orig: eo, mod: em, valor: novo, linhas: [`  ${nome}: corrigido${msgs.length ? ' (' + msgs.join(', ') + ')' : ''}${reap ? ` [${reap} mensagem(ns) movida(s), tradução mantida]` : ''}`, ...logEv.map(l => '  ' + l)] });
  }
  for (const [i, nome, nm] of remocoes) {
    if (novosPulados.includes(nm)) { P(`  [pulado] ${nome}: remoção depende de um evento novo com texto`); continue; }
    CAND.push({ arq, i, nome, orig: null, mod: null, valor: null, linhas: [`  ${nome}: evento removido`] });
  }
  return k;
}

// ---------------------------------------------------------------- execução
const saidas = {}; // caminho relativo -> conteúdo (string ou Buffer)
const lerNosso = rel => fs.readFileSync(path.join(JOGO, rel), 'utf8');

for (const req of [ORIG, MOD]) if (!fs.existsSync(req)) { console.error('Pasta não encontrada: ' + req); process.exit(1); }

P('== CÓDIGO');
{
  const rel = 'js/rpg_core.js', a = lerNosso(rel);
  const velho = 'Graphics.render = function(stage) {\n    if (this._skipCount === 0) {';
  const novo = 'Graphics.render = function(stage) {\n    if (this._skipCount <= 0) {';
  const b = a.replace(/\r\n/g, '\n');
  if (b.includes(novo)) P('  rpg_core.js: já corrigido');
  else if (b.includes(velho)) { saidas[rel] = a.replace(/(Graphics\.render = function\(stage\) \{\r?\n    if \(this\._skipCount )=== 0\)/, '$1<= 0)'); P('  rpg_core.js: Graphics.render _skipCount === 0 -> <= 0 (tela que trava de vez)'); }
  else P('  [pulado] rpg_core.js: trecho não encontrado');
}
for (const nome of ['Galv_ExAgiTurn.js', 'YEP_AutoPassiveStates.js']) {
  const rel = 'js/plugins/' + nome, m = fs.readFileSync(path.join(MOD, rel));
  const atual = fs.existsSync(path.join(JOGO, rel)) ? fs.readFileSync(path.join(JOGO, rel)) : null;
  if (atual && atual.equals(m)) P(`  ${nome}: já instalado`);
  else { saidas[rel] = m; P(`  ${nome}: ${atual ? 'atualizado' : 'instalado'}`); }
}
{
  const rel = 'js/plugins.js', a = lerNosso(rel);
  if (a.includes('"name":"YEP_AutoPassiveStates"')) P('  plugins.js: YEP_AutoPassiveStates já registrado');
  else {
    const mt = fs.readFileSync(path.join(MOD, rel), 'utf8');
    const ent = mt.match(/\{"name":"YEP_AutoPassiveStates".*?\}\}/)[0];
    const galvM = mt.match(/\{"name":"Galv_ExAgiTurn".*?\}\}/)[0];
    let b = a.replace(/\}\s*\r?\n\];/, m0 => '},\n' + ent + '\n];');
    b = b.replace(/\{"name":"Galv_ExAgiTurn".*?\}\}/, () => galvM);
    if (b === a || !b.includes(ent)) throw new Error('plugins.js: não consegui inserir a entrada');
    saidas[rel] = b; P('  plugins.js: YEP_AutoPassiveStates registrado (depois do último plugin); descrição do Galv para v1.1');
  }
}

P('\n== BANCO DE DADOS');
for (const arq of ['Items.json', 'Armors.json', 'Weapons.json', 'Skills.json', 'States.json', 'Enemies.json']) {
  const rel = 'data/' + arq, n = JSON.parse(lerNosso(rel));
  if (banco(arq, n)) saidas[rel] = enc(n);
}

if (semMapas) P('\n== MAPAS: não aplicados (use --com-mapas para incluir)');
else {
P('\n== MAPAS');
const mapas = fs.readdirSync(path.join(MOD, 'data')).filter(f => /^Map\d+\.json$/.test(f)).sort();
const nossos = {}, baseAlterada = {};
for (const arq of mapas) {
  nossos[arq] = JSON.parse(lerNosso('data/' + arq));
  baseAlterada[arq] = mapa(arq, nossos[arq]) > 0; // propriedades do mapa e tiles
}
const { aplicados, motivo } = resolveDependencias();
const dep = [];
for (const c of CAND) {
  if (!aplicados.has(chave(c.arq, c.i))) { dep.push(`  ${c.nome}: ${motivo.get(c)}`); continue; }
  const n = nossos[c.arq];
  while (n.events.length <= c.i) n.events.push(null);
  n.events[c.i] = c.valor; baseAlterada[c.arq] = true;
  for (const l of c.linhas) P(l);
}
for (const arq of mapas) if (baseAlterada[arq]) saidas['data/' + arq] = enc(nossos[arq]);
P(`\n== EVENTOS DE MAPA NÃO APLICADOS PORQUE DEPENDEM DE EVENTOS COMUNS/TROPAS/EVENTOS NÃO APLICADOS (${dep.length})`);
for (const l of dep) P(l);

P(`\n== EVENTOS DE MAPA NÃO APLICADOS PORQUE ENVOLVEM TEXTO (${foraDeTexto.length})`);
for (const s of foraDeTexto) P('  ' + s);
}

// confere que todo JSON gerado é válido
for (const [rel, c] of Object.entries(saidas)) if (rel.endsWith('.json')) JSON.parse(c);

P(`\n${Object.keys(saidas).length} arquivo(s) a gravar.`);
fs.writeFileSync(path.join(__dirname, 'relatorio.txt'), log.join('\n') + '\n');
console.log(log.filter(l => !/^  \S.*: (corrigido|evento novo|evento removido)/.test(l) || log.length < 200).join('\n'));

if (!gravar) { console.log('\n(simulação: nada foi gravado. Rode com --gravar para aplicar. Detalhes em relatorio.txt)'); process.exit(0); }
const bk = path.join(__dirname, 'backups', stamp);
for (const [rel, c] of Object.entries(saidas)) {
  for (const [base, nomeBase] of [[JOGO, 'jogo'], [PACOTE, 'pacote']]) {
    const alvo = path.join(base, rel);
    if (fs.existsSync(alvo)) { const b = path.join(bk, nomeBase, rel); fs.mkdirSync(path.dirname(b), { recursive: true }); fs.copyFileSync(alvo, b); }
    fs.mkdirSync(path.dirname(alvo), { recursive: true });
    fs.writeFileSync(alvo, c);
  }
}
console.log(`\nGravado no jogo e no pacote. Backup em ${bk}`);
