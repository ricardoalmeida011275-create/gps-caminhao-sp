/* Vozes da navegação (pedido do Ricardo, 15/12/2026) — tudo gratuito e sem baixar nada.
   Usa as vozes em português que já vêm no celular e muda o tom e a velocidade para criar os personagens.
   A frase do personagem entra só no começo e na chegada: as curvas e os avisos de restrição continuam com o texto igual. */
(function () {
  "use strict";
  var RL = window.RL; if (!RL || !window.speechSynthesis) return;
  var CHAVE = "rotaCaminhaoSP.vozNavegacao", el = RL.el;
  var ESTILOS = [
    { id: "normal", ic: "🗣️", nome: "Normal", tom: 1, vel: 1 },
    { id: "noel", ic: "🎅", nome: "Papai Noel", tom: 0.5, vel: 0.9, ini: "Ho ho ho! ", fim: "Ho ho ho! Feliz Natal! " },
    { id: "estrada", ic: "🚛", nome: "Parceiro da estrada", tom: 0.75, vel: 1.05, ini: "Bora, parceiro! ", fim: "Aí sim, parceiro! " },
    { id: "rodeio", ic: "🤠", nome: "Locutor de rodeio", tom: 0.8, vel: 1.2, ini: "Segura, peão! ", fim: "É campeão! " },
    { id: "vovo", ic: "👵", nome: "Vovó", tom: 1.45, vel: 0.88, ini: "Vai com cuidado, meu bem. ", fim: "Que bom que chegou, meu bem! " },
    { id: "robo", ic: "🤖", nome: "Robô", tom: 0.1, vel: 0.95, ini: "Sistema ligado. ", fim: "Missão cumprida. " },
    { id: "esquilo", ic: "🐿️", nome: "Esquilo", tom: 2, vel: 1.15, ini: "Oba, oba! ", fim: "Eba, eba! " }
  ];
  var cfg = { estilo: "normal", voz: "" };
  try { Object.assign(cfg, JSON.parse(RL.ler(CHAVE) || "{}")); } catch (e) {}
  function estilo() { return ESTILOS.filter(function (x) { return x.id === cfg.estilo; })[0] || ESTILOS[0]; }
  function vozes() {
    var l = speechSynthesis.getVoices().filter(function (v) { return /^pt([-_]|$)/i.test(v.lang); });
    return l.sort(function (a, b) { return /br/i.test(b.lang) - /br/i.test(a.lang); });
  }
  // Chamado pelo app antes de cada fala
  function aplicar(u) {
    var e = estilo(), v = cfg.voz && vozes().filter(function (x) { return x.voiceURI === cfg.voz; })[0];
    u.pitch = e.tom; u.rate = e.vel;
    if (v) { u.voice = v; u.lang = v.lang.replace("_", "-"); }
    if (e.ini && /^Navegação iniciada/.test(u.text)) u.text = e.ini + u.text;
    else if (e.fim && /^Você chegou(!| ao destino| perto do destino)/.test(u.text)) u.text = e.fim + u.text;
  }
  function experimentar(t) {
    var u = new SpeechSynthesisUtterance(t); u.lang = "pt-BR";
    var br = vozes()[0]; if (br) u.voice = br;
    aplicar(u); speechSynthesis.cancel(); speechSynthesis.speak(u);
  }
  function exemplo() { var e = estilo(); experimentar((e.ini || "") + "Em 200 metros, vire à direita."); }
  function guardar() { RL.gravar(CHAVE, JSON.stringify(cfg)); desenhar(); }

  var css = document.createElement("style");
  css.textContent = ".voz-lista{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}.voz-lista.uma{grid-template-columns:1fr}" +
    ".voz-lista button{min-height:54px;border-radius:14px;border:2px solid var(--linha,#8a9099);background:transparent;color:inherit;font:inherit;font-weight:700;padding:8px 10px;text-align:left;cursor:pointer}" +
    '.voz-lista button[aria-pressed="true"]{background:#ffd400;border-color:#ffd400;color:#14171a}';
  document.head.appendChild(css);
  var t = document.createElement("div");
  t.className = "nav-opcoes"; t.id = "telaVozes"; t.hidden = true;
  t.setAttribute("role", "dialog"); t.setAttribute("aria-modal", "true"); t.setAttribute("aria-labelledby", "vozTitulo");
  t.innerHTML = '<div class="nav-opcoes-caixa"><p class="nav-opcoes-titulo" id="vozTitulo">🔊 Voz do GPS</p><p>Toque para ouvir e escolher.</p>' +
    '<div class="voz-lista" id="vozEstilos"></div><div id="vozBase"><p class="op-nome">Voz do celular</p><div class="voz-lista uma" id="vozLista"></div></div>' +
    '<p class="cad-dica">O som muda um pouco de um celular para outro, porque usa as vozes que já vêm nele.</p>' +
    '<button type="button" class="btn-pequeno op-fechar" id="btnVozFechar">Fechar</button></div>';
  document.body.appendChild(t);
  function botao(txt, marcado, fn) {
    var b = document.createElement("button"); b.type = "button"; b.textContent = txt; b.setAttribute("aria-pressed", marcado ? "true" : "false");
    b.addEventListener("click", fn); return b;
  }
  function desenhar() {
    var a = el("vozEstilos"), b = el("vozLista"), l = vozes();
    a.textContent = ""; b.textContent = "";
    ESTILOS.forEach(function (e) { a.appendChild(botao(e.ic + " " + e.nome, estilo().id === e.id, function () { cfg.estilo = e.id; guardar(); exemplo(); })); });
    el("vozBase").hidden = l.length < 2;
    b.appendChild(botao("Automática", !cfg.voz || !l.some(function (v) { return v.voiceURI === cfg.voz; }), function () { cfg.voz = ""; guardar(); exemplo(); }));
    l.slice(0, 12).forEach(function (v, i) {
      b.appendChild(botao("Voz " + (i + 1) + " · " + v.name.replace(/^(Microsoft|Google)\s+/i, "").slice(0, 34), cfg.voz === v.voiceURI, function () { cfg.voz = v.voiceURI; guardar(); exemplo(); }));
    });
    item.querySelector("small").textContent = estilo().ic + " " + estilo().nome;
  }
  el("btnVozFechar").addEventListener("click", function () { speechSynthesis.cancel(); t.hidden = true; });
  var item = document.createElement("button");
  item.type = "button"; item.className = "menu-item"; item.id = "btnVozes";
  item.innerHTML = '<span class="mi-icone" aria-hidden="true">🔊</span><span class="mi-texto">Voz do GPS<small></small></span>';
  item.addEventListener("click", function () { RL.fecharMenu(); desenhar(); t.hidden = false; });
  el("menuCorpo").appendChild(item);
  desenhar();
  if (speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", desenhar);   // no Android a lista chega depois
  window.RLVoz = { aplicar: aplicar };
})();
