const test=require('node:test'),assert=require('node:assert/strict');
const K=require('../core/projects.js'),U=require('../packs/feudo/urban.js'),S=require('../packs/feudo/survival.js'),Map=require('../mappa.js'),T=require('../packs/feudo/trade.js');
const fixture=(span=1)=>({...S.config(5),seasons:[{id:'land',until:12,span,maxOrders:2,data:{pauseOnShortage:true}}]});
test('neutral projects: cost once, prerequisites, limited workforce and gradual decay',()=>{
 const defs={plant:{cost:10,work:5,crew:3,maintenance:2,requires:[]},rail:{cost:5,work:2,crew:2,maintenance:1,requires:['plant']}};
 const a=K.initial();assert.equal(K.canStart(defs,a,'rail'),false);
 assert.throws(()=>K.start(defs,a,'plant',9));
 const b=K.start(defs,a,'plant',10);assert.equal(b.cost,10);assert.deepEqual(a,K.initial());
 assert.equal(K.canStart(defs,b.state,'rail'),false);
 const stalled=K.advance(defs,b.state,0);assert.equal(stalled.state.site.remaining,5);
 const c=K.advance(defs,b.state,3);assert.equal(c.used,3);assert.equal(c.completed,null);
 const d=K.advance(defs,c.state,3);assert.equal(d.used,2);assert.equal(d.completed,'plant');assert.equal(d.state.built.plant,3);
 assert.equal(K.canStart(defs,d.state,'rail'),true);assert.equal(K.canStart(defs,d.state,'plant'),false);
 let dec=d.state;for(let i=0;i<3;i++){const m=K.maintain(defs,dec,0);assert.equal(m.cost,0);dec=m.state;}
 assert.equal(dec.built.plant,0);const restore=K.maintain(defs,dec,2);assert.equal(restore.cost,2);assert.equal(restore.state.built.plant,1);
});
function balance(a,b){
 const l=b.ledger;
 assert.equal(a.stock+l.purchased+l.harvest,l.seed+l.tribute+l.food+l.sold+b.stock+l.spoilage+l.theft);
 assert.equal(a.coins+l.grainRevenue+l.goodsRevenue-l.materialCost-l.buyCost-l.conversionCost-l.expansionCost-l.fairCost-l.investment-l.fee-l.constructionCost-l.maintenanceCost,b.coins);
 const w=l.workforce;assert.equal(w.farmers+w.artisans+w.merchants+w.builders,a.people);
}
test('construction consumes labor and money, benefits start after completion',()=>{
 const g=S.create(fixture(),{fields:3,hectares:24,stock:50,coins:100}),s=g.initial(0);
 assert.throws(()=>g.commit(s,{orders:['build-market']}));
 const q=S.forecast(s.model,['build-mill'],'hold','land',s.policy);
 const n=g.commit(s,{orders:['build-mill']});assert.equal(n.model.infrastructure.site.id,'mill');assert.equal(n.model.infrastructure.site.remaining,3);assert.equal(n.model.ledger.constructionCost,12);
 assert.equal(n.model.ledger.harvest,q.harvest[1]);assert.equal(n.model.ledger.constructionLabor,3);assert.ok(!n.model.infrastructure.built.mill);
 assert.match(Map.markup(n.model),/data-construction="mill"/);assert.doesNotMatch(Map.markup(n.model),/data-project="mill"/);
 balance(s.model,n.model);assert.throws(()=>g.commit(n,{orders:['build-granary']}));
 const m=g.commit(n,{orders:[]});assert.equal(m.model.infrastructure.built.mill,3);assert.equal(m.model.ledger.completedProject,'mill');assert.equal(m.model.ledger.constructionCost,0);assert.equal(m.model.ledger.maintenanceCost,0);balance(n.model,m.model);
 assert.match(Map.markup(m.model),/data-project="mill"/);assert.doesNotMatch(Map.markup(m.model),/data-construction="mill"/);
 const p=g.commit(m,{orders:[]});assert.equal(p.model.ledger.maintenanceCost,1);assert.ok(p.model.ledger.activeBuildings.includes('mill'));balance(m.model,p.model);
 assert.deepEqual(g.restore(g.serialize(p)),p);
});
test('storage, fortification and market benefits have real economic effects',()=>{
 const model={stock:200,people:100,artisans:15,merchants:5,fields:3,fairUnlocked:true,infrastructure:{built:{},site:null}};
 const plain={active:[],constructionCost:0,maintenanceCost:0,deteriorated:[],restored:[]},work={state:model.infrastructure,used:0,completed:null};
 const a=U.finish(model,plain,work,true),b=U.finish(model,{...plain,active:['granary','walls']},work,true);
 assert.equal(a.model.stock,52);assert.equal(a.ledger.spoilage,140);assert.equal(a.ledger.theft,8);
 assert.equal(b.model.stock,180);assert.equal(b.ledger.spoilage,20);assert.equal(b.ledger.theft,0);
 const m={people:100,fairUnlocked:true,coins:50},w={merchants:4};
 const q=T.quote(m,'normal','fair',w),r=T.quote(m,'normal','fair',w,0,U.benefits(['bridge','market','workshops']));
 assert.equal(q.fee,3);assert.equal(r.fee,1);assert.equal(r.exportCapacity,q.exportCapacity+12);assert.equal(r.goodsLimit,q.goodsLimit+6);
});
test('urban classification depends on economic conditions, not calendar; it can regress',()=>{
 const m={year:299,people:90,fields:3,artisans:15,merchants:5,fairUnlocked:true,infrastructure:{built:{},site:null}};
 assert.equal(U.classify(m),'manor');
 const built={mill:3,bridge:3,workshops:3,market:3,housing:3};
 assert.equal(U.classify({...m,year:0,infrastructure:{built}}),'town');
 assert.equal(U.classify({...m,people:60,infrastructure:{built}}),'borough');
 assert.equal(U.classify({...m,people:60,artisans:0,merchants:0,infrastructure:{built}}),'village');
 assert.equal(U.classify({...m,infrastructure:{built:{...built,market:0}}}),'borough');
});
test('multiyear turn pays for a project once and reconciles upkeep and loss',()=>{
 const g=S.create(fixture(4),{fields:3,hectares:24,stock:60,coins:150}),s=g.initial(0);
 let n=g.commit(s,{orders:['build-granary'],policy:{imports:'need',trade:'hold'}});let count=0;
 while(n.phase==='interrupted'){assert.ok(++count<12);n=g.resume(n,'protect');}
 const t=n.history[0],sum=S.summarizeTurn(t);assert.equal(sum.flows.constructionCost,10);assert.deepEqual(sum.completedProjects,['granary']);
 assert.equal(sum.flows.maintenanceCost,2);assert.equal(sum.closing,n.model.stock);assert.equal(s.model.coins+sum.moneyChange,n.model.coins);
 assert.deepEqual(g.restore(g.serialize(n)),n);
});
test('v4 rules remain replayable and do not silently acquire infrastructure',()=>{
 const old=S.create(S.config(4)),s=old.commit(old.initial(0),{orders:['convert']});
 assert.equal(s.model.infrastructure,undefined);assert.deepEqual(old.restore(old.serialize(s)),s);
 assert.throws(()=>S.create().restore(old.serialize(s)));
});
