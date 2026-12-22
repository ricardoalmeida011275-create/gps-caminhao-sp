// Monta restricoes-cidades.js a partir do levantamento (PROGRESSO.md) + traçado das ruas no OpenStreetMap + limites do IBGE
import fs from "fs";
const OUT = process.argv[2] || "restricoes-cidades.js";
const CACHE = process.env.CACHE_CIDADES || "cache-cidades"; fs.mkdirSync(CACHE, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let nOvp = 0;
async function pegar(url0, corpo, nome) { let url = url0;
  const arq = CACHE + "/" + nome + ".json";
  if (fs.existsSync(arq)) return JSON.parse(fs.readFileSync(arq, "utf8"));
  for (let t = 0; t < 12; t++) {
    try {
      if (url0 === OVP) url = OVPS[(t + nOvp++) % OVPS.length];
      const r = await fetch(url, corpo ? { method: "POST", body: "data=" + encodeURIComponent(corpo), headers: { "User-Agent": "rota-liberada-montagem", "Content-Type": "application/x-www-form-urlencoded" } } : { headers: { "User-Agent": "rota-liberada-montagem" } });
      if (!r.ok) throw new Error(r.status);
      const j = await r.json(); if (j.remark && /error|timed out|out of memory/i.test(j.remark)) throw new Error("resposta incompleta: " + j.remark.slice(0, 60)); fs.writeFileSync(arq, JSON.stringify(j)); return j;
    } catch (e) { console.error("tentando de novo", nome, e.message); await sleep(Math.min(120000, 15000 * Math.pow(1.5, t))); }
  }
  throw new Error("falhou " + nome);
}
const OVP = "overpass";
const OVPS = ["https://overpass-api.de/api/interpreter"];
const todasRuas = {};
async function limiteIBGE(ibge) {
  const m = await pegar(`https://servicodados.ibge.gov.br/api/v3/malhas/municipios/${ibge}?formato=application/vnd.geo%2Bjson&qualidade=maxima`, null, "ibge3-" + ibge);
  return m.features ? m.features[0].geometry : m.geometry;
}
function dentroPol(p, g) {
  const pols = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
  return pols.some(pol => { let d = false; const r = pol[0];
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j];
      if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) d = !d; }
    return d; });
}
async function ruas(ibge, regex, nome) {
  if (!todasRuas[ibge]) {
    let filtro, g = null;
    if (ibge === "3106200") filtro = "(around:4800,-19.9245,-43.9352)";
    else {
      g = await limiteIBGE(ibge);
      const pts = (g.type === "Polygon" ? [g.coordinates] : g.coordinates).flat(2);
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
      filtro = `(${Math.min(...ys) - 0.005},${Math.min(...xs) - 0.005},${Math.max(...ys) + 0.005},${Math.max(...xs) + 0.005})`;
    }
    const q = `[out:json][timeout:180];way[highway][name]${filtro};out geom tags;`;
    let el = (await pegar(OVP, q, "caixa-" + ibge)).elements.filter(e => e.geometry);
    if (g) el = el.filter(e => { const m = e.geometry[Math.floor(e.geometry.length / 2)]; return dentroPol([m.lon, m.lat], g); });
    todasRuas[ibge] = el;
  }
  const partes = regex.split(/\|(?![^(]*\))/).map(x => new RegExp(norm(x), "i"));
  return todasRuas[ibge].filter(w => partes.some(r => r.test(norm(w.tags.name))));
}
async function lugar(ibge, nomeLugar) {
  const q = `[out:json][timeout:60];area["IBGE:GEOCODIGO"="${ibge}"]->.a;(node[place][name="${nomeLugar}"](area.a);way[place][name="${nomeLugar}"](area.a););out center;`;
  const e = (await pegar(OVP, q, "lugar-" + ibge + "-" + nomeLugar.replace(/\W/g, ""))).elements[0];
  if (!e) throw new Error("lugar não achado " + nomeLugar);
  return e.lat ? [e.lon, e.lat] : [e.center.lon, e.center.lat];
}
// distância em metros (aproximação plana)
function dist(a, b) { const k = 111320, c = Math.cos(a[1] * Math.PI / 180); return Math.hypot((a[0] - b[0]) * k * c, (a[1] - b[1]) * k); }
function norm(s) { return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }
// quebra a linha mantendo só os pontos que passam no filtro
function cortar(coords, ok) {
  const partes = []; let atual = [];
  coords.forEach(p => { if (ok(p)) atual.push(p); else { if (atual.length > 1) partes.push(atual); atual = []; } });
  if (atual.length > 1) partes.push(atual);
  return partes;
}
// ponto mais perto entre duas ruas (cruzamento)
function cruzamento(waysA, waysB) {
  let melhor = null, d = Infinity;
  waysA.forEach(a => a.c.forEach(p => waysB.forEach(b => b.c.forEach(q => { const x = dist(p, q); if (x < d) { d = x; melhor = p; } }))));
  if (d > 80) console.warn("  cruzamento longe:", Math.round(d), "m");
  return melhor;
}
// trecho entre dois pontos: projeção sobre o segmento AB entre 0 e 1 e perto da linha
function entre(A, B, folga = 250) {
  return p => {
    const k = 111320, c = Math.cos(A[1] * Math.PI / 180);
    const ax = 0, ay = 0, bx = (B[0] - A[0]) * k * c, by = (B[1] - A[1]) * k, px = (p[0] - A[0]) * k * c, py = (p[1] - A[1]) * k;
    const L2 = bx * bx + by * by, t = (px * bx + py * by) / L2;
    const dx = px - t * bx, dy = py - t * by;
    return t >= -0.02 && t <= 1.02 && Math.hypot(dx, dy) < folga;
  };
}

/* ======================= CIDADES ======================= */
const SEG_SEX = [1, 2, 3, 4, 5], SAB = [6], DOM = [0];
const C = [];
function cidade(o) { C.push(Object.assign({ rodada: 1, conferido: "2026-12-22", regras: [] }, o)); }

// ---------- CONFIRMADAS ----------
cidade({ id: "guarulhos", nome: "Guarulhos", uf: "SP", ibge: "3518800", status: "confirmada",
  fonte: { orgao: "Prefeitura de Guarulhos", doc: "Decreto nº 37.887", data: "01/04/2021", link: "https://www.guarulhos.sp.gov.br/06_prefeitura/leis/decretos_2021/37887decr.pdf", obs: "redação do Decreto 38.400/2021" },
  veiculos: "Proibido para caminhão. Livres: VUC (até 2,20 m de largura e 7,20 m de comprimento) e serviços de utilidade pública.",
  regras: [{ id: "trevo", nome: "Guarulhos – Trevo de Bonsucesso (ZRCC-TB)", curto: "Trevo de Bonsucesso (Guarulhos)", tipo: "via",
    hora: "Seg a sex 6h–9h e 17h–20h · Sáb 10h–14h", horarios: [{ dias: SEG_SEX, de: 6, ate: 9 }, { dias: SEG_SEX, de: 17, ate: 20 }, { dias: SAB, de: 10, ate: 14 }],
    vucLivre: true, desenho: { trevo: { a: "^Avenida Papa João Paulo I$", b: "Presidente Dutra", raio: 650 } } }] });

cidade({ id: "diadema", nome: "Diadema", uf: "SP", ibge: "3513801", status: "confirmada",
  fonte: { orgao: "Prefeitura de Diadema", doc: "Decreto nº 6.872", data: "05/07/2013", link: "https://eprocesso.diadema.sp.gov.br/atendimento/servico-info/55" },
  veiculos: "Proibido para caminhão com mais de 2,20 m de largura ou mais de 6,30 m de comprimento.",
  regras: [
    { id: "centro", nome: "Diadema – Centro", curto: "Centro de Diadema", tipo: "via", hora: "Seg a sex 6h–20h · Sáb 6h–14h",
      horarios: [{ dias: SEG_SEX, de: 6, ate: 20 }, { dias: SAB, de: 6, ate: 14 }], livreAte: { largura: 2.2, comprimento: 6.3 },
      ruas: ["^Rua São Manoel$", "^Rua Santo Antônio$", "^Rua São Francisco de Assis$", "^Rua São Joaquim$", "^Rua São Jorge$", "^Avenida São José$", "Art(h)?ur Sampaio Moreira$", "Izaurino Lopes da Silva$", "São Judas Tadeu$", "^Avenida Nossa Senhora das Vitórias$", "^Avenida Santa Maria$"] },
    { id: "eldorado", nome: "Diadema – Jardim Eldorado", curto: "Jd. Eldorado (Diadema)", tipo: "via", hora: "Seg a sex 6h–20h · Sáb 6h–14h",
      horarios: [{ dias: SEG_SEX, de: 6, ate: 20 }, { dias: SAB, de: 6, ate: 14 }], livreAte: { largura: 2.2, comprimento: 6.3 },
      ruas: ["Nossa Senhora dos Navegantes$", "Frei Ambrósio de Oliveira Luz$", "João Antônio (de )?Araújo$"] }] });

cidade({ id: "itapevi", nome: "Itapevi", uf: "SP", ibge: "3522505", status: "confirmada",
  fonte: { orgao: "Prefeitura de Itapevi", doc: "Decreto nº 4.956", data: "19/07/2013", link: "http://itapevi.sp.gov.br/wp-content/uploads/2019/03/n4.956-de-19-de-julho-de-2013.pdf" },
  veiculos: "Proibido para veículo de carga. Livres: VUC (até 2,20 m de largura e 6,30 m de comprimento), socorro, Correios, lixo, obras e serviços públicos.",
  regras: [{ id: "centro", nome: "Itapevi – Centro", curto: "Centro de Itapevi", tipo: "via", hora: "Seg a sex 7h–9h e 16h–20h · Sáb, dom e feriados 7h–14h",
    horarios: [{ dias: SEG_SEX, de: 7, ate: 9 }, { dias: SEG_SEX, de: 16, ate: 20 }, { dias: [6, 0], de: 7, ate: 14 }, { feriado: true, de: 7, ate: 14 }],
    livreAte: { largura: 2.2, comprimento: 6.3 }, perto: { lugar: "Itapevi", raio: 1600 },
    ruas: ["Presidente (Getúlio )?Vargas$", "Rube[nm]s? Caramez$", "Joaquim Nunes$", "Leopoldina (de )?Camargo$", "Bonifácio de Abreu$", "Cesário de Abreu$", "Irineu Chaluppe$", "Escolástica Chaluppe$", "Adalberto Montanher$", "Ferez Nacif Chaluppe$", "^Avenida Brasil$", "Estrada do Itaqui$", "Agostinho Ferreira Campos$", "^Rua Alvarenga$", "Carmem Silva de Almeida$", "Samuel da Rocha Galvão$", "Dimarães Antônio Sandei$", "Francisca Teixeira de Carvalho$", "Geraldo Vasques$", "Isola Bell?i Leonardi$", "Manoel Alves Mendes$", "^Rua João de Abreu$", "Pedro Luiz Garcia$", "Hugo Michelotti$", "Ari Barroso$", "Heloisa Hideko Koba$", "Cajueiros$"] }] });

cidade({ id: "itapecerica", nome: "Itapecerica da Serra", uf: "SP", ibge: "3522208", status: "confirmada",
  fonte: { orgao: "Prefeitura de Itapecerica da Serra", doc: "Decreto nº 2.184", data: "27/12/2010", link: "http://www.ecrie.com.br/sistema/conteudos/arquivo/arquivo_5_18102018164433.pdf" },
  veiculos: "Proibido para caminhões e carretas. Exceção só com Cartão-Caminhão da prefeitura (comércio local, combustível, perecíveis, socorro, serviços públicos, mudança).",
  regras: [{ id: "centro", nome: "Itapecerica da Serra – Centro", curto: "Centro de Itapecerica", tipo: "via", hora: "Seg a sex 5h–21h · Sáb 5h–14h",
    horarios: [{ dias: SEG_SEX, de: 5, ate: 21 }, { dias: SAB, de: 5, ate: 14 }], vucLivre: false,
    ruas: ["XV de Novembro$|Quinze de Novembro$", "Manoel Maximino da Rosa$", "^Rua Treze de Maio$|^Rua 13 de Maio$", "Ary Domingues Mandu$"] }] });

cidade({ id: "cajamar", nome: "Cajamar", uf: "SP", ibge: "3509205", status: "confirmada",
  fonte: { orgao: "Prefeitura de Cajamar (DEMUTRAN)", doc: "Decreto nº 7.397", data: "2025", link: "https://cajamar.sp.gov.br/seguranca/transito/caminhao/", obs: "Jordanésia: Decreto 6.364/2020" },
  veiculos: "Caminhão até 3 eixos e carreta (mais de 3 eixos). Livres: VUC (2,2 m x 7,2 m), combustível, perecíveis, saúde e cadastrados no Demutran.",
  regras: [
    { id: "centro", nome: "Cajamar – Centro", curto: "Centro de Cajamar", tipo: "via", hora: "Todos os dias: caminhão 7h–9h e 16h–20h · carreta (mais de 3 eixos) 6h–20h",
      horarios: [{ dias: [0, 1, 2, 3, 4, 5, 6], de: 7, ate: 9 }, { dias: [0, 1, 2, 3, 4, 5, 6], de: 16, ate: 20 }, { dias: [0, 1, 2, 3, 4, 5, 6], de: 6, ate: 20, eixosMin: 4 }],
      vucLivre: true, ruas: ["Walter Ribas de Andrade$", "Alexandrino Pinto da Silva$", "Dorva Banharo Salgueiro$"],
      trechos: [{ rua: "Lázaro Dalcin$", de: "Dorva Banharo Salgueiro$", ate: "Antônio Pereira de Lima$" }] },
    { id: "polvilho", nome: "Cajamar – Polvilho (Av. Tenente Marques)", curto: "Polvilho (Cajamar)", tipo: "via", hora: "Seg a sex: caminhão 7h–9h e 16h–20h · carreta 6h–20h · trecho nº 1410 a 2805",
      horarios: [{ dias: SEG_SEX, de: 7, ate: 9 }, { dias: SEG_SEX, de: 16, ate: 20 }, { dias: SEG_SEX, de: 6, ate: 20, eixosMin: 4 }],
      vucLivre: true, perto: { lugar: "Polvilho", raio: 900 }, ruas: ["Tenente Marques$"] },
    { id: "jordanesia", nome: "Cajamar – Jordanésia", curto: "Jordanésia (Cajamar)", tipo: "via", hora: "Seg a sex 7h–9h e 16h–20h (caminhão e carreta)",
      horarios: [{ dias: SEG_SEX, de: 7, ate: 9 }, { dias: SEG_SEX, de: 16, ate: 20 }], vucLivre: true,
      trechos: [{ rua: "Jordano Mendes$", de: "Joaquim Pereira Barbosa$", ate: "Mário Marcolongo$" },
        { rua: "Joaquim Pereira Barbosa$", de: "Jordano Mendes$", ate: "Deovair Cruz de Oliveira$" },
        { rua: "Mário Marcolongo$", de: "Deovair Cruz de Oliveira$", ate: "Jordano Mendes$" },
        { rua: "(João Antônio|Antônio João) Abdalla$", de: "Ribeirão dos Cristais$", ate: "Alfonso Leopoldo Vogel$" }] }] });

cidade({ id: "ribeirao-pires", nome: "Ribeirão Pires", uf: "SP", ibge: "3543303", status: "confirmada",
  fonte: { orgao: "Prefeitura de Ribeirão Pires", doc: "Decreto nº 7.608", data: "08/12/2025", link: "https://www.ribeiraopires.sp.gov.br/portal/noticias/0/3/7946/prefeitura-ribeirao-pires-implanta-novas-regras-para-circulacao-de-caminhoes-na-regiao-central" },
  veiculos: "Proibido para caminhão com mais de 2 eixos. Exceções: combustível, saúde, emergência e carga/descarga cadastrada no Depto. de Mobilidade.",
  regras: [{ id: "centro", nome: "Ribeirão Pires – Centro", curto: "Centro de Ribeirão Pires", tipo: "via", hora: "Todos os dias, o dia todo (caminhão com mais de 2 eixos)",
    horarios: [{ dias: [0, 1, 2, 3, 4, 5, 6], de: 0, ate: 24 }, { feriado: true, de: 0, ate: 24 }], livreAte: { eixos: 2 }, perto: { lugar: "Ribeirão Pires", raio: 1500 },
    ruas: ["Kaethe Richers$", "Ângelo Maziero$|Angelo Maziero$", "Afonso Zampol$", "Ba(p)?tista Lions?$", "^Rua Presidente Kennedy$", "Gilberto (Pereira de|P\\.) Figueiredo$", "^Avenida Fortuna$", "José Elias Ch(ie|ei)dde$", "Giácomo Sortino$", "Francisco Monteiro$", "João Domingues de Oliveira$", "^Rua Boa Vista$", "Miguel Prisco$"] }] });

cidade({ id: "mairipora", nome: "Mairiporã", uf: "SP", ibge: "3528502", status: "confirmada",
  fonte: { orgao: "Prefeitura de Mairiporã", doc: "Lei nº 3.261", data: "09/08/2013", link: "https://www.mairipora.sp.gov.br/wp-content/uploads/2023/02/Lei-Ordinaria-3261-2013-de-Mairipora-SP.pdf" },
  veiculos: "Rodízio de caminhão e carreta: placa PAR proibida em dia PAR do mês, placa ÍMPAR em dia ÍMPAR. Livres: emplacados em Mairiporã, serviços essenciais e entregas na cidade com nota fiscal.",
  regras: [{ id: "centro", nome: "Mairiporã – Centro (rodízio par/ímpar)", curto: "Centro de Mairiporã (rodízio)", tipo: "via", hora: "Seg a sáb 6h–20h, exceto feriados · placa par em dia par, ímpar em dia ímpar",
    horarios: [{ dias: [1, 2, 3, 4, 5, 6], de: 6, ate: 20 }], feriadoLivre: true, vucLivre: false, parImpar: true, perto: { lugar: "Mairiporã", raio: 1500 },
    ruas: ["Padre Vairo$", "Tabelião Passarell?a$", "Leonor de Oliveira$", "^Rua Ipiranga$", "XV de Novembro$|Quinze de Novembro$", "Coronel Fagundes$", "Tibiriçá$"] }] });

cidade({ id: "belo-horizonte", nome: "Belo Horizonte", uf: "MG", ibge: "3106200", status: "confirmada",
  fonte: { orgao: "Prefeitura de Belo Horizonte (BHTrans)", doc: "Portarias BHTRANS DPR nº 138/2009, 077/2014 e 004/2019", data: "2019", link: "https://prefeitura.pbh.gov.br/bhtrans/carga-urbana/areas-de-carga-descarga-e-com-restricoes" },
  veiculos: "Caminhão com carga acima de 5,5 t ou mais de 6,50 m de comprimento; cavalo mecânico e carreta. Livres: veículos até 5,5 t e até 6,50 m.",
  regras: [
    { id: "area", nome: "Belo Horizonte – Área Central (dentro da Av. do Contorno)", curto: "Área Central de BH", tipo: "area",
      hora: "Caminhão: seg a sex 7h–20h · sáb 7h–15h · dom livre. Carreta: proibida 24h",
      horarios: [{ dias: SEG_SEX, de: 7, ate: 20 }, { dias: SAB, de: 7, ate: 15 }, { dias: [0, 1, 2, 3, 4, 5, 6], de: 0, ate: 24, eixosMin: 4 }],
      livreAte: { comprimento: 6.5, peso: 9 }, desenho: { contorno: true } },
    { id: "carmo", nome: "Belo Horizonte – Av. Nossa Senhora do Carmo", curto: "Av. N. Sra. do Carmo (BH)", tipo: "via",
      hora: "Caminhão: seg a sex 7h–20h · sáb 7h–15h · dom livre. Carreta: proibida 24h",
      horarios: [{ dias: SEG_SEX, de: 7, ate: 20 }, { dias: SAB, de: 7, ate: 15 }, { dias: [0, 1, 2, 3, 4, 5, 6], de: 0, ate: 24, eixosMin: 4 }],
      livreAte: { comprimento: 6.5, peso: 9 }, perto: { ponto: [-43.9352, -19.9245], raio: 4200 }, ruas: ["Nossa Senhora do Carmo$"] },
    { id: "corredores", nome: "Belo Horizonte – Corredores de tráfego", curto: "corredor de tráfego (BH)", tipo: "via",
      hora: "Seg a sex 7h–9h e 17h–20h · Sáb 7h–9h · Dom livre",
      horarios: [{ dias: SEG_SEX, de: 7, ate: 9 }, { dias: SEG_SEX, de: 17, ate: 20 }, { dias: SAB, de: 7, ate: 9 }],
      livreAte: { comprimento: 6.5, peso: 9 }, perto: { ponto: [-43.9352, -19.9245], raio: 3400 },
      ruas: ["^Avenida Afonso Pena$", "^Avenida Prudente de Morais$", "^Avenida Raja Gabaglia$", "^Avenida Amazonas$", "^Avenida Tereza Cristina$", "Castelo Branco$", "^Avenida Dom Pedro II$", "^Avenida Presidente Antônio Carlos$", "Lagoinha", "^Avenida Cristiano Machado$", "^Avenida dos Andradas$", "^Rua Itajubá$", "^Rua Pouso Alegre$", "^Rua Jacuí$"] },
    { id: "toboga", nome: "Belo Horizonte – Tobogã da Av. do Contorno", curto: "tobogã da Av. do Contorno (BH)", tipo: "via",
      hora: "Proibido 24h, todos os dias (sentido R. dos Inconfidentes → R. Ceará e R. Andaluzita → Av. Afonso Pena)",
      horarios: [{ dias: [0, 1, 2, 3, 4, 5, 6], de: 0, ate: 24 }, { feriado: true, de: 0, ate: 24 }], livreAte: { comprimento: 6.5, peso: 9 },
      trechos: [{ rua: "^Avenida do Contorno$", de: "^Rua dos Inconfidentes$", ate: "^Rua Ceará$", folga: 120 }, { rua: "^Avenida do Contorno$", de: "^Rua Andaluzita$", ate: "^Avenida Afonso Pena$", folga: 120 }] }] });

// ---------- A CONFIRMAR (só aviso amarelo, sem desvio) ----------
const AC = [
  ["sao-bernardo", "São Bernardo do Campo", "SP", "3548708", "Prefeitura de São Bernardo do Campo", "sem decreto com vias e horários localizado"],
  ["santo-andre", "Santo André", "SP", "3547809", "Prefeitura de Santo André", "só notícia não oficial (alça do Viaduto Adib Chammas)"],
  ["osasco", "Osasco", "SP", "3534401", "Prefeitura de Osasco", "Decreto nº 10.676/2012 citado; texto oficial não está on-line"],
  ["mogi", "Mogi das Cruzes", "SP", "3530607", "Prefeitura de Mogi das Cruzes", "site oficial em manutenção na consulta"],
  ["maua", "Mauá", "SP", "3529401", "Prefeitura de Mauá", "câmeras de restrição de caminhão listadas; decreto com horários não achado"],
  ["itaquaquecetuba", "Itaquaquecetuba", "SP", "3523107", "Prefeitura de Itaquaquecetuba", "só notícias; decreto não achado"],
  ["barueri", "Barueri", "SP", "3505708", "Prefeitura de Barueri", "Decreto nº 9.025/2019 citado (Alphaville/Tamboré seg–sex 17h–20h); texto oficial fora do ar"],
  ["taboao", "Taboão da Serra", "SP", "3552809", "Prefeitura de Taboão da Serra", "só notícias (5h–21h dias úteis); decreto não achado"],
  ["suzano", "Suzano", "SP", "3552502", "Prefeitura de Suzano", "página oficial do mapa do centro (seg–sáb 7h–21h), mapa não carrega"],
  ["cotia", "Cotia", "SP", "3513009", "Prefeitura de Cotia", "R. Adib Auada (Granja Viana) anunciada; sem decreto"],
  ["sao-caetano", "São Caetano do Sul", "SP", "3548807", "Prefeitura de São Caetano do Sul", "só fontes não oficiais"],
  ["embu", "Embu das Artes", "SP", "3515004", "Prefeitura de Embu das Artes", "Decreto nº 2.990/2024 citado; site com verificação anti-robô (pulado)"],
  ["santana-parnaiba", "Santana de Parnaíba", "SP", "3547304", "Prefeitura de Santana de Parnaíba", "Decreto nº 4.288/2019 citado (PBT > 15 t em Alphaville); texto não on-line"],
  ["aruja", "Arujá", "SP", "3503901", "Câmara Municipal de Arujá", "Lei 2.295 / Decreto 5.557/2010 citados; sem texto on-line"],
  ["santa-isabel", "Santa Isabel", "SP", "3546801", "Prefeitura de Santa Isabel", "só reportagem (Av. da República 11h–20h)"],
  ["rio-grande-serra", "Rio Grande da Serra", "SP", "3544103", "Prefeitura de Rio Grande da Serra", "restrição citada sem ato normativo publicado"],
  ["juquitiba", "Juquitiba", "SP", "3526209", "Prefeitura de Juquitiba", "Lei 1.410/2006 citada; sem texto on-line"],
  ["rio", "Rio de Janeiro", "RJ", "3304557", "Prefeitura do Rio (SMTR / CET-Rio)", "Res. SMTR 3.055/2018 suspensa pela Res. 3.254/2020; Av. Brasil adiada em 2024"],
  ["vitoria", "Vitória", "ES", "3205309", "Prefeitura de Vitória", "Decretos 16.243, 16.301 e 16.575/2015 citados; texto oficial não on-line"]
];
AC.forEach(a => cidade({ id: a[0], nome: a[1], uf: a[2], ibge: a[3], status: "a_confirmar", fonte: { orgao: a[4], doc: a[5], data: "", link: "" } }));

// ---------- SEM RESTRIÇÃO ENCONTRADA ----------
[["carapicuiba", "Carapicuíba", "3510609"], ["ferraz", "Ferraz de Vasconcelos", "3515707"], ["francisco-morato", "Francisco Morato", "3516309"],
 ["franco-da-rocha", "Franco da Rocha", "3516408"], ["poa", "Poá", "3539103"], ["jandira", "Jandira", "3525003"], ["caieiras", "Caieiras", "3509007"],
 ["vargem-grande", "Vargem Grande Paulista", "3556453"], ["embu-guacu", "Embu-Guaçu", "3515103"], ["guararema", "Guararema", "3518305"],
 ["biritiba", "Biritiba-Mirim", "3506607"], ["pirapora", "Pirapora do Bom Jesus", "3539509"], ["sao-lourenco", "São Lourenço da Serra", "3549953"],
 ["salesopolis", "Salesópolis", "3545001"]].forEach(a => cidade({ id: a[0], nome: a[1], uf: "SP", ibge: a[2], status: "sem_restricao", fonte: { orgao: "Prefeitura de " + a[1], doc: "nenhum decreto encontrado", data: "", link: "" } }));

// datas da fonte das a confirmar já registradas: vazias

/* ======================= DESENHO ======================= */
const feicoes = [], limites = [];
function addLinha(tipo, nome, coords) { feicoes.push({ type: "Feature", properties: { tipo, nome }, geometry: { type: "LineString", coordinates: coords.map(p => [+p[0].toFixed(6), +p[1].toFixed(6)]) } }); }
for (const c of C) {
  if (c.status !== "sem_restricao") {
    const g = await limiteIBGE(c.ibge);
    const arred = a => Array.isArray(a[0]) ? a.map(arred) : [+a[0].toFixed(4), +a[1].toFixed(4)];
    limites.push({ type: "Feature", properties: { cidade: c.id }, geometry: { type: g.type, coordinates: arred(g.coordinates) } });
  }
  if (c.status !== "confirmada") continue;
  console.log("==", c.nome);
  for (const r of c.regras) {
    const tipo = "c_" + c.id.replace(/-/g, "_") + "_" + r.id; r.tipoMapa = tipo;
    let centro = null;
    if (r.perto) centro = r.perto.ponto || await lugar(c.ibge, r.perto.lugar);
    const ok = p => !centro || dist(p, centro) <= r.perto.raio;
    if (r.ruas) {
      const ws = await ruas(c.ibge, r.ruas.join("|"), c.id + "-" + r.id);
      const achou = {};
      for (const w of ws) {
        const i = r.ruas.findIndex(x => x.split(/\|(?![^(]*\))/).some(y => new RegExp(norm(y), "i").test(norm(w.tags.name))));
        if (i < 0) continue;
        const coords = w.geometry.map(p => [p.lon, p.lat]);
        cortar(coords, ok).forEach(parte => { addLinha(tipo, w.tags.name, parte); achou[r.ruas[i]] = (achou[r.ruas[i]] || 0) + 1; });
      }
      r.ruas.forEach(x => console.log("  ", achou[x] ? "ok " + achou[x] : "FALTOU", x));
    }
    if (r.trechos) for (const t of r.trechos) {
      const ws = (await ruas(c.ibge, [t.rua, t.de, t.ate].join("|"), c.id + "-" + r.id + "-" + norm(t.rua).replace(/\W/g, "") + norm(t.de).replace(/\W/g, "").slice(0, 8))).map(w => ({ n: w.tags.name, c: w.geometry.map(p => [p.lon, p.lat]) }));
      const de = x => ws.filter(w => x.split(/\|(?![^(]*\))/).some(y => new RegExp(norm(y), "i").test(norm(w.n))));
      const R = de(t.rua), A = de(t.de), B = de(t.ate);
      if (!R.length || !A.length || !B.length) { console.log("   FALTOU trecho", t.rua, R.length, A.length, B.length); continue; }
      const pa = cruzamento(R, A), pb = cruzamento(R, B), f = entre(pa, pb, t.folga || 250);
      let n = 0; R.forEach(w => cortar(w.c, f).forEach(parte => { addLinha(tipo, w.n + " (trecho)", parte); n++; }));
      console.log("   trecho", t.rua, "partes", n, "comprimento A-B", Math.round(dist(pa, pb)), "m");
    }
    if (r.desenho && r.desenho.trevo) {
      const d = r.desenho.trevo;
      const q = `[out:json][timeout:90];area["IBGE:GEOCODIGO"="${c.ibge}"]->.a;(way[highway][name~"${d.a}",i](area.a);way[highway~"motorway|trunk"][name~"${d.b}",i](area.a););out geom tags;`;
      const ws = (await pegar(OVP, q, c.id + "-trevo-base")).elements.map(w => ({ n: w.tags.name, c: w.geometry.map(p => [p.lon, p.lat]) }));
      const p0 = cruzamento(ws.filter(w => new RegExp(d.a, "i").test(w.n)), ws.filter(w => new RegExp(d.b, "i").test(w.n)));
      console.log("   centro do trevo", p0);
      const q2 = `[out:json][timeout:90];way[highway~"_link$"](around:${d.raio},${p0[1]},${p0[0]});out geom tags;`;
      const links = (await pegar(OVP, q2, c.id + "-trevo-alcas")).elements;
      let n = 0; links.forEach(w => { addLinha(tipo, "Alça do Trevo de Bonsucesso" + (w.tags.name ? " – " + w.tags.name : ""), w.geometry.map(p => [p.lon, p.lat])); n++; });
      console.log("   alças", n);
    }
    if (r.desenho && r.desenho.contorno) {
      const ws = await ruas(c.ibge, "^Avenida do Contorno$", c.id + "-contorno");
      const ctr = [-43.9365, -19.9290], bins = {};
      ws.forEach(w => w.geometry.forEach(p => { const a = Math.round(Math.atan2(p.lat - ctr[1], (p.lon - ctr[0]) * Math.cos(ctr[1] * Math.PI / 180)) * 180 / Math.PI); const d = dist([p.lon, p.lat], ctr); (bins[a] = bins[a] || []).push([d, p.lon, p.lat]); }));
      const anel = [];
      for (let a = -180; a < 180; a++) { const b = bins[a]; if (!b) continue; b.sort((x, y) => x[0] - y[0]); const md = b[Math.floor(b.length / 2)]; anel.push([+md[1].toFixed(6), +md[2].toFixed(6)]); }
      anel.push(anel[0]);
      console.log("   anel da Contorno com", anel.length, "pontos; graus sem ponto:", 360 - Object.keys(bins).length);
      feicoes.push({ type: "Feature", properties: { tipo, nome: r.nome }, geometry: { type: "Polygon", coordinates: [anel] } });
    }
    delete r.ruas; delete r.trechos; delete r.desenho; delete r.perto;
  }
}
const saida = { versao: "2026-12-22", rodada: 1, cidades: C, feicoes: { type: "FeatureCollection", features: feicoes }, limites: { type: "FeatureCollection", features: limites } };
fs.writeFileSync(OUT, "/* Restrições de caminhão em outras cidades (Rodada 1 – Sudeste). Gerado por ferramentas a partir do levantamento em fontes oficiais.\n   Ruas: traçado do OpenStreetMap (© colaboradores do OpenStreetMap, ODbL). Limites: IBGE. As cidades só aparecem no app quando liberadas no painel. */\nwindow.RESTRICOES_CIDADES = " + JSON.stringify(saida) + ";\n");
console.log("feições", feicoes.length, "limites", limites.length, "tamanho", fs.statSync(OUT).size);
// Resumo sem desenho (painel ADM e robô mensal)
const resumo = { versao: saida.versao, cidades: C.map(c => ({ id: c.id, nome: c.nome, uf: c.uf, ibge: c.ibge, rodada: c.rodada, status: c.status, conferido: c.conferido, fonte: c.fonte, nRegras: c.regras.length })) };
fs.writeFileSync(OUT.replace(/restricoes-cidades\.js$/, "cidades-resumo.json"), JSON.stringify(resumo, null, 1));
