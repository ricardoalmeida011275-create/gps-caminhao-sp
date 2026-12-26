// Cidades que eram "a confirmar" e passaram a CONFIRMADAS depois da leitura do texto oficial (25/12/2026).
// Troca só estas cidades em restricoes-cidades.js e cidades-resumo.json; todo o resto fica igual. Pode rodar quantas vezes quiser
// (o montar-rodada2.mjs chama este arquivo no fim, para não perder estas cidades quando remontar).
// Traçado: ferramentas/desenhos/*-vias.json (OpenStreetMap, ODbL). "mao": 1 = a proibição vale só no sentido em que a linha foi desenhada.
import fs from "fs";
import { fileURLToPath } from "node:url";
const RAIZ = fileURLToPath(new URL("..", import.meta.url));
const ler = a => JSON.parse(fs.readFileSync(new URL("desenhos/" + a + ".json", import.meta.url), "utf8"));
const TODOS = [0, 1, 2, 3, 4, 5, 6], SEG_SEX = [1, 2, 3, 4, 5], SAB = [6], DIA = "2026-12-25", DIA2 = "2026-12-26", VERSAO = "2026-12-26-r4";

const NOVAS = [
  { id: "barueri", conferido: DIA,
    fonte: { orgao: "Prefeitura de Barueri", doc: "Decreto nº 9.025 (Vias Estruturais Restritas)", data: "12/09/2019", link: "https://portal.barueri.sp.gov.br/Upload/Diario/pdf/JOB-1169-14Set2019-web_637039980038937304.pdf" },
    veiculos: "Proibido para caminhão. Livre: VUC (até 2,20 m de largura e 6,30 m de comprimento) só se cadastrado e autorizado pela Prefeitura; urgência, Correios, valores, coleta de lixo e reparo de emergência.",
    regra: { id: "ver", nome: "Barueri – vias restritas de Alphaville e Tamboré", curto: "Alphaville/Tamboré (Barueri)", tipo: "via", hora: "Seg a sex 17h–20h (feriado livre)",
      horarios: [{ dias: SEG_SEX, de: 17, ate: 20 }], feriadoLivre: true, livreAte: { largura: 2.2, comprimento: 6.3 } }, vias: "barueri-vias" },
  { id: "sorocaba", conferido: DIA,
    fonte: { orgao: "Prefeitura de Sorocaba (Secretaria de Mobilidade)", doc: "Resolução SEMOB nº 02/25, Jornal do Município nº 3.773", data: "12/08/2025", link: "http://noticias.sorocaba.sp.gov.br/wp-content/uploads/2025/08/noticias.sorocaba.sp.gov.br-3773-12-de-agosto-de-2025-reserva.pdf" },
    veiculos: "Proibido para caminhão. Livres: VUC e VLC (até 2,20 m de largura e 6,30 m de comprimento), emergência e quem tem autorização da Secretaria de Mobilidade. Outras ruas também podem ter placa de proibição: confira a sinalização.",
    regra: { id: "avenidas", nome: "Sorocaba – Av. Dom Aguirre e Av. Carlos Reinaldo Mendes", curto: "Av. Dom Aguirre e Carlos R. Mendes (Sorocaba)", tipo: "via", hora: "Todos os dias, o dia todo",
      horarios: [{ dias: TODOS, de: 0, ate: 24 }, { feriado: true, de: 0, ate: 24 }], livreAte: { largura: 2.2, comprimento: 6.3 } }, vias: "sorocaba-vias" },
  { id: "indaiatuba", conferido: DIA,
    fonte: { orgao: "Prefeitura de Indaiatuba", doc: "Lei nº 5.478", data: "16/12/2008", link: "https://sapl.indaiatuba.sp.leg.br/consultas/norma_juridica/norma_juridica_mostrar_proc?cod_norma=4098" },
    veiculos: "Proibido para caminhão, sem limite de peso ou tamanho na lei. Livres: guincho, serviços essenciais e emergência. No caminho de Itaici também pode haver restrição: confira a sinalização.",
    regra: { id: "centro", nome: "Indaiatuba – Centro (entre R. Humaitá, R. Ademar de Barros, R. Siqueira Campos, R. Nove de Julho, R. Sete de Setembro e R. Pedro Gonçalves)", curto: "Centro (Indaiatuba)", tipo: "area",
      hora: "Seg a sáb 9h–16h (domingo e feriado livres)", horarios: [{ dias: SEG_SEX.concat(SAB), de: 9, ate: 16 }], feriadoLivre: true, vucLivre: false }, area: "indaiatuba-centro" },
  { id: "matao", conferido: DIA,
    fonte: { orgao: "Prefeitura de Matão", doc: "Decreto nº 6.114 (art. 6º)", data: "10/11/2026", link: "https://ecrie.com.br/sistema/conteudos/arquivo/a_248_0_1_13112026080825.pdf" },
    veiculos: "Veículo de carga acima de 4 t de peso bruto total. Material de construção, concreto e mudança: só com licença especial da Área Azul (APAE).",
    regra: { id: "area_azul", nome: "Matão – ruas da Área Azul (Centro)", curto: "Área Azul (Matão)", tipo: "via", hora: "Acima de 4 t: seg a sex 10h–16h · sáb 9h–13h",
      horarios: [{ dias: SEG_SEX, de: 10, ate: 16 }, { dias: SAB, de: 9, ate: 13 }], livreAte: { peso: 4 } }, vias: "matao-vias" },
  { id: "aruja", conferido: DIA,
    fonte: { orgao: "Prefeitura de Arujá", doc: "Decreto nº 8.183/2023, alterado pelo Decreto nº 8.222/2023", data: "08/05/2023", link: "https://www.prefeituradearuja.sp.gov.br/Atos/Decretos/Livro110_OCR/DECRETO%208.183_2023_OCR.pdf" },
    veiculos: "Proibido para caminhão, caminhão-trator, reboque e semirreboque, inclusive VUC. Só circula quem tem cadastro e autorização especial do Departamento Municipal de Trânsito.",
    regras: [
      { id: "24h", nome: "Arujá – vias proibidas 24 horas", curto: "Vias 24 h (Arujá)", tipo: "via", hora: "Todos os dias, o dia todo",
        horarios: [{ dias: TODOS, de: 0, ate: 24 }, { feriado: true, de: 0, ate: 24 }], vucLivre: false, vias: "aruja-24h-vias" },
      { id: "diurno", nome: "Arujá – vias proibidas das 5h às 21h59", curto: "Vias 5h–21h59 (Arujá)", tipo: "via", hora: "Todos os dias 5h–21h59",
        horarios: [{ dias: TODOS, de: 5, ate: 22 }, { feriado: true, de: 5, ate: 22 }], vucLivre: false, vias: "aruja-diurno-vias" },
      // Art. 8º, I: as mesmas vias ficam fechadas também à noite para PBT acima de 31,5 t
      { id: "pesados", nome: "Arujá – as mesmas vias, à noite, acima de 31,5 t", curto: "Pesados à noite (Arujá)", tipo: "via", hora: "Acima de 31,5 t: também das 22h às 5h",
        horarios: [{ dias: TODOS, de: 0, ate: 5 }, { dias: TODOS, de: 22, ate: 24 }, { feriado: true, de: 0, ate: 5 }, { feriado: true, de: 22, ate: 24 }], livreAte: { peso: 31.5 }, vias: "aruja-diurno-vias" }
    ] },
  // Desenho em pedaços curtos de propósito: numa linha só, a caixa de desvio cobriria também a Anchieta, que é o caminho certo
  { id: "rod-sp160", conferido: DIA,
    fonte: { orgao: "ARTESP", doc: "Portaria ARTESP DGR/DPL-11/2002 (vigência mantida no ofício da ARTESP de 06/06/2022)", data: "06/12/2002", link: "https://www.al.sp.gov.br/spl/2022/07/Acessorio/1000450389_1000555796_Acessorio.pdf" },
    veiculos: "Proibido para todo veículo de carga na descida da serra (sentido litoral), sem limite de peso ou tamanho citado nas fontes oficiais. Desça pela Via Anchieta: saída 41. A subida não entra nesta regra.",
    regra: { id: "descida", nome: "SP-160 Imigrantes – descida da serra, km 41 ao 58 (sentido litoral)", curto: "Descida da Imigrantes (SP-160)", tipo: "via", hora: "Todos os dias, o dia todo (só na descida)",
      horarios: [{ dias: TODOS, de: 0, ate: 24 }, { feriado: true, de: 0, ate: 24 }], vucLivre: false }, vias: "sp160-descida-vias" },
  { id: "piracicaba", conferido: DIA,
    fonte: { orgao: "Prefeitura de Piracicaba", doc: "Decreto nº 6.197 (ZRCC)", data: "04/08/1993", link: "https://piracicaba.sp.gov.br/wp-content/uploads/2024/05/6197-Area-restrita.pdf" },
    veiculos: "Proibido para caminhão, sem limite de peso ou tamanho no decreto. Livres: serviços essenciais (como coleta de lixo, gás, transporte de valores e veículos oficiais) e quem tem Autorização Especial da Prefeitura. Em dias especiais do comércio também pode valer. Caminhão acima de 3 eixos: a Prefeitura exige autorização também em outras avenidas, com radar; confira a sinalização.",
    regra: { id: "zrcc", nome: "Piracicaba – ruas centrais (ZRCC)", curto: "Centro (Piracicaba)", tipo: "via", hora: "Seg a sex 9h–19h · sáb 9h–13h",
      horarios: [{ dias: SEG_SEX, de: 9, ate: 19 }, { dias: SAB, de: 9, ate: 13 }], vucLivre: false }, vias: "piracicaba-vias" },
  { id: "sao-vicente", conferido: DIA,
    fonte: { orgao: "Prefeitura de São Vicente", doc: "Lei nº 2.163-A (Área de Restrição de Caminhões)", data: "03/07/2009", link: "https://sapl.saovicente.sp.leg.br/norma/5641" },
    veiculos: "Proibido para caminhão, sem limite de peso ou tamanho na lei. Livres: guincho, bombeiros, polícia e urgência. Só com Autorização Especial da Prefeitura: perecíveis, mudança, geradores e concessionárias.",
    regra: { id: "arc", nome: "São Vicente – Centro (Área de Restrição de Caminhões)", curto: "Centro (São Vicente)", tipo: "area",
      hora: "Seg a sáb 10h–19h (domingo e feriado livres)", horarios: [{ dias: SEG_SEX.concat(SAB), de: 10, ate: 19 }], feriadoLivre: true, vucLivre: false }, area: "sao-vicente-arc" },
  { id: "bauru", conferido: DIA,
    fonte: { orgao: "Prefeitura de Bauru (EMDURB)", doc: "Decreto nº 11.096 (Zona A – Central)", data: "01/12/2009", link: "https://www.emdurb.bauru.sp.gov.br/NET/emdurb/institucional/decretos/Dec%2011096-09.pdf" },
    veiculos: "Proibido para veículo com mais de 13,20 m de comprimento ou acima de 15 t de peso bruto total. Livres: emergência e concessionárias de serviço público. Carga e descarga no Centro tem horário próprio: confira a placa.",
    regra: { id: "zona_a", nome: "Bauru – Zona Central (entre R. Antônio Alves, R. Primeiro de Agosto, R. Azarias Leite e R. Cussy Júnior)", curto: "Centro (Bauru)", tipo: "area",
      hora: "Acima de 13,20 m ou 15 t: todos os dias 7h–19h", horarios: [{ dias: TODOS, de: 7, ate: 19 }], livreAte: { peso: 15, comprimento: 13.2 } }, area: "bauru-zona-a" },
  { id: "araraquara", conferido: DIA,
    fonte: { orgao: "Prefeitura de Araraquara", doc: "Lei nº 4.420/1994, redação da Lei nº 10.956", data: "11/10/2023", link: "https://consulta.camara-arq.sp.gov.br/Documentos/Documento/281194" },
    veiculos: "Proibido para caminhão, sem limite de peso ou tamanho na lei. Livre só com autorização escrita do órgão municipal de trânsito. A Rua Voluntários da Pátria (entre Av. XV de Novembro e Av. José Bonifácio) também tem proibição: confira a sinalização.",
    regra: { id: "centro", nome: "Araraquara – ruas do Centro", curto: "Centro (Araraquara)", tipo: "via", hora: "Dias úteis 10h–19h · sáb 10h–14h",
      horarios: [{ dias: SEG_SEX, de: 10, ate: 19 }, { dias: SAB, de: 10, ate: 14 }], feriadoLivre: true, vucLivre: false }, vias: "araraquara-vias" },
  { id: "santana-parnaiba", conferido: DIA,
    fonte: { orgao: "Prefeitura de Santana de Parnaíba", doc: "Decreto nº 4.288/2019, alterado pelos Decretos nº 4.293/2019 e nº 4.387/2020", data: "19/06/2020", link: "https://www.santanadeparnaiba.sp.gov.br/imprensa_oficial/2020/Edi%C3%A7%C3%A3o%20338.pdf" },
    veiculos: "Proibido para caminhão acima de 15 t de peso bruto total. Fora da Estrada Tenente Marques, pode passar quem vai entregar no município com nota fiscal, se o acesso for por essas vias (na Av. Pérola Byington só água e concreto de empresa do município; a Rua Dr. Alessandro Carmine não tem essa exceção). Livres: serviços essenciais, gás e caminhões da Prefeitura cadastrados.",
    regras: [
      { id: "vias24h", nome: "Santana de Parnaíba – vias proibidas acima de 15 t (Alphaville, Bela Vista e bairros)", curto: "Vias acima de 15 t (Santana de Parnaíba)", tipo: "via", hora: "Acima de 15 t: todos os dias, o dia todo",
        horarios: [{ dias: TODOS, de: 0, ate: 24 }, { feriado: true, de: 0, ate: 24 }], livreAte: { peso: 15 }, vias: "santana-parnaiba-vias" },
      { id: "tenente", nome: "Santana de Parnaíba – Estrada Tenente Marques", curto: "Estr. Tenente Marques (Santana de Parnaíba)", tipo: "via", hora: "Acima de 15 t: todos os dias 16h–19h",
        horarios: [{ dias: TODOS, de: 16, ate: 19 }, { feriado: true, de: 16, ate: 19 }], livreAte: { peso: 15 }, vias: "santana-parnaiba-tenente-marques" }
    ] },
  { id: "bebedouro", conferido: DIA,
    fonte: { orgao: "Prefeitura de Bebedouro", doc: "Decreto nº 11.503 (regulamenta a Lei nº 4.887/2014)", data: "29/04/2015", link: "https://bebedouro.siscam.com.br/arquivo?Id=33274" },
    veiculos: "Caminhão com mais de 6,30 m de comprimento ou 2,20 m de largura. As quatro ruas do contorno são livres. Livres também: serviços essenciais e de emergência, guincho e Correios. Concreto, material de construção e mudança: só com autorização do Departamento de Trânsito. Em domingo ou feriado com comércio aberto, a proibição pode valer.",
    regra: { id: "centro", nome: "Bebedouro – Centro (por dentro das ruas Campos Sales, Vanor Junqueira Franco, N. Sra. de Fátima e Brandão Veras)", curto: "Centro (Bebedouro)", tipo: "area", hora: "Seg a sex 9h–18h · sáb 9h–14h (domingo e feriado livres)",
      horarios: [{ dias: SEG_SEX, de: 9, ate: 18 }, { dias: SAB, de: 9, ate: 14 }], feriadoLivre: true, livreAte: { largura: 2.2, comprimento: 6.3 } }, area: "bebedouro-centro" },
  // Olímpia: o Decreto 9.709/2025 também limita a circulação em TODO o perímetro urbano, que não temos desenhado: vai como aviso (avisoCidade)
  { id: "olimpia", conferido: DIA,
    avisoCidade: "Olímpia: na área urbana, caminhão acima de 10 t e articulado só podem circular da 0h às 5h (Decreto 9.709/2025), salvo entrega com nota fiscal e outras exceções. O app desvia do Centro e das avenidas proibidas, mas não conhece o limite da área urbana: confira a sinalização.",
    fonte: { orgao: "Prefeitura de Olímpia", doc: "Lei nº 5.073 (vias e Centro); ver também Lei nº 5.168 e Decreto nº 9.709/2025", data: "16/04/2025", link: "https://www.imprensaoficialmunicipal.com.br/olimpia/ato/leis-2100150-b6af5f11304f" },
    veiculos: "Articulado ou caminhão com mais de um eixo traseiro, acima de 8 t. Quem vai carregar ou descarregar dentro da área só pode das 19h às 9h. Atenção: em TODO o perímetro urbano, caminhão acima de 10 t de peso bruto total e articulado só circulam da 0h às 5h (Decreto 9.709/2025), salvo entrega com nota fiscal, serviços essenciais, carga perecível ou viva urgente e autorização especial. Altura máxima 4,00 m.",
    regras: [
      { id: "centro", nome: "Olímpia – Centro (entre R. Síria, Av. Waldemar Lopes Ferraz, Av. Aurora Forti Neves e R. Diógenes Breda)", curto: "Centro (Olímpia)", tipo: "area", hora: "3 eixos ou mais, acima de 8 t: todos os dias, o dia todo",
        horarios: [{ dias: TODOS, de: 0, ate: 24, eixosMin: 3 }, { feriado: true, de: 0, ate: 24, eixosMin: 3 }], livreAte: { peso: 8 }, area: "olimpia-centro" },
      { id: "vias", nome: "Olímpia – Av. Aurora Forti Neves, Av. Benatti e Av. Mário Vieira Marcondes", curto: "Avenidas (Olímpia)", tipo: "via", hora: "3 eixos ou mais, acima de 8 t: todos os dias, o dia todo",
        horarios: [{ dias: TODOS, de: 0, ate: 24, eixosMin: 3 }, { feriado: true, de: 0, ate: 24, eixosMin: 3 }], livreAte: { peso: 8 }, vias: "olimpia-vias" }
    ] },
  { id: "suzano", conferido: DIA,
    fonte: { orgao: "Prefeitura de Suzano (Secretaria de Transporte e Mobilidade Urbana)", doc: "Mapa da Área de Restrição de Caminhões (página oficial)", data: "25/10/2023", link: "https://suzano.sp.gov.br/transporte-e-mobilidade-urbana/mapa-de-proibicao-de-trafego-de-caminhoes-no-centro-de-suzano/" },
    veiculos: "Proibido para caminhão, sem limite de peso ou tamanho no mapa oficial. Livre: carga perecível, com o caminhão identificado. O mapa não fala de VUC nem de feriado: confira a sinalização.",
    regra: { id: "centro", nome: "Suzano – ruas do Centro", curto: "Centro (Suzano)", tipo: "via", hora: "Seg a sáb 7h–21h",
      horarios: [{ dias: SEG_SEX.concat(SAB), de: 7, ate: 21 }], vucLivre: false }, vias: "suzano-centro-vias" },
  // Jacareí e Pindamonhangaba: pesado só anda nas rotas listadas no decreto. A área proibida já vem com as rotas e as rodovias recortadas
  { id: "jacarei", conferido: DIA,
    fonte: { orgao: "Prefeitura de Jacareí", doc: "Decreto nº 247/2017 (arts. 2º a 9º), alterado pelos Decretos nº 1.085/2020 e nº 359/2022", data: "10/08/2017", link: "https://www.jacarei.sp.gov.br/wp-content/uploads/2017/08/decreto_247_rotas_cargas.pdf" },
    veiculos: "Caminhão acima de 7,99 t, de 7,20 m ou de 2 eixos só circula nas Rotas de Cargas Pesadas; fora delas, só com autorização (AETC) da Prefeitura. Bitrem e produto perigoso: AETC até nas rotas. Treminhão: proibido. Caminhão leve de fora da cidade: pode haver restrição das 7h às 9h e das 17h às 19h nos bairros, confira a sinalização. Livres: utilidade pública, urgência, infraestrutura, socorro mecânico e combustível para postos da cidade.",
    regras: [
      { id: "fora_rotas", nome: "Jacareí – fora das Rotas de Cargas Pesadas (só com AETC)", curto: "Fora da Rota de Cargas (Jacareí)", tipo: "area", hora: "Acima de 7,99 t, 7,20 m ou 2 eixos: todos os dias, o dia todo",
        horarios: [{ dias: TODOS, de: 0, ate: 24 }, { feriado: true, de: 0, ate: 24 }], livreAte: { peso: 7.99, comprimento: 7.2, eixos: 2 }, area: "jacarei-area" },
      { id: "sao_jorge", nome: "Jacareí – Av. São Jorge, subida (rota livre só na descida)", curto: "Av. São Jorge, subida (Jacareí)", tipo: "via", hora: "Acima de 7,99 t, 7,20 m ou 2 eixos: todos os dias, o dia todo",
        horarios: [{ dias: TODOS, de: 0, ate: 24 }, { feriado: true, de: 0, ate: 24 }], livreAte: { peso: 7.99, comprimento: 7.2, eixos: 2 }, vias: "jacarei-vias" }
    ] },
  { id: "pindamonhangaba", conferido: DIA,
    fonte: { orgao: "Prefeitura de Pindamonhangaba", doc: "Decreto nº 5.635/2019 (perímetro urbano: Mapa 1 da LC nº 66/2022, alterado pela LC nº 82/2024)", data: "12/03/2019", link: "http://www2.admtransito.com.br/cvcp/assets/doc/268610-decretocaminhoes.html" },
    veiculos: "Na área urbana, caminhão acima de 7,99 t, de 7,20 m ou de 2 eixos só circula nas rotas livres; fora delas, só com autorização (AETC) da Prefeitura. No Anel Viário entre o Largo das Árvores e a rotatória Dr. Vito Ardito Lerário e na rota do bairro (R. Cons. Rodrigues Alves até a R. Suíça), até caminhão leve precisa de AETC. Bitrem e produto perigoso: sempre com AETC.",
    regras: [
      { id: "zrtc", nome: "Pindamonhangaba – área urbana fora das rotas livres (ZRTC, só com AETC)", curto: "Fora das rotas livres (Pindamonhangaba)", tipo: "area", hora: "Acima de 7,99 t, 7,20 m ou 2 eixos: todos os dias, o dia todo",
        horarios: [{ dias: TODOS, de: 0, ate: 24 }, { feriado: true, de: 0, ate: 24 }], livreAte: { peso: 7.99, comprimento: 7.2, eixos: 2 }, area: "pindamonhangaba-area" },
      { id: "controle", nome: "Pindamonhangaba – rotas de controle 03.1 e 04 (só com AETC)", curto: "Rota de controle (Pindamonhangaba)", tipo: "via", hora: "Todo caminhão, inclusive leve: todos os dias, o dia todo",
        horarios: [{ dias: TODOS, de: 0, ate: 24 }, { feriado: true, de: 0, ate: 24 }], vucLivre: false, vias: "pindamonhangaba-vias" }
    ] },
  { id: "osasco", conferido: DIA2,
    fonte: { orgao: "Prefeitura de Osasco", doc: "Decreto nº 10.676/2012 (Imprensa Oficial nº 840), alterado pelo Decreto nº 13.704/2023", data: "07/03/2012", link: "https://web.archive.org/web/20120323221459/http://www.iomo.osasco.sp.gov.br:80/2012/ed840.pdf" },
    veiculos: "Proibido para caminhão. Livres: até 7,20 m de comprimento e 2,30 m de largura, serviços essenciais e de emergência, guincho, imprensa e Correios. Mudança e feira livre podem entrar no Centro com cadastro na SETRAN, fora dos horários de pico.",
    regras: [
      { id: "zmrc", nome: "Osasco – Centro (Zona de Máxima Restrição de Circulação)", curto: "ZMRC Centro (Osasco)", tipo: "area", hora: "Seg a sex 5h–21h · sáb 10h–14h",
        horarios: [{ dias: SEG_SEX, de: 5, ate: 21 }, { dias: SAB, de: 10, ate: 14 }], livreAte: { largura: 2.3, comprimento: 7.2 }, area: "osasco-zmrc" },
      { id: "zmrc_vias", nome: "Osasco – ruas do contorno da ZMRC (Narciso e Alfredo Sturlini, Caetano Poli, Santo Antônio e Ângelo Broski Siqueira)", curto: "Contorno da ZMRC (Osasco)", tipo: "via", hora: "Seg a sex 5h–21h · sáb 10h–14h",
        horarios: [{ dias: SEG_SEX, de: 5, ate: 21 }, { dias: SAB, de: 10, ate: 14 }], livreAte: { largura: 2.3, comprimento: 7.2 }, vias: "osasco-zmrc-vias" },
      { id: "ver", nome: "Osasco – Vias Estruturais Restritas (VER)", curto: "VER (Osasco)", tipo: "via", hora: "Seg a sex 7h–9h e 17h–19h (feriado livre)",
        horarios: [{ dias: SEG_SEX, de: 7, ate: 9 }, { dias: SEG_SEX, de: 17, ate: 19 }], feriadoLivre: true, livreAte: { largura: 2.3, comprimento: 7.2 }, vias: "osasco-ver-vias" }
    ] },
  { id: "sao-roque", conferido: DIA2,
    fonte: { orgao: "Prefeitura de São Roque", doc: "Decreto nº 6.800/2009, em vigor desde 01/11/2009 (Decreto nº 6.807/2009)", data: "21/09/2009", link: "https://www.camarasaoroque.sp.gov.br/leis/decreto_municipal/2009/6800.pdf" },
    veiculos: "Proibido para caminhão, inclusive para carga e descarga, sem limite de peso ou tamanho no decreto. Livre: veículo em serviço público. O decreto não fala de VUC nem de feriado: confira a sinalização.",
    regra: { id: "centro", nome: "São Roque – ruas do Centro", curto: "Centro (São Roque)", tipo: "via", hora: "Seg a sex 10h–19h",
      horarios: [{ dias: SEG_SEX, de: 10, ate: 19 }], vucLivre: false }, vias: "sao-roque-centro-vias" },
  // Guarujá: carreta só anda nas vias listadas. A área proibida já vem com essas vias, as rodovias e o porto recortados
  { id: "guaruja", conferido: DIA2,
    avisoCidade: "Guarujá: caminhão que presta serviço na cidade, de qualquer tamanho, precisa de cadastro anual na Diretoria de Trânsito (Decreto 12.827/2018).",
    fonte: { orgao: "Prefeitura de Guarujá", doc: "Decreto nº 12.827/2018 (citado como em vigor no Decreto nº 17.271/2025)", data: "02/10/2018", link: "https://www.guaruja.sp.gov.br/plataforma/wp-content/uploads/2026/03/Decreto-12827-2018-de-Guaruja-SP-1.pdf" },
    veiculos: "Carreta, bitrem, rodotrem e cavalo mecânico só circulam nas vias do porto (R. Prof. Idalino Pinês, Av. Santos Dumont a partir do nº 4.475 e Av. Ver. Lydio Martins Corrêa) e, com carga para empresas de lá, nas vias do CING. Fora delas, só com Autorização Especial da Diretoria de Trânsito. Nas vias do CING, véspera de feriado também é proibida: confira antes. Carga perigosa ou superdimensionada: só com autorização e escolta. Livres: socorro, polícia, bombeiros e serviços de utilidade pública.",
    regras: [
      { id: "fora_rotas", nome: "Guarujá – fora das vias do porto e do CING (carreta só com autorização)", curto: "Fora das vias do porto (Guarujá)", tipo: "area", hora: "Carreta e articulados: todos os dias, o dia todo",
        horarios: [{ dias: TODOS, de: 0, ate: 24 }, { feriado: true, de: 0, ate: 24 }], soArticulado: true, area: "guaruja-area" },
      { id: "cing", nome: "Guarujá – vias do CING (Av. Santos Dumont, Al. das Margaridas, Av. Helena Maria e Av. dos Caiçaras)", curto: "Vias do CING (Guarujá)", tipo: "via", hora: "Carreta e articulados: seg a sex 6h–22h · sáb, dom, feriado e véspera o dia todo",
        horarios: [{ dias: SEG_SEX, de: 6, ate: 22 }, { dias: [0, 6], de: 0, ate: 24 }, { feriado: true, de: 0, ate: 24 }], soArticulado: true, vias: "guaruja-cing-vias" }
    ] },
  { id: "atibaia", conferido: DIA2,
    fonte: { orgao: "Prefeitura de Atibaia", doc: "Decreto nº 6.667/2012, Imprensa Oficial nº 1354 (lista de ruas repetida no Decreto nº 10.197/2022)", data: "17/01/2012", link: "https://prefeitura.atibaia.sp.gov.br/imprensa/pdf/2012/1354.pdf" },
    avisoCidade: "Atibaia: na Serrinha (Al. Prof. Lucas Nogueira Garcez) pode haver proibição de caminhão sem ato publicado: siga as placas.",
    veiculos: "Proibido para caminhão com mais de 2,20 m de largura, 6,30 m de comprimento ou 3 t de carga (VUC é livre). Não há exceção para entrega. Livres: serviço público essencial identificado (luz, água, esgoto, telefone, guincho). Fora disso, só com Autorização Especial, pedida com 5 dias de antecedência.",
    regra: { id: "centro", nome: "Atibaia – ruas do Centro (Quadrilátero de Restrição)", curto: "Centro (Atibaia)", tipo: "via", hora: "Seg a sex 9h–18h · sáb 9h–14h (domingo e feriado livres)",
      horarios: [{ dias: SEG_SEX, de: 9, ate: 18 }, { dias: SAB, de: 9, ate: 14 }], feriadoLivre: true, livreAte: { largura: 2.2, comprimento: 6.3 } }, vias: "atibaia-centro-vias" },
  // Av. Dom Pedro I e Av. Alberto Diniz ficam só no aviso: a Prefeitura fala em "trechos" e não diz quais
  { id: "braganca", conferido: DIA2,
    fonte: { orgao: "Prefeitura de Bragança Paulista", doc: "Decreto nº 2.484/2017, alterado pelos Decretos nº 3.873 e 4.041/2022, 4.572/2024 e 4.866/2025, e página oficial da Mobilidade Urbana", data: "02/12/2025", link: "https://www.braganca.sp.gov.br/secretarias-municipais/mobilidade-urbana/restricao-de-veiculos-pesados" },
    avisoCidade: "Bragança Paulista: trechos da Av. Dom Pedro I e da Av. Alberto Diniz também proíbem veículo pesado, seg a sex 7h–22h. O app não desvia dessas duas: siga as placas.",
    veiculos: "A regra fala em veículo pesado, sem dizer o peso. Quem vai entregar em empresa nas avenidas só não pode das 7h às 9h e das 17h às 19h. Nas vias proibidas o dia todo, só passa quem vai a empresa com acesso único por elas e tem a placa cadastrada na Mobilidade Urbana. Livres com cadastro: urgência, serviço público essencial, valores, carga viva e perecível.",
    regras: [
      { id: "avenidas", nome: "Bragança Paulista – Av. dos Imigrantes e Av. José Gomes da Rocha Leal", curto: "Imigrantes e Rocha Leal (Bragança)", tipo: "via", hora: "Seg a sex 7h–22h",
        horarios: [{ dias: SEG_SEX, de: 7, ate: 22 }], vias: "braganca-avenidas-vias" },
      { id: "total", nome: "Bragança Paulista – Estr. Antônio Moreno, Av. Alpheu Grimello e R. Itapechinga", curto: "Vias proibidas 24 h (Bragança)", tipo: "via", hora: "Todos os dias, o dia todo (só com cadastro)",
        horarios: [{ dias: TODOS, de: 0, ate: 24 }, { feriado: true, de: 0, ate: 24 }], vucLivre: false, vias: "braganca-total-vias" }
    ] }
];

const ARQ = RAIZ + "restricoes-cidades.js", RES = RAIZ + "cidades-resumo.json";
const txt = fs.readFileSync(ARQ, "utf8"), corte = txt.indexOf("window.RESTRICOES_CIDADES");
const d = JSON.parse(txt.slice(txt.indexOf("=", corte) + 1).trim().replace(/;\s*$/, "")), resumo = JSON.parse(fs.readFileSync(RES, "utf8"));
for (const n of NOVAS) {
  const c = d.cidades.find(x => x.id === n.id), s = resumo.cidades.find(x => x.id === n.id);
  if (!c || !s) throw new Error("cidade não achada: " + n.id);
  // uma regra só (regra + vias/area na cidade) ou várias (regras, cada uma com as suas vias/area)
  const lista = n.regras || [{ ...n.regra, vias: n.vias, area: n.area }];
  delete c.detalhe;
  const regras = lista.map(({ vias, area, ...r }) => ({ ...r, tipoMapa: "c_" + n.id + "_" + r.id }));
  Object.assign(c, { status: "confirmada", conferido: n.conferido, fonte: n.fonte, veiculos: n.veiculos, regras });
  if (n.avisoCidade) c.avisoCidade = n.avisoCidade; else delete c.avisoCidade;
  Object.assign(s, { status: "confirmada", conferido: n.conferido, fonte: n.fonte, nRegras: regras.length });
  lista.forEach(({ vias, area, nome }, i) => {
    const tipo = regras[i].tipoMapa;
    d.feicoes.features = d.feicoes.features.filter(f => f.properties.tipo !== tipo);
    if (vias) ler(vias).forEach(v => d.feicoes.features.push({ type: "Feature", properties: v.mao ? { tipo, nome: v.nome, mao: 1 } : { tipo, nome: v.nome }, geometry: { type: "LineString", coordinates: v.coords } }));
    if (area) {   // contorno simples (lista de pontos) ou vários pedaços com furos (MultiPolygon)
      const p = ler(area), pedacos = p.type === "MultiPolygon" ? p.coordinates : [[p.concat([p[0]])]];
      pedacos.forEach(coordinates => d.feicoes.features.push({ type: "Feature", properties: { tipo, nome }, geometry: { type: "Polygon", coordinates } }));
    }
  });
}
// Contornos refeitos rua a rua pelo texto oficial (25/12/2026): antes eram marcados com 4 cantos
const CONTORNOS = [["porto-ferreira", "centro", "porto-ferreira-centro"], ["itapeva", "centro", "itapeva-centro"], ["nova-odessa", "zmrc", "nova-odessa-centro"]];
for (const [id, regra, arq] of CONTORNOS) {
  const f = d.feicoes.features.filter(f => f.properties.tipo === "c_" + id.replace(/-/g, "_") + "_" + regra), p = ler(arq);
  if (f.length !== 1) throw new Error("contorno não achado: " + id);
  f[0].geometry = { type: "Polygon", coordinates: [p.concat([p[0]])] };
}
// Taubaté, Decreto 13.885/2016, art. 2º, § 2º: VUC de até 3,00 m x 7,00 m circula em qualquer dia e hora, mesmo acima de 3,5 t
d.cidades.find(c => c.id === "taubate").regras[0].tambemLivre = { largura: 3, comprimento: 7 };
for (const id of ["porto-ferreira", "itapeva", "taubate"]) d.cidades.find(c => c.id === id).conferido = resumo.cidades.find(c => c.id === id).conferido = DIA;
// SP-055 (Portaria PR/DER-303/2026, relida em 25/12/2026): não fugir da rodovia pelas ruas dos bairros; ou sai dela de vez, ou avisa e espera
d.cidades.find(c => c.id === "rod-sp055").regras[0].semRuaLateral = true;
d.cidades.find(c => c.id === "rod-sp055").conferido = resumo.cidades.find(c => c.id === "rod-sp055").conferido = DIA;
// São Sebastião (Decreto 9.635/2025, art. 2º, relido em 25/12/2026): faltava a 8ª via da lista, a Avenida Dario Leite Carrijo
d.feicoes.features = d.feicoes.features.filter(f => !(f.properties.tipo === "c_sao_sebastiao_zrcc" && f.properties.nome === "Avenida Dario Leite Carrijo"));
ler("sao-sebastiao-carrijo-vias").forEach(v => d.feicoes.features.push({ type: "Feature", properties: { tipo: "c_sao_sebastiao_zrcc", nome: v.nome }, geometry: { type: "LineString", coordinates: v.coords } }));
// O Contorno Sul da Tamoios (livre) passa colado na Rua São Benedito, na saída sul: tira da rua proibida os pedaços a menos de 26 m dele,
// senão o app marca quem está no Contorno. Esses pedaços só se alcançam por outras ruas da mesma lista.
{
  const K = [101900, 110600], livre = ler("sao-sebastiao-contorno-livre");
  const m = (p, a, b) => { const ax = (a[0] - p[0]) * K[0], ay = (a[1] - p[1]) * K[1], dx = (b[0] - a[0]) * K[0], dy = (b[1] - a[1]) * K[1], t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(ax + t * dx, ay + t * dy); };
  const colado = p => livre.some(l => l.some((a, i) => i && m(p, l[i - 1], a) < 26));
  d.feicoes.features = d.feicoes.features.flatMap(f => {
    if (f.properties.tipo !== "c_sao_sebastiao_zrcc" || f.properties.nome !== "Rua São Benedito") return [f];
    const c = f.geometry.coordinates, fino = [], partes = [];
    c.forEach((p, i) => { if (i) { const q = c[i - 1], n = Math.ceil(Math.hypot((p[0] - q[0]) * K[0], (p[1] - q[1]) * K[1]) / 10); for (let k = 1; k < n; k++) fino.push([+(q[0] + (p[0] - q[0]) * k / n).toFixed(6), +(q[1] + (p[1] - q[1]) * k / n).toFixed(6)]); } fino.push(p); });
    let at = [];
    if (!fino.some(colado)) return [f];
    fino.forEach(p => { if (colado(p)) { if (at.length > 2) partes.push(at); at = []; } else at.push(p); });
    if (at.length > 2) partes.push(at);
    return partes.map(p => ({ ...f, geometry: { type: "LineString", coordinates: p } }));
  });
}
d.cidades.find(c => c.id === "sao-sebastiao").conferido = resumo.cidades.find(c => c.id === "sao-sebastiao").conferido = DIA;
// Continuam amarelas (falta parte do texto oficial), mas com o aviso do que a prefeitura já afirma
const AVISOS = {
  "rio-grande-serra": "caminhão de terra, entulho ou caçamba: proibido sábado e domingo, e de segunda a sexta das 17h às 8h (Lei 2.522/2023)"
};
for (const [id, detalhe] of Object.entries(AVISOS)) for (const l of [d, resumo]) { const c = l.cidades.find(c => c.id === id); if (l === d || "detalhe" in c) c.detalhe = detalhe; }
// Estavam "sem restrição", mas há indício oficial de proibição sem o texto completo: viram amarelas (só o aviso, sem desviar)
const AMARELAS = {
  "franco-da-rocha": ["caminhão acima de 15 t (com a carga) só circula na cidade com autorização da Prefeitura; cerca de 45 ruas têm restrição a veículo pesado", "Lei nº 1.368/2018 (art. 14); decreto com as rotas de carga não encontrado", "12/11/2018", "https://leis.francodarocha.sp.gov.br/api/leis/export/1747/html-view", DIA2],
  "rio-claro": ["área central: acima de 3 t, seg a sex 9h–18h e sáb 9h–15h", "Aviso da Prefeitura sobre as placas; ato não encontrado", "17/12/2021", "https://rioclaro.sp.gov.br/mobilidade-urbana-e-sistema-viario/placas-orientam-sobre-circulacao-de-caminhoes-em-rio-claro/"],
  limeira: ["Anel Viário: caminhão com mais de 2 eixos e carreta proibidos das 6h às 22h, todos os dias, se só estiver de passagem (sem destino em Limeira, Cordeirópolis ou Iracemápolis)", "Decreto nº 294/2007 (consta em vigor na Câmara)", "24/09/2007", "https://legislacao.limeira.sp.leg.br/Limeira-SP/DecretosMunicipais/294-2007", DIA2],
  "praia-grande": ["Av. Ayrton Senna e Av. Pres. Kennedy: veículo de carga de grande porte que só está de passagem", "Decreto nº 3.423/2002; falta confirmar se ainda vale", "2002", "https://www.praiagrande.sp.gov.br/Administracao/leisdecretos_view.asp?codLeis=1259"],
  cubatao: ["área urbana: proibido caminhão com mais de 2 eixos; até 3 eixos, entrega no comércio é liberada das 7h às 13h, menos domingo e feriado", "Lei nº 2.978/2005 e Decreto nº 11.682/2022; lista de ruas não encontrada", "05/08/2022", "https://cubatao.sp.gov.br/cubatao-intensifica-fiscalizacao-de-trafego-de-caminhoes-na-area-urbana/", DIA2],
  santos: ["Centro: R. João Pessoa e Av. Martins Fontes só até 2 eixos; R. Visconde do Rio Branco e R. Tiro Onze proibidas para mais de 9 m", "Avisos da Prefeitura; ato da CET-Santos não encontrado", "13/06/2025", "https://www.santos.sp.gov.br/?q=noticia%2Fcentro-de-santos-muda-viario-e-restringe-veiculos-pesados-para-preservacao-de-area-historica", DIA2],
  jundiai: ["radares fiscalizam o trânsito de veículos pesados 24 horas; ruas não informadas", "Notícia da Prefeitura; ato não encontrado", "07/05/2021", "https://jundiai.sp.gov.br/noticias/2021/05/07/por-seguranca-fiscalizacoes-de-avanco-de-sinal-vermelho-e-parada-sobre-faixa-sao-suspensas-das-23h-as-5h/"],
  // Lote de 26/12/2026: aviso melhor, com o que a própria prefeitura publica (5º item = dia da conferência)
  mogi: ["Av. Narciso Yague Guimarães: mais de 10 m, proibido das 6h às 22h; há radar de +10 m também na Rodrigues Filho, Y. Onishi e Pedro Eroles", "Notícia da Prefeitura e lista de radares; ato não encontrado", "2026", "https://mobilidadeservicos.mogidascruzes.sp.gov.br/site/radares", DIA2],
  "sao-bernardo": ["R. Marechal Deodoro (Centro): seg a sáb 6h–22h; há detector de altura para caminhão em mais 8 vias", "Lista da Prefeitura de detectores de altura (restrição de caminhões e ônibus); ato não encontrado", "", "https://www.saobernardo.sp.gov.br/en/radares", DIA2],
  "santo-andre": ["câmera de restrição a caminhão na Av. Olavo Alaysio de Lima (44), R. Adelino Fontoura x Queirós Filho e R. Guapira (68)", "Lista da Prefeitura de fiscalização eletrônica; ato não encontrado", "09/2026", "https://portais.santoandre.sp.gov.br/observatoriomob/wp-content/uploads/sites/14/2026/09/Portal-do-Transito-Equipamentos-de-Fiscalizacao-Eletronica.pdf", DIA2],
  maua: ["câmera de restrição a caminhão no Viad. Mário Covas x Av. Capitão João, R. Onze de Junho (166) e R. Aquidabam (383)", "Lista da Prefeitura de fiscalização eletrônica; ato não encontrado", "", "https://www.maua.sp.gov.br/public/docs/locais/2567c20a9d4d6b4110e1581e2a185c21.pdf", DIA2],
  "sao-caetano": ["R. Santa Catarina (Centro): caminhão proibido no trecho reaberto; horário não informado", "Notícia da Prefeitura; ato não encontrado", "04/04/2026", "https://www.saocaetanodosul.sp.gov.br/noticia/6454", DIA2],
  itaquaquecetuba: ["viaduto da Emancipação: a Prefeitura anunciou proibição para caminhão com mais de 11 m", "Notícia da Prefeitura; ato não encontrado", "22/12/2025", "https://www.itaquaquecetuba.sp.gov.br/portal/noticias/ver.php?slug=itaqua-lanca-operacao-transito-livre-com-ampla-reestruturacao-viaria-para-melhorar-fluidez-e-seguranca", DIA2],
  tatui: ["Av. Dr. Sales Gomes, Av. Pompeo Reali e R. Alberto Seabra, São Bento, Santa Cruz e São Paulo: caminhão proibido; horário não informado", "Notícia da Prefeitura (regra desde 15/12/2025); ato não encontrado", "2025", "https://portal.tatui.sp.gov.br/noticias/obras-e-infraestrutura/tatui-implanta-nova-regulamentacao-de-trafego-para-caminhoes-a-partir-de-15-de-dezembro", DIA2],
  cotia: ["Estrada Velha de Cotia, perto do nº 692: proibido caminhão com mais de 2 eixos", "Notícia e lista de fiscalização da Prefeitura; ato não encontrado", "21/08/2023", "https://cotia.sp.gov.br/informacoes-dos-equipamentos-de-fiscalizacao-eletronica-instalados-no-municipio/", DIA2],
  embu: ["o trânsito de caminhões tem regra própria e pode exigir autorização da Prefeitura (AET)", "Decreto nº 2.990/2024 (página oficial; texto do decreto não encontrado)", "02/07/2024", "https://cidadeembudasartes.sp.gov.br/autorizacao-especial-para-trafego-de-caminhao/", DIA2]
};
for (const [id, [detalhe, doc, data, link, conferido = DIA]] of Object.entries(AMARELAS)) for (const l of [d, resumo]) {
  const c = l.cidades.find(c => c.id === id);
  Object.assign(c, { status: "a_confirmar", conferido, detalhe, fonte: { orgao: "Prefeitura de " + c.nome, doc, data, link } });
}
// Contornos do IBGE que faltavam (cidades que estavam "sem restrição")
for (const [cidade, geometry] of Object.entries(ler("limites-ibge-sp2"))) {
  d.limites.features = d.limites.features.filter(f => f.properties.cidade !== cidade);
  d.limites.features.push({ type: "Feature", properties: { cidade }, geometry });
}
// SP-099 Tamoios: as portarias que proibiam caminhão foram revogadas; sai da lista amarela
for (const l of [d, resumo]) {
  const c = l.cidades.find(c => c.id === "rod-sp099");
  Object.assign(c, { status: "sem_restricao", conferido: DIA, fonte: { orgao: "DER-SP", doc: "Portaria SUP/DER-001-29/01/2024 (revoga as portarias 061/2015 e 133/2021, que proibiam veículos de carga na SP-099)", data: "31/01/2024", link: "https://www.doe.sp.gov.br/executivo/secretaria-de-meio-ambiente-infraestrutura-e-logistica/portaria-sup-der-001-29-01-2024-2024013111301911109201" } });
  delete c.detalhe; delete c.operacoes;
}
// Códigos do IBGE que estavam trocados (conferidos em servicodados.ibge.gov.br em 26/12/2026). Pitangueiras não aparecia porque o código dela estava em Pirapora
for (const l of [d, resumo]) for (const [id, ibge] of [["poa", "3539806"], ["pirapora", "3539103"]]) l.cidades.find(c => c.id === id).ibge = ibge;
resumo.cidades = resumo.cidades.filter(c => c.id !== "tri-poa");   // Poá estava duas vezes
if (!resumo.cidades.some(c => c.ibge === "3539509")) resumo.cidades.push({ id: "tri-pitangueiras", nome: "Pitangueiras", uf: "SP", ibge: "3539509", rodada: 2, status: "sem_restricao", conferido: "2026-12-26", triagem: true, nRegras: 0,
  fonte: { orgao: "Triagem", doc: "SEM RESTRIÇÃO ENCONTRADA (triagem de 26/12/2026)", data: "", link: "" } });
d.versao = resumo.versao = VERSAO;
fs.writeFileSync(ARQ, txt.slice(0, corte) + "window.RESTRICOES_CIDADES = " + JSON.stringify(d) + ";\n");
fs.writeFileSync(RES, JSON.stringify(resumo, null, 1));
console.log("confirmadas:", NOVAS.map(n => n.id).join(", "), "| feições", d.feicoes.features.length);
