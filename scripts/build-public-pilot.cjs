/* Public site: V1 unchanged, plus the new game Anno Mille in campagna/ (gioco/ sources). The V2 preview stays unpublished. */
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),dist=path.join(root,'dist'),target=path.join(dist,'campagna');
if(!fs.existsSync(path.join(dist,'index.html')))throw Error('Build V1 first');
execFileSync(process.execPath,[path.join(__dirname,'build-gioco.cjs'),target],{stdio:'inherit'});
const page=path.join(target,'index.html');
let html=fs.readFileSync(page,'utf8');
if(!html.includes('<html lang="it" dir="ltr">'))throw Error('Game page contract changed');
html=html.replace('<html lang="it" dir="ltr">','<html lang="it" dir="ltr" data-public-pilot="true">');
fs.writeFileSync(page,html);
const legacy=path.join(dist,'index.html');let old=fs.readFileSync(legacy,'utf8');
if(!old.includes('</header>'))throw Error('V1 header missing');
old=old.replace('</header>','</header><p><a class="pill" href="campagna/">Gioca ad Anno Mille: dal villaggio alla città (nuovo)</a></p>');
fs.writeFileSync(legacy,old);
// La V2 di anteprima resta fuori; l'area docente di Anno Mille (docente.html) invece è voluta.
for(const f of ['teacher.html','teacher-ui.js'])if(fs.existsSync(path.join(target,f)))throw Error('Preview teacher file leaked: '+f);
console.log('Public site: V1 retained, Anno Mille in dist/campagna.');
