/* =====================================================================
   ASSISTENTE DO ROTA (01/01/2027) – tira dúvidas do app na hora, sem custo de IA.
   Entende a pergunta (com erro de digitação, sem acento, com gíria) e responde com o que está no caderno.js.
   Roda inteiro no celular e funciona sem internet. Só a pergunta que ele NÃO soube vai para o servidor, com
   o cadastro de quem perguntou (o Ricardo vê o nome no painel), para ele responder e ensinar a resposta (duvidas-api.php; aba "Dúvidas do assistente" no painel).
   Não sabe? Não inventa: mostra as dúvidas parecidas ou leva a pergunta pronta para as Mensagens do Ricardo.
   ===================================================================== */
(function (g) {
  "use strict";
  var CAD = g.CADERNO || [];

  /* ---------- Entender a pergunta ---------- */
  var VAZIAS = {}; ("a o as os um uma uns umas de do da dos das em no na nos nas e ou que se eu me meu minha meus minhas voce voces vc vcs ele ela isso isto esse essa este esta para pra pro por com como qual quais quando onde la ai aqui ja so ta to tem ter tenho sera faz fazer faco consigo queria gostaria quero saber favor porfavor pfv mano cara amigo brother irmao parceirinho app aplicativo rota liberada gps funciona usar uso sobre tipo muito mais bem pois entao ne eh ser sao foi vai vou posso pode ha tudo algum alguma coisa nao nunca nem mim dele dela deles estou esta tava aquele aquela num numa bagaca negocio treco hoje agora ontem qualquer outro outra serve sabe saber melhor quer queria minha saiu sai saindo deu da explica explicar fala diz dizer ensina ajuda dar").split(" ").forEach(function (p) { VAZIAS[p] = 1; });
  // jeitos de falar na estrada -> palavra do caderno
  var SIN = { caminhaozinho: "caminhao", bruto: "caminhao", bruta: "caminhao", truck: "caminhao", carreta: "caminhao", caminha: "caminhao", bitrem: "caminhao", bitruck: "caminhao", toco: "caminhao", vuc: "caminhao", veiculo: "caminhao", cavalo: "caminhao",
    barro: "terra", chao: "terra", asfalto: "terra", custo: "preco", custa: "preco", valor: "preco", paga: "pagar", pago: "pagar", gratuito: "gratis", graca: "gratis", "0800": "gratis", mensalidade: "preco",
    combustivel: "diesel", abastecer: "diesel", gasolina: "diesel", etanol: "diesel", alcool: "diesel", zap: "whatsapp", zapzap: "whatsapp", whats: "whatsapp", wpp: "whatsapp", fone: "celular", telefone: "celular", cel: "celular", aparelho: "celular",
    muda: "voz", mudo: "voz", moca: "voz", mulherzinha: "voz", fala: "voz", falando: "voz", falar: "voz", parou: "parou", parana: "estado", audio: "som", barulho: "som", caminho: "trajeto", caminhos: "trajeto", asfaltado: "terra", asfaltada: "terra", despesa: "gasto", despesas: "gasto", canhoto: "comprovante", recibo: "comprovante", dirigindo: "direcao", dirigir: "direcao", volante: "direcao", rastreia: "localizacao", lento: "travou", lenta: "travou", lerdo: "travou", fecha: "travou", esposa: "familia", marido: "familia", mulher: "familia", filho: "familia", filha: "familia", mae: "familia", lentidao: "travou", grava: "guardar", guardam: "guardar", guarda: "guardar", brecha: "travou", acho: "achar", acha: "achar", achou: "achar", axei: "achar", axo: "achar", encontra: "achar", encontrar: "achar", digitei: "endereco", pedagios: "pedagio", praca: "pedagio", fotografia: "foto", viaduto: "ponte", tunel: "ponte", passarela: "ponte", ladrao: "roubo", assalto: "roubo",
    net: "internet", wifi: "internet", dados: "dado", escurecer: "escuro", noite: "escuro", noturno: "escuro", dormir: "pernoite", descansar: "descanso", grana: "dinheiro", indicar: "indicar", trava: "travou", travando: "travou", travado: "travou", travo: "travou", bugado: "travou", bug: "travou",
    instala: "instalar", instalo: "instalar", baixo: "volume", baixinho: "volume", baixa: "baixa", excluo: "excluir", apago: "apagar", deletar: "apagar", radares: "radar", pardal: "radar", cadastra: "cadastro", cadastrar: "cadastro", entregar: "entrega" };
  ("goias minas bahia ceara pernambuco santa catarina rondonia tocantins mato grosso sergipe alagoas paraiba amazonas maranhao piaui acre roraima amapa").split(" ").forEach(function (p) { SIN[p] = "estado"; });
  function limpar(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/(.)\1{2,}/g, "$1").replace(/[^a-z0-9]+/g, " ").trim(); }
  function raiz(p) {
    p = SIN[p] || p;
    if (p.length > 4) p = p.replace(/coes$/, "cao").replace(/oes$/, "ao").replace(/ais$/, "al").replace(/s$/, "");
    if (p.length > 5) p = p.replace(/(ando|endo|indo|aram|eram|aria|eria|ava|ado|ido|ada|ida|ar|er|ir|ou|ei)$/, "");
    return p.length > 4 ? p.replace(/[aeo]$/, "") : p;
  }
  function palavras(t) { var v = {}; return limpar(t).replace(/\b(como|onde|eu) baixo\b|\bbaixo (o|esse|no) (app|aplicativo|mapa|celular)\b/g, "baixar $3").split(" ").filter(function (p) { return p && !VAZIAS[p]; }).map(raiz).filter(function (p) { if (v[p]) return false; v[p] = 1; return true; }); }
  // distância de digitação, só até 2
  function perto(a, b) {
    if (a === b) return 1;
    var m = Math.min(a.length, b.length); if (m < 4 || Math.abs(a.length - b.length) > 2) return 0;
    if (m >= 5 && (a.indexOf(b) === 0 || b.indexOf(a) === 0)) return .85;
    if (a.charAt(0) !== b.charAt(0)) return 0;
    var ant = [], i, j; for (j = 0; j <= b.length; j++) ant[j] = j;
    var ant2 = null;
    for (i = 1; i <= a.length; i++) { var at = [i]; for (j = 1; j <= b.length; j++) {
      at[j] = Math.min(ant[j] + 1, at[j - 1] + 1, ant[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (ant2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) at[j] = Math.min(at[j], ant2[j - 2] + 1);
    } ant2 = ant; ant = at; }
    var d = ant[b.length]; return d === 1 ? .8 : d === 2 && m >= 7 ? .65 : 0;
  }
  var BASE = CAD.map(function (c) { return { c: c, f: [c.p].concat(c.j.split("|")).map(palavras).filter(function (x) { return x.length; }) }; });
  var EM = {}, N = BASE.length;
  BASE.forEach(function (b) { var v = {}; b.f.forEach(function (f) { f.forEach(function (p) { v[p] = 1; }); }); Object.keys(v).forEach(function (p) { EM[p] = (EM[p] || 0) + 1; }); });
  function peso(p) { return Math.log(1 + N / (EM[p] || .7)); }

  function procurar(txt) {
    var q = palavras(txt); if (!q.length) return [];
    var tot = q.reduce(function (s, p) { return s + peso(p); }, 0);
    return BASE.map(function (b) {
      var melhor = 0, todas = {};
      b.f.forEach(function (f) {
        var bateu = 0, soF = f.reduce(function (s, p) { return s + peso(p); }, 0);
        f.forEach(function (p) { var m = 0, k = -1; q.forEach(function (x, i) { var y = perto(x, p); if (y > m) { m = y; k = i; } }); if (m) { bateu += m * peso(p); todas[k] = Math.max(todas[k] || 0, m); } });
        // parte da frase do caderno que apareceu x parte da pergunta que foi entendida
        var P = bateu / soF, R = Math.min(1, bateu / tot), nota = P && R ? .5 * P + .5 * R : 0;
        if (f.length === 1 && q.length > 1) nota *= .55 + .45 * R;   // uma palavra só batendo é pouca prova
        if (nota > melhor) melhor = nota;
      });
      var cobre = Object.keys(todas).reduce(function (s, k) { return s + todas[k] * peso(q[k]); }, 0) / tot;
      return { c: b.c, n: .7 * melhor + .3 * cobre };
    }).filter(function (x) { return x.n > .3; }).sort(function (a, b) { return b.n - a.n; });
  }

  /* ---------- Falar com jeito de gente ---------- */
  var ultimo = {};
  function sortear(chave, l) { var i; do { i = Math.floor(Math.random() * l.length); } while (l.length > 1 && i === ultimo[chave]); ultimo[chave] = i; return l[i]; }
  function saudacao() { var h = new Date().getHours(); return h < 5 ? "Boa noite" : h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite"; }
  function minuscula(t) { return /^[A-ZÁÉÍÓÚÂÊÔÃÕ][a-záéíóúâêôãõç ]/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t; }
  function nova(nome) { return { nome: nome || "", vez: 0, tema: null, falhas: 0, semNome: 9 }; }
  function trocar(t) {
    var G = g.GANHOS || {}, real = function (c) { return "R$ " + (c / 100).toFixed(2).replace(".", ","); };
    return t.replace("{preco}", real(G.PRECO || 1590)).replace("{dia}", G.DIA || 20).replace("{minimo}", real(G.MINIMO || 5000));
  }
  function montar(s, c) {
    var t = trocar(Array.isArray(c.r) ? sortear(c.id, c.r) : c.r);
    if (t.indexOf("{nome}") >= 0) { t = s.nome ? t.replace("{nome}", s.nome + ", ") : t.replace(/\{nome\}(.)/, function (x, l) { return l.toUpperCase(); }); return t; }
    // o nome entra de vez em quando, como numa conversa; em toda frase vira robô
    if (s.nome && s.semNome >= 2) { t = s.nome + ", " + minuscula(t); s.semNome = 0; } else s.semNome++;
    return t;
  }
  function daPergunta(s, c) { s.tema = c; s.falhas = 0; s.vez++; return { txt: montar(s, c), c: c, humano: !!c.humano, urgente: !!c.urgente, fim: !c.humano && !c.urgente && s.vez % 3 === 0 ? sortear("fim", ["Deu certo aí?", "Ficou claro? Se não, pergunte de outro jeito.", "Se travar em algum passo, me diga onde parou."]) : "" }; }
  // "Qual a vantagem de…", "para que serve…": responde por que vale a pena, e não como usar
  var VANT = g.CADERNO_VANTAGENS || {}, PEDE_VANT = /\b(vantage(m|ns)|vantajos\w*|diferencia(l|is)|beneficios?|(pra|para) que (que )?serve\w*|serve (pra|para) (o )?que|vale a pena( usar| ter)?|por ?que (eu )?(usar|usaria|devo usar|preciso (de|do|da))|o que (eu )?ganho (com|usando)|(no|em) que (isso )?(me )?ajuda|(me )?ajuda em que|qual (a|e a) (utilidade|graca))\b/g;
  function vantagem(s, l) {
    if (l.search(PEDE_VANT) < 0) return null;
    var resto = l.replace(PEDE_VANT, " "); if (!palavras(resto).length) return null;
    var achou = procurar(resto), a = achou.filter(function (x) { return x.n >= .5 && x.n >= achou[0].n * .8 && VANT[x.c.id]; })[0];
    if (/\b(plus|assinar|assinatura|plano pago|versao paga)\b/.test(resto)) a = BASE.filter(function (b) { return b.c.id === "plus"; })[0];
    if (!a) return null;
    var cobra = g.PLANOS && g.PLANOS.COBRANCA_LIGADA, r = daPergunta(s, Object.assign({}, a.c, { r: VANT[a.c.id] + (a.c.id === "plus" ? "" : "\n\nFaz parte do Plus" + (cobra ? "." : " e, até o lançamento, está liberado para você experimentar.")) }));
    r.vantagem = true; r.fim = ""; s.tema = a.c; return r;
  }
  function virgula(s) { return s.nome ? ", " + s.nome : ""; }

  // assuntos que não são do app: melhor dizer logo do que mostrar opções sem sentido
  var FORA = /\b(previsao do tempo|vai chover|futebol|time|elefante|caminhao novo custa|(custa|preco de) um caminhao|historia|cozinhar|musica|descobriu|empresta\w*|jogo (de|do|da|ontem|hoje)|placar|salario|vaga de emprego|emprego|horoscopo|loteria|mega sena|receita de|piada|namorad\w*|mulher solteira|eleicao|presidente|telefone da prefeitura|(arruma|arrumar|tem|achar|acha|arranja) (uma |um )?(carga|frete) (pra|para)|preco do diesel|(quanto|valor) (ta|esta|e|custa|do|o) ?(o |do )?diesel|melhor pneu|bitcoin)\b/;
  /* ---------- Pedidos: "evita pedágio", "liga o modo escuro" (01/01/2027) ----------
     Aqui só entende o pedido; quem mexe na chave é a tela (fazer). Na dúvida entre pergunta e pedido, não mexe: explica. */
  var EVITAR = [["pedagio", /\bpedagios?\b/], ["balsa", /\bbalsas?\b/], ["terra", /\b(estradas?|ruas?|vias?) de (terra|chao|barro)\b/], ["risco", /\balto risco\b|\b(areas?|regiao|regioes|lugar|lugares) (de risco|perigos\w+)\b|\broubo de carga\b/]];
  function pedido(txt, l) {
    var pode = /^(voce |vc )?(pode|poderia)\b/.test(l);
    if (/\?/.test(txt) && !pode || l.split(" ").length > 14) return null;
    if (/\b(como|onde|qual|quais|quanto|quando|por ?que|pq|o que|oque|sera|tem|da (pra|para)|consigo|posso|ele|ela|app|gps|voces|vcs|se|liguei|desliguei|ativei|mas|menos|so|funcion\w+|deu)\b/.test(l)) return null;
    if (/^(ligar|ativar|colocar|botar|deixar|mudar|usar|desligar|desativar|tirar|remover|mostrar|ver|exibir|esconder)\b/.test(l)) return null;   // "deixar a tela escura" costuma ser "como deixo…": explica
    var faz = /\b(liga|ligue|ligar|ativa|ative|ativar|coloca|coloque|colocar|bota|bote|botar|poe|deixa|deixe|deixar|muda|mude|mudar|quero|queria|usa|use|usar)\b/.test(l);
    var tira = /\b(desliga|desligue|desligar|desativa|desative|desativar|tira|tire|tirar|remove|remover)\b/.test(l);
    if (/\b(modo|tema|mapa|tela|app)\b/.test(l)) {
      if (/\b(modo|tema) automatico\b/.test(l) && faz) return [["tema", "auto"]];
      if (/\b(escur[oa]|noturno)\b/.test(l) && (faz || tira)) return [["tema", tira ? "claro" : "escuro"]];
      if (/\bclar[oa]\b/.test(l) && faz && !tira) return [["tema", "claro"]];
    }
    if (/\b(comunidades?|favelas?)\b/.test(l)) {
      if (/\b(esconde|esconda|esconder|nao (mostra|mostre|mostrar|quero ver))\b/.test(l) || tira && /\bmapa\b/.test(l)) return [["comunidades", false]];
      if (/\b(mostra|mostre|mostrar|ver|exibe|exibir)\b/.test(l)) return [["comunidades", true]];
      return null;
    }
    var tp = /\bsempre\b/.test(l) && /\brotas?\b|\bcaminhos?\b|\bcalcul\w+/.test(l) && (/\bcurt[oa]\b/.test(l) ? "curta" : /\brapid[oa]\b/.test(l) ? "rapida" : /\beconomic[oa]\b/.test(l) ? "eco" : "");
    if (tp && !tira && !/\bnao\b/.test(l)) return [["tipo", tp]];
    var itens = EVITAR.filter(function (e) { return e[1].test(l); }).map(function (e) { return e[0]; });
    if (!itens.length) return null;
    var liga;
    if (/\bevit/.test(l)) {
      if (tira || /\b(para|pare|parar) de evitar\b|\bnao (precisa|quero|e para|e pra)( mais)? evitar\b|\bnao evit(a|e|ar) mais\b/.test(l)) liga = false;
      else if (/\bnao\b/.test(l)) return null;   // "não evita pedágio": pode ser reclamação
      else if (/\b(evita|evite)\b/.test(l) || (faz || pode) && /\bevitar\b/.test(l)) liga = true;
    } else if (/\bnao (quero|passa|passe|me (manda|mande|leva|leve|joga|jogue))\b|\b(desvia|desvie|foge|fuja) d[aeo]s?\b|\b(quero|queria|faz|faca|rota|caminho)\b.*\bsem\b/.test(l)) liga = true;
    return liga === undefined ? null : itens.map(function (i) { return [i, liga]; });
  }
  /* ---------- Continuar a conversa (pedido do Ricardo, 01/01/2027) ----------
     s.tema = último assunto explicado; s.ped = último pedido atendido; s.sug = o que dá para ligar no assunto atual;
     s.pend = o que eu acabei de perguntar (só vale para a mensagem seguinte). */
  var NOMES = { pedagio: "evitar pedágios", balsa: "evitar balsas", terra: "evitar estrada de terra", risco: "evitar áreas de alto risco", comunidades: "mostrar comunidades no mapa" };
  var SOLTO = EVITAR.concat([["terra", /\b(terra|chao|barro)\b/], ["risco", /\b(risco|roubo)\b/]]);
  function card(id) { return CAD.filter(function (c) { return c.id === id; })[0]; }
  function citados(l) { var v = {}; return SOLTO.filter(function (e) { return e[1].test(l) && !v[e[0]] && (v[e[0]] = 1); }).map(function (e) { return e[0]; }); }
  function oferecer(ps, antes) { return { txt: (antes || "") + "Quer que eu " + (ps[0][1] === false ? "desligue" : "ligue") + ": " + ps.map(function (p) { return p[0] === "tema" ? "modo " + p[1] : NOMES[p[0]]; }).join(" e ") + "?", oferta: ps }; }
  function inverte(ps, on) { return ps.map(function (p) { return p[0] === "tema" ? ["tema", on ? (p[1] === "claro" ? "escuro" : p[1]) : "claro"] : p[0] === "tipo" ? ["tipo", on ? p[1] : ""] : [p[0], on]; }); }
  function continuar(s, txt, l) {
    var n = l, x, pend = s.pend || {}, alvo = pend.oferta || s.sug || s.ped, perg = /\?/.test(txt);
    // tira as palavras de ligação: "então liga pra mim, por favor" -> "liga"
    while ((x = n.replace(/^(agora|entao|ta|ok|mas|ai|e|pronto|beleza|blz|certo|tudo bem|por favor|pfv) (?=\S)/, "").replace(/(\S) (pra mim|para mim|por favor|pfv|entao|agora|ai|tambem|isso|essa|esse|ele|ela|essa opcao|essa ai|esse ai)$/, "$1")) !== n) n = x;
    if (pend.opcoes) {
      var o = pend.opcoes, i = /^(a |o |e a |e o )?(1|um|uma|primeir[ao])( opcao)?$/.test(n) ? 0 : /^(a |o )?(2|dois|duas|segund[ao])( opcao)?$/.test(n) ? 1 : /^(a |o )?(3|tres|terceir[ao])( opcao)?$/.test(n) ? 2 : /^(a |o )?ultim[ao]$/.test(n) ? o.length - 1 : -1;
      if (i < 0 && o.length === 1 && /^(sim|isso|isso mesmo|e|e isso|essa|exato|s)$/.test(n)) i = 0;
      if (o[i]) return daPergunta(s, o[i]);
      if (/^(sim|s|isso|isso mesmo)$/.test(n)) return { txt: "Qual delas? Toque em uma, ou diga \"a primeira\", \"a segunda\"…", opcoes: o, duvida: true };
      if (/^(como assim|nao entendi|por que|pq)$/.test(n)) return { txt: "É que a sua pergunta pode ser mais de uma coisa" + virgula(s) + ". Toque na que chega mais perto, ou me conte de outro jeito.", opcoes: o, duvida: true };
      if (/^(nao|nenhuma|nenhuma dessas|nenhuma delas|nao e isso|nem uma)$/.test(n)) return { txt: "Tudo bem" + virgula(s) + ". Me conte com outras palavras o que você precisa.", humano: true };
    }
    if (pend.oferta && /^(nao|nao quero|nao precisa|deixa|deixa assim|agora nao|negativo|deixa quieto)$/.test(n)) return { txt: "Tudo bem, deixei como está." };
    if (/^(desfaz|desfazer|desfaca|volta|volta atras|volta como estava|cancela|cancelar|deixa como estava|me enganei|errei|falei errado)$/.test(n) && s.ped) return { txt: "", desfazer: true };
    if (pend.oferta && /^(sim|s|quero|quero sim|pode|pode sim|pode ser|claro|isso|isso mesmo|faz|faz isso|faca|aham|uhum|vai|bora|manda|sim pode|sim quero|sim liga|sim pode ligar|com certeza)$/.test(n)) return { txt: "", pedido: pend.oferta };
    if (/^(sim )?(pode |quero )?(liga|ligue|ligar|ativa|ative|ativar|religa)( de novo| novamente| la)?$/.test(n)) return alvo ? { txt: "", pedido: inverte(alvo, pend.oferta && pend.oferta[0][1] === false ? false : true) } : { txt: "Ligar o quê" + virgula(s) + "? Pode dizer, por exemplo, \"evita pedágio\" ou \"liga o modo escuro\"." };
    if (/^(pode )?(desliga|desligue|desligar|desativa|desative|desativar|nao quero mais|tira|tirar)( de novo| novamente)?$/.test(n)) return alvo ? { txt: "", pedido: inverte(alvo, false) } : { txt: "Desligar o quê" + virgula(s) + "? Pode dizer, por exemplo, \"para de evitar pedágio\"." };
    // "e balsa também", "e a estrada de terra", "pedágio não"
    var it = citados(l), dePedido = s.ped && EVITAR.some(function (e) { return e[0] === s.ped[0][0]; }), resto = l.replace(/\b(pedagios?|balsas?|estradas?|ruas?|terra|chao|barro|areas?|regiao|regioes|alto|risco|roubo|carga|e|a|o|as|os|de|do|da|em|na|no|tambem|agora|mas|nao|ja|pra|para|com|so|faz|isso|mesma coisa|igual|ainda|por favor)\b/g, "").trim();
    if (it.length && !resto && (dePedido || s.sug)) {
      var v = dePedido ? s.ped[0][1] : true; if (/\bnao\b/.test(l)) v = false;
      var ps = it.map(function (k) { return [k, v]; });
      return dePedido && !perg ? { txt: "", pedido: ps } : oferecer(ps, dePedido ? "" : "É no mesmo lugar: ☰ › Opções de rota. ");
    }
    if (s.ped && /^(ja )?(ta|esta) (ligad[oa]|desligad[oa]|valendo|funcionando|ativad[oa])$|^(ja )?(vale|valendo|funciona)( ja)?( (pra|para|nessa|nesta|na) ?(essa|esta|a)? ?(rota|viagem)( atual| de agora)?)?$|^(preciso|precisa|tem que|tenho que) (tracar|calcular|fazer)( a rota)?( de novo| outra vez| novamente)$/.test(n)) return { txt: s.ped[0][0] === "tema" || s.ped[0][0] === "comunidades" ? "Já está valendo" + virgula(s) + "." : "Vale a partir da próxima rota. Se já tem uma rota na tela, trace de novo para ela seguir essa escolha." };
    var c = s.tema;
    if (/^(abre|abra|abrir|pode abrir|abre la|me leva la|me leva ate la|vai la|abre essa tela|abre a tela)$/.test(n)) return c && c.ir ? { txt: "Abrindo " + c.rt + ".", c: c, abrirTela: c.ir } : { txt: "Abrir o quê" + virgula(s) + "? Me diga a função, por exemplo \"gastos\" ou \"postos\"." };
    if (!c) return null;
    if (c.ir && /^(onde( que)? (fica|e|esta|ta|acho|encontro|vejo)|como (chego|entro|vou)( la| nisso| nessa tela)?|cade|nao (achei|encontrei|acho))$/.test(n)) return { txt: "É só tocar no botão aqui embaixo, que eu abro direto para você.", c: c };
    if (/^(nao entendi|como assim|explica( melhor| de novo)?|explique( melhor| de novo)?|repete|repita|pode repetir|nao ficou claro|fala de novo|como (eu )?(faco|faz|uso|funciona)|como)$/.test(n)) {
      var fr = trocar(Array.isArray(c.r) ? c.r[0] : c.r).replace(/\{nome\}/, "").replace(/([.!?]) (?=[A-ZÀ-Ú])/g, "$1\n").split(/\n+/).filter(Boolean);
      return { txt: "Vou por partes" + virgula(s) + ":\n\n" + fr.map(function (f) { return "• " + f; }).join("\n"), c: c, humano: true };
    }
    if (VANT[c.id] && /^(por ?que|pq|pra que|para que|(pra|para) que serve|serve (pra|para) (o )?que|vale a pena|(no|em) que (me )?ajuda|qual a vantagem)$/.test(n)) return vantagem(s, "qual a vantagem de " + limpar(c.p)) || null;
    if (c.id === "offline" && /^(como|onde)( eu)? baix\w+( o mapa)?$/.test(n)) return daPergunta(s, c);
    return null;
  }
  function lembrar(s, txt, r) {
    var l = limpar(txt), q;
    s.pend = null;
    if (r.dados) { s.ped = s.sug = null; s.ditas = []; s.rep = false; s.tema = card(r.dados) || s.tema; return r; }
    if (r.pedido) s.ultGasto = null;   // "desfaz" vale para a última coisa feita
    if (r.c) { s.ditas = [marca(r)]; s.cit = citados(l); s.rep = false; } else if (r.fimConversa || r.pedido) { s.ditas = []; s.rep = false; }
    if (r.pedido) { s.ped = r.pedido; s.sug = null; q = r.pedido[0][0]; s.tema = card(q === "tema" ? "aparencia" : q === "comunidades" ? "comunidade" : "opcoes") || s.tema; }
    else if (r.c && !r.abrirTela) {
      var id = r.c.id, its = citados(l);
      if (!/^(opcoes|aparencia|risco|terra|comunidade)$/.test(id)) { s.ped = null; s.sug = null; }
      else if (id === "opcoes" && its.length) s.sug = its.map(function (k) { return [k, true]; });
      else if (id === "aparencia" && /\b(escur\w+|noturno|noite)\b/.test(l)) s.sug = [["tema", "escuro"]];
      else if (id === "risco") s.sug = [["risco", true]];
      else if (id === "terra") s.sug = [["terra", true]];
      else if (id === "comunidade") s.sug = [["comunidades", true]];
      if ((id === "opcoes" || id === "aparencia") && s.sug && !r.vantagem && /\b(como|tem|evit\w+|desvi\w+|fug\w+|sem|da (pra|para)|escuro)\b/.test(l) && !/\bnao\b/.test(l)) { r.oferta = s.sug; r.fim = "Quer que eu ligue para você?"; s.ped = null; }
    }
    if (r.oferta) { s.pend = { oferta: r.oferta }; s.sug = r.oferta; }
    else if (r.opcoes) s.pend = { opcoes: r.opcoes };
    return r;
  }
  /* ---------- Não repetir a mesma resposta (pedido do Ricardo, 02/01/2027) ----------
     Perguntou de outro jeito e ia sair a resposta que acabei de dar? Então eu não entendi: mostro os outros assuntos
     parecidos. Na segunda vez seguida, assumo que não sei, anoto a pergunta e ofereço o Ricardo. s.ditas = o que já respondi. */
  function marca(r) { return r.c ? r.c.id + (r.vantagem ? "+" : "") : ""; }
  function semRepetir(s, txt, r) {
    var ditas = s.ditas || [], its = citados(limpar(txt)), novo = r.c && r.c.id === "opcoes" && its.some(function (k) { return (s.cit || []).indexOf(k) < 0; });
    function ja(id) { return ditas.indexOf(id) >= 0; }
    if (!ditas.length || r.urgente || r.pedido) return r;
    if (r.c ? !ja(marca(r)) : !r.opcoes) return r;
    if (novo) return { txt: "Essa fica na mesma tela" + virgula(s) + ": ☰ › Opções de rota. É só ligar ou desligar lá.", c: r.c };   // "e balsa?" depois de "pedágio"
    var ops = r.opcoes ? r.opcoes.filter(function (c) { return !ja(c.id); }) : [];
    if (r.opcoes && ops.length === r.opcoes.length) return r;
    if (r.c) ops = procurar(txt).filter(function (x) { return x.n >= .34 && !ja(x.c.id) && !x.c.urgente; }).slice(0, 3).map(function (x) { return x.c; });
    var segunda = s.rep; s.rep = true;
    if (ops.length && !segunda) return { txt: "Eu ia te dar a mesma resposta de antes" + virgula(s) + ", então acho que não entendi. É alguma destas?", opcoes: ops, duvida: true, humano: true, repetiu: true };
    return { txt: (segunda ? "Continuo sem entender" + virgula(s) + ", e não vou ficar repetindo a mesma coisa." : "Eu ia te dar a mesma resposta de antes" + virgula(s) + ", e pelo jeito não era isso que você queria saber.") + " Essa eu ainda preciso aprender.", humano: true, naoSei: true, repetiu: true };
  }
  function responder(s, txt) { 
    var d = g.AssistenteDados && g.AssistenteDados.tentar(s, txt);   // gastos, documentos e jornada do próprio motorista (assistente-dados.js)
    var r = lembrar(s, txt, d || continuar(s, txt, limpar(txt)) || semRepetir(s, txt, entender(s, txt)));
    if (s.largou) { if (!r.urgente) r.nota = s.largou; s.largou = null; }
    return r;
  }
  // s = conversa (nome, último assunto). Devolve { txt, c, opcoes, humano, urgente }
  function entender(s, txt) {
    var l = limpar(txt), curta = l.split(" ").length <= 5;
    var igual = CAD.filter(function (c) { return limpar(c.p) === l; })[0] || l.indexOf(" ") > 0 && CAD.filter(function (c) { return c.j.split("|").some(function (f) { return limpar(f) === l; }); })[0]; if (igual) return daPergunta(s, igual);
    var pd = pedido(txt, l); if (pd) { s.falhas = 0; return { txt: "", pedido: pd }; }
    // só por frase inteira: as palavras "fazer", "voce", "falar" confundiriam outras perguntas
    if (/^(oi |e )?((o )?que|quais coisas|no que) (e que )?(voce|vc|tu) (faz|sabe fazer|pode fazer|consegue fazer|pode me ajudar)( por mim| pra mim| para mim| aqui)?$|^(posso|da pra|da para|consigo|tem como) (falar|perguntar falando|usar a voz)( com voce| com vc| com o assistente| aqui)?( (em vez|ao inves) de (digitar|escrever))?$/.test(l)) return daPergunta(s, CAD.filter(function (c) { return c.id === "pedidos"; })[0]);
    var vt = vantagem(s, l); if (vt) return vt;
    if (FORA.test(l)) return { txt: sortear("fora", ["Essa foge do que eu sei" + virgula(s) + ". Eu só entendo do Rota Liberada: rota, caminhão, restrições e as ferramentas do app.", "Nisso eu não consigo ajudar" + virgula(s) + ". Mas, se for algo do Rota Liberada, pode perguntar."]), naoSei: true };
    var ach = procurar(txt), a = ach[0], b = ach[1];
    var urg = BASE.filter(function (x) { return x.c.urgente; })[0];
    if (urg && /\b(socorro|me roubaram|fui (roubado|assaltado)|assalt(o|ado|ando) agora|sofri (um )?acidente|bati (o|a|de|com|meu) ?(caminhao|carreta|carro|frente)?|capotei|tombei|tombou|pegando fogo|passando mal|me seguindo|infarto|sequestr\w*|estou ferid\w|estou machucad\w)\b/.test(l)) return daPergunta(s, urg.c);
    if (/\b(falar|conversar|chama|chamar|atendente|humano|pessoa de verdade|contato|whatsapp|numero)\b.*\b(ricardo|atendente|alguem|humano|pessoa|dono|suporte)\b|^(ricardo|atendente|humano|suporte)$/.test(l)) return { txt: "Claro" + virgula(s) + ". Toque no botão aqui embaixo e escreva para o Ricardo. A resposta dele chega em Mensagens.", humano: true };
    if (/\b(voce|vc|tu) (e|eh) (um |uma )?(robo|ia|humano|pessoa|gente|maquina|real|o ricardo)|inteligencia artificial|\b(qual (e )?(o )?(seu|teu) nome|como (voce|vc) se chama)\b|\bquem (e|eh) (voce|vc)\b|\bestou falando com quem\b|\bcom quem (eu )?(estou|to) falando\b/.test(l)) return { txt: "Sou o assistente automático do Rota Liberada. Não sou uma pessoa, mas conheço bem o app e respondo na hora. O que eu não souber, a gente passa para o Ricardo." };
    var puro = /^(mas |ainda |isso |ja fiz e |fiz e |tentei e |aqui )*(nao (deu|funcionou|resolveu|consegui|adiantou|entendi|apareceu|deu certo)|continua (igual|do mesmo jeito)|mesma coisa|nada ainda|ainda nao|nao foi|nao|nada)( certo| nada| ainda| nao| isso)*$/.test(l);
    if (puro && !s.tema) return { txt: "Me conte o que você estava tentando fazer" + virgula(s) + ", que eu explico o passo a passo." };
    if (puro || !/\b(como|qual|onde|quanto)\b/.test(l) && /\b(nao (deu|funcionou|resolveu|consegui|adiantou|entendi|apareceu|deu certo)|continua (igual|do mesmo jeito)|mesma coisa|nada ainda)\b/.test(l) && curta && s.tema && !(a && a.n > .5)) return { txt: sortear("nao", ["Poxa" + virgula(s) + ". Então não vale ficar insistindo: me conte com mais detalhes o que aparece na tela, ou mande direto para o Ricardo, que ele olha com você.", "Entendi, ainda não foi. Tente me contar em que passo parou. Se preferir, mande para o Ricardo, que ele vê o seu caso."]), humano: true, assunto: s.tema.p };
    if (/^(ok |blz |beleza |show |certo |ah |muito |valeu )*(obrigad\w*|valeu|vlw|brigad\w*|agradec\w*|tmj|show|deu certo|resolveu|funcionou|consegui|perfeito|beleza|blz|top|ok|entendi|certo|joia)\b/.test(l) && curta && !(a && a.n > .72)) return { txt: sortear("obg", ["Por nada" + virgula(s) + "! Boa viagem e vá com Deus.", "Que bom que ajudou. Precisando, é só chamar.", "Disponha" + virgula(s) + ". Boa estrada!"]), fimConversa: true };
    if (/^(tchau|ate (mais|logo|amanha|depois)|falou|fui|boa viagem)( .{0,15})?$/.test(l) && curta && !(a && a.n > .5)) return { txt: "Até mais" + virgula(s) + "! Boa estrada.", fimConversa: true };
    if (/^(oi+|ola|opa|e ai|eai|salve|fala|bom dia|boa tarde|boa noite|tudo bem|hey|alo)\b/.test(l) && !palavras(l.replace(/^(oi+|ola|opa|e ai|eai|salve|fala|alo|hey)\b|bom dia|boa tarde|boa noite|tudo (bem|bom|certo)|beleza|blz/g, " ")).length) return { txt: sortear("oi", [saudacao() + virgula(s) + "! Me conte, qual é a dúvida?", "Opa" + virgula(s) + ", tudo certo? Em que posso ajudar?"]) };
    if (/\b(burr[oa]|idiota|inutil|porcaria|lixo|merda|bosta|pessimo|horrivel|nao presta|uma droga|vergonha)\b/.test(l) && !(a && a.n > .5)) return { txt: "Entendo a irritação" + virgula(s) + ", e peço desculpa. Me diga o que aconteceu, que eu tento resolver agora. Se preferir, conte direto para o Ricardo: reclamação assim ele quer ler.", humano: true };
    // "pode passar / entrar na rua tal": nunca garantir
    var pp = BASE.filter(function (x) { return x.c.id === "podepassar"; })[0];
    if (pp && /\b(posso|pode|da (pra|para)|consigo|e proibido|passa)\b.*\b(passar|entrar|circular|andar|rodar|trafegar|na|pela|no|pelo|nessa)\b.*\b(rua|avenida|av|marginal|rodovia|centro|ponte|viaduto|cidade|tunel|bairro|br|sp)\b/.test(l) && !/\b(aqui|evitar|evito|app|rota passar)\b/.test(l)) return daPergunta(s, pp.c);
    if (a && (a.n >= .56 && (!b || a.n - b.n >= .05 || a.n >= .8) || a.n >= .46 && (!b || a.n - b.n >= .11))) return daPergunta(s, a.c);
    if (a && a.n >= .36) {
      var ops = ach.filter(function (x) { return x.n >= a.n * .68; }).slice(0, 3).map(function (x) { return x.c; });
      return { txt: ops.length === 1 ? "Só para confirmar" + virgula(s) + ": é isto que você quer saber?" : sortear("duv", ["Só para eu não te responder errado" + virgula(s) + ": é alguma destas?", "Acho que entendi, mas quero ter certeza. É alguma destas?", "Deixe eu confirmar antes. Você quer saber:"]), opcoes: ops, duvida: true };
    }
    s.falhas++;
    if (!palavras(txt).length) return { txt: "Pode me contar um pouco mais" + virgula(s) + "? Por exemplo: \"como evito pedágio\" ou \"o GPS está sem voz\"." };
    return { txt: s.falhas > 1 ? "Essa também eu não sei" + virgula(s) + ", e prefiro não chutar." :
      sortear("nsei", ["Essa eu ainda não sei responder" + virgula(s) + ", e não quero te passar coisa errada.", "Boa pergunta" + virgula(s) + ", mas essa eu ainda não aprendi."]), humano: true, naoSei: true };
  }
  g.AssistenteRota = { nova: nova, responder: responder, procurar: procurar, abrir: abrir, irPara: irPara };
  if (!g.document || !document.getElementById("menuCorpo")) return;

  /* ---------- Perguntas que eu não soube: o Ricardo vê, com o nome de quem perguntou ---------- */
  var K_DUV = "rotaLiberada.duvidas", API_DUV = "https://gps.topvtrine.com/duvidas-api.php", mandando = false;
  function semDados(x) {   // telefone, e-mail, placa e link não saem do celular
    return String(x).replace(/[^\s@]+@[^\s@]+/g, "[e-mail]").replace(/(https?:\/\/|www\.)\S+/gi, "[link]").replace(/\b(?:[A-Za-z]{3}-?|[A-Z]{3} )\d[A-Za-z0-9]\d{2}\b/g, "[placa]").replace(/\+?\(?\d(?:[\s().\/-]*\d){6,}/g, "[número]").replace(/\s+/g, " ").trim().slice(0, 200);
  }
  function meuCad() { var c = g.Fundadores && g.Fundadores.cadastro && g.Fundadores.cadastro(); return c && c.id && c.token ? c : null; }
  function avisoAnotei() { return "\n\n" + (meuCad() ? "Anotei a sua pergunta com o seu nome, para o Ricardo ver e me ensinar." : "Anotei a sua pergunta, para o Ricardo ver e me ensinar.") + " Se você precisa de uma resposta dele, toque no botão aqui embaixo."; }
  function fila(n) { try { if (n) localStorage.setItem(K_DUV, JSON.stringify(n.slice(-20))); var l = JSON.parse(localStorage.getItem(K_DUV) || "[]"); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
  function anotar(txt) { txt = semDados(txt); if (limpar(txt).length < 4) return; var l = fila(); if (l.indexOf(txt) < 0) { l.push(txt); fila(l); } mandarFila(); }
  function mandarFila() {   // sem internet fica guardada e vai na próxima vez
    var l = fila(); if (mandando || !l.length || navigator.onLine === false) return; mandando = true;
    var c = meuCad(), corte = g.AbortController ? new AbortController() : null, rel = setTimeout(function () { if (corte) corte.abort(); }, 12000);
    fetch(API_DUV, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify({ acao: "guardar", txt: l[0], id: c ? String(c.id) : "", token: c ? String(c.token) : "" }), cache: "no-store", credentials: "omit", signal: corte ? corte.signal : undefined })
      .then(function (r) { return r.ok || r.status === 400; }, function () { return false; })
      .then(function (foi) { clearTimeout(rel); mandando = false; if (foi && fila(fila().filter(function (x) { return x !== l[0]; })).indexOf(l[0]) < 0) mandarFila(); });
  }

  /* ---------- Tela ---------- */
  var conversa = null, falas = [], t = null;
  function esc(x) { return String(x == null ? "" : x).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function links(x) { return esc(x).replace(/https:\/\/[^\s<]*[^\s<.,:;]/g, function (u) { return '<a href="' + u + '" target="_blank" rel="noopener">' + u.replace("https://", "") + "</a>"; }); }
  function primeiroNome() {
    var c = g.Fundadores && g.Fundadores.cadastro && g.Fundadores.cadastro(), n = c ? String(c.nome || "").trim().split(/\s+/)[0] : "";
    return /^[A-Za-zÀ-ÿ'-]{2,20}$/.test(n) ? n.charAt(0).toUpperCase() + n.slice(1).toLowerCase() : "";
  }
  function css() {
    if (document.getElementById("cssAssistente")) return;
    var s = document.createElement("style"); s.id = "cssAssistente";
    s.textContent = "#telaAssistente .as-cx{width:100%;max-width:560px;height:92vh;height:92dvh;display:flex;flex-direction:column;background:var(--papel);color:var(--asfalto);border-radius:18px 18px 0 0;overflow:hidden}" +
      "#telaAssistente .as-topo{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid var(--linha)}#telaAssistente .as-topo b{display:block;font-family:var(--f-titulo);font-size:20px;line-height:1.15}#telaAssistente .as-topo small{color:var(--suave);font-size:13px}#telaAssistente .as-topo div{flex:1;min-width:0}" +
      "#telaAssistente .as-x{width:auto;margin:0;flex:none;min-height:44px;padding:0 14px;border:1px solid var(--linha);border-radius:12px;background:transparent;color:inherit;font:inherit;font-weight:700;cursor:pointer}" +
      "#telaAssistente .as-l{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;background:var(--fundo)}" +
      "#telaAssistente .as-f{max-width:88%;padding:11px 14px;border-radius:16px;font-size:17px;line-height:1.42;white-space:pre-wrap;overflow-wrap:anywhere;align-self:flex-start;background:var(--papel);border:1px solid var(--linha);border-bottom-left-radius:5px}" +
      "#telaAssistente .as-f.eu{align-self:flex-end;background:#ffd400;color:#14171a;border-color:#ffd400;border-radius:16px 16px 5px 16px}#telaAssistente .as-f a{color:inherit;font-weight:700}" +
      "#telaAssistente .as-b{display:flex;flex-wrap:wrap;gap:8px;max-width:96%}#telaAssistente .as-b button{min-height:46px;padding:8px 14px;border-radius:14px;border:1.5px solid var(--linha);background:var(--papel);color:var(--asfalto);font:inherit;font-weight:700;font-size:16px;text-align:left;cursor:pointer}#telaAssistente .as-b button.as-p{background:#0b3d7a;border-color:#0b3d7a;color:#fff}" +
      "#telaAssistente .as-e{display:flex;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--linha)}#telaAssistente .as-e input{flex:1;min-width:0;min-height:50px;padding:0 14px;border:1.5px solid var(--linha);border-radius:14px;background:var(--fundo);color:var(--asfalto);font:inherit;font-size:17px}#telaAssistente .as-e button{min-height:50px;padding:0 18px;border:0;border-radius:14px;background:#ffd400;color:#14171a;font:inherit;font-weight:800;font-size:17px;cursor:pointer}" +
      "#telaAssistente .as-e .as-m{flex:none;width:52px;padding:0;background:var(--papel);border:1.5px solid var(--linha);font-size:22px}#telaAssistente .as-e .as-m.ouvindo{background:#0b3d7a;border-color:#0b3d7a;box-shadow:0 0 0 4px rgba(11,61,122,.25)}" +
      "#telaAssistente .as-d{color:var(--suave);letter-spacing:2px}";
    document.head.appendChild(s);
  }
  function $(q) { return t && t.querySelector(q); }
  function rolar() {   // resposta longa: mostra desde o começo dela
    var l = $(".as-l"); if (!l) return; var f = l.querySelectorAll(".as-f"), u = f[f.length - 1];
    l.scrollTop = u && !u.classList.contains("eu") ? Math.min(l.scrollHeight, u.offsetTop - l.offsetTop - 60) : l.scrollHeight;
  }
  function fechar() { if (ouvindo) try { ouvindo.abort(); } catch (e) {} if (t) t.hidden = true; }
  /* Microfone: usa o reconhecimento de voz do próprio navegador; celular que não tem nem mostra o botão */
  var ouvindo = null;
  function microfone() {
    var R = g.SpeechRecognition || g.webkitSpeechRecognition, i = $(".as-e input"); if (!R) return;
    var m = document.createElement("button"); m.type = "button"; m.className = "as-m"; m.textContent = "🎤"; m.setAttribute("aria-label", "Falar em vez de digitar");
    i.insertAdjacentElement("afterend", m);
    m.addEventListener("click", function () {
      if (ouvindo) { try { ouvindo.stop(); } catch (e) {} return; }
      var rec, ok = false, falha = "", antes = i.placeholder;
      try { rec = new R(); } catch (e) { m.remove(); return; }
      rec.lang = "pt-BR"; rec.interimResults = false; rec.maxAlternatives = 1;
      ouvindo = rec; i.blur(); i.value = ""; i.placeholder = "Pode falar…"; m.classList.add("ouvindo"); m.setAttribute("aria-label", "Parar de ouvir");
      rec.onresult = function (ev) { var x = ev.results[0] && ev.results[0][0] && ev.results[0][0].transcript || ""; if (!x.trim() || ok || t.hidden) return; ok = true; perguntar(x.slice(0, 300)); };
      rec.onerror = function (ev) {
        var c = ev.error;
        if (c === "service-not-allowed" || c === "language-not-supported") { m.remove(); falha = "A voz não funciona neste celular. Pode digitar que eu respondo."; }
        else if (c === "not-allowed") falha = "O microfone está bloqueado para o app. Libere nas permissões do celular e toque em 🎤 de novo, ou digite.";
        else if (c === "network") falha = "Para ouvir a sua voz eu preciso de internet. Digitando, funciona mesmo sem sinal.";
        else if (c === "aborted") falha = " ";
      };
      rec.onend = function () {
        if (ouvindo !== rec) return;
        ouvindo = null; i.placeholder = antes; m.classList.remove("ouvindo"); m.setAttribute("aria-label", "Falar em vez de digitar");
        if (!ok && falha !== " " && !t.hidden) falar({ txt: falha || "Não consegui ouvir. Toque em 🎤 e fale de novo, perto do celular." });
      };
      try { rec.start(); } catch (e) { rec.onend(); }
    });
  }
  /* Mexe na mesma chave que o motorista mexeria no menu e confere se ela mudou mesmo */
  var CH = { pedagio: ["opPedagio", "evitar pedágios"], balsa: ["opBalsa", "evitar balsas"], terra: ["opTerra", "evitar estrada de terra"], risco: ["opRisco", "evitar áreas de alto risco"], comunidades: ["chkComun", "mostrar comunidades no mapa"] };
  var TIPO = { curta: "mais curta", rapida: "mais rápida", eco: "mais econômica" }, TEMA = { auto: "automático", claro: "claro", escuro: "escuro" };
  function el(i) { return document.getElementById(i); }
  function lista(l) { return l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " e " + l[l.length - 1]; }
  function ligado(p) { var e = p[0] === "tema" ? el("selTema") : CH[p[0]] && el(CH[p[0]][0]); return !!e && (p[0] === "tema" ? e.value === p[1] : e.checked === p[1]); }
  function fazer(ps) {
    var mudou = [], ja = [], falhou = [], volta = [], notas = [];
    ps.forEach(function (p) {
      var q = p[0], v = p[1], e, nome, antes;
      if (q === "tema") {
        e = el("selTema"); nome = "modo " + TEMA[v]; if (!e) { falhou.push(nome); return; }
        antes = e.value; if (antes === v) { ja.push(nome); return; }
        e.value = v; e.dispatchEvent(new Event("change")); mudou.push(nome); volta.push(["tema", antes]); return;
      }
      if (q === "tipo") {
        e = el("opTipo-" + v); nome = "calcular sempre a rota " + TIPO[v]; antes = Object.keys(TIPO).filter(function (k) { var x = el("opTipo-" + k); return x && x.checked; })[0];
        if (v === "") { if (antes) el("opTipo-" + antes).click(); mudou.push("mostrar todas as opções de rota"); return; }
      } else { e = el(CH[q][0]); nome = CH[q][1]; antes = e && e.checked; }
      if (!e) { falhou.push(nome); return; }
      var quer = q === "tipo" ? true : v;
      if (e.checked === quer) { ja.push(nome); return; }
      e.click();
      if (e.checked !== quer) { falhou.push(nome); return; }
      mudou.push(nome); volta.push([q, q === "tipo" ? antes || "" : antes]);
      if (q === "risco" && quer) notas.push("Ela desvia quando o caminho não fica mais de 15% mais longo.");
      if (q === "comunidades") notas.push(quer ? "Aproxime o mapa para ver as áreas em marrom." : "A rota continua evitando cortar por dentro.");
    });
    var av = el("toast"); if (av && mudou.length) av.hidden = true;   // a conversa já diz o que mudou
    var k = ps[0][0], off = ps[0][1] === false, t = [];
    if (mudou.length) t.push("Pronto" + virgula(conversa) + ". " + (k === "tema" ? "Mudei para o " : off ? "Desliguei: " : "Liguei: ") + lista(mudou) + "." + (k === "tema" || k === "comunidades" ? "" : " Vale para a próxima rota que você traçar."));
    if (ja.length) t.push(k === "tema" ? "O app já está no " + lista(ja) + "." : "Já estava " + (off ? "desligado: " : "ligado: ") + lista(ja) + ".");
    if (falhou.length) t.push("Não consegui mudar por aqui: " + lista(falhou) + ". Tente pelo menu ☰.");
    return { txt: t.concat(notas).join("\n\n"), volta: volta, sempre: false };
  }
  function botoes(f) {
    var bs = [];
    (f.opcoes || []).forEach(function (c) { bs.push(["", c.p, function () { perguntar(c.p, c); }]); });
    if (f.c && f.c.ir && document.getElementById(f.c.ir)) bs.push(["", "Abrir " + f.c.rt, function () { irPara(f.c.ir); }]);
    (f.rapidas || []).forEach(function (x) { bs.push([x[2] || "", x[0], function () { perguntar(x[1]); }]); });
    if (f.tela && document.getElementById(f.tela[0])) bs.push(["", "Abrir " + f.tela[1], function () { irPara(f.tela[0]); }]);
    if (f.oferta) bs.push(["as-p", f.oferta[0][1] === false ? "Sim, desligar" : "Sim, ligar", function () { perguntar("Sim"); }]);
    if (f.volta && f.volta.length) bs.push(["", "Desfazer", function () { f.volta = null; perguntar("Desfazer"); }]);
    if (f.duvida) bs.push(["", "Nenhuma dessas", function () { f.duvida = false; f.opcoes = null; anotar(f.pergunta); falar({ txt: "Tudo bem. Você pode tentar com outras palavras." + avisoAnotei(), humano: true, pergunta: f.pergunta }); }]);
    if (f.humano) bs.push(["as-p", "Mandar para o Ricardo", function () { paraRicardo(f.pergunta); }]);
    return bs;
  }
  function desenhar() {
    var l = $(".as-l"); if (!l) return; l.textContent = "";
    falas.forEach(function (f, i) {
      var d = document.createElement("div"); d.className = "as-f" + (f.eu ? " eu" : ""); d.innerHTML = links(f.txt + (f.fim ? "\n\n" + f.fim : "")); l.appendChild(d);
      if (f.eu || (i !== falas.length - 1 && !f.sempre)) return;   // botões só na última resposta
      var bs = botoes(f); if (!bs.length) return;
      var c = document.createElement("div"); c.className = "as-b";
      bs.forEach(function (b) { var x = document.createElement("button"); x.type = "button"; x.className = b[0]; x.textContent = b[1]; x.onclick = b[2]; c.appendChild(x); });
      l.appendChild(c);
    });
    rolar();
  }
  function falar(f) { falas.push(f); if (falas.length > 60) falas.shift(); desenhar(); }
  function perguntar(txt, certo) {
    txt = String(txt || "").trim(); if (!txt) return;
    falar({ eu: true, txt: txt });
    if (certo) conversa.gasto = null;
    var r = certo ? lembrar(conversa, txt, daPergunta(conversa, certo)) : responder(conversa, txt), nota = r.nota; r.pergunta = r.assunto ? r.assunto + " " + txt : txt;
    if (r.pedido) { r = fazer(r.pedido); conversa.volta = r.volta; }
    else if (r.desfazer) {
      var v = conversa.volta; conversa.volta = null;
      if (v && v.length) { fazer(v); conversa.ped = typeof v[0][1] === "boolean" ? v : conversa.ped; r = { txt: "Desfiz" + virgula(conversa) + ". Ficou como estava antes." }; } else r = { txt: "Não tem nada para desfazer" + virgula(conversa) + "." };
    } else if (r.oferta && r.oferta.every(ligado)) { r.oferta = null; conversa.pend = null; if (r.c) r.fim = "Essa opção já está ligada aí no seu app."; else r.txt = "Essa já está ligada" + virgula(conversa) + "."; }
    if (r.abrirTela) setTimeout(function () { irPara(r.abrirTela); }, 1300);
    if (r.naoSei && r.humano) { anotar(txt); r.txt += avisoAnotei(); }
    if (nota) r.txt += "\n\n" + nota;
    var l = $(".as-l"), d = document.createElement("div"); d.className = "as-f as-d"; d.textContent = "escrevendo…"; l.appendChild(d); l.scrollTop = l.scrollHeight;
    setTimeout(function () { falar(r); }, r.urgente ? 0 : 450);
  }
  function irPara(id) {
    var e = document.getElementById(id); if (!e) return; fechar();
    if (e.tagName !== "DETAILS") { e.click(); return; }
    var bm = document.getElementById("btnMenu"); if (bm) bm.click();
    setTimeout(function () { var c = document.getElementById("menuCorpo"), p = e.getAttribute("data-pag"); if (c && p) c.setAttribute("data-pag", p); e.open = true; e.scrollIntoView({ block: "start" }); }, 120);
  }
  function paraRicardo(txt) { fechar(); if (g.Fundadores && g.Fundadores.mensagens) g.Fundadores.mensagens(txt || ""); }
  function abrir(txt) {
    if (document.body.classList.contains("navegando")) return;   // nunca durante a viagem
    css();
    if (!t) {
      t = document.createElement("div"); t.id = "telaAssistente"; t.className = "nav-opcoes"; t.setAttribute("role", "dialog"); t.setAttribute("aria-modal", "true"); t.setAttribute("aria-label", "Assistente do Rota");
      t.innerHTML = '<div class="as-cx"><div class="as-topo"><div><b>Assistente do Rota</b><small>Resposta automática, na hora</small></div><button type="button" class="as-x op-fechar">Fechar</button></div>' +
        '<div class="as-l" aria-live="polite"></div><form class="as-e"><input type="text" maxlength="300" autocomplete="off" enterkeyhint="send" aria-label="Escreva sua dúvida" placeholder="Digite aqui…"><button type="submit">Enviar</button></form></div>';
      document.body.appendChild(t);
      microfone();
      $(".as-x").onclick = fechar;
      t.addEventListener("click", function (e) { if (e.target === t) fechar(); });
      $(".as-e").addEventListener("submit", function (e) { e.preventDefault(); var i = $(".as-e input"), v = i.value; i.value = ""; perguntar(v); });
    }
    t.hidden = false;
    var nome = primeiroNome();
    if (!conversa) {
      conversa = nova(nome); conversa.semNome = 1;
      var por = {}; CAD.forEach(function (c) { por[c.id] = c; });
      falas = [{ txt: saudacao() + (nome ? ", " + nome : "") + "! Sou o assistente do Rota Liberada. Pode perguntar do seu jeito, como se estivesse falando com um colega. Também ligo opções e anoto gastos: é só dizer \"evita pedágio\" ou \"gastei 300 de diesel\", por exemplo.\n\nSe quiser, comece por uma destas:", opcoes: ["caminhao", "opcoes", "voz", "entregas"].map(function (i) { return por[i]; }).filter(Boolean) }];
    } else conversa.nome = nome;
    desenhar(); mandarFila();
    if (txt) perguntar(txt);
  }

  /* ---------- Entrada no menu ---------- */
  var corpo = document.getElementById("menuCorpo"), b = document.createElement("button");
  b.type = "button"; b.className = "menu-item"; b.id = "btnAssistente";
  b.innerHTML = '<span class="mi-icone" aria-hidden="true">💡</span><span class="mi-texto">Tire sua dúvida<small>Resposta na hora sobre o app</small></span>';
  b.addEventListener("click", function () { var m = document.getElementById("menuFundo"); if (m) m.hidden = true; abrir(); });
  corpo.appendChild(b);
})(typeof window !== "undefined" ? window : this);
