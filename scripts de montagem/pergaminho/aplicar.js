const C = require('./comum');
const { fs, path } = C;
const args = process.argv.slice(2), tem = f => args.includes(f);
const gravar = tem('--gravar');
const limArg = args.find(a => a.startsWith('--limite='));
const limite = limArg ? parseInt(limArg.slice(9), 10) : null;
if (limArg && !(limite > 0 && limite <= 40)) { console.log('--limite precisa ser um número entre 1 e 40'); process.exit(1); }

const dic = JSON.parse(fs.readFileSync(C.DICIONARIO, 'utf8'));
const { T, conflitos } = C.tabelas(dic);
if (conflitos.length) { console.log('O dicionário tem conflitos. Rode node verificar.js e corrija antes de aplicar.'); process.exit(1); }

const alvos = [];
if (!tem('--so-pacote')) alvos.push(['jogo', C.JOGO]);
if (!tem('--so-jogo')) alvos.push(['pacote', C.PACOTE]);

const enc = o => JSON.stringify(o).replace(/[\u007f-￿]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')).replace(/\//g, '\\/');

function aplicarEm(dados) {
  const rel = [];
  for (const [ev, atores] of Object.entries(C.ENTRADAS)) {
    const list = dados[ev].list;
    const ant = list.findIndex(c => c.code === 355 && c.parameters[0] === C.MARCA);
    if (ant >= 0) { let n = 1; while (list[ant + n] && list[ant + n].code === 655) n++; list.splice(ant, n); rel.push(`evento ${ev}: bloco anterior removido`); }
    const k = list.findIndex(c => c.code === 111 && c.parameters[0] === 4 && atores.includes(c.parameters[1]));
    if (k < 0) throw new Error(`evento ${ev}: não achei a comparação do nome digitado`);
    const linhas = C.codigoJogo(T, Number(ev)), ind = list[k].indent;
    list.splice(k, 0, ...linhas.map((l, i) => ({ code: i ? 655 : 355, indent: ind, parameters: [l] })));
    rel.push(`evento ${ev} (${C.EVENTOS[ev]}): script inserido na posição ${k}, antes de ${JSON.stringify(list[k + linhas.length].parameters)}`);
    if (limite) for (const c of list) if (c.code === 303 && atores.includes(c.parameters[0]) && c.parameters[1] !== limite) {
      rel.push(`evento ${ev}: limite de letras do ator ${c.parameters[0]}: ${c.parameters[1]} → ${limite}`); c.parameters[1] = limite;
    }
  }
  return rel;
}

const stamp = new Date().toLocaleString('sv').replace(/[: ]/g, '-').slice(0, 16);
for (const [nome, dir] of alvos) {
  const arq = path.join(dir, 'CommonEvents.json');
  if (!fs.existsSync(arq)) { console.log(`[${nome}] não encontrado: ${arq}`); continue; }
  const txt = fs.readFileSync(arq, 'utf8'), dados = JSON.parse(txt);
  if (enc(dados) !== txt) console.log(`[${nome}] aviso: o arquivo não está no formato padrão; ele será regravado inteiro nesse formato.`);
  const rel = aplicarEm(dados);
  console.log(`[${nome}] ${arq}`); rel.forEach(r => console.log('  ' + r));
  const novo = enc(dados);
  if (novo === txt) { console.log('  nada mudou'); continue; }
  if (!gravar) { console.log(`  (simulação: +${novo.length - txt.length} bytes; use --gravar para gravar)`); continue; }
  const bdir = path.join(__dirname, 'backups', stamp, nome);
  fs.mkdirSync(bdir, { recursive: true });
  fs.copyFileSync(arq, path.join(bdir, 'CommonEvents.json'));
  fs.writeFileSync(arq, novo);
  const back = JSON.parse(fs.readFileSync(arq, 'utf8'));
  if (enc(back) !== novo) throw new Error('verificação falhou depois de gravar; restaure o backup em ' + bdir);
  console.log(`  gravado. Backup: ${bdir}`);
}
