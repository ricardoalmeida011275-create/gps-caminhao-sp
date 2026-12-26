// =====================================================================
// ÁREAS DE RISCO DE ROUBO DE CARGA NO ESTADO DO RIO DE JANEIRO
//
// Gera riscos-rio.js.
//  - Casos: ISP-RJ (Instituto de Segurança Pública), base mensal por delegacia
//    (CISP), coluna "roubo_carga", últimos 12 meses publicados.
//  - Contorno das delegacias: ISP-RJ (ferramentas/dados/limites-rio.json).
//  - Régua: a MESMA de São Paulo (casos por km² comparados com a média da cidade
//    de São Paulo), para cada cor querer dizer a mesma coisa em qualquer cidade.
//
// Roda dentro do robô semanal, depois de riscos-ssp.mjs. Só regrava quando sai mês novo.
// Na mão:  node ferramentas/riscos-rio.mjs [--forcar]
// =====================================================================
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const RAIZ = fileURLToPath(new URL("..", import.meta.url));
const ARQ = RAIZ + "riscos-rio.js";
const CSV = "https://www.ispdados.rj.gov.br/Arquivos/BaseDPEvolucaoMensalCisp.csv";
const IBGE_RIO = "3304557", KM2_SP = 1527;   // km² das delegacias da cidade de São Paulo (GeoSampa)
const FAIXAS = { amarelo: 1.5, laranja: 2, vermelho: 3.5 };
const dois = (n) => String(n).padStart(2, "0");
const lerJs = (arq) => { const t = fs.readFileSync(RAIZ + arq, "utf8"); return JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1)); };

async function baixar(url) {
  for (let i = 1; i <= 3; i++) {
    try {
      const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(90000) });
      if (r.ok) return new TextDecoder("latin1").decode(await r.arrayBuffer());
    } catch (e) { /* tenta de novo */ }
    await new Promise((r) => setTimeout(r, 3000 * i));
  }
  throw new Error("O ISP-RJ não respondeu");
}

export async function atualizarRiscosRio(forcar) {
  let antes = null; try { antes = lerJs("riscos-rio.js"); } catch (e) {}
  const linhas = (await baixar(CSV)).split(/\r?\n/), cab = linhas[0].replace(/"/g, "").split(";");
  const col = {}; ["cisp", "mes", "ano", "mcirc", "roubo_carga"].forEach((c) => { col[c] = cab.indexOf(c); if (col[c] < 0) throw new Error("O ISP-RJ mudou o arquivo: falta a coluna " + c); });
  const dados = linhas.slice(1).map((l) => l.replace(/"([^"]*)"/g, (_, v) => v.replace(/;/g, ",")).split(";")).filter((x) => +x[col.cisp] > 0)
    .map((x) => ({ capital: x[col.mcirc] === IBGE_RIO, dp: +x[col.cisp], m: +x[col.ano] * 12 + (+x[col.mes]) - 1, n: Number(x[col.roubo_carga]) || 0 }));
  if (!dados.length) throw new Error("O ISP-RJ não mandou os registros por delegacia.");
  const fim = dados.reduce((a, x) => Math.max(a, x.m), 0), nome = (m) => dois(m % 12 + 1) + "/" + Math.floor(m / 12), ate = nome(fim);
  const doPeriodo = dados.filter((x) => x.m > fim - 12), casos = {};
  doPeriodo.forEach((x) => { casos[x.dp] = (casos[x.dp] || 0) + x.n; });
  const total = Object.values(casos).reduce((a, b) => a + b, 0), capital = doPeriodo.reduce((a, x) => a + (x.capital ? x.n : 0), 0);
  const limites = JSON.parse(fs.readFileSync(RAIZ + "ferramentas/dados/limites-rio.json", "utf8")).features;
  // Segurança: arquivo pela metade, delegacia nova ou formato diferente não pode estragar o mapa que já existe
  if (total < 100 || capital < 50 || doPeriodo.length !== 12 * limites.length || limites.some((f) => casos[f.properties.dp] === undefined))
    throw new Error("Dados do Rio incompletos ou delegacias diferentes do mapa (" + doPeriodo.length + " linhas, " + total + " casos). Mantive o arquivo antigo.");
  // O ISP corrige meses antigos: regrava com mês novo ou se o total mudou
  if (antes && antes.ate === ate && antes.totalEstado === total && !forcar) { console.log("Riscos do Rio: continuam até " + ate + ". Nada a fazer."); return { mudou: false, ate }; }
  const mediaSP = lerJs("riscos-sp.js").totalCidade / KM2_SP, features = [];
  limites.forEach((f) => {
    const c = casos[f.properties.dp], vezes = c / f.properties.km2 / mediaSP;
    const nivel = c < 3 ? 0 : vezes >= FAIXAS.vermelho ? 3 : vezes >= FAIXAS.laranja ? 2 : vezes >= FAIXAS.amarelo ? 1 : 0;
    if (nivel) features.push({ type: "Feature", properties: { dp: "rio-" + f.properties.dp, delegacia: f.properties.dp, cidade: f.properties.cidade, nivel, casos: c }, geometry: f.geometry });
  });
  features.sort((a, b) => a.properties.nivel - b.properties.nivel);
  const n = (k) => features.filter((f) => f.properties.nivel === k).length;
  const saida = { fonte: "ISP-RJ", ate, crime: "Roubo de carga", periodo: nome(fim - 11) + " a " + ate, atualizadoEm: new Date().toISOString().slice(0, 10),
    regra: "casos por km² na área da delegacia, comparados com a média da cidade de São Paulo: amarelo 1,5x, laranja 2x, vermelho 3,5x (mínimo 3 casos em 12 meses)",
    totalCidade: capital, totalEstado: total, delegacias: limites.length, areas: { type: "FeatureCollection", features } };
  fs.writeFileSync(ARQ, "// Áreas com registros de roubo de carga no estado do Rio de Janeiro (gerado por ferramentas/riscos-rio.mjs, não editar à mão)\n" +
    "// Fonte: ISP-RJ, registros por delegacia, " + saida.periodo + ".\nwindow.RISCOS_RIO = " + JSON.stringify(saida) + ";\n", "utf8");
  console.log(`Riscos do estado do Rio: ${total} roubos de carga (${saida.periodo}). Áreas: ${n(1)} amarelas, ${n(2)} laranjas, ${n(3)} vermelhas.`);
  return { mudou: true, ate, resumo: { amarelo: n(1), laranja: n(2), vermelho: n(3), total } };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  atualizarRiscosRio(process.argv.includes("--forcar")).catch((e) => { console.error(e.message); process.exit(1); });
}
