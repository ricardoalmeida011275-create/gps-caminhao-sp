// Monta alturas-estado-sp.js: altura de pontes e viadutos fora da capital, do cadastro de obras de arte da ARTESP (CC-BY).
// Entrada: lista "confirmadas" do arquivo de conferência (fora do repositório). Uso: node ferramentas/alturas-estado.mjs ../dados-cet/alturas-estado-20261225.json
import fs from "fs";
const j = JSON.parse(fs.readFileSync(process.argv[2], "utf8")), lista = [];
// Só fica o nome próprio do viaduto; "PASSAGEM INFERIOR - ..." e parecidos viram "Viaduto"
const nomeDe = x => {
  const n = (x.obra.replace(/\s+/g, " ").match(/Viaduto (?:\d+ [-–] )?((?:Prof\.|Dr\.|[A-ZÁÉÍÓÚÂÊÔÃÕ][a-zà-ú]+) .+)/) || [])[1];
  return "Viaduto" + (n ? " " + n.trim() : "") + " (" + x.rodovia.replace(/^SP\s?(?=\d)/, "SP-") + ", km " + String(x.km).replace(".", ",") + ")";
};
for (const x of j.confirmadas) for (const p of x.pistas) {
  if (!(p.altura >= 2 && p.altura <= 5) || !(p.rumoViaDeBaixo >= 0)) continue;
  lista.push([p.lon, p.lat, p.rumoViaDeBaixo, x.maoUnica ? 0 : 1, p.altura, nomeDe(x), (/sem nome/.test(x.viaPorBaixo) ? "rua por baixo da rodovia" : x.viaPorBaixo), x.municipio.replace(/ D(o|a|e|os|as) /g, m => m.toLowerCase())]);
}
const fora = { ate: j.atualizadoEm.split("-").reverse().join("/"), locais: j.confirmadas.length, lista };
fs.writeFileSync(new URL("../alturas-estado-sp.js", import.meta.url), `// Altura de viadutos e passagens do estado de São Paulo, fora da capital: ${j.confirmadas.length} locais.
// Fonte: ARTESP, cadastro de obras de arte especiais (dados abertos, CC-BY). É a medida do CADASTRO, não a placa: a placa pode ser até 0,5 m menor.
// Local conferido no OpenStreetMap (ODbL), onde a rua passa por baixo da rodovia. Vale para quem anda na rua DE BAIXO. Feito por ferramentas/alturas-estado.mjs
// Cada item: [longitude, latitude, rumo da rua de baixo, 1 = dois sentidos, altura do cadastro, obra, rua de baixo, cidade]
window.ALTURAS_ESTADO_SP = ` + JSON.stringify(fora).replace(/\],\[/g, "],\n[") + ";\n");
console.log(fora.locais, "locais,", lista.length, "registros");
