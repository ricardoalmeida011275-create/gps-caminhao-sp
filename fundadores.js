/* =====================================================================
   Entrada livre e Fundadores do Rota Liberada (15/12/2026) – SÓ deste app.
   - Quem abre o link entra direto: sem telefone, PIN ou cadastro.
   - Teste de 14 dias contados do 1º acesso neste aparelho (data guardada aqui).
   - Os 50 primeiros que se cadastrarem viram fundadores (acesso vitalício e gratuito).
     O servidor (gps.topvtrine.com/fundadores-api.php) conta as vagas e não repete número.
   - Quem já tinha chave (telefone + PIN) ou conta Google continua entrando como antes.
   - No fim do teste pede o cadastro. NADA é apagado (favoritos, rotas, configurações).
   A chave-acesso.js (igual nos outros apps) não muda; aqui ela só abre se a pessoa pedir.
   ===================================================================== */
(function () {
  "use strict";
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var API = "https://gps.topvtrine.com/fundadores-api.php";
  if (LOCAL) { try { API = localStorage.getItem("testeApiFundadores") || API; } catch (e) {} }
  var API_CHAVE = "https://gps.topvtrine.com/acesso-api.php";
  var DIA = 86400000, DIAS_TESTE = 14;
  var K_INICIO = "rotaLiberada.testeInicio", K_FUND = "rotaLiberada.fundador", K_ESPERA = "rotaLiberada.espera",
      K_ORIGEM = "rotaLiberada.origem", K_VISTO = "rotaLiberada.avisoVisto", K_CHAVE = "chaveAcesso:rota", K_CONTA = "rotaCaminhaoSP.conta";

  function ler(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function gravar(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(id) { return document.getElementById(id); }

  // De onde a pessoa veio (…/?ind=8HFLRU). Só registra a origem; não trava nada. Vale o primeiro link.
  try {
    var ind = (new URLSearchParams(location.search).get("ind") || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (ind.length === 6 && !ler(K_ORIGEM)) gravar(K_ORIGEM, ind);
  } catch (e) {}

  // 1º acesso neste aparelho
  var inicio = Number(ler(K_INICIO)) || 0;
  if (!inicio || inicio > Date.now() + DIA) { inicio = Date.now(); gravar(K_INICIO, inicio); }

  var semInternetHoje = false;   // o teste acabou, mas não deu para cadastrar (sem sinal): libera só nesta abertura

  function fimDoTeste() { return inicio + DIAS_TESTE * DIA; }
  function diasRestantes() { return Math.max(0, Math.ceil((fimDoTeste() - Date.now()) / DIA)); }
  function contaValida() {
    var c = ler(K_CONTA);
    return !!(c && c.uid && !c.bloqueado && (c.estado === "parceiro" || c.fim > Date.now()));
  }
  /* bloqueado | fundador | chave | conta | teste | espera | fim */
  function estado() {
    var c = ler(K_CONTA), s = ler(K_CHAVE);
    if ((c && c.uid && c.bloqueado) || (s && s.bloqueado)) return "bloqueado";
    if (ler(K_FUND)) return "fundador";
    if (s && s.token) return "chave";
    if (contaValida()) return "conta";
    if (diasRestantes() > 0) return "teste";
    if (ler(K_ESPERA)) return "espera";
    return "fim";
  }
  function liberado() { var e = estado(); return e !== "bloqueado" && (e !== "fim" || semInternetHoje); }

  function chamar(corpo) {
    var corte = window.AbortController ? new AbortController() : null;
    var t = corte && setTimeout(function () { corte.abort(); }, 15000);
    return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(corpo), cache: "no-store", signal: corte ? corte.signal : undefined })
      .then(function (r) { return r.json(); })
      .then(function (j) { clearTimeout(t); return j; }, function (e) { clearTimeout(t); throw e; });
  }
  var vagas = null;
  function buscarVagas() {
    return chamar({ acao: "vagas" }).then(function (j) {
      if (!j || typeof j.restam !== "number") throw new Error("sem contador");
      vagas = j; return j;
    });
  }

  /* ---------- Telas ---------- */
  var css =
    ".fu-tela{position:fixed;inset:0;z-index:100000;background:rgba(10,14,18,.72);display:flex;align-items:center;justify-content:center;padding:18px;overflow:auto;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}" +
    ".fu-tela.fu-cheia{background:#14171a}.fu-tela[hidden]{display:none}" +
    ".fu-caixa{color-scheme:light;box-sizing:border-box;background:#fff;color:#14202e;border-radius:18px;max-width:420px;width:100%;margin:auto;padding:22px 18px;box-shadow:0 10px 40px rgba(0,0,0,.35)}" +
    ".fu-caixa *{box-sizing:border-box}.fu-caixa h2{margin:0 0 8px;font-size:22px;color:#14202e}" +
    ".fu-caixa p{margin:6px 0 12px;font-size:17px;line-height:1.45;color:#33475b}" +
    ".fu-caixa label{display:block;font-weight:700;margin:12px 0 6px;font-size:15px;color:#14202e}" +
    ".fu-caixa input:not([type=checkbox]){width:100%;font:inherit;font-size:17px;padding:12px;border:1px solid #8fa0b3;border-radius:12px;background:#fff;color:#14202e}" +
    ".fu-caixa .fu-chk{display:flex;gap:10px;align-items:flex-start;font-weight:500;font-size:15px;line-height:1.4}" +
    ".fu-caixa .fu-chk input{width:24px;height:24px;flex:none;margin:0}" +
    ".fu-bt{display:block;width:100%;margin-top:12px;font:inherit;font-weight:800;font-size:18px;padding:15px;border:0;border-radius:14px;background:#ffd400;color:#14171a;cursor:pointer;text-align:center}" +
    ".fu-bt.fu-sec{background:#e8eef6;color:#0b3d7a;font-size:16px;padding:12px}.fu-bt:disabled{opacity:.6}" +
    ".fu-erro{color:#b71c1c!important;font-weight:700;min-height:1.3em;margin:10px 0 0!important;font-size:15px!important}" +
    ".fu-caixa .fu-mini{font-size:13px;color:#5d6f82}.fu-caixa .fu-num{font-size:20px;font-weight:800;color:#14202e}" +
    ".fu-selo{font-size:44px;line-height:1;text-align:center;margin-bottom:8px}" +
    "#fuDias{align-self:flex-start;display:inline-block;margin:0 0 8px;font:600 13px/1.2 var(--f-texto,system-ui,sans-serif);padding:7px 12px;border-radius:999px;border:1px solid var(--linha,#d6dad6);background:var(--papel,#fff);color:var(--suave,#5c666b);cursor:pointer}" +
    "#fuDias[hidden]{display:none}";
  function porCss() { if (!$("fuCss")) { var s = document.createElement("style"); s.id = "fuCss"; s.textContent = css; document.head.appendChild(s); } }
  var telaEl = null;
  // cheia = fim do teste (não fecha com "voltar"); senão é uma janela comum, com setinha/voltar do celular (voltar.js)
  function tela(html, cheia) {
    porCss();
    if (!telaEl) {
      telaEl = document.createElement("div"); telaEl.id = "telaFundador";
      telaEl.setAttribute("role", "dialog"); telaEl.setAttribute("aria-modal", "true"); telaEl.setAttribute("aria-label", "Rota Liberada");
      document.body.appendChild(telaEl);
    }
    telaEl.className = "fu-tela" + (cheia ? " fu-cheia" : "");
    telaEl.innerHTML = '<div class="fu-caixa">' + html + "</div>";
    telaEl.scrollTop = 0;
    return telaEl;
  }
  function fechar() { if (telaEl) { telaEl.remove(); telaEl = null; } atualizarSelo(); }

  function frase(n) { return n === 1 ? "Resta <b>1 vaga</b>." : "Restam <b>" + n + " vagas</b>."; }
  function plural(d) { return d === 1 ? "Falta 1 dia" : "Faltam " + d + " dias"; }

  /* Aviso na entrada */
  function aviso() {
    tela('<h2>🚚 Bem-vindo!</h2><p id="fuTexto"></p><p class="fu-num" id="fuVagas" aria-live="polite">Conferindo as vagas…</p>' +
      '<button type="button" class="fu-bt" id="fuQuero">Quero garantir minha vaga de fundador</button>' +
      '<button type="button" class="fu-bt fu-sec op-fechar" id="fuDepois">Agora não, quero testar</button>' +
      '<p class="fu-mini" style="margin:12px 0 0;text-align:center">' + plural(diasRestantes()) + " de teste.</p>");
    $("fuDepois").onclick = fechar;
    $("fuQuero").onclick = function () { formulario(false); };
    var mostrar = function () {
      if (!$("fuVagas")) return;
      var acabou = vagas && vagas.restam < 1;
      $("fuTexto").textContent = acabou ? "Você está testando o Rota Liberada. As 50 vagas de fundador já foram preenchidas."
        : "Você está testando o Rota Liberada. Os 50 primeiros caminhoneiros participantes terão acesso vitalício e gratuito.";
      $("fuVagas").hidden = acabou;
      if (vagas) $("fuVagas").innerHTML = frase(vagas.restam);
      $("fuQuero").textContent = acabou ? "Entrar na lista de espera" : "Quero garantir minha vaga de fundador";
    };
    mostrar();
    buscarVagas().then(mostrar).catch(function () { if ($("fuVagas")) $("fuVagas").textContent = "Sem internet para conferir as vagas agora."; });
  }

  /* Cadastro de fundador (ou lista de espera, com as 50 vagas completas) */
  function formulario(fimTeste, erro, d) {
    d = d || { nome: "", tel: "", cidade: "", aceite: false };
    var espera = !!(vagas && vagas.restam < 1);
    tela((fimTeste
        ? "<h2>⏳ Seu teste de 14 dias acabou</h2><p>Para continuar, faça o cadastro. Suas rotas, favoritos e configurações continuam guardados.</p>"
        : "<h2>" + (espera ? "⏳ Lista de espera" : "🏅 Vaga de fundador") + "</h2>") +
      (espera ? "<p>As 50 vagas de fundador acabaram. Deixe seus dados na lista de espera e o Ricardo fala com você se abrir uma vaga.</p>"
        : "<p>Os 50 primeiros têm acesso vitalício e gratuito." + (vagas ? " " + frase(vagas.restam) : "") + "</p>") +
      '<form novalidate><label for="fuNome">Seu nome</label><input id="fuNome" autocomplete="name" maxlength="60" value="' + esc(d.nome) + '">' +
      '<label for="fuTel">WhatsApp com DDD</label><input id="fuTel" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="11 98765-4321" value="' + esc(d.tel) + '">' +
      '<label for="fuCidade">Cidade onde você roda</label><input id="fuCidade" maxlength="60" placeholder="Ex.: São Paulo" value="' + esc(d.cidade) + '">' +
      '<label class="fu-chk"><input type="checkbox" id="fuAceite"' + (d.aceite ? " checked" : "") + "><span>Aceito ser contatado pelo Ricardo no WhatsApp sobre o projeto Rota Liberada.</span></label>" +
      '<p class="fu-erro" id="fuErro" role="alert">' + esc(erro || "") + "</p>" +
      '<button type="submit" class="fu-bt" id="fuEnviar">' + (espera ? "Entrar na lista de espera" : "Garantir minha vaga") + "</button></form>" +
      (fimTeste ? '<button type="button" class="fu-bt fu-sec" id="fuSemNet" hidden>Continuar por agora</button>' +
          '<button type="button" class="fu-bt fu-sec" id="fuGoogle">Já tenho cadastro: entrar com Google</button>' +
          '<button type="button" class="fu-bt fu-sec" id="fuPin">Já tenho chave: telefone e PIN</button>'
        : '<button type="button" class="fu-bt fu-sec op-fechar" id="fuDepois">Voltar</button>') +
      '<p class="fu-mini" style="margin:12px 0 0">Já é fundador e trocou de celular? Use o mesmo WhatsApp. Só o Ricardo vê seus dados. <a href="privacidade.html">Política de privacidade</a>.</p>', fimTeste);
    if ($("fuDepois")) $("fuDepois").onclick = fechar;
    if ($("fuGoogle")) $("fuGoogle").onclick = entrarGoogle;
    if ($("fuPin")) $("fuPin").onclick = entrarChave;
    var liberarSemNet = function () {
      var b = $("fuSemNet"); if (!b) return;
      b.hidden = false; b.onclick = function () { semInternetHoje = true; fechar(); };
    };
    // Contador ainda não chegou: busca e troca a tela se as vagas tiverem acabado
    var pegar = function () { return { nome: $("fuNome").value, tel: $("fuTel").value, cidade: $("fuCidade").value, aceite: $("fuAceite").checked }; };
    if (!vagas) {
      var minha = telaEl.firstChild;
      buscarVagas().then(function () { if (telaEl && telaEl.firstChild === minha && !$("fuEnviar").disabled) formulario(fimTeste, "", pegar()); })
        .catch(function () { if (telaEl && telaEl.firstChild === minha) liberarSemNet(); });
    }
    telaEl.querySelector("form").onsubmit = function (ev) {
      ev.preventDefault();
      var v = pegar(), er = $("fuErro"), tel = v.tel.replace(/\D/g, "");
      if (tel.length > 11 && tel.indexOf("55") === 0) tel = tel.slice(2);
      if (v.nome.trim().length < 2) { er.textContent = "Escreva o seu nome."; return; }
      if (!/^[1-9][1-9](9\d{8}|[2-5]\d{7})$/.test(tel)) { er.textContent = "Confira o WhatsApp: DDD + número, ex.: 11 98765-4321."; return; }
      if (v.cidade.trim().length < 2) { er.textContent = "Escreva a cidade onde você roda."; return; }
      if (!v.aceite) { er.textContent = "Marque a caixinha aceitando o contato do Ricardo."; return; }
      er.textContent = "";
      var b = $("fuEnviar"), rotulo = b.textContent; b.disabled = true; b.textContent = "Salvando…";
      chamar({ acao: "cadastrar", nome: v.nome.trim(), tel: tel, cidade: v.cidade.trim(), aceite: true, ind: ler(K_ORIGEM) || "", espera: espera }).then(function (j) {
        if (typeof j.restam === "number") vagas = j;
        if (j.ok && j.situacao === "fundador") { gravar(K_FUND, { numero: j.numero, em: Date.now() }); gravar(K_ESPERA, null); confirmado(j.numero); return; }
        if (j.ok && j.situacao === "espera") { gravar(K_ESPERA, { em: Date.now() }); naEspera(); return; }
        if (j.situacao === "esgotado") { formulario(fimTeste, "As 50 vagas acabaram de ser preenchidas.", v); return; }
        b.disabled = false; b.textContent = rotulo; er.textContent = j.erro || "Não deu para salvar agora. Tente de novo.";
      }).catch(function () {
        b.disabled = false; b.textContent = rotulo; er.textContent = "Sem internet agora. Tente de novo quando o sinal voltar."; liberarSemNet();
      });
    };
  }
  function confirmado(n) {
    tela('<div class="fu-selo">🏅</div><h2>Vaga garantida.</h2><p>Você é um dos 50 fundadores do Rota Liberada, com acesso vitalício e gratuito.</p>' +
      '<p class="fu-num">Fundador nº ' + esc(n) + '.</p><button type="button" class="fu-bt op-fechar" id="fuOk">Usar o app</button>');
    $("fuOk").onclick = fechar; atualizarSelo();
  }
  function naEspera() {
    tela('<div class="fu-selo">✅</div><h2>Você está na lista de espera</h2><p>O Ricardo fala com você pelo WhatsApp se abrir uma vaga. Estar na lista não garante acesso vitalício.</p>' +
      '<button type="button" class="fu-bt op-fechar" id="fuOk">Usar o app</button>');
    $("fuOk").onclick = fechar; atualizarSelo();
  }
  function bloqueado() {
    tela('<div class="fu-selo">🚫</div><h2>Acesso suspenso</h2><p>Seu acesso ao Rota Liberada está suspenso. Fale com o Ricardo pelo WhatsApp.</p>' +
      '<button type="button" class="fu-bt" id="fuZap">WhatsApp do Ricardo</button><button type="button" class="fu-bt fu-sec" id="fuPin">Entrar com telefone e PIN</button>', true);
    $("fuZap").onclick = function () { window.open("https://wa.me/5511961950268?text=" + encodeURIComponent("Oi Ricardo, meu acesso ao Rota Liberada está suspenso."), "_blank", "noopener"); };
    $("fuPin").onclick = entrarChave;
  }

  /* ---------- Quem já tinha acesso ---------- */
  function entrarGoogle() {
    if (!window.RotaConta || !window.RotaConta.entrar) { var e = $("fuErro"); if (e) e.textContent = "Carregando o login. Tente de novo em instantes."; return; }
    fechar(); window.RotaConta.entrar();
  }
  // Abre a mesma tela de chave dos outros apps (telefone + PIN), com um jeito de voltar
  function entrarChave() {
    var antiga = ler(K_CHAVE); if (antiga && antiga.bloqueado) gravar(K_CHAVE, null);
    var v = document.createElement("button"); v.type = "button"; v.textContent = "← Voltar ao Rota Liberada";
    v.style.cssText = "position:fixed;top:calc(env(safe-area-inset-top,0px) + 12px);left:12px;z-index:2147483647;border:0;border-radius:12px;padding:12px 16px;font:700 16px system-ui,sans-serif;background:#ffd400;color:#14171a;cursor:pointer";
    v.onclick = function () { if (antiga && antiga.bloqueado && !ler(K_CHAVE)) gravar(K_CHAVE, antiga); location.reload(); };
    var s = document.createElement("script"); s.src = "chave-acesso.js"; s.setAttribute("data-app", "rota");
    s.onload = function () { setTimeout(function () { document.body.appendChild(v); }, 0); };
    s.onerror = function () { var e = $("fuErro"); if (e) e.textContent = "Sem internet. Conecte e tente de novo."; };
    document.addEventListener("chave-acesso-ok", function () { location.reload(); });
    document.head.appendChild(s);
  }
  // Aparelho que já entrou com a chave: confere em segundo plano, como antes (sem internet, continua usando)
  function conferirChave() {
    var s = ler(K_CHAVE); if (!s || !(s.token || s.bloqueado)) return;
    fetch(API_CHAVE, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify({ app: "rota", acao: "conferir", token: s.token }), cache: "no-store" })
      .then(function (r) { return r.json(); }).then(function (j) {
        if (!j) return;
        if (j.ok) { if (s.bloqueado) { delete s.bloqueado; gravar(K_CHAVE, s); location.reload(); } return; }
        if (!j.sair) return;
        if (j.situacao === "bloqueado") { s.bloqueado = true; gravar(K_CHAVE, s); }
        else if (!s.bloqueado) gravar(K_CHAVE, null);   // chave vencida ou removida: segue como qualquer visitante
        verificar();
      }).catch(function () {});
  }

  /* ---------- Dias de teste, sempre à vista, mas discretos ---------- */
  function atualizarSelo() {
    var base = $("iniBase"); if (!base) return;
    porCss();
    var b = $("fuDias");
    if (!b) {
      b = document.createElement("button"); b.type = "button"; b.id = "fuDias"; b.onclick = function () { aviso(); };
      base.insertBefore(b, base.firstChild);
    }
    var e = estado();
    b.hidden = e !== "teste";
    b.textContent = plural(diasRestantes()) + " de teste";
    var menu = $("secFundador");
    if (menu) {
      var f = ler(K_FUND);
      menu.querySelector(".mi-texto").innerHTML = f ? "Fundador nº " + esc(f.numero) + "<small>Acesso vitalício e gratuito</small>"
        : ler(K_ESPERA) ? "Lista de espera<small>Você já está na lista</small>"
        : "Quero ser fundador<small>Acesso vitalício e gratuito</small>";
    }
    if (document.body.classList.contains("modo-inicio")) document.documentElement.style.setProperty("--alt-base", base.offsetHeight + "px");
  }
  function porMenu() {
    var corpo = $("menuCorpo"); if (!corpo || $("secFundador")) return;
    var i = document.createElement("button"); i.type = "button"; i.className = "menu-item"; i.id = "secFundador";
    i.innerHTML = '<span class="mi-icone" aria-hidden="true">🏅</span><span class="mi-texto"></span>';
    i.onclick = function () {
      var m = $("menuFundo"); if (m) m.hidden = true;
      var f = ler(K_FUND); if (f) confirmado(f.numero); else if (ler(K_ESPERA) && vagas && vagas.restam < 1) naEspera(); else formulario(false);
    };
    corpo.appendChild(i);
  }

  function navegando() { return document.body.classList.contains("navegando"); }
  // Confere se pode usar. Nunca interrompe uma viagem em andamento.
  function verificar() {
    if (navegando()) return true;
    var e = estado();
    if (e === "bloqueado") { var c = ler(K_CONTA); if (!(c && c.bloqueado)) bloqueado(); return false; }   // conta Google bloqueada: a tela é do conta.js
    if (e === "fim" && !semInternetHoje) { if (!$("fuEnviar")) formulario(true); return false; }
    if (telaEl && telaEl.classList.contains("fu-cheia")) fechar(); else atualizarSelo();
    return true;
  }

  function iniciar() {
    porMenu(); atualizarSelo(); conferirChave();
    if (verificar() && estado() === "teste") {
      // O aviso aparece na entrada, no máximo uma vez por dia
      var hoje = new Date().toDateString();
      if (ler(K_VISTO) !== hoje) { gravar(K_VISTO, hoje); aviso(); }
    }
  }
  window.Fundadores = {
    liberado: liberado, estado: estado, diasRestantes: diasRestantes, verificar: verificar, atualizar: atualizarSelo,
    /* Para quem usa o app sem conta: mesma situação que o conta.js informa (planos e trânsito) */
    situacao: function () {
      var e = estado();
      if (e === "fundador" || e === "chave") return { estado: "parceiro", bloqueado: false, fim: 0, semConta: true };
      if (e === "teste") return { estado: "teste", bloqueado: false, fim: fimDoTeste(), semConta: true };
      return null;
    }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") verificar(); });
})();
