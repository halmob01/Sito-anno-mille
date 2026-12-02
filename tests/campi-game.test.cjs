const test=require('node:test'),assert=require('node:assert/strict');
const G=require('../campi-game.js'),A=require('../agricoltura.js');
const allOrders=[[],...G.ids.map(x=>[x]),...G.ids.flatMap((x,i)=>G.ids.slice(i+1).map(y=>[x,y]))];
test('budget, costi combinati e ordini esclusivi',()=>{
 const g=G.initial(0);assert.equal(G.available(g,'tools',['convert']),false);
 assert.equal(G.available(g,'safe',['sell']),false);assert.equal(G.available(g,'sell',['buy']),false);
 for(const o of [['convert','tools'],['buy','sell'],['sell','safe'],['sell','sell'],['x'],['buy','tools','convert']])assert.throws(()=>G.step(g,o));
 const next=G.step(g,['convert','sell']);assert.equal(next.model.fields,3);assert.equal(next.model.ledger.transitionLoss,24);assert.equal(next.history[0].conversion,5);
 assert.equal(G.available(next,'convert'),false);assert.equal(g.model.fields,2);assert.equal(g.model.year,0);
 assert.equal(A.rotation(3,0).filter(c=>c==='Maggese').length,1);
});
test('raccolti conservano grano e monete, replay deterministico',()=>{
 for(let seed=0;seed<8;seed++){let g=G.initial(seed);const choices=[];for(let i=0;i<G.YEARS;i++){const valid=allOrders.filter(o=>o.every(id=>G.available(g,id,o)));for(const o of valid){const n=G.step(g,o),r=n.history.at(-1),l=r.ledger;
 assert.equal(g.model.stock+r.purchased+l.harvest,l.seed+l.tribute+l.food+l.sold+n.model.stock);
 assert.equal(g.model.coins-r.buyCost-r.conversion+l.grainRevenue-l.investment,n.model.coins);
 assert.ok(n.model.stock>=0&&n.model.coins>=0);assert.equal(n.model.year,g.model.year+1);
 if(o.includes('tools'))assert.equal(l.investment,5);
 }const o=valid[(seed+i)%valid.length];choices.push(o);g=G.step(g,o);}
 assert.deepEqual(G.replay(seed,choices),g);assert.throws(()=>G.step(g,[]));}
});
test('strategie rigide falliscono, esiste una strategia praticabile in otto scenari',()=>{
 for(let seed=0;seed<8;seed++){
  const rigid=G.replay(seed,Array.from({length:6},()=>[]));assert.ok(rigid.shortage>0);
  let states=[G.initial(seed)];
  for(let y=0;y<G.YEARS;y++){const ns=new Map();for(const g of states)for(const o of allOrders){if(!o.every(id=>G.available(g,id,o)))continue;const n=G.step(g,o),m=n.model,key=[m.fields,m.rate,m.people,m.stock,m.coins,n.shortage].join();if(!ns.has(key))ns.set(key,n);}
   states=[...ns.values()].sort((a,b)=>(b.shortage===0?1000:0)-(a.shortage===0?1000:0)||b.model.stock+b.model.coins*1.5-a.model.stock-a.model.coins*1.5).slice(0,200);
  }
  assert.ok(states.some(g=>Object.values(G.goals(g)).every(Boolean)), 'No candidate for seed '+seed);
 }
});
