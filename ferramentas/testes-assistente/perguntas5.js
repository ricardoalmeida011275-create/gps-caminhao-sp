const fs=require('fs'),vm=require('vm');const w={};w.window=w;vm.createContext(w);
for(const f of ['caderno.js','assistente.js'])vm.runInContext(fs.readFileSync(f,'utf8'),w);
const A=w.AssistenteRota;let ok=0;
const T=`O que esse gps é diferente dos outros? Pq devo pagar para vcs sendo q tem varios gratuitos?|diferenca
O que esse gps é diferente dos outros?|diferenca
Pq devo pagar para vcs sendo q tem varios gratuitos?|diferenca
o waze é de graça pq vou pagar isso|diferenca
qual a diferença pro waze|diferenca
é melhor que o google maps?|diferenca
vale a pena pagar?|diferenca
pra que pagar se o waze é gratis|diferenca
qual a vantagem desse app|diferenca
o que vcs tem que os outros nao tem|diferenca
quanto custa|preco
é de graça?|preco
tem que pagar?|preco
o que o app faz|oque
quais as ferramentas do plus?|plus
o que tem no plano plus|plus
oq vem no plus|plus
qual a diferença do gratis pro plus|plus
o que eu ganho se assinar o plus|plus
o que continua gratis|gratis
o que eu perco se nao pagar|gratis
se eu não assinar o que funciona|gratis
quanto custa o plus|preco
quanto é o plano plus por mes|preco
como assino o plus|assinar
quero assinar|assinar
quando cai meu pagamento de parceiro|pagamento
tem fidelidade?|fidelidade
posso cancelar quando quiser?|fidelidade
tem multa se cancelar|fidelidade
se eu cancelar pago multa?|fidelidade
tem contrato?|fidelidade
como cancelo a assinatura|fidelidade
levei multa|multa
cancelar a viagem|sair
apagar minha conta|excluir
tem navegação por tempo real ?|temporeal
navegação em tempo real|temporeal
mostra o transito em tempo real|temporeal
ele desvia do transito?|temporeal
o transito é pago?|temporeal
tem transito no plano gratis|gratis
avisa congestionamento|temporeal
como vejo o transito|temporeal
quero avisar acidente na pista|amigo
onde vejo minhas viagens|tempos
quanto tempo demorou a viagem|tempos
ele me joga dentro de favela?|comunidade
a rota corta por comunidade|comunidade
tenho medo de cair no morro|comunidade
passa dentro da favela?|comunidade
o que é essa cor marrom|cores
pra que serve as cores do mapa|cores
o que significa a linha vermelha|cores
onde vejo a legenda|cores
onde tem roubo de carga|risco
lugar perigoso|risco
posso entrar na rua com truck|podepassar`.split('\n');
for(const l of T){const[q,e]=l.split('|'),r=A.responder(A.nova('João'),q),g=r.c?r.c.id:r.opcoes?'['+r.opcoes.map(x=>x.id)+']':'nada';if(g===e)ok++;else console.log(g.includes(e)?'meio':'RUIM',q,e,g)}
console.log({total:T.length,ok});
