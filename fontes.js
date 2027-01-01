/* Fontes oficiais (27/12/2026)
   Um lugar só com TODAS as fontes do app, por estado e cidade, com o link do documento. Exigência do Google Play para app que usa
   informação de governo e não é do governo. A lista sai dos próprios dados do app: entrou cidade nova, entra aqui sozinha.
   Usado em ☰ › Fontes oficiais e na página pública fontes.html (link da loja). */
(function () {
  "use strict";
  var AVISO = "O Rota Liberada é um app independente. Não representa nenhum órgão do governo e não tem ligação com prefeituras, CET, DER, DNIT ou PRF.";
  var GERAIS = [
    ["Radares das rodovias federais com concessionária", "PRF", "https://www.gov.br/prf/pt-br/assuntos/fiscalizacao-de-velocidade/radares-fixos"],
    ["Radares das outras rodovias federais", "DNIT", "https://servicos.dnit.gov.br/multas/informacoes/equipamentos-fiscalizacao"],
    ["Pontes e trechos federais com limite ou interdição", "DNIT", "https://www.gov.br/dnit/pt-br"],
    ["Contorno das comunidades, no país todo", "IBGE, Favelas e Comunidades Urbanas, Censo 2022", "https://www.ibge.gov.br/geociencias/organizacao-do-territorio/tipologias-do-territorio/15788-favelas-e-comunidades-urbanas.html"]
  ];
  var SAO_PAULO = [
    ["São Paulo (capital): restrições de caminhão", "CET-SP, Resumo das restrições", "https://www.cetsp.com.br/consultas/caminhoes/resumo-das-restricoes.aspx"],
    ["São Paulo (capital): horários e lista de vias", "Portaria 137/2018 SMT.GAB", "https://www.cetsp.com.br/media/722444/p-137_18.pdf"],
    ["São Paulo (capital): desenho das áreas e vias", "CET-SP, mapas", "https://www.cetsp.com.br/consultas/caminhoes/mapa.aspx"],
    ["São Paulo (capital): zonas residenciais e faixas de ônibus", "Prefeitura de São Paulo, GeoSampa", "https://geosampa.prefeitura.sp.gov.br"],
    ["São Paulo (capital): radares", "CET-SP, dados abertos", "https://github.com/cetsp-dados/dados-fiscalizacao-eletronica"],
    ["São Paulo (capital): altura de pontes e viadutos", "CET-SP, resposta de 16/12/2026 ao pedido e-SIC 105590", "https://www.cetsp.com.br/"],
    ["Rodovias estaduais: radares", "DER-SP, dados abertos", "https://dersp.der.sp.gov.br/"],
    ["Rodovias estaduais: altura de viadutos e passagens", "ARTESP, dados abertos", "https://dadosabertos.artesp.sp.gov.br/"],
    ["Áreas com roubo de carga", "SSP-SP", "https://www.ssp.sp.gov.br/estatistica/dados-mensais"]
  ];
  var RIO = [["Áreas com roubo de carga", "ISP-RJ", "https://www.ispdados.rj.gov.br/estatistica.html"]];
  var UFS = { AC: "Acre", AL: "Alagoas", AP: "Amapá", AM: "Amazonas", BA: "Bahia", CE: "Ceará", DF: "Distrito Federal", ES: "Espírito Santo", GO: "Goiás", MA: "Maranhão", MT: "Mato Grosso", MS: "Mato Grosso do Sul",
    MG: "Minas Gerais", PA: "Pará", PB: "Paraíba", PR: "Paraná", PE: "Pernambuco", PI: "Piauí", RJ: "Rio de Janeiro", RN: "Rio Grande do Norte", RS: "Rio Grande do Sul", RO: "Rondônia", RR: "Roraima", SC: "Santa Catarina", SP: "São Paulo", SE: "Sergipe", TO: "Tocantins" };
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function linha(f) { return "<li><b>" + esc(f[0]) + '</b><br><a href="' + esc(f[2]) + '" target="_blank" rel="noopener">' + esc(f[1]) + "</a></li>"; }

  // { UF: [[o que é, documento, link], …] } com as cidades liberadas (sem a lista de liberadas, todas)
  function porEstado(liberadas) {
    var r = {}, ja = {};
    function por(uf, f) { var k = uf + f.join("|"); if (!UFS[uf] || !/^https?:/.test(f[2] || "") || ja[k]) return; ja[k] = true; (r[uf] = r[uf] || []).push(f); }
    ((window.RESTRICOES_CIDADES || {}).cidades || []).forEach(function (c) {
      if (c.status === "sem_restricao" || !c.fonte || (liberadas && liberadas.length && liberadas.indexOf(c.id) < 0)) return;
      por(c.uf, [c.nome + ": " + (c.status === "confirmada" ? "restrição de caminhão" : "restrição a confirmar (só alerta)"), c.fonte.orgao + ", " + c.fonte.doc + (c.fonte.data ? ", " + c.fonte.data : ""), c.fonte.link]);
    });
    ((window.RADARES_ESTADOS || {}).cidades || []).forEach(function (c) { por(c.uf, [c.nome + ": radares", c.fonte, c.url]); });
    ((window.RADARES_CIDADES_SP || {}).cidades || []).forEach(function (c) { por("SP", [c.nome + ": radares", c.fonte, c.url]); });
    ((window.ALTURAS_ESTADOS || {}).lista || []).forEach(function (c) { por(c.uf, [c.cidade + ": limite de altura", c.fonte, c.url]); });
    Object.keys(r).forEach(function (uf) { r[uf].sort(function (a, b) { return a[0].localeCompare(b[0], "pt-BR", { numeric: true }); }); });
    r.SP = SAO_PAULO.concat(r.SP || []); r.RJ = RIO.concat(r.RJ || []);
    return r;
  }
  function html(liberadas) {
    var r = porEstado(liberadas), ufs = Object.keys(r).sort(function (a, b) { return UFS[a].localeCompare(UFS[b], "pt-BR"); }), n = GERAIS.length;
    ufs.forEach(function (u) { n += r[u].length; });
    return '<p class="fo-total">' + n + " informações, cada uma com o link da fonte. Toque no estado para ver as cidades.</p>" +
      '<details class="fo-uf" open><summary>🇧🇷 Brasil: rodovias federais e comunidades</summary><ul>' + GERAIS.map(linha).join("") + "</ul></details>" +
      ufs.map(function (u) { return '<details class="fo-uf"><summary>' + UFS[u] + " <small>" + r[u].length + (r[u].length === 1 ? " item" : " itens") + "</small></summary><ul>" + r[u].map(linha).join("") + "</ul></details>"; }).join("") +
      '<p class="fo-nota">Mapa e ruas: OpenStreetMap. Cálculo da rota: TomTom e OpenRouteService. Alguns documentos oficiais ficam em diários oficiais ou sites de leis fora do domínio .gov.br. As regras podem mudar: a placa na via vale mais que o app. Achou um link quebrado? Escreva para <a href="mailto:contato@topvtrine.com">contato@topvtrine.com</a>.</p>';
  }
  var css = document.createElement("style");
  css.textContent = ".fo-aviso{background:#fff3c4;color:#4a3500;border:2px solid #e0a800;border-radius:12px;padding:12px 14px;font-weight:700;margin:0 0 12px;line-height:1.4}.fo-uf{border-bottom:1px solid var(--linha)}" +
    ".fo-uf summary{cursor:pointer;font-weight:700;font-size:17px;padding:13px 2px}.fo-uf summary small{font-weight:400;color:var(--suave)}.fo-uf ul{list-style:none;margin:0 0 10px;padding:0}.fo-uf li{padding:9px 2px;margin:0;line-height:1.4;font-size:15px;overflow-wrap:anywhere;border-top:1px dashed var(--linha)}" +
    ".fo-uf a{display:inline-block;padding:4px 0}.fo-nota{font-size:14px;color:var(--suave)}";
  document.head.appendChild(css);
  function liberadas() { try { return JSON.parse(localStorage.getItem("rlCidadesLiberadas") || "[]") || []; } catch (e) { return []; } }

  var alvo = document.getElementById("listaFontes");
  if (alvo) {   // página pública fontes.html
    alvo.innerHTML = html(liberadas());
    fetch("https://gps.topvtrine.com/cidades-api.php", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) { if (Array.isArray(j.liberadas) && j.liberadas.length) alvo.innerHTML = html(j.liberadas); }).catch(function () {});
    return;
  }
  var X = window.RLExtras; if (!X) return;
  function abrir() { X.janela("telaFontes", "🏛️ Fontes oficiais", '<p class="fo-aviso">' + AVISO + "</p>" + html(liberadas())); }
  X.itemMenu("btnFontes", "🏛️", "Fontes oficiais", "De onde vêm as informações", "btnPagFuncoes", abrir);
  // o mesmo aviso no item "Sobre, fontes e privacidade"
  var ol = document.querySelector("ol.fontes");
  if (ol) {
    var p = document.createElement("p"), b = document.createElement("button"); p.className = "fo-aviso"; p.textContent = AVISO;
    b.type = "button"; b.className = "btn-pequeno"; b.textContent = "🏛️ Ver todas as fontes oficiais, por estado"; b.onclick = function () { window.RL.fecharMenu(); abrir(); };
    ol.parentNode.insertBefore(p, ol); ol.parentNode.insertBefore(b, ol);
  }
})();
