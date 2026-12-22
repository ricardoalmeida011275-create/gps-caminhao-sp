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
