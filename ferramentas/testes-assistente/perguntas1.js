const fs=require('fs'),vm=require('vm');const w={};w.window=w;vm.createContext(w);
for(const f of ['caderno.js','assistente.js'])vm.runInContext(fs.readFileSync(f,'utf8'),w);
const A=w.AssistenteRota;
// [pergunta, id esperado] ; "?"=não pode responder nada do caderno direto; "h"=fala de conversa
const T=`quanto q custa isso ai|preco
é de graça?|preco
vcs cobram mensalidade|preco
o gps ta mudo nao fala nada|voz
nao ta saindo som|voz
como faço pra nao pagar pedajio|opcoes
quero fugir de pedágio|opcoes
ele ta me jogando em estrada de chão|terra
evitar rua de barro|terra
onde coloco a altura da carreta|caminhao
mudar o peso do bruto|caminhao
comprei outro caminhão, como troco|caminhao
funciona sem net?|offline
to sem sinal na estrada o mapa funciona|offline
app travando toda hora|travou
tela branca quando abro|travou
nao axei o endereço do cliente|endereco
o numero da rua nao aparece|endereco
ele me levou no portão errado|chegada
tenho 8 entregas hoje como organizo|entregas
quero por varios endereço|entregas
onde tem posto perto|postos
lugar pra dormir|postos
avisa radar?|radar
tem pardal nessa bagaça|radar
ponte baixa ele avisa|ponte
medo de bater no viaduto|ponte
como ve satelite|satelite
serve pra iphone|iphone
tem na play store|loja
nao consigo entrar, diz que whatsapp ja ta cadastrado|entrar
mudei de numero de telefone|trocaremail
esqueci minha senha|pin
apagar minha conta|excluir
como viro parceiro|parceiro
quanto ganha o parceiro|comissao
quando cai o pix da comissão|pagamento
modo escuro|aparencia
a tela ta muito clara de noite|aparencia
como mando minha localização pra minha esposa|aovivo
quero q minha familia acompanhe a viagem|aovivo
meu toxicologico vai vencer|documentos
esse frete compensa?|frete
anotar quanto gastei de diesel|gastos
quantas horas posso dirigir|jornada
da pra usar no carro|carro
android auto|multimidia
posso passar na marginal tiete com truck agora?|podepassar
minha carreta pode entrar no centro de campinas|podepassar
fui assaltado me ajuda|emergencia
bati o caminhão|emergencia
tomei uma multa seguindo o app|multa
quero meu dinheiro de volta|dinheiro
como faz pra passar por outra rodovia|passar
nao quero passar nessa rua|evitarrua
tem minha cidade? sou de goias|cobertura
que horas tenho q sair pra chegar 8h|quero
como ponho rodizio|horario
vcs vendem meus dados|privacidade
o gps nao acha onde eu to|gps
como termino a viagem|sair
atualizar o app|atualizar
buraco na pista como aviso os outros|amigo
area de roubo de carga|risco
onde tem borracharia|lugares
tenho uma ideia pro app|sugestao
quem ganhou o jogo ontem|?
qual a previsão do tempo em santos|?
me indica um restaurante bom de peixe|comer
vc conhece mulher solteira|?
qual o telefone da prefeitura|?
qual o salario de um motorista|?
oi|h
bom dia, tudo bem?|h
obrigado viu|h
vc é um robô?|h
quero falar com o ricardo|h`.split('\n');
let ok=0,perg=0,ruim=0;
for(const l of T){const i=l.lastIndexOf('|'),q=l.slice(0,i),e=l.slice(i+1),s=A.nova('João'),r=A.responder(s,q);
 const got=r.c?r.c.id:r.opcoes?'['+r.opcoes.map(x=>x.id)+']':r.naoSei?'naosei':'h';
 let st; if(e==='?')st=r.c?'RUIM':r.opcoes?'meio':'ok';else if(e==='h')st=got==='h'?'ok':'RUIM';else st=got===e?'ok':r.opcoes&&r.opcoes.some(x=>x.id===e)?'meio':'RUIM';
 if(st==='ok')ok++;else{st==='meio'?perg++:ruim++;console.log(st,'|',q,'|esperado',e,'|veio',got,A.procurar(q).slice(0,3).map(x=>x.c.id+':'+x.n.toFixed(2)).join(' '))}}
console.log({total:T.length,ok,confirma:perg,ruim,respostas:w.CADERNO.length});
// todo título precisa responder a si mesmo
for(const c of w.CADERNO){const r=A.responder(A.nova(''),c.p);if(!r.c||r.c.id!==c.id)console.log('TITULO',c.id,'->',r.c?r.c.id:r.txt.slice(0,40))}
if(process.argv[2]){const s=A.nova('João');for(const q of process.argv[2].split(';'))console.log('\n> '+q+'\n'+A.responder(s,q).txt)}
