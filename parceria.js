/* =====================================================================
   "Seja parceiro do Rota" (24/12/2026): botão no topo do menu e no fim da viagem,
   apresentação em tela cheia (uma vez, com o app parado; "Agora não" = volta só depois de 30 dias),
   tela com os ganhos e o pedido. O Ricardo aprova no painel (Parceiros). Nada aparece durante a navegação.
   Servidor: cadastro-api.php, ações "parceria" e "pedirParceria". Contas: ganhos.js.
   ===================================================================== */
(function () {
  "use strict";
  var G = window.GANHOS, K = "rotaLiberada.parceria", DIA = 86400000, HORA = 3600000;
  var API = "https://gps.topvtrine.com/cadastro-api.php";
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) { try { API = localStorage.getItem("testeApiCadastro") || API; } catch (e) {} }
  function $(id) { return document.getElementById(id); }
  function json(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function cad() { var c = json("rotaLiberada.cadastro"); return c && c.id && c.token ? c : null; }
  // o que vale é só desta conta: trocou de cadastro, começa de novo
  function ler() { var o = json(K), c = cad(); return o && (!o.id || (c && o.id === c.id)) ? o : {}; }
  function gravar(o) { var c = cad(); try { localStorage.setItem(K, JSON.stringify(Object.assign(ler(), { id: c ? c.id : "" }, o))); } catch (e) {} }
  function chamar(acao, mais) {
    var c = cad(); if (!c) return Promise.reject(new Error("Faça o seu cadastro no app antes de pedir a parceria."));
    var ctl = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);
    return fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({ acao: acao, id: c.id, token: c.token }, mais || {})), cache: "no-store", signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.json(); }, function () { throw new Error("Sem internet agora. Tente de novo em instantes."); })
      .then(function (j) { clearTimeout(t); if (!j || !j.ok) throw new Error((j && j.erro) || "Não deu para falar com o servidor. Tente de novo."); guardar(j); return j; }, function (e) { clearTimeout(t); throw e; });
  }
  function guardar(j) { gravar({ situacao: j.situacao || "", podeEm: j.podeEm || "", temPin: !!j.temPin, painel: j.painel, ganhos: j.ganhos, conferido: Date.now() }); G.usar(j.ganhos); pintar(); }
  function data(d) { return String(d || "").split("-").reverse().join("/"); }

  var st = document.createElement("style");
  st.textContent =
    ".sp-faixa{display:flex;align-items:center;gap:12px;width:100%;min-height:62px;border:0;border-radius:16px;padding:8px 14px;background:#ffd400;color:#14171a;text-align:left;cursor:pointer;font-family:var(--f-titulo);box-shadow:0 3px 10px rgba(0,0,0,.18)}" +
    ".sp-faixa:active{transform:scale(.98)}.sp-faixa .sp-ic{font-size:27px;flex:none}.sp-faixa .sp-tx{flex:1;min-width:0;font-weight:700;font-size:20px;line-height:1.1}" +
    ".sp-faixa small{display:block;font-family:var(--f-texto);font-weight:600;font-size:14px;line-height:1.25;margin-top:2px}.sp-faixa .sp-seta{font-size:26px;flex:none}" +
    "#menuCorpo .sp-faixa{min-height:70px;flex:none}" +
    ".fim-caixa{max-height:100dvh;overflow-y:auto}" +
    ".sp-tela{position:fixed;inset:0;z-index:100003;background:var(--fundo);color:var(--asfalto);overflow-y:auto;-webkit-overflow-scrolling:touch;font-family:var(--f-texto);font-size:16px;line-height:1.45}" +
    ".sp-tela[hidden]{display:none}.sp-tela *{box-sizing:border-box}.sp-dentro{max-width:560px;margin:0 auto;display:flex;flex-direction:column;gap:16px;padding:0 16px max(24px,env(safe-area-inset-bottom,0px))}" +
    ".sp-topo{background:#111;color:#fff;border-bottom:5px solid #ffd400;padding:max(14px,env(safe-area-inset-top,0px)) 16px 20px;margin:0 -16px;position:relative}" +
    ".sp-topo h1{font-family:var(--f-titulo);font-size:33px;line-height:1.08;margin:12px 56px 8px 0;font-weight:700}.sp-topo h1 em{font-style:normal;color:#ffd400}.sp-topo p{margin:0;font-size:17px;color:#e4e4de}" +
    ".sp-x{position:absolute;right:12px;top:max(12px,env(safe-area-inset-top,0px));width:48px;height:48px;border-radius:50%;border:0;background:#2b2b29;color:#fff;font-size:20px;cursor:pointer}" +
    ".sp-cx{background:var(--papel);border:1px solid var(--linha);border-radius:20px;padding:18px;display:flex;flex-direction:column;gap:12px}.sp-cx h2{margin:0;font-family:var(--f-titulo);font-size:23px;line-height:1.15}" +
    ".sp-sim{text-align:center}.sp-sim .sp-q{font-weight:700;font-size:18px}.sp-sim .sp-v{font-family:var(--f-titulo);font-weight:700;font-size:48px;line-height:1;white-space:nowrap}.sp-sim .sp-m{font-size:15px;color:var(--suave)}" +
    ".sp-sim .sp-t{align-self:center;background:#111;color:#ffd400;border-radius:99px;padding:7px 16px;font-weight:700;font-size:17px}" +
    ".sp-ctl{display:flex;align-items:center;gap:10px}.sp-ctl button{flex:none;width:54px;height:54px;border-radius:50%;border:1px solid var(--linha);background:var(--fundo);color:var(--asfalto);font-size:28px;line-height:1;cursor:pointer}.sp-ctl input{flex:1;min-width:0;height:44px;accent-color:#e0b400}" +
    ".sp-tit{display:grid;grid-template-columns:52px 1fr;gap:4px 12px;align-items:center;border:2px solid var(--linha);border-radius:18px;padding:14px}.sp-tit .sp-i{font-size:34px;text-align:center;grid-row:1/3}.sp-tit b{font-family:var(--f-titulo);font-size:22px;line-height:1.1}.sp-tit .sp-d{font-size:16px}.sp-tit .sp-g{color:var(--suave)}" +
    ".sp-tit.on{border-color:#e0b400;background:color-mix(in srgb,#ffd400 16%,var(--papel))}" +
    ".sp-passo{display:flex;gap:12px;align-items:flex-start}.sp-passo i{font-style:normal;flex:none;width:34px;height:34px;border-radius:50%;background:#ffd400;color:#111;font-weight:800;display:grid;place-items:center}" +
    ".sp-cx ul{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:7px}.sp-mini{font-size:14px;color:var(--suave);margin:0}" +
    ".sp-ok{display:flex;gap:12px;align-items:center;font-weight:600;cursor:pointer;min-height:48px}.sp-ok input{width:28px;height:28px;flex:none;accent-color:#1f7a3d}" +
    ".sp-btn{width:100%;min-height:62px;border:0;border-radius:16px;background:#ffd400;color:#111;font-family:var(--f-titulo);font-weight:700;font-size:22px;cursor:pointer}.sp-btn[disabled]{opacity:.45;cursor:default}.sp-btn.sec{background:transparent;color:inherit;border:1px solid var(--linha);font-size:19px;min-height:54px}" +
    ".sp-ap{position:fixed;inset:0;z-index:3300;background:#111;color:#fff;overflow-y:auto;display:flex}.sp-ap>div{max-width:480px;width:100%;margin:auto;padding:28px 22px;display:flex;flex-direction:column;gap:18px;text-align:center}" +
    ".sp-ap h1{font-family:var(--f-titulo);font-size:38px;line-height:1.05;margin:0}.sp-ap h1 em{font-style:normal;color:#ffd400}.sp-ap p{margin:0;font-size:18px;color:#e4e4de}" +
    ".sp-ex{display:flex;flex-direction:column;gap:8px}.sp-ex div{display:flex;justify-content:space-between;align-items:center;background:#242422;border-radius:14px;padding:12px 16px;font-size:18px}.sp-ex b{color:#ffd400;font-family:var(--f-titulo);font-size:25px;white-space:nowrap}" +
    ".sp-ap .sp-btn.sec{border-color:#55554f}.sp-ap .sp-mini{color:#b9b9b0;font-size:14px}";
  document.head.appendChild(st);

  function ehParceiro() { return ler().situacao === "parceiro"; }
  function textos() {
    var s = ler().situacao;
    if (s === "parceiro") return ["💰", "Meu painel de parceiro", "Veja seus ganhos e mande o seu link"];
    if (s === "pendente") return ["⏳", "Pedido de parceria enviado", "O Ricardo vai analisar e te avisar"];
    return ["💰", "Seja parceiro do Rota", "Indique e ganhe todo mês"];
  }
  // endereço diferente a cada toque: o celular nunca mostra uma tela antiga guardada (29/12/2026)
  function urlPainel() { return (ler().painel || "https://gps.topvtrine.com/parceiro.html").split(/[?#]/)[0] + "?t=" + Date.now(); }
  function abrir() { 
    if (ehParceiro()) { if (ler().temPin) { window.open(urlPainel(), "_blank", "noopener"); return; } aviso("Você é <em>parceiro!</em>", "Falta só criar o seu PIN.", ["Abra o <b>link de acesso</b> que o Ricardo mandou no seu WhatsApp.", "Crie o seu PIN de 4 a 6 números.", "Depois disso, este botão abre direto o seu painel."]); chamar("parceria").catch(function () {}); return; }
    telaGanhos();
    if (Date.now() - (ler().conferido || 0) > 60000) { var antes = ler().situacao || ""; chamar("parceria").then(function () { if (tela && !enviando && (ler().situacao || "") !== antes) { if (ehParceiro()) { fechar(); abrir(); } else telaGanhos(); } }, function () {}); }
  }
  var botoes = [];
  function pintar() { var t = textos(); botoes.forEach(function (b) { b.innerHTML = '<span class="sp-ic" aria-hidden="true">' + t[0] + '</span><span class="sp-tx">' + (b.dataset.titulo && !ler().situacao ? b.dataset.titulo : t[1]) + "<small>" + t[2] + '</small></span><span class="sp-seta" aria-hidden="true">›</span>'; }); }
  function botao(id, titulo) { var b = document.createElement("button"); b.type = "button"; b.className = "sp-faixa"; b.id = id; if (titulo) b.dataset.titulo = titulo; b.addEventListener("click", abrir); botoes.push(b); return b; }

  // Fora da tela inicial desde 24/12/2026 (pedido do Ricardo): fica no menu, no fim da viagem e em "Seu acesso"
  // 2. Topo do menu (a ordem fica em ordem-menu.js)
  $("menuCorpo").appendChild(botao("btnParceiroMenu"));
  // 4. Fim da viagem
  $("fimViagem").querySelector(".fim-caixa").insertBefore(botao("btnParceiroFim", "Conhece outro caminhoneiro?"), $("btnFimProxima"));
  pintar();

  /* ---------- Tela com os ganhos ---------- */
  var PONTOS = [5, 10, 25, 50, 100, 150, 200, 300, 301, 400, 500, 501, 750, 1000], tela = null, enviando = false;
  G.usar(ler().ganhos);
  function telaGanhos() {
    if (tela) tela.remove();
    tela = document.createElement("div"); tela.className = "sp-tela"; tela.id = "telaParceria"; tela.setAttribute("role", "dialog"); tela.setAttribute("aria-modal", "true"); tela.setAttribute("aria-label", "Seja parceiro do Rota");
    tela.innerHTML = '<div class="sp-dentro"><div class="sp-topo"><button type="button" class="sp-x" id="spFechar" aria-label="Fechar">✕</button><h1>Seja <em>parceiro</em> do Rota</h1><p>Indique o app para outros caminhoneiros e ganhe <b>todo mês</b>, enquanto eles assinarem.</p></div>' +
      '<section class="sp-cx sp-sim"><div class="sp-q">Com <span id="spN"></span> assinantes, você ganha</div><div class="sp-v" id="spV" aria-live="polite"></div><div class="sp-m">por mês, no Pix</div><div class="sp-t" id="spT"></div>' +
        '<div class="sp-ctl"><button type="button" id="spMenos" aria-label="Menos assinantes">−</button><input type="range" id="spR" min="0" max="' + (PONTOS.length - 1) + '" value="3" aria-label="Quantidade de assinantes"><button type="button" id="spMais" aria-label="Mais assinantes">+</button></div>' +
        '<p class="sp-mini">Arraste para ver outros exemplos. Conta no plano mensal de ' + G.real(G.PRECO) + ", já sem a taxa da loja (" + G.TAXA + "%) e <b>antes do imposto</b>. São exemplos, não promessa de ganho.</p></section>" +
      '<section class="sp-cx"><h2>Quanto mais assinantes, maior a sua parte</h2>' + G.TITULOS.map(function (t) {
        return '<div class="sp-tit" data-t="' + t.id + '"><span class="sp-i" aria-hidden="true">' + t.icone + "</span><b>" + t.nome + '</b><div class="sp-d">' + (t.ate ? t.de + " a " + t.ate + " assinantes" : t.de + " assinantes ou mais") + "<br><b style=\"font-size:18px\">" + t.pct + '</b><br><span class="sp-g">' + t.app + "</span></div></div>"; }).join("") + "</section>" +
      '<section class="sp-cx"><h2>Como funciona</h2>' + ["Você faz o pedido aqui e o Ricardo analisa.", "Aprovado, você recebe o seu link e o seu painel.", "Quem assinar pelo seu link conta para você.", "Todo dia " + G.DIA + " você recebe no Pix a comissão do mês anterior."].concat(G.MINIMO ? ["O Pix mínimo é " + G.real(G.MINIMO) + ". Menos que isso fica guardado e soma com o mês seguinte."] : []).map(function (x, i) { return '<div class="sp-passo"><i>' + (i + 1) + "</i><div>" + x + "</div></div>"; }).join("") + "</section>" +
      (ler().situacao === "recusado" ? '<section class="sp-cx"><h2>Pedido não aprovado agora</h2><div>Você pode pedir de novo a partir de <b>' + data(ler().podeEm) + "</b>.</div></section>" : ler().situacao === "pendente" ? '<section class="sp-cx"><h2>⏳ Pedido enviado</h2><div>O Ricardo vai analisar e te avisar por aqui.</div></section>' :
      '<section class="sp-cx"><h2>Regras principais</h2><ul><li>O <b>Parceiro</b> continua pagando a mensalidade do app. Embaixador e Fundador Diamante usam de graça.</li><li>A comissão conta só os assinantes ativos. Se alguém cancelar, ele deixa de contar.</li><li>Vale um celular e um aparelho por pessoa.</li><li>Assinatura feita por você mesmo ou reembolsada não conta.</li><li>Para virar Fundador Diamante: 2 meses seguidos com 501 assinantes ou mais. O título entra sozinho no mês seguinte.</li><li>Se o número cair, você tem 30 dias para recuperar o título.</li></ul>' +
        '<label class="sp-ok"><input type="checkbox" id="spAceito"> Li e aceito as regras da parceria</label><p id="spErro" role="alert" hidden style="margin:0;background:#fdeaea;color:#8a1c14;border-radius:12px;padding:12px;font-weight:600"></p><button type="button" class="sp-btn" id="spPedir" disabled>Quero ser parceiro</button></section>') + "</div>";
    document.body.appendChild(tela);
    tela.querySelector(".sp-x").onclick = fechar;
    var r = $("spR");
    function ver() {
      var n = PONTOS[Number(r.value)], t = G.tituloDe(n);
      $("spN").textContent = n.toLocaleString("pt-BR"); $("spV").textContent = G.real(G.ganho(n)); $("spT").textContent = t.icone + " " + t.nome;
      r.setAttribute("aria-valuetext", n + " assinantes");
      $("spMenos").disabled = r.value === r.min; $("spMais").disabled = r.value === r.max;
      tela.querySelectorAll(".sp-tit").forEach(function (x) { x.classList.toggle("on", x.dataset.t === t.id); });
    }
    r.oninput = ver; $("spMenos").onclick = function () { r.value = Number(r.value) - 1; ver(); }; $("spMais").onclick = function () { r.value = Number(r.value) + 1; ver(); };
    ver();
    if ($("spPedir")) {
      $("spAceito").onchange = function () { $("spPedir").disabled = !this.checked; };
      $("spPedir").onclick = function () {
        var b = this; b.disabled = true; b.textContent = "Enviando…"; $("spErro").hidden = true; enviando = true;
        chamar("pedirParceria", { aceito: true }).then(function () { enviando = false; if (tela) enviado(); }, function (e) { enviando = false; if (!$("spErro")) return; $("spErro").textContent = e.message; $("spErro").hidden = false; b.disabled = false; b.textContent = "Quero ser parceiro"; });
      };
    }
  }
  function aviso(titulo, texto, passos) {
    if (!tela) { tela = document.createElement("div"); tela.className = "sp-tela"; tela.id = "telaParceria"; tela.setAttribute("role", "dialog"); tela.setAttribute("aria-modal", "true"); tela.setAttribute("aria-label", "Parceria"); document.body.appendChild(tela); }
    tela.innerHTML = '<div class="sp-dentro"><div class="sp-topo"><button type="button" class="sp-x" id="spFechar" aria-label="Fechar">✕</button><h1>' + titulo + "</h1><p>" + texto + '</p></div><section class="sp-cx"><h2>O que acontece agora</h2>' + passos.map(function (x, i) { return '<div class="sp-passo"><i>' + (i + 1) + "</i><div>" + x + "</div></div>"; }).join("") + '</section><button type="button" class="sp-btn">Entendi</button></div>';
    tela.scrollTop = 0; tela.querySelector(".sp-x").onclick = fechar; tela.querySelector(".sp-btn").onclick = fechar;
  }
  function enviado() {
    aviso("Pedido <em>enviado!</em>", "O Ricardo vai analisar e te avisar por aqui.", ["O Ricardo recebe o seu pedido.", "Se for aprovado, você recebe uma mensagem no app e o acesso ao seu painel pelo WhatsApp.", "Aí é só mandar o seu link para os amigos da estrada."]);
  }
  function fechar() { if (tela) { tela.remove(); tela = null; } }

  /* ---------- 3. Apresentação: uma vez, só com o app parado na tela inicial; "Agora não" = 30 dias ---------- */
  function livre() {
    return document.body.classList.contains("modo-inicio") && !document.body.classList.contains("navegando") && !tela &&
      ![].some.call(document.querySelectorAll(".nav-opcoes,.chegada-aviso,.menu-fundo,.tela-busca,.fim-fundo,.aj-tela,.rl-tela,.fu-tela,.tela-resumo"), function (e) { return !e.hidden && getComputedStyle(e).display !== "none"; });
  }
  function apresentar() {
    var e = ler(), boas = Number(json("rotaLiberada.boasVindas")) || 0;
    if (!cad() || !e.conferido || !boas || Date.now() - boas < 12 * HORA) return;   // no 1º dia, só as boas-vindas
    if (e.situacao || (e.vistoEm && Date.now() - e.vistoEm < 30 * DIA) || $("apParceria")) return;
    if (!livre()) { setTimeout(apresentar, 2000); return; }   // espera o app ficar parado, sem nada aberto
    var a = document.createElement("div"); a.className = "sp-ap"; a.id = "apParceria"; a.setAttribute("role", "dialog"); a.setAttribute("aria-modal", "true"); a.setAttribute("aria-label", "Seja parceiro do Rota");
    a.innerHTML = '<div><div style="font-size:54px;line-height:1" aria-hidden="true">🚚💰</div><h1>Ganhe dinheiro <em>indicando</em> o Rota</h1><p>Você indica para outros caminhoneiros e recebe <b>todo mês</b>, enquanto eles assinarem.</p><div class="sp-ex">' +
      [50, 300, 501].map(function (n) { return "<div><span>" + n + " assinantes</span><b>" + G.real(G.ganho(n)) + "</b></div>"; }).join("") +
      '</div><p class="sp-mini">Exemplos por mês, no plano mensal, antes do imposto. Não são promessa de ganho.</p><button type="button" class="sp-btn" id="apSim">Quero ser parceiro</button><button type="button" class="sp-btn sec" id="apNao">Agora não</button></div>';
    document.body.appendChild(a);
    $("apSim").onclick = function () { gravar({ vistoEm: Date.now() }); a.remove(); telaGanhos(); };
    $("apNao").onclick = function () { gravar({ vistoEm: Date.now() }); a.remove(); };
  }

  // Ao abrir (e de volta ao app, no máximo a cada 6 h): confere a situação; depois, com o app parado, a apresentação
  function conferir() {
    if (!cad() || document.body.classList.contains("navegando")) return Promise.resolve();
    if (Date.now() - (ler().conferido || 0) < (ler().situacao === "pendente" ? HORA / 2 : 6 * HORA)) return Promise.resolve();
    return chamar("parceria").catch(function () {});
  }
  setTimeout(function () { conferir().then(function () { setTimeout(apresentar, 2000); }); }, 3000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) conferir(); });
  window.Parceria = { abrir: abrir };
})();
