const test=require('node:test'),assert=require('node:assert/strict'),E=require('../economia.js'),P=require('../pianificazione.js');
test('proiezioni operative coincidono con esiti confermati in tutti i percorsi',()=>{
 const groups=[['rotazione','biennale','triennale'],['riserve','riserva','attrezzi','scambio_misto'],['mercato','locale','fiera','conserva'],['borgo','campagna','borgo','apprendista'],['comune','patto','autonomia','riserva_comune']];
 let checked=0,blocked=0;
 function walk(ds){
 const state=E.replay(ds);if(ds.length===groups.length)return;
 const [scene,...choices]=groups[ds.length];
 for(const choice of choices){const a=E.assess(state,scene,choice);if(P.stations[scene]){
 const snapshot=JSON.stringify(state),p=P.plan(state,scene,choice);assert.equal(JSON.stringify(state),snapshot);assert.equal(p.allowed,a.allowed);
 if(p.allowed){assert.deepEqual(p.next,E.replay([...ds,{sceneId:scene,choiceId:choice}]));assert.equal(p.grain.reduce((sum,m)=>sum+m.value,0),p.next.ledger.harvest+p.next.ledger.opening);assert.equal(p.workers.reduce((sum,m)=>sum+m.value,0),p.next.people);checked++;}
 else {assert.equal(p.reason,a.reason);blocked++;}
 }if(a.allowed)walk([...ds,{sceneId:scene,choiceId:choice}]);}
 }walk([]);assert.ok(checked>10);assert.ok(blocked>0);
});
