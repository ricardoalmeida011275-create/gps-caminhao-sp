// Radares da cidade de São Paulo: lê a planilha pública da CET (CC-BY 4.0) e grava radares-sp.js.
// Uso: node ferramentas/radares-cet.mjs [arquivo.csv]   (sem arquivo, baixa da CET)
// O rumo (sentido da via) vem de ferramentas/dados/radares-rumos.json; radar novo entra sem rumo (avisa nos dois sentidos).
import fs from "fs";
import { fileURLToPath, pathToFileURL } from "node:url";
const RAIZ = fileURLToPath(new URL("..", import.meta.url)), ARQ = RAIZ + "radares-sp.js";
const URL_CSV = "https://raw.githubusercontent.com/cetsp-dados/dados-fiscalizacao-eletronica/main/Base_Locais_Fiscalizados.csv";
const COLUNAS = ["CÓDIGO LOCAL", "ATIVAÇÃO", "DESATIVAÇÃO", "DESCRIÇÃO DO LOCAL", "LATITUDE", "LONGITUDE", "VELOCIDADE", "ENQUADRAMENTO"];
function lerCsv(t) {
  const L = []; let c = "", l = [], asp = false;
  for (let i = 0; i < t.length; i++) {
    const x = t[i];
    if (asp) { if (x === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else asp = false; } else c += x; }
    else if (x === '"') asp = true; else if (x === ",") { l.push(c); c = ""; }
    else if (x === "\n") { l.push(c); L.push(l); l = []; c = ""; } else if (x !== "\r") c += x;
  }
  if (c || l.length) { l.push(c); L.push(l); }
  return L.filter(v => v.length > 1);
}
export function montar(texto) {
  const [cab, ...linhas] = lerCsv(texto.replace(/^\uFEFF/, "")), pos = {};
  COLUNAS.forEach(n => { pos[n] = cab.indexOf(n); if (pos[n] < 0) throw new Error("a planilha da CET mudou: falta a coluna " + n); });
  const rumos = JSON.parse(fs.readFileSync(RAIZ + "ferramentas/dados/radares-rumos.json", "utf8")), v = (l, n) => (l[pos[n]] || "").replace(/\s+/g, " ").trim();
  let ate = "";
  linhas.forEach(l => ["ATIVAÇÃO", "DESATIVAÇÃO"].forEach(n => { const d = v(l, n); if (/^\d{4}-\d\d-\d\d$/.test(d) && d > ate) ate = d; }));
  const lista = [];
  linhas.filter(l => !v(l, "DESATIVAÇÃO")).forEach(l => {
    const lat = +v(l, "LATITUDE"), lon = +v(l, "LONGITUDE");
    if (!(lat > -24.05 && lat < -23.3 && lon > -46.9 && lon < -46.3)) return;
    const en = new Set(v(l, "ENQUADRAMENTO").split(/[;,]/).map(x => x.trim())), tem = (...k) => k.some(x => en.has(x));
    // V velocidade · C caminhão em local/horário proibido · R rodízio · S sinal vermelho · O faixa de ônibus · P faixa de pedestre · F faixa obrigatória · D conversão proibida · L local/horário proibido
    const tipos = (tem("V") ? "V" : "") + (tem("Z", "VR") ? "C" : "") + (tem("R") ? "R" : "") + (tem("A") ? "S" : "") + (tem("EXE", "EXD") ? "O" : "") + (tem("P") ? "P" : "") + (tem("PR") ? "F" : "") + (tem("CPE", "CPD") ? "D" : "") + (tem("F", "MT", "S") ? "L" : "");
    let g = rumos[v(l, "CÓDIGO LOCAL")];
    if (g && Math.hypot(g[0] - lon, g[1] - lat) >= 0.0003) g = null;   // mudou de lugar: vale como novo
    // X outra pista do mesmo sentido ao lado (não fala o limite na viagem) · W radar longe do meio da rua (folga maior)
    const rumo = g ? g[2] : -1, extra = g ? g[3] || "" : "XW";
    lista.push([+lon.toFixed(6), +lat.toFixed(6), rumo, (v(l, "VELOCIDADE").match(/\d+/g) || []).join("/"), tipos + extra, v(l, "DESCRIÇÃO DO LOCAL")]);
  });
  if (lista.length < 600 || lista.length > 2000) throw new Error("quantidade estranha de radares ativos: " + lista.length);
  return { ate: ate.split("-").reverse().join("/"), lista };
}
export function gravar(d) {
  const js = "// Radares ativos da cidade de São Paulo. Fonte: CET-SP, dados abertos, licença CC-BY 4.0. Gerado por ferramentas/radares-cet.mjs.\n" +
    "// Cada item: [longitude, latitude, rumo da via em graus (-1 = avisa nos dois sentidos), limite(s) em km/h, o que fiscaliza, local]\n" +
    "window.RADARES_SP = {\"ate\":" + JSON.stringify(d.ate) + ",\"lista\":[\n" + d.lista.map(x => JSON.stringify(x)).join(",\n") + "\n]};\n";
  const antes = fs.existsSync(ARQ) ? fs.readFileSync(ARQ, "utf8") : "";
  if (antes === js) return false;
  fs.writeFileSync(ARQ, js); return true;
}
export async function atualizarRadares(arquivo) {
  let t;
  if (arquivo) t = fs.readFileSync(arquivo, "utf8");
  else { const r = await fetch(URL_CSV, { signal: AbortSignal.timeout(40000) }); if (!r.ok) throw new Error("CET respondeu " + r.status); t = await r.text(); }
  const d = montar(t); return { mudou: gravar(d), ate: d.ate, qtd: d.lista.length };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) atualizarRadares(process.argv[2]).then(r => console.log(r)).catch(e => { console.error(e.message); process.exit(1); });
