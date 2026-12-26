// Cidades que eram "a confirmar" e passaram a CONFIRMADAS depois da leitura do texto oficial (25/12/2026).
// Troca só estas cidades em restricoes-cidades.js e cidades-resumo.json; todo o resto fica igual. Pode rodar quantas vezes quiser
// (o montar-rodada2.mjs chama este arquivo no fim, para não perder estas cidades quando remontar).
// Traçado: ferramentas/desenhos/*-vias.json (OpenStreetMap, ODbL). "mao": 1 = a proibição vale só no sentido em que a linha foi desenhada.
import fs from "fs";
import { fileURLToPath } from "node:url";
const RAIZ = fileURLToPath(new URL("..", import.meta.url));
const ler = a => JSON.parse(fs.readFileSync(new URL("desenhos/" + a + ".json", import.meta.url), "utf8"));
const TODOS = [0, 1, 2, 3, 4, 5, 6], SEG_SEX = [1, 2, 3, 4, 5], SAB = [6], DIA = "2026-12-25", DIA2 = "2026-12-26", VERSAO = "2026-12-26-r11";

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
  ["macaiba", "Macaíba", "RN", "2407104", "Centro: caminhão com 3 eixos ou mais não pode circular de segunda a sábado, das 6h às 20h", "Prefeitura de Macaíba", "Decreto nº 2.286/2026 (Lei nº 2.550/2025), em notícia da Prefeitura; falta a lista de ruas", "20/05/2026", "https://macaiba.rn.gov.br/transito-de-macaiba-restringe-circulacao-para-caminhoes-pesados-nas-vias-do-centro/"],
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
// Pontos por onde passa o desvio, usados pelo app quando a TomTom não acha saída sozinha: [lat, lon]
const POR_BR101 = [{ por: [-28.00032, -48.69256] }], POR_CHAPADA = [{ ate: 48, por: [-15.184, -55.814] }];
const RS_LIVRE = { peso: 23, comprimento: 15, eixos: 3 }, RS_MAX = { peso: 57, comprimento: 19.8, eixos: 7 };
NOVAS.push(
  { id: "rod-jequitinhonha", novo: ROD5("BR-101 (BA) – ponte do Rio Jequitinhonha", "BA"), conferido: DIA2,
    fonte: { orgao: "DNIT", doc: "Alerta de restrição da ponte, km 661", data: "13/04/2026", link: "https://www.gov.br/dnit/pt-br/central-de-conteudos/noticias-alerta-de-servicos/dnit-alerta-para-restricao-de-veiculos-pesados-na-ponte-sobre-o-rio-jequitinhonha-na-br-101-ba-a-partir-desta-terca-14" },
    veiculos: "Proibido para caminhão e carreta de qualquer tamanho, até a ponte nova ficar pronta. Desvio oficial: BR-116 ou desvio da Veracel (BA-274, BA-982, BA-658, BA-275 e BA-687).",
    regra: { id: "ponte", nome: "BR-101, km 661 – ponte do Rio Jequitinhonha (Itapebi)", curto: "Ponte do Rio Jequitinhonha (BR-101)", tipo: "via", hora: "Todos os dias, o dia todo", horarios: SEMPRE, vucLivre: false, semRuaLateral: true }, vias: "br101-jequitinhonha-vias" },
  { id: "rod-corvo-branco", novo: ROD5("SC-370 (SC) – Serra do Corvo Branco", "SC"), conferido: DIA2,
    fonte: { orgao: "Polícia Militar Rodoviária de Santa Catarina", doc: "Aviso de restrição permanente", data: "22/12/2026", link: "https://www.pm.sc.gov.br/rodoviaria/noticias/veiculos-com-mais-de-10-metros-ou-pbt-superior-a-16-toneladas-estao-proibidos-de-transitar-pela-serra-do-corvo-branco" },
    veiculos: "Proibido acima de 10 m de comprimento, 4 m de altura ou 16 t de peso bruto total. O app desvia pelo comprimento e pelo peso; confira a altura. Com neblina ou chuva forte a serra pode fechar.",
    regra: { id: "serra", nome: "SC-370, Serra do Corvo Branco (Grão-Pará–Urubici)", curto: "Serra do Corvo Branco (SC-370)", tipo: "via", hora: "Acima de 10 m ou 16 t: sempre", horarios: SEMPRE, livreAte: { peso: 16, comprimento: 10 }, desvios: POR_BR101, semRuaLateral: true }, vias: "sc370-corvo-branco-vias" },
  { id: "rod-rio-do-rastro", novo: ROD5("SC-390 (SC) – Serra do Rio do Rastro", "SC"), conferido: DIA2,
    fonte: { orgao: "Polícia Militar Rodoviária de Santa Catarina", doc: "Aviso com os limites da serra", data: "05/09/2025", link: "https://www.pm.sc.gov.br/noticias/caminhoes-com-dimensoes-superiores-aos-limites-da-via-sao-flagrados-tentando-cruzar-a-serra-do-rio-do-rastro" },
    veiculos: "Só passa caminhão com até 14 m de comprimento, 2,60 m de largura e 23 t de peso bruto total. Sábado, domingo e feriado, das 8h às 18h, o limite cai para 10 t.",
    regras: [
      { id: "serra", nome: "SC-390, Serra do Rio do Rastro (Lauro Müller–Bom Jardim da Serra)", curto: "Serra do Rio do Rastro (SC-390)", tipo: "via", hora: "Acima de 23 t, 14 m ou 2,60 m de largura: sempre", horarios: SEMPRE, livreAte: { peso: 23, comprimento: 14, largura: 2.6 }, desvios: POR_BR101, semRuaLateral: true, vias: "sc390-rio-do-rastro-vias" },
      { id: "fds", nome: "SC-390, Serra do Rio do Rastro, fim de semana e feriado", curto: "Serra do Rio do Rastro, fim de semana (SC-390)", tipo: "via", hora: "Acima de 10 t: sáb, dom e feriado 8h–18h", horarios: [{ dias: [0, 6], de: 8, ate: 18 }, { feriado: true, de: 8, ate: 18 }], livreAte: { peso: 10 }, desvios: POR_BR101, semRuaLateral: true, vias: "sc390-rio-do-rastro-vias" }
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
// Centro-Oeste (26/12/2026): MT-251. Regra "por tempo indeterminado"; em 22/10/2026 a Sinfra relançou a licitação do túnel, então o Portão do Inferno segue restrito
NOVAS.push(
  { id: "chapada-dos-guimaraes", novo: { ...L7("Chapada dos Guimarães", "MT", "5103007"), grupo: "Centro-Oeste" }, conferido: DIA2,
    fonte: { orgao: "SINFRA-MT", doc: "Portaria nº 058/2024, alterada pela Portaria nº 41/2025", data: "02/07/2025", link: "https://www.legisweb.com.br/legislacao/?id=470403" },
    veiculos: "No Portão do Inferno só passa veículo de até 3.850 kg de peso bruto total, sem reboque. No resto da serra, até 14 m, 29 t e 4 eixos. Desvios: até 48 t, pela MT-246 (Água Fria) e MT-351, que pode fechar em dia de chuva; acima disso, por Campo Verde (BR-163/070 e MT-140). Do trevo da MT-020 ao mirante, por Chapada, passa até 48 t.",
    regras: [
      { id: "portao", nome: "MT-251, km 42,5 ao 52 – Portão do Inferno (Salgadeira–Buriti)", curto: "Portão do Inferno (MT-251)", tipo: "via", hora: "Acima de 3.850 kg: sempre", horarios: SEMPRE, livreAte: { peso: 3.85 }, desvios: POR_CHAPADA, semRuaLateral: true, vias: "mt251-portao-inferno-vias" },
      { id: "oeste", nome: "MT-251, km 16,6 ao 42,5 (Trevo do Manso–Salgadeira)", curto: "MT-251, Manso a Salgadeira", tipo: "via", hora: "Acima de 14 m, 29 t ou 4 eixos: sempre", horarios: SEMPRE, livreAte: { peso: 29, comprimento: 14, eixos: 4 }, desvios: POR_CHAPADA, semRuaLateral: true, vias: "mt251-manso-salgadeira-vias" },
      { id: "leste", nome: "MT-251, km 52 ao trevo da MT-020 (Buriti–Chapada)", curto: "MT-251, Buriti a Chapada", tipo: "via", hora: "Acima de 14 m, 29 t ou 4 eixos: sempre", horarios: SEMPRE, livreAte: { peso: 29, comprimento: 14, eixos: 4 }, desvios: POR_CHAPADA, semRuaLateral: true, vias: "mt251-buriti-chapada-vias" }
    ] }
);
// ===== Lote 8 (26/12/2026): fecha a pesquisa de todas as regiões. Textos em pesquisa2-*.md e textos-oficiais/ =====
const L8 = (nome, uf, ibge) => ({ nome, uf, ibge, grupo: "Lote 8 – todas as regiões", rodada: 8 });
const POR_FEIRA = [{ por: [-12.258, -38.98959] }, { por: [-12.25039, -38.93339] }];   // Anel de Contorno, lado oeste e lado leste
const FEIRA_H = [{ dias: [1, 2, 3, 4, 5], de: 7, ate: 19 }, { dias: [6], de: 7, ate: 13 }];
NOVAS.push(
  { id: "rod-terceira-ponte", novo: { nome: "Terceira Ponte (Vitória–Vila Velha)", uf: "ES", tipo: "rodovia", grupo: "Rodovias – outros estados", rodada: 8 }, conferido: DIA2,
    fonte: { orgao: "DER-ES", doc: "Instrução de Serviço nº 021-N/2004 e Lei Estadual nº 9.602/2010", data: "23/12/2010", link: "https://www3.al.es.gov.br/Arquivo/Documents/legislacao/html/LEI96022010.html" },
    veiculos: "Com 3 eixos ou mais, ou acima de 15 t, é proibido sempre. Caminhão de 2 eixos com rodagem dupla: até 10 t, proibido das 6h às 10h e das 16h às 22h; de 10 a 15 t, das 6h às 22h. Produto perigoso é proibido sempre. Desvio oficial: Segunda Ponte, Rodovia Darly Santos e Av. Carlos Lindemberg.",
    regras: [
      { id: "pesado", nome: "Terceira Ponte – 3 eixos ou mais, ou acima de 15 t", curto: "Terceira Ponte (pesado)", tipo: "via", hora: "3 eixos ou mais, ou acima de 15 t: sempre", horarios: SEMPRE, livreAte: { peso: 15, eixos: 2 }, vias: "terceira-ponte-vias" },
      { id: "medio", nome: "Terceira Ponte – acima de 10 t", curto: "Terceira Ponte (acima de 10 t)", tipo: "via", hora: "Acima de 10 t: 6h–22h", horarios: [{ dias: TODOS, de: 6, ate: 22 }], livreAte: { peso: 10 }, vias: "terceira-ponte-vias" },
      { id: "leve", nome: "Terceira Ponte – 2 eixos até 10 t", curto: "Terceira Ponte (2 eixos)", tipo: "via", hora: "2 eixos até 10 t: 6h–10h e 16h–22h", horarios: [{ dias: TODOS, de: 6, ate: 10 }, { dias: TODOS, de: 16, ate: 22 }], livreAte: { peso: 3.5 }, vias: "terceira-ponte-vias" }
    ] },
  { id: "porto-seguro", novo: L8("Porto Seguro", "BA", "2925303"), conferido: DIA2,
    fonte: { orgao: "Prefeitura de Porto Seguro", doc: "Decreto nº 16.578/2024", data: "18/12/2024", link: "https://doem.org.br/ba/portoseguro/diarios/previsualizar/OjeYLzjB" },
    veiculos: "Vale para caminhão e carreta de qualquer tamanho, todos os dias. Balsas do Rio Buranhém: proibido das 8h às 22h. Distrito de Arraial d'Ajuda: das 9h à meia-noite. Distrito de Trancoso: das 10h à meia-noite. Carga e descarga: da meia-noite às 7h em Arraial e às 9h em Trancoso.",
    regras: [
      { id: "balsa", nome: "Balsas do Rio Buranhém (Porto Seguro–Arraial d'Ajuda)", curto: "Balsa de Porto Seguro", tipo: "area", hora: "Caminhão: 8h–22h, todo dia", horarios: [{ dias: TODOS, de: 8, ate: 22 }], vucLivre: false, area: "porto-seguro-balsa" },
      { id: "arraial", nome: "Distrito de Arraial d'Ajuda", curto: "Arraial d'Ajuda", tipo: "area", hora: "Caminhão: 9h–24h, todo dia", horarios: [{ dias: TODOS, de: 9, ate: 24 }], vucLivre: false, area: "porto-seguro-arraial" },
      { id: "trancoso", nome: "Distrito de Trancoso", curto: "Trancoso", tipo: "area", hora: "Caminhão: 10h–24h, todo dia", horarios: [{ dias: TODOS, de: 10, ate: 24 }], vucLivre: false, area: "porto-seguro-trancoso" }
    ] },
  { id: "feira-de-santana", novo: L8("Feira de Santana", "BA", "2910800"), conferido: DIA2,
    fonte: { orgao: "Prefeitura de Feira de Santana – SMT", doc: "Lei nº 3.527/2015, alterada pelas Leis nº 4.257/2024 e 4.359/2025; horários conforme notícia oficial da SMT", data: "20/10/2026", link: "https://diariooficial.feiradesantana.ba.gov.br/atos/legislativo/2MGNJ5FE311220241947.pdf" },
    veiculos: "Veículo com mais de 6,50 m não pode circular no Centro nem nas vias restritas de segunda a sexta das 7h às 19h e sábado das 7h às 13h. Veículo articulado é proibido nesses lugares em qualquer dia e hora. Av. Presidente Dutra, Av. Rio de Janeiro e Av. Nóide Cerqueira aceitam até 7,90 m de comprimento e 2,20 m de largura. Também é proibido estacionar veículo pesado na rua da meia-noite às 6h.",
    regras: [
      { id: "centro", nome: "Centro de Feira de Santana", curto: "Centro (Feira de Santana)", tipo: "area", hora: "Mais de 6,50 m: seg a sex 7h–19h, sáb 7h–13h", horarios: FEIRA_H, livreAte: { comprimento: 6.5 }, desvios: POR_FEIRA, area: "feira-centro" },
      { id: "vias", nome: "Vias restritas de Feira de Santana", curto: "Vias restritas (Feira de Santana)", tipo: "via", hora: "Mais de 6,50 m: seg a sex 7h–19h, sáb 7h–13h", horarios: FEIRA_H, livreAte: { comprimento: 6.5 }, desvios: POR_FEIRA, vias: "feira-vias" },
      { id: "centro_art", nome: "Centro de Feira de Santana – articulado", curto: "Centro (Feira, articulado)", tipo: "area", hora: "Articulado: sempre", horarios: SEMPRE, soArticulado: true, desvios: POR_FEIRA, area: "feira-centro" },
      { id: "vias_art", nome: "Vias restritas de Feira de Santana – articulado", curto: "Vias restritas (Feira, articulado)", tipo: "via", hora: "Articulado: sempre", horarios: SEMPRE, soArticulado: true, desvios: POR_FEIRA, vias: "feira-vias" }
    ] },
  // A ponte tem 19 m; a linha vai uns 45 m além de cada lado porque o app só avisa trecho de 120 m ou mais. Quem não cruza a ponte não é avisado.
  { id: "lages", novo: L8("Lages", "SC", "4209300"), conferido: DIA2,
    fonte: { orgao: "Prefeitura de Lages", doc: "Notícia oficial da Prefeitura (restrição permanente); o número do ato não foi informado", data: "22/07/2026", link: "https://www.lages.sc.gov.br/noticia-descricao/10473/ponte-do-bairro-habitacao-e-liberada-para-trafego-apos-obras-de-recuperacao-com-restricao-permanente-para-veiculos-acima-de-15-toneladas" },
    veiculos: "Ponte do bairro Habitação, na Rua Álvaro Neri dos Santos com a Av. Belisário Ramos: proibida para veículo acima de 15 t, sempre.",
    regra: { id: "ponte", nome: "Ponte do bairro Habitação (Rua Álvaro Neri dos Santos)", curto: "Ponte do Habitação (Lages)", tipo: "via", hora: "Acima de 15 t: sempre", horarios: SEMPRE, livreAte: { peso: 15 } }, vias: "lages-ponte-vias" },
  { id: "pedro-afonso", novo: { nome: "BR-235, ponte Pedro Afonso–Tupirama", uf: "TO", ibge: "1716505", grupo: "Lote 8 – todas as regiões", rodada: 8 }, conferido: DIA2,
    fonte: { orgao: "DNIT", doc: "Notícia oficial do DNIT (tráfego totalmente restrito) e tabela de restrições de dezembro/2026", data: "17/07/2026", link: "https://www.gov.br/dnit/pt-br/assuntos/noticias-periodo-eleitoral/dnit-restringe-totalmente-o-trafego-na-ponte-sobre-o-rio-tocantins-br-235-to" },
    veiculos: "Caminhão não passa na ponte sobre o Rio Tocantins; ela será reconstruída. Desvio oficial: BR-153 até Guaraí, TO-239 até Tupiratins, balsa para Itapiratins, TO-239, BR-010 e TO-010 até Pedro Afonso.",
    regra: { id: "ponte", nome: "BR-235, ponte Pedro Afonso–Tupirama", curto: "Ponte de Pedro Afonso (BR-235)", tipo: "via", hora: "Caminhão: sempre", horarios: SEMPRE, vucLivre: false, semRuaLateral: true }, vias: "br235-pedro-afonso-vias" }
);
const AMARELAS8 = [
  ["boa-vista", "Boa Vista", "RR", "1400100", "nas ruas de comércio, veículo de carga tem horário para circular e descarregar; nas avenidas de maior comércio, só até 6 m de comprimento e 2,20 m de largura", "Prefeitura de Boa Vista", "Lei nº 2.053/2019; não traz a lista de ruas", "25/11/2019", "https://www.normasbrasil.com.br/norma/lei-2053-2019-boa-vista_386666.html"],
  ["rorainopolis", "BR-174, Terra Waimiri-Atroari (Rorainópolis)", "RR", "1400472", "BR-174 entre Roraima e Amazonas: o trecho da Terra Indígena Waimiri-Atroari fecha à noite, por volta das 18h às 6h. Não há outro caminho: programe a passagem para o dia", "Senado Federal", "Requerimentos nº 264 a 266/2026 sobre a restrição na BR-174; ato com o horário atual não encontrado", "2026", "https://www25.senado.leg.br/web/atividade/materias/-/materia/173466"],
  ["paranagua", "Paranaguá", "PR", "4118204", "Centro Histórico: proibido acima de 6 t; em bairros e conjuntos habitacionais, acima de 12 t. Siga pela BR-277, Av. Bento Rocha e Av. Ayrton Senna para o porto", "Prefeitura de Paranaguá", "Lei nº 1.913/1995, resumida no Plano de Mobilidade; falta a lista de ruas", "2023", "https://www.paranagua.pr.gov.br/imgbank2/file/semur/pmtc/Produto%203.2%20%E2%80%93%20Propostas%20V4.pdf"],
  ["passo-fundo", "Passo Fundo", "RS", "4314100", "Av. Brasil e outros pontos do Centro: proibido caminhão com carga acima de 7 t", "Prefeitura de Passo Fundo", "Decreto nº 78/2021, em notícia da Prefeitura; faltam ruas e horários", "21/06/2021", "https://www.pmpf.rs.gov.br/secretaria-de-seguranca-publica/2021/06/21/circulacao-de-caminhoes-no-centro-e-restringida-14921/"],
  ["joinville", "Joinville", "SC", "4209102", "perímetro central: proibido veículo com capacidade de carga acima de 5 t", "Prefeitura de Joinville", "Joinville Cidade em Dados 2016; faltam ruas, horários e confirmar se ainda vale", "2016", "https://www.joinville.sc.gov.br/wp-content/uploads/2016/01/Joinville-Cidade-em-Dados-2016.pdf"],
  // CONFERIR toda semana: pontes temporárias
  ["tubarao", "Tubarão", "SC", "4218707", "pontes com restrição a veículo pesado: a da divisa com Treze de Maio (São Cristóvão) e a da Praia Redonda (R. Andrino Sales Borges)", "Prefeitura de Tubarão", "Notícias da Prefeitura; restrição temporária, sem prazo", "12/2026", "https://tubarao.sc.gov.br/ponte-que-divide-tubarao-e-treze-de-maio-e-parcialmente-interditada/"],
  ["teofilo-otoni", "Teófilo Otoni", "MG", "3168606", "Centro (Av. Getúlio Vargas, R. Epaminondas Otoni, Praça Tiradentes e outras 16 vias): caminhão acima de 7 t e carreta, seg a sex 6h–20h e sáb 8h–14h", "Prefeitura de Teófilo Otoni", "Lei nº 7.942/2026; falta o decreto que regulamenta", "11/02/2026", "https://sapl.teofilootoni.mg.leg.br/media/sapl/public/normajuridica/2026/9725/lei_7942.pdf"],
  ["pocos-de-caldas", "Poços de Caldas", "MG", "3151800", "Área de Restrição do Centro: acima de 7 t, proibido das 8h31 às 19h59 sem autorização", "Prefeitura de Poços de Caldas", "Ofício nº 598/2021 e Decretos nº 8.984/2007, 9.186/2008 e 10.501/2012; faltam os dias da semana", "2021", "https://siave.pocosdecaldas.mg.leg.br/arquivo?Id=135292"],
  ["nova-lima", "Nova Lima", "MG", "3144805", "MG-030, trecho da cidade: veículo de 25 t ou mais só passa em alguns horários e com cadastro na Prefeitura; o Centro também tem regra própria", "Prefeitura de Nova Lima", "Lei nº 2.815/2020, na página de autorização da Prefeitura; faltam os quilômetros e os dias", "29/12/2020", "https://www.novalima.mg.gov.br/inicio/portal-servicos/servico/autorizacao_especial_de_circulacao_na_mg_030_rotineira"],
  ["sao-joao-del-rei", "São João del-Rei", "MG", "3162500", "Centro Histórico: a circulação de veículo pesado é restrita desde 20/11/2022", "Prefeitura de São João del-Rei", "Lei de trânsito de veículos pesados, citada pela Prefeitura; texto não encontrado", "20/11/2022", "https://saojoaodelrei.mg.gov.br/"],
  ["corumba", "Corumbá", "MS", "5003207", "área do Patrimônio Histórico e entorno: caminhão com capacidade acima de 8,5 t não tem circulação livre", "Prefeitura de Corumbá – AGETRAT", "Resolução AGETRAT nº 1/2015; falta o mapa da área", "21/05/2015", "https://do.corumba.ms.gov.br/legislacao/corumba/download/56092"],
  // CONFERIR toda semana: obra prevista até janeiro de 2027
  ["bonito-ms", "Bonito", "MS", "5002209", "MS-345, ponte do Rio Miranda (Águas do Miranda): só até 10 t, um veículo por vez", "Prefeitura de Bonito", "Notícia da Prefeitura; confirmar se a obra já terminou", "23/07/2026", "https://www.bonito.ms.gov.br/2026/07/23/trafego-na-ponte-da-ms-345-sobre-o-rio-miranda-sera-interditado-no-dia-28-de-julho/"],
  // TIRAR depois de 3/1/2027
  ...[["caldas-novas", "Caldas Novas", "5204508"], ["pirenopolis", "Pirenópolis", "5217302"]].map(([id, nome, ibge]) => [id, nome, "GO", ibge, "rodovias estaduais (GO) de pista simples: veículo com mais de 3 eixos não pode rodar em 27/12, 31/12, 1/1 e 3/1/2027, das 7h às 20h", "GOINFRA", "Portaria nº 20/2026", "03/02/2026", "https://goias.gov.br/goinfra/wp-content/uploads/sites/77/2026/08/Portaria_020_2026_PR.pdf"])
];
// ===== Lote 9 (26/12/2026): cidades com mais de 100 mil habitantes que faltavam. Textos em pesquisa3-*.md =====
const L9 = (nome, uf, ibge) => ({ nome, uf, ibge, grupo: "Lote 9 – cidades grandes", rodada: 9 });
NOVAS.push(
  { id: "erechim", novo: L9("Erechim", "RS", "4307005"), conferido: DIA2,
    fonte: { orgao: "Prefeitura de Erechim", doc: "Lei Complementar nº 009/2019, art. 13", data: "08/11/2019", link: "https://pmerechim.rs.gov.br/uploads/paginas/27fb4337860ce1cb185f240159467799.pdf" },
    veiculos: "Av. Maurício Cardoso e Av. Sete de Setembro, inteiras: só caminhão com peso bruto total de até 10 t, em qualquer dia e hora. A mesma regra vale nas ruas da zona UM1, que o app não tem desenhada.",
    avisoCidade: "Erechim: outras ruas do Centro (zona UM1) também só aceitam caminhão de até 10 t (Lei Complementar 009/2019). O app desvia das avenidas Maurício Cardoso e Sete de Setembro, mas não conhece o limite dessa zona: confira a sinalização.",
    regra: { id: "avenidas", nome: "Avenidas Maurício Cardoso e Sete de Setembro (Erechim)", curto: "Avenidas do Centro (Erechim)", tipo: "via", hora: "Acima de 10 t: sempre", horarios: SEMPRE, livreAte: { peso: 10 } }, vias: "erechim-vias" }
);
const PONTE_TORRES = ["ponte do Rio Mampituba, entre Torres (RS) e Passo de Torres (SC): a Justiça proibiu veículo de carga acima de 10 t", "Ministério Público do RS", "Notícia oficial sobre a decisão da Justiça de abril/2024; falta confirmar se ainda vale", "12/11/2024", "https://www.mprs.mp.br/noticias/61228/"];
const AMARELAS9 = [
  ["crato", "Crato", "CE", "2304202", "Centro e outras ruas com placa: proibido caminhão que pesa mais de 4 t vazio (tara)", "Prefeitura do Crato", "Decreto nº 2204001/2014; faltam horários, trechos e confirmar se ainda vale", "24/04/2014", "https://mail.crato.ce.gov.br/site/conteudo/2/2958.pdf"],
  ["senador-canedo", "Senador Canedo", "GO", "5220454", "área urbana: proibido veículo de carga perigosa, limpa-fossa e máquina pesada, salvo carga e descarga; não vale para caminhão comum", "Prefeitura de Senador Canedo", "Lei nº 1.587/2011, art. 116; falta a lista de vias para carga perigosa", "02/09/2011", "https://senadorcanedo.go.gov.br/wp-content/uploads/2025/06/Lei-Ordinaria-municipal-1-587-2011.pdf"],
  ["torres", "Torres", "RS", "4321501", ...PONTE_TORRES],
  ["passo-de-torres", "Passo de Torres", "SC", "4212254", ...PONTE_TORRES]
];
// ===== Lote 10 (26/12/2026) – pente fino: rodovias com limite de peso no PR e na BA, pontes, túnel e leis achadas nas Câmaras =====
const DIA10 = "2026-12-26", L10 = (nome, uf, ibge) => ({ nome, uf, ibge, grupo: "Lote 10 – pente fino", rodada: 10 }), ROD10 = (nome, uf) => ({ nome, uf, tipo: "rodovia", grupo: "Rodovias – outros estados", rodada: 10 });
const DERPR = "https://www.der.pr.gov.br/Pagina/Restricao-de-Trafego", BAHIA = "https://www.ba.gov.br/infraestrutura/12053/aet-autorizacao-especial-de-transito";
const limite = l => (l.comprimento ? "Acima de " + l.peso + " t ou " + String(l.comprimento).replace(".", ",") + " m" : "Acima de " + String(l.peso).replace(".", ",") + " t") + ": sempre";
const via = (id, nome, livreAte, vias) => ({ id, nome, curto: nome, tipo: "via", hora: limite(livreAte), horarios: SEMPRE, livreAte, semRuaLateral: true, vias });
NOVAS.push(
  { id: "rod-der-pr", novo: ROD10("Rodovias do Paraná com limite de peso (DER-PR)", "PR"), conferido: DIA10,
    fonte: { orgao: "DER-PR", doc: "Portarias de restrição em vigor (página Restrição de Tráfego, conferida em 26/12/2026)", data: "", link: DERPR },
    veiculos: "Cada rodovia tem o seu limite de peso bruto total e, em algumas, de comprimento. Portarias do DER-PR: 481/2005, 421/2005, 318/2009, 010, 095, 158 e 319/2010, 284/2011, 299, 356, 518 e 519/2012, 094/2013, 095/2016, 280/2020, 365 e 501/2022 e 451/2026.",
    regras: [
      via("pr476", "PRC-476, Ponte Manoel Ribas (União da Vitória)", { peso: 25 }, "pr476-manoel-ribas-vias"),
      via("pr691", "PR-691, Porto Rico–Porto São José", { peso: 16 }, "pr691-vias"),
      via("pr586", "PR-586, da BR-163 à BR-277", { peso: 25 }, "pr586-vias"),
      via("pr160", "PR-160, Paranagi–PR-323", { peso: 25, comprimento: 14 }, "pr160-vias"),
      via("pr534", "PR-534, Centenário do Sul–Miraselva", { peso: 25 }, "pr534-vias"),
      via("prc466", "PRC-466 e PRC-272, Cruzmaltina–Lidianópolis", { peso: 36 }, "prc466-272-vias"),
      via("pr408", "PR-408, da BR-277 à PR-804 (Morretes)", { peso: 26 }, "pr408-vias"),
      via("pr281", "PR-281, da BR-476 a Mallet", { peso: 45, comprimento: 16 }, "pr281-vias"),
      via("pr433", "PR-433, da PR-427 à BR-476 (Água Azul)", { peso: 45, comprimento: 16 }, "pr433-vias"),
      via("pr092", "PR-092, Rio Branco do Sul–Cerro Azul", { peso: 45, comprimento: 17.5 }, "pr092-vias"),
      via("pr151", "PR-151, de Ribeirão Claro à divisa com SP", { peso: 45, comprimento: 16 }, "pr151-vias"),
      via("pr447", "PR-447, União da Vitória–Cruz Machado", { peso: 45 }, "pr447-vias"),
      via("pr518", "PR-518, da BR-369 à divisa com SP", { peso: 45 }, "pr518-vias"),
      via("pr482", "PR-482, Cidade Gaúcha–Tapira", { peso: 45 }, "pr482-vias"),
      via("pr561", "PR-561, Nova Aliança do Ivaí–Paranavaí", { peso: 45 }, "pr561-vias"),
      via("pr364", "PR-364, da BR-277 a Goioxim", { peso: 45 }, "pr364-vias"),
      via("pr825", "PR-825, da PR-364 a Campina do Simão", { peso: 45 }, "pr825-vias"),
      via("pr680", "PR-680, Maria Helena–Vila Formosa", { peso: 45 }, "pr680-vias"),
      via("camargo", "PR-489, 485 e 182, Porto Camargo–Umuarama", { peso: 45 }, "pr-porto-camargo-vias")
    ] },
  { id: "rod-ba", novo: ROD10("Rodovias da Bahia com limite de peso (SEINFRA)", "BA"), conferido: DIA10,
    fonte: { orgao: "SEINFRA – Governo da Bahia", doc: "Portarias restritivas 142/2015, 135/2017, 024 e 025/2019 e 030/2019 (prazo indeterminado)", data: "2015 a 2019", link: BAHIA },
    veiculos: "Só passa acima do limite quem tem autorização especial. Na BA-099 (Estrada do Coco e Linha Verde), do Rio Joanes à divisa com Sergipe: acima de 24,65 t nunca; acima de 6 t, também não das 19h de sexta às 22h de domingo e nos feriados. No Carnaval e em festas pode haver proibição extra. A BA-130 está marcada até Rui Barbosa.",
    regras: [
      via("ba099", "BA-099, Estrada do Coco e Linha Verde", { peso: 24.65 }, "ba099-vias"),
      { id: "ba099fds", nome: "BA-099, Estrada do Coco e Linha Verde (fim de semana)", curto: "Estrada do Coco/Linha Verde (BA-099)", tipo: "via", hora: "Acima de 6 t: sexta 19h a domingo 22h e feriados",
        horarios: [{ dias: [5], de: 19, ate: 24 }, { dias: SAB, de: 0, ate: 24 }, { dias: [0], de: 0, ate: 22 }, { feriado: true, de: 0, ate: 24 }], livreAte: { peso: 6 }, semRuaLateral: true, vias: "ba099-vias" },
      via("ba130", "BA-130, Capim Grosso–Rui Barbosa", { peso: 23 }, "ba130-vias"),
      via("ba131", "BA-131, Senhor do Bonfim–BR-324", { peso: 29 }, "ba131-vias"),
      via("ba680", "BA-680, da BA-270 à BR-101", { peso: 29 }, "ba680-vias"),
      via("br242", "BR-242, Castro Alves–Sapeaçu", { peso: 29 }, "ba-br242-vias")
    ] },
  { id: "rod-ers030", novo: ROD10("ERS-030 (RS) – Santo Antônio da Patrulha a Osório", "RS"), conferido: DIA10,
    fonte: { orgao: "DAER-RS", doc: "Decisão Normativa nº 59/2007", data: "28/06/2007", link: "https://www.daer.rs.gov.br/upload/arquivos/201607/26134642-decisao-normativa-n-59-07-restricao-para-veiculos-com-mais-de-3-eixos-em-trecho-da-ers-030.pdf" },
    veiculos: "Proibido veículo de carga com mais de 3 eixos. Pode passar: veículo licenciado em um dos dois municípios, carga com nota de origem ou destino no trecho e motorista que mora no trecho.",
    regra: { id: "trecho", nome: "ERS-030, Santo Antônio da Patrulha–Osório", curto: "ERS-030 (Santo Antônio–Osório)", tipo: "via", hora: "Mais de 3 eixos: sempre", horarios: SEMPRE, livreAte: { eixos: 3 }, semRuaLateral: true }, vias: "rs030-vias" },
  { id: "rod-ers330", novo: ROD10("ERS-330 (RS) – ponte do Rio Guarita", "RS"), conferido: DIA10,
    fonte: { orgao: "DAER-RS", doc: "Aviso de interdição da ponte, km 60,27", data: "19/11/2026", link: "https://www.daer.rs.gov.br/ponte-sobre-o-rio-guarita-esta-interditada-na-ers-330" },
    veiculos: "Ponte interditada para todos os veículos, entre Redentora e Dois Irmãos das Missões. Desvio oficial: ERS-317 e BR-468, ou BR-158 e BR-472.",
    regra: { id: "ponte", nome: "ERS-330, km 60,27 – ponte do Rio Guarita", curto: "Ponte do Rio Guarita (ERS-330)", tipo: "via", hora: "Interditada: todos os dias, o dia todo", horarios: SEMPRE, vucLivre: false, semRuaLateral: true }, vias: "ers330-guarita-vias" },
  { id: "rod-rj154", novo: ROD10("RJ-154 (RJ) – da BR-116 à BR-393", "RJ"), conferido: DIA10,
    fonte: { orgao: "DER-RJ", doc: "Portaria nº 139 (texto no LegisWeb)", data: "18/03/2026", link: "https://www.legisweb.com.br/legislacao/?id=492830" },
    veiculos: "Proibido caminhão acima de 23 t ou mais alto que 4,5 m, e também cavalo mecânico (caminhão-trator). O app desvia pelo peso; confira a altura.",
    regra: { id: "trecho", nome: "RJ-154, da BR-116 à BR-393", curto: "RJ-154", tipo: "via", hora: "Acima de 23 t: sempre", horarios: SEMPRE, livreAte: { peso: 23 }, semRuaLateral: true }, vias: "rj154-vias" },
  { id: "rod-tunel-rei-pele", novo: ROD10("Túnel Rei Pelé (Taguatinga, DF)", "DF"), conferido: DIA10,
    fonte: { orgao: "DER-DF", doc: "Aviso sobre a proibição de caminhões no túnel", data: "23/12/2026", link: "https://www.agenciabrasilia.df.gov.br/w/der-reforca-sinalizacao-para-proibicao-de-caminhoes-e-onibus-no-tunel-rei-pele" },
    veiculos: "Proibido para todo caminhão, ônibus e veículo com inflamável, nos dois sentidos.",
    regra: { id: "tunel", nome: "Túnel Rei Pelé (Taguatinga)", curto: "Túnel Rei Pelé", tipo: "via", hora: "Todos os dias, o dia todo", horarios: SEMPRE, vucLivre: false }, vias: "tunel-rei-pele-vias" },
  { id: "rod-br463", novo: ROD10("BR-463 (MS) – ponte do Rio Dourados", "MS"), conferido: DIA10,
    fonte: { orgao: "DNIT", doc: "Aviso de liberação só para veículos pequenos, km 28", data: "24/12/2026", link: "https://www.gov.br/dnit/pt-br/central-de-conteudos/noticias-alerta-de-servicos/dnit-libera-transito-de-veiculos-pequenos-e-vans-na-ponte-sobre-o-rio-dourados-na-br-463-ms" },
    veiculos: "Temporário: veículo de carga e ônibus não passam na ponte até o DNIT liberar.",
    regra: { id: "ponte", nome: "BR-463, km 28 – ponte do Rio Dourados", curto: "Ponte do Rio Dourados (BR-463)", tipo: "via", hora: "Todos os dias, o dia todo (temporário)", horarios: SEMPRE, vucLivre: false, desvios: [{ por: [-22.545, -55.15] }], semRuaLateral: true }, vias: "br463-dourados-vias" },
  { id: "rod-br487", novo: ROD10("BR-487 (MS) – ponte do Rio Amambaí", "MS"), conferido: DIA10,
    fonte: { orgao: "DNIT", doc: "Aviso de interdição total da ponte, perto do km 6", data: "15/12/2026", link: "https://www.gov.br/dnit/pt-br/central-de-conteudos/noticias-alerta-de-servicos/dnit-interdita-ponte-sobre-o-rio-amambai-na-br-487-em-mato-grosso-do-sul-1" },
    veiculos: "Temporário: ponte interditada para todos os veículos, nos dois sentidos, até o DNIT liberar.",
    regra: { id: "ponte", nome: "BR-487, km 6 – ponte do Rio Amambaí", curto: "Ponte do Rio Amambaí (BR-487)", tipo: "via", hora: "Interditada: todos os dias, o dia todo (temporário)", horarios: SEMPRE, vucLivre: false, semRuaLateral: true }, vias: "br487-amambai-vias" },
  { id: "rod-mgc383", novo: ROD10("MGC-383 (MG) – Itajubá a Maria da Fé", "MG"), conferido: DIA10,
    fonte: { orgao: "DER-MG", doc: "Aviso de obra no km 368", data: "20/08/2026", link: "https://www.agenciaminas.mg.gov.br/noticia/rodovia-mgc-383-e-interditada-para-obra-de-contencao-de-encosta" },
    veiculos: "Temporário: fechada para veículo pesado até o fim da obra, previsto para fevereiro de 2027. O aviso não diz o peso; o app considera todo caminhão. Desvio oficial: Cristina, MG-347 (Pedralva) e BR-459.",
    regra: { id: "obra", nome: "MGC-383, km 368 – entre Itajubá e Maria da Fé", curto: "Obra na MGC-383 (Itajubá–Maria da Fé)", tipo: "via", hora: "Todos os dias, o dia todo (até fev/2027)", horarios: SEMPRE, vucLivre: false, semRuaLateral: true }, vias: "mgc383-itajuba-vias" },
  { id: "manhuacu", novo: L10("Manhuaçu", "MG", "3139409"), conferido: DIA10,
    fonte: { orgao: "Prefeitura de Manhuaçu", doc: "Lei nº 3.252/2012 (alterada em 2019 e 2023)", data: "05/12/2012", link: "https://sapl.manhuacu.mg.leg.br/media/sapl/public/normajuridica/2012/1431/lei_3.252_transito_de_veiculos_pesados_em_vias_publi_xQJNNdR.pdf" },
    veiculos: "Caminhão com capacidade de carga de 6 t ou mais (o app usa o peso que você cadastrou). Não entram: concreto para obra no centro, mudança e transporte de dinheiro.",
    regra: { id: "centro", nome: "Ruas do Centro (Manhuaçu)", curto: "Centro (Manhuaçu)", tipo: "via", hora: "Seg a sex 8h–19h · sáb 8h–12h", horarios: [{ dias: SEG_SEX, de: 8, ate: 19 }, { dias: SAB, de: 8, ate: 12 }], feriadoLivre: true, livreAte: { peso: 6 } }, vias: "manhuacu-vias" },
  { id: "medianeira", novo: L10("Medianeira", "PR", "4115804"), conferido: DIA10,
    fonte: { orgao: "Prefeitura de Medianeira", doc: "Lei nº 1.259/2024, art. 46", data: "03/05/2024", link: "https://legacy.medianeira.pr.gov.br/arquivos/administracao/pmu/documentos/LEI%201259.2024%20-%20Hierarquiza%C3%A7%C3%A3o%20do%20Sistema%20Vi%C3%A1rio.pdf" },
    veiculos: "No Centro: acima de 14 m ou 14 t, nunca. Acima de 7 m ou 7 t, não pode em dia útil das 7h às 10h e das 16h às 20h, e sábado das 7h às 10h.",
    regras: [
      { id: "grande", nome: "Centro (Medianeira) – acima de 14 m ou 14 t", curto: "Centro (Medianeira)", tipo: "area", hora: "Acima de 14 m ou 14 t: sempre", horarios: SEMPRE, livreAte: { peso: 14, comprimento: 14 }, area: "medianeira-centro" },
      { id: "medio", nome: "Centro (Medianeira) – acima de 7 m ou 7 t", curto: "Centro (Medianeira)", tipo: "area", hora: "Seg a sex 7h–10h e 16h–20h · sáb 7h–10h", horarios: [{ dias: SEG_SEX, de: 7, ate: 10 }, { dias: SEG_SEX, de: 16, ate: 20 }, { dias: SAB, de: 7, ate: 10 }], feriadoLivre: true, livreAte: { peso: 7, comprimento: 7 }, area: "medianeira-centro" }
    ] },
  { id: "bertioga", conferido: DIA10,
    fonte: { orgao: "Prefeitura de Bertioga", doc: "Decreto nº 2.071/2013", data: "22/11/2013", link: "https://sapl.bertioga.sp.leg.br/media/sapl/public/normajuridica/2013/3493/3493_texto_integral.pdf" },
    veiculos: "Caminhão acima de 10 t. Não entram: alimento perecível, feira livre, socorro mecânico, coleta de lixo, obra de emergência e quem vai guardar o caminhão em garagem própria. O decreto vale também para outras ruas com placa.",
    regra: { id: "vias", nome: "Avenida 19 de Maio e Rua Manoel Gajo (Bertioga)", curto: "Av. 19 de Maio e R. Manoel Gajo (Bertioga)", tipo: "via", hora: "Acima de 10 t: sempre", horarios: SEMPRE, livreAte: { peso: 10 } }, vias: "bertioga-vias" },
  { id: "pirai", novo: L10("Piraí", "RJ", "3304003"), conferido: DIA10,
    fonte: { orgao: "Prefeitura de Piraí", doc: "Lei nº 704/2003", data: "24/10/2003", link: "https://sapl.pirai.rj.leg.br/media/sapl/public/normajuridica/2003/1202/1202_texto_integral.pdf" },
    veiculos: "Proibido para carreta e caminhão trucado (o app considera 3 eixos ou mais).",
    regra: { id: "centro", nome: "Ruas Barão do Piraí e Manoel Teixeira Campos Júnior e Av. Beira Rio (Piraí)", curto: "Centro (Piraí)", tipo: "via", hora: "3 eixos ou mais: sempre", horarios: SEMPRE, livreAte: { eixos: 2 } }, vias: "pirai-vias" },
  { id: "rio-branco-do-sul", novo: L10("Rio Branco do Sul", "PR", "4122206"), conferido: DIA10,
    fonte: { orgao: "Prefeitura de Rio Branco do Sul", doc: "Lei nº 1.097/2015", data: "05/06/2015", link: "http://sapl.riobrancodosul.pr.leg.br/media/sapl/public/normajuridica/2015/85/85_texto_integral.pdf" }, // riobrancodosul
    veiculos: "Ruas do Centro: acima de 8 t, 10 m ou 2 eixos (há horários para obra, mudança, alimento perecível e produto perigoso de consumo local). Avenidas de passagem: acima de 57 t, 19,80 m ou com 8 eixos ou mais.",
    regras: [
      { id: "centro", nome: "Ruas do Centro (Rio Branco do Sul)", curto: "Centro (Rio Branco do Sul)", tipo: "via", hora: "Acima de 8 t, 10 m ou 2 eixos: sempre", horarios: SEMPRE, livreAte: { peso: 8, comprimento: 10, eixos: 2 }, vias: "rio-branco-do-sul-centro-vias" },
      { id: "pesados", nome: "Avenidas de passagem (Rio Branco do Sul)", curto: "Avenidas (Rio Branco do Sul)", tipo: "via", hora: "Acima de 57 t, 19,80 m ou 8 eixos ou mais: sempre", horarios: SEMPRE, livreAte: { peso: 57, comprimento: 19.8, eixos: 7 }, vias: "rio-branco-do-sul-pesados-vias" }
    ] },
  { id: "luziania", novo: L10("Luziânia", "GO", "5212501"), conferido: DIA10,
    fonte: { orgao: "Prefeitura de Luziânia", doc: "Lei nº 3.073/2007", data: "12/09/2007", link: "http://sapl.luziania.go.leg.br/media/sapl/public/normajuridica/2007/2847/3073.pdf" },
    veiculos: "Todo caminhão e carreta; carga e descarga só das 20h às 22h. A Lei 1.579/1993 também deixa só para carga e descarga as ruas do Comércio, Coronel Antônio Carneiro e Santíssimo Sacramento: confira a sinalização.",
    regra: { id: "rosario", nome: "Ruas do Rosário, São Benedito e Bate Couro (Luziânia)", curto: "Bairro Rosário (Luziânia)", tipo: "via", hora: "O dia todo, menos das 20h às 22h", horarios: [{ dias: TODOS, de: 0, ate: 20 }, { dias: TODOS, de: 22, ate: 24 }], vucLivre: false }, vias: "luziania-vias" },
  { id: "sao-sebastiao-do-cai", novo: L10("São Sebastião do Caí", "RS", "4319505"), conferido: DIA10,
    fonte: { orgao: "Prefeitura de São Sebastião do Caí", doc: "Lei nº 3.232/2010, alterada pela Lei nº 4.378/2021", data: "08/12/2021", link: "http://sapl.saosebastiaodocai.rs.leg.br/media/sapl/public/normajuridica/2021/4931/lei_4.378_-_2021.pm102.cm380.dig..pdf" },
    veiculos: "Caminhão com mais de 4 eixos. Quem vai carregar ou descarregar no comércio do Centro pode entrar com a nota fiscal.",
    regra: { id: "centro", nome: "Centro (São Sebastião do Caí)", curto: "Centro (São Sebastião do Caí)", tipo: "area", hora: "Mais de 4 eixos: sempre", horarios: SEMPRE, livreAte: { eixos: 4 } }, area: "sao-sebastiao-do-cai-centro" }
);
const AMARELAS10 = [
  ["caceres", "Cáceres", "MT", "5102504", "Centro: de 16 a 24 t só 6h–8h e 18h–21h (sáb também 12h–18h); acima de 24 t só 20h–6h", "Prefeitura de Cáceres", "Lei nº 3.224/2023; falta o mapa da área central", "08/11/2023", "https://sapl.caceres.mt.leg.br/media/sapl/public/normajuridica/2023/956/lei_no_3.224_de_08_de_novembro_de_2023.pdf"],
  ["itabirito", "Itabirito", "MG", "3131901", "ruas com placa de restrição: proibido acima de 23 t, 11 m ou 3 eixos, o dia todo", "Prefeitura de Itabirito", "Leis nº 3.073/2015 e 3.288/2018; falta o decreto com as ruas", "28/12/2018", "https://sapl.itabirito.mg.leg.br/media/sapl/public/normajuridica/2018/1785/lei_3288_2018.pdf"],
  ["unai", "Unaí", "MG", "3170404", "Av. Governador Valadares, da R. Rio Preto à Pç. São Cristóvão: caminhão proibido; carga e descarga 7h–9h e 15h30–17h30", "Prefeitura de Unaí", "Lei nº 1.452/1993; falta confirmar se ainda é aplicada", "03/03/1993", "https://sapl.unai.mg.leg.br/media/sapl/public/normajuridica/1993/858/858_texto_integral.pdf"],
  ["formiga", "Formiga", "MG", "3126109", "acima de 20 t (com o peso do caminhão) só circula na cidade com autorização da Prefeitura", "Prefeitura de Formiga", "Lei nº 3.528/2003; não diz ruas nem horários", "16/12/2003", "https://sapl.formiga.mg.leg.br/media/sapl/public/normajuridica/2003/303/lei_municipal_no_3528.2003.pdf"],
  ["santana-do-livramento", "Sant'Ana do Livramento", "RS", "4317103", "Centro: caminhão de 8 t ou mais proibido das 8h às 19h", "Prefeitura de Sant'Ana do Livramento", "Notícia da Prefeitura sobre lei de 1996; faltam as ruas e confirmar se ainda vale", "2011", "https://santanadolivramento.rs.gov.br/noticia/impressao?id=436"],
  ["baixo-guandu", "Baixo Guandu", "ES", "3200805", "ES-164, ponte do Rio Mutum Preto: proibido acima de 12 t", "DER-ES", "Aviso oficial, por prazo indeterminado; não informa o km da ponte", "17/04/2025", "https://der.es.gov.br/Not%C3%ADcia/es-164-der-proibe-cargas-acima-de-12-toneladas-na-ponte-sobre-o-rio-mutum-preto-em-baixo-guandu"],
  ["vila-bela", "Vila Bela da Santíssima Trindade", "MT", "5105507", "BR-174, km 80,3, ponte Milton Guilherme: acima de 30 t passa por balsa ou ponte provisória", "DNIT", "Aviso oficial de 19/09/2025; falta confirmar se ainda vale", "19/09/2025", "https://www.gov.br/dnit/pt-br/assuntos/noticias/dnit-inicia-operacao-de-recuperacao-de-ponte-e-restricao-de-trafego-na-br-174-mt-1"],
  ["pilar-al", "Pilar", "AL", "2706901", "BR-316, km 273 a 275 (ladeira do Catolé), sentido Maceió: veículo de carga proibido; desvio pela AL-404 e BR-104", "DNIT", "Aviso oficial de 30/05/2025; falta confirmar se ainda vale", "30/05/2025", "https://www.gov.br/dnit/pt-br/dnit-alerta-para-interdicao-da-br-316-al-para-veiculos-pesados-em-maceio"],
  ["chorozinho", "Chorozinho", "CE", "2303956", "BR-116, km 2,16 (Braço do Rio Choró): proibido acima de 6 t; no km 1,29 a ponte de acesso à cidade está fechada", "DNIT", "Aviso oficial de 24/03/2026; falta confirmar se ainda vale", "24/03/2026", "https://www.gov.br/dnit/pt-br/central-de-conteudos/noticias-alerta-de-servicos/dnit-alerta-para-interdicao-de-duas-pontes-localizadas-na-br-116-ce"],
  ["brasilandia-de-minas", "Brasilândia de Minas", "MG", "3108552", "MG-181, km 126,3, ponte do Rio Paracatu: proibido acima de 16 t; desvio pela BR-040, MG-188 e MG-251", "DER-MG", "Aviso oficial de 15/05/2025; falta confirmar se ainda vale", "15/05/2025", "https://www.der.mg.gov.br/noticias/4026-atencao-motorista-restricao-de-trafego-em-ponte-na-mg-181-no-noroeste-de-minas"],
  ["terra-roxa", "Terra Roxa", "PR", "4127403", "BR-272, ponte do Rio Piquiri (para Francisco Alves) fechada para obra; travessia por balsa gratuita, 24 horas", "DNIT", "Aviso oficial de 14/04/2026; falta confirmar se a ponte já abriu", "14/04/2026", "https://www.gov.br/dnit/pt-br/assuntos/noticias/dnit-atua-na-execucao-de-servicos-de-recuperacao-da-ponte-sobre-o-rio-piquiri-na-br-272-pr"],
  ["sao-goncalo-do-sapucai", "São Gonçalo do Sapucaí", "MG", "3162005", "área urbana: proibido veículo de carga com mais de 4 m de altura; entrega na cidade só com autorização", "Prefeitura de São Gonçalo do Sapucaí", "Lei nº 3.776/2026; ruas liberadas por decreto não encontradas", "2026", "https://sapl.saogoncalodosapucai.mg.leg.br/media/sapl/public/normajuridica/2026/24/lei_no_3776-2026.pdf"],
  ["bom-jesus-do-amparo", "Bom Jesus do Amparo", "MG", "3107703", "Centro: caminhão acima de 15 t proibido, carregado ou vazio", "Prefeitura de Bom Jesus do Amparo", "Lei nº 1.567/2024; não diz as ruas do Centro", "16/07/2024", "https://sapl.bomjesusdoamparo.mg.leg.br/media/sapl/public/normajuridica/2024/183/lei_1567_2024.pdf"],
  ["bom-jardim-de-minas", "Bom Jardim de Minas", "MG", "3107505", "Centro: proibido acima de 16 t, 14 m de comprimento ou 2,60 m de largura", "Prefeitura de Bom Jardim de Minas", "Lei nº 1.529/2019; não diz as ruas do Centro", "2019", "https://sapl.bomjardimdeminas.mg.leg.br/media/sapl/public/normajuridica/2019/218/lei1529-2019.pdf"],
  ["mangaratiba", "Mangaratiba", "RJ", "3302601", "área urbana: acima de 12 m proibido; de 6,30 a 12 m só 7h–9h e 18h–20h", "Prefeitura de Mangaratiba", "Lei nº 999/2016; falta o decreto com as ruas", "07/04/2016", "https://sapl.mangaratiba.rj.leg.br/media/sapl/public/normajuridica/2016/362/362_texto_integral.pdf"],
  ["itabaiana-pb", "Itabaiana", "PB", "2506905", "ruas do Centro: proibido caminhão acima de 20 t; há exceção para ração, produto agrícola e carga viva", "Prefeitura de Itabaiana", "Lei nº 856/2022; não fica claro se vale só para carga de areia", "2022", "https://sapl.itabaiana.pb.leg.br/media/sapl/public/normajuridica/2022/558/lei_no_856_-_restricao_de_veiculos.pdf"],
  ["pimenta-bueno", "Pimenta Bueno", "RO", "1100189", "ruas asfaltadas da cidade: caminhão com mais de 2 eixos só para carga e descarga", "Prefeitura de Pimenta Bueno", "Lei nº 1.503/2008; falta o regulamento", "22/12/2008", "https://sapl.pimentabueno.ro.leg.br/media/sapl/public/normajuridica/2008/1390/lei_1503-2008.pdf"],
  ["lagoa-da-confusao", "Lagoa da Confusão", "TO", "1711902", "ruas e avenidas da cidade: caminhão só para carga e descarga ou se o motorista mora na rua", "Prefeitura de Lagoa da Confusão", "Lei nº 581/2012; não diz quais vias são a passagem livre", "12/11/2012", "https://sapl.lagoadaconfusao.to.leg.br/media/sapl/public/normajuridica/2012/733/733_texto_integral.pdf"],
  ["arapongas", "Arapongas", "PR", "4101507", "ruas da cidade: caminhão só de passagem é proibido, menos na Av. Maracanã", "Prefeitura de Arapongas", "Lei nº 1.296/1980; falta confirmar se ainda é aplicada", "06/05/1980", "https://sapl.arapongas.pr.leg.br/media/sapl/public/normajuridica/1980/1160/1160_texto_integral.pdf"],
  ["tri-serrana", "Serrana", "SP", "3551504", "área central: proibido acima de 10 t; entrega só com nota fiscal, em horário definido pela Prefeitura", "Prefeitura de Serrana", "Lei nº 1.919/2019; falta o decreto com ruas e horários", "29/05/2019", "https://sapl.serrana.sp.leg.br/media/sapl/public/normajuridica/2019/9/lei_1919_-_normas_trafego_veiculos_pesados.pdf"],
  ["tri-guariba", "Guariba", "SP", "3518602", "área urbana: caminhão só de passagem é proibido; desvie pela SP-326, SPI-328/326 e SP-253. Entrega com nota fiscal pode", "Prefeitura de Guariba", "Lei nº 3.052/2017; falta o limite exato da área urbana", "21/06/2017", "https://sapl.guariba.sp.leg.br/media/sapl/public/normajuridica/2017/3508/3508_texto_integral.pdf"],
  ["tri-igarapava", "Igarapava", "SP", "3520103", "ruas da cidade: carreta e treminhão proibidos, mesmo vazios", "Prefeitura de Igarapava", "Lei nº 202/2005; falta confirmar se ainda é aplicada", "20/05/2005", "https://sapl.igarapava.sp.leg.br/media/sapl/public/normajuridica/2005/947/lei_202.2005.pdf"],
  ["tri-guatapara", "Guatapará", "SP", "3518859", "caminhão carregado só pela Av. Jacarandás e Alameda Campinas (a lei fala em caminhão de até 3 eixos)", "Prefeitura de Guatapará", "Lei nº 977/2021; o texto não é claro sobre os eixos", "11/05/2021", "https://sapl.guatapara.sp.leg.br/media/sapl/public/normajuridica/2021/275/lei_ordinaria_n__977.pdf"],
  ["tri-meridiano", "Meridiano", "SP", "3529609", "área urbana: proibido com 5 eixos ou mais; entrega só com autorização", "Prefeitura de Meridiano", "Lei nº 1.567/2024; falta o limite exato da área urbana", "22/03/2024", "https://sapl.meridiano.sp.leg.br/media/sapl/public/normajuridica/2024/738/lei_1567.pdf"],
  ["tri-planalto", "Planalto", "SP", "3539608", "caminhão só passa pela Av. Marginal José Lopes Marques e R. Ângelo de Souza; nas outras ruas, só carga e descarga de até 20 minutos", "Prefeitura de Planalto", "Decreto nº 14/2017; falta confirmar se ainda vale", "11/04/2017", "https://sapl.planalto.sp.leg.br/media/sapl/public/normajuridica/2017/512/decreto-executivo-014.2017.pdf"],
  ["tri-buritama", "Buritama", "SP", "3508108", "ruas da cidade: proibido com 5 eixos ou mais; use o anel viário. Entrega só com autorização", "Prefeitura de Buritama", "Lei nº 4.704/2021; falta o traçado do anel viário", "06/10/2021", "https://sapl.buritama.sp.leg.br/media/sapl/public/normajuridica/2021/5379/l4704.doc"],
  ["tri-artur-nogueira", "Artur Nogueira", "SP", "3503802", "ruas da cidade e Rodovia dos Agricultores: acima de 15 t só com destino em Artur Nogueira", "Prefeitura de Artur Nogueira", "Lei nº 2.563/2000; falta o decreto com as ruas de passagem", "17/02/2000", "https://sapl.arturnogueira.sp.leg.br/media/sapl/public/normajuridica/2000/2071/lei_no_2563.pdf"],
  ["tri-cunha", "Cunha", "SP", "3513603", "Centro (R. Dom Lino, João Manoel Rodrigues, Dr. Casemiro da Rocha e Dr. José Maria Amato): sáb, dom e feriado, 18h à 1h", "Prefeitura de Cunha", "Lei nº 728/1995; falta confirmar se ainda vale", "06/03/1995", "https://sapl.cunha.sp.leg.br/media/sapl/public/normajuridica/1995/216/lei_728_1995_regulamentacao_horario_transito_caminhoes_tratores.pdf"],
  ["telemaco-borba", "Telêmaco Borba", "PR", "4127106", "área urbana: carreta, romeu e julieta e trucado carregados proibidos; passe pela Rodovia do Papel (PR-160). Entrega tem horário", "Prefeitura de Telêmaco Borba", "Lei nº 1.623/2007; falta o limite exato da área urbana", "05/09/2007", "http://sapl.telemacoborba.pr.leg.br/media/sapl/public/normajuridica/2007/847/847_texto_integral.pdf"],
  ["canoinhas", "Canoinhas", "SC", "4203808", "Centro: acima de 10 t de carga, dia útil 8h30–18h e sáb 8h30–12h30", "Prefeitura de Canoinhas", "Leis nº 4.484/2009 e 4.536/2010; falta o decreto com as ruas", "12/05/2010", "http://sapl.canoinhas.sc.leg.br/media/sapl/public/normajuridica/2010/4308/4308_texto_integral.pdf"],
  ["nova-bassano", "Nova Bassano", "RS", "4312906", "ruas e avenidas do Centro: proibido caminhão com mais de 2 eixos", "Câmara de Nova Bassano", "Lei nº 1.142/1997; não diz as ruas; falta confirmar se ainda vale", "11/07/1997", "http://sapl.novabassano.rs.leg.br/media/sapl/public/normajuridica/1997/1117/lei_1142-97.pdf"],
  ["ribas-do-rio-pardo", "Ribas do Rio Pardo", "MS", "5007109", "caminhão e carreta de passagem: use o corredor Av. Júlio Viana, R. Delminda Coelho, Av. Nelson Lírio e Av. Sen. Filinto Müller, entre as duas pontas na BR-262", "Prefeitura de Ribas do Rio Pardo", "Decreto nº 62/2022; falta confirmar a sinalização", "25/04/2022", "http://sapl.ribasdoriopardo.ms.leg.br/media/sapl/public/normajuridica/2022/1294/c5b1896801b140a3fbdb0d1a5ff6d1c5-no_0279_-_26-04-2022.pdf"],
  ["querencia", "Querência", "MT", "5107065", "área urbana: acima de 10 t só pela Av. Sul, Av. Norberto Schwantes, R. 2 de Novembro, R. Padre Roque Ripller e R. Juvino Gomes; nas outras, só carga e descarga", "Prefeitura de Querência", "Lei nº 950/2015; falta o limite exato da área urbana", "06/10/2015", "http://sapl.querencia.mt.leg.br/media/sapl/public/normajuridica/2015/1042/1042_texto_integral.pdf"],
  ["colniza", "Colniza", "MT", "5103254", "ruas asfaltadas da cidade: acima de 24 t só das 19h às 7h (menos no Setor Industrial)", "Prefeitura de Colniza", "Lei nº 1.046/2022; falta o limite exato da área", "14/10/2022", "http://sapl.colniza.mt.leg.br/media/sapl/public/normajuridica/2022/1559/oficio_702_pmc_gab_2022.pdf"],
  ["vera", "Vera", "MT", "5108501", "área urbana: acima de 4 t só pela Av. Otawa, R. Colômbia, R. Haiti, R. Havana e Av. Brasil (trecho sul); entrega no comércio pode", "Prefeitura de Vera", "Lei nº 1.574/2025; falta o limite exato da área urbana", "03/09/2025", "http://sapl.vera.mt.leg.br/media/sapl/public/normajuridica/2025/159/lei_1574-2025.pdf"],
  ["nova-xavantina", "Nova Xavantina", "MT", "5106257", "Av. Beira Rio, no Setor Nova Brasília: caminhão proibido", "Prefeitura de Nova Xavantina", "Lei nº 2.936/2025; falta o texto completo com o trecho", "2025", "https://sapl.novaxavantina.mt.leg.br"]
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
  delete c.detalhe; delete s.detalhe;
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
for (const [id, nome, uf, ibge, detalhe, orgao, doc, data, link] of [...AMARELAS4, ...AMARELAS5, ...AMARELAS7, ...AMARELAS8, ...AMARELAS9, ...AMARELAS10]) {
  criar(id, AMARELAS10.some(a => a[0] === id) ? L10(nome, uf, ibge) : AMARELAS9.some(a => a[0] === id) ? L9(nome, uf, ibge) : AMARELAS8.some(a => a[0] === id) ? L8(nome, uf, ibge) : AMARELAS7.some(a => a[0] === id) ? L7(nome, uf, ibge) : AMARELAS5.some(a => a[0] === id) ? L5(nome, uf, ibge) : L4(nome, uf, ibge));
  for (const l of [d, resumo]) { const c = l.cidades.find(c => c.id === id); delete c.triagem; Object.assign(c, { status: "a_confirmar", conferido: DIA2, detalhe, fonte: { orgao, doc, data, link } }); }
}
// Contornos do IBGE que faltavam (cidades que estavam "sem restrição")
for (const [cidade, geometry] of Object.entries({ ...ler("limites-ibge-sp2"), ...ler("limites-ibge-lote4"), ...ler("limites-ibge-lote5"), ...ler("limites-ibge-lote8"), ...ler("limites-ibge-lote9"), ...ler("limites-ibge-lote10") })) {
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
// Maceió, orla (26/12/2026): soma às duas regras que já existem
{
  const c = d.cidades.find(c => c.id === "maceio"), tipo = "c_maceio_orla";
  c.regras = c.regras.filter(r => r.id !== "orla").concat({ id: "orla", nome: "Maceió – orla de Pajuçara, Ponta Verde e Jatiúca", curto: "Orla (Maceió)", tipo: "via", hora: "Acima de 5 t: sempre", horarios: SEMPRE, livreAte: { peso: 5 }, tipoMapa: tipo });
  const extra = " Na orla (Av. Dr. Antônio Gouveia desde a Rua João Camerino, Av. Sílvio Carlos Viana e Av. Álvaro Otacílio até a Av. Álvaro Calheiros), veículo acima de 5 t não pode circular, conforme notícia oficial de 26/04/2023; o app considera o dia todo.";
  if (!c.veiculos.includes(extra)) c.veiculos += extra;
  d.feicoes.features = d.feicoes.features.filter(f => f.properties.tipo !== tipo);
  ler("maceio-orla-vias").forEach(v => d.feicoes.features.push({ type: "Feature", properties: { tipo, nome: v.nome }, geometry: { type: "LineString", coordinates: v.coords } }));
  const s = resumo.cidades.find(c => c.id === "maceio");
  c.conferido = s.conferido = DIA2; s.nRegras = c.regras.length;
}
d.versao = resumo.versao = VERSAO;
fs.writeFileSync(ARQ, txt.slice(0, corte) + "window.RESTRICOES_CIDADES = " + JSON.stringify(d) + ";\n");
fs.writeFileSync(RES, JSON.stringify(resumo, null, 1));
console.log("confirmadas:", NOVAS.map(n => n.id).join(", "), "| feições", d.feicoes.features.length);
