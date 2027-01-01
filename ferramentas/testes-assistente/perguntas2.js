const fs=require('fs'),vm=require('vm');const w={};w.window=w;vm.createContext(w);
for(const f of ['caderno.js','assistente.js'])vm.runInContext(fs.readFileSync(f,'utf8'),w);
const A=w.AssistenteRota;
// [pergunta, id esperado] ; "?"=não pode responder nada do caderno direto; "h"=fala de conversa
const T=`o aplicativo é pago ou gratuito|preco
depois do lançamento quanto vou pagar|preco
a moça do gps parou de falar|voz
aumentar o som da navegação|voz
quero caminho só asfaltado|terra
tem como desviar de balsa|opcoes
mudei de caminhão agora é um truck|caminhao
altura errada do veiculo|caminhao
baixar mapa de minas pra usar sem sinal|offline
o aplicativo fecha sozinho|travou
ta muito lento no meu celular|travou
digitei a rua e nao achou|endereco
cliente fica em condominio a entrada é outra|chegada
organizar minhas entregas do dia|entregas
tirar foto do canhoto|comprovante
achar posto de gasolina barato|postos
aviso de radar parou|radar
meu caminhao tem 4,40 ele ve ponte|ponte
quero ver foto de cima do local|satelite
instalar no celular da minha esposa|instalar
nao lembro meu email pra entrar|entrar
comprei celular novo e perdi acesso|entrar
trocar meu whatsapp|trocaremail
quero cancelar meu cadastro|excluir
quero divulgar e ganhar|parceiro
quantos por cento de comissão|comissao
deixar tela escura|aparencia
minha mulher quer saber onde to|aovivo
lembrete pra trocar oleo|documentos
quanto cobrar nesse frete|frete
controle de despesas|gastos
quanto tempo posso ficar dirigindo sem parar|jornada
sou uber uso carro|carro
tem carplay|multimidia
posso rodar na av paulista de dia|podepassar
capotei|emergencia
fui multado por causa de vcs|multa
quero devolver e receber meu dinheiro|dinheiro
passar por uma rua especifica no caminho|passar
tirar uma rua da minha rota|evitarrua
funciona no paraná|cobertura
final de placa 3|horario
é seguro? vcs guardam minha localizaçao|privacidade
localização errada no mapa|gps
encerrar a rota|sair
tem video explicando|youtube
salvar endereço do cliente|favorito
rota mandou por lugar proibido|problema
botão de panico|sos
indicar o app pra um amigo|convidar
qual melhor pneu pra carreta|?
quanto ta o diesel hoje|?
quem descobriu o brasil|?
vc sabe cozinhar|?
me arruma uma carga pra bahia|?`.split('\n');
let ok=0,perg=0,ruim=0;
for(const l of T){const i=l.lastIndexOf('|'),q=l.slice(0,i),e=l.slice(i+1),s=A.nova('João'),r=A.responder(s,q);
 const got=r.c?r.c.id:r.opcoes?'['+r.opcoes.map(x=>x.id)+']':r.naoSei?'naosei':'h';
 let st; if(e==='?')st=r.c?'RUIM':r.opcoes?'meio':'ok';else if(e==='h')st=got==='h'?'ok':'RUIM';else st=got===e?'ok':r.opcoes&&r.opcoes.some(x=>x.id===e)?'meio':'RUIM';
 if(st==='ok')ok++;else{st==='meio'?perg++:ruim++;console.log(st,'|',q,'|esperado',e,'|veio',got,A.procurar(q).slice(0,3).map(x=>x.c.id+':'+x.n.toFixed(2)).join(' '))}}
console.log({total:T.length,ok,confirma:perg,ruim,respostas:w.CADERNO.length});
// todo título precisa responder a si mesmo
for(const c of w.CADERNO){const r=A.responder(A.nova(''),c.p);if(!r.c||r.c.id!==c.id)console.log('TITULO',c.id,'->',r.c?r.c.id:r.txt.slice(0,40))}
if(process.argv[2]){const s=A.nova('João');for(const q of process.argv[2].split(';'))console.log('\n> '+q+'\n'+A.responder(s,q).txt)}
