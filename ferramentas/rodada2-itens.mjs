import fs from "fs";
// RODADA 2 – itens 3 a 5 (RJ, MG e ES). Lido por ferramentas/montar-rodada2.mjs.
// Cada cidade leva "item" (3, 4 ou 5). Levantamento completo em PROGRESSO.md (RODADA 2).
export default function ({ cidade, acrescentarR1, TODOS, SEG_SEX, SAB }) {
  const d = (a, b) => Math.hypot((a[0] - b[0]) * 104000, (a[1] - b[1]) * 111000);

  // ---------- ITEM 2 – SP: cidades da triagem (pedido novo de 22/12/2026) ----------
  cidade({ item: 2, id: "porto-ferreira", nome: "Porto Ferreira", uf: "SP", ibge: "3540705", status: "confirmada", grupo: "SP triagem",
    fonte: { orgao: "Prefeitura de Porto Ferreira (Segurança e Mobilidade Urbana)", doc: "Decreto nº 1.995/2022 (perímetro e horários publicados no site oficial)", data: "29/04/2022",
      link: "https://www.portoferreira.sp.gov.br/noticias/mobilidade-urbana/restricao-de-circulacao-de-veiculos-pesados-na-regiao-central-tem-inicio-na-proxima-segunda-feira" },
    veiculos: "Caminhão acima de 3,5 t de peso bruto total. As ruas em volta (Av. Eng. Nicolau de Vergueiro Forjaz, R. Bento José de Carvalho, Av. Dr. José Ferreira de Azambuja, R. Vicente José de Araújo e R. Mathias G. Cardoso) são livres.",
    regras: [{ id: "centro", nome: "Porto Ferreira – perímetro central", curto: "Centro (Porto Ferreira)", tipo: "area",
      hora: "Acima de 3,5 t: seg a sex 7h–9h e 16h30–18h30 · sáb 8h–13h (domingo e feriado livres)",
      horarios: [{ dias: SEG_SEX, de: 7, ate: 9 }, { dias: SEG_SEX, de: 16.5, ate: 18.5 }, { dias: SAB, de: 8, ate: 13 }], feriadoLivre: true,
      livreAte: { peso: 3.5 },
      desenho: { poligono: [[-47.4850, -21.8517], [-47.4771, -21.8517], [-47.4771, -21.8596], [-47.4850, -21.8596]] } }] });

  cidade({ item: 2, id: "leme", nome: "Leme", uf: "SP", ibge: "3526704", status: "confirmada", grupo: "SP triagem",
    fonte: { orgao: "Prefeitura de Leme (Segurança, Trânsito, Cidadania e Defesa Civil)", doc: "Decreto de 26/03/2014 (Área Azul, art. 6º), Imprensa Oficial nº 2193; e Lei Complementar nº 464/2006, art. 8º", data: "05/04/2014",
      link: "https://www.leme.sp.gov.br/assets/files/imprensas/6775d073032105ec1cf8c91b3bd2d3ee.pdf" },
    veiculos: "Caminhão acima de 3,5 t de peso bruto total. Livres: serviço público e limpeza, emergência, Correios, perecíveis e combustíveis. Material de construção, concreto e mudança: com licença da Secretaria.",
    regras: [{ id: "centro", nome: "Leme – Área Azul do centro (entre R. Padre Julião, R. Cel. Augusto César, R. Carlos Kock e Pç. Manoel Leme)", curto: "Centro (Leme)", tipo: "area",
      hora: "Acima de 3,5 t: seg a sex 10h–18h · sáb 10h–13h", horarios: [{ dias: SEG_SEX, de: 10, ate: 18 }, { dias: SAB, de: 10, ate: 13 }], feriadoLivre: true,
      livreAte: { peso: 3.5 },
      desenho: { poligono: [[-47.38997, -22.18849], [-47.39172, -22.18560], [-47.38404, -22.18145], [-47.38217, -22.18443]] } }] });
  cidade({ item: 2, id: "olimpia", nome: "Olímpia", uf: "SP", ibge: "3533908", status: "a_confirmar", grupo: "SP triagem",
    fonte: { orgao: "Prefeitura de Olímpia", doc: "Decreto nº 9.709/2025 (articulados e caminhões de grande porte só 0h–5h no perímetro urbano); texto do decreto no Diário Oficial com verificação anti-robô", data: "22/09/2025",
      link: "https://www.olimpia.sp.gov.br/portal/noticias/0/3/7574/prefeitura-regulamenta-a-circulacao-de-caminhoes-no-perimetro-urbano-de-olimpia/" } });
  cidade({ item: 2, id: "bebedouro", nome: "Bebedouro", uf: "SP", ibge: "3506102", status: "a_confirmar", grupo: "SP triagem",
    fonte: { orgao: "Prefeitura de Bebedouro (Departamento de Tráfego)", doc: "notícia oficial sem número nem data do ato: caminhão proibido no centro seg–sex 9h–18h e sáb 9h–14h", data: "",
      link: "https://bebedouro.sp.gov.br/portal/index.php/ver-todas-as-noticias/item/12432-prefeitura-organiza-transito-de-caminhoes-na-regiao-central" } });

  cidade({ item: 2, id: "itapeva", nome: "Itapeva", uf: "SP", ibge: "3522406", status: "confirmada", grupo: "SP triagem",
    fonte: { orgao: "Prefeitura de Itapeva", doc: "Lei nº 3.052/2010 (área central e horário de carga e descarga), Imprensa Oficial nº 426", data: "27/04/2010",
      link: "https://imprensa.itapeva.sp.gov.br/2010/426/426.pdf" },
    veiculos: "Veículo com capacidade de carga acima de 4 t. Fora do horário proibido, só entra para carga e descarga. (A Lei nº 3.051/2010 também limita caminhões, carretas e ônibus nas vias urbanas, com exceções: confira a sinalização.)",
    regras: [{ id: "centro", nome: "Itapeva – área central (Av. Cel. Acácio Piedade, R. Eurico Pimentel Dias, Av. José Ermírio de Moraes, R. São Paulo, R. Sinhô de Camargo, R. Cel. Queiroz e R. Ricardo Whately)", curto: "Centro (Itapeva)", tipo: "area",
      hora: "Acima de 4 t: seg a sex 10h–19h · sáb 10h–15h (domingo livre)", horarios: [{ dias: SEG_SEX, de: 10, ate: 19 }, { dias: SAB, de: 10, ate: 15 }],
      livreAte: { peso: 4 },
      desenho: { poligono: [[-48.8790, -23.9855], [-48.8786, -23.9794], [-48.8742, -23.9794], [-48.8740, -23.9855]] } }] });
  cidade({ item: 2, id: "matao", nome: "Matão", uf: "SP", ibge: "3529302", status: "a_confirmar", grupo: "SP triagem",
    fonte: { orgao: "Prefeitura de Matão", doc: "Decreto nº 5.386/2022 (art. 6º: acima de 4 t proibido na Área Azul seg–sex 9h–18h e sáb 9h–13h); o desenho da área está na Lei nº 1.089/1980, não achada", data: "03/02/2022",
      link: "https://www.matao.sp.gov.br/wp-content/uploads/2022/02/Atos-Oficiais-04.02.pdf" } });

  cidade({ item: 2, id: "nova-odessa", nome: "Nova Odessa", uf: "SP", ibge: "3533403", status: "confirmada", grupo: "SP triagem",
    fonte: { orgao: "Prefeitura de Nova Odessa (Diretoria de Segurança de Trânsito)", doc: "Lei nº 2.989/2015 e Decreto nº 3.512/2016 (ZMRC e VMRC, com mapa)", data: "17/02/2016",
      link: "https://www.novaodessa.sp.gov.br/servicos/transito" },
    veiculos: "Caminhão com mais de 6,30 m (toco, truck, carretas, bitrem). Livres: VUC (até 2,20 m de largura e 6,30 m de comprimento, cadastrado), urgência, guincho, Correios, lixo, serviço público e caminhões cadastrados de quem trabalha ou mora na cidade; carga e descarga com comprovante só 7h–19h.",
    regras: [
      { id: "zmrc", nome: "Nova Odessa – ZMRC (centro, entre R. Anchieta, R. Washington Luiz, R. Heitor Penteado e Av. Carlos Botelho)", curto: "ZMRC (Nova Odessa)", tipo: "area",
        hora: "Caminhão acima de 6,30 m proibido todos os dias, o dia todo (R. Anchieta e R. Washington Luiz são livres)",
        horarios: [{ dias: TODOS, de: 0, ate: 24 }, { feriado: true, de: 0, ate: 24 }], livreAte: { comprimento: 6.3, largura: 2.2 },
        desenho: { poligono: [[-47.29703, -22.77666], [-47.29603, -22.78100], [-47.29134, -22.78009], [-47.29296, -22.77592]] } },
      { id: "vmrc", nome: "Nova Odessa – Vias de Máxima Restrição (bairros perto do Ribeirão Quilombo)", curto: "VMRC (Nova Odessa)", tipo: "via",
        hora: "Caminhão acima de 6,30 m proibido todos os dias, o dia todo",
        horarios: [{ dias: TODOS, de: 0, ate: 24 }, { feriado: true, de: 0, ate: 24 }], livreAte: { comprimento: 6.3, largura: 2.2 }, vucLivre: true,
        perto: { ponto: [-47.2845, -22.7860], raio: 1100 }, chave: "Porto Alegre|Belo Horizonte|Rio de Janeiro|Curitiba|Ilda Bagne",
        ruas: ["^Rua Porto Alegre$", "^Rua Belo Horizonte$", "^Rua Rio de Janeiro$", "^Rua Curitiba$", "Ilda Bagne da Silva$"] }] });

  cidade({ item: 2, id: "taubate", nome: "Taubaté", uf: "SP", ibge: "3554102", status: "confirmada", grupo: "SP triagem",
    fonte: { orgao: "Prefeitura de Taubaté (Secretaria de Mobilidade Urbana)", doc: "Decreto nº 13.885/2016 (Zona de Restrição de Carga e Descarga)", data: "26/08/2016",
      link: "https://www.taubate.sp.gov.br/wp-content/uploads/2016/09/13885-1.pdf" },
    veiculos: "Veículo de carga acima de 3,5 t de peso bruto total. Livres: VUC (até 3,00 m x 7,00 m), utilitários, perecíveis, gás, combustíveis, valores, transporte público e serviços essenciais. As avenidas do contorno são livres.",
    regras: [{ id: "centro", nome: "Taubaté – Zona de Restrição de Carga e Descarga (centro expandido)", curto: "Centro expandido (Taubaté)", tipo: "area",
      hora: "Acima de 3,5 t: seg a sex 7h–22h · sáb 7h–14h (circular e carregar/descarregar)", horarios: [{ dias: SEG_SEX, de: 7, ate: 22 }, { dias: SAB, de: 7, ate: 14 }],
      livreAte: { peso: 3.5 },
      desenho: { poligonoArq: "taubate-centro.json" } }] });

  cidade({ item: 2, id: "sao-roque", nome: "São Roque", uf: "SP", ibge: "3550605", status: "a_confirmar", grupo: "SP triagem",
    fonte: { orgao: "Prefeitura de São Roque", doc: "notícia oficial (sem número do decreto): caminhão proibido em 21 ruas do centro 10h–19h", data: "",
      link: "https://www.saoroque.sp.gov.br/portal/noticias/0/3/222/para-melhorar-o-trafego-prefeitura-proibe-caminhoes-na-area-central" } });
  cidade({ item: 2, id: "pindamonhangaba", nome: "Pindamonhangaba", uf: "SP", ibge: "3538006", status: "a_confirmar", grupo: "SP triagem",
    fonte: { orgao: "Prefeitura de Pindamonhangaba", doc: "Decreto nº 5.635/2019 (caminhões e cargas precisam de autorização de circulação pelo sistema da Prefeitura, com exceções)", data: "2019",
      link: "https://www.pindamonhangaba.sp.gov.br/site/wp-content/uploads/2018/10/plano_de_mobilidade_urbana_lei_complementar_51_2015_e_caderno_tecnico.pdf" } });
  cidade({ item: 2, id: "lorena", nome: "Lorena", uf: "SP", ibge: "3527207", status: "a_confirmar", grupo: "SP triagem",
    fonte: { orgao: "Prefeitura de Lorena (Secretaria de Trânsito e Transportes)", doc: "notícia oficial de 15/06/2018: caminhão acima de 10 m proibido na Estrada Municipal do Campinho (ato não citado)", data: "15/06/2018",
      link: "http://www.lorena.sp.gov.br/wordpress/index.php/2018/06/15/secretaria-de-transito-e-transportes-restringe-circulacao-de-caminhoes-com-comprimento-superior-a-10-metros-na-estrada-municipal-do-campinho/" } });
  [["itapira", "Itapira", "3522604", "LC nº 5.392/2015 só prevê zonas de restrição, sem zona definida"], ["jaguariuna", "Jaguariúna", "3524709", "decreto de mobilidade só prevê zonas de restrição, sem zona definida"],
   ["penapolis", "Penápolis", "3537305", "Lei nº 3.164/2025 (plano de mobilidade) só traz diretriz; Zona Azul só limita a vaga de carga e descarga"],
   ["registro", "Registro", "3542602", "só regra da vaga de carga e descarga da Zona Azul (até 9 t)"], ["ubatuba", "Ubatuba", "3555406", "Decreto nº 8.456/2024 é só da Zona Azul"],
   ["louveira", "Louveira", "3527306", "lei de mobilidade só autoriza criar horários; nenhum ato achado"], ["vinhedo", "Vinhedo", "3556701", "nenhum ato achado (só ruas marcadas no mapa)"],
   ["bertioga", "Bertioga", "3506359", "nenhum ato achado (só ruas marcadas no mapa)"], ["campos-do-jordao", "Campos do Jordão", "3509700", "só interdições de evento"],
   ["sao-luiz-paraitinga", "São Luiz do Paraitinga", "3550001", "nenhum ato achado (só ruas marcadas no mapa)"], ["laranjal-paulista", "Laranjal Paulista", "3526407", "nenhum ato achado (só ruas marcadas no mapa)"],
   ["lindoia", "Lindóia", "3527009", "nenhum ato achado (só ruas marcadas no mapa)"], ["holambra", "Holambra", "3519055", "só interdição de obra"]]
    .forEach(a => cidade({ item: 2, id: a[0], nome: a[1], uf: "SP", ibge: a[2], status: "sem_restricao", grupo: "SP triagem", fonte: { orgao: "Prefeitura de " + a[1], doc: "nenhum decreto encontrado: " + a[3], data: "", link: "" } }));

  // ---------- ITEM 3 – RODOVIAS ESTADUAIS DE SP (só nas datas de cada operação) ----------
  // Domingos do verão (18/12/2026 a 15/02/2027): das 12h de domingo às 6h de segunda
  const domingos = [];
  for (let t = Date.UTC(2026, 11, 20); t <= Date.UTC(2027, 1, 14); t += 7 * 86400000) {
    const a = new Date(t), b = new Date(t + 86400000), f = x => x.toISOString().slice(0, 10);
    domingos.push([f(a) + " 12:00", f(b) + " 06:00"]);
  }
  const janelasSP055 = domingos.concat([["2026-12-24 12:00", "2026-12-28 06:00"], ["2026-12-31 12:00", "2027-01-04 18:00"], ["2027-02-09 06:00", "2027-02-10 23:00"]])
    .sort((x, y) => x[0] < y[0] ? -1 : 1);
  const fonte303 = { orgao: "DER-SP", doc: "Portaria PR/DER-303/2026 (DOE de 02/12/2026)", data: "02/12/2026", link: "https://dersp.der.sp.gov.br/Upload/Arquivos/BoletimAdm/Boletim%20Administrativo%20225_20261203145308943.pdf" };
  cidade({ item: 3, tipo: "rodovia", id: "rod-sp055", nome: "SP-055 Padre Manoel da Nóbrega (Cubatão–Itanhaém)", uf: "SP", status: "confirmada", grupo: "Rodovias estaduais SP", fimVigencia: "2027-02-15",
    fonte: fonte303,
    veiculos: "Veículos pesados proibidos nos 2 sentidos, só nas datas da portaria. Livres: ônibus e micro-ônibus; utilidade pública, perecíveis e combustíveis com autorização do DER; guincho plataforma.",
    operacoes: [
      { nome: "Domingos do verão", datas: "18/12/2026 a 15/02/2027: domingo 12h até segunda 6h", trecho: "km 270,4 (Cubatão) ao km 327 (Itanhaém), os 2 sentidos", quem: "veículos pesados (ônibus livres)" },
      { nome: "Natal", datas: "24/12/2026 12h até 28/12/2026 6h", trecho: "km 270,4 ao km 327", quem: "veículos pesados (ônibus livres)" },
      { nome: "Ano-Novo", datas: "31/12/2026 12h até 04/01/2027 18h", trecho: "km 270,4 ao km 327", quem: "veículos pesados (ônibus livres)" },
      { nome: "Carnaval", datas: "09/02/2027 6h até 10/02/2027 23h", trecho: "km 270,4 ao km 327", quem: "veículos pesados (ônibus livres)" }],
    regras: [{ id: "sp055", nome: "SP-055 Padre Manoel da Nóbrega – km 270,4 a 327 (feriados e domingos do verão)", curto: "SP-055 (feriado/verão)", tipo: "via",
      hora: "Pesados proibidos: domingos do verão 12h → seg 6h (até 15/02/2027); 24/12 12h → 28/12 6h; 31/12 12h → 04/01 18h; 09/02 6h → 10/02 23h",
      horarios: [], janelas: janelasSP055, vucLivre: false,
      rodovia: { ref: "SP-055", nome: "N[oó]brega", caixa: [-24.30, -46.95, -23.85, -46.30], inicio: [-46.4348, -23.8945], rumo: [-46.79, -24.18], kmInicio: 270.4, kmDe: 270.4, kmAte: 327 } }] });
  cidade({ item: 3, tipo: "rodovia", id: "rod-sp099", nome: "SP-099 Tamoios (serra)", uf: "SP", status: "a_confirmar", grupo: "Rodovias estaduais SP",
    detalhe: "carga acima de 14 m ou 23 t: sáb, dom, feriado e sexta após 16h no verão, sentido S. J. dos Campos",
    fonte: { orgao: "DER-SP", doc: "Portaria SUP/DER 064/2013 citada em reportagem; texto oficial não encontrado", data: "", link: "" },
    operacoes: [{ nome: "Restrição de verão (a confirmar)", datas: "sábados, domingos, feriados e sexta após 16h (verão)", trecho: "km 83,4 (Caraguatatuba) ao km 67,4, sentido São José dos Campos", quem: "carga acima de 14 m ou 23 t" }],
    rodoviaAviso: { ref: "SP-099", caixa: [-23.68, -45.62, -23.50, -45.38], inicio: [-45.43, -23.63], rumo: [-45.55, -23.53], kmInicio: 83.4, sentido: -1, kmDe: 83.4, kmAte: 67.4 } });
  cidade({ item: 3, tipo: "rodovia", id: "rod-sp160", nome: "SP-160 Imigrantes (serra)", uf: "SP", status: "a_confirmar", grupo: "Rodovias estaduais SP",
    detalhe: "pesados podem ser proibidos na subida (sentido SP) conforme o trânsito; use a Anchieta",
    fonte: { orgao: "ARTESP / concessionária", doc: "restrição operacional ligada conforme o trânsito; sem portaria com datas fixas", data: "", link: "" },
    operacoes: [{ nome: "Restrição a pesados na serra (operacional)", datas: "sem data fixa: ligada pela concessionária/polícia conforme o trânsito", trecho: "km 62 ao km 40, sentido São Paulo", quem: "caminhões e carretas" }],
    rodoviaAviso: { ref: "SP-160", caixa: [-24.00, -46.60, -23.80, -46.35], inicio: [-46.54, -23.86], rumo: [-46.42, -23.95], kmInicio: 40, kmDe: 40, kmAte: 62 } });

  // ---------- ITEM 4 – RJ FASE 1 ----------
  cidade({ item: 4, id: "niteroi", nome: "Niterói", uf: "RJ", ibge: "3303302", status: "confirmada", grupo: "RJ Fase 1",
    fonte: { orgao: "NITTRANS (Niterói Trânsito S.A.)", doc: "Portaria NITTRANS nº 531/2026", data: "26/08/2026", link: "https://diariooficial.niteroi.rj.gov.br/do/2026/08_Ago/26.pdf" },
    veiculos: "Proibida a circulação de caminhões (qualquer tamanho). Livre: coleta de lixo.",
    regras: [{ id: "miguelote", nome: "Niterói – R. Comendador Miguelote Viana (Icaraí)", curto: "R. Miguelote Viana (Niterói)", tipo: "via",
      hora: "Caminhão proibido sempre (trecho entre a R. General Silveira Rocha e a R. Lemos Cunha)",
      horarios: [{ dias: TODOS, de: 0, ate: 24 }, { feriado: true, de: 0, ate: 24 }], vucLivre: false,
      perto: { ponto: [-43.1012, -22.9086], raio: 600 }, chave: "Miguelote", ruas: ["Miguelote Viana$"] }] });

  [["sao-goncalo", "São Gonçalo", "3304904"], ["duque-de-caxias", "Duque de Caxias", "3301702"], ["nova-iguacu", "Nova Iguaçu", "3303500"],
   ["belford-roxo", "Belford Roxo", "3300456"], ["sao-joao-meriti", "São João de Meriti", "3305109"], ["petropolis", "Petrópolis", "3303906"],
   ["mage", "Magé", "3302502"], ["itaborai", "Itaboraí", "3301900"], ["marica", "Maricá", "3302700"], ["mesquita", "Mesquita", "3302858"],
   ["nilopolis", "Nilópolis", "3303203"], ["queimados", "Queimados", "3304144"], ["itaguai", "Itaguaí", "3302007"], ["japeri", "Japeri", "3302270"],
   ["seropedica", "Seropédica", "3305554"], ["cachoeiras-macacu", "Cachoeiras de Macacu", "3300803"], ["rio-bonito", "Rio Bonito", "3304300"],
   ["guapimirim", "Guapimirim", "3301850"], ["paracambi", "Paracambi", "3303609"], ["tangua", "Tanguá", "3305752"]]
    .forEach(a => cidade({ item: 4, id: a[0], nome: a[1], uf: "RJ", ibge: a[2], status: "sem_restricao", grupo: "RJ Fase 1", fonte: { orgao: "Prefeitura de " + a[1], doc: "nenhum decreto encontrado", data: "", link: "" } }));

  // ---------- ITEM 5 – MG FASE 1 (RMBH) ----------
  [["contagem", "Contagem", "3118601"], ["betim", "Betim", "3106705"], ["ribeirao-das-neves", "Ribeirão das Neves", "3154606"], ["santa-luzia", "Santa Luzia", "3157807"],
   ["ibirite", "Ibirité", "3129806"], ["sabara", "Sabará", "3156700"], ["vespasiano", "Vespasiano", "3171204"], ["nova-lima", "Nova Lima", "3144805"],
   ["esmeraldas", "Esmeraldas", "3124104"], ["lagoa-santa", "Lagoa Santa", "3137601"], ["pedro-leopoldo", "Pedro Leopoldo", "3149309"], ["igarape", "Igarapé", "3130101"],
   ["brumadinho", "Brumadinho", "3109006"], ["caete", "Caeté", "3110004"], ["mateus-leme", "Mateus Leme", "3140704"], ["matozinhos", "Matozinhos", "3141108"],
   ["sarzedo", "Sarzedo", "3165537"], ["sao-joaquim-bicas", "São Joaquim de Bicas", "3162922"], ["juatuba", "Juatuba", "3136652"], ["sao-jose-lapa", "São José da Lapa", "3162955"],
   ["jaboticatubas", "Jaboticatubas", "3134608"], ["raposos", "Raposos", "3153905"], ["mario-campos", "Mário Campos", "3140159"], ["itaguara", "Itaguara", "3132206"],
   ["itatiaiucu", "Itatiaiuçu", "3133709"], ["capim-branco", "Capim Branco", "3112505"], ["rio-acima", "Rio Acima", "3154804"], ["florestal", "Florestal", "3126000"],
   ["baldim", "Baldim", "3105004"], ["confins", "Confins", "3117876"], ["nova-uniao", "Nova União", "3136603"], ["rio-manso", "Rio Manso", "3155306"], ["taquaracu", "Taquaraçu de Minas", "3168309"]]
    .forEach(a => cidade({ item: 5, id: a[0], nome: a[1], uf: "MG", ibge: a[2], status: "sem_restricao", grupo: "MG Fase 1", fonte: { orgao: "Prefeitura de " + a[1], doc: "nenhum decreto encontrado", data: "", link: "" } }));

  // ---------- ITEM 6 – ES FASE 1 (Grande Vitória) ----------
  const J = [-40.2561, -20.1982];   // Av. Central x Av. Norte-Sul (Laranjeiras)
  const CARIOCA = [-40.2708, -20.2308];
  const fonteSerra = { orgao: "Prefeitura da Serra", doc: "Decreto nº 3.312", data: "10/12/2018", link: "https://legislacao.serra.es.gov.br/Arquivo/Documents/legislacao/migracao/image/D33122018.pdf" };
  cidade({ item: 6, id: "serra", nome: "Serra", uf: "ES", ibge: "3205002", status: "confirmada", grupo: "ES Fase 1", fonte: fonteSerra,
    veiculos: "Caminhão com PBT acima de 23 t (na Av. Central, acima de 16 t), mesmo vazio; vale também para carga e descarga. Livres: serviços públicos, ônibus, socorro, polícia, guincho e quem tiver autorização especial da Secretaria de Defesa Social.",
    regras: [
      { id: "nortesul", nome: "Serra – Av. Norte-Sul, R. Carioca e R. M (pico)", curto: "Av. Norte-Sul (Serra)", tipo: "via",
        hora: "Acima de 23 t: seg a sex 7h–9h e 17h–19h", horarios: [{ dias: SEG_SEX, de: 7, ate: 9 }, { dias: SEG_SEX, de: 17, ate: 19 }],
        livreAte: { peso: 23 }, feriadoLivre: true, perto: { ponto: [-40.262, -20.205], raio: 6000 }, chave: "Norte.?Sul|Carioca|^Rua M$",
        ruas: ["Norte[- ]Sul$", "^Rua Carioca$", "^Rua M$"],
        manter: (p, nome) => /norte/i.test(nome) ? p[1] <= -20.1715 : d(p, CARIOCA) < 2000 },
      { id: "central1", nome: "Serra – Av. Central (Valparaíso até a Norte-Sul)", curto: "Av. Central (Serra)", tipo: "via",
        hora: "Acima de 16 t: seg a sex 7h–9h e 17h–19h", horarios: [{ dias: SEG_SEX, de: 7, ate: 9 }, { dias: SEG_SEX, de: 17, ate: 19 }],
        livreAte: { peso: 16 }, feriadoLivre: true, perto: { ponto: J, raio: 3200 }, chave: "^Avenida Central$", ruas: ["^Avenida Central$"],
        manter: p => p[0] < J[0] + 0.0002 },
      { id: "central2", nome: "Serra – Av. Central (Norte-Sul até o Hosp. Dório Silva)", curto: "Av. Central – Laranjeiras (Serra)", tipo: "via",
        hora: "Acima de 16 t: seg a sex 8h–19h · sáb 8h–14h", horarios: [{ dias: SEG_SEX, de: 8, ate: 19 }, { dias: SAB, de: 8, ate: 14 }],
        livreAte: { peso: 16 }, feriadoLivre: true, perto: { ponto: J, raio: 1600 }, chave: "^Avenida Central$", ruas: ["^Avenida Central$"],
        manter: p => p[0] >= J[0] - 0.0002 },
      { id: "sede", nome: "Serra Sede – ruas do Centro (Art. 2º)", curto: "Centro de Serra Sede", tipo: "via",
        hora: "Acima de 23 t: proibido sempre", horarios: [{ dias: TODOS, de: 0, ate: 24 }, { feriado: true, de: 0, ate: 24 }],
        livreAte: { peso: 23 }, perto: { ponto: [-40.3064, -20.1253], raio: 1500 },
        chave: "^Rua Um$|Elesb.o Alexandre|Floriano Peixoto|Presciliano|Santos Pinto|Ac.cias$|Pissarra|Dom Pedro II|Cassiano Castel|Jones dos Santos Neves|Maestro Ant",
        ruas: ["^Rua Um$", "Elesb[aã]o Alexandre Miranda$", "Floriano Peixoto$", "Presciliano Bilu[ií]?a$", "Santos Pintos?$", "^(Rua|Alameda) (das )?Ac[aá]cias$", "Major Pissarra$", "^Rua Dom Pedro II$", "Cassiano Castell?o$", "^Avenida Jones dos Santos Neves$", "Maestro Ant[oô]nio C[ií]cero$"] }] });

  cidade({ item: 6, id: "vila-velha", nome: "Vila Velha", uf: "ES", ibge: "3205200", status: "a_confirmar", grupo: "ES Fase 1",
    fonte: { orgao: "Câmara/Prefeitura de Vila Velha", doc: "Projeto de Lei 001/2013 (contêiner e blocos de mármore/granito, com horários); lei aprovada não encontrada", data: "", link: "" } });
  [["cariacica", "Cariacica", "3201308"], ["guarapari", "Guarapari", "3202405"], ["viana", "Viana", "3205101"], ["fundao", "Fundão", "3202207"]]
    .forEach(a => cidade({ item: 6, id: a[0], nome: a[1], uf: "ES", ibge: a[2], status: "sem_restricao", grupo: "ES Fase 1", fonte: { orgao: "Prefeitura de " + a[1], doc: "nenhum decreto encontrado", data: "", link: "" } }));
  // ---------- RODADA 3 – CAPITAIS: RIO DE JANEIRO (22/12/2026) ----------
  // Decreto 45.433/2018 + Resolução SMTR 3055/2018 (ARP e ARM/ARV). A 3055 está SUSPENSA por tempo indeterminado (Res. SMTR 3254, 19/03/2020; ainda citada como suspensa no D.O. de 11/01/2024 e no 1746 de 08/06/2026).
  // O Rio já estava na rodada 1 como A CONFIRMAR (cidade toda, liberado no painel). Aqui só ACRESCENTA: o texto da regra, o link oficial e o desenho das duas áreas.
  acrescentarR1("rio", { item: 7,
    detalhe: "regra de 2018 SUSPENSA desde 2020: em dias úteis, caminhão proibido no Centro das 6h às 21h e na área maior (até Benfica, Cascadura, Jacarepaguá e Barra/Joá) das 6h às 10h e 17h às 21h; VUC com autorização livre",
    fonte: { orgao: "Prefeitura do Rio (SMTR)", doc: "Decreto 45.433/2018 e Resolução SMTR 3055/2018 (suspensa pela Res. SMTR 3254/2020)", data: "11/12/2018",
      link: "https://www.1746.rio/hc/pt-br/articles/10872428930203-Informa%C3%A7%C3%B5es-sobre-tr%C3%A1fego-hor%C3%A1rios-de-circula%C3%A7%C3%A3o-de-carga" },
    limiteArq: ["rio-arm-arv.json", "rio-arp.json"] });

  // ---------- RODADA 3 – CAPITAIS: VITÓRIA (22/12/2026) ----------
  // Decreto 16.243/2015 (alterado pelos 16.301/2015, 16.575/2015 e 18.103/2020), textos no sistema oficial de atos normativos da Prefeitura.
  // A Vitória da rodada 1 (A CONFIRMAR, liberada) fica como está e ganha só o texto; a versão CONFIRMADA entra nova e ESCONDIDA.
  const fonteVix = { orgao: "Prefeitura de Vitória (Setran)", doc: "Decreto nº 16.243/2015, alterado pelos Decretos 16.301/2015, 16.575/2015 e 18.103/2020", data: "06/03/2015",
    link: "https://sistemas.vitoria.es.gov.br/atosnormativos/arquivos/2015/D16243.PDF" };
  acrescentarR1("vitoria", { item: 8, fonte: fonteVix,
    detalhe: "Decreto 16.243/2015: acima de 23 t proibido seg a sex 6h–10h e 16h–20h e sáb 6h–14h; acima de 45 t sempre; no Centro acima de 16 t seg a sex 6h–20h e sáb 6h–14h" });
  cidade({ item: 8, rodada: 3, id: "vitoria-16243", nome: "Vitória (Decreto 16.243)", uf: "ES", ibge: "3205309", status: "confirmada", grupo: "Capitais", fonte: fonteVix,
    veiculos: "Pelo peso bruto total (PBT), carregado ou vazio. Domingo e feriado livres (menos as proibições de sempre). Livres: serviços públicos (energia, água, gás, telefone, lixo, sinalização), socorro mecânico, emergência e quem tiver Autorização Especial de Trânsito (AET) da Setran. Caminhão do Porto de Vitória segue rota própria (Art. 2º). Cegonha acima de 16 t: seg a sex 6h–20h e sáb 6h–14h.",
    regras: [
      { id: "cidade23", nome: "Vitória – cidade toda (acima de 23 t no pico)", curto: "Vitória: acima de 23 t no pico", tipo: "area",
        hora: "Acima de 23 t: seg a sex 6h–10h e 16h–20h · sáb 6h–14h", horarios: [{ dias: SEG_SEX, de: 6, ate: 10 }, { dias: SEG_SEX, de: 16, ate: 20 }, { dias: SAB, de: 6, ate: 14 }],
        livreAte: { peso: 23 }, feriadoLivre: true, desenho: { geoArq: "vitoria-cidade.json" } },
      { id: "cidade45", nome: "Vitória – cidade toda (acima de 45 t)", curto: "Vitória: acima de 45 t", tipo: "area",
        hora: "Acima de 45 t: proibido sempre", horarios: [{ dias: TODOS, de: 0, ate: 24 }, { feriado: true, de: 0, ate: 24 }],
        livreAte: { peso: 45 }, desenho: { geoArq: "vitoria-cidade.json" } },
      { id: "centro", nome: "Vitória – Centro (Forte São João até a Ponte Seca, Vila Rubim)", curto: "Centro de Vitória", tipo: "area",
        hora: "Acima de 16 t: seg a sex 6h–20h · sáb 6h–14h", horarios: [{ dias: SEG_SEX, de: 6, ate: 20 }, { dias: SAB, de: 6, ate: 14 }],
        livreAte: { peso: 16 }, feriadoLivre: true, desenho: { geoArq: "vitoria-centro.json" } },
      { id: "alta10", nome: "Vitória – Cidade Alta (ao norte da Av. Jerônimo Monteiro e R. Henrique Novaes)", curto: "Cidade Alta (Vitória)", tipo: "area",
        hora: "Acima de 10 t: seg a sex 7h–19h · sáb 8h–14h", horarios: [{ dias: SEG_SEX, de: 7, ate: 19 }, { dias: SAB, de: 8, ate: 14 }],
        livreAte: { peso: 10 }, feriadoLivre: true, desenho: { geoArq: "vitoria-cidade-alta.json" } },
      { id: "alta16", nome: "Vitória – Cidade Alta (acima de 16 t)", curto: "Cidade Alta (Vitória) – 16 t", tipo: "area",
        hora: "Acima de 16 t: proibido sempre", horarios: [{ dias: TODOS, de: 0, ate: 24 }, { feriado: true, de: 0, ate: 24 }],
        livreAte: { peso: 16 }, desenho: { geoArq: "vitoria-cidade-alta.json" } },
      { id: "beiramar", nome: "Vitória – Av. Mal. Mascarenhas de Moraes (R. Josué Prado até a Av. Paulino Müller)", curto: "Beira-Mar (Vitória)", tipo: "via",
        hora: "Acima de 16 t: proibido sempre (os dois sentidos)", horarios: [{ dias: TODOS, de: 0, ate: 24 }, { feriado: true, de: 0, ate: 24 }],
        livreAte: { peso: 16 }, perto: { ponto: [-40.326, -20.3195], raio: 1500 }, chave: "Mascarenhas de Moraes", ruas: ["Marechal Mascarenhas de Moraes$"],
        manter: p => p[0] >= -40.3330 && p[0] <= -40.3192 },
      { id: "maruipe", nome: "Vitória – Av. Maruípe, R. José Cassiano dos Santos e Av. Paulino Müller (sentido Centro)", curto: "Maruípe / Paulino Müller (Vitória)", tipo: "via",
        hora: "Acima de 16 t: proibido sempre no sentido Centro (no app vale nos dois sentidos)", horarios: [{ dias: TODOS, de: 0, ate: 24 }, { feriado: true, de: 0, ate: 24 }],
        livreAte: { peso: 16 }, perto: { ponto: [-40.317, -20.301], raio: 2500 }, chave: "Maru|Cassiano dos Santos|Paulino M",
        ruas: ["^Avenida Maru.pe$", "Jos. Cassiano dos Santos$", "^Avenida Paulino M.ller$"],
        manter: (p, nome) => /Maru/.test(nome) ? p[0] <= -40.3094 && p[0] >= -40.3227 : /Paulino/.test(nome) ? p[1] <= -20.3054 && p[1] >= -20.3124 : true }] });

  // ---------- RODADA 3 – CAPITAIS: BELO HORIZONTE (22/12/2026) ----------
  // A BH da rodada 1 (confirmada, liberada) fica como está. Pelo mapa oficial da BHTrans faltavam 3 corredores de tráfego:
  // o Elevado Castelo Branco (no mapa de ruas chama Via Elevada Dona Helena Greco), os Túneis da Lagoinha e a Av. do Contorno
  // entre a R. Ceará e a Av. Amazonas e entre a Av. Amazonas e a R. Andaluzita (os dois sentidos juntos dão o trecho todo, nas duas mãos).
  cidade({ item: 9, rodada: 3, id: "belo-horizonte-corredores", nome: "Belo Horizonte (corredores que faltavam)", uf: "MG", ibge: "3106200", status: "confirmada", grupo: "Capitais",
    fonte: { orgao: "Prefeitura de Belo Horizonte (BHTrans)", doc: "Portarias BHTRANS DPR nº 138/2009, 077/2014 e 004/2019 (lista de corredores e mapa oficial)", data: "2019",
      link: "https://prefeitura.pbh.gov.br/bhtrans/carga-urbana/areas-de-carga-descarga-e-com-restricoes" },
    veiculos: "Caminhão com carga acima de 5,5 t ou mais de 6,50 m de comprimento, inclusive cavalo mecânico e carreta. Livres: veículos até 5,5 t e até 6,50 m. Autorização especial: BHTrans.",
    regras: [
      { id: "corredores2", nome: "Belo Horizonte – Elevado Castelo Branco, Túneis da Lagoinha e Av. do Contorno (R. Ceará – Av. Amazonas – R. Andaluzita)", curto: "corredor de tráfego (BH)", tipo: "via",
        hora: "Seg a sex 7h–9h e 17h–20h · Sáb 7h–9h · Dom livre", horarios: [{ dias: SEG_SEX, de: 7, ate: 9 }, { dias: SEG_SEX, de: 17, ate: 20 }, { dias: SAB, de: 7, ate: 9 }],
        livreAte: { comprimento: 6.5, peso: 9 }, perto: { ponto: [-43.945, -19.925], raio: 4000 }, chave: "Helena Greco|Tancredo Neves|Souza Lima|Contorno",
        ruas: ["Helena Greco$", "^Túnel Presidente Tancredo Neves$", "^Túnel Prefeito Souza Lima$", "^Avenida do Contorno$"],
        manter: (p, nome) => /Contorno/.test(nome) ? p[0] >= -43.9575 && p[0] <= -43.9302 && p[1] <= -19.9255 : true }] });

  // ---------- RODADA 3 – CAPITAIS DO SUL: CURITIBA (22/12/2026) ----------
  // Cidade NOVA (não estava no app). Zona Central de Tráfego: Decreto 934/1997, Art. 2º (perímetro) e Art. 8º (circulação); ainda citado
  // como vigente pelo Decreto 556/2009 (Art. 17) e por documento da Prefeitura de 2025; nenhuma portaria nova de horário achada.
  // Linha Verde (BR-476, trecho urbano Pinheirinho–Atuba, km 120,9 a 142,8): Portaria nº 11 de 18/02/2022 (Setran), retomada em 14/03/2022.
  // Desenho da ZCT: ferramentas/desenhos/curitiba-zct.json (cruzamentos das ruas do Art. 2º no OpenStreetMap, 12 m para dentro: as ruas do contorno ficam livres).
  cidade({ item: 10, rodada: 3, id: "curitiba", nome: "Curitiba", uf: "PR", ibge: "4106902", status: "confirmada", grupo: "Capitais",
    fonte: { orgao: "Prefeitura de Curitiba (Setran / IPPUC)", doc: "Decreto nº 934/1997 (Zona Central de Tráfego) e Portaria Setran nº 11/2022 (Linha Verde)", data: "11/09/1997",
      link: "https://mid-transito.curitiba.pr.gov.br/2021/9/pdf/00005142.pdf" },
    veiculos: "Zona Central: veículo acima de 7 t e/ou com mais de 7 m de comprimento (o decreto fala em capacidade de carga; o app usa o peso cadastrado). Carga e descarga na Zona Central só em vaga demarcada: de 1,8 a 7 t (até 7 m) dias úteis 19h30–8h30 e de sáb 13h30 a seg 8h30; de 7 a 14 t (até 14 m) dias úteis 19h30–7h30 e de sáb 13h30 a seg 7h30. Concreto, material de construção e mudança fora disso: autorização do IPPUC. Linha Verde: caminhão com PBT acima de 10 t; fora do horário proibido, só pela faixa da direita.",
    regras: [
      { id: "zct", nome: "Curitiba – Zona Central de Tráfego (Decreto 934/1997)", curto: "Zona Central (Curitiba)", tipo: "area",
        hora: "Acima de 7 t ou mais de 7 m: seg a sex 9h–19h · sáb 9h–13h30 (domingo e feriado livres)",
        horarios: [{ dias: SEG_SEX, de: 9, ate: 19 }, { dias: SAB, de: 9, ate: 13.5 }], feriadoLivre: true,
        livreAte: { peso: 7, comprimento: 7 }, desenho: { poligonoArq: "curitiba-zct.json" } },
      { id: "linhaverde", nome: "Curitiba – Linha Verde (BR-476, Pinheirinho ao Atuba)", curto: "Linha Verde (Curitiba)", tipo: "via",
        hora: "Acima de 10 t: seg a sex 7h–9h e 17h–19h (fim de semana e feriado livres; nos outros horários só pela faixa da direita)",
        horarios: [{ dias: SEG_SEX, de: 7, ate: 9 }, { dias: SEG_SEX, de: 17, ate: 19 }], feriadoLivre: true,
        livreAte: { peso: 10 }, perto: { ponto: [-49.255, -25.47], raio: 16000 }, chave: "^Linha Verde$", ruas: ["^Linha Verde$"] }] });

  // ---------- RODADA 3 – CAPITAIS DO SUL: PORTO ALEGRE (22/12/2026) ----------
  // Cidade NOVA. Regra do Centro Histórico na página oficial da EPTC ("Uso da Via Pública – Autorizações"); começou em 2011
  // (comunicados no DOPA de 09/03/2011 e 04/04/2011). A página não traz o número do ato nem o contorno: o contorno é o anel das vias
  // que a própria EPTC libera (Av. Mauá, R. da Conceição/Túnel e Elevada da Conceição, R. Sarmento Leite, Av. Loureiro da Silva e
  // Av. Pres. João Goulart), 25 m para dentro, para essas vias ficarem livres: ferramentas/desenhos/poa-centro-historico.json.
  const fontePoa = { orgao: "Prefeitura de Porto Alegre (EPTC)", doc: "Regras de circulação de caminhões no Centro Histórico (página oficial da EPTC; Licença de Circulação no Centro Histórico – LCH)", data: "2011",
    link: "https://prefeitura.poa.br/eptc/uso-da-publica-autorizacoes" };
  cidade({ item: 11, rodada: 3, id: "porto-alegre", nome: "Porto Alegre", uf: "RS", ibge: "4314902", status: "confirmada", grupo: "Capitais", fonte: fontePoa,
    veiculos: "Centro Histórico: caminhão com PBT acima de 10 t e/ou mais de 7 m de comprimento; acima de 15 t proibido em qualquer horário. Livres nesses horários: Av. Loureiro da Silva, Av. Luiz Englert, Av. Sarmento Leite, Av. Paulo Gama, Av. Mauá, Av. Pres. João Goulart e Túnel da Conceição. Quem precisa entrar no horário proibido pede a Licença de Circulação no Centro Histórico (LCH) na EPTC. Livres também: bombeiros, guincho e socorro mecânico, transporte de valores e outros serviços de utilidade pública. A página não fala de feriado (no app, feriado segue a regra do dia).",
    regras: [
      { id: "centro10", nome: "Porto Alegre – Centro Histórico (acima de 10 t ou 7 m)", curto: "Centro Histórico (Porto Alegre)", tipo: "area",
        hora: "Acima de 10 t ou mais de 7 m: seg a sex 7h–19h · sáb 7h–14h (domingo livre)",
        horarios: [{ dias: SEG_SEX, de: 7, ate: 19 }, { dias: SAB, de: 7, ate: 14 }],
        livreAte: { peso: 10, comprimento: 7 }, desenho: { poligonoArq: "poa-centro-historico.json" } },
      { id: "centro15", nome: "Porto Alegre – Centro Histórico (acima de 15 t)", curto: "Centro Histórico (Porto Alegre) – 15 t", tipo: "area",
        hora: "Acima de 15 t: proibido sempre", horarios: [{ dias: TODOS, de: 0, ate: 24 }, { feriado: true, de: 0, ate: 24 }],
        livreAte: { peso: 15 }, desenho: { poligonoArq: "poa-centro-historico.json" } }] });

  // ---------- RODADA 3 – CAPITAIS DO SUL: FLORIANÓPOLIS (22/12/2026) ----------
  // Cidade NOVA. Regra municipal: o Decreto 12.374/2013 (caminhões e carga e descarga) foi REVOGADO pelo Decreto 23.465 de 06/01/2022.
  // Revisão de 22/12/2026: texto oficial achado no Diário Oficial Eletrônico do Município, Edição 3106 de 06/01/2022, pág. 1: só revoga, sem regra nova.
  // Diário Oficial dos Municípios de SC (2022–2026) e site da Câmara: nenhum ato novo de circulação de caminhão. Decisão do Ricardo: fica A CONFIRMAR
  // (contorno amarelo na cidade toda), porque pode haver placas locais.
  cidade({ item: 12, rodada: 3, id: "florianopolis", nome: "Florianópolis", uf: "SC", ibge: "4205407", status: "a_confirmar", grupo: "Capitais",
    detalhe: "a regra municipal de caminhões e carga e descarga de 2013 foi revogada pelo Decreto 23.465/2022 sem regra nova no lugar; pode haver placas locais, confira na Prefeitura antes de entrar no Centro",
    fonte: { orgao: "Prefeitura de Florianópolis", doc: "Decreto nº 23.465/2022 (Diário Oficial Eletrônico do Município nº 3106 de 06/01/2022): revogou o Decreto 12.374/2013 sem pôr regra nova", data: "06/01/2022", link: "https://www.pmf.sc.gov.br/arquivos/diario/pdf/06_01_2022_22.02.19.ce40d4bd20eccf29e05a727c893a14b7.pdf" } });
  // SC-401 (Rodovia José Carlos Daux), subida das madeireiras: restrição de VERÃO da Secretaria de Estado da Infraestrutura e Mobilidade (SIE),
  // notícia oficial de 18/12/2026. Só sentido centro-bairro (a pista que sobe para o norte), km 19,1 ao 16,8 (viaduto do João Paulo ao viaduto do Floripa Shopping).
  // Desenho: ferramentas/desenhos/floripa-sc401-subida.json = pista norte do OpenStreetMap, afastada da pista sul onde as duas ficam coladas
  // (o app não separa sentido; assim a pista que desce não é barrada).
  const janelasSC401 = [];
  for (let t = Date.UTC(2026, 11, 22); t <= Date.UTC(2027, 1, 14); t += 86400000) {
    const dia = new Date(t).toISOString().slice(0, 10);
    janelasSC401.push([dia + " 09:00", dia + " 13:00"], [dia + " 16:00", dia + " 20:00"]);
  }
  const linhasSC401 = JSON.parse(fs.readFileSync(new URL("desenhos/floripa-sc401-subida.json", import.meta.url)));
  cidade({ item: 12, rodada: 3, tipo: "rodovia", id: "rod-sc401", nome: "SC-401 – subida das madeireiras (Florianópolis, verão)", uf: "SC", status: "confirmada", grupo: "Capitais", fimVigencia: "2027-02-15",
    fonte: { orgao: "Governo de SC – Secretaria de Estado da Infraestrutura e Mobilidade (SIE)", doc: "Restrição de verão na SC-401 (notícia oficial de 18/12/2026)", data: "18/12/2026",
      link: "https://noticias.sc.gov.br/sc-401-tera-restricao-para-veiculos-pesados-durante-a-temporada-de-verao/" },
    veiculos: "Caminhão com PBT acima de 23 t. Só no sentido centro-bairro, do km 19,1 ao 16,8 (viaduto do João Paulo ao viaduto do Floripa Shopping). Ônibus e micro-ônibus livres. Rota alternativa: Rodovia João Paulo (sai no viaduto do João Paulo e volta no viaduto do Floripa Shopping).",
    operacoes: [{ nome: "Temporada de verão", datas: "22/12/2026 a 14/02/2027, todos os dias, 9h–13h e 16h–20h", trecho: "km 19,1 ao km 16,8, só sentido centro-bairro", quem: "caminhão acima de 23 t (ônibus livres)" }],
    regras: [{ id: "sc401", nome: "SC-401 – subida das madeireiras, sentido centro-bairro (verão)", curto: "SC-401 (verão)", tipo: "via",
      hora: "Acima de 23 t: 22/12/2026 a 14/02/2027, todos os dias 9h–13h e 16h–20h (só sentido centro-bairro)",
      horarios: [], janelas: janelasSC401, vucLivre: false, livreAte: { peso: 23 },
      feicoesProntas: linhasSC401.map(l => ({ nome: "SC-401 (sentido centro-bairro)", geometry: { type: "LineString", coordinates: l } })) }] });

  // ---------- RODADA 3 – CAPITAIS DO CENTRO-OESTE: GOIÂNIA (22/12/2026) ----------
  // Cidade NOVA. Lei 9.028/2011 (tráfego de veículos pesados e caminhões, regulamentação pela AMT) + Portaria AMT nº 224/2011
  // (DOM nº 5.214 de 21/10/2011, p. 9–11): Zona de Restrição de Tráfego (Anexo I = ruas que limitam; Anexo II = mapa).
  // Acima de 7 t (PBT) ou 8 m: seg a sex 7h–19h (a portaria não fala de sábado; a lei exclui feriados). Nada que revogue achado;
  // a Lei 11.740 de 13/11/2026 (zonas de carga e descarga) ainda depende de regulamento e não revoga a 9.028.
  // Desenho: ferramentas/desenhos/goiania-zrt.json = Setor Central + parte do Setor Sul pelas ruas do Anexo I (Independência, Rua 74,
  // Paranaíba, Alameda dos Buritis, Assis Chateaubriand, Rua 94/Olinto Manso Pereira, Rua 10, Alameda do Botafogo, Rua 68), 20 m para dentro
  // (pistas duplas: as ruas do contorno ficam livres). O corredor da Av. Universitária (até a Rua 261) é a própria via.
  const fonteGyn = { orgao: "Prefeitura de Goiânia (Agência Municipal de Trânsito – AMT, hoje SMM)", doc: "Lei nº 9.028/2011 e Portaria AMT nº 224/2011 (Zona de Restrição de Tráfego), Diário Oficial do Município nº 5.214", data: "21/10/2011",
    link: "https://www.goiania.go.gov.br/Download/legislacao/diariooficial/2011/do_20111021_000005214.pdf" };
  const horGyn = { hora: "Acima de 7 t ou mais de 8 m: seg a sex 7h–19h (sábado, domingo e feriado livres)", horarios: [{ dias: SEG_SEX, de: 7, ate: 19 }], feriadoLivre: true, livreAte: { peso: 7, comprimento: 8 } };
  cidade({ item: 13, rodada: 3, id: "goiania", nome: "Goiânia", uf: "GO", ibge: "5208707", status: "confirmada", grupo: "Capitais", fonte: fonteGyn,
    veiculos: "Zona de Restrição de Tráfego (Setor Central, parte do Setor Sul e corredor da Av. Universitária): caminhão acima de 7 t de PBT ou com mais de 8 m, seg a sex 7h–19h. As ruas que fazem o contorno (Av. Independência, Rua 74, Av. Paranaíba, Alameda dos Buritis, Av. Assis Chateaubriand, Rua 94, Rua 10, Alameda Botafogo e Rua 68) ficam livres no app. Livres o dia todo: VUC até 7 t e 8 m, urgência, obras e infraestrutura urbana, socorro mecânico, guincho, imprensa, Correios, sinalização, lixo e transporte de valores. Só das 8h às 16h: concreto e bomba, guindaste, remoção de terra de obra, mudança e alimentos perecíveis. Cegonha (CTV): proibida em toda a área urbana seg a sex 7h–9h, 11h–14h e 17h–19h, menos nas rodovias estaduais e federais (só no texto). Caçambas: regulamento próprio. A Lei 11.740/2026 vai criar zonas novas de carga e descarga, mas ainda depende de regulamento.",
    regras: [
      { id: "zrt", nome: "Goiânia – Zona de Restrição de Tráfego (Setor Central e Setor Sul, Portaria AMT 224/2011)", curto: "Zona de Restrição (Goiânia)", tipo: "area", ...horGyn,
        desenho: { poligonoArq: "goiania-zrt.json" } },
      { id: "universitaria", nome: "Goiânia – corredor da Av. Universitária (Praça Universitária e Rua 261)", curto: "Av. Universitária (Goiânia)", tipo: "via", ...horGyn,
        perto: { ponto: [-49.2445, -16.6760], raio: 1500 }, chave: "Universit|^Rua 261$", ruas: ["^Avenida Universitária$", "^Praça Universitária$", "^Rua 261$"],
        manter: (p, nome) => /Rua 261/.test(nome) ? p[1] >= -16.6757 : /Avenida Universit/.test(nome) ? p[0] >= -49.2508 && p[0] <= -49.2383 : true }] });

  // ---------- RODADA 3 – CAPITAIS DO CENTRO-OESTE: CAMPO GRANDE (22/12/2026) ----------
  // Cidade NOVA. Decreto nº 16.664 de 17/06/2026 (DIOGRANDE nº 8.374 de 01/07/2026, p. 1–2), que revogou o Decreto 11.178/2010.
  // Conferidos os DIOGRANDE de 01/07 a 22/12/2026: nenhuma mudança. Art. 2º = Área de Restrição (AR); Art. 3º = Área de Restrição Máxima (ARM);
  // Art. 5º = horários por tipo (toco 10,1–16 t; truck 16,1–24 t; articulado acima de 16 t); Art. 6º = Rua 14 de Julho acima de 3,5 t.
  // O app não separa "toco" e "truck" pelo peso: usa os eixos (truck = 3 eixos ou mais; articulado = 5 eixos ou mais). Na ARM o toco é
  // proibido 17h–20h e o truck 17h30–20h: como as faixas se somam, no app o truck também fica barrado 17h–17h30 (lado seguro).
  // Desenhos: campo-grande-ar.json (35–45 m para dentro: Geisel e as outras avenidas do contorno têm pistas largas) e campo-grande-arm.json (35 m).
  const fonteCg = { orgao: "Prefeitura de Campo Grande (Agetran)", doc: "Decreto nº 16.664/2026 (Área de Restrição e Área de Restrição Máxima), DIOGRANDE nº 8.374", data: "17/06/2026",
    link: "https://diogrande.campogrande.ms.gov.br/download_edicao/eyJjb2RpZ29kaWEiOiIxMDQzNCJ9.pdf" };
  cidade({ item: 14, rodada: 3, id: "campo-grande", nome: "Campo Grande", uf: "MS", ibge: "5002704", status: "confirmada", grupo: "Capitais", fonte: fonteCg,
    veiculos: "Livres a qualquer hora: veículo leve até 3,5 t e VUC/VLC até 10 t (VUC: até 2,20 m de largura e 7,20 m de comprimento). Área de Restrição (AR, centro ampliado entre Av. Ernesto Geisel, Av. Mascarenhas de Moraes, Av. Cel. Antonino, R. São Borja, R. Ceará, R. Joaquim Murtinho, Av. Eduardo Elias Zahran e Av. Salgado Filho): toco (10,1 a 16 t) proibido seg a sex 6h–8h e 17h30–20h e sáb 6h–9h; truck (16,1 a 24 t) também 11h–14h; articulado acima de 16 t seg a sex 6h–20h e sáb 6h–15h. Área de Restrição Máxima (ARM, entre Av. Mato Grosso, Av. Ernesto Geisel, Av. Fernando Corrêa da Costa e R. Bahia): toco seg a sex 6h–9h e 17h–20h e sáb 6h–15h; truck seg a sex 6h–9h, 11h–14h e 17h30–20h e sáb 6h–15h; articulado seg a sex 5h–20h e sáb 5h–15h; na ARM, carga e descarga só nas vagas sinalizadas. Rua 14 de Julho (da Av. Fernando Corrêa da Costa à Av. Mato Grosso): acima de 3,5 t proibido sempre. Extrapesados: só com autorização da Agetran. Domingo e feriado livres (menos a 14 de Julho). As avenidas do contorno ficam livres no app. Livres com cadastro na Agetran: ônibus, guincho, valores, serviços essenciais em emergência, oxigênio e insumos hospitalares, perecíveis e betoneiras. Outros casos: AET/AEE na Agetran. No app, o truck é contado pelos eixos (3 ou mais) e o articulado por 5 eixos ou mais; na ARM o truck fica barrado também 17h–17h30.",
    regras: [
      { id: "ar", nome: "Campo Grande – Área de Restrição (AR, Decreto 16.664/2026)", curto: "Área de Restrição (Campo Grande)", tipo: "area",
        hora: "Acima de 10 t: toco seg a sex 6h–8h e 17h30–20h, sáb 6h–9h · truck também 11h–14h · articulado seg a sex 6h–20h, sáb 6h–15h (domingo e feriado livres)",
        horarios: [{ dias: SEG_SEX, de: 6, ate: 8 }, { dias: SEG_SEX, de: 17.5, ate: 20 }, { dias: SAB, de: 6, ate: 9 },
          { dias: SEG_SEX, de: 11, ate: 14, eixosMin: 3 }, { dias: SEG_SEX, de: 6, ate: 20, eixosMin: 5 }, { dias: SAB, de: 6, ate: 15, eixosMin: 5 }], feriadoLivre: true,
        livreAte: { peso: 10 }, desenho: { poligonoArq: "campo-grande-ar.json" } },
      { id: "arm", nome: "Campo Grande – Área de Restrição Máxima (ARM, Decreto 16.664/2026)", curto: "Área de Restrição Máxima (Campo Grande)", tipo: "area",
        hora: "Acima de 10 t: toco seg a sex 6h–9h e 17h–20h, sáb 6h–15h · truck também 11h–14h · articulado seg a sex 5h–20h, sáb 5h–15h (domingo e feriado livres)",
        horarios: [{ dias: SEG_SEX, de: 6, ate: 9 }, { dias: SEG_SEX, de: 17, ate: 20 }, { dias: SAB, de: 6, ate: 15 },
          { dias: SEG_SEX, de: 11, ate: 14, eixosMin: 3 }, { dias: SEG_SEX, de: 5, ate: 20, eixosMin: 5 }, { dias: SAB, de: 5, ate: 15, eixosMin: 5 }], feriadoLivre: true,
        livreAte: { peso: 10 }, desenho: { poligonoArq: "campo-grande-arm.json" } },
      { id: "14julho", nome: "Campo Grande – Rua 14 de Julho (Av. Fernando Corrêa da Costa à Av. Mato Grosso)", curto: "Rua 14 de Julho (Campo Grande)", tipo: "via",
        hora: "Acima de 3,5 t: proibido sempre (só com autorização da Agetran)", horarios: [{ dias: TODOS, de: 0, ate: 24 }, { feriado: true, de: 0, ate: 24 }],
        livreAte: { peso: 3.5 }, perto: { ponto: [-54.6170, -20.4620], raio: 1500 }, chave: "14 de Julho", ruas: ["^Rua 14 de Julho$"],
        manter: p => p[1] >= -20.4685 && p[1] <= -20.4553 }] });

  // ---------- RODADA 3 – CAPITAIS DO CENTRO-OESTE: CUIABÁ (22/12/2026; revisão: CONFIRMADA) ----------
  // Primeiro entrou A CONFIRMAR: duas leis "em vigor" e que se contradizem (Lei 5.463/2011 e LC 389/2015, arts. 188–190, esta mais rígida).
  // Revisão (22/12/2026): notícia oficial da Prefeitura de 08/09/2026 (supervisor de operações da Semob) diz as regras que a Semob aplica hoje,
  // que são as da Lei 5.463/2011. O Ricardo decidiu: confirmar com a regra da Semob; a LC 389 fica só no texto.
  // Lei 5.463: Art. 2º ZAC (até 10 t livre; 16–24 t só 8h–12h, 14h–17h30, 20h–6h e sáb a partir das 8h; acima de 24 t só 20h–6h);
  // Art. 5º ZRM (16–24 t só 20h–6h; acima de 24 t proibido sempre); Art. 6º bairros e corredores (até 24 t livre; acima de 24 t só 20h–6h nos dias úteis
  // e sáb a partir das 14h); Art. 7º vias livres a qualquer hora (Zona de Alto Impacto, Emanuel Pinheiro, Palmiro Paes de Barros, Helder Cândia,
  // Miguel Sutil da Barão de Melgaço até a Ponte Nova, Sebastião de Oliveira, Rodovia dos Imigrantes, BR-364 dos Imigrantes até o perímetro urbano, Ciríaco Cândia).
  // Lado seguro: 10 a 16 t (a lei não fala) conta como toco/truck; domingo no Centro segue os horários da semana; feriado segue o dia da semana.
  // Desenhos (ferramentas/desenhos, traçado do OpenStreetMap): cuiaba-centro.json = ZAC (Anexo I, item 2.1, da LC 389, 434 ha medidos contra 441,6 da lei)
  //   unida à ZRM; cuiaba-zrm.json = ZRM (Art. 4º da Lei 5.463); cuiaba-area-carretas.json = bairros de Cuiabá (OSM, 268 km²) menos o Distrito Industrial
  //   e menos 25 m de cada lado das vias do Art. 7º (a Ponte Nova = Ponte Maria Eliza Bocaiúva Corrêa da Costa, onde a Miguel Sutil termina).
  const fonteCba = { orgao: "Prefeitura de Cuiabá (Semob)", doc: "Lei nº 5.463/2011 (Gazeta Municipal nº 1.078 de 30/09/2011), regras confirmadas pela Semob em notícia oficial de 08/09/2026", data: "08/09/2026",
    link: "https://www.cuiaba.mt.gov.br/noticias/operacao-remove-400-metros-de-fiacao-irregular-apos-denuncia-de-incidente-com-veiculo-pesado" };
  const T6 = [{ dias: TODOS, de: 6, ate: 20 }];
  cidade({ item: 15, rodada: 3, id: "cuiaba", nome: "Cuiabá", uf: "MT", ibge: "5103403", status: "confirmada", grupo: "Capitais", fonte: fonteCba,
    veiculos: "Pelo peso bruto total (PBT). Até 10 t: livre em toda a cidade. Caminhão toco e truck (acima de 10 t até 24 t): no Centro só 8h–12h, 14h–17h30 e 20h–6h (sábado a partir das 8h); na Zona de Restrição Máxima (miolo do Centro e centro histórico) só 20h–6h; nos bairros livre. Carreta e caminhão acima de 24 t: proibido sempre na Zona de Restrição Máxima; no resto do Centro só 20h–6h; nos bairros e corredores só 20h–6h nos dias úteis e sábado a partir das 14h. Sempre livres: Rod. dos Imigrantes, BR-364, Rod. Emanuel Pinheiro, Rod. Palmiro Paes de Barros, Rod. Helder Cândia, Av. Sebastião de Oliveira, Av. Ciríaco Cândia, Av. Miguel Sutil da R. Barão de Melgaço até a Ponte Nova e o Distrito Industrial. Fora disso, só com Autorização Especial de Trânsito (AET) da Semob. Atenção: a Lei Complementar 389/2015 (uso do solo) traz regra mais rígida (no Centro, 4 a 16 t proibido 6h–20h e acima de 16 t sempre; no resto, acima de 16 t proibido 6h–20h); o app segue o que a Semob aplica (Lei 5.463/2011). Domingo no Centro: o app usa os horários da semana; feriado segue o dia da semana.",
    regras: [
      { id: "zrm24", nome: "Cuiabá – Zona de Restrição Máxima (acima de 24 t)", curto: "ZRM de Cuiabá (carreta)", tipo: "area",
        hora: "Acima de 24 t: proibido sempre", horarios: [{ dias: TODOS, de: 0, ate: 24 }], livreAte: { peso: 24 }, desenho: { geoArq: "cuiaba-zrm.json" } },
      { id: "zrm10", nome: "Cuiabá – Zona de Restrição Máxima (toco e truck)", curto: "ZRM de Cuiabá", tipo: "area",
        hora: "Acima de 10 t: só das 20h às 6h", horarios: T6, livreAte: { peso: 10 }, desenho: { geoArq: "cuiaba-zrm.json" } },
      { id: "centro24", nome: "Cuiabá – Centro (Zona de Área Central, acima de 24 t)", curto: "Centro de Cuiabá (carreta)", tipo: "area",
        hora: "Acima de 24 t: só das 20h às 6h", horarios: T6, livreAte: { peso: 24 }, desenho: { geoArq: "cuiaba-centro.json" } },
      { id: "centro10", nome: "Cuiabá – Centro (Zona de Área Central, toco e truck)", curto: "Centro de Cuiabá", tipo: "area",
        hora: "Acima de 10 t: proibido 6h–8h, 12h–14h e 17h30–20h · sábado só 6h–8h",
        horarios: [{ dias: [0, 1, 2, 3, 4, 5], de: 6, ate: 8 }, { dias: [0, 1, 2, 3, 4, 5], de: 12, ate: 14 }, { dias: [0, 1, 2, 3, 4, 5], de: 17.5, ate: 20 }, { dias: SAB, de: 6, ate: 8 }],
        livreAte: { peso: 10 }, desenho: { geoArq: "cuiaba-centro.json" } },
      { id: "bairros24", nome: "Cuiabá – bairros e corredores (acima de 24 t)", curto: "Cuiabá: carreta de dia", tipo: "area",
        hora: "Acima de 24 t: seg a sex 6h–20h · sáb 6h–14h (rodovias, Miguel Sutil e Distrito Industrial livres)",
        horarios: [{ dias: SEG_SEX, de: 6, ate: 20 }, { dias: SAB, de: 6, ate: 14 }], livreAte: { peso: 24 }, desenho: { geoArq: "cuiaba-area-carretas.json" } }] });

  // ---------- RODADA 3 – CAPITAIS DO CENTRO-OESTE: BRASÍLIA (DF) (22/12/2026) ----------
  // Cidade NOVA. Fonte: SINJ-DF (sistema oficial de normas do DF), textos lidos.
  // Instrução Normativa DER-DF nº 22 de 17/12/2026: caminhão de QUALQUER porte proibido na DF-459 (Ceilândia–Samambaia), nos dois sentidos,
  // a qualquer dia e hora (rampas acima de 11%). Vale depois das placas R-9 (+30 dias educativos); o app já desvia (lado seguro).
  // Desenho: ferramentas/desenhos/brasilia-df459.json = vias "DF-459" do OpenStreetMap, sem as rotatórias da Av. Segunda Norte
  // e sem os 60 m junto da DF-085 (EPTG/Av. Elmo Serejo), para não pegar quem só cruza.
  // Fora daqui: a proibição na EPTG (Instrução Conjunta 1/2008) está REVOGADA (Instrução Conjunta 1/2011); a DF-463 foi liberada (Decreto 47.208/2025);
  // a Instrução Detran 98/2008 trata só de CARGA E DESCARGA nas comerciais SCLS/SCLN (não de circulação) e não entra no mapa.
  const linhasDF459 = JSON.parse(fs.readFileSync(new URL("desenhos/brasilia-df459.json", import.meta.url)));
  cidade({ item: 16, rodada: 3, id: "brasilia", nome: "Brasília (DF)", uf: "DF", ibge: "5300108", status: "confirmada", grupo: "Capitais",
    fonte: { orgao: "DER-DF", doc: "Instrução Normativa nº 22, de 17/12/2026 (DF-459)", data: "17/12/2026",
      link: "https://www.sinj.df.gov.br/sinj/Norma/e6f81ac4e3b041718c57b292a3f2abf7/Instru_o_Normativa_22_17_12_2026.html" },
    veiculos: "Caminhão de qualquer porte (inclusive 3/4 e VUC) na DF-459, entre Ceilândia e Samambaia, nos dois sentidos. Livres: emergência, veículos do DER-DF e coleta de lixo/serviço essencial local.",
    regras: [{ id: "df459", nome: "DF-459 (Ceilândia–Samambaia) – proibido caminhão", curto: "DF-459", tipo: "via",
      hora: "Qualquer caminhão: proibido sempre, nos dois sentidos",
      horarios: [{ dias: TODOS, de: 0, ate: 24 }, { feriado: true, de: 0, ate: 24 }], vucLivre: false,
      feicoesProntas: linhasDF459.map(l => ({ nome: "DF-459", geometry: { type: "LineString", coordinates: l } })) }] });

  // ---------- RODADA 3 – CAPITAIS DO NORTE: BELÉM (PA) (22/12/2026) ----------
  // Cidade NOVA. Decreto Municipal nº 66.368 de 31/03/2011 (DOM nº 11.831 de 08/04/2011), texto lido no portal oficial de Leis e Decretos
  // da Prefeitura (sistemas.belem.pa.gov.br/leisedecretos, PGM). Revogou o Decreto 62.968/2010; nada posterior que o mude no portal
  // (busca por "carga", "tráfego", "Entroncamento"); acordo judicial de 2012 manteve o decreto; Justiça mandou a Semob fiscalizar (2024).
  // Art. 1º: carreta (reboque, semirreboque, múltiplo) acima de 14 m proibida no perímetro urbano seg a sex 6h–21h, fora dos corredores do porto
  //   (CDP, Bernardo Sayão, Arthur Bernardes, Miramar) e do Distrito Industrial de Icoaraci/Porto do Outeiro. Parágrafo único: no Entroncamento,
  //   carreta proibida seg a sex 6h–9h (Ananindeua→Belém) e 17h–20h (Belém→Ananindeua); o app não separa o sentido: barra os dois (lado seguro).
  // Art. 2º: 13 vias do Centro, seg a sex 6h–21h. O texto do portal diz "de até 5.500 kg (3/4)"; outras cópias e a fiscalização da CTBel (notícias)
  //   falam em ACIMA de 5,5 t: no app, acima de 5,5 t. A Almirante Barroso está no Art. 2º e também é corredor do Art. 1º: vale a proibição do Art. 2º.
  // Art. 3º: sábado, domingo e feriado livres. Lei 7.605/1993: Trav. 9 de Janeiro (Gentil Bittencourt à Magalhães Barata) acima de 3,5 t sempre.
  // Lei 7.792/1996 (acima de 4 t nos picos, na área urbana) ainda aparece no portal, mas é o decreto de 2011 que a Prefeitura aplica: só no texto.
  // Desenhos: ferramentas/desenhos/belem-area-carretas.json = município (IBGE 1501402) menos 25 m de cada lado dos corredores do Art. 1º
  //   (traçado do OpenStreetMap; em Icoaraci os pedaços foram ligados pelo caminho mais curto nas vias principais); belem-vias.json = vias do Art. 2º,
  //   Trav. 9 de Janeiro e as pistas do Complexo do Entroncamento (900 m em volta).
  const fonteBel = { orgao: "Prefeitura de Belém (Semob, antiga CTBel)", doc: "Decreto nº 66.368/2011 (horários de entrada e circulação de veículos de carga), DOM nº 11.831 de 08/04/2011", data: "31/03/2011",
    link: "https://sistemas.belem.pa.gov.br/leisedecretos/#/visualizacao/2921" };
  const viasBel = JSON.parse(fs.readFileSync(new URL("desenhos/belem-vias.json", import.meta.url)));
  const nomesBel = { barroso: "Av. Almirante Barroso", malcher: "Av. Gov. José Malcher", pvargas: "Av. Presidente Vargas", nazare: "Av. Nazaré", mbarata: "Av. Magalhães Barata",
    "15nov": "Rua 15 de Novembro", gaspar: "Rua Gaspar Viana", "13maio": "Rua 13 de Maio", smbarata: "Rua Senador Manoel Barata", mundurucus: "Rua dos Mundurucus",
    deodoro: "Av. Generalíssimo Deodoro", cfurtado: "Av. Conselheiro Furtado", gentil: "Av. Gentil Bittencourt", "9jan": "Trav. 9 de Janeiro", entroncamento: "Complexo do Entroncamento" };
  const linhasBel = ks => ks.flatMap(k => viasBel[k].map(l => ({ nome: nomesBel[k], geometry: { type: "LineString", coordinates: l } })));
  cidade({ item: 17, rodada: 3, id: "belem", nome: "Belém", uf: "PA", ibge: "1501402", status: "confirmada", grupo: "Capitais", fonte: fonteBel,
    veiculos: "Carreta (reboque, semirreboque ou combinação) com mais de 14 m: proibida seg a sex 6h–21h em toda a cidade, menos nos corredores do porto e do Distrito Industrial: Entroncamento, Av. Pedro Álvares Cabral, Av. Visconde de Souza Franco (Doca), Rod. Arthur Bernardes, Trav. Cel. Luiz Bentes, Av. Senador Lemos, Av. Tavares Bastos, Av. João Paulo II (Tavares Bastos à Dr. Freitas), Av. Dr. Freitas, Av. Perimetral, Rua Augusto Corrêa, Av. Bernardo Sayão, Av. Augusto Montenegro, Rod. do Tapanã, Av. Pará e Av. Júlio César (Miramar), e em Icoaraci/Outeiro: Estrada da Maracacuera, Estrada do Outeiro, Estrada do Itaiteua, Av. Franklin de Menezes, Av. N. Sra. da Conceição, Trav. da Tranquilidade, Rua Manoel Barata e BL-10. No Entroncamento, carreta proibida seg a sex 6h–9h no sentido Ananindeua–Belém e 17h–20h no sentido Belém–Ananindeua (o app barra os dois sentidos nesses horários). Caminhão acima de 5,5 t (o 3/4 fica livre): proibido seg a sex 6h–21h na Av. Almirante Barroso (inteira, mesmo sendo corredor das carretas), Av. Gov. José Malcher, Av. Presidente Vargas, Av. Nazaré, Av. Magalhães Barata, Rua 15 de Novembro, Rua Gaspar Viana, Rua 13 de Maio, Rua Senador Manoel Barata (no Comércio), Rua dos Mundurucus, Av. Generalíssimo Deodoro, Av. Conselheiro Furtado e Av. Gentil Bittencourt. Trav. 9 de Janeiro (da Gentil Bittencourt à Magalhães Barata): acima de 3,5 t proibido sempre (Lei 7.605/1993). Sábado, domingo e feriado livres (menos a 9 de Janeiro). Carga perigosa proibida na Av. João Paulo II entre a Passagem Mariano e a Av. Dr. Freitas (só no texto). Livres: utilidade pública, emergência e veículos militares. Uma lei antiga (Lei 7.792/1996: acima de 4 t nos picos) ainda aparece no portal, mas a regra aplicada é a do decreto de 2011.",
    regras: [
      { id: "carretas", nome: "Belém – carreta acima de 14 m fora dos corredores (Decreto 66.368/2011, Art. 1º)", curto: "Carreta fora dos corredores (Belém)", tipo: "area",
        hora: "Carreta acima de 14 m: seg a sex 6h–21h (sábado, domingo e feriado livres)", horarios: [{ dias: SEG_SEX, de: 6, ate: 21 }], feriadoLivre: true,
        livreAte: { comprimento: 14 }, desenho: { geoArq: "belem-area-carretas.json" } },
      { id: "entroncamento", nome: "Belém – Complexo do Entroncamento (carreta nos picos)", curto: "Entroncamento (Belém)", tipo: "via",
        hora: "Carreta acima de 14 m: seg a sex 6h–9h e 17h–20h (o decreto separa o sentido; o app barra os dois)", horarios: [{ dias: SEG_SEX, de: 6, ate: 9 }, { dias: SEG_SEX, de: 17, ate: 20 }], feriadoLivre: true,
        livreAte: { comprimento: 14 }, feicoesProntas: linhasBel(["entroncamento"]) },
      { id: "centro", nome: "Belém – 13 vias do Centro (Decreto 66.368/2011, Art. 2º)", curto: "Vias do Centro (Belém)", tipo: "via",
        hora: "Acima de 5,5 t: seg a sex 6h–21h (sábado, domingo e feriado livres)", horarios: [{ dias: SEG_SEX, de: 6, ate: 21 }], feriadoLivre: true,
        livreAte: { peso: 5.5 }, feicoesProntas: linhasBel(["barroso", "malcher", "pvargas", "nazare", "mbarata", "15nov", "gaspar", "13maio", "smbarata", "mundurucus", "deodoro", "cfurtado", "gentil"]) },
      { id: "9janeiro", nome: "Belém – Trav. 9 de Janeiro (Gentil Bittencourt à Magalhães Barata)", curto: "Trav. 9 de Janeiro (Belém)", tipo: "via",
        hora: "Acima de 3,5 t: proibido sempre (Lei 7.605/1993)", horarios: [{ dias: TODOS, de: 0, ate: 24 }, { feriado: true, de: 0, ate: 24 }],
        livreAte: { peso: 3.5 }, feicoesProntas: linhasBel(["9jan"]) }] });

  // ---------- RODADA 3 – CAPITAIS DO NORTE: MANAUS (AM) (22/12/2026) ----------
  // Cidade NOVA. Regra atual: notícia oficial da Prefeitura/IMMU de 11/03/2026 (Zona Máxima de Restrição: acima de 8 t proibido 6h–9h e 17h–20h;
  // acima de 16 t também 9h–17h; seg a sex) e notícia oficial de 2025 (vias: Mário Ypiranga, Djalma Batista, Constantino Nery, Paraíba, Umberto Calderaro
  // "e mais dez vias na área central"). Trechos: Portarias MANAUSTRANS 31/2014 (Constantino Nery), 64/2014 (Djalma Batista, da Álvaro Maia ao
  // Viaduto Ayrton Senna) e 66/2015 (Mário Ypiranga e Maceió da Ephigênio Salles à Álvaro Maia; Paraíba/Umberto Calderaro da Rua Belém à Ephigênio Salles),
  // textos lidos em cópia (normasbrasil); o DOM oficial (dom.manaus.am.gov.br) recusa acesso automático. Sábado, domingo e feriado livres (Art. 4º, parágrafo único).
  // A Portaria 66/2015 dava horários um pouco diferentes por avenida; vale o que a Prefeitura publica hoje (2026), que é igual para todas.
  // Fora do mapa: a ZMRC do Centro (Decreto 2.100/2013 + Portaria 16/2013, ZMRC 01 acima de 8 t e ZMRC 02 acima de 16 t, seg a sex 6h–20h e sáb 6h–17h):
  // as ruas de cada zona estão no decreto, que não achei em texto oficial aberto → só no texto, para confirmar com o IMMU.
  // Desenho: ferramentas/desenhos/manaus-vias.json = as 5 avenidas no OpenStreetMap, cortadas nos cruzamentos das portarias.
  const viasMao = JSON.parse(fs.readFileSync(new URL("desenhos/manaus-vias.json", import.meta.url)));
  const nomesMao = { constantino: "Av. Constantino Nery", djalma: "Av. Djalma Batista", mario: "Av. Mário Ypiranga", paraiba: "Av. Paraíba / Umberto Calderaro", maceio: "Rua Maceió" };
  const linhasMao = Object.keys(nomesMao).flatMap(k => viasMao[k].map(l => ({ nome: nomesMao[k], geometry: { type: "LineString", coordinates: l } })));
  const fonteMao = { orgao: "Prefeitura de Manaus (IMMU, antigo Manaustrans)", doc: "Zona Máxima de Restrição: Portarias Manaustrans nº 31/2014, 64/2014 e 66/2015 (horários atuais na notícia oficial do IMMU de 11/03/2026)", data: "11/03/2026",
    link: "https://www.manaus.am.gov.br/noticia/mobilidade/prefeitura-immu-zonaderestricao-fiscalizacao/" };
  cidade({ item: 18, rodada: 3, id: "manaus", nome: "Manaus", uf: "AM", ibge: "1302603", status: "confirmada", grupo: "Capitais", fonte: fonteMao,
    veiculos: "Zona Máxima de Restrição, seg a sex: caminhão acima de 8 t de PBT proibido 6h–9h e 17h–20h; acima de 16 t proibido também 9h–17h (ou seja, 6h–20h). Vias: Av. Constantino Nery (inteira), Av. Djalma Batista (da Av. Álvaro Maia ao Viaduto Ayrton Senna), Av. Mário Ypiranga e Rua Maceió (da Av. Ephigênio Salles à Av. Álvaro Maia), Av. Paraíba e Av. Umberto Calderaro (da Rua Belém à Av. Ephigênio Salles). Sábado, domingo e feriado livres. O peso é o do documento do veículo (tolerância de 12,5%). Livres: urgência, socorro mecânico, obras de emergência, Forças Armadas, Correios e utilidade pública. Fora do horário, só com Autorização Especial de Tráfego (AET) do IMMU (Av. Urucará, 1.180, Cachoeirinha, 8h–14h). No Centro há também a ZMRC (Decreto 2.100/2013): acima de 8 t ou 16 t, conforme a zona, seg a sex 6h–20h e sáb 6h–17h (as ruas não estão no mapa: confira as placas). Acesso ao Porto pela Av. Lourenço da Silva Braga (Manaus Moderna) livre.",
    regras: [
      { id: "zmr8", nome: "Manaus – Zona Máxima de Restrição (acima de 8 t no pico)", curto: "Zona Máxima (Manaus, pico)", tipo: "via",
        hora: "Acima de 8 t: seg a sex 6h–9h e 17h–20h (sábado, domingo e feriado livres)", horarios: [{ dias: SEG_SEX, de: 6, ate: 9 }, { dias: SEG_SEX, de: 17, ate: 20 }], feriadoLivre: true,
        livreAte: { peso: 8 }, feicoesProntas: linhasMao },
      { id: "zmr16", nome: "Manaus – Zona Máxima de Restrição (acima de 16 t de dia)", curto: "Zona Máxima (Manaus, acima de 16 t)", tipo: "via",
        hora: "Acima de 16 t: seg a sex 9h–17h (e 6h–9h e 17h–20h pela regra de 8 t)", horarios: [{ dias: SEG_SEX, de: 9, ate: 17 }], feriadoLivre: true,
        livreAte: { peso: 16 }, feicoesProntas: linhasMao }] });

  // ---------- RODADA 3 – CAPITAIS DO NORTE: PORTO VELHO (RO) (22/12/2026) ----------
  // Cidade NOVA. Lei Municipal nº 2.255 de 06/10/2015 (DOM 07/10/2015), PDF oficial no site da Prefeitura (uploads/docman). Nada achado que a altere
  // ou revogue (busca no site da Prefeitura/Semtran e na LC 747/2018 do sistema viário). Art. 1º: acima de 5 t proibido trânsito, parada e estacionamento
  // seg a sex 7h–20h nas avenidas Sete de Setembro, Carlos Gomes, D. Pedro II, Pinheiro Machado, Almirante Barroso, Calama, Abunã e Afonso Pena (inteiras:
  // a lei não dá trechos). Art. 2º e 5º: VUC livre (até 8 t, 2,20 m de largura e 7 m). No app: livre quem cabe no VUC (8 t, 2,20 m, 7 m); um caminhão de até
  // 5 t mais largo ou comprido que o VUC fica barrado no app (lado seguro, avisado no texto). Feriado: a lei não fala; fica proibido (lado seguro).
  // A interdição diária da Av. Jorge Teixeira (Lei 2.779/2020, Espaço Alternativo) vale para todos os veículos e não entra.
  // Desenho: ferramentas/desenhos/porto-velho-vias.json = as 8 avenidas inteiras no OpenStreetMap.
  const viasPvh = JSON.parse(fs.readFileSync(new URL("desenhos/porto-velho-vias.json", import.meta.url)));
  const nomesPvh = { setembro: "Av. Sete de Setembro", carlosgomes: "Av. Carlos Gomes", pedro2: "Av. D. Pedro II", pinheiro: "Av. Pinheiro Machado", barroso: "Av. Almirante Barroso",
    calama: "Av. Calama", abuna: "Av. Abunã", afonso: "Av. Afonso Pena" };
  cidade({ item: 19, rodada: 3, id: "porto-velho", nome: "Porto Velho", uf: "RO", ibge: "1100205", status: "confirmada", grupo: "Capitais",
    fonte: { orgao: "Prefeitura de Porto Velho (Semtran)", doc: "Lei Municipal nº 2.255/2015 (proíbe caminhões nas ruas de tráfego intenso)", data: "06/10/2015",
      link: "https://www.portovelho.ro.gov.br/uploads/docman/lei_n_2.255_de_06.10.2015.pdf" },
    veiculos: "Caminhão acima de 5 t: proibido trafegar, parar e estacionar seg a sex 7h–20h nas avenidas Sete de Setembro, Carlos Gomes, D. Pedro II, Pinheiro Machado, Almirante Barroso, Calama, Abunã e Afonso Pena (a lei não diz trechos: no app, as avenidas inteiras). Livre: VUC (até 8 t, 2,20 m de largura e 7 m de comprimento). No app, caminhão de até 5 t que for mais largo ou mais comprido que o VUC também aparece barrado (confira as placas). Livres com autorização da Semtran: perecíveis, serviços públicos essenciais, imprensa, gases hospitalares, GLP, guincho, concreto e mudança (dentro do limite do VUC); urgência livre. Sábado e domingo livres; a lei não fala de feriado.",
    regras: [{ id: "avenidas", nome: "Porto Velho – 8 avenidas do Centro (Lei 2.255/2015)", curto: "Avenidas do Centro (Porto Velho)", tipo: "via",
      hora: "Acima de 5 t (VUC livre): seg a sex 7h–20h", horarios: [{ dias: SEG_SEX, de: 7, ate: 20 }, { feriado: true, de: 7, ate: 20 }],
      livreAte: { peso: 8, largura: 2.2, comprimento: 7 },
      feicoesProntas: Object.keys(nomesPvh).flatMap(k => viasPvh[k].map(l => ({ nome: nomesPvh[k], geometry: { type: "LineString", coordinates: l } }))) }] });

  // ---------- RODADA 3 – CAPITAIS DO NORTE: RIO BRANCO (AC) (22/12/2026) ----------
  // Cidade NOVA, A CONFIRMAR (sem desenho). Nenhuma lei/decreto municipal de restrição de caminhão achado (site da Prefeitura, portal LAI/CGM, buscas).
  // Única regra achada: comunicado da RBTrans de 18/12/2024 (reproduzido no jornal A Gazeta do Acre, não achado em site oficial): caminhões e carretas
  // acima de 9 t proibidos na Estrada Irineu Serra (APA Raimundo Irineu Serra, Decreto 500/2005), por sinalização (CTB art. 95, Res. Contran 180/2005).
  // Notícia oficial da Prefeitura (Emurb, 2026) sobre a recuperação da estrada fala de "intenso tráfego de caminhões e carretas": vigência incerta.
  cidade({ item: 20, rodada: 3, id: "rio-branco", nome: "Rio Branco", uf: "AC", ibge: "1200401", status: "a_confirmar", grupo: "Capitais",
    detalhe: "não achamos lei ou decreto de restrição de caminhão; a RBTrans anunciou em 12/2024 placa proibindo caminhão e carreta acima de 9 t na Estrada Irineu Serra (área de proteção ambiental); siga as placas e confirme com a RBTrans",
    fonte: { orgao: "RBTrans (Prefeitura de Rio Branco)", doc: "Comunicado da RBTrans de 18/12/2024 sobre a Estrada Irineu Serra (só achado na imprensa; nenhum ato oficial publicado encontrado)", data: "18/12/2024",
      link: "https://www.riobranco.ac.gov.br/autarquias/rbtrans/" } });

  // ---------- RODADA 3 – CAPITAIS DO NORTE: MACAPÁ (AP) (22/12/2026) ----------
  // Cidade NOVA, SEM RESTRIÇÃO (nenhuma lei/decreto achado). Busca: site da Prefeitura (macapa.ap.gov.br, busca "caminhões", "carga e descarga",
  // "veículos pesados"; notícias da CTMac), web. Achado só: licença de tráfego de carga/frete na CTMac (cadastro anual, não é proibição de via/horário);
  // Decreto 2.601/2021 (rodízio da pandemia, vencido); restrição a caminhão pesado na rodovia AP-070 (Curiaú, estadual, só notícia, sem ato).
  cidade({ item: 21, rodada: 3, id: "macapa", nome: "Macapá", uf: "AP", ibge: "1600303", status: "sem_restricao", grupo: "Capitais",
    fonte: { orgao: "Prefeitura de Macapá (CTMac)", doc: "nenhuma lei ou decreto de restrição de caminhão encontrado (a CTMac exige licença anual de tráfego para veículo de carga da cidade)", data: "", link: "https://macapa.ap.gov.br/motoristas-de-transporte-de-carga-e-fretamento-devem-renovar-licenca-na-ctmac-veja-como/" } });

  // ---------- RODADA 3 – CAPITAIS DO NORTE: BOA VISTA (RR) (22/12/2026) ----------
  // Cidade NOVA, SEM RESTRIÇÃO. Portal oficial publicacoes.boavista.rr.gov.br (API /api/v1/legislacoes?ano=A&page=P, sem login): lidas todas as leis
  // de 2019 a 2026. Única lei de caminhão: Lei 2.053/2019 (carga e descarga nos eixos comerciais, só veículo de até 6 m nas avenidas de comércio),
  // REVOGADA pela Lei 2.071 de 18/12/2019 (DOM 5034, 23/12/2019) com efeito retroativo a 25/11/2019. Nenhuma outra lei ou decreto achado.
  cidade({ item: 22, rodada: 3, id: "boa-vista", nome: "Boa Vista", uf: "RR", ibge: "1400100", status: "sem_restricao", grupo: "Capitais",
    fonte: { orgao: "Prefeitura de Boa Vista", doc: "nenhuma lei ou decreto de restrição de caminhão em vigor (a Lei 2.053/2019, de carga e descarga no comércio, foi revogada pela Lei 2.071/2019)", data: "18/12/2019",
      link: "https://publicacoes.boavista.rr.gov.br/storage/5015/6a9773eb126b07063a35cfec89a69885.pdf" } });

  // ---------- RODADA 3 – CAPITAIS DO NORTE: PALMAS (TO) (22/12/2026) ----------
  // Cidade NOVA. Decreto Municipal nº 1.435 de 09/08/2017 (DOM 09/08/2017), PDF oficial no Banco de Leis da Prefeitura (legislativo.palmas.to.gov.br),
  // sem alteração ou revogação listada lá; o Plano de Mobilidade (Decreto 2.618/2024) cita a restrição a veículos de grande porte como vigente.
  // Art. 2º: até 6,3 m, 2,2 m de largura e 2 eixos = livre sempre. Art. 3º: até 14 m e 3 eixos circulam seg–sex 8h30–11h30, 12h30–18h e 19h–7h30
  // (proibido 7h30–8h30, 11h30–12h30 e 18h–19h); sáb, dom e feriado livres; Av. Tocantins (Taquaralto) proibida 8h–19h. Art. 5º/6º: acima de 14 m e
  // de 3 eixos só nos corredores (TO-010/LO-12/NS-03/JK/TO-080; TO-020; TO-050 e BR-010; TO-030/Av. Taquaruçu/Amaralina/Guarujá/Copacabana/Ipanema),
  // nos mesmos horários; em qualquer outra via proibido sempre (exceções: acesso aos distritos industriais; combustível 22h–6h).
  // No app: A) "picos" = município inteiro, livre quem cabe no art. 2º; B) "carretas" = município menos 25 m dos corredores, sempre, livre até 14 m e
  // 3 eixos (a largura de 2,2 m do decreto não entra aqui: quase todo caminhão tem 2,5–2,6 m e ficaria proibido em toda a cidade); C) Av. Tocantins.
  // Desenhos: palmas-municipio.json (IBGE), palmas-area-carretas.json, palmas-vias.json (OpenStreetMap).
  const viasPmw = JSON.parse(fs.readFileSync(new URL("desenhos/palmas-vias.json", import.meta.url)));
  cidade({ item: 23, rodada: 3, id: "palmas", nome: "Palmas", uf: "TO", ibge: "1721000", status: "confirmada", grupo: "Capitais",
    fonte: { orgao: "Prefeitura de Palmas", doc: "Decreto Municipal nº 1.435/2017 (circulação de veículos de carga)", data: "09/08/2017",
      link: "https://legislativo.palmas.to.gov.br/media/leis/decreto-1435-2017-08-09-14-8-2017-9-27-5.pdf" },
    veiculos: "Livre sempre: veículo de carga de até 6,3 m, 2,2 m de largura e 2 eixos. Até 14 m e 3 eixos: seg a sex proibido das 7h30 às 8h30, das 11h30 às 12h30 e das 18h às 19h em toda a cidade; sábado, domingo e feriado livres; na Av. Tocantins (Taquaralto) proibido todo dia das 8h às 19h. Acima de 14 m ou de 3 eixos (carreta): só nos corredores TO-010, Av. LO-12, Av. NS-03, Av. JK, TO-080, TO-020, TO-050, BR-010, TO-030 e avenidas Taquaruçu, Amaralina, Guarujá, Copacabana e Ipanema, nos mesmos horários; nas outras vias proibido sempre, exceto para chegar aos distritos industriais e para abastecer posto de combustível das 22h às 6h. Livres: serviços públicos e essenciais, obras, material de construção, entulho e concreto.",
    regras: [
      { id: "picos", nome: "Palmas – horários de pico (Decreto 1.435/2017)", curto: "Pico de carga (Palmas)", tipo: "area",
        hora: "Acima de 6,3 m (ou 2,2 m de largura ou 2 eixos): seg a sex 7h30–8h30, 11h30–12h30 e 18h–19h", feriadoLivre: true,
        horarios: [{ dias: SEG_SEX, de: 7.5, ate: 8.5 }, { dias: SEG_SEX, de: 11.5, ate: 12.5 }, { dias: SEG_SEX, de: 18, ate: 19 }],
        livreAte: { comprimento: 6.3, largura: 2.2, eixos: 2 }, desenho: { geoArq: "palmas-municipio.json" } },
      { id: "carretas", nome: "Palmas – carreta fora dos corredores (Decreto 1.435/2017, Art. 5º)", curto: "Carreta fora dos corredores (Palmas)", tipo: "area",
        hora: "Acima de 14 m ou de 3 eixos: proibido sempre fora dos corredores", horarios: [{ dias: TODOS, de: 0, ate: 24 }, { feriado: true, de: 0, ate: 24 }],
        livreAte: { comprimento: 14, eixos: 3 }, desenho: { geoArq: "palmas-area-carretas.json" } },
      { id: "tocantins", nome: "Palmas – Av. Tocantins em Taquaralto (Decreto 1.435/2017, Art. 3º)", curto: "Av. Tocantins (Taquaralto)", tipo: "via",
        hora: "Acima de 6,3 m (ou 2,2 m de largura ou 2 eixos): todo dia 8h–19h", horarios: [{ dias: TODOS, de: 8, ate: 19 }, { feriado: true, de: 8, ate: 19 }],
        livreAte: { comprimento: 6.3, largura: 2.2, eixos: 2 },
        feicoesProntas: viasPmw.tocantins.map(l => ({ nome: "Av. Tocantins (Taquaralto)", geometry: { type: "LineString", coordinates: l } })) }] });


// ===== Rodada 3 – Capitais do Nordeste =====
// Nordeste 1 – São Luís (MA): Portaria nº 4.533/2024/SMTT/SL (DOM São Luís nº 737, 18/07/2024).
const viasSlz = JSON.parse(fs.readFileSync(new URL("desenhos/sao-luis-vias.json", import.meta.url)));
const nomesSlzArc2 = { estrela: "Rua da Estrela", giz: "Rua 28 de Setembro (Rua do Giz)", humberto: "Rua Humberto de Campos",
  alfandega: "Rua da Alfândega (Feira da Praia Grande)", comercio: "Ladeira do Comércio", portugal: "Rua Portugal",
  djalma: "Rua Djalma Dutra", trapiche: "Rua do Trapiche" };
cidade({ item: 24, rodada: 3, id: "sao-luis", nome: "São Luís", uf: "MA", ibge: "2111300", status: "confirmada", grupo: "Capitais",
  fonte: { orgao: "Prefeitura de São Luís – SMTT", doc: "Portaria nº 4.533/2024/SMTT/SL (carga e descarga e Áreas de Restrição de Circulação)", data: "18/07/2024", link: "https://diariooficial.saoluis.ma.gov.br/documento/view/22521" },
  veiculos: "Caminhões e tratores não podem circular em nenhum dia e horário nas Áreas de Restrição de Circulação (ARC): a Rua Grande (da Praça João Lisboa à Rua do Outeiro) e 8 ruas do Centro Histórico. Na Rua Grande só passa VUC (até 2,20 m de largura, 7 m de comprimento e 5 t). No Centro Histórico o limite é menor: até 2,20 m de largura, 4,5 m de altura, 6 m de comprimento e 3,5 t de peso total, mesmo com autorização especial. A portaria cita a \"Rua Vinte e Oito de Setembro\" entre a Rua João Vital e a Rua de Nazaré; nos mapas esse trecho é a Rua do Giz, e por segurança ele foi marcado. A altura de 4,5 m não é conferida pelo app. Fora das ARC, a portaria proíbe carga e descarga de caminhões maiores que VUC de seg a sex 6h–20h e sáb até 15h em 7 avenidas (Carlos Cunha, João Pessoa/São Marçal, Castelo Branco, Colares Moreira, Guajajaras, Jerônimo de Albuquerque e São Luís Rei de França) e regula a carga e descarga no Centro; isso não proíbe passar, por isso não entra no cálculo da rota.",
  regras: [
    { id: "arc-rua-grande", nome: "Rua Grande (ARC-01)", curto: "Rua Grande", tipo: "via",
      hora: "Proibido o dia todo, todos os dias (só VUC)", horarios: [{ dias: TODOS, de: 0, ate: 24 }, { feriado: true, de: 0, ate: 24 }],
      livreAte: { peso: 5, largura: 2.2, comprimento: 7 },
      feicoesProntas: viasSlz.grande.map(l => ({ nome: "Rua Grande", geometry: { type: "LineString", coordinates: l } })) },
    { id: "arc-centro-historico", nome: "Centro Histórico (ARC-02)", curto: "Centro Histórico", tipo: "via",
      hora: "Proibido o dia todo, todos os dias (acima de 3,5 t, 2,20 m de largura ou 6 m de comprimento)", horarios: [{ dias: TODOS, de: 0, ate: 24 }, { feriado: true, de: 0, ate: 24 }],
      livreAte: { peso: 3.5, largura: 2.2, comprimento: 6 },
      feicoesProntas: Object.keys(nomesSlzArc2).flatMap(k => viasSlz[k].map(l => ({ nome: nomesSlzArc2[k], geometry: { type: "LineString", coordinates: l } }))) }] });


// Nordeste 2 – Teresina (PI): Decreto nº 14.493/2014 (DOM Teresina nº 1.682, 12/11/2014), regulamenta a Lei 3.887/2009.
cidade({ item: 25, rodada: 3, id: "teresina", nome: "Teresina", uf: "PI", ibge: "2211001", status: "confirmada", grupo: "Capitais",
  fonte: { orgao: "Prefeitura de Teresina – STRANS", doc: "Decreto nº 14.493/2014 (ZRC-01, regulamenta a Lei Municipal nº 3.887/2009)", data: "29/10/2014", link: "https://dom.pmt.pi.gov.br/admin/upload/DOM1682-12112014.pdf" },
  veiculos: "Zona de Restrição de Circulação ZRC-01: o Centro, dentro das avenidas Miguel Rosa, Maranhão e Joaquim Ribeiro. Proibido de segunda a sexta das 7h às 19h e no sábado das 6h às 19h para caminhão acima de 5 t de peso bruto total ou acima de 7 m de comprimento; carreta e cavalo mecânico só com autorização da STRANS. Domingo é livre. O texto do decreto diz \"segundas e sextas-feiras\", mas a STRANS anunciou de segunda a sexta, e por segurança o app usa segunda a sexta. O decreto não fala de feriado, então no feriado vale o horário do dia da semana. O decreto proíbe acima de 7 m quando a tara passa de 2 t; o app não sabe a tara e proíbe acima de 7 m. As três avenidas da borda também foram marcadas, porque a STRANS citou a restrição nelas. Desde 17/11/2025 a STRANS também proíbe veículos de carga em cima do elevado da Av. Miguel Rosa, por problema na estrutura; isso só saiu em notícia, sem ato oficial, e não entra no cálculo da rota.",
  regras: [
    { id: "zrc01", nome: "Teresina – Zona de Restrição de Circulação ZRC-01 (Decreto 14.493/2014)", curto: "Centro (ZRC-01, Teresina)", tipo: "area",
      hora: "Acima de 5 t ou 7 m: seg a sex 7h–19h, sáb 6h–19h (domingo livre)",
      horarios: [{ dias: SEG_SEX, de: 7, ate: 19 }, { dias: SAB, de: 6, ate: 19 }],
      livreAte: { peso: 5, comprimento: 7 }, desenho: { poligonoArq: "teresina-zrc.json" } }] });


// Nordeste 3 – Fortaleza (CE): Portaria AMC nº 83/2015 (corredores e áreas, Anexo I) + Portaria AMC nº 29/2026 (VUC e AET).
const viasFor = JSON.parse(fs.readFileSync(new URL("desenhos/fortaleza-vias.json", import.meta.url)));
const corredoresFor = ["treze","pontes","virgilio","desmoreira","barao","rui","moreirarocha","benevolo","costabarros","santosdumont","pintomadeira","eduardogarcia","valdevino","heraclito","beni","antoniosales","domluis","julioabreu","fredborges","freimansueto","gomesmatos"];
const linhasFor = ks => ks.flatMap(k => viasFor[k].map(l => ({ nome: viasFor._nomes[k], geometry: { type: "LineString", coordinates: l } })));
const vucFor = { largura: 2.5, comprimento: 7.2 };
const dia6a20 = [{ dias: TODOS, de: 6, ate: 20 }, { feriado: true, de: 6, ate: 20 }];
cidade({ item: 26, rodada: 3, id: "fortaleza", nome: "Fortaleza", uf: "CE", ibge: "2304400", status: "confirmada", grupo: "Capitais",
  fonte: { orgao: "Prefeitura de Fortaleza – AMC", doc: "Portaria AMC nº 83/2015 (corredores e áreas de restrição, Anexo I) e Portaria AMC nº 29/2026 (VUC e AET)", data: "24/02/2026", link: "https://www.legisweb.com.br/legislacao/?id=287365" },
  veiculos: "Caminhão não pode circular nos corredores e áreas da AMC (placa R-9 \"Proibido trânsito de caminhões\"): o Centro (entre a Rua Castro e Silva, a Rua Conde D'Eu/Av. Visconde do Rio Branco, a Av. Domingos Olímpio e a Av. do Imperador), a Grande Aldeota (entre as avenidas Barão de Studart, Antônio Justa, Abolição, Senador Virgílio Távora e a Rua João Carvalho/Av. Padre Antônio Tomás) e 21 corredores, entre eles as avenidas 13 de Maio, Pontes Vieira, Santos Dumont, Antônio Sales, Rui Barbosa, Heráclito Graça, Barão de Studart, Desembargador Moreira, Virgílio Távora, Dom Luís e Gomes de Matos. Só passa o VUC (até 2,50 m de largura, 7,20 m de comprimento e 4,40 m de altura), e mesmo ele precisa do cadastro (AET) na AMC. As portarias não trazem os horários, que ficam nas placas; a AMC informa que em geral vale das 6h às 20h, e o app usa 6h às 20h todos os dias, inclusive feriados. A Av. Monsenhor Tabosa é proibida 24 horas. Na Av. Beira-Mar a AMC fala em restrição à noite e de madrugada, sem horário oficial; por segurança o app proíbe o dia todo. A portaria cita trechos que não existem no mapa (\"Rua José Justa\" na Rua Frederico Borges e \"Rua Professor Aderbal N. Freire\" na Av. Antônio Sales); foram usados a Av. Antônio Justa e o fim da Av. Antônio Sales na Av. Engenheiro Santana Júnior. A Av. Júlio Abreu hoje se chama Av. Farias Brito (trecho da Varjota). Caminhão de material de construção (até 3 eixos) e de produto perigoso de consumo local podem entrar de seg a sex das 10h às 16h só com AET.",
  regras: [
    { id: "corredores", nome: "Fortaleza – corredores com restrição a caminhões (Portaria AMC 83/2015)", curto: "Corredores (Fortaleza)", tipo: "via",
      hora: "Caminhão acima de VUC: todo dia 6h–20h, inclusive feriados (horário das placas, informado pela AMC)", horarios: dia6a20,
      livreAte: vucFor, feicoesProntas: linhasFor(corredoresFor) },
    { id: "centro", nome: "Fortaleza – área do Centro (Portaria AMC 83/2015)", curto: "Centro (Fortaleza)", tipo: "area",
      hora: "Caminhão acima de VUC: todo dia 6h–20h, inclusive feriados", horarios: dia6a20,
      livreAte: vucFor, desenho: { poligonoArq: "fortaleza-centro.json" } },
    { id: "aldeota", nome: "Fortaleza – área da Grande Aldeota (Portaria AMC 83/2015)", curto: "Grande Aldeota (Fortaleza)", tipo: "area",
      hora: "Caminhão acima de VUC: todo dia 6h–20h, inclusive feriados", horarios: dia6a20,
      livreAte: vucFor, desenho: { poligonoArq: "fortaleza-aldeota.json" } },
    { id: "especiais", nome: "Fortaleza – Av. Monsenhor Tabosa e Av. Beira-Mar (restrição especial da AMC)", curto: "Monsenhor Tabosa e Beira-Mar (Fortaleza)", tipo: "via",
      hora: "Caminhão acima de VUC: proibido o dia todo (Beira-Mar: por segurança, sem horário oficial)", horarios: [{ dias: TODOS, de: 0, ate: 24 }, { feriado: true, de: 0, ate: 24 }],
      livreAte: vucFor, feicoesProntas: linhasFor(["tabosa", "beiramar"]) }] });


// Nordeste 4 – Natal (RN): Decreto nº 10.670/2015, redação do Decreto nº 11.385/2017 (regulamenta a Lei 256/2008).
const viasNat = JSON.parse(fs.readFileSync(new URL("desenhos/natal-vias.json", import.meta.url)));
const linhasNat = ks => ks.flatMap(k => viasNat[k].map(l => ({ nome: viasNat._nomes[k], geometry: { type: "LineString", coordinates: l } })));
cidade({ item: 27, rodada: 3, id: "natal", nome: "Natal", uf: "RN", ibge: "2408102", status: "confirmada", grupo: "Capitais",
  fonte: { orgao: "Prefeitura do Natal – STTU", doc: "Decreto nº 10.670/2015, com a redação do Decreto nº 11.385/2017 (regulamenta a Lei Municipal nº 256/2008)", data: "24/04/2015 (alterado em 2017)", link: "https://www.natal.rn.gov.br/storage/app/media/sttu/Decreto_10670-2015.pdf" },
  veiculos: "Caminhão com capacidade de carga acima de 8 t não pode transitar, parar nem estacionar de segunda a sexta das 6h às 9h e das 17h às 20h, em toda a extensão das avenidas Hermes da Fonseca, Senador Salgado Filho, Prudente de Morais, Bernardo Vieira (hoje chamada Av. Nevaldo Rocha) e Coronel Estevam. O VUC é livre. O app não sabe a capacidade de carga e usa o peso do caminhão: acima de 8 t, por segurança, conta como proibido. O decreto não fala de feriado, então no feriado vale o horário do dia da semana. No Viaduto do Baldo é proibido, 24 horas e todos os dias, caminhão acima de 45 t de peso total com mais de 5 eixos; por segurança, o app proíbe quem passa de 45 t ou de 5 eixos. Perecíveis, serviços essenciais, gás, concreto, guincho e mudança passam com autorização da STTU.",
  regras: [
    { id: "avenidas", nome: "Natal – avenidas com restrição nos picos (Decreto 10.670/2015)", curto: "Avenidas nos picos (Natal)", tipo: "via",
      hora: "Acima de 8 t: seg a sex 6h–9h e 17h–20h", horarios: [{ dias: SEG_SEX, de: 6, ate: 9 }, { dias: SEG_SEX, de: 17, ate: 20 }],
      livreAte: { peso: 8 }, feicoesProntas: linhasNat(["hermes", "salgado", "prudente", "bernardo", "estevam"]) },
    { id: "baldo", nome: "Natal – Viaduto do Baldo (Decreto 10.670/2015, Art. 1º, § 1º)", curto: "Viaduto do Baldo (Natal)", tipo: "via",
      hora: "Acima de 45 t ou de 5 eixos: proibido sempre", horarios: [{ dias: TODOS, de: 0, ate: 24 }, { feriado: true, de: 0, ate: 24 }],
      livreAte: { peso: 45, eixos: 5 }, feicoesProntas: linhasNat(["baldo"]) }] });


// Nordeste 5 – João Pessoa (PB): sem lei/decreto de circulação de caminhão. Só o Código de Posturas (LC 07/1995, carga e descarga)
// e a recomendação do MPPB de 12/2026 (projeto piloto nas avenidas Beira Rio e Cairu), ainda sem ato da Semob-JP.
cidade({ item: 28, rodada: 3, id: "joao-pessoa", nome: "João Pessoa", uf: "PB", ibge: "2507507", status: "a_confirmar", grupo: "Capitais",
  detalhe: "não achamos lei ou decreto que proíba caminhão de circular; o Código de Posturas proíbe carga e descarga de empresas de transporte antes das 19h nas vias principais e no Centro, e em 12/2026 o Ministério Público recomendou tirar veículos pesados e concretagem das avenidas Beira Rio e Cairu (Cabo Branco e Altiplano) das 6h às 8h30 e das 16h30 às 19h; a Semob-JP disse que vai cumprir, mas não achamos o ato publicado; siga as placas e confirme com a Semob-JP",
  fonte: { orgao: "Prefeitura de João Pessoa (Semob-JP)", doc: "Código de Posturas (Lei Complementar nº 07/1995, Art. 65) e recomendação do MPPB de 12/2026 (só achada na imprensa; nenhum ato da Semob-JP encontrado)", data: "04/12/2026",
    link: "https://planodiretor.joaopessoa.pb.gov.br/wp-content/uploads/2025/03/Codigo-de-Posturas-1995.pdf" } });


// Nordeste 6 – Recife (PE) – CONFIRMADA na revisão das capitais a confirmar (22/12/2026).
// Atos achados no Diário Oficial do Recife nº 059 de 19/05/2012 (Portarias Técnicas CTTU nº 035, 036 e 037/2012, de 17/05/2012):
// carga com mais de 6 m de comprimento proibida em dia útil 6h–20h nas ruas dos bairros do Recife, Santo Antônio e São José.
// Exceções da portaria: Recife = Ponte Giratória (Doze de Setembro), Av. Alfredo Lisboa, Av. Militar, Ponte do Limoeiro, Cais do Apolo pista oeste
// (sentido norte-sul); São José = Ponte Giratória, Cais de Santa Rita, Praça das Cinco Pontas, Rua Imperial, Praça Sérgio Loreto, Rua do Muniz;
// Santo Antônio = nenhuma. Busca no Diário Oficial (2012–2026): nada que revogue ou altere. Lado seguro: só as vias da portaria ficam liberadas
// (a notícia de 2012 citava também Cais da Alfândega e Av. Sul, que não estão no texto da portaria).
// Desenhos: bairros do OpenStreetMap (relações 4264912, 4265802, 4264914) menos 25 m de cada lado das vias liberadas.
// Cais do Apolo: a pista oeste (liberada) fica a só 11–29 m da pista leste (proibida) e o app não separa sentido nem pista (ele já
// desconta 30 m da borda das áreas); liberar a oeste soltaria a leste junto → pelo lado seguro o Cais do Apolo fica dentro da área.
{ const fonteRec = { orgao: "Prefeitura do Recife – CTTU", doc: "Portarias Técnicas CTTU nº 035, 036 e 037/2012 (Diário Oficial do Recife nº 059 de 19/05/2012)", data: "19/05/2012",
    link: "https://diariooficial.recife.pe.gov.br/dia/2012-05-19?edicao=3723&pagina=17" };
  const H6 = [{ dias: SEG_SEX, de: 6, ate: 20 }];
  cidade({ item: 29, rodada: 3, id: "recife", nome: "Recife", uf: "PE", ibge: "2611606", status: "confirmada", grupo: "Capitais", fonte: fonteRec,
    veiculos: "Caminhão (veículo de carga) com mais de 6 m de comprimento não circula de segunda a sexta (dias úteis), das 6h às 20h, nas ruas dos bairros do Recife, Santo Antônio e São José. No bairro do Recife ficam liberadas a Ponte Giratória, a Av. Alfredo Lisboa, a Av. Militar, a Ponte do Limoeiro e a pista oeste do Cais do Apolo (sentido norte-sul); como o app não separa essa pista da pista leste, que é proibida e fica colada a ela, o app trata o Cais do Apolo inteiro como proibido (lado seguro). Em São José ficam liberadas a Ponte Giratória, o Cais de Santa Rita, a Praça das Cinco Pontas, a Rua Imperial, a Praça Sérgio Loreto e a Rua do Muniz. Em Santo Antônio não há via liberada. Até 6 m, sábado, domingo e feriado: sem essa restrição. Pelo lado seguro, só as vias escritas nas portarias ficam liberadas (a notícia de 2012 citava também o Cais da Alfândega e a Av. Sul). Siga as placas.",
    regras: [
      { id: "bairrorecife", nome: "Recife – Bairro do Recife (carga acima de 6 m)", curto: "Bairro do Recife", tipo: "area",
        hora: "Mais de 6 m de comprimento: seg a sex (dias úteis) 6h–20h", horarios: H6, feriadoLivre: true,
        livreAte: { comprimento: 6 }, desenho: { geoArq: "recife-bairro-do-recife.json" } },
      { id: "santoantonio", nome: "Recife – Santo Antônio (carga acima de 6 m)", curto: "Santo Antônio (Recife)", tipo: "area",
        hora: "Mais de 6 m de comprimento: seg a sex (dias úteis) 6h–20h", horarios: H6, feriadoLivre: true,
        livreAte: { comprimento: 6 }, desenho: { geoArq: "recife-santo-antonio.json" } },
      { id: "saojose", nome: "Recife – São José (carga acima de 6 m)", curto: "São José (Recife)", tipo: "area",
        hora: "Mais de 6 m de comprimento: seg a sex (dias úteis) 6h–20h", horarios: H6, feriadoLivre: true,
        livreAte: { comprimento: 6 }, desenho: { geoArq: "recife-sao-jose.json" } }] }); }


// Nordeste 7 – Maceió (AL): Portaria DMTT nº 082/2014 (Fernandes Lima e Durval de Góes Monteiro, acima de 5 t nos picos) e
// portaria do DMTT publicada no DOEM de 22/01/2026 (entorno do Mercado da Produção, PBT acima de 3,5 t). Texto pelas notícias oficiais do DMTT.
const viasMcz = JSON.parse(fs.readFileSync(new URL("desenhos/maceio-vias.json", import.meta.url)));
const linhasMcz = ks => ks.flatMap(k => viasMcz[k].map(l => ({ nome: viasMcz._nomes[k], geometry: { type: "LineString", coordinates: l } })));
cidade({ item: 30, rodada: 3, id: "maceio", nome: "Maceió", uf: "AL", ibge: "2704302", status: "confirmada", grupo: "Capitais",
  fonte: { orgao: "Prefeitura de Maceió – DMTT", doc: "Portaria DMTT nº 082/2014 (publicada em 19/02/2014) e portaria do DMTT no Diário Oficial Eletrônico de Maceió de 22/01/2026 (Mercado da Produção), conforme notícias oficiais do DMTT de 2023, 2025 e 2026", data: "22/01/2026",
    link: "https://maceio.al.gov.br/noticias/dmtt/dmtt-reordena-circulacao-veiculos-pesados-no-entorno-do-mercado-da-producao" },
  veiculos: "Nas avenidas Fernandes Lima e Durval de Góes Monteiro (parte alta), veículo acima de 5 t (caminhão, carreta, trator) não pode circular de segunda a sexta das 6h às 9h e das 17h às 20h (Portaria DMTT 082/2014); por segurança o app marca as avenidas inteiras, com as pistas laterais, e no feriado de dia de semana também vale a proibição. No entorno do Mercado da Produção, veículo com peso total acima de 3,5 t não pode circular de segunda a sexta das 6h às 16h e sábado, domingo e feriado das 6h às 14h, nas ruas Comendador Luís Calheiros, Cirilo de Castro, Prudente de Moraes (desde a Rua da Vitória), Barão de Alagoas (desde a Av. Francisco de Menezes), Av. Francisco de Menezes (desde a Rua Fernandes de Barros) e Av. Celeste Bezerra (entre Cirilo de Castro e Comendador Luís Calheiros); outros veículos só com Autorização Especial do DMTT, pedida com 72h. O app não sabe o peso exato quando o caminhão não está cadastrado: o VUC é livre. Em 2026 a imprensa também noticiou que caminhão acima de 5 t não pode usar o contrafluxo da Av. Gustavo Paiva nem a Av. Penedo (Cruz das Almas), devendo ir pela Av. Litorânea; não achamos o ato, então isso não entra no mapa: siga as placas.",
  regras: [
    { id: "avenidas", nome: "Maceió – Fernandes Lima e Durval de Góes Monteiro (Portaria DMTT 082/2014)", curto: "Fernandes Lima e Durval (Maceió)", tipo: "via",
      hora: "Acima de 5 t: seg a sex 6h–9h e 17h–20h", horarios: [{ dias: SEG_SEX, de: 6, ate: 9 }, { dias: SEG_SEX, de: 17, ate: 20 }],
      livreAte: { peso: 5 }, feicoesProntas: linhasMcz(["fernandes", "durval"]) },
    { id: "mercado", nome: "Maceió – entorno do Mercado da Produção (DMTT, DOEM 22/01/2026)", curto: "Mercado da Produção (Maceió)", tipo: "via",
      hora: "Acima de 3,5 t: seg a sex 6h–16h; sáb, dom e feriado 6h–14h", horarios: [{ dias: SEG_SEX, de: 6, ate: 16 }, { dias: [0, 6], de: 6, ate: 14 }, { feriado: true, de: 6, ate: 14 }],
      livreAte: { peso: 3.5 }, feicoesProntas: linhasMcz(["calheiros", "menezes", "cirilo", "prudente", "barao", "celeste"]) }] });


// Nordeste 8 – Aracaju (SE): sem lei/decreto de circulação de caminhão. Só a Lei 4.587/2014 (horários de carga e descarga nas ZRCD)
// e os corredores de ônibus (faixas exclusivas seg-sex 6h-9h e 16h-19h). Lista de atos da SMTT sem nada de caminhão.
cidade({ item: 31, rodada: 3, id: "aracaju", nome: "Aracaju", uf: "SE", ibge: "2800308", status: "a_confirmar", grupo: "Capitais",
  detalhe: "não achamos lei ou decreto que proíba caminhão de circular; a Lei 4.587/2014 só regula carga e descarga nas Zonas de Restrição de Operação de Carga e Descarga (centros de comércio): de segunda a sexta, até 4,5 t das 7h às 10h e das 13h às 16h, e acima de 4,5 t só das 19h às 6h; sábado a partir das 15h; e as faixas exclusivas dos corredores de ônibus (Beira Mar, Centro/Jardins e Augusto Franco) são proibidas a caminhão de segunda a sexta das 6h às 9h e das 16h às 19h; siga as placas e confirme com a SMTT",
  fonte: { orgao: "Prefeitura de Aracaju – SMTT", doc: "Lei Municipal nº 4.587/2014 (carga e descarga), conforme notícia oficial da SMTT de 25/11/2014; nenhum ato de restrição de circulação encontrado", data: "17/10/2014",
    link: "https://smtt.aracaju.se.gov.br/conselho-administrativo-da-smtt-regulamenta-nova-lei-de-carga-e-descarga/" } });


// Nordeste 9 – Salvador (BA): Decreto nº 34.685/2021 (Art. 5º: caminhão e trator proibidos nas ARC seg-sáb 6h-10h, seg-sex 17h-20h,
// e na orla sáb/dom/feriado 9h-20h) + Portaria TRANSALVADOR nº 240/2022 (DOM 16/08/2022: ZRCD e lista das ARC).
const viasSsa = JSON.parse(fs.readFileSync(new URL("desenhos/salvador-vias.json", import.meta.url)));
const linhasSsa = ks => ks.flatMap(k => viasSsa[k].map(l => ({ nome: viasSsa._nomes[k], geometry: { type: "LineString", coordinates: l } })));
const horSsa = [{ dias: [1, 2, 3, 4, 5, 6], de: 6, ate: 10 }, { dias: SEG_SEX, de: 17, ate: 20 }];
const vucSsa = { largura: 2.2, comprimento: 6.5 };
cidade({ item: 32, rodada: 3, id: "salvador", nome: "Salvador", uf: "BA", ibge: "2927408", status: "confirmada", grupo: "Capitais",
  fonte: { orgao: "Prefeitura de Salvador – TRANSALVADOR", doc: "Decreto nº 34.685/2021 (circulação de caminhões e tratores) e Portaria TRANSALVADOR nº 240/2022 (DOM nº 8.350, 16/08/2022: Zona de Restrição e Áreas de Restrição a Circulação)", data: "11/08/2022",
    link: "https://transonline2.salvador.ba.gov.br/svc/web/index.php/site/download-portaria" },
  veiculos: "Caminhão e trator não podem circular nas Áreas de Restrição a Circulação de segunda a sábado das 6h às 10h e de segunda a sexta das 17h às 20h. As áreas são: toda a região do Centro, Comércio, Barra, Ondina, Rio Vermelho, Pituba e Caminho das Árvores, por dentro de Av. Jequitaia, Túnel Américo Simas, Av. Castelo Branco, Av. Vasco da Gama, Av. Juracy Magalhães Jr., Av. ACM, Av. Tancredo Neves e Av. Magalhães Neto até a orla (do Largo da Calçada ao Jardim dos Namorados), e em toda a extensão das avenidas ACM, Barros Reis, Fernandes da Cunha, Ogunjá, San Martin, Heitor Dias, Luís Eduardo Magalhães, Paralela, Bonocô, Otávio Mangabeira (Amaralina ao Jardim dos Namorados), BR-324 sentido Bonocô (desde o acesso à Luís Eduardo Magalhães) e das ruas Barão de Cotegipe, do Imperador, Fernandes Vieira, Luís Maria, Nilo Peçanha, Padre Antônio de Sá, Régis Pacheco e Arthur Catrambi. Na orla, também sábado, domingo e feriado das 9h às 20h. VUC (até 2,20 m de largura e 6,50 m de comprimento) é livre; o VUC elétrico (até 2,50 x 7,20 m) também, mas o app não sabe se o caminhão é elétrico e, por segurança, só libera o VUC comum. Caminhão de contêiner do Porto pode passar a qualquer hora pela Suburbana, Luiz Tarquínio, Jequitaia, BR-324, Barão de Cotegipe, Oscar Pontes, Estado de Israel, Fernandes da Cunha, Luís Maria e Padre Antônio de Sá, com credenciamento na Transalvador; o app não sabe disso e trata como caminhão comum. O decreto não fala de feriado no horário de dia de semana, então no feriado vale o horário do dia da semana. Por segurança, o app conta como orla as avenidas coladas no mar dentro da área (Contorno, Sete de Setembro na Barra, Oceânica, Rio Vermelho, Amaralina e Otávio Mangabeira até o Jardim dos Namorados). Serviços essenciais e casos especiais com autorização da Transalvador.",
  regras: [
    { id: "zona", nome: "Salvador – área central e orla até o Jardim dos Namorados (Portaria TRANSALVADOR 240/2022)", curto: "Área central (Salvador)", tipo: "area",
      hora: "Caminhão: seg a sáb 6h–10h e seg a sex 17h–20h", horarios: horSsa, livreAte: vucSsa, desenho: { poligonoArq: "salvador-zona.json" } },
    { id: "vias", nome: "Salvador – avenidas de acesso com restrição (Portaria TRANSALVADOR 240/2022)", curto: "Avenidas com restrição (Salvador)", tipo: "via",
      hora: "Caminhão: seg a sáb 6h–10h e seg a sex 17h–20h", horarios: horSsa, livreAte: vucSsa,
      feicoesProntas: linhasSsa(["acm", "barros", "fcunha", "ogunja", "sanmartin", "heitor", "lem", "paralela", "bonoco", "otavio", "br324", "cotegipe", "imperador", "fvieira", "luismaria", "nilo", "pasa", "regis", "catrambi"]) },
    { id: "orla", nome: "Salvador – orla nos fins de semana e feriados (Decreto 34.685/2021, Art. 5º, III)", curto: "Orla no fim de semana (Salvador)", tipo: "via",
      hora: "Caminhão: sáb, dom e feriado 9h–20h", horarios: [{ dias: [0, 6], de: 9, ate: 20 }, { feriado: true, de: 9, ate: 20 }], livreAte: vucSsa,
      feicoesProntas: linhasSsa(["orla", "otavio"]) }] });

}
