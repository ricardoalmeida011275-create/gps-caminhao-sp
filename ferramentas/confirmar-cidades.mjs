// Cidades que eram "a confirmar" e passaram a CONFIRMADAS depois da leitura do texto oficial (25/12/2026).
// Troca só estas cidades em restricoes-cidades.js e cidades-resumo.json; todo o resto fica igual. Pode rodar quantas vezes quiser
// (o montar-rodada2.mjs chama este arquivo no fim, para não perder estas cidades quando remontar).
// Traçado: ferramentas/desenhos/*-vias.json (OpenStreetMap, ODbL). "mao": 1 = a proibição vale só no sentido em que a linha foi desenhada.
import fs from "fs";
import { fileURLToPath } from "node:url";
const RAIZ = fileURLToPath(new URL("..", import.meta.url));
const ler = a => JSON.parse(fs.readFileSync(new URL("desenhos/" + a + ".json", import.meta.url), "utf8"));
const TODOS = [0, 1, 2, 3, 4, 5, 6], SEG_SEX = [1, 2, 3, 4, 5], SAB = [6], DIA = "2026-12-25", VERSAO = "2026-12-25-r3";

const NOVAS = [
  { id: "barueri", conferido: DIA,
    fonte: { orgao: "Prefeitura de Barueri", doc: "Decreto nº 9.025 (Vias Estruturais Restritas)", data: "12/09/2019", link: "https://portal.barueri.sp.gov.br/Upload/Diario/pdf/JOB-1169-14Set2019-web_637039980038937304.pdf" },
    veiculos: "Proibido para caminhão. Livre: VUC (até 2,20 m de largura e 6,30 m de comprimento) só se cadastrado e autorizado pela Prefeitura; urgência, Correios, valores, coleta de lixo e reparo de emergência.",
    regra: { id: "ver", nome: "Barueri – vias restritas de Alphaville e Tamboré", curto: "Alphaville/Tamboré (Barueri)", tipo: "via", hora: "Seg a sex 17h–20h (feriado livre)",
      horarios: [{ dias: SEG_SEX, de: 17, ate: 20 }], feriadoLivre: true, livreAte: { largura: 2.2, comprimento: 6.3 } }, vias: "barueri-vias" },
  { id: "sorocaba", conferido: DIA,
    fonte: { orgao: "Prefeitura de Sorocaba (Secretaria de Mobilidade)", doc: "Resolução SEMOB nº 02/25, Jornal do Município nº 3.773", data: "12/08/2025", link: "http://noticias.sorocaba.sp.gov.br/wp-content/uploads/2025/08/noticias.sorocaba.sp.gov.br-3773-12-de-agosto-de-2025-reserva.pdf" },
    veiculos: "Proibido para caminhão. Livres: VUC e VLC (até 2,20 m de largura e 6,30 m de comprimento), emergência e quem tem autorização da Secretaria de Mobilidade. Outras ruas também podem ter placa de proibição: confira a sinalização.",
    regra: { id: "avenidas", nome: "Sorocaba – Av. Dom Aguirre e Av. Carlos Reinaldo Mendes", curto: "Av. Dom Aguirre e Carlos R. Mendes (Sorocaba)", tipo: "via", hora: "Todos os dias, o dia todo",
      horarios: [{ dias: TODOS, de: 0, ate: 24 }, { feriado: true, de: 0, ate: 24 }], livreAte: { largura: 2.2, comprimento: 6.3 } }, vias: "sorocaba-vias" },
  { id: "indaiatuba", conferido: DIA,
    fonte: { orgao: "Prefeitura de Indaiatuba", doc: "Lei nº 5.478", data: "16/12/2008", link: "https://sapl.indaiatuba.sp.leg.br/consultas/norma_juridica/norma_juridica_mostrar_proc?cod_norma=4098" },
    veiculos: "Proibido para caminhão, sem limite de peso ou tamanho na lei. Livres: guincho, serviços essenciais e emergência. No caminho de Itaici também pode haver restrição: confira a sinalização.",
    regra: { id: "centro", nome: "Indaiatuba – Centro (entre R. Humaitá, R. Ademar de Barros, R. Siqueira Campos, R. Nove de Julho, R. Sete de Setembro e R. Pedro Gonçalves)", curto: "Centro (Indaiatuba)", tipo: "area",
      hora: "Seg a sáb 9h–16h (domingo e feriado livres)", horarios: [{ dias: SEG_SEX.concat(SAB), de: 9, ate: 16 }], feriadoLivre: true, vucLivre: false }, area: "indaiatuba-centro" },
  { id: "matao", conferido: DIA,
    fonte: { orgao: "Prefeitura de Matão", doc: "Decreto nº 6.114 (art. 6º)", data: "10/11/2026", link: "https://ecrie.com.br/sistema/conteudos/arquivo/a_248_0_1_13112026080825.pdf" },
    veiculos: "Veículo de carga acima de 4 t de peso bruto total. Material de construção, concreto e mudança: só com licença especial da Área Azul (APAE).",
    regra: { id: "area_azul", nome: "Matão – ruas da Área Azul (Centro)", curto: "Área Azul (Matão)", tipo: "via", hora: "Acima de 4 t: seg a sex 10h–16h · sáb 9h–13h",
      horarios: [{ dias: SEG_SEX, de: 10, ate: 16 }, { dias: SAB, de: 9, ate: 13 }], livreAte: { peso: 4 } }, vias: "matao-vias" }
];

const ARQ = RAIZ + "restricoes-cidades.js", RES = RAIZ + "cidades-resumo.json";
const txt = fs.readFileSync(ARQ, "utf8"), corte = txt.indexOf("window.RESTRICOES_CIDADES");
const d = JSON.parse(txt.slice(txt.indexOf("=", corte) + 1).trim().replace(/;\s*$/, "")), resumo = JSON.parse(fs.readFileSync(RES, "utf8"));
for (const n of NOVAS) {
  const c = d.cidades.find(x => x.id === n.id), s = resumo.cidades.find(x => x.id === n.id);
  if (!c || !s) throw new Error("cidade não achada: " + n.id);
  const tipo = "c_" + n.id + "_" + n.regra.id;
  delete c.detalhe;
  Object.assign(c, { status: "confirmada", conferido: n.conferido, fonte: n.fonte, veiculos: n.veiculos, regras: [{ ...n.regra, tipoMapa: tipo }] });
  Object.assign(s, { status: "confirmada", conferido: n.conferido, fonte: n.fonte, nRegras: 1 });
  d.feicoes.features = d.feicoes.features.filter(f => f.properties.tipo !== tipo);
  if (n.vias) ler(n.vias).forEach(v => d.feicoes.features.push({ type: "Feature", properties: v.mao ? { tipo, nome: v.nome, mao: 1 } : { tipo, nome: v.nome }, geometry: { type: "LineString", coordinates: v.coords } }));
  if (n.area) { const p = ler(n.area); d.feicoes.features.push({ type: "Feature", properties: { tipo, nome: n.regra.nome }, geometry: { type: "Polygon", coordinates: [p.concat([p[0]])] } }); }
}
// Contornos refeitos rua a rua pelo texto oficial (25/12/2026): antes eram marcados com 4 cantos
const CONTORNOS = [["porto-ferreira", "centro", "porto-ferreira-centro"], ["itapeva", "centro", "itapeva-centro"], ["nova-odessa", "zmrc", "nova-odessa-centro"]];
for (const [id, regra, arq] of CONTORNOS) {
  const f = d.feicoes.features.filter(f => f.properties.tipo === "c_" + id.replace(/-/g, "_") + "_" + regra), p = ler(arq);
  if (f.length !== 1) throw new Error("contorno não achado: " + id);
  f[0].geometry = { type: "Polygon", coordinates: [p.concat([p[0]])] };
}
// Taubaté, Decreto 13.885/2016, art. 2º, § 2º: VUC de até 3,00 m x 7,00 m circula em qualquer dia e hora, mesmo acima de 3,5 t
d.cidades.find(c => c.id === "taubate").regras[0].tambemLivre = { largura: 3, comprimento: 7 };
for (const id of ["porto-ferreira", "itapeva", "taubate"]) d.cidades.find(c => c.id === id).conferido = resumo.cidades.find(c => c.id === id).conferido = DIA;
d.versao = resumo.versao = VERSAO;
fs.writeFileSync(ARQ, txt.slice(0, corte) + "window.RESTRICOES_CIDADES = " + JSON.stringify(d) + ";\n");
fs.writeFileSync(RES, JSON.stringify(resumo, null, 1));
console.log("confirmadas:", NOVAS.map(n => n.id).join(", "), "| feições", d.feicoes.features.length);
