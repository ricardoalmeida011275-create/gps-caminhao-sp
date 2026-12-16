/* Motoristas Rota Liberada no mapa (pedido do Ricardo, 15/12/2026)
   Desligado de fábrica: só participa quem liga em ☰ › Motoristas no mapa, depois de ler o que é mostrado.
   Cuidado com roubo de carga: vai só a REGIÃO (quadrado de ~2 km, arredondada aqui no celular antes de sair), sem nome,
   placa, veículo, destino ou carga; só durante a navegação, fora dos primeiros 5 minutos e dos últimos 2 km da viagem.
   O servidor guarda só a última região, por 5 minutos. O código é sorteado a cada viagem. */
(function () {
  "use strict";
  var RL = window.RL; if (!RL || !window.L) return;
  var API = "https://gps.topvtrine.com/motoristas-api.php", CHAVE = "rotaCaminhaoSP.motoristasMapa", GRADE = 0.02;
  var INTERVALO = 60000, CARENCIA = 5 * 60000, PERTO_FIM = 2000;
  var el = RL.el, ligado = RL.ler(CHAVE) === "sim", id = novoId(), enviou = false, navegandoDesde = 0, ultimo = 0, regioes = [], falhou = false, pedindo = false;

  function novoId() { var b = new Uint8Array(16); crypto.getRandomValues(b); return [].map.call(b, function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); }
  function chamar(corpo) {
    var c = window.AbortController ? new AbortController() : null, r = setTimeout(function () { if (c) c.abort(); }, 8000);
    return fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo), signal: c ? c.signal : undefined, keepalive: corpo.acao === "sair" })
      .then(function (x) { clearTimeout(r); if (!x.ok) throw new Error(x.status); return x.json(); }, function (e) { clearTimeout(r); throw e; });
  }

  /* ---------- Mapa ---------- */
  var css = document.createElement("style");
  css.textContent = ".mot-mapa{position:relative;width:38px;height:38px;border-radius:50%;background:#1f7a3d;border:3px solid #fff;display:flex;align-items:center;justify-content:center;font-size:19px;box-shadow:0 2px 8px rgba(0,0,0,.4)}" +
    ".mot-mapa b{position:absolute;top:-9px;right:-9px;min-width:20px;height:20px;border-radius:10px;background:#ffd400;color:#14171a;font-size:13px;line-height:20px;text-align:center;padding:0 4px}" +
    ".mot-lista{margin:8px 0;padding-left:20px;line-height:1.45}.mot-estado{font-weight:700;margin:10px 0}";
  document.head.appendChild(css);
  var camada = L.layerGroup().addTo(RL.mapa);
  function texto(n) { return (n === 1 ? "1 motorista" : n + " motoristas") + " Rota Liberada nesta região (lugar aproximado)"; }
  function desenhar() {
    camada.clearLayers();
    if (!ligado) return;
    regioes.forEach(function (g) {
      if (!isFinite(g.lat) || !isFinite(g.lon)) return;
      var n = Math.max(1, parseInt(g.n, 10) || 1);
      L.marker([g.lat, g.lon], { keyboard: false, zIndexOffset: -500, icon: L.divIcon({ className: "", iconSize: [38, 38], iconAnchor: [19, 19],
        html: '<div class="mot-mapa">🚚' + (n > 1 ? "<b>" + n + "</b>" : "") + "</div>" }) })
        .on("click", function () { RL.avisoRapido(texto(n)); }).addTo(camada);
    });
  }
  function total() { return regioes.reduce(function (s, g) { return s + (parseInt(g.n, 10) || 0); }, 0); }

  /* ---------- Conversa com o servidor: 1 vez por minuto, com o app aberto ---------- */
  function sair() { if (!enviou) return; enviou = false; chamar({ acao: "sair", id: id }).catch(function () {}); }
  function podeEnviar() {
    var p = RL.nav.ultimaPos;
    return !!(RL.nav.ativo && p && navegandoDesde && Date.now() - navegandoDesde > CARENCIA && RL.nav.distB > PERTO_FIM && isFinite(RL.nav.distB));
  }
  function atualizar(jaJa) {
    if (!ligado || pedindo || document.hidden && !RL.nav.ativo || (!jaJa && Date.now() - ultimo < INTERVALO)) return;
    ultimo = Date.now(); pedindo = true;
    var corpo = { acao: "ver", id: id };
    if (podeEnviar()) {
      var p = RL.nav.ultimaPos;
      corpo = { acao: "estou", id: id, lat: +((Math.floor(p.lat / GRADE) + 0.5) * GRADE).toFixed(3), lon: +((Math.floor(p.lon / GRADE) + 0.5) * GRADE).toFixed(3) };
      enviou = true;
    } else sair();
    var idPedido = id;
    chamar(corpo).then(function (j) {
      // Desligou ou encerrou a viagem enquanto o pedido estava no caminho: garante que saiu do mapa
      if (corpo.acao === "estou" && (!ligado || idPedido !== id)) chamar({ acao: "sair", id: idPedido }).catch(function () {});
      falhou = false; regioes = ligado && Array.isArray(j.regioes) ? j.regioes : [];
    }, function () { falhou = true; if (Date.now() - ultimoOk > 5 * 60000) regioes = []; }).then(function () {
      if (!falhou) ultimoOk = Date.now();
      pedindo = false; desenhar(); estadoTela();
    });
  }
  var ultimoOk = 0, estava = false;
  setInterval(function () {
    var agora = !!RL.nav.ativo;
    if (agora && !estava) { id = novoId(); navegandoDesde = Date.now(); }
    if (!agora && estava) { navegandoDesde = 0; sair(); id = novoId(); }
    estava = agora;
    atualizar();
  }, 5000);
  window.addEventListener("pagehide", sair);

  /* ---------- Tela ---------- */
  var t = document.createElement("div");
  t.className = "nav-opcoes"; t.id = "telaMotoristas"; t.hidden = true;
  t.setAttribute("role", "dialog"); t.setAttribute("aria-modal", "true"); t.setAttribute("aria-labelledby", "motTitulo");
  t.innerHTML = '<div class="nav-opcoes-caixa"><p class="nav-opcoes-titulo" id="motTitulo">🚚 Motoristas no mapa</p>' +
    "<p>Veja onde tem outros motoristas usando o Rota Liberada e apareça para eles também.</p>" +
    '<ul class="mot-lista"><li><b>Não mostra</b> seu nome, placa, caminhão, carga nem destino.</li>' +
    "<li>Mostra só a <b>região aproximada</b> (cerca de 2 km), nunca a rua.</li>" +
    "<li>Só durante a navegação. Não aparece nos primeiros 5 minutos nem perto do destino.</li>" +
    "<li>Ao encerrar a viagem ou desligar aqui, você sai do mapa (sem internet, some em até 5 minutos).</li></ul>" +
    '<p class="mot-estado" id="motEstado" role="status"></p>' +
    '<button type="button" class="btn-rota" id="btnMotLigar"></button>' +
    '<button type="button" class="btn-pequeno op-fechar" id="btnMotFechar">Fechar</button></div>';
  document.body.appendChild(t);
  function estadoTela() {
    var n = total();
    el("btnMotLigar").textContent = ligado ? "Desligar" : "Aceitar e ligar";
    el("motEstado").textContent = !ligado ? "Desligado: você não aparece para ninguém."
      : falhou ? "Ligado, mas sem resposta agora. Tento de novo sozinho."
      : n ? "Ligado: " + (n === 1 ? "1 motorista" : n + " motoristas") + " no mapa agora." : "Ligado: nenhum outro motorista no mapa agora.";
    item.querySelector("small").textContent = ligado ? "Ligado" + (n ? " · " + n + " no mapa agora" : "") : "Veja quem está usando o app agora";
  }
  el("btnMotFechar").addEventListener("click", function () { t.hidden = true; });
  el("btnMotLigar").addEventListener("click", function () {
    ligado = !ligado; RL.gravar(CHAVE, ligado ? "sim" : null);
    if (ligado) atualizar(true); else { sair(); id = novoId(); regioes = []; falhou = false; desenhar(); }
    estadoTela();
  });
  var item = document.createElement("button");
  item.type = "button"; item.className = "menu-item"; item.id = "btnMotoristas";
  item.innerHTML = '<span class="mi-icone" aria-hidden="true">🚚</span><span class="mi-texto">Motoristas no mapa<small></small></span>';
  item.addEventListener("click", function () { RL.fecharMenu(); estadoTela(); t.hidden = false; atualizar(true); });
  el("menuCorpo").appendChild(item);
  estadoTela();
  if (location.hostname === "localhost") window._motoristas = { atualizar: atualizar, carencia: function (v) { CARENCIA = v; }, api: function (u) { API = u; }, estado: function () { return { ligado: ligado, id: id, regioes: regioes, enviou: enviou, falhou: falhou }; } };
})();
