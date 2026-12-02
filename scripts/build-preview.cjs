/* Explicit allowlist for a local/CI-only V2 preview; never included in the Pages artifact. */
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),dist=path.join(root,'dist-preview');
const sources={
 'index.html':'preview/campaign.html','teacher.html':'preview/teacher.html','campaign.css':'preview/campaign.css',
 'classifica.js':'classifica.js','qrcode.js':'qrcode.js','core/classroom.js':'core/classroom.js','packs/feudo/classroom-ui.js':'packs/feudo/classroom-ui.js','packs/feudo/teacher-ui.js':'packs/feudo/teacher-ui.js',
 'stile.css':'stile.css','locale.js':'locale.js','agricoltura.js':'agricoltura.js','economia.js':'economia.js',
 'mappa-asset.js':'mappa-asset.js','mappa.js':'mappa.js','core/campaign.js':'core/campaign.js','core/session.js':'core/session.js','core/workforce.js':'core/workforce.js','core/market.js':'core/market.js','core/relations.js':'core/relations.js','core/event-deck.js':'core/event-deck.js','core/scoring.js':'core/scoring.js','packs/feudo/score.js':'packs/feudo/score.js','packs/feudo/events.js':'packs/feudo/events.js','packs/feudo/politics.js':'packs/feudo/politics.js','core/projects.js':'core/projects.js','packs/feudo/urban.js':'packs/feudo/urban.js','packs/feudo/trade.js':'packs/feudo/trade.js','packs/feudo/population.js':'packs/feudo/population.js',
 'packs/feudo/campaign.js':'packs/feudo/campaign.js','packs/feudo/survival.js':'packs/feudo/survival.js','packs/feudo/quick-plans.js':'packs/feudo/quick-plans.js','packs/feudo/field-ui.js':'packs/feudo/field-ui.js'
};
fs.rmSync(dist,{recursive:true,force:true});fs.mkdirSync(dist);
for(const [dest,src] of Object.entries(sources)){
 const file=path.join(root,src);if(!fs.lstatSync(file).isFile())throw Error('Not a regular file: '+src);
 const target=path.join(dist,dest);fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(file,target);
}
for(const page of ['index.html','teacher.html'])for(const match of fs.readFileSync(path.join(dist,page),'utf8').matchAll(/(?:src|href)="([^"]+)"/g)){
 const target=match[1];if(!Object.hasOwn(sources,target)&&!target.startsWith('https://fonts.googleapis.com/css2?family='))throw Error('Unexpected reference: '+target);
}
console.log('Preview ready: '+Object.keys(sources).length+' runtime files, not a Pages artifact.');
