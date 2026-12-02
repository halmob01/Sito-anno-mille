const test=require('node:test'),assert=require('node:assert/strict');
const S=require('../packs/feudo/survival.js'),Q=require('../packs/feudo/quick-plans.js'),{run}=require('../scripts/simulate-campaign.cjs');
test('quick plans are ordinary legal commands with real forecasts and no mutation',()=>{
 let checked=0;
 for(let seed=0;seed<4;seed++)for(const style of ['invest','rotate','trade']){
  const g=S.create(S.config(8));
  run(seed,'prudent',{game:g,plan(s){
   const before=JSON.stringify(s),plans=Q.choices(s,g);
   assert.equal(plans.length,3);assert.equal(JSON.stringify(s),before);
   const goal=Q.objective(s,g);assert.ok(goal.done>=0&&goal.done<=goal.total);
   for(const p of plans){
    assert.ok(p.command.orders.length<=2);
    assert.ok(Q.matches(p.command,p.command,s.policy));
    assert.equal(p.cost,g.preview(s,p.command).public.orderCost);
    const f=S.forecast(s.model,p.command.orders,p.command.policy.trade,p.command.policy.labor,p.command.policy,s.version);
    assert.deepEqual(p.shortage,f.shortage);
    assert.deepEqual(p.coins,f.coins);assert.deepEqual(p.stock,f.stock);assert.ok(p.coins.every(n=>Number.isFinite(n)&&n>=0));
    checked++;
   }
   return plans[style==='rotate'?s.turn%3:style==='invest'?1:2].command;
  }});
 }
 assert.ok(checked>100);
});
test('opening offers meaningful distinct choices and no automatic commit',()=>{
 const g=S.create(S.config(8)),s=g.initial(0),plans=Q.choices(s,g);
 assert.deepEqual(plans.map(p=>p.id),['protect','invest','trade']);
 assert.ok(plans[1].command.orders.includes('convert'));
 assert.equal(s.actions.length,0);
 assert.equal(Q.objective(s,g).done,0);
 assert.equal(Q.choices(S.create().initial(0),S.create()).length,0);
});
