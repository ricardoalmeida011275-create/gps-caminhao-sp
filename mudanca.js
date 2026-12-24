/* =====================================================================
   Mudança de endereço do Rota Liberada.
   Antigo: ricardoalmeida011275-create.github.io/gps-caminhao-sp/
   Novo:   rota.topvtrine.com
   Favoritos, medidas, histórico e teste ficam guardados por endereço, no
   aparelho. O endereço antigo leva uma CÓPIA para o novo na parte do link
   depois do "#", que o navegador não envia a nenhum servidor. Fotos dos
   comprovantes não cabem no link: vão de uma janela para a outra
   (receber.html). Nada é apagado no antigo; o novo só preenche o que falta.
   Precisa ser o primeiro script da página.
   ===================================================================== */
(function () {
  "use strict";
  var ANTIGO = "https://ricardoalmeida011275-create.github.io";
  var NOVO = "https://rota.topvtrine.com";
  var P = "rotaCaminhaoSP.";
  var ID = "mudancaRota.id", FOI = "mudancaRota.foi", VEIO = "mudancaRota.veio";
  var INICIO = "rotaLiberada.testeInicio";
  // Não vão: o mapa baixado (fica no outro endereço) e cópias que o app busca de novo
  var NAO_LEVA = [P + "mapaOffline", P + "mapasUF", P + "dicaMapaOffline", P + "lugares4", P + "postos", P + "chaveTesteTomTom"];
  var LIMITE = 900000;
  var BUSCA = location.search;

  function ler(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function gravar(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function nossa(k) { return /^(rotaCaminhaoSP($|\.)|rotaLiberada\.|favoritos$|chaveAcesso:rota$)/.test(k) && NAO_LEVA.indexOf(k) < 0; }
  function aoAbrir(fn) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn); else fn(); }
  function cartao(html) {
    var t = document.createElement("div");
    t.style.cssText = "position:fixed;inset:0;z-index:2147483647;background:rgba(10,12,14,.82);display:flex;align-items:center;justify-content:center;padding:18px;overflow:auto;visibility:visible;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif";
    t.setAttribute("role", "dialog"); t.setAttribute("aria-modal", "true");
    t.innerHTML = '<div style="background:#fff;color:#1d2733;border-radius:20px;padding:22px 20px;width:100%;max-width:420px;font-size:1.05rem;line-height:1.45">' + html + "</div>";
    document.body.appendChild(t);
    return t;
  }
  function botao(id, txt, leve) {
    return '<button type="button" id="' + id + '" style="display:block;width:100%;margin-top:12px;padding:15px;border:0;border-radius:14px;font-size:1.1rem;font-weight:800;cursor:pointer;' +
      (leve ? "background:#e8eef4;color:#0d3554" : "background:#ffd400;color:#14171a") + '">' + txt + "</button>";
  }

  /* ---------- Endereço antigo ---------- */
  function montarPacote() {
    var id = ler(ID), d = {};
    if (!id) { id = Date.now().toString(36) + Math.random().toString(36).slice(2, 10); if (!gravar(ID, id)) return null; }
    for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (nossa(k)) d[k] = localStorage.getItem(k); }
    return { v: 1, id: id, d: d, mapa: !!ler(P + "mapaOffline") };
  }
  function link(pacote) { return NOVO + "/" + BUSCA + "#mudanca=" + encodeURIComponent(JSON.stringify(pacote)); }
  function partir(pacote) { gravar(FOI, "1"); location.replace(link(pacote)); }
  // Fotos dos comprovantes guardadas neste endereço
  function fotos() {
    return new Promise(function (ok) {
      if (!window.indexedDB) { ok([]); return; }
      var rq, lista = [];
      try { rq = indexedDB.open("rotaLiberadaFotos"); } catch (e) { ok([]); return; }
      rq.onupgradeneeded = function () { rq.transaction.abort(); };   // não existia: não cria
      rq.onerror = function () { ok([]); };
      rq.onsuccess = function () {
        var db = rq.result;
        if (!db.objectStoreNames.contains("fotos")) { db.close(); ok([]); return; }
        var c = db.transaction("fotos").objectStore("fotos").openCursor();
        c.onsuccess = function () { var x = c.result; if (x) { lista.push({ id: x.key, foto: x.value }); x.continue(); } else { db.close(); ok(lista); } };
        c.onerror = function () { db.close(); ok(lista); };
      };
    });
  }
  // Com fotos (ou dados demais para o link): leva por uma janela, com um toque da pessoa
  function levarPorJanela(pacote, lista) {
    aoAbrir(function () {
      var t = cartao('<h2 style="margin:0 0 8px;font-size:1.35rem">O Rota Liberada mudou de endereço</h2><p style="margin:8px 0">Toque para levar tudo: favoritos, medidas do caminhão, histórico' +
        (lista.length ? " e <strong>" + lista.length + (lista.length === 1 ? " foto" : " fotos") + " de comprovante</strong>" : "") + ". Nada é apagado.</p>" +
        '<p id="mudMsg" style="margin:8px 0;font-weight:700;color:#b3261e"></p>' + botao("mudLevar", "Levar tudo") + botao("mudDepois", "Agora não", true));
      t.querySelector("#mudDepois").onclick = function () { t.remove(); };
      t.querySelector("#mudLevar").onclick = function () {
        var bt = this, msg = t.querySelector("#mudMsg"), i = -1, relogio;
        var w = window.open(NOVO + "/receber.html");
        function falhou() {
          window.removeEventListener("message", ouvir); clearTimeout(relogio); try { w.close(); } catch (e) {}
          bt.disabled = false; bt.textContent = "Tentar de novo"; msg.textContent = "Não deu para levar agora. Nada se perdeu: pode continuar usando aqui.";
        }
        function esperar() { clearTimeout(relogio); relogio = setTimeout(falhou, 25000); }
        function ouvir(ev) {
          if (ev.origin !== NOVO || ev.source !== w || !ev.data) return;
          if (ev.data.mudanca === "erro") { falhou(); return; }
          if (ev.data.mudanca !== "pronto" && ev.data.mudanca !== "guardei") return;
          esperar(); i++;
          if (i < lista.length) w.postMessage({ mudanca: "foto", id: lista[i].id, foto: lista[i].foto }, NOVO);
          else if (i === lista.length) w.postMessage({ mudanca: "dados", pacote: pacote }, NOVO);
          else {
            clearTimeout(relogio); window.removeEventListener("message", ouvir);
            gravar(FOI, "1"); try { w.close(); } catch (e) {}
            location.replace(NOVO + "/" + BUSCA);
          }
        }
        if (!w) { msg.textContent = "O navegador bloqueou a janela. Toque de novo e permita."; return; }
        bt.disabled = true; bt.textContent = "Levando…"; msg.textContent = "";
        window.addEventListener("message", ouvir); esperar();
      };
    });
  }
  function sair() {
    var raiz = document.documentElement, pacote;
    var mostrar = function () { raiz.style.visibility = ""; };
    raiz.style.visibility = "hidden";
    if (ler(FOI)) {   // já mudou: vai direto, até sem internet
      pacote = montarPacote();
      if (pacote && link(pacote).length <= LIMITE) location.replace(link(pacote)); else location.replace(NOVO + "/" + BUSCA);
      return;
    }
    // Primeira vez: só muda se o endereço novo estiver mesmo no ar. Senão, o app abre aqui como sempre.
    var desistiu = false, controle = window.AbortController ? new AbortController() : null;
    var relogio = setTimeout(function () { desistiu = true; if (controle) controle.abort(); mostrar(); }, 5000);
    fetch(NOVO + "/endereco.json?t=" + Date.now(), { cache: "no-store", redirect: "error", signal: controle ? controle.signal : undefined })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (!j || j.app !== "rota") throw new Error("endereço novo fora do ar"); return fotos(); })
      .then(function (lista) {
        if (desistiu) return;
        clearTimeout(relogio);
        pacote = montarPacote();
        if (!pacote) { mostrar(); return; }
        if (!lista.length && link(pacote).length <= LIMITE) { partir(pacote); return; }
        mostrar(); levarPorJanela(pacote, lista);
      })
      .catch(function () { clearTimeout(relogio); mostrar(); });
  }

  /* ---------- Endereço novo ---------- */
  function json(t) { try { return JSON.parse(t); } catch (e) { return null; } }
  function mesmoLugar(a, b) { return a && b && Math.abs(a.lat - b.lat) < 0.0002 && Math.abs(a.lon - b.lon) < 0.0002; }
  // Só preenche o que falta. Devolve false se o aparelho não aceitou guardar.
  function receber(pacote) {
    if (!pacote || pacote.v !== 1 || !pacote.id || typeof pacote.d !== "object" || !pacote.d) return true;
    if (ler(VEIO) === String(pacote.id)) return true;
    var tudo = true;
    // Só abriu o endereço novo, sem usar: o que veio do antigo vale mais que os valores iniciais daqui
    var semUso = ["favoritos", P + "caminhao", P + "recentes", P + "viagens", P + "conta", "rotaLiberada.fundador", "chaveAcesso:rota"].every(function (k) {
      var x = json(ler(k)); return !x || (Array.isArray(x) && !x.length);
    });
    Object.keys(pacote.d).forEach(function (k) {
      var v = pacote.d[k], aqui = ler(k);
      if (!nossa(k) || typeof v !== "string") return;
      if (aqui === null) { if (!gravar(k, v)) tudo = false; return; }
      if (k === INICIO) { var a = Number(json(aqui)) || Infinity, b = Number(json(v)) || Infinity; if (b < a) gravar(k, v); return; }   // o teste não recomeça
      if (semUso && k !== "favoritos") { if (!gravar(k, v)) tudo = false; return; }
      if (k === "favoritos") {   // junta os dois, sem repetir
        var la = json(aqui), lb = json(v);
        if (Array.isArray(la) && Array.isArray(lb) && !gravar(k, JSON.stringify(la.concat(lb.filter(function (f) { return !la.some(function (g) { return mesmoLugar(f, g); }); }))))) tudo = false;
      }
    });
    if (!tudo) return false;
    gravar(VEIO, String(pacote.id));
    var f = json(pacote.d.favoritos);
    if ((f && f.length) || pacote.d[P + "caminhao"] || pacote.d[P + "conta"] || pacote.d["rotaLiberada.fundador"] || pacote.d["chaveAcesso:rota"])
      gravar("mudancaRota.avisar", JSON.stringify({ mapa: !!pacote.mapa, conta: !!json(pacote.d[P + "conta"]) }));
    return true;
  }
  function chegar() {
    var m = /^#mudanca=(.+)$/.exec(location.hash), falta = false;
    if (m) {
      var pacote = null;
      try { pacote = JSON.parse(decodeURIComponent(m[1])); } catch (e) { /* link incompleto */ }
      history.replaceState(null, "", location.pathname + location.search);   // tira os dados do link na hora
      var confia = document.referrer.indexOf(ANTIGO + "/") === 0;
      if (pacote && (confia || ler(VEIO) === String(pacote.id) || window.confirm("Este link traz favoritos e medidas do endereço antigo do Rota Liberada. Aceite só se foi você quem abriu o app antigo. Quer trazer?"))) falta = !receber(pacote);
    }
    var a = json(ler("mudancaRota.avisar"));
    if (falta) aoAbrir(function () {
      var t = cartao("<h2 style=\"margin:0 0 8px;font-size:1.35rem\">Faltou espaço no aparelho</h2><p>Parte dos seus dados não veio. Nada se perdeu: libere espaço e abra o ícone antigo de novo.</p>" + botao("mudOk", "Entendi"));
      t.querySelector("#mudOk").onclick = function () { t.remove(); };
    });
    else if (a) aoAbrir(function () {
      var iphone = /iphone|ipad|ipod/i.test(navigator.userAgent);
      var t = cartao('<h2 style="margin:0 0 8px;font-size:1.35rem">O Rota Liberada mudou de endereço</h2><p style="margin:8px 0">Agora é <strong>rota.topvtrine.com</strong>. Seus favoritos, as medidas do caminhão e o histórico vieram junto.</p>' +
        '<ul style="padding-left:20px;margin:8px 0"><li>Quando o celular pedir, <strong>permita a localização</strong>.</li>' +
        (a.conta ? "<li>Se usava conta Google, entre de novo pelo menu.</li>" : "") + (a.mapa ? "<li>Baixe de novo o mapa sem internet pelo menu.</li>" : "") +
        "<li>" + (iphone ? "Pode continuar abrindo pelo mesmo ícone." : "Instale o ícone novo e apague o antigo.") + "</li></ul>" + botao("mudOk", "Entendi"));
      t.querySelector("#mudOk").onclick = function () { try { localStorage.removeItem("mudancaRota.avisar"); } catch (e) {} t.remove(); };
    });
  }

  window.MudancaRota = { ANTIGO: ANTIGO, receber: receber };
  if (/\/receber\.html$/.test(location.pathname)) return;   // a página receber.html cuida do resto
  if (location.origin === ANTIGO) sair();
  else if (location.origin === NOVO) chegar();
})();
