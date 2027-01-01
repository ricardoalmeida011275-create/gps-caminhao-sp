// Faz o celular aceitar instalar o app e guarda a última versão para abrir sem internet.
const CACHE = "rota-caminhao-v212";
const ARQUIVOS = ["./", "./index.html", "./ganhos.js", "./amigo.js", "./fontes.js", "./parceria.js", "./dados-restricoes.js", "./restricoes-cidades.js", "./locais-sp.js", "./zer-sp.js", "./onibus-sp.js", "./bloqueios-sp.js", "./riscos-sp.js", "./riscos-estado-sp.js", "./riscos-rio.js", "./comunidades-dados.js", "./comunidades.js", "./comunidades-desenho.js", "./mapa-cores.js", "./alertas-cet.js", "./planos.js", "./caderno.js", "./assistente.js", "./extras.js", "./offline.js", "./mapa-limpo.js", "./velocidade.js", "./radares-sp.js", "./radares-der-sp.js", "./radares-prf-sp.js", "./radares-prf-br.js", "./radares-dnit.js", "./radares-estados.js", "./radares-cidades-sp.js", "./alturas-sp.js", "./alturas-estado-sp.js", "./alturas-estados.js", "./numeros.js", "./radares.js", "./chegada.js", "./estacoes-sp.js?v=80", "./lugares.js?v=80", "./motoristas.js", "./vozes.js", "./voltar.js", "./ordem-menu.js", "./nossos-apps.js", "./chave-acesso.js", "./mudanca.js", "./fundadores.js", "./conta.js", "./manifest.webmanifest", "./icones/logo-192.png", "./icones/logo-512.png"];
// Bibliotecas de fora (mapa, cálculos, letras, login): guardadas para o app abrir sem internet
const CACHE_LIBS = "rota-libs-v1";
const LIBS = [
  "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css",
  "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js",
  "https://cdn.jsdelivr.net/npm/leaflet-rotate@0.2.8/dist/leaflet-rotate.js",
  "https://cdnjs.cloudflare.com/ajax/libs/Turf.js/6.5.0/turf.min.js",
  "https://unpkg.com/protomaps-leaflet@5.1.0/dist/protomaps-leaflet.js"
];
const HOSTS_LIBS = ["cdnjs.cloudflare.com", "cdn.jsdelivr.net", "unpkg.com", "fonts.googleapis.com", "fonts.gstatic.com", "www.gstatic.com"];
// Os mapas baixados (offline.js: Grande SP e estados) ficam em caches separados, que só o app apaga
const MANTER = [CACHE, CACHE_LIBS, "rota-mapa-sp", "rota-mapas-uf"];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(ARQUIVOS))
      .then(() => caches.open(CACHE_LIBS)).then((c) => Promise.all(LIBS.map((u) =>
        c.match(u).then((tem) => tem || fetch(new Request(u, { mode: "no-cors" })).then((r) => c.put(u, r)).catch(() => {}))
      )))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((nomes) => Promise.all(nomes.filter((n) => n.indexOf("rota-") === 0 && MANTER.indexOf(n) < 0).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // Bibliotecas de fora: usa a cópia guardada (endereços com versão não mudam); sem cópia, busca e guarda
  if (url.origin !== self.location.origin) {
    if (HOSTS_LIBS.indexOf(url.hostname) < 0) return;
    if (url.hostname === "www.gstatic.com" && url.pathname.indexOf("/firebasejs/") !== 0) return;
    e.respondWith(
      caches.open(CACHE_LIBS).then((c) => c.match(req, { ignoreVary: true }).then((tem) => tem || fetch(req).then((resp) => {
        if (resp.ok || resp.type === "opaque") c.put(req, resp.clone());
        return resp;
      })))
    );
    return;
  }
  // Partes do mapa de SP e o teste de internet: sempre direto da internet (o app guarda o mapa do jeito dele)
  if (url.pathname.indexOf("/numeros/") >= 0 || url.pathname.indexOf("/mapa-sp/") >= 0 || url.pathname.indexOf("/videos/") >= 0) return;   // vídeos também: não ocupam a memória do celular
  // Resto do app: tenta a internet primeiro (dados sempre atualizados); sem internet, usa a cópia guardada.
  // Página principal com sinal fraco: se a internet demorar mais de 6 s, abre a cópia guardada (e atualiza por trás).
  const daRede = fetch(req).then((resp) => {
    if (resp.ok) { const copia = resp.clone(); caches.open(CACHE).then((c) => c.put(req, copia)); }
    return resp;
  });
  const reserva = () => caches.match(req).then((r) => r || caches.match("./index.html"));
  if (req.mode === "navigate") {
    e.respondWith(new Promise((ok) => {
      let feito = false;
      const t = setTimeout(() => { reserva().then((r) => { if (r && !feito) { feito = true; ok(r); } }); }, 6000);
      daRede.then((r) => { if (!feito) { feito = true; clearTimeout(t); ok(r); } })
        .catch(() => { clearTimeout(t); reserva().then((r) => { if (!feito) { feito = true; ok(r || Response.error()); } }); });
    }));
    return;
  }
  e.respondWith(daRede.catch(reserva));
});

// Tocou no aviso ("Rota liberada!", "Hora de sair!"): abre o app (ou traz para a frente)
self.addEventListener("notificationclick", (e) => {
  const msg = String(e.notification.tag || "").indexOf("msg-") === 0;   // mensagem do Ricardo: abre direto na conversa
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((lista) => {
    for (const c of lista) if ("focus" in c) { if (msg) c.postMessage({ rota: "abrirMensagens" }); return c.focus(); }
    return self.clients.openWindow(msg ? "./#mensagens" : "./");
  }));
});

/* Número no ícone com o app fechado (29/12/2026): o servidor avisa quando o Ricardo manda mensagem.
   Android: o número vem dos avisos que ainda não foram abertos, por isso cada mensagem tem o seu (msg-1, msg-2...).
   iPhone e computador: o número é posto direto no ícone (setAppBadge). Some quando a pessoa abre a conversa. */
self.addEventListener("push", (e) => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) {}
  const n = Math.max(1, Math.min(99, Number(d.n) || 1));
  e.waitUntil(self.clients.matchAll({ type: "window" }).then((lista) => {
    const aberto = lista.filter((c) => c.visibilityState === "visible");
    const fazer = [self.registration.showNotification(n === 1 ? "Nova mensagem do Ricardo" : n + " mensagens novas do Ricardo", {
      body: "Toque para ler no Rota Liberada.", icon: "icones/logo-192.png", badge: "icones/logo-192.png", tag: "msg-" + n, silent: aberto.length > 0
    })];
    if (self.navigator && self.navigator.setAppBadge) fazer.push(self.navigator.setAppBadge(n).catch(() => {}));
    return Promise.all(fazer).then(() => aberto.forEach((c) => c.postMessage({ rota: "mensagemNova" })));   // depois do aviso pronto, para a conversa aberta poder tirá-lo
  }));
});
