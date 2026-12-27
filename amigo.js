/* Amigo Caminhoneiro – avisos de estrada com um toque (26/12/2026)
   Mandar: com o caminhão parado, 🤝 e o tipo do aviso; o lugar vai sozinho. Tocou andando: o app guarda o lugar e pergunta quando parar.
   Receber: só fala o que está na rota, no mesmo sentido. Depois de passar, pergunta "Ainda está lá?".
   Pedir ajuda (pneu, pane…): os outros veem só a região (~2 km), por causa de roubo de carga; o ponto exato, o primeiro nome e
   o WhatsApp (se a pessoa marcar) vão só para quem ela aceitar. Tudo com o caminhão parado.
   Só ALERTA: nunca muda a rota nem vira restrição (restrição só com fonte oficial).
   Central: gps.topvtrine.com/avisos-api.php. Nenhum motorista vê quem mandou.
   🚩 Denunciar (27/12/2026): some só neste celular e vira mensagem para o Ricardo, que tira do ar e bloqueia no painel. */
(function () {
  "use strict";
  var RL = window.RL, X = window.RLExtras; if (!RL || !X || !window.L) return;
  var API = "https://gps.topvtrine.com/avisos-api.php", K = "rotaCaminhaoSP.avisosAmigo", el = RL.el, esc = RL.escapar, nav = RL.nav, estado = RL.estado;
  var TIPOS = {
    acidente: { i: "🚨", nome: "Acidente", voz: "acidente", ainda: "O acidente ainda está lá?" },
    fechada: { i: "⛔", nome: "Pista fechada", voz: "pista fechada", ainda: "A pista ainda está fechada?" },
    obra: { i: "🚧", nome: "Obra ou buraco", voz: "obra ou buraco na pista", ainda: "A obra ou o buraco ainda está lá?" },
    alagamento: { i: "🌊", nome: "Alagamento", voz: "alagamento", ainda: "O alagamento ainda está lá?" },
    transito: { i: "🐢", nome: "Trânsito parado", voz: "trânsito parado", ainda: "O trânsito ainda está parado?" }
  };
  var AJUDAS = {
    pneu: { i: "🛞", nome: "Pneu furado", voz: "pneu furado" }, mecanica: { i: "🔧", nome: "Quebrou", voz: "caminhão quebrado" }, bateria: { i: "🔋", nome: "Bateria", voz: "problema na bateria" },
    combustivel: { i: "⛽", nome: "Acabou o combustível", voz: "sem combustível" }, outro: { i: "🤝", nome: "Outra ajuda", voz: "precisa de ajuda" }
  };
  var ajudas = [], jaDisse = {};
  var KD = "rotaCaminhaoSP.amigoDenunciados", denunciados = RL.lerJsonLocal(KD, []) || [];
  function escondido(id) { return denunciados.indexOf(id) >= 0; }
  var LONGE = 5000, PERTO = 600, LADO = 40, GUARDA = 30 * 60000;
  var ligado = RL.ler(K) !== "nao", lista = [], ultimo = 0, pedindo = false, guardado = null, paradoDesde = 0, est = null;

  // onde estou: a posição do app ou, sem ela, a última que esta tela pediu (vale 10 minutos)
  var achei = null, emCurso = null;
  function lugar() { return RL.posicao() || (achei && Date.now() - achei.em < 600000 ? achei : null); }

  /* ---------- Central ---------- */
  function quem() {
    var c = window.Fundadores && window.Fundadores.cadastro && window.Fundadores.cadastro();
    if (c) return { id: c.id, token: c.token };
    var s = RL.lerJsonLocal("chaveAcesso:rota", null);
    return s && s.token ? { chave: s.token } : null;
  }
  function chamar(corpo) {
    var c = window.AbortController ? new AbortController() : null, r = setTimeout(function () { if (c) c.abort(); }, 10000), q = quem() || {};
    Object.keys(q).forEach(function (k) { corpo[k] = q[k]; });
    return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(corpo), cache: "no-store", signal: c ? c.signal : undefined })
      .then(function (x) { return x.json(); }).then(function (j) { clearTimeout(r); if (!j.ok) { var e = new Error(j.erro || ""); e.nosso = !!j.erro; throw e; } return j; },
        function (e) { clearTimeout(r); throw e; });
  }
  function frase(e) { return e && e.nosso ? e.message : "Sem internet agora. O aviso não foi enviado."; }
  // o relógio do celular pode estar errado: vale o da central
  function receber(a, agora) { var dif = Date.now() - agora * 1000; return { id: a.id, tipo: a.tipo, lat: +a.lat, lon: +a.lon, rumo: a.rumo, em: a.em * 1000 + dif, ate: a.ate * 1000 + dif, sim: +a.sim || 0, meu: !!a.meu, votei: !!a.votei }; }
  function valendo() { var t = Date.now(); return ligado ? lista.filter(function (a) { return a.ate > t; }) : []; }
  function atualizar(jaJa) {
    if (pedindo && jaJa) return emCurso.then(function () { return atualizar(true); });   // já há uma consulta no ar: espera e pergunta de novo
    if ((!ligado && !minhaAjuda()) || pedindo || (document.hidden && !nav.ativo) || (!jaJa && Date.now() - ultimo < (minhaAjuda() || ajudas.some(function (a) { return a.ofereci; }) ? 30000 : nav.ativo ? 90000 : 300000))) return Promise.resolve();
    ultimo = Date.now(); pedindo = true;
    var p = lugar(), corpo = { acao: "ver" };
    if (p) { corpo.lat = +((Math.floor(p.lat / .02) + .5) * .02).toFixed(3); corpo.lon = +((Math.floor(p.lon / .02) + .5) * .02).toFixed(3); }   // só a região, para saber o que está perto
    return emCurso = chamar(corpo).then(function (j) {
      ajudas = (Array.isArray(j.ajudas) ? j.ajudas : []).filter(function (a) { return AJUDAS[a.tipo] && !escondido(a.id) && isFinite(a.lat) && isFinite(a.lon); }).map(function (a) { var dif = Date.now() - j.agora * 1000; a.em = a.em * 1000 + dif; a.ate = a.ate * 1000 + dif; if (a.ofertas) a.ofertas = a.ofertas.filter(function (o) { return !escondido(o.id); }); return a; });
      lista = (Array.isArray(j.avisos) ? j.avisos : []).filter(function (a) { return TIPOS[a.tipo] && !escondido(a.id) && isFinite(a.lat) && isFinite(a.lon); }).map(function (a) { return receber(a, j.agora); });
      novidades();
    }, function () {}).then(function () { pedindo = false; desenhar(); });
  }

  function minhaAjuda() { return ajudas.filter(function (a) { return a.meu && a.ate > Date.now(); })[0] || null; }

  /* ---------- Visual ---------- */
  var css = document.createElement("style");
  css.textContent = ".am-pino{width:38px;height:38px;border-radius:12px;background:#fff;border:3px solid #6a1b9a;display:flex;align-items:center;justify-content:center;font-size:20px;box-shadow:0 2px 8px rgba(0,0,0,.35)}" +
    ".btn-amigo-nav{display:none}" +
    "body.navegando .btn-amigo-nav{position:absolute;z-index:1000;left:calc(max(12px,env(safe-area-inset-left,0px)) + 6px);bottom:calc(var(--nb) + 12px + 70px + 8px + 66px);width:58px;height:58px;padding:0;border-radius:50%;" +
    "border:3px solid #6a1b9a;background:var(--papel);color:var(--asfalto);display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;box-shadow:var(--sombra);font-family:var(--f-titulo);line-height:1}" +
    ".btn-amigo-nav span{font-size:22px}.btn-amigo-nav small{font-size:9.5px;font-weight:700;margin-top:2px}" +
    ".am-tipos{display:grid;gap:8px;margin:10px 0}.am-tipos button{display:flex;align-items:center;gap:12px;text-align:left;font-size:19px;min-height:60px;padding:8px 16px}.am-tipos button span{font-size:28px;line-height:1}" +
    ".am-lista{list-style:none;margin:6px 0 12px;padding:0}.am-lista li{display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--linha);font-size:15px;line-height:1.35}.am-lista li>span{font-size:24px}.am-lista li>div{flex:1}.am-lista button{min-height:44px;font-size:14px;padding:6px 10px}" +
    ".am-pino.sos{border-color:#c62828;background:#c62828;color:#fff;font-size:15px;font-weight:900}.am-sos{width:100%;font-size:19px;min-height:60px;margin:0 0 12px}.am-cartao{border:2px solid #c62828;border-radius:14px;padding:12px;margin:0 0 12px}.am-cartao p{margin:0 0 8px}.am-cartao .x-btn{width:100%;margin:4px 0}" +
    ".am-cartao a.x-btn{display:flex;align-items:center;justify-content:center;box-sizing:border-box;text-decoration:none}.am-dois{display:flex;gap:8px}.am-denuncia{border:0;background:none;color:var(--suave);font:inherit;font-size:14px;text-decoration:underline;min-height:44px;padding:6px 8px;cursor:pointer}" +
    ".nav-amigo{background:#6a1b9a!important;color:#fff!important}" +
    ".am-pergunta button{color:#fff}.am-sim{background:#c8102e}.am-nao{background:#1f7a3d}.am-chk{display:flex;gap:10px;align-items:center;font-size:16px;margin:8px 0;min-height:44px}.am-chk input{width:24px;height:24px}";
  document.head.appendChild(css);
  var camada = L.layerGroup().addTo(RL.mapa);
  function ha(t) { var m = Math.max(0, Math.round((Date.now() - t) / 60000)); return m < 1 ? "agora mesmo" : m < 60 ? "há " + m + " min" : "há " + Math.round(m / 60) + " h"; }
  function conta(a) { return a.meu ? "Seu aviso" : a.sim ? "confirmado por mais " + a.sim : "avisado por um amigo caminhoneiro"; }
  function desenhar() {
    camada.clearLayers(); desenharAjudas();
    valendo().forEach(function (a) {
      L.marker([a.lat, a.lon], { keyboard: false, zIndexOffset: 300, icon: L.divIcon({ className: "", iconSize: [38, 38], iconAnchor: [19, 19], html: '<div class="am-pino">' + TIPOS[a.tipo].i + "</div>" }) })
        .on("click", function () { RL.avisoRapido(TIPOS[a.tipo].i + " " + TIPOS[a.tipo].nome + " · " + ha(a.em) + " · " + conta(a)); }).addTo(camada);
    });
  }

  // com o caminhão andando o app limpa os avisos comuns a cada posição; os que começam com ✅ ficam
  function dizer(t) {
    t = "✅ " + t; RL.mostrarAlertaNav(t, "info");
    setTimeout(function () { if (el("navAlerta").textContent === t) RL.mostrarAlertaNav(""); }, 6000);
  }

  function desenharAjudas() {
    ajudas.forEach(function (a) {
      if (a.ate < Date.now() || (!ligado && !a.meu)) return;
      if (!a.meu && !a.aceito) L.circle([a.lat, a.lon], { radius: 1500, color: "#c62828", weight: 2, fillOpacity: .12, interactive: false }).addTo(camada);
      L.marker([a.lat, a.lon], { keyboard: false, zIndexOffset: 400, icon: L.divIcon({ className: "", iconSize: [38, 38], iconAnchor: [19, 19], html: '<div class="am-pino sos">SOS</div>' }) })
        .on("click", function () { if (X.parado()) abrir(); else RL.avisoRapido("🆘 " + AJUDAS[a.tipo].nome + " nesta região."); }).addTo(camada);
    });
  }

  /* ---------- Pedir e oferecer ajuda ---------- */
  function avisar(t) { RL.falar(t, "aviso"); RL.vibrar([200, 100, 200]); if (nav.ativo) dizer(t); else RL.avisoRapido("🤝 " + t); }
  // o que mudou desde a última vez: alguém ofereceu ajuda, ou aceitaram a minha
  function novidades() {
    var mudou = false;
    ajudas.forEach(function (a) {
      if (a.meu) (a.ofertas || []).forEach(function (o) { if (!o.ok && !jaDisse[o.id]) { jaDisse[o.id] = mudou = true; avisar(o.nome + " quer ajudar você."); } });
      if (a.aceito && !jaDisse["ok" + a.id]) { jaDisse["ok" + a.id] = mudou = true; avisar(a.nome + " aceitou a sua ajuda."); }
    });
    var t = el("telaAmigo"); if (mudou && X.parado()) abrir(); else if (t && !t.hidden && t.querySelector(".am-cartao")) abrir();
  }
  function agir(corpo, b) {
    if (b) b.disabled = true;
    return chamar(corpo).then(function (j) {
      // a tela muda já com a resposta; a lista completa vem em seguida
      ajudas = ajudas.map(function (a) { return a.id === corpo.ajuda ? Object.assign({}, j.ajuda, { em: a.em, ate: corpo.acao === "encerrar" ? 0 : a.ate }) : a; }).filter(function (a) { return a.ate; });
      desenhar(); abrir(); atualizar(true);
    }, function (e) { if (b) b.disabled = false; if (el("amMsg")) el("amMsg").textContent = "⚠️ " + (e && e.nosso ? e.message : "Sem internet agora. Tente de novo."); });
  }
  function zapDe(tel) { var n = String(tel || "").replace(/\D/g, ""); return n.length === 10 || n.length === 11 ? "https://wa.me/55" + n : ""; }
  function htmlMinha(m) {
    var of = m.ofertas || [], A = AJUDAS[m.tipo];
    return '<div class="am-cartao"><p><b>🆘 Você pediu ajuda: ' + A.i + " " + A.nome + "</b><br>" + ha(m.em) + ". Os outros veem só a região.</p>" +
      (of.length ? of.map(function (o) {
        return o.ok ? "<p>✅ <b>" + esc(o.nome) + "</b> recebeu o seu lugar exato e pode ir até você.</p>" + DENUNCIAR(o.id)
          : "<p><b>" + esc(o.nome) + "</b>, a uns " + (+o.km || 1) + ' km, quer ajudar.</p><div class="am-dois"><button type="button" class="x-btn verde" data-aj="aceitar" data-of="' + esc(o.id) + '">Aceitar</button><button type="button" class="x-btn" data-aj="recusar" data-of="' + esc(o.id) + '">Recusar</button></div>' + DENUNCIAR(o.id);
      }).join("") : "<p>Ninguém respondeu ainda. Deixe o app aberto para ouvir quando alguém responder.</p>") +
      '<button type="button" class="x-btn" data-aj="encerrar">Já resolvi, tirar o pedido</button></div>';
  }
  function htmlOutras() {
    var p = lugar();
    return ajudas.filter(function (a) { return !a.meu && a.ate > Date.now(); }).map(function (a) {
      var A = AJUDAS[a.tipo], z = a.aceito && zapDe(a.tel), onde = p ? " a " + (a.aceito ? "" : "uns ") + dist(RL.metrosEntre(p, a)) : "";
      return '<div class="am-cartao" data-id="' + esc(a.id) + '"><p><b>🆘 ' + (a.aceito ? esc(a.nome) : "Um motorista") + " precisa de ajuda" + onde + "</b><br>" + A.i + " " + A.nome + " · " + ha(a.em) + "</p>" +
        (a.aceito ? '<button type="button" class="x-btn verde" data-ir="1">📍 Ir até lá</button>' + (z ? '<a class="x-btn" target="_blank" rel="noopener" href="' + z + '">💬 Falar no WhatsApp</a>' : "") + '<button type="button" class="x-btn" data-aj="desistir">Não vou mais</button>'
          : a.ofereci ? '<p>⏳ Esperando a pessoa aceitar.</p><button type="button" class="x-btn" data-aj="desistir">Não vou mais</button>'
            : '<button type="button" class="x-btn verde" data-aj="oferecer">Quero ajudar</button><p class="nota" style="margin:0">Ela vê o seu primeiro nome e a distância. Se aceitar, você recebe o lugar exato.</p>') + DENUNCIAR(a.id) + "</div>";
    }).join("");
  }
  /* ---------- Denunciar ---------- */
  var MOTIVOS = { falso: "É mentira ou não existe", crime: "Golpe, assalto ou suspeita de crime", ofensa: "Ofensa, assédio ou nome impróprio", outro: "Outro problema" };
  function DENUNCIAR(id) { return '<button type="button" class="am-denuncia" data-den="' + esc(id) + '">🚩 Denunciar</button>'; }
  // o que foi denunciado: aviso, pedido de ajuda ou alguém que ofereceu ajuda no meu pedido
  function achar(id) {
    var a = lista.filter(function (x) { return x.id === id; })[0]; if (a) return { nome: "aviso " + TIPOS[a.tipo].nome, a: a };
    a = ajudas.filter(function (x) { return x.id === id; })[0]; if (a) return { nome: "pedido de ajuda " + AJUDAS[a.tipo].nome + (a.nome ? " de " + a.nome : ""), a: a, sair: a.ofereci ? { acao: "desistir", ajuda: id } : null };
    var m = minhaAjuda(), o = m && (m.ofertas || []).filter(function (x) { return x.id === id; })[0];
    return o ? { nome: "oferta de ajuda de " + o.nome, a: m, sair: { acao: "recusar", ajuda: m.id, oferta: id } } : null;
  }
  function telaDenunciar(id) {
    var d = achar(id); if (!d) { abrir(); return; }
    var t = X.janela("telaDenunciar", "🚩 Denunciar", "<p><b>" + esc(d.nome.charAt(0).toUpperCase() + d.nome.slice(1)) + '</b></p><p>Qual é o problema?</p><div class="am-tipos">' +
      Object.keys(MOTIVOS).map(function (k) { return '<button type="button" class="x-btn" data-m="' + k + '">' + MOTIVOS[k] + "</button>"; }).join("") + "</div>" +
      '<p id="amMsgD" class="nota" role="status"></p><p class="nota">Some para você na hora. O responsável pelo app confere e pode bloquear quem fez. A outra pessoa não fica sabendo quem denunciou.</p><p class="x-aviso amarelo">Está em perigo? Ligue <a href="tel:190">190</a>.</p>');
    [].forEach.call(t.querySelectorAll("[data-m]"), function (b) {
      b.onclick = function () {
        var bs = t.querySelectorAll("[data-m]"), c = window.Fundadores && window.Fundadores.cadastro && window.Fundadores.cadastro();
        var txt = "🚩 Denúncia no Amigo Caminhoneiro: " + d.nome + ". Motivo: " + MOTIVOS[b.dataset.m] + ". Feito em " + new Date(d.a.em).toLocaleString("pt-BR") + ", perto de " + d.a.lat.toFixed(2) + ", " + d.a.lon.toFixed(2) + ". Código " + id + ".";
        function pronto(x) {
          denunciados.push(id); denunciados = denunciados.slice(-200); RL.gravar(KD, JSON.stringify(denunciados));
          lista = lista.filter(function (a) { return a.id !== id; }); ajudas = ajudas.filter(function (a) { return a.id !== id; });
          ajudas.forEach(function (a) { if (a.ofertas) a.ofertas = a.ofertas.filter(function (o) { return o.id !== id; }); });
          if (est && pergId === id) fecharPerg();
          desenhar(); t.hidden = true; abrir(); if (x) RL.avisoRapido(x);
          if (d.sair) chamar(d.sair).then(function () { atualizar(true); }, function () { atualizar(true); });
        }
        if (!c) { location.href = "mailto:contato@topvtrine.com?subject=" + encodeURIComponent("Denúncia no Amigo Caminhoneiro") + "&body=" + encodeURIComponent(txt); pronto("Envie o e-mail que abriu para completar a denúncia."); return; }
        [].forEach.call(bs, function (x) { x.disabled = true; }); el("amMsgD").textContent = "Enviando…";
        var corte = window.AbortController ? new AbortController() : null, r = setTimeout(function () { if (corte) corte.abort(); }, 10000);
        fetch("https://gps.topvtrine.com/cadastro-api.php", { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify({ acao: "responder", id: c.id, token: c.token, txt: txt }), cache: "no-store", signal: corte ? corte.signal : undefined })
          .then(function (x) { return x.json(); }).then(function (j) { clearTimeout(r); if (!j.ok) throw { nosso: j.erro }; pronto("🚩 Denúncia enviada. Obrigado por avisar."); })
          .catch(function (e) { clearTimeout(r); [].forEach.call(bs, function (x) { x.disabled = false; }); el("amMsgD").textContent = "⚠️ " + (e && e.nosso ? e.nosso : "Sem internet agora. A denúncia não foi enviada: tente de novo."); });
      };
    });
  }
  function ligarAjudas(t) {
    [].forEach.call(t.querySelectorAll("[data-den]"), function (b) {
      b.onclick = function () { if (!X.parado()) { RL.avisoRapido("🚚 Pare o caminhão em local seguro para fazer isso."); return; } t.hidden = true; telaDenunciar(b.dataset.den); };
    });
    [].forEach.call(t.querySelectorAll("[data-aj]"), function (b) {
      b.onclick = function () {
        var c = b.closest(".am-cartao"), m = minhaAjuda(), id = c.dataset.id || (m && m.id), corpo = { acao: b.dataset.aj, ajuda: id }, p = lugar();
        if (corpo.acao !== "encerrar" && !X.parado()) { RL.avisoRapido("🚚 Pare o caminhão em local seguro para fazer isso."); return; }
        if (b.dataset.of) corpo.oferta = b.dataset.of;
        if (corpo.acao === "oferecer") { if (!p) { el("amMsg").textContent = "⚠️ Ligue o GPS para oferecer ajuda."; return; } corpo.lat = p.lat; corpo.lon = p.lon; }
        agir(corpo, b);
      };
    });
    [].forEach.call(t.querySelectorAll("[data-ir]"), function (b) {
      b.onclick = function () { var id = b.closest(".am-cartao").dataset.id, a = ajudas.filter(function (x) { return x.id === id; })[0]; t.hidden = true; if (a) RL.irParaPosto({ lat: a.lat, lon: a.lon, nome: "Ajuda: " + a.nome }); };
    });
    if (el("amPedir")) el("amPedir").onclick = function () { t.hidden = true; telaPedir(); };
  }
  function telaPedir(tipo) {
    var t = X.janela("telaPedirAjuda", "🆘 Pedir ajuda", tipo
      ? "<p><b>" + AJUDAS[tipo].i + " " + AJUDAS[tipo].nome + "</b></p><p>Os motoristas a até 60 km veem que alguém precisa de ajuda e <b>só a região</b>, nunca o ponto exato. Quando alguém quiser ajudar, você vê o primeiro nome e decide se aceita. <b>Só quem você aceitar recebe o lugar exato</b> e o seu primeiro nome.</p>" +
        '<label class="am-chk"><input type="checkbox" id="amZap"> Passar também o meu WhatsApp para quem eu aceitar</label>' +
        '<p id="amMsgP" class="nota" role="status"></p><button type="button" class="x-btn vermelho am-sos" id="amPedirJa">Pedir ajuda agora</button>'
      : '<p>O que aconteceu?</p><div class="am-tipos">' + Object.keys(AJUDAS).map(function (k) { return '<button type="button" class="x-btn" data-q="' + k + '"><span aria-hidden="true">' + AJUDAS[k].i + "</span>" + AJUDAS[k].nome + "</button>"; }).join("") + "</div>" +
        '<p class="x-aviso amarelo">Perigo, assalto ou alguém ferido? Ligue <a href="tel:190">190</a> ou <a href="tel:193">193</a>. Aqui quem responde são outros motoristas, e pode não haver ninguém perto.</p>');
    [].forEach.call(t.querySelectorAll("[data-q]"), function (b) { b.onclick = function () { telaPedir(b.dataset.q); }; });
    var j = el("amPedirJa"); if (!tipo || !j) return;
    j.onclick = function () {
      if (!X.parado()) { RL.avisoRapido("🚚 Pare o caminhão em local seguro para fazer isso."); return; }
      var msg = el("amMsgP"), zap = el("amZap").checked; j.disabled = true; msg.textContent = "Procurando onde você está…";
      function falhou(x) { j.disabled = false; msg.textContent = "⚠️ " + x; }
      ondeEstou(function (l) {
        msg.textContent = "Enviando…";
        chamar({ acao: "pedirAjuda", tipo: tipo, lat: +l.lat.toFixed(5), lon: +l.lon.toFixed(5), zap: zap }).then(function (j) { t.hidden = true; ajudas.push(Object.assign({}, j.ajuda, { em: Date.now(), ate: Date.now() + (j.ajuda.ate - j.ajuda.em) * 1000 })); desenhar(); abrir(); atualizar(true); }, function (e) { falhou(e && e.nosso ? e.message : "Sem internet agora. O pedido não foi enviado."); });
      }, falhou);
    };
  }

  /* ---------- Mandar ---------- */
  var bt = document.createElement("button"); bt.type = "button"; bt.id = "btnAmigoNav"; bt.className = "btn-amigo-nav"; bt.setAttribute("aria-label", "Amigo Caminhoneiro: avisar os outros motoristas");
  bt.innerHTML = '<span aria-hidden="true">🤝</span><small>Avisar</small>';
  el("btnMarcar").parentNode.appendChild(bt);
  function rumoAgora() { var g = RL.giro; return g.rumoMovT && Date.now() - g.rumoMovT < 10 * 60000 ? Math.round(g.rumoMov) : null; }
  function aqui() { var p = RL.posicao(); return p ? { lat: p.lat, lon: p.lon, rumo: nav.ativo ? rumoAgora() : null, em: Date.now() } : null; }
  bt.addEventListener("click", function () {
    if (!X.parado()) {   // andando: nenhum menu na tela, só guarda o lugar
      guardado = aqui(); if (!guardado) return;
      dizer("Lugar guardado. Quando você parar, eu pergunto o que era."); RL.falar("Lugar guardado. Quando parar, eu pergunto o que era.", "aviso"); RL.vibrar(120);
      return;
    }
    abrir();
  });
  function abrir() {
    if (guardado && Date.now() - guardado.em > GUARDA) guardado = null;
    var g = guardado, perto = proximos(), pode = !!quem();
    var minha = minhaAjuda();
    var t = X.janela("telaAmigo", "🤝 Amigo Caminhoneiro",
      (minha ? htmlMinha(minha) : "") + (g ? "" : htmlOutras()) + (pode && !minha && !g ? '<button type="button" class="x-btn vermelho am-sos" id="amPedir">🆘 Pedir ajuda: pneu, pane, bateria…</button>' : "") +
      (pode ? "<p><b>" + (g ? "O que você viu " + (ha(g.em) === "agora mesmo" ? "agora há pouco" : ha(g.em)) + "?" : "O que tem aí na pista?") + "</b> Um toque avisa quem vai passar" + (g ? " por aquele ponto" : "") + ".</p>" +
        '<div class="am-tipos">' + Object.keys(TIPOS).map(function (k) { return '<button type="button" class="x-btn" data-tipo="' + k + '"><span aria-hidden="true">' + TIPOS[k].i + "</span>" + TIPOS[k].nome + "</button>"; }).join("") + "</div>" +
        (g ? '<button type="button" class="btn-pequeno" id="amEsquecer">Não era nada, esquecer</button>' : "")
        : '<p class="x-aviso amarelo">Para mandar avisos e pedir ajuda, faça antes o cadastro no app. Receber avisos não precisa.</p>') +
      '<p id="amMsg" class="nota" role="status"></p>' +
      (perto.length ? '<p class="x-rot">Avisos perto de você</p><ul class="am-lista">' + perto.map(function (p) {
        var a = p.a, b = a.meu ? '<button type="button" class="x-btn" data-tirar="' + esc(a.id) + '">Tirar</button>' : DENUNCIAR(a.id);
        return "<li><span aria-hidden=\"true\">" + TIPOS[a.tipo].i + "</span><div><b>" + TIPOS[a.tipo].nome + "</b> a " + dist(p.m) + "<br>" + ha(a.em) + " · " + conta(a) + "</div>" + b + "</li>";
      }).join("") + "</ul>" : "") +
      '<label class="am-chk"><input type="checkbox" id="amLigado"' + (ligado ? " checked" : "") + "> Receber avisos e pedidos de ajuda</label>" +
      '<p class="nota">Os outros motoristas não veem quem mandou. O aviso some sozinho. Ele só alerta: não muda a sua rota. Ao avisar ou pedir ajuda, você aceita as <a href="privacidade.html#comentarios">regras de uso</a>.</p>');
    ligarAjudas(t);
    el("amLigado").onchange = function () { ligado = this.checked; RL.gravar(K, ligado ? "sim" : "nao"); if (!ligado) zerar(); desenhar(); atualizar(true); };
    if (el("amEsquecer")) el("amEsquecer").onclick = function () { guardado = null; t.hidden = true; };
    [].forEach.call(t.querySelectorAll("[data-tipo]"), function (b) { b.onclick = function () { mandar(b.dataset.tipo, t); }; });
    [].forEach.call(t.querySelectorAll("[data-tirar]"), function (b) { b.onclick = function () { b.disabled = true; votar(b.dataset.tirar, false).then(abrir, function (e) { b.disabled = false; el("amMsg").textContent = "⚠️ " + (e && e.nosso ? e.message : "Sem internet agora."); }); }; });
  }
  function dist(m) { return m < 1000 ? Math.max(50, Math.round(m / 50) * 50) + " m" : RL.km(m); }
  function proximos() {
    var p = lugar(); if (!p) return [];
    return valendo().map(function (a) { return { a: a, m: RL.metrosEntre(p, a) }; }).filter(function (x) { return x.m < 50000; }).sort(function (a, b) { return a.m - b.m; }).slice(0, 8);
  }
  function mandar(tipo, t) {
    if (!X.parado()) { t.hidden = true; RL.avisoRapido("🚚 Pare o caminhão em local seguro para avisar."); return; }
    var l = guardado || aqui(), msg = el("amMsg"), bs = t.querySelectorAll("[data-tipo]");
    if (!l) { localizar(tipo, t); return; }
    [].forEach.call(bs, function (b) { b.disabled = true; }); msg.textContent = "Enviando…";
    chamar({ acao: "mandar", tipo: tipo, lat: +l.lat.toFixed(5), lon: +l.lon.toFixed(5), rumo: l.rumo, ha: Math.round((Date.now() - l.em) / 1000) }).then(function (j) {
      guardado = null; t.hidden = true; atualizar(true);
      var x = j.juntou ? "Outro amigo já tinha avisado. Você confirmou." : "Aviso enviado. Obrigado, amigo!";
      if (nav.ativo) dizer(x); else RL.avisoRapido("🤝 " + x);
      RL.vibrar(120);
    }, function (e) { [].forEach.call(bs, function (b) { b.disabled = false; }); msg.textContent = "⚠️ " + frase(e); });
  }
  // Fora da viagem o app pode ainda não saber onde está. Pedido de ajuda sempre usa uma leitura nova.
  function ondeEstou(ok, falhou) {
    if (nav.ativo && nav.ultimaPos) { ok(nav.ultimaPos); return; }
    if (!navigator.geolocation) { falhou("Este aparelho não informa a localização."); return; }
    navigator.geolocation.getCurrentPosition(function (p) {
      if (p.coords.accuracy > 200) falhou("O sinal de GPS está fraco. Tente de novo em lugar aberto."); else { achei = { lat: p.coords.latitude, lon: p.coords.longitude, em: Date.now() }; ok(achei); }
    }, function () { falhou("Não consegui a sua localização. Ligue o GPS e tente de novo."); }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 });
  }
  function localizar(tipo, t) {
    var msg = el("amMsg"); msg.textContent = "Procurando onde você está…";
    ondeEstou(function (l) { guardado = { lat: l.lat, lon: l.lon, rumo: null, em: Date.now() }; if (!t.hidden) mandar(tipo, t); }, function (x) { msg.textContent = "⚠️ " + x; });
  }
  function votar(id, sim) {
    return chamar({ acao: "votar", aviso: id, sim: sim }).then(function () {
      lista = lista.filter(function (a) { if (a.id !== id) return true; a.votei = true; return sim || !a.meu; }); desenhar(); return atualizar(true);
    });
  }

  /* ---------- Na viagem ---------- */
  var faixa = document.createElement("div"); faixa.id = "navAmigo"; faixa.className = "nav-alerta nav-amigo"; faixa.hidden = true; faixa.setAttribute("role", "status");
  el("navAlerta").parentNode.insertBefore(faixa, el("navAlerta").nextSibling); RL.registrarAviso("amigo", "navAmigo");
  var perg = document.createElement("div"); perg.id = "amPergunta"; perg.className = "confirma-fim am-pergunta"; perg.hidden = true; perg.setAttribute("role", "dialog");
  perg.innerHTML = '<div class="confirma-fim-caixa"><p></p><div><button type="button" class="am-sim">Sim</button><button type="button" class="am-nao">Já liberou</button></div></div>';
  document.body.appendChild(perg);
  var pergId = "", pergAte = 0;
  function fecharPerg() { perg.hidden = true; pergId = ""; }
  function responder(sim) { var id = pergId; fecharPerg(); if (!id) return; dizer("Obrigado, amigo!"); votar(id, sim).catch(function () {}); }
  perg.querySelector(".am-sim").onclick = function () { responder(true); }; perg.querySelector(".am-nao").onclick = function () { responder(false); };
  function perguntar(a) {
    pergId = a.id; pergAte = Date.now() + 15000; perg.querySelector("p").textContent = TIPOS[a.tipo].i + " " + TIPOS[a.tipo].ainda; perg.hidden = false;
    RL.falar(TIPOS[a.tipo].ainda, "aviso");
  }
  function ocupado() { return !el("chegouPergunta").hidden || !el("desvioAviso").hidden || !el("confirmaFim").hidden; }

  // Onde o aviso cai na rota (metros desde o começo); null = fora dela ou no outro sentido
  function naRota(r, a) {
    var p = RL.xy(a.lon, a.lat), P = r.pts, melhor = null;
    for (var i = 0; i < P.length - 1; i++) {
      var x = P[i], y = P[i + 1];
      if (Math.min(x[0], y[0]) - LADO > p[0] || Math.max(x[0], y[0]) + LADO < p[0] || Math.min(x[1], y[1]) - LADO > p[1] || Math.max(x[1], y[1]) + LADO < p[1]) continue;
      var dx = y[0] - x[0], dy = y[1] - x[1], q = dx * dx + dy * dy, t = q ? Math.max(0, Math.min(1, ((p[0] - x[0]) * dx + (p[1] - x[1]) * dy) / q)) : 0, d = Math.hypot(x[0] + t * dx - p[0], x[1] + t * dy - p[1]);
      if (d > LADO || !q) continue;
      if (a.rumo !== null && a.rumo !== undefined && Math.abs(((Math.atan2(dx, dy) * 180 / Math.PI - a.rumo + 540) % 360) - 180) > 100) continue;
      if (!melhor || d < melhor.d) melhor = { d: d, s: r.acum[i] + t * Math.sqrt(q) };
    }
    return melhor ? melhor.s : null;
  }
  function zerar() { est = null; fecharPerg(); RL.definirAviso("amigo", null); }
  function falando() { return !!(window.speechSynthesis && speechSynthesis.speaking); }
  function passo() {
    // guardou o lugar andando: pergunta quando parar de verdade (5 segundos)
    if (X.parado()) { paradoDesde = paradoDesde || Date.now(); } else paradoDesde = 0;
    if (guardado && !guardado.perguntei && nav.ativo && paradoDesde && Date.now() - paradoDesde > 5000 && !document.querySelector(".nav-opcoes:not([hidden])") && !ocupado()) { guardado.perguntei = true; abrir(); }
    if (pergId && (Date.now() > pergAte || ocupado())) fecharPerg();
    if (!nav.ativo) { if (est) zerar(); return; }
    var r = estado.rota;
    if (!est || est.viagem !== nav.viagem) { zerar(); est = { viagem: nav.viagem, voz: {}, vi: {}, perg: {}, onde: {}, r: null }; }
    if (!r || !r.pts || !nav.ultimaPos || nav.recalculando || nav.foraDesde || nav.semRedeFora || nav.chegou) { RL.definirAviso("amigo", null); return; }
    if (est.r !== r) { est.r = r; est.onde = {}; }
    var s = nav.sAtual || 0, melhor = null;
    valendo().forEach(function (a) {
      if (!(a.id in est.onde)) est.onde[a.id] = naRota(r, a);
      var o = est.onde[a.id]; if (o === null || a.meu) return;
      var d = o - s;
      if (d > 0 && d <= LONGE) { est.vi[a.id] = est.vi[a.id] || d < PERTO; if (!melhor || d < melhor.d) melhor = { a: a, d: d }; }
      else if (d < -80 && d > -1500 && est.vi[a.id] && !a.votei && !est.perg[a.id] && !pergId && !ocupado() && !falando()) { est.perg[a.id] = true; perguntar(a); }
    });
    var aj = !ligado || falando() ? null : ajudas.filter(function (x) {
      if (x.meu || x.ofereci || x.ate < Date.now() || est.voz["j" + x.id]) return false;
      var q = RL.xy(x.lon, x.lat);
      for (var i = 0; i < r.pts.length; i++) if (r.acum[i] > s && r.acum[i] < s + 15000 && Math.hypot(r.pts[i][0] - q[0], r.pts[i][1] - q[1]) < 2000) { x.falta = r.acum[i] - s; return true; }
      return false;
    })[0];
    if (aj && !(melhor && melhor.d < 1000)) {
      est.voz["j" + aj.id] = true; est.aj = { a: aj, ate: Date.now() + 12000 };
      RL.falar("Um amigo caminhoneiro precisa de ajuda mais à frente: " + AJUDAS[aj.tipo].voz + ". Se puder ajudar, pare em local seguro e toque em Avisar.", "aviso");
    }
    if (est.aj && Date.now() < est.aj.ate) {
      faixa.textContent = "🆘 " + AJUDAS[est.aj.a.tipo].nome + ": amigo pede ajuda à frente. Para ajudar, pare e toque em 🤝";
      RL.definirAviso("amigo", { nivel: 1.9, chave: "j" + est.aj.a.id, segundos: 12 }); return;
    }
    if (!melhor) { RL.definirAviso("amigo", null); return; }
    var a = melhor.a, T = TIPOS[a.tipo], fase = melhor.d <= PERTO ? "2" : "1";
    faixa.textContent = T.i + " " + T.nome + " a " + dist(melhor.d) + " · " + conta(a);
    RL.definirAviso("amigo", { nivel: 1.9, chave: a.id + fase, segundos: 12 });
    if (!est.voz[a.id + fase] && !falando()) {
      est.voz[a.id + fase] = est.voz[a.id + "1"] = true;
      var km = Math.round(melhor.d / 1000);
      RL.falar("Atenção: " + T.voz + " a " + (melhor.d >= 1000 ? km + (km === 1 ? " quilômetro" : " quilômetros") : Math.max(50, Math.round(melhor.d / 50) * 50) + " metros") + ", avisado por um amigo caminhoneiro.", "aviso");
    }
  }
  setInterval(function () { try { passo(); } catch (e) { if (location.hostname === "localhost") console.error(e); } }, 1000);
  setInterval(function () { atualizar(); }, 15000);
  setInterval(desenhar, 60000);   // o que venceu sai do mapa mesmo sem internet
  X.ganchosInicio.push(function () { atualizar(true); });
  document.addEventListener("visibilitychange", function () { if (!document.hidden) atualizar(); });
  setTimeout(function () { atualizar(true); }, 4000);

  X.itemMenu("btnAmigoMenu", "🤝", "Amigo Caminhoneiro", "Avisos da estrada e pedir ajuda", "btnContatosEmerg", function () {
    atualizar(true).then(abrir, abrir);
    if (!lugar()) ondeEstou(function () { atualizar(true).then(function () { var t = el("telaAmigo"); if (t && !t.hidden) abrir(); }); }, function () {});
  });
})();
