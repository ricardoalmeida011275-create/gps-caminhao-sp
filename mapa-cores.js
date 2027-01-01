/* Comunidades no mapa (marrom com listras) e legenda das cores (pedido do Ricardo, 01/01/2027).
   Marrom foi a cor de alerta que ainda não tinha uso no mapa. */
(function () {
  "use strict";
  var RL = window.RL, C = window.COMUN;
  if (!RL || !RL.mapa) return;
  var mapa = RL.mapa, ZOOM = 12;

  var css = document.createElement("style");
  css.textContent = ".lg-btn{position:absolute;z-index:1050;top:max(16px,env(safe-area-inset-top,0px));right:max(10px,env(safe-area-inset-right,0px));height:48px;box-sizing:border-box;flex-direction:column;justify-content:center;padding:0 12px;border:0;border-radius:23px;background:var(--papel);color:var(--asfalto);box-shadow:var(--sombra);font-family:var(--f-titulo);font-weight:700;font-size:16px;display:flex;align-items:center;gap:5px;cursor:pointer}" +
    ".lg-btn i{width:0;height:0;border:6px solid transparent;border-top:8px solid currentColor;border-bottom:0;transition:transform .15s}.lg-btn[aria-expanded=true] i{transform:rotate(180deg)}" +
    "@media (max-width:349px){.ini-marca{padding:6px 10px}.ini-marca .ini-logo{display:none}.ini-marca strong{font-size:19px}.lg-btn{padding:0 9px}}body.tem-rota .btn-satelite{bottom:calc(46px + env(safe-area-inset-bottom,0px))}" +
    ".lg-nome{display:flex;align-items:center;gap:5px;line-height:1}.lg-bolas{display:flex;gap:3px}.lg-bolas b{width:9px;height:9px;border-radius:50%}" +
    ".lg-caixa{position:fixed;z-index:3000;width:min(310px,calc(100vw - 24px));overflow:auto;box-sizing:border-box;background:var(--papel);color:var(--asfalto);border-radius:16px;box-shadow:var(--sombra);padding:12px 14px}" +
    ".lg-btn[hidden],.lg-caixa[hidden],body.navegando .lg-btn,body.navegando .lg-caixa{display:none}" +
    ".lg-caixa h3{margin:10px 0 4px;font-family:var(--f-titulo);font-size:15px;color:var(--suave)}.lg-caixa h3:first-child{margin-top:0}" +
    ".lg-item{display:flex;align-items:center;gap:10px;padding:5px 0;font-size:15px;line-height:1.25}.lg-item svg{flex:none}.lg-item small{display:block;color:var(--suave);font-size:13px}" +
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
      d.innerHTML = '<pattern id="lgListras" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="' + marrom() + '" fill-opacity=".16"/><rect width="3" height="9" fill="' + marrom() + '" fill-opacity=".62"/></pattern>';
      svg.insertBefore(d, svg.firstChild);
    };
    var desenhar = function () {
      if (mapa.getZoom() < ZOOM) { if (camada) { mapa.removeLayer(camada); camada = null; ultima = ""; } return; }
      var b = mapa.getBounds().pad(0.3), l = C.naTela([b.getWest(), b.getSouth(), b.getEast(), b.getNorth()]);
      var ch = (escuro() ? "e" : "c") + l.map(function (c) { return c.id; }).join(",");
      if (ch === ultima) return;
      ultima = ch; if (camada) mapa.removeLayer(camada); camada = null;
      if (!l.length) return;
      camada = L.polygon(l.map(function (c) { return c.aneis.map(function (r) { return r.map(function (p) { return [p[1], p[0]]; }); }); }),
        { pane: "comunidades", renderer: rend, interactive: false, color: marrom(), weight: 1.5, opacity: 0.9, fillColor: "url(#lgListras)", fillOpacity: 1 }).addTo(mapa);
      listras();
    };
    mapa.on("moveend zoomend", desenhar);
    new MutationObserver(desenhar).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    setTimeout(desenhar, 600);
    mapa.on("click", function (e) {
      if (document.body.classList.contains("navegando") || mapa.getZoom() < ZOOM || !C.dentro(e.latlng.lng, e.latlng.lat)) return;
      var html = '<div class="pop-risco"><b>Comunidade: a rota não corta por dentro</b><br>Ruas estreitas e risco para quem não é do local. O app só entra se a saída ou o destino for ali.<br><span class="nota">Contorno: ' + C.fonte + '.</span></div>';
      setTimeout(function () {   // se outro balão já abriu no toque, junta nele
        var p = mapa._popup;
        if (p && p.isOpen() && p.getElement()) { var k = p.getElement().querySelector(".leaflet-popup-content"); if (k && k.innerHTML.indexOf("Comunidade: a rota") < 0) { k.insertAdjacentHTML("beforeend", html); p.update(); } }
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
      "<h3>Comunidades</h3>" + item(s('<defs><pattern id="lgL2" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3.4" height="9" fill="' + m + '" fill-opacity=".7"/></pattern></defs><rect x="2" y="2" width="34" height="18" rx="3" fill="url(#lgL2)" stroke="' + m + '" stroke-width="1.5"/>'), "Marrom com listras", "A rota não corta por dentro") +
      "<h3>Símbolos</h3>" + item(s('<circle cx="19" cy="11" r="9" fill="#fff" stroke="#d32f2f" stroke-width="3"/><text x="19" y="15" font-size="9" font-weight="800" text-anchor="middle" fill="#111">60</text>'), "Radar", "O número é o limite") +
      item(s('<rect x="2" y="3" width="34" height="16" rx="4" fill="#fff" stroke="#f9a825" stroke-width="2"/><text x="19" y="15" font-size="10" font-weight="800" text-anchor="middle" fill="#111">4,20</text>'), "Altura da passagem", "Fundo vermelho: seu caminhão não passa") +
      '<p class="lg-nota">As comunidades aparecem ao aproximar o mapa. O mapa pode não ter tudo: lugar sem cor não quer dizer lugar sem risco. Siga sempre as placas.</p>';
  }
  var lugar = document.getElementById("mapa").parentNode, b = document.createElement("button"), cx = document.createElement("div");
  b.type = "button"; b.className = "lg-btn"; b.id = "btnLegenda"; b.setAttribute("aria-expanded", "false"); b.setAttribute("aria-controls", "caixaLegenda");
  b.innerHTML = '<span class="lg-bolas" aria-hidden="true"><b style="background:#c8102e"></b><b style="background:#f58000"></b><b style="background:#6b3410"></b></span><span class="lg-nome">Cores<i aria-hidden="true"></i></span>';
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

  // Também no menu, para quem procurar lá
  var corpo = document.getElementById("menuCorpo");
  if (corpo) {
    var mi = document.createElement("button"); mi.type = "button"; mi.className = "menu-item"; mi.id = "btnCoresMenu";
    mi.innerHTML = '<span class="mi-icone" aria-hidden="true">🎨</span><span class="mi-texto">Cores do mapa<small>O que cada cor quer dizer</small></span>';
    mi.addEventListener("click", function () { var f = document.getElementById("btnFecharMenu"); if (f) f.click(); abrir(true); });
    corpo.appendChild(mi);
  }
})();
