const fs = require("fs"),
  path = require("path");

const RAIZ = path.resolve(__dirname, "..", "..");
const pasta = process.argv.find((a) => a.startsWith("--pasta="));
const DATA = pasta
  ? path.resolve(pasta.slice(8))
  : path.resolve(RAIZ, "..", "www", "data");
const gravar = process.argv.includes("--gravar");

const AZUL_VERMELHA = 134,
  FRASCO_AMARELO = 33,
  FRASCO_VERMELHO = 54;
const MAPAS = ["Map006.json", "Map037.json", "Map059.json", "Map172.json"];
const MAPA_INSETOS = "Map113.json",
  EV_INSETOS = 127,
  FRASCO_AZUL = 28;
const MACHADOS = [45, 47],
  CONTUNDENTE = 1,
  CORTANTE = 2;
const CLAYMORE_AMALDICOADA = 17,
  ANIM_ESPADA_CURTA = 106,
  ANIM_ESPADA_GRANDE = 118;
const GUARDAS_MOONLESS = { "Map016.json": [347, 348], "Map093.json": [86] },
  CUTELO = 2;
const MAPA_VILA = "Map022.json",
  EV_MORADOR = 82,
  LANCA_FERRO = 10,
  LANCA_RITUALISTICA = 40;
const MAPAS_CAHARA = ["Map011.json", "Map184.json"],
  EV_CAHARA = 298,
  VESTES_COURO = 1;
const BAUS = {
    "Map029.json": [68],
    "Map132.json": [12, 68],
    "Map177.json": [12, 68],
  },
  COURO_RIGIDO = 4;
const GUARDA_BAIXA = 89,
  DANO_FISICO_RECEBIDO = { code: 23, dataId: 6, value: 1.25 };
const PRAGA_MAIOR = 191,
  MAGOS_AMARELOS = [24, 26],
  VALTEIL = 110,
  VESTIGIOS = 155,
  V_TURNOS = 19,
  S_CONTRA_MAGIA = 874,
  S_TALISMA = 2482;
const MOEDAS_MATAGAL = { "Map019.json": 155, "Map045.json": 173 },
  S_MOEDA_VILA = 3145;
const MAPA_GRO_GOROTH = "Map142.json",
  EV_GRO_GOROTH = 26,
  NASHRAH = 14;
const TRORTUR = 17,
  S_BUCKMAN_ESCONDIDO = 2973,
  S_ENTREGAR_BUCKMAN = 2970,
  // Conversas com o Buckman escondido, nas três variantes do andar.
  CONVERSAS_BUCKMAN = [
    [3, 248],
    [31, 101],
    [53, 101],
  ];
const CENA_NOSRAMUS = {
    "Map011.json": { nosramus: 348, gatilhos: [350, 351] },
    "Map039.json": { nosramus: 337, gatilhos: [339, 340, 341] },
    "Map184.json": { nosramus: 348, gatilhos: [350, 440] },
  },
  S_NOSRAMUS_VISTO = 1290;
const MAPA_CELA_LEGARDE = "Map024.json",
  EV_GUARDA_ELITE = 200,
  S_GUARDA_ELITE_MORTO = 2874,
  // Quadrado em frente a cada porta de cela, e para onde vai o corpo.
  FRENTE_DAS_CELAS = [
    [59, 25, 60, 25],
    [67, 25, 68, 25],
  ];

const PERNAS_TROCADAS = [
    [45, 8, [613, 614], [621, 622]],
    [118, 6, [1850, 1851], [1856, 1857]],
    [128, 8, [1856, 1857], [1862, 1863]],
    [143, 6, [2203, 2208], [2201, 2202]],
  ],
  PERNAS_DA_PRAGA = [191, 8, [18, 19], [3, 4]],
  HABITANTE_FEMEA = 42,
  PARTES_DA_HABITANTE = { 1: 0, 2: 1, 3: 2, 4: 3, 6: 5 },
  DESEQUILIBRIO = 62;
const ALMA_ANCIA = 130,
  PELE_DE_GUARDA = 45,
  PELE_PALIDA = 46,
  TRAJE_DE_GUARDA = 6;
const SANGRAMENTO_E_VENENO = [5, 17];
const AMALDICOAR_ARMAS = 193,
  ARMAS_AMALDICOAVEIS = 18;
const TEXTOS_DO_SISTEMA = {
  "params/2": ["Atacar", "Ataque"],
  "messages/victory": ["%1 foi vitorioso!", "%1 venceu!"],
  "messages/defeat": ["%1 foi derrotado.", "%1 perdeu a luta."],
  "messages/surprise": ["%1 ficou surpreso!", "Um ataque surpresa contra %1!"],
  "messages/actorDrain": ["%1 foi drenado de %2 %3!", "%1 perdeu %2 %3!"],
  "messages/enemyDrain": ["%1 foi drenado de %2 %3!", "%1 perdeu %2 %3!"],
};

const ITENS_INFINITOS = {
  "Map009.json": [87, 79],
  "Map011.json": [375, 14],
  "Map016.json": [311, 117],
  "Map184.json": [375, 14],
};

const ESCADAS = {
  "Map102.json": { 22: [27, 28], 93: [30, 29] },
  "Map103.json": { 40: [46, 47], 44: [49, 48] },
  "Map112.json": { 22: [27, 28], 93: [30, 29] },
  "Map113.json": { 40: [46, 47], 44: [49, 48] },
};
const NOMES = {
  "Enemies.json": {
    32: ["Beheaded wizard", "Mago degolado"],
    352: ["Cave spider", "Aranha das cavernas"],
  },
  "Weapons.json": {
    39: ["Estrela-d'alva amaldiçoado", "Estrela-d'alva amaldiçoada"],
    47: ["Machado Amaldiçoado", "Machado amaldiçoado"],
    50: ["Pecado Azul Amaldiçoada", "Pecado Azul amaldiçoado"],
  },
};

const GRAFIA = [
    ["Cobra-Salmão", "Cobra-salmão"],
    ["Mãe das Cavernas", "Mãe das cavernas"],
    ["Torta de Carne podre", "Torta de carne podre"],
    ["Pecado azul", "Pecado Azul"],
    ["Grito de Guerra", "Grito de guerra"],
    // Não é só grafia: é a habilidade 66, que tinha outro nome em duas mensagens.
    ["Postura sagaz", "Ataque ágil"],
  ],
  ARQUIVOS_GRAFIA = [
    "Armors.json",
    "CommonEvents.json",
    "Items.json",
    "Skills.json",
  ],
  MAPAS_GRAFIA = [
    "Map001.json",
    "Map011.json",
    "Map031.json",
    "Map039.json",
    "Map053.json",
    "Map073.json",
    "Map177.json",
    "Map181.json",
    "Map184.json",
  ];

const NOMES_DOS_FRASCOS = [
    [
      "Você ordenhou \\c[2]muco amarelo\\c[0] do seio!",
      33,
      "Você ordenhou muco amarelo do seio e obteve um \\c[2]Frasco amarelo\\c[0]!",
    ],
    [
      "Você ordenhou \\c[2]Muco amarelo\\c[0] do peito!",
      33,
      "Você ordenhou muco amarelo do seio e obteve um \\c[2]Frasco amarelo\\c[0]!",
    ],
    ["\\c[2]Muco amarelo\\c[0] obtido!", 33, "Obteve \\c[2]Frasco amarelo\\c[0]!"],
    ["Obteve \\c[2]Líquido preto\\c[0]!", 11, "Obteve \\c[2]Frasco preto\\c[0]!"],
    [
      "Você encontra um frasco de \\c[2]Líquido azul\\c[0]!",
      28,
      "Você encontra um \\c[2]Frasco azul\\c[0]!",
    ],
  ],
  MAPAS_FRASCOS = [
    "Map001.json",
    "Map008.json",
    "Map029.json",
    "Map038.json",
    "Map051.json",
    "Map104.json",
    "Map116.json",
    "Map132.json",
    "Map143.json",
    "Map165.json",
    "Map171.json",
    "Map177.json",
    "Map183.json",
  ];

const MAPAS_PELE = [
  "Map016.json",
  "Map065.json",
  "Map080.json",
  "Map093.json",
  "Map103.json",
  "Map110.json",
  "Map113.json",
  "Map114.json",
  "Map175.json",
];
const S = JSON.stringify;

function trechos(raw, pedidos) {
  let i = 0;
  const achados = new Map(),
    cam = [];
  const ws = () => {
    while (/\s/.test(raw[i] || "")) i++;
  };
  const str = () => {
    const a = i++;
    while (raw[i] !== '"') i += raw[i] === "\\" ? 2 : 1;
    i++;
    return JSON.parse(raw.slice(a, i));
  };
  (function val() {
    ws();
    const ini = i,
      c = raw[i];
    if (c === "{" || c === "[") {
      const fecha = c === "{" ? "}" : "]";
      let n = 0;
      i++;
      ws();
      while (raw[i] !== fecha) {
        if (c === "{") {
          cam.push(str());
          ws();
          i++;
        } else cam.push(n++);
        val();
        cam.pop();
        ws();
        if (raw[i] === ",") {
          i++;
          ws();
        }
      }
      i++;
    } else if (c === '"') str();
    else while (i < raw.length && !/[,\]}\s]/.test(raw[i])) i++;
    const k = cam.join("/");
    if (pedidos.has(k)) achados.set(k, [ini, i]);
  })();
  return achados;
}

function itens(o, log) {
  const ed = [],
    m = o[AZUL_VERMELHA],
    a = o[FRASCO_AMARELO];
  if (m.damage.elementId === 4) {
    m.damage.elementId = 0;
    ed.push({ k: `${AZUL_VERMELHA}/damage/elementId`, por: "0" });
    log.push(`${m.name}: elemento Fogo -> nenhum`);
  }
  if (a.occasion === 1) {
    a.occasion = 2;
    ed.push({ k: `${FRASCO_AMARELO}/occasion`, por: "2" });
    log.push(`${a.name}: só na batalha -> só no menu, como as outras comidas`);
  }
  for (const x of o) {
    if (!x || !/<Synthesis Ingredients>/i.test(x.note)) continue;
    const nota = x.note.replace(/^artigo(?= \d+)/gim, "item");
    if (nota === x.note) continue;
    x.note = nota;
    ed.push({ k: `${x.id}/note`, por: S(nota) });
    log.push(`${x.name}: a receita volta a pedir todos os ingredientes`);
  }
  const alma = o[ALMA_ANCIA];
  if (alma.name === "Alma anciâ") {
    alma.name = "Alma anciã";
    ed.push({ k: `${ALMA_ANCIA}/name`, por: S(alma.name) });
    log.push("Alma anciâ -> Alma anciã");
  }
  return ed;
}

function armaduras(o, log) {
  const t = o[TRAJE_DE_GUARDA],
    nota = t.note.replace(`item ${PELE_PALIDA}: 2`, `item ${PELE_DE_GUARDA}: 2`);
  if (nota === t.note) return [];
  t.note = nota;
  log.push(`${t.name}: a receita pede 2 Peles de guarda, não Peles pálidas`);
  return [{ k: `${TRAJE_DE_GUARDA}/note`, por: S(nota) }];
}

// A lista de armas é uma só, com as opções numeradas de 1 a 18.
function amaldicoarArmas(o, log) {
  const ed = [],
    l = o[AMALDICOAR_ARMAS].list;
  let n = 0;
  for (let i = 0; i < l.length; i++) {
    if (l[i].code === 111 && l[i].parameters[0] === 9 && l[i].indent === 0) n++;
    if (l[i].code !== 356) continue;
    const c = l[i].parameters[0],
      novo = c.replace(/^((?:choice_text|disable_choice) )\d+/, `$1${n}`);
    if (novo === c) continue;
    l[i].parameters[0] = novo;
    ed.push({ k: `${AMALDICOAR_ARMAS}/list/${i}/parameters/0`, por: S(novo) });
  }
  if (n !== ARMAS_AMALDICOAVEIS)
    throw new Error("Amaldiçoar armas: a lista não é a esperada");
  if (ed.length)
    log.push("Amaldiçoar armas: a lista libera as armas que você tem");
  return ed;
}

function sistema(o, log) {
  const ed = [];
  for (const [cam, [de, para]] of Object.entries(TEXTOS_DO_SISTEMA)) {
    const [grupo, chave] = cam.split("/");
    if (o.terms[grupo][chave] !== de) continue;
    o.terms[grupo][chave] = para;
    ed.push({ k: `terms/${cam}`, por: S(para) });
    log.push(`Sistema: "${de}" -> "${para}"`);
  }
  return ed;
}

function textoDaPele(o, log, f) {
  const ed = [];
  o.events.forEach((e, ie) =>
    (e ? e.pages : []).forEach((p, ip) =>
      p.list.forEach((c, i) => {
        if (c.code !== 126 || c.parameters[0] !== PELE_DE_GUARDA) return;
        if (c.parameters[1] !== 0) return;
        const j = p.list.findIndex((x, k) => k > i && x.code === 401),
          t = j < 0 ? "" : p.list[j].parameters[0];
        if (j > i + 6 || !t.includes("Pele pálida")) return;
        const novo = t.replace("Pele pálida", "Pele de guarda");
        p.list[j].parameters[0] = novo;
        ed.push({
          k: `events/${ie}/pages/${ip}/list/${j}/parameters/0`,
          por: S(novo),
        });
        log.push(`${f} evento ${e.id}: o texto diz Pele de guarda`);
      }),
    ),
  );
  return ed;
}

const gasta = (c) =>
  c.code === 126 &&
  c.parameters[0] === FRASCO_VERMELHO &&
  c.parameters[1] === 1;

function fimDoRamo(l, i) {
  let j = i + 1;
  while (
    j < l.length &&
    !([402, 403, 404].includes(l[j].code) && l[j].indent === l[i].indent)
  )
    j++;
  return j;
}
function mapa(o, log, f) {
  const ed = [];
  o.events.forEach(
    (e, ie) =>
      e &&
      e.pages.forEach((p, ip) => {
        const l = p.list,
          novo = [],
          base = `events/${ie}/pages/${ip}/list/`;
        for (let i = 0; i < l.length; i++) {
          novo.push(l[i]);
          if (l[i].code !== 402) continue;
          const t = l[i].parameters[1] || "";
          if (
            /Frasco vermelho/.test(t) &&
            !l.slice(i + 1, fimDoRamo(l, i)).some(gasta)
          ) {
            const c = {
              code: 126,
              indent: l[i].indent + 1,
              parameters: [FRASCO_VERMELHO, 1, 0, 1],
            };
            novo.push(c);
            ed.push({ k: base + i, depois: "," + S(c) });
            log.push(
              `${f} evento ${e.id}: usar o Frasco vermelho agora gasta o frasco`,
            );
          } else if (
            /Chave da cela F3/.test(t) &&
            l[i + 1] &&
            gasta(l[i + 1])
          ) {
            ed.push({ k: base + i, ate: base + (i + 1) });
            i++;
            log.push(
              `${f} evento ${e.id}: abrir com a chave não gasta mais o Frasco vermelho`,
            );
          }
        }
        p.list = novo;
      }),
  );
  return ed;
}

function insetos(o, log) {
  const e = o.events[EV_INSETOS],
    p = e && e.pages[1],
    i = p ? p.list.findIndex((c) => c.code === 126) : -1;
  if (i < 0 || p.list[i].parameters[0] !== FRASCO_AZUL)
    throw new Error(
      `${MAPA_INSETOS} evento ${EV_INSETOS}: não é o evento esperado`,
    );
  if (e.pages.length > 2 || p.list.some((c) => c.code === 123)) return [];
  const base = `events/${EV_INSETOS}/pages/1`,
    depois = JSON.parse(S(p)),
    c = { code: 123, indent: p.list[i].indent, parameters: ["A", 0] };
  depois.conditions.selfSwitchCh = "A";
  depois.conditions.selfSwitchValid = true;
  depois.list.splice(i - 2, 3);
  depois.list[i - 3].parameters = [
    '\\} "Mestre... estamos torcendo por você..."',
  ];
  p.list.splice(i + 1, 0, c);
  e.pages.push(depois);
  log.push(
    `${MAPA_INSETOS} evento ${EV_INSETOS}: os insetos dão o Frasco azul só uma vez`,
  );
  return [
    { k: `${base}/list/${i}`, depois: "," + S(c) },
    { k: base, depois: "," + S(depois) },
  ];
}

function armas(o, log) {
  const ed = [];
  for (const id of MACHADOS)
    o[id].traits.forEach((t, i) => {
      if (t.code !== 31 || t.dataId !== CONTUNDENTE) return;
      t.dataId = CORTANTE;
      ed.push({ k: `${id}/traits/${i}/dataId`, por: String(CORTANTE) });
      log.push(`${o[id].name}: elemento contundente -> cortante`);
    });
  const c = o[CLAYMORE_AMALDICOADA];
  if (c.animationId === ANIM_ESPADA_CURTA) {
    c.animationId = ANIM_ESPADA_GRANDE;
    ed.push({
      k: `${CLAYMORE_AMALDICOADA}/animationId`,
      por: String(ANIM_ESPADA_GRANDE),
    });
    log.push(`${c.name}: animação de espada curta -> de espada grande`);
  }
  return ed;
}

function guardasMoonless(o, log, f) {
  const ed = [];
  for (const id of GUARDAS_MOONLESS[f]) {
    const e = o.events[id];
    if (!e || !/moonless_guard/i.test(e.name))
      throw new Error(`${f} evento ${id}: não é um Guarda Moonless`);
    e.pages.forEach((p, ip) => {
      const novo = [];
      p.list.forEach((c, i) => {
        novo.push(c);
        const prox = p.list[i + 1];
        if (c.code !== 127 || c.parameters[0] !== CUTELO) return;
        if (prox && prox.code === 123) return;
        const marca = { code: 123, indent: c.indent, parameters: ["B", 0] };
        novo.push(marca);
        ed.push({
          k: `events/${id}/pages/${ip}/list/${i}`,
          depois: "," + S(marca),
        });
        log.push(`${f} evento ${id}: o guarda dá o Cutelo só uma vez`);
      });
      p.list = novo;
    });
  }
  return ed;
}

function moradorDaVila(o, log) {
  const ed = [],
    e = o.events[EV_MORADOR];
  if (!e || e.name !== "dwellerspear1")
    throw new Error(`${MAPA_VILA} evento ${EV_MORADOR}: não é o morador`);
  e.pages.forEach((p, ip) => {
    const l = p.list,
      i = l.findIndex(
        (c) => c.code === 127 && c.parameters[0] === LANCA_FERRO,
      );
    if (i < 0) return;
    let r = i;
    while (l[r].code !== 402) r--;
    const base = `events/${EV_MORADOR}/pages/${ip}/list/`,
      n = l[r].indent + 1;
    const jaRevistado = [
      { code: 111, indent: n, parameters: [2, "A", 0] },
      { code: 101, indent: n + 1, parameters: ["", 0, 0, 2] },
      {
        code: 401,
        indent: n + 1,
        parameters: ["O morador não tem nada de valor."],
      },
      { code: 115, indent: n + 1, parameters: [] },
      { code: 0, indent: n + 1, parameters: [] },
      { code: 412, indent: n, parameters: [] },
    ];
    l[i].parameters[0] = LANCA_RITUALISTICA;
    l.splice(r + 1, 0, ...jaRevistado);
    ed.push(
      { k: `${base}${i}/parameters/0`, por: String(LANCA_RITUALISTICA) },
      { k: base + r, depois: jaRevistado.map((c) => "," + S(c)).join("") },
    );
    log.push(
      `${MAPA_VILA} evento ${EV_MORADOR}: dá a Lança ritualística, e só uma vez`,
    );
  });
  return ed;
}

function corpoDoCahara(o, log, f) {
  const e = o.events[EV_CAHARA],
    l = e && e.name === "cahara_npc" ? e.pages[0].list : [],
    i = l.findIndex(
      (c) => c.code === 401 && /Vestes de couro/.test(c.parameters[0]),
    );
  if (i < 0)
    throw new Error(`${f} evento ${EV_CAHARA}: não é o corpo do Cahara`);
  if (l.some((c) => c.code === 128 && c.parameters[0] === VESTES_COURO))
    return [];
  const c = {
    code: 128,
    indent: l[i].indent,
    parameters: [VESTES_COURO, 0, 0, 1, false],
  };
  l.splice(i + 1, 0, c);
  log.push(`${f} evento ${EV_CAHARA}: o corpo do Cahara dá as Vestes de couro`);
  return [{ k: `events/${EV_CAHARA}/pages/0/list/${i}`, depois: "," + S(c) }];
}

function baus(o, log, f) {
  const ed = [];
  for (const id of BAUS[f]) {
    const e = o.events[id];
    if (!e || !/^chest1/.test(e.name))
      throw new Error(`${f} evento ${id}: não é o baú esperado`);
    e.pages.forEach((p, ip) =>
      p.list.forEach((c, i) => {
        const ant = p.list[i - 1];
        if (c.code !== 128 || c.parameters[0] !== VESTES_COURO) return;
        if (ant.code !== 401 || !/couro rígido/.test(ant.parameters[0])) return;
        c.parameters[0] = COURO_RIGIDO;
        ed.push({
          k: `events/${id}/pages/${ip}/list/${i}/parameters/0`,
          por: String(COURO_RIGIDO),
        });
        log.push(`${f} evento ${id}: o baú dá a Armadura de couro rígido`);
      }),
    );
  }
  return ed;
}

function estados(o, log) {
  const ed = [],
    e = o[GUARDA_BAIXA],
    t = e.traits;
  if (t.length === 1 && t[0].code === 12 && t[0].dataId === 3) {
    e.traits = [{ ...DANO_FISICO_RECEBIDO }];
    log.push(`${e.name}: agora aumenta em 25% o dano físico recebido`);
    ed.push({ k: `${GUARDA_BAIXA}/traits`, por: S(e.traits) });
  }

  for (const id of SANGRAMENTO_E_VENENO) {
    const nota = o[id].note.replace(/^max\(1, user\.hp.*\r?\n/m, "");
    if (nota === o[id].note) continue;
    o[id].note = nota;
    ed.push({ k: `${id}/note`, por: S(nota) });
    log.push(`Estado ${id} (${o[id].name}): sem o erro a cada turno`);
  }
  return ed;
}

function perdaDeEquilibrio(o, log) {
  const ed = [],
    troca = (k, obj, i, v) => {
      obj[i] = v;
      ed.push({ k: `${k}/${i}`, por: S(v) });
    };
  const condicoes = (t, p) => {
    const l = o[t].pages[p].list,
      i = l.findIndex(
        (c) =>
          c.code === 333 &&
          c.parameters[1] === 0 &&
          c.parameters[2] === DESEQUILIBRIO,
      );
    if (i < 2 || l[i - 1].code !== 111 || l[i - 2].code !== 111)
      throw new Error(`Tropa ${t}: perda de equilíbrio não achada`);
    return [i - 2, i - 1];
  };
  for (const [t, p, errados, certos] of PERNAS_TROCADAS) {
    let mudou = false;
    condicoes(t, p).forEach((i, n) => {
      const c = o[t].pages[p].list[i];
      if (c.parameters[1] === certos[n]) return;
      if (c.parameters[1] !== errados[n])
        throw new Error(`Tropa ${t}: interruptor inesperado`);
      troca(`${t}/pages/${p}/list/${i}/parameters`, c.parameters, 1, certos[n]);
      mudou = true;
    });
    if (mudou)
      log.push(`${o[t].name}: perde o equilíbrio pelas próprias pernas`);
  }
  {
    const [t, p, errados, certos] = PERNAS_DA_PRAGA;
    let mudou = false;
    condicoes(t, p).forEach((i, n) => {
      const c = o[t].pages[p].list[i];
      if (c.parameters[0] === 5) return;
      if (c.parameters[1] !== errados[n])
        throw new Error(`Tropa ${t}: interruptor inesperado`);
      troca(`${t}/pages/${p}/list/${i}`, c, "parameters", [5, certos[n], 1, 1]);
      mudou = true;
    });
    if (mudou) log.push("Praga maior: não usa mais as pernas de um guarda");
  }
  let mudou = false;
  const ph = o[HABITANTE_FEMEA].pages,
    posicao = ({ code, parameters: a }) =>
      code === 333 && a[1] === 0 && a[2] === 1
        ? 0
        : code === 111 && a[0] === 5 && a[2] === 1 && a[3] === 1
          ? 1
          : -1;
  if (ph[5].list.some((c) => posicao(c) === 0 && c.parameters[0] === 6))
    for (const ip of [5, 6])
      ph[ip].list.forEach((c, i) => {
        const q = posicao(c);
        if (q < 0) return;
        const novo = PARTES_DA_HABITANTE[c.parameters[q]];
        if (novo === undefined)
          throw new Error(`Tropa ${HABITANTE_FEMEA}: parte inesperada`);
        const k = `${HABITANTE_FEMEA}/pages/${ip}/list/${i}/parameters`;
        troca(k, c.parameters, q, novo);
        mudou = true;
      });
  ph.forEach((p, ip) =>
    p.list.forEach((c, i) => {
      const a = c.parameters,
        k = `${HABITANTE_FEMEA}/pages/${ip}/list/${i}/parameters`;
      if (c.code === 333 && a[2] === DESEQUILIBRIO && a[0] === 0)
        troca(k, a, 0, 6);
      else if (
        c.code === 111 &&
        a[0] === 5 &&
        a[1] === 0 &&
        a[2] === 1 &&
        a[3] === DESEQUILIBRIO
      )
        troca(k, a, 1, 6);
      else return;
      mudou = true;
    }),
  );
  if (mudou)
    log.push(
      "Habitante das cavernas (tropa 42): cada corte conta para a parte certa",
    );
  return ed;
}

function batalhas(o, log) {
  const ed = perdaDeEquilibrio(o, log);

  const praga = o[PRAGA_MAIOR].pages.findIndex(
    (p) =>
      p.conditions.turnEnding &&
      p.conditions.enemyValid &&
      p.conditions.enemyIndex === 0,
  );
  if (praga < 0) throw new Error("Praga maior: página do tronco não achada");
  const lp = o[PRAGA_MAIOR].pages[praga].list,
    mata = lp.findIndex((c) => c.code === 331 && c.parameters[0] === -1);
  if (mata < 0) throw new Error("Praga maior: comando que mata não achado");
  if (!lp.some((c) => c.code === 122 && c.parameters[0] === V_TURNOS)) {
    const c = {
      code: 122,
      indent: lp[mata].indent,
      parameters: [V_TURNOS, V_TURNOS, 0, 0, 4],
    };
    lp.splice(mata + 1, 0, c);
    ed.push({
      k: `${PRAGA_MAIOR}/pages/${praga}/list/${mata}`,
      depois: "," + S(c),
    });
    log.push("Praga maior: a luta termina quando o tronco morre");
  }

  for (const id of MAGOS_AMARELOS)
    o[id].pages.forEach((p, ip) => {
      const q = p.conditions;
      if (!q.switchValid || q.switchId !== S_CONTRA_MAGIA) return;
      p.list.forEach((c, i) => {
        if (c.code !== 122 || c.parameters[0] !== V_TURNOS) return;
        if (c.parameters[4] !== 1) return;
        c.parameters[4] = 0;
        ed.push({
          k: `${id}/pages/${ip}/list/${i}/parameters/4`,
          por: "0",
        });
        log.push(`Mago amarelo (tropa ${id}): a Contra-magia atrasa o ritual`);
      });
    });

  const bt = `${TRORTUR}/pages/0/list/`,
    lt = o[TRORTUR].pages[0].list,
    cond = lt.findIndex(
      (c) =>
        c.code === 111 &&
        c.parameters[0] === 0 &&
        c.parameters[1] === S_BUCKMAN_ESCONDIDO,
    );
  if (cond >= 0) {
    const entrega = lt.findIndex(
      (c) => c.code === 121 && c.parameters[0] === S_ENTREGAR_BUCKMAN,
    );
    if (entrega < 0) throw new Error("Trortur: entrega do Buckman não achada");
    const script =
      `!$gameSwitches.value(${S_BUCKMAN_ESCONDIDO}) || ` +
      `${S(CONVERSAS_BUCKMAN)}.some(function (c) { ` +
      `return $gameSelfSwitches.value([c[0], c[1], "A"]); })`;
    const c = {
      code: 121,
      indent: lt[entrega].indent,
      parameters: [S_BUCKMAN_ESCONDIDO, S_BUCKMAN_ESCONDIDO, 1],
    };
    lt[cond].parameters = [12, script];
    lt.splice(entrega + 1, 0, c);
    ed.push(
      { k: `${bt}${cond}/parameters`, por: S([12, script]) },
      { k: bt + entrega, depois: "," + S(c) },
    );
    log.push("Trortur: dá para entregar o Buckman encontrado na cela");
  }

  const doTalisma = (p) =>
    p.conditions.switchValid && p.conditions.switchId === S_TALISMA;
  const v = o[VALTEIL].pages;
  if (!v.some(doTalisma)) {
    const modelo = o[VESTIGIOS].pages.find(doTalisma);
    if (!modelo) throw new Error("Vestígios: página do talismã não achada");
    const nova = JSON.parse(S(modelo));
    ed.push({
      k: `${VALTEIL}/pages/${v.length - 1}`,
      depois: "," + S(nova),
    });
    v.push(nova);
    log.push("Valteil: o Talismã purificador interrompe a maldição");
  }
  return ed;
}

function moedaDoMatagal(o, log, f) {
  const id = MOEDAS_MATAGAL[f],
    p = o.events[id] && o.events[id].pages[1];
  if (!p || !p.conditions.selfSwitchValid)
    throw new Error(`${f} evento ${id}: não é a moeda esperada`);
  if (!p.conditions.switch1Valid || p.conditions.switch1Id !== S_MOEDA_VILA)
    return [];
  p.conditions.switch1Valid = false;
  log.push(`${f} evento ${id}: a Moeda da sorte só pode ser pega uma vez`);
  return [{ k: `events/${id}/pages/1/conditions/switch1Valid`, por: "false" }];
}

function cenaDeGroGoroth(o, log, f) {
  const p = o.events[EV_GRO_GOROTH] && o.events[EV_GRO_GOROTH].pages[1];
  if (
    !p ||
    !p.list.some((c) => c.code === 129 && c.parameters[0] === NASHRAH)
  )
    throw new Error(`${f} evento ${EV_GRO_GOROTH}: não é a cena esperada`);
  if (p.conditions.actorValid) return [];
  p.conditions.actorValid = true;
  p.conditions.actorId = NASHRAH;
  log.push(`${f} evento ${EV_GRO_GOROTH}: a cena exige Nas'hrah no grupo`);
  const base = `events/${EV_GRO_GOROTH}/pages/1/conditions/`;
  return [
    { k: base + "actorValid", por: "true" },
    { k: base + "actorId", por: String(NASHRAH) },
  ];
}

function cenaDoNosramus(o, log, f) {
  const { nosramus, gatilhos } = CENA_NOSRAMUS[f],
    ed = [];
  for (const id of [nosramus, ...gatilhos]) {
    const e = o.events[id];
    if (!e || !S(e).includes(String(S_NOSRAMUS_VISTO)))
      throw new Error(`${f} evento ${id}: não é a cena do Nosramus`);
    const antes = ed.length;
    e.pages.forEach((p, ip) =>
      p.list.forEach((c, i) => {
        if (c.code !== 205 || c.parameters[1].skippable) return;
        c.parameters[1].skippable = true;
        ed.push({
          k: `events/${id}/pages/${ip}/list/${i}/parameters/1/skippable`,
          por: "true",
        });
      }),
    );
    if (ed.length > antes)
      log.push(`${f} evento ${id}: a cena do Nosramus não trava mais`);
  }
  return ed;
}

function portaDaCelaDoLegarde(o, log, f) {
  const e = o.events[EV_GUARDA_ELITE],
    ed = [];
  if (!e || e.name !== "eliteguard1")
    throw new Error(`${f} evento ${EV_GUARDA_ELITE}: não é o guarda de elite`);
  e.pages.forEach((p, ip) => {
    const l = p.list,
      i = l.findIndex(
        (c) => c.code === 121 && c.parameters[0] === S_GUARDA_ELITE_MORTO,
      );
    if (i < 0 || l[i + 1].code === 111) return;
    const n = l[i].indent,
      novos = FRENTE_DAS_CELAS.flatMap(([x, y, px, py]) => [
        {
          code: 111,
          indent: n,
          parameters: [12, `$gameMap.event(this.eventId()).pos(${x}, ${y})`],
        },
        { code: 203, indent: n + 1, parameters: [0, 0, px, py, 0] },
        { code: 0, indent: n + 1, parameters: [] },
        { code: 412, indent: n, parameters: [] },
      ]);
    l.splice(i + 1, 0, ...novos);
    ed.push({
      k: `events/${EV_GUARDA_ELITE}/pages/${ip}/list/${i}`,
      depois: novos.map((c) => "," + S(c)).join(""),
    });
  });
  if (ed.length)
    log.push(
      `${f} evento ${EV_GUARDA_ELITE}: o corpo do guarda não tapa mais as portas das celas`,
    );
  return ed;
}

function itemInfinito(o, log, f) {
  const [id, item] = ITENS_INFINITOS[f],
    e = o.events[id],
    l = e.pages[0].list;
  if (e.pages.length === 1 && l.length === 1 && l[0].code === 0) return [];
  if (l.length !== 2 || l[0].code !== 126 || l[0].parameters[0] !== item)
    throw new Error(`${f} evento ${id}: não é o evento esperado`);
  l.shift();
  log.push(`${f} evento ${id}: o ponto invisível não dá mais itens`);
  return [{ k: `events/${id}/pages/0/list`, por: S(l) }];
}

function escadas(o, log, f) {
  const ed = [];
  for (const [id, [de, para]] of Object.entries(ESCADAS[f])) {
    let achou = false;
    o.events[id].pages.forEach((p, ip) =>
      p.list.forEach((c, i) => {
        if (c.code !== 201 || c.parameters[0] !== 0) return;
        if (c.parameters[2] === para) achou = true;
        if (c.parameters[2] !== de) return;
        achou = true;
        c.parameters[2] = para;
        ed.push({
          k: `events/${id}/pages/${ip}/list/${i}/parameters/2`,
          por: String(para),
        });
        log.push(`${f} evento ${id}: a escada não leva mais para a parede`);
      }),
    );
    if (!achou) throw new Error(`${f} evento ${id}: não é a escada esperada`);
  }
  return ed;
}

function nomes(o, log, f) {
  const ed = [];
  for (const [id, [de, para]] of Object.entries(NOMES[f])) {
    if (o[id].name !== de) continue;
    o[id].name = para;
    ed.push({ k: `${id}/name`, por: S(para) });
    log.push(`${de} -> ${para}`);
  }
  return ed;
}

function grafia(o, log, f) {
  const ed = [];
  (function olha(x, cam) {
    for (const k in x) {
      const v = x[k];
      if (v && typeof v === "object") olha(v, cam + k + "/");
      else if (typeof v === "string") {
        const novo = GRAFIA.reduce((t, [de, para]) => t.replaceAll(de, para), v);
        if (novo === v) continue;
        x[k] = novo;
        ed.push({ k: cam + k, por: S(novo) });
      }
    }
  })(o, "");
  if (ed.length) log.push(`${f}: ${ed.length} nome(s) padronizado(s)`);
  return ed;
}

function nomesDosFrascos(o, log, f) {
  const ed = [];
  o.events.forEach((e, id) => {
    if (!e) return;
    e.pages.forEach((p, ip) =>
      p.list.forEach((c, i) => {
        if (c.code !== 401) return;
        const troca = NOMES_DOS_FRASCOS.find(([de]) => de === c.parameters[0]);
        if (!troca) return;
        const [, item, para] = troca;
        if (
          !p.list
            .slice(Math.max(0, i - 4), i + 5)
            .some((x) => x.code === 126 && x.parameters[0] === item)
        )
          throw new Error(`${f} evento ${id}: o frasco do texto não é entregue`);
        c.parameters[0] = para;
        ed.push({
          k: `events/${id}/pages/${ip}/list/${i}/parameters/0`,
          por: S(para),
        });
      }),
    );
  });
  if (ed.length) log.push(`${f}: ${ed.length} texto(s) com o nome certo do frasco`);
  return ed;
}

const juntar =
  (...fs) =>
  (o, log, f) =>
    fs.flatMap((corrigir) => corrigir(o, log, f));

const CORRECOES = {
  "Items.json": itens,
  "Weapons.json": armas,
  "Armors.json": armaduras,
  "CommonEvents.json": amaldicoarArmas,
  "System.json": sistema,
  "States.json": estados,
  "Troops.json": batalhas,
  ...Object.fromEntries(MAPAS.map((f) => [f, mapa])),
  [MAPA_INSETOS]: insetos,
  ...Object.fromEntries(
    Object.keys(GUARDAS_MOONLESS).map((f) => [f, guardasMoonless]),
  ),
  [MAPA_VILA]: moradorDaVila,
  ...Object.fromEntries(
    Object.keys(MOEDAS_MATAGAL).map((f) => [f, moedaDoMatagal]),
  ),
  [MAPA_GRO_GOROTH]: cenaDeGroGoroth,
  [MAPA_CELA_LEGARDE]: portaDaCelaDoLegarde,
  ...Object.fromEntries(
    Object.keys(CENA_NOSRAMUS).map((f) => [
      f,
      MAPAS_CAHARA.includes(f)
        ? juntar(corpoDoCahara, cenaDoNosramus)
        : cenaDoNosramus,
    ]),
  ),
  ...Object.fromEntries(Object.keys(BAUS).map((f) => [f, baus])),
};

for (const f of MAPAS_PELE)
  CORRECOES[f] = CORRECOES[f] ? juntar(textoDaPele, CORRECOES[f]) : textoDaPele;

for (const [lista, corrigir] of [
  [Object.keys(ITENS_INFINITOS), itemInfinito],
  [Object.keys(ESCADAS), escadas],
  [Object.keys(NOMES), nomes],
  [MAPAS_FRASCOS, nomesDosFrascos],
  [MAPAS_GRAFIA, grafia],
])
  for (const f of lista)
    CORRECOES[f] = CORRECOES[f] ? juntar(corrigir, CORRECOES[f]) : corrigir;
for (const f of ARQUIVOS_GRAFIA)
  CORRECOES[f] = CORRECOES[f] ? juntar(CORRECOES[f], grafia) : grafia;

const d = new Date(),
  z = (n) => String(n).padStart(2, "0");
const bdir = path.join(
  RAIZ,
  "backups",
  `itens-${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}`,
);
const saidas = [];
for (const [f, corrigir] of Object.entries(CORRECOES)) {
  const p = path.join(DATA, f),
    raw = fs.readFileSync(p, "utf8"),
    o = JSON.parse(raw),
    log = [];
  const ed = corrigir(o, log, f);
  if (!ed.length) continue;
  log.forEach((x) => console.log(x));
  const pos = trechos(
    raw,
    new Set(ed.flatMap((e) => (e.ate ? [e.k, e.ate] : [e.k]))),
  );
  const cortes = ed
    .map((e) => {
      const [a, b] = pos.get(e.k);
      return e.por !== undefined
        ? [a, b, e.por]
        : e.ate
          ? [b, pos.get(e.ate)[1], ""]
          : [b, b, e.depois];
    })
    .sort((x, y) => y[0] - x[0]);
  let novo = raw;
  for (const [a, b, t] of cortes) novo = novo.slice(0, a) + t + novo.slice(b);
  if (S(JSON.parse(novo)) !== S(o))
    throw new Error(
      f + ": o resultado não bate com o esperado, nada foi gravado",
    );
  saidas.push([f, p, raw, novo]);
}
console.log(`\n${saidas.length} arquivo(s) a gravar.`);
if (gravar && saidas.length) {
  fs.mkdirSync(bdir, { recursive: true });
  for (const [f, , raw] of saidas) fs.writeFileSync(path.join(bdir, f), raw);
  for (const [, p, , novo] of saidas) fs.writeFileSync(p, novo);
  console.log("Gravado. Backup em " + bdir);
} else if (!gravar) console.log("Simulação: nada foi gravado.");
