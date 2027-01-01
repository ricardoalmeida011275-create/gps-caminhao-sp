// Conversas inteiras: cada mensagem com o resultado esperado. Rodar na pasta do app.
const fs=require('fs'),vm=require('vm');const w={};w.window=w;vm.createContext(w);
for(const f of ['caderno.js','assistente.js'])vm.runInContext(fs.readFileSync(f,'utf8'),w);
const A=w.AssistenteRota;let ok=0,tot=0;
const T=`evita pedágio=P pedagio:true > e balsa também=P balsa:true > agora desliga=P balsa:false > desfaz=desfazer
evita pedágio=P pedagio:true > agora desliga=P pedagio:false > liga de novo=P pedagio:true
evita pedágio=P pedagio:true > e a estrada de terra também=P terra:true > e risco=P risco:true > pedágio não=P pedagio:false
para de evitar balsa=P balsa:false > e pedágio também=P pedagio:false
evita pedágio=P pedagio:true > e balsa?=oferta balsa:true > sim=P balsa:true
evita pedágio=P pedagio:true > e balsa?=oferta balsa:true > não=Tudo bem, deixei > quanto custa o app=preco
evita pedágio=P pedagio:true > já tá valendo?=Vale a partir
evita pedágio=P pedagio:true > errei=desfazer
evita pedágio=P pedagio:true > onde fica isso=opcoes > abre pra mim=abre secOpcoesRota
evita pedágio=P pedagio:true > o app avisa radar=radar > desfaz=nada
evita pedágio=P pedagio:true > quanto é o pedágio=nadaP
evita pedágio=P pedagio:true > obrigado=nadaP > como coloco a altura do caminhão=caminhao
como evito pedágio?=opcoes > então liga pra mim=P pedagio:true
como evito pedágio?=opcoes > sim=P pedagio:true > e balsa também=P balsa:true
como evito pedágio?=opcoes > não=Tudo bem, deixei
como evito pedágio?=opcoes > e balsa?=oferta balsa:true > pode ligar=P balsa:true
tem modo escuro?=aparencia > quero=P tema:escuro > desliga=P tema:claro
liga o modo escuro=P tema:escuro > agora tira=P tema:claro
mostra as comunidades no mapa=P comunidades:true > agora tira=P comunidades:false
usa sempre a rota mais curta=P tipo:curta > desliga=P tipo:
como anoto meus gastos?=gastos > abre pra mim=abre btnGastos
como anoto meus gastos?=gastos > não entendi=Vou por partes
como anoto meus gastos?=gastos > não funcionou=nadaP
o que é alto risco?=risco > liga=P risco:true
funciona sem internet?=offline > como baixo?=offline
o app avisa radar?=radar > e ponte baixa?=ponte > e no carro?=carro
quanto custa o app?=preco > e tem fidelidade?=fidelidade > pra que serve?=nadaP
sim=nadaP
liga=Ligar o qu
desliga=Desligar o qu
abre=Abrir o qu
desfaz=nada
evita pedágio=P pedagio:true > socorro fui assaltado=emergencia
evita pedágio=P pedagio:true > me roubaram a carga=emergencia`;
for(const c of T.split('\n')){const s=A.nova('João');for(const p of c.split(' > ')){const k=p.lastIndexOf('='),q=p.slice(0,k),e=p.slice(k+1);tot++;const r=A.responder(s,q),j=x=>x.map(y=>y.join(':')).join();
 const v=r.pedido?'P '+j(r.pedido):r.desfazer?'desfazer':r.abrirTela?'abre '+r.abrirTela:!r.c&&r.oferta?'oferta '+j(r.oferta):r.c&&!r.txt.startsWith('Vou por')?r.c.id:r.txt;
 const bom=v===e||r.txt&&v.startsWith(e)||e==='nada'&&!r.pedido&&!r.desfazer||e==='nadaP'&&!r.pedido&&!r.desfazer;if(bom)ok++;else console.log('ERRO na conversa "'+c.slice(0,60)+'…" |',q,'| esperado',e,'| veio',v.slice(0,80));}}
console.log({mensagens:tot,ok});
