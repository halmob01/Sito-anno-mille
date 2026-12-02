const test=require('node:test'),assert=require('node:assert/strict');
const W=require('../core/workforce.js'),P=require('../packs/feudo/population.js'),S=require('../packs/feudo/survival.js');
const fixture=(span=1)=>({...S.config(3),seasons:[{id:'land',until:12,span,maxOrders:2,data:{pauseOnShortage:true}}]});
test('neutral workforce fixture: bounded roles share one pool and reject invalid allocations',()=>{
 assert.deepEqual(W.allocate(10,[{id:'factory',request:8,capacity:4},{id:'transport',request:8,capacity:8}],'reserve'),{factory:4,transport:6,reserve:0});
 assert.deepEqual(W.allocate(10,[{id:'factory',request:2,capacity:4}],'reserve'),{factory:2,reserve:8});
 assert.throws(()=>W.allocate(10,[{id:'factory',request:-1,capacity:4}],'reserve'));
 assert.throws(()=>W.allocate(10,[{id:'reserve',request:1,capacity:4}],'reserve'));
 assert.deepEqual(W.reconcilePopulation(20,{births:3,deaths:2,arrivals:4,departures:1}),{opening:20,births:3,deaths:2,arrivals:4,departures:1,closing:24});
 assert.throws(()=>W.reconcilePopulation(1,{deaths:2}));
});
test('specialization is limited by food surplus and never duplicates workers',()=>{
 for(const people of [1,10,40,100,500])for(const stock of [0,4,10,40,100])for(const id of Object.keys(P.plans)){
  const w=P.allocation({people,stock},id);
  assert.equal(w.farmers+w.artisans+w.merchants,people);
  assert.ok(w.artisans+w.merchants<=Math.floor(people*.4));
  assert.ok(w.artisans+w.merchants<=Math.floor(stock/4));
  if(stock===0)assert.equal(w.farmers,people);
 }
 assert.throws(()=>P.allocation({people:40,stock:50},'unknown'));
});
test('forecast and actual harvest share labor tradeoff and craft production',()=>{
 const g=S.create(fixture(),{stock:50,coins:30}),s=g.initial(0);
 const farming=S.forecast(s.model,[],'hold','land'),craft=S.forecast(s.model,[],'hold','craft');
 assert.ok(craft.harvest[1]<farming.harvest[1]);
 assert.ok(craft.goods[1]>0);assert.ok(craft.netCraft[1]>0);
 const n=g.commit(s,{orders:[],policy:{labor:'craft',trade:'hold'}}),l=n.model.ledger;
 assert.equal(l.harvest,craft.harvest[1]);assert.equal(l.goods,craft.goods[1]);
 assert.equal(l.workforce.farmers+l.workforce.artisans+l.workforce.merchants,s.model.people);
 assert.equal(n.model.farmers+n.model.artisans+n.model.merchants,n.model.people);
 assert.equal(s.model.stock+l.purchased+l.harvest,l.seed+l.tribute+l.food+l.sold+n.model.stock);
 assert.equal(s.model.coins+l.grainRevenue+l.goodsRevenue-l.materialCost-l.investment-l.buyCost-l.conversionCost-l.expansionCost-l.fee,n.model.coins);
 assert.deepEqual(g.restore(g.serialize(n)),n);
});
test('migration and mortality are reconciled separately, including interrupted turns',()=>{
 const g=S.create(fixture(),{stock:50,coins:30}),s=g.initial(0),n=g.commit(s,{orders:[],policy:{labor:'land'}});
 assert.ok(n.model.ledger.population.arrivals>0);assert.equal(n.model.people,s.model.people+n.model.ledger.population.births+n.model.ledger.population.arrivals);
 const poor=S.create(fixture(),{hectares:8,stock:0,coins:8});const a=poor.initial(0),p=poor.commit(a,{orders:[]});const l=p.model.ledger.population;
 assert.ok(l.deaths>0);assert.ok(l.departures>0);assert.equal(l.closing,l.opening+l.births-l.deaths+l.arrivals-l.departures);
 assert.equal(p.model.farmers+p.model.artisans+p.model.merchants,p.model.people);
 if(p.phase==='interrupted'){const r=poor.resume(p,'protect');assert.equal(r.model.people,p.model.people);assert.deepEqual(poor.restore(poor.serialize(r)),r);}
});
test('grouped annual cycles preserve cumulative population and both economic balances',()=>{
 const g=S.create(fixture(4),{stock:50,coins:30}),s=g.initial(0);
 let n=g.commit(s,{orders:[],policy:{labor:'balanced',trade:'hold'}}),steps=0;
 while(n.phase==='interrupted'){assert.ok(++steps<12);n=g.resume(n,'protect');}
 const t=n.history[0],sum=S.summarizeTurn(t),p=sum.population;
 assert.equal(p.opening+p.births-p.deaths+p.arrivals-p.departures,p.closing);
 assert.equal(p.closing,n.model.people);assert.equal(sum.closing,n.model.stock);
 assert.equal(s.model.coins+sum.moneyChange,n.model.coins);
 assert.deepEqual(g.restore(g.serialize(n)),n);
});
test('version 2 remains replayable; version 3 never silently reinterprets its saves',()=>{
 const old=S.create(S.config(2)),modern=S.create(S.config(3));
 const s=old.commit(old.initial(0),{orders:['convert']});
 assert.equal(s.model.farmers,undefined);assert.deepEqual(old.restore(old.serialize(s)),s);
 assert.throws(()=>modern.restore(old.serialize(s)));
 assert.throws(()=>modern.commit(modern.initial(0),{orders:[],policy:{labor:'unknown'}}));
});
