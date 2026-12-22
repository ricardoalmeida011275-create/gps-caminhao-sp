// =====================================================================
// ROBÔ MENSAL DAS CIDADES (restrições fora da capital)
// Roda sozinho no dia 1 de cada mês no GitHub (.github/workflows/robo-cidades.yml).
// Também dá para rodar na mão: GitHub → Actions → "Robô das cidades" → Run workflow.
//
// Para cada cidade de cidades-resumo.json que tem link de fonte oficial,
// baixa a página ou o PDF e compara com o que viu no mês anterior.
// Se mudou: NÃO mexe no app. Marca "mudou" em cidades-conferencia.json
// (o painel ADM mostra o aviso vermelho na cidade) e abre um aviso (Issue)
// no GitHub para conferir o decreto. Regra errada pode gerar multa.
// Na primeira vez ele só anota como está tudo (não avisa nada).
// =====================================================================
import fs from "node:fs";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const RAIZ = fileURLToPath(new URL("..", import.meta.url));
const ARQ_RESUMO = RAIZ + "cidades-resumo.json";
const ARQ_CONF = RAIZ + "cidades-conferencia.json";
const UA = "rota-app-verificador/1.0";

function textoLimpo(buf, tipo) {
  if (/pdf/i.test(tipo) || buf.slice(0, 4).toString() === "%PDF") return null;   // PDF: compara os bytes
  let t = buf.toString("utf8");
  t = t.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ");
  // tira o que muda sozinho (datas, horas, contadores) para não dar alarme falso
  t = t.replace(/\d{1,2}\/\d{1,2}\/\d{2,4}|\d{1,2}:\d{2}(:\d{2})?|\d{4}-\d{2}-\d{2}/g, " ").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim();
  return t;
}
async function baixar(url) {
  const ctl = new AbortController(), tempo = setTimeout(() => ctl.abort(), 45000);
  try {
    const r = await fetch(url, { headers: { "User-Agent": UA }, redirect: "follow", signal: ctl.signal });
    if (!r.ok) throw new Error("HTTP " + r.status);
    return { buf: Buffer.from(await r.arrayBuffer()), tipo: r.headers.get("content-type") || "" };
  } finally { clearTimeout(tempo); }
}
async function abrirIssue(titulo, corpo) {
  const tok = process.env.GITHUB_TOKEN, repo = process.env.REPO;
  if (!tok || !repo) { console.log("(sem GITHUB_TOKEN: aviso só no console)\n" + titulo + "\n" + corpo); return; }
  const r = await fetch("https://api.github.com/repos/" + repo + "/issues", {
    method: "POST", headers: { Authorization: "Bearer " + tok, Accept: "application/vnd.github+json", "User-Agent": UA },
    body: JSON.stringify({ title: titulo, body: corpo, labels: ["robô", "cidades"] })
  });
  console.log("Issue:", r.status);
}

const resumo = JSON.parse(fs.readFileSync(ARQ_RESUMO, "utf8"));
const antes = fs.existsSync(ARQ_CONF) ? JSON.parse(fs.readFileSync(ARQ_CONF, "utf8")) : { cidades: {} };
const hoje = new Date().toISOString().slice(0, 10);
const depois = { em: hoje, cidades: {} }, mudaram = [];
for (const c of resumo.cidades) {
  const link = c.fonte && c.fonte.link;
  if (!link) continue;
  const velho = antes.cidades[c.id] || {};
  const o = { em: hoje, link };
  try {
    const { buf, tipo } = await baixar(link);
    const t = textoLimpo(buf, tipo);
    o.hash = crypto.createHash("sha256").update(t === null ? buf : t).digest("hex").slice(0, 16);
    if (velho.hash && velho.link === link && velho.hash !== o.hash) { o.mudou = true; mudaram.push(c); }
    else if (velho.mudou && velho.hash === o.hash) o.mudou = true;   // continua marcado até alguém conferir e apagar a marca
  } catch (e) {
    o.erro = String(e.message || e).slice(0, 80);
    if (velho.hash) { o.hash = velho.hash; o.mudou = !!velho.mudou; }
  }
  console.log(c.nome, o.mudou ? "MUDOU" : o.erro ? "erro: " + o.erro : "igual");
  depois.cidades[c.id] = o;
}
fs.writeFileSync(ARQ_CONF, JSON.stringify(depois, null, 1) + "\n");
// Rodovias: as datas da portaria estão perto de acabar (30 dias)? Avisa para procurar a portaria nova no DER (o app não muda sozinho)
const daqui30 = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
const vencendo = resumo.cidades.filter(c => c.fimVigencia && c.fimVigencia <= daqui30);
if (vencendo.length) {
  await abrirIssue("Robô das cidades: datas de rodovia acabando – procurar portaria nova",
    vencendo.map(c => "- **" + c.nome + "** – " + c.fonte.doc + ": as datas acabam em " + c.fimVigencia.split("-").reverse().join("/")).join("\n") +
    "\n\nProcure no Boletim Administrativo do DER (dersp.der.sp.gov.br) a portaria nova para o próximo feriado ou temporada.");
}
if (mudaram.length) {
  await abrirIssue("Robô das cidades: " + mudaram.length + " fonte(s) mudaram – conferir o decreto",
    "O robô mensal viu mudança na página ou no documento oficial destas cidades. O app NÃO foi mudado.\n\n" +
    mudaram.map(c => "- **" + c.nome + " (" + c.uf + ")** – " + c.fonte.orgao + ", " + c.fonte.doc + ": " + c.fonte.link).join("\n") +
    "\n\nConfira se a regra mudou. Se estiver tudo certo, apague a marca \"mudou\" da cidade em cidades-conferencia.json.");
}

// ---------------------------------------------------------------------
// Triagem do Querido Diário (Rodada 2): todo mês procura, nos diários oficiais publicados
// desde a última conferência, atos sobre circulação de caminhões nas cidades de SP, RJ, MG e ES.
// Achou? Anota em cidades-conferencia.json ("triagem", o painel mostra a lista) e abre um aviso.
// NÃO muda o app: cada indício precisa ser conferido no ato oficial.
// Se a API estiver fora do ar, anota o erro e tenta de novo no mês seguinte.
// ---------------------------------------------------------------------
const QD = "https://api.queridodiario.org.br";
const QD_TERMOS = ['"circulação de caminhões"', '"trânsito de caminhões"', '"restrição de circulação"', '"veículos pesados"', '"zona de restrição"', '"veículos de carga"'];
const QD_UF = { "35": "SP", "33": "RJ", "31": "MG", "32": "ES" };
async function qdPegar(url) {
  for (let i = 0; i < 3; i++) {
    try { const r = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(60000) }); if (r.ok) return await r.json(); }
    catch (e) {}
    await new Promise(r => setTimeout(r, 20000));
  }
  throw new Error("Querido Diário fora do ar");
}
const triAntes = antes.triagem || {};
const desde = triAntes.em && !triAntes.erro ? triAntes.em : new Date(Date.now() - 40 * 86400000).toISOString().slice(0, 10);
const tri = { em: hoje, desde, indicios: [] };
try {
  const porIbge = {};
  resumo.cidades.forEach(c => { if (c.ibge) porIbge[String(c.ibge)] = c; });
  const cidQD = (await qdPegar(QD + "/cities?city_name=")).cities
    .filter(c => QD_UF[String(c.territory_id).slice(0, 2)] && c.level && c.level !== "0").map(c => String(c.territory_id));
  const achados = {};
  for (const termo of QD_TERMOS) {
    for (let i = 0; i < cidQD.length; i += 40) {
      const ids = cidQD.slice(i, i + 40).map(t => "territory_ids=" + t).join("&");
      const j = await qdPegar(`${QD}/gazettes?${ids}&querystring=${encodeURIComponent(termo)}&published_since=${desde}&size=100&excerpt_size=250&number_of_excerpts=1&sort_by=descending_date`);
      for (const g of j.gazettes || []) {
        const id = String(g.territory_id);
        if (achados[id]) continue;
        const c = porIbge[id];
        achados[id] = { ibge: id, nome: g.territory_name, uf: QD_UF[id.slice(0, 2)], data: g.date, link: g.url, termo,
          trecho: (g.excerpts || []).join(" ").replace(/\s+/g, " ").slice(0, 250), status: c ? c.status : "fora_da_lista" };
      }
    }
  }
  tri.indicios = Object.values(achados).sort((a, b) => a.uf.localeCompare(b.uf) || a.nome.localeCompare(b.nome));
  console.log("Triagem QD:", tri.indicios.length, "cidades com indício desde", desde);
} catch (e) {
  tri.erro = String(e.message || e).slice(0, 80);
  tri.desde = triAntes.desde || desde;   // não perde o período: tenta de novo a partir da mesma data
  console.log("Triagem QD:", tri.erro);
}
depois.triagem = tri;
fs.writeFileSync(ARQ_CONF, JSON.stringify(depois, null, 1) + "\n");
if (tri.indicios.length) {
  await abrirIssue("Robô das cidades: " + tri.indicios.length + " cidade(s) com indício novo no Querido Diário",
    "Diários oficiais publicados desde " + desde.split("-").reverse().join("/") + " citam circulação de caminhões. O app NÃO foi mudado.\n\n" +
    tri.indicios.map(x => "- **" + x.nome + " (" + x.uf + ")** – hoje: " + x.status + " – " + x.data + " – " + x.link + "\n  > " + x.trecho).join("\n") +
    "\n\nAbra o ato e veja se é restrição a caminhão. Se for, pesquise a cidade e cadastre (começa escondida).");
}
