/* Sito pubblico: solo Anno Mille (gioco/), alla radice. La versione precedente (V1) e la V2 di anteprima non sono pubblicate.
 * campagna/ resta come semplice rinvio, così i QR e i link già distribuiti continuano a funzionare. */
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),dist=path.join(root,'dist');
execFileSync(process.execPath,[path.join(__dirname,'build-gioco.cjs'),dist],{stdio:'inherit'});
fs.writeFileSync(path.join(dist,'.nojekyll'),'');
const redirect=(to,label)=>`<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Anno Mille</title><meta http-equiv="refresh" content="0;url=${to}"><script>location.replace(${JSON.stringify(to)}+location.hash);</script></head><body><p><a href="${to}">${label}</a></p></body></html>`;
fs.mkdirSync(path.join(dist,'campagna'));
fs.writeFileSync(path.join(dist,'campagna','index.html'),redirect('../index.html','Vai ad Anno Mille'));
fs.writeFileSync(path.join(dist,'campagna','docente.html'),redirect('../docente.html','Vai all’area docente'));
// Niente della vecchia versione né dell'anteprima V2 deve restare raggiungibile.
for(const f of ['verifica.html','engine.js','storia.js','agricoltura.js','stile.css','anno.css','teacher.html','teacher-ui.js','classe-studente.js','classifica-quiz.js','preview','reference'])if(fs.existsSync(path.join(dist,f)))throw Error('Old site file published: '+f);
const index=fs.readFileSync(path.join(dist,'index.html'),'utf8');
if(/href="(\.\.\/|campagna\/)"/.test(index)||/Feudo II|FEUDO II/.test(index))throw Error('The game page links to the old site');
console.log('Sito pubblico: solo Anno Mille in dist/ (campagna/ rinvia alla radice).');
