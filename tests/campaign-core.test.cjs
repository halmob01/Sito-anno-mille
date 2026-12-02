const test=require('node:test'),assert=require('node:assert/strict');
const {createCampaign,validateConfig}=require('../core/campaign.js');
const E=require('../economia.js'),F=require('../packs/feudo/campaign.js');
const neutralConfig={id:'neutral-fixture',version:1,calendar:{start:0,unit:'week',step:1},seasons:[{id:'early',until:3,span:3,maxOrders:1,data:{}},{id:'late',until:8,span:4,maxOrders:1,data:{}}]};
function neutral({pause=true}={}){
 return {
 initial:()=>({model:{stock:5,spent:0},policy:{income:1}}),
 prepare(model,policy,command){
  if(command.orders.some(x=>x!=='upgrade')||Object.keys(command.policy).some(k=>k!=='income'))throw Error('Invalid command');
  const p={...policy,...command.policy};if(!Number.isInteger(p.income)||p.income<0||p.income>5)throw Error('Invalid income');
  if(command.orders.includes('upgrade')){if(model.stock<2)throw Error('Insufficient stock');model.stock-=2;model.spent+=2;}
  return {model,policy:p,public:{cost:command.orders.length*2},ledger:{cost:command.orders.length*2}};
 },
 cycle(model,policy,ctx){
  model.stock+=policy.income;
  const r={model,ledger:{income:policy.income}};
  if(pause&&ctx.cycle===2)r.interrupt={id:'checkpoint',choices:['pay','leave'],data:{}};
  return r;
 },
 resolve(model,policy,choice){const amount=choice==='pay'?1:0;model.stock-=amount;return {model,policy,ledger:{payment:amount}};}
 };
}
test('portable non-annual fixture: preview, pause at boundary, reload and exactly-once costs',()=>{
 const g=createCampaign(neutralConfig,neutral()),s0=g.initial(7),copy=structuredClone(s0);
 const cmd={orders:['upgrade'],policy:{income:2}};
 assert.deepEqual(g.preview(s0,cmd),{season:'early',start:0,end:3,startDate:0,endDate:3,cycles:3,public:{cost:2}});
 assert.deepEqual(s0,copy);
 const p=g.commit(s0,cmd);assert.deepEqual(s0,copy);assert.equal(p.cycle,3);assert.equal(p.phase,'interrupted');assert.equal(p.model.stock,9);assert.equal(p.model.spent,2);
 assert.equal(g.view(p).season,'early');assert.equal(g.view(p).unit,'week');
 assert.deepEqual(g.restore(JSON.parse(JSON.stringify(g.serialize(p)))),p);
 assert.throws(()=>g.commit(p,{orders:[]}));assert.throws(()=>g.resume(p,'unknown'));
 const resumed=g.resume(p,'pay');assert.equal(resumed.cycle,3);assert.equal(resumed.model.stock,8);assert.equal(resumed.model.spent,2);
 assert.deepEqual(resumed.history[0].preparedLedger,{cost:2});assert.equal(resumed.history[0].cycles.length,3);assert.equal(resumed.history[0].resolutions.length,1);assert.equal(g.view(resumed).season,'late');
 assert.throws(()=>g.resume(resumed,'pay'));
 const next=g.commit(resumed,{orders:[]});assert.equal(next.cycle,7);assert.equal(next.model.stock,16);
 const end=g.commit(next,{orders:[]});assert.equal(end.cycle,8);assert.equal(end.phase,'ended');assert.equal(end.history.at(-1).planned,1);
 assert.deepEqual(g.replay(7,end.actions),end);assert.throws(()=>g.commit(end,{orders:[]}));
});
test('portable fixture: intermediate crisis resumes only the remaining cycles',()=>{
 const conf={...neutralConfig,seasons:[{id:'one',until:6,span:6,maxOrders:1,data:{}}]};
 const g=createCampaign(conf,neutral());const p=g.commit(g.initial(4),{orders:['upgrade'],policy:{income:1}});
 assert.equal(p.cycle,3);assert.equal(p.model.spent,2);
 const end=g.resume(g.restore(g.serialize(p)),'leave');assert.equal(end.cycle,6);assert.equal(end.model.stock,9);assert.equal(end.model.spent,2);
 assert.deepEqual(end.history[0].cycles.map(c=>c.cycle),[0,1,2,3,4,5]);assert.deepEqual(g.restore(g.serialize(end)),end);
});
test('grouped cycles equal single cycles under the same policy and no interruption',()=>{
 const config={...neutralConfig,seasons:[{id:'one',until:7,span:7,maxOrders:1,data:{}}]};
 const a=createCampaign(config,neutral({pause:false})),b=createCampaign({...config,seasons:[{...config.seasons[0],span:1}]},neutral({pause:false}));
 const cmd={orders:['upgrade'],policy:{income:3}};const x=a.commit(a.initial(1),cmd);let y=b.commit(b.initial(1),cmd);
 while(y.phase==='ready')y=b.commit(y,{orders:[]});
 assert.deepEqual(x.model,y.model);assert.deepEqual(x.history.flatMap(t=>t.cycles),y.history.flatMap(t=>t.cycles));assert.equal(x.turn,1);assert.equal(y.turn,7);
});
test('validation rejects invalid config, orders, policies and saves',()=>{
 assert.throws(()=>validateConfig({...neutralConfig,seasons:[{...neutralConfig.seasons[0],span:0}]}));
 assert.throws(()=>validateConfig({...neutralConfig,seasons:[...neutralConfig.seasons,{...neutralConfig.seasons[1]}]}));
 const g=createCampaign(neutralConfig,neutral()),s=g.initial(1);
 assert.throws(()=>g.initial(-1));assert.throws(()=>g.commit(s,{orders:['upgrade','upgrade']}));assert.throws(()=>g.commit(s,{orders:['unknown']}));
 assert.throws(()=>g.commit(s,{orders:[],policy:{income:Infinity}}));assert.throws(()=>g.commit(s,{orders:[],policy:{income:8}}));
 assert.throws(()=>g.restore({...g.serialize(s),version:999}));assert.throws(()=>g.restore({...g.serialize(s),actions:[{type:'resume',choice:'pay'}]}));
});
test('Feudo: preserve exact PR 24 six-harvest model and integrated replay',()=>{
 const plans=[['convert','sell'],['buy'],['sell'],['tools','buy'],['tools','buy'],['safe']];
 const g=F.create(),legacy=E.fieldCampaign.replay(0,plans).model;let s=g.initial(0);
 for(const orders of plans){s=g.commit(s,{orders});assert.equal(s.phase,'ready');}
 assert.equal(s.cycle,6);assert.deepEqual(s.model,legacy);assert.equal(s.model.stock,20);assert.equal(s.model.coins,72);
 assert.deepEqual(E.replay([{sceneId:'rotazione',choiceId:'triennale',plan:{harvests:plans}}],0),legacy);
 assert.deepEqual(g.restore(g.serialize(s)),s);assert.equal(g.view(s).season,'surplus');
});
test('Feudo: century-scale grouped harvests conserve resources and match annual grouping',()=>{
 const cfg=F.config();cfg.seasons=[{id:'one',until:100,span:12,maxOrders:2,data:{pauseOnShortage:false}}];
 const a=F.create(cfg),b=F.create({...cfg,seasons:[{...cfg.seasons[0],span:1}]});
 const command={orders:['convert'],policy:{trade:'safe'}};
 let x=a.commit(a.initial(0),command),y=b.commit(b.initial(0),command);
 while(x.phase==='ready')x=a.commit(x,{orders:[]});
 while(y.phase==='ready')y=b.commit(y,{orders:[]});
 assert.equal(x.cycle,100);assert.equal(x.model.year,100);assert.deepEqual(x.model,y.model);
 const ledgers=x.history.flatMap(t=>t.cycles.map(z=>z.ledger));
 assert.equal(ledgers.length,100);assert.equal(ledgers.filter(l=>l.conversionCost>0).length,1);
 for(const l of ledgers)assert.ok(Number.isFinite(l.harvest)&&l.harvest>=0);
 for(let i=0;i<ledgers.length-1;i++){const l=ledgers[i];assert.equal(l.opening+l.harvest,l.seed+l.tribute+l.food+l.sold+ledgers[i+1].opening);}
 assert.equal(x.model.stock,ledgers.at(-1).opening+ledgers.at(-1).harvest-ledgers.at(-1).seed-ledgers.at(-1).tribute-ledgers.at(-1).food-ledgers.at(-1).sold);
 assert.deepEqual(x.history.flatMap(t=>t.cycles),y.history.flatMap(t=>t.cycles));
 const sums=x.history.map(F.summarizeTurn);assert.equal(sums[0].opening,10);assert.equal(sums.at(-1).closing,x.model.stock);assert.equal(8+sums.reduce((n,r)=>n+r.moneyChange,0),x.model.coins);
 for(let i=1;i<sums.length;i++)assert.equal(sums[i-1].closing,sums[i].opening);
});
test('Feudo: provisional calendar spans three centuries without mandatory urbanisation',()=>{
 const g=F.create(),config=g.config();assert.equal(config.seasons.at(-1).until,300);
 let s=g.initial(0),steps=0;
 while(s.phase!=='ended'){assert.ok(++steps<1000);s=s.phase==='interrupted'?g.resume(s,'continue'):g.commit(s,{orders:[]});}
 assert.equal(g.view(s).date,1300);assert.equal(s.cycle,300);assert.equal(s.model.year,300);assert.ok(s.turn<40);assert.deepEqual(g.restore(g.serialize(s)),s);
});
test('core stays independent of domain, language, UI and IO',()=>{
 const fs=require('node:fs'),path=require('node:path');
 const source=fs.readFileSync(path.join(__dirname,'../core/campaign.js'),'utf8');
 assert.doesNotMatch(source,/\brequire\s*\(|\bimport\s|\b(?:document|window|localStorage|fetch|FeudoEconomy|FeudoCampaign)\b/);
});

test('Feudo: orders apply once even if a persistent policy is active',()=>{
 const cfg=F.config();cfg.seasons=[{id:'one',until:6,span:6,maxOrders:2,data:{pauseOnShortage:false}}];
 const g=F.create(cfg),s=g.commit(g.initial(0),{orders:['buy'],policy:{trade:'sell'}});
 const rows=s.history[0].cycles.map(c=>c.ledger);
 assert.equal(rows[0].purchased,8);assert.equal(rows[0].sold,0);assert.equal(rows.reduce((n,r)=>n+r.purchased,0),8);
 assert.equal(rows.reduce((n,r)=>n+r.buyCost,0),6);assert.equal(F.summarizeTurn(s.history[0]).opening,10);
 const t=g.commit(g.initial(0),{orders:['tools']});
 assert.equal(t.history[0].cycles.reduce((n,c)=>n+c.ledger.investment,0),5);assert.equal(t.model.rate,11);
});
test('Feudo: the recovered six-harvest state still continues through the legacy four decisions',()=>{
 const harvests=[['convert','sell'],['buy'],['sell'],['tools','buy'],['tools','buy'],['safe']];
 const decisions=[{sceneId:'rotazione',choiceId:'triennale',plan:{harvests}},{sceneId:'riserve',choiceId:'attrezzi'},{sceneId:'mercato',choiceId:'fiera'},{sceneId:'borgo',choiceId:'borgo'},{sceneId:'comune',choiceId:'patto'}];
 const states=E.timeline(decisions,0),end=E.replay(decisions,0);
 assert.equal(states.length,11);assert.deepEqual(states.at(-1),end);assert.equal(end.year,10);assert.equal(end.artisans,2);assert.equal(end.government,'agreement');assert.equal(end.ledger.goods,2);
 for(let i=1;i<states.length;i++){const a=states[i-1],b=states[i],l=b.ledger;assert.equal(a.stock+(l.purchased||0)+l.harvest,l.seed+l.tribute+l.food+l.sold+b.stock);}
});
