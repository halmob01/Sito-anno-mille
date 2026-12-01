/* Build only explicitly approved runtime files; never copy reference or repository metadata. */
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),dist=path.join(root,'dist');
const runtime=['index.html','verifica.html','stile.css','simulazione.css','anno.css','locale.js','engine.js','agricoltura.js','economia.js','campi-game.js','campi-ui.js','storia.js','mappa-asset.js','mappa.js','ar.js','cronaca.js','pianificazione.js','app.js','domande.js','verifica.js','laboratori.js','docente.html','classifica.css','classifica.js','classe-studente.js','classifica-quiz.js','docente.js','qrcode.js','docs/licenses/qrcode-generator.txt'];
for(const name of runtime){const source=path.join(root,name);if(!fs.lstatSync(source).isFile())throw Error('Not a regular file: '+name);}
fs.rmSync(dist,{recursive:true,force:true});fs.mkdirSync(dist);
for(const name of runtime){fs.mkdirSync(path.dirname(path.join(dist,name)),{recursive:true});fs.copyFileSync(path.join(root,name),path.join(dist,name));}
fs.writeFileSync(path.join(dist,'.nojekyll'),'');
for(const name of runtime.filter(n=>n.endsWith('.html'))){const html=fs.readFileSync(path.join(dist,name),'utf8');for(const match of html.matchAll(/(?:src|href)="([^"]+)"/g)){const target=match[1];if(!runtime.includes(target)&&target!=="https://fonts.googleapis.com/css2?family=Alfa+Slab+One&family=Cairo:wght@400;600;700;800&family=Public+Sans:wght@400;500;600;700;800&display=swap")throw Error('Unexpected reference in '+name+': '+target);}}
console.log('Distribution ready: '+runtime.length+' runtime files + .nojekyll; no internal reference material.');
