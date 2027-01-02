// O assistente nunca pode dar duas vezes seguidas a mesma resposta quando a pessoa pergunta de outro jeito (queixa do Ricardo, 02/01/2027).
// 1) conversas escritas; 2) varredura: depois de CADA resposta, pergunta de outro jeito o mesmo assunto, duas vezes.
const fs=require('fs'),vm=require('vm');const w={};w.window=w;vm.createContext(w);
for(const f of ['caderno.js','assistente.js'])vm.runInContext(fs.readFileSync(f,'utf8'),w);
const A=w.AssistenteRota,que=r=>r.pedido?'pedido':r.repetiu?(r.naoSei?'nao sei':'outras'):r.c?r.c.id:r.opcoes?'opcoes':'texto';let ok=0,tot=0,erro=0;
const C=[['o app avisa radar?','radar','tem aviso de radar na estrada?','!radar','radar movel avisa?','!radar'],
['como evito pedágio?','opcoes','como evito balsa?','opcoes'],
['como anoto meus gastos?','gastos','qual a vantagem de anotar os gastos?','gastos'],
['quanto custa o app?','preco','o app avisa radar?','radar','quanto custa o app?','preco'],
['sofri um acidente','emergencia','socorro','emergencia'],
['o app avisa radar?','radar','obrigado','texto','o app avisa radar?','radar'],
['o app avisa radar?','radar','tem aviso de radar na estrada?','!radar','quanto custa o app?','preco']];
for(const c of C){const s=A.nova('João');for(let i=0;i<c.length;i+=2){tot++;const v=que(A.responder(s,c[i])),e=c[i+1];if(e[0]==='!'?v!==e.slice(1):v===e)ok++;else console.log('ERRO',c[i],'| esperado',e,'| veio',v)}}
let pares=0,outras=0,naosei=0;
for(const c of w.CADERNO){if(c.urgente)continue;const f=c.j.split('|').map(x=>x.trim()).filter(Boolean);for(let i=0;i+2<f.length;i+=3){const s=A.nova('João');let ant=null;for(const q of[f[i],f[i+1],f[i+2]]){const r=A.responder(s,q);if(r.repetiu)r.naoSei?naosei++:outras++;if(ant!==null){pares++;if(r.c&&!r.urgente&&r.txt.replace(/^João, /,'').toLowerCase()===ant)erro++,console.log('REPETIU',c.id,'|',q)}ant=r.c&&!r.urgente?r.txt.replace(/^João, /,'').toLowerCase():'-'}}}
console.log({conversas:tot,ok,total_varredura:pares,repetiu:erro,mostrou_outras:outras,disse_que_nao_sabe:naosei});
