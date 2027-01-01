/* Comunidades no mapa (marrom com listras) e legenda das cores (pedido do Ricardo, 01/01/2027).
   Marrom foi a cor de alerta que ainda não tinha uso no mapa. */
(function () {
  "use strict";
  var RL = window.RL, C = window.COMUN;
  if (!RL || !RL.mapa) return;
  var mapa = RL.mapa, ZOOM = 12;
  /* A cor das comunidades fica escondida de fábrica (pedido do Ricardo, 01/01/2027): o mapa fica limpo e a rota desvia igual,
     porque usa comunidades.js, não o desenho. Quem quiser ver liga em Opções de rota. */
  var CHAVE_VER = "rotaCaminhaoSP.verComunidades", verComun = RL.ler(CHAVE_VER) === "1", redesenhar = function () {};

  var css = document.createElement("style");
  css.textContent = ".lg-btn{position:absolute;z-index:1050;top:max(16px,env(safe-area-inset-top,0px));right:max(10px,env(safe-area-inset-right,0px));height:48px;box-sizing:border-box;flex-direction:column;justify-content:center;padding:0 12px;border:0;border-radius:23px;background:var(--papel);color:var(--asfalto);box-shadow:var(--sombra);font-family:var(--f-titulo);font-weight:700;font-size:16px;display:flex;align-items:center;gap:5px;cursor:pointer}" +
    ".lg-btn i{width:0;height:0;border:6px solid transparent;border-top:8px solid currentColor;border-bottom:0;transition:transform .15s}.lg-btn[aria-expanded=true] i{transform:rotate(180deg)}" +
    "@media (max-width:349px){.ini-marca{padding:6px 10px}.ini-marca .ini-logo{display:none}.ini-marca strong{font-size:19px}.lg-btn{padding:0 9px}}body.tem-rota .btn-satelite{bottom:calc(46px + env(safe-area-inset-bottom,0px))}" +
    ".lg-nome{display:flex;align-items:center;gap:5px;line-height:1}.lg-bolas{display:flex;gap:3px}.lg-bolas b{width:9px;height:9px;border-radius:50%}" +
    ".lg-caixa{position:fixed;z-index:3000;width:min(310px,calc(100vw - 24px));overflow:auto;box-sizing:border-box;background:var(--papel);color:var(--asfalto);border-radius:16px;box-shadow:var(--sombra);padding:12px 14px}" +
    ".lg-btn[hidden],.lg-caixa[hidden],body.navegando .lg-btn,body.navegando .lg-caixa{display:none}" +
    ".lg-caixa h3{margin:10px 0 4px;font-family:var(--f-titulo);font-size:15px;color:var(--suave)}.lg-caixa h3:first-child{margin-top:0}" +
    ".lg-item{display:flex;align-items:center;gap:10px;padding:5px 0;font-size:15px;line-height:1.25}.lg-item svg{flex:none}.lg-item small{display:block;color:var(--suave);font-size:13px}" +
    ".cor-aviso{margin-top:8px;padding:8px 14px;border-radius:16px;background:var(--papel);color:var(--asfalto);box-shadow:var(--sombra);cursor:pointer}.cor-aviso[hidden]{display:none}.cor-aviso .lg-item{font-size:17px}.cor-aviso .lg-item small{font-size:15px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}" +
    ".lg-nota{margin:8px 0 0;font-size:13px;line-height:1.35;color:var(--suave)}";
  document.head.appendChild(css);
  function escuro() { return document.documentElement.getAttribute("data-theme") === "dark"; }
  function marrom() { return escuro() ? "#d7a67c" : "#6b3410"; }

  /* ---- Camada das comunidades: só as que estão na tela, de perto ---- */
  if (C) {
    var NS = "http://www.w3.org/2000/svg";
    mapa.createPane("comunidades", mapa.getPane("rotatePane") || undefined);
    var pn = mapa.getPane("comunidades"); pn.style.zIndex = 352; pn.style.pointerEvents = "none";
    var rend = L.svg({ pane: "comunidades", padding: 0.3 }), camada = null, ultima = "";
    var listras = function () {
      var svg = rend._container; if (!svg) return;
      var d = svg.querySelector("#lgDefs"); if (d) d.remove();
      d = document.createElementNS(NS, "defs"); d.id = "lgDefs";
      d.innerHTML = '<pattern id="lgListras" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="' + marrom() + '" fill-opacity=".15"/><rect width="3" height="9" fill="' + marrom() + '" fill-opacity="' + (mapa.getZoom() < PERTO ? ".2" : ".38") + '"/></pattern>';
      svg.insertBefore(d, svg.firstChild);
    };
    /* Só o desenho (a rota usa comunidades.js, que não muda): de longe, as vizinhas viram um contorno só (comunidades-desenho.js);
       de perto e navegando, cada uma com os 12 m de borda que o cálculo da rota tira, para chegar perto da rua */
    var PERTO = 15, longe = null;
    var deLonge = function () {
      if (!window.COMUN_DESENHO) return [];
      if (!longe) longe = window.COMUN_DESENHO.l.map(function (t, id) {
        var an = t.split(" ").map(C.ler), b = [180, 90, -180, -90];
        an[0].forEach(function (p) { b = [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])]; });
        return { id: "L" + id, aneis: an, caixa: b };
      });
      return longe;
    };
    var comBorda = function (c) {
      if (c.borda) return c.borda;
      var r = { id: c.id, aneis: c.aneis, caixa: c.caixa };
      try {
        var g = turf.buffer({ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: c.aneis.slice(0, 1).map(function (n) { return n.concat([n[0]]); }) } }, 0.012, { units: "kilometers", steps: 2 });
        if (g && g.geometry.type === "Polygon") r = { id: c.id, aneis: [g.geometry.coordinates[0]].concat(c.aneis.slice(1)), caixa: turf.bbox(g) };
      } catch (e) {}
      return (c.borda = r);
    };
    var naCaixa = function (b) {
      if (mapa.getZoom() >= PERTO || !deLonge().length) return C.naTela(b).map(comBorda);
      return deLonge().filter(function (c) { var q = c.caixa; return q[0] <= b[2] && q[2] >= b[0] && q[1] <= b[3] && q[3] >= b[1]; });
    };
    var noDesenho = function (ll) {   // o toque vale na área pintada
      if (!verComun || mapa.getZoom() < ZOOM) return null;
      return naCaixa([ll.lng, ll.lat, ll.lng, ll.lat]).concat(mapa.getZoom() >= PERTO ? C.naTela([ll.lng - 2e-4, ll.lat - 2e-4, ll.lng + 2e-4, ll.lat + 2e-4]).map(comBorda) : []).filter(function (c) { return C.contem(c, ll.lng, ll.lat); })[0] || null;
    };
    var desenhar = function () {
      if (!verComun || mapa.getZoom() < ZOOM) { if (camada) { mapa.removeLayer(camada); camada = null; ultima = ""; } return; }
      var b = mapa.getBounds().pad(0.3), l = naCaixa([b.getWest(), b.getSouth(), b.getEast(), b.getNorth()]);
      var ch = (escuro() ? "e" : "c") + (mapa.getZoom() < PERTO ? "l" : "p") + l.map(function (c) { return c.id; }).join(",");
      if (ch === ultima) return;
      ultima = ch; if (camada) mapa.removeLayer(camada); camada = null;
      if (!l.length) return;
      camada = L.polygon(l.map(function (c) { return c.aneis.map(function (r) { return r.map(function (p) { return [p[1], p[0]]; }); }); }),
        { pane: "comunidades", renderer: rend, interactive: false, color: marrom(), weight: mapa.getZoom() < PERTO ? 1 : 1.5, opacity: mapa.getZoom() < PERTO ? 0.55 : 0.75, fillColor: "url(#lgListras)", fillOpacity: 1 }).addTo(mapa);
      listras();
    };
    var baixou = false;
    redesenhar = function () {   // o desenho "de longe" só é baixado por quem liga a cor
      if (verComun && !window.COMUN_DESENHO && !baixou) {
        baixou = true;
        var sc = document.createElement("script"); sc.src = "comunidades-desenho.js"; sc.async = true;
        sc.onload = function () { ultima = ""; desenhar(); }; sc.onerror = function () { baixou = false; sc.remove(); };
        document.head.appendChild(sc);
      }
      ultima = ""; desenhar();
    };
    mapa.on("moveend zoomend", desenhar);
    new MutationObserver(desenhar).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    setTimeout(redesenhar, 600);
    mapa.on("click", function (e) {
      if (document.body.classList.contains("navegando") || !noDesenho(e.latlng)) return;
      var html = '<div class="pop-risco"><b>' + (mapa.getZoom() < PERTO ? "Região com comunidades: a rota não corta por dentro delas" : "Comunidade: a rota não corta por dentro") + '</b><br>Ruas estreitas e risco para quem não é do local. O app só entra se a saída ou o destino for ali.' + (mapa.getZoom() < PERTO ? " Aproxime o mapa para ver o contorno de cada uma." : "") + '<br><span class="nota">Contorno: ' + C.fonte + '.</span></div>';
      setTimeout(function () {   // se outro balão já abriu no toque, junta nele
        var p = mapa._popup;
        if (p && p.isOpen() && p.getElement()) { var k = p.getElement().querySelector(".leaflet-popup-content"); if (k && k.innerHTML.indexOf(": a rota não corta") < 0) p.setContent(k.innerHTML + html); }
        else L.popup({ maxWidth: 280 }).setLatLng(e.latlng).setContent(html).openOn(mapa);
      }, 60);
    });
  }

  /* ---- Legenda ---- */
  function s(t) { return '<svg width="38" height="22" viewBox="0 0 38 22" aria-hidden="true">' + t + "</svg>"; }
  function linha(c, tr) { return s('<line x1="2" y1="11" x2="36" y2="11" stroke="' + c + '" stroke-width="6"' + (tr ? ' stroke-dasharray="' + tr + '"' : ' stroke-linecap="round"') + "/>"); }
  function area(c) { return s('<rect x="2" y="2" width="34" height="18" rx="3" fill="' + c + '" fill-opacity=".25" stroke="' + c + '" stroke-width="2" stroke-dasharray="2 4"/>'); }
  function item(d, t, p) { return '<div class="lg-item">' + d + "<span>" + t + (p ? "<small>" + p + "</small>" : "") + "</span></div>"; }
  function html() {
    var v = function (n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }, m = marrom();
    return "<h3>Sua rota</h3>" + item(linha("#1565c0"), "Azul", "Rota escolhida") +
      item(s('<line x1="2" y1="6" x2="36" y2="6" stroke="#7b1fa2" stroke-width="5" stroke-dasharray="2 5"/><line x1="2" y1="16" x2="36" y2="16" stroke="#00897b" stroke-width="5" stroke-dasharray="2 5"/>'), "Roxo e verde-azulado", "Outras opções de rota") +
      item(linha("#d50000"), "Vermelho em cima da rota", "Trânsito parado") +
      "<h3>Ruas e áreas com restrição</h3>" + item(linha(v("--proibido")), "Vermelho", "Proibido agora") + item(linha("#e8b400", "6 5"), "Amarelo tracejado", "Depende: confira a placa ou o horário") +
      item(linha(v("--liberado"), "6 5"), "Verde tracejado", "Liberado agora") + item(linha("#c2185b"), "Rosa", "Faixa ou corredor de ônibus") + item(s('<line x1="2" y1="11" x2="36" y2="11" stroke="#14171a" stroke-width="9"/><line x1="3" y1="11" x2="36" y2="11" stroke="#ffd400" stroke-width="5" stroke-dasharray="6 6"/>'), "Preto e amarelo", "Interdição ou obra") +
      "<h3>Roubo de carga</h3>" + item(area("#ffb84d"), "Laranja claro", "Atenção") + item(area("#f58000"), "Laranja", "Risco médio") + item(area("#c94a00"), "Laranja escuro", "Risco alto") +
      (!verComun ? "" : "<h3>Comunidades</h3>" + item(s('<defs><pattern id="lgL2" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3.4" height="9" fill="' + m + '" fill-opacity=".7"/></pattern></defs><rect x="2" y="2" width="34" height="18" rx="3" fill="url(#lgL2)" stroke="' + m + '" stroke-width="1.5"/>'), "Marrom com listras", "A rota não corta por dentro")) +
      "<h3>Símbolos</h3>" + item(s('<circle cx="19" cy="11" r="9" fill="#fff" stroke="#d32f2f" stroke-width="3"/><text x="19" y="15" font-size="9" font-weight="800" text-anchor="middle" fill="#111">60</text>'), "Radar", "O número é o limite") +
      item(s('<rect x="2" y="3" width="34" height="16" rx="4" fill="#fff" stroke="#f9a825" stroke-width="2"/><text x="19" y="15" font-size="10" font-weight="800" text-anchor="middle" fill="#111">4,20</text>'), "Altura da passagem", "Fundo vermelho: seu caminhão não passa") +
      '<p class="lg-nota">' + (verComun ? "As comunidades aparecem ao aproximar o mapa. " : "A rota também evita cortar por dentro de comunidades; para ver essas áreas, ligue em Opções de rota. ") + 'Durante a navegação, toque na cor do mapa para ver o que ela quer dizer. O mapa pode não ter tudo: lugar sem cor não quer dizer lugar sem risco. Siga sempre as placas.</p>';
  }
  /* ---- Navegando: tocar (ou segurar o dedo) na cor mostra o que ela quer dizer (pedido do Ricardo, 01/01/2027) ----
     Aviso curto embaixo da manobra, sem balão: o mapa não sai do lugar e o aviso some sozinho. */
  var cima = document.querySelector(".nav-cima");
  if (cima) {
    var ca = document.createElement("div"), some = null, FOLGA = 12;   // FOLGA: o dedo não acerta a linha em cheio
    ca.className = "cor-aviso"; ca.id = "corAviso"; ca.hidden = true; ca.setAttribute("role", "status");
    cima.appendChild(ca);
    var fecharCor = function () { clearTimeout(some); ca.hidden = true; };
    ca.addEventListener("click", fecharCor);
    var varCor = function (n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); };
    var pertoDaLinha = function (l, p) {
      var partes = l._parts || [], lim = (l.options.weight || 3) / 2 + FOLGA;
      for (var i = 0; i < partes.length; i++) {
        var pts = partes[i], n = pts.length;
        for (var k = 1; k < n; k++) if (L.LineUtil.pointToSegmentDistance(p, pts[k - 1], pts[k]) <= lim) return true;
        if (l instanceof L.Polygon && n > 2 && L.LineUtil.pointToSegmentDistance(p, pts[n - 1], pts[0]) <= lim) return true;
      }
      return false;
    };
    var textoDoBalao = function (l) {   // aproveita o texto que o balão já tem com o mapa parado
      var b = l._popup, pais = l._eventParents || {}, d = document.createElement("div");
      if (!b) Object.keys(pais).forEach(function (k) { if (pais[k]._popup) b = pais[k]._popup; });   // ou no grupo dela
      var c = b && b._content;
      if (typeof c === "function") c = c(l);
      if (typeof c !== "string") return null;
      d.innerHTML = c.replace(/<br\s*\/?>/gi, "\n");
      var t = d.querySelector(".pop-titulo"), s = d.querySelector(".pop-status"), tt = t ? t.textContent.trim() : "", ss = s ? s.textContent.trim() : "";
      if (t) t.remove(); if (s) s.remove();
      var resto = d.textContent.split("\n").map(function (x) { return x.trim(); }).filter(function (x) { return x && x.indexOf("Fonte:") !== 0; })[0] || "";
      return { nome: tt, status: ss, resto: resto };
    };
    var explicar = function (ll) {
      var p = mapa.latLngToLayerPoint(ll), achou = {}, rota = null, e = RL.escapar;
      function por(chave, ordem, cor, tr, titulo, texto) { if (!achou[chave]) achou[chave] = { o: ordem, d: tr === "area" ? area(cor) : tr === "com" ? s('<rect x="2" y="2" width="34" height="18" rx="3" fill="' + cor + '" fill-opacity=".45" stroke="' + cor + '" stroke-width="2"/>') : linha(cor, tr), t: titulo, p: texto }; }
      mapa.eachLayer(function (l) {
        if (!(l instanceof L.Polyline) || l.options.stroke === false && !l._popup) return;
        var o = l.options, c = o.color, b = l._pxBounds;
        if (!b || p.x < b.min.x - FOLGA || p.y < b.min.y - FOLGA || p.x > b.max.x + FOLGA || p.y > b.max.y + FOLGA) return;
        var borda = pertoDaLinha(l, p), miolo = !borda && l instanceof L.Polygon && !!l._tipo && o.fillOpacity > 0 && l._containsPoint(p);
        if (!borda && !miolo) return;
        if (l._tipo) {
          var x = textoDoBalao(l); if (!x) return;
          var n = /^Proibido/.test(x.status) ? 1 : /^Liberado/.test(x.status) ? 3 : 2;
          por("r" + n, n === 1 ? 1 : n === 2 ? 4 : 7, c, n === 1 ? "" : "6 5", (n === 1 ? "Vermelho: " : n === 2 ? "Amarelo: " : "Verde: ") + x.status.charAt(0).toLowerCase() + x.status.slice(1), x.nome + (x.resto ? ". " + x.resto : ""));
        } else if (c === "#14171a" && l._popup) por("obra", 0, "#14171a", "6 5", "Preto e amarelo: interdição ou obra", "Este trecho pode estar fechado. Siga a sinalização.");
        else if (c === "#c2185b") { var f = textoDoBalao(l); por("onibus", 5, c, "", "Rosa: faixa ou corredor de ônibus", f ? f.nome + ". " + f.resto : ""); }
        else if (c === "#d99a00") { var k = textoDoBalao(l); por("conf", 4, c, "6 5", "Amarelo: restrição a confirmar", k ? k.nome + ". Confira a sinalização." : ""); }
        else if (c === "#d50000" && !l._popup) por("lento", 2, c, "", "Vermelho na rota: trânsito parado", "");
        else if (c === "#ffd400" && o.weight === 9) por("manobra", 6, c, "", "Amarelo forte: a próxima manobra", "É por aqui que você vai virar.");
        else if (c === varCor("--rota") && !l._popup) rota = c;
      });
      var r = RL.riscoEm ? RL.riscoEm(ll.lng, ll.lat) : {};
      if (r.area) {
        var nv = r.area.nivel, N = RL.niveisRisco[nv];
        por("risco", 3, N.cor, "area", (nv === 3 ? "Laranja escuro: risco alto de" : nv === 2 ? "Laranja: risco médio de" : "Laranja claro: atenção,") + " roubo de carga", "Evite parar aqui, principalmente à noite.");
      } else if (r.ponto) por("risco", 3, "#ffb84d", "area", "Laranja claro: atenção", r.ponto.motoristas + " motoristas marcaram este local. Não é dado oficial.");
      if (C && noDesenho(ll)) por("com", 3.5, marrom(), "com", "Marrom com listras: comunidade", "A rota não corta por dentro, só se a saída ou o destino for ali.");
      var l = Object.keys(achou).map(function (k) { return achou[k]; }).sort(function (a, b) { return a.o - b.o; }).slice(0, 3);
      if (!l.length && rota) l = [{ d: linha(rota), t: "Azul: a sua rota", p: "" }];
      if (!l.length) { fecharCor(); return; }
      ca.innerHTML = l.map(function (i) { return item(i.d, "<strong>" + e(i.t) + "</strong>", i.p ? e(i.p) : ""); }).join("");
      ca.hidden = false; clearTimeout(some); some = setTimeout(fecharCor, 6000 + 2000 * l.length);
    };
    /* O dedo treme com o caminhão andando: o mapa trata 3 pontinhos de movimento como arrastar e ignora o toque.
       Por isso o toque é lido aqui, aceitando até TREME pontinhos, e vale o lugar onde o dedo encostou. */
    var TREME = 24, dedo = null, jaFoi = 0, el = mapa.getContainer();
    var navegando = function () { return document.body.classList.contains("navegando"); };
    var mostrarDedo = function () { var d = dedo; dedo = null; if (!d) return; clearTimeout(d.r); if (navegando()) { jaFoi = Date.now(); explicar(d.ll); } };
    var largarDedo = function () { if (dedo) clearTimeout(dedo.r); dedo = null; };
    el.addEventListener("touchstart", function (ev) {
      largarDedo();
      if (!navegando() || !ev.touches || ev.touches.length !== 1 || (ev.target.closest && ev.target.closest(".leaflet-marker-icon,.leaflet-popup,.leaflet-control"))) return;
      var t = ev.touches[0];
      dedo = { x: t.clientX, y: t.clientY, ll: mapa.mouseEventToLatLng(t), r: setTimeout(mostrarDedo, 600) };   // segurou: mostra sem esperar soltar
    }, { passive: true });
    el.addEventListener("touchmove", function (ev) {
      if (dedo && (ev.touches.length !== 1 || Math.hypot(ev.touches[0].clientX - dedo.x, ev.touches[0].clientY - dedo.y) > TREME)) largarDedo();
    }, { passive: true });
    el.addEventListener("touchend", mostrarDedo, { passive: true });
    el.addEventListener("touchcancel", largarDedo, { passive: true });
    // Mouse e segurar o dedo (index.html): não repete o que o toque já mostrou
    RL.ganchos.toqueCor = function (ll) { if (Date.now() - jaFoi > 1000) explicar(ll); };
    mapa.on("click", function (ev) { if (navegando()) RL.ganchos.toqueCor(ev.latlng); });
    new MutationObserver(function () { if (!document.body.classList.contains("navegando") && !ca.hidden) fecharCor(); }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  }

  var lugar = document.getElementById("mapa").parentNode, b = document.createElement("button"), cx = document.createElement("div");
  b.type = "button"; b.className = "lg-btn"; b.id = "btnLegenda"; b.setAttribute("aria-expanded", "false"); b.setAttribute("aria-controls", "caixaLegenda");
  b.innerHTML = '<span class="lg-bolas" aria-hidden="true"><b style="background:#c8102e"></b><b style="background:#f58000"></b><b style="background:' + (verComun ? "#6b3410" : "#1f7a3d") + '"></b></span><span class="lg-nome">Cores<i aria-hidden="true"></i></span>';
  cx.className = "lg-caixa"; cx.id = "caixaLegenda"; cx.hidden = true; cx.setAttribute("role", "region"); cx.setAttribute("aria-label", "O que cada cor do mapa quer dizer");
  function abrir(sim) { if (sim) {   // abre por cima de tudo, logo abaixo do botão: com a rota na tela o mapa fica pequeno
      var r = b.getBoundingClientRect(), y = Math.min(r.bottom + 8, window.innerHeight * 0.45);
      cx.style.top = y + "px"; cx.style.right = Math.max(10, window.innerWidth - r.right) + "px"; cx.style.maxHeight = (window.innerHeight - y - 16) + "px"; cx.innerHTML = html();
    }
    cx.hidden = !sim; if (sim) cx.scrollTop = 0; b.setAttribute("aria-expanded", sim ? "true" : "false"); }
  b.addEventListener("click", function () { abrir(cx.hidden); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !cx.hidden) { abrir(false); b.focus(); } });
  mapa.on("click dragstart", function () { abrir(false); });
  lugar.appendChild(b); document.body.appendChild(cx);
  document.addEventListener("pointerdown", function (e) { if (!cx.hidden && !cx.contains(e.target) && !b.contains(e.target)) abrir(false); });
  window.addEventListener("resize", function () { abrir(false); });

  // Chavinha em Opções de rota, junto do "Evitar áreas de alto risco" (pedido do Ricardo, 01/01/2027)
  var ref = document.getElementById("listaEvitadas");
  if (ref && C) {
    var lv = document.createElement("div");
    lv.innerHTML = '<p class="op-titulo">Mostrar no mapa</p><label class="chave-op"><span>🏘️ Mostrar comunidades no mapa</span><input type="checkbox" id="chkComun"></label>' +
      '<p class="nota">A rota já evita cortar por dentro de comunidade, com esta chave ligada ou desligada. Aqui você só escolhe se quer ver essas áreas pintadas de marrom.</p>';
    ref.insertAdjacentElement("afterend", lv);
    var ck = lv.querySelector("input"); ck.checked = verComun;
    ck.addEventListener("change", function () {
      verComun = ck.checked; RL.gravar(CHAVE_VER, verComun ? "1" : "0"); redesenhar();
      RL.avisoRapido(verComun ? "✅ Comunidades aparecem em marrom ao aproximar o mapa." : "Comunidades escondidas no mapa. A rota continua evitando.");
      b.querySelectorAll(".lg-bolas b")[2].style.background = verComun ? "#6b3410" : "#1f7a3d";
    });
  }

  // Também no menu, para quem procurar lá
  var corpo = document.getElementById("menuCorpo");
  if (corpo) {
    var mi = document.createElement("button"); mi.type = "button"; mi.className = "menu-item"; mi.id = "btnCoresMenu";
    mi.innerHTML = '<span class="mi-icone" aria-hidden="true">🎨</span><span class="mi-texto">Cores do mapa<small>O que cada cor quer dizer</small></span>';
    mi.addEventListener("click", function () { var f = document.getElementById("btnFecharMenu"); if (f) f.click(); abrir(true); });
    corpo.appendChild(mi);
  }
})();
