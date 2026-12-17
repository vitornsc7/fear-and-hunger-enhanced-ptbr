// Deixa o dicionário, o jogo, o pacote (pasta ou zip) e a wiki com exatamente as mesmas palavras.
//
// Regra das formas em português de cada entrada (dar, ensinar e perguntas):
//   - o nome da coisa como está no jogo (itens, armas, armaduras e habilidades) ou na wiki (inimigos);
//   - o mesmo nome com e sem hífen ("COBRA-SALMÃO" e "COBRA SALMÃO");
//   - formas que já estavam no dicionário e só mudam singular/plural ("DENTE DE TUBARÃO");
//   - formas escritas nas dicas do próprio jogo (ex.: "Ó SENHOR / CONCEDA / ESCLARECIMENTO"), para elas seguirem funcionando;
//   - formas em inglês ficam como estão.
// O resto (sinônimos, abreviações, palavras soltas) sai. verso1 e verso2 (Ó SENHOR / CONCEDA / ENSINE) não mudam.
//
// Uso:
//   node sincronizar.js --jogo="D:/.../www/data" [--pacote="pasta/www/data"] [--zip="Release.zip"] [--wiki=../../wiki]
//   (sem --gravar só mostra o que mudaria)
const { execFileSync } = require('child_process');
const os = require('os');
const C = require('./comum');
const { fs, path, norm } = C;

const args = process.argv.slice(2), arg = n => (args.find(a => a.startsWith(`--${n}=`)) || '').slice(n.length + 3) || null;
const gravar = args.includes('--gravar');
const JOGO = arg('jogo'), PACOTE = arg('pacote'), ZIP = arg('zip'), WIKI = arg('wiki') || path.join(C.RAIZ, 'wiki');
const SETE = arg('7z') || 'C:/Program Files/7-Zip/7z.exe';
const LIMITE = 26;
if (!JOGO) { console.log('Informe --jogo="<pasta www/data do jogo instalado>"'); process.exit(1); }

const lerJson = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));
const jogo = f => lerJson(path.join(JOGO, f));
const DADOS = { item: jogo('Items.json'), arma: jogo('Weapons.json'), armadura: jogo('Armors.json'), habilidade: jogo('Skills.json') };
const wiki = r => { const f = path.join(WIKI, r); return fs.existsSync(f) ? lerJson(f) : null; };
const coisas = wiki('src/dados/coisas.json') || [];

// ---------- comparação de formas ----------
const palavras = s => norm(s).split(/[\s-]+/).filter(Boolean);
function plurais(p) {
  return new Set([p + 'S', p + 'ES', p.replace(/AO$/, 'OES'), p.replace(/AO$/, 'AES'), p.replace(/L$/, 'IS'), p.replace(/M$/, 'NS'), p.replace(/R$/, 'RES')]);
}
const mesmaPalavra = (a, b) => a === b || plurais(a).has(b) || plurais(b).has(a);
// Mesmo nome, ignorando hífen e diferenças de singular/plural palavra a palavra.
function mesmoNome(forma, nome) {
  const a = palavras(forma), b = palavras(nome);
  return a.length === b.length && a.every((p, i) => mesmaPalavra(p, b[i]));
}
const ehIngles = (forma, ingles) => palavras(forma).every(p => ingles.has(p));
const tirarParenteses = s => s.replace(/\s*\([^)]*\)/g, '').trim();
const unicos = l => { const vistos = new Set(); return l.filter(x => { const k = norm(x); if (!k || vistos.has(k)) return false; vistos.add(k); return true; }); };

// ---------- formas usadas nas dicas escritas no jogo ----------
function formasDasDicas() {
  const dic = lerJson(C.DICIONARIO), versos = new Set(Object.values(dic.verso2).flatMap(e => e.pt || []).concat(Object.keys(dic.verso2)).map(norm));
  const achadas = new Set();
  for (const f of fs.readdirSync(JOGO).filter(f => f.endsWith('.json'))) {
    const txt = fs.readFileSync(path.join(JOGO, f), 'utf8');
    if (!txt.includes('"code":401')) continue;
    const linhas = [];
    const andar = o => { if (Array.isArray(o)) return o.forEach(andar); if (!o || typeof o !== 'object') return; if (o.code === 401) linhas.push(norm(o.parameters[0] || '')); else Object.values(o).forEach(andar); };
    andar(JSON.parse(txt.replace(/^\uFEFF/, '')));
    linhas.forEach((l, i) => {
      if (versos.has(linhas[i - 1] || '')) achadas.add(l);                      // verso numa linha, palavra na seguinte
      for (const v of versos) if (l.includes(' ' + v + ' ')) achadas.add(l.slice(l.indexOf(' ' + v + ' ') + v.length + 2)); // tudo numa linha
    });
  }
  return achadas;
}

// ---------- nome oficial de cada entrada ----------
function nomeOficial(g, en, e) {
  if (g === 'dar' || g === 'ensinar') {
    const m = (e.obs || '').match(/^(item|arma|armadura|habilidade) (\d+)/);
    if (!m) return { nome: null };
    const o = DADOS[m[1]][m[2]], c = coisas.find(x => x.id === m[1] + ':' + m[2]);
    const nome = c?.nome || o.name.trim();
    e.obs = e.obs.replace(/^((?:item|arma|armadura|habilidade) \d+) "[^"]*"/, `$1 "${nome}"`);
    return { nome, ingles: new Set([...palavras(en), ...palavras(c?.en || '')]) };
  }
  const ini = INIMIGOS.find(i => norm(i.en) === norm(en));
  const nome = ini ? tirarParenteses(ini.nome) : (e.pt || [])[0] || null;
  return { nome: nome && norm(nome) === norm(en) ? null : nome, ingles: new Set(palavras(en)) };
}

// Inimigos da wiki (arquivo ESM: lido como texto, só nome/en/pergunta)
const INIMIGOS = (() => {
  const f = path.join(WIKI, 'src/textos/inimigos.js');
  if (!fs.existsSync(f)) return [];
  const t = fs.readFileSync(f, 'utf8'), lista = [];
  for (const m of t.matchAll(/nome: '((?:[^'\\]|\\.)*)'[^}]*?en: '((?:[^'\\]|\\.)*)'(?:[^}]*?pergunta: '((?:[^'\\]|\\.)*)')?/g)) lista.push({ nome: m[1].replace(/\\'/g, "'"), en: m[2].replace(/\\'/g, "'"), pergunta: m[3]?.replace(/\\'/g, "'") });
  return lista;
})();

// ---------- 1) limpar o dicionário ----------
const dic = lerJson(C.DICIONARIO), dicas = formasDasDicas(), mudancas = [];
// Entrada final de um apelido (igual_a), para usar o nome dela.
const principal = (g, en) => { let k = en, n = 0; while (dic[g][k]?.igual_a && n++ < 10) k = dic[g][k].igual_a; return k; };
for (const g of ['dar', 'ensinar', 'perguntas']) for (const [en, e] of Object.entries(dic[g])) {
  const alvo = principal(g, en), apelido = alvo !== en;
  const antes = e.pt || [], { nome, ingles } = (() => {
    const r = nomeOficial(g, alvo, dic[g][alvo]);
    return { nome: r.nome, ingles: new Set([...(r.ingles || []), ...palavras(en), ...palavras(alvo)]) };
  })();
  // Apelidos não repetem o nome oficial (ele já está na entrada principal); só podem manter formas permitidas.
  const oficial = nome && !apelido ? [nome.toUpperCase(), ...(nome.includes('-') ? [nome.toUpperCase().replace(/-/g, ' ')] : [])] : [];
  const ficam = antes.filter(f => (nome && mesmoNome(f, nome)) || dicas.has(norm(f)) || ehIngles(f, ingles));
  const pt = unicos([...oficial, ...ficam.filter(f => !ehIngles(f, ingles)), ...ficam.filter(f => ehIngles(f, ingles))]).filter(f => norm(f).length <= LIMITE);
  if (JSON.stringify(pt) !== JSON.stringify(antes)) { mudancas.push(`[${g}] ${en}: ${antes.join(' | ') || '—'}  →  ${pt.join(' | ') || '—'}`); e.pt = pt; }
}
const { conflitos } = C.tabelas(dic);
console.log(`1) Dicionário: ${mudancas.length} entradas mudam.`);
mudancas.forEach(m => console.log('   ' + m));
if (conflitos.length) { console.log('Conflitos:', JSON.stringify(conflitos, null, 1)); process.exit(1); }
if (gravar) {
  const antigo = fs.readFileSync(C.DICIONARIO, 'utf8'), nl = antigo.includes('\r\n') ? '\r\n' : '\n';
  fs.writeFileSync(C.DICIONARIO, JSON.stringify(dic, null, 2).replace(/\n/g, nl) + (antigo.endsWith('\n') ? nl : ''));
}

// ---------- 2) jogo e pacote (pasta) ----------
function aplicar(jogoDir, pacoteDir) {
  C.JOGO = jogoDir; C.PACOTE = pacoteDir;
  const extra = [gravar ? '--gravar' : '', jogoDir ? '' : '--so-pacote', pacoteDir ? '' : '--so-jogo'].filter(Boolean);
  const salvo = process.argv; process.argv = [salvo[0], path.join(__dirname, 'aplicar.js'), ...extra];
  delete require.cache[require.resolve('./aplicar')];
  require('./aplicar');
  process.argv = salvo;
}
if (!gravar) console.log('\n2) Jogo/pacote: (simulação; use --gravar)');
else { console.log('\n2) Jogo e pacote'); aplicar(JOGO, PACOTE); }

// ---------- 3) zip do release ----------
if (ZIP) {
  console.log('\n3) Zip: ' + ZIP);
  const lista = execFileSync(SETE, ['l', '-slt', ZIP], { encoding: 'utf8', maxBuffer: 1 << 26 });
  const dentro = [...lista.matchAll(/^Path = (.*www[\\/]data[\\/]CommonEvents\.json)\r?$/gm)].map(m => m[1])[0];
  if (!dentro) console.log('   não achei www/data/CommonEvents.json no zip');
  else if (!gravar) console.log('   (simulação) atualizaria ' + dentro);
  else {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pergaminho-zip-'));
    execFileSync(SETE, ['x', ZIP, dentro, '-o' + tmp, '-y'], { stdio: 'ignore' });
    aplicar(null, path.dirname(path.join(tmp, dentro)));
    execFileSync(SETE, ['u', '-tzip', ZIP, dentro], { cwd: tmp, stdio: 'ignore' });
    execFileSync(SETE, ['t', ZIP], { stdio: 'ignore' });
    console.log('   zip atualizado e testado.');
  }
}

// ---------- 4) wiki ----------
const pedidosF = path.join(WIKI, 'src/dados/pedidos.json'), perguntasF = path.join(WIKI, 'src/dados/perguntas.json'), coisasF = path.join(WIKI, 'src/dados/coisas.json');
if (fs.existsSync(pedidosF)) {
  console.log('\n4) Wiki: ' + WIKI);
  const gravarJson = (f, d) => gravar && fs.writeFileSync(f, JSON.stringify(d, null, 1) + '\n');
  const separar = (g, en, e) => {
    const { nome, ingles } = nomeOficial(g, en, { ...e });
    const ing = new Set([...(ingles || palavras(en))]);
    const pt = (e.pt || []).filter(f => !ehIngles(f, ing) || (nome && mesmoNome(f, nome)));
    return { pt, en: unicos([en, ...(e.pt || []).filter(f => !pt.includes(f))]) };
  };
  const pedidos = lerJson(pedidosF); let n = 0;
  for (const p of pedidos) {
    const en = p.en.map(k => (dic[p.acao]?.[k] ? principal(p.acao, k) : null)).find(Boolean);
    if (!en) continue;
    const s = separar(p.acao, en, dic[p.acao][en]);
    if (JSON.stringify([p.pt, p.en]) !== JSON.stringify([s.pt, s.en])) { n++; p.pt = s.pt; p.en = s.en; }
  }
  gravarJson(pedidosF, pedidos);
  const todas = lerJson(coisasF);
  for (const c of todas) if (c.pedido) {
    const p = pedidos.find(x => x.id === c.id);
    if (p) c.pedido.palavras = p.pt.length ? p.pt : [p.en[0]];
  }
  gravarJson(coisasF, todas);
  const perguntas = lerJson(perguntasF);
  for (const t of perguntas) for (const r of t.respostas) for (const w of r.palavras) {
    const e = dic.perguntas[w.en]; if (!e) continue;
    const pt = (e.pt || []).length ? e.pt : [w.en];
    if (JSON.stringify(pt) !== JSON.stringify(w.pt)) { n++; w.pt = pt; }
  }
  gravarJson(perguntasF, perguntas);
  console.log(`   ${n} pedidos/perguntas mudam${gravar ? ' (gravado)' : ''}.`);
}
