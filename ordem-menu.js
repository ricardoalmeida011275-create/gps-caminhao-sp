/* Ordem do menu ☰ (28/11/2026) — "menu dos menus"
   O menu principal fica curto, só com o essencial do caminhão e da viagem.
   O resto foi para duas páginas dentro do próprio menu:
     🧰 Funções adicionais      (jornada, gastos, frete, documentos, mapa sem internet…)
     👤 Conta e configurações   (acesso, cadastro, aparência, sobre…)
   Cada parte do app coloca seus itens no menu na hora em que carrega; este arquivo
   só reorganiza a ordem e diz em que página cada item fica (não muda o que o item faz).
   Itens novos que não estiverem na lista ficam junto do item que vinha antes deles
   (ou, se não houver, em "Funções adicionais"). */
(function () {
  "use strict";
  var PAGINAS = {
    principal: [
      ["Ganhe com o Rota", ["btnParceiroMenu"]],
      ["Fique por dentro", ["btnAssistente", "btnTreino", "secMensagens", "btnSugestao", "btnNovidades"]],
      ["Caminhão e viagem", ["secVeiculo", "secOpcoesRota", "secHorario", "secCamadas", "btnCoresMenu", "btnEntregasMenu", "btnPostosMenu", "btnLugares", "btnMotoristas", "btnVozes"]],
      ["Segurança", ["btnAmigoMenu", "btnContatosEmerg"]],
      ["Mais", ["btnFontes", "btnPagFuncoes", "btnPagConta"]]
    ],
    funcoes: [
      ["Ferramentas do motorista", ["btnJornada", "btnGastos", "btnFrete", "btnDocs", "btnTempos", "btnSugerirParada", "btnMarcarMenu"]],
      ["Mapa e alertas", ["btnMapaOff", "btnVelocidade", "btnRadares"]]
    ],
    conta: [
      ["Minha conta", ["secFundador", "secEntrar", "secConta", "btnMeuCadastro", "secExcluirConta"]],
      ["App", ["btnYoutube", "secConfig", "secConvite", "secSobre", "secNossosApps"]]
    ]
  };
  var TITULO_PAG = { funcoes: "🧰 Funções adicionais", conta: "👤 Conta e configurações" };

  var corpo = document.getElementById("menuCorpo");
  var fundo = document.getElementById("menuFundo");
  if (!corpo || !window.MutationObserver) return;

  // Visual: só os itens da página aberta aparecem
  var css = document.createElement("style");
  css.textContent = Object.keys(PAGINAS).map(function (p) {
    return '#menuCorpo[data-pag="' + p + '"] > :not([data-pag="' + p + '"]){display:none !important}';
  }).join("") +
    ".menu-voltar{display:flex;align-items:center;gap:10px;width:100%;min-height:52px;border:0;border-radius:14px;background:#ffd400;color:#14171a;" +
    "font-family:var(--f-titulo);font-weight:700;font-size:19px;padding:8px 14px;cursor:pointer;text-align:left}" +
    ".menu-voltar b{font-size:22px}" +
    ".menu-pag-titulo{margin:4px 2px 0;font-family:var(--f-titulo);font-weight:700;font-size:22px}" +
    ".menu-item.menu-entrar::after{content:\"›\";margin-left:auto;font-size:28px;color:var(--suave);line-height:1}";
  document.head.appendChild(css);

  // Botões que abrem as páginas
  function botaoPagina(id, icone, titulo, sub, pag) {
    var b = document.createElement("button"); b.type = "button"; b.className = "menu-item menu-entrar"; b.id = id;
    b.innerHTML = '<span class="mi-icone" aria-hidden="true">' + icone + '</span><span class="mi-texto">' + titulo + '<small>' + sub + '</small></span>';
    b.addEventListener("click", function () { irPara(pag); });
    return b;
  }
  var extras = {
    btnPagFuncoes: botaoPagina("btnPagFuncoes", "🧰", "Funções adicionais", "Jornada, gastos, frete, documentos, mapa sem internet…", "funcoes"),
    btnPagConta: botaoPagina("btnPagConta", "👤", "Conta e configurações", "Acesso, cadastro, aparência", "conta")
  };
  // Topo das páginas: "Voltar ao menu" + título
  var topos = {};
  Object.keys(TITULO_PAG).forEach(function (p) {
    var v = document.createElement("button"); v.type = "button"; v.className = "menu-voltar";
    v.innerHTML = '<b aria-hidden="true">←</b> Voltar ao menu';
    v.addEventListener("click", function () { irPara("principal"); });
    var t = document.createElement("p"); t.className = "menu-pag-titulo"; t.textContent = TITULO_PAG[p];
    topos[p] = [v, t];
  });

  function irPara(pag) {
    corpo.setAttribute("data-pag", pag);
    corpo.scrollTop = 0;
  }

  // Nome do item como aparece na tela (sem emoji e sem o texto pequeno de baixo)
  function rotulo(no) {
    var t = no.querySelector(".mi-texto") || no.querySelector("h2, h3, h4, summary, legend, strong") || no, txt = "";
    for (var i = 0; i < t.childNodes.length && !txt.trim(); i++) { var c = t.childNodes[i]; if (c.nodeType === 3 || !/^(SMALL)$/.test(c.nodeName)) txt += c.textContent; }
    return (txt.trim() || t.textContent || "").replace(/^[^\p{L}\p{N}]+/u, "").trim();
  }
  var PAG_DO_ID = {}, CONHECIDOS = {};
  Object.keys(PAGINAS).forEach(function (p) { PAGINAS[p].forEach(function (g) { g[1].forEach(function (id) { PAG_DO_ID[id] = p; CONHECIDOS[id] = true; }); }); });

  var obs = new MutationObserver(agendar), espera = null;
  function agendar() { clearTimeout(espera); espera = setTimeout(ordenar, 60); }

  function ordenar() {
    obs.disconnect();
    try {
      // tira os títulos e topos antigos (são refeitos abaixo) e põe os botões das páginas
      [].slice.call(corpo.children).forEach(function (k) {
        if (k.classList.contains("menu-secao") || k.classList.contains("menu-voltar") || k.classList.contains("menu-pag-titulo")) k.remove();
      });
      Object.keys(extras).forEach(function (id) { if (extras[id].parentNode !== corpo) corpo.appendChild(extras[id]); });

      var blocos = {}, soltos = [], ultimo = null;
      [].slice.call(corpo.children).forEach(function (k) {
        if (k.id && CONHECIDOS[k.id]) { blocos[k.id] = [k]; ultimo = k.id; }
        else if (ultimo) blocos[ultimo].push(k);
        else soltos.push(k);
      });
      var frag = document.createDocumentFragment();
      function por(no, pag) { no.setAttribute("data-pag", pag); frag.appendChild(no); }
      Object.keys(PAGINAS).forEach(function (pag) {
        if (topos[pag]) topos[pag].forEach(function (n) { por(n, pag); });
        PAGINAS[pag].forEach(function (g, n) {
          var grupos = [];
          g[1].forEach(function (id) { if (blocos[id]) grupos.push(blocos[id]); });
          if (pag === "funcoes" && n === 0) soltos.forEach(function (k) { grupos.push([k]); });   // itens sem lugar definido: funções adicionais
          // Submenus (Funções adicionais e Conta): itens em ordem alfabética dentro de cada grupo.
          // O menu principal fica na ordem definida acima (coisas do motorista primeiro).
          if (pag !== "principal") grupos.sort(function (a, b) { return rotulo(a[0]).localeCompare(rotulo(b[0]), "pt-BR", { sensitivity: "base", numeric: true }); });
          var itens = [];
          grupos.forEach(function (bl) { itens = itens.concat(bl); });
          if (!itens.length) return;
          var t = document.createElement("p"); t.className = "menu-secao"; t.textContent = g[0];
          por(t, pag);
          itens.forEach(function (x) { por(x, pag); });
        });
      });
      corpo.appendChild(frag);
      if (!corpo.getAttribute("data-pag")) corpo.setAttribute("data-pag", "principal");
    } catch (e) {
      corpo.removeAttribute("data-pag");   // se algo der errado, mostra tudo como antes
    }
    obs.observe(corpo, { childList: true });
  }

  ordenar();
  // Toda vez que o menu abre: confere a ordem (itens que entraram depois) e volta para a página principal
  function aoAbrir() { ordenar(); irPara("principal"); }
  var bm = document.getElementById("btnMenu");
  if (bm) bm.addEventListener("click", aoAbrir, true);
  if (fundo) {
    var estava = !fundo.hidden;
    new MutationObserver(function () {
      var agora = !fundo.hidden;
      if (agora && !estava) aoAbrir();
      estava = agora;
    }).observe(fundo, { attributes: true, attributeFilter: ["hidden"] });
  }
})();
