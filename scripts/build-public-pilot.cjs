/* Public pilot only: preserve the V1 site, publish the tested V8 practice renderer. */
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),dist=path.join(root,'dist'),preview=path.join(root,'dist-preview'),target=path.join(dist,'campagna');
if(!fs.existsSync(path.join(dist,'index.html'))||!fs.existsSync(path.join(preview,'index.html')))throw Error('Build V1 and preview first');
fs.rmSync(target,{recursive:true,force:true});
fs.cpSync(preview,target,{recursive:true,filter:src=>!['teacher.html','teacher-ui.js','qrcode.js'].includes(path.basename(src))});
const page=path.join(target,'index.html');
let html=fs.readFileSync(page,'utf8');
if(!html.includes('<html lang="it" dir="ltr">')||!html.includes('<p><a href="teacher.html">Area docente / المعلم</a></p>'))throw Error('Preview contract changed');
html=html.replace('<html lang="it" dir="ltr">','<html lang="it" dir="ltr" data-public-pilot="true">').replace('<p><a href="teacher.html">Area docente / المعلم</a></p>','<p><a href="../">Versione precedente / النسخة السابقة</a></p>').replace('FEUDO II · PREVIEW V2','FEUDO II · BETA V2');
fs.writeFileSync(page,html);
const legacy=path.join(dist,'index.html');let old=fs.readFileSync(legacy,'utf8');
if(!old.includes('</header>'))throw Error('V1 header missing');
old=old.replace('</header>','</header><p><a class="pill" href="campagna/">Prova la nuova campagna di Feudo II (beta)</a></p>');
fs.writeFileSync(legacy,old);
if(fs.existsSync(path.join(target,'teacher.html'))||fs.existsSync(path.join(target,'packs/feudo/teacher-ui.js')))throw Error('Teacher preview leaked');
console.log('Public local-only V8 pilot: dist/campagna; V1 retained.');
