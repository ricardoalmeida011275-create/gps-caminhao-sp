/* Exemplos de ganho do parceiro (regras do Ricardo, 26/12/2026). Valores em centavos, antes do imposto.
   Os números abaixo são os de fábrica; os do painel chegam por usar(). */
(function (g) {
  var PRECO = 1590, TAXA = 15;
  var ATE = [50, 150, 300, 400, 500, 750, 0];
  var PCT = [20, 25, 30, 35, 40, 50, 55], PCT_DIA = [42, 42, 42, 42, 42, 50, 55], PCT_EMB = [30, 30, 30, 35, 40, 40, 40];   // a do Parceiro vale até 300, a do Embaixador até 500
  var FAB = [PCT.join(), PCT_DIA.join(), PCT_EMB.join()];
  var TITULOS = [
    { id: "parceiro", nome: "Parceiro", icone: "🚚", de: 1, ate: 300, app: "Paga a mensalidade do app", pct: "20% a 30%", cor: "#ffd400" },
    { id: "embaixador", nome: "Embaixador", icone: "⭐", de: 301, ate: 500, app: "App grátis", pct: "30% a 40%", cor: "#7fb2ff" },
    { id: "diamante", nome: "Fundador Diamante", icone: "💎", de: 501, ate: 0, app: "App grátis", pct: "42% nos primeiros 500, depois 50% e 55%", cor: "#7fe3e0" }];
  var METAS = [10, 25, 50, 100, 150, 200, 301, 501];
  function tituloDe(n) { return n >= 501 ? TITULOS[2] : n >= 301 ? TITULOS[1] : TITULOS[0]; }
  function tabela(n, diamante) { return diamante ? PCT_DIA : n >= 301 ? PCT_EMB : PCT; }
  function faixas(n, diamante) {
    var p = tabela(n, diamante), de = 1, r = [];
    ATE.forEach(function (ate, i) {
      var q = Math.max(0, Math.min(n, ate || Infinity) - de + 1);
      r.push({ de: de, ate: ate, pct: p[i], qtd: q, valor: Math.round(q * PRECO * (100 - TAXA) * p[i] / 10000 + 1e-6) }); de = ate + 1;
    });
    return r;
  }
  function ganho(n, diamante) {
    if (diamante === undefined) diamante = n >= 501;
    var p = tabela(n, diamante), de = 1, s = 0;
    ATE.forEach(function (ate, i) { var q = Math.max(0, Math.min(n, ate || Infinity) - de + 1); s += q * PRECO * (100 - TAXA) * p[i]; de = ate + 1; });
    return Math.floor((s + 5000) / 10000);
  }
  function real(c) { return "R$ " + (c / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  /* valores atuais do painel do Ricardo: {mensal, taxa, dia, faixas: [{ate, pct}], embaixador e diamante: [{ate, pct}]} */
  function faixaTxt(p, max) { var l = p.filter(function (x, i) { return ATE[i] ? ATE[i] <= max : max > 1e6; }), a = Math.min.apply(null, l), b = Math.max.apply(null, l); return l.length ? (a === b ? a + "%" : a + "% a " + b + "%").replace(/\./g, ",") : ""; }
  function usar(v) {
    if (!v || !v.mensal || !v.faixas || !v.faixas.length || !v.diamante || v.diamante.length !== v.faixas.length) return;
    PRECO = Number(v.mensal); TAXA = Number(v.taxa) || 0; ATE = v.faixas.map(function (f) { return Number(f.ate) || 0; });
    PCT = v.faixas.map(function (f) { return Number(f.pct) || 0; }); PCT_DIA = v.diamante.map(function (f) { return Number(f.pct) || 0; });
    PCT_EMB = v.embaixador && v.embaixador.length === v.faixas.length ? v.embaixador.map(function (f) { return Number(f.pct) || 0; }) : PCT;
    // o Ricardo mudou alguma tabela no painel: o texto de cada título acompanha
    if (PCT.join() !== FAB[0]) TITULOS[0].pct = faixaTxt(PCT, 300);
    if (PCT_EMB.join() !== FAB[2]) TITULOS[1].pct = faixaTxt(PCT_EMB, 500);
    if (PCT_DIA.join() !== FAB[1]) TITULOS[2].pct = faixaTxt(PCT_DIA, Infinity);
    G.PRECO = PRECO; G.TAXA = TAXA; G.DIA = Number(v.dia) || 20; if (v.minimo !== undefined) G.MINIMO = Number(v.minimo) || 0;
  }
  var G = g.GANHOS = { usar: usar, DIA: 20, MINIMO: 5000, PRECO: PRECO, TAXA: TAXA, TITULOS: TITULOS, METAS: METAS, tituloDe: tituloDe, faixas: faixas, ganho: ganho, real: real };
})(typeof window === "undefined" ? globalThis : window);
