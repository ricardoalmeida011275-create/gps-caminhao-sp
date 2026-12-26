// Cidades que eram "a confirmar" e passaram a CONFIRMADAS depois da leitura do texto oficial (25/12/2026).
// Troca só estas cidades em restricoes-cidades.js e cidades-resumo.json; todo o resto fica igual. Pode rodar quantas vezes quiser
// (o montar-rodada2.mjs chama este arquivo no fim, para não perder estas cidades quando remontar).
// Traçado: ferramentas/desenhos/*-vias.json (OpenStreetMap, ODbL). "mao": 1 = a proibição vale só no sentido em que a linha foi desenhada.
import fs from "fs";
import { fileURLToPath } from "node:url";
const RAIZ = fileURLToPath(new URL("..", import.meta.url));
const ler = a => JSON.parse(fs.readFileSync(new URL("desenhos/" + a + ".json", import.meta.url), "utf8"));
const TODOS = [0, 1, 2, 3, 4, 5, 6], SEG_SEX = [1, 2, 3, 4, 5], SAB = [6], DIA = "2026-12-25", DIA2 = "2026-12-26", VERSAO = "2026-12-26-r8";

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

// ===== Lote 4 (26/12/2026): primeiros lugares de MG, RJ, PR e PA. "novo" cria a cidade ou rodovia que ainda não estava na lista =====
const SEMPRE = [{ dias: TODOS, de: 0, ate: 24 }, { feriado: true, de: 0, ate: 24 }];
const L4 = (nome, uf, ibge) => ({ nome, uf, ibge, grupo: "Lote 4 – MG, RJ, PR e PA", rodada: 4 });
const ROD4 = (nome, uf) => ({ nome, uf, tipo: "rodovia", grupo: "Rodovias – outros estados", rodada: 4 });
// Rio, Estrada Roberto Burle Marx: sábados, domingos e feriados de 27/12/2026 a 22/03/2027, das 6h às 22h
const BURLE = []; for (let t = Date.UTC(2026, 11, 26); t <= Date.UTC(2027, 2, 22); t += 864e5) { const x = new Date(t), ymd = x.toISOString().slice(0, 10); if ([0, 6].includes(x.getUTCDay()) || ["2027-01-01", "2027-01-20", "2027-02-09"].includes(ymd)) BURLE.push([ymd + " 06:00", ymd + " 22:00"]); }
NOVAS.push(
  { id: "rod-br365", novo: ROD4("BR-365 (MG) – ponte do Rio das Velhas", "MG"), conferido: DIA2,
    fonte: { orgao: "DNIT", doc: "Alerta de novos limites da ponte, km 141,6", data: "30/07/2026", link: "https://www.gov.br/dnit/pt-br/central-de-conteudos/noticias-alerta-de-servicos/dnit-alerta-sobre-novos-limites-operacionais-de-peso-e-dimensao-para-a-ponte-sobre-o-rio-das-velhas-na-br-365-mg" },
    veiculos: "Só passa veículo com até 23 t de peso bruto total, até 15 m de comprimento e até 4 eixos. O DNIT muda este limite de tempos em tempos: confira a sinalização.",
    regra: { id: "ponte", nome: "BR-365, km 141,6 – ponte do Rio das Velhas (Barra do Guaicuí)", curto: "Ponte do Rio das Velhas (BR-365)", tipo: "via", hora: "Acima de 23 t, 15 m ou 4 eixos: sempre",
      horarios: SEMPRE, livreAte: { peso: 23, comprimento: 15, eixos: 4 }, semRuaLateral: true }, vias: "br365-ponte-vias" },
  { id: "rod-br265", novo: ROD4("BR-265 (MG) – Ponte Torta", "MG"), conferido: DIA2,
    fonte: { orgao: "DNIT", doc: "Alertas de restrição da ponte sobre o rio Sapucaí, km 516", data: "24/11/2026", link: "https://www.gov.br/dnit/pt-br/central-de-conteudos/noticias-alerta-de-servicos/dnit-alerta-para-restricao-de-trafego-na-ponte-sobre-o-rio-sapucai-na-br-265-mg" },
    veiculos: "Proibido para veículo de carga e ônibus. Desvio oficial: Boa Esperança, MG-369, Campos Gerais, Alfenas, MG-491, Areado, MG-184 e Carmo do Rio Claro.",
    regra: { id: "ponte", nome: "BR-265, km 516 – Ponte Torta, rio Sapucaí (Carmo do Rio Claro)", curto: "Ponte Torta (BR-265)", tipo: "via", hora: "Todos os dias, o dia todo",
      horarios: SEMPRE, vucLivre: false, semRuaLateral: true }, vias: "br265-ponte-vias" },
  { id: "rod-ponte-niteroi", novo: ROD4("Ponte Rio–Niterói (BR-101)", "RJ"), conferido: DIA2,
    fonte: { orgao: "PRF (SPRF-RJ)", doc: "Portarias nº 406 e 407", data: "14/11/2024", link: "https://www.in.gov.br/web/dou/-/portaria-sprf-rj/prf-n-406-de-14-de-novembro-de-2024-597125791" },
    veiculos: "Caminhão de 2 eixos: proibido no sentido Rio, seg a sex 4h–10h. De 3 eixos ou mais: proibido no sentido Rio das 4h às 12h e no sentido Niterói das 12h às 22h, todos os dias. Produto perigoso das classes 1, 2.1, 2.3, 3, 4, 5, 6 e 8: proibido sempre. Caminhonete e camioneta livres.",
    regras: [
      { id: "rio", nome: "Ponte Rio–Niterói, sentido Rio", curto: "Ponte Rio–Niterói (sentido Rio)", tipo: "via", hora: "2 eixos: seg a sex 4h–10h · 3 eixos ou mais: todo dia 4h–12h",
        horarios: [{ dias: SEG_SEX, de: 4, ate: 10 }, { dias: TODOS, de: 4, ate: 12, eixosMin: 3 }], vucLivre: false, semRuaLateral: true, vias: "ponte-niteroi-rio-vias" },
      { id: "niteroi", nome: "Ponte Rio–Niterói, sentido Niterói", curto: "Ponte Rio–Niterói (sentido Niterói)", tipo: "via", hora: "3 eixos ou mais: todo dia 12h–22h",
        horarios: [{ dias: TODOS, de: 12, ate: 22, eixosMin: 3 }], vucLivre: false, semRuaLateral: true, vias: "ponte-rio-niteroi-vias" }
    ] },
  { id: "rio-vias", novo: { ...L4("Rio de Janeiro (Barra e Guaratiba)", "RJ", "3304557"), fimVigencia: "2027-03-22" }, conferido: DIA2,
    fonte: { orgao: "Prefeitura do Rio (CRV)", doc: "Portaria TR/SUBG/CRV nº 10.417/2026 (D.O. Rio de 05/08/2026) e portaria do D.O. Rio de 04/12/2026, pág. 18", data: "04/12/2026", link: "https://doweb.rio.rj.gov.br/" },
    veiculos: "Proibido para caminhão, sem limite de peso ou tamanho no ato. Livres: emergência, concessionárias e coleta de lixo (Afonso de Taunay); serviço de utilidade pública e militares (Burle Marx).",
    regras: [
      { id: "taunay", nome: "Rio – Av. Afonso de Taunay (Barra), a partir da Av. Alda Garrido", curto: "Av. Afonso de Taunay (Rio)", tipo: "via", hora: "Todos os dias, o dia todo", horarios: SEMPRE, vucLivre: false, vias: "rio-taunay-vias" },
      { id: "burle", nome: "Rio – Estr. Roberto Burle Marx (da Estr. do Grumari à Praia do Canto)", curto: "Estr. Roberto Burle Marx (Rio)", tipo: "via", hora: "Sáb, dom e feriado 6h–22h, até 22/03/2027", horarios: [], janelas: BURLE, vucLivre: false, vias: "rio-burle-vias" }
    ] },
  { id: "juiz-de-fora", novo: L4("Juiz de Fora", "MG", "3136702"), conferido: DIA2,
    fonte: { orgao: "Prefeitura de Juiz de Fora", doc: "Decreto nº 15.748 (Zona de Restrição de Circulação) e mapa oficial", data: "16/02/2023", link: "https://www.camarajf.mg.gov.br/sal/norma.php?njn=15748&njc=&njt=DECRE" },
    veiculos: "Caminhão com capacidade de carga acima de 6 t (o app usa o peso que você cadastrou). As avenidas Itamar Franco e Olegário Maciel e a R. Santo Antônio, em volta do Centro, são livres para passar.",
    regras: [
      { id: "zrc", nome: "Juiz de Fora – Centro (Zona de Restrição de Circulação)", curto: "Centro (Juiz de Fora)", tipo: "area", hora: "Acima de 6 t: seg a sex 9h–20h · sáb 9h–15h (domingo e feriado livres)", horarios: [{ dias: SEG_SEX, de: 9, ate: 20 }, { dias: SAB, de: 9, ate: 15 }], feriadoLivre: true, livreAte: { peso: 6 }, area: "juiz-de-fora-area" },
      { id: "vias", nome: "Juiz de Fora – vias da Zona de Restrição", curto: "Vias do Centro (Juiz de Fora)", tipo: "via", hora: "Acima de 6 t: seg a sex 9h–20h · sáb 9h–15h (domingo e feriado livres)", horarios: [{ dias: SEG_SEX, de: 9, ate: 20 }, { dias: SAB, de: 9, ate: 15 }], feriadoLivre: true, livreAte: { peso: 6 }, vias: "juiz-de-fora-vias" }
    ] },
  { id: "montes-claros", novo: L4("Montes Claros", "MG", "3143302"), conferido: DIA2,
    fonte: { orgao: "MCTrans (Montes Claros)", doc: "Portaria DTSV nº 002/2014 (limite de 4 t repetido pela Prefeitura em 15/03/2021)", data: "29/08/2014", link: "https://www.mctransonline.com.br/index.php/about/carga-e-descarga-circulacao-de-veiculos-na-area-central" },
    veiculos: "Capacidade de carga acima de 4 t: proibido a qualquer hora nas ruas do Centro da lista. De 1,5 t a 4 t: proibido das 12h às 19h em 10 dessas ruas. O app usa o peso que você cadastrou. Com autorização da MCTrans: urgência na saúde e entrega em obras.",
    regras: [
      { id: "4t", nome: "Montes Claros – ruas do Centro, acima de 4 t", curto: "Centro, acima de 4 t (Montes Claros)", tipo: "via", hora: "Acima de 4 t: todos os dias, o dia todo", horarios: SEMPRE, livreAte: { peso: 4 }, vias: "montes-claros-4t-vias" },
      { id: "1t5", nome: "Montes Claros – ruas do Centro, de 1,5 t a 4 t", curto: "Centro, 1,5 t a 4 t (Montes Claros)", tipo: "via", hora: "De 1,5 t a 4 t: todos os dias 12h–19h", horarios: [{ dias: TODOS, de: 12, ate: 19 }, { feriado: true, de: 12, ate: 19 }], livreAte: { peso: 1.5 }, vias: "montes-claros-1t5-vias" }
    ] },
  { id: "ouro-preto", novo: L4("Ouro Preto", "MG", "3146107"), conferido: DIA2,
    fonte: { orgao: "Prefeitura de Ouro Preto (OUROTRAN)", doc: "Decreto nº 9.110/2026, Decreto nº 8.047/2023 e Portaria SMST nº 03/2026", data: "07/01/2026", link: "https://www.ouropreto.mg.gov.br/transparencia/diario-publicacoes/3850" },
    avisoCidade: "Ouro Preto: caminhão de mineradora é proibido em qualquer tamanho nas vias da regra. Também há restrição em Antônio Pereira (Parque da Lapa e Estr. da Purificação) e no Centro histórico. Siga as placas.",
    veiculos: "Proibido acima de 20 t de peso bruto total ou 12 m de comprimento (10 m em Santo Antônio do Leite) e, em qualquer tamanho, para caminhão de mineradora. Só passa com autorização da OUROTRAN.",
    regras: [
      { id: "12m", nome: "Ouro Preto – Av. Renê Gianetti e ruas de Amarantina e Cachoeira do Campo", curto: "Gianetti, Amarantina e Cachoeira (Ouro Preto)", tipo: "via", hora: "Acima de 20 t ou 12 m: sempre", horarios: SEMPRE, livreAte: { peso: 20, comprimento: 12 }, vias: "ouro-preto-12m-vias" },
      { id: "10m", nome: "Ouro Preto – ruas de Santo Antônio do Leite", curto: "Santo Antônio do Leite (Ouro Preto)", tipo: "via", hora: "Acima de 20 t ou 10 m: sempre", horarios: SEMPRE, livreAte: { peso: 20, comprimento: 10 }, vias: "ouro-preto-10m-vias" },
      { id: "largo", nome: "Ouro Preto – entorno da Igreja Queimada (Antônio Pereira)", curto: "Igreja Queimada (Ouro Preto)", tipo: "via", hora: "Acima de 3,5 t: sempre", horarios: SEMPRE, livreAte: { peso: 3.5 }, vias: "ouro-preto-largo-vias" }
    ] },
  { id: "cascavel", novo: L4("Cascavel", "PR", "4104808"), conferido: DIA2,
    fonte: { orgao: "Transitar (Cascavel)", doc: "Resolução nº 002/2021 (Zona Central de Tráfego), republicada", data: "23/10/2021", link: "https://www.transitarcascavel.com.br/wp-content/uploads/RESOLUCAO-002-2021-ZCT-REPUBLICACAO-23.10.2021.pdf" },
    veiculos: "Três zonas no Centro. Zona 3: até 15 t e 14 m. Zona 2: até 10 t e 14 m. Zona 1: até 7 t e 7 m. À noite (19h–7h) e do sábado 13h até segunda 7h o limite sobe para 23 t (zona 3) ou 15 t (zonas 1 e 2), sempre até 14 m. As rotas alternativas da Transitar ficam livres.",
    regras: [
      { id: "z1", nome: "Cascavel – Zona Central 1", curto: "Zona 1 (Cascavel)", tipo: "area", hora: "Acima de 7 t ou 7 m: seg a sex 7h–19h · sáb 7h–13h", horarios: [{ dias: SEG_SEX, de: 7, ate: 19 }, { dias: SAB, de: 7, ate: 13 }], livreAte: { peso: 7, comprimento: 7 }, area: "cascavel-zct1" },
      { id: "z1n", nome: "Cascavel – Zona Central 1, veículo grande", curto: "Zona 1, acima de 15 t ou 14 m (Cascavel)", tipo: "area", hora: "Acima de 15 t ou 14 m: sempre", horarios: SEMPRE, livreAte: { peso: 15, comprimento: 14 }, area: "cascavel-zct1" },
      { id: "z2", nome: "Cascavel – Zona Central 2", curto: "Zona 2 (Cascavel)", tipo: "area", hora: "Acima de 10 t ou 14 m: seg a sex 7h–19h · sáb 7h–13h", horarios: [{ dias: SEG_SEX, de: 7, ate: 19 }, { dias: SAB, de: 7, ate: 13 }], livreAte: { peso: 10, comprimento: 14 }, area: "cascavel-zct2" },
      { id: "z2n", nome: "Cascavel – Zona Central 2, veículo grande", curto: "Zona 2, acima de 15 t ou 14 m (Cascavel)", tipo: "area", hora: "Acima de 15 t ou 14 m: sempre", horarios: SEMPRE, livreAte: { peso: 15, comprimento: 14 }, area: "cascavel-zct2" },
      { id: "z3", nome: "Cascavel – Zona Central 3", curto: "Zona 3 (Cascavel)", tipo: "area", hora: "Acima de 15 t ou 14 m: seg a sex 7h–19h · sáb 7h–13h", horarios: [{ dias: SEG_SEX, de: 7, ate: 19 }, { dias: SAB, de: 7, ate: 13 }], livreAte: { peso: 15, comprimento: 14 }, area: "cascavel-zct3" },
      { id: "z3n", nome: "Cascavel – Zona Central 3, veículo grande", curto: "Zona 3, acima de 23 t ou 14 m (Cascavel)", tipo: "area", hora: "Acima de 23 t ou 14 m: sempre", horarios: SEMPRE, livreAte: { peso: 23, comprimento: 14 }, area: "cascavel-zct3" }
    ] },
  { id: "campo-mourao", novo: L4("Campo Mourão", "PR", "4104303"), conferido: DIA2,
    fonte: { orgao: "Prefeitura de Campo Mourão", doc: "Lei nº 5.019/2026 e Decreto nº 12.775/2026", data: "2026", link: "https://sapl.campomourao.pr.leg.br/norma/29315" },
    veiculos: "Proibido acima de 16 t de peso bruto total, 8 m de comprimento, 2,50 m de largura ou 4,40 m de altura. Com autorização da Prefeitura: seg a sex 18h–10h e sábado a partir das 13h.",
    regra: { id: "central", nome: "Campo Mourão – Zona Central (entre R. Guarapuava, R. Santos Dumont, Av. Jorge Walter e Av. João Bento)", curto: "Zona Central (Campo Mourão)", tipo: "area", hora: "Acima de 16 t, 8 m ou 2,50 m de largura: sempre", horarios: SEMPRE, livreAte: { peso: 16, comprimento: 8, largura: 2.5 } }, area: "campo-mourao-area" },
  { id: "rolandia", novo: L4("Rolândia", "PR", "4122404"), conferido: DIA2,
    fonte: { orgao: "Prefeitura de Rolândia", doc: "Lei nº 4.351/2025", data: "2025", link: "http://www.rolandia.pr.gov.br/noticias/Lei%20Ordin%C3%A1ria%204351%202025%20de%20Rol%C3%A2ndia%20PR.pdf" },
    avisoCidade: "Rolândia: caminhão de 3 eixos ou mais não pode circular nas ruas do comércio e dos bairros. Use o Contorno Sul (PR-986) e o Contorno Norte (PR-323).",
    veiculos: "Caminhão de 3 eixos ou mais. A lei vale para toda a área de comércio e moradia; o app desvia da Av. Ayrton Rodrigues Alves e avisa sobre o resto.",
    regra: { id: "ayrton", nome: "Rolândia – Av. Ayrton Rodrigues Alves", curto: "Av. Ayrton Rodrigues Alves (Rolândia)", tipo: "via", hora: "3 eixos ou mais: sempre", horarios: SEMPRE, livreAte: { eixos: 2 } }, vias: "rolandia-vias" },
  { id: "rod-ponte-guaratuba", novo: ROD4("Ponte de Guaratuba e acessos (PR-412 e PR-508)", "PR"), conferido: DIA2,
    fonte: { orgao: "DER-PR", doc: "Portaria nº 239/2026", data: "04/05/2026", link: "https://www.parana.pr.gov.br/aen/Noticia/DERPR-divulga-portaria-que-reforca-restricoes-para-veiculos-de-carga-na-Ponte-de" },
    veiculos: "Só passa veículo com até 26 t, até 18,6 m de comprimento e até 4 eixos. Vale na ponte, na PR-412 dentro de Guaratuba e de Matinhos, na PR-508 perto da praia e na PR-807 (R. Marechal Hermes).",
    regra: { id: "ponte", nome: "Ponte de Guaratuba, PR-412 e PR-508 (Guaratuba e Matinhos)", curto: "Ponte de Guaratuba e PR-412", tipo: "via", hora: "Acima de 26 t, 18,6 m ou 4 eixos: sempre", horarios: SEMPRE, livreAte: { peso: 26, comprimento: 18.6, eixos: 4 }, semRuaLateral: true }, vias: "guaratuba-vias" },
  { id: "rod-br316", novo: ROD4("BR-316 (PA) – Belém e Ananindeua", "PA"), conferido: DIA2,
    fonte: { orgao: "Governo do Pará", doc: "Decreto nº 5.506/2026 (DOE nº 36.686)", data: "06/07/2026", link: "https://www.ioepa.com.br/" },
    veiculos: "Carreta e outras combinações acima de 29 t de peso bruto total, do km 1,7 ao 9. Livre em sábado, domingo e feriado; se o feriado for prolongado, vale.",
    regra: { id: "pico", nome: "BR-316, km 1,7 ao 9 (Belém–Ananindeua)", curto: "BR-316 (Belém)", tipo: "via", hora: "Carretas acima de 29 t: seg a sex 6h30–8h30 e 17h30–19h30",
      horarios: [{ dias: SEG_SEX, de: 6.5, ate: 8.5 }, { dias: SEG_SEX, de: 17.5, ate: 19.5 }], soArticulado: true, livreAte: { peso: 29 }, semRuaLateral: true }, vias: "br316-vias" }
);
// Aviso amarelo em outros estados: há página oficial, mas falta o texto completo (ou a lista de ruas). O app avisa e não desvia
const AMARELAS4 = [
  ["contagem", "Contagem", "MG", "3118601", "mais de 90 vias proíbem veículo pesado, como a R. dos Suíços e a R. Pe. José Maria de Man (esta, acima de 2 eixos)", "Prefeitura de Contagem (Transcon)", "Notícias da Prefeitura; lista completa não encontrada", "2024", "https://portal.contagem.mg.gov.br/portal/noticias/0/3/80440/transcon-faz-intervencao-para-impedir-circulacao-de-veiculos-pesados-na-rua-dos-suicos-no-riacho"],
  ["betim", "Betim", "MG", "3106705", "veículo pesado proibido em parte do bairro Brasileia, entre as avenidas Sebastião Dayrel e Amazonas", "Prefeitura de Betim", "Notícia da Prefeitura; ato não encontrado", "", "https://www.betim.mg.gov.br/portal/noticias/0/3/11747/transito-betim-realiza-blitz-para-proibir-transito-de-veiculos-pesados-em-parte-do-bairro-brasileia"],
  ["maringa", "Maringá", "PR", "4115200", "área central: acima de 8 t, das 10h às 19h", "Prefeitura de Maringá", "Lei Complementar nº 660/2007; falta o mapa da área", "2007", "https://sapl.cmm.pr.gov.br/media/sapl/public/normajuridica/2007/9478/9478_texto_integral.pdf"],
  ["apucarana", "Apucarana", "PR", "4101408", "área central: caminhão maior que 2,20 m x 7,50 m, seg a sex 10h–17h e sáb, dom e feriado 9h–14h", "Prefeitura de Apucarana", "Lei Complementar nº 006/2015; falta a lista de ruas", "2015", "http://sapl.apucarana.pr.leg.br/media/sapl/public/normajuridica/2015/7093/7093_texto_integral.pdf"],
  ["foz-do-iguacu", "Foz do Iguaçu", "PR", "4108304", "a cidade tem regra própria para caminhão e o Foztrans fiscaliza", "Foztrans (Foz do Iguaçu)", "Decretos nº 26.801/2018 e 27.649/2019, citados no ofício do Foztrans; textos não encontrados", "24/02/2026", "https://sapl.fozdoiguacu.pr.leg.br/media/sapl/public/materialegislativa/2026/52602/oficio_no_1839_-_req._66.pdf"],
  ["macae", "Macaé", "RJ", "3302403", "Centro: caminhão de 6 t ou mais, das 6h às 8h e das 17h às 20h", "Prefeitura de Macaé", "Notícia da Prefeitura; falta confirmar a regra atual", "2009", "https://macae.rj.gov.br/noticias/leitura/noticia/macae-regulamenta-transporte-de-carga"],
  // Só aviso, de propósito: no teste, o desvio automático mandava a carreta subir pela serra velha (RJ-107)
  ["petropolis", "Petrópolis", "RJ", "3303906", "BR-040, subida da serra: carreta de 3 eixos ou mais proibida sexta e véspera de feriado 14h–22h e sábado 8h–14h", "PRF (SPRF-RJ)", "Portaria nº 408, km 102 ao 81, só na subida", "14/11/2024", "https://www.in.gov.br/web/dou/-/portaria-sprf-rj/prf-n-408-de-14-de-novembro-de-2024-597103846"],
  ["maraba", "Marabá", "PA", "1504208", "pontes do rio Itacaiúnas (BR-230): carreta tem horário proibido, seg a sáb", "MPF no Pará", "Decisão da Justiça noticiada pelo MPF; horários atuais a confirmar", "25/05/2026", "https://www.mpf.mp.br/o-mpf/unidades/pr-pa/noticias/justica-acata-pedido-do-mpf-e-determina-medidas-urgentes-para-pontes-em-maraba-pa"],
  ["pedro-afonso", "Pedro Afonso", "TO", "1716505", "ponte da BR-235 para Tupirama (km 162,6 ao 164,6): o DNIT lista a ponte com restrição de peso", "DNIT", "Tabela de restrições temporárias do Tocantins; falta o ato", "02/12/2026", "https://www.gov.br/dnit/pt-br/assuntos/infraestrutura-rodoviaria/aet/restricoes/restricao-temporaria/12-2026/to.pdf"],
  ["chapada-dos-guimaraes", "Chapada dos Guimarães", "MT", "5103007", "MT-251, Portão do Inferno: caminhão acima de 3,85 t proibido do km 42,5 ao 52; no resto da serra, limite de 29 t, 14 m e 4 eixos", "SINFRA-MT", "Portaria nº 058/2024; falta confirmar se continua igual em 2026", "13/12/2024", "https://www.legisweb.com.br/legislacao/?id=470403"]
];

const ARQ = RAIZ + "restricoes-cidades.js", RES = RAIZ + "cidades-resumo.json";
// Lote 5 (26/12/2026): RO, TO, PA, RR, MS, MA, PI, RN e PB
const L5 = (nome, uf, ibge) => ({ nome, uf, ibge, grupo: "Lote 5 – Norte, Nordeste e MS", rodada: 5 });
const ROD5 = (nome, uf) => ({ nome, uf, tipo: "rodovia", grupo: "Rodovias – outros estados", rodada: 5 });
NOVAS.push(
  { id: "rod-br402", novo: ROD5("BR-402 (MA) – Humberto de Campos a Barreirinhas", "MA"), conferido: DIA2,
    fonte: { orgao: "DNIT e PRF", doc: "Alerta de restrição de carga em quatro pontes, km 106, 112, 134 e 175", data: "24/03/2026", link: "https://www.gov.br/dnit/pt-br/central-de-conteudos/noticias-alerta-de-servicos/dnit-alerta-para-restricao-de-carga-em-pontes-na-br-402-ma" },
    veiculos: "Só passa caminhão com até 32 t e até 3 eixos, enquanto durar a obra das pontes. Desvio oficial para Barreirinhas: BR-222 (Itapecuru-Mirim e Vargem Grande) e MA-225 até Urbano Santos.",
    regra: { id: "pontes", nome: "BR-402, pontes dos km 106, 112, 134 e 175 (Humberto de Campos–Barreirinhas)", curto: "Pontes da BR-402 (MA)", tipo: "via", hora: "Acima de 32 t ou 3 eixos: sempre", horarios: SEMPRE, livreAte: { peso: 32, eixos: 3 }, semRuaLateral: true }, vias: "br402-pontes-vias" },
  { id: "rod-pa287", novo: ROD5("PA-287 (PA) – ponte do Rio Arraia", "PA"), conferido: DIA2,
    fonte: { orgao: "Governo do Pará (Seinfra)", doc: "Aviso de interdição total da ponte, km 36,5", data: "17/12/2026", link: "https://agenciapara.com.br/noticia/81183/rotas-alternativas-garantem-trafego-apos-a-interdicao-da-ponte-sobre-o-rio-arraia-na-pa-287" },
    veiculos: "Ponte fechada para todos os veículos, sem data para abrir. Desvio sul: 179 km pela PA-327 e estradas de terra. Desvio norte: 207 km pela PA-449, Floresta do Araguaia, Vicinal do Bambu e BR-155. Respeite o limite de peso das pontes do desvio.",
    regra: { id: "ponte", nome: "PA-287, km 36,5 – ponte do Rio Arraia (Conceição do Araguaia–Redenção)", curto: "Ponte do Rio Arraia (PA-287)", tipo: "via", hora: "Fechada para todos, o dia todo", horarios: SEMPRE, vucLivre: false, semRuaLateral: true }, vias: "pa287-ponte-vias" },
  { id: "rod-br361", novo: ROD5("BR-361 (PB) – ponte do rio Piancó", "PB"), conferido: DIA2,
    fonte: { orgao: "DNIT", doc: "Alerta de restrição de tráfego na ponte sobre o rio Piancó", data: "28/11/2025", link: "https://www.gov.br/dnit/pt-br/central-de-conteudos/noticias-alerta-de-servicos/dnit-alerta-para-restricao-de-trafego-na-ponte-sobre-o-rio-pianco-na-br-361-pb" },
    veiculos: "Acima de 12 t de peso bruto total não passa em nenhum horário. Até 12 t passa das 6h à meia-noite; de madrugada a ponte fecha para todos. Desvio oficial: PB-356 até a BR-426, em Nova Olinda, ou BR-426 até a BR-230, em São Bentinho.",
    regras: [
      { id: "peso", nome: "BR-361, ponte do rio Piancó, acima de 12 t", curto: "Ponte de Piancó (BR-361)", tipo: "via", hora: "Acima de 12 t: sempre", horarios: SEMPRE, livreAte: { peso: 12 }, semRuaLateral: true, vias: "br361-pianco-vias" },
      { id: "noite", nome: "BR-361, ponte do rio Piancó, de madrugada", curto: "Ponte de Piancó, madrugada (BR-361)", tipo: "via", hora: "Todos os veículos: 0h–6h", horarios: [{ dias: TODOS, de: 0, ate: 6 }, { feriado: true, de: 0, ate: 6 }], vucLivre: false, semRuaLateral: true, vias: "br361-pianco-vias" }
    ] },
  { id: "dourados", novo: L5("Dourados", "MS", "5003702"), conferido: DIA2,
    fonte: { orgao: "Prefeitura de Dourados (Agetran)", doc: "Decreto nº 472/2011", data: "28/11/2011", link: "https://portal.dourados.ms.gov.br/index.php/decreto-no-472-2011-disciplina-o-trafego-de-caminhoes-e-o-servico-de-carga-e-descarga-e-no-perimetro-urbano/" },
    avisoCidade: "Dourados: no resto da cidade, caminhão acima de 18 t de carga ou de 4,40 m de altura só pode rodar das 20h às 10h.",
    veiculos: "O decreto fala em peso da carga; o app usa o peso que você cadastrou. Caminhão com mais de 18 t de carga ou 4,40 m de altura, mesmo sem reboque, segue a regra da carreta. Bebidas até 12 t e caçambas têm horário um pouco maior. Livres: combustível, oxigênio, guincho, limpa-fossa e quem tem autorização da Agetran.",
    regras: [
      { id: "a1", nome: "Dourados – Área A (entre R. Melvin Jones, Av. Weimar Torres, R. Aquidauana e Av. Joaquim Teixeira Alves)", curto: "Área A (Dourados)", tipo: "area", hora: "Acima de 2 t: seg a sex 10h–20h · sáb até 14h", horarios: [{ dias: SEG_SEX, de: 10, ate: 20 }, { dias: SAB, de: 0, ate: 14 }], feriadoLivre: true, livreAte: { peso: 2 }, area: "dourados-a" },
      { id: "a2", nome: "Dourados – Área A, acima de 4 t", curto: "Área A, acima de 4 t (Dourados)", tipo: "area", hora: "Acima de 4 t: seg a sex 7h–20h", horarios: [{ dias: SEG_SEX, de: 7, ate: 20 }], feriadoLivre: true, livreAte: { peso: 4 }, area: "dourados-a" },
      { id: "a3", nome: "Dourados – Área A, acima de 12,5 t", curto: "Área A, acima de 12,5 t (Dourados)", tipo: "area", hora: "Acima de 12,5 t: seg a sex 6h–20h", horarios: [{ dias: SEG_SEX, de: 6, ate: 20 }], feriadoLivre: true, livreAte: { peso: 12.5 }, area: "dourados-a" },
      { id: "a4", nome: "Dourados – Área A, carretas", curto: "Área A, carretas (Dourados)", tipo: "area", hora: "Carretas e articulados: sempre", horarios: SEMPRE, soArticulado: true, area: "dourados-a" },
      { id: "b1", nome: "Dourados – Área B (entre Av. Cel. Ponciano, R. Monte Alegre, R. Eulália Pires e R. Cuiabá)", curto: "Área B (Dourados)", tipo: "area", hora: "Acima de 4 t: seg a sex 10h–20h · sáb até 14h", horarios: [{ dias: SEG_SEX, de: 10, ate: 20 }, { dias: SAB, de: 0, ate: 14 }], feriadoLivre: true, livreAte: { peso: 4 }, area: "dourados-b" },
      { id: "b2", nome: "Dourados – Área B, acima de 12,5 t", curto: "Área B, acima de 12,5 t (Dourados)", tipo: "area", hora: "Acima de 12,5 t: seg a sex 8h–20h", horarios: [{ dias: SEG_SEX, de: 8, ate: 20 }], feriadoLivre: true, livreAte: { peso: 12.5 }, area: "dourados-b" },
      { id: "b3", nome: "Dourados – Área B, carretas", curto: "Área B, carretas (Dourados)", tipo: "area", hora: "Carretas e articulados: seg a sáb, o dia todo", horarios: [{ dias: [1, 2, 3, 4, 5, 6], de: 0, ate: 24 }], feriadoLivre: true, soArticulado: true, area: "dourados-b" }
    ] }
);
const AMARELAS5 = [
  // Só aviso, de propósito: no teste, o desvio mandava o caminhão para a beira-mar. TIRAR depois de 5/1/2027
  ["itapoa", "Itapoá", "SC", "4208450", "até 5/1/2027, caminhão acima de 16 t e carreta não podem usar 27 ruas da cidade, como as avenidas Brasil, Celso Ramos e Beira Mar. Use a SC-416 e a Estrada José Alves", "Prefeitura de Itapoá", "Decreto nº 8.401/2026", "23/12/2026", "https://diariomunicipal.sc.gov.br/arquivosbd/atos/2026/12/1798041326_6d0c1d47fff1_decreto_8.401_2026_restricao_de_veiculos_de_grande_porte_ass_jfc.pdf"],
  ["vilhena", "Vilhena", "RO", "1100304", "dentro da cidade, acima de 27 t: proibido 6h30–8h, 11h–14h e 17h–19h30, todos os dias. Livres: rodovias federais, Setor Industrial, Av. Celso Mazutti e Av. Marechal Rondon", "Prefeitura de Vilhena", "Leis nº 4.857/2018 e 5.361/2020; falta o mapa do perímetro urbano", "07/10/2020", "https://sapl.vilhena.ro.leg.br/media/sapl/public/normajuridica/2020/38/lei_no_5.361-2020.pdf"],
  ["rolim-de-moura", "Rolim de Moura", "RO", "1100288", "linhas vicinais (zona rural): caminhão com carga acima de 15 t proibido de novembro a março", "Prefeitura de Rolim de Moura", "Lei nº 1.885/2010; não traz a lista das linhas", "11/10/2010", "http://sapl.rolimdemoura.ro.leg.br/media/sapl/public/normajuridica/2010/3086/lei_no_1.885_2010.pdf"],
  ["mossoro", "Mossoró", "RN", "2408003", "Centro: acima de 4 t proibido seg a sex, 6h–18h, em 28 trechos; no sábado também há restrição", "Prefeitura de Mossoró", "Lei nº 2.781/2011, em aviso da Prefeitura; falta o horário certo do sábado", "03/02/2017", "https://prefeiturademossoro.com.br/noticias/prefeitura-disciplinara-horarios-de-carga-e-descarga-no-centro-de-mossoro/3329"],
  ["macaiba", "Macaíba", "RN", "2407104", "vias do Centro: circulação restrita para caminhão pesado", "Prefeitura de Macaíba", "Notícia da Prefeitura; falta ler o decreto", "2026", "https://macaiba.rn.gov.br/transito-de-macaiba-restringe-circulacao-para-caminhoes-pesados-nas-vias-do-centro/"],
  ["paulino-neves", "Paulino Neves", "MA", "2108058", "MA-315, entre Barreirinhas e Paulino Neves: caminhão com mais de 2 eixos proibido, conforme placa na entrada", "Polícia Militar Rodoviária do Maranhão", "Notícia da PM; falta confirmar se continua igual", "14/12/2021", "https://pm.ssp.ma.gov.br/2021/12/batalhao-de-policia-militar-rodoviaria-realiza-operacoes-em-paulino-neves-e-codo/"],
  ["codo", "Codó", "MA", "2103307", "MA-026: veículo pesado com mais de 2 eixos proibido", "Polícia Militar Rodoviária do Maranhão", "Decreto nº 35.919/2020, citado pela PM; texto não encontrado", "12/2021", "https://pm.ssp.ma.gov.br/2021/12/em-codo-na-ma-026-a-presenca-do-bprv-e-garantia-de-rodovia-segura/"],
  ["ponta-pora", "Ponta Porã", "MS", "5006606", "R. Antônio João, entre a R. Guia Lopes e a R. Baltazar Saldanha: caminhão proibido das 6h às 18h, todos os dias", "Prefeitura de Ponta Porã", "Notícia da Prefeitura; falta a data de início", "30/10/2025", "https://pontapora.ms.gov.br/v2/trafego-de-caminhoes-sera-proibido-na-rua-antonio-joao/"],
  ["porto-murtinho", "Porto Murtinho", "MS", "5006903", "BR-267, km 624,5: pista rompida, com pare e siga e desvio no local. Confirme o limite de peso antes de ir", "Governo de Mato Grosso do Sul", "Boletim de rodovias de 26/12/2026; situação muda dia a dia", "26/12/2026", "https://alertas.mapas.ms.gov.br/"]
];
// Lote 6 (26/12/2026): pontes, serras e estradas da BA, SC, PR e RS
// Rota do Sol: horários mudam na alta (1/12 a 31/3) e na baixa temporada, mais feriados; vira lista de janelas até o fim de 2027
const ROTA_SOL = trecho => {
  const j = [], dia = t => new Date(t).toISOString().slice(0, 10), H = [["2026-12-31 14:00", "2027-01-02 00:00"], ["2027-02-05 00:00", "2027-02-10 10:00"], ["2027-03-25 00:00", "2027-03-29 10:00"], ["2027-09-19 14:00", "2027-09-21 00:00"], ["2027-11-14 14:00", "2027-11-16 00:00"]];
  for (const f of ["2027-04-21", "2027-05-01", "2027-05-27", "2027-09-07", "2027-10-12", "2027-11-02", "2027-12-25"]) H.push([f + " 00:00", dia(Date.parse(f) + 864e5) + " 00:00"]);
  for (let t = Date.UTC(2026, 11, 26); t <= Date.UTC(2027, 11, 31); t += 864e5) {
    const d = dia(t), s = new Date(t).getUTCDay(), m = +d.slice(5, 7), alta = m === 12 || m <= 3, p = (a, b) => j.push([d + " " + a, d + " " + b]);
    if (alta) {
      if (s === 1 && trecho > 1) p("07:00", "10:00");
      if (s === 5 || s === 0) p("14:00", "22:00");
      if (s === 6) p("07:00", "12:00");
      if (trecho === 3 && s >= 1 && s <= 4) j.push([d + " 18:00", dia(t + 864e5) + " 07:00"]);
    } else if (s === 0 || (s === 5 && trecho > 1)) p("14:00", "22:00");
    else if (s === 5) p("16:00", "19:00");
  }
  return H.concat(j);
};
const RS_LIVRE = { peso: 23, comprimento: 15, eixos: 3 }, RS_MAX = { peso: 57, comprimento: 19.8, eixos: 7 };
NOVAS.push(
  { id: "rod-jequitinhonha", novo: ROD5("BR-101 (BA) – ponte do Rio Jequitinhonha", "BA"), conferido: DIA2,
    fonte: { orgao: "DNIT", doc: "Alerta de restrição da ponte, km 661", data: "13/04/2026", link: "https://www.gov.br/dnit/pt-br/central-de-conteudos/noticias-alerta-de-servicos/dnit-alerta-para-restricao-de-veiculos-pesados-na-ponte-sobre-o-rio-jequitinhonha-na-br-101-ba-a-partir-desta-terca-14" },
    veiculos: "Proibido para caminhão e carreta de qualquer tamanho, até a ponte nova ficar pronta. Desvio oficial: BR-116 ou desvio da Veracel (BA-274, BA-982, BA-658, BA-275 e BA-687).",
    regra: { id: "ponte", nome: "BR-101, km 661 – ponte do Rio Jequitinhonha (Itapebi)", curto: "Ponte do Rio Jequitinhonha (BR-101)", tipo: "via", hora: "Todos os dias, o dia todo", horarios: SEMPRE, vucLivre: false, semRuaLateral: true }, vias: "br101-jequitinhonha-vias" },
  { id: "rod-corvo-branco", novo: ROD5("SC-370 (SC) – Serra do Corvo Branco", "SC"), conferido: DIA2,
    fonte: { orgao: "Polícia Militar Rodoviária de Santa Catarina", doc: "Aviso de restrição permanente", data: "22/12/2026", link: "https://www.pm.sc.gov.br/rodoviaria/noticias/veiculos-com-mais-de-10-metros-ou-pbt-superior-a-16-toneladas-estao-proibidos-de-transitar-pela-serra-do-corvo-branco" },
    veiculos: "Proibido acima de 10 m de comprimento, 4 m de altura ou 16 t de peso bruto total. O app desvia pelo comprimento e pelo peso; confira a altura. Com neblina ou chuva forte a serra pode fechar.",
    regra: { id: "serra", nome: "SC-370, Serra do Corvo Branco (Grão-Pará–Urubici)", curto: "Serra do Corvo Branco (SC-370)", tipo: "via", hora: "Acima de 10 m ou 16 t: sempre", horarios: SEMPRE, livreAte: { peso: 16, comprimento: 10 }, semRuaLateral: true }, vias: "sc370-corvo-branco-vias" },
  { id: "rod-rio-do-rastro", novo: ROD5("SC-390 (SC) – Serra do Rio do Rastro", "SC"), conferido: DIA2,
    fonte: { orgao: "Polícia Militar Rodoviária de Santa Catarina", doc: "Aviso com os limites da serra", data: "05/09/2025", link: "https://www.pm.sc.gov.br/noticias/caminhoes-com-dimensoes-superiores-aos-limites-da-via-sao-flagrados-tentando-cruzar-a-serra-do-rio-do-rastro" },
    veiculos: "Só passa caminhão com até 14 m de comprimento, 2,60 m de largura e 23 t de peso bruto total. Sábado, domingo e feriado, das 8h às 18h, o limite cai para 10 t.",
    regras: [
      { id: "serra", nome: "SC-390, Serra do Rio do Rastro (Lauro Müller–Bom Jardim da Serra)", curto: "Serra do Rio do Rastro (SC-390)", tipo: "via", hora: "Acima de 23 t, 14 m ou 2,60 m de largura: sempre", horarios: SEMPRE, livreAte: { peso: 23, comprimento: 14, largura: 2.6 }, semRuaLateral: true, vias: "sc390-rio-do-rastro-vias" },
      { id: "fds", nome: "SC-390, Serra do Rio do Rastro, fim de semana e feriado", curto: "Serra do Rio do Rastro, fim de semana (SC-390)", tipo: "via", hora: "Acima de 10 t: sáb, dom e feriado 8h–18h", horarios: [{ dias: [0, 6], de: 8, ate: 18 }, { feriado: true, de: 8, ate: 18 }], livreAte: { peso: 10 }, semRuaLateral: true, vias: "sc390-rio-do-rastro-vias" }
    ] },
  { id: "rod-graciosa", novo: ROD5("PR-410 (PR) – Estrada da Graciosa", "PR"), conferido: DIA2,
    fonte: { orgao: "DER-PR", doc: "Portaria nº 075/2023", data: "24/03/2023", link: "https://www.legislacao.pr.gov.br/legislacao/pesquisarAto.do?action=exibir&codAto=289060" },
    veiculos: "Do km 3 ao km 19,2 só passam carros de passeio, vans e ônibus pequenos. Caminhão deve usar a BR-277.",
    regra: { id: "serra", nome: "PR-410, Estrada da Graciosa, km 3 ao 19,2", curto: "Estrada da Graciosa (PR-410)", tipo: "via", hora: "Todos os dias, o dia todo", horarios: SEMPRE, vucLivre: false, semRuaLateral: true }, vias: "pr410-graciosa-vias" },
  // Sem semRuaLateral: a BR-101 corre colada nela e o app a trataria como fuga por rua do lado
  { id: "rod-estrada-do-mar", novo: ROD5("ERS-389 (RS) – Estrada do Mar", "RS"), conferido: DIA2,
    fonte: { orgao: "DAER-RS", doc: "Decisão Normativa nº 152/2023", data: "18/04/2023", link: "https://www.daer.rs.gov.br/upload/arquivos/202305/16091724-dn-152-2023-estrada-do-mar-doe.pdf" },
    veiculos: "Livre até 12 t de peso bruto total. De 12 a 23 t, até 3 eixos e 16 m, só com autorização do DAER e em dias e horários certos. Acima disso, proibido. Use a BR-101.",
    regra: { id: "mar", nome: "ERS-389, Estrada do Mar (Osório–Torres)", curto: "Estrada do Mar (ERS-389)", tipo: "via", hora: "Acima de 12 t: sempre, salvo com autorização do DAER", horarios: SEMPRE, livreAte: { peso: 12 } }, vias: "rs389-vias" },
  { id: "rod-rota-do-sol", novo: { ...ROD5("Rota do Sol (RSC-453 e ERS-486)", "RS"), fimVigencia: "2027-12-31" }, conferido: DIA2,
    fonte: { orgao: "DAER-RS", doc: "Decisão Normativa nº 135/2021", data: "2021", link: "https://www.daer.rs.gov.br/upload/arquivos/202108/18172748-dn-135-21-rota-do-sol-alta-e-baixa-temporadas.pdf" },
    veiculos: "Livre até 23 t, 3 eixos e 15 m. Acima disso há horários proibidos, que mudam no verão (1/12 a 31/3), e não pode em feriado. Da BR-116 à BR-101, acima de 57 t, 19,80 m ou 7 eixos é sempre proibido.",
    regras: [
      { id: "t1", nome: "Rota do Sol – Caxias do Sul (ERS-122 à BR-116)", curto: "Rota do Sol, Caxias do Sul", tipo: "via", hora: "Verão: sex e dom 14h–22h, sáb 7h–12h · resto do ano: sex 16h–19h, dom 14h–22h", horarios: [], janelas: ROTA_SOL(1), livreAte: RS_LIVRE, semRuaLateral: true, vias: "rota-sol-1-vias" },
      { id: "t2", nome: "Rota do Sol – BR-116 ao acesso a Cambará do Sul", curto: "Rota do Sol, BR-116 a Cambará", tipo: "via", hora: "Verão: seg 7h–10h, sex e dom 14h–22h, sáb 7h–12h · resto do ano: sex e dom 14h–22h", horarios: [], janelas: ROTA_SOL(2), livreAte: RS_LIVRE, semRuaLateral: true, vias: "rota-sol-2-vias" },
      { id: "t3", nome: "Rota do Sol – Cambará do Sul a Terra de Areia", curto: "Rota do Sol, serra", tipo: "via", hora: "Verão: seg a qui 18h–7h, seg 7h–10h, sex e dom 14h–22h, sáb 7h–12h · resto do ano: sex e dom 14h–22h", horarios: [], janelas: ROTA_SOL(3), livreAte: RS_LIVRE, semRuaLateral: true, vias: "rota-sol-3-vias" },
      { id: "g2", nome: "Rota do Sol – BR-116 a Cambará, acima de 57 t", curto: "Rota do Sol, acima de 57 t", tipo: "via", hora: "Acima de 57 t, 19,80 m ou 7 eixos: sempre", horarios: SEMPRE, livreAte: RS_MAX, semRuaLateral: true, vias: "rota-sol-2-vias" },
      { id: "g3", nome: "Rota do Sol – serra, acima de 57 t", curto: "Rota do Sol, serra, acima de 57 t", tipo: "via", hora: "Acima de 57 t, 19,80 m ou 7 eixos: sempre", horarios: SEMPRE, livreAte: RS_MAX, semRuaLateral: true, vias: "rota-sol-3-vias" }
    ] }
);
// Lote 7 (26/12/2026): cidades de PE, BA, ES e MG, mais avisos amarelos
const L7 = (nome, uf, ibge) => ({ nome, uf, ibge, grupo: "Lote 7 – PE, BA, ES, MG, RJ, SC e RS", rodada: 7 });
NOVAS.push(
  { id: "caruaru", novo: L7("Caruaru", "PE", "2604106"), conferido: DIA2,
    fonte: { orgao: "Prefeitura de Caruaru", doc: "Lei nº 3.816/1997, alterada pela Lei nº 5.124/2011, art. 2º", data: "01/08/2011", link: "https://sapl.caruaru.pe.leg.br/media/sapl/public/normajuridica/2011/4584/lei_5.124_de_agosto_de_2011_-_alteracao_disciplina_trafego_de_autocargas.pdf" },
    avisoCidade: "Caruaru: a lei também proíbe a Rua do Norte, a Rua Oscar Mariano, a Praça Coronel João Guilherme e a Praça do Governo, que não achei no mapa. Siga as placas.",
    veiculos: "Caminhão acima de 5 t de peso bruto total não circula em 26 ruas do Centro, das 7h às 19h. Em outras ruas do Centro, como a Djalma Dutra e a Av. Rui Barbosa, ele passa, mas não pode carregar nem descarregar nesse horário. A lei não fala em feriado.",
    regra: { id: "centro", nome: "Caruaru – ruas do Centro (Lei 5.124/2011)", curto: "Centro de Caruaru", tipo: "via", hora: "Acima de 5 t: todos os dias 7h–19h", horarios: [{ dias: TODOS, de: 7, ate: 19 }], livreAte: { peso: 5 } }, vias: "caruaru-vias" },
  { id: "vitoria-da-conquista", novo: L7("Vitória da Conquista", "BA", "2933307"), conferido: DIA2,
    fonte: { orgao: "Câmara Municipal de Vitória da Conquista", doc: "Lei nº 872/1997, art. 2º", data: "30/06/1997", link: "https://sapl.vitoriadaconquista.ba.leg.br/media/sapl/public/normajuridica/1997/1670/leis_1997_872.pdf" },
    avisoCidade: "Vitória da Conquista: a lei também proíbe a Praça da Bandeira, que não achei no mapa. Siga as placas.",
    veiculos: "Veículo pesado acima de 10 t não passa em 22 ruas e praças do Centro. No Centro também há horário para carga e descarga acima de 5 t (Lei nº 1.969/2013). A lei não fala em feriado.",
    regra: { id: "centro", nome: "Vitória da Conquista – ruas do Centro (Lei 872/1997)", curto: "Centro de Vitória da Conquista", tipo: "via", hora: "Acima de 10 t: seg a sex 8h–19h · sáb 8h–13h", horarios: [{ dias: SEG_SEX, de: 8, ate: 19 }, { dias: SAB, de: 8, ate: 13 }], livreAte: { peso: 10 } }, vias: "vitoria-da-conquista-vias" },
  // A placa oficial do anexo diz 16h, o texto do decreto diz 16h30: vale o horário da placa
  { id: "cachoeiro", novo: L7("Cachoeiro de Itapemirim", "ES", "3201209"), conferido: DIA2,
    fonte: { orgao: "Prefeitura de Cachoeiro de Itapemirim", doc: "Decreto nº 34.592/2024", data: "04/10/2024", link: "https://diario.cachoeiro.es.gov.br/uploads/dio/2/2024/d34592-1728072600.pdf" },
    veiculos: "Vale para caminhão vazio também, em 10 avenidas e ruas. Domingo e feriado livres. Não entram: guincho, coleta de lixo, luz, água, gás, transporte de valores, caminhão que atende indústria da área urbana e quem tem autorização da Prefeitura.",
    regras: [
      { id: "p16", nome: "Cachoeiro – vias do Decreto 34.592/2024, acima de 16 t", curto: "Vias de Cachoeiro, acima de 16 t", tipo: "via", hora: "Acima de 16 t: seg a sex 6h–8h30, 11h–13h30 e 16h–19h · sáb 8h–14h", horarios: [{ dias: SEG_SEX, de: 6, ate: 8.5 }, { dias: SEG_SEX, de: 11, ate: 13.5 }, { dias: SEG_SEX, de: 16, ate: 19 }, { dias: SAB, de: 8, ate: 14 }], feriadoLivre: true, livreAte: { peso: 16 }, vias: "cachoeiro-vias" },
      { id: "p23", nome: "Cachoeiro – vias do Decreto 34.592/2024, acima de 23 t", curto: "Vias de Cachoeiro, acima de 23 t", tipo: "via", hora: "Acima de 23 t: seg a sex 6h–20h · sáb 6h–14h", horarios: [{ dias: SEG_SEX, de: 6, ate: 20 }, { dias: SAB, de: 6, ate: 14 }], feriadoLivre: true, livreAte: { peso: 23 }, vias: "cachoeiro-vias" },
      { id: "art", nome: "Cachoeiro – vias do Decreto 34.592/2024, carretas", curto: "Vias de Cachoeiro, carretas", tipo: "via", hora: "Carretas e articulados: seg a sex 6h–20h · sáb 6h–14h", horarios: [{ dias: SEG_SEX, de: 6, ate: 20 }, { dias: SAB, de: 6, ate: 14 }], feriadoLivre: true, soArticulado: true, vias: "cachoeiro-vias" }
    ] },
  { id: "araxa", novo: L7("Araxá", "MG", "3104007"), conferido: DIA2,
    fonte: { orgao: "Câmara Municipal de Araxá", doc: "Lei nº 7.334/2019", data: "24/04/2019", link: "http://sapl.araxa.mg.leg.br/media/sapl/public/normajuridica/2019/8184/lei_7.334.doc" },
    veiculos: "A lei fala na capacidade de carga (acima de 8 t); o app usa o peso que você cadastrou. Feriado livre. Não entram: obras públicas, guincho de emergência, serviço de urgência e quem tem autorização da ASTRAN.",
    regras: [
      { id: "centro", nome: "Araxá – Zona de Restrição do Centro", curto: "Centro de Araxá", tipo: "area", hora: "Acima de 8 t: seg a sex 8h–18h · sáb 8h–14h", horarios: [{ dias: SEG_SEX, de: 8, ate: 18 }, { dias: SAB, de: 8, ate: 14 }], feriadoLivre: true, livreAte: { peso: 8 }, area: "araxa-centro" },
      { id: "vias", nome: "Araxá – avenidas Senador Montandon, Imbiara, João Sena, Cap. Belarmino e R. Belo Horizonte", curto: "Avenidas de Araxá", tipo: "via", hora: "Acima de 8 t: seg a sex 8h–18h · sáb 8h–14h", horarios: [{ dias: SEG_SEX, de: 8, ate: 18 }, { dias: SAB, de: 8, ate: 14 }], feriadoLivre: true, livreAte: { peso: 8 }, vias: "araxa-vias" }
    ] },
  { id: "santa-luzia", novo: L7("Santa Luzia", "MG", "3157807"), conferido: DIA2,
    fonte: { orgao: "Prefeitura de Santa Luzia", doc: "Decreto nº 4.056/2022, alterado pelo Decreto nº 4.412/2024", data: "01/10/2024", link: "https://www.santaluzia.mg.gov.br/wp-content/uploads/2022/09/4.056-Dispoe-sobre-a-organizacao-promocao-controle.pdf" },
    avisoCidade: "Santa Luzia: o decreto também proíbe a Rua João Santana, no Centro Histórico, que não achei no mapa. Siga as placas.",
    veiculos: "Acima de 6,5 m de comprimento ou 5,5 t de peso bruto total não passa nem estaciona nas ruas do Centro Histórico. Não entram: água, luz, esgoto, gás, guincho, transporte de valores, lixo e quem tem autorização da Prefeitura (AEVP).",
    regra: { id: "centro", nome: "Santa Luzia – Centro Histórico", curto: "Centro Histórico (Santa Luzia)", tipo: "via", hora: "Acima de 6,5 m ou 5,5 t: sempre", horarios: SEMPRE, livreAte: { peso: 5.5, comprimento: 6.5 } }, vias: "santa-luzia-vias" }
);
const AMARELAS7 = [
  ["coronel-fabriciano", "Coronel Fabriciano", "MG", "3119401", "acima de 23 t ou com mais de 3 eixos: proibido das 7h às 22h, todos os dias, em todo o Centro e nas avenidas Brasília, JK, Rubens Siqueira Maia e R. Antônio Mascarenhas, do Amaro Lanari até a ponte nova para Timóteo", "Prefeitura de Coronel Fabriciano", "Decreto nº 8.472/2023, em notícia da Prefeitura; falta o mapa do Centro", "26/01/2024", "https://www.fabriciano.mg.gov.br/materia/prefeitura-de-fabriciano-restringe-transito-de-caminhoes-pesados-na-area-urbana"],
  ["santa-maria", "Santa Maria", "RS", "4316907", "Centro: acima de 7,5 t e 9 m proibido em dia útil das 8h às 20h e sábado das 8h às 14h", "Prefeitura de Santa Maria", "Decreto Executivo nº 082/2014; falta o anexo com as ruas", "30/07/2014", "https://www.santamaria.rs.gov.br/arquivos/baixar-arquivo/noticias/D07-721.pdf"],
  ["navegantes", "Navegantes", "SC", "4211306", "carreta de contêiner só pode rodar na rota oficial: Via Portuária e 15 ruas ligadas ao porto. Também não pode estacionar na rua", "Prefeitura de Navegantes", "Decreto nº 618/2025, em notícia da Prefeitura", "04/03/2026", "https://navegantes.sc.gov.br/2026/03/04/caminhoes-que-transportam-conteineres-terao-vias-especificas-para-circular-em-navegantes/"],
  ["jequie", "Jequié", "BA", "2918001", "caminhão com mais de 6,50 m só pode circular na cidade das 19h às 7h, de segunda a sexta, e das 14h às 22h no sábado", "Prefeitura de Jequié", "Lei nº 2.305/2023; vale para todas as ruas, sem dizer como fica a BR-116", "21/06/2023", "https://sapl.jequie.ba.leg.br/media/sapl/public/normajuridica/2023/1299/lei_no_2.305-2023.pdf"],
  ["barra-mansa", "Barra Mansa", "RJ", "3300407", "Distrito de Nossa Senhora do Amparo: proibido com carga de 14,5 t ou mais", "Câmara Municipal de Barra Mansa", "Lei nº 4.580/2016; não traz a lista de ruas", "23/08/2016", "http://sapl.barramansa.rj.leg.br/media/sapl/public/normajuridica/2016/1984/lei-4580-16.pdf"],
  ["guarapari", "Guarapari", "ES", "3202405", "Rodovia do Sol (ES-060), do km 33 ao km 39 (Village do Sol a Setiba): proibido acima de 23 t. Vale também na ES-477 até a ES-388. Use a BR-101 ou a ES-388", "Governo do Espírito Santo", "Notícia do Governo; falta o ato publicado no Diário Oficial", "01/2024", "https://www.es.gov.br/Noticia/governo-regulamenta-trafego-de-caminhoes-na-rodovia-do-sol"],
  // TIRAR depois de 3/1/2027
  ["balneario-camboriu", "Balneário Camboriú", "SC", "4202008", "até 3/1/2027, caminhão de concreto e de material de construção não pode circular na região central", "Prefeitura de Balneário Camboriú", "Decreto nº 13.779/2026, em notícia da Prefeitura", "08/12/2026", "https://www.bc.sc.gov.br/noticia/45183"]
];
const txt = fs.readFileSync(ARQ, "utf8"), corte = txt.indexOf("window.RESTRICOES_CIDADES");
const d = JSON.parse(txt.slice(txt.indexOf("=", corte) + 1).trim().replace(/;\s*$/, "")), resumo = JSON.parse(fs.readFileSync(RES, "utf8"));
// Cria (uma vez só) a cidade ou rodovia nova nos dois arquivos
function criar(id, novo) {
  for (const [l, extra] of [[d, { regras: [] }], [resumo, {}]]) { const c = l.cidades.find(c => c.id === id); if (c) Object.assign(c, novo); else l.cidades.push({ id, ...novo, ...extra }); }
}
for (const n of NOVAS) {
  if (n.novo) criar(n.id, n.novo);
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
for (const [id, nome, uf, ibge, detalhe, orgao, doc, data, link] of [...AMARELAS4, ...AMARELAS5, ...AMARELAS7]) {
  criar(id, AMARELAS7.some(a => a[0] === id) ? L7(nome, uf, ibge) : AMARELAS5.some(a => a[0] === id) ? L5(nome, uf, ibge) : L4(nome, uf, ibge));
  for (const l of [d, resumo]) Object.assign(l.cidades.find(c => c.id === id), { status: "a_confirmar", conferido: DIA2, detalhe, fonte: { orgao, doc, data, link } });
}
// Contornos do IBGE que faltavam (cidades que estavam "sem restrição")
for (const [cidade, geometry] of Object.entries({ ...ler("limites-ibge-sp2"), ...ler("limites-ibge-lote4"), ...ler("limites-ibge-lote5") })) {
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
