const fs=require('fs'),vm=require('vm');const w={};w.window=w;vm.createContext(w);
for(const f of ['caderno.js','assistente.js'])vm.runInContext(fs.readFileSync(f,'utf8'),w);
const A=w.AssistenteRota;let ok=0;
const T=`ele me joga dentro de favela?|comunidade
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
