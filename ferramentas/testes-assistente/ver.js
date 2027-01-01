const fs=require('fs'),vm=require('vm');const w={};w.window=w;vm.createContext(w);for(const f of ['caderno.js','assistente.js'])vm.runInContext(fs.readFileSync(f,'utf8'),w);
for(const q of process.argv.slice(2)){const r=w.AssistenteRota.responder(w.AssistenteRota.nova('João'),q);console.log('> '+q+'\n['+(r.c?r.c.id:r.opcoes?r.opcoes.map(x=>x.id).join():'nada')+'] '+r.txt+'\n')}
