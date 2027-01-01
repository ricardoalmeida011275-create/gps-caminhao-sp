const fs=require('fs'),vm=require('vm');const w={};w.window=w;vm.createContext(w);
for(const f of ['caderno.js','assistente.js'])vm.runInContext(fs.readFileSync(f,'utf8'),w);
const A=w.AssistenteRota;
// [pergunta, id esperado] ; "?"=não pode responder nada do caderno direto; "h"=fala de conversa
const T=`vou ter q pagar alguma coisa?|preco
o que esse app tem de bom|oque
a voz do homem é ruim quero outra|voz
volume ta baixinho|voz
rota passando em rua de barro|terra
da pra tirar pedágio da rota|opcoes
quero a rota mais curta sempre|opcoes
cadastrar minha carreta de 6 eixos|caminhao
acabou o sinal e agora|offline
app deu pau|travou
reiniciando sozinho direto|travou
nao encontra a empresa que vou descarregar|endereco
me mandou pra rua de trás do galpão|chegada
muitas paradas no mesmo dia|entregas
cliente não estava, como marco|comprovante
preciso abastecer|postos
tem aviso de radar movel?|radar
viaduto de 4 metros ele avisa|ponte
olhar o patio de cima|satelite
manda o link pra baixar|instalar
aparece email que nao é meu|conta
quero sair do cadastro e apagar tudo|excluir
quero ser parceiro|parceiro
como vejo quem entrou pelo meu link|painelparceiro
fundo preto|aparencia
mandar pro cliente onde estou|aovivo
me avisa quando vencer a cnh|documentos
vale a pena esse frete?|frete
descanso de 11 horas|jornada
funciona em moto ou carro|carro
liga na tela do caminhão?|multimidia
caminhao pode entrar na cidade de osasco agora|podepassar
tem ladrão me seguindo|emergencia
levei multa na marginal|multa
quero q passe pela dutra|passar
nunca mais quero essa rua|evitarrua
tem santa catarina?|cobertura
hj é meu rodizio?|horario
quem vê onde eu ando|privacidade
bolinha azul parada no lugar errado|gps
cancelar a viagem|sair
salvar minha casa|favorito
rota veio errada|problema
como ativo o sos|sos
posto pra banho e dormir|postos
fila na balança como aviso|amigo
qual time ganhou|?
me empresta dinheiro|?
quanto pesa um elefante|?
toca uma musica|?`.split('\n');
let ok=0,perg=0,ruim=0;
for(const l of T){const i=l.lastIndexOf('|'),q=l.slice(0,i),e=l.slice(i+1),s=A.nova('João'),r=A.responder(s,q);
 const got=r.c?r.c.id:r.opcoes?'['+r.opcoes.map(x=>x.id)+']':r.naoSei?'naosei':'h';
 let st; if(e==='?')st=r.c?'RUIM':r.opcoes?'meio':'ok';else if(e==='h')st=got==='h'?'ok':'RUIM';else st=got===e?'ok':r.opcoes&&r.opcoes.some(x=>x.id===e)?'meio':'RUIM';
 if(st==='ok')ok++;else{st==='meio'?perg++:ruim++;console.log(st,'|',q,'|esperado',e,'|veio',got,A.procurar(q).slice(0,3).map(x=>x.c.id+':'+x.n.toFixed(2)).join(' '))}}
console.log({total:T.length,ok,confirma:perg,ruim,respostas:w.CADERNO.length});
// todo título precisa responder a si mesmo
for(const c of w.CADERNO){const r=A.responder(A.nova(''),c.p);if(!r.c||r.c.id!==c.id)console.log('TITULO',c.id,'->',r.c?r.c.id:r.txt.slice(0,40))}
if(process.argv[2]){const s=A.nova('João');for(const q of process.argv[2].split(';'))console.log('\n> '+q+'\n'+A.responder(s,q).txt)}
