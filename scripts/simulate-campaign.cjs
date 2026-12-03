const S=require('../packs/feudo/survival.js'),Score=require('../packs/feudo/score.js');
const strategies=['naive','aggressive','prudent','mixed'];
function command(s,strategy){const m=s.model,orders=[];const add=id=>{if(S.canOrder(m,[...orders,id]))orders.push(id);};if(strategy!=='naive'){if(m.fields!==3)add('convert');if(m.rate<12)add('tools');if(strategy!=='prudent'||m.stock>=20)add('expand');if(m.stock>=20){for(const id of ['build-granary','build-mill','build-housing','fair','build-bridge','build-workshops','build-market','build-walls'])add(id);}}
const labor=strategy==='naive'?'land':m.stock>=Math.min(60,Math.ceil(m.people*.65))?(strategy==='aggressive'?'trade':strategy==='mixed'?'craft':'balanced'):'land';return {orders,policy:{trade:strategy==='aggressive'?'sell':strategy==='naive'?'hold':'safe',labor,route:m.fairUnlocked?'fair':'local',imports:strategy==='naive'?'none':'need',governance:'moderate'}};}
function run(seed,strategy,{plan=command,respond=null,observe=()=>{},details=false,game=S.create()}={}){
 const g=game;let s=g.initial(seed),steps=0,peak='manor',maxPeople=0,maxSpecialists=0,maxBuildings=0;
 const stages=['manor','village','borough','town'];
 observe(s,null);
 while(s.phase!=='ended'&&steps++<1000){
  const before=s;
  if(s.phase==='interrupted'){
   const interruption=g.view(s).interruption,choices=interruption.choices;
   const preferred=strategy==='aggressive'?['enforce','retaliate','protect']:['relief','negotiate','compensate','support-sick','welcome','fund-pact','hire-master','protect'];
   const fallback=preferred.find(x=>choices.includes(x))??choices[0];
   s=g.resume(s,respond?respond(s,interruption,fallback):fallback);
  }else s=g.commit(s,plan(s,strategy));
  observe(s,before);
  maxPeople=Math.max(maxPeople,s.model.people);maxSpecialists=Math.max(maxSpecialists,(s.model.artisans??0)+(s.model.merchants??0));maxBuildings=Math.max(maxBuildings,Object.values(s.model.infrastructure?.built??{}).filter(x=>x>0).length);
  if(stages.indexOf(s.model.settlement)>stages.indexOf(peak))peak=s.model.settlement;
 }
 if(s.phase!=='ended')throw Error('Simulation did not terminate');
 const result={seed,strategy,cycle:s.cycle,outcome:s.outcome,peak,score:Score.profile(s).score,people:s.model.people,stock:s.model.stock,coins:s.model.coins,buildings:s.model.infrastructure?.built,artisans:s.model.artisans,merchants:s.model.merchants,maxPeople,maxSpecialists,maxBuildings,steps};
 if(details){
  const cycles=s.history.flatMap(t=>t.cycles),resolutions=s.history.flatMap(t=>t.resolutions);
  const interruptions=Object.create(null);for(const r of resolutions)interruptions[r.interrupt]=(interruptions[r.interrupt]??0)+1;
  let streak=0,maxStreak=0;for(const {ledger} of cycles){streak=(ledger.shortage??0)>0?streak+1:0;maxStreak=Math.max(maxStreak,streak);}
  Object.assign(result,{finalSettlement:s.model.settlement,turns:s.turn,resumes:resolutions.length,interruptions,shortageCycles:cycles.filter(r=>r.ledger.shortage>0).length,maxShortageStreak:maxStreak,foodLoss:s.model.foodLoss,politics:s.model.politics,collapseCause:s.outcome==='collapse'?(s.model.people<=20?'population':s.model.severeStreak>=3?'severe-shortage':'other'):null});
 }
 return result;
}
if(require.main===module){const rows=strategies.flatMap(strategy=>Array.from({length:32},(_,seed)=>run(seed,strategy)));console.log(JSON.stringify(rows,null,2));for(const strategy of strategies){const r=rows.filter(x=>x.strategy===strategy);console.error(strategy,JSON.stringify({collapse:r.filter(x=>x.outcome==='collapse').length,town:r.filter(x=>x.peak==='town').length,maxPeople:Math.max(...r.map(x=>x.maxPeople)),maxSpecialists:Math.max(...r.map(x=>x.maxSpecialists)),maxBuildings:Math.max(...r.map(x=>x.maxBuildings)),meanPeople:r.reduce((n,x)=>n+x.people,0)/r.length,peakStages:Object.fromEntries(['manor','village','borough','town'].map(k=>[k,r.filter(x=>x.peak===k).length])),meanScore:r.reduce((n,x)=>n+x.score,0)/r.length}));}}
module.exports={run,command};
