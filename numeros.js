/* =====================================================================
   NÚMERO DAS CASAS CONFERIDO COM O IBGE (pedido de 26/12/2026)
   A TomTom às vezes põe o número no lugar errado (Estrada Pimentas-São Miguel, 1000: uns 200 m) ou inventa
   o mesmo número em outro ponto da rua (Av. Cangaíba, 3734: cinco linhas iguais).
   Fonte oficial: IBGE, Cadastro Nacional de Endereços (CNEFE), Censo 2022, com a coordenada de cada endereço.
   Arquivos: numeros/<código da cidade>/<00..ff>.json (gerador em dados-enderecos-ibge\gera.py). Cada um traz
   { "rua sem acento": [[cep, [número, lat, lon, e daí em diante só as diferenças]], ...] }, lat/lon x 100.000.
   Só vai para a internet o pedido do arquivo (um de 256 por cidade), nunca o endereço digitado.
   ===================================================================== */
(function () {
  var CIDADES = { "sao paulo|SP": "3550308", "guarulhos|SP": "3518800" };
  var PERTO = 100;       // até aqui o ponto do mapa já está bom: não mexe
  var LONGE = 800;       // sem CEP igual, só aceita até aqui (mais longe pode ser outra rua com o mesmo nome)
  var guardados = {};
  function norm(s) { return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); }
  function arquivo(rua) { var h = 5381; for (var i = 0; i < rua.length; i++) h = ((Math.imul(h, 33) ^ rua.charCodeAt(i)) >>> 0); return ("0" + (h & 255).toString(16)).slice(-2); }
  function metros(a, b) { return Math.hypot((a.lat - b.lat) * 110574, (a.lon - b.lon) * 111320 * Math.cos(a.lat * Math.PI / 180)); }
  function pegar(cod, rua) {
    var u = "numeros/" + cod + "/" + arquivo(rua) + ".json";
    if (!guardados[u]) {
      var c = window.AbortController ? new AbortController() : null, t = c ? setTimeout(function () { c.abort(); }, 5000) : null;
      guardados[u] = fetch(u, c ? { signal: c.signal } : {}).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) { clearTimeout(t); return j; });
      guardados[u].catch(function () { clearTimeout(t); delete guardados[u]; });
    }
    return guardados[u];
  }
  // Onde fica o número n nesta lista (ou null, se a numeração dela não chega lá)
  function noTrecho(l, n) {
    var a = null, x = 0, y = 0, z = 0;
    for (var i = 0; i < l.length; i += 3) {
      x += l[i]; y += l[i + 1]; z += l[i + 2];
      var p = { n: x, lat: y / 1e5, lon: z / 1e5 };
      if (x === n) return p;
      if (x > n) {
        if (!a || x - a.n > 200 || metros(a, p) > 400) return null;
        var t = (n - a.n) / (x - a.n);
        return { n: n, lat: a.lat + t * (p.lat - a.lat), lon: a.lon + t * (p.lon - a.lon) };
      }
      a = p;
    }
    return null;
  }
  function achar(grupos, it, n) {
    var cep = String(it.cep || "").replace(/\D/g, ""), l = [];
    (grupos || []).forEach(function (g) {
      var p = noTrecho(g[1], n); if (!p) return;
      p.d = metros(it, p); p.cep = g[0]; p.igual = g[0] === cep && !it.duvidosa;
      if (p.igual || p.d <= LONGE) l.push(p);
    });
    return l.sort(function (a, b) { return (b.igual ? 1 : 0) - (a.igual ? 1 : 0) || a.d - b.d; })[0] || null;
  }
  // Confere os resultados com número. Sem internet ou sem a cidade na lista: devolve como veio.
  window.NumerosIBGE = {
    cidades: CIDADES,
    conferir: function (itens, numero) {
      var n = parseInt(numero, 10);
      if (!(n > 0)) return Promise.resolve(itens);
      return Promise.all((itens || []).map(function (it) {
        var cod = CIDADES[norm(it.cidade) + "|" + it.uf];
        if (!cod || !it.rua || parseInt(it.numero, 10) !== n || (it.tipo !== "exato" && it.tipo !== "faixa")) return it;
        var rua = norm(it.rua);
        return pegar(cod, rua).then(function (j) {
          var p = achar(Object.prototype.hasOwnProperty.call(j, rua) ? j[rua] : null, it, n);
          if (!p) return it;
          var duvida = it.duvidosa; it.ibge = true; it.duvidosa = false; it.eraDuvidosa = duvida;
          if (p.d > (duvida ? 40 : PERTO)) { it.lat = +p.lat.toFixed(6); it.lon = +p.lon.toFixed(6); it.cep = p.cep; it.movido = Math.round(p.d); }
          return it;
        }, function () { return it; });
      })).then(function (l) {
        // O mesmo número na mesma rua: fica um só (o conferido vem antes do duvidoso)
        var vistos = [];
        function nota(i) { return (i.duvidosa || i.eraDuvidosa ? 1e6 : 0) + (i.movido || 0); }   // o ponto que já estava certo ganha do que precisou de correção
        return l.slice().sort(function (a, b) { return (b.ibge ? 1 : 0) - (a.ibge ? 1 : 0) || nota(a) - nota(b); }).filter(function (it) {
          if (!it.numero || (it.tipo !== "exato" && it.tipo !== "faixa")) return true;
          var igual = vistos.some(function (v) {
            return norm(v.rua) === norm(it.rua) && norm(v.cidade) === norm(it.cidade) && String(v.numero) === String(it.numero) && (it.duvidosa || metros(v, it) < 150);
          });
          if (!igual) vistos.push(it);
          return !igual;
        });
      });
    }
  };
})();
