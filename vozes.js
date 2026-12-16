/* Voz da navegação (15/12/2026) — gratuita, sem baixar nada: usa as vozes em português que já vêm no celular.
   Automática = voz feminina, quando o celular informa qual é. Tom e velocidade sempre normais (perfil profissional).
   Os personagens saíram a pedido do Ricardo no mesmo dia. */
(function () {
  "use strict";
  var RL = window.RL; if (!RL || !window.speechSynthesis) return;
  var CHAVE = "rotaCaminhaoSP.vozNavegacao", el = RL.el;
  var FEM = /\b(maria|francisca|thalita|let[ií]cia|manuela|brenda|elza|giovanna|leila|yara|luciana|fernanda|helo[ií]sa|raquel|vit[oó]ria|camila|joana|catarina|in[eê]s|female|feminin[ao])\b|google portugu[eê]s do brasil|pt-br-x-afs/i;
  var MASC = /\b(daniel|ant[oô]nio|felipe|ricardo|thiago|donato|f[aá]bio|humberto|j[uú]lio|nicolau|val[eé]rio|duarte|joaquim|male|masculin[ao])\b/i;
  var cfg = { voz: "" };
  try { cfg.voz = String((JSON.parse(RL.ler(CHAVE) || "{}") || {}).voz || ""); } catch (e) {}
  function genero(v) { var n = v.name + " " + v.voiceURI; return FEM.test(n) ? "f" : MASC.test(n) ? "m" : ""; }
  // Brasil antes de Portugal; depois as que funcionam sem internet
  function vozes() {
    return speechSynthesis.getVoices().filter(function (v) { return /^pt([-_]|$)/i.test(v.lang); })
      .sort(function (a, b) { return (/br/i.test(b.lang) - /br/i.test(a.lang)) || (b.localService - a.localService); });
  }
  function escolhida() {
    var l = vozes(), br = l.filter(function (v) { return /br/i.test(v.lang); });
    return (cfg.voz && l.filter(function (v) { return v.voiceURI === cfg.voz; })[0]) || br.filter(function (v) { return genero(v) === "f"; })[0] || br[0] || l[0] || null;
  }
  // Chamado pelo app antes de cada fala
  function aplicar(u) { var v = escolhida(); if (v) { u.voice = v; u.lang = v.lang.replace("_", "-"); } }
  function exemplo() {
    var u = new SpeechSynthesisUtterance("Em 200 metros, vire à direita."); u.lang = "pt-BR";
    aplicar(u); speechSynthesis.cancel(); speechSynthesis.speak(u);
  }

  var css = document.createElement("style");
  css.textContent = ".voz-lista{display:grid;gap:8px;margin:8px 0}" +
    ".voz-lista button{min-height:54px;border-radius:14px;border:2px solid var(--linha,#8a9099);background:transparent;color:inherit;font:inherit;font-weight:700;padding:8px 12px;text-align:left;cursor:pointer}" +
    '.voz-lista button[aria-pressed="true"]{background:#ffd400;border-color:#ffd400;color:#14171a}';
  document.head.appendChild(css);
  var t = document.createElement("div");
  t.className = "nav-opcoes"; t.id = "telaVozes"; t.hidden = true;
  t.setAttribute("role", "dialog"); t.setAttribute("aria-modal", "true"); t.setAttribute("aria-labelledby", "vozTitulo");
  t.innerHTML = '<div class="nav-opcoes-caixa"><p class="nav-opcoes-titulo" id="vozTitulo">🔊 Voz do GPS</p><p>Toque para ouvir e escolher.</p>' +
    '<div class="voz-lista" id="vozLista"></div>' +
    '<p class="cad-dica">São as vozes que já vêm no seu celular, por isso a lista muda de um aparelho para outro.</p>' +
    '<button type="button" class="btn-pequeno op-fechar" id="btnVozFechar">Fechar</button></div>';
  document.body.appendChild(t);
  function rotulo(v, i) {
    var g = genero(v), nome = v.name.replace(/^(Microsoft|Google)\s+/i, "").replace(/\s+-\s+.*$/, "").slice(0, 30);
    return (g === "f" ? "Voz feminina" : g === "m" ? "Voz masculina" : "Voz " + (i + 1)) + " · " + nome + (/br/i.test(v.lang) ? "" : " (Portugal)");
  }
  function desenhar() {
    var b = el("vozLista"), l = vozes().slice(0, 12), achou = l.some(function (v) { return v.voiceURI === cfg.voz; });
    b.textContent = "";
    function por(txt, marcado, uri) {
      var x = document.createElement("button"); x.type = "button"; x.textContent = txt; x.setAttribute("aria-pressed", marcado ? "true" : "false");
      x.addEventListener("click", function () { cfg.voz = uri; RL.gravar(CHAVE, JSON.stringify(cfg)); desenhar(); exemplo(); });
      b.appendChild(x);
    }
    por("Automática (recomendada)", !achou, "");
    l.forEach(function (v, i) { por(rotulo(v, i), achou && cfg.voz === v.voiceURI, v.voiceURI); });
    var e = escolhida(), g = e ? genero(e) : "";
    item.querySelector("small").textContent = g === "f" ? "Voz feminina" : g === "m" ? "Voz masculina" : "Escolha a voz que fala as instruções";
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
