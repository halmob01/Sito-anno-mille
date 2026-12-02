const test=require('node:test'),assert=require('node:assert/strict');
const S=require('../packs/feudo/survival.js'),Session=require('../core/session.js');
const fixture=(span=1)=>({...S.config(2),seasons:[{id:'land',until:12,span,maxOrders:2,data:{pauseOnShortage:true}}]});
test('soil, conversion and expansion share the original production ledger',()=>{
 const g=S.create(fixture()),s=g.initial(0),draft={orders:['expand'],policy:{trade:'hold'}};
 assert.equal(S.canOrder(s.model,['expand','convert']),false);
 const p=S.forecast(s.model,['expand'],'hold');assert.equal(p.harvest[1],75);
 const n=g.commit(s,draft),m=n.model,l=m.ledger;
 assert.equal(m.hectares,15);assert.equal(l.expansionCost,8);assert.equal(m.fertility,93);
 assert.equal(s.model.stock+l.harvest+l.purchased,l.seed+l.tribute+l.food+l.sold+m.stock);
 assert.equal(s.model.coins-l.expansionCost+l.grainRevenue-l.investment-l.buyCost-l.conversionCost,m.coins);
 const k=g.commit(s,{orders:['convert']});assert.equal(k.model.fields,3);assert.equal(k.model.fertility,100);assert.equal(k.model.ledger.transitionLoss,24);
 assert.deepEqual(g.restore(g.serialize(n)),n);
});
test('famine has distinct consequential responses; relief and tool sale reconcile',()=>{
 const g=S.create(fixture(),{hectares:8,stock:0,coins:8}),s=g.initial(0),p=g.commit(s,{orders:[]});
 assert.equal(p.phase,'interrupted');assert.ok(p.model.ledger.shortage>0);assert.ok(p.model.people<s.model.people);
 assert.deepEqual(p.active.interrupt.choices,['protect','relief','sell-tools']);
 const a=g.resume(p,'relief'),b=g.resume(p,'sell-tools'),c=g.resume(p,'protect');
 assert.equal(a.model.stock,p.model.stock+8);assert.equal(a.model.coins,p.model.coins-6);assert.equal(a.model.people,p.model.people);
 assert.equal(b.model.rate,p.model.rate-1);assert.equal(b.model.coins,p.model.coins+4);assert.equal(c.model.stock,p.model.stock);
 assert.equal(a.model.foodLoss,p.model.foodLoss);assert.equal(a.policy.trade,'hold');
 const sum=S.summarizeTurn(a.history[0]);assert.equal(sum.closing,a.model.stock);assert.equal(s.model.coins+sum.moneyChange,a.model.coins);
 assert.deepEqual(g.restore(g.serialize(a)),a);assert.throws(()=>g.resume(a,'relief'));
});
test('collapse is possible, stops calendar and replays',()=>{
 const g=S.create(fixture(4),{hectares:1,stock:0,coins:0});let s=g.initial(0),steps=0;
 while(s.phase!=='ended'){assert.ok(++steps<12);s=s.phase==='interrupted'?g.resume(s,'protect'):g.commit(s,{orders:[]});}
 assert.equal(s.outcome,'collapse');assert.ok(s.cycle<12);assert.deepEqual(g.restore(g.serialize(s)),s);
});
test('storage-injected session preserves draft and checkpoints without mutating state',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)},g=S.create(fixture(),{hectares:8,stock:0,coins:8});
 const opts={game:g,storage,key:'test',seed:0,validateDraft:(s,d)=>{if(s.phase==='ready')g.preview(s,d);return d;}};
 let a=Session.create(opts);a.setDraft({orders:[],policy:{trade:'safe'}});
 let b=Session.create(opts);assert.deepEqual(b.read(),a.read());b.commit();assert.equal(b.read().state.phase,'interrupted');
 let c=Session.create(opts);assert.deepEqual(c.read(),b.read());c.resume('relief');assert.equal(c.read().state.model.stock,8);
 assert.deepEqual(Session.create(opts).read(),c.read());
});
