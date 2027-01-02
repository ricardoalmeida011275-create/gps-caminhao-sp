// Gastos falados e respostas com os dados do motorista (assistente-dados.js). Usa um RLExtras de mentira. Rodar na pasta do app.
const fs=require('fs'),vm=require('vm');const DIA=864e5,w={};w.window=w;vm.createContext(w);
let L=[],V=[],J={dias:{},ultimo:0},D={docs:[],manut:[]},n=0;
const chave=ms=>{const d=new Date(ms);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
// as contas de documento são as do app de verdade, tiradas do extras.js
const ex=fs.readFileSync('extras.js','utf8'),pega=nome=>{const i=ex.indexOf('  function '+nome+'(');let k=ex.indexOf('{',i),c=0;for(let j=k;;j++){if(ex[j]==='{')c++;if(ex[j]==='}'&&!--c)return ex.slice(i,j+1)}};
const real=new Function('DIA','docs','diaChave','kmCaminhao',['diasAte','dataIso','isoBR','situacaoDoc','situacaoManut','dinheiro','hm','dataBR'].map(pega).join('\n')+';return{situacaoDoc,situacaoManut,dinheiro,hm,dataBR}')(DIA,D,chave,()=>100000);
w.RLExtras=Object.assign(real,{lancamentos:()=>L,viagens:()=>V,addLancamento:(c,v,o,d)=>{const x={id:'l'+(++n),cat:c,valor:v,obs:o,data:d||Date.now()};L.unshift(x);return x},tirarLancamento:i=>{L=L.filter(x=>x.id!==i)},docs:()=>D,jornada:()=>J,REGRAS_JORNADA:{direcaoContinuaMin:330,pausaMin:30,pausaContaMin:5,avisoAntesMin:15,descansoDiarioH:11,direcaoDiaAvisoH:10},diaChave:chave});
for(const f of ['caderno.js','assistente-dados.js','assistente.js'])vm.runInContext(fs.readFileSync(f,'utf8'),w);
const A=w.AssistenteRota;let ok=0,tot=0;const ver=(q,bom,veio)=>{tot++;if(bom)ok++;else console.log('ERRO',q,'| veio',veio)};
const resumo=()=>L.map(x=>x.cat+':'+x.valor).reverse().join();
// 1) frase > o que tem de ser gravado depois do "sim"; "-" = não pode virar gasto
const F=`gastei 300 de diesel|diesel:300
Gastei R$ 1.250,50 de diesel.|diesel:1250.5
abasteci 500 reais|diesel:500
paguei 45,80 de pedágio|pedagio:45.8
pedágio 45,80|pedagio:45.8
300 de diesel|diesel:300
almocei por 35|comida:35
gastei trezentos e cinquenta de diesel|diesel:350
gastei dois mil e quinhentos reais na oficina|manutencao:2500
gastei mil e duzentos de diesel|diesel:1200
gastei 2 mil de diesel|diesel:2000
gastei 2,5 mil de pneu|manutencao:2500
paguei 80 reais e 50 centavos de almoço|comida:80.5
coloquei 300 litros de diesel por 1800 reais|diesel:1800
abasteci 200 litros deu 1260|diesel:1260
comprei 2 pneus por 1800|manutencao:1800
gastei 300 de diesel e 50 de pedágio|diesel:300,pedagio:50
anota 20 reais de estacionamento|estacionamento:20
pode anotar 90 de chapa?|outros:90
paguei 150 pro chapa|outros:150
recebi 1500 do frete|recebi:1500
ganhei dois mil hoje|recebi:2000
paguei 60 no óleo diesel|diesel:60
ontem gastei 200 de diesel|diesel:200
quanto vou gastar de diesel nessa viagem|-
quantos litros vou gastar|-
quanto custa o pedágio|-
abasteci 200 litros|-
viaduto de 4 metros avisa|-
quero chegar as 8|-
gastei 300 de diesel?|-
não gastei 300 de diesel|-
posso entrar na 23 de maio com truck|-
recebi 3 mensagens|-
recebi o endereço pelo whatsapp como coloco|-
levei multa na marginal|-
evita pedágio|-
final de placa 3|-
como anoto pedagio|-
diesel a 6,29 o litro|-
parar a cada cinco horas|-
br 116 tem pedágio|-`;
for(const l of F.split('\n')){const[q,e]=l.split('|');L=[];const s=A.nova('João');const r=A.responder(s,q);if(L.length)ver(q,false,'GRAVOU SEM CONFIRMAR');if(s.gasto&&s.gasto.passo==='confirma')A.responder(s,'sim');ver(q,(resumo()||'-')===e,resumo()||'-')}
// 2) conversas: mensagens e o que fica gravado no fim
const C=[[['gastei 50 reais','Comida','sim'],'comida:50'],[['abasteci agora','350','sim'],'diesel:350'],[['gastei 300 de diesel','não, foi 350','sim'],'diesel:350'],[['gastei 300 de diesel','era pedágio','pode'],'pedagio:300'],
[['gastei 300 de diesel','não'],''],[['gastei 300 de diesel','sim','desfazer'],''],[['gastei 300 de diesel','sim','e 50 de pedágio','sim'],'diesel:300,pedagio:50'],[['gastei 300 de diesel','quanto custa o app?','sim'],''],
[['gastei 300 de diesel','gastei 80 de almoço','sim'],'comida:80'],[['gastei 300 de diesel','sim','sim'],'diesel:300'],[['gastei 300 de diesel','sim','evita pedágio','desfaz'],'diesel:300'],[['recebi o frete','1500','isso'],'recebi:1500'],[['gastei 300 de diesel','socorro fui assaltado'],'']];
for(const[m,e]of C){L=[];const s=A.nova('João');m.forEach(q=>A.responder(s,q));ver(m.join(' > '),resumo()===e,resumo())}
{L=[];const s=A.nova('João');A.responder(s,'gastei 300 de diesel');const r=A.responder(s,'o app avisa radar?');ver('avisa que não anotou',r.c&&r.c.id==='radar'&&/não foi anotado/.test(r.nota||''),r.nota)}
{L=[];const s=A.nova('João');A.responder(s,'ontem gastei 200 de diesel');A.responder(s,'sim');const d=new Date();d.setDate(d.getDate()-1);ver('data de ontem',L[0]&&chave(L[0].data)===chave(+d),L[0]&&chave(L[0].data))}
// 3) perguntas: trecho que precisa aparecer na resposta
const h=new Date(),passado=+new Date(h.getFullYear(),h.getMonth()-1,10);
L=[{id:'a',cat:'diesel',valor:300,data:+h},{id:'b',cat:'pedagio',valor:50.5,data:+h},{id:'c',cat:'recebi',valor:2000,data:+h},{id:'d',cat:'comida',valor:77,data:passado}];V=[{ini:+h,km:120.4},{ini:+h,km:30}];
const iso=k=>chave(Date.now()+k*DIA);D.docs=[{id:'cnh',nome:'CNH',venc:iso(40)},{id:'toxico',nome:'Exame toxicológico'},{id:'crlv',nome:'CRLV (licenciamento)',venc:iso(-3)}];D.manut=[{id:'oleo',nome:'Troca de óleo',cadaKm:20000,ultKm:85000},{id:'pneus',nome:'Pneus'}];
const P=[['quanto gastei este mês?','350,50'],['quanto eu já gastei?','350,50'],['quanto gastei de diesel?','300,00'],['quanto paguei de pedágio esse mês','50,50'],['quanto gastei mês passado','77,00'],['meus gastos do mês','350,50'],['quanto gastei hoje?','350,50'],['quanto recebi esse mês','2.000,00'],['quanto sobrou este mês?','Sobrou R$ 1.649,50'],['quantos km rodei este mês','150 km'],['quanto gastei de comida este mês','não achei'],['quanto gastei ano passado','ano passado'],
['quando vence minha CNH?','faltam 40 dias'],['minha cnh tá vencida?','faltam 40 dias'],['quando vence o licenciamento','venceu em'],['quando vence o toxicológico','ainda não colocou'],['qual documento vence primeiro?','Do mais perto'],['tem algum documento vencido?','Do mais perto'],['quando troco o óleo?','em 5.000 km'],['quando troco os pneus?','ainda não configurou']];
for(const[q,e]of P){const r=A.responder(A.nova('João'),q);ver(q,r.dados&&r.txt.includes(e),r.txt)}
{const s=A.nova('João');A.responder(s,'quanto gastei este mês?');let r=A.responder(s,'e no mês passado?');ver('e no mês passado?',r.dados&&r.txt.includes('77,00'),r.txt);r=A.responder(s,'e de pedágio?');ver('e de pedágio?',r.dados&&r.txt.includes('pedágio'),r.txt)}
const jor=(cont,parado,dir)=>{const t=Date.now();J={dias:{[chave(t)]:{dir,par:0,pausas:[]}},ultimo:t-parado,continuoMs:cont,pausaAcumMs:0}};
const Q=[[()=>{J={dias:{},ultimo:0}},'ainda não tem direção'],[()=>jor(3*36e5,2*6e4,3*36e5),'cabem 2h30'],[()=>jor(3*36e5,10*6e4,3*36e5),'faltam 20 minutos'],[()=>jor(3*36e5,40*6e4,3*36e5),'já está completa'],[()=>jor(5.6*36e5,2*6e4,5.6*36e5),'Não siga'],[()=>jor(36e5,2*6e4,10.5*36e5),'passou de 10 horas']];
for(const[f,e]of Q)for(const q of['quanto falta para eu parar?','quanto tempo ainda posso dirigir?']){f();const r=A.responder(A.nova('João'),q);ver(q+' ('+e+')',r.dados&&r.txt.includes(e),r.txt)}
// 4) nenhuma pergunta que já tinha resposta pode virar "dado" sem querer
const pode=/^ ?anotar (diesel|pedagio)|gastei|sobrou no mes|lucro do mes|vence|recebi/;let roubou=0;
for(const c of w.CADERNO)for(const f of[c.p].concat(c.j.split('|').map(x=>x.trim()))){const s=A.nova('');const r=w.AssistenteDados.tentar(s,f);if(r){if(!pode.test(f)){roubou++;console.log('ROUBOU',c.id,'|',f,'|',r.txt.slice(0,70))}}}
console.log({total:tot,ok,roubou});
