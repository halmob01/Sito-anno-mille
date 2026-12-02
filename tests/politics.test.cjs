const test=require('node:test'),assert=require('node:assert/strict');
const R=require('../core/relations.js'),Q=require('../packs/feudo/politics.js'),S=require('../packs/feudo/survival.js');
const fixture=(span=1)=>({...S.config(6),seasons:[{id:'land',until:20,span,maxOrders:2,data:{pauseOnShortage:true}}]});
test('neutral relations bound consent and select weakest active group',()=>{const v={workers:95,owners:10};assert.deepEqual(R.shift(v,{workers:20,owners:-30}),{workers:100,owners:0});assert.equal(R.lowest(v,['workers','owners']),'owners');assert.throws(()=>R.shift(v,{unknown:1}));assert.deepEqual(v,{workers:95,owners:10});});
test('tribute choice changes actual food ledger and rent, not spendable coins',()=>{
 const g=S.create(fixture(),{fields:3,hectares:24,stock:30,coins:100}),s=g.initial(0);
 const heavy=g.commit(s,{orders:[],policy:{governance:'heavy'}}),light=g.commit(s,{orders:[],policy:{governance:'concession'}});
 assert.equal(heavy.model.ledger.tribute,10);assert.equal(light.model.ledger.tribute,4);
 assert.equal(heavy.model.politics.rent,10);assert.equal(light.model.politics.rent,4);
 assert.equal(heavy.model.coins,light.model.coins);
 assert.ok(heavy.model.politics.authority>light.model.politics.authority);assert.ok(heavy.model.politics.support.peasants<light.model.politics.support.peasants);
 for(const n of [heavy,light]){const l=n.model.ledger;assert.equal(s.model.stock+l.harvest+l.purchased,l.seed+l.food+l.tribute+l.sold+n.model.stock+l.spoilage+l.theft);assert.deepEqual(g.restore(g.serialize(n)),n);}
 assert.throws(()=>g.commit(s,{orders:['charter']}));assert.throws(()=>g.commit(s,{orders:[],policy:{governance:'unknown'}}));
});
test('social negotiation has distinct consequences and cooldown; charter not automatic',()=>{
 const p=Q.initial(),m={year:10,settlement:'borough',artisans:6,merchants:3,coins:30,politics:{...p,support:{peasants:25,artisans:60,merchants:60}}};
 const d=Q.conflict(m);assert.equal(d.data.group,'peasants');assert.ok(d.choices.includes('recognize'));
 const policy={governance:'moderate'},a=Q.respond(m,policy,'negotiate','peasants'),b=Q.respond(m,policy,'impose','peasants'),c=Q.respond(m,policy,'compensate','peasants'),e=Q.respond(m,policy,'recognize','peasants');
 assert.equal(a.policy.governance,'concession');assert.equal(b.policy.governance,'heavy');assert.ok(a.model.politics.support.peasants>b.model.politics.support.peasants);
 assert.equal(c.model.coins,22);assert.equal(c.ledger.politicalCost,8);assert.equal(Q.conflict(c.model),null);
 assert.equal(e.model.coins,18);assert.equal(e.model.politics.charter,true);assert.ok(e.model.politics.autonomy>0);assert.ok(e.model.politics.authority<p.authority);assert.equal(Q.eligible(e.model),false);assert.equal(Q.tribute(e.model.politics,'moderate','normal'),5);assert.equal(m.politics.charter,false);
 assert.equal(Q.eligible({...m,settlement:'manor'}),false);
});
test('multiyear heavy tribute can interrupt and resume political dispute, with deterministic replay',()=>{
 const g=S.create(fixture(12),{fields:3,hectares:24,stock:60,coins:500}),s=g.initial(0);
 let n=g.commit(s,{orders:[],policy:{governance:'heavy',imports:'need',trade:'hold'}}),i=0;
 while(n.phase==='interrupted'&&n.active.interrupt.id!=='social-conflict'){assert.ok(++i<20);n=g.resume(n,'protect');}
 assert.equal(n.phase,'interrupted');assert.equal(n.active.interrupt.id,'social-conflict');assert.deepEqual(g.restore(g.serialize(n)),n);
 const at=n.cycle,r=g.resume(n,'compensate');assert.ok(r.cycle>=at);assert.deepEqual(g.restore(g.serialize(r)),r);
 const turn=r.active||r.history[0],sum=S.summarizeTurn(turn);assert.equal(sum.flows.politicalCost,8);assert.equal(s.model.coins+sum.moneyChange,r.model.coins);
 assert.equal(sum.closing,r.model.stock);
});
test('old version remains replayable without politics',()=>{const g=S.create(S.config(5)),n=g.commit(g.initial(0),{orders:['convert']});assert.equal(n.model.politics,undefined);assert.deepEqual(g.restore(g.serialize(n)),n);assert.throws(()=>S.create().restore(g.serialize(n)));});
