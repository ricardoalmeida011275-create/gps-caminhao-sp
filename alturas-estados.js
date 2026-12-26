// Limites de altura oficiais fora do estado de São Paulo (26/12/2026).
// Manaus: detectores de altura da Prefeitura (IMMU), em operação desde 08/12/2026. O limite vale na rua e no sentido informados.
// Nas duas passagens de 4 m o ponto fica embaixo da Av. Constantino Nery (ruas: OpenStreetMap, ODbL); na Djalma Batista, na esquina da Rua Maromba.
// caixa = pedaço que a TomTom deve evitar, quando 7 m em volta da trava não bastam (testado: só fecha o sentido Centro).
// trava = onde a rota é fechada para o caminhão mais alto: no vão entre as duas pistas da avenida de cima, sem tocar nelas. folga = distância máxima (m) para dizer que a rota passa ali.
window.ALTURAS_ESTADOS = { lista: [
  { id: "mao1", uf: "AM", cidade: "Manaus", lon: -60.026637, lat: -3.107754, rumo: 120, folga: 8, h: 4, trava: [-60.026637, -3.107754],
    obra: "Passagem da Rua Arthur Bernardes", via: "acesso à Rua Pará", sentido: "Avenida Constantino Nery",
    fonte: "Prefeitura de Manaus (IMMU), 24/11/2026", url: "https://www.manaus.am.gov.br/noticia/mobilidade/implantacao-de-novos-radares-e-detectores-de-altura/" },
  { id: "mao2", uf: "AM", cidade: "Manaus", lon: -60.026606, lat: -3.106361, rumo: 293, folga: 8, h: 4, trava: [-60.026610, -3.106360],
    obra: "Passagem da Rua João Valério", via: "detector perto do nº 250", sentido: "bairro São Jorge",
    fonte: "Prefeitura de Manaus (IMMU), 24/11/2026", url: "https://www.manaus.am.gov.br/noticia/mobilidade/implantacao-de-novos-radares-e-detectores-de-altura/" },
  { id: "mao3", uf: "AM", cidade: "Manaus", lon: -60.024162, lat: -3.099021, rumo: 180, folga: 12, h: 4.5, trava: [-60.024161, -3.099140], caixa: [-60.02430, -3.09925, -60.02411, -3.09895],
    obra: "Av. Djalma Batista", via: "perto da Travessa Maromba, Chapada", sentido: "Centro",
    fonte: "Prefeitura de Manaus (IMMU), 24/11/2026", url: "https://www.manaus.am.gov.br/noticia/mobilidade/implantacao-de-novos-radares-e-detectores-de-altura/" }
] };
