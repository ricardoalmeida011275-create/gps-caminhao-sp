// Pedidos que mudam uma opção x perguntas que só devem ser explicadas. Rodar na pasta do app.
const fs=require('fs'),vm=require('vm');const w={};w.window=w;vm.createContext(w);
for(const f of ['caderno.js','assistente.js'])vm.runInContext(fs.readFileSync(f,'utf8'),w);
const A=w.AssistenteRota;let ok=0,tot=0;
const T=`evita pedágio|pedagio:true
Evite pedágios e balsas|pedagio:true,balsa:true
quero evitar pedágio|pedagio:true
pode evitar balsa?|balsa:true
não quero passar em pedágio|pedagio:true
quero uma rota sem pedágio|pedagio:true
me leva sem pedagio|nada
foge de pedágio|pedagio:true
desvia das áreas de risco|risco:true
evita área de alto risco|risco:true
liga o evitar áreas de alto risco|risco:true
evita estrada de terra|terra:true
não me manda por estrada de terra|terra:true
para de evitar pedágio|pedagio:false
não precisa mais evitar balsa|balsa:false
não evita mais pedágio|pedagio:false
desliga o evitar alto risco|risco:false
tira o evitar pedágio|pedagio:false
liga o modo escuro|tema:escuro
coloca no modo escuro|tema:escuro
desliga o modo escuro|tema:claro
deixa o mapa claro|tema:claro
bota no modo automático|tema:auto
mostra as comunidades no mapa|comunidades:true
esconde as comunidades|comunidades:false
não quero ver comunidade no mapa|comunidades:false
usa sempre a rota mais curta|tipo:curta
calcula sempre a rota mais rápida|tipo:rapida
quero sempre a rota econômica|tipo:eco
como evito pedágio|nada
como evitar pedagio?|nada
evita pedágio?|nada
o app evita pedágio|nada
ele não evita pedágio|nada
não evita pedágio|nada
evitar pedágio|nada
evita pedágio mas não balsa|nada
liguei evitar pedágio e não funcionou|nada
por que não evitou o pedágio|nada
tem como tirar o pedágio|nada
quanto é o pedágio|nada
quero saber do pedágio|nada
o que é alto risco|nada
estou em uma área de risco|nada
roubaram minha carga socorro|nada
como coloco o modo escuro|nada
a tela ficou escura|nada
a rota passa por comunidade|nada
evita comunidade|nada
evita favela|nada
qual a rota mais curta|nada
quero a rota mais curta|nada
evita a marginal|nada
desliga a voz|nada
não quero pagar pedágio|pedagio:true
nao quero rua de barro|terra:true
deixar tela escura|nada
tirar o modo escuro|nada`;
for(const x of T.split('\n')){const [q,e]=x.split('|');tot++;const r=A.responder(A.nova('João'),q);const v=r.pedido?r.pedido.map(p=>p.join(':')).join():'nada';if(v===e)ok++;else console.log('ERRO',q,'| esperado',e,'| veio',v);}
console.log({total:tot,ok});
