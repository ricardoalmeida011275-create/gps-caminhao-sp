/* =====================================================================
   Entrada livre e Fundadores do Rota Liberada (15/12/2026) – SÓ deste app.
   - Quem abre o link entra direto: sem telefone, PIN ou cadastro.
   - Teste de 14 dias contados do 1º acesso neste aparelho (data guardada aqui).
   - Os 50 primeiros que se cadastrarem viram fundadores (acesso vitalício e gratuito).
     O servidor (gps.topvtrine.com/fundadores-api.php) conta as vagas e não repete número.
   - Quem já tinha chave (telefone + PIN) ou conta Google continua entrando como antes.
   - No fim do teste pede o cadastro. NADA é apagado (favoritos, rotas, configurações).
   A chave-acesso.js (igual nos outros apps) não muda; aqui ela só abre se a pessoa pedir.

   17/12/2026 – CADASTRO OBRIGATÓRIO (cadastro-api.php):
   - Só entra quem tem cadastro: tela única com "Entrar com Google" (nome e Gmail) + WhatsApp com DDD. Sem senha e sem SMS.
     Dentro do Instagram/Facebook (o Google bloqueia o login ali): "Abrir no navegador" ou digitar nome e Gmail.
   - Cadastrou uma vez, não pede mais. Sem internet ou servidor fora: quem já tem cadastro entra normal.
   - Até a data de lançamento (Painel ADM), Plus liberado para todos. Depois, X dias de teste (padrão 14) contados
     do cadastro (ou do lançamento, para quem se cadastrou antes). Fundadores, chave e conta Google não mudam.
   - Origem pelo link (?o=youtube|tiktok|kwai|instagram|facebook|blog, ?ind=CÓDIGO = parceiro). Vale a 1ª e não muda.
   - Chave no ADM desliga o cadastro obrigatório: o app volta à entrada livre de antes.

   21/12/2026 – CARTÃO DO ADM (relatório de uso + mensagens):
   - Conta, só neste aparelho, quantas buscas e rotas da TomTom o app pediu e quantas viagens começou;
     manda os números no "ping" (de hora em hora) e zera o que já foi. Nada de endereço ou localização vai junto.
   - Menu ☰ › "💬 Mensagens do Ricardo": conversa só entre o Ricardo (Painel ADM) e esta pessoa; dá para responder.
     Desde 29/12/2026 aparece para todos, no menu principal (celular sem cadastro ligado: o toque pede o cadastro), e confere mensagem nova ao abrir o app e o menu.
   ===================================================================== */
(function () {
  "use strict";
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var API = "https://gps.topvtrine.com/fundadores-api.php";
  if (LOCAL) { try { API = localStorage.getItem("testeApiFundadores") || API; } catch (e) {} }
  var API_CHAVE = "https://gps.topvtrine.com/acesso-api.php";
  var API_CAD = "https://gps.topvtrine.com/cadastro-api.php";
  if (LOCAL) { try { API_CAD = localStorage.getItem("testeApiCadastro") || API_CAD; } catch (e) {} }
  var K_CAD = "rotaLiberada.cadastro", K_CFG = "rotaLiberada.cadastroCfg", K_ORIG = "rotaLiberada.origemLink", K_ABRIU = "rotaLiberada.abriuEnviado",
      K_PING = "rotaLiberada.cadastroPing", K_VIAGEM = "rotaLiberada.viagemPendente",
      K_USO = "rotaLiberada.usoPendente", K_MSG = "rotaLiberada.mensagens", K_AVISO = "rotaLiberada.avisoCelular";
  var DIA = 86400000, DIAS_TESTE = 14;
  var K_INICIO = "rotaLiberada.testeInicio", K_FUND = "rotaLiberada.fundador", K_ESPERA = "rotaLiberada.espera",
      K_ORIGEM = "rotaLiberada.origem", K_VISTO = "rotaLiberada.avisoVisto", K_CHAVE = "chaveAcesso:rota", K_CONTA = "rotaCaminhaoSP.conta";

  function ler(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function gravar(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  // Relatório de uso no ADM: conta buscas e rotas pedidas à TomTom (só o número; o pedido segue igual)
  function usoPend() { var u = ler(K_USO); u = u && typeof u === "object" ? u : {}; return { b: Number(u.b) || 0, r: Number(u.r) || 0, g: Number(u.g) || 0, v: Number(u.v) || 0, o: Number(u.o) || 0 }; }
  // b = todas as buscas (g = só de endereço, v = nome da rua de um ponto do mapa); r = todas as rotas (o = ordem das entregas)
  (function () {
    if (!window.fetch || window.fetch.__contaUso) return;
    var original = window.fetch;
    var novo = function (rec) {
      try {
        var url = typeof rec === "string" ? rec : (rec && rec.url) || "";
        if (/^https:\/\/api\.tomtom\.com\/(search|routing)\//.test(url)) {
          var u = usoPend(); if (/\/search\//.test(url)) { u.b++; if (/\/geocode\//.test(url)) u.g++; else if (/\/reverseGeocode\//.test(url)) u.v++; }
          else { u.r++; if (/\/waypointoptimization\//.test(url)) u.o++; }
          gravar(K_USO, u);
        }
      } catch (e) {}
      return original.apply(this, arguments);
    };
    novo.__contaUso = true;
    window.fetch = novo;
  })();
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(id) { return document.getElementById(id); }

  // De onde a pessoa veio (…/?ind=8HFLRU). Só registra a origem; não trava nada. Vale o primeiro link.
  try {
    var ind = (new URLSearchParams(location.search).get("ind") || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (ind.length === 6 && !ler(K_ORIGEM)) gravar(K_ORIGEM, ind);
  } catch (e) {}

  // Origem pelo link (cadastro obrigatório): a primeira que o aparelho viu, e não muda mais
  var ORIGENS = { yt: "youtube", youtube: "youtube", tiktok: "tiktok", tk: "tiktok", kwai: "kwai", ig: "instagram", insta: "instagram", instagram: "instagram",
    fb: "facebook", face: "facebook", facebook: "facebook", blog: "blog", parceiro: "parceiro", direto: "direto" };
  function noInstagramOuFacebook() { return /Instagram|FBAN|FBAV|FB_IAB|FBIOS|FB4A|Messenger/i.test(navigator.userAgent || ""); }
  try {
    if (!ler(K_ORIG)) {
      var q = new URLSearchParams(location.search), o = String(q.get("o") || q.get("origem") || q.get("utm_source") || "").toLowerCase();
      var cod = String(q.get("ind") || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12), ref = String(document.referrer || "");
      var org = cod.length >= 3 ? "parceiro" : (ORIGENS[o] || "");
      if (cod.length < 3) cod = "";
      if (!org && ler(K_ORIGEM)) { org = "parceiro"; cod = ler(K_ORIGEM); }   // convite guardado antes desta versão
      if (!org) org = /Instagram/i.test(navigator.userAgent) || /instagram\./i.test(ref) ? "instagram"
        : /FBAN|FBAV|FB_IAB|FBIOS|FB4A/i.test(navigator.userAgent) || /facebook\.|fb\.com/i.test(ref) ? "facebook"
        : /youtube\.|youtu\.be/i.test(ref) ? "youtube" : /tiktok\./i.test(ref) ? "tiktok" : /kwai/i.test(ref) ? "kwai" : "direto";
      gravar(K_ORIG, { o: org, cod: cod, em: Date.now() });
    }
  } catch (e) {}
  // Mesmo código de aparelho do index.html (sorteado, não diz quem é)
  function aparelho() {
    var id = ""; try { id = localStorage.getItem("rotaCaminhaoSP.aparelho") || ""; } catch (e) {}
    if (!/^[a-z0-9]{16,40}$/.test(id)) {
      var a = new Uint8Array(12);
      try { crypto.getRandomValues(a); } catch (e) { for (var i = 0; i < a.length; i++) a[i] = Math.floor(Math.random() * 256); }
      id = Array.prototype.map.call(a, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
      try { localStorage.setItem("rotaCaminhaoSP.aparelho", id); } catch (e) {}
    }
    return id;
  }

  // 1º acesso neste aparelho
  var inicio = Number(ler(K_INICIO)) || 0;
  if (!inicio || inicio > Date.now() + DIA) { inicio = Date.now(); gravar(K_INICIO, inicio); }

  var semInternetHoje = false;   // o teste acabou, mas não deu para cadastrar (sem sinal): libera só nesta abertura

  /* ---------- Cadastro obrigatório ---------- */
  var SEMPRE = 4102444800000;   // 2100: "sem data de fim"
  function cfg() { var c = ler(K_CFG); return c && typeof c === "object" ? c : { ligado: true, texto: "Cadastre-se rápido e use grátis até o lançamento", lancamento: "", diasTeste: DIAS_TESTE }; }
  function obrigatorio() { return cfg().ligado !== false; }
  function lancamento() { var l = cfg().lancamento; return /^\d{4}-\d{2}-\d{2}$/.test(l || "") ? new Date(l + "T00:00:00-03:00").getTime() : 0; }
  function antesDoLancamento() { var l = lancamento(); return !l || Date.now() < l; }
  // Plus sem data de fim, dado pelo Ricardo no ADM: vitalício (20 vagas), liberado, ou parceiro enquanto durar a parceria
  var PLANOS_SEM_FIM = { vitalicio: "⭐ Plus vitalício", parceiro: "🤝 Plus de parceiro", liberado: "✅ Plus liberado" };
  function planoSemFim() { var c = obrigatorio() && cadastro(); return c && PLANOS_SEM_FIM[c.plano] ? c.plano : ""; }
  function fimCadastro(c) {
    if (c && PLANOS_SEM_FIM[c.plano]) return SEMPRE;
    var l = lancamento(); if (!l) return SEMPRE;
    var dias = cfg().diasTeste; dias = typeof dias === "number" ? dias : DIAS_TESTE;
    // + os dias a mais dados pelo Ricardo no ADM (Dar + 7 / + 30 dias)
    return Math.max(Date.parse(c.em) || Date.now(), l) + (dias + (Number(c.extraDias) || 0)) * DIA;
  }
  function cadastro() { var c = ler(K_CAD); return c && c.id && c.token ? c : null; }

  function fimDoTeste() { var c = obrigatorio() && cadastro(); return c ? fimCadastro(c) : inicio + DIAS_TESTE * DIA; }
  function diasRestantes() { return Math.max(0, Math.ceil((fimDoTeste() - Date.now()) / DIA)); }
  function contaValida() {
    var c = ler(K_CONTA);
    return !!(c && c.uid && !c.bloqueado && (c.estado === "parceiro" || c.fim > Date.now()));
  }
  /* bloqueado | fundador | chave | conta | cadastro (falta cadastrar) | segurado | teste | espera | fim */
  function estado() {
    var c = ler(K_CONTA), s = ler(K_CHAVE);
    if ((c && c.uid && c.bloqueado) || (s && s.bloqueado)) return "bloqueado";
    if (ler(K_FUND)) return "fundador";
    if (s && s.token) return "chave";
    if (contaValida()) return "conta";
    if (obrigatorio()) {
      var cad = cadastro();
      if (!cad) return semInternetHoje ? "teste" : "cadastro";
      if (cad.situacao === "segurado") return "segurado";
      if (cad.situacao === "bloqueado") return "bloqueado";   // bloqueado pelo Ricardo no ADM
    }
    if (diasRestantes() > 0) return "teste";
    if (ler(K_ESPERA)) return "espera";
    return "fim";
  }
  function liberado() { var e = estado(); return e !== "bloqueado" && e !== "cadastro" && e !== "segurado" && (e !== "fim" || semInternetHoje || cobranca()); }
  // Cobrança ligada (planos.js): quem passou do teste cai no plano grátis, sem tela travando
  function cobranca() { return !!(window.PLANOS && window.PLANOS.COBRANCA_LIGADA); }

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
    ".fu-topo{display:flex;justify-content:space-between;align-items:center;min-height:44px;margin:-8px 0 4px;font-size:15px;font-weight:700;color:#5d6f82}.fu-topo button{width:auto;margin:0;min-height:44px;padding:0 10px;border:0;background:transparent;font:inherit;color:#0b3d7a;cursor:pointer}" +
    ".fu-passos{list-style:none;counter-reset:p;margin:0 0 12px;padding:0}.fu-passos li{counter-increment:p;display:flex;gap:12px;align-items:center;min-height:44px;margin:0 0 8px;font-size:17px;line-height:1.35;color:#14202e}.fu-passos li::before{content:counter(p);flex:none;width:32px;height:32px;border-radius:50%;background:#ffd400;color:#14171a;font-weight:800;display:flex;align-items:center;justify-content:center}" +
    ".fu-pontos{display:flex;justify-content:center;gap:8px;margin:6px 0 0}.fu-pontos i{width:9px;height:9px;border-radius:50%;background:#c9d3de}.fu-pontos i.on{background:#0b3d7a}" +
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
  function textoTeste() { if (planoSemFim()) return PLANOS_SEM_FIM[planoSemFim()] + ": tudo liberado, sem data de fim."; return obrigatorio() && cadastro() && antesDoLancamento() ? "Grátis, com tudo liberado, até o lançamento." : plural(diasRestantes()) + " de teste."; }
  function plural(d) { return d === 1 ? "Falta 1 dia" : "Faltam " + d + " dias"; }

  /* Boas-vindas com mini treinamento (pedido do Ricardo, 02/01/2027): abre sozinho logo depois do cadastro, uma vez só.
     Depois fica em ☰ › Treinamento rápido e no selo de dias. Passa com o dedo ou nos botões; dá para pular.
     Sem falar de fundadores: as vagas de fundador foram encerradas (18/12/2026); vitalício agora só pelo ADM. */
  var K_BOAS = "rotaLiberada.boasVindas";
  function aviso(feito) {
    var n = cadastro() && cadastro().nome ? String(cadastro().nome).trim().split(/\s+/)[0] : "", i = 0, x0 = null, y0 = 0;
    var passos = [
      '<div style="text-align:center"><img src="icones/logo-192.png" alt="" width="96" height="96" style="border-radius:22px;box-shadow:0 8px 24px rgba(0,0,0,.25)"></div>' +
        '<h2 style="text-align:center;margin-top:14px">Boas-vindas' + (n ? ", " + esc(n) : "") + '!</h2>' +
        '<p>' + (feito ? "Seu cadastro está feito. " : "") + 'Obrigado por rodar com a gente. O Rota Liberada é o GPS feito para quem vive na estrada.</p>' +
        '<p>Em 4 passos rápidos, veja o principal para começar bem.</p>' +
        '<p style="background:#fff7cc;border-radius:12px;padding:10px 12px;font-weight:700;text-align:center;color:#14202e">' + textoTeste() + '</p>',
      passo("🚚", "Coloque as medidas do caminhão", "A rota depende disso. Escolha o tipo e confira altura, peso e comprimento.", ["Toque em <b>☰</b>, no alto da tela", "Toque em <b>Meu caminhão</b>", "Toque em <b>Editar caminhão</b>. Na altura, conte com a carga"]),
      passo("📍", "Trace a sua primeira rota", "O app confere as restrições que temos cadastradas e avisa.", ["Toque em <b>Para onde?</b> e digite o endereço ou o CEP", "Confira a rota na tela", "Toque em <b>Iniciar navegação</b>"], "Na rua, a placa vale sempre mais que o app."),
      passo("💡", "Ficou com dúvida? Pergunte", "O assistente responde na hora, e você pode escrever ou falar.", ["Toque em <b>☰</b>", "Toque em <b>Tire sua dúvida</b>", "Pergunte do seu jeito, por exemplo: <b>como evito pedágio?</b>"], "Use com o caminhão parado."),
      passo("💬", "Fale com a gente", "Precisou de ajuda ou achou um problema? O Ricardo lê as mensagens.", ["Toque em <b>☰</b>", "Toque em <b>Mensagens do Ricardo</b>", "Escreva e envie. A resposta chega nesse mesmo lugar"])
    ];
    function passo(ic, tit, txt, l, obs) {
      return '<div class="fu-selo">' + ic + '</div><h2 style="text-align:center">' + tit + '</h2><p>' + txt + '</p><ol class="fu-passos">' + l.map(function (x) { return "<li><span>" + x + "</span></li>"; }).join("") + '</ol>' + (obs ? '<p class="fu-mini" style="font-size:15px">' + obs + '</p>' : '');
    }
    function sair(ir) { fechar(); if (ir) ir(); else convidarAviso(); }
    function mostrar() {
      var fim = i === passos.length - 1, el = tela('<div class="fu-topo"><span>' + (i ? "Passo " + i + " de " + (passos.length - 1) : "") + '</span><button type="button" class="op-fechar" id="fuPular">' + (fim ? "Fechar" : "Pular") + '</button></div>' +
        '<div class="fu-corpo" aria-live="polite">' + passos[i] + '</div><div class="fu-pontos" aria-hidden="true">' + passos.map(function (x, k) { return '<i' + (k === i ? ' class="on"' : '') + '></i>'; }).join("") + '</div>' +
        '<button type="button" class="fu-bt" id="fuDepois">' + (fim ? "Começar a usar" : i ? "Próximo" : "Vamos lá") + '</button>' +
        (fim ? '<button type="button" class="fu-bt fu-sec" id="fuIrCam">🚚 Colocar as medidas agora</button><button type="button" class="fu-bt fu-sec" id="fuIrMsg">💬 Abrir as mensagens</button>' : '') +
        (i ? '<button type="button" class="fu-bt fu-sec" id="fuAntes">Voltar</button>' : ''));
      $("fuPular").onclick = function () { sair(); };
      $("fuDepois").onclick = function () { if (fim) sair(); else { i++; mostrar(); } };
      if (i) $("fuAntes").onclick = function () { i--; mostrar(); };
      if (fim) {
        $("fuIrMsg").onclick = function () { sair(function () { $("secMensagens").click(); }); };
        $("fuIrCam").onclick = function () { sair(function () { if (window.AssistenteRota && window.AssistenteRota.irPara) window.AssistenteRota.irPara("secVeiculo"); else if ($("btnMenu")) $("btnMenu").click(); }); };
      }
      var cx = el.firstChild;
      cx.ontouchstart = function (e) { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; };
      cx.ontouchend = function (e) {
        if (x0 === null) return; var t = e.changedTouches[0], dx = t.clientX - x0; x0 = null;
        if (Math.abs(dx) < 60 || Math.abs(dx) < 1.5 * Math.abs(t.clientY - y0)) return;
        if (dx < 0 && !fim) { i++; mostrar(); } else if (dx > 0 && i) { i--; mostrar(); }
      };
    }
    gravar(K_BOAS, ler(K_BOAS) || Date.now());
    mostrar();
  }

  /* Cadastro de fundador (ou lista de espera, com as 50 vagas completas) */
  function formulario(fimTeste, erro, d) {
    var cdx = cadastro();
    d = d || { nome: cdx ? cdx.nome : "", tel: cdx ? cdx.tel : "", cidade: "", aceite: false };
    var espera = !!(vagas && vagas.restam < 1);
    tela((fimTeste
        ? "<h2>⏳ Seu teste de " + (cdx && obrigatorio() ? (typeof cfg().diasTeste === "number" ? cfg().diasTeste : DIAS_TESTE) : DIAS_TESTE) + " dias acabou</h2><p>" +
          (cdx && obrigatorio() ? "Para continuar, garanta sua vaga de fundador (ou entre na lista de espera)." : "Para continuar, faça o cadastro.") +
          " Suas rotas, favoritos e configurações continuam guardados.</p>"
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

  /* ---------- Cadastro obrigatório: telas e servidor ---------- */
  function chamarCad(corpo, ms) {
    var corte = window.AbortController ? new AbortController() : null;
    var t = corte && setTimeout(function () { corte.abort(); }, ms || 15000);
    return fetch(API_CAD, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(corpo), cache: "no-store", signal: corte ? corte.signal : undefined })
      .then(function (r) { return r.json(); })
      .then(function (j) { clearTimeout(t); if (j && j.config) gravar(K_CFG, j.config); return j; }, function (e) { clearTimeout(t); throw e; });
  }
  function origem() { return ler(K_ORIG) || { o: "direto", cod: "" }; }
  var google = null;   // { nome, email, idToken } depois do "Entrar com Google"
  var servidorFora = false;   // o app abriu sem falar com o servidor: quem ainda não tem cadastro pode continuar por agora
  function linkNavegador() {
    var url = location.href.split("#")[0];
    if (/Android/i.test(navigator.userAgent)) return "intent://" + url.replace(/^https?:\/\//, "") + "#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=" + encodeURIComponent(url) + ";end";
    return url;
  }
  var GOOGLE_SVG = '<svg width="22" height="22" viewBox="0 0 48 48" aria-hidden="true" style="vertical-align:-5px;margin-right:8px"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
  /* Tela única: Entrar com Google (nome e Gmail) + WhatsApp com DDD */
  var paraMsgs = false;   // aberta pelo menu › Mensagens, por quem usa um acesso antigo (fundador, PIN, conta): dá para voltar e o acesso não muda
  function telaCadastro(erro, d) {
    var c = cfg(), dentroApp = noInstagramOuFacebook();
    d = d || { nome: google ? google.nome : "", email: google ? google.email : "", tel: "", digitar: dentroApp };
    var digitar = d.digitar && !google;
    tela((paraMsgs ? '<h2>💬 Mensagens do Ricardo</h2><p>Para ver as mensagens, ligue este celular ao seu cadastro. <b>Já é cadastrado?</b> Use o mesmo Gmail e o mesmo WhatsApp. O seu acesso continua igual.</p>'
      : '<div class="fu-selo">🚚</div><h2 style="text-align:center">Rota Liberada</h2>' +
      '<p style="text-align:center;font-weight:700;color:#14202e">' + esc(c.texto || "Cadastre-se rápido e use grátis até o lançamento") + "</p>") +
      (dentroApp && !google ? '<p class="fu-aviso" style="background:#fff4e0;border-radius:12px;padding:10px 12px;font-size:15px;color:#5a3b00">O login do Google não funciona dentro do Instagram ou do Facebook. ' +
        'Toque em <b>Abrir no navegador</b> ou preencha seu nome e Gmail abaixo.</p><a class="fu-bt fu-sec" id="fuNavegador" href="' + esc(linkNavegador()) + '"' + (/Android/i.test(navigator.userAgent) ? "" : ' target="_blank" rel="noopener"') + ' style="text-decoration:none">🌐 Abrir no navegador</a>' +
        '<p class="fu-mini" style="margin:6px 0 0;text-align:center">No iPhone: toque em ⋯ (canto da tela) e depois em <b>Abrir no navegador</b>.</p>' : "") +
      (google ? '<p style="background:#eef7ee;border-radius:12px;padding:10px 12px;font-size:16px;margin-top:10px">✔️ <b>' + esc(google.nome || "Conta Google") + "</b><br>" + esc(google.email) + "</p>" +
        (window.RotaConta && window.RotaConta.temConta && window.RotaConta.temConta() ? "" : '<button type="button" class="fu-bt fu-sec" id="fuOutraConta">🔄 Usar outra conta Google</button>' +
        '<button type="button" class="fu-bt fu-sec" id="fuSemGoogle">✏️ Digitar outro nome e Gmail</button>')
        : (!dentroApp ? '<button type="button" class="fu-bt" id="fuGoogleCad" style="background:#fff;color:#14202e;border:1px solid #8fa0b3">' + GOOGLE_SVG + "Entrar com Google</button>" : "")) +
      '<form novalidate>' +
      (digitar ? '<label for="fuNome">Seu nome</label><input id="fuNome" autocomplete="name" maxlength="60" value="' + esc(d.nome) + '">' +
        '<label for="fuEmail">Seu Gmail</label><input id="fuEmail" type="email" inputmode="email" autocomplete="email" maxlength="100" placeholder="nome@gmail.com" value="' + esc(d.email) + '">' : "") +
      '<label for="fuTel">WhatsApp com DDD</label><input id="fuTel" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="11 98765-4321" value="' + esc(d.tel) + '">' +
      '<p class="fu-erro" id="fuErro" role="alert">' + esc(erro || "") + "</p>" +
      '<button type="submit" class="fu-bt" id="fuCadastrar">' + rotuloCad() + "</button></form>" +
      (!google && !digitar ? '<button type="button" class="fu-bt fu-sec" id="fuDigitar">Não consigo entrar com Google: digitar nome e Gmail</button>' : "") +
      '<button type="button" class="fu-bt fu-sec" id="fuSemNetCad" hidden>Continuar por agora (sem internet)</button>' +
      (paraMsgs ? '<button type="button" class="fu-bt fu-sec op-fechar" id="fuMsgCancela">Voltar</button>' : '<details style="margin-top:10px"><summary class="fu-mini" style="cursor:pointer">Já tenho acesso de outro jeito</summary>' +
      '<button type="button" class="fu-bt fu-sec" id="fuPinCad">Entrar com telefone e PIN</button></details>') +
      '<p class="fu-mini" style="margin:12px 0 0">Sem senha e sem SMS. Usamos seu nome, Gmail e WhatsApp só para liberar o acesso e falar com você. ' +
      '<a href="privacidade.html" target="_blank" rel="noopener">Política de privacidade</a>. Dá para excluir a conta no menu ☰.</p>', !paraMsgs);
    if ($("fuMsgCancela")) $("fuMsgCancela").onclick = function () { paraMsgs = false; fechar(); };
    var pegar = function () {
      return { nome: $("fuNome") ? $("fuNome").value : (google ? google.nome : ""), email: $("fuEmail") ? $("fuEmail").value : (google ? google.email : ""),
        tel: $("fuTel").value, digitar: !!$("fuNome") };
    };
    if ($("fuDigitar")) $("fuDigitar").onclick = function () { var v = pegar(); v.digitar = true; telaCadastro("", v); setTimeout(function () { if ($("fuNome")) $("fuNome").focus(); }, 0); };
    if ($("fuOutraConta")) $("fuOutraConta").onclick = function () {
      var b = this, v = pegar(); b.disabled = true; $("fuErro").textContent = "";
      window.RotaConta.googleBasico(true).then(function (g) {
        google = g; telaCadastro("", { nome: g.nome, email: g.email, tel: v.tel, digitar: false });
      }, function (e) {
        var cod = (e && e.code) || ""; b.disabled = false; if (!$("fuErro")) return;
        $("fuErro").textContent = /popup-closed|cancelled/.test(cod) ? "A conta não foi trocada." : /network/.test(cod) ? "Sem internet. Conecte e tente de novo." : "O Google não abriu aqui. Toque em Digitar outro nome e Gmail.";
      });
    };
    if ($("fuSemGoogle")) $("fuSemGoogle").onclick = function () { var v = pegar(); google = null; telaCadastro("", { nome: "", email: "", tel: v.tel, digitar: true }); setTimeout(function () { if ($("fuNome")) $("fuNome").focus(); }, 0); };
    if ($("fuPinCad")) $("fuPinCad").onclick = entrarChave;
    var semNet = function () { var b = $("fuSemNetCad"); if (!b) return; b.hidden = false; b.onclick = function () { semInternetHoje = true; fechar(); }; };
    if (servidorFora && !paraMsgs) semNet();
    if ($("fuGoogleCad")) $("fuGoogleCad").onclick = function () {
      var b = this, er = $("fuErro"); b.disabled = true; er.textContent = "";
      if (!window.RotaConta || !window.RotaConta.googleBasico) { b.disabled = false; er.textContent = "Carregando o login. Tente de novo em instantes."; return; }
      var v = pegar();
      window.RotaConta.googleBasico().then(function (g) {
        google = g; telaCadastro("", { nome: g.nome, email: g.email, tel: v.tel, digitar: false });
        setTimeout(function () { if ($("fuTel")) $("fuTel").focus(); }, 0);
      }, function (e) {
        var cod = (e && e.code) || "";
        v.digitar = !/popup-closed|cancelled/.test(cod);
        telaCadastro(/popup-closed|cancelled/.test(cod) ? "Login cancelado. Toque de novo em Entrar com Google."
          : /network/.test(cod) ? "Sem internet. Conecte e tente de novo." : "O Google não abriu aqui. Digite seu nome e Gmail abaixo.", v);
        if (/network/.test(cod) && !paraMsgs) semNet();
      });
    };
    telaEl.querySelector("form").onsubmit = function (ev) {
      ev.preventDefault();
      var v = pegar(), er = $("fuErro"), tel = v.tel.replace(/\D/g, "");
      if (tel.length > 11 && tel.indexOf("55") === 0) tel = tel.slice(2);
      if (!google && !v.digitar) { er.textContent = "Toque em Entrar com Google (ou em digitar nome e Gmail)."; return; }
      if (v.nome.trim().length < 2) { er.textContent = "Escreva o seu nome."; return; }
      if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(v.email.trim())) { er.textContent = "Confira o seu Gmail (ex.: nome@gmail.com)."; return; }
      if (!/^[1-9][1-9](9\d{8}|[2-5]\d{7})$/.test(tel)) { er.textContent = "Confira o WhatsApp: DDD + número, ex.: 11 98765-4321."; return; }
      er.textContent = "";
      var b = $("fuCadastrar"); b.disabled = true; b.textContent = "Salvando…";
      var o = origem();
      chamarCad({ acao: "cadastrar", nome: v.nome.trim(), email: v.email.trim(), tel: tel, idToken: google ? google.idToken : "", aparelho: aparelho(), o: o.o, cod: o.cod || "" }).then(function (j) {
        if (j && j.ok && j.cadastro) {
          gravar(K_CAD, j.cadastro); gravar(K_PING, Date.now()); google = null; atualizarMsgs();
          if (paraMsgs) { paraMsgs = false; telaMensagens(); return; }
          if (j.cadastro.situacao === "segurado") { telaSegurado(); return; }
          bemVindo(j.ja); return;
        }
        b.disabled = false; b.textContent = rotuloCad(); er.textContent = (j && j.erro) || "Não deu para salvar agora. Tente de novo.";
      }).catch(function () {
        b.disabled = false; b.textContent = rotuloCad(); er.textContent = "Sem internet ou servidor fora do ar. Tente de novo em instantes."; if (!paraMsgs) semNet();
      });
    };
  }
  function rotuloCad() { return paraMsgs ? "Ver as mensagens" : "Começar a usar"; }
  function bemVindo(ja) {
    if (!ja) { aviso(true); atualizarSelo(); ligarAviso(); return; }   // cadastro novo: boas-vindas com o treinamento
    gravar(K_BOAS, ler(K_BOAS) || Date.now());
    tela('<div class="fu-selo">✅</div><h2>' + (ja ? "Que bom te ver de novo!" : "Cadastro feito!") + "</h2>" +
      (antesDoLancamento() ? "<p>Use o Rota Liberada grátis, com tudo liberado, até o lançamento.</p>" : "<p>" + plural(diasRestantes()) + " de teste grátis.</p>") +
      '<button type="button" class="fu-bt op-fechar" id="fuOk">Usar o app</button><button type="button" class="fu-bt fu-sec" id="fuTreino">Ver o treinamento rápido</button>');
    $("fuOk").onclick = function () { fechar(); convidarAviso(); }; atualizarSelo(); ligarAviso(); $("fuTreino").onclick = function () { aviso(); };
  }
  function telaSegurado() {
    tela('<div class="fu-selo">⏳</div><h2>Cadastro recebido</h2><p>Muita gente entrando ao mesmo tempo. Seu acesso será liberado em breve; ' +
      'é só abrir o app de novo mais tarde.</p><p class="fu-erro" id="fuErro" role="alert"></p>' +
      '<button type="button" class="fu-bt" id="fuDeNovo">Conferir agora</button>' +
      '<button type="button" class="fu-bt fu-sec" id="fuZapSeg">Falar com o Ricardo no WhatsApp</button>', true);
    $("fuZapSeg").onclick = function () { window.open("https://wa.me/5511961950268?text=" + encodeURIComponent("Oi Ricardo, fiz o cadastro no Rota Liberada e estou aguardando a liberação."), "_blank", "noopener"); };
    $("fuDeNovo").onclick = function () {
      var b = this; b.disabled = true;
      ping(false, true).then(function () { b.disabled = false; if (estado() === "segurado") $("fuErro").textContent = "Ainda não foi liberado. Tente mais tarde."; else bemVindo(true); });
    };
  }
  /* Avisa o servidor: abriu o app (último acesso) ou começou viagem. Sem internet, tenta na próxima. */
  var pingInicio = 0, pingIndo = false, msgsLidas = 0;
  // Abriu o app ou o menu: confere as mensagens na hora (com um intervalo mínimo). Na viagem, segue de hora em hora.
  function conferirMsgs(intervalo) {
    if (!cadastro()) return;
    if (navegando()) { ping(false); return; }
    if (!pingIndo && Date.now() - pingInicio >= intervalo) ping(false, true);
  }
  function ping(viagem, forcar) {
    var c = cadastro();
    if (viagem) gravar(K_VIAGEM, Math.min(50, (Number(ler(K_VIAGEM)) || 0) + 1));   // quantas viagens começaram desde o último aviso
    var nv = Number(ler(K_VIAGEM)) || 0, pend = nv > 0;
    if (!c) {
      if (!pend) return Promise.resolve();
      return chamarCad({ acao: "ping", viagem: true, viagens: String(nv) }).then(function () { gravar(K_VIAGEM, null); }, function () {});
    }
    // de hora em hora (antes 6 h): bloqueio, dias a mais e acesso livre dados no ADM chegam mais rápido
    if (!forcar && !pend && Date.now() - (Number(ler(K_PING)) || 0) < 3600000) return Promise.resolve();
    var uso = usoPend(), inicio = Date.now(); pingInicio = inicio; pingIndo = true;
    return chamarCad({ acao: "ping", id: c.id, token: c.token, viagem: pend, viagens: String(nv), buscas: String(uso.b), rotas: String(uso.r), geo: String(uso.g), reverso: String(uso.v), ordens: String(uso.o) }).then(function (j) {
      pingIndo = false; gravar(K_PING, Date.now());
      if (j && j.ok && j.avisos === 0) ligarAviso(true);   // o servidor não tem o endereço deste celular: liga de novo
      if (j && j.ok) {   // o servidor guardou: tira só o que foi mandado (o que chegou nesse meio-tempo fica para a próxima)
        var v2 = (Number(ler(K_VIAGEM)) || 0) - nv; gravar(K_VIAGEM, v2 > 0 ? v2 : null);
        var u2 = usoPend(); ["b", "r", "g", "v", "o"].forEach(function (k) { u2[k] = Math.max(0, u2[k] - uso[k]); }); gravar(K_USO, u2);
        if (typeof j.msgs === "number" && msgsLidas < inicio) { numeroNoIcone(j.msgs);   // leu as mensagens enquanto a resposta vinha: ela já está velha
          var mm = ler(K_MSG) || {}; mm.novas = j.msgs; mm.tem = !!j.temMsgs; gravar(K_MSG, mm); atualizarMsgs(); }
      }
      if (j && j.ok && j.cadastro) { var n = cadastro(); if (n) { n.situacao = j.cadastro.situacao; n.em = j.cadastro.em; n.plano = j.cadastro.plano || ""; n.meu = j.cadastro.meu || n.meu || ""; n.extraDias = j.cadastro.extraDias || 0; gravar(K_CAD, n); } }
      else if (j && j.existe === false) { gravar(K_CAD, null); gravar(K_MSG, null); gravar(K_AVISO, null); numeroNoIcone(0); atualizarMsgs(); }   // conta apagada (pelo motorista em outro aparelho ou pelo ADM)
      verificar();
    }, function () { pingIndo = false; });
  }
  function foraDoAr() { servidorFora = true; var b = $("fuSemNetCad"); if (b) { b.hidden = false; b.onclick = function () { semInternetHoje = true; fechar(); }; } }
  function abriu() {
    if (ler(K_ABRIU)) return;
    var o = origem();
    chamarCad({ acao: "abriu", aparelho: aparelho(), o: o.o, cod: o.cod || "" }, 8000).then(function (j) { if (j && j.ok) { gravar(K_ABRIU, 1); servidorFora = false; verificar(); } }, foraDoAr);
  }
  /* ---------- 💬 Mensagens do Ricardo (conversa só desta pessoa com o ADM) ---------- */
  function quandoMsg(iso) { try { return new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }); } catch (e) { return ""; } }
  function atualizarMsgs() {
    var it = $("secMensagens"); if (!it) return;
    var m = ler(K_MSG) || {}, novas = Number(m.novas) || 0;
    it.querySelector(".mi-texto").innerHTML = "Mensagens do Ricardo" + (novas ? ' <b style="background:#d32f2f;color:#fff;border-radius:999px;padding:1px 8px;font-size:13px">' + novas + "</b>" : "") +
      "<small>" + (novas ? (novas === 1 ? "1 mensagem nova" : novas + " mensagens novas") : cadastro() ? "Fale com o Ricardo por aqui" : "Toque para ligar este celular ao seu cadastro") + "</small>";
    // aviso discreto ao abrir o app (uma vez para cada mensagem nova), nunca durante a viagem
    var fundo = $("menuFundo");
    if (novas && !navegando() && !telaEl && !(fundo && !fundo.hidden) && m.avisou !== String(novas)) {
      m.avisou = String(novas); gravar(K_MSG, m);
      var t = document.createElement("button"); t.type = "button"; t.id = "fuAvisoMsg";
      t.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 70px);z-index:2147483000;border:0;border-radius:14px;padding:12px 16px;font:700 16px system-ui,sans-serif;background:#0b3d7a;color:#fff;box-shadow:0 6px 20px rgba(0,0,0,.3);max-width:92vw";
      t.textContent = "💬 " + (novas === 1 ? "Nova mensagem do Ricardo" : novas + " mensagens novas do Ricardo") + " · Ver";
      t.onclick = function () { t.remove(); telaMensagens(); };
      var velho = $("fuAvisoMsg"); if (velho) velho.remove();
      document.body.appendChild(t); setTimeout(function () { if (t.parentNode) t.remove(); }, 12000);
    }
  }
  /* ---------- 🔔 Número no ícone com o app fechado (29/12/2026) ----------
     O celular guarda um endereço de aviso no servidor; quando o Ricardo manda mensagem, o sw.js mostra o aviso e o número. */
  function temAviso() { return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window; }
  function numeroNoIcone(n) {
    try { if (n > 0 && navigator.setAppBadge) navigator.setAppBadge(n).catch(function () {}); else if (!n && navigator.clearAppBadge) navigator.clearAppBadge().catch(function () {}); } catch (e) {}
    if (n > 0 || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.getRegistration().then(function (r) {   // leu: tira também os avisos do Android (é deles que vem o número)
      return r && r.getNotifications ? r.getNotifications().then(function (l) { l.forEach(function (x) { if (String(x.tag).indexOf("msg-") === 0) x.close(); }); }) : null;
    }).catch(function () {});
  }
  function bytes(b64) { var s = atob(b64.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((b64.length + 3) % 4)), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; }
  function mesmaChave(ins, k) { var a = ins.options && ins.options.applicationServerKey; if (!a) return true; a = new Uint8Array(a); return a.length === k.length && k.every(function (x, i) { return x === a[i]; }); }
  // Com a permissão já dada, liga (ou confere) o aviso deste celular. Devolve true quando ficou ligado.
  function ligarAviso(forcar) {
    var c = cadastro(); if (!c || !temAviso() || Notification.permission !== "granted") return Promise.resolve(false);
    var g = ler(K_AVISO) || {};
    if (!forcar && g.id === c.id && Date.now() - (g.em || 0) < DIA) return Promise.resolve(true);
    return Promise.all([navigator.serviceWorker.ready, chamarCad({ acao: "avisoChave" })]).then(function (r) {
      if (!r[1] || !r[1].chave) return false;
      var pm = r[0].pushManager, k = bytes(r[1].chave);
      return pm.getSubscription().then(function (i) { return i && !mesmaChave(i, k) ? i.unsubscribe().then(function () { return null; }) : i; })
        .then(function (i) { return i || pm.subscribe({ userVisibleOnly: true, applicationServerKey: k }); })
        .then(function (i) { var j = i.toJSON(); return chamarCad({ acao: "avisoLigar", id: c.id, token: c.token, endereco: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth }); })
        .then(function (j) { if (!j || !j.ok) return false; g = ler(K_AVISO) || {}; g.id = c.id; g.em = Date.now(); gravar(K_AVISO, g); return true; });
    }).catch(function () { return false; });
  }
  function pedirAviso() {   // precisa vir de um toque da pessoa
    var p; try { p = Notification.requestPermission(); } catch (e) {}
    return Promise.resolve(p).then(function () { return ligarAviso(true); }, function () { return false; });
  }
  // Convite: depois do cadastro ou ao abrir o app; no máximo 3 vezes, com 7 dias entre elas. Nunca na viagem.
  function convidarAviso() {
    var g = ler(K_AVISO) || {};
    if (!cadastro() || !temAviso() || Notification.permission !== "default" || (g.vezes || 0) >= 3 || Date.now() - (g.convite || 0) < 7 * DIA) return;
    // só com o mapa livre: com outra janela aberta (convite de parceria, menu, busca, rota), espera ela fechar
    var ocupado = document.hidden || navegando() || telaEl || document.body.classList.contains("modo-rota") || [].some.call(document.querySelectorAll(".nav-opcoes, .chegada-aviso, .menu-fundo, .tela-busca, .fim-fundo, .aj-tela, .rl-tela, .tela-resumo, .sp-tela, .sp-ap"), function (e) { return !e.hidden && getComputedStyle(e).display !== "none"; });
    if (ocupado) { clearTimeout(convidarAviso.t); convidarAviso.t = setTimeout(convidarAviso, 5000); return; }
    g.vezes = (g.vezes || 0) + 1; g.convite = Date.now(); gravar(K_AVISO, g);
    tela('<h2>🔔 Quer ser avisado das mensagens?</h2><p>Quando o Ricardo mandar uma mensagem, o celular avisa e o ícone do Rota Liberada fica marcado, mesmo com o app fechado.</p>' +
      '<p class="fu-mini">O celular vai perguntar: toque em <b>Permitir</b>.</p><p class="fu-erro" id="fuErro" role="alert"></p>' +
      '<button type="button" class="fu-bt" id="fuAvisoSim">Ligar avisos</button><button type="button" class="fu-bt fu-sec op-fechar" id="fuAvisoNao">Agora não</button>');
    $("fuAvisoNao").onclick = fechar;
    $("fuAvisoSim").onclick = function () {
      var b = this; b.disabled = true; b.textContent = "Ligando…";
      pedirAviso().then(function (ok) {
        if ($("fuAvisoSim") !== b) return;
        if (ok || Notification.permission === "denied") { fechar(); return; }
        b.disabled = false; b.textContent = "Ligar avisos"; $("fuErro").textContent = "Não deu para ligar agora. Tente de novo com internet.";
      });
    };
  }
  function linhaAviso() {
    if (!temAviso()) return "";
    if (Notification.permission === "denied") return '<p class="fu-mini">🔕 Os avisos estão bloqueados. Para ligar: configurações do celular › Aplicativos › Rota Liberada (ou Chrome) › Notificações.</p>';
    return Notification.permission === "granted" && (ler(K_AVISO) || {}).em ? '<p class="fu-mini">🔔 Avisos ligados neste celular.</p>'
      : '<button type="button" class="fu-bt fu-sec" id="fuMsgAviso">🔔 Avisar quando chegar mensagem</button>';
  }

  var recarregarMsgs = null;   // chegou mensagem com a conversa aberta: busca de novo
  function telaMensagens(rascunho) {
    var c = cadastro(); if (!c) return;
    var lista = null, erro = "";
    function desenhar() {
      var primeiro = String(c.nome || "").trim().split(/\s+/)[0] || "";
      tela('<h2>💬 Mensagens do Ricardo</h2><p class="fu-mini">Conversa só entre você e o Ricardo, do Rota Liberada.</p>' +
        '<div id="fuMsgLista" style="max-height:48vh;overflow:auto;margin:10px 0;padding:4px 0">' +
        (lista === null ? '<p class="fu-mini">Carregando…</p>' : lista.length ? lista.map(function (x) {
          var eu = x.de === "eu";
          return '<div style="display:flex;justify-content:' + (eu ? "flex-end" : "flex-start") + ';margin:6px 0"><div style="max-width:86%;padding:10px 12px;border-radius:14px;white-space:pre-wrap;word-break:break-word;text-align:left;font-size:16px;background:' + (eu ? "#fff4b8" : "#e8eef6") + ';color:#14202e">' +
            esc(x.txt) + (!eu && /☰ › Treinamento rápido/.test(x.txt) ? '<button type="button" class="fu-bt fu-treino" style="font-size:16px;padding:12px">🎓 Abrir o treinamento</button>' : "") + '<div style="font-size:12px;color:#5d6f82;margin-top:3px">' + (eu ? "Você" : "Ricardo") + " · " + esc(quandoMsg(x.em)) + "</div></div></div>";
        }).join("") : '<p class="fu-mini">Nenhuma mensagem ainda' + (primeiro ? ", " + esc(primeiro) : "") + ". Escreva abaixo para falar com o Ricardo.</p>") + "</div>" +
        '<p class="fu-erro" id="fuErro" role="alert">' + esc(erro) + "</p>" +
        '<textarea id="fuMsgTxt" rows="3" maxlength="1000" placeholder="Escreva sua mensagem…" style="width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:12px;border:1px solid #8fa0b3;border-radius:12px"></textarea>' +
        '<button type="button" class="fu-bt" id="fuMsgEnviar">Enviar</button>' + (window.AssistenteRota ? '<button type="button" class="fu-bt fu-sec" id="fuMsgAssist">💡 Dúvida sobre o app? Resposta na hora</button>' : "") + linhaAviso() +
        '<button type="button" class="fu-bt fu-sec op-fechar" id="fuMsgVoltar">Voltar</button>');
      var l = $("fuMsgLista"); if (l) l.scrollTop = l.scrollHeight;
      $("fuMsgVoltar").onclick = fechar;
      [].forEach.call(telaEl.querySelectorAll(".fu-treino"), function (b) { b.onclick = function () { aviso(); }; });   // convite mandado pelo painel do ADM
      if ($("fuMsgAssist")) $("fuMsgAssist").onclick = function () { var x = $("fuMsgTxt").value; fechar(); window.AssistenteRota.abrir(x); };
      if ($("fuMsgAviso")) $("fuMsgAviso").onclick = function () {
        var b = this; b.disabled = true; b.textContent = "Ligando…";
        pedirAviso().then(function (ok) {
          if ($("fuMsgAviso") !== b) return;
          if (ok || Notification.permission === "denied") { b.insertAdjacentHTML("beforebegin", linhaAviso()); b.remove(); return; }
          b.disabled = false; b.textContent = "🔔 Avisar quando chegar mensagem"; $("fuErro").textContent = "Não deu para ligar os avisos agora. Tente de novo com internet.";
        });
      };
      $("fuMsgEnviar").onclick = function () {
        var t = $("fuMsgTxt"), txt = t.value.trim(); if (!txt) { t.focus(); return; }
        var b = this; b.disabled = true; b.textContent = "Enviando…";
        chamarCad({ acao: "responder", id: c.id, token: c.token, txt: txt }).then(function (j) {
          if (j && j.ok) { lista = j.mensagens || []; erro = ""; var m = ler(K_MSG) || {}; m.tem = true; gravar(K_MSG, m); desenhar(); return; }
          b.disabled = false; b.textContent = "Enviar"; $("fuErro").textContent = (j && j.erro) || "Não deu para enviar. Tente de novo.";
        }).catch(function () { b.disabled = false; b.textContent = "Enviar"; $("fuErro").textContent = "Sem internet. Sua mensagem continua aqui: tente de novo quando tiver sinal."; });
      };
    }
    desenhar();
    if (rascunho && typeof rascunho === "string") $("fuMsgTxt").value = rascunho.slice(0, 1000);   // pergunta que o assistente não soube: já vai escrita
    recarregarMsgs = buscar; buscar();
    function buscar() { chamarCad({ acao: "mensagens", id: c.id, token: c.token }).then(function (j) {
      if (!telaEl || !$("fuMsgLista")) return;
      var rasc = $("fuMsgTxt") ? $("fuMsgTxt").value : "";
      if (j && j.ok) { lista = j.mensagens || []; var m = ler(K_MSG) || {}; msgsLidas = Date.now(); m.novas = 0; m.avisou = ""; m.tem = lista.length > 0 || m.tem; gravar(K_MSG, m); numeroNoIcone(0); atualizarMsgs(); }
      else { lista = []; erro = (j && j.erro) || "Não deu para carregar as mensagens."; }
      desenhar(); if (rasc && $("fuMsgTxt")) $("fuMsgTxt").value = rasc;
    }).catch(function () {
      if (!telaEl || !$("fuMsgLista")) return;
      var rasc = $("fuMsgTxt") ? $("fuMsgTxt").value : "";
      lista = lista || []; erro = "Sem internet: não deu para buscar as mensagens agora."; desenhar(); if (rasc) $("fuMsgTxt").value = rasc;
    }); }
  }

  /* Menu ☰ › Enviar sugestão (01/01/2027): vai pela mesma conversa das Mensagens, marcada como sugestão */
  function telaSugestao() {
    var c = cadastro(); if (!c) { paraMsgs = true; telaCadastro(); return; }
    var nome = String(c.nome || "").trim().split(/\s+/)[0] || "";
    tela('<h2>📝 Enviar sugestão</h2><p>' + (nome ? esc(nome) + ", o" : "O") + ' que deixaria o Rota Liberada melhor para o seu dia a dia? Pode ser uma função nova ou algo para mudar.</p>' +
      '<textarea id="fuSugTxt" rows="5" maxlength="900" aria-label="Sua sugestão" placeholder="Ex.: queria que o app avisasse…" style="width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:12px;border:1px solid #8fa0b3;border-radius:12px;background:#fff;color:#14202e"></textarea>' +
      '<p class="fu-erro" id="fuErro" role="alert"></p><button type="button" class="fu-bt" id="fuSugEnviar">Enviar sugestão</button>' +
      '<button type="button" class="fu-bt fu-sec op-fechar" id="fuSugVoltar">Voltar</button>');
    $("fuSugVoltar").onclick = fechar;
    $("fuSugEnviar").onclick = function () {
      var t = $("fuSugTxt"), txt = t.value.trim(), b = this; if (!txt) { t.focus(); return; }
      b.disabled = true; b.textContent = "Enviando…"; $("fuErro").textContent = "";
      function falhou(m) { if ($("fuSugEnviar") !== b) return; b.disabled = false; b.textContent = "Enviar sugestão"; $("fuErro").textContent = m; }
      chamarCad({ acao: "responder", id: c.id, token: c.token, txt: "📝 SUGESTÃO: " + txt }).then(function (j) {
        if (!j || !j.ok) { falhou((j && j.erro) || "Não deu para enviar. Tente de novo."); return; }
        var m = ler(K_MSG) || {}; m.tem = true; gravar(K_MSG, m);
        if ($("fuSugEnviar") !== b) return;
        tela('<h2>Recebido' + (nome ? ", " + esc(nome) : "") + '!</h2><p>Sua sugestão já está com o Ricardo. Se ele responder, a resposta chega em Mensagens do Ricardo.</p><button type="button" class="fu-bt op-fechar" id="fuSugOk">Fechar</button>');
        $("fuSugOk").onclick = fechar;
      }).catch(function () { falhou("Sem internet. Sua sugestão continua aqui: tente de novo quando tiver sinal."); });
    };
  }

  /* Menu ☰ › Excluir minha conta */
  function telaExcluir() {
    var c = cadastro(), rc = window.RotaConta, pronto = null;
    if (!c && !(rc && rc.temConta())) return;
    tela('<h2>🗑️ Excluir minha conta</h2><p><b>Apaga do servidor, na hora:</b> seu cadastro, as mensagens, as fotos de placas enviadas deste celular e tudo o que você enviou com a conta Google (avaliações, dicas, relatos, avisos e viagem ao vivo).</p>' +
      '<p>Você perde o acesso atual, e isso não pode ser desfeito. Favoritos e configurações deste celular continuam aqui.</p>' + (c ? '<p class="fu-mini">Cadastro: ' + esc(c.nome) + " · " + esc(c.email) + "</p>" : "") +
      '<p class="fu-mini" id="fuGoogle"></p><p class="fu-erro" id="fuErro" role="alert"></p><button type="button" class="fu-bt" id="fuExcluir" style="background:#d32f2f;color:#fff">Excluir minha conta</button>' +
      '<button type="button" class="fu-bt fu-sec op-fechar" id="fuDepois">Voltar</button>');
    $("fuDepois").onclick = fechar;
    function preparar() {
      return (rc ? rc.prepararExclusao() : Promise.reject(new Error("internet"))).then(function (p) {
        pronto = p; if (!$("fuGoogle")) return;
        $("fuGoogle").textContent = !p.google ? "Você não está com a conta Google neste celular. Se já enviou avaliações ou dicas com ela, entre na conta antes de excluir."
          : "Conta Google: " + p.email + (p.confirmar ? ". O Google vai pedir para você confirmar a conta." : "");
      });
    }
    preparar().catch(function () {});
    $("fuExcluir").onclick = function () {
      var b = this; b.disabled = true; b.textContent = "Excluindo…"; $("fuErro").textContent = "";
      // Ordem: Google, fotos de placas, contato das novidades e, por último, o cadastro. Se algo falhar, dá para tocar de novo.
      (pronto ? Promise.resolve() : preparar()).then(function () { return pronto.google ? rc.excluirTudo() : { google: false }; })
        .then(function (g) { return apagarDoAparelho().then(function () { return g; }); })
        .then(function (g) {
          if (!c) return g;
          return chamarCad({ acao: "excluir", id: c.id, token: c.token }).then(function (j) {
            if (j && (j.ok || /não encontrado/i.test(j.erro || ""))) return g;
            throw { aviso: (j && j.erro) || "Não deu agora. Tente de novo." };
          });
        }).then(function (g) {
          gravar(K_CAD, null); gravar(K_PING, null); gravar(K_MSG, null);
          tela('<div class="fu-selo">✅</div><h2>Conta excluída</h2><p>Seus dados foram apagados do servidor.</p>' +
            (g.outroApp ? '<p class="fu-mini">O seu login do Google continua valendo no app Controle Financeiro Top.</p>' : "") + '<button type="button" class="fu-bt" id="fuOk">OK</button>', true);
          $("fuOk").onclick = function () { fechar(); verificar(); };
        }).catch(function (e) {
          var k = String((e && e.code) || ""); b.disabled = false; b.textContent = "Excluir minha conta"; if (!$("fuErro")) return;
          $("fuErro").textContent = (e && e.aviso) || (/popup|cancelled/.test(k) ? "Falta confirmar a conta Google. Toque de novo e escolha a sua conta."
            : /mismatch/.test(k) ? "Você escolheu outra conta Google. Escolha a mesma do app." : /permission/.test(k) ? "Não deu para apagar tudo agora. Tente mais tarde ou escreva para contato@topvtrine.com."
            : "Não deu para terminar. Confira a internet e toque de novo.");
        });
    };
  }
  // Fotos de placas e contato das novidades: ficam ligados ao código sorteado deste celular, não ao nome
  function apagarDoAparelho() {
    var id = ""; try { id = localStorage.getItem("rotaCaminhaoSP.aparelho") || ""; } catch (e) {}
    if (!/^[a-z0-9]{16,40}$/.test(id)) return Promise.resolve();
    function pedir(url, semCadastro) {
      return fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ acao: "apagar", id: id }) }).then(function (r) {
        if (r.ok || (semCadastro && (r.status === 400 || r.status === 404))) return;   // não havia contato guardado: nada a apagar
        throw { aviso: r.status === 429 ? "Muitos pedidos seguidos. Espere 1 minuto e toque de novo." : "Não deu para apagar tudo agora. Tente de novo." };
      });
    }
    return Promise.all([pedir("https://gps.topvtrine.com/placas-api.php"), pedir("https://gps.topvtrine.com/app.php", true)]).then(function () {
      ["rotaCaminhaoSP.placasFila", "rotaCaminhaoSP.cadastro"].forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
    });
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
    b.textContent = planoSemFim() ? PLANOS_SEM_FIM[planoSemFim()] : obrigatorio() && cadastro() && antesDoLancamento() ? "✅ Grátis até o lançamento" : plural(diasRestantes()) + " de teste";
    var menu = $("secFundador");
    if (menu) {
      var f = ler(K_FUND);
      menu.hidden = true;   // fundadores encerrados (18/12/2026): o Ricardo decide os vitalícios pelo ADM
      menu.querySelector(".mi-texto").innerHTML = f ? "Fundador nº " + esc(f.numero) + "<small>Acesso vitalício e gratuito</small>"
        : ler(K_ESPERA) ? "Lista de espera<small>Você já está na lista</small>"
        : "Quero ser fundador<small>Acesso vitalício e gratuito</small>";
    }
    var xc = $("secExcluirConta"); if (xc) xc.hidden = !cadastro() && !(window.RotaConta && window.RotaConta.temConta());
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
    var mi = document.createElement("button"); mi.type = "button"; mi.className = "menu-item"; mi.id = "secMensagens";
    mi.innerHTML = '<span class="mi-icone" aria-hidden="true">💬</span><span class="mi-texto"></span>';
    mi.onclick = function () { var m = $("menuFundo"); if (m) m.hidden = true; if (cadastro()) telaMensagens(); else { paraMsgs = true; telaCadastro(); } };
    corpo.appendChild(mi);
    var sg = document.createElement("button"); sg.type = "button"; sg.className = "menu-item"; sg.id = "btnSugestao";
    sg.innerHTML = '<span class="mi-icone" aria-hidden="true">📝</span><span class="mi-texto">Enviar sugestão<small>Ajude a melhorar o app</small></span>';
    sg.onclick = function () { var m = $("menuFundo"); if (m) m.hidden = true; telaSugestao(); };
    corpo.appendChild(sg);
    var tr = document.createElement("button"); tr.type = "button"; tr.className = "menu-item"; tr.id = "btnTreino";
    tr.innerHTML = '<span class="mi-icone" aria-hidden="true">🎓</span><span class="mi-texto">Treinamento rápido<small>O principal do app em 4 passos</small></span>';
    tr.onclick = function () { var m = $("menuFundo"); if (m) m.hidden = true; aviso(); };
    corpo.appendChild(tr);
    var x = document.createElement("button"); x.type = "button"; x.className = "menu-item"; x.id = "secExcluirConta";
    x.innerHTML = '<span class="mi-icone" aria-hidden="true">🗑️</span><span class="mi-texto">Excluir minha conta<small>Apaga do servidor tudo o que é seu</small></span>';
    x.onclick = function () { var m = $("menuFundo"); if (m) m.hidden = true; telaExcluir(); };
    corpo.appendChild(x);
  }

  function navegando() { return document.body.classList.contains("navegando"); }
  // Confere se pode usar. Nunca interrompe uma viagem em andamento.
  function verificar() {
    if (navegando()) return true;
    var e = estado();
    if (e === "bloqueado") { var c = ler(K_CONTA); if (!(c && c.bloqueado)) bloqueado(); return false; }   // conta Google bloqueada: a tela é do conta.js
    if (e === "cadastro") { if (!$("fuCadastrar") || paraMsgs) { paraMsgs = false; telaCadastro(); } return false; }
    if (e === "segurado") { if (!$("fuDeNovo")) telaSegurado(); return false; }
    if (e === "fim" && !semInternetHoje && !cobranca()) { if (!$("fuEnviar")) formulario(true); return false; }
    if (telaEl && telaEl.classList.contains("fu-cheia")) fechar(); else atualizarSelo();
    return true;
  }

  // Tocou no aviso da mensagem: vai direto para a conversa (na viagem, não cobre o mapa)
  function abrirConversa() { if (cadastro() && !navegando() && verificar()) telaMensagens(); }
  if ("serviceWorker" in navigator) navigator.serviceWorker.addEventListener("message", function (e) {
    var t = e.data && e.data.rota;
    if (t === "abrirMensagens") abrirConversa();
    else if (t === "mensagemNova") { if ($("fuMsgLista") && recarregarMsgs && !document.hidden) recarregarMsgs(); else ping(false, true); }
  });
  function iniciar() {
    porMenu(); atualizarSelo(); conferirChave(); atualizarMsgs();
    if ($("btnMenu")) $("btnMenu").addEventListener("click", function () { conferirMsgs(5000); });
    // Configuração do ADM (liga/desliga, texto, lançamento): a guardada vale até chegar a nova
    abriu();
    if (cadastro()) conferirMsgs(0); else if (ler(K_ABRIU)) chamarCad({ acao: "config" }, 8000).then(function () { servidorFora = false; verificar(); }, foraDoAr);
    if (verificar() && estado() === "teste") {
      // O aviso aparece na entrada, no máximo uma vez por dia
      var hoje = new Date().toDateString();
      // boas-vindas: só uma vez (o aviso diário dos fundadores foi desligado em 18/12/2026)
      if (!ler(K_BOAS)) aviso();
    }
    if (location.hash === "#mensagens") { try { history.replaceState(history.state, "", location.pathname + location.search); } catch (e) {} abrirConversa(); }
    ligarAviso(); setTimeout(convidarAviso, 6000);
  }
  window.Fundadores = {
    liberado: liberado, estado: estado, diasRestantes: diasRestantes, verificar: verificar, atualizar: atualizarSelo,
    cadastro: cadastro, viagem: function () { ping(true); }, mensagens: function (txt) { if (cadastro()) telaMensagens(txt); else { paraMsgs = true; telaCadastro(); } }, quem: function () { var c = cadastro(); return c ? c.id : aparelho(); },
    /* Para quem usa o app sem conta: mesma situação que o conta.js informa (planos e trânsito) */
    situacao: function () {
      var e = estado();
      if (e === "fundador" || e === "chave") return { estado: "parceiro", bloqueado: false, fim: 0, semConta: true };
      if (e === "teste") return { estado: "teste", bloqueado: false, fim: fimDoTeste(), semConta: true };
      if (cobranca() && (e === "fim" || e === "espera")) return { estado: "vencido", bloqueado: false, fim: fimDoTeste(), semConta: true };
      if (e === "cadastro" || e === "segurado") return { estado: "teste", bloqueado: true, fim: 0, semConta: true };
      return null;
    }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") { verificar(); conferirMsgs(60000); } });
})();
