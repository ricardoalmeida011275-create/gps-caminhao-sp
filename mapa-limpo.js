/* Mapa limpo (31/12/2026, sugestão da Nayara) e botão Satélite (pedido do Deni).
   Mapa limpo: fundo claro e só as ruas, sem quadras, prédios nem praças; avenidas e rodovias um tom mais fortes; água em azul claro.
   Dados: OpenFreeMap (OpenStreetMap), gratuito, com uso comercial liberado, sem chave e SEM garantia de funcionamento.
   Por isso, se falhar ou demorar, o app volta sozinho para o mapa de sempre (OpenStreetMap). Sem internet, vale o mapa salvo (offline.js).
   O motorista troca em Menu › Aparência › Mapa. */
(function () {
  "use strict";
  var RL = window.RL;
  if (!RL || !RL.mapa || !RL.camadaOSM) return;
  var mapa = RL.mapa, OSM = RL.camadaOSM, CHAVE = "rotaCaminhaoSP.mapaVisual";
  var LIB = "https://unpkg.com/protomaps-leaflet@5.1.0/dist/protomaps-leaflet.js";   // a mesma do mapa salvo
  var TILEJSON = "https://tiles.openfreemap.org/planet";
  /* Satélite: Esri World Imagery (ArcGIS Location Platform). Só aparece quando houver a chave da conta do Ricardo aqui.
     Conta com cobrança extra (pay-as-you-go) DESLIGADA: ao acabar a cota grátis do mês, a imagem para e não há conta a pagar.
     Restringir a chave aos endereços do app no painel da Esri. */
  // Vence em 28/12/2027: gerar outra antes disso no painel da Esri.
  var CHAVE_SATELITE = "AAPTat9zRip1oNOvSfT8f1uph9g..nuG5uVY34cwcEGDzAgNEKtBN14vmE0Z5nUbAiJg1ywg0WyRkRkopMdDyP-Y9tYfn2G2CxMpo2xufpccnhWWDKV0yp-lBT9CyQob54-In8jDiiw5XVfMmFBsyNaI0Aj2xPXyEAhkplZGEUAIkappM9mtjg4l3uFgRd43zGxqkZIyZRJX_whOw8i6pC8MAS-BwZaSfffZYulEWQl2DXqc68_J0Sbs_wf3QVMq0zsTx0kmAhBJrNmKZNkxuqLWuAT1_in0GCnE2";

  var CORES = {
    light: { fundo: "#f7f7f5", rua: "#d9dfe5", media: "#c3cdd7", avenida: "#adbac7", rodovia: "#93a4b6", terra: "#c9a886", agua: "#b5dbee", trilho: "#dcdcdc", texto: "#37424d", cidade: "#5b6670", halo: "#ffffff" },
    dark: { fundo: "#3a4756", rua: "#54657a", media: "#64778d", avenida: "#768ba2", rodovia: "#8ea2b8", terra: "#8c745b", agua: "#2f5872", trilho: "#465464", texto: "#f1f5f9", cidade: "#d3dce5", halo: "#2c3742" }
  };
  function tema() { return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light"; }
  function ler(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function gravar(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function querLimpo() { return ler(CHAVE) !== "detalhado"; }

  var painel = mapa.createPane("limpo", mapa.getPane("tilePane").parentNode);
  painel.style.zIndex = 210; painel.style.pointerEvents = "none";
  var painelSat = mapa.createPane("satelite", mapa.getPane("tilePane").parentNode);
  painelSat.style.zIndex = 220; painelSat.style.pointerEvents = "none";

  var GRANDES = { motorway: 1, trunk: 1 }, AVENIDAS = { primary: 1 }, MEDIAS = { secondary: 1, tertiary: 1 }, RUAS = { minor: 1, service: 1, busway: 1 };
  function regras(P, c, semLinhas) {
    function larg(pts) { return P.exp(1.5, pts); }
    function linha(classes, cor, pts, min) {
      return { dataLayer: "transportation", minzoom: min, filter: function (z, f) { return !!classes[f.props.class] && f.props.surface !== "unpaved"; }, symbolizer: new P.LineSymbolizer({ color: cor, width: larg(pts), lineCap: "round", lineJoin: "round" }) };
    }
    var TODAS = Object.assign({ track: 1 }, RUAS, MEDIAS, AVENIDAS, GRANDES);
    var pintar = [
      { dataLayer: "water", filter: function (z, f) { return ["swimming_pool", "pond"].indexOf(f.props.class) < 0 && f.props.brunnel !== "tunnel"; }, symbolizer: new P.PolygonSymbolizer({ fill: c.agua }) },
      { dataLayer: "waterway", minzoom: 11, filter: function (z, f) { return (f.props.class === "river" || f.props.class === "canal") && f.props.brunnel !== "tunnel"; }, symbolizer: new P.LineSymbolizer({ color: c.agua, width: larg([[11, 0.8], [18, 6]]) }) },
      { dataLayer: "transportation", minzoom: 13, filter: function (z, f) { return f.props.class === "rail"; }, symbolizer: new P.LineSymbolizer({ color: c.trilho, width: 1.2 }) },
      // rua de terra: marrom tracejado (o caminhão deve evitar)
      { dataLayer: "transportation", minzoom: 12, filter: function (z, f) { return !!TODAS[f.props.class] && (f.props.surface === "unpaved" || (f.props.class === "track" && !f.props.surface)); }, symbolizer: new P.LineSymbolizer({ color: c.terra, width: larg([[12, 0.6], [15, 2.5], [18, 9]]), dash: [6, 4], dashColor: c.terra, dashWidth: larg([[12, 0.6], [15, 2.5], [18, 9]]) }) },
      linha(RUAS, c.rua, [[12, 0.5], [14, 2], [16, 6], [18, 17]], 12),
      linha(MEDIAS, c.media, [[9, 0.5], [12, 1.4], [14, 3.4], [16, 9], [18, 22]], 9),
      linha(AVENIDAS, c.avenida, [[7, 0.6], [12, 2.2], [14, 4.4], [16, 11], [18, 26]], 7),
      linha(GRANDES, c.rodovia, [[4, 0.6], [10, 2], [12, 3], [14, 5.4], [16, 13], [18, 30]], 4)
    ];
    function letra(tam) { return { labelProps: ["name:pt", "name"], fill: c.texto, stroke: c.halo, width: 3, fontFamily: "system-ui, sans-serif", fontWeight: 600, fontSize: tam }; }
    function nomeRua(classes, min, tam) {
      return { dataLayer: "transportation_name", minzoom: min, filter: function (z, f) { return !!classes[f.props.class]; }, symbolizer: new P.LineLabelSymbolizer(letra(tam)) };
    }
    function lugar(classes, min, max, tam) {
      return { dataLayer: "place", minzoom: min, maxzoom: max, filter: function (z, f) { return !!classes[f.props.class]; }, symbolizer: new P.CenteredTextSymbolizer(Object.assign(letra(tam), { fill: c.cidade })) };
    }
    var nomes = [
      lugar({ city: 1 }, 5, 13, 15), lugar({ town: 1 }, 8, 14, 13), lugar({ suburb: 1, village: 1 }, 12, 16, 12), lugar({ neighbourhood: 1, quarter: 1 }, 14, 16, 11),
      nomeRua(GRANDES, 11, 13), nomeRua(AVENIDAS, 13, 13), nomeRua(MEDIAS, 14, 13), nomeRua(RUAS, 16, 12)
    ];
    return { pintar: semLinhas ? [] : pintar, nomes: nomes };
  }

  function carregarLib() {
    if (window.protomapsL) return Promise.resolve();
    return new Promise(function (ok, erro) {
      var s = document.createElement("script"); s.src = LIB; s.async = true;
      s.onload = ok; s.onerror = function () { erro(new Error("sem a biblioteca do mapa")); };
      document.head.appendChild(s);
    });
  }
  function comPrazo(p, ms) { return Promise.race([p, new Promise(function (ok, erro) { setTimeout(function () { erro(new Error("demorou")); }, ms); })]); }
  var endereco = null;
  // O endereço dos quadradinhos muda a cada atualização semanal: vem sempre deste arquivo. Também testa se um quadradinho abre.
  function acharEndereco() {
    return comPrazo(fetch(TILEJSON).then(function (r) { if (!r.ok) throw new Error("mapa " + r.status); return r.json(); }).then(function (j) {
      var u = j.tiles[0];
      return fetch(u.replace("{z}", 12).replace("{x}", 1517).replace("{y}", 2324)).then(function (r) { if (!r.ok) throw new Error("quadro " + r.status); endereco = u; return u; });
    }), 8000);
  }

  var camada = null, temaDaCamada = "", montando = false, tentarDepois = 0, nomesSat = null, camadaSat = null;
  function semRede() { try { return !!(RL.ganchos.semRede && RL.ganchos.semRede()); } catch (e) { return navigator.onLine === false; } }
  // Busca cada quadradinho; 3 falhas seguidas com internet = a fonte caiu: volta na hora para o mapa de sempre
  var falhas = 0;
  function caiu() {
    if (++falhas < 3 || semRede()) return;
    falhas = 0; endereco = null; tentarDepois = Date.now() + 5 * 60000; voltarOSM();
  }
  var fonte = { getZxy: function (z, x, y) {
    var u = endereco;
    if (!u) return Promise.resolve(null);
    return comPrazo(fetch(u.replace("{z}", z).replace("{x}", x).replace("{y}", y)), 10000).then(function (r) {
      if (r.status === 404 || r.status === 204) return null;
      if (!r.ok) throw new Error("quadro " + r.status);
      return r.arrayBuffer().then(function (b) { falhas = 0; return b.byteLength ? { data: b } : null; });
    }).catch(function () { caiu(); return null; });
  } };
  function criar(paneNome, cores, semLinhas) {
    var P = window.protomapsL, r = regras(P, cores, semLinhas);
    return P.leafletLayer({ url: fonte, maxDataZoom: 14, maxZoom: 19, pane: paneNome, paintRules: r.pintar, labelRules: r.nomes, backgroundColor: semLinhas ? undefined : cores.fundo,
      attribution: '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">© OpenMapTiles</a> <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© colaboradores do OpenStreetMap</a>' });
  }
  function voltarOSM() {
    if (!mapa.hasLayer(OSM)) OSM.addTo(mapa);
    if (camada) { mapa.removeLayer(camada); camada = null; }
    document.documentElement.classList.remove("mapa-limpo");
  }
  function atualizar() {
    if (!querLimpo() || semRede()) { voltarOSM(); return; }
    if (montando || Date.now() < tentarDepois) return;
    if (camada && temaDaCamada === tema()) return;
    montando = true;
    Promise.all([carregarLib(), endereco || acharEndereco()]).then(function () {
      montando = false;
      if (!querLimpo() || semRede()) return;
      var velha = camada; temaDaCamada = tema();
      camada = criar("limpo", CORES[temaDaCamada], false).addTo(mapa);
      if (velha) mapa.removeLayer(velha);
      if (mapa.hasLayer(OSM)) mapa.removeLayer(OSM);
      document.documentElement.classList.add("mapa-limpo");
    }).catch(function () { montando = false; tentarDepois = Date.now() + 5 * 60000; voltarOSM(); });
  }
  // Confere de tempos em tempos se a fonte continua no ar; se cair, volta para o mapa de sempre
  setInterval(function () {
    if (!camada || semRede() || document.hidden) return;
    acharEndereco().catch(function () { if (semRede()) return; endereco = null; tentarDepois = Date.now() + 5 * 60000; voltarOSM(); });
  }, 10 * 60000);
  setInterval(atualizar, 4000);
  new MutationObserver(atualizar).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  atualizar();

  /* Escolha no menu, junto do modo noturno */
  var ref = document.getElementById("notaTema");
  if (ref) {
    var l = document.createElement("label"); l.className = "campo";
    l.innerHTML = 'Mapa <select id="selMapa"><option value="limpo">Limpo (só as ruas)</option><option value="detalhado">Detalhado (com quadras e praças)</option></select>';
    ref.insertAdjacentElement("afterend", l);
    var sel = l.querySelector("select"); sel.value = querLimpo() ? "limpo" : "detalhado";
    sel.addEventListener("change", function () { gravar(CHAVE, sel.value); tentarDepois = 0; atualizar(); });
  }

  /* Satélite: só para olhar o local antes de sair; desligado por padrão e nunca durante a navegação */
  if (CHAVE_SATELITE) {
    var b = document.createElement("button");
    b.type = "button"; b.id = "btnSatelite"; b.className = "btn-satelite"; b.textContent = "Satélite"; b.setAttribute("aria-pressed", "false");
    mapa.getContainer().parentNode.appendChild(b);
    var desligar = function () {
      if (camadaSat) mapa.removeLayer(camadaSat); if (nomesSat) mapa.removeLayer(nomesSat);
      camadaSat = nomesSat = null; b.textContent = "Satélite"; b.setAttribute("aria-pressed", "false");
    };
    b.addEventListener("click", function () {
      if (camadaSat) { desligar(); return; }
      if (semRede()) { RL.avisoRapido("O satélite precisa de internet."); return; }
      camadaSat = L.tileLayer("https://ibasemaps-api.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}?token=" + encodeURIComponent(CHAVE_SATELITE),
        { pane: "satelite", maxZoom: 19, attribution: "Powered by Esri · Esri, Maxar, Earthstar Geographics" });
      var erros = 0;
      camadaSat.on("tileerror", function () { if (++erros === 6) { desligar(); RL.avisoRapido("O satélite não está disponível agora."); } }).on("tileload", function () { erros = 0; });
      camadaSat.addTo(mapa);
      if (window.protomapsL && endereco) nomesSat = criar("satelite", CORES.light, true).addTo(mapa);
      b.textContent = "Mapa"; b.setAttribute("aria-pressed", "true");
    });
    new MutationObserver(function () { var n = document.body.classList.contains("navegando"); b.hidden = n; if (n && camadaSat) desligar(); }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  }
})();
