/* Ordem do menu ☰ (28/11/2026)
   O foco do app é o caminhão: as opções do caminhão e da viagem ficam no topo,
   a conta (acesso, indique e ganhe, cadastro) vem em seguida, depois as ferramentas
   do motorista e por último as coisas do app.
   Cada parte do app coloca seus itens no menu na hora em que carrega; este arquivo
   só reorganiza a ordem (não muda o que cada item faz). Itens novos que não estiverem
   na lista ficam junto do item que vinha antes deles. */
(function () {
  "use strict";
  var GRUPOS = [
    ["Caminhão e viagem", ["secVeiculo", "secHorario", "secOpcoesRota", "secCamadas", "btnEntregasMenu", "btnPostosMenu", "btnMapaOff", "btnVelocidade"]],
    ["Minha conta", ["secConta", "secIndique", "btnMeuCadastro"]],
    ["Ferramentas do motorista", ["btnJornada", "btnGastos", "btnFrete", "btnDocs", "btnTempos", "btnContatosEmerg", "btnSugerirParada", "btnMarcarMenu"]],
    ["App", ["btnNovidades", "btnYoutube", "secConfig", "secConvite", "secAmigo", "secSobre"]]
  ];
  var CONHECIDOS = {};
  GRUPOS.forEach(function (g) { g[1].forEach(function (id) { CONHECIDOS[id] = true; }); });

  var corpo = document.getElementById("menuCorpo");
  if (!corpo || !window.MutationObserver) return;
  var obs = new MutationObserver(agendar), espera = null;

  function agendar() { clearTimeout(espera); espera = setTimeout(ordenar, 60); }

  function ordenar() {
    obs.disconnect();
    try {
      var blocos = {}, soltos = [], ultimo = null;
      [].slice.call(corpo.children).forEach(function (k) {
        if (k.classList.contains("menu-secao")) { k.remove(); return; }   // os títulos são refeitos abaixo
        if (k.id && CONHECIDOS[k.id]) { blocos[k.id] = [k]; ultimo = k.id; }
        else if (ultimo) blocos[ultimo].push(k);
        else soltos.push(k);
      });
      var frag = document.createDocumentFragment();
      GRUPOS.forEach(function (g, n) {
        var itens = [];
        g[1].forEach(function (id) { if (blocos[id]) itens = itens.concat(blocos[id]); });
        if (n === 2) itens = itens.concat(soltos);   // itens sem lugar definido: ferramentas
        if (!itens.length) return;
        var t = document.createElement("p"); t.className = "menu-secao"; t.textContent = g[0];
        frag.appendChild(t);
        itens.forEach(function (x) { frag.appendChild(x); });
      });
      corpo.appendChild(frag);
    } catch (e) { /* se algo der errado, o menu fica como estava */ }
    obs.observe(corpo, { childList: true });
  }

  ordenar();
  // ao abrir o menu, confere a ordem de novo (itens que entraram depois)
  var bm = document.getElementById("btnMenu");
  if (bm) bm.addEventListener("click", ordenar, true);
})();
