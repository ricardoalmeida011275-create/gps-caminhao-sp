/* Comunidades: a rota de caminhão E de carro nunca corta por dentro (regra do Ricardo, 01/01/2027).
   Só entra se a saída ou o destino ficar lá dentro. Via expressa, avenida principal e túnel que só cruzam a área continuam valendo
   (já vêm recortados em comunidades-dados.js). Fonte: IBGE, Censo 2022. O mapa pode não ter tudo: nunca dizer que um caminho é seguro. */
(function () {
  "use strict";
  var D = window.COMUNIDADES_BR;
  if (!D || !D.c) return;
  var MIN = 30, GR = 0.02, lista = null, grade = null;
  function ler(s) {
    var r = [], i = 0, x = 0, y = 0;
    function num() { var b, d = 0, k = 0; do { b = s.charCodeAt(i++) - 63; d |= (b & 31) << k; k += 5; } while (b >= 32); return d & 1 ? ~(d >> 1) : d >> 1; }
    while (i < s.length) { y += num(); x += num(); r.push([x / 1e5, y / 1e5]); }
    return r;
  }
  function preparar() {
    if (lista) return;
    lista = []; grade = {};
    D.c.forEach(function (t, id) {
      var an = t.split(" ").map(ler), b = [180, 90, -180, -90];
      an.forEach(function (r) { r.forEach(function (p) { if (p[0] < b[0]) b[0] = p[0]; if (p[1] < b[1]) b[1] = p[1]; if (p[0] > b[2]) b[2] = p[0]; if (p[1] > b[3]) b[3] = p[1]; }); });
      var c = { id: id, aneis: an, caixa: b }; lista.push(c);
      for (var i = Math.floor(b[0] / GR); i <= Math.floor(b[2] / GR); i++) for (var j = Math.floor(b[1] / GR); j <= Math.floor(b[3] / GR); j++) (grade[i + "," + j] = grade[i + "," + j] || []).push(c);
    });
  }
  function contem(c, x, y) {
    var b = c.caixa, d = false;
    if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) return false;
    c.aneis.forEach(function (r) {
      for (var i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) d = !d;
    });
    return d;
  }
  function dentro(x, y) {
    preparar();
    var g = grade[Math.floor(x / GR) + "," + Math.floor(y / GR)];
    if (g) for (var i = 0; i < g.length; i++) if (contem(g[i], x, y)) return g[i];
    return null;
  }
  // A ponta (saída ou destino) fica dentro? Olha também 25 m em volta: o endereço costuma cair na calçada
  function daPonta(p) {
    if (!p) return [];
    var kx = 1 / (111320 * Math.cos(p.lat * Math.PI / 180)), ky = 1 / 110574, l = [];
    [[0, 0], [25, 0], [-25, 0], [0, 25], [0, -25]].forEach(function (d) { var c = dentro(p.lon + d[0] * kx, p.lat + d[1] * ky); if (c && l.indexOf(c) < 0) l.push(c); });
    return l;
  }
  function dist(c, x, y) {   // metros até a borda
    var kx = 111320 * Math.cos(y * Math.PI / 180), ky = 110574, m = 1e9;
    c.aneis.forEach(function (r) {
      for (var i = 0, j = r.length - 1; i < r.length; j = i++) {
        var ax = (r[j][0] - x) * kx, ay = (r[j][1] - y) * ky, dx = (r[i][0] - r[j][0]) * kx, dy = (r[i][1] - r[j][1]) * ky, q = dx * dx + dy * dy;
        var t = q ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / q)) : 0; m = Math.min(m, Math.hypot(ax + dx * t, ay + dy * t));
      }
    });
    return m;
  }
  // Metros da rota por dentro de comunidades, fora as da saída e do destino
  function naRota(coords, orig, dest) {
    var o = { metros: 0, areas: [], destino: daPonta(dest).length > 0, saida: daPonta(orig).length > 0 }, livres = daPonta(orig).concat(daPonta(dest)), por = {};
    for (var i = 1; i < (coords || []).length; i++) {
      var a = coords[i - 1], b = coords[i], m = Math.hypot((b[0] - a[0]) * 111320 * Math.cos(a[1] * Math.PI / 180), (b[1] - a[1]) * 110574), n = Math.max(1, Math.ceil(m / 12));
      for (var k = 0; k < n; k++) {
        var x = a[0] + (b[0] - a[0]) * (k + 0.5) / n, y = a[1] + (b[1] - a[1]) * (k + 0.5) / n, c = dentro(x, y);
        if (!c || livres.indexOf(c) >= 0) continue;
        (por[c.id] = por[c.id] || { c: c, m: 0, pts: [] }).m += m / n; por[c.id].pts.push([x, y]);
      }
    }
    Object.keys(por).forEach(function (k) { if (por[k].m >= MIN) { o.areas.push(por[k]); o.metros += por[k].m; } });
    o.areas.sort(function (p, q) { return q.m - p.m; });
    return o;
  }
  // TomTom (só aceita caixas): a maior caixa que cabe na área em volta do ponto mais fundo da rota, sem encostar na avenida ao lado
  // Se a mesma comunidade voltar a aparecer (ids), fecha a caixa inteira dela, desde que não cubra a saída nem o destino
  function caixas(r, ids, pontas) {
    return r.areas.map(function (a) {
      var b = a.c.caixa, cobre = (pontas || []).some(function (p) { return p && p.lon >= b[0] && p.lon <= b[2] && p.lat >= b[1] && p.lat <= b[3]; });
      if (ids && ids[a.c.id] && !cobre) return b;
      if (ids) ids[a.c.id] = 1;
      var melhor = null, passo = Math.max(1, Math.floor(a.pts.length / 25));
      for (var i = 0; i < a.pts.length; i += passo) { var d = dist(a.c, a.pts[i][0], a.pts[i][1]); if (!melhor || d > melhor.d) melhor = { d: d, p: a.pts[i] }; }
      var f = Math.max(15, Math.min(600, melhor.d * 0.7)), dx = f / (111320 * Math.cos(melhor.p[1] * Math.PI / 180)), dy = f / 110574;
      return [melhor.p[0] - dx, melhor.p[1] - dy, melhor.p[0] + dx, melhor.p[1] + dy];
    });
  }
  // Nosso serviço de rotas aceita o desenho inteiro
  function poligonos(r) { return r.areas.map(function (a) { return { type: "MultiPolygon", coordinates: a.c.aneis.map(function (n) { return [n.concat([n[0]])]; }) }; }); }
  // Repete o pedido desviando até sair limpo (no máximo "vezes"). Sem saída: fica o caminho que passa menos por dentro.
  function pedirTomTom(pedir, pontos, orig, dest, ja, vezes) {
    var extra = [], melhor = null, ids = {};
    function vez(n) {
      return pedir((ja || []).concat(extra).slice(0, 10)).then(function (t) {
        if (!t) return melhor && melhor.t;
        var r = naRota(pontos(t), orig, dest);
        if (!melhor || r.metros < melhor.m) melhor = { t: t, m: r.metros };
        if (!r.metros || n >= vezes || (ja || []).length + extra.length >= 10) return melhor.t;
        extra = extra.concat(caixas(r, ids, [orig, dest]));
        return vez(n + 1);
      }, function (e) { if (melhor) return melhor.t; throw e; });
    }
    return vez(1);
  }
  // As que ficam no corredor entre saída e destino já vão no 1º pedido: o serviço tem limite por minuto para todos os motoristas juntos
  function noCorredor(orig, dest) {
    preparar();
    var kx = 111320 * Math.cos(orig.lat * Math.PI / 180), ky = 110574, dx = (dest.lon - orig.lon) * kx, dy = (dest.lat - orig.lat) * ky, q = dx * dx + dy * dy, t = Math.sqrt(q);
    if (t > 60000) return [];
    var F = Math.max(700, Math.min(3000, t * 0.2)), livres = daPonta(orig).concat(daPonta(dest)), l = [];
    lista.forEach(function (c) {
      if (livres.indexOf(c) >= 0) return;
      var b = c.caixa, x = ((b[0] + b[2]) / 2 - orig.lon) * kx, y = ((b[1] + b[3]) / 2 - orig.lat) * ky, k = q ? Math.max(0, Math.min(1, (x * dx + y * dy) / q)) : 0;
      var d = Math.hypot(x - dx * k, y - dy * k) - Math.hypot((b[2] - b[0]) * kx, (b[3] - b[1]) * ky) / 2;
      if (d < F) l.push({ c: c, d: d });
    });
    return l.sort(function (a, b) { return a.d - b.d; }).slice(0, 80);
  }
  function pedirNosso(pedir, orig, dest, vezes, prazoSeg) {
    var antes = noCorredor(orig, dest), extra = poligonos({ areas: antes }), ids = {}, melhor = null, fim = Date.now() + Math.max(4, prazoSeg || 25) * 1000;
    antes.forEach(function (a) { ids[a.c.id] = 1; });
    function vez(n) {
      return pedir(extra, Math.max(4, Math.round((fim - Date.now()) / 1000))).then(function (j) {
        var fs = (j && j.features) || [], ms = fs.map(function (f) { return naRota(f.geometry.coordinates, orig, dest); });
        if (!fs.length) return melhor ? melhor.j : j;
        var limpas = fs.filter(function (f, i) { return !ms[i].metros; });
        if (limpas.length) { j.features = limpas; return j; }
        var k = 0; ms.forEach(function (x, i) { if (x.metros < ms[k].metros) k = i; });
        if (!melhor || ms[k].metros < melhor.m) { j.features = [fs[k]]; melhor = { j: j, m: ms[k].metros }; }
        var novas = [];
        ms.forEach(function (x) { novas = novas.concat(x.areas.filter(function (a) { if (ids[a.c.id]) return false; ids[a.c.id] = 1; return true; })); });
        if (!novas.length || n >= vezes || Date.now() > fim - 2500) return melhor.j;
        extra = extra.concat(poligonos({ areas: novas }));
        return vez(n + 1);
      }, function (e) {
        if (melhor) return melhor.j;
        // Sem caminho com todas fechadas: começa de novo fechando só as que a rota usar
        if (e && e.status === 404 && antes.length && n === 1) { antes = []; extra = []; ids = {}; return vez(2); }
        throw e;
      });
    }
    return vez(1);
  }
  window.COMUN = { ler: ler, contem: contem, dentro: dentro, naRota: naRota, caixas: caixas, pedirTomTom: pedirTomTom, pedirNosso: pedirNosso, fonte: D.fonte,
    naTela: function (b) { preparar(); return lista.filter(function (c) { var q = c.caixa; return q[0] <= b[2] && q[2] >= b[0] && q[1] <= b[3] && q[3] >= b[1]; }); } };
})();
