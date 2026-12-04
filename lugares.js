/* =====================================================================
   Rota Liberada – LUGARES NO MAPA (pedido de 28/11/2026)
   Menu ☰ > "Lugares no mapa": o motorista liga e desliga tipos de lugar
   (hospitais, pontos turísticos, parques, eventos, supermercados e atacadistas,
   shoppings, aeroportos, terminais de ônibus, estações de trem,
   estações de metrô, delegacias, borracharias, oficinas e autopeças de pesados). Os ícones só aparecem
   no mapa quando ele escolhe, como os postos de diesel.
   Tocando no nome ou no ícone: "Ir para cá" já traça a rota de caminhão,
   sem o motorista precisar saber o endereço.
   De onde vêm os lugares:
   - os lugares famosos já conferidos em locais-sp.js (valem para a cidade toda);
   - o mapa gratuito (OpenStreetMap / Overpass) em volta de onde o motorista está,
     guardado no celular por 7 dias para não consultar o serviço toda hora.
   ===================================================================== */
(function () {
  "use strict";
  var RL = window.RL; if (!RL || !window.L) return;
  var el = RL.el, esc = RL.escapar, mapa = RL.mapa, estado = RL.estado, nav = RL.nav;

  var CATS = [
    { id: "hosp", nome: "Hospitais", ic: "🏥", cor: "#c62828" },
    { id: "turismo", nome: "Pontos turísticos", ic: "🏛️", cor: "#6a1b9a" },
    { id: "parque", nome: "Parques", ic: "🌳", cor: "#2e7d32" },
    { id: "evento", nome: "Eventos e exposições", ic: "🎪", cor: "#ad1457" },
    { id: "mercado", nome: "Supermercados e atacadistas", ic: "🛒", cor: "#ef6c00" },
    { id: "shopping", nome: "Shoppings", ic: "🛍️", cor: "#1565c0" },
    { id: "aero", g: "transp", nome: "Aeroportos", ic: "✈️", cor: "#37474f" },
    { id: "onibus", g: "transp", nome: "Terminais de ônibus", ic: "🚌", cor: "#00838f" },
    { id: "trem", g: "transp", nome: "Estações de trem", ic: "🚆", cor: "#5d4037" },
    { id: "metro", g: "transp", nome: "Estações de metrô", ic: "🚇", cor: "#283593" },
    { id: "policia", nome: "Delegacias", ic: "🚓", cor: "#0d47a1" },
    { id: "borracha", nome: "Borracharias, oficinas e autopeças", ic: "🔧", cor: "#455a64" }   // 29/11/2026: borracharia, oficina e autopeças de caminhão/diesel
  ];
  var CAT = {}; CATS.forEach(function (c) { CAT[c.id] = c; });

  var CHAVE_LIGADOS = "rotaCaminhaoSP.lugaresLigados", CHAVE_CACHE = "rotaCaminhaoSP.lugares4";   // v4: borracharias, oficinas e autopeças de caminhão
  var VALIDADE = 7 * 86400000, GRADE = 0.1, MAX_CELULAS = 15, POR_CATEGORIA = 40;

  function semAcento(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  function lerJ(k, p) { var v = RL.lerJsonLocal(k, p); return v === null || v === undefined ? p : v; }
  function gravarJ(k, v) { return RL.gravar(k, JSON.stringify(v)); }
  // Ordem alfabética em português, ignorando emoji, ⭐, acentos e maiúsculas
  function nomeOrdem(n) { return String(n || "").replace(/^[^\p{L}\p{N}]+/u, ""); }
  function porNome(a, b) { return nomeOrdem(a.nome).localeCompare(nomeOrdem(b.nome), "pt-BR", { sensitivity: "base", numeric: true }); }
  var CHAVE_MODO = "rotaCaminhaoSP.lugaresModo";
  CATS.sort(porNome);   // tipos de lugar em ordem alfabética na tela
  var modo = lerJ(CHAVE_MODO, "az") === "perto" ? "perto" : "az";

  var ligados = lerJ(CHAVE_LIGADOS, []);
  if (!Array.isArray(ligados)) ligados = [];
  // Quem já tinha ligado "Aeroportos e rodoviárias" continua com aeroportos e terminais ligados
  if (ligados.indexOf("transp") >= 0) { ligados = ligados.filter(function (id) { return id !== "transp"; }).concat(["aero", "onibus"]); gravarJ(CHAVE_LIGADOS, ligados); }
  ligados = ligados.filter(function (id) { return CAT[id]; });

  /* ---------- Lugares famosos já conferidos (locais-sp.js) ---------- */
  function categoriaDoFamoso(l) {
    var c = l.categoria || "", n = semAcento(l.nome);
    if (c === "Eventos" || c === "Estádios") return "evento";
    if (c === "Shoppings") return "shopping";
    if (c === "Aeroportos e cargas") return /^aeroporto/.test(n) ? "aero" : null;   // só aeroporto (terminais de carga ficam fora)
    if (c === "Rodoviárias") return "onibus";
    if (c === "Comércio") return "turismo";
    if (c === "Pontos") {
      if (/^estacao /.test(n)) return "trem";   // Luz, Barra Funda, Lapa (trem; metrô vem do mapa)
      if (/hospital|santa casa|pronto.socorro/.test(n)) return "hosp";
      if (/parque|zoologico|horto|jardim botanico/.test(n)) return "parque";
      if (/masp|teatro|museu|se \(|marco zero|sesc|catedral|mosteiro|pinacoteca/.test(n)) return "turismo";
    }
    return null;
  }
  var famosos = (window.LOCAIS_SP || []).map(function (l) {
    var t = categoriaDoFamoso(l);
    return t && typeof l.lat === "number" ? { lat: l.lat, lon: l.lon, t: t, nome: l.nome, famoso: true, bairro: l.bairro || "" } : null;
  }).filter(Boolean);
  // TODAS as estações de metrô e trem da Grande SP (estacoes-sp.js): aparecem sempre, perto ou longe
  var estacoesFixas = (window.ESTACOES_SP || []).map(function (e) {
    return { lat: e[0], lon: e[1], t: e[2], nome: e[3], bairro: e[4] || "", estacao: true };
  });
  function ehEstacao(t) { return t === "trem" || t === "metro"; }

  /* ---------- Lugares do mapa gratuito em volta do motorista ---------- */
  var REDES = /atacad|assa[ií]|carrefour|\bextra\b|p[aã]o de a[cç][uú]car|makro|tenda|roldao|roldão|sonda|\bdia\b|mambo|st\.? march|\boba\b|walmart|sam'?s|spani|nagumo|hirota|sacol[aã]o|max atacad|fort atacad|comper|cooper|savegnago|semar|joanin|barbosa|andorinha|enxuto|covabra|mercad[aã]o|hipermercado/i;
  function classificar(tags) {
    var nome = tags.name || "";
    if (!nome) return null;
    if (tags.amenity === "hospital") return "hosp";
    if (tags.amenity === "police") return "policia";
    if (tags.aeroway === "aerodrome") return "aero";
    if (tags.amenity === "bus_station") return "onibus";
    if (tags.railway === "station") {
      if (estacoesFixas.length) return null;   // estações vêm da lista completa (estacoes-sp.js), em qualquer lugar de SP
      // Não depende da empresa: vale para CPTM, ViaMobilidade (linhas 5, 8 e 9), ViaQuatro (linha 4),
      // Metrô (1, 2, 3, 15), TIC/trem intercidades. Estação que tem os dois (ex.: Luz, Brás) aparece nos dois.
      var op = (tags.network || "") + " " + (tags.operator || "") + " " + (tags.line || "");
      if (tags.usage === "tourism" || tags.tourism || tags.station === "funicular") return null;   // trem turístico
      var ehMetro = tags.station === "subway" || tags.station === "monorail" || tags.subway === "yes" || tags.monorail === "yes" || /metr(o\b|ô)|viaquatro|via quatro/i.test(op);
      var ehTrem = tags.station === "train" || tags.train === "yes" || /cptm|trem|tic\b|intercidades/i.test(op);
      if (!ehMetro && !ehTrem && tags.station !== "light_rail") ehTrem = true;   // estação sem detalhe: trem
      var tipos = []; if (ehTrem) tipos.push("trem"); if (ehMetro) tipos.push("metro");
      return tipos.length ? tipos : null;
    }
    if (tags.shop === "tyres") return "borracha";
    if (tags.shop === "car_repair" || tags.shop === "car_parts" || tags.shop === "truck_parts") return "borracha";   // a consulta já traz só oficina/autopeças de caminhão e diesel
    if (tags.shop === "mall") return "shopping";
    if (/^(exhibition_centre|events_venue|conference_centre)$/.test(tags.amenity || "")) return "evento";
    if (tags.leisure === "stadium") return "evento";
    if (tags.shop === "wholesale") return "mercado";
    if (tags.shop === "supermarket") return (REDES.test(nome) || REDES.test(tags.brand || "")) ? "mercado" : null;
    if (tags.leisure === "park") return /parque|bosque|horto|jardim bot|zool/i.test(nome) ? "parque" : null;
    if (tags.tourism) return "turismo";
    return null;
  }
  function consulta(s, w, n, e) {
    var bb = "(" + s.toFixed(3) + "," + w.toFixed(3) + "," + n.toFixed(3) + "," + e.toFixed(3) + ")";
    return '[out:json][timeout:40];(' +
      'nwr["amenity"~"^(hospital|police|bus_station|exhibition_centre|events_venue|conference_centre)$"]["name"]' + bb + ';' +
      'nwr["tourism"~"^(attraction|museum|zoo|theme_park|gallery)$"]["name"]' + bb + ';' +
      'wr["leisure"="park"]["name"]' + bb + ';' +
      'nwr["leisure"="stadium"]["name"]' + bb + ';' +
      'nwr["shop"~"^(supermarket|wholesale|mall)$"]["name"]' + bb + ';' +
      'nwr["aeroway"="aerodrome"]["name"]' + bb + ';' +
      'nwr["shop"="tyres"]["name"]' + bb + ';' +
      'nwr["shop"="car_repair"]["name"~"caminh|diesel|truck|pesad|bomba injet|freio|mola|scania|iveco",i]' + bb + ';' +
      'nwr["shop"="truck_parts"]["name"]' + bb + ';' +
      'nwr["shop"="car_parts"]["name"~"caminh|diesel|truck|pesad|bomba injet|freio|mola|scania|iveco|carret|onibus|ônibus",i]' + bb + ';' +
      'nwr["railway"="station"]["name"]' + bb + ';' +
      ');out center tags;';
  }
  var cache = (function () { var c = lerJ(CHAVE_CACHE, {}); return c && typeof c === "object" && !Array.isArray(c) ? c : {}; })();
  function guardarCache() {
    var ks = Object.keys(cache);
    if (ks.length > MAX_CELULAS) ks.sort(function (a, b) { return cache[a].t - cache[b].t; }).slice(0, ks.length - MAX_CELULAS).forEach(function (k) { delete cache[k]; });
    if (!gravarJ(CHAVE_CACHE, cache)) {   // sem espaço no celular: fica só com o mais novo
      ks = Object.keys(cache).sort(function (a, b) { return cache[b].t - cache[a].t; });
      ks.slice(1).forEach(function (k) { delete cache[k]; });
      gravarJ(CHAVE_CACHE, cache);
    }
  }
  function celula(lat, lon) { return Math.floor(lat / GRADE) + "_" + Math.floor(lon / GRADE); }
  // Busca a célula de ~11 km onde o motorista está e as vizinhas (uma consulta só, num retângulo)
  function lugaresPerto(lat, lon) {
    var c0 = celula(lat, lon), p = c0.split("_"), ia = Number(p[0]), ib = Number(p[1]), cels = [];
    for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) cels.push((ia + a) + "_" + (ib + b));
    var agora = Date.now();
    var faltam = cels.filter(function (c) { return !cache[c] || agora - cache[c].t > VALIDADE; });
    var pedido = Promise.resolve(), falhou = false;
    if (faltam.length) {
      var s = (ia - 1) * GRADE, w = (ib - 1) * GRADE, n = (ia + 2) * GRADE, e = (ib + 2) * GRADE;
      pedido = RL.pedirOverpass(consulta(s, w, n, e)).then(function (j) {
        var novo = {}; cels.forEach(function (c) { novo[c] = []; });
        var vistos = {};
        (j.elements || []).forEach(function (x) {
          var la = x.lat !== undefined ? x.lat : (x.center && x.center.lat), lo = x.lon !== undefined ? x.lon : (x.center && x.center.lon);
          if (la === undefined || lo === undefined) return;
          var tags = x.tags || {}, ts = classificar(tags), c = celula(la, lo);
          if (!ts || !novo[c]) return;
          var nome = String(tags.name).slice(0, 60);
          [].concat(ts).forEach(function (t) {
            var k = t + "|" + semAcento(nome);
            if (vistos[k]) return; vistos[k] = 1;   // o mesmo lugar marcado como ponto e como área
            novo[c].push([Number(la.toFixed(5)), Number(lo.toFixed(5)), t, nome]);
          });
        });
        Object.keys(novo).forEach(function (c) { cache[c] = { t: agora, l: novo[c] }; });
        guardarCache();
      }, function () { falhou = true; });   // sem internet: usa o que já estava guardado (mesmo velho)
    }
    return pedido.then(function () {
      var out = [];
      cels.forEach(function (c) { (cache[c] ? cache[c].l : []).forEach(function (a) { out.push({ lat: a[0], lon: a[1], t: a[2], nome: a[3] }); }); });
      return { lista: out, falhou: falhou };
    });
  }

  /* ---------- Distância e junção ---------- */
  function origem() {
    var p = RL.posicao && RL.posicao();
    if (p) return p;
    var c = mapa.getCenter(); return { lat: c.lat, lon: c.lng };
  }
  function medir(lista) {
    var o = origem(), a = RL.xy(o.lon, o.lat);
    lista.forEach(function (p) { var b = RL.xy(p.lon, p.lat); p.dist = Math.hypot(a[0] - b[0], a[1] - b[1]); });
    return lista;
  }
  var perto = [];   // lugares do mapa gratuito já carregados
  function todos() {
    // famosos primeiro; depois os do mapa gratuito, sem repetir lugar igual ou quase igual a menos de 300 m
    // (ex.: "Nubank Parque (antigo Allianz Parque)" ⭐ e "Nubank Parque" viram um só, fica o ⭐)
    var saida = [], porChave = {};
    function chave(n) { return semAcento(n).replace(/\([^)]*\)/g, " ").replace(/[^a-z0-9]+/g, " ").trim(); }
    function repetido(p) {
      var k = chave(p.nome); if (!k) return false;
      var lista = porChave[k.slice(0, 4)] || [];
      return lista.some(function (q) {
        var mesmo = q.k === k || (Math.min(q.k.length, k.length) >= 5 && (q.k.indexOf(k) === 0 || k.indexOf(q.k) === 0));
        if (!mesmo) return false;
        var dy = (p.lat - q.p.lat) * 111000, dx = (p.lon - q.p.lon) * 102000;
        return dx * dx + dy * dy < 90000;
      });
    }
    function por(p) {
      if (repetido(p)) return;
      var k = chave(p.nome), g = k.slice(0, 4);
      (porChave[g] = porChave[g] || []).push({ k: k, p: p });
      saida.push(p);
    }
    estacoesFixas.forEach(function (p) { saida.push(p); });   // a lista oficial não se mistura com os outros
    famosos.forEach(function (p) { if (!(estacoesFixas.length && ehEstacao(p.t))) por(p); });
    perto.forEach(por);
    return medir(saida);
  }
  function km(m) { return m < 1000 ? Math.round(m / 10) * 10 + " m" : (m < 10000 ? (m / 1000).toFixed(1).replace(".", ",") : Math.round(m / 1000)) + " km"; }

  /* ---------- Ícones no mapa ---------- */
  var css = document.createElement("style");
  css.textContent =
    ".pino-lugar{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;font-size:17px;border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.4)}" +
    ".lug-grupo{margin:10px 0 6px;font-weight:800;font-size:15px;color:var(--asfalto)}" +
    ".lug-chips{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:4px 0 12px}" +
    ".lug-chip{display:flex;align-items:center;gap:8px;text-align:left;font:inherit;font-weight:700;font-size:15px;line-height:1.2;min-height:56px;padding:8px 10px;border-radius:14px;border:2px solid var(--linha);background:var(--papel);color:var(--asfalto);cursor:pointer}" +
    ".lug-chip .lc-ic{flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-size:18px}" +
    ".lug-chip[aria-pressed=true]{border-color:#ffd400;background:#ffd400;color:#14171a}" +
    ".lug-lista{list-style:none;margin:6px 0 10px;padding:0}" +
    ".lug-lista li{display:flex;align-items:center;gap:10px;padding:10px 2px;border-bottom:1px solid var(--linha)}" +
    ".lug-lista .ll-ic{flex:none;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;font-size:18px;color:#fff}" +
    ".lug-lista .ll-txt{flex:1;min-width:0;font-weight:700;font-size:15px;line-height:1.25}" +
    ".lug-lista .ll-txt small{display:block;font-weight:500;font-size:13px;color:var(--suave)}" +
    ".lug-lista .ll-ir{flex:none;font:inherit;font-weight:800;font-size:15px;padding:10px 14px;border-radius:999px;border:0;background:#ffd400;color:#14171a;cursor:pointer}" +
    ".lug-vazio{color:var(--suave);font-size:15px;margin:8px 2px}" +
    ".lug-modo{display:flex;gap:6px;margin:10px 0 2px;padding:4px;border-radius:999px;background:var(--fundo);border:1px solid var(--linha)}" +
    ".lug-modo button{flex:1;min-height:44px;border:0;border-radius:999px;background:transparent;color:var(--asfalto);font:inherit;font-weight:800;font-size:15px;cursor:pointer}" +
    ".lug-modo button[aria-pressed=true]{background:#ffd400;color:#14171a}" +
    ".lug-lista li.ll-letra{display:block;padding:12px 4px 4px;border-bottom:0;font-family:var(--f-titulo);font-weight:800;font-size:20px;color:#ffd400;line-height:1}";
  document.head.appendChild(css);

  var camada = L.layerGroup().addTo(mapa);
  function desenhar() {
    camada.clearLayers();
    if (!ligados.length) return 0;
    var lista = todos(), n = 0;
    ligados.forEach(function (id) {
      var c = CAT[id];
      lista.filter(function (p) { return p.t === id; })
        .sort(function (a, b) { return a.dist - b.dist; }).slice(0, ehEstacao(id) ? 1000 : POR_CATEGORIA)   // estações: todas
        .forEach(function (p) {
          n++;
          L.marker([p.lat, p.lon], { icon: L.divIcon({ className: "", html: '<div class="pino-lugar" style="background:' + c.cor + '">' + c.ic + '</div>', iconSize: [32, 32], iconAnchor: [16, 16] }),
            keyboard: false, zIndexOffset: 250, title: p.nome }).on("click", function () { abrirPopup(p); }).addTo(camada);
        });
    });
    return n;
  }
  function abrirPopup(p) {
    var c = CAT[p.t], div = document.createElement("div"); div.className = "popup-posto";
    div.innerHTML = '<strong></strong><small></small><button type="button" class="btn-rota">🚚 Ir para cá</button>';
    div.querySelector("strong").textContent = p.nome;
    div.querySelector("small").textContent = c.ic + " " + c.nome + (p.dist ? " · a " + km(p.dist) + " em linha reta" : "");
    var pop = L.popup({ maxWidth: 280, autoPan: !nav.ativo }).setLatLng([p.lat, p.lon]).setContent(div).openOn(mapa);
    div.querySelector("button").addEventListener("click", function () { mapa.closePopup(pop); irPara(p); });
  }

  /* ---------- "Ir para cá": traça a rota de caminhão até o lugar ---------- */
  function irPara(p) {
    var t = el("telaLugares"); if (t) t.hidden = true;
    if (nav.ativo) { RL.irParaPosto({ lat: p.lat, lon: p.lon, nome: p.nome, t: p.t }); return; }   // troca o destino e guarda o antigo
    RL.estado.A = null; var ta = el("txtA"); if (ta) ta.value = "";
    RL.definirPonto("B", p.lat, p.lon, p.nome, { tipo: "lugar" });
    mapa.setView([p.lat, p.lon], Math.max(mapa.getZoom(), 15));
    RL.tracarAteDestino();
  }

  /* ---------- Tela "Lugares no mapa" ---------- */
  var carregando = false, avisoCarga = "";
  function janela() {
    var t = el("telaLugares");
    if (!t) {
      t = document.createElement("div"); t.id = "telaLugares"; t.className = "nav-opcoes"; t.setAttribute("role", "dialog"); t.setAttribute("aria-modal", "true");
      document.body.appendChild(t);
      t.addEventListener("click", function (ev) { if (ev.target === t) t.hidden = true; });
      t.innerHTML = '<div class="nav-opcoes-caixa x-caixa"><p class="nav-opcoes-titulo">📍 Lugares no mapa</p>' +
        '<p class="lug-vazio" style="margin-top:0">Ligue o que quer ver no mapa. Toque no nome e em <b>Ir</b>: a rota de caminhão já sai, sem precisar do endereço.</p>' +
        '<p class="lug-grupo">📍 Lugares</p><div class="lug-chips" id="lugChips"></div>' +
        '<p class="lug-grupo">🚉 Aeroportos, estações e terminais</p><div class="lug-chips" id="lugChipsTransp"></div>' +
        '<input class="x-campo" id="lugBusca" type="search" autocomplete="off" placeholder="🔎 Procurar pelo nome (ex.: Clínicas)">' +
        '<div class="lug-modo" role="group" aria-label="Ordem da lista"><button type="button" data-modo="az">A–Z</button><button type="button" data-modo="perto">📍 Mais perto</button></div>' +
        '<p class="lug-vazio" id="lugInfo"></p><ul class="lug-lista" id="lugLista"></ul>' +
        '<div class="x-grade"><button type="button" class="x-btn" id="lugLimpar">🧹 Tirar tudo do mapa</button><button type="button" class="x-btn x-fechar" id="lugFechar">Fechar</button></div></div>';
      function chip(c) {
        return '<button type="button" class="lug-chip" data-cat="' + c.id + '" aria-pressed="false"><span class="lc-ic" style="background:' + c.cor + '">' + c.ic + '</span>' + esc(c.nome) + '</button>';
      }
      el("lugChips").innerHTML = CATS.filter(function (c) { return !c.g; }).map(chip).join("");
      el("lugChipsTransp").innerHTML = CATS.filter(function (c) { return c.g === "transp"; }).map(chip).join("");
      function tocarChip(ev) {
        var b = ev.target.closest(".lug-chip"); if (!b) return;
        var id = b.getAttribute("data-cat"), i = ligados.indexOf(id);
        if (i >= 0) ligados.splice(i, 1); else ligados.push(id);
        gravarJ(CHAVE_LIGADOS, ligados);
        var n = desenhar(); atualizar();
        if (i < 0) RL.avisoRapido(CAT[id].ic + " " + CAT[id].nome + " no mapa" + (n ? "" : " (nada perto daqui ainda)") + ".");
      }
      el("lugChips").addEventListener("click", tocarChip);
      el("lugChipsTransp").addEventListener("click", tocarChip);
      el("lugBusca").addEventListener("input", atualizarLista);
      t.querySelector(".lug-modo").addEventListener("click", function (ev) {
        var b = ev.target.closest("button[data-modo]"); if (!b) return;
        modo = b.getAttribute("data-modo"); gravarJ(CHAVE_MODO, modo); atualizarLista();
      });
      el("lugLimpar").addEventListener("click", function () { ligados = []; gravarJ(CHAVE_LIGADOS, ligados); desenhar(); atualizar(); RL.avisoRapido("Lugares tirados do mapa."); });
      el("lugFechar").addEventListener("click", function () { t.hidden = true; });
      el("lugLista").addEventListener("click", function (ev) {
        var li = ev.target.closest("li[data-i]"); if (!li) return;
        var p = mostrados[Number(li.getAttribute("data-i"))]; if (!p) return;
        if (ev.target.closest(".ll-ir")) { irPara(p); return; }
        t.hidden = true;   // tocou no nome: mostra o lugar no mapa
        mapa.setView([p.lat, p.lon], Math.max(mapa.getZoom(), 15));
        abrirPopup(p);
      });
    }
    return t;
  }
  var mostrados = [];
  function atualizar() {
    [].forEach.call(document.querySelectorAll("#lugChips .lug-chip, #lugChipsTransp .lug-chip"), function (b) { b.setAttribute("aria-pressed", ligados.indexOf(b.getAttribute("data-cat")) >= 0 ? "true" : "false"); });
    atualizarLista();
    atualizarItem();
  }
  function atualizarLista() {
    var busca = semAcento(el("lugBusca") ? el("lugBusca").value : "").trim(), lista = todos();
    if (busca) {
      var partes = busca.split(/\s+/);
      lista = lista.filter(function (p) { var n = semAcento(p.nome + " " + (p.bairro || "")); return partes.every(function (x) { return n.indexOf(x) >= 0; }); });
    } else if (ligados.length) {
      lista = lista.filter(function (p) { return ligados.indexOf(p.t) >= 0; });
    } else {
      lista = lista.filter(function (p) { return p.famoso; });   // nada ligado: mostra os lugares famosos
    }
    lista.sort(function (a, b) { return a.dist - b.dist; });
    // os 60 mais perto… e as estações todas (lista completa de SP)
    var outros = 0;
    mostrados = lista.filter(function (p) { return p.estacao || ++outros <= 60; });
    if (modo === "az") mostrados.sort(porNome);   // …em ordem alfabética (botão A–Z)
    [].forEach.call(document.querySelectorAll(".lug-modo button"), function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-modo") === modo ? "true" : "false"); });
    el("lugInfo").textContent = carregando ? "Procurando lugares perto de você…" :
      busca ? (mostrados.length ? "Não é nenhum desses? Toque em \"Procurar em toda SP\" abaixo." : "Não achei perto daqui. Toque em \"Procurar em toda SP\" abaixo.") :
      ligados.length ? (mostrados.length ? (modo === "az" ? "Perto de você, de A a Z:" : "Mais perto de você:") : "Nada desse tipo perto daqui.") + avisoCarga :
      (modo === "az" ? "Lugares famosos de SP, de A a Z:" : "Lugares famosos de SP (os mais perto primeiro):") + avisoCarga;
    var letraAntes = "";
    el("lugLista").innerHTML = mostrados.map(function (p, i) {
      var c = CAT[p.t], cab = "";
      if (modo === "az") {
        var l = semAcento(nomeOrdem(p.nome)).charAt(0).toUpperCase();
        if (!/[A-Z]/.test(l)) l = "#";
        if (l !== letraAntes) { cab = '<li class="ll-letra" aria-hidden="true">' + l + '</li>'; letraAntes = l; }
      }
      return cab + '<li data-i="' + i + '"><span class="ll-ic" style="background:' + c.cor + '">' + c.ic + '</span><span class="ll-txt">' + (p.famoso ? "⭐ " : "") + esc(p.nome) +
        '<small>' + esc(c.nome) + (p.bairro && p.estacao ? " · " + esc(p.bairro) : "") + ' · ' + km(p.dist) + '</small></span><button type="button" class="ll-ir">🚚 Ir</button></li>';
    }).join("") + (busca ? '<li class="ll-toda-sp"><button type="button" class="x-btn" id="lugTodaSP" style="width:100%">🔎 Procurar "' + esc(el("lugBusca").value.trim()) + '" em toda SP</button></li>' : "");
  }
  // O lugar não está entre os mais perto: manda o nome para a busca principal ("Para onde?"), que acha em toda SP
  function procurarEmTodaSP() {
    var texto = el("lugBusca").value.trim(), botao = el("btnParaOnde"), campo = el("txtBusca");
    if (!texto || !botao || !campo) return;
    if (nav.ativo) { RL.avisoRapido("Encerre a viagem para procurar outro destino em toda SP."); return; }
    var t = el("telaLugares"); if (t) t.hidden = true;
    botao.click();   // abre a busca "Para onde?" (ela limpa o campo)…
    campo.value = texto;   // …e já procura o nome digitado
    campo.dispatchEvent(new Event("input", { bubbles: true }));
  }
  document.addEventListener("click", function (ev) { if (ev.target && ev.target.id === "lugTodaSP") procurarEmTodaSP(); });
  function abrirTela() {
    RL.fecharMenu();
    var t = janela(); t.hidden = false;
    atualizar();
    var o = origem();
    carregando = true; avisoCarga = ""; atualizarLista();
    lugaresPerto(o.lat, o.lon).then(function (r) {
      perto = r.lista; carregando = false;
      avisoCarga = r.falhou && !r.lista.length ? " (sem internet agora: mostrando só os famosos)" : "";
      desenhar(); atualizarLista();
    }).catch(function () { carregando = false; avisoCarga = " (sem internet agora: mostrando só os famosos)"; atualizarLista(); });
  }

  /* ---------- Item no menu ☰ ---------- */
  var item = document.createElement("button");
  item.type = "button"; item.className = "menu-item"; item.id = "btnLugares";
  function atualizarItem() {
    item.innerHTML = '<span class="mi-icone" aria-hidden="true">📍</span><span class="mi-texto">Lugares no mapa<small>' +
      (ligados.length ? ligados.map(function (id) { return CAT[id].ic; }).join(" ") + " ligados no mapa" : "Hospitais, parques, mercados, shoppings, eventos…") + '</small></span>';
  }
  atualizarItem();
  item.addEventListener("click", abrirTela);
  var corpo = el("menuCorpo"), ref = el("btnPostosMenu");
  if (ref && ref.parentNode === corpo) corpo.insertBefore(item, ref.nextSibling); else corpo.appendChild(item);

  // Ao abrir o app com tipos já ligados, carrega os lugares em volta (sem atrapalhar a abertura)
  if (ligados.length) setTimeout(function () {
    var o = origem();
    lugaresPerto(o.lat, o.lon).then(function (r) { perto = r.lista; desenhar(); }).catch(function () { desenhar(); });
  }, 4000);
})();
