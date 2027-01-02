// Dúvidas do dia a dia (02/01/2027). Frases diferentes das que estão no caderno, para conferir se ele entende e não só decorou.
const fs=require('fs'),vm=require('vm');const w={};w.window=w;vm.createContext(w);
for(const f of ['caderno.js','assistente.js'])vm.runInContext(fs.readFileSync(f,'utf8'),w);
const A=w.AssistenteRota;let ok=0,meio=0;
const T=`minha tela fica apagando no meio da viagem|telaacesa
pq a tela desliga toda hora|telaacesa
se eu bloquear a tela ele continua?|telaacesa
posso abrir o zap enquanto navego|segundoplano
se alguem me ligar para de funcionar?|segundoplano
come muita bateria esse app|bateria
bateria acaba rapido demais|bateria
peguei a saida errada|recalcula
errei a rua, ele refaz?|recalcula
passei direto da entrada|recalcula
quanto da de pedagio ate santos|valorpedagio
aparece o preço do pedagio?|valorpedagio
quero uma rota sem pedagio|PEDIDO pedagio,true
o cliente me mandou a localização|linkmapa
me mandaram um link do maps|linkmapa
tem como por coordenada|linkmapa
mandar minha localização pro cliente|aovivo
preciso do telefone de vocês|suporte
como mando mensagem pro ricardo|suporte
quem inventou esse aplicativo|quemfez
de quem é esse app|quemfez
da pra usar no tablet|aparelhos
tenho dois celular posso usar nos dois|aparelhos
quero ver o caminho antes de sair|verrota
quantos quilometros dá até lá|verrota
que horas vou chegar|horachegada
quanto falta pra chegar|horachegada
quero chegar as 8 que horas saio|quero
o mapa fica rodando|mapagira
mapa ta virado|mapagira
como dou zoom|zoom
quero apagar os endereços que procurei|limparbusca
quero apagar minha conta|excluir
como faço pra voltar pra casa|repetir
quero fazer a mesma viagem de ontem|repetir
transporto gasolina|perigosa
caminhão tanque|perigosa
levo carga quimica|perigosa
onde tem roubo de carga|risco
tenho autorização da prefeitura|autorizacao
meu vuc tem autorização|autorizacao
vai avisar a balança?|pesobalanca
to com excesso de peso|pesobalanca
sou motoboy|moto
serve pra moto?|moto
qual posto ta mais barato o diesel|precodiesel
quanto vou gastar de diesel nessa viagem|litros
qual o minimo da antt|antt
funciona na argentina|fora
tem em espanhol|fora
tem propaganda nesse app?|anuncios
o app tá dizendo uma coisa e a placa outra|placadiferente
a placa ta diferente do que o app fala|placadiferente
o que quer dizer zmrc|zmrc
onde paro pra descarregar|cargadescarga
dirijo ônibus|onibusveiculo
posso andar na faixa de ônibus|onibus
quero dar nota pro app|avaliar
esse app é pesado? ocupa espaço?|espaco`.split('\n');
for(const l of T){const[q,e]=l.split('|'),r=A.responder(A.nova('João'),q),g=r.c?r.c.id:r.opcoes?'['+r.opcoes.map(x=>x.id)+']':r.pedido?'PEDIDO '+r.pedido:'nada';if(g===e)ok++;else{const m=!!r.opcoes&&r.opcoes.some(x=>x.id===e);if(m)meio++;console.log(m?'meio':'RUIM',q,'| esperado',e,'| veio',g)}}
console.log({total:T.length,ok,meio,ruim:T.length-ok-meio});
