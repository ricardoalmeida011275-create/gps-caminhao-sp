// RODADA 2 – acrescenta cidades (e rodovias estaduais de SP) ao restricoes-cidades.js SEM mexer na Rodada 1.
// Lê o arquivo atual, guarda tudo que é da rodada 1 como está (regras, traçado e limites) e põe no fim o que é da rodada 2.
// Pode rodar quantas vezes quiser: a parte da rodada 2 é refeita do zero a cada vez.
// Uso: node ferramentas/montar-rodada2.mjs   (cache em CACHE_CIDADES, padrão ./cache-cidades)
// Ruas: OpenStreetMap (© colaboradores do OpenStreetMap, ODbL). Limites: IBGE. Levantamento: PROGRESSO.md (RODADA 2).
import fs from "fs";
import { fileURLToPath } from "node:url";
const RAIZ = fileURLToPath(new URL("..", import.meta.url));
const ARQ = RAIZ + "restricoes-cidades.js";
const CACHE = process.env.CACHE_CIDADES || "cache-cidades"; fs.mkdirSync(CACHE, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const OVPS = ["https://maps.mail.ru/osm/tools/overpass/api/interpreter", "https://overpass.private.coffee/api/interpreter", "https://overpass-api.de/api/interpreter"];
let nOvp = 0;
async function pegar(url0, corpo, nome) {
  const arq = CACHE + "/" + nome + ".json";
  if (fs.existsSync(arq)) return JSON.parse(fs.readFileSync(arq, "utf8"));
  for (let t = 0; t < 10; t++) {
    const url = url0 === "overpass" ? OVPS[(t + nOvp++) % OVPS.length] : url0;
    try {
      const r = await fetch(url, corpo ? { method: "POST", body: "data=" + encodeURIComponent(corpo), headers: { "User-Agent": "rota-liberada-montagem", "Content-Type": "application/x-www-form-urlencoded" } } : { headers: { "User-Agent": "rota-liberada-montagem" } });
      if (!r.ok) throw new Error(r.status);
      const j = await r.json();
      if (j.remark && /error|timed out|out of memory/i.test(j.remark)) throw new Error("resposta incompleta: " + j.remark.slice(0, 60));
      fs.writeFileSync(arq, JSON.stringify(j)); return j;
    } catch (e) { console.error("tentando de novo", nome, e.message); await sleep(Math.min(90000, 8000 * Math.pow(1.5, t))); }
  }
  throw new Error("falhou " + nome);
}
async function limiteIBGE(ibge) {
  const m = await pegar(`https://servicodados.ibge.gov.br/api/v3/malhas/municipios/${ibge}?formato=application/vnd.geo%2Bjson&qualidade=maxima`, null, "ibge3-" + ibge);
  return m.features ? m.features[0].geometry : m.geometry;
}
function dentroPol(p, g) {
  const pols = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
  return pols.some(pol => { let d = false; const r = pol[0];
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j];
      if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) d = !d; }
    return d; });
}
function norm(s) { return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }
function dist(a, b) { const k = 111320, c = Math.cos(a[1] * Math.PI / 180); return Math.hypot((a[0] - b[0]) * k * c, (a[1] - b[1]) * k); }
function cortar(coords, ok) {
  const partes = []; let atual = [];
  coords.forEach(p => { if (ok(p)) atual.push(p); else { if (atual.length > 1) partes.push(atual); atual = []; } });
  if (atual.length > 1) partes.push(atual);
  return partes;
}
const todasRuas = {};
async function ruasDaCidade(ibge) {
  if (!todasRuas[ibge]) {
    const g = await limiteIBGE(ibge);
    const pts = (g.type === "Polygon" ? [g.coordinates] : g.coordinates).flat(2);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const filtro = `(${Math.min(...ys) - 0.005},${Math.min(...xs) - 0.005},${Math.max(...ys) + 0.005},${Math.max(...xs) + 0.005})`;
    let el = (await pegar("overpass", `[out:json][timeout:180];way[highway][name]${filtro};out geom tags;`, "caixa-" + ibge)).elements.filter(e => e.geometry);
    el = el.filter(e => { const m = e.geometry[Math.floor(e.geometry.length / 2)]; return dentroPol([m.lon, m.lat], g); });
    todasRuas[ibge] = el;
  }
  return todasRuas[ibge];
}
// Mais leve: só as vias com nome parecido (chave = expressão do Overpass), perto de um ponto
async function ruasPorChave(ibge, chave, centro, raio, nome) {
  const g = await limiteIBGE(ibge);
  const q = `[out:json][timeout:120];way[highway][name~"${chave}",i](around:${raio},${centro[1]},${centro[0]});out geom tags;`;
  return (await pegar("overpass", q, "chave-" + nome)).elements.filter(e => e.geometry && (() => { const m = e.geometry[Math.floor(e.geometry.length / 2)]; return dentroPol([m.lon, m.lat], g); })());
}
const casa = (padrao, nome) => padrao.split(/\|(?![^(]*\))/).some(y => new RegExp(norm(y), "i").test(norm(nome)));
async function lugar(ibge, nomeLugar) {
  const q = `[out:json][timeout:60];area["IBGE:GEOCODIGO"="${ibge}"]->.a;(node[place][name="${nomeLugar}"](area.a););out center;`;
  const e = (await pegar("overpass", q, "lugar-" + ibge + "-" + nomeLugar.replace(/\W/g, ""))).elements[0];
  if (!e) throw new Error("lugar não achado " + nomeLugar);
  return [e.lon, e.lat];
}
// Anel: polígono a partir das vias que formam o contorno (para cada grau em volta do centro, o ponto mais perto das vias do anel)
function anel(pontos, ctr, maxDist) {
  const bins = {};
  pontos.forEach(p => { if (maxDist && dist(p, ctr) > maxDist) return;
    const a = Math.round(Math.atan2(p[1] - ctr[1], (p[0] - ctr[0]) * Math.cos(ctr[1] * Math.PI / 180)) * 180 / Math.PI);
    const d = dist(p, ctr); if (!bins[a] || d < bins[a][0]) bins[a] = [d, p]; });
  // tira "espinhos": ponto muito mais longe (ou mais perto) que os vizinhos de ±8 graus
  for (let volta = 0; volta < 3; volta++) {
    const tirar = [];
    Object.keys(bins).forEach(k => { const a = +k, viz = [];
      for (let b = -8; b <= 8; b++) { if (!b) continue; let c = a + b; if (c >= 180) c -= 360; if (c < -180) c += 360; if (bins[c]) viz.push(bins[c][0]); }
      if (viz.length < 4) return; viz.sort((x, y) => x - y); const med = viz[Math.floor(viz.length / 2)];
      if (bins[a][0] > med * 1.2 || bins[a][0] < med * 0.8) tirar.push(a); });
    tirar.forEach(a => delete bins[a]);
  }
  const r = [];
  for (let a = -180; a < 180; a++) if (bins[a]) r.push([+bins[a][1][0].toFixed(6), +bins[a][1][1].toFixed(6)]);
  r.push(r[0]);
  return { anel: r, faltam: 360 - Object.keys(bins).length };
}


// Rodovia: trecho por quilômetro. Pega as pistas pela "ref" do OSM, mede a distância ao longo da estrada a partir do km inicial
// (a estrada segue mais ou menos num rumo só, então os pontos são ordenados nesse rumo) e fica com o trecho pedido.
async function trechoRodovia(o, nome) {
  const q = `[out:json][timeout:150];way[highway~"^(motorway|trunk|primary)$"][ref~"${o.ref}"](${o.caixa.join(",")});out geom tags;`;
  const ws = (await pegar("overpass", q, "rod-" + nome)).elements.filter(e => e.geometry && (!o.nome || new RegExp(o.nome, "i").test(e.tags.name || "")));
  const rumo = [o.rumo[0] - o.inicio[0], o.rumo[1] - o.inicio[1]], tam = Math.hypot(rumo[0], rumo[1]), u = [rumo[0] / tam, rumo[1] / tam];
  const proj = p => (p[0] - o.inicio[0]) * u[0] + (p[1] - o.inicio[1]) * u[1];
  // linha central: média dos pontos em fatias de 0,002 grau no rumo; o km de cada fatia sai somando os pedaços
  const fatias = {};
  ws.forEach(w => w.geometry.forEach(g => { const p = [g.lon, g.lat], t = proj(p); if (t < -0.01) return; const k = Math.floor(t / 0.002);
    (fatias[k] = fatias[k] || []).push(p); }));
  const ks = Object.keys(fatias).map(Number).sort((a, b) => a - b), km = {};
  let acum = o.kmInicio, ant = null;
  ks.forEach(k => { const f = fatias[k], c = [f.reduce((a, p) => a + p[0], 0) / f.length, f.reduce((a, p) => a + p[1], 0) / f.length];
    if (ant) acum += (o.sentido || 1) * dist(ant, c) / 1000; km[k] = acum; ant = c; });
  const kmDe = p => { const k = Math.floor(proj(p) / 0.002); return km[k]; };
  const ok = p => { const x = kmDe(p); return x != null && x >= Math.min(o.kmDe, o.kmAte) && x <= Math.max(o.kmDe, o.kmAte); };
  const partes = [];
  ws.forEach(w => cortar(w.geometry.map(g => [g.lon, g.lat]), ok).forEach(pt => partes.push({ nome: w.tags.name || o.ref, coords: pt })));
  console.log("   rodovia", o.ref, "pistas:", ws.length, "pedaços no trecho:", partes.length, "km medidos até", Math.round(acum));
  return partes;
}
// Faixa em volta do trecho (para as rodovias "a confirmar": aviso amarelo): quadradinhos de ~700 m juntados num MultiPolygon
function faixa(partes) {
  const qs = [], vistos = new Set();
  partes.forEach(pt => pt.coords.forEach(p => { const k = Math.round(p[0] / 0.004) + ":" + Math.round(p[1] / 0.004); if (vistos.has(k)) return; vistos.add(k);
    const x = Math.round(p[0] / 0.004) * 0.004, y = Math.round(p[1] / 0.004) * 0.004, r = 0.0035;
    qs.push([[[+(x - r).toFixed(5), +(y - r).toFixed(5)], [+(x + r).toFixed(5), +(y - r).toFixed(5)], [+(x + r).toFixed(5), +(y + r).toFixed(5)], [+(x - r).toFixed(5), +(y + r).toFixed(5)], [+(x - r).toFixed(5), +(y - r).toFixed(5)]]]); }));
  return { type: "MultiPolygon", coordinates: qs };
}

/* ======================= LEVANTAMENTO DA RODADA 2 ======================= */
const TODOS = [0, 1, 2, 3, 4, 5, 6], SEG_SEX = [1, 2, 3, 4, 5], SAB = [6];
const C = [];
// cidade já cadastrada (ex.: "sem restrição" na 1ª pesquisa) e refeita depois: o cadastro novo substitui o antigo
function cidade(o) { const v = Object.assign({ rodada: 2, conferido: "2026-12-22", regras: [] }, o), i = C.findIndex(c => c.id === v.id); if (i >= 0) C[i] = v; else C.push(v); }

// ---------- ITEM 1 – SP FASE 2: CONFIRMADAS ----------
cidade({ id: "campinas", nome: "Campinas", uf: "SP", ibge: "3509502", status: "confirmada", grupo: "SP Fase 2",
  fonte: { orgao: "Prefeitura de Campinas (Secretaria de Transportes / EMDEC)", doc: "Resolução SETRANSP nº 079", data: "17/02/2017", link: "https://bibliotecajuridica.campinas.sp.gov.br/index/visualizaroriginal/id/130887" },
  veiculos: "Veículo de carga acima de 6,30 m (Anel Rebouças) ou acima de 14 m (Anel Rodoviário e Nova Aparecida). Livres: VUC (até 6,30 m), emergência e utilidade pública; com autorização ACC/ACM da EMDEC só seg–sex 9h–16h e sáb 6h–9h.",
  regras: [
    { id: "reboucas", nome: "Campinas – dentro do Anel Eng. Rebouças", curto: "Anel Rebouças (Campinas)", tipo: "area",
      hora: "Carga acima de 6,30 m: seg a sex 6h–20h · sáb 6h–14h", horarios: [{ dias: SEG_SEX, de: 6, ate: 20 }, { dias: SAB, de: 6, ate: 14 }],
      livreAte: { comprimento: 6.3 },
      desenho: { anel: { centro: [-47.0605, -22.9060], max: 3500, chave: "Pompeu|Kassab|Magalh|Neves|Sim.es|Monte Castelo|Ayrton Senna|Oeste|Souza Campos|Prestes|Gusm|Penteado|Garre|Theodureto|Sm.nio|Sarmento|Vilac|Monte Alegre", ruas: ["Abelardo Pompeu do Amaral$", "Pedro Salom[aã]o Jos[eé] Kassab$", "Magalh[aã]es Teixeira$", "Pl[ií]nio Pereira Neves$", "[AÂ]ngelo Sim[oõ]es$", "^Avenida Monte Castelo$", "Ayrton Senna da Silva$", "Princesa d'?Oeste$", "Jos[eé] de Souza Campos$", "J[uú]lio Prestes$", "Lu[ií]sa de Gusm[aã]o$", "Heitor Penteado$", "Almeida Garret?t?$", "Theodureto de Almeida Camargo$", "Lu[ií]s Sm[aâ]nio$", "^Avenida Andrade Neves$", "Alberto Sarmento$", "Joaquim Vilac$", "Bar[aã]o de Monte Alegre$"] } } },
    { id: "anelrod", nome: "Campinas – dentro do Anel Rodoviário (D. Pedro I, Anhanguera e SP-083)", curto: "Anel Rodoviário (Campinas)", tipo: "area",
      hora: "Carga acima de 14 m: seg a sex 6h–9h e 16h–20h · sáb 9h–14h (as rodovias do anel e os acessos sinalizados são liberados)",
      horarios: [{ dias: SEG_SEX, de: 6, ate: 9 }, { dias: SEG_SEX, de: 16, ate: 20 }, { dias: SAB, de: 9, ate: 14 }], livreAte: { comprimento: 14 },
      desenho: { anelRodovias: { centro: [-47.0605, -22.9060], refs: ["SP-065", "SP-330", "SP-083"], max: 16000 } } },
    { id: "aparecida", nome: "Campinas – Distrito de Nova Aparecida", curto: "Nova Aparecida (Campinas)", tipo: "area",
      hora: "Passagem de carga acima de 14 m proibida todos os dias, o dia todo",
      horarios: [{ dias: TODOS, de: 0, ate: 24 }, { feriado: true, de: 0, ate: 24 }], livreAte: { comprimento: 14 },
      desenho: { relacao: 3028335 } }] });

cidade({ id: "sao-sebastiao", nome: "São Sebastião", uf: "SP", ibge: "3550704", status: "confirmada", grupo: "SP Fase 2 (porto)",
  fonte: { orgao: "Prefeitura de São Sebastião", doc: "Decreto nº 9.635", data: "17/04/2025", link: "https://www.saosebastiao.sp.gov.br/sistemas/oficialdocs/arquivos/04259635.pdf" },
  veiculos: "Proibido para caminhão com MAIS DE 3 EIXOS (trânsito e estacionamento). Livres: até 3 eixos; com AET da prefeitura (emplacados na cidade, serviço essencial, transbordo, perecíveis).",
  regras: [{ id: "zrcc", nome: "São Sebastião – Zona de Restrição de Caminhões (ZRCC)", curto: "ZRCC de São Sebastião", tipo: "via",
    hora: "Todos os dias, o dia todo (caminhão com mais de 3 eixos)", horarios: [{ dias: TODOS, de: 0, ate: 24, eixosMin: 4 }, { feriado: true, de: 0, ate: 24, eixosMin: 4 }],
    livreAte: { eixos: 3 }, perto: { lugar: "São Sebastião", raio: 7000 }, manter: (p, nome) => !/Benedito/i.test(nome) || dist(p, [-45.4071, -23.8028]) < 1500, chave: "Teixeira|Hip.?p?olito|Lobo Vian|Altino Arantes|Duque de Caxias|Auta Pinder|Soares|Carrijo|Benedito|Machado Rosa",
    ruas: ["Manoel Teixeira$", "Manoel Hip[oó]lito do Rego$|Manoel Hyppolito do Rego$", "Guarda[- ]Mor Lobo Vian?na$", "Altino Arantes$", "^Rua Duque de Caxias$", "Auta Pinder$", "Crist[oó]v[aã]o Soares$", "Dario Leite Carrijo$", "^Rua S[aã]o Benedito$", "Jos[eé] Machado Rosa$"] }] });

// ---------- ITEM 1: A CONFIRMAR (só aviso amarelo) ----------
const AC = [
  ["sorocaba", "Sorocaba", "SP", "3552205", "Prefeitura de Sorocaba (SEMOB/URBES)", "Resolução SEMOB nº 02/2025 (Av. Dom Aguirre e Av. Carlos Reinaldo Mendes); texto oficial fora do ar"],
  ["ribeirao-preto", "Ribeirão Preto", "SP", "3543402", "Prefeitura de Ribeirão Preto", "PlanMob 2022 cita restrição de carga no Quadrilátero Central (22h–8h); decreto não achado"],
  ["sao-jose-campos", "São José dos Campos", "SP", "3549904", "Prefeitura de São José dos Campos", "notícia oficial de 2017 cita caminhão proibido no Centro seg–sáb 9h–19h; decreto não achado"],
  ["piracicaba", "Piracicaba", "SP", "3538709", "Prefeitura de Piracicaba (SEMUTTRAN)", "caminhão acima de 3 eixos só com autorização; lei/decreto não achado"],
  ["indaiatuba", "Indaiatuba", "SP", "3520509", "Prefeitura de Indaiatuba", "Decreto nº 11.969 citado em reportagem; texto oficial não achado"],
  ["jacarei", "Jacareí", "SP", "3524402", "Prefeitura de Jacareí", "Rota de Cargas Pesadas (acima de 8 t, pico 7h–9h e 17h–19h) só em reportagens"],
  ["tatui", "Tatuí", "SP", "3554003", "Prefeitura de Tatuí", "Decreto nº 9.449/2009 cria Zonas com Restrição (ZRC); PDF oficial não abre"]
];
AC.forEach(a => cidade({ id: a[0], nome: a[1], uf: a[2], ibge: a[3], status: "a_confirmar", grupo: "SP Fase 2", fonte: { orgao: a[4], doc: a[5], data: "", link: "" } }));

// ---------- ITEM 1: SEM RESTRIÇÃO ENCONTRADA ----------
[["sao-jose-rio-preto", "São José do Rio Preto", "3549805"], ["jundiai", "Jundiaí", "3525904"], ["santos", "Santos", "3548500"], ["bauru", "Bauru", "3506003"],
 ["franca", "Franca", "3516200"], ["praia-grande", "Praia Grande", "3541000"], ["sao-vicente", "São Vicente", "3551009"], ["taubate", "Taubaté", "3554102"],
 ["limeira", "Limeira", "3526902"], ["guaruja", "Guarujá", "3518701"], ["sumare", "Sumaré", "3552403"], ["sao-carlos", "São Carlos", "3548906"],
 ["araraquara", "Araraquara", "3503208"], ["marilia", "Marília", "3529005"], ["americana", "Americana", "3501608"], ["hortolandia", "Hortolândia", "3519071"],
 ["presidente-prudente", "Presidente Prudente", "3541406"], ["rio-claro", "Rio Claro", "3543907"], ["aracatuba", "Araçatuba", "3502804"],
 ["santa-barbara", "Santa Bárbara d'Oeste", "3545803"], ["braganca", "Bragança Paulista", "3507605"], ["itu", "Itu", "3523909"], ["pindamonhangaba", "Pindamonhangaba", "3538006"],
 ["atibaia", "Atibaia", "3504107"], ["itapetininga", "Itapetininga", "3522307"], ["mogi-guacu", "Mogi Guaçu", "3530706"], ["botucatu", "Botucatu", "3507506"],
 ["caraguatatuba", "Caraguatatuba", "3510500"], ["salto", "Salto", "3545209"], ["jau", "Jaú", "3525300"], ["araras", "Araras", "3503307"], ["votorantim", "Votorantim", "3557006"],
 ["sertaozinho", "Sertãozinho", "3551702"], ["valinhos", "Valinhos", "3556206"], ["barretos", "Barretos", "3505500"], ["itatiba", "Itatiba", "3523404"], ["birigui", "Birigui", "3506508"],
 ["guaratingueta", "Guaratinguetá", "3518404"], ["catanduva", "Catanduva", "3511102"], ["varzea-paulista", "Várzea Paulista", "3556503"], ["cubatao", "Cubatão", "3513504"],
 ["itanhaem", "Itanhaém", "3522109"], ["paulinia", "Paulínia", "3536505"], ["ourinhos", "Ourinhos", "3534708"], ["assis", "Assis", "3504008"]]
  .forEach(a => cidade({ id: a[0], nome: a[1], uf: "SP", ibge: a[2], status: "sem_restricao", grupo: "SP Fase 2", fonte: { orgao: "Prefeitura de " + a[1], doc: "nenhum decreto encontrado", data: "", link: "" } }));

// (itens 2 a 5 entram aqui, um de cada vez)
const extra = RAIZ + "ferramentas/rodada2-itens.mjs";
// acrescentarR1: só ACRESCENTA a uma cidade da rodada 1 (texto "detalhe", fonte com link e contornos extras do aviso), sem tirar nada dela
const ACR = {}; function acrescentarR1(id, o) { ACR[id] = o; }
if (fs.existsSync(extra)) (await import("file://" + extra)).default({ cidade, acrescentarR1, TODOS, SEG_SEX, SAB });
// ATE_ITEM=2 monta só SP (item 2 do pedido novo); sem a variável, entram todos os itens prontos
const ATE = +(process.env.ATE_ITEM || 99);
for (let i = C.length - 1; i >= 0; i--) { if ((C[i].item || 2) > ATE) C.splice(i, 1); else delete C[i].item; }

/* ======================= DESENHO ======================= */
const feicoes = [], limites = [];
function addLinha(tipo, nome, coords) { feicoes.push({ type: "Feature", properties: { tipo, nome }, geometry: { type: "LineString", coordinates: coords.map(p => [+p[0].toFixed(6), +p[1].toFixed(6)]) } }); }
const arred = a => Array.isArray(a[0]) ? a.map(arred) : [+a[0].toFixed(4), +a[1].toFixed(4)];
for (const c of C) {
  if (c.status !== "sem_restricao" && c.ibge && !c.limiteArq) {
    const g = await limiteIBGE(c.ibge);
    limites.push({ type: "Feature", properties: { cidade: c.id }, geometry: { type: g.type, coordinates: arred(g.coordinates) } });
  }
  // limiteArq: o aviso "a confirmar" vale só dentro destes contornos (e não na cidade toda)
  if (c.limiteArq) c.limiteArq.forEach(a => limites.push({ type: "Feature", properties: { cidade: c.id }, geometry: { type: "Polygon", coordinates: [arred(JSON.parse(fs.readFileSync(new URL("desenhos/" + a, import.meta.url))))] } }));
  delete c.limiteArq;
  if (c.rodoviaAviso) c.limite = faixa(await trechoRodovia(c.rodoviaAviso, c.id));
  delete c.rodoviaAviso;
  if (c.limite) limites.push({ type: "Feature", properties: { cidade: c.id }, geometry: c.limite });
  delete c.limite;
  if (c.status !== "confirmada") continue;
  console.log("==", c.nome);
  for (const r of c.regras) {
    const tipo = "c_" + c.id.replace(/-/g, "_") + "_" + r.id; r.tipoMapa = tipo;
    if (r.feicoesProntas) { r.feicoesProntas.forEach(f => feicoes.push({ type: "Feature", properties: { tipo, nome: f.nome }, geometry: f.geometry })); delete r.feicoesProntas; }
    let centro = null;
    if (r.perto) centro = r.perto.ponto || await lugar(c.ibge, r.perto.lugar);
    const ok = (p, nome) => (!centro || dist(p, centro) <= r.perto.raio) && (!r.manter || r.manter(p, nome || ""));
    if (r.ruas) {
      const base = r.chave ? await ruasPorChave(c.ibge, r.chave, centro, r.perto.raio, c.id + "-" + r.id) : await ruasDaCidade(c.ibge);
      const ws = base.filter(w => r.ruas.some(x => casa(x, w.tags.name)));
      const achou = {};
      for (const w of ws) {
        const x = r.ruas.find(x => casa(x, w.tags.name));
        cortar(w.geometry.map(p => [p.lon, p.lat]), p => ok(p, w.tags.name)).forEach(parte => { addLinha(tipo, w.tags.name, parte); achou[x] = (achou[x] || 0) + 1; });
      }
      r.ruas.forEach(x => console.log("  ", achou[x] ? "ok " + achou[x] : "FALTOU", x));
    }
    if (r.rodovia) (await trechoRodovia(r.rodovia, c.id + "-" + r.id)).forEach(pt => addLinha(tipo, pt.nome, pt.coords));
    delete r.rodovia;
    const d = r.desenho || {};
    // poligono: cantos tirados do mapa (lon, lat), um pouco para dentro das ruas de contorno, que são livres
    if (d.poligonoArq) d.poligono = JSON.parse(fs.readFileSync(new URL("desenhos/" + d.poligonoArq, import.meta.url)));   // contorno salvo (cruzamentos das ruas do decreto)
    // geoArq: contorno pronto (Polygon ou MultiPolygon), ex.: bairros do decreto ou a cidade inteira do IBGE
    if (d.geoArq) { const g = JSON.parse(fs.readFileSync(new URL("desenhos/" + d.geoArq, import.meta.url)));   // o app lê um Polygon por feição: MultiPolygon vira várias
      (g.type === "MultiPolygon" ? g.coordinates : [g.coordinates]).forEach(c => feicoes.push({ type: "Feature", properties: { tipo, nome: r.nome }, geometry: { type: "Polygon", coordinates: c } })); }
    if (d.poligono) feicoes.push({ type: "Feature", properties: { tipo, nome: r.nome }, geometry: { type: "Polygon", coordinates: [d.poligono.concat([d.poligono[0]])] } });
    if (d.anel) {
      const base = d.anel.chave ? await ruasPorChave(c.ibge, d.anel.chave, d.anel.centro, d.anel.max, c.id + "-" + r.id) : await ruasDaCidade(c.ibge);
      const ws = base.filter(w => d.anel.ruas.some(x => casa(x, w.tags.name)));
      const achou = {}; ws.forEach(w => { const x = d.anel.ruas.find(x => casa(x, w.tags.name)); achou[x] = (achou[x] || 0) + 1; });
      d.anel.ruas.forEach(x => console.log("   anel", achou[x] ? "ok " + achou[x] : "FALTOU", x));
      const a = anel(ws.flatMap(w => w.geometry.map(p => [p.lon, p.lat])), d.anel.centro, d.anel.max);
      console.log("   anel com", a.anel.length, "pontos; graus sem ponto:", a.faltam);
      feicoes.push({ type: "Feature", properties: { tipo, nome: r.nome }, geometry: { type: "Polygon", coordinates: [a.anel] } });
    }
    if (d.anelRodovias) {
      const q = `[out:json][timeout:120];way[highway~"^(motorway|trunk|primary)$"][ref~"${d.anelRodovias.refs.join("|")}"](around:${d.anelRodovias.max},${d.anelRodovias.centro[1]},${d.anelRodovias.centro[0]});out geom tags;`;
      const ws = (await pegar("overpass", q, c.id + "-" + r.id + "-rodovias")).elements.filter(e => e.geometry);
      console.log("   rodovias do anel:", ws.length, "trechos");
      const a = anel(ws.flatMap(w => w.geometry.map(p => [p.lon, p.lat])), d.anelRodovias.centro, d.anelRodovias.max);
      console.log("   anel rodoviário com", a.anel.length, "pontos; graus sem ponto:", a.faltam);
      feicoes.push({ type: "Feature", properties: { tipo, nome: r.nome }, geometry: { type: "Polygon", coordinates: [a.anel] } });
    }
    if (d.relacao) {
      const j = await pegar("overpass", `[out:json][timeout:120];relation(${d.relacao});out geom;`, "rel-" + d.relacao);
      const membros = j.elements[0].members.filter(m => m.role === "outer" && m.geometry).map(m => m.geometry.map(p => [p.lon, p.lat]));
      // junta os pedaços do contorno numa linha só
      const ring = membros.shift();
      while (membros.length) {
        const fim = ring[ring.length - 1]; let melhor = -1, inv = false, dm = Infinity;
        membros.forEach((m, i) => { const a = dist(fim, m[0]), b = dist(fim, m[m.length - 1]); if (a < dm) { dm = a; melhor = i; inv = false; } if (b < dm) { dm = b; melhor = i; inv = true; } });
        let m = membros.splice(melhor, 1)[0]; if (inv) m = m.slice().reverse(); ring.push(...m.slice(1));
      }
      ring.push(ring[0]);
      console.log("   contorno do distrito com", ring.length, "pontos");
      feicoes.push({ type: "Feature", properties: { tipo, nome: r.nome }, geometry: { type: "Polygon", coordinates: [ring.map(p => [+p[0].toFixed(6), +p[1].toFixed(6)])] } });
    }
    delete r.ruas; delete r.desenho; delete r.perto; delete r.chave; delete r.manter;
  }
}

/* ======================= JUNTA COM A RODADA 1 ======================= */
const txt = fs.readFileSync(ARQ, "utf8");
const atual = JSON.parse(txt.slice(txt.indexOf("=") + 1).trim().replace(/;\s*$/, ""));
const idsR2 = new Set(C.map(c => c.id));
const r1 = atual.cidades.filter(c => (c.rodada || 1) === 1);
r1.forEach(c => { if (idsR2.has(c.id)) throw new Error("id repetido com a rodada 1: " + c.id); });
const tiposR1 = new Set(r1.flatMap(c => c.regras.map(r => r.tipoMapa)).filter(Boolean));
const idsR1 = new Set(r1.map(c => c.id));
const limitesExtra = [];
for (const c of r1) {
  const o = ACR[c.id]; if (!o || (o.item || 2) > ATE) continue;
  if (o.detalhe) c.detalhe = o.detalhe;
  if (o.fonte) c.fonte = o.fonte;
  (o.limiteArq || []).forEach(a => limitesExtra.push({ type: "Feature", properties: { cidade: c.id, extra: true }, geometry: { type: "Polygon", coordinates: [arred(JSON.parse(fs.readFileSync(new URL("desenhos/" + a, import.meta.url))))] } }));
  console.log("acréscimo na rodada 1:", c.id, (o.limiteArq || []).length, "contornos");
}
const saida = {
  versao: "2026-12-22-r2", rodada: 2,
  cidades: r1.concat(C),
  feicoes: { type: "FeatureCollection", features: atual.feicoes.features.filter(f => tiposR1.has(f.properties.tipo)).concat(feicoes) },
  limites: { type: "FeatureCollection", features: atual.limites.features.filter(f => idsR1.has(f.properties.cidade) && !f.properties.extra).concat(limitesExtra, limites) }
};
if (atual.rodovias) saida.rodovias = atual.rodovias;
fs.writeFileSync(ARQ, "/* Restrições de caminhão em outras cidades (Rodadas 1 e 2 – Sudeste). Gerado por ferramentas a partir do levantamento em fontes oficiais.\n   Ruas: traçado do OpenStreetMap (© colaboradores do OpenStreetMap, ODbL). Limites: IBGE. As cidades só aparecem no app quando liberadas no painel. */\nwindow.RESTRICOES_CIDADES = " + JSON.stringify(saida) + ";\n");
console.log("cidades", saida.cidades.length, "(rodada 2:", C.length + ")", "feições", saida.feicoes.features.length, "limites", saida.limites.features.length, "tamanho", fs.statSync(ARQ).size);
const resumo = { versao: saida.versao, cidades: saida.cidades.map(c => { const o = { id: c.id, nome: c.nome, uf: c.uf, ibge: c.ibge, rodada: c.rodada || 1, status: c.status, conferido: c.conferido, fonte: c.fonte, nRegras: c.regras.length };
  if (c.grupo) o.grupo = c.grupo; if (c.tipo) o.tipo = c.tipo; if (c.operacoes) o.operacoes = c.operacoes; if (c.fimVigencia) o.fimVigencia = c.fimVigencia; return o; }) };
// Triagem de SP (pedido novo): as cidades sem indício entram só no painel (não vão para o app), para o Ricardo ver o estado inteiro
{
  const t = JSON.parse(fs.readFileSync(RAIZ + "ferramentas/triagem-sp.json", "utf8")), ja = new Set(resumo.cidades.map(c => c.ibge)), dia = t.em.split("-").reverse().join("/");
  const sl = x => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
  t.cidades.filter(c => !ja.has(c.ibge)).forEach(c => resumo.cidades.push({ id: "tri-" + sl(c.nome), nome: c.nome, uf: "SP", ibge: c.ibge, rodada: 2, status: "sem_restricao", conferido: t.em, triagem: true, nRegras: 0,
    fonte: { orgao: "Triagem", doc: "SEM RESTRIÇÃO ENCONTRADA (triagem de " + dia + ")" + (c.rapida ? " – conferido também o site oficial da Prefeitura" : ""), data: "", link: "" } }));
}
fs.writeFileSync(RAIZ + "cidades-resumo.json", JSON.stringify(resumo, null, 1));

// Cidades confirmadas depois (texto oficial lido em 25/12/2026)
await import("./confirmar-cidades.mjs");
