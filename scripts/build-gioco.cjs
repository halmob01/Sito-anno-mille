/* Anno Mille (gioco/): copia solo i file di runtime nella cartella indicata (predefinita dist-gioco). */
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const target=path.resolve(root,process.argv[2]??'dist-gioco');
const files=[['gioco/index.html','index.html'],['gioco/gioco.css','gioco.css'],['gioco/economia.js','economia.js'],['gioco/campagna.js','campagna.js'],['gioco/mappa-gioco.js','mappa-gioco.js'],['gioco/testi.js','testi.js'],['gioco/ripasso.js','ripasso.js'],['gioco/test-finale.js','test-finale.js'],['gioco/test-finale-ui.js','test-finale-ui.js'],['gioco/app.js','app.js'],['mappa-asset.js','mappa-asset.js'],['mappa.js','mappa.js'],
 ['gioco/classe.js','classe.js'],['gioco/docente.html','docente.html'],['gioco/docente.js','docente.js'],['classifica.js','classifica.js'],['qrcode.js','qrcode.js'],['docs/licenses/qrcode-generator.txt','docs/licenses/qrcode-generator.txt']];
fs.rmSync(target,{recursive:true,force:true});fs.mkdirSync(target,{recursive:true});
for(const [from,to] of files){fs.mkdirSync(path.dirname(path.join(target,to)),{recursive:true});fs.copyFileSync(path.join(root,from),path.join(target,to));}
for(const page of ['index.html','docente.html']){const html=fs.readFileSync(path.join(target,page),'utf8');
for(const m of html.matchAll(/(?:src|href)="([^"]+)"/g)){const ref=m[1].replace(/\?v=\d+$/,'');if(ref.startsWith('https://fonts.googleapis.com/'))continue;if(!files.some(f=>f[1]===ref))throw Error('Unexpected reference in '+page+': '+m[1]);}}
console.log('Anno Mille: '+files.length+' file in '+path.relative(root,target));
