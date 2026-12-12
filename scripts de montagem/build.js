// Builds "PTBR + Widescreen" package into OUT/www
const fs = require('fs'), path = require('path');
const L = require('./lib');
const ROOT = process.argv[2];
const OUT = path.join(ROOT, 'PATCHES', 'Tradução PTBR + Widescreen (mesclado)', 'www');
const WIDE = path.join(ROOT, 'PATCHES/Fear & Hunger Widescreen Mod/www');
const PTBR = path.join(ROOT, 'PATCHES/Tradução PTBR/www');
const GAME = path.join(ROOT, 'www');
const log = [];
const mk = d => fs.mkdirSync(d, { recursive: true });
if (fs.existsSync(OUT)) fs.rmSync(OUT, { recursive: true });
mk(OUT);

// ---------- 1. JS ----------
mk(path.join(OUT, 'js/plugins'));
for (const f of fs.readdirSync(path.join(WIDE, 'js/plugins')))
  fs.copyFileSync(path.join(WIDE, 'js/plugins', f), path.join(OUT, 'js/plugins', f));

const src = fs.readFileSync(path.join(WIDE, 'js/plugins.js'), 'utf8');
const plugins = JSON.parse(src.slice(src.indexOf('['), src.lastIndexOf(']') + 1));
const P = n => { const p = plugins.find(p => p.name === n); if (!p) throw n; return p.parameters; };
let changed = 0;
function set(plugin, key, expectOld, val) {
  const prm = P(plugin);
  if (prm[key] !== expectOld) throw new Error(`${plugin}.${key}: esperado ${JSON.stringify(expectOld)}, achou ${JSON.stringify(prm[key])}`);
  prm[key] = val; changed++;
}
const T = (plugin, map) => { for (const [k, [o, n]] of Object.entries(map)) set(plugin, k, o, n); };

// Crafting
T('YEP_ItemSynthesis', {
  'Synthesis Command': ['Synthesis', 'Criação'],
  'Item Command': ['Craft Item', 'Criar Item'],
  'Weapon Command': ['Craft Weapon', 'Criar Arma'],
  'Armor Command': ['Craft Armor', 'Criar Armadura'],
  'Finish Command': ['Finish', 'Concluir'],
  'Collected Recipes': ['Collected Recipes', 'Receitas Coletadas'],
  'Crafted Items': ['Crafted Items', 'Itens Criados'],
  'Crafted Weapons': ['Crafted Weapons', 'Armas Criadas'],
  'Crafted Armors': ['Crafted Armors', 'Armaduras Criadas'],
  'Mask Help Text': ['This item has not been crafted yet.', 'Este item ainda não foi criado.'],
  'Ingredients Text': ['Ingredients', 'Ingredientes'],
  'Amount Text': ['Quantity', 'Quantidade'],
});
set('YEP_MainMenuManager', 'Menu 12 Name', "'Synthesis'", "'Criação'");
// Icons are matched by command NAME: keep english keys + add translated ones (fixes missing Opções icon too)
set('ARP_CommandIcons', 'Command Icons Batch 1', 'Item: 1, Eq: 2, Synthesis: 3, Sk: 4, St: 5, Options: 7, Q: 6',
  'Item: 1, Eq: 2, Synthesis: 3, Criação: 3, Sk: 4, St: 5, Options: 7, Opções: 7, Q: 6');
set('GALV_BustMenu', 'Exp Text', 'Hunger', 'Fome');

T('YEP_BattleEngineCore', {
  'User Help Text': ['User', 'Usuário'],
  'Ally Help Text': ['Ally', 'Aliado'],
  'Allies Help Text': ['Allies', 'Aliados'],
  'Enemy Help Text': ['Enemy', 'Inimigo'],
  'Enemies Help Text': ['Enemies', 'Inimigos'],
  'All Help Text': ['All %1', 'Todos os %1'],
  'Random Help Text': ['%2 Random %1', '%2 %1 aleatórios'],
});
set('FilterController', 'enabledAll-Text', 'Filter Effects', 'Efeitos de Filtro');

T('Olivia_OctoBattle', {
  'Victory Screen Background Text Items': ['Items Obtained', 'Itens Obtidos'],
  'Victory Screen Background Text Victory': ['Victory!', 'Vitória!'],
  'Victory Screen Status Level Up Text': ['Level Up!', 'Subiu de Nível!'],
  'Victory Screen Continue Text': ['Press \\c[27]Z\\c[0] or \\c[27]X\\c[0] to continue', 'Pressione \\c[27]Z\\c[0] ou \\c[27]X\\c[0] para continuar'],
  'OTB Display Current Text': ['CURRENT', 'ATUAL'],
  'OTB Display Next Text': ['NEXT', 'PRÓXIMO'],
});

T('YEP_KeyboardConfig', {
  'Command Name': ['Keyboard Config', 'Config. do Teclado'],
  'Key Help': ['Change the configuration of this key?', 'Alterar a configuração desta tecla?'],
  'Default Layout': ['Default Keyboard Layout', 'Layout Padrão do Teclado'],
  'Default Help': ['Reverts your keyboard setting to the default setup.', 'Restaura o teclado para a configuração padrão.'],
  'WASD Layout': ['WASD Movement Layout', 'Layout de Movimento WASD'],
  'WASD Help': ['Changes your keyboard to WASD movement.', 'Muda o movimento para as teclas WASD.'],
  'Finish Config': ['Finish Configuration', 'Concluir Configuração'],
  'Finish Help': ['Are you done configuring your keyboard?', 'Terminou de configurar o teclado?'],
  'Clear Text': ['Clear', 'Limpar'],
  'OK Text': ['OK / Talk', 'OK / Falar'],
  'Escape Text': ['Cancel / Menu', 'Cancelar / Menu'],
  'Cancel Text': ['Cancel', 'Cancelar'],
  'Shift Text': ['Skill', 'Habilidade'],
  'PageUp Text': ['Page Up', 'Página Acima'],
  'PageDown Text': ['Page Down', 'Página Abaixo'],
  'Left Text': ['Move ◄ Left', 'Mover ◄ Esquerda'],
  'Up Text': ['Move ▲ Up', 'Mover ▲ Cima'],
  'Right Text': ['Move ► Right', 'Mover ► Direita'],
  'Down Text': ['Move ▼ Down', 'Mover ▼ Baixo'],
});

T('YEP_StatusMenuCore', {
  'General Command': ['General', 'Geral'],
  'Parameters Text': ['Parameters', 'Atributos'],
  'Experience Text': ['Experience', 'Experiência'],
  'Total Format': ['Total %1 for Next %2', 'Total de %1 para o próximo %2'],
  'Parameters Command': ['Parameters', 'Atributos'],
  'Graph Text': ['Parameter Graph', 'Gráfico de Atributos'],
  'Elements Command': ['Elements', 'Elementos'],
  'States Command': ['States', 'Estados'],
  'Attributes Command': ['Attributes', 'Propriedades'],
  'hit Name': ['Hit Rate', 'Taxa de Acerto'],
  'eva Name': ['Evasion Rate', 'Taxa de Evasão'],
  'cri Name': ['Critical Hit Rate', 'Taxa de Crítico'],
  'cev Name': ['Critical Evasion Rate', 'Evasão de Crítico'],
  'mev Name': ['Magic Evasion Rate', 'Evasão Mágica'],
  'mrf Name': ['Magic Reflect Rate', 'Reflexão Mágica'],
  'cnt Name': ['Counter Rate', 'Taxa de Contra-ataque'],
  'hrg Name': ['HP Regen Rate', 'Regeneração de HP'],
  'mrg Name': ['MP Regen Rate', 'Regeneração de MP'],
  'trg Name': ['TP Regen Rate', 'Regeneração de TP'],
  'tgr Name': ['Aggro Rate', 'Taxa de Aggro'],
  'grd Name': ['Guard Effect', 'Efeito de Defesa'],
  'rec Name': ['Recovery Effect', 'Efeito de Recuperação'],
  'pha Name': ['Pharmacology Effect', 'Efeito Farmacológico'],
  'mcr Name': ['MP Cost Rate', 'Custo de MP'],
  'tcr Name': ['TP Charge Rate', 'Carga de TP'],
  'pdr Name': ['Physical Damage Rate', 'Dano Físico Recebido'],
  'mdr Name': ['Magical Damage Rate', 'Dano Mágico Recebido'],
  'fdr Name': ['Floor Damage Rate', 'Dano de Terreno'],
  'exr Name': ['Experience Rate', 'Taxa de Experiência'],
});

T('VE_BasicModule', {
  'Hit Rate Name': ['Hit', 'Acerto'],
  'Evasion Rate Name': ['Evasion', 'Evasão'],
  'Critical Rate Name': ['Critical', 'Crítico'],
  'Critical Evasion Name': ['C. Evasion', 'Ev. Crítico'],
  'Magic Evasion Name': ['M. Evasion', 'Ev. Mágica'],
  'Magic Reflection Name': ['M. Reflection', 'Refl. Mágica'],
  'Counter Attack Name': ['Counter', 'Contra-ataque'],
  'HP Regeneration Name': ['HP Regen', 'Regen. HP'],
  'MP Regeneration Name': ['MP Regen', 'Regen. MP'],
  'TP Regeneration Name': ['TP Regen', 'Regen. TP'],
  'Target Rate Name': ['Target Rate', 'Taxa de Alvo'],
  'Guard Rate Name': ['Guard Rate', 'Taxa de Defesa'],
  'Recovery Effect Name': ['Recovery', 'Recuperação'],
  'Pharmacology Name': ['Pharmacology', 'Farmacologia'],
  'MP Cost Rate Name': ['MP Cost', 'Custo MP'],
  'TP Charge Rate Name': ['TP Charge', 'Carga TP'],
  'Physical Damage Name': ['Physical Damage', 'Dano Físico'],
  'Magical Damage Name': ['Magical Damage', 'Dano Mágico'],
  'Floor Damage Name': ['Floor Damage', 'Dano de Terreno'],
  'Experience Rate Name': ['Exp. Rate\r', 'Taxa de Exp.\r'],
});

// YEP_OptionsCore: nested JSON; HelpDesc is JSON.parse'd -> must stay a JSON string literal
{
  const prm = P('YEP_OptionsCore');
  const OPT = {
    'General': ['Geral', 'Configurações gerais que alteram o comportamento do jogo.'],
    'Command Remember': ['Lembrar Comando', 'O jogo lembra o último comando escolhido em batalha.'],
    'Filter Effects': ['Efeitos de Filtro', 'Ativa ou desativa os efeitos de filtro.'],
    'Message Speed': ['Velocidade do Texto', 'Altera a velocidade em que o texto das mensagens aparece.'],
    'Audio': ['Áudio', 'Ajusta as configurações de áudio do jogo.'],
    'Master Volume': ['Volume Geral', 'Ajusta o volume geral do jogo.'],
    'BGM Volume': ['Volume da Música', 'Ajusta o volume da música de fundo.'],
    'BGS Volume': ['Volume do Ambiente', 'Ajusta o volume dos sons de ambiente.'],
    'ME Volume': ['Volume de Melodias', 'Ajusta o volume das melodias,\ncomo fanfarras.'],
    'SE Volume': ['Volume dos Efeitos', 'Ajusta o volume dos efeitos sonoros.'],
    'Controls': ['Controles', 'Altera a forma de controlar o jogo.'],
    'Gamepad Config': ['Config. do Controle', 'Configura os botões do controle (gamepad).'],
    'Keyboard Config': ['Config. do Teclado', 'Configura as teclas do teclado.'],
  };
  const tr = o => { const t = OPT[o.Name]; if (t) { o.Name = t[0]; o.HelpDesc = JSON.stringify(t[1]); changed += 2; } };
  const cats = JSON.parse(prm.OptionsCategories).map(s => JSON.parse(s));
  for (const c of cats) {
    tr(c);
    const list = JSON.parse(c.OptionsList).map(s => JSON.parse(s));
    list.forEach(tr);
    c.OptionsList = JSON.stringify(list.map(o => JSON.stringify(o)));
  }
  prm.OptionsCategories = JSON.stringify(cats.map(c => JSON.stringify(c)));
  set('YEP_OptionsCore', 'AllCommand', 'All', 'Tudo');
  set('YEP_OptionsCore', 'AllHelpDesc', '"A list of all of the game\'s settings."', JSON.stringify('Lista com todas as configurações do jogo.'));
  set('YEP_OptionsCore', 'ExitCommand', 'Exit', 'Sair');
  set('YEP_OptionsCore', 'ExitHelpDesc', '"Exit the Settings Menu."', JSON.stringify('Sai do menu de configurações.'));
}
const outJs = '// Generated by RPG Maker.\n// Do not edit this file directly.\nvar $plugins =\n[\n' + plugins.map(p => JSON.stringify(p)).join(',\n') + '\n];\n';
fs.writeFileSync(path.join(OUT, 'js/plugins.js'), outJs);
log.push(`plugins.js: ${changed} textos traduzidos`);

// ---------- 2. DATA ----------
mk(path.join(OUT, 'data'));
let fixed = [];
for (const f of fs.readdirSync(path.join(PTBR, 'data/data'))) {
  if (!f.endsWith('.json')) continue;
  let s = fs.readFileSync(path.join(PTBR, 'data/data', f), 'utf8');
  if (s.includes('"events":false')) {
    const j = JSON.parse(s.replace(/^﻿/, ''));
    if (j.events === false) { s = s.replace('"events":false', '"events":[]'); fixed.push(f); }
  }
  JSON.parse(s.replace(/^﻿/, '')); // validate
  fs.writeFileSync(path.join(OUT, 'data', f), s);
}
log.push(`data: ${fs.readdirSync(path.join(OUT, 'data')).length} arquivos; corrigido events:false em ${fixed.join(', ')}`);

// ---------- 3. IMAGES ----------
const copyTree = (a, b) => { mk(b); for (const f of fs.readdirSync(a)) { const s = path.join(a, f), d = path.join(b, f); fs.statSync(s).isDirectory() ? copyTree(s, d) : fs.copyFileSync(s, d); } };
copyTree(path.join(WIDE, 'img'), path.join(OUT, 'img'));

const S169 = 720 / 624;
const RULES = [
  [/^pictures\/text_(darkpriest|knight|mercenary|outlander)$/, 1, 218, 0],
  [/^pictures\/the_hexen_(demon_seed|healing|marriage|portal)$/, 1, 285, 0],
  [/^pictures\/(disclaimer|ending_.*)$/, S169, 169, 0],
];
const counts = { direto: 0, composto: 0, iguais: 0, png: 0 };
const composed = [];
for (const sub of fs.readdirSync(path.join(PTBR, 'img'))) {
  for (const f of fs.readdirSync(path.join(PTBR, 'img', sub))) {
    if (!f.endsWith('.png')) continue; // ignora .DS_Store, .psd, .pxr
    const name = f.slice(0, -4), rel = sub + '/' + name;
    const ptBuf = fs.readFileSync(path.join(PTBR, 'img', sub, f));
    const gameEnc = path.join(GAME, 'img', sub, name + '.rpgmvp');
    const gamePng = path.join(GAME, 'img', sub, f);
    // Unencrypted files the engine always loads as .png (Loading.png / Window.png)
    if (!fs.existsSync(gameEnc) && fs.existsSync(gamePng)) {
      if (!fs.readFileSync(gamePng).equals(ptBuf)) { mk(path.join(OUT, 'img', sub)); fs.writeFileSync(path.join(OUT, 'img', sub, f), ptBuf); counts.png++; }
      else counts.iguais++;
      continue;
    }
    if (fs.existsSync(gameEnc)) {
      const g = L.decryptBuf(fs.readFileSync(gameEnc));
      const same = g.equals(ptBuf) || L.PNG.sync.read(g).data.equals(L.PNG.sync.read(ptBuf).data);
      if (same) { counts.iguais++; continue; }
    }
    const wideFile = path.join(WIDE, 'img', sub, name + '.rpgmvp');
    const dst = path.join(OUT, 'img', sub, name + '.rpgmvp');
    mk(path.dirname(dst));
    if (fs.existsSync(wideFile)) {
      const rule = RULES.find(r => r[0].test(rel));
      if (!rule) throw new Error('Conflito sem regra: ' + rel);
      const [, s, ox, oy] = rule;
      const w = L.read(wideFile), o = L.read(gameEnc), t = L.PNG.sync.read(ptBuf);
      const check = L.err(L.transform(o, w.width, w.height, s, ox, oy), w, 4); // how well rule reproduces widescreen from original
      const out = L.transform(t, w.width, w.height, s, ox, oy);
      fs.writeFileSync(dst, L.encryptBuf(L.PNG.sync.write(out)));
      composed.push(`${rel} (${t.width}x${t.height} -> ${w.width}x${w.height}, erro-ref ${check.toFixed(2)})`);
      counts.composto++;
    } else {
      fs.writeFileSync(dst, L.encryptBuf(ptBuf));
      counts.direto++;
    }
  }
}
log.push(`img: ${JSON.stringify(counts)}`);
log.push('compostas p/ widescreen:\n  ' + composed.join('\n  '));
console.log(log.join('\n'));
fs.writeFileSync(path.join(path.dirname(OUT), 'build.log'), log.join('\n'));
