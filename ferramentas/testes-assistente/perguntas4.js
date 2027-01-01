const fs=require('fs'),vm=require('vm');const w={};w.window=w;vm.createContext(w);
for(const f of ['caderno.js','assistente.js'])vm.runInContext(fs.readFileSync(f,'utf8'),w);
const A=w.AssistenteRota;
// [pergunta, id esperado] ; "?"=não pode responder nada do caderno direto; "h"=fala de conversa
const T=`quero sabe o valor mensal|preco
e se eu nao quiser pagar depois|preco
meu app nao abre de jeito nenhum|travou
ficou tudo branco aqui|travou
ele fala muito baixo|voz
essa voz é chata, tem outra?|voz
toda vez me joga em pedagio|opcoes
prefiro o caminho mais rapido|opcoes
meu bau tem 4,20 onde ponho|caminhao
to com uma 3/4 agora|caminhao
fui parar numa estrada de chao batido|terra
deu na porta errada da fabrica|chegada
coloquei o cep e nao veio|endereco
tenho 15 clientes pra visitar|entregas
entreguei, e agora?|comprovante
cliente recusou a mercadoria|comprovante
quero ir pela bandeirantes e nao anhanguera|passar
essa rua é horrivel nao me manda mais nela|evitarrua
rodizio de quinta ele ve?|horario
tenho que tá la as 7 da manha|quero
atende no ceará?|cobertura
onde fica as area proibida|restricoes
cheguei, como desligo|sair
da pra ver a foto do lugar antes|satelite
tá doendo a vista de noite|aparencia
achar borracheiro|lugares
a setinha nao anda|gps
vou pegar estrada sem sinal|offline
para de apitar esse negocio|velocidade
passei no radar e nao avisou|radar
meu caminhao cabe no viaduto?|ponte
tem muito roubo nessa regiao?|risco
preciso de um lugar com banho|postos
tem um acidente aqui, aviso onde|amigo
minha patroa quer acompanhar|aovivo
mandou eu na contramao|problema
tempo de descanso|jornada
quanto lucrei esse mes|gastos
quanto cobro por km|frete
avisa troca de oleo?|documentos
funciona em van|carro
da pra jogar na multimidia|multimidia
meu patrao consegue me ver?|privacidade
quero representar vcs na minha cidade|parceiro
quantas pessoas ja indiquei|painelparceiro
perdi o celular e comprei outro|entrar
chegou uma multa pra mim|multa
posso entrar na 23 de maio com truck|podepassar
qual a capital da frança|?
me conta uma historia|?
quem é o melhor cantor sertanejo|?
quanto custa um caminhao novo|?`.split('\n');
let ok=0,perg=0,ruim=0;
for(const l of T){const i=l.lastIndexOf('|'),q=l.slice(0,i),e=l.slice(i+1),s=A.nova('João'),r=A.responder(s,q);
 const got=r.c?r.c.id:r.opcoes?'['+r.opcoes.map(x=>x.id)+']':r.naoSei?'naosei':'h';
 let st; if(e==='?')st=r.c?'RUIM':r.opcoes?'meio':'ok';else if(e==='h')st=got==='h'?'ok':'RUIM';else st=got===e?'ok':r.opcoes&&r.opcoes.some(x=>x.id===e)?'meio':'RUIM';
 if(st==='ok')ok++;else{st==='meio'?perg++:ruim++;console.log(st,'|',q,'|esperado',e,'|veio',got,A.procurar(q).slice(0,3).map(x=>x.c.id+':'+x.n.toFixed(2)).join(' '))}}
console.log({total:T.length,ok,confirma:perg,ruim,respostas:w.CADERNO.length});
// todo título precisa responder a si mesmo
for(const c of w.CADERNO){const r=A.responder(A.nova(''),c.p);if(!r.c||r.c.id!==c.id)console.log('TITULO',c.id,'->',r.c?r.c.id:r.txt.slice(0,40))}
if(process.argv[2]){const s=A.nova('João');for(const q of process.argv[2].split(';'))console.log('\n> '+q+'\n'+A.responder(s,q).txt)}
