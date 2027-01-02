/* =====================================================================
   ASSISTENTE: OS DADOS DO MOTORISTA (02/01/2027) – anota gasto falando ("gastei 300 de diesel") e responde com o que
   está guardado no celular ("quanto gastei este mês?", "quando vence minha CNH?", "quanto falta para eu parar?").
   Lê e grava pelas funções do extras.js (window.RLExtras). Nada vai para o servidor.
   Regra: NUNCA grava sem o motorista confirmar o valor na tela; depois de gravar, dá para desfazer.
   O assistente.js chama AssistenteDados.tentar(conversa, texto) antes de procurar no caderno; devolve null se não for com ele.
   ===================================================================== */
(function (g) {
  "use strict";
  var MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  var CATS = { diesel: ["⛽", "Diesel"], pedagio: ["🛣️", "Pedágio"], comida: ["🍽️", "Comida"], estacionamento: ["🅿️", "Estacionamento"], manutencao: ["🔧", "Manutenção"], outros: ["📦", "Outros"], recebi: ["💰", "Recebi"] };
  var X = function () { return g.RLExtras; };
  function agora() { return Date.now(); }
  function simples(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function limpar(t) { return simples(t).replace(/[^a-z0-9]+/g, " ").trim(); }
  function virgula(s) { return s.nome ? ", " + s.nome : ""; }
  function livre(k) { return !g.PLANOS || !g.PLANOS.liberado || g.PLANOS.liberado(k); }
  function dinheiro(v) { return X().dinheiro(v); }
  function diaDe(ms) { var d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function somaDias(ms, n) { var d = new Date(ms); d.setDate(d.getDate() + n); return d.getTime(); }
  function nomeDia(ms) { var h = diaDe(agora()), d = diaDe(ms); return d === h ? "hoje" : d === diaDe(somaDias(h, -1)) ? "ontem" : d === diaDe(somaDias(h, -2)) ? "anteontem" : X().dataBR(ms).slice(0, 5); }
  function resp(tema, txt, tela, mais) { var r = { dados: tema, txt: txt, tela: tela || null }; for (var k in mais || {}) r[k] = mais[k]; return r; }
  var TELA = { gastos: ["btnGastos", "Meus gastos e viagens"], documentos: ["btnDocs", "Documentos e manutenção"], jornada: ["btnJornada", "Minha jornada"] };
  function doPlus(k) { return resp(k, TELA[k][1] + " faz parte do Plus. Para usar, é preciso assinar.", TELA[k]); }

  /* ---------- Números: "300", "1.250,50", "R$ 80", "2 mil", "trezentos e cinquenta" ---------- */
  var PAL = { dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, treze: 13, quatorze: 14, catorze: 14, quinze: 15, dezesseis: 16, dezessete: 17, dezoito: 18, dezenove: 19,
    vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90, cem: 100, cento: 100, duzentos: 200, duzentas: 200, trezentos: 300, trezentas: 300, quatrocentos: 400, quatrocentas: 400,
    quinhentos: 500, quinhentas: 500, seiscentos: 600, seiscentas: 600, setecentos: 700, setecentas: 700, oitocentos: 800, oitocentas: 800, novecentos: 900, novecentas: 900 };
  function pedacos(t) { return simples(t).replace(/r\$/g, " r$ ").replace(/[^a-z0-9$.,]+/g, " ").split(" ").map(function (p) { return p.replace(/^[.,]+|[.,]+$/g, ""); }).filter(Boolean); }
  function digitos(p) {
    if (!/^\d[\d.,]*$/.test(p)) return null;
    if (p.indexOf(",") >= 0) p = p.replace(/\./g, "").replace(",", "."); else if (/^\d{1,3}(\.\d{3})+$/.test(p)) p = p.replace(/\./g, "");
    return /^\d+(\.\d+)?$/.test(p) ? parseFloat(p) : null;
  }
  // lê um número a partir da palavra i: { v, fim } (fim = próxima palavra depois dele)
  function numeroEm(w, i) {
    var v = digitos(w[i]), f = i + 1, n;
    if (v !== null) {
      if (w[f] === "mil") { v *= 1000; f++; if (w[f] === "e" && (n = digitos(w[f + 1])) !== null && n < 1000 && w[f + 2] !== "centavos") { v += n; f += 2; } }
      return { v: v, fim: f };
    }
    if (!PAL[w[i]] && w[i] !== "mil") return null;
    var total = 0, parte = 0, k = i, ult = 1e9;
    for (;;) {
      var p = w[k], x = PAL[p] || (p === "um" || p === "uma" ? (k > i ? 1 : 0) : 0);
      if (p === "mil" && !total) { total = (parte || 1) * 1000; parte = 0; ult = 1e9; k++; }
      else if (x && x < ult && (ult === 1e9 || ult >= 100 && x < 100 || ult >= 20 && ult < 100 && x < 10)) { parte += x; ult = x; k++; }
      else break;
      if (w[k] === "e" && (PAL[w[k + 1]] || w[k + 1] === "um" || w[k + 1] === "uma") && w[k + 2] !== "centavos") { var y = PAL[w[k + 1]] || 1; if (y < ult && (ult === 1e9 || ult >= 100 && y < 100 || ult >= 20 && ult < 100 && y < 10)) k++; }
    }
    return { v: total + parte, fim: k };
  }
  var MOEDA = /^(reais|real|contos?|pilas?|mangos?)$/;
  // só vale como dinheiro se depois vier uma destas palavras (ou nada): "300 litros", "2 pneus" e "4 metros" ficam de fora
  var DEPOIS = /^(r\$|de|do|da|no|na|em|com|pelo|pela|pra|para|pro|por|hoje|ontem|anteontem|e|mais|agora|so|dia|diesel|gasolina|combustivel|pedagio|comida|almoco|janta|estacionamento|manutencao|frete|tambem|foi)$/;
  function valores(w, solto) {
    var l = [], i = 0;
    while (i < w.length) {
      var n = numeroEm(w, i); if (!n) { i++; continue; }
      var a = w[i - 1] || "", f = n.fim, moeda = a === "r$"; if (MOEDA.test(w[f] || "")) { moeda = true; f++; }
      var c, j = w[f] === "e" ? f + 1 : f; if (w[j] && (c = numeroEm(w, j)) && w[c.fim] === "centavos" && c.v < 100) { n.v += c.v / 100; f = c.fim + 1; moeda = true; }
      var d = w[f] || "", porLitro = (d === "o" || d === "por" || d === "cada") && /^(litro|km|um|uma)$/.test(w[f + 1] || "") || d === "cada";
      if (!porLitro && !/^(dia|km|br|sp|placa|as|eixo|eixos|final|menos)$/.test(a) && (moeda || solto || !d || DEPOIS.test(d)) && n.v > 0 && n.v < 1000000) l.push({ v: Math.round(n.v * 100) / 100, moeda: moeda, em: i });
      i = Math.max(f, i + 1);
    }
    return l;
  }

  /* ---------- Tipo de gasto ---------- */
  var TIPOS = [["diesel", /^(diesel|combustivel|gasolina|alcool|etanol|arla|abasteci|abastecimento)$/], ["pedagio", /^(pedagios?|praca)$/], ["comida", /^(comida|almoco|almocei|janta|jantar|jantei|lanche|lanchei|cafe|marmita|marmitex|refeicao|restaurante|agua)$/],
    ["estacionamento", /^(estacionamento|estacionar|pernoite|patio)$/], ["manutencao", /^(manutencao|oficina|mecanico|borracharia|borracheiro|pneus?|oleo|filtros?|freios?|lona|pecas?|conserto|revisao|lavagem|bateria|mola|farol|lampada)$/],
    ["outros", /^(outros?|outra|chapa|chapas|hotel|pousada|banho|multa|ferramenta|lona|corda|ajudante|frete|carregador|farmacia|remedio|seguro|documento|ipva|licenciamento)$/]];
  var COMUM = /^(diesel|combustivel|pedagios?|praca|comida|estacionamento|estacionar|manutencao|outros?|outra|abasteci|abastecimento|almocei|jantei|lanchei|frete)$/;
  var ACENTO = { gasolina: "gasolina", alcool: "álcool", almoco: "almoço", cafe: "café", refeicao: "refeição", agua: "água", patio: "pátio", mecanico: "mecânico", oleo: "óleo", peca: "peça", pecas: "peças", revisao: "revisão", lampada: "lâmpada", farmacia: "farmácia", remedio: "remédio", ipva: "IPVA" };
  function tipos(w) {
    var l = []; w = w.slice(); w.forEach(function (p, i) { if (p === "oleo" && w[i + 1] === "diesel") w[i] = ""; });
    w.forEach(function (p, i) { TIPOS.some(function (t) { if (!t[1].test(p)) return false; if (!l.length || l[l.length - 1].cat !== t[0]) l.push({ cat: t[0], em: i, obs: COMUM.test(p) ? "" : ACENTO[p] || p }); return true; }); });
    return l;
  }
  function quando(l) {   // dia do gasto; null = não disse
    if (/\banteontem\b/.test(l)) return somaDias(agora(), -2);
    if (/\bontem\b/.test(l)) return somaDias(agora(), -1);
    if (/\bhoje\b/.test(l)) return agora();
    var m = l.match(/\bdia (\d{1,2})\b/); if (!m || +m[1] < 1 || +m[1] > 31) return null;
    var d = new Date(agora()); d.setDate(1); if (+m[1] > new Date(agora()).getDate()) d.setMonth(d.getMonth() - 1);
    var mes = d.getMonth(); d.setDate(+m[1]); return d.getMonth() === mes ? d.getTime() : null;
  }

  /* ---------- Anotar ---------- */
  function linha(x) { return CATS[x.cat][0] + " " + CATS[x.cat][1] + (x.obs ? " (" + x.obs + ")" : "") + ": " + dinheiro(x.valor) + " · " + nomeDia(x.data); }
  function confirmar(s, l, antes) {
    s.gasto = { passo: "confirma", l: l };
    return resp("gastos", (antes || "Posso anotar assim" + virgula(s) + "?") + "\n\n" + l.map(linha).join("\n"), null, { rapidas: [["Sim, anotar", "Sim", "as-p"], ["Não", "Não"]] });
  }
  function pedirTipo(s, x) {
    s.gasto = { passo: "tipo", l: [x] };
    return resp("gastos", dinheiro(x.valor) + " foi com o quê" + virgula(s) + "?", null, { rapidas: ["diesel", "pedagio", "comida", "estacionamento", "manutencao", "outros"].map(function (c) { return [CATS[c][0] + " " + CATS[c][1], CATS[c][1]]; }) });
  }
  function pedirValor(s, x) { s.gasto = { passo: "valor", l: [x] }; return resp("gastos", x.cat === "recebi" ? "Quanto você recebeu? Pode dizer só o valor." : "Quanto foi" + (x.cat === "outros" ? "" : " de " + CATS[x.cat][1].toLowerCase()) + "? Pode dizer só o valor."); }
  function salvar(s) {
    var l = s.gasto.l, feitos = []; s.gasto = null;
    l.forEach(function (x) { var it = X().addLancamento(x.cat, x.valor, x.obs ? x.obs.charAt(0).toUpperCase() + x.obs.slice(1) : "", x.data); if (it && X().lancamentos().some(function (y) { return y.id === it.id; })) feitos.push(it); });
    if (feitos.length < l.length) { feitos.forEach(function (x) { X().tirarLancamento(x.id); }); return resp("gastos", "Não consegui guardar agora. Veja se o celular está sem espaço e tente pela tela de gastos.", TELA.gastos); }
    s.ultGasto = feitos.map(function (x) { return x.id; });
    var m = somar(mes(0)), rec = l[0].cat === "recebi";
    return resp("gastos", "Anotado" + virgula(s) + ".\n\n" + l.map(linha).join("\n") + "\n\n" + (rec ? "Neste mês você já recebeu " + dinheiro(m.recebi) + "." : "Neste mês você já gastou " + dinheiro(m.gastos) + "."), TELA.gastos, { rapidas: [["Desfazer", "Desfazer"]] });
  }
  var PERGUNTA = /\b(quanto|quantos|quantas|como|onde|qual|quais|quando|vou|vai|sera|posso|devo|custa|preco|media|compensa|se|nao|nunca|tem|por que|pq|app)\b/;
  function anotar(s, txt, l) {
    var w = pedacos(txt), manda = /\b(anot\w+|lanc(a|e|ar|ei)|registr\w+|marca|marque)\b/.test(l), verbo = /\b(gastei|paguei|abasteci|coloquei|botei|comprei|almocei|jantei|lanchei|deixei)\b/.test(l);
    var rec = /\b(recebi|ganhei|faturei|me pagaram|me pagou)\b/.test(l), seg = s.ultGasto && /^(e|mais|tambem)\b/.test(l);
    if (/\?/.test(txt) && !(manda && /^(voce |vc )?(pode|da pra|da para)\b/.test(l)) || PERGUNTA.test(l.replace(/\b(pode|da (pra|para))\b/g, ""))) return null;
    var vs = valores(w), ts = tipos(w), dia = quando(l), x;
    if (!manda && !verbo && !rec && !seg && !(vs.length === 1 && ts.length === 1 && w.length <= 7)) return null;
    if (rec && vs.length && /\b(multa|mensage\w+|ligac\w+)\b/.test(l)) return null;
    if (!vs.length) {
      if (rec) { if (!/\b(recebi|ganhei) (o |um |meu |do )?(frete|pagamento|dinheiro|adiantamento)\b/.test(l)) return null; x = { cat: "recebi", obs: "" }; }
      else { if (!(manda || verbo) || ts.length !== 1 || w.length > 8 || ts[0].cat === "outros" && !ts[0].obs) return null; x = ts[0]; }
      if (!livre("gastos")) return doPlus("gastos");
      return pedirValor(s, { cat: x.cat, obs: x.obs, valor: 0, data: dia || agora() });
    }
    if (manda && !verbo && !rec && !ts.length && !/\b(gasto|despesa|reais|real)\b/.test(l) && !vs[0].moeda) return null;
    if (!livre("gastos")) return doPlus("gastos");
    var itens;
    if (rec) itens = vs.length === 1 ? [{ cat: "recebi", obs: "", valor: vs[0].v }] : null;
    else if (vs.length > 1 && vs.length === ts.length) itens = vs.map(function (v, i) { return { cat: ts[i].cat, obs: ts[i].obs, valor: v.v }; });
    else { var unico = vs.length === 1 ? vs[0] : (function (m) { return m.length === 1 ? m[0] : null; })(vs.filter(function (v) { return v.moeda; })); itens = unico ? [{ cat: ts.length ? ts[0].cat : "", obs: ts.length ? ts[0].obs : "", valor: unico.v }] : null; }
    if (!itens) return resp("gastos", "Achei mais de um valor e não quero anotar errado. Me diga um de cada vez, por exemplo: \"gastei 300 de diesel\".");
    itens.forEach(function (i) { i.data = dia || agora(); });
    return itens[0].cat ? confirmar(s, itens) : pedirTipo(s, itens[0]);
  }
  // resposta ao que eu acabei de perguntar sobre um gasto
  function continuarGasto(s, txt, l) {
    var p = s.gasto, x = p.l[0], w = pedacos(txt), vs = valores(w, true), ts = tipos(w), dia = quando(l);
    if (/^(nao|n|nao precisa|cancela|cancelar|deixa|deixa pra la|deixa quieto|esquece|agora nao|nao anota|nao quero)$/.test(l)) { s.gasto = null; return resp("gastos", "Tudo bem, não anotei nada."); }
    if (/\?/.test(txt) || /\b(quanto|como|onde|qual|socorro|acidente|assalt\w+)\b/.test(l)) return null;
    if (p.passo === "tipo") { if (ts.length === 1 && w.length <= 6) { x.cat = ts[0].cat; x.obs = ts[0].obs; return confirmar(s, [x]); } return null; }
    if (p.passo === "valor") { if (vs.length === 1 && w.length <= 9) { x.valor = vs[0].v; if (dia) x.data = dia; return confirmar(s, [x]); } return null; }
    if (/^(sim|s|isso|isso mesmo|pode|pode sim|pode anotar|anota|anote|sim anotar|sim anota|sim pode|certo|correto|ta certo|esta certo|ok|confirma|confirmo|confirmar|aham|uhum|claro|beleza|blz|exato|e isso|isso ai|salva|salvar|positivo)$/.test(l)) return salvar(s);
    // correção: "não, foi 350", "era pedágio", "foi ontem"
    if (p.l.length === 1 && w.length <= 9 && (vs.length === 1 || !vs.length && (ts.length === 1 || dia)) && !/\b(gastei|paguei|recebi|abasteci)\b/.test(l)) {
      if (vs.length) x.valor = vs[0].v; if (ts.length) { x.cat = ts[0].cat; x.obs = ts[0].obs; } if (dia) x.data = dia;
      return confirmar(s, [x], "Corrigi. Agora está certo?");
    }
    return null;
  }
  function desfazer(s) {
    var ids = s.ultGasto; s.ultGasto = null; ids.forEach(function (i) { X().tirarLancamento(i); });
    return resp("gastos", "Apaguei" + virgula(s) + ". " + (ids.length > 1 ? "Esses lançamentos não estão" : "Esse lançamento não está") + " mais nos seus gastos.");
  }

  /* ---------- Perguntas sobre gastos ---------- */
  function mes(n, ano) { var h = new Date(agora()), a = new Date(ano || h.getFullYear(), ano ? n : h.getMonth() + n, 1), b = new Date(a.getFullYear(), a.getMonth() + 1, 1), nome = MESES[a.getMonth()] + (a.getFullYear() === h.getFullYear() ? "" : " de " + a.getFullYear()); return { a: a.getTime(), b: b.getTime(), t: !ano && !n ? "Neste mês" : !ano && n === -1 ? "No mês passado (" + nome + ")" : "Em " + nome }; }
  function periodo(l) {
    var h = diaDe(agora()), seg = somaDias(h, -((new Date(h).getDay() + 6) % 7)), a = new Date(agora()).getFullYear();
    if (/\banteontem\b/.test(l)) return { a: diaDe(somaDias(h, -2)), b: diaDe(somaDias(h, -1)), t: "Anteontem" };
    if (/\bontem\b/.test(l)) return { a: diaDe(somaDias(h, -1)), b: h, t: "Ontem" };
    if (/\bhoje\b/.test(l)) return { a: h, b: somaDias(h, 1), t: "Hoje" };
    if (/\bsemana passada\b/.test(l)) return { a: somaDias(seg, -7), b: seg, t: "Na semana passada" };
    if (/\bsemana\b/.test(l)) return { a: seg, b: somaDias(h, 1), t: "Nesta semana, desde segunda" };
    if (/\bmes (passado|anterior)\b/.test(l)) return mes(-1);
    if (/\bano passado\b/.test(l)) return { a: new Date(a - 1, 0, 1).getTime(), b: new Date(a, 0, 1).getTime(), t: "No ano passado" };
    for (var i = 0; i < 12; i++) if (new RegExp("\\b(em|de|mes de) " + simples(MESES[i]) + "\\b").test(l)) return mes(i, i > new Date(agora()).getMonth() ? a - 1 : a);
    if (/\bano\b/.test(l)) return { a: new Date(a, 0, 1).getTime(), b: new Date(a + 1, 0, 1).getTime(), t: "Neste ano" };
    if (/\bmes\b/.test(l)) return mes(0);
    return null;
  }
  function somar(p) {
    var o = { gastos: 0, recebi: 0, por: {}, n: 0 };
    X().lancamentos().forEach(function (x) { if (!(x.data >= p.a && x.data < p.b)) return; o.n++; if (x.cat === "recebi") o.recebi += x.valor; else { var c = CATS[x.cat] ? x.cat : "outros"; o.gastos += x.valor; o.por[c] = (o.por[c] || 0) + x.valor; } });
    return o;
  }
  function responderGasto(s, tipo, p, cat) {
    if (!livre("gastos")) return doPlus("gastos");
    s.dado = { tipo: tipo, p: p, cat: cat };
    var m = somar(p), t, fim = "";
    if (tipo === "km") {
      var vs = X().viagens().filter(function (v) { return v.ini >= p.a && v.ini < p.b; }), km = vs.reduce(function (k, v) { return k + (v.km || 0); }, 0);
      return resp("gastos", vs.length ? p.t + ", você rodou " + Math.round(km).toLocaleString("pt-BR") + " km em " + vs.length + (vs.length === 1 ? " viagem" : " viagens") + ". Conto só as viagens feitas com a navegação do Rota." : p.t + ", não tem viagem guardada. Conto só as viagens feitas com a navegação do Rota.", TELA.gastos);
    }
    if (tipo === "gastei" && cat) t = m.por[cat] ? p.t + ", você gastou " + dinheiro(m.por[cat]) + " com " + CATS[cat][1].toLowerCase() + "." : p.t + ", não achei gasto com " + CATS[cat][1].toLowerCase() + " anotado.";
    else if (tipo === "gastei") t = m.gastos ? p.t + ", você gastou " + dinheiro(m.gastos) + ":\n\n" + Object.keys(CATS).filter(function (c) { return m.por[c]; }).sort(function (a, b) { return m.por[b] - m.por[a]; }).map(function (c) { return CATS[c][0] + " " + CATS[c][1] + ": " + dinheiro(m.por[c]); }).join("\n") : p.t + ", não achei nenhum gasto anotado.";
    else if (tipo === "recebi") t = m.recebi ? p.t + ", você recebeu " + dinheiro(m.recebi) + "." : p.t + ", não achei nenhum recebimento anotado.";
    else if (!m.recebi) t = m.gastos ? p.t + ", você anotou " + dinheiro(m.gastos) + " de gastos, mas nenhum recebimento. Por isso não dá para saber quanto sobrou." : p.t + ", não achei nada anotado.";
    else t = p.t + ", você recebeu " + dinheiro(m.recebi) + " e gastou " + dinheiro(m.gastos) + ". " + (m.recebi >= m.gastos ? "Sobrou " + dinheiro(m.recebi - m.gastos) : "Faltou " + dinheiro(m.gastos - m.recebi)) + ".";
    fim = m.n ? "\n\nA conta usa só o que está anotado neste celular." : "\n\nPara anotar, é só me dizer, por exemplo: \"gastei 300 de diesel\" ou \"recebi 1500 do frete\".";
    return resp("gastos", t + fim, TELA.gastos);
  }
  function gastos(s, l) {
    var w = l.split(" "), p = periodo(l), c = tipos(w)[0], cat = c && c.cat, tipo = "", d = s.dado;
    if (/\b(vou|vai|posso|app|como|onde|indicac\w+|comissao)\b/.test(l)) return null;
    if (/\b(quantos|quantas) (km|quilometros|viagens)\b.*\b(rodei|andei|fiz|viajei)\b|\bquanto (eu )?(ja )?(rodei|andei)\b/.test(l)) tipo = "km";
    else if (/\b(quanto|quantos)\b.*\b(gastei|paguei|gastamos)\b|\b(total|soma|resumo) (dos |de |dos meus |meus )?gastos\b|\bquanto (e|foi|foram|ta|esta|estao|deu|deram) (o |os )?(meus? )?(gastos?|despesas?)\b|^(meus )?gastos (de |do |desse |deste |da |dessa |desta )?(hoje|ontem|mes|semana|ano)( passad[oa])?$/.test(l)) tipo = "gastei";
    else if (/\bquanto (que )?(eu )?(ja )?(recebi|ganhei|faturei)\b/.test(l)) tipo = "recebi";
    else if (/\bquanto (que )?(me |ja )?(sobrou|lucrei)\b|\b(meu|qual o|qual foi o) (lucro|saldo)\b.*\b(mes|semana|hoje|ano)\b/.test(l)) tipo = "sobrou";
    else if (d && w.length <= 6 && /^(e|mas e)\b/.test(l) && (p || cat)) return responderGasto(s, d.tipo, p || d.p, cat ? cat : d.cat);   // "e no mês passado?", "e de pedágio?"
    return tipo ? responderGasto(s, tipo, p || mes(0), tipo === "gastei" ? cat : "") : null;
  }

  /* ---------- Documentos e manutenção ---------- */
  var NOMES = { cnh: /\b(cnh|carteira|habilitacao)\b/, toxico: /\btoxicologico\b/, crlv: /\b(crlv|licenciamento|documento do (caminhao|carro|veiculo))\b/, rntrc: /\b(rntrc|antt)\b/, taco: /\btacografo\b/, seguro: /\bseguro\b/, oleo: /\boleo\b/, filtros: /\bfiltros?\b/, pneus: /\bpneus?\b/, revisao: /\brevisao\b/ };
  function bate(x, l) { var n = limpar(x.nome); return NOMES[x.id] ? NOMES[x.id].test(l) : n.length > 2 && (" " + l + " ").indexOf(" " + n + " ") >= 0; }
  function dataBR(iso) { var p = iso.split("-"); return p[2] + "/" + p[1] + "/" + p[0]; }
  function textoDoc(d) {
    var st = X().situacaoDoc(d), n = st.n; if (n === null) return "";
    return d.nome + ": " + (n < 0 ? "venceu em " + dataBR(d.venc) + ", há " + (-n) + (n === -1 ? " dia" : " dias") : n === 0 ? "vence hoje" : "vence em " + dataBR(d.venc) + ", " + (n === 1 ? "falta 1 dia" : "faltam " + n + " dias"));
  }
  function documentos(s, l) {
    if (/\b(app|avisa|aviso|lembra|lembrete|cadastr\w+|coloc\w+|como|onde|renov\w+|tirar|custa|preco|gastei|paguei)\b/.test(l)) return null;
    var D = X().docs(); if (!D) return null;
    var venc = /\bvenc\w*|\bvalidade\b/.test(l), perg = /\b(quando|que dia|quantos dias|qual|quais|tem|ta|esta|meus|minha|meu|falta|ja)\b/.test(l), d = D.docs.filter(function (x) { return x.nome && bate(x, l); })[0];
    var m = !d && /\b(quando|falta|quantos|quanto|ta na hora|esta na hora|proxim[ao]|preciso|tenho que)\b/.test(l) && /\b(troc\w+|revisao|manutencao|proxim[ao]|fazer|falta)\b/.test(l) && D.manut.filter(function (x) { return x.nome && bate(x, l); })[0];
    var geral = !d && !m && venc && /\b(documentos?|vencimentos?|vencendo|vencidos?|primeiro)\b/.test(l) && /\b(qual|quais|tem|tenho|algum|meus|proxim\w+|primeiro|esta|ta)\b/.test(l);
    if (!(d && venc && perg) && !m && !geral) return null;
    if (!livre("documentos")) return doPlus("documentos");
    if (d) { var t = textoDoc(d); return resp("documentos", t ? t + "." + (X().situacaoDoc(d).n < 0 ? "\n\nResolva antes de rodar. Se já renovou, toque abaixo e coloque a data nova." : "") : "Você ainda não colocou o vencimento: " + d.nome + ". Toque abaixo e coloque a data, que eu passo a te avisar antes.", TELA.documentos); }
    if (m) { var q = X().situacaoManut(m); return resp("documentos", q.cor ? q.txt + "." + (q.cor === "vermelho" ? " Já passou da hora." : q.cor === "amarelo" ? " Está chegando." : "") + "\n\nO km é somado pelo GPS durante a navegação. Confira com o painel do caminhão." : "Você ainda não configurou: " + m.nome + ". Toque abaixo e diga de quantos em quantos km ou meses, que eu acompanho.", TELA.documentos); }
    var l2 = D.docs.filter(function (x) { return x.venc; }).sort(function (a, b) { return a.venc < b.venc ? -1 : 1; });
    return resp("documentos", l2.length ? "Do mais perto para o mais longe:\n\n" + l2.slice(0, 6).map(function (x) { return "• " + textoDoc(x); }).join("\n") + (l2.length < D.docs.length ? "\n\nOs outros estão sem data." : "") : "Você ainda não colocou a data de nenhum documento. Toque abaixo para cadastrar, que eu passo a te avisar antes de vencer.", TELA.documentos);
  }

  /* ---------- Jornada ---------- */
  function jornada(s, l) {
    if (/\b(chegar|destino|liberar|km|quilometros|lei|app|como funciona|maximo)\b/.test(l)) return null;
    var falta = /\b(quanto|quantas|quando|que horas)\b/.test(l) && /\b(falta|faltam|ainda posso|posso dirigir ainda|tenho que parar|preciso parar|devo parar|vou ter que parar|tenho de parar)\b/.test(l) && /\b(parar|parada|pausa|descans\w+|dirigir|direcao|rodar|volante)\b/.test(l);
    var fiz = /\b(quanto|quanto tempo|quantas horas)\b.*\b(dirigi|dirigindo|no volante)\b/.test(l) || /^(ja )?(fiz|completei|deu|acabou) (a |minha |a minha )?pausa$/.test(l);
    if (!falta && !fiz) return null;
    if (!livre("jornada")) return doPlus("jornada");
    var J = X().jornada(), R = X().REGRAS_JORNADA, t = agora(), d = (J.dias || {})[X().diaChave(t)], hm = X().hm;
    if (!d || !J.ultimo || J.ultimo > t) return resp("jornada", "Hoje ainda não tem direção registrada. Eu conto a jornada só durante a navegação do Rota, então não sei do tempo que você dirigiu sem ela.", TELA.jornada);
    // mesma conta do extras.js: 5 min ou mais sem navegar também soma como pausa
    var desde = J.paradoDesde || J.ultimo, p = t - desde, pausa = (J.pausaAcumMs || 0) + (p >= R.pausaContaMin * 60000 ? p : 0), min = R.pausaMin * 60000, lim = R.direcaoContinuaMin * 60000;
    var txt = "Hoje você dirigiu " + hm(d.dir) + " com a navegação ligada.\n\n";
    if (pausa >= min) txt += "A pausa de " + R.pausaMin + " minutos já está completa, contando o tempo sem navegar como descanso. A contagem recomeça com " + hm(lim) + " de direção.";
    else if (J.continuoMs >= lim) txt += "Você passou de " + hm(lim) + " de direção seguida. Não siga antes de descansar: faltam " + Math.ceil((min - pausa) / 60000) + " minutos de pausa.";
    else txt += "Ainda cabem " + hm(lim - J.continuoMs) + " de direção até a pausa obrigatória." + (pausa ? " Para completar a pausa de agora, faltam " + Math.ceil((min - pausa) / 60000) + " minutos." : "");
    if (d.dir >= R.direcaoDiaAvisoH * 3600000) txt += "\n\nVocê já passou de " + R.direcaoDiaAvisoH + " horas de direção no dia. Lembre do descanso de " + R.descansoDiarioH + " horas.";
    return resp("jornada", txt + "\n\nÉ um apoio. O registro oficial continua sendo o seu.", TELA.jornada);
  }

  /* ---------- Entrada ---------- */
  function tentar(s, txt) {
    if (!X() || !X().lancamentos || !X().tirarLancamento) return null;
    var l = limpar(txt), r, antes = s.gasto;
    if (s.gasto) { r = continuarGasto(s, txt, l); if (r) return r; s.gasto = null; }
    if (s.ultGasto && /^(desfaz|desfazer|desfaca|apaga|apague|apagar|apaga isso|apaga esse gasto|apaga esse|cancela|cancelar|errei|me enganei|falei errado|tira|tira isso)$/.test(l)) return desfazer(s);
    r = anotar(s, txt, l) || gastos(s, l) || documentos(s, l) || jornada(s, l);
    if (r) { if (s.gasto) s.ultGasto = null; return r; }
    s.dado = null;
    if (antes) s.largou = "O gasto de " + (antes.l[0].valor ? dinheiro(antes.l[0].valor) : CATS[antes.l[0].cat][1].toLowerCase()) + " não foi anotado.";   // mudou de assunto sem confirmar
    return null;
  }
  g.AssistenteDados = { tentar: tentar, _valores: function (t) { return valores(pedacos(t)).map(function (x) { return x.v; }); } };
})(typeof window !== "undefined" ? window : this);
