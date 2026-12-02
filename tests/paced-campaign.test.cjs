const test=require('node:test'),assert=require('node:assert/strict');
const S=require('../packs/feudo/survival.js'),U=require('../packs/feudo/urban.js'),{run,command}=require('../scripts/simulate-campaign.cjs');
function urbanPlan(s){
 const p=command(s,'prudent');
 p.policy.governance='concession';p.policy.imports='none';p.policy.labor='craft';
 if(S.canOrder(s.model,['charter']))p.orders=['charter'];
 return p;
}
test('candidate keeps real urban infrastructure, but allows sustained regression',()=>{
 const m={people:100,fields:3,artisans:0,merchants:0,fairUnlocked:true,infrastructure:{built:{market:3,housing:3,workshops:3,bridge:3,mill:3}},urbanWork:[14,14,14,14,0,0]};
 assert.equal(U.classify(m),'village');
 assert.equal(U.classifySustained(m,'town'),'town');
 assert.equal(U.classifySustained({...m,urbanWork:[0,0,0,0,0,0]},'town'),'village');
 assert.notEqual(U.classifySustained({...m,infrastructure:{built:{...m.infrastructure.built,market:0}}},'town'),'town');
 assert.notEqual(U.classifySustained(m,'manor'),'town');
});
test('candidate paced campaigns reduce repetitive decisions at matched seeds, retain risk',()=>{
 const rows=[];
 for(const version of [7,8])for(let seed=0;seed<8;seed++){
  const game=S.create(S.config(version));let final;
  const r=run(seed,'prudent',{game,details:true,plan:urbanPlan,observe(s){final=s;}});
  assert.equal(final.history.reduce((a,t)=>a+t.cycles.reduce((n,c)=>n+c.ledger.shortage,0),0),final.model.foodLoss);
  if(version===8){
   for(const t of final.history){
    assert.ok(t.resolutions.filter(x=>x.interrupt==='food-shortage').length<=2);
    assert.ok(t.resolutions.filter(x=>x.interrupt!=='food-shortage').length<=1);
   }
   if(seed===0)assert.deepEqual(game.restore(game.serialize(final)),final);
  }
  rows.push({...r,version});
 }
 const a=rows.filter(x=>x.version===7),b=rows.filter(x=>x.version===8);
 const sum=(r,k)=>r.reduce((n,x)=>n+x[k],0);
 assert.ok(sum(b,'resumes')<sum(a,'resumes')*.75);
 assert.ok(sum(b,'shortageCycles')<sum(a,'shortageCycles'));
 assert.ok(b.some(x=>x.finalSettlement==='town')&&b.some(x=>x.finalSettlement!=='town'));
 assert.ok(b.filter(x=>x.finalSettlement==='town').length>=a.filter(x=>x.finalSettlement==='town').length);
 assert.ok(b.some(x=>x.shortageCycles>0));
});
test('v7 is default; v8 replay is isolated',()=>{
 const a=S.create(),b=S.create(S.config(8)),v7=a.initial(0),v8=b.initial(0);
 assert.equal(v7.version,7);assert.equal(v8.version,8);
 assert.throws(()=>a.restore(b.serialize(v8)));
 assert.throws(()=>b.restore(a.serialize(v7)));
});
