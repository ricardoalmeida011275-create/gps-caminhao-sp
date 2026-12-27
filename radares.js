/* =====================================================================
   RADARES E ALTURA DAS PONTES – cidade de São Paulo e rodovias estaduais e federais de SP (24/12/2026)
   - Rodovias: radares-der-sp.js (DER-SP, dados abertos CC-BY 4.0), com limite de carro e de caminhão separados.
   - Rodovias federais com concessionária: radares-prf-sp.js e radares-prf-br.js (outros estados) (PRF, só os ativos), no mesmo formato.
   - Cidades: radares-cidades-sp.js (listas das prefeituras; só os pontos confirmados na rua).
   - Dados oficiais da CET-SP: radares-sp.js (planilha pública, CC-BY 4.0) e alturas-sp.js (resposta e-SIC 105590).
   - Mapa: ícones quando o mapa está perto; ligam e desligam em "Mapa das restrições" (São Paulo, capital).
   - Viagem: faixa na tela, voz e um círculo em volta do radar / viaduto, que some depois que passa.
     Radar: 300 m antes (500 m nas vias rápidas), só no sentido da viagem.
     Altura: só quando a placa é mais baixa que o caminhão cadastrado; 700 m antes e de novo a 200 m.
   - PERIGO DE COLISÃO: se o caminhão vai na direção de um viaduto mais baixo que ele, MESMO FORA DA ROTA, toca sirene,
     vibra, fala e deixa a borda da tela vermelha até ele parar, desviar ou passar.
   - A rota desvia dos viadutos mais baixos que o caminhão (index.html usa RL.ganchos.viadutosNaRota). Onde há dúvida de
     qual pista ele vai usar, não desvia: só avisa. Quem decide é a placa da rua.
   ===================================================================== */
(function () {
  "use strict";
  if (!window.RL || !window.RLExtras) return;
  var X = window.RLExtras, el = RL.el, nav = RL.nav, estado = RL.estado, esc = RL.escapar, mapa = RL.mapa;
  var RD = window.RADARES_SP || { lista: [] }, AL = window.ALTURAS_SP || { lista: [] }, AE = window.ALTURAS_ESTADO_SP || { lista: [] }, AB = window.ALTURAS_ESTADOS || { lista: [] }, DR = window.RADARES_DER_SP || { lista: [] }, PR = window.RADARES_PRF_SP || { lista: [] }, PB = window.RADARES_PRF_BR || { ufs: {} }, DN = window.RADARES_DNIT || { ufs: {} }, CD = window.RADARES_CIDADES_SP || { cidades: [] }, ES = window.RADARES_ESTADOS || { cidades: [] };
  if (!RD.lista.length && !AL.lista.length && !DR.lista.length && !PR.lista.length && !CD.cidades.length) return;
  var CHAVE = "rotaCaminhaoSP.radares", cfg = Object.assign({ mapaRadar: true, mapaRodovia: true, mapaCidades: true, mapaAltura: true, avisoRadar: true, avisoAltura: true }, X.J(CHAVE, {}) || {});
  function guardar() { X.G(CHAVE, cfg); }

  var radares = RD.lista.map(function (r, i) {
    var v = r[3] ? r[3].split("/").map(Number) : [];
    return { tipo: "radar", id: "r" + i, lon: r[0], lat: r[1], rumo: r[2], limites: v, limite: v.length === 1 ? v[0] : 0, faz: r[4].replace(/[XW]/g, ""), duvida: r[4].indexOf("X") >= 0, folga: r[4].indexOf("W") >= 0 ? 38 : 22, local: r[5], p: RL.xy(r[0], r[1]) };
  }).concat(DR.lista.concat(PR.lista).map(function (r, i) {
    // id pelo lugar (não muda quando a lista for atualizada). dois = fiscaliza os dois sentidos da rodovia
    return { tipo: "radar", id: "d" + r[6].replace(/\W/g, "") + "k" + r[7] + r[8].replace(/\W/g, ""), lon: r[0], lat: r[1], rumo: r[2], leve: r[3], pesado: r[4], limites: [], limite: 0, faz: "V", duvida: false, folga: r[5] || 25, dois: !!r[5],
      prf: i >= DR.lista.length, rodovia: r[6], sentido: r[8], lombada: !!r[10], local: r[6] + ", km " + r[7].toLocaleString("pt-BR", { maximumFractionDigits: 3 }) + " · " + r[9], p: RL.xy(r[0], r[1]) };
  }));
  // Rodovias federais dos outros estados: o km recomeça em cada estado, por isso o estado entra no id
  [PB, DN].forEach(function (F) { Object.keys(F.ufs).forEach(function (uf) {
    F.ufs[uf].forEach(function (r) {
      radares.push({ tipo: "radar", id: (F === DN ? "n" : "f") + uf + r[6].replace(/\W/g, "") + "k" + r[7] + r[8].replace(/\W/g, ""), lon: r[0], lat: r[1], rumo: r[2], leve: r[3], pesado: r[4], limites: [], limite: 0, faz: "V", duvida: false, folga: r[5] || 25, dois: !!r[5],
        prf: true, ate: F.ate, orgao: F === DN ? "DNIT" : "PRF", uf: uf, rodovia: r[6], sentido: r[8], lombada: !!r[10], local: r[6] + ", km " + r[7].toLocaleString("pt-BR", { maximumFractionDigits: 3 }) + " · " + r[9] + " (" + uf + ")", p: RL.xy(r[0], r[1]) });
    });
  }); });
  // Outras cidades: id pelo lugar; dois = fiscaliza (ou pode fiscalizar) os dois sentidos da rua
  // ES: rodovias estaduais (rod) e capitais de outros estados, no mesmo formato
  CD.cidades.concat(ES.cidades).forEach(function (c) {
    c.lista.forEach(function (r) {
      radares.push({ tipo: "radar", id: "c" + r[0] + "_" + r[1] + r[4] + r[3] + "_" + r[2], cidade: c, lon: r[0], lat: r[1], rumo: r[2], limites: r[3] ? [r[3]] : [], limite: r[3], faz: r[4], duvida: false, folga: r[5] || 25, dois: !!r[5], lombada: !!r[6], rodEst: !!c.rod, local: r[7] + (c.rod ? " (" + c.uf + ")" : " · " + c.nome), p: RL.xy(r[0], r[1]) });
    });
  });
  // Só fiscaliza caminhão (C: local ou horário proibido, E: mais de 3 eixos)? Então não vale para carro; o E também não vale para caminhão com até 3 eixos cadastrado
  function valeParaMim(o) {
    if (o.faz !== "C" && o.faz !== "E") return true;
    if (estado.veiculo === "carro") return false;
    var c = estado.caminhao;
    return o.faz === "C" || !(c && c.eixos > 0 && c.eixos <= 3);
  }
  // Nas rodovias o DER e a PRF informam dois limites: o de carro e o de caminhão
  function limiteDe(o) { return o.pesado ? (estado.veiculo === "carro" ? o.leve : o.pesado) : o.limite; }
  var alturas = AL.lista.map(function (a, i) {
    return { tipo: "altura", id: "a" + i, lon: a[0], lat: a[1], rumo: a[2], h: a[3], lado: a[4], obra: a[5], via: a[6], sentido: a[7], placas: a[8], vistoria: a[9], duvida: !!a[10], folga: 15, p: RL.xy(a[0], a[1]) };
  }).concat(AE.lista.map(function (a, i) {   // cad: altura do cadastro da ARTESP, não a da placa
    return { tipo: "altura", id: "e" + i, lon: a[0], lat: a[1], rumo: a[2], dois: !!a[3], h: a[4], lado: 0, obra: a[5], via: a[6], cidade: a[7], cad: true, folga: 15, p: RL.xy(a[0], a[1]) };
  })).concat(AB.lista.map(function (a) {   // lim: limite oficial de outro estado, com a trava já escolhida
    return Object.assign({ tipo: "altura", lado: 0, lim: true, p: RL.xy(a.lon, a.lat) }, a, { id: "o" + a.id });
  }));
  // A placa pode ser até 0,5 m menor que o cadastro: nessa faixa o app pede para conferir a placa; acima do cadastro, não passa.
  var FOLGA_CAD = 0.5;
  function baixo(a, c) { return !!a.h && a.h - (a.cad ? FOLGA_CAD : 0) < c; }
  function emDuvida(a, c) { return a.cad ? c <= a.h : a.duvida; }
  function medida(a) { return a.cad ? "altura no cadastro" : a.lim ? "limite" : "placa"; }
  function alturaCaminhao() {
    var c = estado.caminhao;
    return c && c.tipo !== "carro" && estado.veiculo !== "carro" && c.altura > 0 ? +c.altura : 0;
  }
  function numM(h, casas) { return h.toLocaleString("pt-BR", { minimumFractionDigits: casas || 1, maximumFractionDigits: 2 }) + " m"; }
  function vozM(h) { var m = Math.floor(h + 0.001), c = Math.round((h - m) * 100); return m + (m === 1 ? " metro" : " metros") + (c ? " e " + c : ""); }
  var FAZ = { V: "velocidade", E: "caminhão com mais de 3 eixos", C: "caminhão em local ou horário proibido", R: "rodízio", S: "sinal vermelho", P: "parar na faixa de pedestre", O: "faixa de ônibus", F: "faixa obrigatória", D: "conversão proibida", L: "local ou horário proibido" };

  /* ---------- Visual ---------- */
  var css = document.createElement("style");
  css.textContent =
    ".rd-ico,.al-ico{display:flex;align-items:center;justify-content:center;box-sizing:border-box;color:#111;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.45);font:800 12px/1 var(--f-titulo,system-ui),system-ui,sans-serif}" +
    ".rd-ico{border-radius:50%;border:3px solid #d32f2f}.rd-ico.outro{border-color:#546e7a;font-size:13px}" +
    ".al-ico{border-radius:6px;border:2px solid #f9a825;font-size:11px;white-space:nowrap}.al-ico.nao{background:#d32f2f;border-color:#8e0000;color:#fff}" +
    ".nav-faixa.nav-radar{border-left-color:#1565c0}.nav-faixa.nav-altura{border-left-color:#8e0000;background:#c62828;color:#fff}.nav-faixa.nav-altura small{color:#fff}.nav-faixa.nav-altura{display:block;max-height:none;-webkit-line-clamp:unset;overflow:visible;white-space:normal;position:relative;z-index:4001}.nav-faixa.nav-altura[hidden]{display:none}" +
    ".rd-foco{border-radius:50%;box-sizing:border-box;border:5px solid #1565c0;background:rgba(21,101,192,.16);animation:rdPulsa 1.2s ease-in-out infinite;pointer-events:none}" +
    ".rd-foco.nao{border-color:#d50000;background:rgba(213,0,0,.2)}" +
    "#perigoAltura{position:fixed;inset:0;z-index:4000;pointer-events:none;border:8px solid #d50000;box-shadow:inset 0 0 26px 4px rgba(213,0,0,.45);animation:rdPulsa .7s ease-in-out infinite}#perigoAltura[hidden]{display:none}" +
    "@keyframes rdPulsa{50%{opacity:.45}}@media (prefers-reduced-motion:reduce){.rd-foco,#perigoAltura{animation:none}}";
  document.head.appendChild(css);
  function faixa(id, classe) {
    var d = document.createElement("div"); d.className = "nav-faixa " + classe; d.id = id; d.hidden = true; d.setAttribute("role", "status");
    var r = el("navRisco"); r.parentNode.insertBefore(d, r.nextSibling); return d;
  }
  var fRadar = faixa("navRadar", "nav-radar"), fAltura = faixa("navAltura", "nav-altura");
  RL.registrarAviso("radar", "navRadar"); RL.registrarAviso("altura", "navAltura");

  /* ---------- Balões ---------- */
  function htmlRadar(r) {
    if (r.pesado) return '<div class="pop-risco" style="border:0;margin:0;padding:0"><b>📷 ' + (r.lombada ? "Lombada eletrônica" : "Radar") + " · caminhão " + r.pesado + " km/h</b><br>" + esc(r.local) + "<br>Carro: " + r.leve + " km/h<br>Sentido: " + esc(r.sentido) +
      '<br><span class="nota">Fonte: ' + (r.prf ? (r.orgao || "PRF") + ", " + esc(r.ate || PR.ate) : "DER-SP, " + esc(DR.ate)) + ". Siga sempre a placa.</span></div>";
    return '<div class="pop-risco" style="border:0;margin:0;padding:0"><b>📷 ' + (r.lombada ? "Lombada eletrônica" : "Radar") + (r.limite ? " · limite " + r.limite + " km/h" : "") + "</b><br>" + esc(r.local) +
      (r.limites.length > 1 ? "<br>A CET informa mais de um limite (" + r.limites.join(" e ") + " km/h) e não diz qual vale para caminhão: siga a placa." : "") +
      "<br>Fiscaliza: " + esc(r.faz.split("").map(function (k) { return FAZ[k]; }).filter(Boolean).join(", ") || "não informado") + "." +
      '<br><span class="nota">Fonte: ' + esc(r.cidade ? r.cidade.fonte + ", lista de " + r.cidade.ate : "CET-SP, dados até " + RD.ate) + ". Siga sempre a placa.</span></div>";
  }
  function htmlAlturas(l) {
    var c = alturaCaminhao();
    return '<div class="pop-risco" style="border:0;margin:0;padding:0">' + l.map(function (a) {
      var nao = c && (a.h ? baixo(a, c) : a.lado < c);
      if (a.cad) return "<b" + (nao ? ' class="n3"' : "") + ">↕️ " + esc(a.obra) + "</b><br>" + esc(a.via) + ", " + esc(a.cidade) + "<br>Altura no cadastro: " + numM(a.h) + "<br>A placa pode ser até 0,5 m menor: vale a placa." +
        (nao ? "<br><b class=\"n3\">Seu caminhão tem " + numM(c, 2) + ": " + (emDuvida(a, c) ? "confira a placa antes de passar." : "não passa.") + "</b>" : "");
      if (a.lim) return "<b" + (nao ? ' class="n3"' : "") + ">↕️ " + esc(a.obra) + "</b><br>" + esc(a.via) + ", " + esc(a.cidade) + "<br>Sentido: " + esc(a.sentido) + "<br>Altura máxima: " + numM(a.h) + (a.nota ? ", " + esc(a.nota) : "") +
        (nao ? "<br><b class=\"n3\">Seu caminhão tem " + numM(c, 2) + ": não passa.</b>" : "");
      return "<b" + (nao ? ' class="n3"' : "") + ">↕️ " + esc(a.obra) + "</b><br>" + esc(a.via) + "<br>Sentido: " + esc(a.sentido) + "<br>Altura máxima: " + esc(a.placas) +
        (nao ? "<br><b class=\"n3\">Seu caminhão tem " + numM(c, 2) + ": " + (!a.h ? "não passa no acesso ou retorno." : a.duvida ? "confira a placa da sua pista." : "não passa.") + "</b>" : "") + "<br>Última vistoria: " + esc(a.vistoria);
    }).join("<hr>") + '<br><span class="nota">Fonte: ' + l.map(function (a) { return a.lim ? '<a href="' + esc(a.url) + '" target="_blank" rel="noopener">' + esc(a.fonte) + "</a>" : a.cad ? "ARTESP, cadastro de " + esc(AE.ate) : "CET-SP, dezembro de 2026"; }).filter(function (f, i, t) { return t.indexOf(f) === i; }).join("; ") + '. Recapeamento pode mudar a altura: vale a placa da rua.</span></div>';
  }

  /* ---------- Ícones no mapa (só os que estão na tela, com o mapa perto) ---------- */
  var ZOOM_RADAR = 15, ZOOM_RODOVIA = 12, ZOOM_ALTURA = 14, camada = L.layerGroup().addTo(mapa);
  function desenhar() {
    camada.clearLayers();
    var z = mapa.getZoom(), b = mapa.getBounds().pad(0.15), c = alturaCaminhao();
    radares.forEach(function (r) {
      if (r.pesado || r.rodEst ? !cfg.mapaRodovia || z < ZOOM_RODOVIA : z < ZOOM_RADAR || (r.cidade ? !cfg.mapaCidades : !cfg.mapaRadar)) return;
      if (!b.contains([r.lat, r.lon])) return;
      var vel = r.faz.indexOf("V") >= 0, lm = limiteDe(r);
      L.marker([r.lat, r.lon], { keyboard: false, title: "Radar", icon: L.divIcon({ className: "rd-ico" + (vel ? "" : " outro"), html: lm && vel ? String(lm) : "📷", iconSize: [30, 30] }) })
        .bindPopup(function () { return htmlRadar(r); }, { maxWidth: 290 }).addTo(camada);
    });
    if (cfg.mapaAltura && z >= ZOOM_ALTURA) {
      var postos = [];
      alturas.forEach(function (a) {
        if (!b.contains([a.lat, a.lon])) return;
        var g = postos.filter(function (q) { return Math.hypot(q[0].p[0] - a.p[0], q[0].p[1] - a.p[1]) < 45; })[0];
        if (g) g.push(a); else postos.push([a]);
      });
      postos.forEach(function (g) {
        var men = Math.min.apply(null, g.map(function (a) { return a.h || a.lado; })), nao = c && g.some(function (a) { return a.h ? baixo(a, c) : a.lado < c; });
        L.marker([g[0].lat, g[0].lon], { keyboard: false, title: "Altura máxima", zIndexOffset: nao ? 500 : 0,
          icon: L.divIcon({ className: "al-ico" + (nao ? " nao" : ""), html: "↕" + numM(men), iconSize: [54, 22] }) })
          .bindPopup(function () { return htmlAlturas(g); }, { maxWidth: 290 }).addTo(camada);
      });
    }
  }
  var espera = 0;
  mapa.on("moveend zoomend", function () { clearTimeout(espera); espera = setTimeout(desenhar, 150); });

  /* ---------- O que há no caminho: [{ o, s }] em ordem, s = metros desde o começo da rota ---------- */
  function rumoSeg(a, b) { return (Math.atan2(b[0] - a[0], b[1] - a[1]) * 180 / Math.PI + 360) % 360; }
  function difRumo(a, b) { return Math.abs(((a - b) % 360 + 540) % 360 - 180); }
  var CEL = 200;
  function grade(l) { var g = {}; l.forEach(function (o) { var k = Math.floor(o.p[0] / CEL) + "_" + Math.floor(o.p[1] / CEL); (g[k] || (g[k] = [])).push(o); }); return g; }
  var gRadar = grade(radares), gAltura = grade(alturas);
  function noCaminho(coords, g, folga) {
    var ach = {}, s = 0, ant = null, saida = [];
    (coords || []).forEach(function (c) {
      var q = RL.xy(c[0], c[1]);
      if (ant) {
        var dx = q[0] - ant[0], dy = q[1] - ant[1], L2 = dx * dx + dy * dy, m = Math.sqrt(L2);
        if (m > 0.5) {
          var ru = rumoSeg(ant, q);
          for (var x = Math.floor((Math.min(ant[0], q[0]) - folga) / CEL); x <= Math.floor((Math.max(ant[0], q[0]) + folga) / CEL); x++)
            for (var y = Math.floor((Math.min(ant[1], q[1]) - folga) / CEL); y <= Math.floor((Math.max(ant[1], q[1]) + folga) / CEL); y++)
              (g[x + "_" + y] || []).forEach(function (o) {
                if (o.rumo >= 0 && difRumo(o.rumo, ru) > 45 && !(o.dois && difRumo(o.rumo + 180, ru) <= 45)) return;
                var t = Math.max(0, Math.min(1, ((o.p[0] - ant[0]) * dx + (o.p[1] - ant[1]) * dy) / L2));
                var d = Math.hypot(ant[0] + t * dx - o.p[0], ant[1] + t * dy - o.p[1]);
                if (d > o.folga) return;
                var l = ach[o.id] || (ach[o.id] = []), u = l[l.length - 1], sp = s + t * m;
                if (u && sp - u.s < 500) { if (d < u.d) { u.d = d; u.s = sp; } } else l.push({ o: o, s: sp, d: d });   // passou de novo mais à frente: conta outra vez
              });
          s += m;
        }
      }
      if (!ant || Math.hypot(q[0] - ant[0], q[1] - ant[1]) > 0.5) ant = q;
    });
    Object.keys(ach).forEach(function (k) { saida = saida.concat(ach[k]); });
    return saida.sort(function (a, b) { return a.s - b.s; });
  }
  function daRota(r) {
    if (!r.radaresNoCaminho) r.radaresNoCaminho = { radar: noCaminho(r.coords, gRadar, 60), altura: noCaminho(r.coords, gAltura, 15) };
    return r.radaresNoCaminho;
  }
  // Alturas menores que o caminhão. principal = a pista em que ele vai; senão é só o acesso ou o retorno.
  function baixas(r) {
    var c = alturaCaminhao(); if (!c) return [];
    return daRota(r).altura.filter(function (x) { return baixo(x.o, c) || (x.o.lado && x.o.lado < c); }).map(function (x) {
      return { o: x.o, s: x.s, principal: baixo(x.o, c), h: baixo(x.o, c) ? x.o.h : x.o.lado, c: c };
    });
  }

  /* ---------- Para o cálculo da rota: viadutos em que o caminhão não passa, com a barreira 25 m ANTES deles
     (em cima do viaduto fecharia também a avenida que passa por cima) ---------- */
  function pontoEm(coords, alvo) {
    var s = 0;
    for (var i = 1; i < coords.length; i++) {
      var a = RL.xy(coords[i - 1][0], coords[i - 1][1]), b = RL.xy(coords[i][0], coords[i][1]), d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (d > 0 && s + d >= alvo) { var t = Math.max(0, (alvo - s) / d); return [coords[i - 1][0] + (coords[i][0] - coords[i - 1][0]) * t, coords[i - 1][1] + (coords[i][1] - coords[i - 1][1]) * t]; }
      s += d;
    }
    return coords[coords.length - 1];
  }
  function barreira(p, m) {
    m = m || 7;
    var fy = m / 110574, fx = m / (111320 * Math.cos(p[1] * Math.PI / 180)), b = [p[0] - fx, p[1] - fy, p[0] + fx, p[1] + fy];
    return { centro: p, caixa: b, poli: { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [[[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]], [b[0], b[1]]]] } } };
  }
  RL.ganchos.viadutosNaRota = function (coords) {
    var c = alturaCaminhao(), vistos = {};
    if (!c || !coords || coords.length < 2) return [];
    return noCaminho(coords, gAltura, 15).filter(function (x) { return baixo(x.o, c) && !emDuvida(x.o, c); }).map(function (x) {
      var antes = x.o.lim ? barreira(x.o.trava, 4) : barreira(pontoEm(coords, Math.max(0, x.s - 25))), nele = barreira(pontoEm(coords, x.s));
      return { id: x.o.id, noViaduto: nele, nome: x.o.obra + ", " + x.o.via, h: x.o.h, centro: antes.centro, caixa: antes.caixa, poli: antes.poli };
    }).filter(function (a) { var k = a.id + "|" + a.centro[0].toFixed(4) + a.centro[1].toFixed(4); if (vistos[k]) return false; vistos[k] = 1; return true; });
  };

  // Fora de SP: a caixa que a TomTom deve evitar, 12 m para cada lado da trava, ou o raio do ponto (caixa pequena demais ela ignora; testado em 26/12/2026)
  RL.ganchos.travasDeAltura = function (coords) {
    var c = alturaCaminhao();
    if (!c || !coords || coords.length < 2) return [];
    return noCaminho(coords, gAltura, 15).filter(function (x) { return x.o.lim && baixo(x.o, c); }).map(function (x) {
      var t = x.o.trava, lm = x.o.raio || 12, fy = lm / 110574, fx = lm / (111320 * Math.cos(t[1] * Math.PI / 180));
      return { id: x.o.id, nome: x.o.obra + ", " + x.o.via, caixa: x.o.caixa || [t[0] - fx, t[1] - fy, t[0] + fx, t[1] + fy] };
    });
  };

  /* ---------- Antes de sair: aviso na tela da rota ---------- */
  var resultadoAntes = RL.ganchos.resultado;
  RL.ganchos.resultado = function (res) {
    if (resultadoAntes) resultadoAntes(res);
    ["caixaAlturas", "caixaDesvioAltura"].forEach(function (id) { var velho = el(id); if (velho) velho.remove(); });
    if (!cfg.avisoAltura || !res || !res.coords) return;
    var l = baixas(res).filter(function (x) { return x.principal; }), vistos = {}, antes = el("btnNavegar");
    l = l.filter(function (x) { var k = x.o.obra + x.o.via; if (vistos[k]) return false; vistos[k] = 1; return true; });
    var ev = res.viadutoEvitado;
    if (ev && antes && !l.some(function (x) { return !emDuvida(x.o, x.c); })) {
      var un = ev.nomes.filter(function (n, i, t) { return t.indexOf(n) === i; });
      antes.insertAdjacentHTML("beforebegin", '<p class="risco-caixa ok" id="caixaDesvioAltura">↕️ Rota desviando de viaduto mais baixo que o seu caminhão: ' + esc(un.slice(0, 3).join("; ")) + (un.length > 3 ? " e mais " + (un.length - 3) : "") +
        (ev.km >= 100 ? " (" + RL.km(ev.km) + " a mais)" : "") + ". Fonte: listas oficiais de altura.</p>");
    }
    if (!l.length || !antes) return;
    antes.insertAdjacentHTML("beforebegin", '<p class="risco-caixa" id="caixaAlturas">↕️ <b>Altura:</b> ' + (l.every(function (x) { return x.o.cad; }) ? "pelo cadastro da ARTESP, esta rota passa por baixo de viaduto que pode ser baixo para o" : "pela lista oficial, esta rota passa por viaduto mais baixo que o") + " seu caminhão (" + numM(l[0].c, 2) + "): " +
      l.slice(0, 4).map(function (x) { return esc(x.o.obra + ", " + x.o.via) + " <b>(" + numM(x.h) + ")</b>"; }).join("; ") + (l.length > 4 ? " e mais " + (l.length - 4) : "") +
      ". " + (res.viadutoNaoEvitado ? "Não achei outro caminho sem entrar em rua proibida. " : "") + "Confira a placa antes de ir.</p>");
  };

  /* ---------- Na viagem ---------- */
  var est = null, foco = null, focoId = "";
  function zerar() { est = null; pararPerigo(); calado = {}; tirarFoco(); RL.definirAviso("radar", null); RL.definirAviso("altura", null); }
  function tirarFoco() { if (foco) { mapa.removeLayer(foco); foco = null; } focoId = ""; }
  function marcarFoco(o, nao) {
    if (focoId === o.id) return;
    tirarFoco(); focoId = o.id;
    foco = L.marker([o.lat, o.lon], { interactive: false, keyboard: false, zIndexOffset: -200, icon: L.divIcon({ className: "", html: '<div class="rd-foco' + (nao ? " nao" : "") + '" style="width:84px;height:84px"></div>', iconSize: [84, 84] }) }).addTo(mapa);
  }
  function falando() { return !!(window.speechSynthesis && speechSynthesis.speaking); }
  function chaveDe(x) { return x.o.id + "@" + Math.round((x.r.total || 0) - x.s > 0 ? (x.r.total - x.s) / 500 : 0); }   // distância até o fim: não muda se a rota for refeita
  function arred(m) { return Math.max(50, Math.round(m / 50) * 50); }
  function conversaoAntes(r, s, ate) { var c = (r.passos || []).filter(function (p) { return p.inicio > s + 3; })[0]; return c && c.inicio - s < 120 && c.inicio < ate - 60; }
  /* --- Perigo de colisão: olha para onde o caminhão está indo de verdade (GPS), não só a rota --- */
  var borda = document.createElement("div"); borda.id = "perigoAltura"; borda.hidden = true; borda.setAttribute("aria-hidden", "true"); document.body.appendChild(borda);
  var ctx = null, perigoId = "", perigo = { som: 0, voz: 0 }, calado = {};
  function sirene() {
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume();
      [0, 0.25, 0.5, 0.75].forEach(function (d, i) {
        var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + d;
        o.type = "square"; o.frequency.value = i % 2 ? 660 : 990; g.gain.setValueAtTime(0.35, t); g.gain.exponentialRampToValueAtTime(0.01, t + 0.23);
        o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.24);
      });
    } catch (e) {}
  }
  X.ganchosInicio.push(function () { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume(); } catch (e) {} });   // o som só é liberado depois de um toque
  fAltura.addEventListener("click", function () { if (perigoId) calado[perigoId] = true; });   // tocar na faixa cala a sirene daquele viaduto
  function seguindoRota() { return !!(estado.rota && estado.rota.coords) && !nav.recalculando && !nav.foraDesde && !nav.semRedeFora; }
  function viadutoNaFrente() {
    var c = alturaCaminhao(), v = RL.giro.velocidade || 0, p = nav.ultimaPos;
    if (!c || !p) return null;
    var alcance = Math.max(200, Math.min(500, v * 15)), melhor = null;   // uns 15 segundos antes
    if (seguindoRota()) {   // na rota: só conta o viaduto que está nela (se ela vira antes, não alarma à toa)
      var s = nav.sAtual || 0;
      baixas(estado.rota).forEach(function (x) { var d = x.s - s; if (x.principal && d > -10 && d <= alcance && (!melhor || d < melhor.d)) melhor = { o: x.o, d: d, c: c }; });
      return melhor;
    }
    if (RL.giro.rumoMov === undefined || RL.giro.rumoMov === null || Date.now() - (RL.giro.rumoMovT || 0) > 30000) return null;
    var q = RL.xy(p.lon, p.lat), g = RL.giro.rumoMov, ux = Math.sin(g * Math.PI / 180), uy = Math.cos(g * Math.PI / 180);
    alturas.forEach(function (a) {
      if (!baixo(a, c) || (a.rumo >= 0 && difRumo(a.rumo, g) > 35 && !(a.dois && difRumo(a.rumo + 180, g) <= 35))) return;
      var dx = a.p[0] - q[0], dy = a.p[1] - q[1], d = dx * ux + dy * uy, lado = Math.abs(dx * uy - dy * ux);
      if (d < -10 || d > alcance || lado > 18 + d * 0.08) return;
      if (!melhor || d < melhor.d - 20 || (d < melhor.d + 20 && a.h < melhor.o.h)) melhor = { o: a, d: d, c: c };
    });
    return melhor;
  }
  function pararPerigo() { if (perigoId) { perigoId = ""; borda.hidden = true; } }
  function verPerigo() {
    var x = cfg.avisoAltura && !nav.chegou ? viadutoNaFrente() : null;
    if (!x) { pararPerigo(); return false; }
    var agora = Date.now(), nova = perigoId !== x.o.id, parado = (RL.giro.velocidade || 0) < 1, quieto = calado[x.o.id], m = arred(x.d), duv = emDuvida(x.o, x.c);
    if (nova) { perigoId = x.o.id; perigo = { som: 0, voz: 0 }; }
    borda.hidden = !!quieto || duv;
    fAltura.innerHTML = "⚠️ " + esc((duv ? "ATENÇÃO: " : "PERIGO DE BATER: ") + x.o.obra + (x.d > 40 ? " a " + m + " m" : "") + " · " + medida(x.o) + " " + numM(x.o.h)) + "<small> Seu caminhão tem " + numM(x.c, 2) + ". " + (duv ? "Confira a placa da sua pista antes de passar." : "Não passe: pare ou desvie.") + "</small>";
    RL.definirAviso("altura", { nivel: 5, chave: "perigo" + x.o.id, segundos: 3600 });
    marcarFoco(x.o, true);
    // Já entra na conta dos avisos comuns para não falar duas vezes
    if (est) baixas(estado.rota || {}).forEach(function (b) { if (b.o === x.o) { b.r = estado.rota; est.voz[chaveDe(b) + "1"] = est.voz[chaveDe(b) + "2"] = true; } });
    if (quieto || parado || (duv && !nova)) return true;   // pista em dúvida: alarma uma vez só
    if (agora - perigo.som >= 3000) { perigo.som = agora; sirene(); RL.vibrar([500, 150, 500, 150, 500]); }
    if (agora - perigo.voz >= 9000) {
      perigo.voz = agora; try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}   // passa na frente de qualquer outra fala
      RL.falar((duv ? "Atenção! Viaduto baixo à frente" : "Perigo! Perigo de colisão à frente") + (x.d > 40 ? ", a " + m + " metros. " : ". ") + (x.o.cad ? "Altura de " : x.o.lim ? "Limite de " : "Placa de ") + vozM(x.o.h) + ". Seu caminhão tem " + vozM(x.c) + ". " + (duv ? "Confira a placa da sua pista." : "Não passe."), "manobra");
    }
    return true;
  }
  function passo() {
    if (!nav.ativo) { if (est) zerar(); return; }
    var r = estado.rota;
    if (!est || est.viagem !== nav.viagem) { zerar(); est = { viagem: nav.viagem, voz: {} }; }
    if (verPerigo()) { RL.definirAviso("radar", null); return; }   // perigo de bater: nada mais importa
    if (!r || !r.coords || !nav.ultimaPos || nav.recalculando || nav.foraDesde || nav.semRedeFora || nav.chegou) { tirarFoco(); RL.definirAviso("radar", null); RL.definirAviso("altura", null); return; }
    var s = nav.sAtual || 0, rapido = RL.giro.velocidade >= 18, focado = false;

    // 1º a altura: é o aviso mais grave
    var a = cfg.avisoAltura && baixas(r).filter(function (x) { return x.s > s - 15; })[0], fa = a ? a.s - s : 1e9;
    if (a && fa <= (rapido ? 1200 : 700)) {
      a.r = r; var manda = !a.principal ? "Não use o acesso nem o retorno." : emDuvida(a.o, a.c) ? "Confira a placa da sua pista antes de passar." : "Não passe.", ka = chaveDe(a), onde = a.principal ? a.o.obra : a.o.obra + ", acesso ou retorno";
      fAltura.innerHTML = "↕️ " + esc((fa > 60 ? "Em " + arred(fa) + " m: " : "Agora: ") + onde + " · " + medida(a.o) + " " + numM(a.h)) + "<small> Seu caminhão tem " + numM(a.c, 2) + ". " + esc(manda) + "</small>";
      RL.definirAviso("altura", { nivel: 3.5, chave: ka, segundos: 3600 });
      marcarFoco(a.o, true); focado = true;
      var fase = fa <= 200 ? "2" : "1";
      if (!est.voz[ka + fase] && (!falando() || fa <= 150)) {
        est.voz[ka + fase] = true; if (fase === "2") est.voz[ka + "1"] = true;
        RL.falar("Atenção, altura. " + (fa > 60 ? "Em " + arred(fa) + " metros, " : "") + onde + (a.o.cad ? ", altura de " : a.o.lim ? ", limite de " : ", placa de ") + vozM(a.h) + ". Seu caminhão tem " + vozM(a.c) + ". " + manda, "manobra");
        RL.vibrar([300, 150, 300]);
      }
    } else RL.definirAviso("altura", null);

    // 2º o radar
    var perto = !cfg.avisoRadar ? [] : daRota(r).radar.filter(function (x) { return x.s > s - 10 && x.s - s <= (rapido ? 500 : 300); });
    perto = perto.filter(function (x) { return valeParaMim(x.o); });
    var x = perto[0];
    if (x) {
      x.r = r; var kr = chaveDe(x), f = x.s - s, vel = x.o.faz.indexOf("V") >= 0, lim1 = x.o.duvida ? 0 : limiteDe(x.o), pr = RL.avisoAtual("proib"), cam = estado.veiculo !== "carro" && x.o.faz.indexOf("C") >= 0;
      var lim = vel ? (lim1 ? "limite " + lim1 : "siga a placa") : "fiscaliza " + (FAZ[x.o.faz.charAt(0)] || "trânsito");
      fRadar.innerHTML = "📷 " + esc((f > 40 ? "Radar em " + arred(f) + " m · " : "Radar · ") + lim + (vel && lim1 ? " km/h" : "")) + (cam ? "<small> Também multa caminhão em horário proibido.</small>" : "");
      RL.definirAviso("radar", { nivel: 1.8, chave: kr, segundos: 3600 });
      if (!focado) { marcarFoco(x.o, false); focado = true; }
      if (!est.voz[kr] && f > 40 && !falando() && !focoDeAltura(fa, rapido) && !conversaoAntes(r, s, x.s)) {
        // radares colados (até 80 m) contam como um só na voz
        perto.forEach(function (y) { if (y.s - x.s <= 80 && limiteDe(y.o) === limiteDe(x.o)) { y.r = r; est.voz[chaveDe(y)] = true; } });
        RL.falar("Radar a " + arred(f) + " metros, " + lim + "." + (cam && pr && pr.nivel >= 2 ? " Ele também multa caminhão em horário proibido." : ""), "aviso");
      }
    } else RL.definirAviso("radar", null);
    if (!focado) tirarFoco();
  }
  function focoDeAltura(fa, rapido) { return fa <= (rapido ? 1200 : 700) && fa > -15 && !!est && !Object.keys(est.voz).some(function (k) { return k.charAt(0) === "a"; }); }   // a voz da altura sai antes
  setInterval(function () { try { passo(); } catch (e) { if (location.hostname === "localhost") console.error(e); } }, 1000);

  /* ---------- Mapa das restrições › São Paulo › capital: liga e desliga no mapa ---------- */
  function itemMapa(id, campo, titulo, texto, fonte, pasta) {
    pasta = pasta || el("ufCapitalSP"); if (!pasta) return;
    var li = document.createElement("div"); li.className = "item";
    li.innerHTML = '<input type="checkbox" id="' + id + '" data-mapa="' + campo + '"' + (cfg[campo] ? " checked" : "") + ' aria-label="' + titulo + '"><label class="item-nome" for="' + id + '">' + titulo + '</label>' +
      '<span class="item-hora">' + texto + '</span><span class="item-fonte">' + fonte + "</span>";
    pasta.appendChild(li);
    li.querySelector("input").addEventListener("change", function () { var v = cfg[campo] = this.checked; [].forEach.call(document.querySelectorAll('[data-mapa="' + campo + '"]'), function (i) { i.checked = v; }); guardar(); desenhar(); });
  }
  itemMapa("liga-radares", "mapaRadar", "📷 Radares", RD.lista.length + " locais ativos na cidade de São Paulo. Aproxime o mapa para ver. O número é o limite de velocidade; toque para ver o que o radar fiscaliza.",
    'Fonte: <a href="https://www.cetsp.com.br/consultas/fiscalizacao-eletronica-do-transito.aspx" target="_blank" rel="noopener">CET-SP</a> (CC-BY 4.0), dados até ' + esc(RD.ate));
  itemMapa("liga-alturas", "mapaAltura", "↕️ Altura de viadutos e pontes", (AL.noMapa || 0) + " dos " + (AL.total || 0) + " locais da lista da CET. Os outros não aparecem porque o ponto exato não foi confirmado: siga sempre a placa." + (AE.locais ? " No resto do estado, " + AE.locais + " locais do cadastro da ARTESP: ali a placa pode ser até 0,5 m menor." : "") + " Vermelho: baixo para o seu caminhão cadastrado.",
    "Fontes: CET-SP, dezembro de 2026" + (AE.ate ? "; ARTESP, " + esc(AE.ate) : "") + " · ruas: OpenStreetMap");
  if (CD.cidades.length && el("ufCapitalSP")) {
    var cid = document.createElement("div"); cid.id = "ufCidadesRadarSP"; cid.className = "ufs"; cid.innerHTML = '<p class="uf-cidade">Radares em outras cidades</p>';
    el("ufCapitalSP").insertAdjacentElement("afterend", cid);
    itemMapa("liga-radares-cidades", "mapaCidades", "📷 Radares de outras cidades", CD.cidades.map(function (c) { return c.nome + " (" + c.lista.length + ")"; }).join(", ") + ". Só os locais confirmados na rua: a prefeitura pode ter outros. Aproxime o mapa para ver.",
      "Fontes: " + CD.cidades.map(function (c) { return '<a href="' + esc(c.url) + '" target="_blank" rel="noopener">' + esc(c.fonte) + "</a> (" + esc(c.ate) + ")"; }).join(", ") + " · ruas: OpenStreetMap · números de rua: IBGE, Censo 2022", cid);
  }
  if ((DR.lista.length || PR.lista.length) && el("ufCapitalSP")) {
    var rod = document.createElement("div"); rod.id = "ufRodoviasSP"; rod.className = "ufs"; rod.innerHTML = '<p class="uf-cidade">Rodovias estaduais e federais</p>';
    el("ufCapitalSP").insertAdjacentElement("afterend", rod);
    itemMapa("liga-radares-rodovia", "mapaRodovia", "📷 Radares das rodovias", "Estaduais (" + DR.lista.length + ") e federais com concessionária (" + PR.lista.length + "): Dutra, Régis Bittencourt, Fernão Dias, Rio-Santos e BR-153. Só os radares fixos ativos que confirmamos na pista. Aproxime o mapa para ver. O número é o limite para caminhão (ou para carro, se você escolheu carro). Radar portátil não aparece.",
      'Fonte: <a href="https://dersp.der.sp.gov.br/WebSite/MalhaRodoviaria/PesquisaRadar.aspx" target="_blank" rel="noopener">DER-SP</a> (CC-BY 4.0), ' + esc(DR.ate) + ', e <a href="https://www.gov.br/prf/pt-br/assuntos/fiscalizacao-de-velocidade/radares-fixos" target="_blank" rel="noopener">PRF</a>, ' + esc(PR.ate) + " · ruas: OpenStreetMap", rod);
  }

  // Outros estados: um item na pasta de cada um; todos ligam e desligam junto com o de São Paulo
  if (RL.pastaEstado) {
    var somaUF = {}; [PB, DN].forEach(function (F) { Object.keys(F.ufs).forEach(function (uf) { somaUF[uf] = (somaUF[uf] || 0) + F.ufs[uf].length; }); });
    ES.cidades.forEach(function (c) { somaUF[c.uf] = (somaUF[c.uf] || 0) + c.lista.length; });
    Object.keys(PB.ufs).forEach(function (uf) {
      var L = PB.ufs[uf], brs = []; L.forEach(function (r) { var b = r[6].replace(" ", "-"); if (brs.indexOf(b) < 0) brs.push(b); });
      itemMapa("liga-radares-" + uf, "mapaRodovia", "📷 Radares das rodovias federais", L.length + " pontos em rodovias com concessionária: " + brs.join(", ") + ". Só os radares fixos ativos que confirmamos na pista. Aproxime o mapa para ver. Radar portátil não aparece.",
        'Fonte: <a href="https://www.gov.br/prf/pt-br/assuntos/fiscalizacao-de-velocidade/radares-fixos" target="_blank" rel="noopener">PRF</a>, ' + esc(PB.ate) + " · ruas: OpenStreetMap", RL.pastaEstado(uf));
    });
    Object.keys(DN.ufs).forEach(function (uf) {
      var L = DN.ufs[uf], brs = []; L.forEach(function (r) { var b = r[6].replace(" ", "-"); if (brs.indexOf(b) < 0) brs.push(b); });
      itemMapa("liga-radares-dnit-" + uf, "mapaRodovia", "📷 Radares das rodovias do DNIT", L.length + " locais em rodovias federais sem concessionária: " + brs.join(", ") + ". Só os que confirmamos na pista e com estudo de radar já instalado; pode haver outros. Aproxime o mapa para ver.",
        'Fonte: <a href="https://servicos.dnit.gov.br/multas/informacoes/equipamentos-fiscalizacao" target="_blank" rel="noopener">DNIT</a>, ' + esc(DN.ate) + " · ruas: OpenStreetMap", RL.pastaEstado(uf));
    });
    ES.cidades.forEach(function (c, i) {
      itemMapa("liga-radares-est-" + i, c.rod ? "mapaRodovia" : "mapaCidades", "📷 Radares: " + esc(c.rod ? c.nome.toLowerCase() : c.nome), c.lista.length + " locais que confirmamos na via; o órgão pode ter outros. A lista traz um limite só, sem separar caminhão. Aproxime o mapa para ver.",
        'Fonte: <a href="' + esc(c.url) + '" target="_blank" rel="noopener">' + esc(c.fonte) + "</a> (" + esc(c.ate) + ") · ruas: OpenStreetMap", RL.pastaEstado(c.uf));
    });
    // SP: soma tudo (capital, DER, PRF, cidades e DNIT), não só o DNIT
    if (somaUF.SP) somaUF.SP = radares.length - Object.keys(somaUF).reduce(function (n, uf) { return uf === "SP" ? n : n + somaUF[uf]; }, 0);
    Object.keys(somaUF).forEach(function (uf) { var q = document.querySelector("#uf-" + uf + " summary small"); if (q) q.textContent = (q.textContent ? q.textContent + " · " : "") + somaUF[uf] + " radares"; });
  }

  /* ---------- Menu ☰ › avisos na viagem ---------- */
  var item = X.itemMenu("btnRadares", "📷", "Radares e altura das pontes", "", "btnTempos", tela);
  function atualizarMenu() { var m = item.querySelector("small"); if (m) m.textContent = "Radar: " + (cfg.avisoRadar ? "avisa" : "desligado") + " · Altura: " + (cfg.avisoAltura ? "avisa" : "desligado"); }
  atualizarMenu();
  function tela() {
    if (nav.ativo && !X.parado()) { RL.avisoRapido("🚚 Pare o caminhão para mudar os avisos."); return; }
    function par(campo) {
      return '<div class="x-grade"><button type="button" class="x-btn" data-c="' + campo + '" data-v="1" aria-pressed="' + cfg[campo] + '">🔔 Avisar</button>' +
        '<button type="button" class="x-btn" data-c="' + campo + '" data-v="0" aria-pressed="' + !cfg[campo] + '">🔕 Não avisar</button></div>';
    }
    var c = alturaCaminhao();
    var t = X.janela("telaRadares", "📷 Radares e altura das pontes",
      '<span class="x-rot">Radar na viagem</span>' + par("avisoRadar") + '<span class="x-rot">Viaduto mais baixo que o caminhão</span>' + par("avisoAltura") +
      '<p class="off-txt" style="font-size:14px">Radares: <b>cidade de São Paulo, rodovias estaduais de SP, rodovias federais com concessionária em SP' + (Object.keys(PB.ufs).length ? ", " + Object.keys(PB.ufs).join(", ") : "") + (Object.keys(DN.ufs).length ? ", rodovias do DNIT em " + Object.keys(DN.ufs).join(" e ") + " (em parte)" : "") + (CD.cidades.length ? " e parte dos radares de " + esc(CD.cidades.map(function (c) { return c.nome; }).join(", ")) : "") + (ES.cidades.length ? ". Outros estados, em parte: " + esc(ES.cidades.map(function (c) { return c.rod ? c.nome.toLowerCase() + " (" + c.uf + ")" : c.nome; }).join(", ")) : "") + '</b>. Altura: <b>cidade de São Paulo' + (AE.locais ? " e " + AE.locais + " passagens por baixo de rodovias estaduais com concessionária" : "") + '</b>. O app fala, mostra uma faixa e faz um círculo no mapa quando você está chegando. Durante a navegação, se você for na direção de um viaduto mais baixo que o caminhão, <b>mesmo fora da rota</b>, toca um alarme. A rota já sai desviando desses viadutos quando existe outro caminho permitido. ' +
      (c ? "Seu caminhão cadastrado tem <b>" + numM(c, 2) + "</b> de altura." : "<b>Cadastre o seu caminhão</b> para receber o aviso de altura.") +
      (AB.lista.length ? " Em outras cidades, " + AB.lista.length + " limites oficiais: " + esc(AB.lista.map(function (x) { return x.cidade; }).filter(function (x, i, t) { return t.indexOf(x) === i; }).join(", ")) + "." : "") + "</p><p class=\"off-txt\" style=\"font-size:14px\">Nem todo radar ou viaduto está na lista, e obras podem mudar a altura. Siga sempre as placas. Fontes: CET-SP (radares até " + esc(RD.ate) + "; alturas de dezembro de 2026), " + (AE.ate ? "ARTESP (alturas fora da capital, " + esc(AE.ate) + "), " : "") + "DER-SP (rodovias estaduais, " + esc(DR.ate) + "), PRF (rodovias federais, " + esc(PR.ate) + "), DNIT, órgãos estaduais e prefeituras.</p>");
    [].forEach.call(t.querySelectorAll("[data-c]"), function (b) { b.onclick = function () { cfg[b.getAttribute("data-c")] = b.getAttribute("data-v") === "1"; guardar(); atualizarMenu(); tela(); }; });
  }
  desenhar();
  window.RLRadares = { cfg: cfg, noCaminho: daRota, baixas: baixas, passo: passo, desenhar: desenhar, radares: radares, alturas: alturas, alturaCaminhao: alturaCaminhao, viadutoNaFrente: viadutoNaFrente };
})();
