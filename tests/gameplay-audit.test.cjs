const test=require('node:test'),assert=require('node:assert/strict');
const {audit,report,scenarios,plan}=require('../scripts/audit-gameplay.cjs');
const {run}=require('../scripts/simulate-campaign.cjs');
const S=require('../packs/feudo/survival.js');
test('observer and details do not alter original simulation result',()=>{
 const legacy=run(0,'prudent'),d=audit(0,'prudent');
 for(const k of Object.keys(legacy))assert.deepEqual(d[k],legacy[k]);
 assert.equal(d.steps,d.turns+d.resumes);
 assert.equal(d.resumes,Object.values(d.interruptions).reduce((a,b)=>a+b,0));
 assert.ok(d.shortageCycles<=d.cycle);
 assert.ok(d.maxShortageStreak<=d.shortageCycles);
 assert.ok(d.warnings.plans===d.turns);
});
test('paired audit scenarios and recovery evidence',()=>{
 const r=report([0,1]);assert.equal(r.rows.length,2*scenarios.length);
 for(const x of r.rows){
  assert.ok(x.cycle<=300&&x.score>=0&&x.score<=1000);
  assert.ok(x.warnings.normalShortage<=x.warnings.plans);
  assert.ok(x.warnings.droughtShortage<=x.warnings.plans);
  if(x.firstShortage.recoveredAt!==null)assert.ok(x.firstShortage.recoveredAt>x.firstShortage.cycle);
 }
 assert.equal(r.summary.prudent.matchedScoreDelta,0);
 const s=S.create().initial(0);
 assert.equal(plan(s,'early-error').orders.length,0);
 assert.ok(plan(s,'one-order').orders.length<=1);
 assert.equal(plan(s,'heavy-tribute').policy.governance,'heavy');
});
