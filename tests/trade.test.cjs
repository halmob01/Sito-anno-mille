const test=require('node:test'),assert=require('node:assert/strict');
const M=require('../core/market.js'),T=require('../packs/feudo/trade.js'),S=require('../packs/feudo/survival.js');
const fixture=(span=1)=>({...S.config(4),seasons:[{id:'land',until:12,span,maxOrders:2,data:{pauseOnShortage:true}}]});
const base={supply:70,demand:70,minPrice:1,maxPrice:3,spread:3,importFloor:4,exportCapacity:10,importCapacity:20,fee:3};
test('neutral exchange: price pressure, capacity, budget, no buy/sell arbitrage',()=>{
 const normal=M.quote(base),scarce=M.quote({...base,supply:10}),abundant=M.quote({...base,supply:200});
 assert.ok(scarce.salePrice>abundant.salePrice);
 assert.ok(abundant.importPrice>scarce.salePrice);
 const bought=M.settle(normal,{available:30,need:40,reserve:5,coins:18,investmentReserve:5,allowSale:true,importTarget:0});
 assert.deepEqual(bought,{purchased:2,buyCost:10,sold:0,grainRevenue:0,fee:3});
 const sold=M.settle(normal,{available:100,need:40,reserve:20,coins:3,allowSale:true});
 assert.equal(sold.sold,10);assert.equal(sold.grainRevenue,20);
 const reserve=M.settle(normal,{available:50,need:40,reserve:5,coins:100,allowSale:true,importTarget:20});
 assert.equal(reserve.purchased,10);assert.equal(reserve.sold,0);
 assert.throws(()=>M.quote({...base,importFloor:3}));
 assert.throws(()=>M.settle(normal,{available:0,need:1,reserve:0,coins:2}));
});
function checkCycle(before,after){
 const l=after.ledger;
 assert.equal(before.stock+l.purchased+l.harvest,l.seed+l.tribute+l.food+l.sold+after.stock);
 assert.equal(before.coins+l.grainRevenue+l.goodsRevenue-l.materialCost-l.buyCost-l.conversionCost-l.expansionCost-l.fairCost-l.investment-l.fee,after.coins);
 assert.ok(after.coins>=0);assert.ok(l.marketPurchased<=l.market.importCapacity);assert.ok(l.sold<=l.market.exportCapacity);
 assert.ok(!l.marketPurchased||!l.sold);assert.equal(l.marketBuyCost,l.marketPurchased*l.market.importPrice);
 assert.equal(l.grainRevenue,l.sold*l.market.salePrice);
}
test('fair investment is permanent, one-time, increases capacity and costs transport',()=>{
 const g=S.create(fixture(),{stock:50,coins:70}),s=g.initial(0);
 assert.throws(()=>g.commit(s,{orders:[],policy:{route:'fair'}}));
 assert.throws(()=>g.commit(s,{orders:['buy']}));
 const cmd={orders:['fair'],policy:{route:'fair',trade:'safe',imports:'none'}};
 const f=S.forecast(s.model,cmd.orders,'safe','land',{...s.policy,...cmd.policy}),n=g.commit(s,cmd),l=n.model.ledger;
 assert.equal(n.model.fairUnlocked,true);assert.equal(n.model.route,'fair');assert.equal(l.fairCost,12);assert.equal(l.fee,3);
 assert.equal(l.market.exportCapacity,24);assert.equal(l.sold,f.market[1].sold);
 checkCycle(s.model,n.model);assert.throws(()=>g.commit(n,{orders:['fair']}));
 const m=g.commit(n,{orders:[],policy:{route:'local'}});assert.equal(m.model.fairUnlocked,true);assert.equal(m.model.route,'local');assert.equal(m.model.ledger.fairCost,0);assert.equal(m.model.ledger.fee,0);
 checkCycle(n.model,m.model);
 assert.deepEqual(g.restore(g.serialize(m)),m);
});
test('imports feed the population before mortality; local capacity is limited',()=>{
 const g=S.create(fixture(),{hectares:8,stock:0,coins:100}),s=g.initial(0);
 const no=g.commit(s,{orders:[],policy:{imports:'none'}});
 const local=g.commit(s,{orders:[],policy:{imports:'need'}});
 const fair=g.commit(s,{orders:['fair'],policy:{route:'fair',imports:'need'}});
 assert.ok(no.model.ledger.shortage>local.model.ledger.shortage);
 assert.equal(local.model.ledger.marketPurchased,10);
 assert.equal(fair.model.ledger.shortage,0);assert.equal(fair.model.ledger.marketPurchased,15);
 assert.ok(fair.model.people>=s.model.people);assert.equal(fair.model.ledger.sold,0);
 for(const n of [no,local,fair])checkCycle(s.model,n.model);
});
test('transport fallback and combined budget reserve prevent overdraft',()=>{
 const g=S.create(fixture(),{stock:50,coins:17}),s=g.initial(0);
 const n=g.commit(s,{orders:['fair','tools'],policy:{route:'fair',imports:'reserve'}});
 assert.equal(n.model.fairUnlocked,true);assert.equal(n.model.route,'local');
 assert.equal(n.model.ledger.market.requestedRoute,'fair');assert.equal(n.model.ledger.fee,0);
 assert.equal(n.model.ledger.investment,5);checkCycle(s.model,n.model);
});
test('grouped cycles keep market purchases, fees and fair cost in one ledger',()=>{
 const g=S.create(fixture(4),{stock:30,coins:120}),s=g.initial(0);
 let n=g.commit(s,{orders:['fair'],policy:{route:'fair',trade:'safe',imports:'need',labor:'balanced'}});
 let i=0;while(n.phase==='interrupted'){assert.ok(++i<20);n=g.resume(n,'protect');}
 const t=n.history[0],sum=S.summarizeTurn(t);
 assert.equal(sum.flows.fairOpened,1);assert.equal(sum.flows.fairCost,12);
 assert.equal(sum.closing,n.model.stock);assert.equal(s.model.coins+sum.moneyChange,n.model.coins);
 assert.equal(sum.flows.marketPurchased,t.cycles.reduce((v,r)=>v+r.ledger.marketPurchased,0));
 assert.deepEqual(g.restore(g.serialize(n)),n);
});
test('emergency relief uses current import quote, not old subsidized purchase price',()=>{
 const g=S.create(fixture(),{hectares:8,stock:0,coins:100}),s=g.initial(0),n=g.commit(s,{orders:[]});
 assert.equal(n.phase,'interrupted');const cost=S.reliefCost(n.model);assert.ok(cost>=32);
 const r=g.resume(n,'relief');assert.equal(r.model.coins,n.model.coins-cost);assert.equal(r.model.stock,n.model.stock+8);
 const sum=S.summarizeTurn(r.history[0]);assert.equal(sum.closing,r.model.stock);assert.equal(s.model.coins+sum.moneyChange,r.model.coins);
});
test('v3 remains replayable without new market parameters',()=>{
 const g=S.create(S.config(3)),s=g.commit(g.initial(0),{orders:['buy']});assert.equal(s.model.ledger.buyCost,6);
 assert.equal(s.model.fairUnlocked,undefined);assert.deepEqual(g.restore(g.serialize(s)),s);
 assert.throws(()=>S.create().restore(g.serialize(s)));
});
